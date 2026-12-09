# Campuran suara "Anak Itu Menabung di Pohon Kelapa": suara asli + musik orisinal sintesis + efek sintesis.
# Waktu ditulis dalam waktu linimasa gambar lama lalu dipetakan lewat tm() ke suara 66 dtk. Jalankan: python3 audio/payung.py
import os
import numpy as np
from scipy import ndimage, signal
from dsp import (SR, ns, tt, st, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, make_ir, convolve_st,
                 integrated, momentary_max, true_peak, read_wav, write_wav, modal, phase)
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DUR = 2168 / 30
N = ns(DUR)
R = rng(11)
m = I.m2f

def tm(t):
    return t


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


# waktu di bawah = waktu linimasa lama (dtk), dipetakan lewat tm()
def P(name, a, e, lu):
    return part(name, tm(a), tm(e), lu)

# 1. pembuka: janggal dan penasaran
b = P("pembuka", 0.0, 5.4, -9.5)
padc(b, 0.0, 2.8, Bm, 0.45)
padc(b, 2.7, 2.8, G_, 0.45, att=0.6, rel=0.6)
mel(b, 0.3, [(0, 74), (1, 78), (1.5, 76), (3, 73)], 0.7, 0.45, "box")
# 2. sekolah, berlari, koin, teman: jenaka dan ringan
b = P("ceria", 5.4, 22.2, -10.0)
for i, ch in enumerate([D, G_, A, D, Bm, G_, A]):
    t = 5.5 + i * 2.4
    padc(b, t, 2.4, ch, 0.36)
    arp(b, t, ch, 3, 0.8, 0.4, step=0.5)
mel(b, 7.0, THEME_A, 0.62, 0.42, "vib")
mel(b, 10.6, [(0, 86), (0.5, 90)], 0.4, 0.45, "glock")
mel(b, 14.0, [(0, 81), (0.5, 79), (1, 78), (1.5, 76), (2.5, 74)], 0.45, 0.42)
mel(b, 18.0, [(0, 71), (1, 69), (2, 67)], 0.8, 0.36, "vib")
# 3. bengkel: santai
b = P("bengkel", 22.2, 31.2, -10.5)
for i, ch in enumerate([G_, D, A, D]):
    t = 22.3 + i * 2.25
    padc(b, t, 2.3, ch, 0.38)
    arp(b, t, ch, 2.8, 0.8, 0.34, step=0.5)
mel(b, 28.9, [(0, 78), (0.5, 81), (1, 83), (1.5, 86)], 0.4, 0.42)
# 4. kenangan Kakek: haru dan hangat
b = P("kenangan", 31.2, 43.8, -11.0)
padc(b, 31.3, 3.8, G_, 0.36, att=1.0, rel=1.0)
padc(b, 35.0, 3.8, D, 0.36, att=0.9, rel=1.0)
padc(b, 38.8, 2.6, Em, 0.36, att=0.9, rel=1.0)
padc(b, 41.3, 2.6, A, 0.38, att=0.8, rel=1.2)
mel(b, 31.6, THEME_B, 0.9, 0.36, "box")
mel(b, 36.0, [(0, 74), (1, 78), (2, 81), (3, 79)], 0.85, 0.36, "box")
mel(b, 41.7, [(0, 86), (0.5, 88), (1, 90)], 0.4, 0.42, "glock")
# 5. sepi
b = P("sepi", 43.8, 47.4, -12.5)
padc(b, 43.9, 3.6, Bm, 0.32, att=0.9, rel=1.2)
mel(b, 44.4, [(0, 71), (1.6, 69)], 0.9, 0.3, "vib")
# 6. jalan desa, Nisa: mekar
b = P("nisa", 47.4, 60.6, -10.5)
for i, ch in enumerate([G_, D, A, Bm, G_, A]):
    t = 47.5 + i * 2.2
    padc(b, t, 2.3, ch, 0.4)
    arp(b, t, ch, 2.7, 0.8, 0.32, step=0.5)
mel(b, 50.4, THEME_C, 0.8, 0.4, "vib")
mel(b, 55.4, [(0, 81), (0.5, 83), (1, 86)], 0.35, 0.48, "glock")
# 7. penutup: tema penuh
b = P("penutup", 60.6, 72.2, -10.5)
for t, d, ch in [(60.7, 2.6, D), (63.2, 2.4, G_), (65.5, 2.4, Bm), (67.8, 2.2, A), (69.9, 2.3, D)]:
    padc(b, t, d, ch, 0.48, warm=1000.0, att=0.4, rel=0.9)
mel(b, 60.9, THEME_A, 0.75, 0.46)
mel(b, 64.0, THEME_C, 0.8, 0.42, "vib")
mel(b, 69.9, [(0, 74), (0.5, 78), (1.0, 81), (1.8, 86)], 0.6, 0.48)

# gema, turun 3 dB saat narator bicara, lalu tiap bagian diatur sekian LU di bawah suara (diukur setelah diturunkan)
import json
words = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8"))
words = words["words"] if isinstance(words, dict) else words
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
tq = np.arange(N) / SR
for a, e, d in [(31.3, 34.6, -4.0), (43.9, 47.3, -3.0), (60.8, 64.0, -2.5)]:
    music *= dbg(d * np.clip(np.minimum(tq - a + 0.12, e + 0.25 - tq) / 0.12, 0, 1))[None, :]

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


def tick_bed(dur, seed):
    """detak jam dinding tiap detik, dua nada bergantian"""
    r = rng(seed)
    y = np.zeros(ns(dur))
    for k in range(int(dur)):
        c = modal(0.09, [(2700.0 if k % 2 else 2150.0, 1.0, 0.012), (5200.0, 0.3, 0.006)], r)
        c = c + hp(r.standard_normal(len(c)), 3000) * np.exp(-tt(0.09) / 0.002) * 0.4
        i = ns(k + 0.05)
        y[i:i + len(c)] += fades(c, 0.0003, 0.02)[: len(y) - i]
    return y


def ratchet(n, step, f0, f1, seed):
    """bunyi memutar jarum: deretan klik kecil, nadanya naik atau turun"""
    r = rng(seed)
    y = np.zeros(ns(n * step + 0.12))
    for k in range(n):
        f = f0 + (f1 - f0) * k / max(1, n - 1)
        c = modal(0.07, [(f, 1.0, 0.01), (f * 2.3, 0.3, 0.005)], r)
        c = c + hp(r.standard_normal(len(c)), 2500) * np.exp(-tt(0.07) / 0.0015) * 0.35
        i = ns(k * step)
        y[i:i + len(c)] += fades(c, 0.0003, 0.015)[: len(y) - i]
    return y


def rain_bed(dur, seed, muffled=False):
    r = rng(seed)
    n = ns(dur)
    y = bp(r.standard_normal(n), 2200, 9500, 2) * (0.6 + 0.4 * smooth_noise(n, r, 40))
    y += 0.5 * bp(r.standard_normal(n), 700, 2600, 2) * (0.5 + 0.5 * smooth_noise(n, r, 25))
    if muffled: y = lp(y, 1400)
    return y


def stir(dur, seed):
    r = rng(seed)
    y = np.zeros(ns(dur))
    t = 0.05
    while t < dur - 0.2:
        c = glass_tink(r, r.uniform(2200, 3000))[: ns(0.25)]
        i = ns(t)
        y[i:i + len(c)] += c[: len(y) - i] * r.uniform(0.3, 0.7)
        t += r.uniform(0.35, 0.6)
    return y


# suasana
bed(0.0, 5.5, G.breeze(5.5, rng(2)), -28.0)
bed(0.3, 5.5, G.bird_chirps(5.2, rng(21), 0.5), -29.0, 0.3, 0.6)
bed(5.45, 6.95, G.babble(1.5, rng(31), 300, 1.1), -27.0, 0.2, 0.4)
bed(6.95, 17.6, G.water_bed(10.65, rng(3), close=0.5), -27.0, 0.6, 0.8)
bed(6.95, 17.6, G.bird_chirps(10.65, rng(22), 0.35), -30.0, 0.5, 0.6)
bed(17.7, 22.2, G.babble(4.5, rng(32), 280, 1.0), -32.0, 0.4, 0.4)
bed(22.3, 31.3, G.breeze(9.0, rng(6), bright=600), -30.0)
bed(31.3, 43.8, G.bird_chirps(12.5, rng(23), 0.3), -31.0, 0.8, 0.8)
bed(31.3, 43.8, G.breeze(12.5, rng(7), bright=500), -31.0, 0.8, 0.8)
bed(43.9, 47.4, G.breeze(3.5, rng(8), bright=400), -27.0, 0.5, 0.6)
bed(47.4, 60.6, G.crickets(13.2, rng(9)), -33.0, 0.8, 0.8)
bed(60.7, DUR, G.breeze(DUR - 60.7, rng(10), bright=600), -30.0, 0.6, 1.0)

def coin_clink(r, f=3100.0):
    y = modal(0.6, [(f, 1.0, 0.12), (f * 1.52, 0.6, 0.09), (f * 2.7, 0.3, 0.05)], r)
    return fades(y, 0.0005, 0.06)

def coin_drop(r):
    y = np.zeros(ns(0.7))
    for k, (t, a) in enumerate([(0.0, 1.0), (0.12, 0.55), (0.21, 0.3), (0.27, 0.15)]):
        c = coin_clink(r, 2600 + 300 * k)[: ns(0.4)]
        i = ns(t); y[i:i + len(c)] += c[: len(y) - i] * a
    return lp(y, 5000)

ev("judul", 0.08, shimmer(1.3, 880, 1), -15.0)
for k, t in enumerate([1.8, 5.45, 17.7, 22.3, 47.45, 60.7]):
    ev("pindah adegan", t - 0.12, G.whoosh(0.5, rng(30 + k), peak=0.16, f_lo=300, f_hi=1600, tail=0.1), -22.0)
ev("kilau lubang", 3.0, shimmer(1.2, 1320, 3), -20.0)
ev("bel sekolah", 5.5, I.glock(m(88), 0.6, R, 1.2), -20.0)
for k in range(9):
    ev("langkah lari", 7.1 + k * 0.28, G.stroll_step(rng(80 + k), 0.45), -23.0, 0.1 * (k % 4 - 1))
ev("koin masuk", 10.9, coin_clink(rng(90)), -16.0)
ev("koin jatuh", 12.85, coin_drop(rng(91)), -15.0)
ev("kilau", 12.95, shimmer(0.9, 1500, 4), -20.0)
ev("tawa", 13.95, G.babble(1.4, rng(33), 380, 1.3), -20.0, -0.2)
ev("tegur", 18.2, thud(rng(62), 190), -25.0)
for k in range(6):
    ev("pompa", 22.5 + k * 0.52, whisper(0.25, 100 + k), -28.0, 0.25)
ev("bel sepeda", 25.0, I.glock(m(93), 0.55, R, 0.5) + I.glock(m(93), 0.45, R, 0.5), -21.0, -0.2)
for k in range(8):
    ev("langkah lari", 29.1 + k * 0.28, G.stroll_step(rng(120 + k), 0.45), -23.0, 0.1 * (k % 4 - 1))
ev("masuk kenangan", 31.2, shimmer(1.8, 990, 5), -17.0)
for k in range(4):
    ev("tepuk tanah", 33.4 + k * 0.4, thud(rng(130 + k), 120), -27.0)
ev("koin Kakek", 38.25, coin_drop(rng(92)), -17.0)
ev("ajaib", 40.4, shimmer(1.6, 1180, 6), -16.0)
ev("ajaib2", 41.8, shimmer(1.6, 1480, 7), -18.0)
ev("keluar kenangan", 43.85, G.whoosh(0.7, rng(140), peak=0.3, f_lo=200, f_hi=900, tail=0.2), -21.0)
for k in range(14):
    ev("langkah Nisa", 50.4 + k * 0.3, G.stroll_step(rng(150 + k), 0.5), -23.0, 0.1 * (k % 3 - 1))
ev("Kak!", 55.3, shimmer(0.9, 1320, 8), -18.0)
ev("kaget", 59.45, thud(rng(160), 260), -16.0)
ev("kaget2", 59.5, G.whoosh(0.35, rng(161), peak=0.1, f_lo=800, f_hi=3000, tail=0.05), -19.0)
ev("koin Rafi", 62.2, coin_drop(rng(93)), -17.0)
ev("penutup kilau", 62.4, shimmer(2.2, 990, 9), -18.0)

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
TARGET = -16.5
gain = TARGET - integrated(mix0)
for _ in range(4):
    y, g3 = limiter(mix0 * dbg(gain))
    gain += TARGET - integrated(y)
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

i = int(np.argmin(g3)); print(f"limiter terkuat di {i / SR:.2f} s")
for a_, b_ in [(i / SR - 0.3, i / SR + 0.3)]:
    sl = slice(ns(max(0, a_)), ns(b_))
    print("  puncak suara %.2f | musik %.2f | efek %.2f (dB, linear, sebelum limiter)" % tuple(20 * np.log10(np.abs(z[:, sl]).max() * dbg(gain) + 1e-9) for z in (voice, music, sfx)))
