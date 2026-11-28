/* জীবনের পাঠ — acted flat-vector story (reference look).
   720x1280 · voice 168.39 s (+ silent end card).
   Times: words.js from the user's subtitles. Characters are drawn in chars.js;
   mouth movement is driven by lip.js (real audio envelope of the voice). */

window.CAPTION = { off: true };

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const bn = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',').replace(/\d/g, d => BN[+d]);

const F = {
  wide:  { h: 1010, y: 70 },
  med:   { h: 1160, y: -120 },
  close: { h: 1540, y: -620 },
  table: { h: 1040, y: -20 }
};
const SAYY = { wide: 780, med: 700, close: 470, table: 700 };
function add(sh, key, x, t, fr, o = {}) {
  const f = F[fr];
  return castAppend(sh.cam, t, Object.assign({ key, x, y: f.y, h: f.h }, o));
}
function num(sh, txt, t, x, y, sz, col) {
  const node = el('div', 'bigNum', txt, sh.ov || sh.cam, `left:${x}%;top:${y}px;font-size:${sz}px;color:${col || '#E0A45C'};transform:translateX(-50%)`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) scale(1.45)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], t, .4, EO);
  return node;
}
function rulebar(sh, n, main, sub, t, col) {
  const node = el('div', 'rulebar', `<div class="n" style="background:${col};color:#2A1D21">${n}</div>` +
    `<div>${main}${sub ? `<div style="font-size:23px;color:#8A6552;margin-top:3px">${sub}</div>` : ''}</div>`,
    sh.ov || sh.cam, 'left:50%;bottom:230px;transform:translateX(-50%)');
  A(node, [{ opacity: 0, transform: 'translateX(-50%) translateY(24px)' }, { opacity: 1, transform: 'translateX(-50%)' }], t, .4, EO);
  sfx(t, 'tick');
  return node;
}

let sh, s;

/* ================= S1 · the secret that was told to one person ================= */
sh = shot(-0.05, 3.78, 'bedroom');
camera(sh, [[-0.05, 1.02, 0, 0], [3.78, 1.10, 0, -12]]);
add(sh, 'salma', 50, -0.05, 'med', { speak: [[0.1, 3.7]], enter: { t: -0.05, from: 'left', d: .7 }, expr: [[0, 'soft']] });
brand(sh, 0.2);
narr(sh, 'আপা, ওই কথাটা তো আমি শুধু <b>আপনাকেই</b> বলেছিলাম', 0.2);
sfx(0.4, 'tick');

/* ================= S2 · "you told everyone?" ================= */
sh = shot(3.78, 6.93, 'bedroom');
camera(sh, [[3.78, 1.06, 6, 0], [6.93, 1.0, 0, 0]]);
add(sh, 'salma', 32, 3.78, 'med', { speak: [[3.9, 6.5]], head: [[3.78, 6], [4.6, -8]], expr: [[0, 'shock'], [3.9, 'worry']] });
add(sh, 'ruma', 72, 4.35, 'med', { enter: { t: 4.35, from: 'right', d: .5 }, expr: [[0, 'worry']], flip: true });
nameTag(sh, 'ruma', 4.75, 72, 300);
say(sh, 'salma', 'সবাইকে বলে দিলেন?', 3.95, 30, 620);
sfx(3.95, 'pop');

/* ================= S3 · the crack ================= */
sh = shot(6.93, 9.83, 'bedroom');
camera(sh, [[6.93, 1.0, 0, 0], [9.83, 1.14, 0, -20]]);
add(sh, 'salma', 30, 6.93, 'wide', { expr: [[0, 'sad']] });
add(sh, 'ruma', 70, 6.93, 'wide', { flip: true, expr: [[0, 'worry']] });
crackFX(sh, 8.6);
num(sh, '৮ বছর', 7.0, 50, 190, 104);
narr(sh, 'সালমার <b>আট বছরের</b> সংসারে ফাটল ধরলো', 7.02);
A(el('div', 'bigNum', 'ফাটল', sh.cam, 'left:50%;top:640px;font-size:86px;color:#CB5A42;transform:translateX(-50%)'),
  [{ opacity: 0, transform: 'translateX(-50%) scale(1.6)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 8.89, .35, EO);
punch(8.89); shake(8.92); sfx(8.89, 'boom');

/* ================= S4 · the house ================= */
sh = shot(9.83, 14.92, 'bedroom');
camera(sh, [[9.83, 1.12, 0, -10], [14.92, 1.0, 0, 0]]);
add(sh, 'salma', 22, 9.9, 'wide', { enter: { t: 9.9, from: 'left' }, expr: [[0, 'soft']] });
add(sh, 'kamal', 50, 10.6, 'wide', { enter: { t: 10.6, from: 'up' } });
add(sh, 'ma', 78, 11.4, 'wide', { enter: { t: 11.4, from: 'right' }, expr: [[0, 'neutral']] });
nameTag(sh, 'salma', 10.4, 22, 250);
nameTag(sh, 'kamal', 11.0, 50, 250);
nameTag(sh, 'ma', 11.9, 78, 250);
narr(sh, 'তিনজন থাকতো <b>একই বাড়িতে</b>', 11.9);

/* ================= S5 · 40,000 ================= */
sh = shot(14.92, 19.12, 'office');
camera(sh, [[14.92, 1.04, 0, 0], [19.12, 1.12, 20, -10]]);
add(sh, 'kamal', 56, 14.95, 'table', { speak: [[14.92, 18.6]], expr: [[0, 'soft']] });
nameTag(sh, 'kamal', 15.2, 56, 300);
narr(sh, 'কামাল <b>ব্যাংকে</b> চাকরি করতো', 15.0);
num(sh, '৪০,০০০', 17.11, 50, 150, 104);
narr(sh, 'মাসিক বেতন <b>চল্লিশ হাজার</b> টাকা', 17.2, { bottom: 150 });
sfx(17.11, 'thud'); punch(17.4);

/* ================= S6 · the habit ================= */
sh = shot(19.12, 24.56, 'kitchen');
camera(sh, [[19.12, 1.02, 0, 0], [24.56, 1.1, -10, -8]]);
add(sh, 'salma', 30, 19.2, 'med', { speak: [[19.6, 24.3]], head: [[19.2, 4], [23.0, -6]], expr: [[0, 'soft']] });
add(sh, 'ruma', 74, 19.9, 'med', { flip: true, expr: [[0, 'neutral']] });
nameTag(sh, 'salma', 19.7, 30, 320);
nameTag(sh, 'ruma', 20.2, 74, 320);
narr(sh, 'মনে কিছু জমলেই ননদ <b>রুমাকে</b> বলে ফেলত', 20.13);
sfx(20.13, 'tick');

/* ================= S7 · the bad evening ================= */
sh = shot(24.56, 30.34, 'bedroom', { night: true });
camera(sh, [[24.56, 1.0, 0, 0], [30.34, 1.12, 0, -10]]);
add(sh, 'salma', 30, 24.6, 'med', { expr: [[0, 'sad']], speak: [[27.0, 30.2]], head: [[24.6, -8], [28.6, 4]] });
add(sh, 'ruma', 72, 28.33, 'med', { flip: true, enter: { t: 28.33, from: 'right' }, expr: [[0, 'soft']] });
narr(sh, 'একদিন মন খারাপ ছিল, রুমার পাশে বসে সে বললো', 24.56);
sfx(24.56, 'tick');

/* ================= S8 · the confession + 50,000 ================= */
sh = shot(30.34, 38.94, 'bedroom');
camera(sh, [[30.34, 1.06, 0, 0], [38.94, 1.18, 10, -30]]);
add(sh, 'salma', 44, 30.34, 'med', { speak: [[30.4, 38.4]], expr: [[0, 'sad'], [35.6, 'worry']] });
add(sh, 'ruma', 78, 30.34, 'med', { flip: true, expr: [[0, 'worry']] });
say(sh, 'salma', 'মায়ের রান্না মুখে রোচে না… বাবার ঋণ শোধ করতে <b>না জানিয়ে</b>', 31.6, 50, 560);
num(sh, '৫০,০০০', 36.65, 50, 330, 150, '#CB5A42');
narr(sh, 'কামালকে <b>না জানিয়ে</b> পঞ্চাশ হাজার টাকা দিয়েছি', 36.0, { bottom: 120 });
punch(36.65); shake(36.7); sfx(36.65, 'boom');

/* ================= S9 · that night ================= */
sh = shot(38.94, 46.30, 'bedroom', { night: true });
camera(sh, [[38.94, 1.02, 0, 0], [46.3, 1.14, 0, -12]]);
add(sh, 'ruma', 50, 38.94, 'med', { speak: [[38.9, 41.2]], expr: [[0, 'soft'], [41.5, 'think']] });
narr(sh, 'রুমা সান্ত্বনা দিলো… <b>সেই রাতেই</b>', 38.94, { out: 43.4 });
narr(sh, 'কথাটা <b>মা আর ভাইয়ের</b> কানে তুলে দিলো', 43.6);
sfx(41.57, 'tick');

/* ================= S10 · the plate ================= */
sh = shot(46.30, 52.26, 'dining');
camera(sh, [[46.3, 1.0, 0, 0], [52.26, 1.1, 0, -10]]);
add(sh, 'ma', 72, 46.3, 'med', { expr: [[0, 'anger'], [51.0, 'sad']], armR: [[46.3, 0], [50.6, -62], [51.2, -66]] });
add(sh, 'salma', 26, 46.3, 'med', { expr: [[0, 'worry']] });
const pl = el('div', '', null, sh.cam, 'position:absolute;left:46%;top:800px;width:132px;height:30px;border-radius:50%;background:#EFE6D3;box-shadow:0 10px 18px rgba(0,0,0,.45);z-index:6;transform:translateX(-50%)');
A(pl, [{ transform: 'translateX(-50%) translate(0,0) rotate(0)' }, { transform: 'translateX(-50%) translate(190px,-30px) rotate(14deg)', opacity: .25 }], 51.03, .9, EIO, 'forwards');
narr(sh, 'পরদিন সন্ধ্যায় শাশুড়ি মা <b>থালা সরিয়ে</b> রাখলেন', 46.4);
sfx(51.03, 'drop');

/* ================= S11 · three days ================= */
sh = shot(52.26, 61.07, 'dining', { night: true });
camera(sh, [[52.26, 1.04, 0, 0], [61.07, 1.0, -20, 0]]);
add(sh, 'kamal', 58, 52.3, 'med', { exit: { t: 57.4, to: 'right' }, expr: [[0, 'sad'], [55.5, 'anger']] });
add(sh, 'salma', 24, 52.3, 'med', { expr: [[0, 'sad']] });
num(sh, '৩ দিন', 54.45, 50, 330, 120, '#CB5A42');
narr(sh, 'কামাল চুপচাপ উঠে গেলো… <b>তিন দিন</b> ভালো করে কথা বললো না', 53.4);
sfx(54.45, 'boom');

/* ================= S12 · in Ruma's mouth ================= */
sh = shot(61.07, 67.52, 'bedroom');
camera(sh, [[61.07, 1.2, 0, -30], [67.52, 1.3, 0, -40]]);
add(sh, 'kamal', 50, 61.1, 'close', { speak: [[61.07, 66.4]], expr: [[0, 'sad']] });
say(sh, 'kamal', 'টাকাটা চাইলে আমি নিজেই দিতাম', 62.0, 50, 400);
narr(sh, 'কিন্তু কথাটা শুনতে হলো <b>রুমার মুখে</b>', 65.7, { bottom: 120 });
sfx(66.49, 'boom'); punch(66.49); shake(66.52);

/* ================= S13 · the question again ================= */
sh = shot(67.52, 77.95, 'door');
camera(sh, [[67.52, 1.0, 0, 0], [77.95, 1.16, 0, -20]]);
add(sh, 'salma', 34, 67.6, 'med', { speak: [[72.3, 77.6]], expr: [[0, 'anger'], [72.3, 'anger']], armR: [[69.5, 0], [71.2, -42], [76.0, -38]], foreR: [[69.5, 0], [71.8, -58], [76.0, -52]] });
add(sh, 'ruma', 74, 67.9, 'med', { flip: true, expr: [[0, 'worry'], [70.0, 'sad']] });
narr(sh, 'সালমা সোজা রুমার ঘরে গেলো, কাঁপা গলায় সেই প্রশ্ন', 67.7);
say(sh, 'salma', 'আপা, ওই কথাটা তো আপনি সবাইকে বলে দিলেন?', 72.3, 30, 640);
sfx(72.31, 'tick');

/* ================= S14 · silence ================= */
sh = shot(77.95, 82.42, 'door', { night: true });
camera(sh, [[77.95, 1.16, 0, -20], [82.42, 1.32, 0, -50]]);
add(sh, 'ruma', 50, 77.95, 'close', { expr: [[0, 'sad']], head: [[78.0, 10], [82.0, 12]] });
narr(sh, 'রুমা মাথা নিচু করে চুপ করে রইলো, <b>কোনো উত্তর দিলো না</b>', 78.0);

/* ================= S15 · forgiveness ================= */
sh = shot(82.42, 88.73, 'bedroom');
camera(sh, [[82.42, 1.04, 0, 0], [88.73, 1.12, -10, -10]]);
add(sh, 'salma', 34, 82.5, 'med', { speak: [[83.4, 87.0]], expr: [[0, 'sad']], armL: [[83.0, 0], [84.2, -74]], armR: [[83.0, 0], [84.2, 74]] });
add(sh, 'ma', 72, 82.5, 'med', { expr: [[0, 'soft']], head: [[86.4, -6]] });
narr(sh, 'সালমা শাশুড়ি মায়ের কাছে গিয়ে <b>ক্ষমা</b> চাইলো', 83.3);
sfx(85.24, 'tick');

/* ================= S16 · the mother-in-law answers ================= */
sh = shot(88.73, 94.08, 'bedroom');
camera(sh, [[88.73, 1.22, 0, -30], [94.08, 1.34, 0, -50]]);
add(sh, 'ma', 50, 88.8, 'close', { speak: [[88.9, 93.6]], expr: [[0, 'sad'], [92.3, 'anger']], head: [[88.8, 4], [92.4, -6]], armL: [[89.2, 0], [90.0, -34]], foreL: [[89.2, 0], [90.4, -46]] });
say(sh, 'ma', 'রান্না ভালো না লাগলে আমাকেই বলতে পারতে, মা', 89.4, 50, 480);
narr(sh, '<b>অন্যকে বলে</b> কী পেলে?', 92.41, { bottom: 120 });
sfx(92.41, 'thud'); punch(92.6);

/* ================= S17 · the lesson ================= */
sh = shot(94.08, 101.36, 'bedroom', { night: true });
camera(sh, [[94.08, 1.06, 0, 0], [101.36, 1.12, 0, -10]]);
add(sh, 'salma', 30, 94.1, 'med', { expr: [[0, 'think'], [98.0, 'sad']] });
narr(sh, 'তার কষ্ট <b>সত্যি</b> ছিল', 95.65, { bottom: 190, out: 98.4 });
narr(sh, 'ভুল ছিল একটাই — <b>ভুল মানুষকে</b> সবটা বলে দেওয়া', 98.99);
sfx(95.65, 'success'); sfx(98.99, 'error');

/* ================= S18 · three rules (1) ================= */
sh = shot(101.36, 106.61, 'dining');
camera(sh, [[101.36, 1.0, 0, 0], [106.61, 1.08, 0, -10]]);
add(sh, 'salma', 30, 101.4, 'med', { expr: [[0, 'think'], [103.6, 'soft']], armR: [[102.0, 0], [103.4, -48]] });
num(sh, '৩টি নিয়ম', 102.54, 50, 140, 86, '#E0A45C');
rulebar(sh, '১', 'ঘরের ভেতরের কথা', 'ঘরের বাইরে যাবে না', 103.55, '#E0A45C');

/* ================= S19 · rule 2 ================= */
sh = shot(106.61, 111.00, 'bedroom');
camera(sh, [[106.61, 1.02, 0, 0], [111.0, 1.1, 0, -8]]);
add(sh, 'salma', 70, 106.7, 'med', { expr: [[0, 'soft']], armL: [[107.0, 0], [108.2, -8]], foreL: [[107.0, 0], [108.4, -104]] });
rulebar(sh, '২', 'মনের কষ্ট সরাসরি', 'যার সাথে সম্পর্ক, শুধু তাকেই', 107.2, '#7E9EC4');

/* ================= S20 · rule 3 ================= */
sh = shot(111.00, 115.21, 'kitchen');
camera(sh, [[111.0, 1.02, 0, 0], [115.21, 1.1, 0, -8]]);
add(sh, 'salma', 32, 111.1, 'med', { expr: [[0, 'soft']], armR: [[113.3, 0], [114.3, -66]] });
rulebar(sh, '৩', 'রাগের মাথায় এক গ্লাস পানি', '', 111.6, '#6FA97F');
const glass = el('div', '', null, sh.ov || sh.cam, 'position:absolute;left:64%;top:520px;width:84px;height:112px;border:6px solid #8FB4C9;border-top:none;border-radius:0 0 18px 18px;overflow:hidden;z-index:21');
glass.innerHTML = '<div style="position:absolute;left:0;right:0;bottom:0;height:56%;background:rgba(143,180,201,.55)"></div>';
A(glass, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], 114.27, .35, 'cubic-bezier(.2,1.6,.4,1)');
sfx(114.27, 'pop');

/* ================= S21 · Ruma sulks ================= */
sh = shot(115.21, 120.47, 'kitchen');
camera(sh, [[115.21, 1.08, 0, -10], [120.47, 1.16, 0, -20]]);
add(sh, 'ruma', 50, 115.3, 'med', { expr: [[0, 'anger'], [117.9, 'sad']], speak: [[115.3, 119.9]] });
say(sh, 'ruma', 'ভাবি এখন আর কিছুই বলে না', 117.75, 50, 620);
narr(sh, 'প্রথম প্রথম রুমা <b>অভিমান</b> করলো', 116.24, { bottom: 130 });

/* ================= S22 · three months ================= */
sh = shot(120.47, 125.64, 'kitchen');
camera(sh, [[120.47, 1.02, 0, 0], [125.64, 1.1, 0, -10]]);
add(sh, 'salma', 50, 120.5, 'med', { expr: [[0, 'soft']], speak: [[122.4, 124.4]] });
num(sh, '৩ মাস', 120.5, 50, 150, 104, '#6FA97F');
narr(sh, 'এখন সালমা <b>কম কথা</b> বলে, কিন্তু যা বলে ভেবেই বলে', 121.7);
sfx(120.5, 'thud');

/* ================= S23 · the family talk ================= */
sh = shot(125.64, 130.72, 'dining');
camera(sh, [[125.64, 1.05, 0, 0], [130.72, 1.0, 0, 0]]);
add(sh, 'salma', 22, 125.7, 'wide', { expr: [[0, 'think']] });
add(sh, 'kamal', 50, 125.7, 'wide', { speak: [[126.8, 130.4]], expr: [[0, 'soft']] });
add(sh, 'ma', 78, 125.7, 'wide', { expr: [[0, 'soft']] });
narr(sh, 'ছোট ভাইয়ের <b>পড়ার খরচ</b> নিয়ে সংসারে আলোচনা বসলো', 126.9);
sfx(127.8, 'tick');

/* ================= S24 · "bouma, what do you say?" ================= */
sh = shot(130.72, 136.25, 'dining');
camera(sh, [[130.72, 1.06, -10, 0], [136.25, 1.2, -30, -20]]);
add(sh, 'ma', 34, 130.8, 'med', { speak: [[133.6, 136.0]], head: [[130.8, 6], [134.6, -10]], expr: [[0, 'soft']], armR: [[133.4, 0], [134.4, -46]], foreR: [[133.4, 0], [134.8, -30]] });
add(sh, 'salma', 76, 130.8, 'med', { expr: [[0, 'shock'], [134.6, 'soft']] });
say(sh, 'ma', 'বৌমা, তুমি কী বলো?', 134.63, 30, 620);
narr(sh, 'শাশুড়ি মা সবার আগে <b>সালমার</b> দিকে তাকিয়ে বললেন', 131.58, { bottom: 130 });
sfx(134.63, 'thud'); punch(134.8);

/* ================= S25 · together ================= */
sh = shot(136.25, 143.00, 'bedroom');
camera(sh, [[136.25, 1.06, 0, 0], [143.0, 1.16, 0, -14]]);
add(sh, 'kamal', 36, 136.4, 'med', { speak: [[137.4, 142.6]], expr: [[0, 'soft']], armR: [[138.6, 0], [139.2, -34]] });
add(sh, 'salma', 64, 136.4, 'med', { flip: true, expr: [[0, 'soft'], [138.8, 'surprise'], [139.6, 'soft']] });
const heart = el('div', '', null, sh.ov || sh.cam, 'position:absolute;left:50%;top:430px;z-index:22;width:82px;height:74px;transform:translateX(-50%)');
heart.innerHTML = ICON.heart('#6FA97F');
A(heart, [{ opacity: 0, transform: 'translateX(-50%) scale(.4)' }, { opacity: 1, transform: 'translateX(-50%) scale(1.12)', offset: .7 }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 138.81, .5, EO);
say(sh, 'kamal', 'এবার আমাদের <b>একসাথে</b> টাকা জমাতে হবে', 140.2, 50, 300);
narr(sh, 'কামাল প্রথমবার সালমার হাত ধরে বললো', 137.4, { bottom: 120 });
sfx(138.81, 'ding'); punch(142.62);

/* ================= S26 · the book ================= */
sh = shot(143.00, 151.85, 'bedroom', { scene: { whoosh: true } });
camera(sh, [[143.0, 1.0, 0, 0], [151.85, 1.06, 0, -6]]);
add(sh, 'salma', 24, 143.1, 'med', { expr: [[0, 'think']] });
const book = el('div', '', null, sh.cam, 'position:absolute;left:68%;top:210px;transform:translateX(-50%) rotate(2deg);z-index:23');
book.innerHTML = `<div style="width:340px;padding:20px 18px;border-radius:12px;background:#F2E3CC;color:#2A1D21;
  box-shadow:0 22px 52px rgba(0,0,0,.5);text-align:center">
  <div style="font-size:19px;letter-spacing:1px;color:#8A5C3E">রবার্ট গ্রিন</div>
  <div style="font-size:26px;line-height:1.2;margin-top:6px;font-weight:800;color:#3A2620">ক্ষমতার ৪৮টি আইন</div>
  <div style="height:2px;background:#D8C6A8;margin:12px 0"></div>
  <div style="display:inline-block;background:#7A2230;color:#F6E7CF;border-radius:8px;padding:3px 14px;font-size:17px">৪ নম্বর আইন</div>
  <div style="font-size:19px;margin-top:10px;color:#7A2230;line-height:1.35">প্রয়োজনের চেয়ে কম বলুন</div></div>`;
A(book, [{ opacity: 0, transform: 'translateX(-50%) translateY(40px) rotate(6deg)' }, { opacity: 1, transform: 'translateX(-50%) rotate(2deg)' }], 145.2, .6, EO);
narr(sh, 'বিখ্যাত লেখক <b>রবার্ট গ্রিনের</b> বই, LAW 4', 144.13, { bottom: 130 });
sfx(145.2, 'ding');

/* ================= S27 · words lose weight ================= */
sh = shot(151.85, 156.67, 'bedroom');
camera(sh, [[151.85, 1.04, 0, 0], [156.67, 1.12, 0, -10]]);
add(sh, 'salma', 50, 151.9, 'med', { speak: [[152.0, 156.0]], expr: [[0, 'think']] });
narr(sh, 'যত বেশি কথা বলবেন, কথার <b>ওজন</b> তত কমবে', 152.2, { bottom: 190 });
const barLab = el('div', '', 'কথার ওজন', sh.ov || sh.cam, 'position:absolute;left:50%;top:772px;transform:translateX(-50%);color:#EFDCC2;font-size:19px;letter-spacing:1px;z-index:21');
const barW = el('div', '', null, sh.ov || sh.cam, 'position:absolute;left:50%;top:806px;transform:translateX(-50%);width:440px;height:22px;background:rgba(246,231,207,.18);border-radius:8px;overflow:hidden;z-index:21');
const barIn = el('div', '', null, barW, 'position:absolute;left:0;top:0;bottom:0;width:100%;background:#E0A45C;border-radius:10px');
A(barIn, [{ width: '100%' }, { width: '18%' }], 153.27, 2.4, EIO, 'forwards');
sfx(153.27, 'swipe');

/* ================= S28 · risk rises ================= */
sh = shot(156.67, 161.84, 'bedroom');
camera(sh, [[156.67, 1.04, 0, 0], [161.84, 1.12, 0, -10]]);
add(sh, 'salma', 50, 156.7, 'med', { speak: [[157.0, 161.5]], expr: [[0, 'worry'], [160.0, 'sad']] });
narr(sh, 'নিজের <b>ক্ষতির</b> কথা মুখ ফসকে বেরোলে ঝুঁকি বাড়ে', 157.0, { bottom: 190 });
const barLab2 = el('div', '', 'ঝুঁকি', sh.ov || sh.cam, 'position:absolute;left:50%;top:772px;transform:translateX(-50%);color:#EFDCC2;font-size:19px;letter-spacing:1px;z-index:21');
const barW2 = el('div', '', null, sh.ov || sh.cam, 'position:absolute;left:50%;top:806px;transform:translateX(-50%);width:440px;height:22px;background:rgba(246,231,207,.18);border-radius:8px;overflow:hidden;z-index:21');
const barIn2 = el('div', '', null, barW2, 'position:absolute;left:0;top:0;bottom:0;width:18%;background:#CB5A42;border-radius:10px');
A(barIn2, [{ width: '18%' }, { width: '100%' }], 158.08, 2.6, EIO, 'forwards');
sfx(158.0, 'rip'); shake(161.0);

/* ================= S29 · three lessons ================= */
sh = shot(161.84, 165.48, 'bedroom');
camera(sh, [[161.84, 1.04, 0, 0], [165.48, 1.12, 0, -8]]);
add(sh, 'salma', 50, 161.9, 'med', { expr: [[0, 'soft']] });
num(sh, '৩টি শিক্ষা', 162.2, 50, 150, 90, '#E0A45C');
['১', '২', '৩'].forEach((x, i) => {
  const node = el('div', '', x, sh.ov || sh.cam, `position:absolute;left:${34 + i * 16}%;top:1050px;width:78px;height:78px;border-radius:50%;
    display:flex;align-items:center;justify-content:center;font-size:36px;z-index:22;
    background:${i === 0 ? '#E0A45C' : 'rgba(240,178,107,.22)'};color:${i === 0 ? '#2A1D21' : '#E0A45C'};transform:translateX(-50%)`);
  A(node, [{ opacity: 0, transform: 'translateX(-50%) scale(.5)' }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], 163.4 + i * .35, .35, 'cubic-bezier(.2,1.6,.4,1)');
});
sfx(162.2, 'boom');

/* ================= S30 · lesson one ================= */
sh = shot(165.48, 168.39, 'bedroom', { night: true });
camera(sh, [[165.48, 1.18, 0, -30], [168.39, 1.34, 0, -54]]);
add(sh, 'salma', 50, 165.5, 'close', { speak: [[165.5, 168.2]], expr: [[0, 'soft']], head: [[167.6, -4]] });
narr(sh, 'পরিবারের ভেতরের কথা <b>বাইরের কাউকে</b> বলবেন না', 165.55, { bottom: 120 });
sfx(167.6, 'boom'); punch(167.6);

/* ================= end card ================= */
s = scene(168.39, 171.9, { cap: false, whoosh: false });
el('div', '', setSVG('bedroom', { night: true }), s, 'position:absolute;inset:0;filter:brightness(.42) blur(2px)');
el('div', '', null, s, 'position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,12,14,.55),rgba(20,12,14,.86))');
const ec = el('div', null, null, s, 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:0 60px');
item(ec, `<div style="font-size:26px;color:#E0A45C;letter-spacing:2px">জীবনের পাঠ</div>`, { t: 168.5, type: 'down', d: .45 });
item(ec, `<div style="font-size:74px;line-height:1.22;color:#F7E7CE;text-align:center">কম বলুন,<br><span style="color:#F0B26B">শুধু তাকেই বলুন</span></div>`, { t: 168.65, type: 'up', d: .55 });
item(ec, `<div style="width:96px;height:3px;background:#E0A45C;opacity:.7;margin:6px 0"></div>`, { t: 169.35, type: 'fade' });
item(ec, `<div style="font-size:33px;color:#EFDCC2">সাবস্ক্রাইব করুন</div>`, { t: 169.6, type: 'up', d: .45 });
item(ec, `<div style="font-size:23px;color:#C3A897;margin-top:4px">মন্তব্যে নিজের অভিজ্ঞতা লিখুন</div>`, { t: 170.1, type: 'fade', sfx: 'ding' });
