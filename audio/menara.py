# Campuran suara "Lampu Menara yang Dinyalakan Siang Hari": suara asli + musik orisinal sintesis + efek sintesis.
# Waktu ditulis dalam waktu linimasa gambar lama lalu dipetakan lewat tm() ke suara 66 dtk. Jalankan: python3 audio/menara.py
import os
import numpy as np
from scipy import ndimage, signal
from dsp import (SR, ns, tt, st, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, make_ir, convolve_st,
                 integrated, momentary_max, true_peak, read_wav, write_wav, modal, phase)
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DUR = 2065 / 30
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
Am, F, C, Gc, Dm, Em = [45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59], [38, 50, 57, 62], [40, 47, 52, 55]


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
    for bt, n in notes:
        f = m(n + transpose)
        y = I.musicbox(f, vel, R, 2.2) if inst == "box" else I.vibes(f, vel, R, 2.4) if inst == "vib" else I.glock(f, vel, R, 1.4)
        place(buf, pan(y, p), t + bt * beat)


# tema menara (orisinal), A minor ke C mayor
THEME_A = [(0, 76), (1, 79), (1.5, 81), (2, 79), (3, 76)]
THEME_B = [(0, 72), (1, 76), (2, 79), (3, 76)]
THEME_C = [(0, 81), (1, 84), (2, 83), (3, 79)]

parts = []          # (nama, mulai, selesai, buffer, LU di bawah suara)


def part(name, a, b, lu):
    buf = section()
    parts.append((name, a, b, buf, lu))
    return buf


def P(name, a, e, lu):
    return part(name, tm(a), tm(e), lu)

b = P("pembuka", 0.0, 5.3, -9.5)
padc(b, 0.0, 2.8, Am, 0.45)
padc(b, 2.7, 2.8, F, 0.45, att=0.6, rel=0.6)
mel(b, 0.4, [(0, 76), (1, 79), (1.5, 77), (3, 76)], 0.7, 0.45, "box")
b = P("ejek", 5.3, 10.8, -10.5)
for i, ch in enumerate([C, Gc]):
    t = 5.4 + i * 2.7
    padc(b, t, 2.7, ch, 0.34)
    arp(b, t, ch, 3.2, 0.85, 0.36, step=0.5)
mel(b, 7.5, [(0, 84), (0.5, 83), (1, 81), (1.5, 79)], 0.4, 0.38, "vib")
b = P("kakek", 10.8, 21.0, -10.5)
for i, ch in enumerate([F, C, Gc, Am]):
    t = 10.9 + i * 2.5
    padc(b, t, 2.6, ch, 0.38)
    arp(b, t, ch, 3.0, 0.83, 0.34, step=0.5)
mel(b, 13.5, THEME_A, 0.7, 0.4, "vib")
mel(b, 17.8, [(0, 72), (1, 69), (2, 67)], 0.9, 0.34, "vib")
b = P("kabut", 21.0, 32.2, -11.5)
padc(b, 21.1, 5.0, Dm, 0.4, warm=600.0, att=1.2, rel=1.4)
padc(b, 26.0, 6.0, Am, 0.4, warm=600.0, att=1.2, rel=1.4)
mel(b, 24.4, [(0, 69), (2, 67)], 0.9, 0.3, "vib")
mel(b, 28.6, [(0, 64), (2, 62)], 0.9, 0.28, "vib")
b = P("tangga", 32.2, 35.0, -9.5)
for k in range(3):
    arp(b, 32.4 + k * 0.9, Am, 2.0, 0.45, 0.42, order=(0, 1, 2, 3, 2, 1), step=0.5)
padc(b, 32.3, 2.7, Am, 0.4, att=0.4, rel=0.6)
b = P("terang", 35.0, 41.4, -9.5)
padc(b, 35.0, 3.4, C, 0.45, warm=1000.0, att=0.3, rel=0.8)
padc(b, 38.2, 3.2, Gc, 0.45, warm=1000.0, att=0.5, rel=0.9)
mel(b, 35.3, [(0, 84), (0.5, 88), (1, 91)], 0.4, 0.5, "glock")
mel(b, 36.4, THEME_C, 0.8, 0.42, "vib")
mel(b, 38.4, [(0, 79), (1, 83), (2, 86)], 0.5, 0.4, "box")
b = P("haji", 41.4, 49.3, -11.5)
padc(b, 41.5, 2.6, F, 0.38, att=0.9, rel=1.0)
padc(b, 44.1, 2.6, Am, 0.38, att=0.9, rel=1.0)
padc(b, 46.7, 2.6, Em, 0.38, att=0.9, rel=1.0)
mel(b, 42.0, THEME_B, 0.9, 0.36, "box")
mel(b, 46.0, [(0, 79), (1, 76), (2, 72)], 0.9, 0.34, "box")
b = P("ayah", 49.3, 56.0, -12.0)
padc(b, 49.4, 3.4, C, 0.38, att=0.9, rel=1.0)
padc(b, 52.8, 3.2, Dm, 0.34, att=1.0, rel=1.2, warm=600.0)
mel(b, 51.8, [(0, 74), (1.6, 72), (3.2, 69)], 0.9, 0.3, "vib")
b = P("penutup", 56.0, 68.8, -10.5)
for t, d_, ch in [(56.1, 2.8, F), (58.9, 2.8, C), (61.7, 2.8, Gc), (64.5, 2.8, Am), (67.3, 1.6, C)]:
    padc(b, t, d_, ch, 0.48, warm=1000.0, att=0.4, rel=0.9)
mel(b, 56.4, THEME_A, 0.75, 0.46)
mel(b, 59.4, THEME_C, 0.8, 0.44, "vib")
mel(b, 64.8, [(0, 76), (0.5, 79), (1.0, 84), (2.0, 88)], 0.6, 0.46)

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
for a, e_, d_ in [(21.0, 32.0, -3.0), (49.3, 56.0, -3.0), (62.0, 68.5, -2.5)]:
    music *= dbg(d_ * np.clip(np.minimum(tq - a + 0.12, e_ + 0.25 - tq) / 0.12, 0, 1))[None, :]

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
bed(0.0, DUR, G.water_bed(DUR, rng(3), close=0.25), -29.0, 0.8, 1.2)
bed(0.0, 21.0, G.bird_chirps(21.0, rng(21), 0.45), -30.0, 0.6, 0.8)
bed(0.0, 21.0, G.breeze(21.0, rng(2), bright=800), -29.0, 0.6, 0.8)
bed(5.3, 10.8, G.babble(5.5, rng(31), 300, 1.1), -28.0, 0.3, 0.5)
bed(21.0, 49.0, G.breeze(28.0, rng(6), bright=450), -26.0, 1.5, 1.5)
bed(49.0, DUR, G.bird_chirps(DUR - 49.0, rng(23), 0.3), -31.0, 0.8, 1.0)
bed(51.4, DUR, G.crickets(DUR - 51.4, rng(9)), -34.0, 1.0, 1.0)

def horn(r, f=98.0, dur=2.2):
    n = ns(dur); tt_ = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * tt_) + 0.5 * np.sin(2 * np.pi * f * 2.01 * tt_) + 0.25 * np.sin(2 * np.pi * f * 3.02 * tt_)
    y *= np.minimum(1, tt_ / 0.25) * np.exp(-np.maximum(0, tt_ - 1.0) / 0.5)
    return lp(y, 700)

def clack(r):
    y = modal(0.25, [(420.0, 1.0, 0.05), (1100.0, 0.5, 0.03), (2300.0, 0.3, 0.015)], r)
    y += hp(r.standard_normal(len(y)), 1500) * np.exp(-tt(0.25) / 0.004) * 0.5
    return fades(y, 0.0004, 0.04)

def thud(r, f=130.0):
    y = modal(0.35, [(f, 1.0, 0.07), (f * 1.9, 0.4, 0.04)], r, glide=0.3, glide_tau=0.02)
    y += lp(r.standard_normal(len(y)), 900) * np.exp(-tt(0.35) / 0.02) * 0.5
    return fades(y, 0.001, 0.04)

ev("judul", 0.08, shimmer(1.3, 880, 1), -15.0)
for k, t in enumerate([1.8, 3.0, 5.3, 10.8, 15.8, 21.0, 32.3, 41.4, 49.3, 61.8]):
    ev("pindah adegan", t - 0.12, G.whoosh(0.5, rng(30 + k), peak=0.16, f_lo=300, f_hi=1600, tail=0.1), -22.0)
ev("lampu pagi", 2.5, shimmer(1.3, 1180, 2), -19.0)
ev("tawa", 5.4, G.babble(1.8, rng(33), 380, 1.3), -19.0, -0.2)
ev("tawa2", 7.9, G.babble(1.2, rng(34), 330, 1.2), -22.0, 0.2)
for k in range(8):
    ev("langkah", 11.0 + k * 0.33, G.stroll_step(rng(80 + k), 0.45), -24.0, 0.1 * (k % 4 - 1))
ev("pintu", 14.4, thud(rng(62), 170), -20.0)
ev("pintu2", 14.5, G.whoosh(0.5, rng(63), peak=0.1, f_lo=300, f_hi=1400, tail=0.1), -24.0)
ev("peluit kabut", 24.0, horn(rng(70)), -18.0, -0.3)
ev("peluit kabut2", 28.0, horn(rng(71), 92.0, 2.4), -19.0, 0.3)
ev("kabut dingin", 22.0, shimmer(2.0, 660, 4, rise=False), -25.0)
for k in range(10):
    ev("langkah tangga", 32.55 + k * 0.215, G.stroll_step(rng(120 + k), 0.6), -21.0, 0.1 * (k % 4 - 1))
ev("lampu klik", 35.25, clack(rng(90)), -17.0)
ev("lampu nyala", 35.35, shimmer(1.8, 1320, 5), -17.0)
ev("lampu putar", 36.2, G.whoosh(1.6, rng(91), peak=0.1, f_lo=150, f_hi=700, tail=0.4), -24.0)
ev("perahu muncul", 39.4, shimmer(1.6, 990, 6), -22.0)
ev("lega", 41.8, I.glock(m(86), 0.5, R, 1.4) + I.glock(m(91), 0.4, R, 1.4), -22.0)
ev("kayu dermaga", 42.0, thud(rng(130), 100), -27.0)
ev("senyum", 49.9, shimmer(1.4, 1480, 7), -22.0)
ev("lampu malam", 55.9, clack(rng(92)), -19.0)
ev("lampu malam2", 56.0, shimmer(2.0, 1180, 8), -19.0)
ev("penutup kilau", 61.9, shimmer(2.4, 990, 9), -20.0)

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
