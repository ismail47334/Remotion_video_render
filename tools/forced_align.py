"""True CTC forced alignment: known script text -> exact word times.

Uses a Bengali wav2vec2 CTC model (default arijitx/wav2vec2-xls-r-300m-bengali).
The model is NOT used to transcribe; its frame-level character probabilities are
aligned to the exact characters of our script with torchaudio's CTC forced aligner.
That gives 20 ms word boundaries without any ASR spelling errors.

Usage:
  python tools/forced_align.py <voice> <script_tokens.json> <projectDir> [model_id]
Outputs: <projectDir>/words.js, <projectDir>/aligned.srt, <projectDir>/ctc_align.json
"""
import json, os, re, subprocess, sys

import soundfile as sf
import torch
import torchaudio.functional as AF
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align_tokens import norm, srt_time, cue_split  # noqa: E402

STRIDE = 320 / 16000.0  # wav2vec2 frame = 20 ms


def to_wav16(src, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '16000', dst], check=True)
    return dst


def build_targets(tok, words):
    """Char ids for every word + which target positions belong to which word."""
    ids, spans = [], []
    delim = tok.word_delimiter_token
    delim_id = tok.convert_tokens_to_ids(delim) if delim else None
    for w in words:
        piece = tok(w, add_special_tokens=False).input_ids
        if not piece:
            spans.append(None)
            continue
        # tokenizer may prepend the word delimiter
        piece = [i for i in piece if i != delim_id and i not in tok.all_special_ids]
        if not piece:
            spans.append(None)
            continue
        spans.append((len(ids), len(ids) + len(piece)))
        ids.extend(piece)
        if delim_id is not None:
            ids.append(delim_id)
    return ids, spans, delim_id


def main():
    src, sc, proj = sys.argv[1], sys.argv[2], sys.argv[3]
    model_id = sys.argv[4] if len(sys.argv) > 4 else 'arijitx/wav2vec2-xls-r-300m-bengali'
    words_text = json.load(open(sc, encoding='utf-8'))

    wav = to_wav16(src, os.path.join(proj, '_align16k.wav'))
    proc = Wav2Vec2Processor.from_pretrained(model_id)
    model = Wav2Vec2ForCTC.from_pretrained(model_id).eval()
    tok = proc.tokenizer

    ids, spans, delim_id = build_targets(tok, words_text)
    if not ids:
        sys.exit('no alignable characters in the script')

    # torchaudio.load() now needs torchcodec; soundfile reads the wav directly.
    data, sr = sf.read(wav, dtype='float32', always_2d=True)
    wave = torch.from_numpy(data.mean(1))
    features = proc(wave.numpy(), sampling_rate=16000, return_tensors='pt').input_values
    with torch.no_grad():
        logits = model(features).logits
    logp = torch.log_softmax(logits, dim=-1)

    blank = model.config.pad_token_id
    targets = torch.tensor([ids])
    align, score = AF.forced_align(logp, targets, blank=blank)
    path = align[0].tolist()
    blanks = {-1, blank}

    def walk(seq):
        """Consume the CTC path in order; the path holds token ids (or, in some
        torchaudio versions, target positions), so try both and keep the better."""
        frames = [None] * len(seq)
        pos = 0
        for f, v in enumerate(path):
            if v in blanks or pos >= len(seq):
                continue
            if v == seq[pos]:
                if frames[pos] is None:
                    frames[pos] = [f, f + 1]
                else:
                    frames[pos][1] = f + 1
                pos += 1
            elif pos and v == seq[pos - 1]:
                frames[pos - 1][1] = f + 1
        return frames, sum(1 for x in frames if x)

    fr_ids, n_ids = walk(ids)
    fr_pos, n_pos = walk(list(range(len(ids))))
    frames, _ = (fr_ids, n_ids) if n_ids >= n_pos else (fr_pos, n_pos)
    print(f'climbed {max(n_ids, n_pos)}/{len(ids)} target chars '
          f'({"token ids" if n_ids >= n_pos else "positions"})')

    dur = len(path) * STRIDE
    times = [None] * len(words_text)
    for wi, sp in enumerate(spans):
        if not sp:
            continue
        a, b = sp
        got = [frames[i] for i in range(a, b) if frames[i]]
        if got:
            times[wi] = [round(min(x[0] for x in got) * STRIDE, 3),
                         round(max(x[1] for x in got) * STRIDE, 3)]

    # fill words the model could not align (English words etc.) between anchors
    from align_whisper import fill
    t = fill(words_text, {i: tuple(v) for i, v in enumerate(times) if v})
    words = [[words_text[i], t[i][0], t[i][1]] for i in range(len(words_text))]
    open(os.path.join(proj, 'words.js'), 'w', encoding='utf-8').write(
        'const WORDS=' + json.dumps(words, ensure_ascii=False) + ';')
    cues = cue_split(words)
    with open(os.path.join(proj, 'aligned.srt'), 'w', encoding='utf-8') as f:
        for k, c in enumerate(cues, 1):
            f.write(f'{k}\n{srt_time(c[0][1])} --> {srt_time(c[-1][2])}\n')
            f.write(' '.join(w[0] for w in c) + '\n\n')
    json.dump({'model': model_id, 'frames': len(path), 'duration': round(dur, 3),
               'aligned_words': sum(1 for x in times if x), 'words': len(words_text)},
              open(os.path.join(proj, 'ctc_align.json'), 'w', encoding='utf-8'), indent=1)
    print(f'{model_id}: {len(path)} frames ({dur:.2f}s), aligned {sum(1 for x in times if x)}/{len(words_text)} '
          f'words, cues {len(cues)}, first {words[0][1]:.2f}s, last {words[-1][2]:.2f}s')


if __name__ == '__main__':
    main()
