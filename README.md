# Atalaia Endpoint

🇧🇷 Português · [🇺🇸 English](#english)

**Gestão de endpoints Windows, Linux e macOS em um só lugar, de código aberto e gratuita.**

<p align="center"><a href="https://intuneoverseer.github.io/Atalaia-Endpoint/"><img src="docs/img/banner-v058.gif" alt="Atalaia Endpoint: clique para testar no navegador" width="100%"></a></p>

<p align="center"><b><a href="https://intuneoverseer.github.io/Atalaia-Endpoint/">▶ CLIQUE AQUI PARA TESTAR NO NAVEGADOR</a></b><br>Sem instalar nada. Entre com <code>admin</code>, <code>endpoint</code>, <code>analista</code>, <code>auditor</code>, <code>dba</code> ou <code>dados</code> e qualquer senha.</p>

## 🆕 v0.6.0: a Julie explica o sistema

![Guia animado · Animated guide](docs/img/v060-guia-animado.gif)

- **Documentação nova:** a **Julie** explica no lugar do antigo desenho, com a fala sempre acima da cabeça.
- **Guias animados em forma de fluxo:** ícones no estilo do menu, um ponto de luz levando o pedido e a etapa atual acesa na cor do tema.
- **Registro do guia** e **linha do tempo** numerada: clique em qualquer passo.
- **Tutorial das telas e menu lateral** no mesmo estilo; clicar num passo faz a Julie explicar aquele passo.
- **Sem emojis** na interface.

| | |
|---|---|
| ![Tema branco · White theme](docs/img/v060-01-guia-branco.png) | ![Tema verde · Green theme](docs/img/v060-02-guia-verde.png) |

![Tutorial das telas · Screen tutorial](docs/img/v060-03-tutorial-azul.png)

## 🧭 v0.5.9: menu só com ícones

- **Menu só com ícones arrumado:** foto do perfil, temas e botão de restaurar centralizados; nomes de seção cortados viraram uma linha; sem barra de rolagem horizontal.
- **Nomes nas cores do tema:** no modo só ícones, ao deixar o mouse parado sobre um ícone, o nome aparece no estilo do sistema, no lugar da caixa branca do Windows.

![Nomes do menu nos três temas · Menu names in the three themes](docs/img/v059-menu-nomes.png)

## ✨ Novidades da v0.5.8: cara nova

- **Nova tela de entrada** com a **Julie**, que acompanha o mouse com os olhos e a cabeça, fecha os olhos quando você digita a senha e explica o acesso de cada perfil. Ela não entra sozinha: você clica em **Entrar** ou **Trocar usuário**. As frases são prontas e variadas, **sem inteligência artificial**.
- **Três temas:** verde, branco suave e azul.
- **Mapa do ecossistema** depois do login: um clique leva direto ao módulo.
- **Avatares com foto** gerados com um clique no perfil, menu lateral com ícones, letras maiores e barras de rolagem finas.

| | |
|---|---|
| ![Tela de entrada](docs/img/v058-01-login.png) | ![Julie explicando o perfil](docs/img/v058-02-julie.png) |
| ![Tema branco](docs/img/v058-07-tema-branco.png) | ![Tema azul](docs/img/v058-08-tema-azul.png) |
| ![Mapa do ecossistema](docs/img/v058-03-ecossistema.png) | ![Painel](docs/img/v058-04-painel.png) |

<sub>A Julie e as pessoas dos avatares não existem: são imagens geradas por IA, usadas como mera ilustração.</sub>

O Atalaia Endpoint é um projeto de portfólio inspirado em ferramentas corporativas de gestão de endpoints, como o Tanium e o Microsoft Intune. Ele tem duas partes:

1. **Painel em HTML (simulador):** um único arquivo, sem instalação, que roda no navegador com 200 máquinas fictícias. Mostra como seria operar inventário, perguntas a todas as máquinas, implantação de software, patches e vulnerabilidades. Desde a v0.2.0 também traz um **banco de dados SQLite de verdade**, auditoria e controle de acesso por usuário.
2. **Kit de scripts reais (`scripts/`):** faz o trabalho de verdade em Windows, Linux e macOS usando só ferramentas gratuitas: winget, a API nativa do Windows Update, apt/dnf, Homebrew, WinRM/PsExec e Ansible.

▶ **Abrir a demonstração:** https://intuneoverseer.github.io/Atalaia-Endpoint/
(entre com `admin`, `endpoint`, `analista`, `auditor`, `dba` ou `dados` e qualquer senha)

## O que é e o que não é (hoje)

| | Situação na v0.6.0 |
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
- **Meu perfil:** avatar com foto gerado automaticamente, 3 temas (verde padrão, branco suave e azul), menu só com ícones e idioma.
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
| | |
|---|---|
| ![Perguntar](docs/img/v058-05-perguntar.png) | ![Patch](docs/img/v058-06-patch.png) |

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

<p align="center"><a href="https://intuneoverseer.github.io/Atalaia-Endpoint/"><img src="docs/img/banner-v058.gif" alt="Atalaia Endpoint: click to try it in your browser" width="100%"></a></p>

<p align="center"><b><a href="https://intuneoverseer.github.io/Atalaia-Endpoint/">▶ CLICK HERE TO TRY IT IN YOUR BROWSER</a></b><br>Nothing to install. Sign in as <code>admin</code>, <code>endpoint</code>, <code>analista</code>, <code>auditor</code>, <code>dba</code> or <code>dados</code> with any password.</p>

## 🆕 v0.6.0: Julie explains the system

![Guia animado · Animated guide](docs/img/v060-guia-animado.gif)

- **New Documentation:** **Julie** explains instead of the old cartoon, with her words always above her head.
- **Animated guides as a live flow:** icons matching the menu, a dot of light carrying the request and the current step lit in the theme colour.
- **Guide log** and numbered **timeline**: click any step.
- **Screen tutorials and side list** in the same style; clicking a step makes Julie explain it.
- **No emojis** in the interface.

| | |
|---|---|
| ![Tema branco · White theme](docs/img/v060-01-guia-branco.png) | ![Tema verde · Green theme](docs/img/v060-02-guia-verde.png) |

![Tutorial das telas · Screen tutorial](docs/img/v060-03-tutorial-azul.png)

## 🧭 v0.5.9: icon-only menu

- **Icon-only menu fixed:** profile photo, themes and restore button centred; clipped section names became a thin line; no horizontal scrollbar.
- **Names in theme colours:** in icon-only mode, resting the mouse on an icon shows its name styled like the system, instead of the white Windows tooltip.

![Nomes do menu nos três temas · Menu names in the three themes](docs/img/v059-menu-nomes.png)

## ✨ New in v0.5.8: a whole new look

- **New sign-in screen** with **Julie**, who follows your mouse with her eyes and head, closes her eyes while you type the password and explains what each profile can do. She never signs you in by herself: you click **Sign in** or **Switch user**. Her lines are pre-written and varied, **no artificial intelligence**.
- **Three themes:** green, soft white and blue.
- **Ecosystem map** after sign-in: one click opens the module.
- **Photo avatars** generated with one click in your profile, icon side menu, larger type and thin scrollbars.

<sub>Julie and the people in the avatars do not exist: they are AI-generated images, used as illustration only.</sub>

Atalaia Endpoint is a portfolio project inspired by enterprise endpoint management tools such as Tanium and Microsoft Intune. It has two parts:

1. **HTML dashboard (simulator):** a single file, nothing to install, running in the browser with 200 fictitious machines. It shows what operating inventory, fleet-wide questions, software deployment, patches and vulnerabilities would look like.
2. **Real script kit (`scripts/`):** does the actual work on Windows, Linux and macOS using only free tools: winget, the native Windows Update API, apt/dnf, Homebrew, WinRM/PsExec and Ansible.

▶ **Open the demo:** https://intuneoverseer.github.io/Atalaia-Endpoint/
(sign in as `admin`, `endpoint`, `analista`, `auditor`, `dba` or `dados` with any password)

## What it is and isn't (today)

| | Status in v0.6.0 |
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
- **Actions & audit (new)**, **Administration (new)** and **My profile:** auto-generated photo avatar, 3 themes (green default, soft white and blue) and icons-only menu.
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
