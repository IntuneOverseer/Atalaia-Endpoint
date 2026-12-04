
/* ===================== ENDPOINTS (inventário) =====================
   AMBIENTE REAL: lista vinda de GET /api/v1/fleet/hosts; detalhes de
   GET /api/v1/fleet/hosts/{id} (software, políticas, rótulos). Grupos dinâmicos = labels do Fleet. */
function epFiltered(){
 const q=U.epSearch.toLowerCase().trim(); let E=U.epGroup?resolveGroup(U.epGroup):S.eps;
 const f=U.epFilter;
 E=E.filter(e=>f==='all'||(f==='off'?!e.online:f==='risk'?riskOf(e)>=40:e.fam===f));
 if(q) E=E.filter(e=>[e.name,e.user,e.ip,siteName(e.site),OS_NAMES[e.os]].join(' ').toLowerCase().includes(q));
 return E;
}
function epRows(){
 const E=epFiltered();
 return E.slice(0,250).map(e=>{const r=riskOf(e),c=critCount(e);return `<tr class="click" data-act="ep" data-id="${e.id}">
  <td><span class="pill ${e.online?'p-ok':'p-off'}">${e.online?t('online'):t('offline')}</span></td><td><b>${esc(e.name)}</b>${e.pilot?` <span class="pill p-acc">${t('pt_pilot')}</span>`:''}</td><td>${osTag(e)} ${OS_NAMES[e.os]}</td><td>${esc(siteName(e.site))}</td><td class="mono">${esc(e.user)}</td><td class="mono">${e.ip}</td>
  <td class="num">${e.missing.length?`<span class="pill p-med">${e.missing.length}</span>`:'0'}</td><td class="num">${c?`<span class="pill p-crit">${c}</span>`:'0'}</td>
  <td><div class="row" style="gap:8px;flex-wrap:nowrap;min-width:110px"><div class="bar risk" style="flex:1"><i style="width:${r}%"></i></div><span class="num">${r}</span></div></td><td class="muted">${ago(e.seen)}</td></tr>`;}).join('')
  +(E.length?'':`<tr><td colspan="10" class="empty">${t('no_items')}</td></tr>`);
}
VIEWS.endpoints=()=>{
 const fl=['all','win','linux','mac','off','risk'];
 return `<div class="row" style="justify-content:space-between">
  <div class="chips">${fl.map(f=>`<button class="chip ${U.epFilter===f?'on':''}" data-act="epf" data-v="${f}">${t('f_'+f)}</button>`).join('')}</div>
  <div class="row"><select class="input" id="ep-group" aria-label="${t('group')}"><option value="">${t('all_groups')}</option>${groupList().map(g=>`<option value="${g.k}" ${U.epGroup===g.k?'selected':''}>${esc(g.l)} (${g.n})</option>`).join('')}</select>
  <input class="input" id="ep-search" placeholder="${t('search')}" value="${esc(U.epSearch)}" style="width:260px" aria-label="${t('search')}"></div></div>
  <div class="muted" id="ep-count">${t('ep_total',{n:epFiltered().length})}</div>
  <div class="tbl-wrap"><table><thead><tr><th>${t('col_status')}</th><th>${t('col_name')}</th><th>${t('col_os')}</th><th>${t('col_site')}</th><th>${t('col_user')}</th><th>${t('col_ip')}</th><th>${t('col_patch')}</th><th>${t('col_vcrit')}</th><th>${t('col_risk')}</th><th>${t('col_seen')}</th></tr></thead><tbody id="ep-body">${epRows()}</tbody></table></div>`;
};
function openEp(id,tab){
 const e=epById(id); if(!e) return; U.drawer='ep:'+id; if(tab) U.drawerTab=tab;
 $('#d-title').innerHTML=`${osTag(e)} ${esc(e.name)}`;
 const vs=vulnsOf(e).sort((a,b)=>b.cvss-a.cvss), tb=U.drawerTab;
 let body='';
 if(tb==='sw') body=`<div class="tbl-wrap"><table><thead><tr><th>${t('col_sw')}</th><th>${t('col_ver')}</th><th></th></tr></thead><tbody>${Object.entries(e.sw).map(([k,v])=>`<tr><td><b>${SW[k].name}</b></td><td class="mono">${SW[k].versions[v]}</td><td>${v===0?`<span class="pill p-ok">${t('latest')}</span>`:`<span class="pill p-med">${t('outdated')}</span>`}</td></tr>`).join('')||`<tr><td class="empty" colspan="3">${t('no_items')}</td></tr>`}</tbody></table></div>`;
 if(tb==='patch') body=e.missing.length?`<div class="tbl-wrap"><table><tbody>${e.missing.map(p=>{const P=PATCHES.find(x=>x.id===p);return `<tr><td class="mono">${p}</td><td>${esc(L(P.t))}</td><td>${sevPill(P.sev)}</td></tr>`;}).join('')}</tbody></table></div>`:`<div class="empty">${t('no_items')}</div>`;
 if(tb==='vuln') body=vs.length?`<div class="tbl-wrap"><table><tbody>${vs.map(v=>`<tr><td class="mono">${v.id}</td><td>${esc(L(v.t))}<div class="muted">${SW[v.sw].name}</div></td><td>${sevPill(sevOf(v.cvss))}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">${t('no_items')}</div>`;
 if(tb==='hw') body=`<div class="tbl-wrap"><table><tbody>${[[t('hw_model'),e.model],[t('hw_cpu'),e.cpu],[t('hw_ram'),e.ram+' GB'],[t('hw_disk'),`${e.free} GB / ${e.disk} GB`],[t('hw_serial'),e.serial],[t('col_ip'),e.ip],[t('hw_mac'),e.mac],[t('hw_agent'),e.agent],[t('col_user'),e.user],[t('col_site'),siteName(e.site)]].map(r=>`<tr><td class="muted">${r[0]}</td><td class="mono">${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>`;
 $('#d-body').innerHTML=`
  <div class="row"><span class="pill ${e.online?'p-ok':'p-off'}">${e.online?t('online'):t('offline')}</span><span class="muted">${OS_NAMES[e.os]} · ${esc(siteName(e.site))} · ${t('col_seen')} ${ago(e.seen)}</span></div>
  <div class="grid g-kpi" style="grid-template-columns:repeat(3,1fr)"><div class="card kpi"><span class="k">${t('col_risk')}</span><span class="v">${riskOf(e)}</span></div><div class="card kpi crit"><span class="k">${t('col_vcrit')}</span><span class="v">${critCount(e)}</span></div><div class="card kpi warn"><span class="k">${t('col_patch')}</span><span class="v">${e.missing.length}</span></div></div>
  <div class="row"><button class="btn pri" data-act="ep-updall" data-id="${e.id}"><svg><use href="#i-software"/></svg>${t('act_updall')}</button><button class="btn" data-act="ep-patch" data-id="${e.id}"><svg><use href="#i-patch"/></svg>${t('act_patch')}</button><button class="btn" data-act="ep-simple" data-k="reboot" data-id="${e.id}">${t('act_reboot')}</button><button class="btn" data-act="ep-simple" data-k="inv" data-id="${e.id}">${t('act_inv')}</button></div>
  <div class="tabs">${['sw','patch','vuln','hw'].map(k=>`<button class="chip ${tb===k?'on':''}" data-act="dtab" data-v="${k}" data-id="${e.id}">${t('tab_'+k)}</button>`).join('')}</div>${body}`;
 openDrawer();
}

/* ===================== DESCOBERTA =====================
   AMBIENTE REAL: varredura com nmap (ex.: nmap -sn 10.10.0.0/24) ou tabela ARP dos switches,
   comparada com a lista de hosts do Fleet. Quem não tem agente aparece aqui. */
const SUBNETS=['10.10.0.0/16','10.20.0.0/16','10.100.0.0/16','10.110.0.0/16','10.120.0.0/16'];
VIEWS.discover=()=>{
 const sc=U.scan;
 return `<div class="grid g-2">
  <div class="card"><h3>${t('disc_subnets')}</h3><div class="row" style="gap:22px;flex-wrap:nowrap"><div class="radar ${sc?'on':''}"></div>
   <div class="stack" style="gap:10px;flex:1">${SUBNETS.map((s,i)=>`<div class="row" style="gap:10px;flex-wrap:nowrap"><span class="mono" style="min-width:130px">${s}</span><div class="bar" style="flex:1"><i style="width:${sc?(sc.i>i?100:sc.i===i?sc.p:0):100}%"></i></div></div>`).join('')}
   <div><button class="btn pri" data-act="scan" ${sc?'disabled':''}><svg><use href="#i-discover"/></svg>${sc?t('disc_scanning',{s:SUBNETS[sc.i]||''}):t('disc_scan')}</button></div></div></div></div>
  <div class="card kpi warn"><span class="k">${t('k_unmanaged')}</span><span class="v">${S.disc.length}</span><span class="h">${t('disc_capable')}: ${S.disc.filter(d=>d.capable).length}</span></div>
 </div>
 <div class="tbl-wrap"><table><thead><tr><th>${t('disc_type')}</th><th>${t('col_ip')}</th><th>MAC</th><th>${t('disc_vendor')}</th><th>${t('disc_first')}</th><th>${t('disc_capable')}</th><th></th></tr></thead><tbody>
 ${S.disc.map(d=>{const inJob=S.jobs.some(j=>j.type==='agent'&&!['done','rej'].includes(j.state)&&j.ids.includes(d.id));return `<tr><td><b>${esc(d.label)}</b> <span class="pill p-med">${t('disc_noagent')}</span></td><td class="mono">${d.ip}</td><td class="mono">${d.mac}</td><td>${esc(d.vendor)}</td><td class="muted">${ago(d.first)}</td><td>${d.capable?t('yes'):t('no')}</td>
  <td><div class="row" style="gap:8px;flex-wrap:nowrap">${d.capable?`<button class="btn sm pri" data-act="agent" data-id="${d.id}" ${inJob?'disabled':''}>${t('disc_install')}</button>`:''}<button class="btn sm" data-act="ignore" data-id="${d.id}">${t('disc_ignore')}</button></div></td></tr>`;}).join('')||`<tr><td colspan="7" class="empty">${t('disc_nodev')}</td></tr>`}
 </tbody></table></div>`;
};
function startScan(){
 if(U.scan) return; U.scan={i:0,p:0}; render(true);
 const iv=setInterval(()=>{ U.scan.p+=20; if(U.scan.p>100){U.scan.i++;U.scan.p=0;}
  if(U.scan.i>=SUBNETS.length){clearInterval(iv); U.scan=null; const r=rng(Date.now()%1e9), now=Date.now(); const types=[['pc','Desktop Windows','Generic PC',1],['printer','Impressora / Printer','Lexus Print',0],['linux','Linux (SSH aberto / open)','Generic',1],['camera','Câmera IP / IP camera','VisionNet',0]];
   const k=2+Math.floor(r()*2); for(let i=0;i<k;i++){const d=mkDisc(r,types[Math.floor(r()*types.length)],now); d.first=now; S.disc.unshift(d);}
   feed(both('ev_scan')); toast(t('disc_done',{n:k}),'ok'); save(); }
  if(U.view==='discover') render(true); },160);
}
