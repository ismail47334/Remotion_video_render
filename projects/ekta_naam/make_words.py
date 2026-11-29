#!/usr/bin/env python3
"""Build words.js + lip.js for ekta_naam from the SRT of the voice.

Usage: python make_words.py <srt> <out_words_js> <out_lip_js> [duration_seconds]

- duration_seconds : total video seconds (voice + silent tail). Default = last
  word end + 3.0 s (end card). Controls the lip.js frame count only.

- words.js  : const WORDS=[["word", start, end], ...]   (captions read this)
- lip.js    : const LIP=[...]  per-30fps-frame mouth opening (approx from word times)
"""
import sys, re, json

srt, out_w, out_l = sys.argv[1], sys.argv[2], sys.argv[3]
dur_arg = float(sys.argv[4]) if len(sys.argv) > 4 else None


def ts(s):
    h, m, rest = s.split(':')
    sec, ms = rest.split(',')
    return int(h) * 3600 + int(m) * 60 + int(sec) + int(ms) / 1000.0


cues = []
block = []
for line in open(srt, encoding='utf-8'):
    if line.strip() == '':
        if block:
            cues.append(block); block = []
    else:
        block.append(line.rstrip('\n'))
if block:
    cues.append(block)

words = []
for b in cues:
    tsline = next((x for x in b if '-->' in x), None)
    if not tsline:
        continue
    a, c = [x.strip() for x in tsline.split('-->')]
    t0, t1 = ts(a), ts(c)
    text = ' '.join(x for x in b if '-->' not in x and not x.strip().isdigit()).strip()
    toks = [t for t in re.split(r'\s+', text) if t and re.search(r'[\w\u0980-\u09FF]', t)]
    n = len(toks)
    for i, tok in enumerate(toks):
        ws = t0 + (t1 - t0) * i / n
        we = t0 + (t1 - t0) * (i + 1) / n
        words.append([tok, round(ws, 3), round(we, 3)])

with open(out_w, 'w', encoding='utf-8') as f:
    f.write('const WORDS=' + json.dumps(words, ensure_ascii=False, separators=(',', ':')) + ';\n')

# ---- approximate lip envelope (no forced alignment for law7)
duration = dur_arg if dur_arg is not None else (words[-1][2] + 3.0)
nf = int(duration * 30) + 3
lip = [0.0] * nf
PAT = [0.85, 0.4, 0.7, 0.3, 0.6, 0.45]
for tok, ws, we in words:
    i0, i1 = int(ws * 30), int(we * 30)
    for k in range(i0, min(i1, nf)):
        lip[k] = PAT[(k * 3) % len(PAT)]
    if 0 <= i0 < nf:
        lip[i0] = lip[i0] * 0.35
with open(out_l, 'w', encoding='utf-8') as f:
    f.write('const LIP=[' + ','.join(('%.2f' % v).rstrip('0').rstrip('.') or '0' for v in lip) + '];\n')

print('cues:', len(cues), 'words:', len(words), 'frames:', nf)
print('first:', words[:4])
print('last:', words[-3:])
