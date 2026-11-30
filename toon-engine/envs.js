// =====================================================================================
//  ENVIRONMENT DESIGNER — location spec -> scene.  Every scene is 1920x1080 (road/street 3840 wide).
//  spec = { id, type, time: 'morning'|'day'|'golden'|'dusk'|'night', weather: 'clear'|'rain'|'fog',
//           extras: ['cow','goat','hens','duck','dog','cat','crow','tube_well','clothesline','haystack','bicycle','rickshaw','boat','tree','banana'],
//           sign: 'text on a sign board', board: 'blackboard text', wall: '#hex', variant: 'poor'|'rich' }
//  kit(spec) -> { draw(ctx) -> svg, post(ctx) -> svg overlay (inside camera), floor, sc, slots:[x...], bw }
//  floor = y of the actors' feet, sc = actor scale, slots = good x positions for up to 4 actors.
// =====================================================================================
const L = require('./lib');
const S = require('./scenes');
const { animal } = require('./animals');
const { C, g, rect, text, line, path, ell, circ } = L;
const W = 1920, H = 1080;
const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lg = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
const SKY = { morning: ['#b9cbd2', '#efe3c4'], day: ['#aebbbd', '#d8d9cc'], golden: ['#e9b76f', '#f6dca5'], dusk: ['#6f7090', '#c99a7a'], night: ['#141a30', '#2a3150'] };
const sky = (time, w = W, h = 700) => { const [a, b] = SKY[time] ?? SKY.day; const id = 'sk' + time + w; return lg(id, a, b) + `<rect width="${w}" height="${h}" fill="url(#${id})"/>` + (time === 'night' ? circ(w * 0.8, 120, 34, '#f3efd8', { stroke: 'none' }) + [...Array(30)].map((_, i) => circ((i * 197) % w, (i * 83) % 400, 1.6, '#fff', { stroke: 'none', op: 0.7 })).join('') : ''); };
const ground = (y, c1 = '#cdb07a', c2 = '#dcc394', w = W) => lg('gr' + y + c1, c1, c2) + `<rect y="${y}" width="${w}" height="${H - y}" fill="url(#gr${y}${c1})"/>` + line(0, y, w, y, { sw: 3 });

// ---------------------------------------------------------------- props
const P = {
  tube_well: (x, y, s = 1) => g(rect(-10, -150, 20, 150, '#4a6b4a', { sw: 2.6 }) + path('M 6 -130 L 70 -150 L 74 -140 L 10 -118 Z', '#4a6b4a', { sw: 2.4 }) + path('M -10 -110 L -40 -100 L -40 -88 L -10 -96 Z', '#4a6b4a', { sw: 2.2 }) + rect(-40, 0, 80, 14, '#9a9a90', { sw: 2.4 }), `translate(${x} ${y}) scale(${s})`),
  clothesline: (x, y, s = 1) => g(line(-200, -170, -200, 0, { stroke: '#7a5a3a', sw: 5 }) + line(200, -170, 200, 0, { stroke: '#7a5a3a', sw: 5 }) + path('M -200 -160 Q 0 -130 200 -160', 'none', { sw: 2 }) + path('M -120 -148 L -60 -143 L -64 -70 L -116 -74 Z', '#c9352b', { sw: 2 }) + path('M -30 -140 L 40 -140 L 38 -60 L -28 -60 Z', '#3f6a9e', { sw: 2 }) + path('M 70 -144 L 130 -150 L 132 -96 L 72 -92 Z', '#e9c24c', { sw: 2 }), `translate(${x} ${y}) scale(${s})`),
  haystack: (x, y, s = 1) => g(L.haystack(0, 0, 220, 250), `translate(${x} ${y}) scale(${s})`),
  tree: (x, y, s = 1, c = '#5f8a3e') => g(rect(-14, -220, 28, 220, '#7b5a3a', { sw: 2.6 }) + circ(0, -260, 110, c, { sw: 3 }) + circ(-80, -210, 70, c, { sw: 3 }) + circ(80, -210, 74, c, { sw: 3 }) + circ(-30, -300, 60, L.shade(c, 0.12), { stroke: 'none', op: 0.6 }), `translate(${x} ${y}) scale(${s})`),
  banana: (x, y, s = 1) => L.banana(x, y, 300 * s, s, 1),
  coconut: (x, y, s = 1) => L.coconut(x, y, 340 * s, s, 10),
  bicycle: (x, y, s = 1) => g(circ(-46, -30, 30, 'none', { sw: 4 }) + circ(46, -30, 30, 'none', { sw: 4 }) + path('M -46 -30 L -10 -30 L 20 -70 L -24 -70 Z M -10 -30 L 46 -30 M 20 -70 L 46 -30 M 20 -70 L 16 -84 L 30 -86', 'none', { stroke: '#c0392b', sw: 4 }) + rect(-34, -78, 24, 7, '#222', { rx: 3, sw: 1.6 }), `translate(${x} ${y}) scale(${s})`),
  rickshaw: (x, y, s = 1) => g(circ(-80, -36, 34, 'none', { sw: 4 }) + circ(60, -36, 34, 'none', { sw: 4 }) + circ(-160, -24, 24, 'none', { sw: 4 }) + path('M 0 -150 Q 30 -170 90 -150 L 100 -60 L -10 -60 Z', '#2f6b8a', { sw: 3 }) + rect(-10, -80, 110, 26, '#c0392b', { sw: 2.6 }) + path('M -10 -66 L -160 -40 M -120 -40 L -120 -90 L -100 -92', 'none', { sw: 4 }) + path('M 5 -146 L 85 -146 L 92 -110 L 0 -110 Z', '#e9c24c', { sw: 2, op: 0.9 }), `translate(${x} ${y}) scale(${s})`),
  boat: (x, y, s = 1) => g(path('M -200 -20 Q 0 40 200 -20 L 170 -50 L -170 -50 Z', '#7b4d2f', { sw: 3 }) + path('M -100 -50 Q 0 -120 100 -50 Z', '#a8875a', { sw: 3 }) + line(-60, -95, 60, -95, { sw: 1.6, op: 0.5 }), `translate(${x} ${y}) scale(${s})`),
  bench: (x, y, s = 1) => g(rect(-140, -60, 280, 16, '#8a5a3a', { sw: 2.6 }) + rect(-120, -44, 14, 44, '#6a4428', { sw: 2 }) + rect(106, -44, 14, 44, '#6a4428', { sw: 2 }), `translate(${x} ${y}) scale(${s})`),
  lamp_post: (x, y, s = 1) => g(rect(-6, -420, 12, 420, '#3b4052', { sw: 2 }) + rect(-40, -432, 80, 18, '#3b4052', { sw: 2, rx: 4 }), `translate(${x} ${y}) scale(${s})`),
};
const ANIMALS = { cow: ['cow', 1.2], goat: ['goat', 1.1], hens: ['hen', 1.1], hen: ['hen', 1.1], duck: ['duck', 1.1], ducks: ['duck', 1.1], dog: ['dog', 1.1], cat: ['cat', 1.0], crow: ['crow', 1.0], buffalo: ['buffalo', 1.2], horse: ['horse', 1.1] };
function extras(list, c, zone) { // zone = {y, xs:[...]} background band behind the actors
  let s = ''; (list || []).forEach((e, i) => {
    const x = zone.xs[i % zone.xs.length], y = zone.y;
    if (ANIMALS[e]) { const [sp, sc] = ANIMALS[e]; const n = e.endsWith('s') && e !== 'hens' ? 1 : e === 'hens' || e === 'ducks' ? 2 : 1;
      for (let k = 0; k < n; k++) s += g(animal({ species: sp, t: c.T, seed: i * 3 + k, flip: (i + k) % 2 ? -1 : 1, peck: sp === 'hen' }), `translate(${x + k * 70} ${y + k * 8}) scale(${sc * zone.s})`); }
    else if (P[e]) s += P[e](x, y, zone.s);
  });
  return s;
}

// ---------------------------------------------------------------- weather / time overlays (inside camera)
function overlay(spec, c, w = W) {
  let s = '';
  const t = spec.time ?? 'day';
  if (t === 'dusk') s += `<rect width="${w}" height="${H}" fill="#3a3560" opacity=".25" style="mix-blend-mode:multiply"/>`;
  if (t === 'night' && !spec.indoor) s += `<rect width="${w}" height="${H}" fill="#1b2140" opacity=".55" style="mix-blend-mode:multiply"/>`;
  if (t === 'golden') s += `<rect width="${w}" height="${H}" fill="#f0b060" opacity=".18" style="mix-blend-mode:multiply"/>`;
  if (spec.weather === 'rain') {
    s += `<rect width="${w}" height="${H}" fill="#3b4a5a" opacity=".3" style="mix-blend-mode:multiply"/>`;
    const r = rng(5); let d = '';
    for (let i = 0; i < 160; i++) { const x = (r() * (w + 200) + c.T * 900 * (0.8 + r() * 0.4)) % (w + 200) - 100, y = (r() * H + c.T * 1400) % H; d += `M ${x.toFixed(0)} ${y.toFixed(0)} l -10 34 `; }
    s += `<path d="${d}" stroke="#dfe8f0" stroke-width="2" opacity=".55" fill="none"/>`;
  }
  if (spec.weather === 'fog') s += `<rect width="${w}" height="${H}" fill="#e8ecef" opacity=".35"/>`;
  return s;
}

// ---------------------------------------------------------------- location builders
const B = {};
B.village_home = (sp) => ({ draw: (c) => L.sceneVillage({ sky: { sky1: SKY[sp.time === 'night' ? 'night' : sp.time ?? 'day'][0], sky2: SKY[sp.time === 'night' ? 'night' : sp.time ?? 'day'][1] } }) + extras(sp.extras, c, { y: 760, xs: [1300, 260, 1600, 480], s: 0.9 }), floor: 965, sc: 1.5, slots: [820, 1080, 600, 1300] });
B.tin_house = (sp) => ({ draw: (c) => L.sceneMember().replace('মেম্বার কামাল', sp.sign ?? '') + extras(sp.extras, c, { y: 760, xs: [1500, 300, 1700, 520], s: 0.9 }), floor: 965, sc: 1.5, slots: [820, 1080, 600, 1300] });
B.courtyard = (sp) => ({ draw: (c) => { let s = sky(sp.time) + rect(-5, 160, W + 10, 480, sp.wall ?? '#c98a52', { sw: 3 }); const r = rng(3); for (let i = 0; i < 22; i++) s += ell(r() * W, 200 + r() * 400, 30, 8, '#b37143', { stroke: 'none', op: 0.5 });
  s += door(860, 260, 200, 380, '#3f8ea2') + rect(-5, 130, W + 10, 40, '#d9b35c', { sw: 3 }) + ground(640) + P.tube_well(1500, 860, 1) + P.clothesline(420, 720, 1) + extras(sp.extras, c, { y: 790, xs: [1250, 300, 1650, 650], s: 0.9 }); return s; }, floor: 970, sc: 1.55, slots: [800, 1100, 560, 1340] });
B.room = (sp) => ({ draw: (c) => S.room({ night: sp.time === 'night', clock: sp.clock ?? (sp.time === 'night' ? [23, 0] : [9, 15]), doorOpen: sp.doorOpen ?? 1, lantern: true }) + extras(sp.extras, c, { y: 860, xs: [1000, 1400], s: 0.9 }), post: () => sp.time === 'night' ? S.nightTint(1, 1250, 640) : '', floor: 1000, sc: 1.6, slots: [700, 1050, 1350, 420], indoor: true });
B.kitchen = (sp) => ({ draw: (c) => { let s = rect(-5, -5, W + 10, 820, sp.wall ?? '#a8784e', { sw: 0, stroke: 'none' }); const r = rng(8); for (let i = 0; i < 30; i++) s += ell(r() * W, r() * 760, 26, 7, '#7a5236', { stroke: 'none', op: 0.45 });
  s += rect(120, 140, 220, 180, '#2a1c14', { sw: 3 }) + [1, 2, 3].map(i => rect(120 + i * 55 - 4, 140, 8, 180, '#7b4d2f', { sw: 1.4 })).join('');
  s += rect(1200, 220, 520, 14, '#6a4428', { sw: 2.4 }) + rect(1200, 380, 520, 14, '#6a4428', { sw: 2.4 }) + [[1240, 220], [1330, 220], [1440, 220], [1560, 220], [1260, 380], [1400, 380], [1540, 380], [1640, 380]].map(([x, y], i) => i % 2 ? path(`M ${x - 30} ${y} Q ${x - 34} ${y - 60} ${x} ${y - 64} Q ${x + 34} ${y - 60} ${x + 30} ${y} Z`, '#b0683c', { sw: 2.4 }) : rect(x - 26, y - 44, 52, 44, '#9aa3a8', { sw: 2.4, rx: 6 })).join('');
  s += rect(-5, 800, W + 10, 290, '#8a6444', { sw: 3 });
  // mud stove (chula) with fire + pot
  const fl = 0.8 + 0.2 * Math.sin(c.T * 17) * Math.sin(c.T * 5);
  s += `<circle cx="760" cy="820" r="${220 * fl}" fill="url(#glow)" opacity=".9"/>` + path('M 640 860 L 650 760 Q 760 720 870 760 L 880 860 Z', '#b07a4e', { sw: 3 }) + path('M 720 860 Q 760 800 800 860 Z', '#2a1408', { sw: 2.4 }) + path(`M 735 856 Q ${745 + 6 * fl} ${815 - 10 * fl} 760 830 Q ${770 - 4 * fl} ${805 - 14 * fl} 785 856 Z`, '#f0902a', { sw: 1.6 });
  s += path('M 690 760 Q 690 680 760 676 Q 830 680 830 760 Z', '#3a3a3a', { sw: 3 }) + ell(760, 680, 70, 12, '#4a4a4a', { sw: 2.4 }) + [0, 1, 2].map(k => path(`M ${740 + k * 20} 660 q 10 -20 0 -40`, 'none', { stroke: '#e8e8e8', sw: 3, op: 0.5 + 0.3 * Math.sin(c.T * 3 + k) })).join('');
  s += [0, 1, 2, 3, 4].map(k => rect(980 + k * 10, 830 - k * 14, 160, 14, '#8a5a32', { sw: 2, rx: 6 })).join('') + extras(sp.extras, c, { y: 900, xs: [1500, 300], s: 0.9 });
  return s; }, floor: 1010, sc: 1.6, slots: [480, 1300, 1600, 250], indoor: true });
B.classroom = (sp) => ({ draw: (c) => { let s = S.examHall(c.T).replace('নিয়োগ পরীক্ষা', sp.board ?? 'বাংলা').replace('সময়: ২ ঘণ্টা  ·  পূর্ণমান: ১০০', sp.board2 ?? 'আজকের পড়া'); return s; }, floor: 1060, sc: 1.3, slots: [960, 1300, 620, 1560], indoor: true, classroom: true });
B.exam_hall = (sp) => ({ draw: (c) => S.examHall(c.T), floor: 1060, sc: 1.12, slots: [960, 560, 1360], indoor: true, classroom: true });
B.office = (sp) => ({ draw: () => S.office(), floor: 1000, sc: 1.6, slots: [700, 1150, 1450], indoor: true, desk: true });
B.corridor = (sp) => ({ draw: () => S.corridor({ clock: [11, 0] }).replace('ইন্টারভিউ কক্ষ', sp.sign ?? 'অফিস'), floor: 960, sc: 1.4, slots: [700, 1050, 400, 1300], indoor: true });
B.hospital = (sp) => ({ draw: () => L.sceneHospital().replace('প্রসূতি বিভাগ', sp.sign ?? 'হাসপাতাল'), floor: 960, sc: 1.4, slots: [820, 1100, 560, 1350], indoor: true });
B.field = (sp) => ({ draw: (c) => L.sceneField() + extras(sp.extras, c, { y: 820, xs: [1400, 300, 1650], s: 0.9 }), floor: 960, sc: 1.4, slots: [820, 1100, 560, 1350] });
B.desert = (sp) => ({ draw: () => L.sceneDesert(), floor: 960, sc: 1.4, slots: [800, 1120, 560, 1380] });
B.alley = (sp) => ({ draw: (c) => S.alley(c.T), floor: 1000, sc: 1.5, slots: [1180, 900, 700] });
B.road = (sp) => ({ draw: (c) => S.road({ dusk: ['dusk', 'night'].includes(sp.time) }) + extras(sp.extras, c, { y: 820, xs: [2600, 1300, 3200], s: 0.9 }), floor: 1010, sc: 1.3, slots: [1900, 2150, 1650, 2400], bw: 3840, walk: true });
B.market = (sp) => ({ draw: (c) => { let s = sky(sp.time) + ground(700, '#b59a74', '#c9b08a'); const cols = [['#c0392b', '#f4efe3'], ['#2f6b8a', '#f4efe3'], ['#3b7a5a', '#e9c24c'], ['#e0703a', '#f4efe3']];
  for (let i = 0; i < 4; i++) { const x = 40 + i * 470; s += rect(x, 380, 420, 320, '#8a6a4a', { sw: 3 }) + rect(x + 20, 520, 380, 180, '#6a4a30', { sw: 2.6 });
    for (let k = 0; k < 7; k++) s += path(`M ${x - 20 + k * 66} 380 L ${x + 46 + k * 66} 380 L ${x + 40 + k * 66} 330 L ${x - 14 + k * 66} 330 Z`, cols[i][k % 2], { sw: 2.2 });
    const vc = [['#d0342c', '#e0703a', '#3b7a5a'], ['#e9c24c', '#7a4c8a', '#3b7a5a'], ['#e0703a', '#c0392b', '#f4efe3'], ['#3b7a5a', '#e9c24c', '#d0342c']][i];
    for (let k = 0; k < 14; k++) s += circ(x + 50 + (k % 7) * 52, 500 - Math.floor(k / 7) * 26, 16, vc[k % 3], { sw: 2 });
    s += rect(x + 140, 400, 140, 40, '#fbf8f0', { sw: 2, rx: 4 }) + text(x + 210, 430, ['সবজি', 'মুদি', 'ফল', 'মাছ'][i], { size: 26 }); }
  return s + extras(sp.extras, c, { y: 800, xs: [300, 1650], s: 0.9 }); }, floor: 990, sc: 1.45, slots: [820, 1100, 560, 1360] });
B.tea_stall = (sp) => ({ draw: (c) => { let s = sky(sp.time) + ground(680) + P.tree(200, 690, 1.1) + P.tree(1780, 690, 1.0);
  s += rect(560, 300, 800, 380, '#8a6a4a', { sw: 3 }) + path('M 520 300 L 1400 300 L 1360 240 L 560 240 Z', '#7e8fa8', { sw: 3 }) + rect(600, 420, 720, 160, '#4a3424', { sw: 2.6 }) + rect(560, 580, 800, 100, '#a07850', { sw: 3 });
  s += rect(800, 254, 320, 44, '#f4efe3', { sw: 2.4, rx: 4 }) + text(960, 288, sp.sign ?? 'চায়ের দোকান', { size: 30 });
  for (let k = 0; k < 6; k++) s += rect(640 + k * 46, 470, 36, 52, '#f4e2b0', { sw: 2, rx: 6, op: 0.95 }) + circ(658 + k * 46, 500, 10, ['#d0342c', '#e9c24c', '#3b7a5a'][k % 3], { stroke: 'none' });
  s += path('M 1110 560 L 1120 500 Q 1160 480 1200 500 L 1210 560 Z', '#9aa3a8', { sw: 2.6 }) + path('M 1200 510 L 1240 490', 'none', { sw: 4 }) + [0, 1].map(k => path(`M ${1150 + k * 20} 470 q 10 -20 0 -40`, 'none', { stroke: '#f4f4f4', sw: 3, op: 0.6 })).join('');
  s += P.bench(960, 860, 1.4) + extras(sp.extras, c, { y: 780, xs: [1600, 300], s: 0.9 }); return s; }, floor: 990, sc: 1.45, slots: [700, 1220, 960, 450] });
B.river = (sp) => ({ draw: (c) => { let s = sky(sp.time, W, 560); s += path('M 0 520 Q 300 480 600 510 Q 1000 470 1400 505 Q 1700 480 1920 500 L 1920 560 L 0 560 Z', '#5f8a3e', { sw: 2.6 });
  for (let i = 0; i < 7; i++) s += L.coconut(150 + i * 280, 520, 160, 0.55, i % 2 ? 8 : -8);
  s += rect(-5, 556, W + 10, 230, sp.time === 'night' ? '#1e2c44' : '#6f9fb8', { sw: 2.6 });
  for (let i = 0; i < 26; i++) { const x = (i * 157 + c.T * 30) % (W + 100) - 50, y = 590 + (i * 37) % 180; s += path(`M ${x} ${y} q 20 -6 40 0`, 'none', { stroke: '#d9eef6', sw: 2.4, op: 0.7 }); }
  s += g(P.boat(0, 0, 1), `translate(${1300 + Math.sin(c.T * 0.5) * 20} ${700 + Math.sin(c.T * 1.6) * 4})`);
  s += path('M -5 780 L 1925 760 L 1925 1085 L -5 1085 Z', '#c9b08a', { sw: 3 }) + [0, 1, 2].map(k => rect(300 + k * 30, 760 + k * 22, 360 - k * 60, 22, '#a8a090', { sw: 2 })).join('');
  return s + extras(sp.extras, c, { y: 860, xs: [1650, 150], s: 0.85 }); }, floor: 1000, sc: 1.45, slots: [820, 1100, 560, 1360] });
B.pond = (sp) => ({ draw: (c) => { let s = sky(sp.time) + ground(600, '#6f9a4d', '#7faa5a'); for (let i = 0; i < 6; i++) s += L.coconut(120 + i * 340, 610, 230, 0.7, i % 2 ? 10 : -10);
  s += ell(960, 760, 700, 140, sp.time === 'night' ? '#1e2c44' : '#5f93ad', { sw: 3 }); for (let i = 0; i < 14; i++) s += path(`M ${500 + (i * 71) % 900} ${700 + (i * 23) % 110} q 18 -5 36 0`, 'none', { stroke: '#d9eef6', sw: 2.2, op: 0.7 });
  s += [0, 1, 2].map(k => rect(860 + k * 10, 880 - k * 20, 200 - k * 20, 22, '#a8a090', { sw: 2 })).join('') + rect(-5, 900, W + 10, 190, '#6f9a4d', { sw: 3 });
  return s + extras(sp.extras, c, { y: 760, xs: [700, 1200], s: 0.8 }); }, floor: 1010, sc: 1.45, slots: [560, 1360, 820, 1100] });
B.city_street = (sp) => ({ draw: (c) => { const w = 3840; let s = sky(sp.time, w) + ground(760, '#8a8a86', '#9a9a94', w);
  const r = rng(12); for (let i = 0; i < 14; i++) { const x = i * 280, h = 360 + r() * 260, col = ['#c9b79c', '#b8a48a', '#a7b4bf', '#cfa98a', '#9aa98a'][i % 5]; s += rect(x, 760 - h, 260, h, col, { sw: 3 }); for (let yy = 760 - h + 30; yy < 700; yy += 70) for (let xx = x + 24; xx < x + 230; xx += 60) s += rect(xx, yy, 34, 40, sp.time === 'night' ? (r() > 0.5 ? '#f3d27a' : '#2a3040') : '#5f7f99', { sw: 2 }); s += rect(x + 30, 700, 200, 40, ['#c0392b', '#2f6b8a', '#3b7a5a', '#e0703a'][i % 4], { sw: 2 }); }
  s += rect(-5, 820, w + 10, 140, '#5a5a5a', { sw: 2.6 }); for (let x = 0; x < w; x += 220) s += rect(x + 40, 884, 120, 8, '#f4efe3', { sw: 0, stroke: 'none' });
  s += P.rickshaw(900 + (c.T * 40) % 800, 900, 1) + P.lamp_post(1500, 820) + P.lamp_post(2700, 820);
  return s; }, floor: 1040, sc: 1.4, slots: [1900, 2150, 1650, 2400], bw: 3840, walk: true });
B.mosque = (sp) => ({ draw: (c) => { let s = sky(sp.time) + ground(680) + rect(-5, 560, W + 10, 120, '#6f9a4d', { sw: 3 });
  s += rect(560, 330, 800, 350, '#f1f0ea', { sw: 3 }) + path('M 760 330 Q 760 160 960 140 Q 1160 160 1160 330 Z', '#f6f6f2', { sw: 3 }) + circ(960, 130, 10, '#e3b23c', { sw: 2 }) + path('M 600 330 Q 600 250 680 240 Q 760 250 760 330 Z M 1160 330 Q 1160 250 1240 240 Q 1320 250 1320 330 Z', '#f6f6f2', { sw: 3 });
  for (let i = 0; i < 5; i++) s += path(`M ${620 + i * 150} 680 L ${620 + i * 150} 520 Q ${670 + i * 150} 440 ${720 + i * 150} 520 L ${720 + i * 150} 680 Z`, '#3b7a5a', { sw: 2.6 });
  s += rect(1440, 180, 50, 500, '#f1f0ea', { sw: 3 }) + path('M 1430 180 Q 1465 100 1500 180 Z', '#3b7a5a', { sw: 2.6 });
  return s + extras(sp.extras, c, { y: 780, xs: [300, 1700], s: 0.9 }); }, floor: 980, sc: 1.45, slots: [820, 1100, 560, 1360] });
B.school = (sp) => ({ draw: (c) => { let s = sky(sp.time) + ground(700, '#7faa5a', '#8cb866'); s += rect(360, 280, 1200, 420, '#b5543c', { sw: 3 }) + rect(340, 250, 1240, 40, '#8a3a2a', { sw: 3 });
  for (let i = 0; i < 6; i++) s += rect(420 + i * 190, 360, 110, 130, '#3a4a5a', { sw: 2.6 }) + rect(420 + i * 190, 540, 110, 160, i === 3 ? '#3f8ea2' : '#3a4a5a', { sw: 2.6 });
  s += rect(760, 290, 400, 54, '#f4efe3', { sw: 2.4, rx: 4 }) + text(960, 328, sp.sign ?? 'সরকারি প্রাথমিক বিদ্যালয়', { size: 28 });
  s += line(1720, 700, 1720, 300, { sw: 5 }) + rect(1722, 300, 120, 76, '#006a4e', { sw: 2 }) + circ(1774, 338, 22, '#f42a41', { stroke: 'none' });
  return s + extras(sp.extras, c, { y: 800, xs: [200, 1800], s: 0.9 }); }, floor: 990, sc: 1.45, slots: [820, 1100, 560, 1360] });
B.bamboo_grove = (sp) => ({ draw: (c) => { let s = sky(sp.time) + ground(720, '#7a8a4a', '#8a9a55'); const r = rng(4);
  for (let i = 0; i < 26; i++) { const x = r() * W, sw = 14 + r() * 8, cl = ['#7a9a45', '#6a8a3a', '#8aaa55'][i % 3]; s += rect(x, -10, sw, 740, cl, { sw: 2 }); for (let y = 60; y < 720; y += 90) s += line(x, y, x + sw, y, { sw: 2 }); }
  for (let i = 0; i < 40; i++) s += ell((i * 137) % W, 40 + (i * 53) % 220, 90, 34, ['#6f9a45', '#5f8a3a', '#82aa55'][i % 3], { sw: 2, tf: `rotate(${(i * 29) % 40 - 20} ${(i * 137) % W} ${40 + (i * 53) % 220})` });
  return s + extras(sp.extras, c, { y: 820, xs: [300, 1650], s: 0.9 }); }, floor: 990, sc: 1.45, slots: [820, 1100, 560, 1360] });
B.blank = (sp) => ({ draw: () => `<rect width="${W}" height="${H}" fill="${sp.wall ?? '#5c4434'}"/><circle cx="960" cy="560" r="760" fill="#8a6a4e" opacity=".55"/>`, floor: 1260, sc: 2.3, slots: [960, 700, 1220], indoor: true });
function door(x, y, w, h, c) { return rect(x - 12, y - 12, w + 24, h + 12, '#7b4d2f', { sw: 3 }) + rect(x, y, w, h, c, { sw: 2.6 }) + line(x + w / 2, y, x + w / 2, y + h, { sw: 2.4 }); }

/** kit(spec) -> {draw(c) (scene incl. weather/time overlay), floor, sc, slots, bw, indoor, walk, desk} */
function kit(spec) {
  const b = (B[spec.type] ?? B.village_home)(spec);
  const k = { ...b, bw: b.bw ?? W, spec };
  const post = b.post ?? (() => '');
  k.draw = (c) => b.draw(c) + post(c) + overlay({ ...spec, indoor: b.indoor }, c, k.bw);
  return k;
}
module.exports = { kit, TYPES: Object.keys(B), PROPS: Object.keys(P), ANIMAL_EXTRAS: Object.keys(ANIMALS), props: P };
