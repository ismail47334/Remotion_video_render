#!/usr/bin/env python3
"""Soundtrack builder:  python3 audio.py cues.json out.wav   (cues.json is written by make.js)

Mixing model (fixed gain staging, NOT auto-normalised effects):
  layer      | target RMS (with voice) | (no voice)
  voice      | -20 dBFS                |  —
  music bed  | -32 dBFS                | -25 dBFS
  ambience   | -57 dBFS                | -50 dBFS   (birds, murmur, traffic, water, crickets, rain) — ~25 dB under the music, barely there
  effects    | -48 dBFS                | -41 dBFS   (steps, coins, horn, bell, animal calls, phone, knock…) — ~16 dB under the music
Each layer is normalised once over the parts where it is active, then set to its target, so the per-event
`vol` values only change balance INSIDE a layer and can never make ambience louder than the music.
Ambience/effects are ducked under the voice. Real recordings in sounds/<name>.(wav|mp3) replace synths.
"""
import json, sys, os, subprocess, io, numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt

cue = json.load(open(sys.argv[1])); OUT = sys.argv[2]
SR = 44100
N = int((cue['total'] + 0.5) * SR)
rng = np.random.default_rng(7)

def at(t): return int(t * SR)
def env(n, a=0.01, r=0.1):
    e = np.ones(n); ai, ri = max(1, min(n, int(a * SR))), max(1, min(n, int(r * SR)))
    e[:ai] = np.linspace(0, 1, ai); e[-ri:] *= np.linspace(1, 0, ri); return e
def add(buf, sig, t, gain=1.0):
    i = at(t)
    if i < 0: sig = sig[-i:]; i = 0
    j = min(len(buf), i + len(sig))
    if i < len(buf) and j > i: buf[i:j] += sig[:j - i] * gain
def lp(x, a): return lfilter([a], [1, -(1 - a)], x)
def band(x, lo, hi):
    sos = butter(2, [lo / (SR / 2), hi / (SR / 2)], btype='band', output='sos'); return sosfilt(sos, x)
def lowp(x, fc):
    sos = butter(2, fc / (SR / 2), btype='low', output='sos'); return sosfilt(sos, x)
def harm(f0, n, k=8, roll=1.0):
    """harmonic tone with a time-varying f0 array (len n)"""
    ph = 2 * np.pi * np.cumsum(f0) / SR; s = np.zeros(n)
    for h in range(1, k + 1): s += np.sin(h * ph) / (h ** roll)
    return s
NAMES = {'C': -9, 'C#': -8, 'D': -7, 'D#': -6, 'E': -5, 'F': -4, 'F#': -3, 'G': -2, 'G#': -1, 'A': 0, 'A#': 1, 'B': 2}
def nf(n): return 440 * 2 ** ((NAMES[n[:-1]] + (int(n[-1]) - 4) * 12) / 12)
def load_audio(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'wav', '-'], capture_output=True, check=True).stdout
    x, _ = sf.read(io.BytesIO(raw)); return x
SOUNDS = cue.get('soundsDir')
def real(name):
    if not SOUNDS: return None
    for ext in ('.wav', '.mp3', '.ogg', '.m4a', '.flac'):
        p = os.path.join(SOUNDS, name + ext)
        if os.path.exists(p): return load_audio(p)
    return None

# ================================================================== VOICE
voice = np.zeros(N)
if cue.get('voice'):
    v = load_audio(cue['voice'])
    for a, b, t in cue['voicePlacement']:
        seg = v[at(a):at(b)].copy()
        if len(seg) == 0: continue
        f = min(len(seg) // 2, int(0.012 * SR)); seg[:f] *= np.linspace(0, 1, f); seg[len(seg) - f:] *= np.linspace(1, 0, f)
        add(voice, seg, t)
HAS_VOICE = bool(np.any(voice))

# ================================================================== MUSIC
score = np.zeros(N)
def pad(chord, dur, vol):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for note in chord:
        f = nf(note)
        for det in (-0.6, 0.6): s += np.sin(2 * np.pi * (f + det) * t) * 0.5 + 0.1 * np.sin(2 * np.pi * 2 * (f + det) * t)
    s *= env(n, min(1.2, dur / 3), min(1.4, dur / 2.5)) * (1 + 0.06 * np.sin(2 * np.pi * 0.3 * t))
    return s / len(chord) * vol
def pluck(note, dur=2.2, vol=1.0, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = nf(note)
    s = np.sin(2 * np.pi * f * t) + 0.3 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.1 * bright * np.sin(6 * np.pi * f * t) * np.exp(-t * 5)
    return s * np.exp(-t * 2.2) * env(n, 0.004, 0.2) * vol
def progression(buf, t0, t1, chords, bar, vol, arp=None, arpvol=0.0, bright=1.0, up=0):
    t = t0; i = 0
    while t < t1 - 0.3:
        d = min(bar, t1 - t); ch = chords[i % len(chords)]
        add(buf, pad(ch, d + 0.8, vol), t)
        if arp:
            notes = [n[:-1] + str(int(n[-1]) + up) for n in ch] + [ch[0][:-1] + str(int(ch[0][-1]) + up + 1)]
            for k, step in enumerate(arp):
                if t + step < t1: add(buf, pluck(notes[k % len(notes)], vol=arpvol, bright=bright), t + step)
        t += bar; i += 1
AM, F, C, G, DM, E = ['A2', 'C3', 'E3'], ['F2', 'A2', 'C3'], ['C3', 'E3', 'G3'], ['G2', 'B2', 'D3'], ['D3', 'F3', 'A3'], ['E2', 'G#2', 'B2']
def tense(buf, t0, t1, vol):
    n = at(t1 - t0); t = np.arange(n) / SR; ramp = np.clip(t / max(0.1, t1 - t0), 0, 1)
    d = (np.sin(2 * np.pi * 55 * t) + 0.7 * np.sin(2 * np.pi * 58.27 * t) + 0.3 * np.sin(2 * np.pi * 110 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.5 + 2.5 * ramp) * t) ** 2)
    add(buf, d * env(n, 2.0, 1.5) * (0.4 + 0.6 * ramp) * vol * 0.2, t0)
MOODS = {
    'theme':  lambda b, a, z, v: progression(b, a, z, [AM, F, C, G], 4.0, 0.16 * v, [0, 1, 2, 3], 0.09 * v),
    'sad':    lambda b, a, z, v: progression(b, a, z, [AM, F, DM, E], 4.0, 0.14 * v, [0, 2], 0.07 * v),
    'memory': lambda b, a, z, v: progression(b, a, z, [F, C, G, AM], 3.2, 0.15 * v, [0, .4, .8, 1.2, 1.6, 2.0, 2.4], 0.06 * v, 0.4, 1),
    'sparse': lambda b, a, z, v: progression(b, a, z, [AM, DM], 5.0, 0.12 * v, [0], 0.06 * v),
    'swell':  lambda b, a, z, v: progression(b, a, z, [AM, F, DM, E], 2.2, 0.18 * v, [0, .55, 1.1, 1.65], 0.08 * v),
    'light':  lambda b, a, z, v: progression(b, a, z, [C, G, AM, F], 3.0, 0.12 * v, [0, .75, 1.5, 2.25], 0.06 * v, 0.6),
    'happy':  lambda b, a, z, v: progression(b, a, z, [C, F, G, C], 2.5, 0.13 * v, [0, .3125, .625, .9375, 1.25, 1.5625, 1.875, 2.1875], 0.06 * v, 0.7, 1),
    'tense':  lambda b, a, z, v: tense(b, a, z, v),
    'none':   lambda b, a, z, v: None,
}
MEL = {'theme': ['A4', 'C5', 'E5', 'D5', 'C5', 'A4', 'G4', 'A4'], 'sad': ['E5', 'D5', 'C5', 'A4', 'C5', 'B4', 'A4', 'E4'], 'memory': ['C5', 'E5', 'G5', 'E5', 'D5', 'C5', 'A4', 'G4'],
       'happy': ['C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', 'G4'], 'swell': ['A4', 'B4', 'C5', 'E5', 'D5', 'C5', 'B4', 'A4'], 'light': ['G4', 'A4', 'C5', 'D5', 'C5', 'A4', 'G4', 'E4']}
def flute(note, dur, vol):
    n = int(dur * SR); t = np.arange(n) / SR; f = nf(note) * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.4, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)) * env(n, 0.12, min(0.8, dur * 0.6)) * vol
def section(m):
    buf = np.zeros(N); a, b, v = m['t0'], m['t1'], m.get('vol', 1)
    r = real('music_' + m['mood'])
    if r is not None:
        i0, i1 = at(a), min(N, at(b)); n = i1 - i0
        if n > 0: buf[i0:i1] = np.tile(r, n // len(r) + 1)[:n] * 0.3
    else:
        MOODS.get(m['mood'], MOODS['sad'])(buf, a, b, v)
        if cue.get('melody', True) and m['mood'] in MEL:
            mel = MEL[m['mood']]; t = a + 1.2; k = 0; step = 2.0 if m['mood'] in ('sad', 'memory', 'swell') else 1.6
            while t < b - 1.5:
                if k % 8 not in (3, 7): add(buf, flute(mel[k % len(mel)], step * 1.6, 0.045 * v), t)
                t += step; k += 1
    i0, i1 = max(0, at(a)), min(N, at(b))
    if i1 > i0:
        e = np.ones(i1 - i0); f = min(len(e) // 2, int(1.2 * SR)); e[:f] = np.linspace(0, 1, f); e[-f:] = np.linspace(1, 0, f)
        buf[i0:i1] *= e; buf[:i0] = 0; buf[i1:] = 0
        seg = buf[i0:i1]; r = np.sqrt(np.mean(seg ** 2))   # every mood section at the same loudness (tense drones were ~10 dB hotter)
        if r > 0: buf *= (0.05 / r) * v * (0.8 if m['mood'] in ('tense', 'sparse') else 1.0)
    return buf
for m in cue.get('moods', []): score += section(m)
card = cue.get('card')

# ================================================================== AMBIENCE (continuous, very soft)
amb = np.zeros(N)
def chirp(buf, t, f0, f1, dur, vol):
    n = int(dur * SR); tt = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR
    add(buf, np.sin(ph) * np.sin(np.pi * tt / dur) ** 2 * vol, t)
def A_birds(e):
    t = e['t0'] + rng.uniform(0.3, 1.5); dens = e.get('density', 0.6)
    while t < e['t1'] - 0.5:
        f = rng.uniform(2600, 4600); n = rng.integers(2, 5)
        for k in range(n): chirp(amb, t + k * rng.uniform(0.08, 0.13), f, f * rng.uniform(1.05, 1.35), rng.uniform(0.05, 0.09), e.get('vol', 1) * rng.uniform(0.5, 1))
        t += rng.exponential(1 / dens) + 0.4
def A_murmur(e):   # distant crowd: several band-limited "voices" with syllable rhythm
    n = at(e['t1'] - e['t0']); s = np.zeros(n); tt = np.arange(n) / SR
    for k in range(6):
        syl = np.clip(np.sin(2 * np.pi * rng.uniform(2.5, 5) * tt + rng.uniform(0, 6)) + rng.uniform(-0.2, 0.4), 0, None)
        syl = lp(syl, 0.002) * (0.6 + 0.4 * np.sin(2 * np.pi * rng.uniform(0.05, 0.2) * tt + k))
        s += band(rng.standard_normal(n), 250 + 60 * k, 900 + 80 * k) * syl
    add(amb, s * env(n, 1.0, 1.0) * e.get('vol', 1), e['t0'])
def A_traffic(e):
    n = at(e['t1'] - e['t0']); tt = np.arange(n) / SR
    s = lowp(rng.standard_normal(n), 180) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.07 * tt))
    add(amb, s * env(n, 1.0, 1.0) * e.get('vol', 1), e['t0'])
def A_water(e):
    n = at(e['t1'] - e['t0']); tt = np.arange(n) / SR
    s = band(rng.standard_normal(n), 200, 1400) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 0.25 * tt)))
    add(amb, s * env(n, 1.0, 1.0) * e.get('vol', 1), e['t0'])
def A_rain(e):
    n = at(e['t1'] - e['t0']); add(amb, band(rng.standard_normal(n), 800, 6000) * env(n, 1.2, 1.2) * e.get('vol', 1), e['t0'])
def A_crickets(e):
    t = e['t0']
    while t < e['t1']:
        for k in range(rng.integers(3, 6)): chirp(amb, t + k * 0.045, 4300, 4500, 0.03, e.get('vol', 1) * 0.6)
        t += rng.uniform(0.4, 1.0)
AMB = {'birds': A_birds, 'murmur': A_murmur, 'crowd': A_murmur, 'traffic': A_traffic, 'water': A_water, 'rain': A_rain, 'crickets': A_crickets}

# ================================================================== EFFECTS (one-shots tied to visible things)
fx = np.zeros(N)
def tone_env(n, a, r): return env(n, a, r)
def F_moo(e):
    d = 1.5; n = int(d * SR); tt = np.arange(n) / SR
    f0 = 105 + 35 * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 0.7 * (1 - 0.3 * tt / d)
    s = lowp(harm(f0, n, 10, 0.9), 900) * env(n, 0.25, 0.45); add(fx, s * e.get('vol', 1), e['t0'])
def F_bleat(e):
    d = 0.75; n = int(d * SR); tt = np.arange(n) / SR
    f0 = 390 * (1 + 0.07 * np.sin(2 * np.pi * 7.5 * tt))
    s = band(harm(f0, n, 7, 1.0), 300, 2500) * env(n, 0.05, 0.25) * (0.7 + 0.3 * np.sin(2 * np.pi * 7.5 * tt)); add(fx, s * e.get('vol', 1), e['t0'])
def F_rooster(e):
    t = e['t0']
    for f0, f1, d in [(480, 600, 0.14), (640, 700, 0.16), (620, 660, 0.18), (760, 480, 0.75)]:
        n = int(d * SR); s = band(harm(np.linspace(f0, f1, n), n, 6, 0.8), 300, 3500) * env(n, 0.02, 0.08 if d < 0.3 else 0.3)
        add(fx, s * e.get('vol', 1) * 0.8, t); t += d + 0.03
def F_cluck(e):
    t = e['t0']
    for k in range(rng.integers(3, 6)):
        d = 0.06; n = int(d * SR); s = band(harm(np.full(n, rng.uniform(650, 850)), n, 5), 400, 3000) * env(n, 0.005, 0.04); add(fx, s * e.get('vol', 1) * 0.7, t); t += rng.uniform(0.12, 0.3)
def F_bark(e):
    t = e['t0']
    for k in range(2):
        d = 0.18; n = int(d * SR); s = band(harm(np.linspace(460, 300, n), n, 8) + 0.6 * rng.standard_normal(n), 250, 3000) * env(n, 0.01, 0.1); add(fx, s * e.get('vol', 1), t); t += 0.32
def F_caw(e):
    t = e['t0']
    for k in range(2):
        d = 0.32; n = int(d * SR); s = band(harm(np.linspace(620, 540, n), n, 9, 0.7) + 0.4 * rng.standard_normal(n), 400, 3500) * env(n, 0.02, 0.12); add(fx, s * e.get('vol', 1) * 0.7, t); t += 0.45
def F_quack(e):
    t = e['t0']
    for k in range(2):
        d = 0.22; n = int(d * SR); s = band(harm(np.linspace(300, 260, n), n, 10, 0.6), 500, 2500) * env(n, 0.01, 0.1); add(fx, s * e.get('vol', 1) * 0.8, t); t += 0.3
def F_horn(e):   # distant car horn, one or two short beeps
    t = e['t0']
    for k in range(rng.integers(1, 3)):
        d = rng.uniform(0.2, 0.4); n = int(d * SR); tt = np.arange(n) / SR
        s = np.sign(np.sin(2 * np.pi * 415 * tt)) * 0.5 + np.sign(np.sin(2 * np.pi * 523 * tt)) * 0.5
        add(fx, lowp(s, 1800) * env(n, 0.01, 0.05) * e.get('vol', 1) * 0.5, t); t += d + 0.12
def F_bell(e):   # rickshaw bell: tring-tring
    t = e['t0']
    for k in range(rng.integers(2, 4)):
        d = 0.6; n = int(d * SR); tt = np.arange(n) / SR
        s = (np.sin(2 * np.pi * 2450 * tt) + 0.6 * np.sin(2 * np.pi * 3420 * tt) + 0.3 * np.sin(2 * np.pi * 5100 * tt)) * np.exp(-tt * 9)
        add(fx, s * e.get('vol', 1) * 0.5, t); t += 0.13
def F_steps(e):
    t = e['t0']; k = 0
    while t < e['t1']:
        d = 0.06; n = int(d * SR); s = lowp(rng.standard_normal(n), 1400) * env(n, 0.003, 0.05)
        add(fx, s * e.get('vol', 1) * (0.8 + 0.2 * (k % 2)), t); t += 0.44 + rng.uniform(-0.03, 0.03); k += 1
def F_coins(e):
    for k in range(3): chirp(fx, e['t0'] + k * 0.07, 3200 + k * 400, 3000, 0.05, e.get('vol', 1) * 1.2)
def F_knock(e):
    for k in range(3):
        d = 0.08; n = int(d * SR); tt = np.arange(n) / SR; add(fx, (np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 40) + 0.3 * lowp(rng.standard_normal(n), 900)) * e.get('vol', 1), e['t0'] + k * 0.26)
def F_phone(e):
    t = e['t0']
    while t < e['t1']:
        for k, f in enumerate([1318.5, 1046.5, 1568]): m = int(0.12 * SR); add(fx, np.sin(2 * np.pi * f * np.arange(m) / SR) * env(m, 0.005, 0.05) * e.get('vol', 1) * 0.6, t + k * 0.13)
        t += 1.0
def F_heartbeat(e):
    t = e['t0']; bpm = e.get('bpm', 64)
    while t < e['t1']:
        for off, f, g in [(0, 55, 1.0), (0.17, 48, 0.7)]:
            d = 0.16; n = int(d * SR); tt = np.arange(n) / SR; add(fx, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 22) * g * e.get('vol', 1), t + off)
        bpm = min(e.get('maxBpm', 110), bpm + 3); t += 60 / bpm
def F_click(e): chirp(fx, e['t0'], 1200, 1500, 0.05, e.get('vol', 1))
def F_pop(e): chirp(fx, e['t0'], 500, 900, 0.07, e.get('vol', 1))
def F_stamp(e):
    d = 0.12; n = int(d * SR); tt = np.arange(n) / SR; add(fx, np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 30) * e.get('vol', 1), e['t0'])
def F_stinger(e):
    d = 1.8; n = int(d * SR); tt = np.arange(n) / SR; add(fx, np.sin(2 * np.pi * 42 * tt) * np.exp(-tt * 2.2) * e.get('vol', 1) * 0.9, e['t0'])
def F_slip(e):
    d = 0.1; n = int(d * SR); tt = np.arange(n) / SR; add(fx, np.sin(2 * np.pi * 130 * tt) * np.exp(-tt * 30) * e.get('vol', 1) * 0.6, e['t0'])
def F_whoosh(e):
    n = int(0.6 * SR); y = band(rng.standard_normal(n), 300, 2500) * np.sin(np.pi * np.arange(n) / n) ** 2; add(fx, y * e.get('vol', 1) * 0.3, e['t0'] - 0.4)
FX = {'moo': F_moo, 'bleat': F_bleat, 'rooster': F_rooster, 'cluck': F_cluck, 'bark': F_bark, 'caw': F_caw, 'quack': F_quack, 'horn': F_horn, 'bell': F_bell,
      'rickshaw_bell': F_bell, 'steps': F_steps, 'coins': F_coins, 'knock': F_knock, 'phone': F_phone, 'heartbeat': F_heartbeat, 'click': F_click, 'pop': F_pop,
      'stamp': F_stamp, 'stinger': F_stinger, 'slip': F_slip, 'whoosh': F_whoosh}

for e in cue.get('sfx', []):
    typ = e['type']; layer = amb if typ in AMB else fx
    r = real(typ)
    if r is not None:
        if typ in AMB and e.get('t1'):
            n = at(e['t1'] - e['t0']); rr = np.tile(r, n // len(r) + 1)[:n] * env(n, 1.0, 1.0); add(layer, rr * e.get('vol', 1), e['t0'])
        else: add(layer, r * e.get('vol', 1), e['t0'])
    elif typ in AMB: AMB[typ](e)
    elif typ in FX: FX[typ](e)
if not cue.get('noWhoosh'):
    for t in cue.get('transitions', []): F_whoosh({'t0': t, 'vol': 0.6})
if card and cue.get('endStinger', True): F_stinger({'t0': card - 0.05})

# ================================================================== MIX (fixed gain staging)
def movavg(x, k):   # O(n) moving average (np.convolve with a long kernel is far too slow)
    c = np.cumsum(np.concatenate([[0.0], x])); y = (c[k:] - c[:-k]) / k
    pad = len(x) - len(y); return np.concatenate([np.full(pad // 2, y[0] if len(y) else 0), y, np.full(pad - pad // 2, y[-1] if len(y) else 0)])
def active_rms(x):
    if not np.any(x): return 0.0
    k = int(0.05 * SR); e = np.sqrt(np.maximum(movavg(x ** 2, k), 0))
    m = e > (e.max() * 0.05 if e.max() > 0 else 1)
    return np.sqrt(np.mean(x[m] ** 2)) if m.any() else 0.0
def set_level(x, dbfs):
    r = active_rms(x); return x * (10 ** (dbfs / 20) / r) if r > 0 else x
L = cue.get('levels', {})
if HAS_VOICE:
    voice = set_level(voice, L.get('voice', -20))
    score = set_level(score, L.get('music', -32))
    amb = set_level(amb, L.get('ambience', -57))
    fx = set_level(fx, L.get('effects', -48))
else:
    score = set_level(score, L.get('music', -25))
    amb = set_level(amb, L.get('ambience', -50))
    fx = set_level(fx, L.get('effects', -41))
k = int(0.3 * SR); venv = movavg(np.abs(voice), k); venv = np.clip(venv / (venv.max() * 0.25 + 1e-9), 0, 1)
mix = voice + score * (1 - 0.45 * venv) + amb * (1 - 0.5 * venv) + fx * (1 - 0.3 * venv)
# gentle peak limiting (soft knee) instead of loud normalisation
pk = np.max(np.abs(mix))
if pk > 0.9: mix = np.tanh(mix / 0.9) * 0.9
sf.write(OUT, np.stack([mix, mix], 1), SR, subtype='PCM_16')
def dbs(x): r = active_rms(x); return round(20 * np.log10(r), 1) if r > 0 else None
print('soundtrack', round(len(mix) / SR, 2), 's ->', OUT, '| layers dBFS voice', dbs(voice), 'music', dbs(score), 'ambience', dbs(amb), 'effects', dbs(fx))
