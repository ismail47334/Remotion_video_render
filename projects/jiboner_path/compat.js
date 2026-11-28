/* compat.js — keeps the tested reference look (sets, camera, narration bars,
   speech bubbles, crack fx from chars.js) while the CAST is drawn by Gemini's
   updated engine/characters.js: modular expressions, eye blinks, tear drops,
   audio-driven lip-sync and South-Asian outfits.
   Only shot() and castAppend() are overridden; everything else comes from chars.js. */

const ROLE = { salma: 'mother', kamal: 'brother', ruma: 'girl', ma: 'aunty', bhai: 'boy' };
const EXP = { soft: 'neutral', neutral: 'neutral', shock: 'shocked', surprise: 'shocked',
              worry: 'sad', sad: 'sad', anger: 'angry', think: 'neutral', happy: 'happy' };
const EMOTIONAL = tt => tt >= 30 && tt <= 101;   // tears only in the confession stretch

/* shot: scene + scaled reference set + camera layer + text overlay */
function shot(t0, t1, kind, o = {}) {
  const s = scene(t0, t1, Object.assign({ cap: false, whoosh: o.whoosh }, o.scene || {}));
  const wrap = el('div', 'shot', null, s, 'position:absolute;inset:0;overflow:hidden');
  const cam = el('div', 'camBox', null, wrap, 'position:absolute;inset:0;transform-origin:50% 55%');
  cam.innerHTML = setSVG(kind, o);
  const ov = el('div', 'ov', null, wrap, 'position:absolute;inset:0;z-index:20;pointer-events:none');
  const sh = { s, wrap, cam, ov, t0, t1 };
  cam._shot = sh;
  return sh;
}

/* cast: one character built from Characters.render(), two mouth layers */
function castAppend(node, t, opts = {}) {
  const sh = node._shot;
  const o = Object.assign({ x: 50, y: 0, h: 1080, z: 3, bob: 1 }, opts);
  const role = ROLE[o.key] || 'boy';
  const h = o.h, w = Math.round(h * 0.625);
  const base = { role, flip: !!o.flip, prop: o.prop || 'none', scale: 1 };

  const wrap = el('div', 'cast', null, node,
    `left:${o.x}%;bottom:${o.y}px;height:${h}px;width:${w}px;z-index:${o.z};transform:translateX(-50%)`);
  const motion = el('div', '', null, wrap, 'position:absolute;inset:0');
  const pose = el('div', '', null, motion, 'position:absolute;inset:0;transform-origin:50% 92%');
  const closed = el('div', '', null, pose, 'position:absolute;inset:0');
  const open = el('div', '', null, pose, 'position:absolute;inset:0;opacity:0');
  if (o.shadow !== false) el('div', 'sh', null, node,
    `left:${o.x}%;bottom:${o.y - 8}px;width:${h * .30}px;height:${h * .032}px;` +
    `background:radial-gradient(ellipse at center,rgba(0,0,0,.5),rgba(0,0,0,0) 70%);z-index:2;transform:translateX(-50%)`);

  let curExpr = null, eyes = [];
  function draw(expr, tt) {
    const tear = expr === 'sad' && (role === 'mother' || role === 'girl') && EMOTIONAL(tt);
    closed.innerHTML = Characters.render({ ...base, expression: expr, talking: false, tear });
    open.innerHTML = Characters.render({ ...base, expression: expr, talking: true, tear });
    eyes = [closed.querySelector('.eyes'), open.querySelector('.eyes')].filter(Boolean);
  }

  const exprList = (o.expr || []).map(([et, nm]) => [et === 0 ? (sh ? sh.t0 : 0) : et, EXP[nm] || 'neutral']);
  const headPts = (o.head || []).map(([ht, deg]) => [ht === 0 ? (sh ? sh.t0 : 0) : ht, deg]);
  const speak = o.speak || [];
  const t0 = o.t0 != null ? o.t0 : t;
  const t1 = o.t1 != null ? o.t1 : (sh ? sh.t1 : 1e9);
  const ph = (o.key.charCodeAt(0) * 1.7) % 4;

  draw(exprList.length ? exprList[0][1] : 'neutral', t0);

  HOOKS.push(tt => {
    if (tt < t0 - .05 || tt > t1 + .05) { wrap.style.display = 'none'; return; }
    wrap.style.display = '';

    /* entrance / exit */
    let tx = 0, ty = 0, op = 1;
    if (o.enter) {
      const p = Math.min(1, Math.max(0, (tt - o.enter.t) / (o.enter.d || .55)));
      const q = 1 - Math.pow(1 - p, 3);
      if (o.enter.from === 'left') tx = -(1 - q) * 320;
      if (o.enter.from === 'right') tx = (1 - q) * 320;
      if (o.enter.from === 'up') ty = (1 - q) * 70;
      op = q;
    }
    if (o.exit) {
      const p = Math.min(1, Math.max(0, (tt - o.exit.t) / (o.exit.d || .45)));
      op = Math.min(op, 1 - p);
      if (o.exit.to === 'right') tx += p * 320;
      if (o.exit.to === 'left') tx -= p * 320;
    }
    motion.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px)`;
    motion.style.opacity = op;

    /* expression */
    let e = exprList.length ? exprList[0][1] : 'neutral';
    for (const [et, nm] of exprList) if (tt >= et) e = nm;
    if (e !== curExpr) { curExpr = e; draw(e, tt); }

    /* head turn + gentle breathing sway */
    const sway = Math.sin(tt * .9 + t0 * .7) * .8 * o.bob;
    let deg = headPts.length ? headPts[0][1] : 0;
    for (let i = 0; i < headPts.length - 1; i++) {
      const [ta, da] = headPts[i], [tb, db] = headPts[i + 1];
      if (tt >= tb) deg = db;
      else if (tt >= ta) { const p = (tt - ta) / Math.max(.001, tb - ta); deg = da + (db - da) * p; }
    }
    const speaking = speak.some(([a, b]) => tt >= a && tt <= b);
    const nod = speaking ? Math.sin(tt * 6.4) * 2.2 : Math.sin(tt * 1.1 + t0) * .8;
    pose.style.transform = `rotate(${(deg * .16 + sway + nod * .2).toFixed(2)}deg)`;

    /* blink */
    const bl = ((tt + ph) % (3.2 + (o.key.length % 3) * .8)) < .11;
    for (const g of eyes) g.setAttribute('transform', bl ? 'translate(150 131) scale(1 .12) translate(-150 -131)' : '');

    /* lip-sync from the real audio envelope */
    const f = speaking ? (typeof mouthOpen === 'function' ? mouthOpen(tt) : ((typeof LIP !== 'undefined' && LIP[Math.round(tt * 30)]) || 0)) : 0;
    open.style.opacity = f > .28 ? 1 : 0;
    closed.style.opacity = f > .28 ? 0 : 1;
  });
  return wrap;
}
