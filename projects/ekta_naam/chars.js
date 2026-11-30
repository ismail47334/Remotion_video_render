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
  woodL: '#B07A50', woodXL: '#D6A273',
  wall: '#F3EEDB', wallD: '#E7DEC5', wallL: '#FBF7EA',
  floor: '#C89A6B', floorD: '#A87A50',
  red: '#9E3A34', curtain: '#D98A9A', curtainD: '#B86B7C',
  rug: '#C9705F', rug2: '#E7B9A5', leaf: '#5F8460',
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
    <path d="M155 247q25-25 50 0q-25 22-50 0z" fill="${P.white}"/>
    <path d="M155 247q25-25 50 0q-25-10-50 0z" fill="${P.skinD}" opacity=".16"/>
    <circle cx="180" cy="246" r="13.4" fill="${P.eye}"/>
    <circle cx="180" cy="246" r="13.4" fill="none" stroke="#000" stroke-width="1.6" opacity=".18"/>
    <circle cx="180" cy="246" r="6.4" fill="#0E0906"/>
    <circle cx="184.5" cy="241" r="4.1" fill="#fff" opacity=".96"/>
    <circle cx="175.5" cy="251" r="1.8" fill="#fff" opacity=".55"/>
    <path d="M154 245q26-23 52 0" stroke="${P.hair}" stroke-width="3.8" stroke-linecap="round" fill="none" opacity=".92"/>
    <path d="M156 259q24 15 48 0" stroke="${P.skinD}" stroke-width="2" fill="none" opacity=".22"/>
  </g>
  <g class="eyeR" style="transform-box:view-box">
    <path d="M235 247q25-25 50 0q-25 22-50 0z" fill="${P.white}"/>
    <path d="M235 247q25-25 50 0q-25-10-50 0z" fill="${P.skinD}" opacity=".16"/>
    <circle cx="260" cy="246" r="13.4" fill="${P.eye}"/>
    <circle cx="260" cy="246" r="13.4" fill="none" stroke="#000" stroke-width="1.6" opacity=".18"/>
    <circle cx="260" cy="246" r="6.4" fill="#0E0906"/>
    <circle cx="264.5" cy="241" r="4.1" fill="#fff" opacity=".96"/>
    <circle cx="255.5" cy="251" r="1.8" fill="#fff" opacity=".55"/>
    <path d="M234 245q26-23 52 0" stroke="${P.hair}" stroke-width="3.8" stroke-linecap="round" fill="none" opacity=".92"/>
    <path d="M236 259q24 15 48 0" stroke="${P.skinD}" stroke-width="2" fill="none" opacity=".22"/>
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
    ? `<path d="M205 392h30l-3 22c0 10-6 17-12 17s-12-7-12-17z" fill="${c.skin}"/>
       <path d="M204 394l16 46-22-12-4-30zM236 394l-16 46 22-12 4-30z" fill="${c.topD}" opacity=".5"/>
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
    return `<path d="M148 600C145 670 146 730 150 790C153 860 156 930 160 1000C163 1060 165 1120 168 1180L202 1180C202 1120 202 1060 204 1000C206 940 208 890 210 850L230 850C232 890 234 940 236 1000C238 1060 238 1120 238 1180L272 1180C275 1120 277 1060 280 1000C284 930 287 860 290 790C294 730 295 670 292 600Z" fill="${c.pants}"/>
      <path d="M210 850c4 60 5 120 6 180M230 850c-4 60-5 120-6 180" stroke="#000" stroke-width="6" opacity=".10" fill="none"/>
      <path d="M158 700c3 76 4 152 5 228M282 700c-3 76-4 152-5 228" stroke="#fff" stroke-width="4" opacity=".06" fill="none"/>
      <path d="M164 1010q14 7 28 1M276 1010q-14 7-28 1" stroke="#000" stroke-width="4" opacity=".09" fill="none"/>
      <path d="M140 1187c-6 0-10-4-10-10v-9c0-9 7-16 16-16h68v11c0 13-10 24-23 24z" fill="#2A2420"/>
      <path d="M300 1187c6 0 10-4 10-10v-9c0-9-7-16-16-16h-68v11c0 13 10 24 23 24z" fill="#2A2420"/>
      <path d="M132 1181h76v3c0 4-3 6-7 6h-63c-4 0-6-2-6-6zM308 1181h-76v3c0 4 3 6 7 6h63c4 0 6-2 6-6z" fill="#141110"/>`;
  }
  return `<path d="M138 598h164l52 536H86z" fill="${c.top}"/>
    <path d="M176 640c10 150 4 340-10 494h-22l10-494z" fill="#000" opacity=".09"/>
    <path d="M264 640c-10 150-4 340 10 494h22l-10-494z" fill="#000" opacity=".09"/>
    <path d="M88 1114h264l10 73H80z" fill="${c.border}"/>
    <path d="M80 1183h280l-2 4H82z" fill="#000" opacity=".14"/>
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

/* Body is stretched vertically below the neck so the cast reads ~5.6 heads
   tall like the reference (was 4.4). The head itself keeps its shape, the
   torso/limbs lengthen. viewBox is 440x1430, feet sit at ~0.988 of it. */
const BODY_STRETCH = 1.28, NECK_Y = 330;
function personSVG(key) {
  const c = CH[key];
  return `<svg class="ch" viewBox="0 0 440 1430" preserveAspectRatio="xMidYMax meet">
    <g transform="translate(0,${NECK_Y}) scale(1,${BODY_STRETCH}) translate(0,${-NECK_Y})">
      <path d="M199 330h42v112h-42z" fill="${c.skin}"/>
      <path d="M199 330h42v26h-42z" fill="${P.skinD}" opacity=".4"/>
      ${lowerSVG(c)}
      ${torsoSVG(c)}
      ${palluSVG(c)}
      ${dupattaSVG(c)}
      ${armSVG(c, 'L')}
      ${armSVG(c, 'R')}
      </g>
    <g class="headG" style="transform-box:view-box;transform-origin:220px 396px;transform:scaleX(${c.hs || 1})">
      ${hairBack(c)}
      ${faceSVG(c)}
      ${fringeSVG(c)}
    </g>
  </svg>`;
}
/* figure metrics: head = 232/1430 of the box, head top = 98/1430, eyes = 244/1430 */
const HEAD_F = 232 / 1430, EYE_IN_HEAD = (244 - 98) / 232, FEET_F = 1427 / 1430;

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
/* discrete keys (expressions): value of the last key at or before t */
const KFstep = (t, keys) => {
  if (!keys || !keys.length) return 0;
  let v = keys[0][1];
  for (const [tt, vv] of keys) { if (t >= tt) v = vv; }
  return v;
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
    `left:${o.x}%;bottom:${o.y}px;height:${o.h}px;width:${o.h * 440 / 1430 * 1.06}px;z-index:${o.z}`);
  box.innerHTML = personSVG(o.key);
  if (o.flip) box.dataset.flip = '1';
  if (o.shadow !== false) {
    el('div', 'sh', null, node,
      `left:${o.x}%;bottom:${o.y - 4}px;width:${o.h * .34}px;height:${o.h * .05}px;` +
      `background:radial-gradient(ellipse at center,rgba(0,0,0,.55) 0%,rgba(0,0,0,.30) 42%,rgba(0,0,0,0) 72%);z-index:2;transform:translateX(-50%)`);
    el('div', 'sh', null, node,
      `left:${o.x}%;bottom:${o.y + 1}px;width:${o.h * .155}px;height:${o.h * .017}px;` +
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
    neutral: [0, 0, 1.02, 'M204 306q16 11 32 0'],
    soft: [-3, -3, 1.04, 'M204 304q16 13 32 0'],
    worry: [9, -13, .99, 'M206 310q14 8 28 0'],
    sad: [11, -7, .97, 'M206 312q14 6 28 0'],
    anger: [-13, 9, 1.0, 'M204 312q16-6 32 0'],
    shock: [-11, -11, 1.2, 'M208 308q12 14 24 0'],
    think: [-5, 2, 1.02, 'M206 308q14 8 28-2']
  };
  const [a, b, sc, mouth] = map[e] || map.neutral;
  h._esc = sc;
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
    if (h.expr) {                       // expressions are discrete: step, never lerp
      const e = KFstep(t, h.expr);
      if (e !== h._e) { h._e = e; setExpr(h, e); }
    }

    const ph = (h.key.charCodeAt(0) * 1.7) % 4;
    const bl = ((t + ph) % (3.2 + (h.key.length % 3) * .8)) < .11;
    const eL = svg.querySelector('.eyeL'), eR = svg.querySelector('.eyeR');
    // always restore the expression's eye opening after a blink — otherwise
    // characters with expr keys stayed at scaleY(.10) and looked asleep.
    const esc = h._esc == null ? 1.02 : h._esc;
    const esy = bl ? .10 : esc;
    eL.style.transform = `scaleY(${esy})`; eR.style.transform = `scaleY(${esy})`;

    const open = speaking ? mouthOpen(t) : 0;
    const moC = svg.querySelector('.moC'), moO = svg.querySelector('.moO');
    moO.style.opacity = open > .07 ? 1 : 0;
    moC.style.opacity = open > .07 ? 0 : 1;
    moO.style.transform = `scale(${.78 + open * .52},${.24 + open * 1.15})`;
    moO.style.transformOrigin = '220px 309px';
  });
}

/* ======================= sets ======================= */
/* Locations are bright, furnished flat-vector rooms. Wall/floor split at
   y = 960 so a character standing at y=90 (wide) has its feet on the floor.
   Nothing important is drawn between y 720 and 900 (the caption band). */

const R = (x, y, w, h, f, rx = 0, o = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
const CC = (cx, cy, r, f, o = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${o}/>`;
const EE = (cx, cy, rx, ry, f, o = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;

function frame(x, y, w, h, inner) {
  return R(x, y, w, h, P.woodD, 6) + R(x + 7, y + 7, w - 14, h - 14, '#F9F4E6', 3) + inner;
}

/* ---------------- props ---------------- */
function pArt(x, y, w, h, type) {
  let inner = '';
  if (type === 'rangoli') {
    inner = `<g transform="translate(${x + w / 2},${y + h / 2})">${[0, 1, 2, 3, 4, 5, 6, 7].map(i =>
      `<path d="M0 0 l26 -58 l-26 -16 z" fill="${i % 2 ? '#C9705F' : '#E0A94A'}" transform="rotate(${i * 45})" opacity=".9"/>`).join('')}
      ${CC(0, 0, 11, '#2E6B5F')}</g>`;
  } else if (type === 'family') {
    inner = `${R(x, y, w, h, '#D9E4DE')}
      <path d="M${x + 8} ${y + h - 8} v${-h * .3} a${w * .18} ${w * .18} 0 0 1 ${w * .36} 0 v${h * .3}z" fill="#2E6B5F"/>
      ${CC(x + w * .26, y + h * .46, w * .11, '#E6AE80')}
      <path d="M${x + w * .58} ${y + h - 8} v${-h * .24} a${w * .15} ${w * .15} 0 0 1 ${w * .3} 0 v${h * .24}z" fill="#B5453F"/>
      ${CC(x + w * .73, y + h * .54, w * .09, '#E6AE80')}`;
  } else if (type === 'hills') {
    inner = `${R(x, y, w, h, '#DCE8E4')}<path d="M${x} ${y + h * .8} l${w * .3} ${-h * .32} l${w * .22} ${h * .2} l${w * .2} ${-h * .3} l${w * .28} ${h * .42}z" fill="#6E8F6A"/>
      ${CC(x + w * .76, y + h * .26, w * .08, '#F2CE7A')}`;
  } else {
    inner = `${R(x + 10, y + 10, w - 20, h - 20, '#FCF7E9')}
      <path d="M${x + w * .3} ${y + h * .62} l${w * .1} ${-h * .18} l${w * .1} ${h * .18}z" fill="#C9A227"/>
      ${R(x + w * .24, y + h * .66, w * .5, 4, '#8A6552')}
      ${R(x + w * .3, y + h * .76, w * .36, 4, '#B4A58C')}`;
  }
  return frame(x, y, w, h, inner);
}

function pClock(cx, cy, r) {
  return `${CC(cx, cy, r, '#FFFDF6', 'stroke="#5E3A28" stroke-width="6"')}
    ${CC(cx, cy, r * .09, '#5E3A28')}
    ${[0, 1, 2, 3].map(i => `<path d="M${cx} ${cy - r * .82} v${r * .12}" stroke="#8A7A66" stroke-width="4" transform="rotate(${i * 90} ${cx} ${cy})"/>`).join('')}
    <path d="M${cx} ${cy} L${cx + r * .4} ${cy - r * .2}" stroke="#3A2A22" stroke-width="5" stroke-linecap="round"/>
    <path d="M${cx} ${cy} L${cx - r * .08} ${cy - r * .6}" stroke="#3A2A22" stroke-width="7" stroke-linecap="round"/>`;
}

function pShelf(x, y, w, o = {}) {
  let s = R(x, y, w, 12, P.woodD, 3);
  const books = o.books || ['#2E6B5F', '#C9A227', '#B5453F', '#7C9BB8', '#8FA98B', '#A85A3C'];
  books.forEach((c, i) => {
    const bh = 40 + (i * 9) % 22, bw = 14 + (i % 3) * 4;
    s += R(x + 12 + i * (w - 30) / books.length, y + 12 - bh, bw, bh, c, 2);
  });
  if (o.vase) s += `<path d="M${x + w - 40} ${y} c-8-14-8-22 0-32 h20 c8 10 8 18 0 32z" fill="#B4744E"/>`;
  return s;
}

function pPlant(cx, baseY, sc = 1) {
  return `<g transform="translate(${cx},${baseY}) scale(${sc})">
    <path d="M0 -24 C-10 -120 6 -180 20 -238" stroke="#4F6B4A" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M22 -150 c-50-24-74-66-70-110 44 6 78 36 80 88z" fill="${P.leaf}"/>
    <path d="M18 -205 c44-28 60-74 54-116-40 14-68 54-64 102z" fill="#4F6B4A"/>
    <path d="M12 -92 c-38-16-54-44-52-78 34 4 58 28 60 66z" fill="#6E9470"/>
    <path d="M-32 -22 h64 l-8 68 a18 18 0 0 1 -48 0z" fill="#B4744E"/>
    ${R(-36, -30, 72, 14, '#8A5A3A', 8)}</g>`;
}

function pDesk(x, y, w, o = {}) {
  const h = o.h || 24, legH = o.legH || 120;
  let s = R(x, y, w, h, P.woodL, 6) + R(x, y + h - 6, w, 6, '#8A5A3A');
  s += R(x + 16, y + h, 18, legH, P.woodD, 3) + R(x + w - 34, y + h, 18, legH, P.woodD, 3);
  if (o.monitor) {
    s += R(x + w * .5 - 64, y - 92, 128, 82, '#2E3638', 6)
      + R(x + w * .5 - 56, y - 84, 112, 64, '#8EC0C4', 3)
      + R(x + w * .5 - 10, y - 10, 20, 10, '#2E3638')
      + R(x + w * .5 - 32, y - 2, 64, 8, '#2E3638', 3);
  }
  if (o.lamp) {
    s += `<path d="M${x + 44} ${y} v-52" stroke="#3A3A3A" stroke-width="7"/>
      <path d="M${x + 20} ${y - 48} h48 l-10 -30 h-28z" fill="#E0A94A"/>
      ${EE(x + 44, y - 6, 26, 7, '#3A3A3A')}`;
  }
  if (o.papers !== false) s += R(x + w * .16, y - 9, 58, 11, '#FCF7E9', 2);
  if (o.mug) s += R(x + w * .8, y - 24, 24, 26, '#C9705F', 4)
    + `<path d="M${x + w * .8 + 24} ${y - 18} a9 9 0 0 1 0 14" stroke="#C9705F" stroke-width="5" fill="none"/>`;
  return s;
}

function pSofa(x, y, w, c = '#2E6B5F') {
  return `${R(x + 6, y + 8, w - 12, 92, c, 14)}
    ${R(x, y - 34, w, 46, c, 14)}
    ${R(x + w * .16, y - 28, 48, 36, P.curtain, 9, `transform="rotate(-8 ${x + w * .2} ${y - 6})"`)}
    ${R(x + w * .55, y - 30, 48, 38, '#E9CE74', 9, `transform="rotate(6 ${x + w * .6} ${y - 4})"`)}
    ${R(x + 10, y + 96, 16, 36, P.woodD, 3)}${R(x + w - 26, y + 96, 16, 36, P.woodD, 3)}`;
}

function pCurtains(x, y, h, c = P.curtain) {
  return `<path d="M${x} ${y} h52 v${h} l-12 12 h-28 l-12 -12z" fill="${c}"/>
    ${[0, 1, 2].map(i => `<path d="M${x + 13 + i * 13} ${y + 12} v${h - 18}" stroke="${P.curtainD}" stroke-width="5" fill="none" opacity=".4"/>`).join('')}
    ${R(x, y, 52, 18, P.curtainD, 0, 'opacity=".35"')}`;
}

function pWindow(x, y, w, h, night) {
  const sky = night ? '#22304A' : '#F7DFAE';
  return `${R(x - 12, y - 12, w + 24, h + 24, P.woodD, 8)}
    ${R(x, y, w, h, sky, 2)}
    ${night
      ? CC(x + w * .68, y + h * .24, 20, '#F0E2C0', 'opacity=".9"')
        + [0, 1, 2, 3].map(i => CC(x + w * (.2 + i * .17), y + h * (.14 + (i % 2) * .12), 3, '#FFF', 'opacity=".75"')).join('')
      : CC(x + w * .72, y + h * .22, 24, '#FBE3B4', 'opacity=".95"')
        + `<path d="M${x} ${y + h * .8} c${w * .2} ${-h * .18} ${w * .34} ${-h * .16} ${w * .48} ${-2} c${w * .16} ${-h * .14} ${w * .34} ${-h * .08} ${w * .52} ${h * .04} v${h * .16} H${x}z" fill="#8A5A3A" opacity=".3"/>`}
    ${R(x + w / 2 - 4, y, 8, h, P.woodD)}${R(x, y + h / 2 - 4, w, 8, P.woodD)}
    ${R(x - 22, y + h, w + 44, 14, P.woodD, 4)}
    ${pCurtains(x - 58, y - 30, h + 56)}${pCurtains(x + w + 6, y - 30, h + 56)}`;
}

function pDoor(x, y, w, h, night) {
  return `${R(x - 14, y - 14, w + 28, h + 14, P.woodD, 8)}
    ${R(x, y, w, h, night ? '#6A4A36' : '#A97050', 2)}
    ${R(x + 14, y + 20, w - 28, h * .32, '#000', 3, 'opacity=".10"')}
    ${R(x + 14, y + 20 + h * .4, w - 28, h * .4, '#000', 3, 'opacity=".10"')}
    ${CC(x + w - 24, y + h * .52, 7, P.gold)}
    ${R(x - 24, y - 26, w + 48, 16, P.woodD, 4)}`;
}

function pRug(cx, cy, w, c = P.rug) {
  return `${EE(cx, cy, w / 2, w * .12, c, 'opacity=".92"')}
    ${EE(cx, cy, w * .37, w * .085, P.rug2, 'opacity=".5"')}
    ${EE(cx, cy, w * .16, w * .035, '#FBF4E4', 'opacity=".45"')}`;
}

function pLamp(cx, cy) {
  return `<path d="M${cx} ${cy} v-64" stroke="#3A3A3A" stroke-width="6"/>
    <path d="M${cx - 30} ${cy - 58} h60 l-12 -34 h-36z" fill="#E0A94A"/>
    ${EE(cx, cy + 2, 24, 6, '#3A3A3A')}`;
}

function pSticky(x, y, w, h, c, txt) {
  return `${R(x, y, w, h, c, 4, `transform="rotate(-2 ${x} ${y})"`)}
    ${R(x + 8, y + 10, w - 16, 4, '#000', 0, 'opacity=".18"')}
    ${txt ? `<text x="${x + w / 2}" y="${y + h - 12}" font-size="22" text-anchor="middle" fill="#4A3A30" font-family="BrandFont">${txt}</text>` : ''}`;
}

/* ---------------- the rooms ---------------- */
function setSVG(kind, o = {}) {
  const night = !!o.night;
  const U = 'k' + (++UID) + '_';
  const wallA = night ? '#5C6473' : P.wallL;
  const wallB = night ? '#464E5B' : P.wallD;
  const floorA = night ? '#7A6450' : P.floor;
  const floorB = night ? '#5A4A3C' : P.floorD;

  let s = `<svg viewBox="0 0 720 1280" preserveAspectRatio="xMidYMid slice" class="setSvg">
    <defs>
      ${G(U + 'wG', [[0, wallA], [1, wallB]])}
      ${G(U + 'fG', [[0, floorA], [1, floorB]])}
      <radialGradient id="${U}lampGlow" cx="50%" cy="28%" r="72%">
        <stop offset="0" stop-color="#FFE3A8" stop-opacity="${night ? .26 : .34}"/>
        <stop offset="1" stop-color="#FFE3A8" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="720" height="1280" fill="url(#${U}wG)"/>
    <rect width="720" height="1280" fill="url(#${U}lampGlow)"/>
    <rect y="1126" width="720" height="154" fill="url(#${U}fG)"/>
    <path d="M0 1172h720M0 1232h720M0 1304h720" stroke="#000" stroke-width="3" opacity="${night ? '.14' : '.10'}"/>
    <rect y="1112" width="720" height="16" fill="${night ? '#5A483C' : '#EFE6CE'}"/>
    <rect y="1126" width="720" height="7" fill="#7A5A44" opacity=".25"/>`;

  /* ---------- office / boardroom ---------- */
  if (kind === 'office' || kind === 'boardroom') {
    s += pDoor(24, 180, 172, 932, night);
    s += pWindow(440, 150, 214, 232, night);
    s += pArt(250, 168, 168, 128, 'hills');
    s += pClock(250, 108, 38);
    s += pShelf(252, 470, 176, { vase: true });
    if (kind === 'boardroom') {
      s += `<path d="M150 1066 h420 l70 60 H80z" fill="${P.woodL}"/>
        ${R(96, 1126, 528, 22, P.woodD, 4)}
        <path d="M120 1148 l10 110 M600 1148 l-10 110" stroke="${P.woodD}" stroke-width="14"/>`;
    } else {
      s += pDesk(388, 972, 300, { monitor: true, mug: true });
      s += `<g transform="translate(520,1066)">${R(-42, -8, 84, 14, '#3A3A3A', 5)}${R(-6, 6, 12, 70, '#3A3A3A')}${R(-30, 76, 60, 10, '#3A3A3A', 4)}</g>`;
    }
    s += pPlant(70, 1176, 1.05);
    s += `<ellipse cx="360" cy="1252" rx="360" ry="56" fill="#000" opacity="${night ? '.20' : '.12'}"/>`;
  }

  /* ---------- living room ---------- */
  if (kind === 'home') {
    s += pDoor(36, 200, 156, 912, night);
    s += pArt(232, 158, 150, 116, 'family');
    s += pClock(432, 132, 40);
    s += pWindow(520, 210, 170, 200, night);
    s += pSofa(196, 1032, 330, '#2E6B5F');
    s += pRug(360, 1186, 520);
    s += pDesk(560, 1022, 150, { papers: true, mug: true });
    s += `<g transform="translate(300,1136)">${R(-70, 0, 140, 16, P.woodL, 5)}${R(-58, 14, 12, 54, P.woodD)}${R(46, 14, 12, 54, P.woodD)}
      ${R(-58, -8, 66, 10, '#FBF6E8', 2)}${R(-56, -16, 54, 10, '#F3E9D2', 2)}</g>`;
    s += pPlant(676, 1170, .92);
  }

  /* ---------- bedroom ---------- */
  if (kind === 'bedroom') {
    s += pWindow(40, 190, 180, 210, night);
    s += pArt(300, 176, 132, 104, 'rangoli');
    s += `<rect x="196" y="908" width="420" height="26" rx="8" fill="${P.woodD}"/>
      <rect x="196" y="934" width="420" height="70" rx="6" fill="#F6EEDE"/>
      <rect x="196" y="1004" width="420" height="150" rx="8" fill="#E4D6BC"/>
      <rect x="196" y="1046" width="420" height="52" rx="6" fill="${P.curtain}"/>
      <rect x="196" y="1066" width="420" height="30" rx="6" fill="${P.curtainD}" opacity=".55"/>
      ${R(230, 952, 96, 46, '#FBF3E2', 12)}
      ${R(350, 952, 96, 46, '#FBF3E2', 12)}
      ${R(468, 952, 96, 46, '#FBF3E2', 12)}
      ${R(150, 1096, 46, 30, P.woodD, 4)}${R(616, 1096, 46, 30, P.woodD, 4)}
      <rect x="196" y="908" width="420" height="16" rx="6" fill="#FBF3E2"/>`;
    s += pDesk(596, 922, 116, { lamp: true, papers: false, legH: 150 });
    s += pRug(360, 1188, 480, '#C9705F');
  }

  /* ---------- kitchen ---------- */
  if (kind === 'kitchen') {
    s += pWindow(430, 160, 190, 190, night);
    s += `<rect x="40" y="330" width="330" height="20" rx="4" fill="${P.woodD}"/>`;
    s += [0, 1, 2, 3].map(i =>
      `<rect x="${58 + i * 78}" y="250" width="64" height="80" rx="6" fill="#EFE3CB" stroke="#C9B79A" stroke-width="3"/>
       <path d="M${58 + i * 78} 286 h64" stroke="#C9B79A" stroke-width="3"/>`).join('');
    s += `<rect x="0" y="1002" width="720" height="26" rx="4" fill="#E9E1CE"/>
      <rect x="0" y="1028" width="720" height="98" fill="#D8CDB4"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${24 + i * 140}" y="1046" width="116" height="64" rx="6" fill="#E7DDC6" stroke="#C2B498" stroke-width="3"/>`).join('')}
      <rect x="0" y="1002" width="720" height="10" fill="#B5453F" opacity=".85"/>`;
    s += pShelf(56, 640, 150) + pShelf(230, 640, 150);
    s += `<ellipse cx="470" cy="1002" rx="70" ry="10" fill="#8A8A86"/><rect x="410" y="972" width="120" height="30" rx="6" fill="#B9B7AE"/>
      <path d="M470 972 v-18" stroke="#8A8A86" stroke-width="8"/>`;
    s += pPlant(650, 1170, .85);
  }

  /* ---------- study (writing / new rule) ---------- */
  if (kind === 'study') {
    s += pWindow(462, 178, 200, 214, night);
    s += pArt(240, 166, 148, 112, 'rangoli');
    s += `<rect x="40" y="250" width="150" height="330" fill="${P.woodD}" opacity=".9"/>
      ${[0, 1, 2].map(i => `<rect x="52" y="${268 + i * 106}" width="126" height="16" rx="3" fill="${P.woodL}"/>`).join('')}
      ${[0, 1, 2, 3].map(i => `<rect x="${58 + i * 26}" y="${222 - (i % 2) * 8}" width="18" height="${38 + (i % 2) * 8}" fill="${['#2E6B5F', '#C9A227', '#B5453F', '#7C9BB8'][i]}"/>`).join('')}
      ${[0, 1, 2].map(i => `<rect x="${70 + i * 30}" y="${360 - (i % 2) * 10}" width="20" height="${44 + (i % 2) * 10}" fill="${['#8FA98B', '#A85A3C', '#2E6B5F'][i]}"/>`).join('')}`;
    s += pDesk(210, 996, 340, { lamp: true, mug: true, papers: false });
    s += pSticky(300, 958, 74, 34, '#F6E7A8');
    s += pSticky(392, 962, 74, 34, '#CFE3C8');
    s += pPlant(628, 1174, .95);
    s += pRug(360, 1200, 420);
  }

  /* ---------- library (law chapter) ---------- */
  if (kind === 'library') {
    const rows = [140, 300, 460, 620, 780];
    [40, 560].forEach(bx => {
      s += R(bx, 120, 120, 846, '#7A4A32', 6);
      rows.forEach(ry => {
        s += R(bx + 10, ry, 100, 14, P.woodL, 3);
        for (let i = 0; i < 5; i++) {
          const bh = 44 + ((i * 13 + ry) % 26);
          s += R(bx + 14 + i * 18, ry - bh + 14, 14, bh, ['#2E6B5F', '#C9A227', '#B5453F', '#7C9BB8', '#8FA98B', '#A85A3C'][(i + ry) % 6], 2);
        }
      });
    });
    s += `<rect x="188" y="908" width="344" height="18" rx="4" fill="${P.woodD}"/>
      <rect x="188" y="926" width="344" height="120" fill="#6B4430" rx="4"/>
      <rect x="230" y="866" width="86" height="42" rx="4" fill="#7C2331"/>
      <rect x="244" y="874" width="58" height="6" rx="2" fill="#E9CE74"/>
      <rect x="350" y="878" width="60" height="30" rx="4" fill="#2E6B5F"/>
      ${pLamp(470, 908)}`;
    s += pRug(360, 1170, 460, '#8A5A3A');
  }

  /* ---------- doorway (exit / cutaway) ---------- */
  if (kind === 'door') {
    s += `<rect x="0" y="0" width="720" height="1126" fill="#E7DCC2"/>
      <rect x="196" y="150" width="330" height="976" rx="10" fill="${P.woodD}"/>
      <rect x="214" y="168" width="294" height="958" fill="${night ? '#1B2331' : '#F2E7CC'}"/>
      <rect x="214" y="866" width="294" height="260" fill="#000" opacity=".08"/>
      ${pPlant(568, 1156, 1.1)}
      <rect x="0" y="1126" width="720" height="154" fill="url(#${U}fG)"/>`;
  }

  /* ---------- end card ---------- */
  if (kind === 'endcard') {
    s = `<svg viewBox="0 0 720 1280" preserveAspectRatio="xMidYMid slice" class="setSvg">
      <defs>${G(U + 'ecG', [[0, '#FBF3DF'], [1, '#F0E2C6']])}</defs>
      <rect width="720" height="1280" fill="url(#${U}ecG)"/>
      ${[0, 1, 2, 3, 4, 5].map(i => CC(70 + i * 118, 140 + (i % 2) * 60, 26 + (i % 3) * 10, ['#2E6B5F', '#C9705F', '#E0A94A', '#D98A9A'][i % 4], 'opacity=".16"')).join('')}
      <rect y="1126" width="720" height="154" fill="url(#${U}fG)"/>
      <rect y="1112" width="720" height="16" fill="#EFE6CE"/>`;
  }

  return s + '</svg>';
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
