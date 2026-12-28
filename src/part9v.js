
/* ===================== v0.3.4: iniciais e guardiã =====================
   Sem avatares de usuário: a pessoa aparece pelas iniciais, com uma cor tirada do login.
   A guardiã (desenho original em SVG, clean-room) aparece na tela de login e na Documentação. */
function avHash(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function avRng(seed){let a=avHash(seed);return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function uColor(key){return `hsl(${avHash(key)%360} 52% 40%)`;}
function iniOf(name){return String(name||'?').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();}
/* avatar: foto de pessoa fictícia (AV_IMG). Sem escolha, os perfis de demonstração usam uma que combina com o nome */
const AV_DEF={admin:'p15',endpoint:'p3',analista:'p12',auditor:'p2',dba:'p4',dados:'p5'};
function avOf(u){let v=u.prefs?u.prefs.av:undefined; if(v==='') return ''; if(!/^p(1[0-5]|[0-9])$/.test(v||'')) v=AV_DEF[u.key]||''; return v;}
function avatarImg(id,size){return `<img class="avs" src="data:image/webp;base64,${AV_IMG[+id.slice(1)]}" width="${size}" height="${size}" alt="">`;}
function iniHtml(u,size){size=size||40; const v=avOf(u); if(v) return avatarImg(v,size); return `<span class="ini" style="--rc:${uColor(u.key)};width:${size}px;height:${size}px;font-size:${Math.round(size*.38)}px" aria-hidden="true">${esc(iniOf(u.name))}</span>`;}
function guardianSVG(size){
 size=size||64;
 return `<svg viewBox="20 18 200 262" width="${size}" height="${Math.round(size*262/200)}" role="img" aria-label="${esc(tt('Guardiã do Atalaia','Atalaia guardian'))}" class="gd">
 <defs><linearGradient id="gdj" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--gj1,#3b82e6)"/><stop offset="1" style="stop-color:var(--gj2,#2fb89a)"/></linearGradient></defs>
 <g class="gd-body">
  <path d="M62 124C54 56 92 32 120 32c30 0 66 24 58 92 6 40-2 76-22 92H84c-20-16-28-52-22-92z" style="fill:var(--gh,#2b1d1a)"/>
  <path d="M30 282C34 218 76 192 120 192s86 26 90 90z" fill="url(#gdj)"/>
  <path d="M94 196l26 40 26-40z" fill="#f4f9ff"/><path d="M120 236l-26-40c-8 4-14 8-18 12l26 36z" fill="#000" opacity=".06"/>
  <g transform="translate(164 246)"><path d="M0-15l13 7v15L0 15-13 7v-15z" fill="#fff" opacity=".95"/><path d="M0-8l5 12h-10z" style="fill:var(--gj1,#3b82e6)"/></g>
  <rect x="105" y="164" width="30" height="36" rx="13" style="fill:var(--gs2,#b87c54)"/>
  <g class="gd-head">
   <ellipse cx="120" cy="114" rx="44" ry="52" style="fill:var(--gs,#cf9468)"/>
   <path d="M74 112C70 66 98 52 122 52c28 0 48 20 44 60-10-22-26-32-46-32S84 92 74 112z" style="fill:var(--gh,#2b1d1a)"/>
   <path d="M72 108c-8 30-6 70 8 96-14-8-22-44-18-80z" style="fill:var(--gh,#2b1d1a)"/><path d="M168 108c8 30 6 70-8 96 14-8 22-44 18-80z" style="fill:var(--gh,#2b1d1a)"/>
   <path d="M90 98q11-7 22-1M128 97q11-6 22 1" fill="none" stroke="#2b1d1a" stroke-width="3.2" stroke-linecap="round"/>
   <g class="gd-eye"><ellipse cx="101" cy="115" rx="12" ry="9.5" fill="#fff"/><g class="gd-p"><circle cx="101" cy="115" r="5.6" fill="#2b1d1a"/><circle cx="103" cy="112.6" r="1.8" fill="#fff"/></g><g class="gd-lid"><ellipse cx="101" cy="115" rx="13.5" ry="11" style="fill:var(--gs,#cf9468)"/><path d="M89 117q12 8 24 0" fill="none" stroke="#2b1d1a" stroke-width="2.6" stroke-linecap="round"/></g></g>
   <g class="gd-eye r"><ellipse cx="139" cy="115" rx="12" ry="9.5" fill="#fff"/><g class="gd-p"><circle cx="139" cy="115" r="5.6" fill="#2b1d1a"/><circle cx="141" cy="112.6" r="1.8" fill="#fff"/></g><g class="gd-lid"><ellipse cx="139" cy="115" rx="13.5" ry="11" style="fill:var(--gs,#cf9468)"/><path d="M127 117q12 8 24 0" fill="none" stroke="#2b1d1a" stroke-width="2.6" stroke-linecap="round"/></g></g>
   <path d="M118 126q-3 10 2 12" fill="none" stroke="#a8683f" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
   <circle cx="92" cy="136" r="7" fill="#f2859a" opacity=".3"/><circle cx="148" cy="136" r="7" fill="#f2859a" opacity=".3"/>
   <path class="gd-mouth" d="M108 146q12 11 24 0" fill="none" stroke="#7a3b2e" stroke-width="3.2" stroke-linecap="round"/>
  </g>
 </g></svg>`;
}
