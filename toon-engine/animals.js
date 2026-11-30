// Animals in the same flat style (side view, feet at 0,0, facing right; flip:-1 faces left).
// animal({species, color, spots, expr:'neutral'|'happy'|'sad'|'angry'|'surprised', mouth:true (talking), walk:phase, blink, scale})
const L = require('./lib');
const { C, g, path, circ, ell, rect, line } = L;

function eye(x, y, r, o) {
  let s = circ(x, y, r, '#fbf8f1', { sw: 2 });
  const lid = o.blink ? 0.95 : o.expr === 'sad' ? 0.45 : o.expr === 'angry' ? 0.4 : o.expr === 'sleepy' ? 0.75 : 0.15;
  s += circ(x + r * 0.25 + (o.look ?? 0) * r * 0.3, y + r * 0.1, r * 0.45, C.ink, { stroke: 'none' }) + circ(x + r * 0.4, y - r * 0.15, r * 0.14, '#fff', { stroke: 'none' });
  if (lid > 0.1) s += path(`M ${x - r - 1} ${y - r - 1} L ${x + r + 1} ${y - r - 1} L ${x + r + 1} ${y - r + 2 * r * lid} L ${x - r - 1} ${y - r + 2 * r * lid} Z`, o.lidColor ?? o.color, { sw: 0, stroke: 'none' }) + line(x - r, y - r + 2 * r * lid, x + r, y - r + 2 * r * lid, { sw: 2 });
  if (o.expr === 'angry') s += line(x - r, y - r - 4, x + r, y - r + 2, { sw: 3 });
  if (o.expr === 'sad') s += line(x - r, y - r + 1, x + r, y - r - 5, { sw: 3 });
  if (o.expr === 'surprised') s = circ(x, y, r * 1.15, '#fbf8f1', { sw: 2 }) + circ(x + r * 0.2, y, r * 0.4, C.ink, { stroke: 'none' });
  if (o.tears) s += path(`M ${x} ${y + r + 2} q 4 10 0 16 q -4 -6 0 -16 Z`, C.tear, { sw: 1.4, stroke: '#4d86b5' });
  return s;
}
const legs = (xs, top, len, col, o, w = 7) => xs.map((x, i) => { const ph = o.walk === undefined ? 0 : Math.sin(o.walk + (i % 2 ? Math.PI : 0)) * 7; return L.limbPublic([[x, top], [x + ph, -3]], col, w) + ell(x + ph, -3, w * 0.9, 3.5, o.hoof ?? C.ink, { sw: 1.4 }); }).join('');

const SPECIES = {
  cow(o) {
    const c = o.color ?? '#f2efe6', sp = o.spots ?? '#5a3d2a';
    let s = legs([-52, -36, 34, 50], -46, 0, c, o, 9);
    s += path('M -70 -70 C -72 -118 -40 -126 0 -124 C 40 -126 66 -116 68 -82 C 70 -52 50 -44 0 -44 C -50 -44 -68 -50 -70 -70 Z', c, { sw: 3 });
    s += path('M -30 -120 Q -10 -96 -26 -78 Q -48 -82 -46 -104 Z', sp, { stroke: 'none' }) + path('M 18 -110 Q 40 -100 32 -74 Q 14 -80 12 -96 Z', sp, { stroke: 'none' });
    s += path('M -70 -96 Q -84 -88 -82 -62 L -78 -58 Q -78 -84 -68 -90', 'none', { sw: 3 }) + ell(-80, -56, 4, 7, sp, { sw: 1.6 });
    s += ell(-2, -46, 14, 6, '#f0b2b2', { sw: 2 });
    const hy = -132 + (o.headBob ?? 0);
    s += g(path('M -6 -26 C -14 -6 -4 20 16 24 L 36 24 C 50 20 52 0 44 -20 C 36 -34 6 -36 -6 -26 Z', c, { sw: 3 }) + ell(30, 18, 20, 12, '#f2b9b0', { sw: 2.4 }) + circ(24, 18, 2, C.ink, { stroke: 'none' }) + circ(36, 18, 2, C.ink, { stroke: 'none' }) +
      path('M 0 -30 Q -6 -48 4 -50 M 36 -32 Q 44 -48 34 -52', 'none', { stroke: '#e8dcc0', sw: 5 }) + ell(-12, -18, 12, 6, c, { sw: 2.4, tf: 'rotate(-20 -12 -18)' }) + eye(24, -10, 7, { ...o, color: c }) +
      (o.mouth ? ell(30, 30, 8, 5, C.mouth, { sw: 2 }) : path('M 22 30 Q 30 34 38 30', 'none', { sw: 2 })), `translate(56 ${hy})`);
    return s;
  },
  goat(o) {
    const c = o.color ?? '#f2efe6';
    let s = legs([-24, -12, 14, 26], -28, 0, c, o, 4);
    s += ell(0, -40, 36, 18, c, { sw: 2.6 }) + path('M -34 -44 Q -44 -50 -42 -38', 'none', { sw: 2.4 });
    s += g(ell(0, 0, 13, 10, c, { sw: 2.4, tf: 'rotate(-20)' }) + path('M -6 -8 Q -8 -20 -14 -22 M 2 -9 Q 4 -20 -2 -24', 'none', { sw: 2.4 }) + eye(4, -2, 3.4, { ...o, color: c }) + (o.mouth ? ell(10, 7, 3, 2.4, C.mouth, { sw: 1.4 }) : '') + path('M 8 8 L 6 16 L 10 14', 'none', { sw: 1.6 }), `translate(38 ${-56 + (o.headBob ?? 0)})`);
    return s;
  },
  dog(o) {
    const c = o.color ?? '#c58b4e', ear = o.spots ?? L.shade(c, -0.35);
    const wag = Math.sin((o.t ?? 0) * 14) * 12;
    let s = path(`M -40 -44 Q -60 ${-70 + wag} -66 ${-60 + wag}`, 'none', { stroke: c, sw: 8 }) + path(`M -40 -44 Q -60 ${-70 + wag} -66 ${-60 + wag}`, 'none', { sw: 1.6 });
    s += legs([-30, -18, 18, 30], -34, 0, c, o, 7);
    s += ell(0, -46, 42, 18, c, { sw: 2.8 });
    s += g(circ(0, 0, 20, c, { sw: 2.8 }) + path('M 10 0 L 34 6 Q 38 14 28 16 L 10 14 Z', c, { sw: 2.6 }) + circ(34, 6, 4, C.ink, { stroke: 'none' }) + path('M -12 -14 Q -24 -6 -16 14 Q -8 6 -4 -12 Z', ear, { sw: 2.4 }) + eye(6, -6, 5, { ...o, color: c }) +
      (o.mouth ? path('M 14 16 Q 24 26 30 16 Z', C.mouth, { sw: 2 }) : path('M 14 16 Q 22 19 28 15', 'none', { sw: 2 })), `translate(40 ${-72 + (o.headBob ?? 0)})`);
    return s;
  },
  cat(o) {
    const c = o.color ?? '#8a8a8a', st = o.spots ?? L.shade(c, -0.3);
    const tail = Math.sin((o.t ?? 0) * 3) * 10;
    let s = path(`M -30 -30 Q -60 -40 ${-56 + tail} -86`, 'none', { stroke: c, sw: 7 }) + path(`M -30 -30 Q -60 -40 ${-56 + tail} -86`, 'none', { sw: 1.4 });
    s += legs([-22, -12, 12, 22], -24, 0, c, o, 5);
    s += ell(0, -34, 32, 14, c, { sw: 2.6 }) + line(-8, -46, -4, -26, { stroke: st, sw: 3 }) + line(6, -46, 8, -26, { stroke: st, sw: 3 });
    s += g(circ(0, 0, 17, c, { sw: 2.6 }) + path('M -14 -8 L -12 -26 L -2 -14 Z M 4 -15 L 14 -26 L 15 -8 Z', c, { sw: 2.4 }) + eye(-5, -2, 4.4, { ...o, color: c }) + eye(8, -2, 4.4, { ...o, color: c }) + path('M 0 6 l 2 3 l 2 -3 Z', '#e8a0a0', { sw: 1.2 }) +
      line(6, 9, 24, 6, { sw: 1.2 }) + line(6, 11, 24, 13, { sw: 1.2 }) + line(-4, 9, -20, 6, { sw: 1.2 }) + (o.mouth ? ell(2, 13, 3, 3, C.mouth, { sw: 1.2 }) : ''), `translate(34 ${-50 + (o.headBob ?? 0)})`);
    return s;
  },
  hen(o) {
    const c = o.color ?? '#b5652e';
    const peck = o.peck ? Math.max(0, Math.sin((o.t ?? 0) * 5)) * 14 : 0;
    let s = line(-6, -14, -8, 0, { stroke: '#d9a23a', sw: 3 }) + line(6, -14, 8, 0, { stroke: '#d9a23a', sw: 3 });
    s += path('M -26 -30 Q -40 -52 -30 -60 Q -22 -44 -16 -40 Q 0 -44 14 -36 Q 24 -20 8 -12 Q -18 -8 -26 -30 Z', c, { sw: 2.4 }) + path('M -18 -30 Q -6 -38 6 -28 Q -4 -20 -18 -30', L.shade(c, -0.2), { sw: 1.6 });
    s += g(circ(0, 0, 11, c, { sw: 2.4 }) + path('M -4 -10 Q -2 -18 2 -12 Q 6 -18 8 -9', '#d0342c', { sw: 1.6 }) + path('M 10 -1 L 18 2 L 10 5 Z', '#e7a53a', { sw: 1.6 }) + ell(8, 9, 3, 4, '#d0342c', { sw: 1.2 }) + eye(4, -2, 2.8, { ...o, color: c }), `translate(16 ${-40 + peck}) rotate(${peck})`);
    return s;
  },
  duck(o) {
    const c = o.color ?? '#f4f1e6';
    let s = line(-4, -12, -6, 0, { stroke: '#e7a53a', sw: 3 }) + line(6, -12, 6, 0, { stroke: '#e7a53a', sw: 3 });
    s += path('M -30 -26 Q -36 -46 -20 -42 Q 0 -44 16 -34 Q 26 -18 6 -10 Q -24 -8 -30 -26 Z', c, { sw: 2.4 }) + path('M -14 -30 Q 0 -34 8 -26', 'none', { sw: 1.6, op: 0.6 });
    s += g(circ(0, 0, 10, c, { sw: 2.4 }) + path('M 7 -2 Q 22 -2 22 3 Q 16 6 7 4 Z', '#e7a53a', { sw: 1.6 }) + eye(3, -3, 2.6, { ...o, color: c }), `translate(14 -44)`);
    return s;
  },
  crow(o) {
    const c = o.color ?? '#26262c';
    let s = line(-2, -10, -4, 0, { sw: 2.4 }) + line(4, -10, 4, 0, { sw: 2.4 });
    s += path('M -26 -22 L -40 -30 L -34 -18 Q -10 -6 8 -14 Q 16 -24 6 -32 Q -10 -36 -26 -22 Z', c, { sw: 2.2, stroke: '#0f0f12' });
    s += g(circ(0, 0, 9, c, { sw: 2.2, stroke: '#0f0f12' }) + path('M 7 -3 L 20 1 L 7 4 Z', '#3a3a40', { sw: 1.4 }) + eye(2, -2, 2.6, { ...o, color: c, lidColor: c }) + (o.mouth ? path('M 7 1 L 18 6 L 7 4 Z', C.mouth, { sw: 1 }) : ''), `translate(12 -36)`);
    return s;
  },
  buffalo(o) { return SPECIES.cow({ ...o, color: o.color ?? '#3d3a3a', spots: o.spots ?? '#2c2a2a' }); },
  horse(o) {
    const c = o.color ?? '#8a5a35', m = o.spots ?? '#3a2618';
    let s = legs([-54, -38, 36, 52], -60, 0, c, o, 8);
    s += path('M -70 -84 C -72 -130 -30 -136 10 -132 C 50 -134 70 -120 70 -90 C 70 -62 50 -56 0 -56 C -50 -56 -68 -62 -70 -84 Z', c, { sw: 3 }) + path('M -70 -110 Q -96 -96 -90 -60', 'none', { stroke: m, sw: 10 });
    s += g(path('M -10 10 L 0 -50 Q 10 -70 30 -62 L 56 -20 Q 62 -6 50 0 L 30 -6 L 18 14 Z', c, { sw: 3 }) + path('M -4 -40 Q 2 -66 22 -64 L 10 -20 Z', m, { sw: 2 }) + eye(30, -40, 5, { ...o, color: c }) + circ(52, -8, 2, C.ink, { stroke: 'none' }), `translate(56 -126)`);
    return s;
  },
};
/** draw an animal. o.species required. Feet at (0,0) facing right. */
function animal(o) {
  const f = SPECIES[o.species] || SPECIES.goat;
  const blink = o.t !== undefined && !o.noBlink ? ((o.t + (o.seed ?? 0) * 1.3) % 3.8) < 0.14 : false;
  const body = f({ ...o, blink, headBob: o.headBob ?? (o.t !== undefined ? Math.sin(o.t * 1.8 + (o.seed ?? 0)) * 1.5 : 0) });
  return g(ell(0, -1, 60, 6, 'rgba(60,40,20,0.16)', { stroke: 'none' }) + body, `scale(${o.flip ?? 1} 1)`);
}
module.exports = { animal, SPECIES: Object.keys(SPECIES) };
