#!/usr/bin/env python3
"""Sanity-check a caption track against the real audio.

    python tools/check_sync.py projects/<p>/words.js projects/<p>/assets/voice.mp3

It measures the things that made the old track drift:
  * words sitting inside silence (the voice is not saying them there)
  * caption time spent over silence ("dead captions")
  * coverage: first word start, last word end vs audio duration
  * line length in the same chunks captions.js builds

Exit code 1 when something is clearly wrong (last word > 1.5 s off the audio
end, or more than 25% of caption time sits over silence).
"""
import json
import re
import subprocess
import sys


def load_words(path):
    s = open(path, encoding='utf-8').read()
    m = re.search(r'const WORDS=(\[.*\]);', s, re.S)
    if not m:
        sys.exit(f'{path}: WORDS not found')
    return json.loads(m.group(1))


def audio_info(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                        '-of', 'default=nw=1:nk=1', path], capture_output=True, text=True)
    dur = float(r.stdout.strip() or 0)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path,
                        '-af', 'silencedetect=noise=-45dB:d=0.14', '-f', 'null', '-'],
                       capture_output=True, text=True)
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r.stderr)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r.stderr)]
    return dur, list(zip(st, en))


def cues(words, max_words=4, max_chars=27):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nx = words[i + 1] if i + 1 < len(words) else None
        chars = sum(len(x[0]) + 1 for x in cur)
        if (re.search(r'[।!?]$', w[0]) or len(cur) >= max_words
                or chars >= max_chars or (nx and nx[1] - w[2] > .45)
                or (re.search(r'[,;:]$', w[0]) and len(cur) >= 3)):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    lines = []
    for c in out:
        if lines:
            p = lines[-1]
            join = p + c
            joined = sum(len(x[0]) + 1 for x in join)
            if (len(p) < 3 and not re.search(r'[।!?]$', p[-1][0])
                    and len(join) <= 4 and joined <= 34
                    and c[0][1] - p[-1][2] < .35):
                lines[-1] = join
                continue
        lines.append(c)
    return lines


def main():
    wj, audio = sys.argv[1], sys.argv[2]
    W = load_words(wj)
    dur, pauses = audio_info(audio)
    print(f'words {len(W)}   audio {dur:.2f}s   voiced {dur - sum(b - a for a, b in pauses):.2f}s   '
          f'pauses {len(pauses)}')
    print(f'first word {W[0][1]:.2f}s  last word ends {W[-1][2]:.2f}s  '
          f'(gap to audio end {dur - W[-1][2]:+.2f}s)')

    inside, bad = 0, []
    for i, (w, a, b) in enumerate(W):
        for s, e in pauses:
            ov = min(b, e) - max(a, s)
            if ov > 0.09 and ov / max(.01, b - a) > 0.35:
                inside += 1
                bad.append((i, w, a, b, s, e, round(ov, 2)))
                break
    print(f'words sitting in silence: {inside} / {len(W)}  ({inside * 100 // len(W)}%)')
    for x in bad[:8]:
        print('   ', x)

    order = [(i, W[i][1], W[i - 1][2]) for i in range(1, len(W)) if W[i][1] < W[i - 1][2] - .001]
    print(f'overlapping word starts: {len(order)}')

    C = cues(W)
    tot = sum(c[-1][2] + .10 - c[0][1] for c in C)
    dead = 0.0
    for c in C:
        a, b = c[0][1], c[-1][2] + .10
        for s, e in pauses:
            dead += max(0.0, min(b, e) - max(a, s))
    print(f'cues {len(C)}  words/cue {len(W) / len(C):.1f}  '
          f'max chars {max(sum(len(x[0]) + 1 for x in c) for c in C)}')
    print(f'caption time {tot:.1f}s   over silence {dead:.1f}s '
          f'({dead / max(.01, tot) * 100:.1f}%)')
    lens = [len(c) for c in C]
    print(f'cues with 1 word {lens.count(1)}  2 {lens.count(2)}  3 {lens.count(3)}  4 {lens.count(4)}')
    for c in C[:3] + C[-2:]:
        print(f'  [{c[0][1]:7.2f} → {c[-1][2]:7.2f}] ' + ' '.join(w[0] for w in c))

    fail = (abs(dur - W[-1][2]) > 1.5 or dead / max(.01, tot) > .25 or inside > len(W) * .12)
    if fail:
        print('RESULT: FAIL')
        return 1
    print('RESULT: OK')
    return 0


if __name__ == '__main__':
    sys.exit(main())
