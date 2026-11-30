/* ============================================================
   Law 7 · «একটা নাম» — FULL story  (~2:07 voice + silent end card)
   Voice 0.00–126.79 s · end card to 130.5 s.
   Times come from the deterministic forced alignment
   (det_words.json → words.js, 264 tokens). Scene = token range:

     S1  -0.05– 8.75  Hook           (  0–16)  একটা নাম ... সাত বছরের চাকরি শেষ
     S2   8.75–12.43  Character      ( 17–22)  রাশেদ · টিম লিড
     S3  12.43–25.68  Trigger        ( 23–47)  নিজের নামে ওস্তাদ · মিতু · রাত জেগে কাজ
     S4  25.68–41.66  Conflict       ( 48–77)  বোনাস · নামটাই নেই · চুপ করে সরে গেল
     S5  41.66–56.93  Consequence    ( 78–105) খালি চেয়ার · বস · চাকরি গেল
     S6  56.93–66.84  Transformation (106–130) নতুন নিয়ম
     S7  66.84–76.54  Result         (131–154) সবার নাম · সবাই খুশি
     S8  76.54–92.19  Law            (155–188) Robert Greene · Law 7
     S9  92.19–106.03 Takeaways      (189–217) এক/দুই/তিন শিক্ষা
     S10 106.03–111.18 Closing       (218–229) নাম মুছে দেয়
     S11 111.18–120.79 Engagement    (230–248) কমেন্টে জানান
     S12 120.79–126.79 Follow        (249–263) ফলো · সাবস্ক্রাইব
     EC  126.79–130.50 End card · cast + subscribe

   Authored in 720x1280 space; config.json outputs 1080x1920
   (theme.css scales #stage 1.5x). Captions from words.js,
   mouth movement from lip.js.

   Layout rules (learned from the rejected cut):
   • every scene is a BRIGHT furnished location — no empty dark cards.
   • one focal point at a time.
   • captions own the band y 758–838; nothing else sits there.
   • faces: 'wide' chin ≈ 494, 'med' chin ≈ 527, 'close' chin ≈ 580.
     cards / chips go ABOVE the head (top ≤ 250) or BELOW the chin
     (top ≥ 540, height ≤ 200) — never over a face.
   ============================================================ */

/* reference-style subtitles: 2–3 words, green/gold keywords */
window.CAPTION = {
  maxWords: 4,
  maxChars: 27,
  highlight: ['নাম', 'চাকরি', 'শেষ', 'মিতু', 'ক্যাম্পেইন', 'নতুন', 'বড়', 'রিপোর্টে',
    'বোনাস', 'কৃতিত্ব', 'ক্লায়েন্ট', 'টিম', 'নিয়ম', 'বাস্তব', 'শিক্ষা', 'ফলো', 'সাবস্ক্রাইব',
    'গ্রিনের', 'বই', 'Credit', 'Law', 'মানে,', 'এক,', 'দুই,', 'তিন,'],
  danger: ['নামটাই', 'নেই', 'মুছে', 'গেল।', 'শেষ।']
};

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const bn = n => String(n).replace(/[0-9]/g, d => BN[+d]);

/* reference palette for in-frame text (matches the measured caption pill) */
const MG = { bg: '#0E1B17', bg2: '#050A09', ink: '#0E1B17', green: '#B8D24A',
  gold: '#EAC255', red: '#E4573F', cream: '#F6E7CF', dim: '#9FB7A6' };

/* drawn glyphs (no emoji in videos) */
const BELL = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFF4E6" stroke-width="2.2" ' +
  'stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><path d="M12 3a5.5 5.5 0 0 0-5.5 5.5c0 5-2 6.5-2 6.5h15s-2-1.5-2-6.5A5.5 5.5 0 0 0 12 3z"/>' +
  '<path d="M10 18.5a2 2 0 0 0 4 0"/></svg>';
const ARROW_D = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#B8D24A" stroke-width="3" ' +
  'stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 4v14M6 12l6 6 6-6"/></svg>';
const CMNT = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#B8D24A" stroke-width="1.8" ' +
  'stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>';

/* Framing: shot size measured from the reference short (1080x1920 output):
   full body head ~160px, medium ~250px, close ~360px (=> 107/167/240 here,
   the stage is 720 wide). headY is the eye line in the 720x1280 stage; the
   figure is sized from the head, so nothing is ever over-zoomed or cropped. */
const F = {
  wide:  { head: 130, headY: 372 },
  med:   { head: 160, headY: 380 },
  close: { head: 290, headY: 360 },
  table: { head: 175, headY: 366 }
};
function fr2yx(f, headY) {
  const hy = headY == null ? f.headY : headY;
  const h = Math.round(f.head / HEAD_F);
  const top = hy - EYE_IN_HEAD * f.head;
  return { h, y: Math.round(1280 - top - h) - 115 };  // framing: figures down ~115px (feet ~94%)
}
/* expr / head / arm keys are authored RELATIVE to the spawn time t;
   castTick plays them on the absolute timeline, so shift here. */
const KOFF = ['head', 'expr', 'armL', 'armR', 'foreL', 'foreR', 'lookX'];
function add(sh, key, x, t, fr, o) {
  o = o || {};
  const f = F[fr] || F.med;
  const yx = fr2yx(f, o.headY);
  const opts = Object.assign({}, o, { key, x, h: yx.h, y: o.y != null ? o.y : yx.y });
  KOFF.forEach(k => {
    if (Array.isArray(opts[k])) opts[k] = opts[k].map(p => [t + p[0], p[1]]);
  });
  return castAppend(sh.cam, t, opts);
}

/* shot() that KEEPS captions (the template's shot() forces cap:false) */
function shot(t0, t1, kind, o) {
  o = o || {};
  const s = scene(t0, t1, Object.assign({ whoosh: o.whoosh }, o.scene || {}));
  const wrap = el('div', 'shot', null, s, 'position:absolute;inset:0;overflow:hidden');
  const camBox = el('div', 'camBox', null, wrap, 'position:absolute;inset:0;transform-origin:50% 55%');
  camBox.innerHTML = setSVG(kind, o);
  const ov = el('div', 'ov', null, wrap, 'position:absolute;inset:0;z-index:20;pointer-events:none');
  return { s, wrap, cam: camBox, ov, t0, t1 };
}

/* clean mograph background (kept for cutaways; unused in the final cut) */
function bgSVG(o) {
  o = o || {};
  const a = o.a || MG.bg, b = o.b || MG.bg2;
  return `<svg viewBox="0 0 720 1280" preserveAspectRatio="xMidYMid slice" class="setSvg">
    <defs>
      <linearGradient id="mgBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    </defs>
    <rect width="720" height="1280" fill="url(#mgBg)"/>
  </svg>`;
}
function gfx(t0, t1, o) {
  o = o || {};
  const s = scene(t0, t1, Object.assign({ whoosh: o.whoosh }, o.scene || {}));
  const wrap = el('div', 'shot', null, s, 'position:absolute;inset:0;overflow:hidden');
  const camBox = el('div', 'camBox', null, wrap, 'position:absolute;inset:0;transform-origin:50% 55%');
  camBox.innerHTML = bgSVG(o);
  const ov = el('div', 'ov', null, wrap, 'position:absolute;inset:0;z-index:20;pointer-events:none');
  return { s, wrap, cam: camBox, ov, t0, t1 };
}

function topchip(sh, text, t, o) {
  o = o || {};
  const node = el('div', 'topchip', `<i class="dot"></i><span>${text}</span>`, sh.ov);
  A(node, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], t, .4, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .25, EIO, 'forwards');
  return node;
}
const TS = (size, color, top, stroke) =>
  `position:absolute;left:50%;top:${top == null ? 150 : top}px;z-index:26;font-size:${size}px;color:${color};` +
  `-webkit-text-stroke:${stroke == null ? 6 : stroke}px rgba(20,10,12,.85);paint-order:stroke fill;transform:translateX(-50%);` +
  `white-space:nowrap;text-shadow:0 16px 34px rgba(0,0,0,.6)`;
function punchText(sh, txt, t, style, o) {
  o = o || {};
  const node = el('div', '', txt, sh.ov, style);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) scale(1.6)' },
    { opacity: 1, transform: 'translateX(-50%) scale(1)' }], t, .38, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .25, EIO, 'forwards');
  return node;
}
function ntag(sh, name, x, t, bottom, o = {}) {
  const node = el('div', 'ntag', name, sh.ov, `left:${x}%;bottom:${bottom == null ? 150 : bottom}px;transform:translateX(-50%)`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateY(10px)' }, { opacity: 1, transform: 'translateX(-50%)' }], t, .35, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .3, EIO, 'forwards');
  return node;
}
/* a small paper document (report / brief) drawn in-code.
   Keep top >= 540 in scenes with people so it never covers a face. */
function docCard(sh, o) {
  o = o || {};
  const rot = o.rot == null ? -2 : o.rot;
  const node = el('div', '', null, sh.ov,
    `position:absolute;left:${o.x == null ? 50 : o.x}%;top:${o.y == null ? 540 : o.y}px;width:${o.w || 470}px;` +
    `transform:translateX(-50%) rotate(${rot}deg);background:#F5EEE0;border-radius:14px;` +
    `padding:22px 28px 26px;box-shadow:0 30px 62px rgba(0,0,0,.55);z-index:24`);
  node.innerHTML = o.html;
  A(node, [{ opacity: 0, transform: `translateX(-50%) translateY(36px) rotate(${rot - 4}deg)` },
    { opacity: 1, transform: `translateX(-50%) rotate(${rot}deg)` }], o.t, .55, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .3, EIO, 'forwards');
  return node;
}
/* a rounded mograph card (top of frame; teacher-mode scenes) */
function card(sh, html, t, o) {
  o = o || {};
  const sc = o.scale || 1;
  const node = el('div', '', html, sh.ov,
    `position:absolute;left:${o.x == null ? 50 : o.x}%;top:${o.y == null ? 200 : o.y}px;z-index:24;` +
    `transform:translateX(-50%) scale(${sc});transform-origin:50% 0;text-align:center;max-width:620px;` +
    `background:rgba(9,24,20,.94);border:2px solid rgba(184,210,74,.30);border-radius:26px;` +
    `padding:${o.pad || '32px 40px'};box-shadow:0 30px 70px rgba(0,0,0,.55)`);
  A(node, [{ opacity: 0, transform: `translateX(-50%) translateY(30px) scale(${sc * .96})` },
    { opacity: 1, transform: `translateX(-50%) scale(${sc})` }], t, .5, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .3, EIO, 'forwards');
  return node;
}
/* a floating pill chip anywhere on screen */
function chip(sh, text, t, x, y, o) {
  o = o || {};
  const node = el('div', '', text, sh.ov,
    `position:absolute;left:${x}%;top:${y}px;transform:translateX(-50%);z-index:26;` +
    `background:${o.bg || 'rgba(9,24,20,.92)'};color:${o.color || MG.green};` +
    `border:2px solid ${o.border || 'rgba(184,210,74,.35)'};border-radius:999px;` +
    `padding:12px 30px 8px;font-size:${o.size || 32}px;font-weight:800;white-space:nowrap;` +
    `box-shadow:0 16px 34px rgba(0,0,0,.5)`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) scale(.8)' },
    { opacity: 1, transform: 'translateX(-50%) scale(1)' }], t, .35, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .25, EIO, 'forwards');
  return node;
}
/* a cream "rule" row: numbered circle + one line of text (list look) */
function row(sh, n, txt, t, o) {
  o = o || {};
  const node = el('div', '', null, sh.ov,
    `position:absolute;left:${o.x == null ? 50 : o.x}%;top:${o.y}px;transform:translateX(-50%);z-index:26;` +
    `width:${o.w || 440}px;display:flex;align-items:center;gap:16px;background:#F2E3CC;color:#2A1D21;` +
    `border-radius:18px;padding:15px 20px;box-shadow:0 16px 34px rgba(0,0,0,.45)`);
  node.innerHTML =
    `<div style="flex:0 0 54px;height:54px;border-radius:50%;background:${o.col || '#B8D24A'};color:#10231A;` +
    `font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center">${n}</div>` +
    `<div style="font-size:27px;font-weight:700;line-height:1.24;text-align:left">${txt}</div>`;
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateX(-44px)' },
    { opacity: 1, transform: 'translateX(-50%)' }], t, .45, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .3, EIO, 'forwards');
  return node;
}
/* a labelled empty chair (left-behind colleague) */
function emptyChair(sh, t, x, y, name, o = {}) {
  const node = el('div', '', null, sh.ov,
    `position:absolute;left:${x}%;bottom:${y}px;transform:translateX(-50%);z-index:13;opacity:0`);
  node.innerHTML = `<svg width="220" height="280" viewBox="0 0 260 330">
    <rect x="8" y="140" width="244" height="14" rx="6" fill="#5A3A28"/>
    <rect x="26" y="154" width="16" height="140" fill="#4A2E1F"/>
    <rect x="218" y="154" width="16" height="140" fill="#4A2E1F"/>
    <rect x="58" y="104" width="86" height="34" rx="5" fill="#EFE6D3"/>
    <rect x="66" y="112" width="66" height="4" fill="#BCAD95"/>
    <rect x="66" y="122" width="52" height="4" fill="#BCAD95"/>
    <rect x="168" y="184" width="66" height="12" rx="5" fill="#7A533A"/>
    <rect x="172" y="196" width="10" height="62" fill="#5A3A28"/>
    <rect x="220" y="196" width="10" height="62" fill="#5A3A28"/>
    <rect x="176" y="118" width="13" height="72" rx="4" fill="#6A462F"/>
    <rect x="214" y="118" width="13" height="72" rx="4" fill="#6A462F"/>
  </svg>`;
  const tag = el('div', 'ntag', name, sh.ov, `left:${x}%;bottom:${y + 288}px;transform:translateX(-50%);opacity:.55`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateY(18px)' }, { opacity: 1, transform: 'translateX(-50%)' }], t, .5, EO);
  A(tag, [{ opacity: 0 }, { opacity: .55 }], t + .1, .4, EO);
  if (o.tagOut != null) A(tag, [{ opacity: .55 }, { opacity: 0 }], o.tagOut, .3, EIO, 'forwards');
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .3, EIO, 'forwards');
  return node;
}

let sh;

/* ================= S1 · Hook — "just a name" ================= */
sh = shot(-0.05, 8.75, 'office');
camera(sh, [[-0.05, 1.10, 0, -14], [8.75, 1.0, 0, 0]]);
brand(sh, 0.15);
topchip(sh, 'একটা নাম · সত্যি গল্প', 0.15, { out: 8.6 });
/* the report that decides everything */
const rep1 = docCard(sh, {
  t: 0.5, x: 50, y: 320, w: 460, rot: -2, out: 6.55, html:
    `<div style="font-size:22px;color:#8A6552;letter-spacing:1px">প্রজেক্ট রিপোর্ট · ২০২৬</div>
     <div style="height:2px;background:#D9CDB8;margin:12px 0 16px"></div>
     <div style="font-size:29px;color:#2A1D21">ক্যাম্পেইন — <b>সফল</b></div>
     <div style="font-size:29px;color:#2A1D21;margin-top:14px">কনটেন্ট — <span style="display:inline-block;min-width:150px;border-bottom:4px dashed #C0392B"></span></div>
     <div style="font-size:22px;color:#B4A58C;margin-top:12px">নাম ছাড়া রিপোর্ট</div>
     <div class="rc" style="position:absolute;right:20px;top:150px;width:186px;height:54px;border:6px solid #D33A2C;
       border-radius:50%;transform:rotate(-6deg);opacity:0"></div>`
});
A(rep1.querySelector('.rc'), [{ opacity: 0, transform: 'rotate(-6deg) scale(1.5)' },
  { opacity: 1, transform: 'rotate(-6deg) scale(1)' }], 4.0, .4, EO);
sfx(4.0, 'tick'); shake(4.05, 6);
/* Rashed realises what the blank line costs him */
add(sh, 'rashed', 50, 6.5, 'med', { expr: [[0, 'worry'], [1.2, 'sad'], [2.4, 'shock']], head: [[0, 6], [1.4, -5]] });
punchText(sh, 'চাকরি শেষ', 8.25, TS(100, '#E4573F', 170));
sfx(8.25, 'boom'); punch(8.25); shake(8.3);

/* ================= S2 · Character — team lead ================= */
sh = shot(8.75, 12.43, 'office');
camera(sh, [[8.75, 1.06, 0, -6], [12.43, 1.0, 0, 0]]);
brand(sh, 8.9);
add(sh, 'rashed', 46, 8.8, 'med', { expr: [[0, 'soft'], [2.4, 'think'], [3.4, 'soft']], head: [[0, 4], [2.6, -5]] });
topchip(sh, 'বিজ্ঞাপন এজেন্সি', 8.9, { out: 12.35 });
ntag(sh, 'রাশেদ · টিম লিড', 46, 9.2, 655);
chip(sh, 'অন্যের কাজ · নিজের নামে', 10.6, 50, 210, { size: 30, out: 12.35 });
sfx(10.6, 'pop');

/* ================= S3 · Trigger — Mitu and the late-night campaign ================= */
sh = shot(12.43, 25.68, 'office', { night: true });
camera(sh, [[12.43, 1.12, 14, -10], [16.4, 1.0, 0, 0], [20.6, 1.14, -20, -16], [25.68, 1.04, 0, 0]]);
brand(sh, 12.6);
add(sh, 'rashed', 26, 12.5, 'wide', { expr: [[0, 'soft']] });
const mitu = add(sh, 'mitu', 72, 16.2, 'med', { flip: true, headY: 300, enter: { t: 16.2, from: 'right', d: .6 },
  expr: [[0, 'neutral'], [4.0, 'worry']], head: [[0, -5], [4.2, 3]] });
ntag(sh, 'মিতু · নতুন', 72, 16.6, 700);
sfx(16.5, 'pop');
topchip(sh, 'বছর শেষের বড় ক্যাম্পেইন', 19.4, { out: 22.2 });
sfx(19.4, 'tick');
/* late-night solo work: warm lamp + a chip */
const lamp = el('div', '', null, sh.ov, `position:absolute;left:50%;top:250px;transform:translateX(-50%);z-index:23;opacity:0`);
lamp.innerHTML = `<svg width="380" height="210" viewBox="0 0 380 210">
  <circle cx="190" cy="74" r="130" fill="#E9C77A" opacity=".18"/>
  <path d="M158 44h64l-15 42h-34z" fill="#3A2C33"/><rect x="186" y="86" width="8" height="72" fill="#3A2C33"/>
  <rect x="158" y="158" width="64" height="12" rx="5" fill="#3A2C33"/></svg>`;
A(lamp, [{ opacity: 0 }, { opacity: 1 }], 20.6, .5, EO);
chip(sh, 'রাত জেগে কাজ', 22.3, 50, 216, { size: 32, out: 25.5 });
punchText(sh, 'প্রায় একাই করল মিতু', 24.4, TS(70, '#B8D24A', 150), { out: 25.6 });
sfx(24.4, 'ding');

/* ================= S4 · Conflict — bonus, but the name is missing ================= */
sh = shot(25.68, 41.66, 'boardroom');
camera(sh, [[25.68, 1.06, 0, 0], [31.2, 1.14, 12, -10], [41.66, 1.0, 0, 0]]);
brand(sh, 25.85);
add(sh, 'client', 22, 25.75, 'wide', { enter: { t: 25.75, from: 'left', d: .55 }, exit: { t: 30.4, to: 'left', d: .5 }, expr: [[0, 'soft']] });
add(sh, 'rashed', 78, 26.0, 'wide', { flip: true, enter: { t: 26.0, from: 'right', d: .55 },
  expr: [[0, 'soft'], [12.0, 'soft']] });
topchip(sh, 'ক্লায়েন্ট খুশি', 25.9, { out: 28.4 });
ntag(sh, 'ক্লায়েন্ট', 22, 26.4, 655, { out: 30.4 });
chip(sh, '+ মোটা বোনাস', 28.5, 50, 216, { color: '#2A1D21', bg: '#EAC255', border: 'transparent', out: 30.6 });
sfx(28.5, 'ding');
/* the report where Mitu's name is missing (low, below the faces) */
const rep4 = docCard(sh, {
  t: 30.6, x: 50, y: 548, w: 440, rot: -1.5, out: 34.6, html:
    `<div style="font-size:20px;color:#8A6552;letter-spacing:1px">ক্যাম্পেইন রিপোর্ট</div>
     <div style="height:2px;background:#D9CDB8;margin:10px 0 14px"></div>
     <div style="font-size:28px;color:#2A1D21">লিড — <b>রাশেদ</b></div>
     <div style="font-size:28px;color:#2A1D21;margin-top:12px">মিতু — <span style="display:inline-block;min-width:130px;border-bottom:4px dashed #C0392B"></span></div>`
});
punchText(sh, 'নামটাই নেই', 31.9, TS(78, '#E4573F', 176), { out: 34.4 });
sfx(31.9, 'boom'); shake(31.95);
/* Mitu asks — Rashed dismisses (words live in the captions/chips) */
add(sh, 'mitu', 20, 32.6, 'wide', { enter: { t: 32.6, from: 'left', d: .5 }, exit: { t: 40.7, to: 'left', d: .8 },
  expr: [[0, 'worry'], [4.0, 'sad']] });
sfx(32.8, 'pop');
chip(sh, '“স্যার... আমার নামটা?”', 33.9, 50, 216, { size: 28, color: MG.cream, border: 'rgba(246,231,207,.4)', out: 36.2 });
chip(sh, '“সবসময় নিজের নাম দেখাতে হয় না।”', 38.5, 50, 216, { size: 26, color: '#F0B26B', border: 'rgba(240,178,107,.45)', out: 40.5 });
chip(sh, 'চুপ করে সরে গেল', 40.8, 50, 300, { size: 30, color: '#FF9E86', border: 'rgba(228,87,63,.5)', out: 41.6 });

/* ================= S5 · Consequence — the empty chair ================= */
sh = shot(41.66, 56.93, 'office');
camera(sh, [[41.66, 1.04, 0, 0], [46.5, 1.12, 16, -12], [49.6, 1.0, 0, 0], [56.93, 1.08, -10, -8]]);
brand(sh, 41.85);
/* Mitu exits; her chair stays empty */
add(sh, 'mitu', 30, 41.7, 'wide', { expr: [[0, 'sad']], exit: { t: 42.1, to: 'left', d: .6 } });
emptyChair(sh, 42.6, 70, 250, 'মিতু', { tagOut: 47.6 });
chip(sh, 'এক মাসেই মিতু চলে গেল', 42.7, 50, 216, { size: 30, color: '#FF9E86', border: 'rgba(228,87,63,.5)', out: 44.7 });
sfx(42.7, 'glitch');
/* Rashed realises nobody is left to do the work */
add(sh, 'rashed', 26, 44.7, 'med', { expr: [[0, 'worry'], [3.4, 'sad']] });
chip(sh, 'কাজ করার মতো কেউ নেই', 45.5, 50, 300, { size: 31, color: '#F0B26B', border: 'rgba(240,178,107,.45)', out: 48.0 });
/* the client leaves too */
add(sh, 'client', 76, 48.0, 'wide', { flip: true, enter: { t: 48.0, from: 'right', d: .5 }, exit: { t: 49.6, to: 'right', d: .6 } });
chip(sh, 'ক্লায়েন্টও গেল', 48.1, 50, 216, { size: 30, color: '#FF9E86', border: 'rgba(228,87,63,.5)', out: 49.7 });
sfx(48.1, 'glitch');
/* the boss scolds him */
add(sh, 'boss', 74, 49.9, 'wide', { flip: true, enter: { t: 49.9, from: 'right', d: .5 }, expr: [[0, 'anger']] });
ntag(sh, 'বস', 74, 50.4, 655);
chip(sh, '“টিম না থাকলে লিড দিয়ে কী লাভ?”', 51.6, 50, 216, { size: 26, color: MSG(), border: 'rgba(228,87,63,.5)', out: 55.2 });
sfx(51.6, 'boom'); shake(51.65, 8);
punchText(sh, 'চাকরি গেল', 56.0, TS(94, '#E4573F', 170));
crackFX(sh, 56.05);
sfx(56.0, 'boom'); punch(56.0); shake(56.05, 12);
function MSG() { return '#FFD9CE'; }

/* ================= S6 · Transformation — the new rule ================= */
sh = shot(56.93, 66.84, 'study');
camera(sh, [[56.93, 1.12, 0, -14], [62.4, 1.0, 0, 0]]);
brand(sh, 57.1);
add(sh, 'rashed', 34, 57.0, 'med', { expr: [[0, 'sad'], [3.6, 'think'], [6.6, 'soft']], head: [[0, -4], [3.8, 4]] });
topchip(sh, 'সেদিন সে বুঝল', 57.1, { out: 58.6 });
chip(sh, 'অন্যের পরিশ্রম নিজের নামে নিলে সব সরিয়ে যায়', 58.9, 50, 300, { size: 26, color: '#FF9E86', border: 'rgba(228,87,63,.5)', out: 62.4 });
sfx(58.9, 'glitch');
topchip(sh, 'নতুন কোম্পানি', 62.5, { out: 66.7 });
chip(sh, 'নতুন নিয়ম', 63.5, 62, 200, { size: 32, color: '#2A1D21', bg: '#EAC255', border: 'transparent', out: 66.7 });
row(sh, '১', 'সবার নাম লিখবে', 64.6, { x: 62, y: 300, w: 300, col: '#B8D24A', out: 66.7 });
row(sh, '২', 'কৃতিত্ব স্বীকার করবে', 65.7, { x: 62, y: 400, w: 300, col: '#EAC255', out: 66.7 });
sfx(64.6, 'tick'); sfx(65.7, 'tick');

/* ================= S7 · Result — everyone's name, everyone happy ================= */
sh = shot(66.84, 76.54, 'boardroom');
camera(sh, [[66.84, 1.1, 0, -10], [69.6, 1.0, 0, 0], [76.54, 1.06, 0, -6]]);
brand(sh, 67.0);
add(sh, 'rashed', 24, 66.9, 'wide', { expr: [[0, 'soft'], [7.6, 'shock']] });
add(sh, 'mitu', 76, 71.9, 'wide', { flip: true, enter: { t: 71.9, from: 'right', d: .55 }, expr: [[0, 'soft']] });
topchip(sh, 'পরের বছর · বড় প্রজেক্ট', 67.0, { out: 69.6 });
/* the report that finally lists everyone (low, below the faces) */
const rep7 = docCard(sh, {
  t: 69.8, x: 50, y: 546, w: 470, rot: -1.5, out: 74.8, html:
    `<div style="font-size:20px;color:#8A6552;letter-spacing:1px">প্রজেক্ট রিপোর্ট · টিম</div>
     <div style="height:2px;background:#D9CDB8;margin:10px 0 12px"></div>
     <div class="n1" style="font-size:27px;color:#2A1D21;opacity:0">১. <b>রাশেদ</b> (টিম লিড)</div>
     <div class="n2" style="font-size:27px;color:#2A1D21;margin-top:8px;opacity:0">২. <b>মিতু</b></div>
     <div class="n3" style="font-size:27px;color:#2A1D21;margin-top:8px;opacity:0">৩. <b>টিমের সবাই</b></div>`
});
[[1, 70.0], [2, 72.2], [3, 73.8]].forEach(p => {
  A(rep7.querySelector('.n' + p[0]), [{ opacity: 0, transform: 'translateX(-16px)' }, { opacity: 1, transform: 'none' }], p[1], .4, EO);
  sfx(p[1], 'tick');
});
chip(sh, 'ঠিক যেটা সেই দিন লেখা হয়নি', 74.8, 50, 216, { size: 30, color: '#F0B26B', border: 'rgba(240,178,107,.45)', out: 76.4 });
sfx(74.8, 'ding');
punchText(sh, 'এবার সবাই খুশি', 75.6, TS(78, '#B8D24A', 150), { out: 76.5 });
sfx(75.6, 'boom'); punch(75.6);

/* ================= S8 · Law reveal (furnished library) ================= */
sh = shot(76.54, 92.19, 'library');
camera(sh, [[76.54, 1.04, 0, -6], [84.0, 1.0, 0, 0], [92.19, 1.06, 0, -6]]);
brand(sh, 76.7);
topchip(sh, 'বিখ্যাত বই', 76.7, { out: 78.2 });
const book = card(sh, `
  <div style="font-size:22px;color:#B8D24A;letter-spacing:3px;font-weight:800">THE 48 LAWS OF POWER</div>
  <div style="font-size:44px;color:#F6E7CF;font-weight:800;margin-top:12px;line-height:1.14">The 48 Laws<br>of Power</div>
  <div style="font-size:23px;color:#9FB7A6;margin-top:12px">— Robert Greene</div>`,
  77.3, { y: 190, pad: '34px 48px', out: 80.2 });
sfx(77.3, 'pop');
const l7 = el('div', '', `Law <b style="color:#B8D24A">7</b>`, sh.ov,
  `position:absolute;left:50%;top:300px;transform:translateX(-50%) scale(1.5);z-index:26;opacity:0;` +
  `font-size:104px;font-weight:800;color:#F6E7CF;letter-spacing:2px;text-shadow:0 18px 40px rgba(0,0,0,.6)`);
A(l7, [{ opacity: 0, transform: 'translateX(-50%) scale(1.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 80.3, .45, EO);
sfx(80.3, 'boom'); punch(80.3);
chip(sh, 'Get Others to Do the Work for You,', 81.1, 50, 470, { size: 26, color: MG.cream, border: 'rgba(184,210,74,.35)', out: 87.2 });
chip(sh, 'but Always Take the Credit.', 84.2, 50, 526, { size: 26, color: MG.cream, border: 'rgba(184,210,74,.35)', out: 87.2 });
A(l7, [{ opacity: 1, transform: 'translateX(-50%) scale(1)' }, { opacity: 1, transform: 'translateX(-50%) scale(.8)' }], 87.2, .4, EIO, 'forwards');
card(sh, `
  <div style="font-size:23px;color:#B8D24A;letter-spacing:2px;font-weight:800">মানে,</div>
  <div style="font-size:36px;color:#F6E7CF;font-weight:800;margin-top:12px;line-height:1.35">
    কাজটা অন্যদের দিয়ে করাও,<br>কৃতিত্বটা নিজের নামে নাও।</div>`,
  87.4, { y: 470, pad: '32px 42px', out: 92.1 });
sfx(87.4, 'ding');

/* ================= S9 · Three takeaways (furnished boardroom) ================= */
sh = shot(92.19, 106.03, 'boardroom');
camera(sh, [[92.19, 1.0, 0, 0], [106.03, 1.05, 0, -6]]);
brand(sh, 92.35);
add(sh, 'rashed', 80, 92.3, 'wide', { flip: true, expr: [[0, 'soft'], [9.0, 'think']] });
punchText(sh, '৩টি শিক্ষা', 92.4, TS(80, '#F6E7CF', 150), { out: 94.6 });
topchip(sh, 'বাস্তব জীবনে', 92.5, { out: 94.6 });
row(sh, '১', 'কৃতিত্ব নাও, কিন্তু<br>কাউকে <b style="color:#C0392B">মুছে ফেলো না।</b>', 94.7, { x: 34, y: 220, w: 380, col: '#B8D24A' });
sfx(94.7, 'tick');
row(sh, '২', 'ওপরের কাছে দেখানোর আগে<br><b style="color:#2E6B5F">নিচের নাম লিখো।</b>', 98.5, { x: 34, y: 380, w: 380, col: '#EAC255' });
sfx(98.5, 'tick');
row(sh, '৩', '<b style="color:#2E6B5F">টিম বাঁচিয়ে</b><br>নিজের নাম বাঁচাও।', 102.84, { x: 34, y: 540, w: 380, col: '#B8D24A' });
sfx(102.84, 'tick');

/* ================= S10 · Closing metaphor (study) ================= */
sh = shot(106.03, 111.18, 'study');
camera(sh, [[106.03, 1.0, 0, 0], [111.18, 1.06, 0, -6]]);
brand(sh, 106.2);
add(sh, 'rashed', 24, 106.1, 'med', { expr: [[0, 'sad'], [3.4, 'worry']] });
chip(sh, 'যে নামটা আপনি লিখতে ভুলে যান...', 106.2, 50, 216, { size: 27, out: 108.3 });
sfx(106.2, 'tick');
const slip = card(sh, `
  <div style="font-size:20px;color:#9FB7A6;letter-spacing:2px">সেই রিপোর্ট</div>
  <div style="position:relative;margin-top:16px;height:62px">
    <div style="position:absolute;left:50%;top:2px;transform:translateX(-50%);font-size:44px;font-weight:800;color:#F6E7CF;white-space:nowrap">আপনার নাম</div>
    <div class="er" style="position:absolute;left:50%;top:2px;width:236px;height:58px;border-radius:6px;
      background:#070C0A;opacity:.98;transform:translateX(-50%) scaleX(0);transform-origin:0 50%"></div>
  </div>`,
  108.4, { x: 62, y: 300, pad: '28px 44px', out: 111.1 });
A(slip.querySelector('.er'),
  [{ transform: 'translateX(-50%) scaleX(0)' }, { transform: 'translateX(-50%) scaleX(1)' }], 110.6, .55, EIO);
sfx(110.6, 'swipe');
punchText(sh, 'নাম মুছে দেয়', 110.8, TS(92, '#E4573F', 540), { out: 111.15 });
sfx(110.8, 'boom'); shake(110.85);

/* ================= S11 · Engagement question (office) ================= */
sh = shot(111.18, 120.79, 'office');
camera(sh, [[111.18, 1.0, 0, 0], [120.79, 1.05, 0, -5]]);
brand(sh, 111.35);
add(sh, 'rashed', 32, 111.25, 'med', { expr: [[0, 'think'], [5.0, 'neutral']] });
chip(sh, 'আপনার অফিসে কি এমন কেউ ছিলেন?', 111.35, 50, 210, { size: 28, out: 114.0 });
sfx(111.35, 'pop');
card(sh, `
  <div style="font-size:30px;color:#F6E7CF;font-weight:800;line-height:1.34">
    “যিনি অন্যের কাজ নিজের<br>নামে মেরে দিতেন?”</div>`,
  114.2, { x: 66, y: 300, pad: '26px 34px', out: 116.6 });
chip(sh, CMNT + ' কমেন্টে জানান ' + ARROW_D, 116.6, 50, 300, { size: 32, color: '#10231A', bg: '#B8D24A', border: 'transparent', out: 120.7 });
sfx(116.6, 'pop');
punchText(sh, 'তখন আপনার কী হয়েছিল?', 119.3, TS(58, '#F6E7CF', 420), { out: 120.75 });

/* ================= S12 · Follow CTA (warm home) ================= */
sh = shot(120.79, 126.79, 'home');
camera(sh, [[120.79, 1.06, 0, -6], [126.79, 1.0, 0, 0]]);
brand(sh, 120.95);
add(sh, 'rashed', 30, 120.9, 'med', { expr: [[0, 'soft']] });
chip(sh, 'এমন আরও বাস্তব জীবনের গল্পের জন্য', 120.9, 50, 210, { size: 26, out: 122.9 });
const flw = el('div', '', 'ফলো করুন <b>জীবনের পাঠ</b>', sh.ov,
  `position:absolute;left:50%;top:150px;transform:translateX(-50%) scale(1.4);z-index:26;opacity:0;` +
  `font-size:46px;font-weight:800;color:#F3EBDD;background:#18231B;border-radius:16px;padding:14px 30px 10px;` +
  `box-shadow:0 14px 30px rgba(0,0,0,.42);white-space:nowrap`);
A(flw, [{ opacity: 0, transform: 'translateX(-50%) scale(1.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 122.95, .4, EO);
sfx(122.95, 'ding');
chip(sh, 'সাবস্ক্রাইব করুন ' + BELL, 125.6, 50, 546, { size: 34, color: '#FFF4E6', bg: '#CB3A2E', border: 'transparent', out: 126.78 });
sfx(125.6, 'ding');

/* ================= End card · cast + subscribe ================= */
sh = shot(126.79, 130.50, 'endcard', { whoosh: false });
camera(sh, [[126.79, 1.0, 0, 0], [130.50, 1.06, 0, -8]]);
brand(sh, 126.95);
[['rashed', 14], ['mitu', 38], ['boss', 62], ['client', 86]].forEach((p, i) => {
  castAppend(sh.cam, 126.8, { key: p[0], x: p[1], y: 300, h: 620, bob: .6 + i * .08 });
});
punchText(sh, 'সাবস্ক্রাইব করুন', 127.4,
  'position:absolute;left:50%;top:110px;z-index:26;font-size:92px;color:#EAC255;' +
  '-webkit-text-stroke:6px rgba(20,10,12,.85);paint-order:stroke fill;transform:translateX(-50%);white-space:nowrap;text-shadow:0 16px 34px rgba(0,0,0,.6)');
const sub = el('div', '', 'সাবস্ক্রাইব করুন ' + BELL, sh.ov,
  'position:absolute;left:50%;bottom:70px;transform:translateX(-50%);z-index:26;' +
  'background:#CB3A2E;color:#FFF4E6;font-size:38px;padding:16px 44px 10px;border-radius:999px;box-shadow:0 16px 36px rgba(0,0,0,.5)');
A(sub, [{ opacity: 0, transform: 'translateX(-50%) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 127.8, .5, EO);
sfx(127.8, 'ding');
