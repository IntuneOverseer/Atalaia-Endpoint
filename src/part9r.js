
/* ===================== LOGIN E PERFIS (v0.1.2) =====================
   Demo: 5 usuários fictícios, qualquer senha não vazia entra.
   Login aceita o login (admin, analista, auditor, dba, dados ou criados pelo administrador) ou login@atalaia.demo.
   v0.2.0: 5 usuários com dois níveis (endpoints e banco); o administrador muda tudo na tela Administração. */
Object.assign(I18N.pt,{
 lg_title:'Entrar no Atalaia', lg_intro:'Gerencie todos os seus endpoints Windows, Linux e macOS em um só lugar: inventário em tempo real, perguntas em linguagem natural, implantação de software, patches e vulnerabilidades — com rollback em cada ação.',
 lg_f1:'Inventário e status ao vivo de cada máquina', lg_f2:'Patches e software por anéis (piloto → produção)', lg_f3:'Vulnerabilidades com correção guiada e scripts reais', lg_f4:'Banco de dados SQLite embutido: consultas, alterações e permissão por usuário',
 lg_user:'Usuário', lg_pass:'Senha', lg_go:'Entrar', lg_show:'Mostrar senha', lg_hide:'Ocultar senha',
 lg_demo:'Acesso rápido · perfis de demonstração', lg_note:'Demonstração com dados fictícios: use admin, endpoint, analista, auditor, dba ou dados com qualquer senha.',
 lg_err_user:'Acesso negado: usuário não encontrado ou desativado. Use admin, endpoint, analista, auditor, dba ou dados.', lg_err_pass:'Acesso negado: digite uma senha (qualquer uma serve na demo).',
 lg_tag1:'A sentinela dos seus endpoints', lg_tag2:'Vigia · Inventário · Patches · Segurança', lg_foot:'Desenvolvido por <b>{a}</b> · v{v} · código aberto (MIT) · dados fictícios',
 lg_enter:'Entrar como', bub_idle:'Vigiando {n} endpoints.', bub_user:'Quem vem lá?', bub_pw:'Não vou olhar!', bub_peek:'Só uma espiadinha…', bub_err:'Acesso negado!', bub_ok:'Olá, {n}!',
 r_admin:'Administrador', r_analista:'Analista', r_auditor:'Auditor',
 rd_admin:'Dá permissões; vê endpoints em leitura.', rd_analista:'Consulta e cria implantações; o administrador de endpoint aprova.', rd_auditor:'Somente leitura: painéis, relatórios e scripts.',
 logout:'Sair', rb_deny:'Seu perfil não permite esta ação.', rb_ro:'Somente leitura',
 job_appr:'Aguardando aprovação', job_approve:'Aprovar', job_reject:'Rejeitar', job_rej:'Rejeitada', job_by:'por {n}',
 t_job_appr:'Implantação enviada para aprovação: {t}', t_approved:'Aprovada: {t}', t_rejected:'Rejeitada: {t}'
});
Object.assign(I18N.en,{
 lg_title:'Sign in to Atalaia', lg_intro:'Manage all your Windows, Linux and macOS endpoints in one place: live inventory, plain-language questions, software deployment, patches and vulnerabilities — with rollback on every action.',
 lg_f1:'Live inventory and status for every machine', lg_f2:'Patches and software in rings (pilot → production)', lg_f3:'Vulnerabilities with guided fixes and real scripts', lg_f4:'Built-in SQLite database: queries, changes and per-user permission',
 lg_user:'Username', lg_pass:'Password', lg_go:'Sign in', lg_show:'Show password', lg_hide:'Hide password',
 lg_demo:'Quick access · demo profiles', lg_note:'Demo with fictitious data: use admin, endpoint, analista, auditor, dba or dados with any password.',
 lg_err_user:'Access denied: user not found or deactivated. Use admin, endpoint, analista, auditor, dba or dados.', lg_err_pass:'Access denied: type a password (any one works in the demo).',
 lg_tag1:'The sentinel of your endpoints', lg_tag2:'Watch · Inventory · Patches · Security', lg_foot:'Built by <b>{a}</b> · v{v} · open source (MIT) · fictitious data',
 lg_enter:'Sign in as', bub_idle:'Watching {n} endpoints.', bub_user:'Who goes there?', bub_pw:'I won\'t look!', bub_peek:'Just a little peek…', bub_err:'Access denied!', bub_ok:'Welcome, {n}!',
 r_admin:'Administrator', r_analista:'Analyst', r_auditor:'Auditor',
 rd_admin:'Grants access; sees endpoints read-only.', rd_analista:'Queries and creates deployments; the endpoint administrator approves.', rd_auditor:'Read-only: dashboards, reports and scripts.',
 logout:'Sign out', rb_deny:'Your profile does not allow this action.', rb_ro:'Read-only',
 job_appr:'Awaiting approval', job_approve:'Approve', job_reject:'Reject', job_rej:'Rejected', job_by:'by {n}',
 t_job_appr:'Deployment sent for approval: {t}', t_approved:'Approved: {t}', t_rejected:'Rejected: {t}'
});

/* Usuários, níveis, sessão e can(): ver a parte "USUÁRIOS, ACESSO, TEMAS E AUDITORIA" (v0.2.0). */

/* ---------- v0.4.0: personagem da entrada ----------
   Fictícia, gerada por IA como mera ilustração (não existe). Quadros em LG_FR: a cabeça segue o ponteiro. */
let bubT=0;
function say(txt,keep){
 const b=$('#lg-bal'); if(!b) return;
 b.textContent=txt; b.classList.add('show');
 clearTimeout(bubT); if(!keep) bubT=setTimeout(()=>b.classList.remove('show'),2800);
}
const FACE={img:{},want:0,wantY:0,pos:0,posY:0,ex:0,ey:0,shut:0,mode:'',still:false};
function lookAt(x,y){
 if(x==null){FACE.want=0; FACE.wantY=0; return;}
 const r=$('#lg-guard').getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height*.38, d=x-cx, dy=(y==null?cy:y)-cy;
 FACE.want=Math.max(-1,Math.min(1,d/Math.max(160,(d<0?cx:innerWidth-cx)*.85)));
 FACE.wantY=Math.max(-1,Math.min(1,dy/Math.max(160,(dy<0?cy:innerHeight-cy)*.9)));
}
function lgState(st){const L=$('#login'); L.classList.remove('st-user','st-pw','st-peek','st-err','st-ok'); if(st) L.classList.add('st-'+st);
 FACE.mode=st||''; if(st==='pw'||st==='peek'||st==='ok'){FACE.want=0; FACE.wantY=0;}}
/* desloca a íris dentro da abertura do olho (cantos e pálpebras ficam parados) */
function moveEye(g,cx,cy,rx,ry,dx,dy){
 const x0=Math.round(cx-rx), y0=Math.round(cy-ry), w=rx*2, h=ry*2, src=g.getImageData(x0,y0,w,h), out=g.createImageData(w,h), a=src.data, b=out.data;
 for(let y=0;y<h;y++) for(let x=0;x<w;x++){
  const q=Math.hypot((x+x0-cx)/rx,(y+y0-cy)/ry); let k=q<.5?1:q<1?(1-q)/.5:0; k=k*k*(3-2*k);
  const sx=Math.max(0,Math.min(w-1.001,x-dx*k)), sy=Math.max(0,Math.min(h-1.001,y-dy*k)), ix=sx|0, iy=sy|0, fx=sx-ix, fy=sy-iy, p=(iy*w+ix)*4, o=(y*w+x)*4;
  for(let c=0;c<4;c++) b[o+c]=(a[p+c]*(1-fx)+a[p+4+c]*fx)*(1-fy)+(a[p+w*4+c]*(1-fx)+a[p+w*4+4+c]*fx)*fy;
 }
 g.putImageData(out,x0,y0);
}
function initFace(){
 const load=s=>{const i=new Image(); i.src='data:image/webp;base64,'+s; return i;};
 FACE.img={c:load(LG_FR.c),s:load(LG_FR.s),p:load(LG_FR.p),l:LG_FR.l.map(load),r:LG_FR.r.map(load)};
 FACE.still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const L=$('#login'), cv=$('#lg-face'), g=cv.getContext('2d',{willReadFrequently:true});
 const follow=e=>{if(L.hidden) return; if(!['pw','peek','ok'].includes(FACE.mode)) lookAt(e.clientX,e.clientY);};
 document.addEventListener('pointermove',follow,{passive:true});
 document.addEventListener('pointerdown',follow,{passive:true});
 let last='';
 const frame=()=>{
  requestAnimationFrame(frame);
  if(L.hidden||document.hidden) return;
  const s=FACE.still?1:0;
  /* os olhos vão primeiro, a cabeça vem atrás */
  FACE.ex+=(FACE.want-FACE.ex)*(s||.3); FACE.ey+=(FACE.wantY-FACE.ey)*(s||.3);
  FACE.pos+=(FACE.want-FACE.pos)*(s||(FACE.mode==='pw'||FACE.mode==='peek'?.2:.085)); FACE.posY+=(FACE.wantY-FACE.posY)*(s||.085);
  const front=Math.abs(FACE.pos)<.04, closing=(FACE.mode==='pw'||FACE.mode==='peek')&&front;
  FACE.shut+=((closing?1:0)-FACE.shut)*(s||.4); if(FACE.shut<.02) FACE.shut=0; if(FACE.shut>.98) FACE.shut=1;
  const side=FACE.pos<0?'l':'r', arr=FACE.img[side], k=Math.min(arr.length,Math.round(Math.abs(FACE.pos)*arr.length));
  const im=k?arr[k-1]:FACE.img.c, top=FACE.mode==='peek'?FACE.img.p:FACE.img.s;
  const open=1-FACE.shut;
  const dx=Math.round(Math.max(-1,Math.min(1,FACE.ex*.55+(FACE.ex-FACE.pos)*1.2))*6*open*2)/2, dy=Math.round(FACE.ey*3*open*2)/2;
  cv.style.transform=`perspective(1400px) translateY(${(FACE.posY*9).toFixed(1)}px) rotateX(${(-FACE.posY*5).toFixed(2)}deg)`;
  const key=side+k+'|'+FACE.shut.toFixed(2)+FACE.mode+'|'+dx+','+dy;
  if(key===last||!im.complete||!im.naturalWidth) return;
  last=key; g.globalAlpha=1; g.clearRect(0,0,720,720); g.drawImage(im,0,0);
  if(dx||dy){const e=k?LG_EYE[side][k-1]:LG_EYE.c; moveEye(g,e[0],e[1],22,12,dx,dy); moveEye(g,e[2],e[3],25,13,dx,dy);}
  if(FACE.shut){g.globalAlpha=FACE.shut; g.drawImage(top,0,0); g.globalAlpha=1;}
  cv.dataset.f=key;
 };
 requestAnimationFrame(frame);
}
function renderHero(){}
function heroKpis(anim){
 const el=$('#lg-kpis'); if(!el) return;
 const d=[[200,'',tt('Endpoints','Endpoints'),''],[188,'',tt('Online agora','Online now'),'ok'],[49,'%',tt('Patch em dia','Patch compliance'),'warn'],[46,'',tt('Críticas','Critical'),'crit']];
 el.innerHTML=d.map(x=>`<div class="lg-k ${x[3]}"><b data-to="${x[0]}" data-suf="${x[1]}">${x[0]}${x[1]}</b><span>${esc(x[2])}</span></div>`).join('')+`<p class="lg-sim">${tt('Simulador com dados fictícios','Simulator with fictitious data')}</p>`;
 if(!anim||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const t0=performance.now(), els=[...el.querySelectorAll('b')];
 (function f(n){const k=Math.min(1,(n-t0)/1100), e=1-Math.pow(1-k,3); els.forEach(b=>{b.textContent=Math.round(b.dataset.to*e)+b.dataset.suf;}); if(k<1) requestAnimationFrame(f);})(t0);
}

/* ---------- v0.3.4: animação de entrada no ecossistema ---------- */
let introT=0;
function introClose(){clearTimeout(introT); const o=$('#intro'); if(!o) return; o.classList.add('out'); document.removeEventListener('keydown',introKey); setTimeout(()=>o.remove(),450);}
function introKey(e){if(e.key==='Escape') introClose();}
/* só avança com Pular ou clicando num módulo (nada de tempo automático) */
function showIntro(usr){
 if($('#intro')) return;
 const mods=NAV.filter(n=>n.id);
 const o=document.createElement('div'); o.id='intro'; o.className='intro'; o.tabIndex=-1; o.setAttribute('role','dialog'); o.setAttribute('aria-label',tt('Seu ecossistema Atalaia','Your Atalaia ecosystem'));
 o.innerHTML=`<div class="in-box"><p class="in-hi">${tt('Olá,','Hello,')} <b>${esc(usr.name.split(' ')[0])}</b></p><h2>${tt('Seu ecossistema Atalaia','Your Atalaia ecosystem')}</h2><div class="in-grid">${mods.map((n,i)=>{const lock=!viewAllowed(n.id), ic=(document.querySelector('.nb[data-v="'+n.id+'"] svg')||{outerHTML:''}).outerHTML; return `<button type="button" class="in-t ${lock?'lock':''}" ${lock?'disabled':''} data-go="${n.id}" style="animation-delay:${i*45}ms">${ic}<span>${esc(t('nav_'+n.id))}</span></button>`;}).join('')}</div><p class="in-sub">${tt('Clique em um módulo para abrir. Os apagados não fazem parte do seu perfil.','Click a module to open it. Dimmed ones are not part of your profile.')}</p><button type="button" class="btn" data-act="intro-skip">${tt('Pular','Skip')}</button></div>`;
 document.body.appendChild(o); document.addEventListener('keydown',introKey); o.focus();
 o.addEventListener('click',e=>{const m=e.target.closest('[data-go]'); if(!m) return; introClose(); const nb=document.querySelector('.side .nb[data-v="'+m.dataset.go+'"]'); if(nb) nb.click();});
}
/* ---------- efeitos da entrada: partículas, anéis e a bolinha do ponteiro (só no login) ---------- */
function initFx(){
 const L=$('#login'), cv=$('#lg-fx'), g=cv.getContext('2d'), orb=$('#lg-orb');
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(pointer: fine)').matches;
 let w=0,h=0,pts=[],mx=-999,my=-999,ox=-999,oy=-999,hot=false,drawn='';
 const tc=$('#lg-trail'), tg=tc.getContext('2d'); let trail=[];
 document.addEventListener('pointermove',e=>{if(e.pointerType==='touch') return; mx=e.clientX; my=e.clientY; if(fine&&!still&&!L.hidden){trail.push({x:mx,y:my,t:performance.now()}); if(trail.length>60) trail.shift(); if(innerWidth>900) L.classList.add('nocur');} hot=!!(e.target.closest&&e.target.closest('button,input,summary')); if(ox<-900){ox=mx; oy=my;}},{passive:true});
 document.addEventListener('pointerleave',()=>{mx=my=ox=oy=-999; trail=[];});
 const size=()=>{const r=cv.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); w=r.width; h=r.height; cv.width=w*d; cv.height=h*d; g.setTransform(d,0,0,d,0,0);
  pts=Array.from({length:Math.round(Math.min(110,w*h/11000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()<.12?4+Math.random()*7:1+Math.random()*2,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,a:.25+Math.random()*.55,c:Math.random()<.7?0:1}));};
 function drawTrail(){
  const d=Math.min(2,devicePixelRatio||1), W=innerWidth, H=innerHeight;
  if(tc.width!==Math.round(W*d)||tc.height!==Math.round(H*d)){tc.width=Math.round(W*d); tc.height=Math.round(H*d);}
  tg.setTransform(d,0,0,d,0,0); tg.clearRect(0,0,W,H);
  const now=performance.now(); while(trail.length&&now-trail[0].t>420) trail.shift();
  const c=THEMES[themeChoice()].fx[0]; tg.lineCap='round';
  for(let i=1;i<trail.length;i++){const p=trail[i-1], q=trail[i], k=Math.max(0,1-(now-q.t)/420);
   tg.strokeStyle=`rgba(${c},${(k*.7).toFixed(3)})`; tg.lineWidth=1+k*11; tg.beginPath(); tg.moveTo(p.x,p.y); tg.lineTo(q.x,q.y); tg.stroke();}
 }
 const draw=t=>{
  requestAnimationFrame(draw);
  if(L.hidden||document.hidden) return;
  const r=cv.getBoundingClientRect(); if(Math.abs(r.width-w)>1||Math.abs(r.height-h)>1){size(); drawn='';}
  /* sem cursor do sistema: a bolinha fica exatamente no ponteiro e o rastro faz o efeito */
  if(fine&&!still){const on=mx>-900; orb.style.opacity=on?1:0; orb.style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%) scale(${hot?1.5:1})`; orb.classList.toggle('hot',hot); drawTrail();}
  const skin=themeChoice(); if(still&&drawn===skin) return; drawn=skin;
  const col=THEMES[skin].fx, light=THEMES[skin].mode==='light';
  g.clearRect(0,0,w,h);
  const st=$('#lg-guard').getBoundingClientRect(), cx=st.left-r.left+st.width/2, cy=st.top-r.top+st.height*.42, R=st.height*.46;
  const hg=g.createRadialGradient(cx,cy,0,cx,cy,R*1.35); hg.addColorStop(0,`rgba(${col[0]},${light?.22:.2})`); hg.addColorStop(1,`rgba(${col[0]},0)`); g.fillStyle=hg; g.fillRect(0,0,w,h);
  if(skin!=='verde'){ g.lineWidth=1.2; [[.78,1.7,.00012],[.96,.9,-.00008],[1.14,.5,.00005]].forEach(([k,len,v],i)=>{const a=(still?0:t*v)+i*2; g.strokeStyle=`rgba(${col[0]},${.38-i*.09})`; g.setLineDash(i===1?[2,10]:[]); g.beginPath(); g.arc(cx,cy,R*k,a,a+Math.PI*len); g.stroke(); g.beginPath(); g.arc(cx,cy,R*k,a+Math.PI,a+Math.PI+len); g.stroke(); g.fillStyle=`rgba(${col[0]},.9)`; g.beginPath(); g.arc(cx+Math.cos(a)*R*k,cy+Math.sin(a)*R*k,3,0,7); g.fill();}); g.setLineDash([]); }
  const px=mx-r.left, py=my-r.top;
  pts.forEach((p,i)=>{ if(!still){p.x+=p.vx; p.y+=p.vy; const dx=p.x-px, dy=p.y-py, d=Math.hypot(dx,dy); if(d<90&&d>0){p.x+=dx/d*(90-d)*.03; p.y+=dy/d*(90-d)*.03;} if(p.x<-20)p.x=w+20; if(p.x>w+20)p.x=-20; if(p.y<-20)p.y=h+20; if(p.y>h+20)p.y=-20;}
   const big=p.r>3.5, a=p.a*(light?.8:1)*(big?.45:1);
   if(big){const b=g.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*2); b.addColorStop(0,`rgba(${col[p.c]},${a+.2})`); b.addColorStop(1,`rgba(${col[p.c]},0)`); g.fillStyle=b; g.beginPath(); g.arc(p.x,p.y,p.r*2,0,7); g.fill();}
   else {g.fillStyle=`rgba(${col[p.c]},${a})`; g.beginPath(); g.arc(p.x,p.y,p.r,0,7); g.fill();}
   for(let j=i+1;j<pts.length;j++){const q=pts[j], d=Math.hypot(p.x-q.x,p.y-q.y); if(d<120){g.strokeStyle=`rgba(${col[0]},${(1-d/120)*(light?.22:.16)})`; g.lineWidth=.7; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(q.x,q.y); g.stroke();}}
   const m=Math.hypot(p.x-px,p.y-py); if(m<160){g.strokeStyle=`rgba(${col[0]},${(1-m/160)*.5})`; g.lineWidth=.8; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(px,py); g.stroke();}
  });
 };
 requestAnimationFrame(draw);
}

/* ---------- Julie apresenta o perfil escolhido (v0.5.5) ---------- */
let talkKey='';
const TALK={
 ep:{read:{pt:'vê todos os endpoints (somente leitura)',en:'see every endpoint (read-only)'},operate:{pt:'cria ações nos endpoints para um administrador aprovar',en:'create endpoint actions for an administrator to approve'},admin:{pt:'implanta, corrige, aplica políticas e aprova as ações dos analistas',en:'deploy, fix, apply policies and approve the analysts’ actions'}},
 db:{query:{pt:'consulta o banco de dados',en:'query the database'},data:{pt:'consulta e altera dados no banco',en:'query and change database data'},struct:{pt:'altera dados, tabelas e colunas do banco',en:'change database data, tables and columns'}}
};
function talkAccess(u){
 const p=[]; if(TALK.ep[u.ep]) p.push(L(TALK.ep[u.ep])); if(TALK.db[u.db]) p.push(L(TALK.db[u.db]));
 if(u.acc) p.push(tt('gerencia usuários e permissões','manage users and permissions')); if(u.aud||u.acc) p.push(tt('vê a auditoria','view the audit log'));
 const list=p.length>1?p.slice(0,-1).join(', ')+tt(' e ',p.length>2?', and ':' and ')+p[p.length-1]:(p[0]||tt('acompanha os relatórios','follow the reports'));
 return tt('Com esse acesso você ','With this access, you can ')+list+'.'+(u.ep==='none'?' '+tt('Os módulos de endpoints ficam fechados.','Endpoint modules stay closed.'):'');
}
/* Julie escreve a fala letra a letra. Ela nunca entra sozinha: espera o clique em Entrar.
   talkKey: '' fechada · '*' sem perfil escolhido · chave do usuário. talkMsgs: frases escolhidas (refazem no idioma atual). */
let talkMsgs=[], talkShown=[], talkT=[], lastSay=Date.now(), lastMove=Date.now(), idleN=0;
function talkStop(){talkT.forEach(clearTimeout); talkT=[];}
function talkLater(fn,ms){talkT.push(setTimeout(fn,ms));}
function talkWelcome(group){talkKey='*'; talkMsgs=[jdraw(group||'welcome')]; renderTalk();}
function talkPick(k){talkKey=k; talkMsgs=[jdraw('hi'),null,jdraw('cta')]; talkShown=[]; renderTalk();}
/* fala curta (campo em foco, erro): entra na própria conversa, nunca num balão por cima dela */
function sayJ(group){
 const p=jdraw(group); if(!talkKey){talkKey='*'; talkShown=[];}
 if(talkKey==='*') talkMsgs=[p]; else talkMsgs[2]=p;
 renderTalk();
}
function talkText(u){return talkMsgs.map((m,i)=>u&&i===1?talkAccess(u):jl(m,u?u.name.split(' ')[0]:''));}
function renderTalk(){
 const el=$('#lg-talk'), L0=$('#login'), u=talkKey&&talkKey!=='*'&&userBy(talkKey);
 document.querySelectorAll('.lg-role').forEach(b=>b.classList.toggle('on',!!u&&b.dataset.v===talkKey));
 L0.classList.toggle('picked',!!u);
 if(!talkKey){talkStop(); talkShown=[]; el.hidden=true; el.innerHTML=''; return;}
 const msgs=talkText(u);
 if(!el.hidden&&el.dataset.k===talkKey&&msgs.join('|')===talkShown.join('|')) return;
 const same=!el.hidden&&el.dataset.k===talkKey?talkShown:[];
 talkStop(); talkShown=msgs; el.dataset.k=talkKey; el.classList.toggle('pick',!!u); lastSay=Date.now();
 el.innerHTML=msgs.map(m=>`<div class="lg-say" aria-label="${esc(m)}"><span></span><span class="g">${esc(m)}</span><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>`).join('')+
  (u?`<div class="lg-acts"><button type="button" class="btn pri" data-act="lg-enter">${t('lg_go')}</button><button type="button" class="lg-other" data-act="lg-back">${tt('Trocar usuário','Switch user')}</button></div>`:'');
 el.hidden=false; fitFace();
 const boxes=[...el.querySelectorAll('.lg-say')], still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const full=(i)=>{boxes[i].hidden=false; boxes[i].firstChild.textContent=msgs[i]; boxes[i].children[1].textContent='';};
 boxes.forEach((b,i)=>{if(still||same[i]===msgs[i]) full(i); else b.hidden=true;});
 if(still) return;
 const queue=msgs.map((m,i)=>i).filter(i=>same[i]!==msgs[i]);
 const type=(q,n)=>{
  if(q>=queue.length) return;
  const i=queue[q], b=boxes[i]; b.hidden=false; b.classList.add('typing'); b.firstChild.textContent=msgs[i].slice(0,n); b.children[1].textContent=msgs[i].slice(n); lastSay=Date.now();
  if(n<msgs[i].length) talkLater(()=>type(q,n+1),30); else {b.classList.remove('typing'); talkLater(()=>type(q+1,0),350);}
 };
 talkLater(()=>type(0,0),u?80:400);
}
/* puxa assunto quando ninguém faz nada */
function talkIdle(){
 const L0=$('#login'); if(L0.hidden||busy||document.hidden) return;
 if(['lg-user','lg-pass'].includes(document.activeElement&&document.activeElement.id)) return;
 const u=talkKey&&talkKey!=='*';
 if(Date.now()-lastSay<(u?14000:12000)) return;
 if(u){talkMsgs[2]=jdraw('wait'); renderTalk();} else talkWelcome(idleN++%2?'idle':'tip');
}
function talkMoved(){
 const away=Date.now()-lastMove>20000; lastMove=Date.now();
 const L0=$('#login'); if(!away||L0.hidden||busy||(talkKey&&talkKey!=='*')) return;
 if(['lg-user','lg-pass'].includes(document.activeElement&&document.activeElement.id)) return;
 talkWelcome('back');
}
function talkClose(){talkKey=''; renderTalk();}

/* ---------- tela de login ---------- */
function renderLogin(){
 if($('#login').hidden) return;
 document.documentElement.lang=S.lang==='pt'?'pt-BR':'en';
 const set=(s,v)=>{const el=$(s); if(el) el.textContent=v;};
 set('#lg-ver','Endpoint · v'+APP.version); set('#lg-h',t('lg_title')); set('#lg-intro',t('lg_intro'));
 set('#lg-user-l',t('lg_user')); set('#lg-pass-l',t('lg_pass')); set('#lg-go',t('lg_go')); set('#lg-demo-h',t('lg_demo')); set('#lg-note',t('lg_note'));
 set('#lg-tag1',t('lg_tag1')); set('#lg-tag2',t('lg_tag2'));
 $('#lg-foot').innerHTML=t('lg_foot',{v:APP.version,a:esc(APP.author)});
 const ic=['M4 6h16v10H4zM9 20h6M12 16v4','M12 3l8 4v6c0 4-3.4 7-8 8-4.6-1-8-4-8-8V7z','M12 2l9 5v10l-9 5-9-5V7zM12 8v5M12 16h.01','M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'];
 renderHero(); heroKpis(false);
 $('#lg-feats').innerHTML=['lg_f1','lg_f2','lg_f3','lg_f4'].map((k,i)=>`<li><svg viewBox="0 0 24 24"><path d="${ic[i]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>${t(k)}</li>`).join('');
 $('#lg-roles').innerHTML=USERS.filter(u=>u.active).map(u=>`<button type="button" class="lg-role" data-act="lg-role" data-v="${esc(u.key)}" style="--rc:${uColor(u.key)}">${iniHtml(u,34)}<span><b>${esc(uTitle(u))} · ${esc(u.name)}</b><small>${tt('Endpoints','Endpoints')}: ${esc(L(LV_TXT.ep[u.ep]))} · ${tt('Banco','Database')}: ${esc(L(LV_TXT.db[u.db]))}</small></span><span class="go">${t('lg_enter')} →</span></button>`).join('');
 const eye=$('#lg-eye'), vis=$('#lg-pass').type==='text'; eye.setAttribute('aria-label',vis?t('lg_hide'):t('lg_show')); eye.title=eye.getAttribute('aria-label');
 $('#lg-themes').innerHTML=themeDots();
 $('#lg-pt').classList.toggle('on',S.lang==='pt'); $('#lg-en').classList.toggle('on',S.lang==='en');
 document.title=APP.name+' · '+t('lg_title');
 renderTalk();
}
function showLogin(){
 const L=$('#login'); L.hidden=false; L.classList.remove('out'); lgState(null);
 talkKey=''; busy=false; $('#lg-user').value=''; $('#lg-pass').value=''; $('#lg-pass').type='text'; $('#lg-pass').type='password'; $('#lg-err').textContent='';
 document.querySelectorAll('.lg-role').forEach(b=>b.disabled=false);
 lastMove=Date.now(); renderTalk(); talkWelcome(); renderLogin(); heroKpis(true);
}
let busy=false;
function doLogin(spoken){
 if(busy) return; spoken=spoken===true; talkStop();
 const raw=$('#lg-user').value.trim().toLowerCase(), u=raw.split('@')[0], pw=$('#lg-pass').value;
 const fail=msg=>{lgState('err'); $('#lg-err').textContent=msg; sayJ('err'); setTimeout(()=>{if($('#login').classList.contains('st-err')) lgState(null);},1600);};
 const usr=userBy(u);
 if(!usr||!usr.active||(raw.includes('@')&&raw!==u+'@atalaia.demo')){audit('login','login-fail',raw?tt('Usuário digitado: ','Typed user: ')+raw.slice(0,60):tt('Usuário vazio','Empty user'),false,{key:'-',name:raw.slice(0,60)||'-'}); return fail(t('lg_err_user'));}
 if(!pw) return fail(t('lg_err_pass'));
 busy=true; if(!spoken) talkClose(); $('#lg-err').textContent=''; document.querySelectorAll('.lg-role').forEach(b=>b.disabled=true);
 lgState('ok'); if(!spoken) say(t('bub_ok',{n:usr.name.split(' ')[0]}),true);
 const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
 setTimeout(()=>{
  SESSION={role:u, name:usr.name, at:Date.now()}; saveSession(); audit('login','login',tt('Entrou · endpoints=','Signed in · endpoints=')+usr.ep+' · '+tt('banco=','database=')+usr.db);
  feed({pt:`${usr.name} entrou (${uTitle(usr)})`, en:`${usr.name} signed in (${uTitle(usr)})`});
  render(); $('#login').classList.add('out'); showIntro(usr);
  setTimeout(()=>{$('#login').hidden=true; busy=false;},fast?50:650);
 },fast?200:(spoken?700:1900));
}
function logout(){
 if(SESSION){feed({pt:`${SESSION.name} saiu`, en:`${SESSION.name} signed out`}); audit('login','logout',tt('Saiu','Signed out'));}
 SESSION=null; saveSession(); closeAll(); renderWho(); applyTheme(); showLogin(); save();
}
function initAuth(){
 applyTheme();
 const L=$('#login'), user=$('#lg-user'), pass=$('#lg-pass');
 initFace(); initFx();
 user.addEventListener('focus',()=>{if(!busy){talkClose(); lgState('user'); sayJ('user');}});
 user.addEventListener('input',()=>{const r=user.getBoundingClientRect(); const pos=Math.min(1,user.value.length/18); lookAt(innerWidth*(.55+.4*pos),r.top+r.height/2);});
 pass.addEventListener('focus',()=>{if(!busy){talkClose(); lgState(pass.type==='text'?'peek':'pw'); sayJ(pass.type==='text'?'peek':'pw');}});
 [user,pass].forEach(el=>el.addEventListener('blur',()=>setTimeout(()=>{if(!busy&&![user,pass].includes(document.activeElement)&&!L.classList.contains('st-err')) lgState(null);},60)));
 $('#lg-form').addEventListener('submit',ev=>{ev.preventDefault(); doLogin(!!talkKey&&talkKey===$('#lg-user').value.trim().toLowerCase());});
 setInterval(talkIdle,1000);
 document.addEventListener('pointermove',talkMoved,{passive:true});
 document.addEventListener('pointerdown',talkMoved,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden) talkMoved();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!L.hidden&&talkKey) talkClose();});
 SESSION=loadSession();
 if(SESSION){L.hidden=true; render();} else showLogin();
 renderWho();
}
function lgClick(a,b){
 if(a==='lg-theme'){themeSave(b.dataset.v); applyTheme(); renderLogin(); if(SESSION){render(true); if(U.drawer==='profile'&&b.closest('.drawer')) openProfile();} return true;}
 if(a==='intro-skip'){introClose(); return true;}
 if(a==='lg-eye'){const p=$('#lg-pass'), vis=p.type==='password'; p.type=vis?'text':'password'; b.setAttribute('aria-pressed',vis); renderLogin(); p.focus(); lgState(vis?'peek':'pw'); sayJ(vis?'peek':'pw'); return true;}
 if(a==='lg-role'){if(busy) return true; $('#lg-user').value=b.dataset.v; $('#lg-pass').value='demo'; $('#lg-err').textContent=''; lgState(null); clearTimeout(bubT); $('#lg-bal').classList.remove('show'); talkPick(b.dataset.v); return true;}
 if(a==='lg-enter'){if(!busy&&talkKey) doLogin(true); return true;}
 if(a==='lg-back'){if(!busy){talkWelcome(); $('#lg-user').value=''; $('#lg-pass').value='';} return true;}
 return false;
}

/* ---------- a fala da Julie nunca cobre o rosto: o rosto é encaixado acima do espaço da conversa ---------- */
function fitFace(){
 const L0=$('#login'); if(!L0||L0.hidden) return;
 const art=L0.querySelector('.lg-art'), st=$('#lg-guard'), talk=$('#lg-talk');
 const CHIN=.70; /* queixo a 70% da altura do quadro (com folga para o movimento da cabeça) */
 if(innerWidth>900){
  const H=art.clientHeight, ar=art.getBoundingClientRect();
  const used=talk.hidden?0:ar.bottom-talk.getBoundingClientRect().top;
  const need=Math.max(250,used+10);
  const base=Math.min(H*.92,innerWidth*.45), h=Math.max(220,Math.min(base,(H-need)/CHIN));
  const b=Math.max(0,need-(1-CHIN)*h);
  st.style.height=h+'px'; st.style.bottom=b+'px'; st.classList.toggle('lifted',b>2);
  talk.style.maxHeight='';
 } else {
  st.style.height=st.style.bottom=''; st.classList.remove('lifted');
  const chin=art.getBoundingClientRect().top+scrollY+art.clientHeight*CHIN;
  talk.style.maxHeight=talk.classList.contains('pick')?Math.max(150,innerHeight-chin-12)+'px':'';
 }
}
addEventListener('resize',fitFace);
new ResizeObserver(()=>requestAnimationFrame(fitFace)).observe($('#lg-talk'));
new MutationObserver(()=>requestAnimationFrame(fitFace)).observe($('#login'),{attributes:true,attributeFilter:['hidden','class']});
requestAnimationFrame(fitFace);


/* v0.5.9: dicas com as cores do tema no sistema inteiro. Todo atributo title vira data-tip
   assim que aparece, então a caixa branca do Windows não tem o que mostrar. */
(()=>{const tip=document.createElement('div'); tip.className='tip-menu'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip); let cur=null;
const swap=el=>{const v=el.getAttribute('title'); if(v===null) return;
 if(v){el.setAttribute('data-tip',v); if(!el.hasAttribute('aria-label')&&!el.textContent.trim()) el.setAttribute('aria-label',v)} else el.removeAttribute('data-tip');
 el.removeAttribute('title')};
const sweep=n=>{if(n.nodeType!==1) return; if(n.hasAttribute('title')) swap(n); n.querySelectorAll('[title]').forEach(swap)};
new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes') swap(m.target); else m.addedNodes.forEach(sweep)}})
 .observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['title']});
sweep(document.body);
const hide=()=>{cur=null; tip.classList.remove('on','up')};
const find=t=>{if(!t||!t.closest) return null; 
 // no menu, o nome só aparece no modo só ícones (no expandido já está escrito)
 if(t.closest('.side')&&!(document.body.classList.contains('side-icons')&&innerWidth>900)) return null;
 const b=t.closest('.side button'); const a=t.closest('button[aria-label],a[aria-label]');
 return t.closest('[data-tip]')||(b&&document.body.classList.contains('side-icons')?b:null)||(a&&!a.textContent.trim()&&!a.closest('#login')?a:null)};
const show=el=>{const txt=el.getAttribute('data-tip')||el.textContent.trim()||el.getAttribute('aria-label'); if(!txt){hide();return}
 cur=el; tip.textContent=txt; const r=el.getBoundingClientRect(), side=!!el.closest('.side'); tip.classList.toggle('up',!side);
 if(side){tip.style.left=(r.right+12)+'px'; tip.style.top=(r.top+r.height/2)+'px'}
 else{const w=tip.offsetWidth, h=tip.offsetHeight; tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';
  tip.style.top=(r.top-h-8>8? r.top-h/2-8 : r.bottom+h/2+8)+'px'}
 tip.classList.add('on')};
document.addEventListener('mouseover',e=>{const el=find(e.target); if(el) show(el); else hide()});
document.addEventListener('focusin',e=>{const el=find(e.target); if(el&&e.target.matches(':focus-visible')) show(el)});
['click','keydown','focusout'].forEach(t=>document.addEventListener(t,hide,true));
document.addEventListener('scroll',()=>{if(!cur) return; requestAnimationFrame(()=>{const h=document.querySelectorAll(':hover'); const el=find(h[h.length-1]); if(el) show(el); else hide()})},true);
})();
