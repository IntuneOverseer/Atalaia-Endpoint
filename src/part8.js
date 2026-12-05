
/* ===================== SOFTWARE E DEPLOY ===================== */
function swStats(s){let inst=0,out=0; S.eps.forEach(e=>{if(e.sw[s.id]!=null){inst++; if(e.sw[s.id]>0) out++;}}); return {inst,out};}
VIEWS.software=()=>{
 const q=U.swSearch.toLowerCase(); const list=CATALOG.filter(s=>!q||(s.name+s.vendor).toLowerCase().includes(q));
 return `<div class="sec-title"><h2>${t('sw_catalog')}</h2><span class="grow" style="flex:1"></span><input class="input" id="sw-search" placeholder="${t('sw_search')}" value="${esc(U.swSearch)}" style="width:260px" aria-label="${t('sw_search')}"></div>
 <div class="grid g-3">${list.map(s=>{const st=swStats(s), pct=st.inst?Math.round((st.inst-st.out)/st.inst*100):100;
  return `<div class="card swcard"><div class="hd"><div class="swicon" style="--c1:${s.c[0]};--c2:${s.c[1]}">${esc(s.name[0])}</div><div style="flex:1;min-width:0"><b style="font-size:16px">${esc(s.name)}</b><div class="muted" style="font-size:13px">${esc(s.vendor)} · ${Object.keys(s.cmd).map(f=>`<span class="os os-${f}">${f==='win'?'WIN':f==='linux'?'LNX':'MAC'}</span>`).join(' ')}</div></div></div>
   <div class="row" style="justify-content:space-between;font-size:14px"><span>${t('sw_installed')} <b class="num">${st.inst}</b></span><span>${t('sw_outd')} <b class="num" style="color:${st.out?'var(--warn)':'var(--ok)'}">${st.out}</b></span></div>
   <div class="bar" style="height:10px"><i style="width:${pct}%"></i></div>
   <div class="muted mono" style="font-size:12px">${t('sw_latest')}: ${s.versions[0]}</div>
   <div class="acts"><button class="btn sm pri" data-act="wz" data-sw="${s.id}" data-a="update" ${st.out?'':'disabled'}>${t('sw_update',{n:st.out})}</button><button class="btn sm" data-act="wz" data-sw="${s.id}" data-a="install">${t('sw_deploy')}</button><button class="btn sm danger" data-act="wz" data-sw="${s.id}" data-a="remove">${t('sw_remove')}</button></div></div>`;}).join('')}</div>
 <div class="card"><h3>${t('sw_jobs')}</h3><div class="jobs-live" data-limit="8"></div></div>`;
};
function wzCompute(){
 const W=U.wz, s=SW[W.sw]; const pool=resolveGroup(W.target); const ids=[]; let skip=0;
 pool.forEach(e=>{const has=e.sw[s.id]!=null, ok=!!s.cmd[e.fam];
  const el=W.action==='update'?(has&&e.sw[s.id]>0):W.action==='install'?(!has&&ok):has;
  if(el) ids.push(e.id); else skip++;});
 const sample=pool.find(e=>ids.includes(e.id));
 return {ids,skip,cmd:sample?cmdFor(s,sample,W.action):''};
}
function openWizard(o){
 U.wz=Object.assign({sw:'chrome',action:'update',target:'all',when:'now',reboot:'no'},o||{}); drawWizard(); openModal();
}
function drawWizard(){
 const W=U.wz, c=wzCompute();
 $('#m-title').textContent=t('wz_title');
 const sel=(id,opts,val)=>`<select class="input" id="${id}">${opts.map(o=>`<option value="${o[0]}" ${o[0]===val?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
 $('#m-body').innerHTML=`
  <div class="grid g-2" style="gap:14px">
   <div class="field"><label for="wz-sw">${t('wz_pkg')}</label>${sel('wz-sw',CATALOG.map(s=>[s.id,s.name]),W.sw)}</div>
   <div class="field"><label for="wz-action">${t('wz_action')}</label>${sel('wz-action',[['update',t('a_update')],['install',t('a_install')],['remove',t('a_remove')]],W.action)}</div>
   <div class="field"><label for="wz-target">${t('wz_target')}</label>${sel('wz-target',groupList().map(g=>[g.k,g.l+' ('+g.n+')']),W.target)}</div>
   <div class="field"><label for="wz-when">${t('wz_when')}</label>${sel('wz-when',[['now',t('w_now')],['window',t('w_window')]],W.when)}</div>
   <div class="field"><label for="wz-reboot">${t('wz_reboot')}</label>${sel('wz-reboot',[['no',t('r_no')],['warn',t('r_warn')]],W.reboot)}</div>
  </div>
  <div class="summary"><b>${t('wz_sum')}</b><div style="font-size:17px"><b class="num" style="color:var(--accent)">${c.ids.length}</b> · ${t('wz_will',{n:c.ids.length})}</div><div class="muted">${t('wz_skip',{n:c.skip})}</div>
   ${c.cmd?`<div class="muted" style="font-weight:600;margin-top:4px">${t('wz_cmd')}</div><pre class="code">${esc(c.cmd)}</pre>`:''}</div>
  <div class="row mfoot" style="justify-content:flex-end"><button class="btn" data-act="close">${t('wz_cancel')}</button><button class="btn" data-act="kitwz" ${c.ids.length?'':'disabled'}><svg><use href="#i-copy"/></svg>${t('kit_btn')}</button><button class="btn pri" data-act="wzgo" ${c.ids.length?'':'disabled'}><svg><use href="#i-bolt"/></svg>${c.ids.length?t('wz_go'):t('wz_zero')}</button></div>`;
}
function wzGo(){
 const W=U.wz, c=wzCompute(); if(!c.ids.length) return; const s=SW[W.sw];
 const key=W.action==='update'?'j_update':W.action==='install'?'j_install':'j_remove';
 createJob({type:'sw',sw:W.sw,action:W.action,ids:c.ids,when:W.when,label:both(key,{s:s.name})});
 closeAll(); render(true);
}

/* ===================== PATCH =====================
   AMBIENTE REAL: Windows → PSWindowsUpdate / Windows Update for Business / WSUS;
   Ubuntu → apt via Ansible; RHEL → dnf upgrade --security; macOS → softwareupdate.
   Anéis = grupos (piloto primeiro, depois amplo) e a janela vira agendamento (tarefa agendada / cron / AWX). */
VIEWS.patch=()=>{
 const fams=[['win','Windows'],['linux','Linux'],['mac','macOS']];
 const pilotN=S.eps.filter(e=>e.pilot).length, exc=S.eps.filter(e=>e.exc);
 return `<div class="grid g-3">${fams.map(([f,l])=>{const g=S.eps.filter(e=>e.fam===f), ok=g.filter(e=>!e.missing.length).length, p=g.length?Math.round(ok/g.length*100):0;
  return `<div class="card"><h3>${l} <small>${ok}/${g.length} ${t('pt_comp')}</small></h3><div class="row" style="gap:18px">${donut([{v:ok,c:'var(--ok)',l:t('pt_comp')},{v:g.length-ok,c:'#f0b429',l:t('pt_missing')}],120,16,p+'%')}<div class="legend" style="flex-direction:column"><span style="--c:var(--ok)">${t('pt_comp')} · ${ok}</span><span style="--c:#f0b429">${t('pt_missing')} · ${g.length-ok}</span></div></div></div>`;}).join('')}</div>
 <div class="card"><h3>${t('pt_list')}</h3><div class="tbl-wrap"><table><thead><tr><th>ID</th><th></th><th>${t('col_os')}</th><th></th><th>${t('pt_missing')}</th><th></th><th></th></tr></thead><tbody>
 ${PATCHES.map(p=>{const miss=S.eps.filter(e=>e.missing.includes(p.id)).length, st=S.pst[p.id];
  return `<tr><td class="mono">${p.id}<div class="muted">${p.date}</div></td><td>${esc(L(p.t))}${p.reboot?`<div><span class="pill p-low">${t('pt_reboot')}</span></div>`:''}</td><td>${OS_NAMES[p.os]}</td><td>${sevPill(p.sev)}</td><td class="num"><b>${miss}</b></td>
   <td><span class="pill ${st==='all'?'p-ok':st==='pilot'?'p-acc':'p-off'}">${t('pt_state_'+st)}</span></td>
   <td><div class="row" style="gap:8px;flex-wrap:nowrap"><button class="btn sm" data-act="ppilot" data-id="${p.id}" ${miss?'':'disabled'}>${t('pt_to_pilot')}</button><button class="btn sm pri" data-act="pall" data-id="${p.id}" ${miss?'':'disabled'}>${t('pt_to_all')}</button></div></td></tr>`;}).join('')}
 </tbody></table></div></div>
 <div class="grid g-2">
  <div class="card"><h3>${t('pt_rings')}</h3><div class="stack" style="gap:12px">
   <div class="summary"><b>1 · ${t('pt_pilot')} <span class="pill p-acc">${pilotN}</span></b><span class="muted">${t('pt_pilot_desc',{n:pilotN})}</span></div>
   <div class="summary"><b>2 · ${t('pt_broad')} <span class="pill p-low">${S.eps.length-pilotN-exc.length}</span></b><span class="muted">${t('pt_broad_desc')}</span></div></div></div>
  <div class="card"><h3>${t('pt_exc')}</h3><p class="muted" style="margin:0 0 12px">${t('pt_exc_desc')}</p>
   ${exc.length?exc.map(e=>`<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--line)"><span>${osTag(e)} <b>${esc(e.name)}</b></span><button class="btn sm" data-act="unexc" data-id="${e.id}">${t('pt_exc_rm')}</button></div>`).join(''):`<div class="empty">${t('no_items')}</div>`}</div>
 </div>
 <div class="card"><h3>${t('sw_jobs')}</h3><div class="jobs-live" data-limit="6"></div></div>`;
};
function patchJob(pid,ring){
 const P=PATCHES.find(p=>p.id===pid);
 const ids=S.eps.filter(e=>e.missing.includes(pid)&&!e.exc&&(ring==='pilot'?e.pilot:true)).map(e=>e.id);
 if(!ids.length){toast(t('wz_zero'));return;}
 S.pst[pid]=ring==='pilot'?'pilot':'all';
 createJob({type:'patch',patch:pid,ids,when:ring==='pilot'?'now':'window',label:{pt:tIn('pt','j_patch',{p:pid+(ring==='pilot'?' · '+tIn('pt','pt_pilot'):'')}),en:tIn('en','j_patch',{p:pid+(ring==='pilot'?' · '+tIn('en','pt_pilot'):'')})}});
 render(true);
}

/* ===================== VULNERABILIDADES E CIS =====================
   AMBIENTE REAL: o Fleet (gratuito) cruza o inventário de software com a base NVD;
   alternativas: Wazuh (detector de vulnerabilidades) ou OSV-Scanner. CIS = políticas osquery. */
VIEWS.vulns=()=>{
 const rows=VULNS.map(v=>({v,aff:S.eps.filter(e=>e.sw[v.sw]!=null&&v.vers.includes(e.sw[v.sw])),sev:sevOf(v.cvss)})).sort((a,b)=>(b.aff.length?1:0)-(a.aff.length?1:0)||b.v.cvss-a.v.cvss);
 const cnt=s=>rows.filter(r=>r.sev===s&&r.aff.length).length;
 const shown=rows.filter(r=>U.vuSev==='all'||r.sev===U.vuSev);
 return `<div class="grid g-kpi">${['crit','high','med','low'].map(s=>`<div class="card kpi ${s==='crit'?'crit':s==='high'?'warn':''}"><span class="k">${t('sev_'+s)}</span><span class="v" data-count="${cnt(s)}">0</span><span class="h">CVE · ${t('vu_affected').toLowerCase()} ${rows.filter(r=>r.sev===s).reduce((a,r)=>a+r.aff.length,0)}</span></div>`).join('')}</div>
 <div class="chips">${['all','crit','high','med','low'].map(s=>`<button class="chip ${U.vuSev===s?'on':''}" data-act="vusev" data-v="${s}">${s==='all'?t('vu_allsev'):t('sev_'+s)}</button>`).join('')}</div>
 <div class="tbl-wrap"><table><thead><tr><th>CVE</th><th></th><th>CVSS</th><th>${t('vu_affected')}</th><th>${t('vu_fixver')}</th><th></th></tr></thead><tbody>
 ${shown.map(({v,aff,sev})=>`<tr><td class="mono"><b>${v.id}</b><div>${sevPill(sev)} ${v.kev?`<span class="pill p-crit">${t('vu_kev')}</span>`:''}</div></td><td>${esc(L(v.t))}<div class="muted">${SW[v.sw].name} ${v.vers.map(i=>SW[v.sw].versions[i]).join(', ')}</div></td><td class="num"><b>${v.cvss.toFixed(1)}</b></td>
  <td class="num">${aff.length?`<b style="color:var(--crit)">${aff.length}</b>`:`<span class="pill p-ok">0</span>`}</td><td class="mono">${SW[v.sw].versions[0]}</td>
  <td><div class="row" style="gap:8px;flex-wrap:nowrap"><button class="btn sm" data-act="vsee" data-id="${v.id}" ${aff.length?'':'disabled'}>${t('vu_see')}</button><button class="btn sm pri" data-act="vfix" data-id="${v.id}" ${aff.length?'':'disabled'}>${t('vu_fix')}</button></div></td></tr>`).join('')}
 </tbody></table></div>
 <div class="card"><h3>${t('vu_cis')}</h3><div class="stack" style="gap:14px">${CIS_BASE.map(c=>{const st=S.cis.find(x=>x.id===c.id), p=Math.round(st.pass*100);
  return `<div class="row" style="gap:14px;flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>${esc(L(c.t))}</b><div class="row" style="gap:10px;flex-wrap:nowrap;margin-top:6px"><div class="bar" style="flex:1;height:10px"><i style="width:${p}%;${p<70?'background:linear-gradient(90deg,#f0b429,var(--high))':''}"></i></div><span class="num" style="min-width:110px">${p}% ${t('vu_pass')}</span></div></div><button class="btn sm" data-act="cisfix" data-id="${c.id}" ${p>=100?'disabled':''}>${t('vu_cis_fix')}</button></div>`;}).join('')}</div></div>`;
};
function cisJob(cid){
 const c=CIS_BASE.find(x=>x.id===cid), st=S.cis.find(x=>x.id===cid);
 const pool=S.eps.filter(e=>c.fam==='all'||e.fam===c.fam), n=Math.max(1,Math.round((1-st.pass)*pool.length));
 const ids=pool.slice(0,n).map(e=>e.id);
 createJob({type:'cis',cis:cid,ids,label:both('j_cis',{c:c.t})});
}
const _applyOk=applyOk;
applyOk=function(j,id){ if(j.type==='cis'){const st=S.cis.find(x=>x.id===j.cis); st.pass=Math.min(1,st.pass+(1/Math.max(1,j.ids.length))*(1-CIS_BASE.find(x=>x.id===j.cis).pass)); return;} _applyOk(j,id); };
