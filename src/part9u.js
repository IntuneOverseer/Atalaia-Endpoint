
/* ===================== USUÁRIOS, ACESSO, TEMAS E AUDITORIA (v0.2.0) =====================
   Cada usuário tem DOIS níveis independentes:
     Endpoints: none (sem acesso) · read (leitura) · operate (opera; implantações vão para aprovação) · admin (executa e aprova)
     Banco:     none (sem acesso) · query (só SELECT) · data (INSERT/UPDATE/DELETE) · struct (ALTER/CREATE/DROP)
   + aud: pode ver a tela de auditoria.
   + acc (v0.3.1): gerencia acessos (Administrador global). Separação de funções: quem dá permissão não implanta,
     quem implanta não mexe no banco e o banco fica com o DBA.
   Tudo fica no navegador (localStorage). AMBIENTE REAL: usuários vêm do Entra ID / AD e os níveis viram grupos
   de segurança (ver docs/seguranca-e-acesso.md). */
const tt=(pt,en)=>S&&S.lang==='en'?en:pt;
Object.assign(I18N.pt,{nav_db:'Banco de dados',sub_db:'Tabelas, consultas SQL e alterações de estrutura, com permissão por usuário',nav_audit:'Ações e auditoria',sub_audit:'Quem fez o quê e quando: logins, ações, SQL e tentativas bloqueadas',nav_admin:'Administração',sub_admin:'Usuários, níveis de acesso e quem pode ver a auditoria',sec_data:'Dados',sec_gov:'Governança'});
Object.assign(I18N.en,{nav_db:'Database',sub_db:'Tables, SQL queries and structure changes, with per-user permission',nav_audit:'Actions & audit',sub_audit:'Who did what and when: sign-ins, actions, SQL and blocked attempts',nav_admin:'Administration',sub_admin:'Users, access levels and who can see the audit log',sec_data:'Data',sec_gov:'Governance'});

const EP_LV=['none','read','operate','admin'], DB_LV=['none','query','data','struct'];
const LV_TXT={
 ep:{none:{pt:'Sem acesso',en:'No access'},read:{pt:'Leitura',en:'Read'},operate:{pt:'Operar (com aprovação)',en:'Operate (with approval)'},admin:{pt:'Administrar',en:'Administer'}},
 db:{none:{pt:'Sem acesso',en:'No access'},query:{pt:'Consulta (SELECT)',en:'Query (SELECT)'},data:{pt:'Dados (INSERT/UPDATE/DELETE)',en:'Data (INSERT/UPDATE/DELETE)'},struct:{pt:'Estrutura (ALTER/CREATE/DROP)',en:'Structure (ALTER/CREATE/DROP)'}}
};
const LV_SHORT={ep:{none:{pt:'Sem acesso',en:'No access'},read:{pt:'Leitura',en:'Read'},operate:{pt:'Operar',en:'Operate'},admin:{pt:'Administrar',en:'Administer'}},db:{none:{pt:'Sem acesso',en:'No access'},query:{pt:'Consulta',en:'Query'},data:{pt:'Dados',en:'Data'},struct:{pt:'Estrutura',en:'Structure'}}};
const LV_HELP={
 ep:{none:{pt:'Não vê os módulos de endpoints.',en:'Cannot see endpoint modules.'},read:{pt:'Vê tudo, não executa nada.',en:'Sees everything, runs nothing.'},operate:{pt:'Cria ações; um administrador de endpoint aprova.',en:'Creates actions; an endpoint administrator approves.'},admin:{pt:'Implanta, corrige, aplica políticas e aprova as ações dos operadores.',en:'Deploys, fixes, applies policies and approves operators’ actions.'}},
 db:{none:{pt:'Não vê o banco de dados.',en:'Cannot see the database.'},query:{pt:'Só consulta. O banco fica em modo somente leitura.',en:'Query only. The database runs read-only.'},data:{pt:'Consulta e altera linhas.',en:'Queries and changes rows.'},struct:{pt:'Tudo em Dados + muda tabelas e colunas.',en:'Everything in Data + changes tables and columns.'}}
};
const DEF_PREFS={theme:'claro',side:'full',accent:''};
const USERS_DEF=[
 {key:'admin',   name:'Marina Costa', title:{pt:'Administradora global',en:'Global administrator'},   avatar:'paladino', ep:'read',   db:'none',  aud:true, acc:true, active:true},
 {key:'endpoint',name:'Bruno Ramos',  title:{pt:'Administrador de endpoint',en:'Endpoint administrator'},avatar:'suporte', ep:'admin',  db:'none',  aud:false,acc:false,active:true},
 {key:'analista',name:'Rafael Lima',  title:{pt:'Analista de endpoints',en:'Endpoint analyst'},       avatar:'barba',    ep:'operate',db:'none',  aud:false,acc:false,active:true},
 {key:'auditor', name:'Sofia Mendes', title:{pt:'Auditora',en:'Auditor'},                           avatar:'coque',    ep:'read',   db:'query', aud:true, acc:false,active:true},
 {key:'dba',     name:'Carlos Souza', title:{pt:'DBA',en:'DBA'},                                    avatar:'dba',      ep:'read',   db:'struct',aud:false,acc:false,active:true},
 {key:'dados',   name:'Juliana Alves',title:{pt:'Analista de dados',en:'Data analyst'},              avatar:'cacheado', ep:'none',   db:'data',  aud:false,acc:false,active:true}
];
const USERS_KEY='atalaia.users.v031'; /* v0.3.1: chave nova; usuários salvos de versões antigas não valem mais */
function freshUsers(){return USERS_DEF.map(u=>Object.assign({},u,{title:Object.assign({},u.title),prefs:Object.assign({},DEF_PREFS)}));}
function loadUsers(){try{const o=JSON.parse(localStorage.getItem(USERS_KEY)||'null'); if(Array.isArray(o)&&o.length&&o.every(u=>u.key&&EP_LV.includes(u.ep)&&DB_LV.includes(u.db))){o.forEach(u=>{u.prefs=Object.assign({},DEF_PREFS,u.prefs||{}); u.acc=!!u.acc;}); if(o.some(u=>u.acc&&u.active)) return o;}}catch(e){} return freshUsers();}
function saveUsers(){try{localStorage.setItem(USERS_KEY,JSON.stringify(USERS));}catch(e){toast(tt('Não foi possível gravar os usuários no navegador.','Could not save users in the browser.'),'bad');}}
let USERS=loadUsers();
let SESSION=null;
const SESSION_KEY='atalaia.session';
function userBy(k){return USERS.find(u=>u.key===k);}
function me(){return SESSION?userBy(SESSION.role):null;}
function uTitle(u){return u.title?(typeof u.title==='object'?L(u.title):u.title):'';}

/* ---------- permissões ---------- */
const WRITE_ACTS=['ep-updall','ep-patch','ep-simple','agent','ignore','wz','wzgo','runnow','retry','ppilot','pall','unexc','cisfix','vfix','askact','savegrp','scan','reset','approve','reject',
 /* v0.3.0 */ 'th-st','th-iso','th-kill','th-rel','fim-ok','fim-flag','fim-rev','pf-clean','pf-reboot','pol-enf','pol-save','pol-tog','sd-quar','sd-acc','sd-scan','rp-add','rp-del','in-test','in-tog','in-save'];
const EP_BLOCK={none:WRITE_ACTS,read:WRITE_ACTS,operate:['runnow','approve','reject','reset','pol-save','pol-tog','sd-acc','in-tog','in-save'],admin:[]};
const EP_VIEWS=['dashboard','ask','endpoints','discover','software','patch','vulns','threat','integrity','performance','policies','sensitive','integrations'];
function can(a){const u=me(); return !u||!(EP_BLOCK[u.ep]||[]).includes(a);}
function needsAppr(){const u=me(); return !!u&&u.ep==='operate';}
function canAudit(u){u=u||me(); return !!u&&(!!u.acc||!!u.aud);}
function canAcc(u){u=u||me(); return !!u&&!!u.acc;}
function viewAllowed(id){
 if(!VIEWS[id]) return false; const u=me(); if(!u) return true;
 if(EP_VIEWS.includes(id)) return u.ep!=='none';
 if(id==='db') return u.db!=='none';
 if(id==='audit') return canAudit(u);
 if(id==='admin') return canAcc(u);
 if(id==='reports') return u.ep!=='none'||u.db!=='none';
 if(id==='docs') return true;
 return true;
}
function firstAllowed(){return ['dashboard','db','reports','audit','admin','docs'].find(viewAllowed)||'docs';}
/* bloqueio visual das ações que o nível não permite */
(function(){const css=Object.keys(EP_BLOCK).filter(k=>EP_BLOCK[k].length).map(k=>EP_BLOCK[k].map(a=>`body.ep-${k} .main [data-act="${a}"],body.ep-${k} .drawer [data-act="${a}"],body.ep-${k} .modal [data-act="${a}"],body.ep-${k} .side [data-act="${a}"]`).join(',')+'{opacity:.42;cursor:not-allowed;filter:grayscale(.6)}').join('\n')+'\nbody.ep-none .head [data-act="jobs"],body.ep-none .head .live{display:none}';
 const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);})();

/* ---------- sessão por aba ---------- */
function loadSession(){try{localStorage.removeItem(SESSION_KEY); const o=JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null'); const u=o&&userBy(o.role); if(u&&u.active) return {role:u.key,name:u.name,at:o.at||Date.now()};}catch(e){} return null;}
function saveSession(){try{SESSION?sessionStorage.setItem(SESSION_KEY,JSON.stringify(SESSION)):sessionStorage.removeItem(SESSION_KEY);}catch(e){}}

/* ---------- auditoria ---------- */
const AUDIT_KEY='atalaia.audit.v020';
const AUD_CATS=['login','endpoint','approval','security','config','sql','blocked','access','profile'];
const AUD_TXT={login:{pt:'Login',en:'Sign-in'},endpoint:{pt:'Endpoint',en:'Endpoint'},approval:{pt:'Aprovação',en:'Approval'},security:{pt:'Segurança',en:'Security'},config:{pt:'Configuração',en:'Configuration'},sql:{pt:'SQL',en:'SQL'},blocked:{pt:'Bloqueado',en:'Blocked'},access:{pt:'Acesso',en:'Access'},profile:{pt:'Perfil',en:'Profile'}};
let AUDIT=(()=>{try{const a=JSON.parse(localStorage.getItem(AUDIT_KEY)||'[]'); return Array.isArray(a)?a:[];}catch(e){return [];}})();
let audT; function saveAudit(){clearTimeout(audT); audT=setTimeout(()=>{try{localStorage.setItem(AUDIT_KEY,JSON.stringify(AUDIT));}catch(e){}},200);}
function audit(cat,act,detail,ok,who){
 const u=who||me(); AUDIT.unshift({ts:Date.now(),user:u?u.key:'-',name:u?u.name:'-',cat,act,detail:typeof detail==='object'&&detail?detail:String(detail==null?'':detail).slice(0,800),ok:ok!==false});
 if(AUDIT.length>3000) AUDIT.length=3000; saveAudit();
}
function audDetail(d){return d&&typeof d==='object'?L(d):String(d||'');}

/* ---------- temas ---------- */
const THEMES={
 claro:{pt:'Claro',en:'Light',sw:['#edf2f8','#ffffff','#0a63e8','#0b1626']},
 escuro:{pt:'Escuro',en:'Dark',sw:['#12161d','#1b212b','#5b9bff','#e7edf5']},
 castelo:{pt:'Castelo',en:'Castle',sw:['#f4ede2','#fffaf3','#a8431f','#c98a1b']},
 floresta:{pt:'Floresta',en:'Forest',sw:['#edf4ef','#fbfefc','#1f7a4d','#2f9e8f']},
 contraste:{pt:'Alto contraste',en:'High contrast',sw:['#ffffff','#ffffff','#0033a0','#000000']}
};
/* [claro, claro escuro, tema escuro, tema escuro escuro] — testados para contraste de texto (WCAG AA) */
const ACCENTS={
 azul:{pt:'Azul',en:'Blue',c:['#0a63e8','#0748b0','#5b9bff','#3b7ff0']},
 ciano:{pt:'Ciano',en:'Cyan',c:['#00788c','#005c6b','#2cc6d8','#1fb3c6']},
 verde:{pt:'Verde',en:'Green',c:['#0b7a45','#075c33','#4fd18b','#34b874']},
 ambar:{pt:'Âmbar',en:'Amber',c:['#9a5400','#764000','#f0a43a','#e0922a']},
 roxo:{pt:'Roxo',en:'Purple',c:['#6b3fd1','#5129a8','#a98bff','#9473f5']},
 tijolo:{pt:'Tijolo',en:'Brick',c:['#b0421f','#8a3216','#ff8a66','#f0754f']}
};
function applyTheme(){
 const u=me(), p=u?u.prefs:DEF_PREFS, root=document.documentElement;
 root.dataset.theme=THEMES[p.theme]?p.theme:'claro';
 document.body.classList.toggle('side-icons',p.side==='icons');
 const a=ACCENTS[p.accent];
 if(a&&p.theme!=='contraste'){const dark=p.theme==='escuro'; root.style.setProperty('--accent',a.c[dark?2:0]); root.style.setProperty('--accent-d',a.c[dark?3:1]);}
 else {root.style.removeProperty('--accent'); root.style.removeProperty('--accent-d');}
}
function setPref(k,v){const u=me(); if(!u) return; const old=u.prefs[k]; u.prefs[k]=v; saveUsers(); applyTheme(); if(old!==v){const nm={theme:{pt:'tema',en:'theme'},side:{pt:'menu lateral',en:'side menu'},accent:{pt:'cor de destaque',en:'accent color'}}[k]||{pt:k,en:k}, lab=(x,lg)=>{const o=(THEMES[x]||ACCENTS[x]||{full:{pt:'completo',en:'full'},icons:{pt:'só ícones',en:'icons only'}}[x]); return o?o[lg]:(lg==='pt'?'padrão':'default');};
  audit('profile','pref',{pt:`${nm.pt}: ${lab(old,'pt')} → ${lab(v,'pt')}`,en:`${nm.en}: ${lab(old,'en')} → ${lab(v,'en')}`});}}

/* ---------- caixa do usuário no menu ---------- */
function renderWho(){
 const u=me();
 document.body.className=document.body.className.replace(/\b(r|ep|db)-\w+/g,'').trim()+(u?` r-${u.key} ep-${u.ep} db-${u.db}`:'');
 let w=$('#who'); if(!w){w=document.createElement('div'); w.id='who'; w.className='who'; $('.side-foot').prepend(w);}
 if(!u){w.hidden=true; applyTheme(); return;} w.hidden=false;
 w.innerHTML=`<button class="av av-btn" data-act="profile" title="${tt('Meu perfil','My profile')}" aria-label="${tt('Abrir meu perfil','Open my profile')}">${avatarSVG(u.avatar,40)}</button><button class="who-txt" data-act="profile" title="${tt('Meu perfil','My profile')}"><b>${esc(u.name)}</b><small>${esc(uTitle(u))}${u.ep==='read'&&u.db==='query'?' · '+t('rb_ro'):''}</small></button><button class="btn sm" data-act="logout" title="${t('logout')}">${t('logout')}</button>`;
 applyTheme();
}

/* ---------- painel "Meu perfil" ---------- */
function openProfile(){
 const u=me(); if(!u) return; U.drawer='profile';
 $('#d-title').textContent=tt('Meu perfil','My profile');
 const p=u.prefs;
 $('#d-body').innerHTML=`
 <div class="pf-head">${avatarSVG(u.avatar,72)}<div><b>${esc(u.name)}</b><span class="muted">${esc(uTitle(u))} · ${esc(u.key)}@atalaia.demo</span></div></div>
 <section class="pf-sec"><h3>${tt('Avatar','Avatar')}</h3><div class="av-grid">${Object.keys(AVATARS).map(k=>`<button class="av-pick ${u.avatar===k?'on':''}" data-act="pf-av" data-v="${k}" aria-pressed="${u.avatar===k}" title="${esc(L(AVATARS[k]))}">${avatarSVG(k,56)}<span>${esc(L(AVATARS[k]))}</span></button>`).join('')}</div></section>
 <section class="pf-sec"><h3>${tt('Tema','Theme')}</h3><div class="th-grid">${Object.keys(THEMES).map(k=>{const th=THEMES[k]; return `<button class="th-pick ${p.theme===k?'on':''}" data-act="pf-theme" data-v="${k}" aria-pressed="${p.theme===k}"><span class="th-prev" style="background:${th.sw[0]}"><i style="background:${th.sw[1]};border-color:${th.sw[3]}33"></i><i style="background:${th.sw[2]}"></i><i style="background:${th.sw[3]}"></i></span><b>${esc(L(th))}${k==='claro'?' · '+tt('padrão','default'):''}</b></button>`;}).join('')}</div></section>
 <section class="pf-sec"><h3>${tt('Cor de destaque','Accent color')}</h3><div class="row">${['',...Object.keys(ACCENTS)].map(k=>{const a=ACCENTS[k]; return `<button class="acc-pick ${p.accent===k?'on':''}" data-act="pf-acc" data-v="${k}" aria-pressed="${p.accent===k}" title="${a?esc(L(a)):tt('Padrão do tema','Theme default')}">${a?`<i style="background:${a.c[0]}"></i>`:'<i class="def">A</i>'}<span>${a?esc(L(a)):tt('Padrão do tema','Theme default')}</span></button>`;}).join('')}</div>${p.theme==='contraste'?`<p class="muted" style="margin:8px 0 0">${tt('O tema alto contraste usa cores fixas para garantir a leitura.','High contrast uses fixed colors to keep text readable.')}</p>`:''}</section>
 <section class="pf-sec"><h3>${tt('Menu lateral','Side menu')}</h3><div class="row"><button class="chip ${p.side!=='icons'?'on':''}" data-act="pf-side" data-v="full">${tt('Completo (ícone e nome)','Full (icon and name)')}</button><button class="chip ${p.side==='icons'?'on':''}" data-act="pf-side" data-v="icons">${tt('Só ícones','Icons only')}</button></div><p class="muted" style="margin:8px 0 0">${tt('No celular o menu sempre abre completo.','On phones the menu always opens in full.')}</p></section>
 <section class="pf-sec"><h3>${tt('Idioma','Language')}</h3><div class="row"><button class="chip ${S.lang==='pt'?'on':''}" data-act="lang" data-v="pt">Português</button><button class="chip ${S.lang==='en'?'on':''}" data-act="lang" data-v="en">English</button></div></section>
 <section class="pf-sec"><h3>${tt('Meu acesso','My access')}</h3>${accessCard(u)}<p class="muted" style="margin:8px 0 0">${tt('Só o administrador global muda os níveis de acesso, na tela Administração.','Only the global administrator changes access levels, in Administration.')}</p></section>
 <button class="btn" data-act="logout"><svg><use href="#i-x"/></svg>${t('logout')}</button>`;
 openDrawer();
}
function accessCard(u){return `<div class="acc-card"><div><span class="k">${tt('Endpoints','Endpoints')}</span><b>${esc(L(LV_TXT.ep[u.ep]))}</b><small>${esc(L(LV_HELP.ep[u.ep]))}</small></div><div><span class="k">${tt('Banco de dados','Database')}</span><b>${esc(L(LV_TXT.db[u.db]))}</b><small>${esc(L(LV_HELP.db[u.db]))}</small></div><div><span class="k">${tt('Auditoria','Audit')}</span><b>${canAudit(u)?tt('Pode ver','Can view'):tt('Não vê','Cannot view')}</b><small>${u.acc?tt('O administrador global sempre vê.','The global administrator always sees it.'):''}</small></div><div><span class="k">${tt('Acessos','Access management')}</span><b>${u.acc?tt('Administrador global','Global administrator'):tt('Não gerencia','Does not manage')}</b><small>${u.acc?tt('Cria usuários e dá permissões. Não implanta nem mexe no banco por esse papel.','Creates users and grants access. Does not deploy or touch the database through this role.'):''}</small></div></div>`;}

/* ---------- tela Ações e auditoria ---------- */
U.aud={cat:'all',user:'',q:'',lim:100};
function audFiltered(){const f=U.aud, q=f.q.trim().toLowerCase();
 return AUDIT.filter(e=>(f.cat==='all'||e.cat===f.cat)&&(!f.user||e.user===f.user)&&(!q||(e.name+' '+e.act+' '+audDetail(e.detail)).toLowerCase().includes(q)));}
function fmtTs(ts){const d=new Date(ts), p=n=>String(n).padStart(2,'0'); return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;}
VIEWS.audit=()=>{
 const rows=audFiltered(), counts={}; AUD_CATS.forEach(c=>counts[c]=AUDIT.filter(e=>e.cat===c).length);
 const blocked=counts.blocked, today=AUDIT.filter(e=>Date.now()-e.ts<864e5).length;
 const users=[...new Map(AUDIT.map(e=>[e.user,e.name])).entries()];
 return `
 <div class="grid g-kpi">
  <div class="card kpi acc"><span class="k">${tt('Registros','Records')}</span><span class="v" data-count="${AUDIT.length}">0</span><span class="h">${tt('guardados neste navegador (até 3.000)','kept in this browser (up to 3,000)')}</span></div>
  <div class="card kpi"><span class="k">${tt('Últimas 24 h','Last 24 h')}</span><span class="v" data-count="${today}">0</span><span class="h">${tt('eventos registrados','events logged')}</span></div>
  <div class="card kpi crit"><span class="k">${tt('Tentativas bloqueadas','Blocked attempts')}</span><span class="v" data-count="${blocked}">0</span><span class="h">${tt('ações negadas pelo nível de acesso','actions denied by access level')}</span></div>
  <div class="card kpi ok"><span class="k">${tt('SQL executado','SQL executed')}</span><span class="v" data-count="${counts.sql}">0</span><span class="h">${tt('consultas e alterações no banco','queries and database changes')}</span></div>
 </div>
 <div class="card">
  <div class="row" style="margin-bottom:14px"><button class="chip ${U.aud.cat==='all'?'on':''}" data-act="audcat" data-v="all">${tt('Tudo','All')} · ${AUDIT.length}</button>${AUD_CATS.map(c=>`<button class="chip ${U.aud.cat===c?'on':''}" data-act="audcat" data-v="${c}">${esc(L(AUD_TXT[c]))} · ${counts[c]}</button>`).join('')}</div>
  <div class="row" style="margin-bottom:14px">
   <select class="input" id="aud-user" aria-label="${tt('Usuário','User')}"><option value="">${tt('Todos os usuários','All users')}</option>${users.map(([k,n])=>`<option value="${esc(k)}" ${U.aud.user===k?'selected':''}>${esc(n)}</option>`).join('')}</select>
   <input class="input" id="aud-q" style="flex:1;min-width:200px" placeholder="${tt('Buscar por ação, detalhe ou nome…','Search action, detail or name…')}" value="${esc(U.aud.q)}" aria-label="${tt('Buscar','Search')}">
   <button class="btn sm" data-act="audcsv"><svg><use href="#i-copy"/></svg>${tt('Exportar CSV','Export CSV')}</button>
  </div>
  <div class="tbl-wrap"><table><thead><tr><th>${tt('Data e hora','Date and time')}</th><th>${tt('Usuário','User')}</th><th>${tt('Categoria','Category')}</th><th>${tt('Ação','Action')}</th><th>${tt('Detalhe','Detail')}</th><th>${tt('Resultado','Result')}</th></tr></thead><tbody id="aud-body">${audRows(rows)}</tbody></table></div>
  ${rows.length>U.aud.lim?`<div class="row" style="margin-top:12px"><button class="btn sm" data-act="audmore">${tt('Mostrar mais','Show more')} (${rows.length-U.aud.lim})</button></div>`:''}
  <p class="muted" style="margin:12px 0 0">${tt('A auditoria não tem botão de apagar: nem o administrador remove registros pela tela. "Restaurar demo" também não apaga a auditoria.','The audit log has no delete button: not even an administrator removes records from the screen. "Reset demo" does not erase it either.')}</p>
 </div>`;
};
function audRows(rows){
 if(!rows.length) return `<tr><td colspan="6"><div class="empty">${tt('Nenhum registro com esses filtros.','No records match these filters.')}</div></td></tr>`;
 const pc={login:'p-acc',endpoint:'p-low',approval:'p-med',sql:'p-ok',blocked:'p-crit',access:'p-high',profile:'p-off'};
 return rows.slice(0,U.aud.lim).map(e=>`<tr><td class="mono" style="white-space:nowrap">${fmtTs(e.ts)}</td><td><b>${esc(e.name)}</b></td><td><span class="pill ${pc[e.cat]||'p-off'}">${esc(L(AUD_TXT[e.cat]||{pt:e.cat,en:e.cat}))}</span></td><td class="mono">${esc(e.act)}</td><td class="aud-d">${esc(audDetail(e.detail))}</td><td>${e.ok?`<span class="pill p-ok">${tt('OK','OK')}</span>`:`<span class="pill p-crit">${tt('Negado / erro','Denied / error')}</span>`}</td></tr>`).join('');
}
function csvCell(x){return '"'+String(x==null?'':x).replace(/"/g,'""')+'"';}
function downloadText(name,txt,type){const b=new Blob(['﻿'+txt],{type:type||'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href); a.remove();},500);}
function stamp(){const d=new Date(),p=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;}

/* ---------- tela Administração ---------- */
VIEWS.admin=()=>{
 const sel=(id,lv,list,cur,dis)=>`<select class="input sm-in" id="${id}" ${dis?'disabled':''} aria-label="${lv==='ep'?tt('Nível em endpoints','Endpoint level'):tt('Nível no banco','Database level')}">${list.map(v=>`<option value="${v}" ${cur===v?'selected':''} title="${esc(L(LV_TXT[lv][v]))}">${esc(L(LV_SHORT[lv][v]))}</option>`).join('')}</select>`;
 const self=me();
 return `
 <div class="card"><h3>${tt('Usuários','Users')} <small>${USERS.filter(u=>u.active).length} ${tt('ativos de','active of')} ${USERS.length}</small></h3>
  <div class="tbl-wrap"><table class="adm"><thead><tr><th>${tt('Usuário','User')}</th><th>${tt('Cargo','Title')}</th><th>${tt('Endpoints','Endpoints')}</th><th>${tt('Banco de dados','Database')}</th><th title="${tt('Pode ver a auditoria','Can view the audit log')}">${tt('Vê auditoria','Sees audit')}</th><th title="${tt('Cria usuários e dá permissões','Creates users and grants access')}">${tt('Dá permissões','Grants access')}</th><th>${tt('Ativo','Active')}</th><th></th></tr></thead><tbody>
  ${USERS.map(u=>{const isMe=self&&self.key===u.key; return `<tr class="${u.active?'':'off'}"><td><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="av-mini">${avatarSVG(u.avatar,36)}</span><div><b>${esc(u.name)}</b>${isMe?` <span class="pill p-acc">${tt('você','you')}</span>`:''}<div class="muted mono">${esc(u.key)}@atalaia.demo</div></div></div></td>
   <td><input class="input sm-in" id="ad-ti-${u.key}" value="${esc(uTitle(u))}" aria-label="${tt('Cargo','Title')}"></td>
   <td>${sel('ad-ep-'+u.key,'ep',EP_LV,u.ep,false)}</td><td>${sel('ad-db-'+u.key,'db',DB_LV,u.db,false)}</td>
   <td><label class="ck"><input type="checkbox" id="ad-au-${u.key}" ${u.aud||u.acc?'checked':''} ${u.acc?'disabled':''} aria-label="${tt('Pode ver a auditoria','Can view the audit log')}"></label></td>
   <td><label class="ck"><input type="checkbox" id="ad-pm-${u.key}" ${u.acc?'checked':''} ${isMe?'disabled':''} aria-label="${tt('Administrador global: dá permissões','Global administrator: grants access')}"></label></td>
   <td><label class="ck"><input type="checkbox" id="ad-ac-${u.key}" ${u.active?'checked':''} ${isMe?'disabled':''}><span>${u.active?tt('Sim','Yes'):tt('Não','No')}</span></label></td>
   <td><button class="btn sm pri" data-act="adsave" data-id="${u.key}">${tt('Salvar','Save')}</button></td></tr>`;}).join('')}
  </tbody></table></div>
  <p class="muted" style="margin:12px 0 0">${tt('Separação de funções: o administrador global só dá permissões; quem implanta e corrige é o administrador de endpoint; o banco fica com o DBA. Você não pode tirar o seu próprio papel de administrador global nem se desativar. Toda mudança fica na auditoria com o antes e o depois.','Separation of duties: the global administrator only grants access; the endpoint administrator deploys and fixes; the database belongs to the DBA. You cannot remove your own global administrator role or deactivate yourself. Every change goes to the audit log with before and after.')}</p>
 </div>
 <div class="grid g-2">
  <div class="card"><h3>${tt('Novo usuário','New user')}</h3>
   <div class="form-g">
    <label>${tt('Nome completo','Full name')}<input class="input" id="nu-name" placeholder="Ex.: Paula Rocha"></label>
    <label>${tt('Login (sem espaço)','Login (no spaces)')}<input class="input" id="nu-key" placeholder="paula"></label>
    <label>${tt('Cargo','Title')}<input class="input" id="nu-title" placeholder="${tt('Analista de suporte','Support analyst')}"></label>
    <label>${tt('Endpoints','Endpoints')}${sel('nu-ep','ep',EP_LV,'read')}</label>
    <label>${tt('Banco de dados','Database')}${sel('nu-db','db',DB_LV,'none')}</label>
    <label class="ck"><input type="checkbox" id="nu-aud"><span>${tt('Pode ver a auditoria','Can view the audit log')}</span></label>
    <label class="ck"><input type="checkbox" id="nu-acc"><span>${tt('Administrador global (dá permissões)','Global administrator (grants access)')}</span></label>
   </div>
   <div class="row" style="margin-top:12px"><button class="btn pri" data-act="adnew"><svg><use href="#i-admin"/></svg>${tt('Criar usuário','Create user')}</button></div>
   <p class="muted" style="margin:10px 0 0">${tt('Demonstração: qualquer senha entra. O desenho de login real com MFA está em docs/seguranca-e-acesso.md.','Demo: any password works. The real sign-in design with MFA is in docs/seguranca-e-acesso.md.')}</p>
  </div>
  <div class="card"><h3>${tt('O que cada nível permite','What each level allows')}</h3>
   <div class="lv-list"><h4>${tt('Papéis da demonstração','Demo roles')}</h4><div><b>${tt('Administrador global','Global administrator')}</b><span>${tt('Cria usuários e dá permissões. Vê endpoints em leitura.','Creates users and grants access. Sees endpoints read-only.')}</span></div><div><b>${tt('Administrador de endpoint','Endpoint administrator')}</b><span>${tt('Endpoints em Administrar: implanta, corrige, aplica políticas e aprova. Sem banco.','Endpoints at Administer: deploys, fixes, applies policies and approves. No database.')}</span></div><div><b>DBA</b><span>${tt('Banco em Estrutura.','Database at Structure.')}</span></div><h4>${tt('Endpoints','Endpoints')}</h4>${EP_LV.map(v=>`<div><b>${esc(L(LV_TXT.ep[v]))}</b><span>${esc(L(LV_HELP.ep[v]))}</span></div>`).join('')}
   <h4>${tt('Banco de dados','Database')}</h4>${DB_LV.map(v=>`<div><b>${esc(L(LV_TXT.db[v]))}</b><span>${esc(L(LV_HELP.db[v]))}</span></div>`).join('')}</div>
   <div class="row" style="margin-top:14px"><button class="btn sm danger" data-act="adreset">${tt('Restaurar os 6 usuários padrão','Restore the 6 default users')}</button></div>
  </div>
 </div>`;
};
function lvDiff(a,b){const out=[]; ['ep','db','aud','acc','active','title'].forEach(k=>{const x=k==='title'?uTitle(a):a[k], y=k==='title'?(typeof b.title==='object'?L(b.title):b.title):b[k]; if(String(x)!==String(y)) out.push(`${k}: ${x} → ${y}`);}); return out.join(' · ');}
function adminSave(key){
 const u=userBy(key), self=me(); if(!u||!self||!canAcc(self)) return;
 const ep=$('#ad-ep-'+key).value, db=$('#ad-db-'+key).value, aud=$('#ad-au-'+key).checked, acc=$('#ad-pm-'+key).checked, active=$('#ad-ac-'+key).checked, title=($('#ad-ti-'+key).value||'').trim();
 if(ep==='none'&&db==='none'&&!aud&&!acc) return toast(tt('O usuário precisa de pelo menos um acesso (endpoints, banco, auditoria ou administração global).','The user needs at least one access (endpoints, database, audit or global administration).'),'bad');
 if(key===self.key&&(!acc||!active)) return toast(tt('Você não pode tirar o seu próprio papel de administrador global.','You cannot remove your own global administrator role.'),'bad');
 const next={ep,db,aud:acc?true:aud,acc,active,title:title||uTitle(u)};
 if(u.acc&&(!acc||!active)&&USERS.filter(x=>x.active&&x.acc&&x.key!==key).length===0) return toast(tt('Precisa existir pelo menos um administrador global ativo.','At least one active global administrator must exist.'),'bad');
 const diff=lvDiff(u,next); if(!diff) return toast(tt('Nada mudou.','Nothing changed.'));
 Object.assign(u,next); saveUsers(); audit('access','user-update',`${u.name} (${u.key}): ${diff}`);
 toast(tt(`Acesso de ${u.name} atualizado.`,`${u.name}'s access updated.`),'ok'); render(true);
}
function adminNew(){
 const name=($('#nu-name').value||'').trim(), key=($('#nu-key').value||'').trim().toLowerCase(), title=($('#nu-title').value||'').trim(), ep=$('#nu-ep').value, db=$('#nu-db').value, aud=$('#nu-aud').checked, acc=$('#nu-acc').checked;
 if(name.length<3) return toast(tt('Digite o nome completo.','Type the full name.'),'bad');
 if(!/^[a-z][a-z0-9._-]{2,23}$/.test(key)) return toast(tt('Login inválido: use 3 a 24 letras minúsculas, números, ponto, hífen ou sublinhado, começando por letra.','Invalid login: use 3 to 24 lowercase letters, digits, dot, hyphen or underscore, starting with a letter.'),'bad');
 if(userBy(key)) return toast(tt('Já existe um usuário com esse login.','A user with that login already exists.'),'bad');
 if(ep==='none'&&db==='none'&&!aud&&!acc) return toast(tt('O usuário precisa de pelo menos um acesso.','The user needs at least one access.'),'bad');
 const av=Object.keys(AVATARS)[USERS.length%Object.keys(AVATARS).length];
 const u={key,name,title:title||tt('Usuário','User'),avatar:av,ep,db,aud:acc?true:aud,acc,active:true,prefs:Object.assign({},DEF_PREFS)};
 USERS.push(u); saveUsers(); audit('access','user-create',`${name} (${key}) · endpoints=${ep} · banco=${db} · auditoria=${u.aud} · admin_global=${u.acc}`);
 toast(tt(`Usuário ${name} criado. Login: ${key}`,`User ${name} created. Login: ${key}`),'ok'); render(true);
}
function adminReset(){
 openConfirm(tt('Restaurar usuários padrão?','Restore default users?'),tt('Os usuários criados serão removidos e os 6 usuários de demonstração voltam com os níveis originais. As preferências de tema e avatar também voltam ao padrão. A auditoria continua.','Created users will be removed and the 6 demo users return with their original levels. Theme and avatar preferences reset too. The audit log stays.'),'',()=>{
  const k=me()?me().key:null; USERS=freshUsers(); saveUsers(); audit('access','users-reset',tt('Usuários restaurados ao padrão','Users reset to default'));
  if(k&&!userBy(k)){logout(); return;} SESSION.name=me().name; saveSession(); render(); toast(tt('Usuários restaurados.','Users restored.'),'ok');});
}

/* ---------- confirmação genérica (modal) ---------- */
let CONFIRM_FN=null;
function openConfirm(title,body,code,fn,danger,typeWord){
 CONFIRM_FN=fn;
 $('#modal').innerHTML=`<h2 style="margin:0 0 10px">${esc(title)}</h2><p style="margin:0 0 12px">${esc(body)}</p>${code?`<p class="muted" style="margin:0 0 6px">${tt('SQL que será executado:','SQL that will run:')}</p><pre class="code">${esc(code)}</pre>`:''}${typeWord?`<label class="form-g" style="margin-top:12px">${tt('Para confirmar, digite','To confirm, type')} <b class="mono">${esc(typeWord)}</b><input class="input" id="cf-word" autocomplete="off"></label>`:''}
 <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-act="close">${tt('Cancelar','Cancel')}</button><button class="btn ${danger?'danger':'pri'}" data-act="cfok" ${typeWord?`data-w="${esc(typeWord)}"`:''}>${tt('Confirmar','Confirm')}</button></div>`;
 openModal(); setTimeout(()=>{const i=$('#cf-word'); if(i) i.focus();},50);
}

/* ---------- cliques desta parte ---------- */
function uxClick(a,b){
 switch(a){
  case 'profile': openProfile(); return true;
  case 'pf-av': {const u=me(); if(u){const o=u.avatar; u.avatar=b.dataset.v; saveUsers(); audit('profile','avatar',`${o} → ${u.avatar}`); renderWho(); openProfile();} return true;}
  case 'pf-theme': setPref('theme',b.dataset.v); openProfile(); render(true); return true;
  case 'pf-acc': setPref('accent',b.dataset.v); openProfile(); render(true); return true;
  case 'pf-side': setPref('side',b.dataset.v); openProfile(); return true;
  case 'audcat': U.aud.cat=b.dataset.v; U.aud.lim=100; render(true); return true;
  case 'audmore': U.aud.lim+=200; render(true); return true;
  case 'audcsv': {const rows=audFiltered(); const csv=[['data_hora','usuario','nome','categoria','acao','detalhe','resultado'].join(';')].concat(rows.map(e=>[fmtTs(e.ts),e.user,e.name,e.cat,e.act,audDetail(e.detail),e.ok?'ok':'negado_ou_erro'].map(csvCell).join(';'))).join('\r\n');
   downloadText(`atalaia-auditoria-${stamp()}.csv`,csv); audit('access','audit-export',`${rows.length} ${tt('registros exportados','records exported')}`); return true;}
  case 'adsave': adminSave(b.dataset.id); return true;
  case 'adnew': adminNew(); return true;
  case 'adreset': adminReset(); return true;
  case 'cfok': {if(b.dataset.w&&($('#cf-word')||{}).value!==b.dataset.w){toast(tt('O texto digitado não confere.','The typed text does not match.'),'bad'); return true;} const fn=CONFIRM_FN; CONFIRM_FN=null; closeAll(); if(fn) fn(); return true;}
 }
 return false;
}
document.addEventListener('input',ev=>{const el=ev.target;
 if(el.id==='aud-q'){U.aud.q=el.value; U.aud.lim=100; const b=$('#aud-body'); if(b) b.innerHTML=audRows(audFiltered());}
});
document.addEventListener('change',ev=>{const el=ev.target;
 if(el.id==='aud-user'){U.aud.user=el.value; U.aud.lim=100; render(true);}
});

/* guia "ambiente real" dos novos módulos (chamado no início, depois que REAL_ENV existe) */
function regRealEnvU(){Object.assign(REAL_ENV,{
 audit:{pt:['Envie cada evento para um coletor central (Syslog/Windows Event Forwarding) e daí para o SIEM (Wazuh, Microsoft Sentinel ou Elastic).','Grave a auditoria em armazenamento só de inclusão (append-only) com retenção definida pela política da empresa.','No Microsoft 365/Entra ID, os eventos de login vêm dos logs de entrada (Sign-in logs) e de auditoria do diretório.','Nunca permita apagar registros pela aplicação: a remoção, se existir, segue a política de retenção.'],
  en:['Send every event to a central collector (Syslog/Windows Event Forwarding) and from there to the SIEM (Wazuh, Microsoft Sentinel or Elastic).','Store the audit log in append-only storage with retention set by company policy.','In Microsoft 365/Entra ID, sign-in events come from Sign-in logs and directory audit logs.','Never allow deleting records from the application: removal, if any, follows the retention policy.'],
  code:'# Exemplo: ler entradas do Entra ID (Microsoft Graph, PowerShell 7)\nConnect-MgGraph -Scopes "AuditLog.Read.All" -ContextScope Process\nGet-MgAuditLogSignIn -Top 20 | Select-Object CreatedDateTime,UserPrincipalName,Status',where:'audit(), AUDIT_KEY'},
 admin:{pt:['Usuários vêm do Entra ID ou do Active Directory (SSO), não de uma lista local.','Cada nível vira um grupo de segurança: ATALAIA-EP-Leitura, ATALAIA-EP-Operar, ATALAIA-EP-Admin, ATALAIA-DB-Consulta, ATALAIA-DB-Dados, ATALAIA-DB-Estrutura, ATALAIA-Auditoria.','O login usa MFA (Acesso Condicional no Entra ID) e o token traz os grupos para a aplicação decidir o acesso.','Revise os membros dos grupos periodicamente (revisão de acesso).'],
  en:['Users come from Entra ID or Active Directory (SSO), not a local list.','Each level becomes a security group: ATALAIA-EP-Read, ATALAIA-EP-Operate, ATALAIA-EP-Admin, ATALAIA-DB-Query, ATALAIA-DB-Data, ATALAIA-DB-Structure, ATALAIA-Audit.','Sign-in uses MFA (Entra ID Conditional Access) and the token carries the groups so the app decides access.','Review group membership periodically (access review).'],
  code:'# Exemplo: membros de um grupo de acesso (Microsoft Graph, PowerShell 7)\nConnect-MgGraph -Scopes "GroupMember.Read.All" -ContextScope Process\n$g = Get-MgGroup -Filter "displayName eq \'ATALAIA-DB-Consulta\'"\nGet-MgGroupMember -GroupId $g.Id -All',where:'USERS, EP_BLOCK, viewAllowed()'}
});}
