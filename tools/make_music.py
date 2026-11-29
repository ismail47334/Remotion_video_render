#!/usr/bin/env python3
"""Synthesize a mellow, non-intrusive ambient music bed (no external assets).

    python3 tools/make_music.py <out.mp3> [seconds] [--root semitones]

Design: warm sustained pad (Am7 -> Fmaj7 -> Cmaj7 -> G6), sparse soft bells on
each chord change, gentle low-pass, slow amplitude movement. Peak-normalized;
tools/sfx.py applies the music gain (-22 dB by default) when mixing.
"""
import sys, subprocess, tempfile, os
import numpy as np

SR = 44100


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


# chords (MIDI notes) — one loop of 4 bars, 8 s each = 32 s
CHORDS = [
    [45, 60, 64, 67, 72],   # Am7
    [41, 57, 60, 64, 69],   # Fmaj7
    [48, 60, 64, 67, 71],   # Cmaj7
    [43, 59, 62, 67, 71],   # G6
]
BAR = 8.0


def env(n, a, r, hold):
    t = np.arange(n) / SR
    e = np.ones(n)
    ai = max(1, int(a * SR))
    ri = max(1, int(r * SR))
    e[:ai] = np.linspace(0, 1, ai) ** 2
    e[-ri:] *= np.linspace(1, 0, ri) ** 2
    return e


def pad_note(f, dur, phase=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR + phase
    x = (np.sin(2 * np.pi * f * t)
         + 0.30 * np.sin(2 * np.pi * f * 2.0 * t)
         + 0.12 * np.sin(2 * np.pi * f * 3.0 * t))
    x += 0.55 * np.sin(2 * np.pi * f * 1.004 * t)   # detune shimmer
    x += 0.55 * np.sin(2 * np.pi * f * 0.997 * t)
    return x * env(n, 1.6, 2.4, dur)


def bell(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.01 * t)) \
        * np.exp(-t * 1.6)


def build(seconds):
    total = int(seconds * SR) + SR
    mix = np.zeros(total)
    loop = BAR * len(CHORDS)
    reps = int(np.ceil(seconds / loop)) + 1
    for r in range(reps):
        for ci, ch in enumerate(CHORDS):
            t0 = r * loop + ci * BAR
            if t0 >= seconds + 2:
                continue
            for k, m in enumerate(ch):
                f = midi(m)
                seg = pad_note(f, BAR + 2.5) * (0.9 - 0.07 * k)
                i0 = int(t0 * SR)
                i1 = min(total, i0 + len(seg))
                if i1 > i0:
                    mix[i0:i1] += seg[:i1 - i0]
            # sparse soft bell on the chord's top notes
            for j, m in enumerate(ch[1:4]):
                f = midi(m + 12)
                b = bell(f, 3.0) * 0.10
                i0 = int((t0 + 1.2 + j * 0.9) * SR)
                i1 = min(total, i0 + len(b))
                if i1 > i0:
                    mix[i0:i1] += b[:i1 - i0]
    # slow breathing amplitude (very gentle)
    t = np.arange(total) / SR
    mix *= 0.85 + 0.15 * np.sin(2 * np.pi * t / 32.0)
    # soft low-pass to keep it mellow
    try:
        from scipy.signal import butter, lfilter
        b, a = butter(4, 2400 / (SR / 2.0), btype='low')
        mix = lfilter(b, a, mix)
    except Exception:
        k = np.ones(64) / 64.0
        mix = np.convolve(mix, k, mode='same')
    # normalize
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.80
    return mix


def main():
    out = sys.argv[1]
    seconds = float(sys.argv[2]) if len(sys.argv) > 2 else 132.0
    root = 0
    if '--root' in sys.argv:
        root = int(sys.argv[sys.argv.index('--root') + 1])
    if root:
        for ch in CHORDS:
            for i in range(len(ch)):
                ch[i] += root
    mono = build(seconds)
    # widen: tiny haas delay on one side
    d = int(0.012 * SR)
    left = mono
    right = np.concatenate([np.zeros(d), mono[:-d]]) * 0.98 + mono * 0.06
    stereo = np.stack([left, right], axis=1)
    stereo = np.clip(stereo, -1, 1)
    pcm = (stereo * 32767).astype('<i2')
    tmp = tempfile.NamedTemporaryFile(suffix='.wav', delete=False)
    import wave
    with wave.open(tmp.name, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp.name,
                    '-c:a', 'libmp3lame', '-b:a', '160k', out], check=True)
    os.unlink(tmp.name)
    print('wrote', out, round(seconds, 1), 's, peak', round(float(np.max(np.abs(stereo))), 3))


if __name__ == '__main__':
    main()
