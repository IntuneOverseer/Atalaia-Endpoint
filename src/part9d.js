
/* ===================== BANCO DE DADOS (v0.2.0) =====================
   SQLite de verdade rodando no navegador (sql.js 1.17.0, licença MIT, WebAssembly embutido no HTML).
   O banco nasce a partir do inventário fictício na primeira abertura e depois vive sozinho:
   alterações no banco NÃO mudam as telas de endpoints (são cópias separadas, como um banco de relatórios).
   Persistência: localStorage (chave atalaia.db.v020). Desfazer: cópia do banco antes de cada alteração (até 5, só nesta aba).
   Permissão por usuário (nível "Banco"): query = SELECT · data = INSERT/UPDATE/DELETE · struct = ALTER/CREATE/DROP.
   AMBIENTE REAL: veja docs/banco-de-dados.md (PostgreSQL/SQL Server com papéis e um agente de acesso). */
const DB_KEY='atalaia.db.v020';
let SQLM=null, DB=null, DB_ERR=null, DB_LOADING=false;
U.db={tab:'tables',table:'maquinas',page:0,sql:'SELECT site, COUNT(*) AS maquinas, SUM(online) AS online\nFROM maquinas\nGROUP BY site\nORDER BY maquinas DESC\nLIMIT 10;',res:null,undo:[],assist:'',plan:null,schemaT:''};
const DB_LV_N={none:0,query:1,data:2,struct:3};
function dbLv(){const u=me(); return u?u.db:'struct';}
function dbCan(need){return DB_LV_N[dbLv()]>=DB_LV_N[need];}

function b64ToBytes(b){const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u;}
function bytesToB64(u){let s=''; for(let i=0;i<u.length;i+=0x8000) s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return btoa(s);}

async function dbInit(){
 if(DB||DB_LOADING) return; DB_LOADING=true;
 try{
  SQLM=await initSqlJs({wasmBinary:b64ToBytes(SQL_WASM_B64)});
  let saved=null; try{saved=localStorage.getItem(DB_KEY);}catch(e){}
  if(saved){try{DB=new SQLM.Database(b64ToBytes(saved)); DB.exec('SELECT 1 FROM sqlite_master LIMIT 1');}catch(e){DB=null;}}
  if(!DB){DB=new SQLM.Database(); dbSeed(DB); dbSave(true);}
  else if(!DB.exec("SELECT 1 FROM sqlite_master WHERE type='table' AND name='alertas'").length){dbSeedMods(DB); dbSave(true);} /* banco da v0.2.0: acrescenta as tabelas novas */
 }catch(e){DB_ERR=String(e&&e.message||e);}
 DB_LOADING=false; if(U.view==='db') render(true);
}
let dbSaveT; function dbSave(now){clearTimeout(dbSaveT); const go=()=>{try{localStorage.setItem(DB_KEY,bytesToB64(DB.export()));}catch(e){toast(tt('O banco não coube no armazenamento do navegador; as alterações valem só até fechar a aba.','The database did not fit in browser storage; changes last only until you close the tab.'),'bad');}}; if(now) go(); else dbSaveT=setTimeout(go,300);}

/* ---------- carga inicial com dados fictícios ---------- */
const STORE_CITY=['São Paulo/SP','Campinas/SP','Santos/SP','Sorocaba/SP','Guarulhos/SP','Osasco/SP','Ribeirão Preto/SP','São José dos Campos/SP','Jundiaí/SP','Curitiba/PR','Belo Horizonte/MG','Rio de Janeiro/RJ','Niterói/RJ'];
function dbSeed(db){
 const r=rng(20261205), pick=a=>a[Math.floor(r()*a.length)];
 db.exec(`
 CREATE TABLE lojas(codigo TEXT PRIMARY KEY, nome TEXT NOT NULL, cidade TEXT, gerente TEXT, aberta_desde TEXT);
 CREATE TABLE maquinas(id TEXT PRIMARY KEY, nome TEXT NOT NULL, so TEXT, familia TEXT, site TEXT REFERENCES lojas(codigo), tipo TEXT, usuario TEXT, online INTEGER, ip TEXT, mac TEXT, cpu TEXT, modelo TEXT, serial TEXT, ram_gb INTEGER, disco_gb INTEGER, livre_gb INTEGER, agente TEXT, ultimo_contato TEXT);
 CREATE TABLE software_instalado(id INTEGER PRIMARY KEY, maquina_id TEXT REFERENCES maquinas(id), software TEXT, fabricante TEXT, versao TEXT, atualizado INTEGER);
 CREATE TABLE patches(id TEXT PRIMARY KEY, so TEXT, severidade TEXT, reinicia INTEGER, publicado TEXT, titulo TEXT);
 CREATE TABLE patches_pendentes(maquina_id TEXT REFERENCES maquinas(id), patch_id TEXT REFERENCES patches(id), PRIMARY KEY(maquina_id,patch_id));
 CREATE TABLE vulnerabilidades(id TEXT PRIMARY KEY, software TEXT, cvss REAL, explorada INTEGER, descricao TEXT, corrigida_na TEXT);
 CREATE TABLE chamados(id INTEGER PRIMARY KEY, aberto_em TEXT, loja TEXT REFERENCES lojas(codigo), maquina_id TEXT, categoria TEXT, prioridade TEXT, status TEXT, responsavel TEXT, descricao TEXT);`);
 db.exec('BEGIN');
 const ins=(sql,rows)=>{const st=db.prepare(sql); rows.forEach(x=>st.run(x)); st.free();};
 const sites=[...new Set(S.eps.map(e=>e.site))].sort();
 ins('INSERT INTO lojas VALUES (?,?,?,?,?)',sites.map(c=>[c,SITES[c]||('Loja '+c.slice(1)),c==='MTZ'?'São Paulo/SP':c==='CDC'?'Cajamar/SP':c==='CDR'?'Duque de Caxias/RJ':pick(STORE_CITY),pick(FIRST)+' '+pick(LAST),(2008+Math.floor(r()*17))+'-'+String(1+Math.floor(r()*12)).padStart(2,'0')+'-01']));
 const iso=ts=>new Date(ts).toISOString().slice(0,19).replace('T',' ');
 ins('INSERT INTO maquinas VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',S.eps.map(e=>[e.id,e.name,OS_NAMES[e.os]||e.os,e.fam,e.site,e.kind,e.user,e.online?1:0,e.ip,e.mac,e.cpu,e.model,e.serial,e.ram,e.disk,e.free,e.agent,iso(e.seen)]));
 const swRows=[]; S.eps.forEach(e=>Object.entries(e.sw).forEach(([k,v])=>{const c=SW[k]; if(c) swRows.push([null,e.id,c.name,c.vendor,c.versions[v],v===0?1:0]);}));
 ins('INSERT INTO software_instalado VALUES (?,?,?,?,?,?)',swRows);
 ins('INSERT INTO patches VALUES (?,?,?,?,?,?)',PATCHES.map(p=>[p.id,OS_NAMES[p.os],p.sev,p.reboot?1:0,p.date,p.t.pt]));
 const pp=[]; S.eps.forEach(e=>e.missing.forEach(m=>pp.push([e.id,m]))); ins('INSERT INTO patches_pendentes VALUES (?,?)',pp);
 ins('INSERT INTO vulnerabilidades VALUES (?,?,?,?,?,?)',VULNS.map(v=>[v.id,SW[v.sw].name,v.cvss,v.kev?1:0,v.t.pt,SW[v.sw].versions[0]]));
 const cats=[['Impressora','Impressora não imprime cupom'],['Rede','Sem acesso ao sistema da loja'],['PDV','PDV travando ao finalizar venda'],['Software','Chrome pedindo atualização'],['Acesso','Usuário bloqueado no Windows'],['Hardware','Leitor de código de barras sem resposta'],['PDV','Gaveta não abre após venda'],['Rede','Lentidão no Wi-Fi da loja']];
 const st=['Aberto','Aberto','Em andamento','Aguardando loja','Fechado','Fechado','Fechado'], pr=['Baixa','Média','Média','Alta','Crítica'], who=['Equipe N1','Equipe N2','Infraestrutura','Rafael Lima','Carlos Souza'];
 const lojas=sites.filter(s=>s.startsWith('L')), now=Date.now(), ch=[];
 for(let i=1;i<=80;i++){const lj=pick(lojas), ms=S.eps.filter(e=>e.site===lj), m=pick(ms.length?ms:S.eps), c=pick(cats); ch.push([1000+i,iso(now-Math.floor(r()*45*864e5)),lj,m.id,c[0],pick(pr),pick(st),pick(who),c[1]]);}
 ins('INSERT INTO chamados VALUES (?,?,?,?,?,?,?,?,?)',ch);
 db.exec('COMMIT');
 dbSeedMods(db); /* v0.3.0: tabelas dos módulos novos */
}

/* ---------- classificação de comandos por nível ---------- */
function sqlStrip(sql){return sql.replace(/--[^\n]*/g,' ').replace(/\/\*[\s\S]*?\*\//g,' ').replace(/'(?:[^']|'')*'/g,"''").replace(/"(?:[^"]|"")*"/g,'""');}
function sqlSplit(sql){ /* separa por ; fora de aspas e comentários */
 const out=[]; let cur='', q=null;
 for(let i=0;i<sql.length;i++){const c=sql[i], n=sql[i+1];
  if(!q&&c==='-'&&n==='-'){const j=sql.indexOf('\n',i); const e=j<0?sql.length:j; cur+=sql.slice(i,e); i=e-1; continue;}
  if(!q&&c==='/'&&n==='*'){const j=sql.indexOf('*/',i+2); const e=j<0?sql.length:j+2; cur+=sql.slice(i,e); i=e-1; continue;}
  if(q){cur+=c; if(c===q){if(n===q){cur+=n;i++;} else q=null;} continue;}
  if(c==="'"||c==='"'){q=c; cur+=c; continue;}
  if(c===';'){if(sqlStrip(cur).trim()) out.push(cur.trim()); cur=''; continue;}
  cur+=c;}
 if(sqlStrip(cur).trim()) out.push(cur.trim()); return out;
}
/* devolve o nível necessário: query | data | struct | deny */
function sqlNeed(stmt){
 const s=sqlStrip(stmt).trim().toLowerCase(), k=(s.match(/^[a-z]+/)||[''])[0];
 if(['attach','detach','vacuum','reindex','begin','commit','rollback','savepoint','release','end'].includes(k)) return 'deny';
 if(k==='pragma') return /^pragma\s+(table_info|table_xinfo|index_list|index_info|foreign_key_list)\s*\(/.test(s)?'query':'deny';
 if(k==='select'||k==='explain'||k==='values') return 'query';
 if(k==='with') return /\b(insert|update|delete|replace)\b/.test(s)?'data':'query';
 if(['insert','update','delete','replace'].includes(k)) return 'data';
 if(['create','alter','drop'].includes(k)) return 'struct';
 return 'deny';
}
const NEED_TXT={query:{pt:'Consulta',en:'Query'},data:{pt:'Dados',en:'Data'},struct:{pt:'Estrutura',en:'Structure'},deny:{pt:'Não permitido nesta tela',en:'Not allowed here'}};
function sqlPlan(sql){const st=sqlSplit(sql); const needs=st.map(sqlNeed); const order=['query','data','struct'];
 const need=needs.includes('deny')?'deny':needs.reduce((a,b)=>order.indexOf(b)>order.indexOf(a)?b:a,'query'); return {st,needs,need};}

/* ---------- execução com permissão, desfazer e auditoria ---------- */
function snapshot(label){U.db.undo.push({label,ts:Date.now(),bytes:DB.export()}); if(U.db.undo.length>5) U.db.undo.shift();}
function runSQL(sql,source,opts){
 opts=opts||{}; if(!DB) return {ok:false,error:'DB'};
 const plan=sqlPlan(sql); if(!plan.st.length) return {ok:false,error:tt('Nada para executar.','Nothing to run.')};
 if(plan.need==='deny'){audit('blocked','sql-deny',`${source}: ${sql}`,false); return {ok:false,error:tt('Comando não permitido nesta tela (ATTACH, transações manuais e PRAGMA de alteração ficam bloqueados).','Command not allowed here (ATTACH, manual transactions and writing PRAGMAs are blocked).')};}
 if(!dbCan(plan.need)){audit('blocked','sql-level',`${tt('Precisa','Needs')} ${plan.need} · ${tt('tem','has')} ${dbLv()} · ${sql}`,false); return {ok:false,error:tt(`Seu nível no banco (${L(LV_TXT.db[dbLv()])}) não permite este comando. Ele precisa do nível ${L(NEED_TXT[plan.need])}.`,`Your database level (${L(LV_TXT.db[dbLv()])}) does not allow this command. It needs the ${L(NEED_TXT[plan.need])} level.`)};}
 const write=plan.need!=='query', t0=performance.now();
 if(write) snapshot(opts.label||sql.slice(0,80));
 try{
  /* defesa extra: para consultas o SQLite fica em modo somente leitura */
  DB.exec(`PRAGMA query_only=${write?0:1}`);
  let res=[], changed=0;
  if(write){DB.exec('SAVEPOINT atalaia'); try{plan.st.forEach(s=>{const r=DB.exec(s); changed+=DB.getRowsModified(); if(r.length) res=r;}); DB.exec('RELEASE atalaia');}catch(e){DB.exec('ROLLBACK TO atalaia'); DB.exec('RELEASE atalaia'); throw e;}}
  else plan.st.forEach(s=>{const r=DB.exec(s); if(r.length) res=r;});
  DB.exec('PRAGMA query_only=0');
  const ms=Math.round(performance.now()-t0), last=res[res.length-1];
  audit('sql',plan.need,`${source}: ${sql}${write?` · ${changed} ${tt('linha(s) alterada(s)','row(s) changed')}`:` · ${last?last.values.length:0} ${tt('linha(s)','row(s)')}`}`);
  if(write) dbSave();
  return {ok:true,need:plan.need,cols:last?last.columns:[],rows:last?last.values:[],changed,ms,write};
 }catch(e){
  try{DB.exec('PRAGMA query_only=0');}catch(_){}
  if(write) U.db.undo.pop();
  const msg=String(e&&e.message||e); audit('sql',plan.need,`${source}: ${sql} · ${tt('erro','error')}: ${msg}`,false);
  return {ok:false,error:msg};
 }
}
function dbUndo(){
 const s=U.db.undo.pop(); if(!s) return toast(tt('Não há alteração para desfazer nesta aba.','No change to undo in this tab.'));
 if(!dbCan('data')) return toast(t('rb_deny'),'bad');
 DB.close(); DB=new SQLM.Database(s.bytes); dbSave(true);
 audit('sql','undo',tt('Desfeito: ','Undone: ')+s.label); toast(tt('Última alteração desfeita.','Last change undone.'),'ok'); render(true);
}
function q1(sql,p){const st=DB.prepare(sql); if(p) st.bind(p); const out=[]; while(st.step()) out.push(st.get()); st.free(); return out;}
function qi(n){return '"'+String(n).replace(/"/g,'""')+'"';}
function dbTables(){return q1("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map(r=>r[0]);}
function dbCols(tb){return q1(`PRAGMA table_info(${qi(tb)})`).map(r=>({cid:r[0],name:r[1],type:r[2]||'',notnull:!!r[3],dflt:r[4],pk:r[5]}));}
function dbCount(tb){return q1(`SELECT COUNT(*) FROM ${qi(tb)}`)[0][0];}
function sqlLit(v,type){if(v===''||v==null) return 'NULL'; if(/INT|REAL|NUM/i.test(type)&&/^-?\d+(\.\d+)?$/.test(String(v).trim())) return String(v).trim(); return "'"+String(v).replace(/'/g,"''")+"'";}

/* ---------- tela ---------- */
VIEWS.db=()=>{
 if(DB_ERR) return `<div class="card"><h3>${tt('O banco não carregou','The database did not load')}</h3><p>${esc(DB_ERR)}</p><p class="muted">${tt('Use um navegador atual (Chrome, Edge, Firefox ou Safari) com WebAssembly ativo.','Use a current browser (Chrome, Edge, Firefox or Safari) with WebAssembly on.')}</p></div>`;
 if(!DB){dbInit(); return `<div class="card"><div class="empty">${tt('Carregando o SQLite no navegador…','Loading SQLite in the browser…')}</div></div>`;}
 const tabs=[['tables',tt('Tabelas','Tables')],['sql',tt('Consulta SQL','SQL query')],['struct',tt('Estrutura','Structure')],['assist',tt('Assistente (sem IA)','Assistant (no AI)')]];
 const lv=dbLv(), tbs=dbTables(); if(!tbs.includes(U.db.table)) U.db.table=tbs[0]||'';
 const u=U.db.undo[U.db.undo.length-1];
 return `
 <div class="db-top card">
  <div class="db-lv"><span class="k">${tt('Seu nível no banco','Your database level')}</span><b>${esc(L(LV_TXT.db[lv]))}</b><small>${esc(L(LV_HELP.db[lv]))}</small></div>
  <div class="db-meta"><span>SQLite ${esc(DB_VER())}</span><span>${tbs.length} ${tt('tabelas','tables')}</span><span>${tt('dados fictícios','fictitious data')}</span></div>
  <div class="row"><button class="btn sm" data-act="dbundo" ${u&&dbCan('data')?'':'disabled'} title="${u?esc(u.label):''}"><svg><use href="#i-reset"/></svg>${tt('Desfazer última alteração','Undo last change')}${U.db.undo.length?` (${U.db.undo.length})`:''}</button>${dbCan('struct')?`<button class="btn sm danger" data-act="dbreseed">${tt('Recriar banco','Rebuild database')}</button>`:''}<button class="btn sm" data-act="dbfile"><svg><use href="#i-copy"/></svg>${tt('Baixar .sqlite','Download .sqlite')}</button></div>
 </div>
 <div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button class="tab ${U.db.tab===k?'on':''}" role="tab" aria-selected="${U.db.tab===k}" data-act="dbtab" data-v="${k}">${l}</button>`).join('')}</div>
 ${U.db.tab==='tables'?dbTablesHTML(tbs):U.db.tab==='sql'?dbSqlHTML():U.db.tab==='struct'?dbStructHTML(tbs):dbAssistHTML()}`;
};
function DB_VER(){try{return q1('SELECT sqlite_version()')[0][0];}catch(e){return '';}}
function tblList(tbs,act){return `<div class="tbl-list">${tbs.map(tb=>`<button class="tl ${U.db.table===tb?'on':''}" data-act="${act}" data-v="${esc(tb)}"><svg><use href="#i-db"/></svg><span><b>${esc(tb)}</b><small>${dbCount(tb)} ${tt('linhas','rows')} · ${dbCols(tb).length} ${tt('colunas','columns')}</small></span></button>`).join('')}</div>`;}
const PAGE=50;
function dbTablesHTML(tbs){
 const tb=U.db.table; if(!tb) return `<div class="card"><div class="empty">${tt('Nenhuma tabela.','No tables.')}</div></div>`;
 const cols=dbCols(tb), n=dbCount(tb), pages=Math.max(1,Math.ceil(n/PAGE)); U.db.page=Math.min(U.db.page,pages-1);
 const rows=q1(`SELECT rowid, * FROM ${qi(tb)} LIMIT ${PAGE} OFFSET ${U.db.page*PAGE}`);
 const canD=dbCan('data');
 return `<div class="db-split">${tblList(tbs,'dbtbl')}
 <div class="card" style="min-width:0"><h3><svg width="22" height="22"><use href="#i-db"/></svg>${esc(tb)} <small>${n} ${tt('linhas','rows')}</small></h3>
  <div class="row" style="margin-bottom:12px">${canD?`<button class="btn sm pri" data-act="dbrownew"><svg><use href="#i-bolt"/></svg>${tt('Nova linha','New row')}</button>`:`<span class="pill p-off">${tt('Somente leitura no seu nível','Read-only at your level')}</span>`}
   <button class="btn sm" data-act="dbtosql">${tt('Abrir no console SQL','Open in SQL console')}</button>
   <span class="muted" style="margin-left:auto">${tt('Página','Page')} ${U.db.page+1} / ${pages}</span><button class="btn sm" data-act="dbpg" data-v="-1" ${U.db.page?'':'disabled'} aria-label="${tt('Página anterior','Previous page')}">‹</button><button class="btn sm" data-act="dbpg" data-v="1" ${U.db.page<pages-1?'':'disabled'} aria-label="${tt('Próxima página','Next page')}">›</button></div>
  <div class="tbl-wrap db-grid"><table><thead><tr>${cols.map(c=>`<th title="${esc(c.type)}">${esc(c.name)}${c.pk?' <span class="pill">PK</span>':''}<small>${esc(c.type||'—')}</small></th>`).join('')}${canD?'<th></th>':''}</tr></thead><tbody>
  ${rows.map(r=>`<tr>${r.slice(1).map(v=>`<td>${v==null?'<span class="muted">NULL</span>':esc(v)}</td>`).join('')}${canD?`<td style="white-space:nowrap"><button class="btn sm" data-act="dbrowed" data-id="${r[0]}">${tt('Editar','Edit')}</button> <button class="btn sm danger" data-act="dbrowdel" data-id="${r[0]}">${tt('Excluir','Delete')}</button></td>`:''}</tr>`).join('')||`<tr><td colspan="${cols.length+1}"><div class="empty">${tt('Tabela vazia.','Empty table.')}</div></td></tr>`}
  </tbody></table></div></div></div>`;
}
function rowForm(tb,rid){
 const cols=dbCols(tb), row=rid!=null?q1(`SELECT * FROM ${qi(tb)} WHERE rowid=?`,[+rid])[0]:null;
 $('#modal').innerHTML=`<h2 style="margin:0 0 12px">${rid!=null?tt('Editar linha','Edit row'):tt('Nova linha','New row')} · ${esc(tb)}</h2>
 <div class="form-g">${cols.map((c,i)=>`<label>${esc(c.name)} <small class="muted">${esc(c.type||'')}${c.pk?' · '+tt('chave','key'):''}${c.notnull?' · '+tt('obrigatório','required'):''}</small><input class="input" data-rc="${i}" value="${row&&row[i]!=null?esc(row[i]):''}" ${row&&c.pk?'readonly':''} placeholder="${c.pk&&/INT/i.test(c.type)&&!row?tt('automático se vazio','automatic if empty'):''}"></label>`).join('')}</div>
 <p class="muted" style="margin:10px 0 0">${tt('Campo vazio grava NULL.','An empty field stores NULL.')}</p>
 <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-act="close">${tt('Cancelar','Cancel')}</button><button class="btn pri" data-act="dbrowsave" data-id="${rid==null?'':rid}">${tt('Revisar e gravar','Review and save')}</button></div>`;
 openModal();
}
function rowSave(rid){
 const tb=U.db.table, cols=dbCols(tb), vals=[...document.querySelectorAll('[data-rc]')].map(i=>i.value);
 let sql;
 if(rid){const set=cols.map((c,i)=>c.pk?null:`${qi(c.name)} = ${sqlLit(vals[i],c.type)}`).filter(Boolean); sql=`UPDATE ${qi(tb)} SET ${set.join(', ')} WHERE rowid = ${+rid};`;}
 else {const use=cols.map((c,i)=>({c,v:vals[i]})).filter(x=>!(x.c.pk&&/INT/i.test(x.c.type)&&x.v==='')); sql=`INSERT INTO ${qi(tb)} (${use.map(x=>qi(x.c.name)).join(', ')}) VALUES (${use.map(x=>sqlLit(x.v,x.c.type)).join(', ')});`;}
 closeAll(); confirmRun(sql,'tabela',rid?tt('Gravar alteração?','Save change?'):tt('Inserir linha?','Insert row?'));
}
function confirmRun(sql,source,title,danger,word){
 const plan=sqlPlan(sql);
 openConfirm(title||tt('Executar comando?','Run command?'),tt(`Nível necessário: ${L(NEED_TXT[plan.need])}. Antes de alterar, o sistema guarda uma cópia do banco para você poder desfazer.`,`Required level: ${L(NEED_TXT[plan.need])}. Before changing, the system keeps a copy of the database so you can undo.`),sql,()=>{
  const r=runSQL(sql,source); if(r.ok){toast(r.write?tt(`Feito: ${r.changed} linha(s) alterada(s).`,`Done: ${r.changed} row(s) changed.`):tt('Consulta executada.','Query executed.'),'ok'); if(source!=='console'){U.db.res=null;} else U.db.res=r;} else {toast(r.error,'bad'); if(source==='console') U.db.res=r;} render(true);},danger,word);
}

function dbSqlHTML(){
 const r=U.db.res, hist=sqlHist();
 return `<div class="card"><h3>${tt('Console SQL','SQL console')} <small>${tt('Ctrl+Enter executa','Ctrl+Enter runs')}</small></h3>
  <textarea class="input sql-ed" id="db-sql" spellcheck="false" aria-label="SQL">${esc(U.db.sql)}</textarea>
  <div class="row" style="margin-top:10px"><button class="btn pri" data-act="dbrun"><svg><use href="#i-bolt"/></svg>${tt('Executar','Run')}</button><span class="pill p-off" id="db-need">${esc(needLabel(U.db.sql))}</span>
   ${r&&r.ok&&r.rows.length?`<button class="btn sm" data-act="dbcsv"><svg><use href="#i-copy"/></svg>${tt('Exportar CSV','Export CSV')}</button>`:''}</div>
  <p class="muted" style="margin:10px 0 0">${tt('Comandos que alteram dados ou estrutura pedem confirmação e podem ser desfeitos. Para quem só tem Consulta, o SQLite roda em modo somente leitura (PRAGMA query_only).','Commands that change data or structure ask for confirmation and can be undone. For Query-only users SQLite runs read-only (PRAGMA query_only).')}</p></div>
 ${r?`<div class="card">${r.ok?`<h3>${tt('Resultado','Result')} <small>${r.write?`${r.changed} ${tt('linha(s) alterada(s)','row(s) changed')}`:`${r.rows.length} ${tt('linha(s)','row(s)')}`} · ${r.ms} ms</small></h3>
  ${r.cols.length?`<div class="tbl-wrap db-grid"><table><thead><tr>${r.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.rows.slice(0,500).map(x=>`<tr>${x.map(v=>`<td>${v==null?'<span class="muted">NULL</span>':esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${r.rows.length>500?`<p class="muted">${tt('Mostrando 500 linhas; o CSV leva todas.','Showing 500 rows; the CSV has all.')}</p>`:''}`:`<div class="empty">${tt('Comando executado sem linhas de retorno.','Command ran with no rows returned.')}</div>`}`
  :`<h3 style="color:var(--crit)">${tt('Não executado','Not executed')}</h3><pre class="code">${esc(r.error)}</pre>`}</div>`:''}
 <div class="card"><h3>${tt('Histórico (seu usuário)','History (your user)')}</h3>${hist.length?`<div class="hist">${hist.map((h,i)=>`<button class="hist-i" data-act="dbhist" data-v="${i}"><span class="mono">${esc(h.sql.length>160?h.sql.slice(0,160)+'…':h.sql)}</span><small>${fmtTs(h.ts)}${h.ok?'':' · '+tt('erro/negado','error/denied')}</small></button>`).join('')}</div>`:`<div class="empty">${tt('Nenhum comando ainda.','No commands yet.')}</div>`}</div>`;
}
function needLabel(sql){const p=sqlPlan(sql); return p.st.length?tt('Nível necessário: ','Required level: ')+L(NEED_TXT[p.need]):tt('Digite um comando','Type a command');}
const HIST_KEY=()=>'atalaia.sqlhist.'+(SESSION?SESSION.role:'-');
function sqlHist(){try{return JSON.parse(localStorage.getItem(HIST_KEY())||'[]');}catch(e){return [];}}
function pushHist(sql,ok){const h=sqlHist().filter(x=>x.sql!==sql); h.unshift({sql,ok,ts:Date.now()}); try{localStorage.setItem(HIST_KEY(),JSON.stringify(h.slice(0,30)));}catch(e){}}
function consoleRun(){
 const sql=($('#db-sql')||{}).value||U.db.sql; U.db.sql=sql; const p=sqlPlan(sql);
 if(!p.st.length) return toast(tt('Digite um comando SQL.','Type an SQL command.'));
 if(p.need!=='query'&&p.need!=='deny'&&dbCan(p.need)){pushHist(sql,true); return confirmRun(sql,'console',tt('Este comando altera o banco','This command changes the database'),p.need==='struct'||/\bdelete\b|\bdrop\b/i.test(sqlStrip(sql)));}
 const r=runSQL(sql,'console'); pushHist(sql,r.ok); U.db.res=r; render(true);
}

function dbStructHTML(tbs){
 const tb=U.db.table, cols=tb?dbCols(tb):[], canS=dbCan('struct');
 const ddl=tb?(q1("SELECT sql FROM sqlite_master WHERE name=?",[tb])[0]||[''])[0]:'';
 return `<div class="db-split">${tblList(tbs,'dbtbl')}
 <div class="stack" style="min-width:0">
  <div class="card"><h3>${esc(tb)} <small>${tt('colunas','columns')}</small></h3>
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th>${tt('Coluna','Column')}</th><th>${tt('Tipo','Type')}</th><th>${tt('Obrigatória','Required')}</th><th>${tt('Padrão','Default')}</th><th>${tt('Chave','Key')}</th>${canS?'<th></th>':''}</tr></thead><tbody>
   ${cols.map(c=>`<tr><td>${c.cid}</td><td class="mono"><b>${esc(c.name)}</b></td><td class="mono">${esc(c.type||'—')}</td><td>${c.notnull?tt('sim','yes'):tt('não','no')}</td><td class="mono">${c.dflt==null?'—':esc(c.dflt)}</td><td>${c.pk?'🔑':''}</td>${canS?`<td style="white-space:nowrap"><button class="btn sm" data-act="dbcolren" data-v="${esc(c.name)}">${tt('Renomear','Rename')}</button> ${c.pk?'':`<button class="btn sm danger" data-act="dbcoldrop" data-v="${esc(c.name)}">${tt('Remover','Drop')}</button>`}</td>`:''}</tr>`).join('')}
   </tbody></table></div>
   <p class="muted" style="margin:12px 0 6px">${tt('Comando que criou a tabela:','Command that created the table:')}</p><pre class="code">${esc(ddl)}</pre></div>
  ${canS?`<div class="grid g-2">
   <div class="card"><h3>${tt('Adicionar coluna','Add column')}</h3><div class="form-g">
    <label>${tt('Nome','Name')}<input class="input" id="st-cn" placeholder="observacao"></label>
    <label>${tt('Tipo','Type')}<select class="input" id="st-ct"><option>TEXT</option><option>INTEGER</option><option>REAL</option><option>NUMERIC</option></select></label>
    <label>${tt('Valor padrão (opcional)','Default value (optional)')}<input class="input" id="st-cd"></label></div>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="dbcoladd">${tt('Revisar','Review')}</button></div></div>
   <div class="card"><h3>${tt('Tabela','Table')}</h3><div class="form-g">
    <label>${tt('Renomear tabela para','Rename table to')}<input class="input" id="st-tn" placeholder="${esc(tb)}_novo"></label></div>
    <div class="row" style="margin-top:12px"><button class="btn" data-act="dbtblren">${tt('Revisar renomear','Review rename')}</button><button class="btn danger" data-act="dbtbldrop">${tt('Excluir tabela','Drop table')}</button></div></div>
   <div class="card"><h3>${tt('Criar tabela','Create table')}</h3><div class="form-g">
    <label>${tt('Nome da tabela','Table name')}<input class="input" id="st-nt" placeholder="inventario_extra"></label>
    <label>${tt('Colunas (uma por linha: nome TIPO)','Columns (one per line: name TYPE)')}<textarea class="input" id="st-nc" rows="4">id INTEGER PRIMARY KEY
descricao TEXT NOT NULL
criado_em TEXT</textarea></label></div>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="dbtblnew">${tt('Revisar','Review')}</button></div></div>
  </div>`:`<div class="card"><span class="pill p-off">${tt('Alterar estrutura exige o nível Estrutura.','Changing structure needs the Structure level.')}</span></div>`}
 </div></div>`;
}
const ID_RE=/^[A-Za-z_][A-Za-z0-9_]{0,40}$/;
function badId(n){if(!ID_RE.test(n)){toast(tt('Nome inválido: use letras, números e _ (começando por letra), até 41 caracteres.','Invalid name: use letters, digits and _ (starting with a letter), up to 41 characters.'),'bad'); return true;} return false;}

function dbAssistHTML(){
 const p=U.db.plan;
 const ex=tt(['quantas máquinas estão offline','máquinas da loja L0105','chrome desatualizado','vulnerabilidades críticas','chamados abertos por loja','top 5 lojas com mais chamados','máquinas com disco livre abaixo de 30','patches pendentes por máquina','colunas da tabela chamados','fechar chamado 1005','apagar chamados fechados','adicionar coluna observacao na tabela lojas'],
  ['how many machines are offline','machines in store L0105','outdated chrome','critical vulnerabilities','open tickets by store','top 5 stores with most tickets','machines with free disk below 30','pending patches by machine','columns of table chamados','close ticket 1005','delete closed tickets','add column observacao to table lojas']);
 return `<div class="card"><h3>${tt('Assistente do banco','Database assistant')} <span class="pill p-med">${tt('por regras · sem IA','rule-based · no AI')}</span></h3>
  <p style="margin:0 0 12px">${tt('Escreva o que você quer em português ou inglês. O assistente procura frases conhecidas, mostra o SQL e só executa depois que você confirmar. Ele respeita o seu nível no banco.','Write what you want in Portuguese or English. The assistant looks for known phrases, shows the SQL and only runs it after you confirm. It respects your database level.')}</p>
  <form id="db-as-form" class="console"><svg width="24" height="24"><use href="#i-ask"/></svg><input id="db-as" value="${esc(U.db.assist)}" placeholder="${esc(ex[0])}" aria-label="${tt('Pedido ao assistente','Request to the assistant')}"><button class="btn pri" type="submit">${tt('Montar SQL','Build SQL')}</button></form>
  <div class="row" style="margin-top:12px">${ex.map(e=>`<button class="chip" data-act="dbex" data-v="${esc(e)}">${esc(e)}</button>`).join('')}</div></div>
 ${p?`<div class="card">${p.sql?`<h3>${tt('SQL montado','SQL built')} <small>${esc(p.rule)}</small></h3><pre class="code">${esc(p.sql)}</pre>
  <div class="row" style="margin-top:12px"><span class="pill ${dbCan(sqlPlan(p.sql).need)?'p-ok':'p-crit'}">${esc(needLabel(p.sql))}${dbCan(sqlPlan(p.sql).need)?'':' · '+tt('seu nível não permite','your level does not allow it')}</span>
  <button class="btn pri" data-act="dbasrun">${tt('Executar','Run')}</button><button class="btn" data-act="dbasopen">${tt('Abrir no console','Open in console')}</button></div>`
  :`<h3>${tt('Não entendi esse pedido','I did not understand that request')}</h3><p class="muted" style="margin:0">${tt('O assistente não usa IA: ele só reconhece as frases dos exemplos e variações próximas. Tente um dos botões acima ou escreva o SQL no console.','The assistant does not use AI: it only recognizes the example phrases and close variations. Try one of the buttons above or write SQL in the console.')}</p>`}</div>`:''}
 ${U.db.res&&U.db.tab==='assist'?dbResHTML(U.db.res):''}`;
}
function dbResHTML(r){return `<div class="card">${r.ok?`<h3>${tt('Resultado','Result')} <small>${r.write?`${r.changed} ${tt('linha(s) alterada(s)','row(s) changed')}`:`${r.rows.length} ${tt('linha(s)','row(s)')}`}</small></h3>${r.cols.length?`<div class="tbl-wrap db-grid"><table><thead><tr>${r.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.rows.slice(0,200).map(x=>`<tr>${x.map(v=>`<td>${v==null?'NULL':esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}`:`<pre class="code">${esc(r.error)}</pre>`}</div>`;}
/* regras do assistente: [regex, função que devolve SQL, descrição] — sem IA, só reconhecimento de padrões */
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();}
const AS_RULES=[
 [/(quant|how many).*(maquina|machine).*(offline|desligad)/,()=>"SELECT COUNT(*) AS maquinas_offline FROM maquinas WHERE online = 0;",'contar offline'],
 [/(quant|how many).*(maquina|machine).*online/,()=>"SELECT COUNT(*) AS maquinas_online FROM maquinas WHERE online = 1;",'contar online'],
 [/(maquina|machine).*(loja|store|site) ?(l\d{4}|mtz|cdc|cdr)/,m=>`SELECT nome, so, tipo, online, ip, usuario\nFROM maquinas\nWHERE site = '${m[3].toUpperCase()}'\nORDER BY nome;`,'máquinas por loja'],
 [/(maquina|machine).*(windows|linux|mac)/,m=>`SELECT nome, so, site, online\nFROM maquinas\nWHERE familia = '${{windows:'win',linux:'linux',mac:'mac'}[m[2]]}'\nORDER BY nome;`,'máquinas por sistema'],
 [/(disco|disk).*(abaixo|menor|below|under|less).*?(\d+)/,m=>`SELECT nome, site, disco_gb, livre_gb\nFROM maquinas\nWHERE livre_gb < ${+m[3]}\nORDER BY livre_gb;`,'disco livre baixo'],
 [/(chrome|firefox|acrobat|7-?zip|java|zoom|vlc|notepad|anydesk|openssl|openssh|sudo|curl).*(desatualiz|outdated|old)|(desatualiz|outdated).*(chrome|firefox|acrobat|7-?zip|java|zoom|vlc|notepad|anydesk|openssl|openssh|sudo|curl)/,m=>{const k=(m[1]||m[4]).replace('-','').replace('7zip','7-Zip'); return `SELECT m.nome, m.site, s.software, s.versao\nFROM software_instalado s\nJOIN maquinas m ON m.id = s.maquina_id\nWHERE s.atualizado = 0 AND s.software LIKE '%${k==='7-Zip'?'7-Zip':k}%'\nORDER BY m.nome;`;},'software desatualizado'],
 [/(software).*(desatualiz|outdated)|(desatualiz|outdated).*software/,()=>"SELECT software, COUNT(*) AS maquinas_desatualizadas\nFROM software_instalado\nWHERE atualizado = 0\nGROUP BY software\nORDER BY maquinas_desatualizadas DESC;",'software desatualizado (resumo)'],
 [/vulnerab.*(critic|critical)|(critic|critical).*vulnerab/,()=>"SELECT id, software, cvss, explorada, descricao\nFROM vulnerabilidades\nWHERE cvss >= 9\nORDER BY cvss DESC;",'vulnerabilidades críticas'],
 [/vulnerab/,()=>"SELECT id, software, cvss, explorada, corrigida_na\nFROM vulnerabilidades\nORDER BY cvss DESC;",'vulnerabilidades'],
 [/top ?(\d+)? .*(loja|store).*(chamado|ticket)/,m=>`SELECT loja, COUNT(*) AS chamados\nFROM chamados\nGROUP BY loja\nORDER BY chamados DESC\nLIMIT ${+(m[1]||5)};`,'top lojas por chamados'],
 [/(chamado|ticket).*(abert|open).*(por loja|by store)/,()=>"SELECT loja, COUNT(*) AS abertos\nFROM chamados\nWHERE status <> 'Fechado'\nGROUP BY loja\nORDER BY abertos DESC;",'chamados abertos por loja'],
 [/(chamado|ticket).*(abert|open)/,()=>"SELECT id, aberto_em, loja, categoria, prioridade, status, descricao\nFROM chamados\nWHERE status <> 'Fechado'\nORDER BY aberto_em DESC;",'chamados abertos'],
 [/(chamado|ticket).*(critic|critical|alta|high)/,()=>"SELECT id, loja, categoria, prioridade, status, descricao\nFROM chamados\nWHERE prioridade IN ('Alta','Crítica') AND status <> 'Fechado';",'chamados prioritários'],
 [/patch.*(pendente|pending).*(maquina|machine)/,()=>"SELECT m.nome, COUNT(*) AS patches_pendentes\nFROM patches_pendentes p\nJOIN maquinas m ON m.id = p.maquina_id\nGROUP BY m.nome\nORDER BY patches_pendentes DESC\nLIMIT 50;",'patches pendentes por máquina'],
 [/patch.*(pendente|pending)/,()=>"SELECT patch_id, COUNT(*) AS maquinas\nFROM patches_pendentes\nGROUP BY patch_id\nORDER BY maquinas DESC;",'patches pendentes'],
 [/(lista|list|quais|which).*tabela|tables/,()=>"SELECT name AS tabela FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name;",'listar tabelas'],
 [/(coluna|column).*(tabela|table) ?([a-z_][a-z0-9_]*)/,m=>`PRAGMA table_info(${m[3]});`,'colunas da tabela'],
 [/(fechar|close).*(chamado|ticket) ?(\d+)/,m=>`UPDATE chamados SET status = 'Fechado' WHERE id = ${+m[3]};`,'fechar chamado'],
 [/(apagar|excluir|delete|remove).*(chamado|ticket).*(fechad|closed)/,()=>"DELETE FROM chamados WHERE status = 'Fechado';",'apagar chamados fechados'],
 [/(adicionar|add).*(coluna|column) ?([a-z_][a-z0-9_]*).*(tabela|table) ?([a-z_][a-z0-9_]*)/,m=>`ALTER TABLE ${m[5]} ADD COLUMN ${m[3]} TEXT;`,'adicionar coluna']
];
function assistPlan(txt){const n=norm(txt); for(const [re,fn,rule] of AS_RULES){const m=n.match(re); if(m) return {sql:fn(m),rule:tt('regra: ','rule: ')+rule};} return {sql:null};}

/* ---------- cliques do módulo ---------- */
function dbClick(a,b){
 if(!a.startsWith('db')) return false;
 if(!DB&&a!=='dbtab') return true;
 switch(a){
  case 'dbtab': U.db.tab=b.dataset.v; U.db.res=U.db.tab==='sql'?U.db.res:null; render(true); break;
  case 'dbtbl': U.db.table=b.dataset.v; U.db.page=0; render(true); break;
  case 'dbpg': U.db.page=Math.max(0,U.db.page+(+b.dataset.v)); render(true); break;
  case 'dbtosql': U.db.sql=`SELECT *\nFROM ${U.db.table}\nLIMIT 100;`; U.db.tab='sql'; U.db.res=null; render(true); break;
  case 'dbrownew': if(!dbCan('data')){audit('blocked','db-insert',U.db.table,false); toast(t('rb_deny'),'bad');} else rowForm(U.db.table,null); break;
  case 'dbrowed': if(!dbCan('data')){audit('blocked','db-update',U.db.table,false); toast(t('rb_deny'),'bad');} else rowForm(U.db.table,b.dataset.id); break;
  case 'dbrowsave': rowSave(b.dataset.id); break;
  case 'dbrowdel': if(!dbCan('data')){audit('blocked','db-delete',U.db.table,false); toast(t('rb_deny'),'bad');} else confirmRun(`DELETE FROM ${qi(U.db.table)} WHERE rowid = ${+b.dataset.id};`,'tabela',tt('Excluir esta linha?','Delete this row?'),true); break;
  case 'dbrun': consoleRun(); break;
  case 'dbhist': {const h=sqlHist()[+b.dataset.v]; if(h){U.db.sql=h.sql; render(true);} break;}
  case 'dbcsv': {const r=U.db.res; if(!r||!r.ok) break; const csv=[r.cols.map(csvCell).join(';')].concat(r.rows.map(x=>x.map(csvCell).join(';'))).join('\r\n'); downloadText(`atalaia-consulta-${stamp()}.csv`,csv); break;}
  case 'dbundo': dbUndo(); break;
  case 'dbfile': {const blob=new Blob([DB.export()],{type:'application/x-sqlite3'}); const l=document.createElement('a'); l.href=URL.createObjectURL(blob); l.download=`atalaia-demo-${stamp()}.sqlite`; document.body.appendChild(l); l.click(); setTimeout(()=>{URL.revokeObjectURL(l.href); l.remove();},500); audit('sql','export',tt('Banco baixado como arquivo .sqlite','Database downloaded as .sqlite file')); break;}
  case 'dbreseed': if(!dbCan('struct')) {toast(t('rb_deny'),'bad'); break;} openConfirm(tt('Recriar o banco?','Rebuild the database?'),tt('Apaga todas as tabelas e cria de novo a partir do inventário atual do simulador. Você ainda pode desfazer nesta aba.','Drops every table and creates them again from the simulator\'s current inventory. You can still undo in this tab.'),'',()=>{snapshot(tt('Recriar banco','Rebuild database')); DB.close(); DB=new SQLM.Database(); dbSeed(DB); dbSave(true); audit('sql','struct',tt('Banco recriado a partir do inventário','Database rebuilt from inventory')); U.db.res=null; toast(tt('Banco recriado.','Database rebuilt.'),'ok'); render(true);},true,'RECRIAR'); break;
  case 'dbcoladd': {const n=($('#st-cn').value||'').trim(), ty=$('#st-ct').value, d=($('#st-cd').value||'').trim(); if(badId(n)) break; confirmRun(`ALTER TABLE ${qi(U.db.table)} ADD COLUMN ${qi(n)} ${ty}${d?' DEFAULT '+sqlLit(d,ty):''};`,'estrutura',tt('Adicionar coluna?','Add column?')); break;}
  case 'dbcolren': {const o=b.dataset.v; $('#modal').innerHTML=`<h2 style="margin:0 0 12px">${tt('Renomear coluna','Rename column')} ${esc(o)}</h2><label class="form-g">${tt('Novo nome','New name')}<input class="input" id="cr-n" value="${esc(o)}"></label><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-act="close">${tt('Cancelar','Cancel')}</button><button class="btn pri" data-act="dbcolren2" data-v="${esc(o)}">${tt('Revisar','Review')}</button></div>`; openModal(); break;}
  case 'dbcolren2': {const n=($('#cr-n').value||'').trim(); if(badId(n)) break; closeAll(); confirmRun(`ALTER TABLE ${qi(U.db.table)} RENAME COLUMN ${qi(b.dataset.v)} TO ${qi(n)};`,'estrutura',tt('Renomear coluna?','Rename column?')); break;}
  case 'dbcoldrop': confirmRun(`ALTER TABLE ${qi(U.db.table)} DROP COLUMN ${qi(b.dataset.v)};`,'estrutura',tt('Remover coluna?','Drop column?'),true,b.dataset.v); break;
  case 'dbtblren': {const n=($('#st-tn').value||'').trim(); if(badId(n)) break; const o=U.db.table; confirmRun(`ALTER TABLE ${qi(o)} RENAME TO ${qi(n)};`,'estrutura',tt('Renomear tabela?','Rename table?')); U.db.table=n; break;}
  case 'dbtbldrop': confirmRun(`DROP TABLE ${qi(U.db.table)};`,'estrutura',tt('Excluir a tabela inteira?','Drop the whole table?'),true,U.db.table); break;
  case 'dbtblnew': {const n=($('#st-nt').value||'').trim(); if(badId(n)) break; const lines=($('#st-nc').value||'').split('\n').map(x=>x.trim()).filter(Boolean);
   if(!lines.length) {toast(tt('Informe pelo menos uma coluna.','Give at least one column.'),'bad'); break;}
   const ok=lines.every(l=>/^[A-Za-z_][A-Za-z0-9_]*(\s+(TEXT|INTEGER|REAL|NUMERIC|BLOB))?(\s+(PRIMARY KEY|NOT NULL|UNIQUE))*\s*$/i.test(l));
   if(!ok){toast(tt('Cada linha deve ser: nome TIPO [PRIMARY KEY | NOT NULL | UNIQUE]. Tipos: TEXT, INTEGER, REAL, NUMERIC, BLOB.','Each line must be: name TYPE [PRIMARY KEY | NOT NULL | UNIQUE]. Types: TEXT, INTEGER, REAL, NUMERIC, BLOB.'),'bad'); break;}
   confirmRun(`CREATE TABLE ${qi(n)} (\n  ${lines.join(',\n  ')}\n);`,'estrutura',tt('Criar tabela?','Create table?')); U.db.table=n; break;}
  case 'dbex': U.db.assist=b.dataset.v; U.db.plan=assistPlan(U.db.assist); U.db.res=null; render(true); break;
  case 'dbasopen': if(U.db.plan&&U.db.plan.sql){U.db.sql=U.db.plan.sql; U.db.tab='sql'; U.db.res=null; render(true);} break;
  case 'dbasrun': {const p=U.db.plan; if(!p||!p.sql) break; const need=sqlPlan(p.sql).need;
   if(need==='query'){U.db.res=runSQL(p.sql,'assistente'); render(true);} else if(!dbCan(need)){const r=runSQL(p.sql,'assistente'); toast(r.error,'bad'); render(true);} else confirmRun(p.sql,'assistente',tt('O assistente vai alterar o banco','The assistant will change the database'),need==='struct'||/^delete/i.test(p.sql));
   break;}
 }
 return true;
}
document.addEventListener('submit',ev=>{if(ev.target.id==='db-as-form'){ev.preventDefault(); U.db.assist=$('#db-as').value; U.db.plan=assistPlan(U.db.assist); U.db.res=null; render(true);}});
document.addEventListener('input',ev=>{if(ev.target.id==='db-sql'){U.db.sql=ev.target.value; const n=$('#db-need'); if(n) n.textContent=needLabel(U.db.sql);}});
document.addEventListener('keydown',ev=>{if(ev.target&&ev.target.id==='db-sql'&&ev.key==='Enter'&&(ev.ctrlKey||ev.metaKey)){ev.preventDefault(); consoleRun();}});

function regRealEnvD(){REAL_ENV.db={pt:['Troque o SQLite do navegador por um banco central (PostgreSQL ou SQL Server) que recebe o inventário do Fleet/osquery.','Cada nível vira um papel no banco: Consulta = só SELECT; Dados = SELECT, INSERT, UPDATE, DELETE; Estrutura = também ALTER/CREATE/DROP.','Um "agente de acesso" (serviço pequeno entre a tela e o banco) confere o grupo do usuário no token do Entra ID, escolhe o papel certo e grava cada comando na auditoria.','Faça backup antes de mudanças de estrutura e teste em homologação primeiro.'],
 en:['Replace the in-browser SQLite with a central database (PostgreSQL or SQL Server) fed by Fleet/osquery inventory.','Each level becomes a database role: Query = SELECT only; Data = SELECT, INSERT, UPDATE, DELETE; Structure = also ALTER/CREATE/DROP.','An "access agent" (small service between the screen and the database) checks the user\'s group in the Entra ID token, picks the right role and logs every command to the audit.','Back up before structure changes and test in staging first.'],
 code:"-- PostgreSQL: um papel por nível\nCREATE ROLE atalaia_consulta NOLOGIN;\nGRANT USAGE ON SCHEMA public TO atalaia_consulta;\nGRANT SELECT ON ALL TABLES IN SCHEMA public TO atalaia_consulta;\n\nCREATE ROLE atalaia_dados NOLOGIN IN ROLE atalaia_consulta;\nGRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO atalaia_dados;\n\nCREATE ROLE atalaia_estrutura NOLOGIN IN ROLE atalaia_dados;\nGRANT CREATE ON SCHEMA public TO atalaia_estrutura;",where:'runSQL(), sqlNeed(), dbSeed()'};}
