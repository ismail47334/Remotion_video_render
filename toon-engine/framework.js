// =====================================================================================
//  Bangla Toon Drama — storyboard framework
//  A storyboard = project({...}) + a list of shots added with P.shot(start, end, draw, transitionIn)
//  Everything is timed from the voice-over transcript (word timestamps + speakers).
// =====================================================================================
const fs = require('fs'), path = require('path');
const L = require('./lib');
const S = require('./scenes');
const K = require('./cast_presets');
const { C, g, rect, text, line, path: P_, ell, circ, character } = L;
const W = 1920, H = 1080;

// ------------------------------------------------------------ math / easing ---
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eout = (t) => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const ein = (t) => clamp(t) ** 2;
const lin = (t) => clamp(t);
const back = (t) => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
/** keyframes: kf(t, [[t0, value], [t1, value], ...], ease) — value = number or {x,y,z,...} */
function kf(t, keys, ease = eio) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) { const u = ease((t - t0) / (t1 - t0)); if (typeof v0 === 'number') return v0 + (v1 - v0) * u; const o = {}; for (const k in v0) o[k] = v0[k] + (v1[k] - v0[k]) * u; return o; }
  }
  return keys[keys.length - 1][1];
}
/** camera: c = {x, y, z} = point of the scene to centre, zoom. bw/bh = scene size, vw/vh = viewport size */
const cam = (inner, c, shake = 0, T = 0, bw = 1920, bh = 1080, vw = 1920, vh = 1080) => {
  let x = c.x, y = c.y;
  const hx = vw / 2, hy = vh / 2;
  if (c.z >= 1) {
    x = bw >= vw / c.z ? clamp(x, hx / c.z, bw - hx / c.z) : bw / 2;
    y = bh >= vh / c.z ? clamp(y, hy / c.z, bh - hy / c.z) : bh / 2;
  }
  return g(inner, `translate(${hx + shake * Math.sin(T * 53)} ${hy + shake * Math.cos(T * 47)}) scale(${c.z}) translate(${-x} ${-y})`);
};

// ------------------------------------------------------------ transcript loading ---
// Supports: ElevenLabs dialogue export {segments:[{speaker:{id}, words:[{text,start_time,end_time}]}]}
//           ElevenLabs speech-to-text {words:[{text,start,end,type,speaker_id}]}
//           Whisper {segments:[{words:[{word,start,end}], speaker?}]}  or plain [{speaker,start,end,text}]
function loadWords(tr) {
  const out = [];
  const spkNum = (s) => { if (s === undefined || s === null) return 0; if (typeof s === 'number') return s; const m = String(s.id ?? s).match(/(\d+)/); return m ? +m[1] : 0; };
  if (Array.isArray(tr)) { // plain sentence list
    for (const s of tr) { const ws = String(s.text).split(/\s+/).filter(Boolean); const d = (s.end - s.start) / Math.max(1, ws.length); ws.forEach((w, i) => out.push({ spk: spkNum(s.speaker), s: s.start + i * d, e: s.start + (i + 1) * d, t: w })); }
  } else if (tr.segments && tr.segments[0] && tr.segments[0].words && tr.segments[0].words[0] && 'start_time' in tr.segments[0].words[0]) {
    for (const sg of tr.segments) for (const w of sg.words) out.push({ spk: spkNum(sg.speaker), s: w.start_time, e: w.end_time, t: w.text });
  } else if (tr.words) {
    for (const w of tr.words) out.push({ spk: spkNum(w.speaker_id ?? w.speaker), s: w.start ?? w.start_time, e: w.end ?? w.end_time, t: w.type === 'audio_event' ? `[${w.text}]` : w.text });
  } else if (tr.segments) {
    for (const sg of tr.segments) { if (sg.words) for (const w of sg.words) out.push({ spk: spkNum(sg.speaker), s: w.start, e: w.end, t: (w.word ?? w.text).trim() }); else out.push({ spk: spkNum(sg.speaker), s: sg.start, e: sg.end, t: sg.text }); }
  }
  return out.filter(w => w.t !== undefined);
}
function buildSentences(words, fix) {
  const WORDS = [], SENTS = [];
  let cur = [], st = null, spk = null, last = null;
  const flush = (e) => { if (cur.length) SENTS.push({ spk, s: st, e, t: cur.join(' ').replace(/\s+([,।?!])/g, '$1').trim() }); cur = []; st = null; };
  for (const w of words) {
    const t = String(w.t).trim();
    if (!t) continue;
    if (spk !== null && w.spk !== spk) flush(last);
    spk = w.spk;
    if (t.startsWith('[') || t.startsWith('(')) { flush(w.s); SENTS.push({ spk, s: w.s, e: w.e, t: '', tag: t }); continue; }
    WORDS.push({ spk, s: w.s, e: w.e, n: t.length });
    if (st === null) st = w.s;
    cur.push(t); last = w.e;
    if (/[।?!…\.]["”']?$/.test(t)) flush(w.e);
  }
  flush(last);
  for (const s of SENTS) for (const [a, b] of fix) s.t = s.t.split(a).join(b);
  return { WORDS, SENTS };
}
const DEFAULT_FIX = [['interview', 'ইন্টারভিউ'], ['Interview', 'ইন্টারভিউ'], ['bike', 'বাইক'], ['call', 'কল'], ['Hello', 'হ্যালো'], ['Honors', 'অনার্স'], ['phone', 'ফোন'], ['job', 'জব'], ['office', 'অফিস']];

// ------------------------------------------------------------ project ---
/**
 * project(opts)
 *  transcript : path or object (see loadWords)
 *  voice      : path to voice mp3/wav
 *  gaps       : [[audioTime, seconds], ...]  silence inserted INTO the voice at audioTime (use [0, 3] for an intro title)
 *  tail, card : seconds held after the last word, seconds of the end card
 *  narrator   : speaker id whose non-dialogue sentences get bottom subtitles (null = none)
 *  dialogue   : array of sentence indexes spoken ON SCREEN by the narrator (bubbles instead of subtitles)
 *  fix        : extra [from, to] text replacements for display
 */
function project(opts) {
  const base = opts.baseDir ?? process.cwd();
  let WORDS, SENTS;
  if (opts.sentences) { // pre-timed lines (screenplay mode without a voice): [{spk, s, e, t}]
    SENTS = opts.sentences.map(x => ({ ...x })); WORDS = [];
    for (const x of SENTS) { if (x.tag || !x.t) continue; const ws = x.t.split(/\s+/).filter(Boolean); const d = (x.e - x.s) / Math.max(1, ws.length); ws.forEach((w, i) => WORDS.push({ spk: x.spk, s: x.s + i * d, e: x.s + (i + 0.85) * d, n: w.length })); }
  } else {
    const trObj = typeof opts.transcript === 'string' ? JSON.parse(fs.readFileSync(path.resolve(base, opts.transcript), 'utf8')) : opts.transcript;
    ({ WORDS, SENTS } = buildSentences(loadWords(trObj), [...DEFAULT_FIX, ...(opts.fix ?? [])]));
  }
  const GAPS = [...(opts.gaps ?? [[0, 3]])].sort((a, b) => a[0] - b[0]);
  const AUDIO_END = opts.audioEnd ?? (Math.max(...WORDS.map(w => w.e)) + 0.25);
  const TAIL = opts.tail ?? 1.4, CARD = opts.card ?? 3.6;
  const A = (ta) => { let o = ta; for (const [at, d] of GAPS) if (ta >= at) o += d; return o; };
  const gapStart = (at) => A(at) - GAPS.find(x => x[0] === at)[1];
  function audioAt(T) { let off = 0; for (const [at, d] of GAPS) { const gs = at + off; if (T < gs) return { ta: T - off }; if (T < gs + d) return { ta: at, gap: true }; off += d; } return { ta: T - off, gap: T - off > AUDIO_END }; }
  const dialogue = new Set(opts.dialogue ?? []);

  function mouthOf(spk, ta, gap) {
    if (gap) return null;
    for (const w of WORDS) if (w.spk === spk && ta >= w.s && ta < w.e) {
      const n = Math.max(1, Math.round(w.n / 2.3)), f = ((ta - w.s) / (w.e - w.s) * n) % 1, v = Math.sin(Math.PI * f);
      return v > 0.55 ? 'open' : v > 0.18 ? 'mid' : 'line';
    }
    return null;
  }
  /** an acting character with blink, breathing, lip-sync (pass spk), talk head-bob */
  function actor(base, o, ctx, x, y, sc, seed = 0) {
    const oo = { ...K.clean(base), ...o };
    const ex = { ...(oo.exprOverride || {}) };
    const bt = (ctx.T + seed * 1.37) % (3.4 + seed * 0.3);
    if (bt < 0.13 && !oo.noBlink) ex.lid = 0.95;
    let headDy = oo.headDy ?? 0;
    if (oo.spk !== undefined && oo.spk !== null) { const m = mouthOf(oo.spk, ctx.ta, ctx.gap); if (m) { ex.mouth = m; headDy += Math.sin(ctx.T * 8.5 + seed) * 1.3; } }
    oo.exprOverride = ex; oo.headDy = headDy;
    const br = 1 + 0.007 * Math.sin(ctx.T * 2.3 + seed * 2);
    const s2 = sc * (base.__scale ?? 1);
    const svg = g(character(oo), `translate(${x} ${y}) scale(${s2} ${s2 * br})`);
    return (base.__silhouette && !o.noSilhouette) ? silhouette(svg) : svg;
  }
  /** speech bubble for sentence i; appears while spoken (+hold), pops in. o: {lines:[..], size, tail, hold, w} */
  function sbub(i, ctx, x, y, o = {}) {
    const s = SENTS[i]; if (!s || s.tag) return '';
    if (ctx.ta < s.s - 0.05 || ctx.ta > s.e + (o.hold ?? 0.45)) return '';
    const p = back((ctx.ta - s.s + 0.05) / 0.2), out = clamp((s.e + (o.hold ?? 0.45) - ctx.ta) / 0.12);
    return g(bub(0, 0, o.lines ?? wrap(s.t, o.maxChars ?? 34), o), `translate(${x} ${y}) scale(${(0.6 + 0.4 * p) * (0.85 + 0.15 * out)})`, { op: Math.min(clamp(p * 2), out) });
  }
  const PW = opts.width ?? 1920, PH = opts.height ?? 1080;
  function subtitle(T) {
    if (opts.narrator === null || opts.narrator === undefined) return '';
    const { ta, gap } = audioAt(T);
    for (let i = 0; i < SENTS.length; i++) {
      const s = SENTS[i];
      if (s.spk !== opts.narrator || dialogue.has(i) || s.tag) continue;
      if (ta >= s.s - 0.05 && ta <= s.e + 0.2 && !(gap && ta > s.e)) {
        const a = Math.min(clamp((ta - s.s + 0.05) / 0.12), clamp((s.e + 0.2 - ta) / 0.12));
        const lines = wrap(s.t, PW < 1200 ? 22 : 52);
        const lh = 48, w = Math.max(...lines.map(l => l.length)) * 21 + 70, h = lines.length * lh + 18;
        const bg = rect(-w / 2, -h + 24, w, h, '#140e0a', { rx: 14, sw: 0, stroke: 'none', op: 0.62 });
        const tx = lines.map((l, idx) => text(0, -h + 58 + idx * lh, l, { size: 38, fill: '#f8f1e2', w: 600 })).join('');
        return g(bg + tx, `translate(${PW / 2} ${PH > PW ? PH - 200 : PH - 70})`, { op: a });
      }
    }
    return '';
  }

  const SH = [];
  /** add a shot. draw(ctx) returns SVG; ctx = {T (video time), lt (time in shot), ta (voice time), gap (true while inside an inserted gap)}
   *  tin = transition INTO this shot: {type:'fade'|'dip'|'white'|'wipe', d:seconds} or undefined for a hard cut */
  const shot = (s, e, draw, tin, name) => SH.push({ s, e, draw, tin, name });
  const P = { opts, W: PW, H: PH, WORDS, SENTS, GAPS, A, gapStart, audioAt, AUDIO_END, TAIL, CARD, SH, shot, actor, sbub, subtitle, mouthOf,
    get TOTAL() { return A(AUDIO_END) + TAIL + CARD; }, audio: { moods: [], sfx: [] }, voice: opts.voice ? path.resolve(base, opts.voice) : null, baseDir: base };
  P.frame = (T) => frame(P, T);
  /** music mood for a time range (video time). mood: theme | sad | memory | sparse | swell | light | tense | none */
  P.mood = (t0, t1, mood, vol = 1) => P.audio.moods.push({ t0, t1, mood, vol });
  /** sound effect. type: birds(t0,t1) ticks(t0,t1,rate) stamp pop coins phone(t0,t1) click heartbeat(t0,t1) stinger slip whoosh rain(t0,t1) door knock */
  P.sfx = (type, t0, t1, extra = {}) => P.audio.sfx.push({ type, t0, t1, ...extra });
  return P;
}

// ------------------------------------------------------------ drawing helpers ---
function wrap(t, max) { // split long Bangla line into 2 lines at a space near the middle
  if (t.length <= max) return [t];
  const mid = t.length / 2; let best = -1;
  for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best < 0 ? [t] : [t.slice(0, best), t.slice(best + 1)];
}
function bub(x, y, lines, o = {}) {
  if (!Array.isArray(lines)) lines = [lines];
  const size = o.size ?? 34, lh = size * 1.32;
  const w = o.w ?? Math.max(...lines.map(l => l.length)) * size * 0.5 + 56, h = lines.length * lh + size * 0.62;
  const tx = o.tail ?? 0;
  let s = P_(`M ${-w / 2 + 16} ${-h} L ${w / 2 - 16} ${-h} Q ${w / 2} ${-h} ${w / 2} ${-h + 16} L ${w / 2} -16 Q ${w / 2} 0 ${w / 2 - 16} 0 L ${tx + 14} 0 L ${tx} 22 L ${tx - 10} 0 L ${-w / 2 + 16} 0 Q ${-w / 2} 0 ${-w / 2} -16 L ${-w / 2} ${-h + 16} Q ${-w / 2} ${-h} ${-w / 2 + 16} ${-h} Z`, o.bg ?? '#fbf9f3', { sw: 3.2 });
  lines.forEach((l, i) => { s += text(0, -h + size * 0.3 + lh * (i + 0.72), l, { size, fill: o.fill ?? C.ink }); });
  return g(s, `translate(${x} ${y}) scale(${o.sc ?? 1})`);
}
const pop = (t, t0, dur = 0.25) => back((t - t0) / dur);
const memoryFX = (k = 1, vw = W, vh = H) => `<rect width="${vw}" height="${vh}" fill="#f2cf8a" opacity="${0.28 * k}" style="mix-blend-mode:multiply"/><rect width="${vw}" height="${vh}" fill="url(#memEdge)" opacity="${k}"/>`;
const darkFX = (k, vw = W, vh = H) => `<rect width="${vw}" height="${vh}" fill="#121a2e" opacity="${0.45 * k}" style="mix-blend-mode:multiply"/>`;
const tintFX = (color, k, vw = W, vh = H) => `<rect width="${vw}" height="${vh}" fill="${color}" opacity="${k}" style="mix-blend-mode:multiply"/>`;
function silhouette(inner, rim = true) { return (rim ? g(inner, 'translate(-4 -2)', { filter: 'url(#rim)' }) : '') + g(inner, null, { filter: 'url(#sil)' }); }
/** split-screen panel: draw a full scene, camera cm, into the left (x0=0) or right (x0=960) half */
const panel = (inner, cm, x0) => `<defs><clipPath id="pc${x0}"><rect x="${x0}" y="0" width="960" height="1080"/></clipPath></defs>` + g(g(inner, `translate(${x0 + 480} 540) scale(${cm.z}) translate(${-cm.x} ${-cm.y})`), null, { clip: `url(#pc${x0})` });
const card = (t, title, sub, vw = W, vh = H) => S.titleCard(t, title, sub, vw, vh);

const DEFS = `<defs>
<radialGradient id="glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset=".45" stop-color="#ffbf5a" stop-opacity=".25"/><stop offset="1" stop-color="#ffbf5a" stop-opacity="0"/></radialGradient>
<radialGradient id="lampWarm"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".7"/><stop offset=".5" stop-color="#ff9e3d" stop-opacity=".2"/><stop offset="1" stop-color="#ff9e3d" stop-opacity="0"/></radialGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#fffbe6" stop-opacity="1"/><stop offset=".2" stop-color="#fff1c2" stop-opacity=".8"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".46" r=".75"><stop offset=".5" stop-color="#2a1a0c" stop-opacity="0"/><stop offset="1" stop-color="#2a1a0c" stop-opacity=".6"/></radialGradient>
<radialGradient id="memEdge" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#fff6e0" stop-opacity="0"/><stop offset="1" stop-color="#fff6e0" stop-opacity=".85"/></radialGradient>
<radialGradient id="cardGlow" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#5a4030"/><stop offset="1" stop-color="#1a110b"/></radialGradient>
<filter id="sil"><feFlood flood-color="#06070b"/><feComposite in2="SourceAlpha" operator="in"/></filter>
<filter id="rim"><feFlood flood-color="#ffcf8a" flood-opacity=".8"/><feComposite in2="SourceAlpha" operator="in"/><feGaussianBlur stdDeviation="1.5"/></filter>
</defs>`;

function drawShot(P, i, T) { const sh = P.SH[i]; const { ta, gap } = P.audioAt(T); return sh.draw({ T, lt: T - sh.s, ta, gap }); }
function frame(P, T) {
  const SH = P.SH, PW = P.W ?? W, PH = P.H ?? H;
  let i = SH.findIndex(sh => T >= sh.s && T < sh.e); if (i < 0) i = SH.length - 1;
  const sh = SH[i];
  let s = drawShot(P, i, T);
  const tin = sh.tin, lt = T - sh.s;
  if (tin && i > 0 && lt < tin.d) {
    const u = lt / tin.d;
    if (tin.type === 'fade') s = drawShot(P, i - 1, T) + g(s, null, { op: sm(u) });
    if (tin.type === 'dip') s += `<rect width="${PW}" height="${PH}" fill="#000" opacity="${1 - sm(u)}"/>`;
    if (tin.type === 'white') s += `<rect width="${PW}" height="${PH}" fill="#fff8e8" opacity="${1 - sm(u)}"/>`;
    if (tin.type === 'wipe') s = drawShot(P, i - 1, T) + `<defs><clipPath id="wp"><rect x="${PW * (1 - eio(u))}" y="0" width="${PW}" height="${PH}"/></clipPath></defs>` + g(s, null, { clip: 'url(#wp)' });
  }
  const nx = SH[i + 1];
  if (nx && nx.tin && (nx.tin.type === 'dip' || nx.tin.type === 'white') && T > sh.e - nx.tin.d) {
    const u = (T - (sh.e - nx.tin.d)) / nx.tin.d;
    s += `<rect width="${PW}" height="${PH}" fill="${nx.tin.type === 'dip' ? '#000' : '#fff8e8'}" opacity="${sm(u)}"/>`;
  }
  s += P.subtitle(T);
  s += `<rect width="${PW}" height="${PH}" fill="#c9a36a" opacity=".14" style="mix-blend-mode:multiply"/><rect width="${PW}" height="${PH}" fill="url(#vig)"/>`;
  return DEFS + s;
}
/** sanity checks: gaps/overlaps in shot coverage */
function validate(P) {
  const errs = [];
  const sh = [...P.SH];
  if (!sh.length) errs.push('no shots');
  sh.forEach((s, i) => { if (!(s.e > s.s)) errs.push(`shot ${i} has end<=start`); if (i && Math.abs(s.s - sh[i - 1].e) > 1e-6) errs.push(`shot ${i} starts at ${s.s.toFixed(2)} but previous ends at ${sh[i - 1].e.toFixed(2)}`); });
  if (sh.length && sh[0].s > 1e-6) errs.push('first shot must start at 0');
  if (sh.length && Math.abs(sh[sh.length - 1].e - P.TOTAL) > 0.05) errs.push(`last shot ends ${sh[sh.length - 1].e.toFixed(2)} but TOTAL is ${P.TOTAL.toFixed(2)}`);
  return errs;
}

module.exports = { DEFS, project, L, S, K, C, g, rect, text, line, path: P_, ell, circ, character, clamp, sm, eio, eout, ein, lin, back, kf, cam, bub, pop, wrap,
  memoryFX, darkFX, tintFX, silhouette, panel, card, validate, W, H };
