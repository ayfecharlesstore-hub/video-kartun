"""Gabungkan rekaman per bagian menjadi voice/voice.wav + voice/words.json.
Pakai: python3 tools/gabung.py naskah.json jeda.json bagian1.mp3 bagian2.mp3 ...
jeda.json: {"awal": detik, "antar": [detik antar bagian], "akhir": detik}"""
import json, os, subprocess, sys, tempfile
import numpy as np, wave
script, gaps, files = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3:]
assert len(script) == len(files) and len(gaps['antar']) == len(files) - 1
SR = 48000
here = os.path.dirname(os.path.abspath(__file__))
out, words, parts, t = [], [], [], 0.0
def sil(d):
    global t
    n = int(round(d * SR)); out.append(np.zeros(n, np.float32)); t += n / SR
sil(gaps['awal'])
tmp = tempfile.mkdtemp()
for i, (f, text) in enumerate(zip(files, script)):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout, np.float32).copy()
    # pangkas hening di ujung (ambang -45 dB per 10 ms), sisakan bantalan
    h = SR // 100; rms = np.array([np.sqrt(np.mean(x[k:k + h] ** 2)) for k in range(0, len(x) - h, h)])
    on = np.where(rms > 10 ** (-45 / 20))[0]
    x = x[max(on[0] * h - int(.05 * SR), 0): min((on[-1] + 1) * h + int(.15 * SR), len(x))]
    n = int(.01 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    seg = f'{tmp}/{i}.wav'
    with wave.open(seg, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    open(f'{tmp}/{i}.txt', 'w').write(text)
    os.makedirs(f'{tmp}/a{i}', exist_ok=True)
    print(f'--- bagian {i+1}', flush=True)
    subprocess.run([sys.executable, f'{here}/align.py', seg, '--script', f'{tmp}/{i}.txt', '--out', f'{tmp}/a{i}/words.json'], check=True)
    for w in json.load(open(f'{tmp}/a{i}/words.json')):
        for k in ('start', 'end', 's', 'e'): w[k] = round(w[k] + t, 3)
        w['part'] = i + 1; words.append(w)
    parts.append({'part': i + 1, 's': round(t, 3), 'e': round(t + len(x) / SR, 3)})
    out.append(x); t += len(x) / SR
    if i < len(files) - 1: sil(gaps['antar'][i])
sil(gaps['akhir'])
y = np.concatenate(out)
os.makedirs('voice', exist_ok=True)
with wave.open('voice/voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
json.dump(words, open('voice/words.json', 'w'), ensure_ascii=False, indent=1)
json.dump(parts, open('voice/parts.json', 'w'), indent=1)
print('total', round(len(y) / SR, 3), 'dtk'); print(parts)
