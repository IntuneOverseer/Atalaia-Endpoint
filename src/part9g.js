
/* ===================== v0.6.0 · JULIE E GUIA ANIMADO NA DOCUMENTAÇÃO =====================
   Arquivo isolado: só ADICIONA páginas à tela Documentação. Não altera dados, permissões, banco nem outras telas.
   Tudo aqui é protegido por try/catch: se algo falhar, a Documentação antiga continua funcionando.
   As animações mostram a ARQUITETURA PLANEJADA (versão conectada). Hoje o sistema é um simulador. */

const G={scene:null,i:0,el:0,playing:false,speed:1,raf:0,last:0,done:false};
const gAll=(sel,r)=>Array.from((r||document).querySelectorAll(sel));
const G_REDUCED=(()=>{try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
const G_W=920, G_H=420, G_LANE=96;

function gCtx(){
 const u=me()||{name:'visitante',ep:'read',title:{pt:'visitante',en:'visitor'}};
 const n=String(u.name||'').split(' ')[0]||'visitante';
 const r=(uTitle(u)||'').toLowerCase();
 const mode=u.acc?'acc':u.ep==='admin'?'deploy':u.ep==='operate'?'ask':'view';
 return {n,r,mode,u};
}
const gS=(pt,en)=>S.lang==='pt'?pt:en;

/* ---------- cenas: nós, setas e passos (texto muda conforme o login) ---------- */
const G_SCENES=[
{id:'g_overview',ic:'bolt',t:{pt:'Visão geral: como tudo se encaixa',en:'Overview: how it all fits'},
 nodes:[
  {id:'console',x:130,y:110,l:{pt:'Console web',en:'Web console'},s:{pt:'onde você está',en:'where you are'}},
  {id:'server',x:430,y:110,l:{pt:'Servidor Linux',en:'Linux server'},s:{pt:'API · regras · auditoria',en:'API · rules · audit'}},
  {id:'agent',x:730,y:110,l:{pt:'Agente leve',en:'Light agent'},s:{pt:'em cada máquina',en:'on every machine'}},
  {id:'db',x:430,y:235,l:{pt:'Banco central',en:'Central database'},s:{pt:'um papel por nível',en:'one role per level'}}],
 steps:[
  {at:'console',t:c=>[`Oi, ${c.n}! Eu sou a Julie. Vou mostrar como o Atalaia Endpoint funciona de verdade, num passeio curto. Pode deixar rodar sozinho ou usar Próximo.`,
                       `Hi, ${c.n}! I'm Julie. I'll show how Atalaia Endpoint really works in a short tour. Let it run on its own or use Next.`]},
  {at:'console',t:c=>[c.mode==='deploy'?`Este é o console web. Como ${c.r}, você implanta, corrige e aprova ações das máquinas.`:
                       c.mode==='ask'?`Este é o console web. Como ${c.r}, você consulta tudo e pede ações; o administrador de endpoint aprova.`:
                       c.mode==='acc'?`Este é o console web. Como ${c.r}, você cuida de usuários e permissões, e vê os endpoints só em leitura.`:
                       `Este é o console web. Como ${c.r}, você consulta o que o seu perfil permite, sem executar ações nas máquinas.`,
                       c.mode==='deploy'?`This is the web console. As ${c.r}, you deploy, fix and approve machine actions.`:
                       c.mode==='ask'?`This is the web console. As ${c.r}, you query everything and request actions; the endpoint administrator approves.`:
                       c.mode==='acc'?`This is the web console. As ${c.r}, you manage users and permissions, and see endpoints read-only.`:
                       `This is the web console. As ${c.r}, you query what your profile allows, without running actions on machines.`]},
  {at:'server',e:['console','server'],t:c=>[`O console conversa com um servidor Linux da própria empresa (hospedagem interna). Ele confere quem você é, aplica as permissões e registra tudo na auditoria.`,
                       `The console talks to a Linux server hosted by the company itself. It checks who you are, applies permissions and records everything in the audit log.`]},
  {at:'db',e:['server','db'],t:c=>[`O servidor guarda os dados num banco central, como PostgreSQL ou SQL Server. Quem mexe na estrutura é o DBA. Quem implanta não mexe no banco.`,
                       `The server keeps data in a central database such as PostgreSQL or SQL Server. The DBA owns its structure. Whoever deploys does not touch the database.`]},
  {at:'agent',e:['server','agent'],t:c=>[`Em cada máquina roda um agente leve. Ele só liga para o servidor, por HTTPS. Ninguém de fora consegue conectar nele.`,
                       `A light agent runs on every machine. It only calls the server, over HTTPS. Nobody from outside can connect to it.`]},
  {at:'agent',t:c=>[`O agente envia inventário, patches e métricas e executa as ações aprovadas. Toda ação passa por simulação, aprovação e rollback.`,
                       `The agent sends inventory, patches and metrics and runs approved actions. Every action goes through dry-run, approval and rollback.`]},
  {at:'server',t:c=>[`Importante, ${c.n}: hoje isso é um simulador no navegador, com dados fictícios. O servidor e o agente reais estão no roadmap. Esta é a arquitetura planejada.`,
                       `Important, ${c.n}: today this is a browser simulator with fictitious data. The real server and agent are on the roadmap. This is the planned architecture.`]}]},

{id:'g_install',ic:'software',t:{pt:'Instalação do agente na máquina',en:'Installing the agent on a machine'},
 nodes:[
  {id:'server',x:130,y:110,l:{pt:'Servidor Linux',en:'Linux server'},s:{pt:'gera o pacote',en:'builds the package'}},
  {id:'pack',x:350,y:110,l:{pt:'Pacote do agente',en:'Agent package'},s:{pt:'com endereço e token',en:'with address and token'}},
  {id:'chan',x:570,y:110,l:{pt:'Canal de distribuição',en:'Distribution channel'},s:{pt:'GPO · Ansible · Intune',en:'GPO · Ansible · Intune'}},
  {id:'mach',x:790,y:110,l:{pt:'Máquina',en:'Machine'},s:{pt:'Windows · Linux · macOS',en:'Windows · Linux · macOS'}}],
 steps:[
  {at:'server',t:c=>[`${c.n}, vamos ver como o agente chega até uma máquina. Tudo começa no servidor.`,`${c.n}, let's see how the agent reaches a machine. It all starts on the server.`]},
  {at:'pack',e:['server','pack'],t:c=>[`O servidor monta o pacote do agente já com o endereço dele e um token de registro. Um instalador pequeno por sistema: Windows, Linux e macOS.`,
                       `The server builds the agent package with its own address and a registration token. One small installer per system: Windows, Linux and macOS.`]},
  {at:'chan',e:['pack','chan'],t:c=>[`Você escolhe o canal que a empresa já usa: GPO com PsExec nos Windows das lojas, Ansible nos Linux, Intune onde a máquina já é gerenciada.`,
                       `You pick the channel the company already uses: GPO with PsExec on store Windows machines, Ansible on Linux, Intune where the machine is already managed.`]},
  {at:'mach',e:['chan','mach'],t:c=>[`Na máquina, o agente sobe como serviço e se registra no servidor com o token. A descoberta já mostra, hoje, quais dispositivos ainda estão sem agente.`,
                       `On the machine, the agent starts as a service and registers with the server using the token. Discovery already shows, today, which devices still have no agent.`]},
  {at:'server',e:['mach','server'],t:c=>[`O servidor confirma. A máquina aparece em Endpoints e começa a enviar inventário. Remover o agente é só desinstalar o serviço, a qualquer hora.`,
                       `The server confirms. The machine shows up in Endpoints and starts sending inventory. Removing the agent is just uninstalling the service, any time.`]},
  {at:'mach',t:c=>[`Lembrete: esta é a versão conectada, planejada. Na demonstração, o botão Instalar agente da tela Descoberta simula esse caminho.`,
                       `Reminder: this is the planned connected version. In the demo, the Install agent button on the Discover screen simulates this path.`]}]},

{id:'g_deploy',ic:'bolt',t:{pt:'Como uma ação é aplicada (deploy)',en:'How an action is applied (deploy)'},
 nodes:[
  {id:'you',x:110,y:110,l:{pt:'Você',en:'You'},s:{pt:'pede a ação',en:'ask for the action'}},
  {id:'appr',x:330,y:110,l:{pt:'Aprovação',en:'Approval'},s:{pt:'administrador de endpoint',en:'endpoint administrator'}},
  {id:'server',x:550,y:110,l:{pt:'Servidor Linux',en:'Linux server'},s:{pt:'confere e envia',en:'checks and sends'}},
  {id:'agent',x:790,y:110,l:{pt:'Agente',en:'Agent'},s:{pt:'executa na máquina',en:'runs on the machine'}},
  {id:'audit',x:550,y:235,l:{pt:'Auditoria',en:'Audit log'},s:{pt:'quem, o quê, quando',en:'who, what, when'}}],
 steps:[
  {at:'you',t:c=>[c.mode==='deploy'?`${c.n}, como ${c.r}, aqui você faz deploy de forma simples: escolhe o software e os alvos e confirma. A sua ação roda direto, sem esperar ninguém.`:
                       c.mode==='ask'?`${c.n}, como ${c.r}, você escolhe o software e os alvos e pede a ação. Ela espera a aprovação do administrador de endpoint antes de rodar.`:
                       c.mode==='acc'?`${c.n}, como ${c.r}, você não faz deploy: o seu papel é dar permissões. Quem implanta é o administrador de endpoint. Veja como funciona.`:
                       `${c.n}, como ${c.r}, você não faz deploy: o seu perfil só consulta. Quem implanta é o administrador de endpoint. Veja como funciona.`,
                       c.mode==='deploy'?`${c.n}, as ${c.r}, you deploy in a simple way: pick the software and targets and confirm. Your action runs right away, with no one to wait for.`:
                       c.mode==='ask'?`${c.n}, as ${c.r}, you pick the software and targets and request the action. It waits for the endpoint administrator's approval before running.`:
                       c.mode==='acc'?`${c.n}, as ${c.r}, you do not deploy: your role is granting access. The endpoint administrator deploys. See how it works.`:
                       `${c.n}, as ${c.r}, you do not deploy: your profile only queries. The endpoint administrator deploys. See how it works.`]},
  {at:'you',t:c=>[`Passo 1: na tela Software e Deploy, clique em Implantar, Atualizar ou Remover no programa que quiser.`,`Step 1: on the Software & Deploy screen, click Install, Update or Remove on the program you want.`]},
  {at:'you',t:c=>[`Passo 2: escolha os alvos e confira o resumo e o comando exato. Passo 3: clique em Confirmar e executar. Os botões ficam sempre visíveis no rodapé da janela.`,
                       `Step 2: pick the targets and check the summary and the exact command. Step 3: click Confirm and run. The buttons always stay visible at the bottom of the dialog.`]},
  {at:'appr',e:['you','appr'],t:c=>[`Quem só opera vê a ação ir para aprovação. O administrador de endpoint abre Ações, confere e aprova ou rejeita. Quem administra pula esta etapa.`,
                       `Whoever only operates sees the action go to approval. The endpoint administrator opens Actions, reviews and approves or rejects. Whoever administers skips this step.`]},
  {at:'server',e:['appr','server'],t:c=>[`O servidor registra a ação, confere a permissão de novo e manda a ordem para os agentes dos alvos.`,`The server records the action, checks permission again and sends the order to the agents of the targets.`]},
  {at:'agent',e:['server','agent'],t:c=>[`O agente executa primeiro em simulação. Depois aplica de verdade, em lotes, e grava o manifesto de rollback antes de mudar qualquer coisa.`,
                       `The agent first runs a dry-run. Then it applies for real, in batches, and writes the rollback manifest before changing anything.`]},
  {at:'audit',e:['server','audit'],t:c=>[`Tudo vai para a auditoria: quem pediu, quem aprovou, o que mudou e o resultado. Deu errado? Use o rollback guardado.`,
                       `Everything goes to the audit log: who asked, who approved, what changed and the result. Something went wrong? Use the saved rollback.`]},
  {at:'you',t:c=>[`Quer ver na prática, ${c.n}? Abra Software e Deploy no menu. Na demonstração isso tudo acontece dentro do navegador, com dados fictícios.`,
                       `Want to see it in practice, ${c.n}? Open Software & Deploy in the menu. In the demo all of this happens inside the browser, with fictitious data.`]}]},

{id:'g_monitor',ic:'performance',t:{pt:'Monitoramento: Zabbix e Grafana',en:'Monitoring: Zabbix and Grafana'},
 nodes:[
  {id:'agent',x:130,y:110,l:{pt:'Agente',en:'Agent'},s:{pt:'coleta as métricas',en:'collects metrics'}},
  {id:'server',x:390,y:110,l:{pt:'Servidor Linux',en:'Linux server'},s:{pt:'guarda e calcula',en:'stores and computes'}},
  {id:'prom',x:650,y:70,l:{pt:'Prometheus',en:'Prometheus'},s:{pt:'busca em /metrics',en:'scrapes /metrics'}},
  {id:'graf',x:820,y:195,l:{pt:'Grafana',en:'Grafana'},s:{pt:'painéis',en:'dashboards'}},
  {id:'zbx',x:560,y:215,l:{pt:'Zabbix',en:'Zabbix'},s:{pt:'itens trapper',en:'trapper items'}}],
 steps:[
  {at:'agent',t:c=>[`${c.n}, vamos ver o caminho dos dados de monitoramento. O agente coleta CPU, memória, disco, patches pendentes e alertas, a cada poucos minutos.`,
                       `${c.n}, let's follow the monitoring data. The agent collects CPU, memory, disk, pending patches and alerts every few minutes.`]},
  {at:'server',e:['agent','server'],t:c=>[`Os valores chegam ao servidor, que guarda o histórico e calcula as métricas do parque inteiro: máquinas online, alertas abertos, aprovações pendentes.`,
                       `The values reach the server, which keeps the history and computes fleet-wide metrics: machines online, open alerts, pending approvals.`]},
  {at:'prom',e:['server','prom'],t:c=>[`Para o Grafana, o servidor publica um endereço /metrics no formato Prometheus. O Prometheus busca ali de tempos em tempos.`,
                       `For Grafana, the server publishes a /metrics address in Prometheus format. Prometheus scrapes it periodically.`]},
  {at:'graf',e:['prom','graf'],t:c=>[`O Grafana lê o Prometheus e monta os painéis que a equipe já usa. Nenhum painel novo para aprender.`,
                       `Grafana reads Prometheus and builds the dashboards the team already uses. No new dashboards to learn.`]},
  {at:'zbx',e:['server','zbx'],t:c=>[`Para o Zabbix, o servidor envia os mesmos valores para itens do tipo trapper, como faz o zabbix_sender, na porta 10051. Os alertas continuam com a sua equipe.`,
                       `For Zabbix, the server sends the same values to trapper items, like zabbix_sender does, on port 10051. Alerting stays with your team.`]},
  {at:'server',t:c=>[gS(`Em Integrações você já vê os dois conectores simulados, com as métricas no formato real. ${can('in-tog')?'Como você administra endpoints, pode ligar e desligar cada um quando quiser.':'Quem liga e desliga cada um é o administrador de endpoint.'}`,
                          `In Integrations you already see both simulated connectors, with metrics in the real format. ${can('in-tog')?'Since you administer endpoints, you can turn each one on and off whenever you like.':'The endpoint administrator turns each one on and off.'}`),
                       null]},
  {at:'agent',t:c=>[`O que existe hoje é simulado: nada sai do navegador. A coleta real, o /metrics e o envio ao Zabbix estão no roadmap.`,
                       `What exists today is simulated: nothing leaves the browser. Real collection, /metrics and the Zabbix sender are on the roadmap.`]}]}
];

G_SCENES.forEach(sc=>sc.nodes.forEach(n=>{n.y+=70;}));

/* ---------- tutorial por tela (texto simples; **negrito** vira destaque) ---------- */
const G_GUIDE={
dashboard:[['Veja os números do parque: máquinas online, patches em dia e vulnerabilidades por gravidade.','See the fleet numbers: machines online, patches up to date and vulnerabilities by severity.'],
 ['Clique em um cartão para ir direto à tela do assunto.','Click a card to jump straight to that topic’s screen.'],
 ['Em **Máquinas de maior risco**, abra uma máquina para ver os detalhes.','In **Highest-risk machines**, open a machine to see its details.'],
 ['Use **Ações**, no topo, para acompanhar o que está em andamento.','Use **Actions**, at the top, to follow what is in progress.']],
ask:[['Monte a pergunta: escolha o que obter (por exemplo, a versão do Chrome) e onde (por exemplo, nos Windows).','Build the question: pick what to get (for example the Chrome version) and where (for example on Windows).'],
 ['Ou escreva em português ou inglês: “quais Windows estão sem o Chrome?”.','Or type it in Portuguese or English: “Windows machines without Chrome”.'],
 ['Clique em **Perguntar**. As respostas chegam máquina por máquina.','Click **Ask**. Answers arrive machine by machine.'],
 ['Funciona por regras e palavras-chave, sem IA. O resultado pode virar uma ação.','It works by rules and keywords, no AI. The result can become an action.']],
endpoints:[['Filtre por sistema, estado ou texto.','Filter by system, status or text.'],
 ['Clique numa máquina para abrir o detalhe: software, patches e vulnerabilidades.','Click a machine to open its details: software, patches and vulnerabilities.'],
 ['Selecione várias máquinas para agir em lote.','Select several machines to act in bulk.'],
 ['Máquinas isoladas aparecem marcadas.','Isolated machines are marked.']],
discover:[['Veja os dispositivos da rede que ainda não têm agente.','See the network devices that still have no agent.'],
 ['Clique em **Instalar agente** para trazer o dispositivo para a gestão.','Click **Install agent** to bring the device under management.'],
 ['Use **Ignorar** para o que não é do parque.','Use **Ignore** for what is not part of the fleet.'],
 ['Instalar muda máquinas: quem só opera pede aprovação.','Installing changes machines: whoever only operates asks for approval.']],
software:[['Escolha o programa na lista.','Pick the program in the list.'],
 ['Clique em **Implantar**, **Atualizar** ou **Remover**.','Click **Install**, **Update** or **Remove**.'],
 ['Escolha os alvos e confira o resumo e o comando exato.','Pick the targets and check the summary and the exact command.'],
 ['Clique em **Confirmar e executar**. Acompanhe o progresso em **Ações**.','Click **Confirm and run**. Follow progress in **Actions**.'],
 ['**Script real** mostra o passo a passo e os scripts para baixar.','**Real script** shows the step by step and the scripts to download.']],
patch:[['Veja os anéis: primeiro o piloto, depois a produção.','See the rings: pilot first, then production.'],
 ['Aplique primeiro no **piloto** e espere os resultados.','Apply to the **pilot** first and wait for the results.'],
 ['Se estiver tudo bem, libere para **todos**.','If all is well, release to **everyone**.'],
 ['Use as exceções para máquinas que não devem receber a atualização.','Use exceptions for machines that must not get the update.']],
performance:[['Ordene por CPU, memória, disco ou tempo de inicialização.','Sort by CPU, memory, disk or boot time.'],
 ['Abra uma máquina: curva de 24 horas e processos que mais pesam.','Open a machine: 24-hour curve and the heaviest processes.'],
 ['**Limpar disco** e **Reiniciar** mudam a máquina.','**Clean disk** and **Restart** change the machine.'],
 ['Quem só opera pede; o administrador de endpoint aprova.','Whoever only operates asks; the endpoint administrator approves.']],
vulns:[['Veja as CVEs por gravidade e por máquina.','See CVEs by severity and by machine.'],
 ['Abra uma CVE para ver as máquinas afetadas e a correção.','Open a CVE to see affected machines and the fix.'],
 ['Use a **correção guiada** para aplicar.','Use the **guided fix** to apply it.'],
 ['As checagens CIS também aparecem aqui.','CIS checks also appear here.']],
threat:[['Os alertas mostram tática e técnica do MITRE ATT&CK.','Alerts show the MITRE ATT&CK tactic and technique.'],
 ['Abra um alerta: árvore de processos e linha de comando.','Open an alert: process tree and command line.'],
 ['Marque **Investigando**, **Falso positivo** ou **Resolvido**.','Mark **Investigating**, **False positive** or **Resolved**.'],
 ['**Encerrar processo** e **Isolar máquina** mudam a máquina: quem só opera pede aprovação.','**Kill process** and **Isolate machine** change the machine: whoever only operates asks for approval.'],
 ['Depois, use **Liberar** para tirar a máquina do isolamento.','Afterwards use **Release** to take the machine out of isolation.']],
integrity:[['Regras vigiam arquivos e chaves críticas.','Rules watch critical files and keys.'],
 ['Cada mudança mostra o hash antes e depois.','Each change shows the hash before and after.'],
 ['Marque **Esperada**, **Suspeita** (vira alerta em Ameaças) ou **Reverter**.','Mark **Expected**, **Suspicious** (becomes an alert in Threats) or **Revert**.']],
policies:[['Cada política mostra grupo, versão e conformidade.','Each policy shows group, version and compliance.'],
 ['Clique em **Aplicar** para corrigir as máquinas que estão fora.','Click **Apply** to fix the machines that are out of compliance.'],
 ['Abra a política para mudar o grupo (piloto ou todos). Só o administrador de endpoint salva.','Open the policy to change the group (pilot or all). Only the endpoint administrator saves.']],
sensitive:[['Arquivos com CPF, cartão, e-mails ou senhas aparecem sempre mascarados.','Files with CPF, cards, emails or passwords always appear masked.'],
 ['**Quarentena** isola o arquivo.','**Quarantine** isolates the file.'],
 ['**Aceitar risco** é só do administrador de endpoint.','**Accept risk** belongs to the endpoint administrator only.'],
 ['**Nova varredura** procura de novo.','**Rescan** looks again.']],
db:[['Escolha uma tabela na lista.','Pick a table in the list.'],
 ['No **Console SQL**, rode consultas. O histórico fica salvo.','In the **SQL console**, run queries. History is saved.'],
 ['Alterar dados ou estrutura depende do seu nível no banco.','Changing data or structure depends on your database level.'],
 ['**Desfazer** volta a última mudança. Dá para baixar o arquivo .sqlite.','**Undo** reverts the last change. You can download the .sqlite file.']],
reports:[['Escolha um dos 8 relatórios prontos.','Pick one of the 8 ready-made reports.'],
 ['**Executar** mostra a tabela. Baixe em CSV.','**Run** shows the table. Download as CSV.'],
 ['**Ver SQL** abre o equivalente no Banco, se o seu perfil tem banco.','**View SQL** opens the equivalent in the Database, if your profile has database access.'],
 ['Agende o envio por e-mail (simulado).','Schedule email delivery (simulated).']],
audit:[['Veja logins, ações, aprovações, comandos SQL e tentativas bloqueadas.','See sign-ins, actions, approvals, SQL commands and blocked attempts.'],
 ['Filtre por categoria e busque por texto.','Filter by category and search by text.'],
 ['Exporte em CSV.','Export as CSV.'],
 ['Não existe botão de apagar.','There is no delete button.']],
admin:[['Só o administrador global abre esta tela.','Only the global administrator opens this screen.'],
 ['Mude os níveis de endpoints e banco de cada usuário.','Change each user’s endpoint and database levels.'],
 ['Marque **Dá permissões** para criar outro administrador global.','Tick **Grants access** to create another global administrator.'],
 ['Crie usuários. Tudo vai para a auditoria com antes e depois.','Create users. Everything goes to the audit log with before and after.']],
integrations:[['Cartões: SIEM, ITSM, e-mail, webhook, chat, diretório, Zabbix e Grafana, todos simulados.','Cards: SIEM, ITSM, email, webhook, chat, directory, Zabbix and Grafana, all simulated.'],
 ['**Testar conexão** roda dentro do navegador.','**Test connection** runs inside the browser.'],
 ['**Configurar** mostra o exemplo do que seria enviado, inclusive as métricas.','**Configure** shows an example of what would be sent, including metrics.'],
 ['**Ativar** e **Desativar** ligam e desligam cada conector quando você quiser.','**Enable** and **Disable** turn each connector on and off whenever you like.']]
};
const G_ORDER=['dashboard','ask','endpoints','discover','software','patch','performance','vulns','threat','integrity','policies','sensitive','db','reports','audit','admin','integrations'];

/* ---------- utilitários ---------- */
const gEsc=s=>esc(String(s==null?'':s));
const gBold=s=>gEsc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
function gScene(id){return G_SCENES.find(s=>s.id===id);}
function gNode(sc,id){return sc.nodes.find(n=>n.id===id);}
function gStepText(sc,i){const c=gCtx(); const r=sc.steps[i].t(c); return (S.lang==='pt'?r[0]:(r[1]||r[0]))||'';}
function gDur(sc){const len=gStepText(sc,G.i).length; return (2600+len*52)/1;}
/* ícones de linha no mesmo traço do menu (desenho próprio), um por tipo de nó */
const GI={
 console:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 server:'<rect x="4" y="3.5" width="16" height="7" rx="2"/><rect x="4" y="13.5" width="16" height="7" rx="2"/><path d="M8 7h.01M8 17h.01M12 7h5M12 17h5"/>',
 agent:'<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/>',
 db:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
 pack:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
 chan:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="5.5" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.3 10.9l7.4-4.1M8.3 13.1l7.4 4.1"/>',
 mach:'<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 19h19"/>',
 you:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.4 4-6.5 8-6.5s7.2 2.1 8 6.5"/>',
 appr:'<path d="M12 3l7.5 3v5.5c0 4.7-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.8-7.5-9.5V6z"/><path d="M8.8 11.8l2.3 2.3 4.3-4.4"/>',
 audit:'<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 14.5h7M9 18h4"/>',
 prom:'<path d="M3 3v18h18"/><path d="M6 15l4-5 3 3 6-7"/>',
 graf:'<path d="M3 21h18M6 21v-7M12 21V5M18 21v-10"/>',
 zbx:'<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7-2.5 8.5h17C20.5 16 18 15 18 9zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
 play:'<path d="M7 5l12 7-12 7z"/>', pause:'<path d="M8 5v14M16 5v14"/>', prev:'<path d="M18 6l-8 6 8 6zM6 5v14"/>', next:'<path d="M6 6l8 6-8 6zM18 5v14"/>',
 again:'<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 3.5v5h5"/>', speed:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', all:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
};
const gIco=(k,c)=>`<svg class="${c||'gx-bi'}" viewBox="0 0 24 24" aria-hidden="true">${GI[k]||GI.server}</svg>`;
const gPx=n=>n.x/G_W;
/* altura do palco conforme a cena: sem área vazia em cima e sem nada por baixo do registro */
const gMinY=sc=>Math.min(...sc.nodes.map(n=>n.y)), gSH=sc=>Math.max(...sc.nodes.map(n=>n.y))-gMinY(sc)+124, gPy=(sc,n)=>n.y-gMinY(sc)+62;
function gEdge(a,b){ /* pontos na borda dos cartões, em pixels do palco */
 const sc=gScene(G.scene), stg=$('#g-stage'), W=stg?stg.offsetWidth:700;
 const ax=gPx(a)*W, ay=gPy(sc,a), bx=gPx(b)*W, by=gPy(sc,b), dx=bx-ax, dy=by-ay, nw=document.querySelector('#g-stage .gx-node'), hw=(nw?nw.offsetWidth:132)/2+2, hh=48;
 const t=Math.min(dx===0?Infinity:hw/Math.abs(dx), dy===0?Infinity:hh/Math.abs(dy)), L=Math.hypot(dx,dy)||1, m=5/L;
 return {x1:ax+dx*(t+m), y1:ay+dy*(t+m), x2:bx-dx*(t+m), y2:by-dy*(t+m)};
}

/* Julie: a mesma foto da tela de login (personagem gerada por IA, só ilustração). A fala fica sempre acima da cabeça. */
function gJulie(id){
 let foto='';
 try{foto=`<img src="data:image/webp;base64,${LG_FR.c}" alt="Julie"><img class="gx-blink" src="data:image/webp;base64,${LG_FR.s}" alt="">`;}catch(e){}
 return `<div class="gx-julie" id="${id}"><div class="gx-say"><p><span></span><span class="gx-ghost" aria-hidden="true"></span></p><span class="gx-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>
  <div class="gx-face">${foto}</div><div class="gx-name">Julie</div></div>`;
}
function gSay(box,txt,n){
 const p=box&&box.querySelector('.gx-say p'); if(!p) return;
 n=n==null?txt.length:Math.max(0,Math.min(txt.length,Math.floor(n)));
 if(p.dataset.t===txt&&p.dataset.n==n) return; p.dataset.t=txt; p.dataset.n=n;
 p.setAttribute('aria-label',txt); p.firstChild.textContent=txt.slice(0,n); p.lastChild.textContent=txt.slice(n);
}

/* ---------- desenho do palco ---------- */
function gStageHtml(sc){
 const nh=sc.nodes.map(n=>`<div class="gx-node" data-n="${n.id}" style="left:${(gPx(n)*100).toFixed(2)}%;top:${gPy(sc,n)}px">${gIco(n.id,'gx-ni')}<b>${gEsc(L(n.l))}</b><small>${gEsc(L(n.s))}</small></div>`).join('');
 return `<svg class="gx-lines" aria-hidden="true"></svg>${nh}`;
}
function gLines(){
 const sc=gScene(G.scene), svg=document.querySelector('#g-stage .gx-lines'); if(!sc||!svg) return;
 const seen={}, edges=[]; sc.steps.forEach(s=>{if(s.e){const k=s.e.join('>'); if(!seen[k]){seen[k]=1; edges.push(s.e);}}});
 const cur=sc.steps[G.i].e, on=cur?cur.join('>'):'';
 svg.innerHTML=`<defs><marker id="g-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L9 5L1 9" class="gx-arrh"/></marker></defs>`+
  edges.map(([a,b])=>{const p=gEdge(gNode(sc,a),gNode(sc,b)), k=a+'>'+b; return `<line class="gx-edge${k===on?' on':''}" data-e="${k}" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" marker-end="url(#g-arr)"/>`;}).join('')+
  [0,1,2].map(i=>`<circle class="gx-pkt p${i}" r="${6-i*1.6}" cx="-30" cy="-30"/>`).join('');
}
function gLog(sc){
 const box=$('#g-log'); if(!box) return; const de=Math.max(0,G.i-2);
 box.innerHTML=sc.steps.slice(de,G.i+1).map((st,k)=>{const i=de+k, nd=gNode(sc,st.at);
  const fr=gStepText(sc,i).replace(/^[^!]{0,24}!\s*/,'').split(/(?<=[.!?])\s/)[0].replace(/[.]$/,''), curto=fr.length>64?fr.slice(0,64).replace(/\s+\S*$/,'')+'…':fr;
  const msg=st.e?`${L(gNode(sc,st.e[0]).l)} → ${L(gNode(sc,st.e[1]).l)}`:`${L(nd.l)} · ${curto}`;
  return `<div class="${i===G.i?'on':''}"><span>${String(i+1).padStart(2,'0')}</span>${gEsc(msg)}</div>`;}).join('');
}
function gCtlHtml(sc){
 const n=sc.steps.length;
 return `<div class="gx-time">${sc.steps.map((s,i)=>`<button class="gx-seg" data-act="g-dot" data-v="${i}" aria-label="${gEsc(gS('Passo','Step'))} ${i+1}"><i></i><span>${i+1}</span></button>`).join('')}</div>
 <div class="g-ctl" role="group" aria-label="${gEsc(gS('Controles do guia','Guide controls'))}">
  <button class="btn sm" data-act="g-prev">${gIco('prev')}<span>${gS('Voltar','Back')}</span></button>
  <button class="btn sm primary pri" id="g-pp" data-act="g-play"></button>
  <button class="btn sm" data-act="g-next"><span>${gS('Próximo','Next')}</span>${gIco('next')}</button>
  <button class="btn sm" data-act="g-restart">${gIco('again')}<span>${gS('Reiniciar','Restart')}</span></button>
  <button class="btn sm" id="g-spd" data-act="g-speed" aria-label="${gEsc(gS('Velocidade','Speed'))}"></button>
  <span class="g-count" id="g-count" aria-live="polite"></span></div>`;
}
function gSceneHtml(sc){
 return `<div class="g-badge">${gS('Arquitetura planejada (versão conectada). Hoje o sistema é um simulador com dados fictícios.','Planned architecture (connected version). Today the system is a simulator with fictitious data.')}</div>
 <div class="gx-scene" id="g-wrap">${gJulie('g-guard')}
  <div class="gx-flow"><div class="g-scroll" id="g-scroll"><div class="gx-stage" id="g-stage" style="height:${gSH(sc)}px">${gStageHtml(sc)}</div></div>
   <div class="gx-log"><h6>${gS('Registro do guia (demonstração)','Guide log (demo)')}</h6><div id="g-log"></div></div></div></div>${gCtlHtml(sc)}`;
}

/* ---------- estado visual ---------- */
function gShow(){
 const sc=gScene(G.scene), root=$('#g-wrap'); if(!sc||!root) return;
 const st=sc.steps[G.i], nd=gNode(sc,st.at);
 gAll('.gx-node',root).forEach(e=>e.classList.toggle('on',e.dataset.n===st.at));
 gLines(); gLog(sc);
 gSay($('#g-guard'),gStepText(sc,G.i),G.playing&&!G_REDUCED?G.el/24:null);
 const sc2=$('#g-scroll'), stg=$('#g-stage');
 if(sc2&&stg&&stg.offsetWidth>sc2.clientWidth){const want=gPx(nd)*stg.offsetWidth-sc2.clientWidth/2; try{sc2.scrollTo({left:Math.max(0,want),behavior:G_REDUCED?'auto':'smooth'});}catch(e){sc2.scrollLeft=Math.max(0,want);}}
 gAll('.gx-seg').forEach((d,i)=>{d.classList.toggle('on',i===G.i); d.classList.toggle('past',i<G.i); d.firstChild.style.width=i<G.i?'100%':i>G.i?'0%':Math.min(100,G.el/gDur(sc)*100)+'%';});
 const c=$('#g-count'); if(c) c.textContent=(G.i+1)+' / '+sc.steps.length;
 gCtl();
}
function gProg(p){const i=document.querySelector('.gx-seg.on i'); if(i) i.style.width=Math.min(100,p)+'%';}
function gCtl(){
 const pp=$('#g-pp'); if(pp){const k=G.playing?'pause':(G.done?'again':'play'); if(pp.dataset.k!==k+S.lang){pp.dataset.k=k+S.lang; pp.innerHTML=gIco(k)+'<span>'+(G.playing?gS('Pausar','Pause'):(G.done?gS('Repetir','Replay'):gS('Tocar','Play')))+'</span>';}}
 const sp=$('#g-spd'); if(sp) sp.innerHTML=gIco('speed')+'<span>'+G.speed+'x</span>';
 const g=$('#g-guard'); if(g) g.classList.toggle('talk',G.playing);
}
function gEase(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;}
function gFrame(ts){
 const sc=gScene(G.scene);
 if(!G.playing||!sc||!$('#g-stage')){G.raf=0; return;}
 const dt=Math.min(Math.max(ts-G.last,0),100); G.last=ts; G.el+=dt*G.speed;
 const dur=gDur(sc);
 if(G.el>=dur){
  if(G.i<sc.steps.length-1){G.i++; G.el=0; gShow();}
  else {G.playing=false; G.done=true; G.el=dur; gCtl(); G.raf=0; gPacket(sc,0); return;}
 }
 gProg(G.el/gDur(sc)*100); gSay($('#g-guard'),gStepText(sc,G.i),G_REDUCED?null:G.el/24);
 gPacket(sc,G.el);
 G.raf=requestAnimationFrame(gFrame);
}
function gPacket(sc,el){
 const ps=gAll('#g-stage .gx-pkt'); if(!ps.length) return; const st=sc.steps[G.i];
 const e=st.e&&!G_REDUCED&&G.playing?gEdge(gNode(sc,st.e[0]),gNode(sc,st.e[1])):null;
 ps.forEach((p,i)=>{const t=e?gEase(((el%1700)/1700))-i*.07:-1; if(t<0){p.setAttribute('cx',-30); p.setAttribute('cy',-30); return;}
  p.setAttribute('cx',e.x1+(e.x2-e.x1)*t); p.setAttribute('cy',e.y1+(e.y2-e.y1)*t);});
}
function gPlay(){
 const sc=gScene(G.scene); if(!sc) return;
 if(G.done){G.i=0; G.el=0; G.done=false; gShow();}
 G.playing=true; G.last=performance.now(); if(G.raf) cancelAnimationFrame(G.raf); G.raf=requestAnimationFrame(gFrame); gCtl();
}
function gPause(){G.playing=false; if(G.raf) cancelAnimationFrame(G.raf); G.raf=0; gCtl(); const sc=gScene(G.scene); if(sc){gPacket(sc,0); gSay($('#g-guard'),gStepText(sc,G.i));}}
function gGo(i){const sc=gScene(G.scene); if(!sc) return; G.i=Math.max(0,Math.min(sc.steps.length-1,i)); G.el=0; G.done=false; gShow();}

function gMount(){
 try{
  const root=$('#g-root'); if(G.raf){cancelAnimationFrame(G.raf); G.raf=0;}
  if(!root){G.playing=false; return;}
  const id=root.dataset.scene, sc=gScene(id); if(!sc) return;
  const fresh=G.scene!==id;
  if(fresh){G.scene=id; G.i=0; G.el=0; G.done=false; G.playing=!G_REDUCED;}
  root.innerHTML=gSceneHtml(sc); gShow();
  if(G.playing){G.last=performance.now(); G.raf=requestAnimationFrame(gFrame);}
 }catch(e){try{console.error('julie:',e);}catch(_){}}
}
window.addEventListener('resize',()=>{try{if($('#g-wrap')) gShow();}catch(e){}});

/* ---------- páginas de tutorial por tela ---------- */
function gGuideHtml(v){
 const c=gCtx(), ok=viewAllowed(v), steps=G_GUIDE[v]||[];
 let capa='';
 if(EP_VIEWS.includes(v)&&ok) capa=c.u.ep==='admin'?gS('executar e aprovar','run and approve'):c.u.ep==='operate'?gS('consultar e pedir ações (com aprovação)','query and request actions (with approval)'):gS('consultar (sem executar)','query (no actions)');
 const frase=ok?gS(`Oi, ${c.n}! Como ${c.r}, você pode abrir esta tela${capa?' e '+capa:''}. Vou te mostrar como, passo a passo.`,`Hi, ${c.n}! As ${c.r}, you can open this screen${capa?' and '+capa:''}. I'll show you how, step by step.`)
               :gS(`${c.n}, esta tela está com cadeado para o seu perfil (${c.r}). Você pode ler como funciona, mas não abri-la.`,`${c.n}, this screen is locked for your profile (${c.r}). You can read how it works, but not open it.`);
 const hq=(n,txt)=>`<button type="button" class="g-hq" data-act="g-tstep" data-v="${n-1}"><span class="g-n">${n}</span><p>${gBold(txt)}</p></button>`;
 return `<div class="g-mod"><div class="g-mod-h"><span class="gx-tile"><svg class="g-ic"><use href="#i-${v}"/></svg></span><h3 style="margin:0">${gEsc(t('nav_'+v))}</h3></div>
  <div class="g-tctl" role="group" aria-label="${gEsc(gS('Controles da Julie','Julie controls'))}">
   <button class="btn sm primary pri" id="g-tpp" data-act="g-tplay"></button>
   <button class="btn sm" data-act="g-tprev">${gIco('prev')}<span>${gS('Voltar','Back')}</span></button>
   <button class="btn sm" data-act="g-tnext"><span>${gS('Próximo','Next')}</span>${gIco('next')}</button>
   <button class="btn sm" data-act="g-tall">${gIco('all')}<span>${gS('Ler tudo','Read all')}</span></button></div>
  <div class="g-hqs" id="g-hqs" data-hi="${gEsc(frase)}">${gJulie('g-tav')}<div class="g-hqcol">${steps.map((x,k)=>hq(k+1,S.lang==='pt'?x[0]:x[1])).join('')}</div></div>
  ${ok?`<button class="btn primary pri" data-act="g-open" data-v="${v}"><svg width="18" height="18"><use href="#i-${v}"/></svg>${gS('Abrir esta tela','Open this screen')}</button>`
      :`<p class="muted" style="margin:0"><svg width="16" height="16" style="vertical-align:-3px"><use href="#i-lock"/></svg> ${gS('Sem permissão no seu perfil.','Not allowed for your profile.')}</p>`}</div>`;
}

/* ---------- Julie no tutorial das telas: passo a passo ou leitura livre ---------- */
const T={i:-1,playing:false,tm:0};
function tSpeech(){const w=$('#g-hqs'); if(!w) return; const e=T.i>=0?w.querySelectorAll('.g-hq p')[T.i]:null; gSay($('#g-tav'),e?e.textContent:w.dataset.hi);}
function tStop(){if(T.tm){clearTimeout(T.tm); T.tm=0;} T.playing=false;}
function tCtl(){
 const b=$('#g-tpp'); if(b) b.innerHTML=gIco(T.playing?'pause':'play')+'<span>'+(T.playing?gS('Pausar','Pause'):gS('Julie explica','Julie explains'))+'</span>';
 const a=$('#g-tav'); if(a) a.classList.toggle('talk',T.playing);
 tSpeech();
 const w=$('#g-hqs'); if(w) w.classList.toggle('focus',T.i>=0);
}
function tShow(i){
 const bs=gAll('.g-hq'); if(!bs.length) return; if(T.tm){clearTimeout(T.tm); T.tm=0;}
 T.i=Math.max(0,Math.min(bs.length-1,i));
 bs.forEach((e,k)=>{e.classList.toggle('on',k===T.i);});
 try{bs[T.i].scrollIntoView({behavior:G_REDUCED?'auto':'smooth',block:'nearest'});}catch(e){}
 tCtl();
 if(T.playing){
  const len=(bs[T.i].textContent||'').length;
  T.tm=setTimeout(()=>{ if(!$('#g-hqs')){tStop(); return;} if(T.i<bs.length-1) tShow(T.i+1); else {tStop(); tCtl();} },(2600+len*52)/G.speed);
 }
}
function tClick(a,b){
 switch(a){
  case 'g-tplay': if(T.playing){tStop(); tCtl();} else {T.playing=true; const n=gAll('.g-hq').length; tShow(T.i<0||T.i>=n-1?0:T.i);} return true;
  case 'g-tnext': tShow(T.i+1); return true;
  case 'g-tprev': tShow(T.i<0?0:T.i-1); return true;
  case 'g-tstep': tStop(); tShow(parseInt(b.dataset.v,10)||0); return true;
  case 'g-tall': tStop(); T.i=-1; gAll('.g-hq').forEach(e=>e.classList.remove('on')); tCtl(); return true;
 }
 return false;
}
function gScrollBody(){
 try{const el=document.querySelector('.docs-body'); if(!el) return; const r=el.getBoundingClientRect(); if(r.top<0||r.top>window.innerHeight*0.35) el.scrollIntoView({behavior:G_REDUCED?'auto':'smooth',block:'start'});}catch(e){}
}

/* ---------- tela Documentação (substitui a anterior, com as mesmas páginas de referência) ---------- */
const _docsOrig=VIEWS.docs;
VIEWS.docs=()=>{
 try{
  const q=(U.m.docQ||'').trim().toLowerCase(), norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const hq=txt=>!q||norm(txt).includes(norm(q));
  const scenes=G_SCENES.filter(s=>hq(L(s.t)+' guia animado julie'));
  const mods=G_ORDER.filter(m=>hq(t('nav_'+m)+' tutorial '+(G_GUIDE[m]||[]).map(x=>x[0]).join(' ')));
  const refs=DOCS.filter(d=>hq(L(d.t)+' '+L(d.b).join(' ')));
  const all=[].concat(scenes.map(s=>s.id),mods.map(m=>'m_'+m),refs.map(d=>d.id));
  let cur=U.m.doc; if(!all.includes(cur)) cur=all[0];
  const btn=(id,ic,txt)=>`<button class="tl ${cur===id?'on':''}" data-act="doc" data-v="${id}"><span><svg class="g-ni"><use href="#i-${ic}"/></svg><b>${gEsc(txt)}</b></span></button>`;
  const nav=`<input class="input" id="doc-q" placeholder="${tt('Buscar na ajuda','Search help')}" value="${esc(U.m.docQ)}" autocomplete="off" aria-label="${tt('Buscar na ajuda','Search help')}">
   <div class="stack" style="gap:4px;margin-top:10px">
   ${scenes.length?`<h5 class="g-h5">${gS('Guia animado','Animated guide')}</h5>`+scenes.map(s=>btn(s.id,s.ic,L(s.t))).join(''):''}
   ${mods.length?`<h5 class="g-h5">${gS('Tutorial das telas','Screen tutorials')}</h5>`+mods.map(m=>btn('m_'+m,m,t('nav_'+m))).join(''):''}
   ${refs.length?`<h5 class="g-h5">${gS('Referência','Reference')}</h5>`+refs.map(d=>btn(d.id,'docs',L(d.t))).join(''):''}
   ${all.length?'':`<div class="empty">${tt('Nada encontrado.','Nothing found.')}</div>`}</div>`;
  let body='';
  if(cur&&cur.startsWith('g_')){const sc=gScene(cur); body=`<h3 style="margin:0">${gEsc(L(sc.t))}</h3><div id="g-root" data-scene="${cur}"></div>`;}
  else if(cur&&cur.startsWith('m_')) body=gGuideHtml(cur.slice(2));
  else{const d=DOCS.find(x=>x.id===cur); body=d?`<h3 style="margin:0">${esc(L(d.t))}</h3><ul class="steps">${L(d.b).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:'';}
  return `<div class="docs"><div class="card docs-nav">${nav}</div><div class="card docs-body">${body}<p class="muted" style="margin:0">${tt('Documentação completa no repositório: README e pasta docs/.','Full documentation in the repository: README and the docs/ folder.')}</p></div></div>`;
 }catch(e){try{console.error('docs v0.3.2:',e);}catch(_){} return _docsOrig();}
};

/* ---------- ações (prefixo g-) e ligação com o resto, sem mexer em nada que já existe ---------- */
function gClick(a,b){
 if(a.indexOf('g-t')===0&&a!=='g-tN') {if(tClick(a,b)) return true;}
 switch(a){
  case 'g-play': if(G.playing) gPause(); else gPlay(); return true;
  case 'g-next': {const sc=gScene(G.scene); if(sc){const was=G.playing; gGo(G.i+1); if(was&&!G.raf){G.playing=true; gPlay();}} return true;}
  case 'g-prev': {const was=G.playing; gGo(G.i-1); if(was&&!G.raf){G.playing=true; gPlay();} return true;}
  case 'g-restart': gGo(0); gPlay(); return true;
  case 'g-dot': {const was=G.playing; gGo(parseInt(b.dataset.v,10)||0); if(was&&!G.raf){G.playing=true; gPlay();} return true;}
  case 'g-speed': G.speed=G.speed===1?1.5:G.speed===1.5?.75:1; gCtl(); return true;
  case 'g-open': {const v=b.dataset.v; if(!viewAllowed(v)){audit('blocked','view:'+v,'',false); toast(t('rb_deny'),'bad'); return true;} U.view=v; try{location.hash=U.view;}catch(e){} closeAll(); render(); return true;}
 }
 return false;
}
const _mClickG=mClick;
mClick=function(a,b){ if(typeof a==='string'&&a.indexOf('g-')===0){try{if(gClick(a,b)) return true;}catch(e){try{console.error('julie:',e);}catch(_){}}} const r=_mClickG(a,b); if(a==='doc'&&r){tStop(); T.i=-1; setTimeout(gScrollBody,30);} return r; };
const _renderG=render;
render=function(){ const r=_renderG.apply(this,arguments); if(U.view==='docs'){gMount(); if($('#g-hqs')){tStop(); T.i=-1; tCtl();} else tStop();} else {tStop(); if(G.raf){cancelAnimationFrame(G.raf); G.raf=0; G.playing=false;}} return r; };
