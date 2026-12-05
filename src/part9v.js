
/* ===================== AVATARES (v0.2.0) =====================
   10 avatares originais em SVG, desenhados para o Atalaia (clean-room, sem imagens de terceiros).
   Para criar um novo: adicione uma entrada em AVATARS com {pt,en,bg,draw}. draw() devolve o SVG interno (viewBox 0 0 64 64). */
const SKIN={a:'#f2c9a5',b:'#d9a27a',c:'#a8724f',d:'#7a4b31'};
function avEyes(y,c){c=c||'#1b2433'; return `<circle cx="26" cy="${y}" r="1.9" fill="${c}"/><circle cx="38" cy="${y}" r="1.9" fill="${c}"/>`;}
function avSmile(y,c){return `<path d="M27 ${y}q5 4 10 0" fill="none" stroke="${c||'#7a3b2e'}" stroke-width="1.8" stroke-linecap="round"/>`;}
function avBody(c,c2){return `<path d="M8 64c2-13 12-19 24-19s22 6 24 19z" fill="${c}"/>${c2?`<path d="M26 45l6 8 6-8" fill="${c2}"/>`:''}`;}
function avNeck(s){return `<rect x="27" y="36" width="10" height="10" rx="3" fill="${s}"/>`;}
const AVATARS={
 paladino:{pt:'Paladino',en:'Paladin',bg:'#1d4fa8',draw:()=>`
  <path d="M6 64c2-14 13-21 26-21s24 7 26 21z" fill="#b8c3d1" stroke="#7d8a9c" stroke-width="1.5"/>
  <path d="M29 48h6v14h-6zM24 53h16v5H24z" fill="#e3b341"/>
  <path d="M32 6c-2-5 7-7 13-4-5 1-8 4-10 9z" fill="#d6322f"/>
  <path d="M17 23c0-10 7-16 15-16s15 6 15 16v16c0 4-2 6-6 6H23c-4 0-6-2-6-6z" fill="#d5dde7" stroke="#7d8a9c" stroke-width="1.5"/>
  <path d="M32 8v8" stroke="#7d8a9c" stroke-width="1.5"/>
  <rect x="21" y="23" width="22" height="5" rx="2" fill="#1b2433"/><rect x="29.5" y="23" width="5" height="14" rx="2" fill="#1b2433"/>
  <circle cx="25.5" cy="25.5" r="1.4" fill="#8ff0ff"/><circle cx="38.5" cy="25.5" r="1.4" fill="#8ff0ff"/>
  <circle cx="21" cy="40" r="1.2" fill="#7d8a9c"/><circle cx="43" cy="40" r="1.2" fill="#7d8a9c"/>`},
 dba:{pt:'DBA de óculos',en:'DBA with glasses',bg:'#2f6f63',draw:()=>`
  <path d="M3 64c2-15 14-21 29-21s27 6 29 21z" fill="#4b5a6e"/>
  <g transform="translate(32 55)"><ellipse rx="6" ry="2" cy="-4" fill="#bfe3ff"/><path d="M-6-4v7c0 1.2 2.7 2 6 2s6-.8 6-2v-7" fill="#9fd3ff"/><ellipse rx="6" ry="2" cy="-0.5" fill="none" stroke="#5b8fb8" stroke-width=".8"/></g>
  <circle cx="32" cy="28" r="16" fill="${SKIN.a}"/>
  <path d="M16 27c0-10 7-16 16-16s16 6 16 16c-4-6-9-9-16-9s-12 3-16 9z" fill="#5a3b25"/>
  <circle cx="22" cy="35" r="3" fill="#f2a3a3" opacity=".55"/><circle cx="42" cy="35" r="3" fill="#f2a3a3" opacity=".55"/>
  <circle cx="25.5" cy="29" r="5" fill="#fff" opacity=".35" stroke="#1b2433" stroke-width="2"/><circle cx="38.5" cy="29" r="5" fill="#fff" opacity=".35" stroke="#1b2433" stroke-width="2"/><path d="M30.5 29h3" stroke="#1b2433" stroke-width="2"/>
  ${avEyes(29)}
  <path d="M27 37q5 4 10 0" fill="none" stroke="#7a3b2e" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M23 42q9 5 18 0" fill="none" stroke="#d9a27a" stroke-width="1.5" stroke-linecap="round"/>`},
 cacheado:{pt:'Cabelo cacheado',en:'Curly hair',bg:'#b0418a',draw:()=>{
  const curls=[[18,18],[24,11],[32,8],[40,11],[46,18],[49,26],[48,34],[15,26],[16,34],[44,41],[20,41]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#2b1a12"/>`).join('');
  return `${avBody('#f0b429','#c98a1b')}${curls}${avNeck(SKIN.c)}<ellipse cx="32" cy="27" rx="12" ry="14" fill="${SKIN.c}"/>
  <path d="M20 22c3-7 8-9 12-9s9 2 12 9c-4-3-8-4-12-4s-8 1-12 4z" fill="#2b1a12"/>
  ${avEyes(27)}<path d="M28 34q4 3 8 0" fill="#8a2c3b" stroke="#8a2c3b" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="20" cy="31" r="1.8" fill="#f5c84b"/><circle cx="44" cy="31" r="1.8" fill="#f5c84b"/>`;}},
 coque:{pt:'Coque',en:'Bun',bg:'#5b4bc4',draw:()=>`
  ${avBody('#2d3748','#e9ecf2')}
  <circle cx="32" cy="9" r="7" fill="#6b3d22"/>${avNeck(SKIN.a)}
  <ellipse cx="32" cy="27" rx="12" ry="14" fill="${SKIN.a}"/>
  <path d="M20 26c0-9 5-14 12-14s12 5 12 14c-2-5-6-8-12-8s-10 3-12 8z" fill="#6b3d22"/>
  ${avEyes(27)}<path d="M28 34q4 3 8 0" fill="none" stroke="#b03a48" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="20" cy="30" r="1.6" fill="#e3b341"/><circle cx="44" cy="30" r="1.6" fill="#e3b341"/>`},
 arqueira:{pt:'Arqueira',en:'Archer',bg:'#3f6212',draw:()=>`
  <path d="M46 4l-4 34" stroke="#8a5a2b" stroke-width="2"/><path d="M46 4l-4 3 1 4zM46 4l3 4-4 2z" fill="#e6e6e6"/>
  ${avBody('#365314','#a3a34a')}${avNeck(SKIN.b)}
  <path d="M15 40c-2-18 5-31 17-31s19 13 17 31z" fill="#4d7c0f"/>
  <ellipse cx="32" cy="28" rx="11" ry="12.5" fill="${SKIN.b}"/>
  <path d="M21 24c2-6 6-8 11-8s9 2 11 8c-2-1-4-1-6-3-1 2-4 3-5 3s-6 0-11 0z" fill="#b4441e"/>
  <path d="M15 40c-1-12 3-22 10-27-6 7-6 16-4 27zM49 40c1-12-3-22-10-27 6 7 6 16 4 27z" fill="#3f6212"/>
  ${avEyes(28)}${avSmile(34,'#7a3b2e')}`},
 hacker:{pt:'Hacker do bem',en:'Blue-team hacker',bg:'#0f172a',draw:()=>`
  <path d="M6 64c2-15 13-22 26-22s24 7 26 22z" fill="#334155"/>
  <path d="M12 46c-1-24 8-38 20-38s21 14 20 38c-4-3-7-4-8-4H20c-1 0-4 1-8 4z" fill="#475569"/>
  <path d="M17 44c-1-17 6-28 15-28s16 11 15 28z" fill="#1e293b"/>${avNeck(SKIN.b)}
  <ellipse cx="32" cy="31" rx="10.5" ry="12" fill="${SKIN.b}"/>
  <path d="M21.5 27c2-6 6-8 10.5-8s8.5 2 10.5 8c-3-2-6-3-10.5-3s-7.5 1-10.5 3z" fill="#1e293b"/>
  ${avEyes(31)}${avSmile(37,'#7a3b2e')}
  <path d="M27 52l5-3 5 3v5c0 3-2 5-5 6-3-1-5-3-5-6z" fill="#38bdf8"/><path d="M29.5 56l2 2 3.5-4" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M20 47v9M44 47v9" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round"/>`},
 suporte:{pt:'Suporte de boné',en:'Support tech with cap',bg:'#b45309',draw:()=>`
  ${avBody('#dc2626','#fecaca')}${avNeck(SKIN.c)}
  <ellipse cx="32" cy="29" rx="12" ry="13.5" fill="${SKIN.c}"/>
  <path d="M20 25c0-9 5-14 12-14s12 5 12 14z" fill="#1d4ed8"/><path d="M30 25h22c0 2-2 4-6 4H30z" fill="#1e40af"/>
  <circle cx="32" cy="13" r="1.6" fill="#93c5fd"/><path d="M24 20h6" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
  <path d="M20 30c0 2 1 3 2 3M44 30c0 2-1 3-2 3" stroke="#2b1a12" stroke-width="2" stroke-linecap="round"/>
  ${avEyes(30)}${avSmile(36,'#6b2a20')}
  <rect x="16" y="28" width="5" height="8" rx="2" fill="#111827"/><path d="M19 36q1 7 9 6" fill="none" stroke="#111827" stroke-width="1.6"/><circle cx="28.5" cy="42" r="1.7" fill="#111827"/>`},
 robo:{pt:'Robô sentinela',en:'Sentinel robot',bg:'#0e7490',draw:()=>`
  <path d="M8 64c2-13 12-19 24-19s22 6 24 19z" fill="#64748b"/><rect x="24" y="50" width="16" height="9" rx="2" fill="#475569"/>
  <circle cx="28" cy="54.5" r="1.6" fill="#22c55e"/><circle cx="32" cy="54.5" r="1.6" fill="#facc15"/><circle cx="36" cy="54.5" r="1.6" fill="#ef4444"/>
  <rect x="28" y="38" width="8" height="8" fill="#94a3b8"/>
  <path d="M32 4v8" stroke="#94a3b8" stroke-width="2"/><circle cx="32" cy="4" r="2.6" fill="#f97316"/>
  <rect x="16" y="12" width="32" height="28" rx="8" fill="#cbd5e1" stroke="#64748b" stroke-width="1.5"/>
  <rect x="12" y="21" width="4" height="10" rx="2" fill="#94a3b8"/><rect x="48" y="21" width="4" height="10" rx="2" fill="#94a3b8"/>
  <rect x="20" y="18" width="24" height="12" rx="5" fill="#0f172a"/>
  <circle cx="26" cy="24" r="3" fill="#22d3ee"/><circle cx="38" cy="24" r="3" fill="#22d3ee"/><circle cx="26.8" cy="23.2" r="1" fill="#e0f2fe"/><circle cx="38.8" cy="23.2" r="1" fill="#e0f2fe"/>
  <path d="M25 34h14" stroke="#475569" stroke-width="2" stroke-linecap="round"/><path d="M28 32v4M32 32v4M36 32v4" stroke="#475569" stroke-width="1.2"/>`},
 mago:{pt:'Mago',en:'Wizard',bg:'#312e81',draw:()=>`
  ${avBody('#6d28d9','#4c1d95')}${avNeck(SKIN.a)}
  <ellipse cx="32" cy="30" rx="11" ry="12" fill="${SKIN.a}"/>
  <path d="M21 33c0 13 5 22 11 22s11-9 11-22c-3 3-6 4-11 4s-8-1-11-4z" fill="#f1f5f9"/>
  <path d="M27 36q5 3 10 0" fill="none" stroke="#cbd5e1" stroke-width="1.6"/>
  <path d="M14 22h36l-6 3H20z" fill="#5b21b6"/><path d="M20 22l12-21 12 21z" fill="#6d28d9"/>
  <path d="M33 9l1 2 2 .3-1.6 1.4.4 2.1-1.8-1-1.8 1 .4-2.1-1.6-1.4 2-.3z" fill="#fde047"/><circle cx="27" cy="17" r="1" fill="#fde047"/><circle cx="38" cy="18" r="1" fill="#fde047"/>
  <path d="M23 26h6M35 26h6" stroke="#f1f5f9" stroke-width="2" stroke-linecap="round"/>
  ${avEyes(29)}`},
 barba:{pt:'Analista de barba',en:'Bearded analyst',bg:'#0a63e8',draw:()=>`
  ${avBody('#e5e7eb','#94a3b8')}${avNeck(SKIN.b)}
  <ellipse cx="32" cy="28" rx="12" ry="13.5" fill="${SKIN.b}"/>
  <path d="M20 28c0 10 5 16 12 16s12-6 12-16c-2 3-5 5-8 5h-8c-3 0-6-2-8-5z" fill="#3b2a20"/>
  <path d="M27 34q5 2 10 0" fill="none" stroke="#f2c9a5" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M20 24c0-8 5-12 12-12s12 4 12 12c-3-4-7-6-12-6s-9 2-12 6z" fill="#3b2a20"/>
  ${avEyes(27)}
  <path d="M18 28a14 14 0 0128 0" fill="none" stroke="#1b2433" stroke-width="2.4"/><rect x="15" y="26" width="5" height="8" rx="2" fill="#1b2433"/><rect x="44" y="26" width="5" height="8" rx="2" fill="#1b2433"/>
  <path d="M17 34q2 6 9 6" fill="none" stroke="#1b2433" stroke-width="1.6"/><circle cx="26.5" cy="40" r="1.6" fill="#1b2433"/>`}
};
function avatarSVG(id,size){const a=AVATARS[id]||AVATARS.paladino; size=size||40;
 return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="${esc(L(a))}"><rect width="64" height="64" fill="${a.bg}"/>${a.draw()}</svg>`;}
