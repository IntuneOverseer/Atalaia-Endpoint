# Changelog · Atalaia Endpoint

## v0.6.0 · 2026-12-28

### 🇧🇷 Português

- **Documentação nova:** a **Julie** explica no lugar do antigo desenho, com a fala sempre acima da cabeça.
- **Guias animados em forma de fluxo:** ícones no estilo do menu, um ponto de luz levando o pedido e a etapa atual acesa na cor do tema.
- **Registro do guia** e **linha do tempo** numerada: clique em qualquer passo.
- **Tutorial das telas e menu lateral** no mesmo estilo; clicar num passo faz a Julie explicar aquele passo.
- **Sem emojis** na interface.

### 🇺🇸 English

- **New Documentation:** **Julie** explains instead of the old cartoon, with her words always above her head.
- **Animated guides as a live flow:** icons matching the menu, a dot of light carrying the request and the current step lit in the theme colour.
- **Guide log** and numbered **timeline**: click any step.
- **Screen tutorials and side list** in the same style; clicking a step makes Julie explain it.
- **No emojis** in the interface.

## v0.5.9 · 2026-12-28

### 🇧🇷 Português

- **Menu só com ícones arrumado:** foto do perfil, temas e botão de restaurar centralizados; nomes de seção cortados viraram uma linha; sem barra de rolagem horizontal.
- **Nomes nas cores do tema:** no modo só ícones, ao deixar o mouse parado sobre um ícone, o nome aparece no estilo do sistema, no lugar da caixa branca do Windows.

### 🇺🇸 English

- **Icon-only menu fixed:** profile photo, themes and restore button centred; clipped section names became a thin line; no horizontal scrollbar.
- **Names in theme colours:** in icon-only mode, resting the mouse on an icon shows its name styled like the system, instead of the white Windows tooltip.

## v0.5.8 · 2026-12-28

### 🇧🇷 Português

- **Interface nova** na tela de entrada e dentro do sistema: letras maiores e mais leves, barras de rolagem finas e logo que acompanha o tema.
- **Julie na tela de entrada:** acompanha o mouse com os olhos e a cabeça, fecha os olhos na digitação da senha, explica o acesso do perfil escolhido e espera o clique em **Entrar** ou **Trocar usuário**. 136 frases por idioma, escritas à mão, sem repetir até acabar o assunto. Sem inteligência artificial.
- A fala da Julie nunca cobre o rosto: o rosto se ajusta ao tamanho da tela.
- **Ponteiro da entrada:** no computador, a seta dá lugar a uma bolinha com rastro, só na tela de login.
- **Três temas** (verde, branco suave e azul), no lugar dos cinco anteriores.
- **Mapa "Seu ecossistema Atalaia"** depois do login; só avança com **Pular** ou clicando em um módulo.
- **Avatares com foto** gerados no perfil, no lugar dos desenhos.
- Permissões, dados, banco e segurança continuam como antes.
- A Julie e as pessoas dos avatares não existem: são imagens geradas por IA como mera ilustração.

### 🇺🇸 English

- **New interface** on the sign-in screen and inside the system: larger, lighter type, thin scrollbars and a logo that follows the theme.
- **Julie on the sign-in screen:** follows the mouse with eyes and head, closes her eyes while the password is typed, explains the chosen profile and waits for **Sign in** or **Switch user**. 136 hand-written lines per language, no repeats until a topic is used up. No artificial intelligence.
- Julie's text never covers her face: the face resizes to fit the screen.
- **Sign-in pointer:** on computers the arrow becomes a dot with a trail, on the sign-in screen only.
- **Three themes** (green, soft white, blue) instead of the previous five.
- **"Your Atalaia ecosystem" map** after sign-in; it only moves on with **Skip** or by clicking a module.
- **Photo avatars** generated in the profile, replacing the drawings.
- Permissions, data, database and security are unchanged.
- Julie and the avatar people do not exist: they are AI-generated images used as illustration only.

## v0.3.2 · 2026-12-07

### 🇧🇷 Português

- **Guardião e guia animado na Documentação.** Um guardião (paladino) conduz 4 animações com balão de fala, que se movem sozinhas e falam com você pelo nome e pelo perfil. Exemplo: "Bruno, como Administrador de endpoint, aqui você faz deploy de forma simples".
  - **Visão geral:** console, servidor Linux, banco central e agente.
  - **Instalação do agente** na máquina (pacote, canal GPO/Ansible/Intune, registro com token).
  - **Como uma ação é aplicada:** pedido, aprovação, servidor, agente, simulação, rollback e auditoria.
  - **Monitoramento com Zabbix e Grafana:** do agente ao servidor, `/metrics` (Prometheus) e itens trapper.
  - Controles: tocar/pausar, próximo, voltar, reiniciar, velocidade (0,75x, 1x, 1,5x) e bolinhas por passo. Ao clicar em um item da lista, a página sobe sozinha até o conteúdo. Respeita "reduzir movimento" do sistema (começa pausado). Todas as animações estão marcadas como **arquitetura planejada (versão conectada)**: hoje o sistema é um simulador.
- **Tutorial de cada tela** na Documentação: o guardião fala em balões de HQ, um por passo; dá para ler tudo de uma vez ou usar **Guardião explica** (passo a passo automático, com pausar, próximo e voltar). Tem o ícone do menu, passos curtos, o que o seu perfil pode fazer ali e o botão **Abrir esta tela** (respeita as permissões).
- Nada mudou em permissões, dados, banco ou segurança. O código novo fica em um arquivo isolado (`src/part9g.js`) e, se falhar, a Documentação antiga continua funcionando.

### 🇺🇸 English

- **Guardian and animated guide in Documentation.** A guardian (paladin) leads 4 animations with a speech balloon. They run on their own and talk to you by name and role, for example "Bruno, as endpoint administrator, you deploy in a simple way here".
  - **Overview:** console, Linux server, central database and agent.
  - **Agent installation** on a machine (package, GPO/Ansible/Intune channel, token registration).
  - **How an action is applied:** request, approval, server, agent, dry-run, rollback and audit.
  - **Monitoring with Zabbix and Grafana:** from agent to server, `/metrics` (Prometheus) and trapper items.
  - Controls: play/pause, next, back, restart, speed (0.75x, 1x, 1.5x) and one dot per step. Clicking a list item scrolls the page to the content automatically. Honors the system "reduce motion" setting (starts paused). Every animation is labeled **planned architecture (connected version)**: today the system is a simulator.
- **Per-screen tutorial** in Documentation: the guardian speaks in comic-style balloons, one per step; read everything at once or use **Guardian explains** (automatic step by step, with pause, next and back). It has the menu icon, short steps, what your profile can do there and an **Open this screen** button (respects permissions).
- Nothing changed in permissions, data, database or security. The new code lives in an isolated file (`src/part9g.js`) and, if it fails, the old Documentation keeps working.

## v0.3.1 · 2026-12-05

### 🇧🇷 Português

- **Separação de funções nos perfis:**
  - **Marina Costa** agora é **Administradora global**: só cria usuários e dá permissões. Vê os endpoints em leitura e a auditoria; não implanta nem mexe no banco.
  - Novo usuário **Bruno Ramos** (`endpoint`), **Administrador de endpoint**: implanta, atualiza, remove, corrige, aplica e edita políticas e aprova o que o analista pede. Sem acesso ao banco.
  - **Rafael Lima** (analista) perdeu o acesso de consulta ao banco; o banco fica com o DBA e a analista de dados.
  - Nova opção **Dá permissões** na tela Administração, separada do nível em endpoints. Precisa existir pelo menos um administrador global ativo.
  - Os usuários salvos por versões anteriores no navegador não são mais lidos; a demonstração começa com os 6 usuários novos.
- **Zabbix e Grafana** em Integrações, simulados como os outros conectores. Em Configurar aparecem as métricas do parque (máquinas online, alertas abertos, aprovações pendentes, CPU e memória médias) no formato do `zabbix_sender` e no formato Prometheus (`/metrics`). Nada é enviado.
- **Janela de implantação:** os botões Cancelar, Script real e Confirmar e executar ficam fixos no rodapé, sempre visíveis em tela de notebook.
- **Tabela de usuários** cabe em tela de 1366 px sem esconder as colunas Ativo e Salvar.

### 🇺🇸 English

- **Separation of duties:** Marina Costa is now the **Global administrator** (only creates users and grants access; endpoints read-only; sees the audit log). New user **Bruno Ramos** (`endpoint`), **Endpoint administrator**: deploys, updates, removes, fixes, applies policies and approves the analyst's actions, with no database access. Rafael Lima lost database query access. New **Grants access** option in Administration, independent of the endpoint level. Users saved by older versions are no longer read.
- **Zabbix and Grafana** connectors in Integrations, simulated like the others, showing fleet metrics in `zabbix_sender` and Prometheus `/metrics` format. Nothing is sent.
- **Deploy dialog:** action buttons pinned to the bottom, always visible on laptop screens.
- **Users table** fits a 1366 px screen.

## v0.3.0 · 2026-12-05

### 🇧🇷 Português

- **8 módulos novos**, todos com dados fictícios, ações com aprovação e auditoria:
  - **Ameaças:** 26 alertas com tática e técnica MITRE ATT&CK, árvore de processos e linha de comando; investigar, marcar falso positivo, resolver, encerrar processo e isolar ou liberar máquina.
  - **Integridade:** 9 regras (hosts, chave Run, serviços, tarefas, /etc/passwd, sudoers, sshd_config, cron, LaunchDaemons) e 34 mudanças com hash antes e depois; marcar como esperada, suspeita (vira alerta em Ameaças) ou reverter.
  - **Desempenho:** CPU, memória, disco e inicialização por máquina, curva de 24 horas, processos que mais pesam; limpar disco e reiniciar.
  - **Políticas:** 8 políticas (criptografia, firewall, USB, senha, bloqueio de tela, SSH, atualização, Gatekeeper) com grupo, versão e conformidade; aplicar nas máquinas fora.
  - **Dados sensíveis:** 36 arquivos com CPF, cartão, listas de e-mail ou senhas, sempre mascarados; quarentena, aceitar risco e nova varredura.
  - **Relatórios:** 8 relatórios prontos com visualização, CSV e o SQL equivalente no Banco de dados; envios agendados (simulados).
  - **Integrações:** SIEM, ITSM, e-mail, webhook, chat e diretório, todas simuladas; nada sai do navegador.
  - **Documentação:** ajuda dentro do sistema, com busca, aberta para todos.
- **Menu com cadeado:** todos os módulos aparecem para todos; o que o perfil não permite fica apagado, com cadeado, e não abre. A tentativa fica na auditoria.
- **Permissões:** Leitura só vê; Operar faz triagem direto e manda para aprovação o que muda máquinas; Administrar faz tudo. Mudar grupo de política, ativar integração e aceitar risco de dado sensível são só do administrador.
- **Banco de dados:** 8 tabelas novas (alertas, integridade_eventos, desempenho, politicas, politicas_nao_conformes, dados_sensiveis, relatorios_agendados, integracoes). Bancos salvos da v0.2.0 recebem as tabelas novas sozinhos.
- **Auditoria:** categorias novas Segurança e Configuração.
- **Marca da empresa:** novo `docs/personalizar-marca.md` explica como trocar nome e logo, mantendo a licença e, na tela de login, o crédito a quem desenvolveu (agora com o nome completo do autor).

### 🇺🇸 English

- **8 new modules** with fictitious data, approval and audit: Threats (MITRE ATT&CK alerts, process tree, kill process, isolate/release machine), Integrity (9 rules, 34 changes, baseline/suspicious/revert), Performance (CPU, memory, disk, boot, 24 h curve, clean disk, restart), Policies (8 policies, groups, compliance, apply), Sensitive data (always masked, quarantine, accept risk, scan), Reports (8 ready-made, CSV, equivalent SQL, scheduled delivery), Integrations (all simulated) and in-app Documentation.
- **Locked menu items:** every module is listed; those outside the user's profile are greyed out with a lock and do not open. Attempts are audited.
- **Database:** 8 new tables, added automatically to databases saved by v0.2.0.
- **Audit:** new Security and Configuration categories.
- **Company branding:** new `docs/personalizar-marca.md` on replacing name and logo while keeping the license and the developer credit on the sign-in screen (now with the author's full name).

## v0.2.0 · 2026-12-05

### 🇧🇷 Português

- **Banco de dados (novo módulo):** SQLite 3.54.1 de verdade no navegador (sql.js 1.17.0, MIT), embutido no `index.html` e funcionando offline.
  - 7 tabelas fictícias geradas do inventário: lojas, máquinas, software instalado, patches, patches pendentes, vulnerabilidades e chamados.
  - Abas Tabelas (navegar, inserir, editar, excluir), Consulta SQL (histórico, CSV, Ctrl+Enter), Estrutura (colunas e tabelas) e Assistente.
  - Todo comando é classificado e exige o nível certo; consultas rodam com `query_only`, alterações em `SAVEPOINT`. `ATTACH` e transações manuais ficam bloqueados.
  - Desfazer as últimas 5 alterações, recriar o banco e baixar o arquivo `.sqlite`.
  - Assistente por regras, **sem IA**: entende frases conhecidas, mostra o SQL e só executa depois da confirmação.
- **Acesso separado por usuário:** 5 usuários fictícios (`admin`, `analista`, `auditor`, `dba`, `dados`), cada um com nível em endpoints e nível no banco. O menu mostra só o que cada um pode abrir.
- **Ações e auditoria (novo módulo):** logins, ações, aprovações, comandos SQL, tentativas bloqueadas e mudanças de acesso, com filtros e exportação CSV.
- **Administração (novo módulo):** criar usuários e mudar níveis, com travas (não tirar o próprio acesso de administrador, sempre um administrador ativo).
- **Meu perfil:** 10 avatares originais em SVG (paladino, DBA de óculos, cabelo cacheado, coque, arqueira, hacker do bem, suporte de boné, robô sentinela, mago e analista de barba), 5 temas (Claro padrão, Escuro, Castelo, Floresta e Alto contraste), cor de destaque e menu só com ícones. Abre clicando no avatar ou no nome, no rodapé do menu.
- **Tela de login:** mostra o banco de dados como recurso, uma torre de dados no reino e os 5 usuários de acesso rápido com avatar e nível.
- **Restaurar demonstração** agora é só do administrador e não apaga a auditoria.
- **Documentação:** novos `docs/banco-de-dados.md` e `docs/seguranca-e-acesso.md` (desenho de login real com SSO e MFA); perfis, arquitetura, roadmap e README atualizados; `THIRD-PARTY-NOTICES.md`.
- **Correções:** no celular, o menu lateral aberto ficava borrado por baixo do fundo escuro (defeito desde a v0.1.x); o selo "em breve" não quebra mais em duas linhas.
- O `index.html` passou de ~240 KB para ~1,3 MB por causa do SQLite embutido.
- O kit de scripts não mudou.

### 🇺🇸 English

- **Database (new module):** real SQLite 3.54.1 in the browser (sql.js 1.17.0, MIT), embedded in `index.html` and working offline: 7 fictitious tables, table browser and editor, SQL console with history and CSV, structure changes, undo (last 5), rebuild, `.sqlite` download and a rule-based assistant (no AI). Every command is classified and requires the right level; queries run with `query_only`, changes inside a `SAVEPOINT`; `ATTACH` and manual transactions are blocked.
- **Separate access per user:** 5 fictitious users, each with an endpoint level and a database level. The menu shows only what each one can open.
- **Actions & audit** and **Administration** (new modules), with CSV export and safety locks.
- **My profile:** 10 original SVG avatars, 5 themes (Light default, Dark, Castle, Forest, High contrast), accent color and icons-only menu, opened by clicking the avatar or name at the bottom of the menu.
- **Sign-in screen:** database feature, a data tower in the kingdom and the 5 quick-access users.
- **Reset demo** is now admin-only and keeps the audit log.
- **Docs:** new database and security/access (SSO + MFA design) docs; profiles, architecture, roadmap and README updated; `THIRD-PARTY-NOTICES.md`.
- **Fixes:** on mobile, the open side menu was blurred under the dark backdrop (bug since v0.1.x); the "coming soon" badge no longer wraps.
- `index.html` grew from ~240 KB to ~1.3 MB because of the embedded SQLite.
- The script kit is unchanged.

## v0.1.3 · 2026-12-04

### 🇧🇷 Português

- **Login a cada visita:** a sessão passou a valer só para a aba aberta (`sessionStorage`). Toda visita nova, ou uma aba nova, abre na tela de login com o paladino; um F5 na mesma aba mantém o usuário logado.
  - Antes, a sessão ficava guardada no `localStorage` e quem voltava ao link caía direto no painel, sem passar pelo login.
  - Uma sessão antiga, guardada pela v0.1.2, é apagada na primeira abertura.
- **README:** o print da tela de login virou o botão de entrada. Clicando na imagem, o sistema abre no login.
- O kit de scripts não mudou.

### 🇺🇸 English

- **Sign-in on every visit:** the session now lasts only for the open tab (`sessionStorage`). Every new visit, or new tab, opens on the sign-in screen with the paladin; a refresh in the same tab keeps the user signed in.
  - Before, the session was kept in `localStorage`, so returning visitors went straight to the dashboard and skipped the sign-in.
  - An old session saved by v0.1.2 is removed on first load.
- **README:** the sign-in screenshot is now the entry button. Clicking the image opens the system on the sign-in screen.
- The script kit is unchanged.

## v0.1.2 · 2026-12-04

### 🇧🇷 Português

- **Tela de login interativa:** formulário claro à esquerda e, à direita, um castelo de tijolos à noite com um paladino na torre (arte original em SVG).
  - Os olhos atrás do visor seguem o mouse; parado, ele de vez em quando olha para o reino.
  - Digitando a senha, ergue o escudo na frente do rosto. Com "mostrar senha", dá uma espiadinha.
  - Login errado: espada cruzada na defesa, escudo treme e aparece "Acesso negado".
  - Login certo: ergue a espada, as tochas aumentam e o portão do castelo se abre.
  - No reino, as janelas piscam como máquinas reportando e pacotes de telemetria voam até a torre.
- **3 perfis fictícios** (qualquer senha serve na demo), com botões de acesso rápido:
  - **Administrador:** vê e faz tudo, inclusive aprovar implantações.
  - **Analista:** consulta e cria implantações, que ficam "Aguardando aprovação" até um administrador aprovar ou rejeitar.
  - **Auditor:** somente leitura; os botões de ação ficam bloqueados.
- Cada ação mostra quem a criou. O usuário logado aparece no menu lateral, com o botão **Sair**.
- Texto de apresentação, "Desenvolvido por KaLeK" e troca PT/EN na própria tela de login.
- Respeita "reduzir movimento" do sistema.

### 🇺🇸 English

- **Interactive sign-in screen:** light form on the left and, on the right, a brick castle at night with a paladin on the tower (original SVG art).
  - The eyes behind the visor follow the mouse; when idle he glances down at the kingdom.
  - Typing the password raises the shield in front of his face. With "show password" he takes a peek.
  - Wrong sign-in: sword crossed in defense, shield shakes, "Access denied".
  - Correct sign-in: sword raised, torches flare and the castle gate opens.
  - In the kingdom, windows blink like reporting devices and telemetry packets fly to the tower.
- **3 fictitious profiles** (any password works in the demo), with quick-access buttons:
  - **Administrator:** sees and does everything, including approving deployments.
  - **Analyst:** queries and creates deployments, which stay "Awaiting approval" until an administrator approves or rejects them.
  - **Auditor:** read-only; action buttons are blocked.
- Each action shows who created it. The signed-in user appears in the side menu with a **Sign out** button.
- Intro text, "Built by KaLeK" and PT/EN switch on the sign-in screen itself.
- Honors the system "reduce motion" setting.

## v0.1.1 · 2026-12-04

### 🇧🇷 Português

- **Kit de scripts reais** (`scripts/`):
  - Windows: winget, API nativa do Windows Update, CIS, inventário e distribuição por WinRM ou PsExec.
  - Linux: apt e dnf.
  - macOS: Homebrew e softwareupdate.
  - Playbooks Ansible.
- **Todos os scripts simulam por padrão.** Para alterar é preciso `-Apply` / `--apply`. Antes de qualquer mudança, cada script grava um manifesto de rollback e, no fim, valida o resultado.
- **Botão "Script real"** em todas as ações (software, patch, CIS e inventário) e no assistente de deploy. Ele entrega, por plataforma, o passo a passo (ensaio → lote → execução → rollback), a lista de alvos (.txt ou inventário Ansible .ini) e os scripts para baixar. No macOS também gera um arquivo pronto para Intune ou Jamf, com os parâmetros embutidos.
- `catalog.json` reúne os IDs de pacote homologados (winget, apt, dnf e brew) num só lugar.
- **Correção:** o rótulo "Piloto" aparecia em português na interface em inglês.

### 🇺🇸 English

- **Real script kit** (`scripts/`):
  - Windows: winget, native Windows Update API, CIS, inventory and WinRM/PsExec distribution.
  - Linux: apt and dnf.
  - macOS: Homebrew and softwareupdate.
  - Ansible playbooks.
- **Every script simulates by default.** Changes need `-Apply` / `--apply`. Before changing anything each script writes a rollback manifest, and it validates the result afterwards.
- **"Real script" button** on every action (software, patch, CIS, inventory) and in the deploy wizard. Per platform it gives you the steps (rehearse → batch → run → rollback), the target list (.txt or Ansible .ini) and the scripts to download. On macOS it also produces a ready-to-upload Intune/Jamf file with the parameters baked in.
- `catalog.json` keeps the approved package IDs for winget, apt, dnf and brew in one place.
- **Fix:** the "Pilot" label showed in Portuguese in the English UI.

## v0.1.0 · 2026-12-04

- First wave: Dashboard, Ask, Endpoints, Discover, Software & Deploy, Patch, Vulnerabilities/CIS (simulator with fictitious data, PT-BR/EN).
