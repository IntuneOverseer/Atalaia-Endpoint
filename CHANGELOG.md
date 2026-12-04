# Changelog · Atalaia Endpoint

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
