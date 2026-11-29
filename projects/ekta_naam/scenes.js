/* ============================================================
   Law 7 · «একটা নাম» — ~20 s LOOK SAMPLE
   Voice (trimmed) 0.00–20.60 s · silent end card to 24.30 s.
   Scenes follow SRT cues 1–12 (0 → 20.08 s):

     S1  -0.05–2.40  একটা নাম... শুধু একটা নাম।           (cues 1–2)
     S2   2.40–7.90  রিপোর্টে লেখা হয়নি → চাকরি শেষ       (cues 3–5)
     S3   7.90–14.60 টিম লিড → অন্যের কাজ নিজের নামে       (cues 6–9)
     S4  14.60–20.60 নতুন ছিল মিতু → ক্যাম্পেইন            (cues 10–12)
     S5  20.60–24.30 end card · cast + সাবস্ক্রাইব

   Authored in 720x1280 space; config.json outputs 1080x1920
   (theme.css scales #stage 1.5x). Captions come from words.js,
   mouth movement from lip.js.
   ============================================================ */

/* reference-style subtitles: 2–3 words, gold keywords */
window.CAPTION = {
  maxWords: 3,
  highlight: ['নাম', 'চাকরি', 'শেষ', 'মিতু', 'ক্যাম্পেইন', 'নতুন', 'বড়', 'রিপোর্টে']
};

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const bn = n => String(n).replace(/[0-9]/g, d => BN[+d]);

const F = {
  wide:  { h: 1010, y: 70 },
  med:   { h: 1160, y: -120 },
  close: { h: 1540, y: -620 },
  table: { h: 1040, y: -20 }
};
function add(sh, key, x, t, fr, o = {}) {
  const f = F[fr];
  return castAppend(sh.cam, t, Object.assign({ key, x, y: f.y, h: f.h }, o));
}

/* shot() that KEEPS captions (the template's shot() forces cap:false) */
function shot(t0, t1, kind, o = {}) {
  const s = scene(t0, t1, Object.assign({ whoosh: o.whoosh }, o.scene || {}));
  const wrap = el('div', 'shot', null, s, 'position:absolute;inset:0;overflow:hidden');
  const camBox = el('div', 'camBox', null, wrap, 'position:absolute;inset:0;transform-origin:50% 55%');
  camBox.innerHTML = setSVG(kind, o);
  const ov = el('div', 'ov', null, wrap, 'position:absolute;inset:0;z-index:20;pointer-events:none');
  return { s, wrap, cam: camBox, ov, t0, t1 };
}

function topchip(sh, text, t, o = {}) {
  const node = el('div', 'topchip', `<i class="dot"></i><span>${text}</span>`, sh.ov);
  A(node, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], t, .4, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .25, EIO, 'forwards');
  return node;
}
function punchText(sh, txt, t, style, o = {}) {
  const node = el('div', '', txt, sh.ov, style + ';white-space:nowrap');
  A(node, [{ opacity: 0, transform: 'translateX(-50%) scale(1.6)' },
    { opacity: 1, transform: 'translateX(-50%) scale(1)' }], t, .38, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .25, EIO, 'forwards');
  return node;
}
function ntag(sh, name, x, t, bottom) {
  const node = el('div', 'ntag', name, sh.ov, `left:${x}%;bottom:${bottom == null ? 210 : bottom}px;transform:translateX(-50%)`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateY(10px)' }, { opacity: 1, transform: 'translateX(-50%)' }], t, .35, EO);
  return node;
}
/* a small paper document (report / brief) drawn in-code */
function docCard(sh, o = {}) {
  const node = el('div', '', null, sh.ov,
    `position:absolute;left:${o.x == null ? 50 : o.x}%;top:${o.y == null ? 470 : o.y}px;width:${o.w || 470}px;` +
    `transform:translateX(-50%) rotate(${o.rot == null ? -2 : o.rot}deg);background:#F5EEE0;border-radius:14px;` +
    `padding:26px 30px 30px;box-shadow:0 34px 70px rgba(0,0,0,.6);z-index:12`);
  node.innerHTML = o.html;
  A(node, [{ opacity: 0, transform: `translateX(-50%) translateY(36px) rotate(${(o.rot == null ? -2 : o.rot) - 4}deg)` },
    { opacity: 1, transform: `translateX(-50%) rotate(${o.rot == null ? -2 : o.rot}deg)` }], o.t, .55, EO);
  return node;
}

let sh;

/* ================= S1 · the hook — "just a name" ================= */
sh = shot(-0.05, 2.40, 'office');
camera(sh, [[-0.05, 1.12, 0, -22], [2.40, 1.0, 0, 0]]);
brand(sh, 0.18);
punchText(sh, 'একটা নাম', 0.15,
  'position:absolute;left:50%;top:150px;z-index:26;font-size:118px;color:#F3C65F;' +
  '-webkit-text-stroke:6px rgba(20,10,12,.85);paint-order:stroke fill;transform:translateX(-50%);text-shadow:0 16px 34px rgba(0,0,0,.6)');
const rep = docCard(sh, {
  t: 0.75, x: 50, y: 420, w: 500, rot: -2, html:
    `<div style="font-size:24px;color:#8A6552;letter-spacing:1px">ক্যাম্পেইন রিপোর্ট · ২০২৬</div>
     <div style="height:2px;background:#D9CDB8;margin:14px 0 20px"></div>
     <div style="font-size:32px;color:#2A1D21">টিম লিড — <b>রাশেদ</b></div>
     <div style="font-size:32px;color:#2A1D21;margin-top:14px">কনটেন্ট —
       <span style="display:inline-block;min-width:168px;border-bottom:4px dashed #C0392B"></span></div>
     <div class="rc" style="position:absolute;right:22px;top:150px;width:214px;height:66px;border:6px solid #D33A2C;
       border-radius:50%;transform:rotate(-6deg);opacity:0"></div>`
});
A(rep.querySelector('.rc'), [{ opacity: 0, transform: 'rotate(-6deg) scale(1.5)' },
  { opacity: 1, transform: 'rotate(-6deg) scale(1)' }], 1.7, .4, EO);
sfx(1.7, 'tick');

/* ================= S2 · not written → seven years gone ================= */
sh = shot(2.40, 7.90, 'office');
camera(sh, [[2.40, 1.02, 0, 0], [7.90, 1.14, 18, -24]]);
add(sh, 'rashed', 36, 2.45, 'med', {
  expr: [[0, 'neutral'], [4.2, 'worry'], [6.2, 'sad']],
  speak: [[2.5, 7.4]], head: [[2.45, 4], [5.8, -6]]
});
docCard(sh, {
  t: 3.1, x: 75, y: 380, w: 330, rot: 3, html:
    `<div style="font-size:20px;color:#8A6552;letter-spacing:1px">কনটেন্ট রিপোর্ট</div>
     <div style="height:2px;background:#D9CDB8;margin:10px 0 14px"></div>
     <div style="font-size:26px;color:#2A1D21">নাম:</div>
     <div style="height:6px;border-bottom:5px dashed #C0392B;width:220px;margin-top:10px"></div>`
});
topchip(sh, 'সাত বছরের চাকরি', 3.4, { out: 7.6 });
punchText(sh, 'চাকরি শেষ', 6.9,
  'position:absolute;left:50%;top:500px;z-index:25;font-size:104px;color:#E4573F;' +
  '-webkit-text-stroke:6px rgba(20,10,12,.85);paint-order:stroke fill;transform:translateX(-50%);text-shadow:0 14px 30px rgba(0,0,0,.6)');
sfx(6.9, 'boom'); punch(6.9); shake(6.95);

/* ================= S3 · team lead → takes the credit ================= */
sh = shot(7.90, 14.60, 'office');
camera(sh, [[7.90, 1.06, 0, -6], [14.60, 1.0, 0, 0]]);
add(sh, 'rashed', 30, 7.95, 'wide', { expr: [[0, 'soft'], [10.8, 'think'], [12.6, 'soft']] });
ntag(sh, 'রাশেদ · টিম লিড', 30, 8.4, 410);
topchip(sh, 'বিজ্ঞাপন এজেন্সি', 8.2, { out: 14.5 });
sfx(8.4, 'tick');
/* the man who takes the credit */
add(sh, 'boss', 74, 11.30, 'wide', { flip: true, enter: { t: 11.30, from: 'right', d: .55 },
  expr: [[0, 'neutral'], [12.2, 'soft']], bob: .7 });
ntag(sh, 'বস', 74, 11.8, 410);
punchText(sh, 'নিজের নামে', 12.4,
  'position:absolute;left:50%;top:470px;z-index:25;font-size:82px;color:#F3C65F;' +
  '-webkit-text-stroke:6px rgba(20,10,12,.85);paint-order:stroke fill;transform:translateX(-50%);text-shadow:0 14px 30px rgba(0,0,0,.6)',
  { out: 14.4 });
sfx(11.8, 'pop');

/* ================= S4 · the new one — Mitu ================= */
sh = shot(14.60, 20.60, 'office');
camera(sh, [[14.60, 1.12, 14, -10], [20.60, 1.0, 0, 0]]);
add(sh, 'rashed', 28, 14.65, 'med', { expr: [[0, 'soft']] });
add(sh, 'mitu', 72, 14.70, 'med', { flip: true, enter: { t: 14.70, from: 'right', d: .6 },
  expr: [[0, 'worry'], [17.0, 'neutral']], speak: [[17.0, 20.4]], head: [[17.0, -6], [19.4, 3]] });
ntag(sh, 'মিতু · নতুন', 72, 15.05, 410);
sfx(15.05, 'pop');
topchip(sh, 'বছর শেষের ক্যাম্পেইন', 16.9, { out: 20.5 });

/* ================= S5 · end card — cast + subscribe ================= */
sh = shot(20.60, 24.30, 'office', { night: true, whoosh: false });
camera(sh, [[20.60, 1.0, 0, 0], [24.30, 1.06, 0, -8]]);
el('div', '', null, sh.ov, 'position:absolute;inset:0;z-index:10;background:linear-gradient(180deg,rgba(10,8,10,.5),rgba(10,8,10,.82))');
[['rashed', 14], ['mitu', 38], ['boss', 62], ['client', 86]].forEach(([k, x], i) => {
  castAppend(sh.cam, 20.6, { key: k, x, y: 250, h: 560, bob: .6 + i * .08 });
  ntag(sh, CH[k].name, x, 20.9 + i * .12, 168);
});
punchText(sh, 'একটা নাম', 20.75,
  'position:absolute;left:50%;top:120px;z-index:22;font-size:96px;color:#EAC255;' +
  '-webkit-text-stroke:6px rgba(20,10,12,.85);paint-order:stroke fill;transform:translateX(-50%);text-shadow:0 16px 34px rgba(0,0,0,.6)');
const sub = el('div', '', 'সাবস্ক্রাইব করুন', sh.ov,
  'position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:22;' +
  'background:#CB3A2E;color:#FFF4E6;font-size:40px;padding:16px 44px 10px;border-radius:999px;box-shadow:0 16px 36px rgba(0,0,0,.5)');
A(sub, [{ opacity: 0, transform: 'translateX(-50%) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 21.6, .5, EO);
sfx(21.6, 'ding');
