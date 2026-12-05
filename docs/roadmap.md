# Roadmap

🇧🇷 Português · [🇺🇸 English](#english)

Planos, não promessas com data. O que está pronto fica no [CHANGELOG](../CHANGELOG.md).

## Pronto (v0.1.x)

- Painel simulador com 7 módulos: Painel, Perguntar, Endpoints, Descoberta, Software e Deploy, Patch e Vulnerabilidades.
- Kit de scripts reais para Windows, Linux, macOS e Ansible, com simulação por padrão e rollback.
- Login com 3 perfis e fluxo de aprovação.

## Pronto (v0.2.0)

- **Banco de dados** com SQLite real no navegador: tabelas, console SQL, alteração de estrutura, desfazer e assistente por regras (sem IA). Ver [banco-de-dados.md](banco-de-dados.md).
- **5 usuários** com dois níveis independentes (endpoints e banco) e tela **Administração**.
- **Ações e auditoria** com filtros e exportação em CSV.
- **10 avatares** originais e **5 temas** (o claro continua padrão), cor de destaque e menu só com ícones.
- Desenho de login real com SSO e MFA em [seguranca-e-acesso.md](seguranca-e-acesso.md).

## Feito · v0.3.0

- Os 8 módulos que faltavam: Ameaças, Integridade, Desempenho, Políticas, Dados sensíveis, Relatórios, Integrações e Documentação, com ações, aprovação e auditoria.
- Menu com cadeado: cada perfil vê todos os módulos, mas só abre o que o nível permite.
- 8 tabelas novas no banco de dados.
- Guia para usar com a marca da empresa ([personalizar-marca.md](personalizar-marca.md)).

## Próximo · v0.4

- Versão para Windows em `.exe` portátil.
- Teste dos scripts Windows e macOS no [laboratório](laboratorio.md), com evidências publicadas.

## Depois · versão conectada

- Servidor central (API + banco) e agente leve em cada máquina. Ver [arquitetura](arquitetura.md).
- Login corporativo (Entra ID / AD) com MFA e níveis por grupos de segurança, conforme [seguranca-e-acesso.md](seguranca-e-acesso.md).
- Banco central (PostgreSQL ou SQL Server) com um papel por nível e um agente de acesso entre a tela e o banco.
- Integrações: WSUS / Windows Update for Business, Ansible, Intune e Jamf.

## Opcional · agente de IA

Para empresas que precisarem: um assistente que entenda perguntas livres sobre o parque, explique vulnerabilidades e sugira ações. A ideia é usar um **modelo local e gratuito**, para que nenhum dado do parque saia da empresa. O assistente apenas **sugere**: toda ação continua passando por simulação, aprovação e rollback.

Hoje o módulo *Perguntar* e o assistente do banco funcionam por regras e palavras-chave, sem IA.

---

<a id="english"></a>

# Roadmap · English

- **Done (v0.1.x):** 7-module simulator, real script kit with dry-run and rollback, sign-in with 3 profiles and approvals.
- **Done (v0.2.0):** Database module with real in-browser SQLite (tables, SQL console, structure changes, undo, rule-based assistant without AI), 5 users with separate endpoint and database levels, Administration, Actions & audit with CSV export, 10 original avatars, 5 themes (Light stays default), and the SSO + MFA sign-in design.
- **Done (v0.3.0):** the 8 remaining modules, locked menu items per profile, 8 new database tables and a rebranding guide.
- **Next (v0.4):** a portable Windows `.exe`, lab testing of the Windows and macOS scripts with published evidence.
- **Later (connected version):** central server and lightweight agent, corporate sign-in (Entra ID / AD) with MFA, a central database with one role per level and an access agent, WSUS/WUfB, Ansible, Intune and Jamf integrations.
- **Optional AI assistant:** for companies that need it, using a free **local model** so fleet data never leaves the company. It only suggests; every action still goes through dry-run, approval and rollback. Today *Ask* and the database assistant work with rules and keywords, no AI.
