# Campuran suara "Payung Hijau Tak Pernah Basah": suara asli + musik orisinal sintesis + efek sintesis.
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
DUR = 1980 / 30
N = ns(DUR)
R = rng(11)
m = I.m2f

ANCH = [[0,0],[0.12,0.12],[0.7,0.7],[1.3,1.3],[1.68,1.68],[1.94,1.94],[2.86,2.92],[3.96,4.04],[4.3,4.36],[4.48,4.54],[4.68,4.74],[4.96,5.02],[6.06,6.38],[6.2,6.52],[6.86,7.18],[7.24,7.56],[7.48,7.8],[8.48,8.86],[8.64,9.02],[9.4,9.78],[9.8,10.18],[10.26,10.64],[10.94,11.32],[11.18,11.56],[11.32,11.7],[12.92,13.3],[13.22,13.6],[13.46,13.84],[14.32,14.7],[14.72,15.1],[15.14,15.52],[15.44,15.82],[15.78,16.2],[16.78,17.25],[16.94,17.43],[17.48,17.95],[17.82,18.29],[18.3,18.77],[18.86,19.35],[19.06,19.53],[19.89,20.37],[20.17,20.67],[21.19,22.15],[22.25,23.23],[22.47,23.43],[23.57,24.55],[24.13,25.11],[24.55,25.53],[25.41,26.63],[25.73,26.95],[26.73,27.97],[27.05,28.29],[27.33,28.57],[28.17,29.47],[28.35,29.65],[28.75,30.05],[29.03,30.35],[29.43,30.75],[29.55,30.85],[30.37,32.44],[30.71,32.78],[31.63,33.7],[31.99,34.06],[32.25,34.32],[32.49,34.56],[32.99,35.06],[33.21,35.28],[34.92,37.12],[35.14,37.36],[36.0,38.2],[36.48,38.68],[36.82,39.02],[37.58,40.02],[37.92,40.36],[38.22,40.66],[39.26,41.7],[39.62,42.06],[40.0,42.44],[41.0,43.89],[41.74,44.63],[42.12,45.01],[42.42,45.29],[42.72,45.59],[42.82,45.71],[43.6,46.63],[43.92,46.93],[44.32,47.35],[45.18,48.21],[45.66,48.69],[46.55,49.77],[46.75,49.97],[47.19,50.43],[47.61,50.83],[48.37,51.83],[48.99,52.43],[49.35,52.81],[49.57,53.01],[51.29,54.75],[51.59,55.03],[52.45,55.91],[52.95,56.39],[54.17,58.24],[54.83,59.1],[55.11,59.38],[55.45,59.72],[55.81,60.08],[56.27,60.54],[57.19,62.04],[57.33,62.18],[58.37,63.22],[58.67,63.52],[59.45,64.3],[59.91,64.76],[60.37,65.22],[60.55,65.4],[61.153,66.0]]
def tm(t):
    if t <= 0: return t
    for i in range(1, len(ANCH)):
        if t <= ANCH[i][0]:
            a0, b0 = ANCH[i - 1]; a1, b1 = ANCH[i]
            return b0 + (t - a0) / (a1 - a0) * (b1 - b0)
    return t + (66.0 - 61.153)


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

# 1. pembuka: hangat, sedikit janggal
b = P("pembuka", 0.0, 5.9, -9.5)
padc(b, tm(0.0), 3.0, D, 0.5)
padc(b, tm(2.8), 3.0, Bm, 0.45, att=0.6, rel=0.6)
mel(b, tm(0.3), THEME_A, 0.78, 0.5)
mel(b, tm(3.0), [(0, 71), (0.7, 73), (1.4, 74), (2.4, 71)], 0.7, 0.4)
# 2. pasar berhujan: jenaka, ringan
b = P("pasar", 5.9, 21.0, -10.0)
for i, ch in enumerate([G_, D, A, D, G_, D]):
    t = tm(6.0) + i * 2.4
    padc(b, t, 2.4, ch, 0.36)
    arp(b, t, ch, 3, 0.8, 0.4, step=0.5)
mel(b, tm(8.6), [(0, 78), (0.5, 76), (1, 78), (1.5, 81), (3, 78)], 0.75, 0.42, "vib")
mel(b, tm(13.0), [(0, 81), (0.5, 79), (1, 78), (2, 76), (3, 74)], 0.62, 0.4)
for k, n in enumerate([62, 66, 69, 66]):
    place(b, pan(I.pluck(m(n + 12), 0.45, R, 0.4, 0.6), -0.2 + 0.4 * (k % 2)), tm(19.7) + k * 0.2)
# 3. malam di dapur: tenang
b = P("malam", 21.0, 28.0, -11.0)
padc(b, tm(21.1), 3.4, G_, 0.4)
padc(b, tm(25.0), 3.0, D, 0.4, att=0.5, rel=0.8)
mel(b, tm(21.6), [(0, 74), (1, 71), (2, 69)], 0.8, 0.36, "vib")
mel(b, tm(25.6), [(0, 78), (1.2, 74)], 0.9, 0.36, "vib")
# 4. pesan Kakek: haru, jarang
b = P("pesan", 28.0, 40.6, -11.5)
padc(b, tm(28.1), 4.5, Em, 0.35, att=0.9, rel=1.0)
padc(b, tm(32.6), 4.0, Bm, 0.36, att=0.9, rel=1.0)
padc(b, tm(36.7), 4.0, G_, 0.36, att=0.9, rel=1.0)
mel(b, tm(30.7), [(0, 71), (1.2, 74), (2.4, 78), (4.0, 76)], 0.9, 0.36, "vib")
mel(b, tm(37.5), [(0, 74), (1.5, 71), (3.0, 69)], 0.95, 0.34, "vib")
# 5. halte: menanti, lalu mekar
b = P("halte", 40.6, 54.0, -10.5)
for i, ch in enumerate([Bm, G_, D, A, G_, A]):
    t = tm(40.9) + i * 2.1
    padc(b, t, 2.2, ch, 0.42)
    arp(b, t, ch, 2.6, 0.8, 0.3, step=0.5)
mel(b, tm(41.6), THEME_C, 0.8, 0.4, "vib")
mel(b, tm(48.4), [(0, 78), (1, 81), (2, 83), (3, 85)], 0.62, 0.45)
# 6. penutup: tema penuh, lalu hening
b = P("penutup", 54.0, 61.153, -10.5)
for t, d, ch in [(54.3, 2.4, D), (56.8, 2.2, G_), (59.0, 2.4, D)]:
    padc(b, tm(t), d, ch, 0.5, warm=1000.0, att=0.3, rel=0.9)
mel(b, tm(54.95), [(0, 81), (0.7, 79), (1.5, 78), (2.6, 74)], 0.72, 0.5)
mel(b, tm(57.0), THEME_A, 0.7, 0.46)
mel(b, tm(59.6), [(0, 74), (0.5, 78), (1.0, 81), (1.8, 86)], 0.9, 0.5)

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
tq = np.arange(N) / SR
for a, e, d in [(tm(30.3), tm(33.8), -5.0), (tm(37.4), tm(40.6), -3.0), (tm(59.4), tm(61.0), -2.5)]:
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


# suasana: hujan di pasar dan halte, redam di dapur
bed(tm(5.6), tm(21.4), rain_bed(tm(21.4) - tm(5.6), 3), -24.0, 1.2, 1.0)
bed(tm(21.2), tm(40.9), rain_bed(tm(40.9) - tm(21.2), 4, True), -30.0, 1.5, 1.5)
bed(tm(40.4), DUR, rain_bed(DUR - tm(40.4), 5), -24.0, 1.2, 1.0)
bed(0.0, tm(5.8), G.breeze(tm(5.8), rng(2)), -28.0)
bed(tm(21.2), tm(40.9), G.breeze(tm(40.9) - tm(21.2), rng(6), bright=500), -31.0)
bed(tm(1.4), tm(5.8), G.bird_chirps(tm(5.8) - tm(1.4), rng(21), 0.4), -31.0, 0.3, 0.6)

# judul dan perpindahan adegan
ev("judul", 0.08, shimmer(1.3, 880, 1), -15.0)
for k, t in enumerate([2.86, 6.06, 21.19, 40.95]):
    ev("pindah adegan", tm(t) - 0.12, G.whoosh(0.5, rng(30 + k), peak=0.16, f_lo=300, f_hi=1600, tail=0.1), -22.0)
# pasar
ev("seru Bu Tini", tm(9.8), I.glock(m(86), 0.7, R, 0.8), -18.0)
for k in range(9):
    ev("langkah lari", tm(13.9) + k * 0.3, G.stroll_step(rng(80 + k), 0.45), -23.0, 0.1 * (k % 4 - 1))
ev("motor ojek", tm(17.9), thud(rng(61), 110), -26.0)
ev("geleng", tm(20.1), whisper(0.5, 63), -28.0, 0.2)
# dapur
ev("tunjuk foto", tm(28.6), thud(rng(62), 190), -26.0)
ev("bisik pesan", tm(30.4), whisper(1.6, 60), -17.0, -0.2)
ev("aduk teh", tm(35.2), stir(tm(37.2) - tm(35.2), 70), -22.0, 0.15)
# halte
for k in range(6):
    ev("langkah cepat", tm(46.9) + k * 0.2, G.stroll_step(rng(140 + k), 0.5), -22.0, 0.1 * (k % 3 - 1))
ev("tawa kecil", tm(52.2), shimmer(0.9, 1320, 14), -20.0)
# Klik: payung terbuka
ev("klik", tm(54.85), thud(rng(150), 300), -13.0)
ev("payung mekar", tm(54.9), G.whoosh(0.5, rng(151), peak=0.3, f_lo=500, f_hi=3200, tail=0.12), -15.0)
ev("kilau payung", tm(54.95), shimmer(2.0, 1180, 12), -15.0)
ev("dentang", tm(55.0), glass_tink(rng(112), 2500), -17.0)
ev("penutup kilau", tm(56.9), shimmer(2.2, 990, 9), -18.0)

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
