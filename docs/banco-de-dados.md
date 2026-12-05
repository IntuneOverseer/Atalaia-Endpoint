# Banco de dados · Atalaia Endpoint v0.2.0

🇧🇷 Português · [🇺🇸 English](#english)

O módulo **Banco de dados** roda um **SQLite de verdade dentro do navegador**, com dados fictícios. Ele serve para mostrar como seria consultar e administrar a base de inventário de um parque de endpoints, com permissão por usuário e auditoria de cada comando.

## O que roda por baixo

- **SQLite 3.54.1** compilado para WebAssembly pelo projeto [sql.js](https://github.com/sql-js/sql.js) **1.17.0** (licença MIT, aviso em [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md)).
- O WebAssembly vai **embutido no próprio `index.html`**. Por isso o arquivo passou de cerca de 240 KB para cerca de 1,3 MB, e o banco funciona **sem internet** e sem servidor.
- O SQLite só é carregado quando alguém abre o módulo. As outras telas continuam rápidas.

## De onde vêm os dados

Na primeira abertura, o banco é criado a partir do inventário fictício do simulador:

| Tabela | Linhas (inicial) | Conteúdo |
|---|---:|---|
| `lojas` | 28 | Matriz, 2 CDs e 25 lojas fictícias, com cidade e gerente |
| `maquinas` | 200 | As mesmas 200 máquinas do painel: sistema, IP, MAC, hardware, agente |
| `software_instalado` | ~900 | Software por máquina, versão e se está atualizado |
| `patches` | 10 | Catálogo de patches fictícios (`KB-SIM-…`, `USN-SIM-…`) |
| `patches_pendentes` | ~120 | Qual máquina está sem qual patch |
| `vulnerabilidades` | 17 | CVEs fictícios (`CVE-SIM-…`) com CVSS e versão que corrige |
| `chamados` | 80 | Chamados fictícios de suporte das lojas |

**Importante:** depois de criado, o banco vive sozinho, como uma base de relatórios. Mudar uma linha no banco **não** muda as telas de endpoints, e uma ação nos endpoints não muda o banco. O botão **Recriar banco** (nível Estrutura) refaz tudo a partir do inventário atual.

O banco fica salvo no `localStorage` do navegador (chave `atalaia.db.v020`). Se o espaço do navegador acabar, o sistema avisa que as alterações valem só até fechar a aba.

## As quatro abas

1. **Tabelas:** lista as tabelas com número de linhas e colunas, mostra os dados em páginas de 50 linhas e, para quem tem nível **Dados** ou acima, permite **Nova linha**, **Editar** e **Excluir**.
2. **Consulta SQL:** console com histórico (últimos 30 comandos de cada usuário), resultado em grade, tempo de execução e **Exportar CSV**. `Ctrl+Enter` executa.
3. **Estrutura:** colunas, tipos e o comando que criou a tabela. Com nível **Estrutura**: adicionar, renomear e remover coluna; renomear, criar e excluir tabela.
4. **Assistente (sem IA):** veja abaixo.

Toda tela que altera algo mostra **o SQL exato antes de executar** e pede confirmação. Remover coluna, excluir tabela e recriar o banco pedem que você digite o nome do que vai apagar.

## Permissão por comando

O sistema separa o texto em comandos (respeitando aspas e comentários) e classifica cada um:

| Comando | Nível necessário |
|---|---|
| `SELECT`, `WITH … SELECT`, `EXPLAIN`, `PRAGMA table_info(...)` e similares de leitura | **Consulta** |
| `INSERT`, `UPDATE`, `DELETE`, `REPLACE`, `WITH … DELETE/UPDATE/INSERT` | **Dados** |
| `CREATE`, `ALTER`, `DROP` | **Estrutura** |
| `ATTACH`, `DETACH`, `VACUUM`, `BEGIN/COMMIT/ROLLBACK`, `PRAGMA` de alteração | **Bloqueado para todos** |

Se uma mesma execução mistura comandos, vale o nível mais alto. Exemplo: `SELECT 1; DELETE FROM lojas` precisa de **Dados**.

Duas proteções extras:

- Para consultas, o SQLite roda com `PRAGMA query_only = 1`. Mesmo que a classificação errasse, o próprio banco recusaria a escrita.
- Alterações rodam dentro de um `SAVEPOINT`. Se um comando do lote falhar, nada do lote fica gravado.

Tentativas sem permissão aparecem em **Ações e auditoria** como **Bloqueado**, com o comando e o nível que faltou.

## Desfazer

Antes de cada alteração (linha, console, estrutura, assistente ou recriar), o sistema guarda **uma cópia do banco inteiro**. O botão **Desfazer última alteração** volta para a cópia anterior.

- Guarda até **5 cópias**, só **na aba aberta**. Fechou a aba, as cópias somem; o banco salvo continua.
- Desfazer exige nível **Dados** ou acima e também vai para a auditoria.
- O botão **Baixar .sqlite** gera um arquivo que abre em qualquer ferramenta SQLite (DB Browser for SQLite, DBeaver, `sqlite3`).

## Assistente do banco (por regras, sem IA)

O assistente **não usa inteligência artificial**. Ele reconhece frases conhecidas, em português ou inglês, e monta o SQL correspondente. Exemplos que funcionam:

- "quantas máquinas estão offline" / "how many machines are offline"
- "máquinas da loja L0105"
- "chrome desatualizado"
- "vulnerabilidades críticas"
- "top 5 lojas com mais chamados"
- "máquinas com disco livre abaixo de 30"
- "colunas da tabela chamados"
- "fechar chamado 1005" (altera: precisa de nível Dados)
- "adicionar coluna observacao na tabela lojas" (altera: precisa de nível Estrutura)

Ele sempre mostra o SQL e o nível necessário, e só executa depois da sua confirmação. Frases fora das regras recebem a resposta "Não entendi esse pedido", sem inventar consulta. As regras ficam em `AS_RULES` (arquivo `src/part9d.js`).

## Ambiente real: como fica com um banco de verdade

No ambiente corporativo, o SQLite do navegador é trocado por um banco central (PostgreSQL ou SQL Server) alimentado pelo inventário real (por exemplo, Fleet/osquery). Os níveis viram **papéis do banco**:

```sql
-- PostgreSQL: um papel por nível
CREATE ROLE atalaia_consulta NOLOGIN;
GRANT USAGE ON SCHEMA public TO atalaia_consulta;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO atalaia_consulta;

CREATE ROLE atalaia_dados NOLOGIN IN ROLE atalaia_consulta;
GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO atalaia_dados;

CREATE ROLE atalaia_estrutura NOLOGIN IN ROLE atalaia_dados;
GRANT CREATE ON SCHEMA public TO atalaia_estrutura;
```

No SQL Server, o equivalente são os papéis `db_datareader` (Consulta), `db_datawriter` (Dados) e `db_ddladmin` (Estrutura).

### O "agente de acesso" dentro da camada de dados

Ninguém deveria falar direto com o banco usando uma senha compartilhada. O desenho recomendado é um **agente de acesso**: um serviço pequeno entre a tela e o banco.

```
Usuário ──(login SSO + MFA)──► Atalaia (tela)
                                   │ token com os grupos do usuário
                                   ▼
                        Agente de acesso ao banco
                        1. valida o token (Entra ID)
                        2. mapeia grupo → papel (ATALAIA-DB-Consulta → atalaia_consulta)
                        3. classifica o comando (mesma regra desta versão)
                        4. executa com SET ROLE / conta do papel
                        5. grava comando, usuário, resultado na auditoria
                                   │
                                   ▼
                        PostgreSQL / SQL Server
```

- O agente usa uma conta de serviço com o **mínimo de privilégio** e troca de papel por requisição (`SET ROLE` no PostgreSQL, `EXECUTE AS` no SQL Server).
- A regra fica **no servidor**. A verificação feita no navegador nesta versão é só demonstração: quem controla o navegador consegue burlar.
- Antes de qualquer mudança de estrutura em produção: backup, teste em homologação e janela de mudança.

## Limites desta versão

- É um simulador: dados fictícios, um único navegador, sem servidor.
- A permissão é conferida no navegador. Serve para demonstrar o modelo, não para proteger dados reais.
- Desfazer guarda até 5 cópias e só na aba aberta.
- O assistente reconhece apenas as frases das regras.

---

<a id="english"></a>

# Database · English

The **Database** module runs **real SQLite inside the browser** (SQLite 3.54.1 via [sql.js](https://github.com/sql-js/sql.js) 1.17.0, MIT license), with fictitious data. The WebAssembly is embedded in `index.html` (the file grew from about 240 KB to about 1.3 MB), so it works offline with no server.

- **Data:** on first open it is seeded from the simulator inventory: `lojas` (stores), `maquinas` (the 200 machines), `software_instalado`, `patches`, `patches_pendentes`, `vulnerabilidades` and `chamados` (tickets). After that it lives on its own, like a reporting database: database edits do not change the endpoint screens. **Rebuild database** reseeds it. It is saved in `localStorage` (`atalaia.db.v020`).
- **Tabs:** Tables (browse, add/edit/delete rows), SQL query (history, results, CSV export, Ctrl+Enter), Structure (add/rename/drop column, rename/create/drop table) and the Assistant.
- **Per-command permission:** SELECT-type → **Query**; INSERT/UPDATE/DELETE → **Data**; CREATE/ALTER/DROP → **Structure**; ATTACH, manual transactions and writing PRAGMAs are blocked for everyone. Mixed batches need the highest level. Queries run with `PRAGMA query_only = 1`; changes run inside a `SAVEPOINT`. Denied attempts go to the audit log.
- **Undo:** a full copy is kept before every change (up to 5, this tab only). **Download .sqlite** exports the file.
- **Assistant (rule-based, no AI):** recognizes known phrases in Portuguese or English, shows the SQL and required level, and runs only after confirmation. Unknown phrases get "I did not understand that request".
- **Real environment:** a central PostgreSQL or SQL Server with one role per level (`db_datareader` / `db_datawriter` / `db_ddladmin` on SQL Server), and an **access agent** between the screen and the database that validates the Entra ID token, maps group → role, classifies the command, runs it under that role and logs it. Enforcement must be on the server; the browser check in this version is a demonstration only.
