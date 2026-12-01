# Campuran suara "Jam Dinding Telat Sejam": suara asli (hanya diatur volumenya) + musik orisinal sintesis + efek suara sintesis.
# Semua waktu mengikuti gambar (src/videos/jam). Keluaran: audio/mix.wav (48 kHz stereo). Jalankan: python3 audio/teh.py
import os
import numpy as np
from scipy import ndimage, signal
from dsp import (SR, ns, tt, st, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, make_ir, convolve_st,
                 integrated, momentary_max, true_peak, read_wav, write_wav, modal, phase)
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DUR = 1788 / 30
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


# 1. pembuka: hangat, sedikit janggal
b = part("pembuka", 0.0, 7.7, -9.5)
padc(b, 0.0, 3.4, D, 0.5)
padc(b, 3.4, 4.3, Bm, 0.48, att=0.6, rel=0.5)
mel(b, 0.3, THEME_A, 0.78, 0.5)
mel(b, 4.1, [(0, 71), (0.7, 73), (1.4, 74), (2.4, 71)], 0.7, 0.4)
# 2. kondangan dan sarapan: jenaka
b = part("lucu", 7.7, 17.3, -10.0)
for i, ch in enumerate([G_, D, A, D]):
    t = 7.75 + i * 2.4
    padc(b, t, 2.4, ch, 0.36)
    arp(b, t, ch, 3, 0.8, 0.4, step=0.5)
mel(b, 8.0, [(0, 78), (0.5, 76), (1, 78), (1.5, 81), (3, 78)], 0.75, 0.42, "vib")
mel(b, 12.9, [(0, 81), (0.5, 79), (1, 78), (2, 76), (3, 74)], 0.62, 0.4)
for k, n in enumerate([62, 66, 69, 66]):
    place(b, pan(I.pluck(m(n + 12), 0.45, R, 0.4, 0.6), -0.2 + 0.4 * (k % 2)), 14.65 + k * 0.2)
# 3. pukul tujuh dan bisikan Ibu: misteri hangat
b = part("bisik", 17.3, 23.7, -10.5)
seq = [47, 54, 59, 54, 46, 54, 58, 54]
padc(b, 17.35, 3.0, Bm, 0.45)
for k in range(12):
    place(b, pan(I.pluck(m(seq[k % 8] + 12), 0.5, R, 0.35, 0.6), -0.3 if k % 2 else 0.3), 17.5 + k * 0.42)
padc(b, 20.4, 3.3, Em, 0.4, att=0.8, rel=0.8)
mel(b, 20.6, [(0, 78), (1.2, 74), (2.4, 71)], 0.8, 0.36, "vib")
# 4. keluhan dan jawaban: tenang
b = part("keluh", 23.7, 28.9, -11.0)
padc(b, 23.75, 2.6, G_, 0.4)
padc(b, 26.35, 2.55, D, 0.4, att=0.5, rel=0.8)
mel(b, 24.1, [(0, 74), (1, 71), (2, 69)], 0.8, 0.36, "vib")
mel(b, 26.6, [(0, 78), (1.2, 74)], 0.9, 0.36, "vib")
# 5. malam: mengendap
b = part("malam", 28.9, 32.9, -11.0)
padc(b, 28.95, 4.0, Em, 0.35, att=0.8, rel=0.8)
for k in range(10):
    place(b, pan(I.pluck(m(seq[k % 8] + 12), 0.48, R, 0.35, 0.6), -0.3 if k % 2 else 0.3), 29.1 + k * 0.36)
# 6. pagi panik, memutar mundur
b = part("panik", 32.9, 38.3, -10.0)
padc(b, 32.9, 2.0, A, 0.5, att=0.1, rel=0.4)
arp(b, 32.95, A, 5, 0.4, 0.45, step=0.5)
padc(b, 34.9, 3.4, Bm, 0.4, att=0.4, rel=0.6)
for k, n in enumerate([81, 79, 78, 76, 74]):
    place(b, pan(I.vibes(m(n), 0.36, R, 1.6, trem=6.0, trem_depth=0.6), 0.15), 35.1 + k * 0.5)
# 7. alasan: lembut dan rindu
b = part("dina", 38.3, 45.1, -11.0)
for i, ch in enumerate([Bm, G_, D]):
    t = 38.4 + i * 2.2
    padc(b, t, 2.3, ch, 0.42)
    arp(b, t, ch, 2.8, 0.8, 0.32, step=1.0 / 2)
mel(b, 39.0, THEME_C, 0.8, 0.4, "vib")
mel(b, 43.4, [(0, 74), (1, 69)], 0.9, 0.34, "vib")
# 8. Kak Dina: kenangan cerah
b = part("kota", 45.1, 49.5, -11.0)
beat = 0.58
for i, ch in enumerate([G_, A, D, D]):
    t = 45.15 + i * 3 * beat * 0.8
    padc(b, t, 3 * beat, ch, 0.4, warm=1300.0, att=0.25, rel=0.6)
    place(b, I.pluck(m(ch[0] + 12), 0.5, R, 1.0, 0.45), t)
mel(b, 45.2, [(0, 83), (1, 81), (2, 79), (3, 81), (4, 85), (5, 83)], beat, 0.48, "box")
# 9. jam baru: hangat
b = part("jambaru", 49.5, 56.8, -10.0)
for i, ch in enumerate([D, Bm, G_, A]):
    t = 49.55 + i * 1.8
    padc(b, t, 1.8, ch, 0.45, warm=1000.0)
    arp(b, t, ch, 2.2, 0.8, 0.38)
mel(b, 49.7, THEME_A, 0.62, 0.48)
mel(b, 53.0, [(0, 74), (1, 78), (2, 81), (3.2, 78)], 0.62, 0.42, "vib")
# 10. penutup: tema penuh, lalu hening
b = part("penutup", 56.8, DUR, -11.5)
for t, d, ch in [(56.85, 1.9, D), (58.7, 1.0, Dh)]:
    padc(b, t, d, ch, 0.5, warm=1000.0, att=0.3, rel=0.8)
mel(b, 56.9, [(0, 81), (0.7, 79), (1.5, 78), (2.6, 74)], 0.72, 0.5)
mel(b, 58.5, [(0, 74), (0.3, 78), (0.6, 81), (1.0, 86)], 0.9, 0.5)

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
for a, e, d in [(20.5, 22.8, -5.0), (38.3, 44.2, -3.0), (56.8, 59.0, -2.5)]:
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


# suasana
bed(0.0, 45.0, G.breeze(45.0, rng(2)), -28.0)
bed(0.0, 7.7, G.bird_chirps(7.7, rng(21), 0.6), -28.0, 0.2, 0.4)
bed(7.7, 17.3, G.bird_chirps(9.6, rng(22), 0.5, "blackbird"), -29.0, 0.4, 0.6)
bed(45.0, DUR, G.breeze(DUR - 45.0, rng(5), bright=600), -29.0)
bed(53.0, DUR, G.crickets(DUR - 53.0, rng(6)), -30.0, 2.0, 1.0)
bed(1.4, 7.7, tick_bed(6.3, 8), -27.0, 0.1, 0.3)
bed(17.3, 28.9, tick_bed(11.6, 9), -27.0, 0.1, 0.3)
bed(38.3, 45.1, tick_bed(6.8, 10), -29.0, 0.1, 0.3)
bed(54.6, 58.2, tick_bed(3.6, 11), -27.0, 0.1, 0.5)

# pembuka
ev("judul", 0.08, shimmer(1.3, 880, 1), -15.0)
for k, t in enumerate([1.4, 3.86, 7.72, 12.68, 17.32, 19.6, 23.72, 26.36, 28.93, 32.87, 34.8, 38.3, 49.5, 54.6, 56.8]):
    ev("pindah adegan", t - 0.12, G.whoosh(0.5, rng(30 + k), peak=0.16, f_lo=300, f_hi=1600, tail=0.1), -22.0)
# kondangan dan sarapan
ev("tanda tanya nada", 9.52, I.glock(m(86), 0.7, R, 0.8), -16.0)
for k in range(5):
    ev("langkah", 8.2 + k * 0.33, G.stroll_step(rng(80 + k), 0.4), -24.0, 0.1 * k)
ev("seru", 14.62, I.glock(m(95), 0.8, R, 0.6), -15.0)
ev("kursi berderit", 14.3, G.creak(0.4, rng(90), 90, 140), -19.0)
# Ibu berbisik
ev("bisik", 20.6, whisper(1.7, 60), -15.0, -0.2)
# Bapak mengeluh
ev("tunjuk jam", 24.5, thud(rng(61), 190), -24.0)
# malam: Bapak memajukan jarum
for k in range(6):
    ev("langkah mengendap", 29.1 + k * 0.28, G.stroll_step(rng(120 + k), 0.25), -26.0, 0.08 * k)
ev("kursi berderit", 29.75, G.creak(0.4, rng(91), 150, 100), -22.0)
ev("jarum maju", 30.0, ratchet(18, 0.122, 1500.0, 2600.0, 130), -17.0)
# pagi: Ibu panik, memutar mundur
ev("seru", 33.22, I.glock(m(95), 0.8, R, 0.6), -14.0)
for k in range(5):
    ev("langkah cepat", 33.0 + k * 0.22, G.stroll_step(rng(140 + k), 0.55), -20.0, 0.12 * k)
ev("jarum mundur", 35.0, ratchet(15, 0.147, 2600.0, 1500.0, 131), -17.0)
ev("tangan gemetar", 36.0, whisper(0.8, 62), -26.0, 0.2)
# Dina
ev("masuk kenangan", 44.8, G.whoosh(1.1, rng(110), peak=0.32, f_lo=300, f_hi=4200, tail=0.28), -12.0)
ev("kilau", 45.2, shimmer(1.6, 1320, 8), -15.0)
ev("keluar kenangan", 48.2, G.whoosh(1.0, rng(111), peak=0.3, f_lo=220, f_hi=2600, tail=0.25), -14.0)
# jam baru
for k, t in enumerate([51.0, 51.25, 51.5]):
    ev("memaku", t, thud(rng(150 + k), 260), -17.0)
ev("jam baru", 51.55, shimmer(1.4, 1180, 12), -15.0)
ev("jam baru dentang", 51.6, glass_tink(rng(112), 2500), -16.0)
# penutup
ev("penutup kilau", 56.95, shimmer(2.0, 990, 9), -16.0)
ev("penutup dentang", 58.55, I.glock(m(86), 0.7, R, 1.2), -17.0)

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
