# Roadmap

🇧🇷 Português · [🇺🇸 English](#english)

Planos, não promessas com data. O que está pronto fica no [CHANGELOG](../CHANGELOG.md).

## Pronto (v0.1.x)

- Painel simulador com 7 módulos: Painel, Perguntar, Endpoints, Descoberta, Software e Deploy, Patch e Vulnerabilidades.
- Kit de scripts reais para Windows, Linux, macOS e Ansible, com simulação por padrão e rollback.
- Login com 3 perfis e fluxo de aprovação.

## Próximo · v0.2

- Módulos que hoje aparecem como "em breve": Ameaças, Integridade de arquivos, Desempenho, Políticas, Dados sensíveis, Ações e auditoria, Relatórios, Integrações, Administração e Documentação.
- Versão para Windows em `.exe` portátil.
- Teste dos scripts Windows e macOS no [laboratório](laboratorio.md), com evidências publicadas.

## Depois · versão conectada

- Servidor central (API + banco) e agente leve em cada máquina. Ver [arquitetura](arquitetura.md).
- Login corporativo (Entra ID / AD) e perfis por grupos de segurança.
- Integrações: WSUS / Windows Update for Business, Ansible, Intune e Jamf.

## Opcional · agente de IA

Para empresas que precisarem: um assistente que entenda perguntas livres sobre o parque, explique vulnerabilidades e sugira ações. A ideia é usar um **modelo local e gratuito**, para que nenhum dado do parque saia da empresa. O assistente apenas **sugere**: toda ação continua passando por simulação, aprovação e rollback.

Hoje o módulo *Perguntar* funciona por regras e palavras-chave, sem IA.

---

<a id="english"></a>

# Roadmap · English

- **Done (v0.1.x):** 7-module simulator, real script kit with dry-run and rollback, sign-in with 3 profiles and approvals.
- **Next (v0.2):** the "coming soon" modules (Threats, File integrity, Performance, Policies, Sensitive data, Actions & audit, Reports, Integrations, Administration, Documentation), a portable Windows `.exe`, lab testing of the Windows and macOS scripts with published evidence.
- **Later (connected version):** central server and lightweight agent, corporate sign-in (Entra ID / AD), WSUS/WUfB, Ansible, Intune and Jamf integrations.
- **Optional AI assistant:** for companies that need it, using a free **local model** so fleet data never leaves the company. It only suggests; every action still goes through dry-run, approval and rollback. Today *Ask* works with rules and keywords, no AI.
