# Campuran suara "Dua Gelas Teh": suara asli (hanya diatur volumenya) + musik orisinal sintesis + efek suara sintesis.
# Semua waktu mengikuti gambar (src/videos/teh). Keluaran: audio/mix.wav (48 kHz stereo). Jalankan: python3 audio/teh.py
import os
import numpy as np
from scipy import ndimage, signal
from dsp import (SR, ns, tt, st, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, make_ir, convolve_st,
                 integrated, momentary_max, true_peak, read_wav, write_wav, modal, phase)
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DUR = 2036 / 30
N = ns(DUR)
R = rng(11)
m = I.m2f

# ================================================================ suara
x, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav"))
assert sr == SR, sr
mono = x.mean(0)
voice = np.zeros(N)
voice[: min(N, len(mono))] = mono[:N]
voice = st(voice)
VREF = integrated(voice)

# ================================================================ musik
D, Bm, G_, A, Em, Dh = [50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61], [40, 47, 52, 55], [38, 50, 57, 66]


def section():
    return np.zeros((2, N))


def padc(buf, t, dur, chord, vel=0.5, warm=800.0, att=0.7, rel=1.2):
    place(buf, I.pad([m(n) for n in chord[1:]], dur, vel, R, att=att, rel=rel, warm=warm), t)
    place(buf, I.pad([m(chord[0])], dur, vel * 0.55, R, att=att, rel=rel, warm=420.0), t)


def arp(buf, t, chord, beats, beat, vel=0.45, order=(0, 1, 2, 3, 2, 1, 2, 1), step=0.5):
    k = 0
    while k * step < beats - 1e-6:
        n = chord[order[k % len(order)]] + 12
        place(buf, pan(I.pluck(m(n), vel * (1.0 if k % 2 == 0 else 0.75), R, 1.3, 0.4), -0.25 + 0.5 * ((k % 4) / 3)), t + k * step * beat + R.uniform(0, 0.008))
        k += 1


def mel(buf, t, notes, beat, vel=0.5, inst="box", transpose=0, p=0.15):
    for b, n in notes:
        f = m(n + transpose)
        y = I.musicbox(f, vel, R, 2.2) if inst == "box" else I.vibes(f, vel, R, 2.4) if inst == "vib" else I.glock(f, vel, R, 1.4)
        place(buf, pan(y, p), t + b * beat)


# tema utama (orisinal), D mayor
THEME_A = [(0, 78), (1, 81), (1.5, 83), (2, 81), (3, 76)]
THEME_B = [(0, 74), (1, 78), (1.5, 76), (2, 74), (3, 71)]
THEME_C = [(0, 71), (1, 74), (2, 79), (3, 78)]
THEME_D = [(0, 76), (2, 73)]

parts = []          # (nama, mulai, selesai, buffer, LU di bawah suara)


def part(name, a, b, lu):
    buf = section()
    parts.append((name, a, b, buf, lu))
    return buf


# 1. pembuka hangat dan misterius
b = part("pembuka", 0.0, 5.7, -9.5)
padc(b, 0.0, 3.0, D, 0.5)
padc(b, 3.0, 2.35, Bm, 0.5, att=0.5, rel=0.35)
mel(b, 0.25, THEME_A, 0.78, 0.5)
mel(b, 4.1, [(0, 71), (0.7, 73), (1.4, 74)], 0.7, 0.4)
# 2. kursi kosong: rindu
b = part("kosong", 7.05, 14.2, -10.0)
for i, ch in enumerate([Bm, G_, D]):
    t = 7.05 + i * 2.38
    padc(b, t, 2.38, ch, 0.42)
    arp(b, t, ch, 3, 0.79, 0.4, step=1.0 / 2)
mel(b, 9.43, THEME_C, 0.79, 0.42, "vib")
mel(b, 12.6, [(0, 74), (1, 69)], 0.79, 0.36, "vib")
# 3. bisik-bisik: petikan pendek, lalu "keramat"
b = part("bisik", 14.2, 21.5, -10.5)
seq = [47, 54, 59, 54, 46, 54, 58, 54]
for k in range(10):
    place(b, pan(I.pluck(m(seq[k % 8] + 12), 0.55, R, 0.35, 0.6), -0.3 if k % 2 else 0.3), 14.35 + k * 0.3)
for k in range(8):
    place(b, pan(I.pluck(m(seq[k % 8] + 12), 0.5, R, 0.35, 0.6), -0.3 if k % 2 else 0.3), 18.95 + k * 0.31)
padc(b, 17.4, 1.35, [35, 47, 53, 56], 0.6, warm=650.0, att=0.12, rel=0.5)
for k, n in enumerate([83, 86, 89, 92]):
    place(b, pan(I.vibes(m(n), 0.35, R, 1.6, trem=7.0, trem_depth=0.7), -0.5 + k / 3), 17.42 + k * 0.13)
padc(b, 19.9, 1.5, G_, 0.3)
# 4. anak kecil: ringan, lalu lembut
b = part("anak", 21.5, 29.2, -10.0)
for k, n in enumerate([62, 66, 69, 66, 67, 71, 74, 71]):
    place(b, pan(I.pluck(m(n + 12), 0.55, R, 0.5, 0.65), -0.3 + 0.6 * (k % 2)), 21.65 + k * 0.38)
mel(b, 23.2, [(0, 81), (0.5, 83), (1.0, 86)], 0.62, 0.35, "glock")
padc(b, 25.4, 1.7, G_, 0.45)
mel(b, 25.55, [(0, 74), (1, 78), (2, 81)], 0.5, 0.4)
padc(b, 27.1, 2.0, A, 0.4)
arp(b, 27.1, A, 2.4, 0.75, 0.35)
# 5. teh: tema utama
b = part("teh", 29.2, 37.6, -9.5)
beat = 0.78
for i, ch in enumerate([D, Bm, G_]):
    t = 29.25 + i * 4 * beat * 0.9
    padc(b, t, 4 * beat * 0.9, ch, 0.4)
    arp(b, t, ch, 3.6, beat, 0.38)
mel(b, 29.3, THEME_A, beat * 0.9, 0.45)
mel(b, 32.1, THEME_B, beat * 0.9, 0.45)
mel(b, 34.9, [(0, 71), (0.62, 74), (1.3, 79), (2.6, 78)], 0.78, 0.38)
# 6. curiga, lalu sepi
b = part("curiga", 37.6, 45.5, -10.5)
for k in range(9):
    place(b, pan(I.pluck(m(seq[k % 8] + 12), 0.5, R, 0.35, 0.6), -0.3 if k % 2 else 0.3), 37.7 + k * 0.33)
padc(b, 40.8, 2.4, Bm, 0.45)
padc(b, 43.2, 2.25, Em, 0.45, att=0.6, rel=0.3)
mel(b, 41.0, [(0, 78), (1, 74), (2, 76), (3.4, 71)], 0.8, 0.38, "vib")
# 7. kenangan: cerah, ayunan
b = part("kenangan", 45.6, 52.6, -11.0)
beat = 0.58
for i, ch in enumerate([G_, A, D, D]):
    t = 45.65 + i * 3 * beat
    padc(b, t, 3 * beat, ch, 0.4, warm=1300.0, att=0.25, rel=0.6)
    for k in range(3):
        if k == 0:
            place(b, I.pluck(m(ch[0] + 12), 0.6, R, 1.0, 0.45), t)
        else:
            for n in ch[1:]:
                place(b, pan(I.pluck(m(n + 12), 0.28, R, 0.45, 0.5), 0.2), t + k * beat)
mel(b, 45.65, [(0, 83), (1, 81), (2, 79), (3, 81), (4, 85), (5, 83), (6, 81), (7, 78), (8, 81), (9, 86)], beat, 0.5, "box")
mel(b, 45.65, [(0, 71), (3, 73), (6, 74), (9, 78)], beat, 0.35, "vib", p=-0.25)
# 8a. pengungkapan: nyaris hening
b = part("ungkap", 52.6, 57.0, -12.0)
padc(b, 52.9, 3.0, Bm, 0.35, att=1.0, rel=0.6)
mel(b, 53.0, [(0, 78), (1.1, 76), (2.2, 74)], 0.9, 0.35)
padc(b, 55.9, 1.2, G_, 0.65, warm=1100.0, att=0.35, rel=0.9)
mel(b, 56.1, [(0, 83), (0.18, 86), (0.36, 91)], 1.0, 0.4, "vib")
# 8b. penutup: tema penuh, melambat
b = part("penutup", 57.0, DUR, -9.0)
for t, d, ch in [(57.1, 2.9, D), (60.0, 2.95, Bm), (62.95, 1.25, G_), (64.2, 1.1, A)]:
    padc(b, t, d, ch, 0.48, warm=1000.0)
    arp(b, t, ch, d / 0.74, 0.74, 0.4)
padc(b, 65.3, 1.9, Dh, 0.55, warm=1000.0, att=0.3, rel=0.6)
mel(b, 57.15, THEME_A, 0.72, 0.48)
mel(b, 60.05, THEME_B, 0.72, 0.48)
mel(b, 63.0, [(0, 79), (0.8, 78), (1.75, 76), (2.5, 73)], 0.72, 0.5)
mel(b, 65.3, [(0, 74), (0.28, 78), (0.56, 81), (0.9, 86)], 1.0, 0.5)
mel(b, 63.0, [(0, 71), (1.75, 69), (3.2, 74)], 0.72, 0.35, "vib", p=-0.25)

# gema, turun 3 dB saat narator bicara, lalu tiap bagian diatur sekian LU di bawah suara (diukur setelah diturunkan)
import json
words = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8"))
ctrl = np.zeros(int(DUR * 1000) + 2)
for w in words:
    ctrl[max(0, int((w["s"] - 0.12) * 1000)): int((w["e"] + 0.22) * 1000)] = 1.0
ctrl = ndimage.uniform_filter1d(ctrl, 260, mode="nearest")
duck = dbg(np.interp(np.arange(N) / SR, np.arange(len(ctrl)) / 1000, -3.0 * ctrl))
hall = make_ir(1.7, 5, pre=0.018, hf=1.2)
music = section()
for name, a, e, buf, lu in parts:
    wet = hp(buf + 0.22 * convolve_st(buf, hall), 55) * duck[None, :]
    cut = ns(min(DUR, e + 1.4))
    wet[:, cut:] = 0
    k = ns(min(DUR, e))
    if cut > k:
        wet[:, k:cut] *= np.linspace(1, 0, cut - k) ** 2
    L = integrated(wet[:, ns(a): ns(e)])
    music += wet * dbg(VREF + lu - L)

# turun sedikit lagi di bawah kata-kata yang lembut
tm = np.arange(N) / SR
for a, e, d in [(17.35, 18.35, -6.0), (23.0, 23.5, -3.0), (25.9, 26.55, -5.0), (43.5, 44.65, -3.0), (63.5, 64.2, -2.5)]:
    music *= dbg(d * np.clip(np.minimum(tm - a + 0.12, e + 0.25 - tm) / 0.12, 0, 1))[None, :]

# ================================================================ efek suara
sfx = section()
log = []
EV_TRIM = 4.0  # titik awal efek utama kira-kira 6-8 dB di bawah suara


def ev(name, t, y, lu, p=0.0):
    """tempatkan kejadian dengan puncak momentary = suara + lu"""
    y = st(y) if p == 0.0 else pan(y, p)
    lu += EV_TRIM
    pad_ = np.pad(y, ((0, 0), (0, ns(0.4))))
    place(sfx, y * dbg(VREF + lu - momentary_max(pad_)), t)
    log.append((t, name, lu))


def bed(a, e, y, lu, fin=0.8, fout=0.8):
    y = st(y)[:, : ns(e - a)]
    y = fades(y, fin, fout)
    place(sfx, y * dbg(VREF + lu - integrated(y)), a)


def whisper(dur, seed):
    r = rng(seed)
    n = ns(dur)
    y = np.zeros(n)
    t = 0.02
    while t < dur - 0.12:
        d = r.uniform(0.07, 0.17)
        k = ns(d)
        f = r.uniform(1300, 3800)
        s = bp(r.standard_normal(k), f * 0.7, f * 1.45, 2) * np.sin(np.pi * np.linspace(0, 1, k)) ** 1.6
        i = ns(t)
        y[i:i + k] += s[: n - i] * r.uniform(0.5, 1.0)
        t += d * r.uniform(0.85, 1.35)
    return fades(y, 0.02, 0.05)


def shimmer(dur, base, seed, rise=True):
    r = rng(seed)
    y = np.zeros(ns(dur))
    for k in range(14):
        f = base * 2 ** (r.choice([0, 2, 4, 7, 9, 12, 14, 16]) / 12)
        t0 = (k / 14) * dur * 0.7 if rise else r.uniform(0, dur * 0.6)
        c = modal(min(1.1, dur - t0), [(f, 1.0, 0.45), (f * 2.01, 0.25, 0.2)], r)
        i = ns(t0)
        y[i:i + len(c)] += fades(c, 0.01, 0.05)[: len(y) - i] * r.uniform(0.4, 1.0)
    return fades(y, 0.01, 0.2)


def glass_tink(r, f=2350.0):
    y = modal(0.7, [(f, 1.0, 0.16), (f * 2.32, 0.5, 0.08), (f * 3.9, 0.22, 0.04), (f * 0.5, 0.12, 0.05)], r)
    y += hp(r.standard_normal(len(y)), 3500) * np.exp(-tt(0.7) / 0.001) * 0.35
    return fades(y, 0.0004, 0.05)


def pour(dur, seed):
    """air teh dituang: gelembung rapat yang nadanya naik saat gelas terisi + desis halus"""
    r = rng(seed)
    n = ns(dur)
    t = np.arange(n) / SR
    y = G.bubbles(dur, r, 190.0, 500, 2600, tau=(0.006, 0.02))[:n]
    y = y / (np.std(y) + 1e-9)
    hiss = bp(colored(n, r, 0.3), 900, 5200, 2)
    fc = 520 + 700 * t / dur
    tone = np.sin(phase(fc * (1 + 0.03 * smooth_noise(n, r, 30)))) * (0.5 + 0.5 * smooth_noise(n, r, 18))
    return fades(y * 0.7 + hiss * 0.5 + tone * 0.35, 0.06, 0.12)


def thud(r, f=130.0):
    y = modal(0.35, [(f, 1.0, 0.07), (f * 1.9, 0.4, 0.04)], r, glide=0.3, glide_tau=0.02)
    y += lp(r.standard_normal(len(y)), 900) * np.exp(-tt(0.35) / 0.02) * 0.5
    return fades(y, 0.001, 0.04)


# suasana: angin + burung sore, jangkrik menjelang senja
bed(0.0, 17.4, G.breeze(17.4, rng(2)), -27.0)
bed(17.4, 18.9, G.breeze(1.5, rng(3), bright=300), -24.0, 0.1, 0.2)
bed(18.9, 52.7, G.breeze(33.8, rng(4)), -28.0)
bed(0.0, 17.2, G.bird_chirps(17.2, rng(21), 0.65), -27.0, 0.2, 0.4)
bed(19.0, 45.4, G.bird_chirps(26.4, rng(22), 0.5), -28.0, 0.4, 0.8)
bed(45.6, 52.6, G.bird_chirps(7.0, rng(23), 0.6, "blackbird"), -31.0, 0.4, 0.6)
bed(52.6, DUR, G.breeze(DUR - 52.6, rng(5), bright=600), -29.0)
bed(52.6, DUR, G.crickets(DUR - 52.6, rng(6)), -29.0, 2.0, 1.0)

# pembuka
ev("judul", 0.08, shimmer(1.4, 880, 1), -15.0)
for k, t in enumerate([1.55, 7.0, 14.15, 21.48, 29.15, 37.55]):
    ev("pindah adegan", t - 0.12, G.whoosh(0.55, rng(30 + k), peak=0.16, f_lo=300, f_hi=1600, tail=0.12), -20.0)
ev("tanda tanya", 5.72, G.whoosh(0.4, rng(40), peak=0.12, f_lo=500, f_hi=2600, tail=0.07), -15.0)
ev("tanda tanya nada", 5.76, I.glock(m(86), 0.8, R, 0.9) + I.glock(m(92), 0.5, R, 0.9), -13.0)
ev("angin", 10.35, G.whoosh(1.8, rng(41), peak=0.8, f_lo=180, f_hi=900, tail=0.45), -17.0)
# tetangga
for k, (t, p) in enumerate([(14.38, 0.25), (14.78, -0.25)]):
    ev("muncul", t, G.whoosh(0.35, rng(50 + k), peak=0.18, f_lo=400, f_hi=1900, tail=0.06), -17.0, p)
    ev("pagar", t + 0.36, thud(rng(52 + k), 240), -20.0, p)
ev("bisik", 15.45, whisper(1.0, 60), -15.0, -0.2)
ev("bisik", 16.6, whisper(0.55, 61), -18.0, 0.2)
ev("seru", 17.0, I.glock(m(95), 0.8, R, 0.6), -16.0, 0.3)
ev("keramat masuk", 17.1, G.whoosh(0.75, rng(62), peak=0.34, f_lo=250, f_hi=3200, tail=0.12), -17.0)
ev("keramat kilau", 17.4, shimmer(1.5, 1180, 7, rise=False), -20.0)
ev("keramat dentum", 17.4, thud(rng(63), 62), -16.0)
ev("bisik", 18.98, whisper(0.85, 64), -16.0, -0.2)
for k in range(2):
    ev("lap", 20.0 + k * 0.66, I.brush(0.8, rng(70 + k), 0.5, swish=True), -18.0, -0.15)
# anak
for k in range(6):
    ev("langkah", 21.66 + k * 0.294, G.stroll_step(rng(80 + k), 0.4), -22.0, -0.4 + 0.07 * k)
ev("langkah naik", 23.4, thud(rng(87), 170), -23.0, -0.2)
ev("lompat", 23.76, G.whoosh(0.45, rng(88), peak=0.22, f_lo=350, f_hi=1700, tail=0.08), -16.0)
ev("mendarat", 24.18, thud(rng(89), 120), -12.0)
ev("kursi berderit", 24.22, G.creak(0.45, rng(90), 90, 140), -14.0)
ev("kursi berderit", 27.55, G.creak(0.4, rng(91), 150, 100), -17.0)
for k, t in enumerate([27.92, 28.3]):
    ev("langkah", t, G.stroll_step(rng(92 + k), 0.3), -20.0)
# teh
ev("teko diangkat", 30.38, glass_tink(rng(100), 1500), -20.0, 0.2)
ev("tuang 1", 30.86, pour(0.9, 101), -15.0, -0.12)
ev("tuang 2", 32.04, pour(0.82, 102), -14.0, 0.15)
ev("teko diletakkan", 33.3, glass_tink(rng(103), 1250), -18.0, 0.25)
ev("gelas diangkat", 34.97, glass_tink(rng(104), 2700), -22.0)
ev("gelas diletakkan", 35.41, glass_tink(rng(105), 2250), -11.0)
ev("tatakan", 35.44, thud(rng(106), 210), -21.0)
# curiga
ev("tanda tanya nada", 38.52, I.glock(m(86), 0.7, R, 0.8), -17.0)
ev("bisik", 39.65, whisper(1.1, 65), -16.0, 0.2)
ev("bisik", 40.25, whisper(0.55, 66), -19.0, -0.25)
# kenangan
ev("masuk kenangan", 45.25, G.whoosh(1.1, rng(110), peak=0.32, f_lo=300, f_hi=4200, tail=0.28), -11.0)
ev("kilau", 45.55, shimmer(1.6, 1320, 8), -14.0)
ev("keluar kenangan", 52.3, G.whoosh(1.0, rng(111), peak=0.3, f_lo=220, f_hi=2600, tail=0.25), -13.0)
ev("Ayah hadir", 55.5, shimmer(2.0, 990, 9), -14.0)
ev("gelas", 57.12, glass_tink(rng(112), 2500), -17.0)
ev("Ayah hadir lagi", 62.95, shimmer(2.2, 880, 10), -20.0)
ev("daun", 65.2, G.whoosh(2.0, rng(113), peak=0.9, f_lo=200, f_hi=1100, tail=0.5), -19.0)

room = make_ir(0.8, 9, pre=0.01, hf=1.6)
sfx = sfx + 0.12 * convolve_st(sfx, room)


# ================================================================ master
def limiter(y, ceil_db=-1.2, look=0.003, rel=0.08):
    c = dbg(ceil_db)
    n = y.shape[1]
    up = np.abs(signal.resample_poly(y, 4, 1, axis=-1)).max(0)
    pk = up[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = ns(look)
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    kr = 1 - np.exp(-1 / (rel * SR))
    g2 = np.empty(n)
    g = 1.0
    for k in range(n):
        g = min(g1[k], g + (1 - g) * kr)
        g2[k] = g
    g3 = np.minimum(ndimage.uniform_filter1d(g2, 2 * La + 1, mode="nearest"), 1.0)
    return y * g3[None, :], g3


mix0 = voice + music + sfx
gain = -15.0 - integrated(mix0)
for _ in range(4):
    y, g3 = limiter(mix0 * dbg(gain))
    gain += -15.0 - integrated(y)
y, g3 = limiter(mix0 * dbg(gain))
y = fades(y, 0.01, 0.35)
write_wav(os.path.join(HERE, "mix.wav"), y, bits=16)

print(f"panjang {y.shape[1] / SR:.3f} s | {integrated(y):.2f} LUFS | puncak {true_peak(y):.2f} dBTP | limiter maks {-20 * np.log10(g3.min()):.2f} dB")
print(f"suara {VREF + gain:.1f} LUFS | musik {integrated(music) + gain:.1f} | efek {integrated(sfx) + gain:.1f} | {len(log)} kejadian efek")
print("selisih suara - (musik+efek) saat bicara, per bagian (LU):")
bg = music + sfx
for name, a, e, _, _ in parts:
    mask = np.zeros(N, bool)
    for w in words:
        if a <= w["s"] < e:
            mask[ns(w["s"]): ns(w["e"])] = True
    if mask.any():
        print(f"  {name:<9} {integrated(voice[:, mask]) - integrated(bg[:, mask]):5.1f}")
