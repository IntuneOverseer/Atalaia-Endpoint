
/* ===================== CATÁLOGO DE SOFTWARE (versões ilustrativas) =====================
   versions[0] = versão atual. plat = probabilidade de estar instalado por família de SO.
   AMBIENTE REAL: este catálogo vira a lista de pacotes homologados da empresa
   (IDs winget, nomes apt/dnf e casks do Homebrew). */
const CATALOG = [
 {id:'chrome',  name:'Google Chrome',        vendor:'Google',      c:['#1a73e8','#34a853'], plat:{win:.96,mac:.9},           versions:['142.0.7444.60','141.0.7390.108','139.0.7258.155'], cmd:{win:'winget upgrade --id Google.Chrome -e --silent',mac:'brew upgrade --cask google-chrome'}},
 {id:'firefox', name:'Mozilla Firefox',      vendor:'Mozilla',     c:['#ff7139','#9059ff'], plat:{win:.35,mac:.4,linux:.15}, versions:['145.0.1','144.0.2','140.4.0'], cmd:{win:'winget upgrade --id Mozilla.Firefox -e --silent',mac:'brew upgrade --cask firefox',linux:'apt-get install --only-upgrade -y firefox'}},
 {id:'acrobat', name:'Adobe Acrobat Reader', vendor:'Adobe',       c:['#d7261e','#ff6a4d'], plat:{win:.8,mac:.5},            versions:['25.001.20844','25.001.20531','24.005.20320'], cmd:{win:'winget upgrade --id Adobe.Acrobat.Reader.64-bit -e --silent',mac:'brew upgrade --cask adobe-acrobat-reader'}},
 {id:'7zip',    name:'7-Zip',                vendor:'Igor Pavlov', c:['#3d4a5c','#6d7d93'], plat:{win:.7},                   versions:['25.01','24.09','23.01'], cmd:{win:'winget upgrade --id 7zip.7zip -e --silent'}},
 {id:'java',    name:'Java Runtime (Temurin 21)', vendor:'Eclipse Adoptium', c:['#e76f00','#5382a1'], plat:{win:.45,mac:.2,linux:.3}, versions:['21.0.9','21.0.7','21.0.4'], cmd:{win:'winget upgrade --id EclipseAdoptium.Temurin.21.JRE -e --silent',mac:'brew upgrade --cask temurin@21',linux:'apt-get install --only-upgrade -y temurin-21-jre'}},
 {id:'zoom',    name:'Zoom Workplace',       vendor:'Zoom',        c:['#0b5cff','#2d8cff'], plat:{win:.5,mac:.8},            versions:['6.6.0','6.4.6','6.1.11'], cmd:{win:'winget upgrade --id Zoom.Zoom -e --silent',mac:'brew upgrade --cask zoom'}},
 {id:'vlc',     name:'VLC media player',     vendor:'VideoLAN',    c:['#f08000','#ffb347'], plat:{win:.3,mac:.3,linux:.08},  versions:['3.0.21','3.0.20','3.0.18'], cmd:{win:'winget upgrade --id VideoLAN.VLC -e --silent',mac:'brew upgrade --cask vlc',linux:'apt-get install --only-upgrade -y vlc'}},
 {id:'npp',     name:'Notepad++',            vendor:'Notepad++',   c:['#5aa531','#90c94f'], plat:{win:.4},                   versions:['8.8.7','8.7.9','8.6.2'], cmd:{win:'winget upgrade --id Notepad++.Notepad++ -e --silent'}},
 {id:'anydesk', name:'AnyDesk',              vendor:'AnyDesk',     c:['#ef443b','#ff7a6e'], plat:{win:.25,mac:.1},           versions:['9.6.2','9.0.5','8.0.9'], cmd:{win:'winget upgrade --id AnyDesk.AnyDesk -e --silent',mac:'brew upgrade --cask anydesk'}},
 {id:'openssl', name:'OpenSSL',              vendor:'OpenSSL',     c:['#721412','#a8322f'], plat:{linux:1},                  versions:['3.0.13-0ubuntu3.6','3.0.13-0ubuntu3.4','3.0.13-0ubuntu3.1'], cmd:{linux:'apt-get install --only-upgrade -y openssl libssl3t64'}},
 {id:'openssh', name:'OpenSSH Server',       vendor:'OpenBSD',     c:['#1e3a5f','#3f6c9f'], plat:{linux:.9},                 versions:['9.6p1-3ubuntu13.14','9.6p1-3ubuntu13.11','9.6p1-3ubuntu13.4'], cmd:{linux:'apt-get install --only-upgrade -y openssh-server'}},
 {id:'sudo',    name:'sudo',                 vendor:'sudo project',c:['#2f4f4f','#5e8a8a'], plat:{linux:1},                  versions:['1.9.15p5-3ubuntu5.24.04.1','1.9.15p5-3ubuntu5','1.9.15p5-3ubuntu4'], cmd:{linux:'apt-get install --only-upgrade -y sudo'}},
 {id:'curl',    name:'curl',                 vendor:'curl project',c:['#073551','#0f6f9f'], plat:{linux:1},                  versions:['8.5.0-2ubuntu10.6','8.5.0-2ubuntu10.4','8.5.0-2ubuntu10.1'], cmd:{linux:'apt-get install --only-upgrade -y curl libcurl4t64'}}
];
const SW = Object.fromEntries(CATALOG.map(s=>[s.id,s]));

/* Vulnerabilidades: IDs "CVE-SIM" são fictícios (não confundir com CVEs reais).
   vers = índices de versão afetados; a correção é sempre versions[0].
   AMBIENTE REAL: substitua por um feed real (NVD, OSV) cruzado com o inventário. */
const VULNS = [
 {id:'CVE-SIM-2026-4101',sw:'chrome', vers:[2],  cvss:9.6,kev:true, t:{pt:'Use-after-free no motor JavaScript permite execução remota de código',en:'Use-after-free in the JavaScript engine allows remote code execution'}},
 {id:'CVE-SIM-2026-4102',sw:'chrome', vers:[1,2],cvss:8.8,t:{pt:'Estouro de heap no componente de mídia',en:'Heap overflow in the media component'}},
 {id:'CVE-SIM-2026-4120',sw:'firefox',vers:[2],  cvss:8.8,t:{pt:'Corrupção de memória ao processar página web',en:'Memory corruption when processing a web page'}},
 {id:'CVE-SIM-2026-4133',sw:'acrobat',vers:[1,2],cvss:7.8,kev:true,t:{pt:'Execução de código ao abrir PDF malicioso',en:'Code execution when opening a malicious PDF'}},
 {id:'CVE-SIM-2026-4134',sw:'acrobat',vers:[2],  cvss:5.5,t:{pt:'Leitura fora dos limites expõe memória',en:'Out-of-bounds read exposes memory'}},
 {id:'CVE-SIM-2026-4150',sw:'7zip',   vers:[2],  cvss:7.0,t:{pt:'Arquivos extraídos perdem a marca de origem da internet',en:'Extracted files lose the internet origin mark'}},
 {id:'CVE-SIM-2026-4161',sw:'java',   vers:[1,2],cvss:7.4,t:{pt:'Falha no componente de rede permite acesso não autorizado',en:'Networking flaw allows unauthorized access'}},
 {id:'CVE-SIM-2026-4162',sw:'java',   vers:[2],  cvss:5.9,t:{pt:'Validação fraca de certificado',en:'Weak certificate validation'}},
 {id:'CVE-SIM-2026-4170',sw:'zoom',   vers:[2],  cvss:8.1,t:{pt:'Elevação de privilégio no instalador',en:'Privilege escalation in the installer'}},
 {id:'CVE-SIM-2026-4182',sw:'vlc',    vers:[2],  cvss:7.3,t:{pt:'Estouro de buffer ao abrir vídeo malicioso',en:'Buffer overflow when opening a malicious video'}},
 {id:'CVE-SIM-2026-4190',sw:'npp',    vers:[2],  cvss:7.8,t:{pt:'Carregamento de DLL indevida no instalador',en:'Untrusted DLL loading in the installer'}},
 {id:'CVE-SIM-2026-4201',sw:'anydesk',vers:[1,2],cvss:9.1,kev:true,t:{pt:'Bypass de autenticação em sessão remota',en:'Authentication bypass in remote session'}},
 {id:'CVE-SIM-2026-4210',sw:'openssl',vers:[1,2],cvss:7.5,t:{pt:'Negação de serviço ao processar certificados',en:'Denial of service when parsing certificates'}},
 {id:'CVE-SIM-2026-4222',sw:'openssh',vers:[2],  cvss:8.1,kev:true,t:{pt:'Condição de corrida no serviço SSH permite execução remota',en:'Race condition in the SSH service allows remote execution'}},
 {id:'CVE-SIM-2026-4223',sw:'openssh',vers:[1,2],cvss:5.3,t:{pt:'Vazamento de informação na negociação de chaves',en:'Information leak during key exchange'}},
 {id:'CVE-SIM-2026-4231',sw:'sudo',   vers:[1,2],cvss:7.8,t:{pt:'Elevação local de privilégio via opção chroot',en:'Local privilege escalation via chroot option'}},
 {id:'CVE-SIM-2026-4240',sw:'curl',   vers:[2],  cvss:6.5,t:{pt:'Vazamento de credenciais em redirecionamento',en:'Credential leak on redirect'}}
];

/* Patches de SO (IDs "-SIM" fictícios). os = win11 | win10 | winsrv | ubuntu | rhel | mac */
const PATCHES = [
 {id:'KB-SIM-5072033',os:'win11', sev:'crit',reboot:true, date:'2026-11-10',t:{pt:'Atualização cumulativa de segurança do Windows 11 (nov/2026)',en:'Windows 11 cumulative security update (Nov 2026)'}},
 {id:'KB-SIM-5071980',os:'win11', sev:'high',reboot:false,date:'2026-11-10',t:{pt:'Atualização de segurança do .NET Framework 4.8.1',en:'.NET Framework 4.8.1 security update'}},
 {id:'KB-SIM-5072044',os:'win10', sev:'crit',reboot:true, date:'2026-11-10',t:{pt:'Atualização cumulativa do Windows 10 ESU (nov/2026)',en:'Windows 10 ESU cumulative update (Nov 2026)'}},
 {id:'KB-SIM-5072101',os:'winsrv',sev:'crit',reboot:true, date:'2026-11-10',t:{pt:'Atualização cumulativa do Windows Server 2022',en:'Windows Server 2022 cumulative update'}},
 {id:'KB-SIM-5071975',os:'winsrv',sev:'med', reboot:false,date:'2026-11-10',t:{pt:'Atualização da pilha de manutenção',en:'Servicing stack update'}},
 {id:'USN-SIM-7412-1',os:'ubuntu',sev:'high',reboot:true, date:'2026-11-18',t:{pt:'Kernel Linux 6.8: correções de segurança',en:'Linux kernel 6.8 security fixes'}},
 {id:'USN-SIM-7398-2',os:'ubuntu',sev:'med', reboot:false,date:'2026-11-12',t:{pt:'systemd: correções de segurança',en:'systemd security fixes'}},
 {id:'RHSA-SIM-2026-8811',os:'rhel',sev:'high',reboot:true,date:'2026-11-20',t:{pt:'Kernel RHEL 9: correções importantes',en:'RHEL 9 kernel important fixes'}},
 {id:'RHSA-SIM-2026-8790',os:'rhel',sev:'med',reboot:false,date:'2026-11-14',t:{pt:'glibc: correção de segurança',en:'glibc security fix'}},
 {id:'MAC-SIM-15.7.2',    os:'mac', sev:'high',reboot:true,date:'2026-11-17',t:{pt:'macOS Sequoia 15.7.2: atualização de segurança',en:'macOS Sequoia 15.7.2 security update'}}
];

/* Checagens CIS simuladas. AMBIENTE REAL: viram políticas osquery/Fleet (SQL que retorna 1 = conforme). */
const CIS_BASE = [
 {id:'fw',  fam:'win',  pass:.82, t:{pt:'Firewall do host ativo em todos os perfis',en:'Host firewall on for all profiles'}},
 {id:'enc', fam:'all',  pass:.64, t:{pt:'Disco criptografado (BitLocker / LUKS / FileVault)',en:'Disk encrypted (BitLocker / LUKS / FileVault)'}},
 {id:'smb1',fam:'win',  pass:.91, t:{pt:'SMBv1 desativado',en:'SMBv1 disabled'}},
 {id:'pwd', fam:'all',  pass:.58, t:{pt:'Senha local com no mínimo 14 caracteres',en:'Local password at least 14 characters'}},
 {id:'ssh', fam:'linux',pass:.73, t:{pt:'Login root via SSH bloqueado',en:'Root SSH login blocked'}},
 {id:'upd', fam:'all',  pass:.69, t:{pt:'Atualizações automáticas configuradas',en:'Automatic updates configured'}}
];

const SITES = { MTZ:'Matriz São Paulo', CDC:'CD Cajamar', CDR:'CD Duque de Caxias' };
const OS_NAMES = { win11:'Windows 11 24H2', win10:'Windows 10 22H2', winsrv:'Windows Server 2022', ubuntu:'Ubuntu 24.04 LTS', rhel:'RHEL 9.6', mac:'macOS Sequoia 15.6' };
const FAM = { win11:'win', win10:'win', winsrv:'win', ubuntu:'linux', rhel:'linux', mac:'mac' };

/* ===================== GERADOR DE DADOS FICTÍCIOS =====================
   AMBIENTE REAL: substitua gerarDados() por uma chamada à API do seu backend, por exemplo
   Fleet:  GET https://fleet.suaempresa.com.br/api/v1/fleet/hosts   (Authorization: Bearer <token>)
   e converta cada host para o mesmo formato de objeto usado abaixo. */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const FIRST=['Ana','Bruno','Carla','Diego','Elisa','Felipe','Gabriela','Hugo','Isabela','João','Karina','Lucas','Marina','Nelson','Olívia','Paulo','Renata','Sérgio','Tatiane','Vinícius'];
const LAST=['Silva','Souza','Oliveira','Lima','Costa','Pereira','Almeida','Ferreira','Rocha','Ribeiro'];
function gerarDados(){
 const r=rng(20261204), pick=a=>a[Math.floor(r()*a.length)], now=Date.now();
 const eps=[]; let n=0;
 const mk=(name,os,site,kind)=>{
  const fam=FAM[os], user=kind==='srv'||kind==='pdv'?(fam==='win'?'svc_'+name.slice(0,3).toLowerCase():'root'):(pick(FIRST)+'.'+pick(LAST)).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const sw={};
  CATALOG.forEach(s=>{const p=(s.plat[fam]||0)*(kind==='pdv'&&fam==='win'?.4:1); if(r()<p){const x=r(); sw[s.id]=x<.55?0:x<.82?1:2;}});
  const missing=PATCHES.filter(p=>p.os===os&&r()<.38).map(p=>p.id);
  const online=r()>.07, ram=kind==='srv'?pick([32,64,128]):pick([8,16,16,32]), disk=kind==='srv'?pick([256,512,1024]):pick([128,256,512]);
  const subnet=site==='MTZ'?'10.10.':site.startsWith('CD')?'10.20.':'10.'+(100+parseInt(site.slice(1))%50)+'.';
  eps.push({id:'E'+(++n),name,os,fam,site,kind,user,online,
   ip:subnet+(Math.floor(r()*200)+20)+'.'+(Math.floor(r()*240)+10),
   mac:Array.from({length:6},()=>Math.floor(r()*256).toString(16).padStart(2,'0')).join(':'),
   cpu:kind==='srv'?pick(['Intel Xeon Silver 4314','AMD EPYC 7313']):fam==='mac'?pick(['Apple M2','Apple M3']):pick(['Intel Core i5-1335U','Intel Core i7-1355U','AMD Ryzen 5 7530U','Intel Celeron J4125']),
   model:fam==='mac'?pick(['MacBook Air','MacBook Pro']):kind==='srv'?pick(['Dell PowerEdge R650','HPE ProLiant DL360']):kind==='pdv'?'PDV Elgin M10':pick(['Dell Latitude 5440','Lenovo ThinkPad E14','HP ProBook 440']),
   serial:'SN'+Math.floor(r()*1e9).toString(36).toUpperCase(),
   ram,disk,free:Math.max(4,Math.round(disk*(r()*.6+.04))),
   seen:online?now:now-Math.floor(r()*96+1)*3600e3,
   agent:r()<.9?'1.4.2':'1.3.8',sw,missing,pilot:false,exc:false});
 };
 for(let i=1;i<=60;i++) mk('MTZ-NB-'+String(i).padStart(4,'0'), r()<.85?'win11':'win10','MTZ','nb');
 for(let i=1;i<=12;i++) mk('MTZ-MAC-'+String(i).padStart(3,'0'),'mac','MTZ','nb');
 for(let i=1;i<=50;i++){const l=101+Math.floor((i-1)/2); mk('L0'+l+'-BALC-0'+((i-1)%2+1), r()<.7?'win11':'win10','L0'+l,'balc');}
 for(let i=1;i<=50;i++){const l=101+Math.floor((i-1)/2); mk('L0'+l+'-PDV-0'+((i-1)%2+1),'ubuntu','L0'+l,'pdv');}
 for(let i=1;i<=20;i++) mk('SRV-WIN-'+String(i).padStart(2,'0'),'winsrv',pick(['MTZ','MTZ','CDC','CDR']),'srv');
 for(let i=1;i<=8;i++)  mk('SRV-LNX-'+String(i).padStart(2,'0'),'rhel',pick(['MTZ','CDC']),'srv');
 eps.filter((e,i)=>i%10===3).forEach(e=>e.pilot=true);
 ['SRV-WIN-01','SRV-WIN-02','SRV-LNX-01'].forEach(h=>{const e=eps.find(x=>x.name===h); if(e){e.exc=true;e.pilot=false;}});
 const types=[['printer','Impressora / Printer','Lexus Print',0],['camera','Câmera IP / IP camera','VisionNet',0],['pc','Desktop Windows','Generic PC',1],['pc','Notebook Windows','Generic PC',1],['linux','Linux (SSH aberto / open)','Generic',1],['switch','Switch','NetCore',0],['phone','Telefone IP / IP phone','VoxTel',0],['tv','Smart TV','Visio',0]];
 const disc=[]; for(let i=0;i<14;i++){const ty=pick(types); disc.push(mkDisc(r,ty,now));}
 return {eps,disc,jobs:[],groups:[],feed:[],pst:Object.fromEntries(PATCHES.map(p=>[p.id,'new'])),cis:CIS_BASE.map(c=>({id:c.id,pass:c.pass})),seq:1,discSeq:1};
}
function mkDisc(r,ty,now){const sub=r()<.5?'10.10.':'10.'+(100+Math.floor(r()*25))+'.';return {id:'D'+Math.floor(r()*1e9).toString(36),type:ty[0],label:ty[1],vendor:ty[2],capable:!!ty[3],ip:sub+(Math.floor(r()*200)+20)+'.'+(Math.floor(r()*240)+10),mac:Array.from({length:6},()=>Math.floor(r()*256).toString(16).padStart(2,'0')).join(':'),first:now-Math.floor(r()*240)*3600e3};}

/* ===================== ESTADO =====================
   Guardado no navegador (localStorage). Em ambiente real o estado vive no servidor. */
let S, U={view:'dashboard',epFilter:'all',epSearch:'',epGroup:'',swSearch:'',vuSev:'all',drawerTab:'sw',
 ask:{text:'',sensors:['name','app'],filters:[{s:'app',op:'contains',v:'Google Chrome'}],res:null,running:false,got:0,total:0,t0:0,ids:[]},scan:null};
function load(){try{const raw=localStorage.getItem(APP.storeKey); if(raw){const o=JSON.parse(raw); if(o&&o.eps) return o;}}catch(e){} const d=gerarDados(); d.lang=navigator.language&&navigator.language.toLowerCase().startsWith('pt')?'pt':(navigator.language?'en':'pt'); return d;}
let saveT; function save(){clearTimeout(saveT); saveT=setTimeout(()=>{try{localStorage.setItem(APP.storeKey,JSON.stringify(S));}catch(e){}},300);}

/* ===================== AJUDANTES ===================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function t(k,v){let s=(I18N[S.lang]||I18N.pt)[k]; if(s==null) s=I18N.pt[k]; if(s==null) s=k; if(v) for(const x in v) s=s.split('{'+x+'}').join(v[x]); return s;}
const L=o=>o[S.lang]||o.pt;
const sevOf=c=>c>=9?'crit':c>=7?'high':c>=4?'med':'low';
const sevPill=s=>`<span class="pill p-${s}">${t('sev_'+s)}</span>`;
const osTag=e=>`<span class="os os-${e.fam}">${e.fam==='win'?'WIN':e.fam==='linux'?'LNX':'MAC'}</span>`;
const siteName=s=>SITES[s]||('Loja '+s.slice(1));
const fmtN=n=>Number(n).toLocaleString(S.lang==='pt'?'pt-BR':'en-US');
function ago(ts){const m=Math.floor((Date.now()-ts)/60000); if(m<2) return t('now'); if(m<60) return t('ago_m',{n:m}); const h=Math.floor(m/60); if(h<48) return t('ago_h',{n:h}); return t('ago_d',{n:Math.floor(h/24)});}
const hhmm=ts=>new Date(ts).toLocaleTimeString(S.lang==='pt'?'pt-BR':'en-US',{hour:'2-digit',minute:'2-digit'});
function vulnsOf(e){return VULNS.filter(v=>e.sw[v.sw]!=null&&v.vers.includes(e.sw[v.sw]));}
function riskOf(e){const vs=vulnsOf(e);let s=0;vs.forEach(v=>{const k=sevOf(v.cvss);s+=k==='crit'?22:k==='high'?9:3;});s+=e.missing.length*6+(e.online?0:4);return Math.min(100,s);}
function critCount(e){return vulnsOf(e).filter(v=>v.cvss>=9).length;}
function cmdFor(s,e,action){
 const base=s.cmd[e.fam]; if(!base) return '';
 let c=base; if(e.os==='rhel'&&e.fam==='linux') c='dnf upgrade -y '+s.id;
 if(action==='install') c=c.replace('upgrade','install').replace('--only-upgrade ','');
 if(action==='remove') c=e.fam==='win'?`winget uninstall --id ${(base.match(/--id (\S+)/)||[])[1]} -e --silent`:e.fam==='mac'?base.replace('upgrade','uninstall'):(e.os==='rhel'?'dnf remove -y '+s.id:'apt-get remove -y '+s.id);
 return c;
}
function toast(msg,kind){const d=document.createElement('div');d.className='toast '+(kind||'');d.textContent=msg;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),4200);}
function feed(textObj){S.feed.unshift({ts:Date.now(),t:textObj});S.feed=S.feed.slice(0,40);}
function both(k,v){return {pt:tIn('pt',k,v),en:tIn('en',k,v)};}
function tIn(lang,k,v){let s=I18N[lang][k]||k; if(v) for(const x in v) s=s.split('{'+x+'}').join(typeof v[x]==='object'?v[x][lang]:v[x]); return s;}
