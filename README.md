# Atalaia Endpoint

🇧🇷 Português · [🇺🇸 English](#english)

**Gestão de endpoints Windows, Linux e macOS em um só lugar, de código aberto e gratuita.**

## ▶ [Clique aqui para abrir o sistema](https://intuneoverseer.github.io/Atalaia-Endpoint/)

[![Tela de login do Atalaia Endpoint. Clique para abrir o sistema](docs/img/01-login.png)](https://intuneoverseer.github.io/Atalaia-Endpoint/)

**Clique na imagem** e o sistema abre na tela de login, com o paladino de guarda na torre. Toda visita nova começa por ela.

[![Abrir o sistema](https://img.shields.io/badge/%E2%96%B6%20Abrir%20o%20sistema-Atalaia%20Endpoint-0a63e8?style=for-the-badge)](https://intuneoverseer.github.io/Atalaia-Endpoint/)

Abre direto no navegador, sem instalar nada. Entre com `admin`, `analista` ou `auditor` e qualquer senha.

O Atalaia Endpoint é um projeto de portfólio inspirado em ferramentas corporativas de gestão de endpoints, como o Tanium e o Microsoft Intune. Ele tem duas partes:

1. **Painel em HTML (simulador):** um único arquivo, sem instalação, que roda no navegador com 200 máquinas fictícias. Mostra como seria operar inventário, perguntas a todas as máquinas, implantação de software, patches e vulnerabilidades.
2. **Kit de scripts reais (`scripts/`):** faz o trabalho de verdade em Windows, Linux e macOS usando só ferramentas gratuitas: winget, a API nativa do Windows Update, apt/dnf, Homebrew, WinRM/PsExec e Ansible.

▶ **Abrir a demonstração:** https://intuneoverseer.github.io/Atalaia-Endpoint/
(entre com `admin`, `analista` ou `auditor` e qualquer senha)

## O que é e o que não é (hoje)

| | Situação na v0.1.3 |
|---|---|
| Painel | **Simulador.** Os dados são fictícios e ficam só no seu navegador. O painel ainda não se conecta a máquinas reais. |
| Scripts | **Reais.** Simulam por padrão e só alteram com `-Apply` / `--apply`. Gravam um manifesto de rollback antes de mudar qualquer coisa. |
| Perguntas em linguagem natural | Funcionam **por regras e palavras-chave**, sem inteligência artificial. Exemplo: "quais Windows estão sem o Chrome?". |
| Agente de IA | **Não tem.** Está no [roadmap](docs/roadmap.md) como opção para empresas que precisarem, com modelo local e gratuito. |
| Testes dos scripts | Linux testado de ponta a ponta (simulação → aplicar → validar → rollback). Windows e macOS revisados no código, **ainda sem execução em laboratório**. Detalhes em [scripts/README.md](scripts/README.md#como-foi-testado). |

## Funcionalidades do painel

- **Login com 3 perfis fictícios** e controle de acesso:
  - **Administrador:** faz tudo, inclusive aprovar implantações.
  - **Analista:** consulta e cria implantações, que esperam aprovação.
  - **Auditor:** somente leitura.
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
- [Kit de scripts](scripts/README.md)
- [Laboratório para testar de verdade](docs/laboratorio.md)
- [Roadmap](docs/roadmap.md)
- [Histórico de versões](CHANGELOG.md)

## Aviso sobre o nome

Atalaia Endpoint é um projeto pessoal e independente. **Não tem relação com nenhuma empresa, produto ou marca que use o nome "Atalaia".** Tanium, Microsoft Intune e outras marcas citadas pertencem aos seus donos e aparecem aqui só como referência.

## Autor e licença

Desenvolvido por **KaLeK** (William Da Silva Santos), analista de infraestrutura com 20 anos de experiência em Windows, Linux, Microsoft 365, Intune e automação.

Licença [MIT](LICENSE): pode usar, copiar e adaptar, inclusive em empresas, mantendo o aviso de copyright.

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
(sign in as `admin`, `analista` or `auditor` with any password)

## What it is and isn't (today)

| | Status in v0.1.3 |
|---|---|
| Dashboard | **Simulator.** Data is fictitious and stays in your browser. It does not connect to real machines yet. |
| Scripts | **Real.** They simulate by default and only change things with `-Apply` / `--apply`. A rollback manifest is written before any change. |
| Plain-language questions | Work **by rules and keywords**, no artificial intelligence. Example: "Windows machines without Chrome". |
| AI agent | **None.** It is on the [roadmap](docs/roadmap.md) as an option for companies that need it, using a free local model. |
| Script testing | Linux tested end to end (simulate → apply → validate → rollback). Windows and macOS code-reviewed, **not yet run in a lab**. See [scripts/README.md](scripts/README.md). |

## Dashboard features

- **Sign-in with 3 fictitious profiles** and access control: Administrator (everything, approves deployments), Analyst (queries and creates deployments that await approval), Auditor (read-only).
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
