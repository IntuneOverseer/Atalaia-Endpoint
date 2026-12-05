# Perfis e permissões · Atalaia Endpoint v0.2.0

🇧🇷 Português · [🇺🇸 English](#english)

A demonstração tem **cinco usuários fictícios**. **Qualquer senha não vazia entra**; não existe autenticação real nesta versão. O desenho de login real com MFA está em [seguranca-e-acesso.md](seguranca-e-acesso.md).

A sessão vale só para a aba aberta (`sessionStorage`). Toda visita nova, ou uma aba nova, começa na tela de login; um F5 na mesma aba mantém o usuário logado.

## Os cinco usuários

| Login | Nome (fictício) | Avatar | Endpoints | Banco de dados | Auditoria |
|---|---|---|---|---|---|
| `admin` | Marina Costa | Paladino | Administrar | Estrutura | Vê |
| `analista` | Rafael Lima | Analista de barba | Operar (com aprovação) | Consulta | Não vê |
| `auditor` | Sofia Mendes | Coque | Leitura | Consulta | Vê |
| `dba` | Carlos Souza | DBA de óculos | Leitura | Estrutura | Não vê |
| `dados` | Juliana Alves | Cabelo cacheado | Sem acesso | Dados | Não vê |

Também aceita o e-mail fictício completo, por exemplo `dba@atalaia.demo`. Usuários criados pelo administrador entram do mesmo jeito.

Desde a v0.3.0 o menu lateral mostra **todos os módulos para todos**, mas o que o perfil não permite fica **apagado, com cadeado, e não abre**. A Juliana, por exemplo, só abre o Banco de dados, os Relatórios e a Documentação; clicar num módulo trancado é recusado e vai para a auditoria. Abrir uma tela proibida pelo endereço (`#admin`, por exemplo) é recusado e vai para a auditoria.

## Nível em endpoints

| Ação | Sem acesso | Leitura | Operar | Administrar |
|---|:---:|:---:|:---:|:---:|
| Ver painéis, endpoints, perguntas, scripts | ❌ | ✅ | ✅ | ✅ |
| Criar implantação de software ou patch | ❌ | ❌ | ✅ (vai para aprovação) | ✅ |
| Corrigir vulnerabilidade / checagem CIS | ❌ | ❌ | ✅ (vai para aprovação) | ✅ |
| Instalar agente em dispositivo descoberto | ❌ | ❌ | ✅ (vai para aprovação) | ✅ |
| Salvar grupo, varredura de rede, exceções | ❌ | ❌ | ✅ | ✅ |
| Aprovar ou rejeitar implantação | ❌ | ❌ | ❌ | ✅ |
| Executar agora uma ação agendada | ❌ | ❌ | ❌ | ✅ |
| Restaurar dados da demonstração | ❌ | ❌ | ❌ | ✅ |
| Tela Administração (usuários e níveis) | ❌ | ❌ | ❌ | ✅ |
| Ver Ameaças, Integridade, Desempenho, Políticas, Dados sensíveis, Integrações | ❌ | ✅ | ✅ | ✅ |
| Triagem: mudar status de alerta, aceitar mudança de integridade, testar integração, agendar relatório | ❌ | ❌ | ✅ | ✅ |
| Isolar máquina, encerrar processo, reverter, limpar disco, reiniciar, aplicar política, quarentena, varredura | ❌ | ❌ | ✅ (vai para aprovação) | ✅ |
| Mudar grupo ou ativar política, configurar ou ativar integração, aceitar risco de dado sensível | ❌ | ❌ | ❌ | ✅ |
| Relatórios | aberto para quem tem Leitura em endpoints **ou** Consulta no banco | | | |
| Documentação | aberta para todos | | | |

Mudança em relação à v0.1.3: **Restaurar demonstração** passou a ser só do administrador.

## Nível no banco de dados

| Ação | Sem acesso | Consulta | Dados | Estrutura |
|---|:---:|:---:|:---:|:---:|
| Ver tabelas e rodar `SELECT` | ❌ | ✅ | ✅ | ✅ |
| Inserir, editar e excluir linhas | ❌ | ❌ | ✅ | ✅ |
| Desfazer última alteração | ❌ | ❌ | ✅ | ✅ |
| Adicionar, renomear e remover coluna | ❌ | ❌ | ❌ | ✅ |
| Criar, renomear e excluir tabela | ❌ | ❌ | ❌ | ✅ |
| Recriar o banco | ❌ | ❌ | ❌ | ✅ |

Regras de cada comando SQL em [banco-de-dados.md](banco-de-dados.md#permissão-por-comando).

## Auditoria

A tela **Ações e auditoria** aparece para administradores e para quem tem a opção **Pode ver a auditoria** marcada. Ela registra:

| Categoria | O que entra |
|---|---|
| Login | entrada, saída e tentativa com usuário errado ou desativado |
| Endpoint | cada ação criada (com número de alvos e se foi para aprovação) e restauração da demonstração |
| Aprovação | aprovar e rejeitar |
| SQL | todo comando executado no banco, com linhas lidas ou alteradas, erros, desfazer e download do arquivo |
| Bloqueado | botão, tela ou comando SQL negado pelo nível |
| Acesso | usuário criado, níveis alterados (com antes → depois), usuários restaurados, auditoria exportada |
| Perfil | troca de avatar, tema, cor de destaque e modo do menu |

Tem filtro por categoria e usuário, busca e **Exportar CSV**. Não existe botão para apagar registros, e **Restaurar demonstração** não apaga a auditoria. Ficam guardados os 3.000 registros mais recentes neste navegador.

## Administração

O administrador:

- muda cargo, nível em endpoints, nível no banco, permissão de auditoria e se o usuário está ativo;
- cria usuários novos (login de 3 a 24 caracteres, minúsculo, começando por letra);
- restaura os 5 usuários padrão.

Travas:

- ninguém pode tirar o **próprio** nível de administrador nem se desativar;
- sempre precisa existir pelo menos **um administrador ativo**;
- todo usuário precisa de pelo menos um acesso (endpoints, banco ou auditoria).

## Meu perfil

Clicando no cartão do usuário (avatar ou nome), no canto de baixo do menu, cada usuário escolhe:

- **Avatar:** 10 opções originais (paladino, DBA de óculos, cabelo cacheado, coque, arqueira, hacker do bem, suporte de boné, robô sentinela, mago e analista de barba).
- **Tema:** Claro (padrão), Escuro, Castelo, Floresta e Alto contraste.
- **Cor de destaque:** padrão do tema, azul, ciano, verde, âmbar, roxo ou tijolo. O tema Alto contraste usa cores fixas.
- **Menu lateral:** completo ou só ícones (no celular, o menu sempre abre completo).
- **Idioma:** português ou inglês.

As escolhas ficam salvas por usuário. Ao sair, a tela volta ao tema claro.

## Onde mudar no código

- `src/part9u.js`: `USERS_DEF` (usuários padrão), `EP_BLOCK` (ações bloqueadas por nível), `viewAllowed()` (quais telas cada um abre), `THEMES` e `ACCENTS`.
- `src/part9v.js`: os avatares em SVG.
- `src/part9d.js`: `sqlNeed()` (nível exigido por comando SQL).

> Numa versão conectada, o login viria do Entra ID ou do AD, com MFA, e os níveis de grupos de segurança. Uma regra no navegador não substitui a autorização no servidor.

---

<a id="english"></a>

# Profiles and permissions · English

Five fictitious users; **any non-empty password works**. Real sign-in with MFA is designed in [seguranca-e-acesso.md](seguranca-e-acesso.md).

| Login | Name | Endpoints | Database | Audit |
|---|---|---|---|---|
| `admin` | Marina Costa | Administer | Structure | Yes |
| `analista` | Rafael Lima | Operate (with approval) | Query | No |
| `auditor` | Sofia Mendes | Read | Query | Yes |
| `dba` | Carlos Souza | Read | Structure | No |
| `dados` | Juliana Alves | No access | Data | No |

- **Endpoint levels:** No access (endpoint modules hidden) · Read (sees everything, runs nothing) · Operate (creates actions that await approval) · Administer (runs, approves, resets the demo, manages users). Since v0.2.0 only administrators can reset the demo.
- **Database levels:** Query (SELECT) · Data (INSERT/UPDATE/DELETE, undo) · Structure (also ALTER/CREATE/DROP, rebuild).
- **Audit:** sign-ins, endpoint actions, approvals, every SQL command, blocked attempts, access changes (before → after) and profile changes. Filters, search and CSV export; no delete button; the latest 3,000 records are kept.
- **Administration:** edit title, levels, audit permission and active flag; create users; restore defaults. You cannot remove your own admin level or deactivate yourself, and at least one active admin must exist.
- **My profile:** 10 original avatars, 5 themes (Light default, Dark, Castle, Forest, High contrast), accent color, icons-only menu, language. Saved per user.

Since v0.3.0 the side menu lists every module for everyone, greying out and locking the ones outside the profile, and blocked actions are refused in the click handler itself, not just visually. In a connected version, enforcement belongs on the server.
