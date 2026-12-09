# Campuran suara "Nenek Itu Menyirami Batu Setiap Pagi": suara asli + musik orisinal sintesis + efek sintesis.
# Jalankan: python3 audio/batu.py
import os
import numpy as np
from scipy import ndimage, signal
from dsp import (SR, ns, tt, st, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, make_ir, convolve_st,
                 integrated, momentary_max, true_peak, read_wav, write_wav, modal, phase)
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DUR = 2200 / 30
N = ns(DUR)
R = rng(17)
m = I.m2f

# ================================================================ suara
x, sr = read_wav(os.path.join(os.environ.get("VOICE_DIR", os.path.join(ROOT, "voice")), "voice.wav"))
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



def P(name, a, e, lu):
    return part(name, a, e, lu)
# 1. pembuka: subuh, tenang, sedikit janggal
b = P("pembuka", 0.0, 8.6, -10.5)
padc(b, 0.0, 4.4, D, 0.42, att=1.0, rel=1.2)
padc(b, 4.2, 4.6, Bm, 0.4, att=0.8, rel=1.0)
mel(b, 0.9, THEME_C, 0.9, 0.38, "vib")
mel(b, 5.2, [(0, 74), (1.4, 71), (2.8, 69)], 0.9, 0.34, "vib")
# 2. tepi sungai: hangat, mengalir
b = P("sungai", 8.6, 19.8, -10.5)
for i, ch in enumerate([G_, D, A, D, Bm]):
    t = 8.8 + i * 2.3
    padc(b, t, 2.4, ch, 0.38)
    arp(b, t, ch, 3, 0.77, 0.34, step=0.5)
mel(b, 10.9, THEME_A, 0.7, 0.42)
mel(b, 16.2, [(0, 78), (0.7, 76), (1.4, 74), (2.8, 71)], 0.8, 0.4, "vib")
# 3. anak-anak dan Pak Lurah: jenaka, agak sinis
b = P("ejekan", 19.8, 34.2, -11.0)
for i, ch in enumerate([G_, A, D, G_, A, D]):
    t = 20.0 + i * 2.35
    padc(b, t, 2.4, ch, 0.34)
    arp(b, t, ch, 3, 0.78, 0.36, step=0.5, order=(0, 2, 1, 3, 2, 1, 3, 2))
mel(b, 21.6, [(0, 81), (0.5, 79), (1, 78), (2, 81)], 0.6, 0.4, "glock")
mel(b, 27.0, [(0, 74), (1, 73), (2, 71), (3, 74)], 0.75, 0.38, "vib")
mel(b, 31.0, [(0, 78), (1.0, 76), (2.0, 74)], 0.9, 0.38, "vib")
# 4. pulang dan mengikuti: ingin tahu
b = P("ikut", 34.2, 41.6, -11.0)
padc(b, 34.3, 3.6, Em, 0.38, att=0.7, rel=0.9)
padc(b, 37.8, 3.8, Bm, 0.38, att=0.6, rel=0.8)
mel(b, 35.0, [(0, 71), (1.0, 74), (2.0, 76), (3.4, 74)], 0.8, 0.34, "vib")
for k, n in enumerate([59, 62, 66, 62]):
    place(b, pan(I.pluck(m(n + 12), 0.32, R, 0.4, 0.6), -0.2 + 0.4 * (k % 2)), 39.3 + k * 0.5)
# 5. huruf muncul: takjub, lalu hangat
b = P("huruf", 41.6, 50.6, -10.0)
padc(b, 41.7, 3.2, G_, 0.34, att=0.9, rel=0.8)
padc(b, 44.5, 3.0, D, 0.46, warm=1000.0, att=0.4, rel=1.0)
padc(b, 47.4, 3.6, A, 0.44, warm=1000.0, att=0.5, rel=1.2)
mel(b, 44.7, [(0, 74), (0.5, 78), (1.0, 81), (1.8, 86)], 0.62, 0.5)
mel(b, 47.9, [(0, 83), (1.5, 81)], 0.9, 0.42, "vib")
# 6. Nenek bercerita: haru, jarang
b = P("nenek", 50.6, 59.0, -11.5)
padc(b, 50.7, 4.2, Bm, 0.32, att=0.9, rel=1.0)
padc(b, 54.9, 4.2, Em, 0.32, att=0.9, rel=1.0)
mel(b, 52.0, [(0, 71), (1.4, 74), (2.8, 78)], 0.9, 0.34, "vib")
mel(b, 56.4, [(0, 76), (1.5, 74), (3.0, 71)], 0.95, 0.32, "vib")
# 7. penutup: tema penuh, lalu hening
b = P("penutup", 59.0, 73.33, -10.5)
for t, d, ch in [(59.1, 2.6, D), (61.7, 2.4, G_), (64.0, 2.6, D), (66.7, 2.4, A), (69.2, 4.0, D)]:
    padc(b, t, d, ch, 0.5, warm=1000.0, att=0.3, rel=0.9)
mel(b, 59.9, [(0, 81), (0.7, 79), (1.5, 78), (2.6, 74)], 0.72, 0.5)
mel(b, 64.4, THEME_A, 0.7, 0.46)
mel(b, 68.0, [(0, 74), (0.5, 78), (1.0, 81), (1.8, 86)], 0.9, 0.46)
mel(b, 70.6, [(0, 78), (1.2, 74), (2.4, 71)], 0.9, 0.4, "vib")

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
for a, e, d in [(50.9, 54.9, -5.0), (55.1, 58.0, -4.0), (62.0, 63.0, -2.0)]:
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




def crow(dur, seed):
    """kokok ayam jantan: nada naik cepat, tahan, lalu meluncur turun, dengan rasa serak"""
    r = rng(seed)
    n = ns(dur)
    t = np.arange(n) / SR
    u = t / dur
    f = 480 + 520 * np.clip(u / 0.12, 0, 1) ** 0.7 - 120 * np.clip((u - 0.35) / 0.65, 0, 1) ** 1.3
    f = f * (1 + 0.018 * np.sin(2 * np.pi * 7 * t) + 0.01 * smooth_noise(n, r, 40))
    y = sum(np.sin(phase(f * k)) / k ** 0.8 for k in range(1, 9))
    y = y * (1 + 0.5 * smooth_noise(n, r, 120))
    y = bp(y + 0.25 * r.standard_normal(n), 500, 4200, 2)
    env = np.clip(u / 0.04, 0, 1) * np.clip((1 - u) / 0.25, 0, 1) ** 1.4 * (0.85 + 0.15 * np.sin(2 * np.pi * 3.2 * t))
    return fades(y * env, 0.005, 0.1)


def brook(dur, seed):
    r = rng(seed)
    n = ns(dur)
    y = bp(r.standard_normal(n), 500, 3200, 2) * (0.6 + 0.4 * smooth_noise(n, r, 22))
    y += 0.5 * bp(r.standard_normal(n), 150, 700, 2) * (0.6 + 0.4 * smooth_noise(n, r, 9))
    return y


def trickle(dur, seed):
    r = rng(seed)
    n = ns(dur)
    y = G.bubbles(dur, r, 120.0, 700, 3200, tau=(0.006, 0.022))[:n]
    y = y / (np.std(y) + 1e-9)
    return fades(y * 0.7 + 0.4 * bp(colored(n, r, 0.3), 1200, 6000, 2), 0.1, 0.15)

# suasana: subuh berkicau, sungai mengalir, siang di jalan
bed(0.0, 10.0, G.breeze(10.0, rng(2), bright=500), -29.0)
bed(0.4, 9.4, G.bird_chirps(9.0, rng(21), 0.4), -30.0, 0.5, 1.0)
bed(8.0, 34.5, brook(26.5, 31), -29.0, 1.5, 1.5)
bed(19.4, 34.6, G.bird_chirps(15.2, rng(22), 0.5), -32.0, 1.0, 1.0)
bed(34.0, 73.3, brook(39.3, 32), -28.0, 1.5, 2.5)
bed(34.6, 44.0, G.bird_chirps(9.4, rng(23), 0.4), -31.0, 1.0, 1.0)
bed(58.5, 73.3, G.bird_chirps(14.8, rng(24), 0.7), -28.0, 1.5, 2.5)

ev("judul", 0.08, shimmer(1.3, 880, 1), -16.0)
# pembuka
ev("menuang", 0.4, trickle(2.6, 40), -23.0, -0.1)
ev("timba", 3.5, thud(rng(41), 150), -27.0)
ev("kokok", 6.95, crow(1.5, 42), -17.0, 0.15)
# berpindah
for k, t in enumerate([3.2, 5.6, 8.4, 19.7, 25.1, 29.8, 34.0, 37.5, 39.2, 41.4]):
    ev("pindah adegan", t - 0.1, G.whoosh(0.45, rng(50 + k), peak=0.14, f_lo=300, f_hi=1500, tail=0.1), -25.0)
# menuang pelan (sungai)
ev("tuang pelan", 13.6, trickle(5.8, 43), -22.0, -0.1)
ev("tuang lagi", 31.9, trickle(2.5, 44), -23.0, -0.1)
# tawa anak
ev("tawa anak", 20.3, shimmer(1.2, 1480, 14), -22.0, -0.2)
ev("tawa Joko", 24.3, shimmer(0.9, 1240, 15), -23.0, 0.2)
ev("langkah Lurah", 25.3, G.stroll_step(rng(81), 0.5), -25.0)
ev("langkah Lurah 2", 25.7, G.stroll_step(rng(82), 0.5), -25.0)
# pulang dan mengikuti
for k in range(5):
    ev("langkah Bagas", 35.0 + k * 0.42, G.stroll_step(rng(90 + k), 0.45), -24.0, 0.1 * (k % 3 - 1))
for k in range(6):
    ev("langkah ikut", 39.45 + k * 0.36, G.stroll_step(rng(100 + k), 0.4), -25.0, 0.1 * (k % 3 - 1))
# air menuruni batu, huruf muncul
ev("air menuruni batu", 41.6, trickle(5.5, 45), -21.0, -0.05)
ev("huruf muncul", 44.65, shimmer(2.6, 880, 12), -15.0)
ev("dentang huruf", 44.75, glass_tink(rng(112), 2350), -17.0)
ev("kilau nama", 47.7, shimmer(2.2, 1180, 16), -19.0)
ev("bisik", 53.9, whisper(0.7, 61), -26.0, 0.1)
ev("nama memudar", 56.9, G.whoosh(0.9, rng(62), peak=0.3, f_lo=300, f_hi=1200, tail=0.3), -28.0)
ev("nama kembali", 58.7, shimmer(2.0, 990, 17), -19.0)
ev("menuang berdua", 64.4, trickle(7.0, 46), -22.0, -0.1)
ev("penutup kilau", 67.2, shimmer(3.0, 880, 19), -19.0)
ev("dentang akhir", 69.8, glass_tink(rng(113), 2100), -22.0)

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
