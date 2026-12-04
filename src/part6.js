
/* ===================== PERGUNTAR (consulta em tempo real) =====================
   Cada "sensor" é uma função que lê um dado da máquina.
   AMBIENTE REAL: cada sensor vira uma consulta osquery, por exemplo
     app      → SELECT name, version FROM programs;            (Windows)
                SELECT name, version FROM deb_packages;        (Ubuntu)
     diskfree → SELECT (blocks_available*blocks_size)/1e9 AS gb FROM mounts WHERE path='/';
   enviada como consulta ao vivo pelo Fleet (fleetctl query ou API) a todos os hosts online. */
const SENSORS={
 name:{f:e=>e.name}, os:{f:e=>OS_NAMES[e.os]}, site:{f:e=>siteName(e.site)},
 app:{f:e=>Object.entries(e.sw).map(([k,v])=>SW[k].name+' '+SW[k].versions[v]),multi:true},
 ip:{f:e=>e.ip}, user:{f:e=>e.user}, diskfree:{f:e=>e.free,num:true}, ram:{f:e=>e.ram,num:true},
 missing:{f:e=>e.missing.length,num:true}, vcrit:{f:e=>critCount(e),num:true}, status:{f:e=>e.online?'Online':'Offline'}
};
const sLabel=k=>t('s_'+k);
const OPS=['contains','notcontains','equals','gt','lt'];
function matchF(e,f){
 const raw=SENSORS[f.s].f(e), v=String(f.v||'').toLowerCase().trim();
 if(f.op==='gt') return (+raw)>(+f.v); if(f.op==='lt') return (+raw)<(+f.v);
 const arr=Array.isArray(raw)?raw.map(x=>String(x).toLowerCase()):[String(raw).toLowerCase()];
 if(f.op==='contains') return arr.some(x=>x.includes(v));
 if(f.op==='notcontains') return !arr.some(x=>x.includes(v));
 if(f.op==='equals') return arr.some(x=>x===v);
 return true;
}
const PRESETS=[
 {k:'pre_chrome',s:['app','os'],f:[{s:'app',op:'contains',v:'Google Chrome'}]},
 {k:'pre_patch',s:['name','missing','site'],f:[{s:'os',op:'contains',v:'Windows'},{s:'missing',op:'gt',v:'0'}]},
 {k:'pre_disk',s:['name','site','diskfree'],f:[{s:'diskfree',op:'lt',v:'20'}]},
 {k:'pre_off',s:['name','site','status'],f:[{s:'status',op:'equals',v:'Offline'}]},
 {k:'pre_vuln',s:['name','vcrit','os'],f:[{s:'vcrit',op:'gt',v:'0'}]},
 {k:'pre_ssl',s:['app','os'],f:[{s:'app',op:'contains',v:'OpenSSL'}]}
];
function parseQuestion(txt){
 const q=txt.toLowerCase(); const s=new Set(), f=[];
 const app=CATALOG.find(c=>q.includes(c.id)||q.includes(c.name.toLowerCase())||(c.id==='acrobat'&&q.includes('adobe'))||(c.id==='openssh'&&q.includes('ssh'))||(c.id==='npp'&&q.includes('notepad')));
 if(app){s.add('app'); f.push({s:'app',op:'contains',v:app.name});}
 if(/windows/.test(q)) f.push({s:'os',op:'contains',v:'Windows'});
 if(/linux|ubuntu/.test(q)) f.push({s:'os',op:'contains',v:/ubuntu/.test(q)?'Ubuntu':'Linux'});
 if(/rhel|red hat/.test(q)) f.push({s:'os',op:'contains',v:'RHEL'});
 if(/mac/.test(q)) f.push({s:'os',op:'contains',v:'macOS'});
 if(/patch|pendente|missing|atualiza/.test(q)){s.add('name');s.add('missing'); f.push({s:'missing',op:'gt',v:'0'});}
 if(/disco|disk|espa[cç]o|space/.test(q)){s.add('name');s.add('diskfree'); f.push({s:'diskfree',op:'lt',v:'20'});}
 if(/offline|desligad/.test(q)){s.add('name');s.add('site'); f.push({s:'status',op:'equals',v:'Offline'});}
 if(/vulner|cve|cr[ií]tic/.test(q)){s.add('name');s.add('vcrit'); f.push({s:'vcrit',op:'gt',v:'0'});}
 if(/usu[aá]rio|user/.test(q)){s.add('name');s.add('user');}
 if(/\bip\b|endere/.test(q)){s.add('name');s.add('ip');}
 if(/loja|store|site|local/.test(q)) s.add('site');
 if(/mem[oó]ria|ram|memory/.test(q)){s.add('name');s.add('ram');}
 if(f.some(x=>x.s==='os')) s.add('os');
 if(!s.size){s.add('name');s.add('os');}
 return {sensors:[...s].slice(0,4),filters:f};
}
function runAsk(){
 const A=U.ask; if(A.running) return;
 if(!A.sensors.length) A.sensors=['name'];
 const pool=S.eps.filter(e=>e.online).sort(()=>Math.random()-.5);
 A.running=true; A.got=0; A.total=pool.length; A.t0=performance.now(); A.map=new Map(); A.ids=[];
 const appF=A.filters.find(f=>f.s==='app'&&f.op==='contains');
 const tick=()=>{
  const chunk=Math.ceil(pool.length/22);
  for(let i=0;i<chunk&&A.got<pool.length;i++){
   const e=pool[A.got++];
   if(!A.filters.every(f=>matchF(e,f))) continue;
   A.ids.push(e.id);
   const vals=A.sensors.map(k=>{let v=SENSORS[k].f(e); if(SENSORS[k].multi){ if(appF) v=v.filter(x=>x.toLowerCase().includes(String(appF.v).toLowerCase())); return v.length?v:['—']; } return [v];});
   let combos=[[]]; vals.forEach(list=>{const n=[]; combos.forEach(c=>list.forEach(x=>n.push(c.concat([x])))); combos=n;});
   combos.forEach(c=>{const key=c.join('\u0001'); const r=A.map.get(key)||{vals:c,count:0,ids:[]}; r.count++; r.ids.push(e.id); A.map.set(key,r);});
  }
  A.res={cols:A.sensors.slice(),rows:[...A.map.values()].sort((a,b)=>b.count-a.count)};
  if(A.got>=pool.length){A.running=false; A.ms=((performance.now()-A.t0)/1000).toFixed(1);}
  drawAskResults();
  if(A.running) setTimeout(tick,70);
 };
 drawAskResults(); tick();
}
function askInterp(){
 const A=U.ask;
 const f=A.filters.length?A.filters.map(x=>`<span class="pill p-low">${sLabel(x.s)} ${t('op_'+x.op)} “${esc(x.v)}”</span>`).join(' '):`<span class="pill p-low">${t('ask_any')}</span>`;
 return `<div class="row" style="gap:8px"><span class="muted" style="font-weight:600">${t('ask_interp')}:</span><b>${t('ask_get')}</b>${A.sensors.map(s=>`<span class="pill p-acc">${sLabel(s)}</span>`).join(' ')}<b>${t('ask_from')}</b>${f}</div>`;
}
function drawAskResults(){
 const box=$('#ask-res'); if(!box) return; const A=U.ask, R=A.res;
 $('#ask-interp').innerHTML=askInterp();
 if(!R&&!A.running){box.innerHTML=`<div class="empty">${t('ask_hint')}</div>`;return;}
 const pct=A.total?Math.round(A.got/A.total*100):100;
 const head=`<div class="answers"><div class="radar ${A.running?'on':''}" style="width:72px;height:72px"></div><div><div class="big num">${fmtN(A.got)}</div><div class="muted">${t('ask_answers')} ${t('ask_of',{n:A.total})}</div></div>
  <div style="flex:1;min-width:200px"><div class="prog ${A.running?'run':''}"><i class="r" style="width:${pct}%;${A.running?'':'background:var(--ok)'}"></i></div><div class="muted" style="margin-top:6px">${A.running?t('ask_run'):t('ask_done',{s:A.ms})} · ${t('ask_rows',{n:R?R.rows.length:0})}</div></div></div>`;
 let body='';
 if(R&&R.rows.length){
  body=`<div class="tbl-wrap" style="max-height:460px;overflow:auto"><table><thead><tr>${R.cols.map(c=>`<th>${sLabel(c)}</th>`).join('')}<th style="text-align:right">${t('col_count')}</th></tr></thead><tbody>
  ${R.rows.slice(0,300).map(r=>`<tr>${r.vals.map(v=>`<td>${esc(v)}</td>`).join('')}<td style="text-align:right"><div class="row" style="justify-content:flex-end;gap:8px;flex-wrap:nowrap"><div class="bar" style="width:90px"><i style="width:${(r.count/R.rows[0].count*100).toFixed(0)}%"></i></div><b class="num">${r.count}</b></div></td></tr>`).join('')}
  </tbody></table></div>`;
  if(!A.running) body+=`<div class="row"><input class="input" id="grp-name" placeholder="${t('ask_grp_ph')}" style="flex:1;min-width:180px"><button class="btn" data-act="savegrp">${t('ask_save')}</button><button class="btn pri" data-act="askact"><svg><use href="#i-bolt"/></svg>${t('ask_deploy')}</button><button class="btn" data-act="askcsv"><svg><use href="#i-copy"/></svg>${t('ask_copy')}</button></div>`;
 } else if(!A.running) body=`<div class="empty">${t('ask_none')}</div>`;
 box.innerHTML=head+body;
}
VIEWS.ask=()=>{
 const A=U.ask;
 const sensorChips=Object.keys(SENSORS).map(k=>`<button class="chip ${A.sensors.includes(k)?'on':''}" data-act="sensor" data-v="${k}">${sLabel(k)}</button>`).join('');
 const frows=A.filters.map((f,i)=>`<div class="row" style="gap:8px">
   <select class="input" data-fi="${i}" data-fk="s" aria-label="${t('ask_get')}">${Object.keys(SENSORS).map(k=>`<option value="${k}" ${f.s===k?'selected':''}>${sLabel(k)}</option>`).join('')}</select>
   <select class="input" data-fi="${i}" data-fk="op" aria-label="op">${OPS.map(o=>`<option value="${o}" ${f.op===o?'selected':''}>${t('op_'+o)}</option>`).join('')}</select>
   <input class="input" data-fi="${i}" data-fk="v" value="${esc(f.v)}" style="flex:1;min-width:140px" aria-label="valor">
   <button class="x" data-act="delf" data-i="${i}" aria-label="remover"><svg><use href="#i-x"/></svg></button></div>`).join('');
 return `
 <form class="console" id="ask-form"><svg><use href="#i-ask"/></svg><input id="ask-text" value="${esc(A.text)}" placeholder="${t('ask_ph')}" autocomplete="off" aria-label="${t('ask_go')}"><button class="btn pri" type="submit"><svg><use href="#i-bolt"/></svg>${t('ask_go')}</button></form>
 <div class="row" style="gap:10px"><span class="muted" style="font-weight:600">${t('ask_presets')}:</span><div class="chips">${PRESETS.map((p,i)=>`<button class="chip" data-act="preset" data-i="${i}">${t(p.k)}</button>`).join('')}</div></div>
 <div class="card"><h3>${t('ask_builder')}</h3>
  <div class="stack" style="gap:14px"><div class="row" style="gap:10px;align-items:flex-start"><b style="min-width:70px;padding-top:9px">${t('ask_get')}</b><div class="chips" style="flex:1">${sensorChips}</div></div>
  <div class="row" style="gap:10px;align-items:flex-start"><b style="min-width:70px;padding-top:12px">${t('ask_from')}</b><div class="stack" style="gap:10px;flex:1">${frows||`<span class="muted" style="padding-top:12px">${t('ask_any')}</span>`}<div><button class="btn sm" data-act="addf">+ ${t('ask_addf')}</button> <button class="btn sm pri" data-act="askrun">${t('ask_go')}</button></div></div></div></div>
 </div>
 <div class="card"><div id="ask-interp" style="margin-bottom:14px"></div><div id="ask-res" class="stack" style="gap:16px"></div></div>`;
};
