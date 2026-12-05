
/* ===================== GUIA "AMBIENTE REAL" POR MÓDULO ===================== */
const REAL_ENV={
 dashboard:{pt:['Instale o agente osquery em cada máquina (MSI no Windows, .deb/.rpm no Linux, .pkg no macOS).','Suba um servidor Fleet (open source, licença MIT). Para testar: fleetctl preview (precisa de Docker).','Inscreva os agentes no Fleet com o enroll secret gerado no painel.','Troque gerarDados() pela leitura da API do Fleet e converta cada host para o formato usado aqui.'],
  en:['Install the osquery agent on every machine (MSI on Windows, .deb/.rpm on Linux, .pkg on macOS).','Stand up a Fleet server (open source, MIT license). To try it: fleetctl preview (needs Docker).','Enroll the agents in Fleet with the enroll secret from the console.','Replace gerarDados() with Fleet API reads and map each host to the format used here.'],
  code:'# Lista de hosts (Fleet REST API)\ncurl -s -H "Authorization: Bearer $FLEET_TOKEN" \\\n  https://fleet.suaempresa.com.br/api/v1/fleet/hosts',where:'gerarDados()'},
 ask:{pt:['Cada sensor deste módulo corresponde a uma consulta SQL do osquery.','As perguntas vão ao vivo para os hosts online pelo Fleet (live query).','Os resultados voltam agrupados; salve-os como rótulo (label) para virar grupo dinâmico.'],
  en:['Each sensor in this module maps to an osquery SQL query.','Questions go live to online hosts through Fleet (live query).','Results come back grouped; save them as a label to make a dynamic group.'],
  code:"-- Windows: versão do Chrome\nSELECT name, version FROM programs WHERE name LIKE '%Chrome%';\n\n-- Ubuntu: versão do OpenSSL\nSELECT name, version FROM deb_packages WHERE name = 'openssl';\n\n-- Disco livre (GB) na raiz\nSELECT (blocks_available * blocks_size) / 1e9 AS gb_livre\nFROM mounts WHERE path = '/';",where:'SENSORS, runAsk()'},
 endpoints:{pt:['O inventário vem das tabelas osquery system_info, os_version, interface_addresses e logged_in_users.','Os grupos dinâmicos viram labels no Fleet (consulta SQL que define quem entra).','Os botões de ação chamam scripts no host (Fleet scripts, Ansible ou Intune).'],
  en:['Inventory comes from osquery tables system_info, os_version, interface_addresses and logged_in_users.','Dynamic groups become Fleet labels (an SQL query defines membership).','Action buttons call scripts on the host (Fleet scripts, Ansible or Intune).'],
  code:"SELECT hostname, cpu_brand, physical_memory, hardware_serial\nFROM system_info;",where:'GROUPS, openEp()'},
 discover:{pt:['Rode uma varredura de rede agendada (nmap) em cada sub-rede.','Compare os IPs/MACs encontrados com a lista de hosts do Fleet.','Para instalar o agente: GPO/PsExec ou Intune no Windows, Ansible no Linux, MDM no macOS.'],
  en:['Run a scheduled network sweep (nmap) on each subnet.','Compare discovered IPs/MACs with the Fleet host list.','To install the agent: GPO/PsExec or Intune on Windows, Ansible on Linux, MDM on macOS.'],
  code:'# Varredura sem portas (ping sweep)\nnmap -sn 10.10.0.0/24 -oG - | grep "Up"',where:'startScan()'},
 software:{pt:['Windows: winget com IDs homologados. Em contexto SYSTEM, chame o winget.exe pelo caminho completo.','Linux: apt/dnf via Ansible, em lotes, com relatório de sucesso e falha.','macOS: Homebrew ou pacotes .pkg pelo MDM.','Ligue createJob() ao executor e faça o ticker() ler o status real.'],
  en:['Windows: winget with approved IDs. Under SYSTEM, call winget.exe by its full path.','Linux: apt/dnf through Ansible, in batches, with success and failure report.','macOS: Homebrew or .pkg packages via MDM.','Wire createJob() to the executor and have ticker() read real status.'],
  code:'# Windows\nwinget upgrade --id Google.Chrome -e --silent --accept-package-agreements --accept-source-agreements\n\n# Linux (Ansible, grupo pdvs)\nansible pdvs -b -m apt -a "name=openssl state=latest update_cache=yes"',where:'CATALOG, createJob(), ticker()'},
 patch:{pt:['Windows: Windows Update for Business, WSUS ou módulo PSWindowsUpdate.','Ubuntu: apt via Ansible; RHEL: dnf upgrade --security.','Anel piloto primeiro; depois de validar, libere para o anel amplo na janela de manutenção.','Mantenha uma lista de exceções aprovada pela gestão.'],
  en:['Windows: Windows Update for Business, WSUS or the PSWindowsUpdate module.','Ubuntu: apt via Ansible; RHEL: dnf upgrade --security.','Pilot ring first; after validating, release to the broad ring in the maintenance window.','Keep an exception list approved by management.'],
  code:'# Windows (PSWindowsUpdate)\nInstall-WindowsUpdate -AcceptAll -IgnoreReboot\n\n# RHEL\nsudo dnf upgrade --security -y',where:'PATCHES, patchJob()'},
 vulns:{pt:['O Fleet cruza o inventário de software com a base NVD e lista CVEs por host.','Alternativas: Wazuh (detector de vulnerabilidades) ou OSV-Scanner.','As checagens CIS viram políticas osquery: a consulta retorna linha = conforme.','O botão Corrigir agora abre a ação de atualização do software afetado.'],
  en:['Fleet matches the software inventory against NVD and lists CVEs per host.','Alternatives: Wazuh (vulnerability detector) or OSV-Scanner.','CIS checks become osquery policies: the query returns a row = compliant.','The Fix now button opens the update action for the affected software.'],
  code:"-- Política: SMBv1 desativado (Windows)\nSELECT 1 FROM registry\nWHERE path = 'HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters\\SMB1'\n  AND data = 0;",where:'VULNS, CIS_BASE'}
};
['software','patch','vulns'].forEach(k=>{
 REAL_ENV[k].pt.unshift('Kit de scripts reais: em cada ação, o botão "Script real" entrega os comandos, a lista de alvos e os scripts (Windows, Linux, macOS e Ansible). Tudo simula por padrão e grava rollback antes de alterar.');
 REAL_ENV[k].en.unshift('Real script kit: on every action, the "Real script" button gives you the commands, target list and scripts (Windows, Linux, macOS and Ansible). Everything simulates by default and writes a rollback before changing.');
});
function openReal(){
 const r=REAL_ENV[U.view]||REAL_ENV.dashboard; U.drawer='real';
 $('#d-title').textContent=t('real_title');
 $('#d-body').innerHTML=`<p style="margin:0">${t('real_intro')}</p><ol class="steps">${L(r).map(s=>`<li>${esc(s)}</li>`).join('')}</ol><pre class="code">${esc(r.code)}</pre><div class="summary"><b>${t('real_where')}</b><span class="mono">${esc(r.where)}</span></div>`;
 openDrawer();
}

/* ===================== PAINÉIS ===================== */
function openDrawer(){$('#drawer').classList.add('on');$('#scrim').classList.add('on');}
function openModal(){$('#modal').classList.add('on');$('#scrim').classList.add('on');}
function closeAll(){['#drawer','#modal','#scrim'].forEach(s=>$(s).classList.remove('on'));U.drawer=null;$('#side').classList.remove('open');}
async function copyText(txt){try{await navigator.clipboard.writeText(txt);toast(t('t_copied'),'ok');}catch(e){toast(t('t_copyfail'),'bad');}}

/* ===================== EVENTOS ===================== */
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]'); if(!b) return; const a=b.dataset.act, id=b.dataset.id;
 if(lgClick(a,b)) return;
 if(!can(a)){audit('blocked',a,tt('Ação negada pelo nível em endpoints','Action denied by endpoint level'),false); toast(t('rb_deny'),'bad'); return;}
 if(uxClick(a,b)) return;
 if(dbClick(a,b)) return;
 if(mClick(a,b)) return;
 switch(a){
  case 'go': if(!viewAllowed(b.dataset.v)){audit('blocked','view:'+b.dataset.v,'',false); toast(t('rb_deny'),'bad'); break;} U.view=b.dataset.v; try{location.hash=U.view;}catch(e){} closeAll(); render(); break;
  case 'soon': toast(t('t_soon')); break;
  case 'locked': audit('blocked','view:'+b.dataset.v,tt('Módulo fora do perfil','Module outside profile'),false); toast(t('rb_deny'),'bad'); break;
  case 'menu': $('#side').classList.toggle('open'); $('#scrim').classList.toggle('on',$('#side').classList.contains('open')); break;
  case 'lang': S.lang=b.dataset.v; save(); render(true); if(U.drawer==='profile') openProfile(); break;
  case 'reset': audit('endpoint','reset',tt('Demo restaurada (inventário, ações e grupos)','Demo reset (inventory, actions and groups)')); try{localStorage.removeItem(APP.storeKey);}catch(e){} {const l=S.lang; S=gerarDados(); S.lang=l;} U.sel=[]; U.ask.res=null; closeAll(); render(); toast(t('t_reset'),'ok'); break;
  case 'close': closeAll(); break;
  case 'jobs': U.drawer='jobs'; $('#d-title').textContent=t('c_jobs'); $('#d-body').innerHTML=`<div class="card"><div class="jobs-live">${jobsHTML()}</div></div>`; openDrawer(); break;
  case 'realenv': openReal(); break;
  case 'ep': openEp(id); break;
  case 'dtab': U.drawerTab=b.dataset.v; openEp(id); break;
  case 'ep-updall': {const e=epById(id); createJob({type:'updall',ids:[id],label:both('j_updall')}); closeAll(); break;}
  case 'ep-patch': {const e=epById(id); if(!e.missing.length){toast(t('no_items'));break;} createJob({type:'patchall',ids:[id],label:both('j_patchall')}); closeAll(); break;}
  case 'ep-simple': createJob({type:b.dataset.k,ids:[id],label:both(b.dataset.k==='reboot'?'j_reboot':'j_inv')}); closeAll(); break;
  case 'epf': U.epFilter=b.dataset.v; render(true); break;
  case 'sensor': {const s=U.ask.sensors, v=b.dataset.v; U.ask.sensors=s.includes(v)?s.filter(x=>x!==v):s.concat(v); b.classList.toggle('on'); $('#ask-interp').innerHTML=askInterp(); break;}
  case 'addf': U.ask.filters.push({s:'os',op:'contains',v:'Windows'}); render(true); break;
  case 'delf': U.ask.filters.splice(+b.dataset.i,1); render(true); break;
  case 'preset': {const p=PRESETS[+b.dataset.i]; U.ask.sensors=p.s.slice(); U.ask.filters=p.f.map(x=>Object.assign({},x)); U.ask.text=t(p.k); render(true); runAsk(); break;}
  case 'askrun': runAsk(); break;
  case 'savegrp': {const n=($('#grp-name').value||'').trim()||('Grupo '+(S.groups.length+1)); const ids=[...new Set(U.ask.ids)]; S.groups.push({id:'G'+Date.now().toString(36),name:n,ids}); feed(both('t_grp',{g:n,n:ids.length})); toast(t('t_grp',{g:n,n:ids.length}),'ok'); save(); break;}
  case 'askact': U.sel=[...new Set(U.ask.ids)]; openWizard({target:'sel',action:'update',sw:(CATALOG.find(c=>U.ask.filters.some(f=>f.s==='app'&&c.name.toLowerCase().includes(String(f.v).toLowerCase())))||CATALOG[0]).id}); break;
  case 'askcsv': {const R=U.ask.res; if(!R) break; const csv=[R.cols.map(sLabel).concat(t('col_count')).join(';')].concat(R.rows.map(r=>r.vals.concat(r.count).map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';'))).join('\n'); copyText(csv); break;}
  case 'scan': startScan(); break;
  case 'agent': {const d=S.disc.find(x=>x.id===id); createJob({type:'agent',ids:[id],label:both('j_agent')}); render(true); break;}
  case 'ignore': S.disc=S.disc.filter(x=>x.id!==id); save(); render(true); break;
  case 'wz': openWizard({sw:b.dataset.sw,action:b.dataset.a}); break;
  case 'wzgo': wzGo(); break;
  case 'kit': {const j=S.jobs.find(x=>x.id===id); if(j){closeAll(); openKit(j);} break;}
  case 'kitwz': kitFromWizard(); break;
  case 'kittab': U.kit.tab=+b.dataset.v; drawKit(); break;
  case 'kitcopy': copyText(U.kit.plan[U.kit.tab].steps[+b.dataset.v][1]); break;
  case 'kitdl': kitDownload(U.kit.plan[U.kit.tab].files[+b.dataset.v]); break;
  case 'logout': logout(); break;
  case 'approve': {const j=S.jobs.find(x=>x.id===id); if(j&&j.state==='appr'){j.state=j.when==='window'?'sched':'run'; audit('approval','approve',j.label); feed(both('t_approved',{t:j.label})); toast(t('t_approved',{t:L(j.label)}),'ok'); save(); updateLive();} break;}
  case 'reject': {const j=S.jobs.find(x=>x.id===id); if(j&&j.state==='appr'){j.state='rej'; audit('approval','reject',j.label); feed(both('t_rejected',{t:j.label})); toast(t('t_rejected',{t:L(j.label)}),'bad'); save(); updateLive();} break;}
  case 'runnow': {const j=S.jobs.find(x=>x.id===id); if(j){j.state='run'; save(); updateLive();} break;}
  case 'retry': {const j=S.jobs.find(x=>x.id===id); if(j){j.ids.forEach(i=>{if(j.st[i]==='fail'){j.st[i]='pend';j.fail--;}}); j.state='run'; save(); updateLive();} break;}
  case 'ppilot': patchJob(id,'pilot'); break;
  case 'pall': patchJob(id,'all'); break;
  case 'unexc': {const e=epById(id); e.exc=false; save(); render(true); break;}
  case 'vusev': U.vuSev=b.dataset.v; render(true); break;
  case 'vsee': {const v=VULNS.find(x=>x.id===id); const aff=S.eps.filter(e=>e.sw[v.sw]!=null&&v.vers.includes(e.sw[v.sw])); U.drawer='vsee'; $('#d-title').textContent=v.id;
   $('#d-body').innerHTML=`<p style="margin:0">${esc(L(v.t))}</p><div class="tbl-wrap"><table><tbody>${aff.map(e=>`<tr class="click" data-act="ep" data-id="${e.id}"><td>${osTag(e)} <b>${esc(e.name)}</b></td><td class="mono">${SW[v.sw].versions[e.sw[v.sw]]}</td><td><span class="pill ${e.online?'p-ok':'p-off'}">${e.online?t('online'):t('offline')}</span></td></tr>`).join('')}</tbody></table></div><button class="btn pri" data-act="vfix" data-id="${v.id}">${t('vu_fix')}</button>`; openDrawer(); break;}
  case 'vfix': {const v=VULNS.find(x=>x.id===id); closeAll(); openWizard({sw:v.sw,action:'update',target:'all'}); break;}
  case 'cisfix': cisJob(id); render(true); break;
 }
});
document.addEventListener('change',ev=>{
 const el=ev.target;
 if(el.dataset.fi!=null){U.ask.filters[+el.dataset.fi][el.dataset.fk]=el.value; $('#ask-interp').innerHTML=askInterp(); return;}
 if(el.id==='ep-group'){U.epGroup=el.value; render(true); return;}
 if(el.id&&el.id.startsWith('wz-')){U.wz[el.id.slice(3)]=el.value; drawWizard(); return;}
});
document.addEventListener('input',ev=>{
 const el=ev.target;
 if(el.id==='ep-search'){U.epSearch=el.value; $('#ep-body').innerHTML=epRows(); $('#ep-count').textContent=t('ep_total',{n:epFiltered().length});}
 if(el.id==='sw-search'){U.swSearch=el.value; clearTimeout(window._sw); window._sw=setTimeout(()=>{render(true); const i=$('#sw-search'); if(i){i.focus(); i.setSelectionRange(i.value.length,i.value.length);}},250);}
 if(el.dataset&&el.dataset.fi!=null&&el.dataset.fk==='v'){U.ask.filters[+el.dataset.fi].v=el.value; $('#ask-interp').innerHTML=askInterp();}
});
document.addEventListener('submit',ev=>{
 if(ev.target.id==='ask-form'){ev.preventDefault(); const txt=$('#ask-text').value.trim(); U.ask.text=txt; if(txt){const p=parseQuestion(txt); U.ask.sensors=p.sensors; U.ask.filters=p.filters;} render(true); runAsk();}
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape') closeAll();});
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1); if(VIEWS[h]&&h!==U.view){if(!viewAllowed(h)){audit('blocked','view:'+h,'',false); toast(t('rb_deny'),'bad'); try{location.hash=U.view;}catch(e){} return;} U.view=h; render();}});

/* ===================== INÍCIO ===================== */
regRealEnvU(); regRealEnvD(); regRealEnvM();
S=load();
{const h=(location.hash||'').slice(1); if(VIEWS[h]) U.view=h;}
render();
initAuth();
setInterval(ticker,450);
setInterval(flicker,5000);
</script>
</body>
</html>
