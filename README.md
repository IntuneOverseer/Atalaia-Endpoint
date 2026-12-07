# Atalaia Endpoint

🇧🇷 Português · [🇺🇸 English](#english)

**Gestão de endpoints Windows, Linux e macOS em um só lugar, de código aberto e gratuita.**

## ▶ [Clique aqui para abrir o sistema](https://intuneoverseer.github.io/Atalaia-Endpoint/)

[![Tela de login do Atalaia Endpoint. Clique para abrir o sistema](docs/img/01-login.png)](https://intuneoverseer.github.io/Atalaia-Endpoint/)

**Clique na imagem** e o sistema abre na tela de login, com o paladino de guarda na torre. Toda visita nova começa por ela.

[![Abrir o sistema](https://img.shields.io/badge/%E2%96%B6%20Abrir%20o%20sistema-Atalaia%20Endpoint-0a63e8?style=for-the-badge)](https://intuneoverseer.github.io/Atalaia-Endpoint/)

Abre direto no navegador, sem instalar nada. Entre com `admin`, `endpoint`, `analista`, `auditor`, `dba` ou `dados` e qualquer senha.

O Atalaia Endpoint é um projeto de portfólio inspirado em ferramentas corporativas de gestão de endpoints, como o Tanium e o Microsoft Intune. Ele tem duas partes:

1. **Painel em HTML (simulador):** um único arquivo, sem instalação, que roda no navegador com 200 máquinas fictícias. Mostra como seria operar inventário, perguntas a todas as máquinas, implantação de software, patches e vulnerabilidades. Desde a v0.2.0 também traz um **banco de dados SQLite de verdade**, auditoria e controle de acesso por usuário.
2. **Kit de scripts reais (`scripts/`):** faz o trabalho de verdade em Windows, Linux e macOS usando só ferramentas gratuitas: winget, a API nativa do Windows Update, apt/dnf, Homebrew, WinRM/PsExec e Ansible.

▶ **Abrir a demonstração:** https://intuneoverseer.github.io/Atalaia-Endpoint/
(entre com `admin`, `endpoint`, `analista`, `auditor`, `dba` ou `dados` e qualquer senha)

## O que é e o que não é (hoje)

| | Situação na v0.3.2 |
|---|---|
| Painel | **Simulador.** Os dados são fictícios e ficam só no seu navegador. O painel ainda não se conecta a máquinas reais. |
| Scripts | **Reais.** Simulam por padrão e só alteram com `-Apply` / `--apply`. Gravam um manifesto de rollback antes de mudar qualquer coisa. |
| Banco de dados | **SQLite real** rodando no navegador (sql.js), com dados fictícios. Consultas, alterações e estrutura funcionam de verdade; o banco é separado das telas de endpoints. Ver [banco-de-dados.md](docs/banco-de-dados.md). |
| Login e acesso | **Demonstração.** Qualquer senha entra e as permissões são conferidas no navegador. Login real com SSO e MFA está desenhado em [seguranca-e-acesso.md](docs/seguranca-e-acesso.md), ainda não implementado. |
| Perguntas em linguagem natural | Funcionam **por regras e palavras-chave**, sem inteligência artificial. Exemplo: "quais Windows estão sem o Chrome?". O assistente do banco segue a mesma ideia. |
| Agente de IA | **Não tem.** Está no [roadmap](docs/roadmap.md) como opção para empresas que precisarem, com modelo local e gratuito. |
| Testes dos scripts | Linux testado de ponta a ponta (simulação → aplicar → validar → rollback). Windows e macOS revisados no código, **ainda sem execução em laboratório**. Detalhes em [scripts/README.md](scripts/README.md#como-foi-testado). |

## Funcionalidades do painel

- **Login com 6 usuários fictícios** e **separação de funções** (v0.3.1): a **Administradora global** só dá permissões, o **Administrador de endpoint** implanta, corrige e aprova, e o banco fica com o **DBA**. Cada pessoa tem dois níveis separados:
  - **Endpoints:** sem acesso, leitura, operar (com aprovação) ou administrar.
  - **Banco de dados:** sem acesso, consulta (SELECT), dados (INSERT/UPDATE/DELETE) ou estrutura (ALTER/CREATE/DROP).
  - O menu mostra todos os módulos; os que o perfil não permite ficam apagados, com cadeado, e não abrem. Detalhes em [perfis-e-permissoes.md](docs/perfis-e-permissoes.md).
- **8 módulos novos na v0.3.0**, com dados fictícios: **Ameaças** (alertas com MITRE ATT&CK, isolar máquina, encerrar processo), **Integridade** (mudanças em arquivos e chaves críticas), **Desempenho** (CPU, memória, disco, inicialização), **Políticas** (conformidade por grupo), **Dados sensíveis** (CPF, cartão, senhas, sempre mascarados), **Relatórios** (8 prontos, CSV, SQL equivalente e envios agendados), **Integrações** (SIEM, ITSM, e-mail, webhook, chat, diretório e, desde a v0.3.1, Zabbix e Grafana, todas simuladas) e **Documentação** dentro do sistema. Desde a v0.3.2 a Documentação tem um **guardião animado** (4 animações com balões de fala, play/pausa e tutorial de cada tela), que mostram a arquitetura planejada.
- **Banco de dados:** SQLite real com 15 tabelas fictícias (máquinas, software, patches, vulnerabilidades, lojas, chamados). Navegar e editar tabelas, console SQL com histórico e CSV, alterar colunas e tabelas, desfazer, baixar o `.sqlite` e um assistente por regras (sem IA) que monta o SQL e só executa depois da sua confirmação.
- **Ações e auditoria (novo):** logins, ações, aprovações, cada comando SQL, tentativas bloqueadas e mudanças de acesso, com filtros e exportação CSV.
- **Administração (novo):** criar usuários e mudar os níveis de cada um, com antes e depois na auditoria.
- **Meu perfil (novo):** 10 avatares originais (paladino, DBA de óculos, mago, arqueira, hacker do bem, robô sentinela, suporte de boné, analista de barba, cabelo cacheado e coque), escolhidos clicando no próprio nome no rodapé do menu, 5 temas (Claro padrão, Escuro, Castelo, Floresta e Alto contraste), cor de destaque e menu só com ícones.
- **Painel:** parque por sistema, conformidade de patch, vulnerabilidades por gravidade, máquinas de maior risco e ações em andamento.
- **Perguntar:** monte uma pergunta ("obter X de máquinas onde Y") ou escreva em português/inglês; as respostas chegam máquina por máquina.
- **Endpoints:** inventário com filtros e detalhes de cada máquina.
- **Descoberta:** dispositivos na rede sem agente, com instalação do agente.
- **Software e Deploy:** atualizar, instalar ou remover, com resumo de alvos e o comando exato.
- **Patch:** anéis piloto → produção, janelas de manutenção e exceções.
- **Vulnerabilidades:** CVEs por gravidade e correção guiada, inclusive checagens CIS.
- **Script real** em toda ação: passo a passo, lista de alvos e os scripts para baixar.
- Português e inglês, funciona no celular, respeita "reduzir movimento".

| | |
|---|---|
| ![Painel](docs/img/02-dashboard.png) | ![Perguntar](docs/img/03-ask.png) |
| ![Patch](docs/img/05-patch.png) | ![Nova ação de software](docs/img/07-deploy.png) |

## Como usar

**Demonstração:** abra o link acima, ou baixe o `index.html` (ou o arquivo da [Release](https://github.com/IntuneOverseer/Atalaia-Endpoint/releases)) e abra no navegador. Não precisa de servidor; sem internet, ele só troca as fontes pelas do sistema. O botão *Restaurar demonstração* volta aos dados iniciais.

**Scripts reais:** leia [scripts/README.md](scripts/README.md). O fluxo é sempre o mesmo:

1. ensaiar em uma máquina (simulação);
2. ensaiar o lote inteiro (simulação);
3. executar no grupo piloto com `-Apply`;
4. executar no restante, em lotes;
5. se der problema, rollback com o manifesto gravado.

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Perfis e permissões](docs/perfis-e-permissoes.md)
- [Banco de dados](docs/banco-de-dados.md)
- [Segurança e acesso (SSO e MFA)](docs/seguranca-e-acesso.md)
- [Kit de scripts](scripts/README.md)
- [Laboratório para testar de verdade](docs/laboratorio.md)
- [Roadmap](docs/roadmap.md)
- [Histórico de versões](CHANGELOG.md)

## Aviso sobre o nome

Atalaia Endpoint é um projeto pessoal e independente. **Não tem relação com nenhuma empresa, produto ou marca que use o nome "Atalaia".** Tanium, Microsoft Intune e outras marcas citadas pertencem aos seus donos e aparecem aqui só como referência.

## Autor e licença

Desenvolvido por **KaLeK** (William Da Silva Santos), analista de infraestrutura com 20 anos de experiência em Windows, Linux, Microsoft 365, Intune e automação.

Licença [MIT](LICENSE): pode usar, copiar e adaptar, inclusive em empresas, mantendo o aviso de copyright.

**Usar com a marca da sua empresa:** pode trocar o nome Atalaia e o logo pelos da sua empresa. Mantenha o arquivo LICENSE com o aviso de copyright (exigência da MIT) e a condição do autor: a tela de login deve continuar mostrando quem desenvolveu o sistema ("Desenvolvido por William Da Silva Santos (KaLeK)"). Passo a passo em [docs/personalizar-marca.md](docs/personalizar-marca.md). O banco usa o sql.js (MIT); ver [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

---

<a id="english"></a>

# Atalaia Endpoint · English

**Windows, Linux and macOS endpoint management in one place, open source and free.**

## ▶ [Click here to open the system](https://intuneoverseer.github.io/Atalaia-Endpoint/)

[![Atalaia Endpoint sign-in screen. Click to open the system](docs/img/01-login.png)](https://intuneoverseer.github.io/Atalaia-Endpoint/)

**Click the image** and the system opens on the sign-in screen, with the paladin guarding the tower. Every new visit starts there.

Atalaia Endpoint is a portfolio project inspired by enterprise endpoint management tools such as Tanium and Microsoft Intune. It has two parts:

1. **HTML dashboard (simulator):** a single file, nothing to install, running in the browser with 200 fictitious machines. It shows what operating inventory, fleet-wide questions, software deployment, patches and vulnerabilities would look like.
2. **Real script kit (`scripts/`):** does the actual work on Windows, Linux and macOS using only free tools: winget, the native Windows Update API, apt/dnf, Homebrew, WinRM/PsExec and Ansible.

▶ **Open the demo:** https://intuneoverseer.github.io/Atalaia-Endpoint/
(sign in as `admin`, `endpoint`, `analista`, `auditor`, `dba` or `dados` with any password)

## What it is and isn't (today)

| | Status in v0.3.2 |
|---|---|
| Dashboard | **Simulator.** Data is fictitious and stays in your browser. It does not connect to real machines yet. |
| Scripts | **Real.** They simulate by default and only change things with `-Apply` / `--apply`. A rollback manifest is written before any change. |
| Database | **Real SQLite** running in the browser (sql.js) with fictitious data, separate from the endpoint screens. See [banco-de-dados.md](docs/banco-de-dados.md#english). |
| Sign-in and access | **Demo.** Any password works and permissions are checked in the browser. Real SSO + MFA sign-in is designed in [seguranca-e-acesso.md](docs/seguranca-e-acesso.md#english), not implemented yet. |
| Plain-language questions | Work **by rules and keywords**, no artificial intelligence. Example: "Windows machines without Chrome". The database assistant works the same way. |
| AI agent | **None.** It is on the [roadmap](docs/roadmap.md) as an option for companies that need it, using a free local model. |
| Script testing | Linux tested end to end (simulate → apply → validate → rollback). Windows and macOS code-reviewed, **not yet run in a lab**. See [scripts/README.md](scripts/README.md). |

## Dashboard features

- **Sign-in with 6 fictitious users** and **separation of duties** (v0.3.1): the global administrator only grants access, the endpoint administrator deploys, fixes and approves, and the database belongs to the DBA. Each user has separate **endpoint** (none, read, operate with approval, administer) and **database** (none, query, data, structure) levels.
- **8 new modules in v0.3.0**, with fictitious data: Threats (MITRE ATT&CK alerts, isolate machine, kill process), Integrity, Performance, Policies, Sensitive data (always masked), Reports (8 ready-made, CSV, equivalent SQL, scheduled delivery), Integrations (including Zabbix and Grafana since v0.3.1, all simulated) and in-app Documentation. Since v0.3.2 the Documentation has an **animated guardian** (4 animations with speech balloons, play/pause and a tutorial for each screen) showing the planned architecture.
- **Database:** real SQLite with 15 fictitious tables, table browser and editor, SQL console with history and CSV, structure changes, undo, `.sqlite` download and a rule-based assistant (no AI).
- **Actions & audit (new)**, **Administration (new)** and **My profile (new):** 10 original avatars, 5 themes (Light default, Dark, Castle, Forest, High contrast), accent color and icons-only menu.
- Dashboard, Ask (fleet-wide questions), Endpoints, Discover (unmanaged devices), Software & Deploy, Patch (pilot → production rings), Vulnerabilities (CVEs and CIS checks).
- **Real script** button on every action: step by step, target list and downloadable scripts.
- Portuguese and English, mobile friendly, honors "reduce motion".

## How to use

**Demo:** open the link above, or download `index.html` (or the file from the [Release](https://github.com/IntuneOverseer/Atalaia-Endpoint/releases)) and open it in a browser. No server needed; offline it just falls back to system fonts.

**Real scripts:** see [scripts/README.md](scripts/README.md#english). Always: rehearse on one machine → rehearse the whole batch → run on the pilot group with `-Apply` → run the rest in batches → roll back with the saved manifest if needed.

## Name notice

Atalaia Endpoint is an independent personal project. **It is not affiliated with any company, product or brand that uses the name "Atalaia".** Tanium, Microsoft Intune and other brands mentioned belong to their owners and are cited for reference only.

## Author and license

Built by **KaLeK** (William Da Silva Santos), infrastructure analyst with 20 years of experience in Windows, Linux, Microsoft 365, Intune and automation.

[MIT](LICENSE) license.

**Use it with your company brand:** you may replace the Atalaia name and logo with your company's. Keep the LICENSE file with its copyright notice (required by MIT) and the author's condition: the sign-in screen must keep showing who built the system ("Built by William Da Silva Santos (KaLeK)"). Step by step in [docs/personalizar-marca.md](docs/personalizar-marca.md).

The database uses sql.js (MIT); see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
