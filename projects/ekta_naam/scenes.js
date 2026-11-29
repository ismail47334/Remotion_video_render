/* ============================================================
   Law 7 · «একটা নাম» — FULL story  (~2:07 voice + silent end card)
   Voice 0.00–127.03 s · end card to 130.5 s.
   Times come from law7.srt (85 cues). Scene = SRT cue range:

     S1  -0.05– 8.05  Hook          (1–5)    একটা নাম … চাকরি শেষ
     S2   8.05–14.60  Character     (6–9)    রাশেদ · টিম লিড
     S3  14.60–24.90  Trigger       (10–14)  নতুন ছিল মিতু · রাত জেগে কাজ
     S4  24.90–43.10  Conflict      (15–24)  বোনাস · নামটাই নেই
     S5  43.10–58.70  Consequence   (25–34)  খালি চেয়ার · চাকরি গেল
     S6  58.70–71.00  Transformation(35–42)  নতুন নিয়ম
     S7  71.00–83.20  Result        (43–50)  সবার নাম · সবাই খুশি
     S8  83.20–101.00 Law           (51–60)  Robert Greene · Law 7
     S9 101.00–117.44 Takeaways     (61–70)  এক/দুই/তিন
     S10 117.44–121.91 Closing      (71–74)  নাম মুছে দেয়
     S11 121.91–124.67 Engagement   (75–80)  কমেন্টে জানান
     S12 124.67–127.03 Follow       (81–85)  ফলো · সাবস্ক্রাইব
     EC 127.03–130.50 End card · cast + subscribe

   Authored in 720x1280 space; config.json outputs 1080x1920
   (theme.css scales #stage 1.5x). Captions from words.js,
   mouth movement from lip.js.
   ============================================================ */

/* reference-style subtitles: 2–3 words, green keywords */
window.CAPTION = {
  maxWords: 3,
  highlight: ['নাম', 'চাকরি', 'শেষ', 'মিতু', 'ক্যাম্পেইন', 'নতুন', 'বড়', 'রিপোর্টে',
    'বোনাস', 'কৃতিত্ব', 'ক্লায়েন্ট', 'টিম', 'নিয়ম', 'বাস্তব', 'শিক্ষা', 'ফলো', 'সাবস্ক্রাইব']
};

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const bn = n => String(n).replace(/[0-9]/g, d => BN[+d]);

/* mograph palette (dark green-ink, matches the caption pill) */
const MG = { bg: '#0E1B17', bg2: '#050A09', green: '#B8D24A', gold: '#EAC255', red: '#E4573F', cream: '#F6E7CF', dim: '#9FB7A6' };

/* drawn glyphs (no emoji in videos) */
const BELL = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFF4E6" stroke-width="2.2" ' +
  'stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><path d="M12 3a5.5 5.5 0 0 0-5.5 5.5c0 5-2 6.5-2 6.5h15s-2-1.5-2-6.5A5.5 5.5 0 0 0 12 3z"/>' +
  '<path d="M10 18.5a2 2 0 0 0 4 0"/></svg>';
const ARROW_D = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#B8D24A" stroke-width="3" ' +
  'stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 4v14M6 12l6 6 6-6"/></svg>';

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

/* clean mograph background (no characters) for S8–S12 */
function bgSVG(o = {}) {
  const a = o.a || MG.bg, b = o.b || MG.bg2;
  return `<svg viewBox="0 0 720 1280" preserveAspectRatio="xMidYMid slice" class="setSvg">
    <defs>
      <linearGradient id="mgBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <radialGradient id="mgGlow" cx="50%" cy="32%" r="64%">
        <stop offset="0" stop-color="#2E6B5F" stop-opacity=".55"/>
        <stop offset="1" stop-color="#2E6B5F" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="720" height="1280" fill="url(#mgBg)"/>
    <rect width="720" height="1280" fill="url(#mgGlow)"/>
    <g stroke="#2E6B5F" stroke-width="1" opacity=".16">
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="0" y1="${180 + i * 150}" x2="720" y2="${180 + i * 150}"/>`).join('')}
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${60 + i * 100}" y1="0" x2="${60 + i * 100}" y2="1280"/>`).join('')}
    </g>
    <circle cx="60" cy="1210" r="150" fill="#B8D24A" opacity=".06"/>
    <circle cx="670" cy="120" r="120" fill="#EAC255" opacity=".06"/>
  </svg>`;
}
function gfx(t0, t1, o = {}) {
  const s = scene(t0, t1, Object.assign({ whoosh: o.whoosh }, o.scene || {}));
  const wrap = el('div', 'shot', null, s, 'position:absolute;inset:0;overflow:hidden');
  const camBox = el('div', 'camBox', null, wrap, 'position:absolute;inset:0;transform-origin:50% 55%');
  camBox.innerHTML = bgSVG(o);
  const ov = el('div', 'ov', null, wrap, 'position:absolute;inset:0;z-index:20;pointer-events:none');
  return { s, wrap, cam: camBox, ov, t0, t1 };
}

function topchip(sh, text, t, o = {}) {
  const node = el('div', 'topchip', `<i class="dot"></i><span>${text}</span>`, sh.ov);
  A(node, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], t, .4, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .25, EIO, 'forwards');
  return node;
}
const TS = (size, color, top = 150, stroke = 6) =>
  `position:absolute;left:50%;top:${top}px;z-index:26;font-size:${size}px;color:${color};` +
  `-webkit-text-stroke:${stroke}px rgba(20,10,12,.85);paint-order:stroke fill;transform:translateX(-50%);` +
  `text-shadow:0 16px 34px rgba(0,0,0,.6)`;
function punchText(sh, txt, t, style, o = {}) {
  const node = el('div', '', txt, sh.ov, style + ';white-space:nowrap');
  A(node, [{ opacity: 0, transform: 'translateX(-50%) scale(1.6)' },
    { opacity: 1, transform: 'translateX(-50%) scale(1)' }], t, .38, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .25, EIO, 'forwards');
  return node;
}
function ntag(sh, name, x, t, bottom) {
  const node = el('div', 'ntag', name, sh.ov, `left:${x}%;bottom:${bottom == null ? 560 : bottom}px;transform:translateX(-50%)`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateY(10px)' }, { opacity: 1, transform: 'translateX(-50%)' }], t, .35, EO);
  return node;
}
/* a small paper document (report / brief) drawn in-code */
function docCard(sh, o = {}) {
  const node = el('div', '', null, sh.ov,
    `position:absolute;left:${o.x == null ? 50 : o.x}%;top:${o.y == null ? 440 : o.y}px;width:${o.w || 470}px;` +
    `transform:translateX(-50%) rotate(${o.rot == null ? -2 : o.rot}deg);background:#F5EEE0;border-radius:14px;` +
    `padding:26px 30px 30px;box-shadow:0 34px 70px rgba(0,0,0,.6);z-index:12`);
  node.innerHTML = o.html;
  A(node, [{ opacity: 0, transform: `translateX(-50%) translateY(36px) rotate(${(o.rot == null ? -2 : o.rot) - 4}deg)` },
    { opacity: 1, transform: `translateX(-50%) rotate(${o.rot == null ? -2 : o.rot}deg)` }], o.t, .55, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .3, EIO, 'forwards');
  return node;
}
/* a rounded mograph card (teacher-mode scenes) */
function card(sh, html, t, o = {}) {
  const sc = o.scale || 1;
  const node = el('div', '', html, sh.ov,
    `position:absolute;left:${o.x == null ? 50 : o.x}%;top:${o.y == null ? 220 : o.y}px;z-index:22;` +
    `transform:translateX(-50%) scale(${sc});transform-origin:50% 0;text-align:center;max-width:660px;` +
    `background:rgba(9,24,20,.94);border:2px solid rgba(184,210,74,.30);border-radius:28px;` +
    `padding:${o.pad || '34px 40px'};box-shadow:0 30px 70px rgba(0,0,0,.55)`);
  A(node, [{ opacity: 0, transform: `translateX(-50%) translateY(30px) scale(${sc * .96})` },
    { opacity: 1, transform: `translateX(-50%) scale(${sc})` }], t, .5, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .3, EIO, 'forwards');
  return node;
}
/* a floating chip anywhere on screen */
function chip(sh, text, t, x, y, o = {}) {
  const node = el('div', '', text, sh.ov,
    `position:absolute;left:${x}%;top:${y}px;transform:translateX(-50%);z-index:24;` +
    `background:${o.bg || 'rgba(9,24,20,.92)'};color:${o.color || MG.green};` +
    `border:2px solid ${o.border || 'rgba(184,210,74,.35)'};border-radius:999px;` +
    `padding:10px 26px 6px;font-size:${o.size || 34}px;font-weight:800;white-space:nowrap;` +
    `box-shadow:0 16px 34px rgba(0,0,0,.5)`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) scale(.8)' },
    { opacity: 1, transform: 'translateX(-50%) scale(1)' }], t, .35, EO);
  if (o.out != null) A(node, [{ opacity: 1 }, { opacity: 0 }], o.out, .25, EIO, 'forwards');
  return node;
}

let sh;

/* ================= S1 · Hook — "just a name" ================= */
sh = shot(-0.05, 8.05, 'office');
camera(sh, [[-0.05, 1.14, 0, -24], [8.05, 1.0, 0, 0]]);
brand(sh, 0.18);
add(sh, 'rashed', 32, -0.05, 'med', { expr: [[0, 'worry'], [3.4, 'sad'], [6.2, 'shock']], speak: [[0.1, 7.2]] });
punchText(sh, 'একটা নাম', 0.12, TS(116, '#F3C65F', 150));
const rep1 = docCard(sh, {
  t: 2.5, x: 69, y: 388, w: 396, rot: -2, html:
    `<div style="font-size:22px;color:#8A6552;letter-spacing:1px">ক্যাম্পেইন রিপোর্ট · ২০২৬</div>
     <div style="height:2px;background:#D9CDB8;margin:12px 0 18px"></div>
     <div style="font-size:30px;color:#2A1D21">টিম লিড — <b>রাশেদ</b></div>
     <div style="font-size:30px;color:#2A1D21;margin-top:14px">কনটেন্ট —
       <span style="display:inline-block;min-width:150px;border-bottom:4px dashed #C0392B"></span></div>
     <div class="rc" style="position:absolute;right:18px;top:128px;width:196px;height:60px;border:6px solid #D33A2C;
       border-radius:50%;transform:rotate(-6deg);opacity:0"></div>`
});
A(rep1.querySelector('.rc'), [{ opacity: 0, transform: 'rotate(-6deg) scale(1.5)' },
  { opacity: 1, transform: 'rotate(-6deg) scale(1)' }], 3.5, .4, EO);
sfx(3.5, 'tick');
punchText(sh, 'চাকরি শেষ', 6.2, TS(104, '#E4573F', 500));
sfx(6.2, 'boom'); punch(6.2); shake(6.25);

/* ================= S2 · Character — team lead who takes the credit ================= */
sh = shot(8.05, 14.60, 'office');
camera(sh, [[8.05, 1.06, 0, -6], [14.60, 1.0, 0, 0]]);
add(sh, 'rashed', 34, 8.1, 'med', { expr: [[0, 'soft'], [10.9, 'think'], [12.6, 'soft']], speak: [[8.2, 14.4]], head: [[8.1, 5], [11.0, -6]] });
ntag(sh, 'রাশেদ · টিম লিড', 34, 8.4, 560);
topchip(sh, 'বিজ্ঞাপন এজেন্সি', 8.2, { out: 14.5 });
sfx(8.4, 'tick');
docCard(sh, {
  t: 11.5, x: 72, y: 350, w: 320, rot: 3, html:
    `<div style="font-size:20px;color:#8A6552;letter-spacing:1px">কৃতিত্ব</div>
     <div style="height:2px;background:#D9CDB8;margin:10px 0 14px"></div>
     <div style="font-size:30px;color:#2A1D21"><b>রাশেদ</b> — কৃতিত্ব</div>
     <div style="font-size:24px;color:#B4A58C;margin-top:10px">টিমের কাজ…</div>`
});
punchText(sh, 'নিজের নামে', 12.4, TS(84, '#F3C65F', 460), { out: 14.4 });
sfx(11.9, 'pop');

/* ================= S3 · Trigger — Mitu, the late-night campaign ================= */
sh = shot(14.60, 24.90, 'office', { night: true });
camera(sh, [[14.60, 1.12, 16, -12], [18.4, 1.0, 0, 0], [20.7, 1.16, -22, -18], [24.90, 1.04, 0, 0]]);
add(sh, 'rashed', 26, 14.65, 'wide', { expr: [[0, 'soft']] });
add(sh, 'mitu', 72, 14.75, 'med', { flip: true, enter: { t: 14.75, from: 'right', d: .6 },
  expr: [[0, 'neutral'], [17.0, 'worry']], head: [[17.0, -6], [19.4, 3]] });
ntag(sh, 'মিতু · নতুন', 72, 15.1, 560);
sfx(15.1, 'pop');
topchip(sh, 'বছর শেষের বড় ক্যাম্পেইন', 16.9, { out: 20.4 });
/* late-night solo work: lamp + papers + a night chip */
const lamp = el('div', '', null, sh.ov, `position:absolute;left:50%;top:180px;transform:translateX(-50%);z-index:23;opacity:0`);
lamp.innerHTML = `<svg width="360" height="200" viewBox="0 0 360 200">
  <circle cx="180" cy="70" r="120" fill="#E9C77A" opacity=".16"/>
  <path d="M150 40h60l-14 40h-32z" fill="#3A2C33"/><rect x="176" y="80" width="8" height="70" fill="#3A2C33"/>
  <rect x="150" y="150" width="60" height="12" rx="5" fill="#3A2C33"/></svg>`;
A(lamp, [{ opacity: 0 }, { opacity: 1 }], 20.7, .5, EO);
chip(sh, 'রাত জেগে কাজ', 20.9, 50, 430, { size: 32, out: 24.7 });
punchText(sh, 'একাই করল মিতু', 22.4, TS(72, '#B8D24A', 620), { out: 24.7 });
sfx(22.4, 'ding');

/* ================= S4 · Conflict — bonus, but the name is missing ================= */
sh = shot(24.90, 43.10, 'office');
camera(sh, [[24.90, 1.06, 0, 0], [31.0, 1.14, 14, -12], [43.10, 1.0, 0, 0]]);
add(sh, 'client', 26, 24.95, 'wide', { enter: { t: 24.95, from: 'left', d: .55 }, expr: [[0, 'soft']], speak: [[25.0, 25.7]] });
add(sh, 'rashed', 70, 25.1, 'wide', { flip: true, enter: { t: 25.1, from: 'right', d: .55 },
  expr: [[0, 'soft'], [35.6, 'soft']], speak: [[26.4, 27.5], [36.5, 41.3]] });
ntag(sh, 'ক্লায়েন্ট', 26, 25.5, 560);
topchip(sh, 'ক্লায়েন্ট খুশি ✓', 25.0, { out: 28.0 });
chip(sh, '+ মোটা বোনাস', 26.4, 72, 300, { color: '#EAC255', border: 'rgba(234,194,85,.4)', out: 30.6 });
sfx(26.4, 'ding');
/* the report with Mitu's name missing */
const rep4 = docCard(sh, {
  t: 28.4, x: 50, y: 360, w: 470, rot: -1.5, html:
    `<div style="font-size:21px;color:#8A6552;letter-spacing:1px">ক্যাম্পেইন রিপোর্ট</div>
     <div style="height:2px;background:#D9CDB8;margin:12px 0 16px"></div>
     <div style="font-size:30px;color:#2A1D21">লিড — <b>রাশেদ</b></div>
     <div style="font-size:30px;color:#2A1D21;margin-top:14px">মিতু —
       <span style="display:inline-block;min-width:150px;border-bottom:4px dashed #C0392B"></span></div>`
});
punchText(sh, 'নামটাই নেই', 29.9, TS(80, '#E4573F', 640), { out: 33.0 });
sfx(29.9, 'boom'); shake(29.95);
/* Mitu asks — Rashed dismisses (words live in the captions) */
add(sh, 'mitu', 30, 31.4, 'wide', { enter: { t: 31.4, from: 'left', d: .5 }, exit: { t: 40.5, to: 'left', d: .8 },
  expr: [[0, 'worry'], [33.4, 'sad']], speak: [[31.5, 36.4]] });
sfx(31.6, 'pop');
chip(sh, 'চুপ করে সরে গেল', 41.5, 50, 470, { color: '#E4573F', border: 'rgba(228,87,63,.4)', out: 43.0 });

/* ================= S5 · Consequence — the empty chair ================= */
sh = shot(43.10, 58.70, 'office');
camera(sh, [[43.10, 1.04, 0, 0], [48.0, 1.12, 18, -14], [51.0, 1.0, 0, 0], [58.70, 1.08, -10, -8]]);
/* Mitu exits; her chair stays empty */
add(sh, 'mitu', 30, 43.15, 'wide', { expr: [[0, 'sad']], exit: { t: 43.7, to: 'left', d: .6 } });
emptyChair(sh, 44.2, 68, 250, 'মিতু');
chip(sh, 'এক মাসেই মিতু চলে গেল', 43.4, 50, 430, { color: '#E4573F', border: 'rgba(228,87,63,.4)', out: 45.4 });
sfx(44.1, 'glitch');
/* Rashed realizes nobody is left to do the work */
add(sh, 'rashed', 26, 45.4, 'med', { expr: [[0, 'worry'], [48.4, 'sad']], speak: [[45.5, 48.6]] });
chip(sh, 'কাজ করার মতো কেউ নেই', 46.9, 50, 300, { color: '#CB5A42', border: 'rgba(203,90,66,.4)', out: 49.2 });
add(sh, 'client', 74, 47.6, 'wide', { flip: true, enter: { t: 47.6, from: 'right', d: .5 }, expr: [[0, 'worry']], exit: { t: 49.3, to: 'right', d: .6 } });
chip(sh, 'ক্লায়েন্টও গেল', 49.4, 50, 430, { color: '#E4573F', border: 'rgba(228,87,63,.4)', out: 51.1 });
/* the boss scolds him */
add(sh, 'boss', 72, 51.1, 'wide', { flip: true, enter: { t: 51.1, from: 'right', d: .5 }, expr: [[0, 'anger']], speak: [[51.3, 55.9]] });
ntag(sh, 'বস', 72, 51.6, 560);
chip(sh, '"টিম না থাকলে লিড দিয়ে কী লাভ?"', 51.5, 50, 300, { size: 30, color: '#F6E7CF', border: 'rgba(228,87,63,.4)', out: 56.0 });
sfx(51.5, 'boom'); shake(51.55);
punchText(sh, 'চাকরি গেল', 56.0, TS(96, '#E4573F', 470));
crackFX(sh, 56.2);
sfx(56.1, 'boom'); punch(56.1); shake(56.15);

/* the empty chair (desk + vacant seat) drawn in-code */
function emptyChair(sh, t, x, y, name) {
  const node = el('div', '', null, sh.ov,
    `position:absolute;left:${x}%;bottom:${y == null ? 250 : y}px;transform:translateX(-50%);z-index:13;opacity:0`);
  node.innerHTML = `<svg width="260" height="330" viewBox="0 0 260 330">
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
  const tag = el('div', 'ntag', name, sh.ov, `left:${x}%;bottom:${(y == null ? 250 : y) + 330}px;transform:translateX(-50%);opacity:.55`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateY(18px)' }, { opacity: 1, transform: 'translateX(-50%)' }], t, .5, EO);
  A(tag, [{ opacity: 0 }, { opacity: .55 }], t + .1, .4, EO);
  return node;
}

/* ================= S6 · Transformation — the new rule ================= */
sh = shot(58.70, 71.00, 'door');
camera(sh, [[58.70, 1.14, 0, -18], [64.4, 1.0, 0, 0]]);
add(sh, 'rashed', 50, 58.75, 'med', { expr: [[0, 'sad'], [60.6, 'think'], [64.6, 'soft']], speak: [[58.8, 63.6]] });
el('div', '', null, sh.ov, 'position:absolute;inset:0;z-index:10;background:radial-gradient(ellipse at 50% 40%,rgba(0,0,0,0) 30%,rgba(6,8,10,.7) 100%)');
topchip(sh, 'সেদিন সে বুঝল', 58.9, { out: 60.4 });
chip(sh, 'অন্যের পরিশ্রম নিজের নামে নিলে সব সরিয়ে যায়', 61.0, 50, 300, { size: 30, color: '#E4573F', border: 'rgba(228,87,63,.4)', out: 64.2 });
sfx(61.0, 'glitch');
/* new company → a rule card */
A(el('div', '', null, sh.ov, 'position:absolute;inset:0;z-index:9;background:linear-gradient(180deg,rgba(234,194,85,.16),rgba(0,0,0,0));opacity:0'),
  [{ opacity: 0 }, { opacity: 1 }], 64.6, .6, EO);
chip(sh, 'নতুন কোম্পানি · নতুন নিয়ম', 64.7, 50, 180, { color: '#EAC255', border: 'rgba(234,194,85,.4)', out: 70.8 });
const rule = card(sh, `
  <div style="font-size:26px;color:#B8D24A;letter-spacing:3px;font-weight:800">নতুন নিয়ম</div>
  <div class="r1" style="margin-top:18px;font-size:34px;color:#F6E7CF;display:flex;align-items:center;gap:14px;justify-content:flex-start;opacity:0">
    <span style="color:#B8D24A;font-weight:800">১.</span> সবার নাম লিখবে</div>
  <div class="r2" style="margin-top:14px;font-size:34px;color:#F6E7CF;display:flex;align-items:center;gap:14px;justify-content:flex-start;opacity:0">
    <span style="color:#B8D24A;font-weight:800">২.</span> কৃতিত্ব স্বীকার করবে</div>`,
  67.4, { y: 300, pad: '36px 44px' });
sfx(67.4, 'tick');
[[1, 68.5], [2, 69.7]].forEach(([i, tt]) => {
  A(rule.querySelector('.r' + i), [{ opacity: 0, transform: 'translateX(-20px)' }, { opacity: 1, transform: 'none' }], tt, .4, EO);
  sfx(tt, 'tick');
});
punchText(sh, '✓', 68.9, TS(80, '#B8D24A', 620, 5), { out: 70.9 });

/* ================= S7 · Result — everyone's name, everyone happy ================= */
sh = shot(71.00, 83.20, 'door');
camera(sh, [[71.00, 1.1, 0, -12], [74.0, 1.0, 0, 0], [83.20, 1.06, 0, -6]]);
A(el('div', '', null, sh.ov, 'position:absolute;inset:0;z-index:8;background:linear-gradient(180deg,rgba(234,194,85,.14),rgba(0,0,0,0) 40%);opacity:0'),
  [{ opacity: 0 }, { opacity: 1 }], 71.1, .7, EO);
add(sh, 'rashed', 50, 71.05, 'wide', { expr: [[0, 'soft'], [72.4, 'think'], [79.0, 'shock']], speak: [[71.2, 82.8]] });
topchip(sh, 'পরের বছর · বড় প্রজেক্ট', 71.2, { out: 73.6 });
/* the report that finally lists names */
const rep7 = docCard(sh, {
  t: 73.9, x: 50, y: 300, w: 500, rot: -1.5, html:
    `<div style="font-size:21px;color:#8A6552;letter-spacing:1px">প্রজেক্ট রিপোর্ট · টিম</div>
     <div style="height:2px;background:#D9CDB8;margin:12px 0 16px"></div>
     <div class="n1" style="font-size:30px;color:#2A1D21;opacity:0">১. <b>রাশেদ</b> (টিম লিড)</div>
     <div class="n2" style="font-size:30px;color:#2A1D21;margin-top:10px;opacity:0">২. <b>মিতু</b></div>
     <div class="n3" style="font-size:30px;color:#2A1D21;margin-top:10px;opacity:0">৩. <b>টিমের সবাই</b></div>`,
  out: 80.4
});
[[1, 74.0], [2, 75.8], [3, 77.4]].forEach(([i, tt]) => {
  A(rep7.querySelector('.n' + i), [{ opacity: 0, transform: 'translateX(-16px)' }, { opacity: 1, transform: 'none' }], tt, .4, EO);
  sfx(tt, 'tick');
});
chip(sh, 'ঠিক যেটা সেই দিন লেখা হয়নি', 78.6, 50, 240, { color: '#EAC255', border: 'rgba(234,194,85,.4)', out: 81.2 });
sfx(78.6, 'ding');
punchText(sh, 'সবার নাম ✓', 81.4, TS(84, '#B8D24A', 470));
sfx(81.4, 'boom'); punch(81.4);
/* a little celebration */
[[12, 40], [24, 240], [50, 120], [66, 300], [82, 70], [88, 190]].forEach(([x, y], i) => {
  const c = el('div', '', null, sh.ov, `position:absolute;left:${x}%;top:${y}px;z-index:25;width:12px;height:12px;border-radius:3px;background:${['#B8D24A', '#EAC255', '#E4573F'][i % 3]};opacity:0`);
  A(c, [{ opacity: 0, transform: 'translateY(-30px) rotate(0)' }, { opacity: 1, transform: 'translateY(120px) rotate(320deg)' }, { opacity: 0 }], 81.6 + i * .08, 1.0, EIO, 'forwards');
});

/* ================= S8 · Law reveal (clean mograph) ================= */
sh = gfx(83.20, 101.00);
camera(sh, [[83.20, 1.0, 0, 0], [101.0, 1.05, 0, -6]]);
const book = card(sh, `
  <div style="font-size:24px;color:#B8D24A;letter-spacing:3px;font-weight:800">বিখ্যাত বই</div>
  <div style="font-size:48px;color:#F6E7CF;font-weight:800;margin-top:12px;line-height:1.14">The 48 Laws<br>of Power</div>
  <div style="font-size:24px;color:#9FB7A6;margin-top:14px">— Robert Greene</div>`,
  83.6, { y: 200, pad: '38px 56px', out: 88.0 });
sfx(83.6, 'pop');
const l7 = el('div', '', `Law <b style="color:#B8D24A">7</b>`, sh.ov,
  `position:absolute;left:50%;top:430px;transform:translateX(-50%) scale(1.5);z-index:26;opacity:0;` +
  `font-size:110px;font-weight:800;color:#F6E7CF;letter-spacing:2px;text-shadow:0 18px 40px rgba(0,0,0,.6)`);
A(l7, [{ opacity: 0, transform: 'translateX(-50%) scale(1.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 88.1, .45, EO);
sfx(88.1, 'boom'); punch(88.1);
chip(sh, 'Get Others to Do the Work for You,', 90.2, 50, 600, { size: 27, color: '#F6E7CF', border: 'rgba(184,210,74,.35)', out: 95.9 });
chip(sh, 'but Always Take the Credit.', 91.4, 50, 656, { size: 27, color: '#F6E7CF', border: 'rgba(184,210,74,.35)', out: 95.9 });
A(l7, [{ opacity: 1, transform: 'translateX(-50%) scale(1)' }, { opacity: 1, transform: 'translateX(-50%) scale(.82)' }], 95.9, .4, EIO, 'forwards');
card(sh, `
  <div style="font-size:24px;color:#B8D24A;letter-spacing:2px;font-weight:800">মানে</div>
  <div style="font-size:40px;color:#F6E7CF;font-weight:800;margin-top:14px;line-height:1.35">
    কাজটা অন্যদের দিয়ে করাও,<br>কৃতিত্বটা নিজের নামে নাও।</div>`,
  96.2, { y: 560, pad: '34px 44px' });
sfx(96.2, 'ding');

/* ================= S9 · Three takeaways (clean mograph) ================= */
sh = gfx(101.00, 117.44, { a: '#0C1A20', b: '#050A0C' });
camera(sh, [[101.00, 1.0, 0, 0], [117.44, 1.05, 0, -6]]);
punchText(sh, '৩টি শিক্ষা', 101.3, TS(84, '#F6E7CF', 150));
const take = (n, txt, t, col) => {
  const node = el('div', '', `<div style="flex:0 0 auto;width:74px;height:74px;border-radius:50%;background:${col};` +
    `color:#06120E;font-size:40px;font-weight:800;display:flex;align-items:center;justify-content:center">${n}</div>` +
    `<div style="font-size:36px;color:#F6E7CF;font-weight:700;text-align:left;line-height:1.35">${txt}</div>`,
    sh.ov, `position:absolute;left:44px;right:44px;top:${t.y}px;z-index:24;display:flex;align-items:center;gap:22px;` +
    `background:rgba(9,24,20,.92);border:2px solid rgba(184,210,74,.28);border-radius:24px;padding:22px 26px;` +
    `box-shadow:0 24px 54px rgba(0,0,0,.5);opacity:0`);
  A(node, [{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'none' }], t.t, .45, EO);
  sfx(t.t, 'tick');
  return node;
};
take('১', 'কৃতিত্ব নাও, কিন্তু কাউকে <b style="color:#E4573F">মুছে ফেলো না।</b>', { y: 320, t: 103.9 }, '#B8D24A');
take('২', 'ওপরের কাছে দেখানোর আগে <b style="color:#B8D24A">নিচের মানুষের নাম লিখো।</b>', { y: 470, t: 108.6 }, '#EAC255');
take('৩', '<b style="color:#B8D24A">টিম বাঁচিয়ে</b> নিজের নাম বাঁচাও।', { y: 620, t: 113.8 }, '#B8D24A');

/* ================= S10 · Closing metaphor ================= */
sh = gfx(117.44, 121.91, { a: '#120E14', b: '#050408' });
camera(sh, [[117.44, 1.0, 0, 0], [121.91, 1.06, 0, -6]]);
const slip = card(sh, `
  <div style="font-size:22px;color:#9FB7A6;letter-spacing:2px">সেই রিপোর্ট</div>
  <div style="position:relative;margin-top:20px;height:66px">
    <div id="nm" style="position:absolute;left:50%;top:2px;transform:translateX(-50%);font-size:46px;font-weight:800;color:#F6E7CF;white-space:nowrap">আপনার নাম</div>
    <div id="er" style="position:absolute;left:50%;top:2px;width:250px;height:62px;border-radius:6px;
      background:#070C0A;opacity:.98;transform:translateX(-50%) scaleX(0);transform-origin:0 50%"></div>
  </div>`,
  117.6, { y: 250, pad: '36px 52px', out: 121.7 });
A(slip.querySelector('#er'),
  [{ transform: 'translateX(-50%) scaleX(0)' }, { transform: 'translateX(-50%) scaleX(1)' }], 119.1, .6, EIO);
sfx(119.1, 'swipe');
punchText(sh, 'নাম মুছে দেয়', 120.3, TS(96, '#E4573F', 600), { out: 121.8 });
sfx(120.3, 'boom'); shake(120.35);

/* ================= S11 · Engagement question ================= */
sh = gfx(121.91, 124.67, { a: '#0C1A20', b: '#050A0C' });
camera(sh, [[121.91, 1.0, 0, 0], [124.67, 1.05, 0, -4]]);
card(sh, `
  <div style="display:flex;justify-content:center;margin-bottom:10px">
    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#B8D24A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 5h16v11H9l-5 4z"/></svg></div>
  <div style="font-size:36px;color:#F6E7CF;font-weight:800;line-height:1.35">
    আপনার অফিসে কি এমন কেউ ছিলেন,<br>যিনি অন্যের কাজ নিজের নামে নিতেন?</div>`,
  122.1, { y: 300, pad: '34px 40px' });
chip(sh, 'কমেন্টে জানান ' + ARROW_D, 123.7, 50, 640, { color: '#B8D24A', border: 'rgba(184,210,74,.4)', out: 124.66 });
sfx(123.7, 'pop');

/* ================= S12 · Follow CTA ================= */
sh = gfx(124.67, 127.03, { a: '#0C1A20', b: '#050A0C' });
camera(sh, [[124.67, 1.06, 0, -6], [127.03, 1.0, 0, 0]]);
chip(sh, 'এমন আরও বাস্তব জীবনের গল্পের জন্য', 124.8, 50, 300, { size: 30, out: 127.0 });
const flw = el('div', '', 'ফলো করুন <b>জীবনের পাঠ</b>', sh.ov,
  `position:absolute;left:50%;top:430px;transform:translateX(-50%) scale(1.4);z-index:26;opacity:0;` +
  `font-size:52px;font-weight:800;color:#F6E7CF;white-space:nowrap;text-shadow:0 16px 34px rgba(0,0,0,.6)`);
A(flw, [{ opacity: 0, transform: 'translateX(-50%) scale(1.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 125.7, .4, EO);
const sub1 = el('div', '', 'সাবস্ক্রাইব করুন ' + BELL, sh.ov,
  `position:absolute;left:50%;top:580px;transform:translateX(-50%);z-index:26;opacity:0;` +
  `background:#CB3A2E;color:#FFF4E6;font-size:38px;padding:14px 44px 8px;border-radius:999px;box-shadow:0 16px 36px rgba(0,0,0,.5)`);
A(sub1, [{ opacity: 0, transform: 'translateX(-50%) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 126.2, .45, EO);
sfx(126.2, 'ding');

/* ================= End card · cast + subscribe ================= */
sh = shot(127.03, 130.50, 'office', { night: true, whoosh: false });
camera(sh, [[127.03, 1.0, 0, 0], [130.50, 1.06, 0, -8]]);
el('div', '', null, sh.ov, 'position:absolute;inset:0;z-index:10;background:linear-gradient(180deg,rgba(10,8,10,.5),rgba(10,8,10,.84))');
[['rashed', 14], ['mitu', 38], ['boss', 62], ['client', 86]].forEach(([k, x], i) => {
  castAppend(sh.cam, 127.03, { key: k, x, y: 250, h: 560, bob: .6 + i * .08 });
  ntag(sh, CH[k].name, x, 127.2 + i * .12, 168);
});
brand(sh, 127.2);
punchText(sh, 'সাবস্ক্রাইব করুন', 127.6,
  'position:absolute;left:50%;top:120px;z-index:22;font-size:96px;color:#EAC255;' +
  '-webkit-text-stroke:6px rgba(20,10,12,.85);paint-order:stroke fill;transform:translateX(-50%);text-shadow:0 16px 34px rgba(0,0,0,.6)');
const sub = el('div', '', 'সাবস্ক্রাইব করুন ' + BELL, sh.ov,
  'position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:22;' +
  'background:#CB3A2E;color:#FFF4E6;font-size:40px;padding:16px 44px 10px;border-radius:999px;box-shadow:0 16px 36px rgba(0,0,0,.5)');
A(sub, [{ opacity: 0, transform: 'translateX(-50%) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 128.2, .5, EO);
sfx(128.2, 'ding');
