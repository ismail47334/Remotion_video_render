"""Whisper (large-v3) word timestamps + align the KNOWN script text to them.

Whisper is only used for TIME. Its Bengali text is often written in Devanagari
(रिपोटे for রিপোর্টে) or slightly misspelled, so we keep the script words and
match them with a fuzzy DP (1:1, 1:2, 2:1). Unmatched words are interpolated
between the nearest anchors using Bengali syllable weight.

Usage:
  python tools/align_whisper.py <voice.mp3> <script_tokens.json> <projectDir> [model]
Outputs: <projectDir>/words.js, <projectDir>/aligned.srt, <projectDir>/whisper.json
"""
import json, os, re, sys, difflib

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align_tokens import norm, weight, srt_time, cue_split  # noqa: E402


def run_whisper(src, out_json, model='large-v3'):
    from faster_whisper import WhisperModel
    m = WhisperModel(model, compute_type='int8', cpu_threads=4)
    segs, info = m.transcribe(
        src, language='bn', word_timestamps=True, vad_filter=False,
        condition_on_previous_text=False, beam_size=5,
        initial_prompt='বাংলা গল্প। রাশেদ, মিতু, ক্লায়েন্ট, বস, রিপোর্ট, ক্যাম্পেইন।')
    words = []
    for s in segs:
        for w in (s.words or []):
            t = w.word.strip()
            if t:
                words.append({'text': t, 'start_time': round(w.start, 2), 'end_time': round(w.end, 2)})
    json.dump({'language_code': info.language, 'segments': [{'words': words}]},
              open(out_json, 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'whisper: {len(words)} words, lang={info.language}, '
          f'{words[0]["start_time"] if words else 0}s .. {words[-1]["end_time"] if words else 0}s')
    return words


def sim(a, b):
    if not a or not b:
        return 0.0
    return difflib.SequenceMatcher(None, a, b).ratio()


def align(script, hyp):
    n, m = len(script), len(hyp)
    script_n = [norm(w) for w in script]
    hyp_n = [norm(w[0]) for w in hyp]
    INF = float('inf')
    cost = [[INF] * (m + 1) for _ in range(n + 1)]
    back = [[None] * (m + 1) for _ in range(n + 1)]
    cost[0][0] = 0.0
    for i in range(n + 1):
        for j in range(m + 1):
            c = cost[i][j]
            if c == INF:
                continue
            for k in (1, 2, 3, 4):                    # 1 script word  <- k whisper words
                if i < n and j + k <= m:
                    joined = ''.join(hyp_n[j:j + k])
                    s = sim(script_n[i], joined)
                    if s >= (0.45 if k == 1 else 0.54):
                        nc = c + (1 - s) + .1 * (k - 1)
                        if nc < cost[i + 1][j + k]:
                            cost[i + 1][j + k] = nc
                            back[i + 1][j + k] = (i, j, 1, k, s)
            for k in (2, 3, 4):                       # k script words <- 1 whisper word
                if i + k <= n and j < m:
                    joined = ''.join(script_n[i:i + k])
                    s = sim(joined, hyp_n[j])
                    if s >= 0.54:
                        nc = c + (1 - s) + .1 * (k - 1)
                        if nc < cost[i + k][j + 1]:
                            cost[i + k][j + 1] = nc
                            back[i + k][j + 1] = (i, j, k, 1, s)
            if i < n:
                nc = c + .95
                if nc < cost[i + 1][j]:
                    cost[i + 1][j] = nc
                    back[i + 1][j] = (i, j, 1, 0, 0)
            if j < m:
                nc = c + .45
                if nc < cost[i][j + 1]:
                    cost[i][j + 1] = nc
                    back[i][j + 1] = (i, j, 0, 1, 0)
    i, j = n, m
    moves = []
    while i > 0 or j > 0:
        pi, pj, di, dj, s = back[i][j]
        if di and dj:
            moves.append((pi, pj, di, dj, s))
        i, j = pi, pj
    moves.reverse()
    times, matched = {}, 0
    for pi, pj, di, dj, s in moves:
        a, b = hyp[pj][1], hyp[pj + dj - 1][2]
        if di == 1:
            times[pi] = (a, b)
            matched += 1
        else:
            # split one whisper span across the script words it covers
            ws = [weight(script[pi + t]) for t in range(di)]
            tot = sum(ws) or 1
            cur = a
            for t in range(di):
                d = (b - a) * ws[t] / tot
                times[pi + t] = (round(cur, 3), round(cur + d, 3))
                cur += d
            matched += di
    return times, matched


def fill(script, matched_times):
    n = len(script)
    t = [None] * n
    for i, v in matched_times.items():
        t[i] = list(v)
    idx = sorted(matched_times)
    for k in range(len(idx) - 1):
        a, b = idx[k], idx[k + 1]
        if b - a <= 1:
            continue
        gs, ge = t[a][1], t[b][0]
        if ge <= gs:
            ge = gs + .15 * (b - a)
        ws = [weight(script[i]) for i in range(a + 1, b)]
        tot = sum(ws) or 1
        cur = gs
        for off, i in enumerate(range(a + 1, b)):
            d = (ge - gs) * ws[off] / tot
            t[i] = [round(cur, 3), round(cur + d, 3)]
            cur += d
    if idx:
        first = idx[0]
        if first > 0:
            s0 = t[first][0]
            ws = [weight(script[i]) for i in range(first)]
            tot = sum(ws) or 1
            cur = s0
            for i in range(first - 1, -1, -1):
                d = s0 * ws[i] / tot
                t[i] = [round(max(0.0, cur - d), 3), round(cur, 3)]
                cur -= d
        last = idx[-1]
        if last < n - 1:
            rate = (t[last][1] - t[first][0]) / max(1, last - first + 1)
            cur = t[last][1]
            for i in range(last + 1, n):
                d = rate * weight(script[i]) / 2.6
                t[i] = [round(cur, 3), round(cur + d, 3)]
                cur += d
    for i in range(n):
        if t[i] is None:
            t[i] = [0.0, .2]
    for i in range(1, n):
        if t[i][0] < t[i - 1][1] - .001:
            mid = (t[i - 1][1] + t[i][0]) / 2
            t[i - 1][1] = t[i][0] = round(mid, 3)
        if t[i][1] < t[i][0] + .05:
            t[i][1] = round(t[i][0] + .05, 3)
    return t


def main():
    src, sc, proj = sys.argv[1], sys.argv[2], sys.argv[3]
    model = sys.argv[4] if len(sys.argv) > 4 else 'large-v3'
    script = json.load(open(sc, encoding='utf-8'))
    wj = os.path.join(proj, 'whisper.json')
    hyp = run_whisper(src, wj, model)
    hyp = [[w['text'], w['start_time'], w['end_time']] for w in hyp if w.get('start_time') is not None]
    times, matched = align(script, hyp)
    t = fill(script, times)
    words = [[script[i], t[i][0], t[i][1]] for i in range(len(script))]
    open(os.path.join(proj, 'words.js'), 'w', encoding='utf-8').write(
        'const WORDS=' + json.dumps(words, ensure_ascii=False) + ';')
    cues = cue_split(words)
    with open(os.path.join(proj, 'aligned.srt'), 'w', encoding='utf-8') as f:
        for k, c in enumerate(cues, 1):
            f.write(f'{k}\n{srt_time(c[0][1])} --> {srt_time(c[-1][2])}\n')
            f.write(' '.join(w[0] for w in c) + '\n\n')
    print(f'script tokens: {len(script)}  whisper: {len(hyp)}  matched: {matched} '
          f'({matched * 100 // max(1, len(script))}%)  cues: {len(cues)}')
    print(f'first {words[0][1]:.2f}s  last {words[-1][2]:.2f}s')


if __name__ == '__main__':
    main()
