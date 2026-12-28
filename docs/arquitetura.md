# Arquitetura · Atalaia Endpoint v0.2.0

🇧🇷 Português · [🇺🇸 English](#english)

## Hoje: simulador + kit de scripts

```
┌────────────────────────── Navegador ──────────────────────────┐
│  index.html (um único arquivo)                                 │
│   ├─ Login, 5 usuários, 2 níveis (endpoints e banco)           │
│   ├─ Módulos: Painel, Perguntar, Endpoints, Descoberta,        │
│   │           Software e Deploy, Patch, Vulnerabilidades,      │
│   │           Banco de dados, Ações e auditoria, Administração │
│   ├─ SQLite em WebAssembly (sql.js) com dados fictícios        │
│   ├─ Motor de ações simulado (fila, aprovação, progresso)      │
│   ├─ Auditoria, temas e avatares por usuário                   │
│   ├─ Estado salvo no localStorage do navegador                 │
│   └─ Kit de scripts embutido → botão "Script real"             │
└────────────────────────────────────────────────────────────────┘
                 │  o operador baixa ou copia os scripts
                 ▼
┌──────────────── Ambiente real (feito pelo operador) ───────────┐
│  Windows : PowerShell + winget + API do Windows Update         │
│            distribuído por WinRM ou PsExec, Intune ou GPO      │
│  Linux   : bash + apt/dnf, distribuído por Ansible ou SSH      │
│  macOS   : bash + Homebrew/softwareupdate, via Intune ou Jamf  │
│  Todos   : simulam por padrão · manifesto de rollback · log    │
└────────────────────────────────────────────────────────────────┘
```

- O painel **não** fala com máquinas reais. Os 200 endpoints, CVEs e patches são gerados no navegador e marcados como fictícios (IDs como `KB-SIM-...`).
- Os dados ficam só no navegador de quem abriu a página. Nada é enviado para servidor nenhum.
- Chaves usadas no navegador: `atalaia.state.v010` (inventário e ações), `atalaia.users.v020` (usuários, níveis e preferências), `atalaia.audit.v020` (auditoria), `atalaia.db.v020` (banco SQLite) e `atalaia.sqlhist.<login>` (histórico de SQL). A sessão fica em `sessionStorage` (`atalaia.session`).
- O banco de dados é um SQLite real ([detalhes](banco-de-dados.md)). Ele nasce do inventário fictício e depois vive separado das telas de endpoints.
- O kit de scripts é a parte que trabalha de verdade. O build embute os mesmos arquivos de `scripts/` dentro do HTML, então o que o botão *Script real* entrega é idêntico ao que está no repositório.

## Como o arquivo é montado

O `index.html` é gerado a partir de partes menores (HTML, CSS e JavaScript puro, sem framework). A única biblioteca de terceiros é o **sql.js 1.17.0** (SQLite em WebAssembly, licença MIT), guardado em `src/vendor/` e embutido pelo build, com o WebAssembly em base64. O script de build também lê `scripts/` e `scripts/catalog.json` e embute tudo como texto. Resultado: um arquivo de cerca de 1,3 MB que abre offline em qualquer navegador moderno.

| Parte | Conteúdo |
|---|---|
| `part1.html`, `part2.html`, `part2b.html` | estrutura, estilos e tela de login |
| `part2c.html` | temas, menu em ícones, avatares, banco, auditoria e administração (v0.2.0) |
| `part3.js` a `part8.js` | idiomas, dados fictícios, motor de ações e módulos de endpoints |
| `part9a.js` | kit de scripts no painel |
| `part9v.js` | desenhos de apoio em SVG |
| `part9av.js` | fotos dos avatares (pessoas fictícias geradas por IA) |
| `part9l0.js` | quadros da Julie (personagem fictícia gerada por IA) |
| `part9j.js` | frases prontas da Julie, PT e EN |
| `part2d.html`, `part2e.html` | tela de entrada e temas atuais |
| `part9u.js` | usuários, níveis, temas, auditoria e administração |
| `part9d.js` | módulo Banco de dados |
| `part9r.js` | tela de login |
| `part9.js` | eventos e início |
| `vendor/` | sql.js 1.17.0 e a licença dele |

Para gerar de novo depois de editar `src/` ou `scripts/`:

```bash
cd src
python3 build.py   # recria ../index.html
```

## Próximo passo: versão conectada (planejada)

Para gerenciar máquinas de verdade pelo painel faltam três peças. Estão no [roadmap](roadmap.md):

1. **Servidor central** (API + banco) com o estado real do parque, autenticação corporativa (Entra ID / AD) e trilha de auditoria.
2. **Agente leve** em cada máquina, que reporta inventário e executa os scripts do kit quando uma ação é aprovada.
3. **Integrações**: AD/Entra ID para grupos e usuários, WSUS/Windows Update for Business, Ansible e Intune/Jamf.

Até lá, o caminho real é usar o kit com as ferramentas de distribuição que a empresa já tem.

---

<a id="english"></a>

# Architecture · English

**Today:** a single-file HTML simulator (sign-in with 5 users and two access levels, ten modules including Database, Actions & audit and Administration, real SQLite via sql.js 1.17.0 (MIT) embedded as WebAssembly, a simulated action engine with approvals, state stored in the browser's localStorage) plus the real script kit, which the build embeds into the HTML so the *Real script* button delivers exactly the files in `scripts/`.

- The dashboard does **not** talk to real machines. Its 200 endpoints, CVEs and patches are generated in the browser and marked as fictitious.
- Nothing is sent to any server.
- The script kit does the real work, distributed with tools the company already has: WinRM/PsExec, Intune, GPO, Ansible, SSH or Jamf.

**Next (planned, see the [roadmap](roadmap.md)):** a central server (API, database, corporate sign-in, audit trail), a lightweight agent on each machine that reports inventory and runs approved kit scripts, and integrations with AD/Entra ID, WSUS/WUfB, Ansible and Intune/Jamf.
