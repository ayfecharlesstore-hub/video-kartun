"""Rekaman suara -> words.json (waktu tiap kata), lokal tanpa layanan luar.
Pakai: python3 align.py rekaman.(wav|mp3|m4a) [--script naskah.txt] [--out words.json]
Juga menulis voice.wav (48 kHz mono) di folder yang sama dengan --out."""
import argparse, difflib, json, os, re, subprocess, sys
import numpy as np, sherpa_onnx as so

M = os.path.expanduser('~/models/sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12')
ap = argparse.ArgumentParser()
ap.add_argument('audio'); ap.add_argument('--script'); ap.add_argument('--out', default='words.json')
a = ap.parse_args()
sr = 16000
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.audio, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
x = np.frombuffer(pcm, np.float32)
dur = len(x) / sr
rec = so.OfflineRecognizer.from_omnilingual_asr_ctc(model=f'{M}/model.int8.onnx', tokens=f'{M}/tokens.txt', num_threads=2)

# potong di titik paling sunyi, tiap potongan maksimal 20 detik
cuts = [0]
while len(x) - cuts[-1] > 20 * sr:
    lo, hi = cuts[-1] + 12 * sr, cuts[-1] + 20 * sr
    step = sr // 10
    cuts.append(min(range(lo, hi - step, step), key=lambda i: float(np.mean(x[i:i + step] ** 2))) + step // 2)
cuts.append(len(x))

chars = []  # (huruf, waktu)
for s0, s1 in zip(cuts, cuts[1:]):
    st = rec.create_stream(); st.accept_waveform(sr, x[s0:s1]); rec.decode_stream(st)
    if chars: chars.append((' ', s0 / sr))
    for tok, t in zip(st.result.tokens, st.result.timestamps):
        for c in tok.replace('▁', ' '):
            chars.append((c.lower(), s0 / sr + t))

def norm(w): return re.sub(r'[^a-z0-9]', '', w.lower())

heard, cur = [], []
for c, t in chars + [(' ', dur)]:
    if c.isspace():
        if cur: heard.append({'word': ''.join(k for k, _ in cur), 'start': cur[0][1], 'end': cur[-1][1] + 0.06})
        cur = []
    else: cur.append((c, t))

if a.script:
    words = open(a.script, encoding='utf-8').read().split()
    words = [w for w in words if norm(w)]
    h = [(c, t) for c, t in chars if norm(c)]
    ref = [(c, i) for i, w in enumerate(words) for c in norm(w)]
    sm = difflib.SequenceMatcher(None, ''.join(c for c, _ in ref), ''.join(c for c, _ in h), autojunk=False)
    hit = [[] for _ in words]
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): hit[ref[i + k][1]].append(h[j + k][1])
    out = [{'word': w, 'start': ts[0] if ts else None, 'end': ts[-1] + 0.06 if ts else None,
            'match': round(len(ts) / len(norm(w)), 2)} for w, ts in zip(words, hit)]
    # kata tanpa kecocokan: bagi rata di celahnya dan tandai sebagai perkiraan
    i = 0
    while i < len(out):
        if out[i]['start'] is None:
            j = i
            while j < len(out) and out[j]['start'] is None: j += 1
            lo = out[i - 1]['end'] if i else 0.0
            hi = out[j]['start'] if j < len(out) else dur
            d = max(hi - lo, 0) / (j - i)
            for k in range(i, j):
                out[k].update(start=lo + d * (k - i), end=lo + d * (k - i + 1), estimated=True)
            i = j
        else: i += 1
else:
    out = heard
for i, w in enumerate(out):
    nxt = out[i + 1]['start'] if i + 1 < len(out) else dur
    w['end'] = round(max(w['start'], min(w['end'], nxt)), 3); w['start'] = round(w['start'], 3)
for w in out: w.update(w=w['word'], s=w['start'], e=w['end'])
json.dump(out, open(a.out, 'w'), ensure_ascii=False, indent=1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.audio, '-ac', '1', '-ar', '48000', os.path.join(os.path.dirname(os.path.abspath(a.out)), 'voice.wav')], check=True)
weak = [w['word'] for w in out if w.get('estimated') or w.get('match', 1) < 0.5]
print(f'durasi {dur:.2f}s, {len(out)} kata, perlu dicek: {weak}', file=sys.stderr)
print('terdengar:', ' '.join(w['word'] for w in heard))
