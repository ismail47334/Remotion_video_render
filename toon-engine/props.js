// Story props in the same flat style. Every prop is drawn centred at (0,0) unless noted; size ≈ 60-120 units.
// PROPS[name](o) -> svg.  Used by the screenplay director for hand-held props (hold/give) and inserts.
const L = require('./lib');
const S = require('./scenes');
const { C, g, rect, path, circ, ell, line, text } = L;

function kanthaPattern(w, h, base = '#c9352b', thread = '#f4e2b0') {
  let s = rect(-w / 2, -h / 2, w, h, base, { sw: 2.6, rx: 4 }) + rect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 'none', { stroke: thread, sw: 2, rx: 2 });
  for (let y = -h / 2 + 18; y < h / 2 - 10; y += 14) s += path(`M ${-w / 2 + 12} ${y} ` + [...Array(Math.floor((w - 24) / 12))].map((_, i) => `l 6 ${i % 2 ? 3 : -3} l 6 ${i % 2 ? -3 : 3}`).join(' '), 'none', { stroke: thread, sw: 1.4, op: 0.85 });
  s += circ(0, 0, Math.min(w, h) * 0.18, 'none', { stroke: '#e9c24c', sw: 2.4 }) + circ(0, 0, Math.min(w, h) * 0.08, '#e9c24c', { sw: 1.4 });
  return s;
}
const PROPS = {
  money: (o = {}) => S.taka(0, 0, o.scale ?? 0.45, o.value ?? '১০০', o.color ?? '#8ea6c9'),
  letter: () => g(rect(-34, -24, 68, 48, '#fbf8f0', { sw: 2.2 }) + path('M -34 -24 L 0 4 L 34 -24', 'none', { sw: 1.8 })),
  phone: () => S.phoneSmall(0, 0, 1, false),
  bag: () => g(rect(-30, -24, 60, 46, '#3e5f8f', { rx: 4, sw: 2.8 }) + path('M -10 -24 L -10 -32 L 10 -32 L 10 -24', 'none', { sw: 2.6 })),
  file: () => S.fileFolder(0, 0, 0.9),
  baby: (o = {}) => g(ell(0, 0, 30, 17, '#f2e6c8', { sw: 2.6 }) + circ(20, -5, 11, o.skin ?? '#f2c592', { sw: 2.2 }) + path('M 16 -6 q 2 2 4 0 M 22 -6 q 2 2 4 0', 'none', { sw: 1.4 })),
  kantha: (o = {}) => g(kanthaPattern(o.w ?? 120, o.h ?? 70, o.color ?? '#c9352b')),
  kantha_folded: (o = {}) => g(kanthaPattern(110, 26, o.color ?? '#c9352b') + g(kanthaPattern(110, 26, '#2f6b8a'), 'translate(4 -24)') + g(kanthaPattern(110, 26, '#3b7a5a'), 'translate(-3 -48)')),
  needle: () => g(line(-18, 10, 18, -10, { stroke: '#9aa3a8', sw: 3 }) + path('M 18 -10 Q 40 -30 30 10 Q 24 30 50 20', 'none', { stroke: '#d0342c', sw: 1.6 })),
  sweets: () => g(rect(-40, -26, 80, 52, '#f4efe3', { sw: 2.6, rx: 4 }) + rect(-40, -26, 80, 14, '#c9352b', { sw: 2.2 }) + text(0, 14, 'মিষ্টি', { size: 18, fill: '#c9352b' })),
  prodip: () => g(
    path('M -36 -4 Q -37 18 0 20 Q 37 18 36 -4 Z', '#b4653c', { sw: 2.6 }) +
    path('M 31 -1 Q 48 -9 57 -24', 'none', { stroke: '#b4653c', sw: 9 }) +
    ell(0, -4, 32, 6, '#8d4a2c', { sw: 2 }) +
    line(56, -24, 58, -38, { stroke: '#3b2a20', sw: 2.8 }) +
    path('M 58 -38 q 10 -14 0 -28 q -10 14 0 28', '#f0a52e', { sw: 1.6 }) +
    path('M 58 -40 q 5 -8 0 -16 q -5 8 0 16', '#ffe08a', { sw: 0, stroke: 'none' }) +
    circ(58, -48, 18, '#f5b73c', { sw: 0, stroke: 'none', op: 0.16 })
  ),
  pot: (o = {}) => g(path('M -40 0 Q -44 -50 0 -54 Q 44 -50 40 0 Q 30 20 0 22 Q -30 20 -40 0 Z', '#3a3a3a', { sw: 3 }) + ell(0, -50, 40, 9, o.full === false ? '#2a2a2a' : '#f4f1e6', { sw: 2.4 })),
  plate: (o = {}) => g(ell(0, 0, 46, 12, '#d8dcdf', { sw: 2.4 }) + (o.empty ? '' : ell(0, -4, 26, 7, '#f4f1e6', { sw: 1.6 }))),
  umbrella: () => g(path('M -60 0 Q 0 -70 60 0 Z', '#2c2c34', { sw: 2.6 }) + line(0, -36, 0, 50, { sw: 3 }) + path('M 0 50 q 0 10 -10 10', 'none', { sw: 3 })),
  flower: () => g(line(0, 0, 0, 40, { stroke: '#3b7a5a', sw: 3 }) + [0, 72, 144, 216, 288].map(a => ell(Math.cos(a * Math.PI / 180) * 9, Math.sin(a * Math.PI / 180) * 9, 7, 5, '#e9708f', { sw: 1.4 })).join('') + circ(0, 0, 5, '#e9c24c', { sw: 1.2 })),
  book: () => g(rect(-30, -22, 60, 44, '#2f6b8a', { sw: 2.4, rx: 2 }) + line(0, -22, 0, 22, { sw: 1.6 })),
  glass: () => g(path('M -12 -24 L 12 -24 L 9 20 L -9 20 Z', '#e9f2f6', { sw: 2.2 }) + rect(-10, -4, 20, 22, '#c98a52', { sw: 0, stroke: 'none', op: 0.8 })),
};
/** framed portrait of a character head; deceased:true adds a flower garland and dark frame */
function portrait(L2, o, opts = {}) {
  const head = L2.head({ skin: C.skin, R: 61, ...o, __withHairBack: true }, o.R ?? 61, { ...L2.EXPR[opts.expr ?? 'neutral'] });
  let s = rect(-120, -150, 240, 300, opts.deceased ? '#3a2a20' : '#7b4d2f', { sw: 4, rx: 6 }) + rect(-100, -130, 200, 260, '#d9cdb4', { sw: 2.4 });
  s += `<defs><clipPath id="pf${opts.id ?? 'x'}"><rect x="-100" y="-130" width="200" height="260"/></clipPath></defs>` + g(g(head, 'translate(0 -10) scale(1.25)') + rect(-60, 70, 120, 80, o.top ?? '#f4efe3', { sw: 2.4 }), null, { clip: `url(#pf${opts.id ?? 'x'})` });
  if (opts.deceased) { // garland of marigolds draped over the frame
    let d = ''; for (let i = 0; i <= 16; i++) { const t = i / 16, x = -118 + t * 236, y = -150 + Math.sin(t * Math.PI) * 120; d += circ(x, y, 13, i % 2 ? '#f2a33a' : '#f6c94c', { sw: 1.6 }); }
    s += d + circ(0, -24, 15, '#f4efe3', { sw: 1.6 }) + circ(-22, -36, 12, '#f2a33a', { sw: 1.4 }) + circ(22, -36, 12, '#f6c94c', { sw: 1.4 });
  }
  return s;
}
module.exports = { PROPS, portrait, kanthaPattern, list: Object.keys(PROPS) };
