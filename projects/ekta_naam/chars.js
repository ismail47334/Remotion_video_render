/* জীবনের পাঠ — flat-vector cast & sets (reference look, drawn from scratch).
   Rig: shoulder pivot → elbow pivot → hand; head pivot at the neck.
   Per-frame: breathing, head turn, brows/eyes (blink, expression), mouth
   driven by lip.js (real audio envelope), arm gestures. */

const P = {
  skin: '#E6AE80', skinD: '#CB8E62', skinL: '#F4C79C',
  hair: '#191110', hairL: '#33221F',
  eye: '#2A1A14', white: '#FBF1E4',
  maroon: '#7C2331', teal: '#2E6B5F', tealD: '#23544A', gold: '#C9A227',
  rose: '#CE8294', roseL: '#E9B3BE', blue: '#A7C2DA', blueD: '#7E9CB9',
  cream: '#E4DCCA', creamD: '#C8BFA9', navy: '#313D57',
  green: '#7C9C83', greenD: '#5E7C65', wood: '#8A5A3A', woodD: '#5E3A28',
  wall: '#6A4738', wallD: '#4B3129', floor: '#6B4430', red: '#9E3A34',
  night: '#25314A'
};

let UID = 0;
const G = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
  stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a == null ? 1 : a}"/>`).join('') + '</linearGradient>';

/* ======================= cast ======================= */
/* ---- Law 7 · «একটা নাম» cast (colours locked in .opencode/plan/cast-look-fixlog.md) ---- */
const CH = {
  rashed: { skin: '#C98B5E', hair: '#17110F', w: 0, hs: 1.02, es: .92, top: '#7BA6C8', topD: '#5C86AC', border: '#E4EEF6', style: 'shirt', name: 'রাশেদ', pants: '#2B3A4D' },
  mitu:   { skin: '#D8A06B', hair: '#1B1B1B', w: 1, hs: .98, es: 1.03, top: '#E0A93B', topD: '#C08E28', border: '#2E6B5F', style: 'kurti', name: 'মিতু', jew: 1, dupatta: '#2E6B5F' },
  boss:   { skin: '#B87A4E', hair: '#241C18', w: 0, hs: 1.05, es: .88, top: '#F0E9D8', topD: '#D9CFB8', border: '#C9A227', blazer: '#3A3F47', style: 'shirt', name: 'বস', pants: '#282C32', old: 1 },
  client: { skin: '#D9A273', hair: '#17110F', w: 1, hs: 1.0, es: 1.0, top: '#7C2331', topD: '#5E1A26', blouse: '#5E1A26', border: '#C9A227', style: 'saree', name: 'ক্লায়েন্ট', jew: 1 }
};

function hairBack(c) {
  if (!c.w) return `<ellipse cx="220" cy="150" rx="100" ry="86" fill="${c.hair}"/>
    <path d="M126 214c2-50 30-82 94-82s92 32 94 82c-14-36-46-56-94-56s-80 20-94 56z" fill="${c.hair}"/>`;
  return `<ellipse cx="220" cy="192" rx="112" ry="136" fill="${c.hair}"/>`;
}

function faceSVG(c) {
  const lash = '';
  return `
  <ellipse cx="134" cy="234" rx="13" ry="19" fill="${c.skin}"/>
  <ellipse cx="306" cy="234" rx="13" ry="19" fill="${c.skin}"/>
  <path d="M220 108C166 108 132 154 132 218c0 78 40 136 88 136s88-58 88-136c0-64-34-110-88-110z" fill="${c.skin}"/>
  <path d="M188 334q32 20 64 0" stroke="${P.skinD}" stroke-width="6" fill="none" opacity=".18"/>
  <ellipse cx="166" cy="284" rx="18" ry="10" fill="#D9805F" opacity=".16"/>
  <ellipse cx="274" cy="284" rx="18" ry="10" fill="#D9805F" opacity=".16"/>
  ${c.w ? `<circle cx="220" cy="176" r="7" fill="#A8243A"/>` : ''}
  ${c.jew ? `<circle cx="132" cy="258" r="7" fill="${P.gold}"/><circle cx="308" cy="258" r="7" fill="${P.gold}"/>` : ''}
  <g class="browL" style="transform-box:view-box"><path d="${c.w ? 'M148 206q24-12 48-2' : 'M148 204q24-8 48-1'}" stroke="${c.hair}" stroke-width="${c.w ? 6 : 7}" stroke-linecap="${c.w ? 'round' : 'butt'}" fill="none"/></g>
  <g class="browR" style="transform-box:view-box"><path d="${c.w ? 'M244 204q24-10 48 2' : 'M244 203q24-7 48 1'}" stroke="${c.hair}" stroke-width="${c.w ? 6 : 7}" stroke-linecap="${c.w ? 'round' : 'butt'}" fill="none"/></g>
  ${!c.w ? `<path d="M154 296q66 44 132 0" stroke="${P.skinD}" stroke-width="12" fill="none" opacity=".22"/>` : ''}
  <g class="eyeL" style="transform-box:view-box">
    <path d="M158 246q22-19 44 0q-22 16-44 0z" fill="${P.white}"/>
    <circle class="iris" cx="180" cy="244" r="10.5" fill="${P.eye}"/>
    <circle cx="184" cy="240" r="3" fill="#fff" opacity=".85"/>
    <path d="M156 246q24-20 48 0" stroke="${P.hair}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>
  </g>
  <g class="eyeR" style="transform-box:view-box">
    <path d="M238 246q22-19 44 0q-22 16-44 0z" fill="${P.white}"/>
    <circle class="iris" cx="260" cy="244" r="10.5" fill="${P.eye}"/>
    <circle cx="264" cy="240" r="3" fill="#fff" opacity=".85"/>
    <path d="M236 246q24-20 48 0" stroke="${P.hair}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>
  </g>
  ${lash}
  <path d="M220 258c-4 12-8 21-9 26 4 3 9 3 13 1" stroke="${P.skinD}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  <g class="mo">
    <path class="moC" d="M206 306q14 10 28 0" stroke="#96403E" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g class="moO" style="opacity:0"><ellipse cx="220" cy="309" rx="15" ry="8.5" fill="#5E1B22"/><ellipse cx="220" cy="304" rx="9" ry="3.4" fill="#F3E4D6" opacity=".92"/></g>
  </g>
  ${c.glasses ? `<g opacity=".92"><rect x="146" y="226" width="72" height="46" rx="14" fill="none" stroke="#8C7C6C" stroke-width="4"/>
    <rect x="222" y="226" width="72" height="46" rx="14" fill="none" stroke="#8C7C6C" stroke-width="4"/>
    <path d="M218 246h4M146 240l-16-6M294 240l14-6" stroke="#8C7C6C" stroke-width="4" fill="none"/></g>` : ''}
  ${c.old ? `<path d="M154 212q20-11 40-3M244 208q20-8 42 3" stroke="#6B5A52" stroke-width="2.5" fill="none" opacity=".7"/>` : ''}`;
}

function fringeSVG(c) {
  if (c.w)
    return `<path d="M134 196C130 142 164 100 220 100c-6 22-14 36-26 48-18 14-40 26-60 48z" fill="${c.hair}"/>
      <path d="M306 196C310 142 276 100 220 100c6 22 14 36 26 48 18 14 40 26 60 48z" fill="${c.hair}"/>
      <path d="M220 100c-4 16-9 28-18 38 11-7 16-23 18-38z" fill="${c.hairL}" opacity=".28"/>`;
  return `<path d="M128 200C128 142 162 98 220 98c58 0 94 44 94 102-6-34-24-54-48-64-14 22-34 34-58 38-24 4-46-2-62-18-8 12-14 26-18 44z" fill="${c.hair}"/>
    <path d="M170 116c22-12 54-12 76 0-28-6-52-4-76 0z" fill="${c.hairL}" opacity=".35"/>`;
}

function torsoSVG(c) {
  const top = c.style === 'saree' ? c.blouse : c.top;
  const body = `M118 414c0-16 6-28 17-35 23-14 56-21 85-21s62 7 85 21c11 7 17 19 17 35l-6 200H124z`;
  const neckline = c.style === 'shirt'
    ? `<path d="M197 398h46l-2 30c0 12-9 20-21 20s-21-8-21-20z" fill="${c.skin}"/>
       <path d="M200 396l14 30 3 7-13 4-12-30zM240 396l-14 30-3 7 13 4 12-30z" fill="${c.topD}" opacity=".55"/>
       <path d="M220 452v148" stroke="${c.topD}" stroke-width="4" opacity=".4"/>
       ${[0, 1, 2].map(i => `<circle cx="232" cy="${492 + i * 40}" r="3.4" fill="${c.border}" opacity=".8"/>`).join('')}`
    : `<path d="M200 396c6 22 13 34 20 34s14-12 20-34c7 3 12 6 16 10-9 28-22 44-36 44s-27-16-36-44c4-4 9-7 16-10z" fill="${c.skin}"/>
       ${c.style === 'kurti' ? `<path d="M200 396c6 22 13 34 20 34s14-12 20-34" stroke="${c.border}" stroke-width="6" fill="none"/>` : ''}`;
  const shade = `<path d="M118 414c0-16 6-28 17-35 23-14 56-21 85-21v256H124z" fill="#000" opacity=".07"/>`;
  const blazer = !c.blazer ? '' : `
    <path d="M118 414c0-16 6-28 17-35 17-10 39-17 61-20l-14 44-6 221H124z" fill="${c.blazer}"/>
    <path d="M322 414c0-16-6-28-17-35-17-10-39-17-61-20l14 44 6 221h52z" fill="${c.blazer}"/>
    <path d="M199 359l17 26-20 52-14-52z" fill="${c.blazer}"/>
    <path d="M241 359l-17 26 20 52 14-52z" fill="${c.blazer}"/>
    <circle cx="196" cy="520" r="4.6" fill="${c.border}"/><circle cx="244" cy="560" r="4.6" fill="${c.border}"/>`;
  return `<path d="${body}" fill="${top}"/>${shade}${neckline}${blazer}`;
}

function lowerSVG(c) {
  if (c.style === 'shirt') {
    return `<path d="M150 606h140l-8 132h-56l-6-54-6 54h-56z" fill="${c.pants}"/>
      <path d="M140 730h56l4 358h-56z" fill="${c.pants}"/>
      <path d="M244 730h56l4 358h-56z" fill="${c.pants}"/>
      <path d="M134 1082h68v38h-68z" fill="#2A2420"/><path d="M242 1082h68v38h-68z" fill="#2A2420"/>
      <path d="M140 730h56v14h-56z" fill="#000" opacity=".18"/><path d="M244 730h56v14h-56z" fill="#000" opacity=".18"/>`;
  }
  return `<path d="M138 598h164l52 536H86z" fill="${c.top}"/>
    <path d="M176 640c10 150 4 340-10 494h-22l10-494z" fill="#000" opacity=".09"/>
    <path d="M264 640c-10 150-4 340 10 494h22l-10-494z" fill="#000" opacity=".09"/>
    <path d="M88 1122h264l8 54H82z" fill="${c.border}"/>
    ${c.style === 'kurti' ? `<path d="M138 598h164l8 62H132z" fill="${c.border}" opacity=".8"/>
      <path d="M150 660h140l4 26H146z" fill="#000" opacity=".12"/>` : ''}`;
}

function palluSVG(c) {
  if (c.style !== 'saree') return '';
  return `<path d="M112 444l52-14 190 178-46 34z" fill="${c.top}"/>
    <path d="M112 444l52-14 9 15-52 14z" fill="${c.border}" opacity=".75"/>
    <path d="M156 434l9 15 189 177-7 15z" fill="${c.border}"/>
    <path d="M294 622l52-16 8 210-62 8z" fill="${c.top}"/>
    <path d="M286 620l12-3 10 208-14 2z" fill="${c.border}"/>`;
}

/* dupatta: a coloured drape over one shoulder, for kurti characters */
function dupattaSVG(c) {
  if (c.style !== 'kurti' || !c.dupatta) return '';
  return `<path d="M156 388c-34 46-48 128-42 226 3 42 10 74 18 94h34c-16-58-20-146-4-232z" fill="${c.dupatta}"/>
    <path d="M156 388c-34 46-48 128-42 226" stroke="${c.border}" stroke-width="4" fill="none" opacity=".7"/>
    <path d="M198 384c14 26 22 66 24 112" stroke="${c.dupatta}" stroke-width="10" fill="none" opacity=".85"/>`;
}

function armSVG(c, side) {
  const left = side === 'L';
  const x = left ? 120 : 320;
  const sleeve = c.style === 'shirt' ? c.top : (c.style === 'saree' ? c.blouse : c.top);
  const sl = c.style === 'shirt' ? 150 : (c.style === 'saree' ? 96 : 130);
  return `<g class="arm${side}" style="transform-box:view-box;transform-origin:${x}px 412px">
    <path d="M${x - 21} 412h42v228h-42z" fill="${c.skin}"/>
    <path d="M${x - 21} 412a21 21 0 0 1 42 0v${sl - 21}h-42z" fill="${sleeve}"/>
    <path d="M${left ? x + 13 : x - 18} 448v${sl - 30}" stroke="#000" stroke-width="5" opacity=".10" stroke-linecap="round"/>
    <g class="fore${side}" style="transform-box:view-box;transform-origin:${x}px 634px">
      <path d="M${x - 20} 628h40v108h-40z" fill="${c.skin}"/>
      <path d="M${x - 21} 724h42v42c0 14-9 22-21 22s-21-8-21-22z" fill="${c.skin}"/>
      <path d="M${x - 22} 748c-12 6-14 18-9 24 5 6 13 3 15-4 2-7 0-14-6-20z" fill="${c.skin}"/>
      <path d="M${x - 12} 736v24M${x - 3} 738v26M${x + 6} 737v24" stroke="${P.skinD}" stroke-width="2.6" fill="none" opacity=".28" stroke-linecap="round"/>
      <path d="M${x - 20} 630h40" stroke="${P.skinD}" stroke-width="3" opacity=".25"/>
    </g>
  </g>`;
}

function personSVG(key) {
  const c = CH[key];
  return `<svg class="ch" viewBox="0 0 440 1200" preserveAspectRatio="xMidYMax meet">
    ${lowerSVG(c)}
    ${torsoSVG(c)}
    ${palluSVG(c)}
    ${dupattaSVG(c)}
    ${armSVG(c, 'L')}
    ${armSVG(c, 'R')}
    <path d="M199 330h42v72h-42z" fill="${c.skin}"/>
    <path d="M199 330h42v24h-42z" fill="${P.skinD}" opacity=".4"/>
    <g class="headG" style="transform-box:view-box;transform-origin:220px 396px;transform:scaleX(${c.hs || 1})">
      ${hairBack(c)}
      ${faceSVG(c)}
      ${fringeSVG(c)}
    </g>
  </svg>`;
}

/* ======================= motion ======================= */
const KF = (t, keys) => {
  if (!keys || !keys.length) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, va] = keys[i], [tb, vb] = keys[i + 1];
    if (t <= tb) { let p = (t - ta) / Math.max(.001, tb - ta); p = p * p * (3 - 2 * p); return va + (vb - va) * p; }
  }
  return keys[keys.length - 1][1];
};
const LIPI = i => (typeof LIP !== 'undefined' && LIP[i]) || 0;
function mouthOpen(t) {
  const i = Math.round(t * 30);
  const v = (LIPI(i - 1) + LIPI(i) * 2 + LIPI(i + 1)) / 4;
  return Math.min(1, Math.max(0, (v - .06) / .5));
}
const CASTS = [];
let CAST_HOOK = false;

function castAppend(node, t, opts) {
  const o = Object.assign({ x: 50, y: 0, h: 1080, z: 3 }, opts || {});
  const box = el('div', 'cast', null, node,
    `left:${o.x}%;bottom:${o.y}px;height:${o.h}px;width:${o.h * 440 / 1200 * 1.06}px;z-index:${o.z}`);
  box.innerHTML = personSVG(o.key);
  if (o.flip) box.dataset.flip = '1';
  if (o.shadow !== false) {
    const sh = el('div', 'sh', null, node,
      `left:${o.x}%;bottom:${o.y - 8}px;width:${o.h * .30}px;height:${o.h * .032}px;` +
      `background:radial-gradient(ellipse at center,rgba(0,0,0,.5),rgba(0,0,0,0) 70%);z-index:2;transform:translateX(-50%)`);
  }
  const h = {
    key: o.key, hs: (CH[o.key] && CH[o.key].hs) || 1, node: box, svg: box.querySelector('svg'), t0: o.t0 != null ? o.t0 : t, t1: o.t1 != null ? o.t1 : 1e9,
    speak: o.speak || [], head: o.head, lookX: o.lookX, armL: o.armL, armR: o.armR, foreL: o.foreL, foreR: o.foreR,
    expr: o.expr, enter: o.enter, exit: o.exit, bob: o.bob == null ? 1 : o.bob,
    base: { armL: o.armL0 == null ? -4 : o.armL0, armR: o.armR0 == null ? 4 : o.armR0 }
  };
  CASTS.push(h);
  if (!CAST_HOOK) { CAST_HOOK = true; HOOKS.push(castTick); }
  return h;
}

function setExpr(h, e) {
  const q = s => h.svg.querySelector(s);
  const map = {
    neutral: [0, 0, 1, 'M204 306q16 11 32 0'],
    soft: [-3, -3, .95, 'M204 304q16 13 32 0'],
    worry: [9, -13, .92, 'M206 310q14 8 28 0'],
    sad: [11, -7, .88, 'M206 312q14 6 28 0'],
    anger: [-13, 9, .84, 'M204 312q16-6 32 0'],
    shock: [-11, -11, 1.16, 'M208 308q12 14 24 0'],
    think: [-5, 2, 1, 'M206 308q14 8 28-2']
  };
  const [a, b, sc, mouth] = map[e] || map.neutral;
  const bL = q('.browL'), bR = q('.browR'), eL = q('.eyeL'), eR = q('.eyeR');
  bL.style.transform = `rotate(${a}deg)`; bL.style.transformOrigin = '180px 200px';
  bR.style.transform = `rotate(${b}deg)`; bR.style.transformOrigin = '260px 200px';
  eL.style.transform = `scaleY(${sc})`; eL.style.transformOrigin = '180px 238px';
  eR.style.transform = `scaleY(${sc})`; eR.style.transformOrigin = '260px 238px';
  q('.moC').setAttribute('d', mouth);
}

function castTick(t) {
  CASTS.forEach(h => {
    if (t < h.t0 - .05 || t > h.t1) { h.node.style.opacity = 0; return; }
    h.node.style.opacity = 1;
    const svg = h.svg;
    let tx = 0, op = 1;
    if (h.enter) {
      const p = Math.min(1, Math.max(0, (t - h.enter.t) / (h.enter.d || .55)));
      const q = 1 - Math.pow(1 - p, 3);
      if (h.enter.from === 'left') tx = -(1 - q) * 340;
      if (h.enter.from === 'right') tx = (1 - q) * 340;
      if (h.enter.from === 'up') tx = 0;
      op = q;
    }
    if (h.exit) {
      const p = Math.min(1, Math.max(0, (t - h.exit.t) / (h.exit.d || .45)));
      op = Math.min(op, 1 - p);
      if (h.exit.to === 'right') tx += p * 340;
      if (h.exit.to === 'left') tx -= p * 340;
    }
    const lean = Math.sin(t * .62 + h.t0 * .9) * 1.0;
    h.node.style.transform = `translateX(calc(-50% + ${tx}px)) rotate(${lean}deg)${h.node.dataset.flip ? ' scaleX(-1)' : ''}`;
    h.node.style.opacity = op;

    const speaking = h.speak.some(([a, b]) => t >= a && t <= b);
    const br = Math.sin(t * 1.7 + h.t0) * 1.7 * h.bob;
    const sway = Math.sin(t * .9 + h.t0 * .7) * .8 * h.bob;
    const nod = speaking ? Math.sin(t * 6.4) * 2.4 : Math.sin(t * 1.1 + h.t0) * .9;
    const hd = KF(t, h.head) + nod;
    svg.querySelector('.headG').style.transform = `translate(${KF(t, h.lookX) || 0}px,${br * .4}px) rotate(${hd}deg) scaleX(${h.hs || 1})`;
    // a speaker's hands move with the words; a listener keeps still but sways
    const talkL = speaking ? Math.sin(t * 5.2 + 1.1) * 3.4 : 0;
    const talkR = speaking ? Math.sin(t * 5.2) * 3.4 : 0;
    const angL = KF(t, h.armL) + h.base.armL + sway + talkL;
    const angR = KF(t, h.armR) + h.base.armR - sway + talkR;
    svg.querySelector('.armL').style.transform = `rotate(${angL}deg)`;
    svg.querySelector('.armR').style.transform = `rotate(${angR}deg)`;
    if (h.foreL) svg.querySelector('.foreL').style.transform = `rotate(${KF(t, h.foreL)}deg)`;
    if (h.foreR) svg.querySelector('.foreR').style.transform = `rotate(${KF(t, h.foreR)}deg)`;
    if (h.expr) setExpr(h, KF(t, h.expr.map(([tt, v]) => [tt, v])));

    const ph = (h.key.charCodeAt(0) * 1.7) % 4;
    const bl = ((t + ph) % (3.2 + (h.key.length % 3) * .8)) < .12;
    const eL = svg.querySelector('.eyeL'), eR = svg.querySelector('.eyeR');
    if (bl) { eL.style.transform = 'scaleY(.10)'; eR.style.transform = 'scaleY(.10)'; }
    else if (!h.expr) { eL.style.transform = 'scaleY(1)'; eR.style.transform = 'scaleY(1)'; }

    const open = speaking ? mouthOpen(t) : 0;
    const moC = svg.querySelector('.moC'), moO = svg.querySelector('.moO');
    moO.style.opacity = open > .07 ? 1 : 0;
    moC.style.opacity = open > .07 ? 0 : 1;
    moO.style.transform = `scale(${.78 + open * .52},${.24 + open * 1.15})`;
    moO.style.transformOrigin = '220px 309px';
  });
}

/* ======================= sets ======================= */
function frame(x, y, w, h, inner) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${P.woodD}"/>
    <rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="3" fill="#E9DCC4"/>${inner}`;
}
function setSVG(kind, o = {}) {
  const night = o.night;
  const wallA = night ? '#3B2C33' : P.wall, wallB = night ? '#2A1F26' : P.wallD;
  let s = `<svg viewBox="0 0 720 1280" preserveAspectRatio="xMidYMid slice" class="setSvg">
    <defs>${G('wallG', [[0, wallA], [1, wallB]])}
      ${G('floorG', [[0, night ? '#372721' : P.floor], [1, night ? '#241917' : '#4A2C20']])}
      ${G('lampG', [[0, night ? '#7A5E44' : '#C79B6A', .55], [1, '#C79B6A', 0]])}
    </defs>
    <rect width="720" height="1280" fill="url(#wallG)"/>
    <ellipse cx="360" cy="420" rx="420" ry="360" fill="url(#lampG)" opacity=".5"/>`;

  // ---- door (left), gives the room depth
  if (kind !== 'office') {
    s += `<rect x="30" y="146" width="206" height="840" rx="10" fill="${P.woodD}"/>
      <rect x="46" y="162" width="174" height="824" rx="6" fill="${night ? '#20293A' : '#94694A'}"/>
      <rect x="58" y="176" width="150" height="796" rx="4" fill="${night ? '#18202E' : '#7E5740'}"/>
      <rect x="74" y="200" width="118" height="300" rx="4" fill="#000" opacity=".13"/>
      <rect x="74" y="560" width="118" height="380" rx="4" fill="#000" opacity=".13"/>
      <circle cx="186" cy="600" r="7" fill="${P.gold}"/>`;
  }

  // ---- window (right)
  if (kind !== 'door') {
    s += `<rect x="448" y="120" width="232" height="300" rx="8" fill="${P.woodD}"/>
      <rect x="460" y="132" width="208" height="276" fill="${night ? '#1A2438' : '#EFC79B'}"/>
      <circle cx="620" cy="196" r="26" fill="${night ? '#F0E2C0' : '#FBE3B4'}" opacity=".85"/>
      <path d="M460 340c40-42 74-40 104-6 22 26 52 24 76-6 10-12 18-16 28-16v90H460z" fill="${night ? '#22304A' : '#8A5A3A'}" opacity=".55"/>
      <rect x="562" y="132" width="8" height="276" fill="${P.woodD}"/>
      <rect x="460" y="266" width="208" height="8" fill="${P.woodD}"/>
      <rect x="440" y="412" width="248" height="18" rx="5" fill="${P.woodD}"/>`;
    // curtain: hangs on the left edge of the window
    s += `<path d="M426 104h62v330l-10 10h-42l-10-10z" fill="${P.red}"/>
      ${[0, 1, 2].map(i => `<path d="M${440 + i * 15} 116v318" stroke="#77282A" stroke-width="5" fill="none" opacity=".38"/>`).join('')}
      <path d="M426 104h62v22h-62z" fill="#77282A" opacity=".3"/>`;
  }
  if (kind === 'door') {
    s += `<rect x="366" y="70" width="324" height="920" rx="12" fill="${P.woodD}"/>
      <rect x="384" y="88" width="288" height="884" fill="${night ? '#151B28' : '#2A1C19'}"/>
      <rect x="470" y="88" width="202" height="884" fill="${night ? '#26303F' : '#6A4A36'}"/>
      <path d="M470 610h202v362H470z" fill="${night ? '#1B2331' : '#4A3128'}"/>
      <path d="M470 610l202-40v40z" fill="#000" opacity=".18"/>
      <rect x="384" y="88" width="88" height="884" rx="4" fill="${night ? '#3A2B33' : '#8A6047'}"/>
      <rect x="398" y="104" width="60" height="852" rx="3" fill="${night ? '#33262E' : '#7A533A'}"/>
      <circle cx="458" cy="546" r="7" fill="${P.gold}"/>
      <rect x="356" y="60" width="344" height="20" rx="4" fill="${P.woodD}"/>`;
  }
  // ---- wall cabinet with a few books
  s += `<rect x="236" y="446" width="150" height="12" fill="${P.woodD}"/>
    <rect x="248" y="418" width="14" height="28" fill="#8FA98B"/>
    <rect x="266" y="410" width="12" height="36" fill="#C9A227"/>
    <rect x="282" y="420" width="16" height="26" fill="#9E3A34"/>
    <rect x="302" y="414" width="12" height="32" fill="#7C9BB8"/>`;
  // ---- framed photos
  s += frame(256, 96, 96, 118, `<circle cx="304" cy="138" r="19" fill="${P.red}" opacity=".85"/><path d="M266 202l34-42 24 28 18-16 24 30z" fill="${P.teal}"/>`);

  if (kind === 'kitchen') {
    s += `<rect x="242" y="470" width="330" height="14" rx="3" fill="${P.woodD}"/>
      <rect x="242" y="608" width="330" height="14" rx="3" fill="${P.woodD}"/>`;
    ['#8FA98B', '#C9A227', '#9E3A34', '#7C9BB8'].forEach((c, i) => {
      s += `<rect x="${262 + i * 76}" y="${862 - (i % 2) * 8}" width="46" height="${54 + (i % 2) * 8}" rx="8" fill="${c}" opacity=".95"/>
        <rect x="${268 + i * 76}" y="${852 - (i % 2) * 8}" width="34" height="12" rx="4" fill="${P.woodD}"/>`;
    });
    s += `<rect x="0" y="960" width="720" height="20" fill="${P.wood}"/>
      <rect x="0" y="980" width="720" height="300" fill="${P.woodD}"/>
      <rect x="430" y="900" width="130" height="60" rx="10" fill="#2E2A28"/>
      <ellipse cx="495" cy="900" rx="58" ry="10" fill="#4A4240"/>`;
  }
  if (kind === 'dining') {
    s += `<rect x="90" y="880" width="540" height="24" rx="8" fill="${P.wood}"/>
      <rect x="120" y="904" width="24" height="250" fill="${P.woodD}"/>
      <rect x="576" y="904" width="24" height="250" fill="${P.woodD}"/>
      <ellipse cx="230" cy="874" rx="58" ry="11" fill="#EFE6D3"/>
      <ellipse cx="390" cy="874" rx="58" ry="11" fill="#EFE6D3"/>
      <ellipse cx="520" cy="874" rx="46" ry="9" fill="#E2D6BF"/>`;
  }
  if (kind === 'office') {
    s += `<rect x="180" y="186" width="170" height="112" rx="6" fill="${P.woodD}"/>
      <rect x="190" y="196" width="150" height="92" rx="3" fill="#E9DCC4"/>
      <path d="M206 258h70M206 276h46" stroke="#A7977C" stroke-width="5"/>
      <rect x="380" y="792" width="310" height="26" rx="6" fill="${P.wood}"/>
      <rect x="380" y="818" width="310" height="160" fill="${P.woodD}"/>
      <rect x="440" y="740" width="130" height="54" rx="4" fill="#F1E6D2"/>
      <rect x="452" y="752" width="76" height="5" fill="#BCAD95"/>
      <rect x="470" y="766" width="52" height="5" fill="#BCAD95"/>`;
  }
  // ---- plant
  if (kind !== 'office') {
    s += `<path d="M612 1030c-8-58-4-98 10-134" stroke="#4F6B4A" stroke-width="9" fill="none"/>
      <path d="M628 902c-40-18-58-50-56-84 34 4 60 28 62 66z" fill="#5F8460"/>
      <path d="M624 940c34-22 46-56 42-88-30 10-52 40-50 76z" fill="#4F6B4A"/>
      <rect x="596" y="1028" width="66" height="66" rx="8" fill="${P.woodD}"/>`;
  }
  // ---- floor + skirting
  s += `<rect y="980" width="720" height="300" fill="url(#floorG)"/>
    <rect y="972" width="720" height="14" fill="#3A241C"/>
    <path d="M0 1030h720M0 1110h720M0 1190h720" stroke="#000" stroke-width="3" opacity=".16"/>
    <ellipse cx="360" cy="1250" rx="340" ry="66" fill="#000" opacity=".18"/>
    <ellipse cx="360" cy="1010" rx="300" ry="42" fill="${night ? '#3A2C3A' : '#7E4A38'}" opacity=".45"/>`;
  s += `</svg>`;
  return s;
}

/* ======================= shots, camera, text ======================= */
function shot(t0, t1, kind, o = {}) {
  const s = scene(t0, t1, Object.assign({ cap: false, whoosh: o.whoosh }, o.scene || {}));
  const wrap = el('div', 'shot', null, s, 'position:absolute;inset:0;overflow:hidden');
  const camBox = el('div', 'camBox', null, wrap, 'position:absolute;inset:0;transform-origin:50% 55%');
  camBox.innerHTML = setSVG(kind, o);
  const ov = el('div', 'ov', null, wrap, 'position:absolute;inset:0;z-index:20;pointer-events:none');
  return { s, wrap, cam: camBox, ov, t0, t1 };
}
function camera(sh, keys) {
  HOOKS.push(t => {
    if (t < sh.t0 - .1 || t > sh.t1 + .1) return;
    let sc = keys[0][1], x = keys[0][2] || 0, y = keys[0][3] || 0;
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t >= a[0] && t <= b[0]) {
        let p = (t - a[0]) / Math.max(.001, b[0] - a[0]); p = p * p * (3 - 2 * p);
        sc = a[1] + (b[1] - a[1]) * p; x = (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * p; y = (a[3] || 0) + ((b[3] || 0) - (a[3] || 0)) * p;
      } else if (t > b[0]) { sc = b[1]; x = b[2] || 0; y = b[3] || 0; }
    }
    sh.cam.style.transform = `scale(${sc}) translate(${x}px,${y}px)`;
  });
}
function narr(sh, text, t0, o = {}) {
  const node = el('div', 'narr', `<span>${text}</span>`, sh.ov || sh.cam,
    `left:50%;transform:translateX(-50%);bottom:${o.bottom == null ? 140 : o.bottom}px;max-width:620px`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateY(14px) scale(.98)' },
    { opacity: 1, transform: 'translateX(-50%) translateY(0) scale(1)' }], t0, .4, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .22, EIO, 'forwards');
  return node;
}
function nameTag() { return null; }
function say(sh, key, text, t0, x, y, o = {}) {
  const node = el('div', 'say', `<b>${CH[key].name}</b>${text.replace(/<b>/g, '<em>').replace(/<\/b>/g, '</em>')}`, sh.ov || sh.cam,
    `left:50%;bottom:${o.bottom == null ? 215 : o.bottom}px;transform:translateX(-50%);z-index:9`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateY(12px) scale(.94)' },
    { opacity: 1, transform: 'translateX(-50%) scale(1)' }], t0, .32, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .22, EIO, 'forwards');
  return node;
}
function brand(sh, t0) {
  const node = el('div', 'brandtag', 'জীবনের পাঠ', sh.ov || sh.cam, 'left:22px;top:20px;z-index:9');
  A(node, [{ opacity: 0 }, { opacity: .85 }], t0, .6);
  return node;
}

/* a jagged crack that draws itself across the shot */
function crackFX(sh, t, x0 = 360, y0 = 300) {
  const node = el('div', '', null, sh.cam, 'position:absolute;inset:0;z-index:15');
  node.innerHTML = `<svg viewBox="0 0 720 1280" width="720" height="1280">
    <path class="ck" d="M${x0} ${y0} l-26 70 l30 60 l-34 80 l28 70 l-22 90 l30 80 l-26 100 l24 90 l-18 110"
      stroke="#160C0D" stroke-width="9" fill="none" stroke-linejoin="round" opacity=".9"/>
    <path class="ck2" d="M${x0 - 4} ${y0 + 250} l-70 40 M${x0 + 4} ${y0 + 380} l64 34 M${x0 - 2} ${y0 + 520} l-52 46"
      stroke="#160C0D" stroke-width="6" fill="none" opacity=".8"/></svg>`;
  node.querySelectorAll('.ck,.ck2').forEach(p => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    A(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], t, 1.1, EIO, 'forwards');
  });
  return node;
}
