
/* ===================== LOGIN E PERFIS (v0.1.2) =====================
   Demo: 3 perfis fictícios, qualquer senha não vazia entra.
   Administrador: tudo · Analista: consulta e cria implantações (vão para aprovação) · Auditor: somente leitura.
   Para mudar quem pode o quê, edite ROLE_BLOCK abaixo. */
Object.assign(I18N.pt,{
 lg_title:'Entrar no Atalaia', lg_intro:'Gerencie todos os seus endpoints Windows, Linux e macOS em um só lugar: inventário em tempo real, perguntas em linguagem natural, implantação de software, patches e vulnerabilidades — com rollback em cada ação.',
 lg_f1:'Inventário e status ao vivo de cada máquina', lg_f2:'Patches e software por anéis (piloto → produção)', lg_f3:'Vulnerabilidades com correção guiada e scripts reais',
 lg_user:'Usuário', lg_pass:'Senha', lg_go:'Entrar', lg_show:'Mostrar senha', lg_hide:'Ocultar senha',
 lg_demo:'Acesso rápido · perfis de demonstração', lg_note:'Demonstração com dados fictícios: use admin, analista ou auditor com qualquer senha.',
 lg_err_user:'Acesso negado: usuário não encontrado. Use admin, analista ou auditor.', lg_err_pass:'Acesso negado: digite uma senha (qualquer uma serve na demo).',
 lg_tag1:'A sentinela dos seus endpoints', lg_tag2:'Vigia · Inventário · Patches · Segurança', lg_foot:'Desenvolvido por <b>KaLeK</b> · v{v} · código aberto (MIT) · dados fictícios',
 lg_enter:'Entrar como', bub_idle:'Vigiando {n} endpoints.', bub_user:'Quem vem lá?', bub_pw:'Não vou olhar!', bub_peek:'Só uma espiadinha…', bub_err:'Acesso negado!', bub_ok:'Bem-vindo, {n}!',
 r_admin:'Administrador', r_analista:'Analista', r_auditor:'Auditor',
 rd_admin:'Vê e faz tudo, inclusive aprovar implantações.', rd_analista:'Consulta e cria implantações; um administrador aprova.', rd_auditor:'Somente leitura: painéis, relatórios e scripts.',
 logout:'Sair', rb_deny:'Seu perfil não permite esta ação.', rb_ro:'Somente leitura',
 job_appr:'Aguardando aprovação', job_approve:'Aprovar', job_reject:'Rejeitar', job_rej:'Rejeitada', job_by:'por {n}',
 t_job_appr:'Implantação enviada para aprovação: {t}', t_approved:'Aprovada: {t}', t_rejected:'Rejeitada: {t}'
});
Object.assign(I18N.en,{
 lg_title:'Sign in to Atalaia', lg_intro:'Manage all your Windows, Linux and macOS endpoints in one place: live inventory, plain-language questions, software deployment, patches and vulnerabilities — with rollback on every action.',
 lg_f1:'Live inventory and status for every machine', lg_f2:'Patches and software in rings (pilot → production)', lg_f3:'Vulnerabilities with guided fixes and real scripts',
 lg_user:'Username', lg_pass:'Password', lg_go:'Sign in', lg_show:'Show password', lg_hide:'Hide password',
 lg_demo:'Quick access · demo profiles', lg_note:'Demo with fictitious data: use admin, analista or auditor with any password.',
 lg_err_user:'Access denied: user not found. Use admin, analista or auditor.', lg_err_pass:'Access denied: type a password (any one works in the demo).',
 lg_tag1:'The sentinel of your endpoints', lg_tag2:'Watch · Inventory · Patches · Security', lg_foot:'Built by <b>KaLeK</b> · v{v} · open source (MIT) · fictitious data',
 lg_enter:'Sign in as', bub_idle:'Watching {n} endpoints.', bub_user:'Who goes there?', bub_pw:'I won\'t look!', bub_peek:'Just a little peek…', bub_err:'Access denied!', bub_ok:'Welcome, {n}!',
 r_admin:'Administrator', r_analista:'Analyst', r_auditor:'Auditor',
 rd_admin:'Sees and does everything, including approving deployments.', rd_analista:'Queries and creates deployments; an administrator approves.', rd_auditor:'Read-only: dashboards, reports and scripts.',
 logout:'Sign out', rb_deny:'Your profile does not allow this action.', rb_ro:'Read-only',
 job_appr:'Awaiting approval', job_approve:'Approve', job_reject:'Reject', job_rej:'Rejected', job_by:'by {n}',
 t_job_appr:'Deployment sent for approval: {t}', t_approved:'Approved: {t}', t_rejected:'Rejected: {t}'
});

const ROLES={
 admin:   {name:'Marina Costa', mail:'admin@atalaia.demo',    color:'#0a63e8'},
 analista:{name:'Rafael Lima',  mail:'analista@atalaia.demo', color:'#0b7a45'},
 auditor: {name:'Sofia Mendes', mail:'auditor@atalaia.demo',  color:'#8a5200'}
};
const WRITE_ACTS=['ep-updall','ep-patch','ep-simple','agent','ignore','wz','wzgo','runnow','retry','ppilot','pall','unexc','cisfix','vfix','askact','savegrp','scan','reset','approve','reject'];
const ROLE_BLOCK={admin:[], analista:['runnow','approve','reject'], auditor:WRITE_ACTS};
const SESSION_KEY='atalaia.session';
let SESSION=null;
function can(a){return !SESSION||!(ROLE_BLOCK[SESSION.role]||[]).includes(a);}
function needsAppr(){return !!SESSION&&SESSION.role==='analista';}
/* sessão por aba (sessionStorage): toda visita nova começa na tela de login; F5 na mesma aba mantém logado */
function loadSession(){try{localStorage.removeItem(SESSION_KEY); const o=JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null'); if(o&&ROLES[o.role]) return o;}catch(e){} return null;}
function saveSession(){try{SESSION?sessionStorage.setItem(SESSION_KEY,JSON.stringify(SESSION)):sessionStorage.removeItem(SESSION_KEY);}catch(e){}}

/* bloqueio visual das ações que o perfil não pode fazer */
(function(){const css=Object.keys(ROLE_BLOCK).filter(r=>ROLE_BLOCK[r].length).map(r=>ROLE_BLOCK[r].map(a=>`body.r-${r} .main [data-act="${a}"],body.r-${r} .drawer [data-act="${a}"],body.r-${r} .modal [data-act="${a}"],body.r-${r} .side [data-act="${a}"]`).join(',')+'{opacity:.42;cursor:not-allowed;filter:grayscale(.6)}').join('\n');
 const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);})();

function initials(n){return n.split(' ').map(x=>x[0]).slice(0,2).join('');}
function renderWho(){
 document.body.className=document.body.className.replace(/\br-\w+/g,'').trim()+(SESSION?' r-'+SESSION.role:'');
 let w=$('#who'); if(!w){w=document.createElement('div'); w.id='who'; w.className='who'; $('.side-foot').prepend(w);}
 if(!SESSION){w.hidden=true; return;} w.hidden=false;
 const r=ROLES[SESSION.role];
 w.innerHTML=`<div class="av" style="background:${r.color}" aria-hidden="true">${initials(r.name)}</div><div><b>${esc(r.name)}</b><small>${t('r_'+SESSION.role)}${SESSION.role==='auditor'?' · '+t('rb_ro'):''}</small></div><button class="btn sm" data-act="logout" title="${t('logout')}">${t('logout')}</button>`;
}

/* ---------- cena: estrelas, vilarejo e pacotes de telemetria ---------- */
function buildScene(){
 const R=(a,b)=>a+Math.random()*(b-a), NS='http://www.w3.org/2000/svg';
 let s=''; for(let i=0;i<110;i++){const x=R(-200,800), y=R(-120,330); if(Math.hypot(x-505,y-96)<60) continue; s+=`<circle class="tw" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R(.5,1.6).toFixed(2)}" fill="#fff" style="animation-delay:${R(-3,0).toFixed(2)}s;animation-duration:${R(2,5).toFixed(1)}s"/>`;}
 $('#stars').innerHTML=s;
 const houses=[[-186,612,48,40],[-128,598,44,38],[-70,620,50,42],[-150,656,46,36],[-40,660,42,36],[18,604,46,40],[70,618,40,34],[120,596,52,46],[150,640,44,36],[16,656,40,38],[428,600,50,44],[486,616,44,36],[540,596,52,48],[458,650,46,40],[530,656,44,38],[612,606,48,42],[672,592,44,40],[730,614,50,44],[640,654,44,38],[704,660,46,36]];
 let v='', p='';
 houses.forEach(([x,y,w,h],i)=>{
  const roof=i%3===0?'#4a2a1e':'#3b2d4f';
  v+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#241b33"/><path d="M${x-4},${y} L${x+w/2},${y-h*.55} L${x+w+4},${y}Z" fill="${roof}"/>`;
  const nw=w>45?2:1;
  for(let k=0;k<nw;k++){
   const wx=x+(nw===2?(k?w*.62:w*.16):w*.36), wy=y+h*.3, dev=(i+k)%3===1, col=dev?'#8ff0ff':'#ffd27a';
   v+=`<rect class="win" x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${(w*.22).toFixed(1)}" height="${(h*.3).toFixed(1)}" rx="1.5" fill="${col}" style="animation-delay:${R(-7,0).toFixed(2)}s"/>`;
   if(dev){const cx=wx+w*.11, cy=wy+h*.15;
    v+=`<circle class="ping" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="none" stroke="#8ff0ff" stroke-width="1.2" style="animation-delay:${R(-3,0).toFixed(2)}s"/>`;
    const tx=cx<300?255:345, ty=500;
    p+=`<circle r="2.4" fill="#8ff0ff" filter="url(#glow)" opacity="0"><animateMotion dur="${R(2.6,4).toFixed(1)}s" begin="${R(0,4).toFixed(1)}s" repeatCount="indefinite" path="M${cx.toFixed(1)},${cy.toFixed(1)} Q${((cx+tx)/2).toFixed(1)},${(cy-90).toFixed(1)} ${tx},${ty}"/><animate attributeName="opacity" values="0;1;1;0" dur="${R(2.6,4).toFixed(1)}s" repeatCount="indefinite"/></circle>`;}
  }
 });
 $('#village').innerHTML=v;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches) $('#packets').innerHTML=p;
}

/* ---------- balão de fala e olhos ---------- */
let bubT=0;
function say(txt,keep){
 const g=$('#bub'), tx=$('#bub-t'), r=$('#bub-r'); if(!g) return;
 tx.textContent=txt; let w=160; try{w=Math.max(110,tx.getComputedTextLength()+28);}catch(e){}
 const right=262; r.setAttribute('x',right-w); r.setAttribute('width',w); tx.setAttribute('x',right-w+14);
 g.classList.remove('pop'); void g.getBBox; requestAnimationFrame(()=>g.classList.add('pop')); g.style.opacity=1;
 clearTimeout(bubT); if(!keep) bubT=setTimeout(()=>{g.style.opacity=0;},2600);
}
let lastMove=0, lookT=0;
function lookAt(x,y){
 const svg=$('#castle'), eyes=$('#eyes'); if(!svg||!eyes) return;
 let dx=0, dy=0;
 if(x!=null){const m=svg.getScreenCTM(); if(!m) return; const pt=new DOMPoint(x,y).matrixTransform(m.inverse()); const ax=pt.x-300, ay=pt.y-182, d=Math.hypot(ax,ay)||1; dx=ax/d*Math.min(3.4,d/40); dy=ay/d*Math.min(2.2,d/60);}
 eyes.setAttribute('transform',`translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
}
function lgState(st){const L=$('#login'); L.classList.remove('st-user','st-pw','st-peek','st-err','st-ok'); if(st) L.classList.add('st-'+st);}

/* ---------- tela de login ---------- */
function renderLogin(){
 if($('#login').hidden) return;
 document.documentElement.lang=S.lang==='pt'?'pt-BR':'en';
 const set=(s,v)=>{const el=$(s); if(el) el.textContent=v;};
 set('#lg-ver','Endpoint · v'+APP.version); set('#lg-h',t('lg_title')); set('#lg-intro',t('lg_intro'));
 set('#lg-user-l',t('lg_user')); set('#lg-pass-l',t('lg_pass')); set('#lg-go',t('lg_go')); set('#lg-demo-h',t('lg_demo')); set('#lg-note',t('lg_note'));
 set('#lg-tag1',t('lg_tag1')); set('#lg-tag2',t('lg_tag2'));
 $('#lg-foot').innerHTML=t('lg_foot',{v:APP.version});
 const ic=['M4 6h16v10H4zM9 20h6M12 16v4','M12 3l8 4v6c0 4-3.4 7-8 8-4.6-1-8-4-8-8V7z','M12 2l9 5v10l-9 5-9-5V7zM12 8v5M12 16h.01'];
 $('#lg-feats').innerHTML=['lg_f1','lg_f2','lg_f3'].map((k,i)=>`<li><svg viewBox="0 0 24 24"><path d="${ic[i]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>${t(k)}</li>`).join('');
 $('#lg-roles').innerHTML=Object.keys(ROLES).map(k=>{const r=ROLES[k]; return `<button type="button" class="lg-role" data-act="lg-role" data-v="${k}" style="--rc:${r.color}"><span class="av" aria-hidden="true">${initials(r.name)}</span><span><b>${t('r_'+k)} · ${esc(r.name)}</b><small>${t('rd_'+k)}</small></span><span class="go">${t('lg_enter')} →</span></button>`;}).join('');
 const eye=$('#lg-eye'), vis=$('#lg-pass').type==='text'; eye.setAttribute('aria-label',vis?t('lg_hide'):t('lg_show')); eye.title=eye.getAttribute('aria-label');
 $('#lg-pt').classList.toggle('on',S.lang==='pt'); $('#lg-en').classList.toggle('on',S.lang==='en');
 document.title=APP.name+' · '+t('lg_title');
}
function showLogin(){
 const L=$('#login'); L.hidden=false; L.classList.remove('out'); lgState(null);
 $('#lg-user').value=''; $('#lg-pass').value=''; $('#lg-pass').type='text'; $('#lg-pass').type='password'; $('#lg-err').textContent='';
 document.querySelectorAll('.lg-role').forEach(b=>b.disabled=false);
 renderLogin(); setTimeout(()=>{say(t('bub_idle',{n:S.eps.length}))},700);
}
let busy=false;
function doLogin(){
 if(busy) return;
 const raw=$('#lg-user').value.trim().toLowerCase(), u=raw.split('@')[0], pw=$('#lg-pass').value;
 const fail=msg=>{lgState('err'); $('#lg-err').textContent=msg; say(t('bub_err')); setTimeout(()=>{if($('#login').classList.contains('st-err')) lgState(null);},1600);};
 if(!ROLES[u]||(raw.includes('@')&&raw!==ROLES[u].mail)) return fail(t('lg_err_user'));
 if(!pw) return fail(t('lg_err_pass'));
 busy=true; $('#lg-err').textContent=''; document.querySelectorAll('.lg-role').forEach(b=>b.disabled=true);
 lgState('ok'); say(t('bub_ok',{n:ROLES[u].name.split(' ')[0]}),true);
 const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
 setTimeout(()=>{
  SESSION={role:u, name:ROLES[u].name, at:Date.now()}; saveSession();
  feed({pt:`${ROLES[u].name} entrou como ${I18N.pt['r_'+u]}`, en:`${ROLES[u].name} signed in as ${I18N.en['r_'+u]}`});
  render(); $('#login').classList.add('out');
  setTimeout(()=>{$('#login').hidden=true; busy=false;},fast?50:650);
 },fast?200:1900);
}
function logout(){
 if(SESSION) feed({pt:`${SESSION.name} saiu`, en:`${SESSION.name} signed out`});
 SESSION=null; saveSession(); closeAll(); renderWho(); showLogin(); save();
}
function initAuth(){
 buildScene();
 const L=$('#login'), user=$('#lg-user'), pass=$('#lg-pass');
 document.addEventListener('mousemove',ev=>{if(L.hidden) return; lastMove=Date.now(); lookAt(ev.clientX,ev.clientY);},{passive:true});
 /* parado: olha para o reino de vez em quando */
 setInterval(()=>{if(L.hidden||busy||Date.now()-lastMove<4000||L.classList.contains('st-pw')) return; const e=$('#eyes'); if(e){e.setAttribute('transform','translate(-1.5 2.2)'); clearTimeout(lookT); lookT=setTimeout(()=>e.setAttribute('transform','translate(0 0)'),1600);}},7000);
 user.addEventListener('focus',()=>{if(!busy){lgState('user'); say(t('bub_user'));}});
 user.addEventListener('input',()=>{const r=user.getBoundingClientRect(); const pos=Math.min(1,user.value.length/18); lookAt(r.left+r.width*pos,r.top+r.height/2);});
 pass.addEventListener('focus',()=>{if(!busy){lgState(pass.type==='text'?'peek':'pw'); say(t(pass.type==='text'?'bub_peek':'bub_pw'));}});
 [user,pass].forEach(el=>el.addEventListener('blur',()=>setTimeout(()=>{if(!busy&&![user,pass].includes(document.activeElement)&&!L.classList.contains('st-err')) lgState(null);},60)));
 $('#lg-form').addEventListener('submit',ev=>{ev.preventDefault(); doLogin();});
 SESSION=loadSession();
 if(SESSION) L.hidden=true; else showLogin();
 renderWho();
}
function lgClick(a,b){
 if(a==='lg-eye'){const p=$('#lg-pass'), vis=p.type==='password'; p.type=vis?'text':'password'; b.setAttribute('aria-pressed',vis); renderLogin(); p.focus(); lgState(vis?'peek':'pw'); say(t(vis?'bub_peek':'bub_pw')); return true;}
 if(a==='lg-role'){if(busy) return true; $('#lg-user').value=b.dataset.v; const p=$('#lg-pass'); p.value='demo'; lgState('pw'); say(t('bub_pw')); setTimeout(doLogin,450); return true;}
 return false;
}
