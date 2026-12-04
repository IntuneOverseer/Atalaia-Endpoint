
/* ===================== KIT DE SCRIPTS REAIS (v0.1.1) =====================
   Cada ação do painel vira um pacote real por plataforma: comandos prontos, lista de alvos
   e os próprios scripts do kit (embutidos em KIT, gerado no build a partir de scripts/).
   Todos os scripts SIMULAM por padrão; só alteram com -Apply (Windows) ou --apply / apply=true.
   Para adaptar: edite scripts/catalog.json (IDs de pacote) e os scripts em scripts/<plataforma>/. */
Object.assign(I18N.pt,{
 kit_btn:'Script real', kit_title:'Script real · {l}', kit_note:'Tudo abaixo roda de verdade. Por padrão os scripts só SIMULAM e mostram o que fariam; para alterar é preciso -Apply (Windows) ou --apply / apply=true (Linux e macOS). Antes de alterar, cada script grava um manifesto de rollback.',
 kit_fict:'Os nomes de máquina e os IDs de patch/CVE deste painel são fictícios: troque pelos reais do seu ambiente antes de executar.',
 kit_files:'Arquivos para baixar', kit_steps:'Passo a passo', kit_hosts:'{n} máquinas', kit_dl:'Baixar', kit_copy:'Copiar', kit_none:'Esta ação não tem script real nesta plataforma.',
 kit_s_try:'1. Ensaiar em uma máquina (simulação, não altera nada)', kit_s_batch:'2. Ensaiar o lote inteiro (simulação)', kit_s_apply:'3. Executar de verdade (comece pelo grupo piloto)', kit_s_rb:'Rollback (desfaz usando o manifesto gravado)',
 kit_s_intune:'Distribuir pelo Intune ou Jamf (arquivo com parâmetros embutidos; troque APPLY=0 por APPLY=1 após o ensaio)', kit_s_ssh:'Alternativa por SSH a partir de um Mac/Linux administrativo',
 kit_where:'Onde rodar: {w}', kit_w_win:'estação administrativa Windows com PowerShell 5.1 ou 7, conta com admin nas máquinas-alvo (WinRM liberado ou PsExec no PATH).',
 kit_w_lnx:'servidor de automação com Ansible (ex.: AWX ou um Linux administrativo) com acesso SSH aos alvos.', kit_w_mac:'Intune/Jamf (recomendado) ou um Mac administrativo com SSH aos alvos. Requer Homebrew nos Macs.',
 kit_nopkg:'Sem pacote mapeado para {p} no catálogo (scripts/catalog.json).', kit_patch_win:'Patch do Windows via API nativa do Windows Update. Use PsExec: a API recusa sessões WinRM.',
 kit_mac_patch:'Para atualizar o macOS em frota, prefira a política de atualização do MDM; o script serve para casos pontuais.', kit_audit:'Somente auditoria nesta plataforma (correção manual documentada no script).',
 kit_kit:'Kit completo no repositório, pasta scripts/ (Windows, Linux, macOS e Ansible).'
});
Object.assign(I18N.en,{
 kit_btn:'Real script', kit_title:'Real script · {l}', kit_note:'Everything below runs for real. By default the scripts only SIMULATE and show what they would do; to change anything you need -Apply (Windows) or --apply / apply=true (Linux and macOS). Before changing, each script writes a rollback manifest.',
 kit_fict:'Machine names and patch/CVE IDs in this dashboard are fictitious: replace them with your real ones before running.',
 kit_files:'Files to download', kit_steps:'Step by step', kit_hosts:'{n} machines', kit_dl:'Download', kit_copy:'Copy', kit_none:'This action has no real script on this platform.',
 kit_s_try:'1. Rehearse on one machine (simulation, changes nothing)', kit_s_batch:'2. Rehearse the whole batch (simulation)', kit_s_apply:'3. Run for real (start with the pilot group)', kit_s_rb:'Rollback (undo using the recorded manifest)',
 kit_s_intune:'Deploy with Intune or Jamf (file with baked-in parameters; change APPLY=0 to APPLY=1 after the rehearsal)', kit_s_ssh:'Alternative over SSH from an admin Mac/Linux',
 kit_where:'Where to run: {w}', kit_w_win:'Windows admin workstation with PowerShell 5.1 or 7, account with admin rights on targets (WinRM open or PsExec in PATH).',
 kit_w_lnx:'automation server with Ansible (e.g. AWX or an admin Linux box) with SSH access to targets.', kit_w_mac:'Intune/Jamf (recommended) or an admin Mac with SSH to targets. Requires Homebrew on the Macs.',
 kit_nopkg:'No package mapped for {p} in the catalog (scripts/catalog.json).', kit_patch_win:'Windows patching through the native Windows Update API. Use PsExec: the API refuses WinRM sessions.',
 kit_mac_patch:'For fleet macOS updates prefer the MDM update policy; the script is for one-off cases.', kit_audit:'Audit only on this platform (manual fix documented in the script).',
 kit_kit:'Full kit in the repository, scripts/ folder (Windows, Linux, macOS and Ansible).'
});

const PKG = KIT_CATALOG;                          // scripts/catalog.json embutido no build
const KIT_SUPPORTED = ['sw','updall','patch','patchall','cis','inv'];
const qPS = s => "'" + String(s).replace(/'/g, "''") + "'";      // aspas simples do PowerShell
const qSH = s => "'" + String(s).replace(/'/g, "'\\''") + "'";   // aspas simples do bash

function kitFile(path, rename){ return {name: rename || path.split('/').pop(), content: KIT[path] || ''}; }

/* Monta o plano real de uma ação (job do painel ou rascunho do assistente). */
function kitPlan(j){
 const eps = j.ids.map(epById).filter(Boolean);
 const groups = [];
 const by = {win:[], apt:[], dnf:[], mac:[]};
 eps.forEach(e => { const k = e.fam==='win' ? 'win' : e.fam==='mac' ? 'mac' : (e.os==='rhel' ? 'dnf' : 'apt'); by[k].push(e); });
 const tag = (j.id || 'rascunho').toLowerCase();
 const swIds = j.type==='sw' ? [j.sw] : j.type==='updall' ? [...new Set(eps.flatMap(e => Object.keys(e.sw)))] : [];
 const act = j.action || 'update';
 const Act = act[0].toUpperCase() + act.slice(1);

 if (by.win.length){
  const hosts = {name:`alvos-win-${tag}.txt`, content:'# Atalaia Endpoint · alvos Windows · ' + L(j.label) + '\n' + by.win.map(e => e.name).join('\n') + '\n'};
  const g = {k:'win', l:'Windows', n:by.win.length, where:t('kit_w_win'), notes:[], steps:[], files:[hosts]};
  const H = '.\\' + hosts.name;
  if (j.type==='sw' || j.type==='updall'){
   const ids = swIds.map(s => (PKG[s]||{}).winget).filter(Boolean);
   swIds.filter(s => !(PKG[s]||{}).winget).forEach(s => g.notes.push(t('kit_nopkg',{p:(SW[s]||{name:s}).name})));
   if (ids.length){
    const list = ids.map(qPS).join(', ');
    g.files.push(kitFile('windows/Atalaia-Software.ps1'), kitFile('windows/Invoke-AtalaiaRemote.ps1'));
    g.steps.push([t('kit_s_try'), ids.map(i => `.\\Atalaia-Software.ps1 -Action ${Act} -Id ${i}`).join('\n')]);
    g.steps.push([t('kit_s_batch'), `foreach ($id in ${list}) {\n  .\\Invoke-AtalaiaRemote.ps1 -HostsFile ${H} -Script .\\Atalaia-Software.ps1 -ScriptArgs @{ Action = '${Act}'; Id = $id }\n}`]);
    g.steps.push([t('kit_s_apply'), `foreach ($id in ${list}) {\n  .\\Invoke-AtalaiaRemote.ps1 -HostsFile ${H} -Script .\\Atalaia-Software.ps1 -ScriptArgs @{ Action = '${Act}'; Id = $id } -Apply\n}`]);
    g.steps.push([t('kit_s_rb'), `.\\Atalaia-Software.ps1 -Rollback C:\\ProgramData\\Atalaia\\Backup\\<data>-${ids[0]}.json -Apply`]);
   }
  } else if (j.type==='patch' || j.type==='patchall'){
   g.notes.push(t('kit_patch_win'));
   g.files.push(kitFile('windows/Atalaia-Patch.ps1'), kitFile('windows/Invoke-AtalaiaRemote.ps1'));
   const sel = j.type==='patch' ? `-KB ${String(j.patch).replace(/\D/g,'')}` : '-Security';
   const sa = j.type==='patch' ? `@{ KB = '${String(j.patch).replace(/\D/g,'')}'; NoReboot = $true }` : `@{ Security = $true; NoReboot = $true }`;
   g.steps.push([t('kit_s_try'), `.\\Atalaia-Patch.ps1 ${sel}`]);
   g.steps.push([t('kit_s_batch'), `.\\Invoke-AtalaiaRemote.ps1 -HostsFile ${H} -Script .\\Atalaia-Patch.ps1 -ScriptArgs ${sa} -Method PsExec`]);
   g.steps.push([t('kit_s_apply'), `.\\Invoke-AtalaiaRemote.ps1 -HostsFile ${H} -Script .\\Atalaia-Patch.ps1 -ScriptArgs ${sa} -Method PsExec -Apply`]);
   g.steps.push([t('kit_s_rb'), `.\\Atalaia-Patch.ps1 -Rollback C:\\ProgramData\\Atalaia\\Backup\\<data>-patch.json -Apply`]);
  } else if (j.type==='cis'){
   const map = {fw:'fw', smb1:'smb1', pwd:'pwd', enc:'enc', upd:'upd'}; const c = map[j.cis];
   if (c){
    if (c==='enc'||c==='upd') g.notes.push(t('kit_audit'));
    g.files.push(kitFile('windows/Atalaia-CIS.ps1'), kitFile('windows/Invoke-AtalaiaRemote.ps1'));
    g.steps.push([t('kit_s_try'), `.\\Atalaia-CIS.ps1 -Check ${c}`]);
    g.steps.push([t('kit_s_batch'), `.\\Invoke-AtalaiaRemote.ps1 -HostsFile ${H} -Script .\\Atalaia-CIS.ps1 -ScriptArgs @{ Check = '${c}' }`]);
    g.steps.push([t('kit_s_apply'), `.\\Invoke-AtalaiaRemote.ps1 -HostsFile ${H} -Script .\\Atalaia-CIS.ps1 -ScriptArgs @{ Check = '${c}' } -Apply`]);
    g.steps.push([t('kit_s_rb'), `.\\Atalaia-CIS.ps1 -Rollback C:\\ProgramData\\Atalaia\\Backup\\<data>-cis.json -Apply`]);
   }
  } else if (j.type==='inv'){
   g.files.push(kitFile('windows/Atalaia-Inventory.ps1'), kitFile('windows/Invoke-AtalaiaRemote.ps1'));
   g.steps.push([t('kit_s_try'), `.\\Atalaia-Inventory.ps1 -OutFile .\\$env:COMPUTERNAME.json`]);
   g.steps.push([t('kit_s_batch'), `.\\Invoke-AtalaiaRemote.ps1 -HostsFile ${H} -Script .\\Atalaia-Inventory.ps1`]);
  }
  groups.push(g);
 }

 ['apt','dnf'].forEach(pm => {
  if (!by[pm].length) return;
  const label = pm==='apt' ? 'Linux · Ubuntu/Debian (apt)' : 'Linux · RHEL (dnf)';
  const ini = {name:`alvos-linux-${pm}-${tag}.ini`, content:'# Atalaia Endpoint · alvos Linux · ' + L(j.label) + '\n[atalaia_alvos]\n' + by[pm].map(e => `${e.name.toLowerCase()} ansible_host=${e.ip}`).join('\n') + '\n\n[atalaia_alvos:vars]\nansible_become=true\n'};
  const g = {k:pm, l:label, n:by[pm].length, where:t('kit_w_lnx'), notes:[], steps:[], files:[ini]};
  const I = ini.name;
  const pb = (file, ev) => `ansible-playbook -i ${I} ${file} -e "script_dir=. ${ev}"`;
  if (j.type==='sw' || j.type==='updall'){
   const pk = swIds.map(s => (PKG[s]||{})[pm]).filter(Boolean).join(' ');
   swIds.filter(s => !(PKG[s]||{})[pm]).forEach(s => g.notes.push(t('kit_nopkg',{p:(SW[s]||{name:s}).name})));
   if (pk){
    g.files.push(kitFile('linux/atalaia-software.sh'), kitFile('ansible/software.yml'));
    g.steps.push([t('kit_s_try'), `sudo ./atalaia-software.sh --action ${act} --pkgs ${qSH(pk)}`]);
    g.steps.push([t('kit_s_batch'), pb('software.yml', `action=${act} pkgs='${pk}'`)]);
    g.steps.push([t('kit_s_apply'), pb('software.yml', `action=${act} pkgs='${pk}' apply=true`) + ` --limit '${by[pm][0].name.toLowerCase()}'   # piloto\n` + pb('software.yml', `action=${act} pkgs='${pk}' apply=true`)]);
    g.steps.push([t('kit_s_rb'), `sudo ./atalaia-software.sh --rollback /var/lib/atalaia/backup/<data>-software.manifest --apply`]);
   }
  } else if (j.type==='patch' || j.type==='patchall'){
   const adv = (j.type==='patch' && pm==='dnf') ? ` advisory=${j.patch}` : '';
   const loc = (j.type==='patch' && pm==='dnf') ? `--advisory ${j.patch}` : '--security';
   g.files.push(kitFile('linux/atalaia-patch.sh'), kitFile('ansible/patch.yml'));
   g.steps.push([t('kit_s_try'), `sudo ./atalaia-patch.sh ${loc}`]);
   g.steps.push([t('kit_s_batch'), pb('patch.yml', adv.trim())]);
   g.steps.push([t('kit_s_apply'), pb('patch.yml', (adv + ' apply=true lote=10%').trim())]);
   g.steps.push([t('kit_s_rb'), `sudo ./atalaia-patch.sh --rollback /var/lib/atalaia/backup/<data>-patch.manifest --apply`]);
  } else if (j.type==='cis'){
   const map = {ssh:'ssh', pwd:'pwd', enc:'enc', upd:'upd', fw:'fw'}; const c = map[j.cis];
   if (c){
    if (['enc','upd','fw'].includes(c)) g.notes.push(t('kit_audit'));
    g.files.push(kitFile('linux/atalaia-cis.sh'), kitFile('ansible/cis.yml'));
    g.steps.push([t('kit_s_try'), `sudo ./atalaia-cis.sh --check ${c}`]);
    g.steps.push([t('kit_s_batch'), pb('cis.yml', `checks=${c}`)]);
    g.steps.push([t('kit_s_apply'), pb('cis.yml', `checks=${c} apply=true`)]);
    g.steps.push([t('kit_s_rb'), `sudo ./atalaia-cis.sh --rollback /var/lib/atalaia/backup/<data>-cis --apply`]);
   }
  } else if (j.type==='inv'){
   g.files.push(kitFile('linux/atalaia-inventory.sh'));
   g.steps.push([t('kit_s_try'), `./atalaia-inventory.sh --out "$(hostname).json"`]);
   g.steps.push([t('kit_s_batch'), `ansible -i ${I} atalaia_alvos -m ansible.builtin.script -a "atalaia-inventory.sh"`]);
  }
  groups.push(g);
 });

 if (by.mac.length){
  const hosts = {name:`alvos-mac-${tag}.txt`, content:by.mac.map(e => e.name).join('\n') + '\n'};
  const g = {k:'mac', l:'macOS', n:by.mac.length, where:t('kit_w_mac'), notes:[], steps:[], files:[hosts]};
  const ssh = (file, args) => `while read -r h; do\n  ssh -n "$h" true && ssh "$h" "sudo bash -s -- ${args}" < ${file}\ndone < ${hosts.name}`;
  if (j.type==='sw' || j.type==='updall'){
   const casks = swIds.map(s => (PKG[s]||{}).brew).filter(Boolean);
   swIds.filter(s => !(PKG[s]||{}).brew).forEach(s => g.notes.push(t('kit_nopkg',{p:(SW[s]||{name:s}).name})));
   if (casks.length){
    g.files.push(kitFile('macos/atalaia-software.sh'));
    casks.forEach(c => {
     const baked = (KIT['macos/atalaia-software.sh']||'').replace('ACTION=""; CASK=""; APPLY=0; ROLLBACK=""', `ACTION=${qSH(act)}; CASK=${qSH(c)}; APPLY=0; ROLLBACK=""   # parametros embutidos pelo painel (APPLY=1 executa)`);
     g.files.push({name:`atalaia-intune-${act}-${c.replace(/[^a-z0-9.-]/gi,'_')}.sh`, content:baked});
    });
    g.steps.push([t('kit_s_try'), casks.map(c => `sudo ./atalaia-software.sh --action ${act} --cask ${c}`).join('\n')]);
    g.steps.push([t('kit_s_intune'), casks.map(c => `atalaia-intune-${act}-${c.replace(/[^a-z0-9.-]/gi,'_')}.sh`).join('\n')]);
    g.steps.push([t('kit_s_ssh'), casks.map(c => ssh('atalaia-software.sh', `--action ${act} --cask ${c} --apply`)).join('\n')]);
   }
  } else if (j.type==='patch' || j.type==='patchall'){
   g.notes.push(t('kit_mac_patch'));
   g.files.push(kitFile('macos/atalaia-patch.sh'));
   g.steps.push([t('kit_s_try'), `sudo ./atalaia-patch.sh`]);
   g.steps.push([t('kit_s_ssh'), ssh('atalaia-patch.sh', '--apply')]);
  } else if (j.type==='inv' || j.type==='cis'){
   if (j.type==='cis') g.notes.push(t('kit_audit'));
   g.files.push(kitFile('macos/atalaia-inventory.sh'));
   g.steps.push([t('kit_s_try'), `./atalaia-inventory.sh`]);
   g.steps.push([t('kit_s_ssh'), ssh('atalaia-inventory.sh', '')]);
  }
  groups.push(g);
 }
 return groups;
}

function openKit(j){
 U.kit = {plan:kitPlan(j), label:L(j.label), tab:0};
 drawKit(); openModal();
}
function drawKit(){
 const K = U.kit, g = K.plan[K.tab];
 $('#m-title').textContent = t('kit_title',{l:K.label});
 const tabs = K.plan.map((p,i) => `<button class="chip ${i===K.tab?'on':''}" data-act="kittab" data-v="${i}">${esc(p.l)} · ${p.n}</button>`).join('');
 const body = !g ? `<div class="empty">${t('kit_none')}</div>` : `
  <div class="muted" style="font-size:14px">${t('kit_where',{w:g.where})}</div>
  ${g.notes.map(n => `<div class="summary" style="background:#fff8e6;border-color:#f5d88a">${esc(n)}</div>`).join('')}
  ${g.steps.length ? `<h3 style="margin:6px 0 0">${t('kit_steps')}</h3>` + g.steps.map((s,i) => `<div class="stack" style="gap:6px"><div class="row" style="justify-content:space-between;gap:10px"><b style="font-size:14px;flex:1;min-width:0">${esc(s[0])}</b><button class="btn sm" data-act="kitcopy" data-v="${i}"><svg><use href="#i-copy"/></svg>${t('kit_copy')}</button></div><pre class="code" style="white-space:pre-wrap;word-break:break-word">${esc(s[1])}</pre></div>`).join('') : `<div class="empty">${t('kit_none')}</div>`}
  <h3 style="margin:6px 0 0">${t('kit_files')}</h3>
  <div class="row" style="gap:8px">${g.files.map((f,i) => `<button class="btn sm" data-act="kitdl" data-v="${i}">⬇ ${esc(f.name)}</button>`).join('')}</div>`;
 $('#m-body').innerHTML = `
  <div class="summary"><b>${t('kit_note')}</b><span class="muted">${t('kit_fict')}</span></div>
  <div class="chips">${tabs}</div>
  ${body}
  <div class="muted" style="font-size:13px">${t('kit_kit')}</div>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">${t('wz_cancel')}</button></div>`;
}
/* Download: no visualizador de artefatos usa a capacidade "downloads"; aberto como arquivo local
   ou no GitHub Pages usa um link Blob comum. */
let KIT_DL = null;
try { if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { KIT_DL = d; }).catch(() => {}); } catch (e) {}
async function kitDownload(f){
 const text = f.content.replace(/\r?\n/g, /\.(ps1|txt)$/i.test(f.name) ? '\r\n' : '\n');
 if (KIT_DL){
  try { await KIT_DL.save({filename:f.name, data:text}); toast(f.name, 'ok'); } catch (e) { toast(t('t_copyfail'), 'bad'); }
  return;
 }
 try{
  const blob = new Blob([text], {type:'text/plain;charset=utf-8'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast(f.name, 'ok');
 }catch(e){ toast(t('t_copyfail'), 'bad'); }
}
/* Rascunho do assistente (sem criar a ação) para gerar o script antes de executar. */
function kitFromWizard(){
 const W = U.wz, c = wzCompute(), s = SW[W.sw];
 const key = W.action==='update' ? 'j_update' : W.action==='install' ? 'j_install' : 'j_remove';
 openKit({type:'sw', sw:W.sw, action:W.action, ids:c.ids, label:both(key,{s:s.name})});
}
