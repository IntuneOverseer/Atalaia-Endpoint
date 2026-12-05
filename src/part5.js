
/* ===================== GRUPOS ===================== */
const GROUPS = {
 all:e=>true, win:e=>e.fam==='win', linux:e=>e.fam==='linux', mac:e=>e.fam==='mac', srv:e=>e.kind==='srv',
 mtz:e=>e.site==='MTZ', loja:e=>e.site.startsWith('L'), cd:e=>e.site.startsWith('CD'), pilot:e=>e.pilot
};
function groupList(){
 const l=Object.keys(GROUPS).map(k=>({k,l:t('g_'+k),n:S.eps.filter(GROUPS[k]).length}));
 S.groups.forEach(g=>l.push({k:'c:'+g.id,l:g.name,n:g.ids.length}));
 if(U.sel&&U.sel.length) l.push({k:'sel',l:t('g_sel',{n:U.sel.length}),n:U.sel.length});
 return l;
}
function resolveGroup(k){
 if(k==='sel') return S.eps.filter(e=>U.sel.includes(e.id));
 if(k&&k.startsWith('c:')){const g=S.groups.find(x=>'c:'+x.id===k); return g?S.eps.filter(e=>g.ids.includes(e.id)):[];}
 return S.eps.filter(GROUPS[k]||GROUPS.all);
}

/* ===================== MOTOR DE AÇÕES (JOBS) =====================
   Estados por máquina: pend → down → inst → ok | fail ; wait = máquina offline.
   AMBIENTE REAL: createJob() dispara a execução de fato, por exemplo:
     - Fleet:   POST /api/latest/fleet/scripts/run  (script por host)
     - Ansible: ansible-playbook atualizar.yml --limit "<lista de hosts>"
     - Intune:  app Win32 / script de plataforma atribuído a um grupo
   e o ticker() passa a ler o status real em vez de sortear. */
function createJob(o){
 const j={id:'J'+(S.seq++),type:o.type,sw:o.sw||null,patch:o.patch||null,cis:o.cis||null,action:o.action||null,label:o.label,ids:o.ids.slice(),st:{},created:Date.now(),when:o.when||'now',state:needsAppr()?'appr':(o.when==='window'?'sched':'run'),by:SESSION?SESSION.name:'',ok:0,fail:0};
 j.ids.forEach(id=>j.st[id]='pend');
 S.jobs.unshift(j); S.jobs=S.jobs.slice(0,30);
 audit('endpoint',o.type,{pt:o.label.pt+' · '+j.ids.length+' alvo(s)'+(j.state==='appr'?' · enviado para aprovação':''),en:o.label.en+' · '+j.ids.length+' target(s)'+(j.state==='appr'?' · sent for approval':'')});
 const k=j.state==='appr'?'t_job_appr':'t_job_new';
 feed(both(k,{t:j.label}));
 toast(t(k,{t:L(j.label)}));
 save(); updateLive(); return j;
}
function epById(id){return S.eps.find(e=>e.id===id);}
function applyOk(j,id){
 const e=epById(id);
 if(j.type==='agent'){const d=S.disc.find(x=>x.id===id); if(d){addEndpointFromDisc(d); S.disc=S.disc.filter(x=>x.id!==id);} return;}
 if(!e) return;
 e.seen=Date.now();
 if(j.type==='sw'){ if(j.action==='remove') delete e.sw[j.sw]; else e.sw[j.sw]=0; }
 if(j.type==='updall'){ Object.keys(e.sw).forEach(k=>e.sw[k]=0); }
 if(j.type==='patch'){ e.missing=e.missing.filter(p=>p!==j.patch); }
 if(j.type==='patchall'){ e.missing=e.missing.filter(p=>!PATCHES.find(x=>x.id===p)) ; e.missing=[]; }
}
function addEndpointFromDisc(d){
 const fam=d.type==='linux'?'linux':'win', os=fam==='linux'?'ubuntu':'win11', n=S.eps.length+1;
 const name=(fam==='linux'?'LNX-NEW-':'WIN-NEW-')+String(S.discSeq++).padStart(3,'0');
 S.eps.push({id:'E'+Date.now().toString(36)+n,name,os,fam,site:d.ip.startsWith('10.10.')?'MTZ':'L0'+(101+(n%25)),kind:'nb',user:'-',online:true,ip:d.ip,mac:d.mac,cpu:'—',model:d.vendor,serial:'—',ram:8,disk:256,free:120,seen:Date.now(),agent:'1.4.2',sw:fam==='win'?{chrome:1,'7zip':2}:{openssl:1,openssh:2,sudo:1,curl:2},missing:PATCHES.filter(p=>p.os===os).map(p=>p.id),pilot:false,exc:false});
 toast(t('t_agent',{h:name}),'ok');
}
let dirty=false;
function ticker(){
 let changed=false;
 S.jobs.forEach(j=>{
  if(j.state!=='run') return;
  const open=j.ids.filter(id=>!['ok','fail'].includes(j.st[id]));
  if(!open.length){ j.state='done'; dirty=true; changed=true; feed(both('t_job_done',{t:j.label})); toast(t('t_job_done',{t:L(j.label)}),j.fail?'bad':'ok'); return; }
  const k=Math.max(1,Math.ceil(j.ids.length/9));
  for(let i=0;i<k;i++){
   const id=open[Math.floor(Math.random()*open.length)], e=epById(id), cur=j.st[id];
   const isOnline=j.type==='agent'?true:(e?e.online:false);
   if(!isOnline){ j.st[id]='wait'; continue; }
   const next={pend:'down',wait:'down',down:'inst',inst:Math.random()<.04?'fail':'ok'}[cur];
   if(!next) continue;
   j.st[id]=next; changed=true;
   if(next==='ok'){ j.ok++; applyOk(j,id); dirty=true; }
   if(next==='fail') j.fail++;
  }
 });
 if(changed){ save(); updateLive(); }
 if(dirty){ const a=document.activeElement, typing=a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName); if(!typing&&!$('#modal').classList.contains('on')&&U.view!=='ask'){ dirty=false; render(true); } }
}
function flicker(){
 for(let i=0;i<2;i++){ const e=S.eps[Math.floor(Math.random()*S.eps.length)]; if(e.kind==='srv') continue; const want=Math.random()>.07; if(e.online!==want){ e.online=want; if(want) e.seen=Date.now(); } }
 updateLive();
}
function jobCounts(j){const c={pend:0,down:0,inst:0,ok:0,fail:0,wait:0}; j.ids.forEach(id=>c[j.st[id]]++); return c;}
function jobsHTML(limit){
 const js=S.jobs.slice(0,limit||30);
 if(!js.length) return `<div class="empty">${t('job_none')}</div>`;
 return js.map(j=>{
  const c=jobCounts(j), n=j.ids.length||1, pc=x=>(x/n*100).toFixed(2)+'%';
  const stateP=j.state==='appr'?`<span class="pill p-med">${t('job_appr')}</span>${can('approve')?`<button class="btn sm pri" data-act="approve" data-id="${j.id}">${t('job_approve')}</button><button class="btn sm" data-act="reject" data-id="${j.id}">${t('job_reject')}</button>`:''}`:
   j.state==='rej'?`<span class="pill p-high">${t('job_rej')}</span>`:
   j.state==='sched'?`<span class="pill p-med">${t('job_sched')}</span><button class="btn sm" data-act="runnow" data-id="${j.id}">${t('job_runnow')}</button>`:
   j.state==='done'?`<span class="pill ${c.fail?'p-high':'p-ok'}">${c.ok}/${j.ids.length} ${t('st_ok').toLowerCase()}</span>${c.fail?`<button class="btn sm" data-act="retry" data-id="${j.id}">${t('job_retry')}</button>`:''}`:
   `<span class="pill p-acc"><span class="dot" style="color:var(--accent)"></span>${Math.round((c.ok+c.fail)/n*100)}%</span>`;
  const kitB=KIT_SUPPORTED.includes(j.type)?`<button class="btn sm" data-act="kit" data-id="${j.id}" title="${t('kit_note')}"><svg><use href="#i-copy"/></svg>${t('kit_btn')}</button>`:'';
  return `<div class="job"><div class="top"><b>${esc(L(j.label))}</b><span class="muted mono">${j.id} · ${hhmm(j.created)}</span>${j.by?`<span class="muted">${t('job_by',{n:esc(j.by)})}</span>`:''}${stateP}${kitB}</div>
   <div class="prog ${j.state==='run'?'run':''}"><i style="width:${pc(c.ok)};background:var(--ok)"></i><i style="width:${pc(c.fail)};background:var(--crit)"></i><i class="r" style="width:${pc(c.inst+c.down)}"></i><i style="width:${pc(c.wait)};background:#c7d2e0"></i></div>
   <div class="legend"><span style="--c:var(--ok)">${t('st_ok')} ${c.ok}</span><span style="--c:var(--accent)">${t('st_inst')} ${c.inst}</span><span style="--c:#7fb1f5">${t('st_down')} ${c.down}</span><span style="--c:#dfe6ef">${t('st_pend')} ${c.pend}</span><span style="--c:#c7d2e0">${t('st_wait')} ${c.wait}</span><span style="--c:var(--crit)">${t('st_fail')} ${c.fail}</span></div></div>`;
 }).join('');
}
function updateLive(){
 const on=S.eps.filter(e=>e.online).length;
 $('#live-txt').textContent=t('online_of',{a:on,b:S.eps.length});
 const running=S.jobs.filter(j=>['run','sched','appr'].includes(j.state)).length;
 $('#jobs-btn').textContent=t('jobs_btn',{n:running});
 document.querySelectorAll('.jobs-live').forEach(el=>el.innerHTML=jobsHTML(+el.dataset.limit||30));
 document.querySelectorAll('[data-live="online"]').forEach(el=>el.textContent=on);
 if(U.drawer==='jobs') $('#d-body').innerHTML=`<div class="card"><div class="jobs-live">${jobsHTML()}</div></div>`;
}

/* ===================== NAVEGAÇÃO / CASCA ===================== */
const NAV=[
 {sec:'sec_ops'},{id:'dashboard'},{id:'ask'},{id:'endpoints'},{id:'discover'},{id:'software'},{id:'patch'},{id:'performance'},
 {sec:'sec_sec'},{id:'vulns'},{id:'threat'},{id:'integrity'},{id:'policies'},{id:'sensitive'},
 {sec:'sec_data'},{id:'db'},{id:'reports'},
 {sec:'sec_gov'},{id:'audit'},{id:'admin'},{id:'integrations'},
 {sec:'sec_help'},{id:'docs'}
];
/* v0.3.0: todos os módulos aparecem; os que o perfil não permite ficam apagados, com cadeado, e não abrem */
function navVisible(){return NAV.map(n=>n.sec?n:Object.assign({},n,{lock:!viewAllowed(n.id)}));}
function renderShell(){
 document.documentElement.lang=S.lang==='pt'?'pt-BR':'en';
 $('#app-name').textContent=APP.short; $('#app-tag').textContent='Endpoint · v'+APP.version;
 const crit=S.eps.filter(e=>critCount(e)>0).length;
 $('#nav').innerHTML=navVisible().map(n=>n.sec?`<h4>${t(n.sec)}</h4>`:
  `<button class="nb ${U.view===n.id?'on':''} ${n.lock?'locked':''}" data-act="${n.lock?'locked':'go'}" data-v="${n.id}" title="${t('nav_'+n.id)}${n.lock?' · '+tt('sem permissão no seu perfil','not allowed for your profile'):''}" ${n.lock?'aria-disabled="true"':''} ${U.view===n.id?'aria-current="page"':''}><svg><use href="#i-${n.id}"/></svg><span>${t('nav_'+n.id)}</span>${n.lock?`<svg class="lock" aria-hidden="true"><use href="#i-lock"/></svg>`:n.id==='vulns'&&crit?`<span class="cnt">${crit}</span>`:n.id==='discover'&&S.disc.length?`<span class="cnt" style="background:var(--warn)">${S.disc.length}</span>`:''}</button>`).join('');
 $('#lang-pt').classList.toggle('on',S.lang==='pt'); $('#lang-en').classList.toggle('on',S.lang==='en');
 $('#btn-reset span').textContent=t('reset');
 $('#credit').textContent=t('credit',{c:APP.credit})+' · v'+APP.version;
 $('#demo-flag').textContent=t('demo');
 $('#real-btn').textContent=t('real_btn');
 $('#v-title').textContent=t('nav_'+U.view); $('#v-sub').textContent=t('sub_'+U.view);
 document.title=APP.name+' · '+t('nav_'+U.view);
 renderWho(); renderLogin();
}
function render(keepScroll){
 if(!viewAllowed(U.view)) U.view=firstAllowed();
 renderShell();
 const v=$('#view'), top=v.scrollTop;
 v.innerHTML=`<div class="stack ${keepScroll?'':'fadein'}">${(VIEWS[U.view]||VIEWS.dashboard)()}</div>`;
 if(keepScroll){ v.scrollTop=top; countUp(true); } else { v.scrollTop=0; countUp(); }
 updateLive();
 if(U.view==='ask') drawAskResults();
}
function countUp(instant){
 document.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count, suf=el.dataset.suf||''; let s=null;
  const step=ts=>{if(!s)s=ts; const p=Math.min(1,(ts-s)/700); el.textContent=fmtN(Math.round(to*(1-Math.pow(1-p,3))))+suf; if(p<1) requestAnimationFrame(step);};
  if(instant||window.matchMedia('(prefers-reduced-motion: reduce)').matches) el.textContent=fmtN(to)+suf; else requestAnimationFrame(step);});
}

/* ===================== GRÁFICOS (SVG puro, sem biblioteca) ===================== */
function donut(parts,size,th,center){
 size=size||170; th=th||24; const r=(size-th)/2, C=2*Math.PI*r, tot=parts.reduce((a,p)=>a+p.v,0)||1; let off=0;
 const seg=parts.map(p=>{const len=p.v/tot*C; const s=`<circle r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="${p.c}" stroke-width="${th}" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 ${size/2} ${size/2})"><title>${esc(p.l)}: ${p.v}</title></circle>`; off+=len; return s;}).join('');
 return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img"><circle r="${r}" cx="${size/2}" cy="${size/2}" fill="none" style="stroke:var(--track)" stroke-width="${th}"/>${seg}${center?`<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-family="Rajdhani, Segoe UI, sans-serif" font-weight="700" font-size="${size/5}" style="fill:var(--ink)">${center}</text>`:''}</svg>`;
}
function hbars(rows){ // rows [{l,v,max,c,suf}]
 return `<div style="display:grid;gap:12px">${rows.map(r=>`<div style="display:grid;grid-template-columns:minmax(110px,160px) 1fr 54px;gap:12px;align-items:center"><span style="font-weight:600;font-size:14px">${r.l}</span><div class="bar" style="height:12px"><i style="width:${(r.v/(r.max||1)*100).toFixed(1)}%;${r.c?'background:'+r.c:''}"></i></div><b class="num" style="text-align:right">${r.v}${r.suf||''}</b></div>`).join('')}</div>`;
}
const SEVC={crit:'var(--crit)',high:'var(--high)',med:'#e0a100',low:'#7a9cc6'};

/* ===================== VIEWS ===================== */
const VIEWS={};
VIEWS.dashboard=()=>{
 const E=S.eps, on=E.filter(e=>e.online).length, w=E.filter(e=>e.fam==='win').length, l=E.filter(e=>e.fam==='linux').length, m=E.filter(e=>e.fam==='mac').length;
 const withMiss=E.filter(e=>e.missing.length).length, comp=Math.round((E.length-withMiss)/E.length*100);
 const sevCount={crit:0,high:0,med:0,low:0}; let critEps=0; E.forEach(e=>{const vs=vulnsOf(e); vs.forEach(v=>sevCount[sevOf(v.cvss)]++); if(vs.some(v=>v.cvss>=9)) critEps++;});
 let outd=0; const outProd=new Set(); E.forEach(e=>Object.entries(e.sw).forEach(([k,v])=>{if(v>0){outd++;outProd.add(k);}}));
 const osRows=['win11','win10','winsrv','ubuntu','rhel','mac'].map(o=>{const g=E.filter(e=>e.os===o); return {l:OS_NAMES[o],v:g.length?Math.round(g.filter(e=>!e.missing.length).length/g.length*100):0,max:100,suf:'%'};});
 const top=[...E].sort((a,b)=>riskOf(b)-riskOf(a)).slice(0,8);
 return `
 <div class="grid g-kpi">
  <div class="card kpi acc"><span class="k">${t('k_managed')}</span><span class="v" data-count="${E.length}">0</span><span class="h">${t('h_managed',{w,l,m})}</span></div>
  <div class="card kpi ok"><span class="k">${t('k_online')}</span><span class="v" data-live="online">${on}</span><span class="h">${t('h_online')}</span></div>
  <div class="card kpi ${comp<70?'warn':'ok'}"><span class="k">${t('k_patch')}</span><span class="v" data-count="${comp}" data-suf="%">0</span><span class="h">${t('h_patch',{n:withMiss})}</span></div>
  <div class="card kpi crit"><span class="k">${t('k_crit')}</span><span class="v" data-count="${sevCount.crit}">0</span><span class="h">${t('h_crit',{n:critEps})}</span></div>
  <div class="card kpi warn"><span class="k">${t('k_outdated')}</span><span class="v" data-count="${outd}">0</span><span class="h">${t('h_outdated',{n:outProd.size})}</span></div>
  <div class="card kpi"><span class="k">${t('k_unmanaged')}</span><span class="v" data-count="${S.disc.length}">0</span><span class="h">${t('h_unmanaged')}</span></div>
 </div>
 <div class="grid g-3">
  <div class="card"><h3>${t('c_os')}</h3><div class="row" style="gap:22px">${donut([{v:w,c:'#0a63e8',l:'Windows'},{v:l,c:'#e08a00',l:'Linux'},{v:m,c:'#5b6678',l:'macOS'}],170,24,E.length)}
   <div class="legend" style="flex-direction:column;font-size:14px"><span style="--c:#0a63e8">Windows · ${w}</span><span style="--c:#e08a00">Linux · ${l}</span><span style="--c:#5b6678">macOS · ${m}</span></div></div></div>
  <div class="card"><h3>${t('c_sev')}</h3>${hbars(['crit','high','med','low'].map(s=>({l:t('sev_'+s),v:sevCount[s],max:Math.max(...Object.values(sevCount)),c:SEVC[s]})))}</div>
  <div class="card"><h3>${t('c_patchos')}</h3>${hbars(osRows)}</div>
 </div>
 <div class="grid g-2">
  <div class="card"><h3>${t('c_risk')}</h3><div class="tbl-wrap"><table><thead><tr><th>${t('col_name')}</th><th>${t('col_os')}</th><th>${t('col_vcrit')}</th><th>${t('col_patch')}</th><th>${t('col_risk')}</th></tr></thead><tbody>
   ${top.map(e=>`<tr class="click" data-act="ep" data-id="${e.id}"><td><b>${esc(e.name)}</b></td><td>${osTag(e)}</td><td class="num">${critCount(e)}</td><td class="num">${e.missing.length}</td><td><div class="row" style="gap:8px;flex-wrap:nowrap"><div class="bar risk" style="flex:1"><i style="width:${riskOf(e)}%"></i></div><span class="num">${riskOf(e)}</span></div></td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="stack">
   <div class="card"><h3>${t('c_jobs')}</h3><div class="jobs-live" data-limit="3"></div></div>
   <div class="card"><h3>${t('c_feed')}</h3><div class="feed">${S.feed.length?S.feed.slice(0,12).map(f=>`<div><time>${hhmm(f.ts)}</time><span>${esc(L(f.t))}</span></div>`).join(''):`<div class="empty" style="display:block">${t('job_none')}</div>`}</div></div>
  </div>
 </div>`;
};
