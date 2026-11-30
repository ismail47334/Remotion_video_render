"""Align the KNOWN script text to Whisper word timestamps, then write words.js + .srt.

Why: Whisper gives reliable *times* but often misspells Bengali names/English words.
The script text is exact (it was the TTS input), so we keep the script words and take
only the timing from Whisper.

Usage:
  python tools/align_tokens.py <whisper.json> <script_tokens.json> <projectDir> [out.srt]

Outputs:
  <projectDir>/words.js           const WORDS=[["word", start, end], ...]
  <projectDir>/aligned.srt        same words, 3-4 per cue, cue break at punctuation
"""
import json, os, re, sys, difflib

PUNCT = '।,।.!?;:"“”\'’‘…—–()[]{}<>|/\\*_~`+=%$#@^&'
ZERO = dict.fromkeys(map(ord, '\u200b\u200c\u200d\ufeff'), None)


def norm(s):
    s = s.translate(ZERO).lower()
    s = ''.join(ch for ch in s if ch not in PUNCT)
    # Whisper sometimes writes Bengali in Devanagari (रिपोटे for রিপোর্টে).
    # The two blocks are the same layout shifted by 0x80, so this maps it back.
    s = ''.join(chr(ord(ch) + 0x80) if 0x0900 <= ord(ch) <= 0x097F else ch for ch in s)
    s = re.sub(r'[০-৯]', lambda m: str(ord(m.group(0)) - 0x09E6), s)
    return s.strip()


def weight(s):
    n = sum(1 for ch in s if ch in 'অআইঈউঊঋএঐওঔািীুূৃেৈোৌ')
    return max(1, n)


def load_whisper(path):
    d = json.load(open(path, encoding='utf-8'))
    out = []

    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get('words'), list):
                for w in o['words']:
                    t = w.get('text', w.get('word', ''))
                    s = w.get('start_time', w.get('start'))
                    e = w.get('end_time', w.get('end'))
                    if t and t.strip() and s is not None:
                        out.append([t.strip(), float(s), float(e)])
            else:
                for v in o.values():
                    walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)

    walk(d)
    out.sort(key=lambda w: w[1])
    # drop duplicates/overlaps from whisper
    clean = []
    for w in out:
        if clean and w[1] < clean[-1][1]:
            continue
        if w[2] <= w[1]:
            w[2] = w[1] + 0.12
        clean.append(w)
    return clean


def align(script, hyp):
    """Needleman-Wunsch: script token -> whisper word. Returns dict i->(s,e)."""
    n, m = len(script), len(hyp)
    sim = [[0.0] * m for _ in range(n)]
    for i in range(n):
        a = norm(script[i])
        for j in range(m):
            b = norm(hyp[j][0])
            if not a or not b:
                sim[i][j] = 0.0
            else:
                sim[i][j] = difflib.SequenceMatcher(None, a, b).ratio()
    INF = float('inf')
    cost = [[INF] * (m + 1) for _ in range(n + 1)]
    back = [[None] * (m + 1) for _ in range(n + 1)]
    cost[0][0] = 0.0
    for i in range(n + 1):
        for j in range(m + 1):
            c = cost[i][j]
            if c == INF:
                continue
            if i < n and j < m:
                s = sim[i][j]
                if s >= 0.42:
                    nc = c + (1.0 - s) * 1.0
                    if nc < cost[i + 1][j + 1]:
                        cost[i + 1][j + 1] = nc
                        back[i + 1][j + 1] = (i, j, 'm', s)
            if i < n:  # script word whisper missed
                nc = c + 0.85
                if nc < cost[i + 1][j]:
                    cost[i + 1][j] = nc
                    back[i + 1][j] = (i, j, 'd', 0)
            if j < m:  # whisper inserted / hallucinated word
                nc = c + 0.55
                if nc < cost[i][j + 1]:
                    cost[i][j + 1] = nc
                    back[i][j + 1] = (i, j, 's', 0)
    i, j = n, m
    ops = []
    while i > 0 or j > 0:
        pi, pj, op, s = back[i][j]
        ops.append((pi, pj, op, s))
        i, j = pi, pj
    ops.reverse()
    matches = {}
    used = set()
    for pi, pj, op, s in ops:
        if op == 'm':
            matches[pi] = (hyp[pj][1], hyp[pj][2])
            used.add(pj)
    return matches, ops


def fill_gaps(script, matches):
    n = len(script)
    times = [None] * n
    for i, t in matches.items():
        times[i] = list(t)
    idx = sorted(matches)
    # interpolate unmatched runs between anchors
    for k in range(len(idx) - 1):
        a, b = idx[k], idx[k + 1]
        if b - a <= 1:
            continue
        gap_s, gap_e = times[a][1], times[b][0]
        if gap_e <= gap_s:
            gap_e = gap_s + 0.15 * (b - a)
        ws = [weight(script[i]) for i in range(a + 1, b)]
        tot = sum(ws) or 1
        cur = gap_s
        for off, i in enumerate(range(a + 1, b)):
            d = (gap_e - gap_s) * ws[off] / tot
            times[i] = [round(cur, 3), round(cur + d, 3)]
            cur += d
    if idx:
        first = idx[0]
        if first > 0:
            s0 = times[first][0]
            ws = [weight(script[i]) for i in range(first)]
            tot = sum(ws) or 1
            cur = s0
            for i in range(first - 1, -1, -1):
                d = s0 * ws[i] / tot
                times[i] = [round(max(0.0, cur - d), 3), round(cur, 3)]
                cur -= d
        last = idx[-1]
        if last < n - 1:
            e0 = times[last][1]
            rate = (times[last][1] - times[first][0]) / max(1, last - first + 1)
            cur = e0
            for i in range(last + 1, n):
                d = rate * weight(script[i]) / 2.6
                times[i] = [round(cur, 3), round(cur + d, 3)]
                cur += d
    for i in range(n):
        if times[i] is None:
            times[i] = [0.0, 0.2]
    # monotonic + no overlap
    for i in range(1, n):
        if times[i][0] < times[i - 1][1] - 0.001:
            mid = (times[i - 1][1] + times[i][0]) / 2
            times[i - 1][1] = round(mid, 3)
            times[i][0] = round(mid, 3)
        if times[i][1] < times[i][0] + 0.05:
            times[i][1] = round(times[i][0] + 0.05, 3)
    return times


def srt_time(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def cue_split(words):
    cues, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nx = words[i + 1] if i + 1 < len(words) else None
        end_punct = bool(re.search(r'[।.!?…]$', w[0]))
        if end_punct or len(cur) >= 4 or (len(cur) >= 3 and nx and nx[1] - w[2] > 0.30):
            cues.append(cur)
            cur = []
    if cur:
        cues.append(cur)
    return cues


def main():
    wj, sc, proj = sys.argv[1], sys.argv[2], sys.argv[3]
    srt_out = sys.argv[4] if len(sys.argv) > 4 else os.path.join(proj, 'aligned.srt')
    script = json.load(open(sc, encoding='utf-8'))
    hyp = load_whisper(wj)
    matches, ops = align(script, hyp)
    times = fill_gaps(script, matches)
    words = [[script[i], times[i][0], times[i][1]] for i in range(len(script))]
    open(os.path.join(proj, 'words.js'), 'w', encoding='utf-8').write(
        'const WORDS=' + json.dumps(words, ensure_ascii=False) + ';')
    cues = cue_split(words)
    with open(srt_out, 'w', encoding='utf-8') as f:
        for k, c in enumerate(cues, 1):
            f.write(f'{k}\n{srt_time(c[0][1])} --> {srt_time(c[-1][2])}\n')
            f.write(' '.join(w[0] for w in c) + '\n\n')
    matched = len(matches)
    print(f'script tokens: {len(script)}  whisper words: {len(hyp)}  matched: {matched} '
          f'({matched * 100 // max(1, len(script))}%)  cues: {len(cues)}')
    print(f'first {words[0][1]:.2f}s  last {words[-1][2]:.2f}s -> {srt_out}')


if __name__ == '__main__':
    main()
