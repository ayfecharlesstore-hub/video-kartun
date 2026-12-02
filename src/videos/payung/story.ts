// "Payung Hijau Tak Pernah Basah": linimasa gambar. Waktu (detik) mengikuti voice/words.json (61,15 dtk).
export const FPS = 30;
export const SECONDS = 61.153;
export const TOTAL = 1835;

export type V3 = [number, number, number];
export type LightName = "mendung" | "hujan" | "dapur" | "senja";
export type Cam = { p: V3; l: V3; fov: number };
export type Shot = {
  id: string; t: number; a: Cam; b?: Cam; light: LightName;
  sun?: V3; disc?: boolean; blur?: number; focus?: V3;
};

/** pusat tiap lokasi di dunia: pasar, dapur rumah, halte */
export const OXP = 0, OXD = 60, OXH = 120;

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
const D = OXD, H = OXH;
const KS: V3 = [0.45, 0.55, 0.8]; // cahaya dapur: dari depan atas

export const SHOTS: Shot[] = [
  { id: "nenek", t: 0, a: c([0.5, 1.5, 2.6], [0.1, 1.35, -1.8], 36), b: c([0.45, 1.5, 1.9], [0.1, 1.38, -1.8], 35), light: "mendung", blur: 8 },
  { id: "payung", t: 2.86, a: c([0.75, 1.4, 0.9], [0.4, 1.3, -1.8], 28), b: c([0.7, 1.45, 0.4], [0.4, 1.4, -1.8], 27), light: "mendung", blur: 9 },
  { id: "pasar", t: 6.06, a: c([1.8, 2.4, 6.8], [0, 1.4, -3], 42), b: c([1.0, 2.0, 5.2], [-0.2, 1.4, -3], 41), light: "hujan", blur: 6 },
  { id: "tini", t: 8.48, a: c([-1.2, 1.5, 1.6], [-1.9, 1.45, -3.3], 36), b: c([-1.35, 1.5, 1.2], [-1.9, 1.5, -3.3], 35), light: "hujan", blur: 9 },
  { id: "lari", t: 12.92, a: c([-2.3, 1.4, 2.4], [-1.9, 1.25, -1.6], 40), b: c([2.6, 1.4, 2.4], [3.0, 1.25, -1.6], 40), light: "hujan", blur: 8 },
  { id: "anto", t: 16.78, a: c([2.9, 1.55, 2.0], [2.7, 1.5, -2.3], 40), b: c([2.8, 1.55, 1.6], [2.7, 1.5, -2.3], 38), light: "hujan", blur: 9 },
  { id: "malam", t: 21.19, a: c([D + 1.1, 1.4, 2.3], [D - 0.35, 1.3, -1.1], 38), b: c([D + 0.9, 1.4, 1.9], [D - 0.35, 1.3, -1.1], 36), light: "dapur", sun: KS, blur: 9 },
  { id: "rusak", t: 25.41, a: c([D + 0.0, 1.3, 0.9], [D - 0.7, 1.3, -1.2], 27), b: c([D - 0.2, 1.3, 0.6], [D - 0.7, 1.32, -1.2], 26), light: "dapur", sun: KS, blur: 10 },
  { id: "foto", t: 28.17, a: c([D + 0.8, 1.5, 1.3], [D + 1.55, 1.55, -2.7], 36), b: c([D + 1.0, 1.55, 0.6], [D + 1.55, 1.6, -2.7], 33), light: "dapur", sun: KS, blur: 8 },
  { id: "pesan", t: 30.37, a: c([D + 0.9, 1.6, -0.9], [D + 1.25, 1.65, -2.95], 26), b: c([D + 1.05, 1.62, -1.4], [D + 1.25, 1.66, -2.95], 25), light: "dapur", sun: KS, blur: 8 },
  { id: "ibu", t: 34.7, a: c([D + 3.0, 1.5, 1.2], [D + 2.75, 1.4, -2.4], 34), b: c([D + 3.0, 1.5, 0.8], [D + 2.75, 1.4, -2.4], 32), light: "dapur", sun: KS, blur: 9 },
  { id: "basah", t: 37.45, a: c([D - 1.3, 1.45, 1.4], [D - 1.6, 1.45, -2.5], 34), b: c([D - 1.4, 1.45, 0.9], [D - 1.6, 1.5, -2.5], 31), light: "dapur", sun: KS, blur: 10 },
  { id: "halte", t: 40.95, a: c([H + 0.6, 2.0, 7.8], [H, 1.4, -0.6], 42), b: c([H + 0.3, 1.8, 6.4], [H, 1.4, -0.6], 40), light: "hujan", blur: 6 },
  { id: "sendiri", t: 43.6, a: c([H + 0.4, 1.5, 2.3], [H - 0.1, 1.35, -0.5], 34), b: c([H + 0.35, 1.5, 1.6], [H - 0.15, 1.4, -0.5], 32), light: "hujan", blur: 9 },
  { id: "lari2", t: 46.55, a: c([H - 0.6, 1.35, 2.6], [H - 0.7, 1.3, -0.4], 42), b: c([H - 0.5, 1.35, 2.3], [H - 0.6, 1.3, -0.4], 40), light: "hujan", blur: 8 },
  { id: "berdua", t: 48.37, a: c([H - 0.15, 1.1, 1.7], [H - 0.6, 1.15, -0.4], 36), b: c([H - 0.25, 1.15, 1.3], [H - 0.65, 1.2, -0.4], 34), light: "hujan", blur: 9 },
  { id: "tawa", t: 51.29, a: c([H - 0.15, 1.45, 1.3], [H - 0.5, 1.45, -0.5], 26), b: c([H - 0.2, 1.47, 1.0], [H - 0.5, 1.47, -0.5], 25), light: "hujan", blur: 10 },
  { id: "klik", t: 54.17, a: c([H - 0.3, 1.45, 2.5], [H - 0.5, 1.5, -0.5], 34), b: c([H - 0.35, 1.6, 3.1], [H - 0.5, 1.55, -0.5], 34), light: "senja", blur: 8 },
  { id: "pulang", t: 56.9, a: c([H - 0.4, 1.5, 4.2], [H - 0.9, 1.5, -0.4], 36), b: c([H + 0.6, 1.7, 6.2], [H + 0.9, 1.5, -0.4], 38), light: "senja", blur: 7 },
];

export const shotAt = (t: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++;
  return { s: SHOTS[i], end: SHOTS[i + 1]?.t ?? SECONDS };
};
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const span = (t: number, a: number, b: number) => smooth((t - a) / (b - a));

/** sentakan kamera (detik, kekuatan meter): Klik, payung terbuka */
const KICKS: [number, number][] = [[54.9, 0.014]];

export const camAt = (t: number): Cam => {
  const { s, end } = shotAt(t);
  const b = s.b ?? s.a, u = clamp01((t - s.t) / Math.max(0.1, end - s.t));
  const k = 0.35 * u + 0.65 * smooth(u);
  const p = lerp3(s.a.p, b.p, k), l = lerp3(s.a.l, b.l, k);
  p[0] += 0.006 * Math.sin(t * 1.3); p[1] += 0.004 * Math.sin(t * 1.9 + 1);
  for (const [tk, amp] of KICKS) {
    const d = t - tk;
    if (d >= 0 && d < 0.26) { const e = amp * (1 - d / 0.26) ** 2; p[0] += e * Math.sin(d * 95); p[1] += e * Math.cos(d * 80); }
  }
  return { p, l, fov: lerp(s.a.fov, b.fov, k) };
};

/** kekuatan hujan di layar (0..1) */
export const rainAt = (t: number) =>
  span(t, 5.9, 7.4) * (1 - span(t, 20.6, 21.2)) + span(t, 40.6, 41.2) * (1 - 0.45 * span(t, 54.8, 56.5));
