// "Jam Dinding Telat Sejam": linimasa gambar. Waktu (detik) mengikuti voice/parts.json dan words.json.
export const FPS = 30;
export const SECONDS = 59.605;
export const TOTAL = 1788;

export type V3 = [number, number, number];
export type LightName = "sore" | "senja" | "kenang" | "mistis";
export type Cam = { p: V3; l: V3; fov: number };
export type Shot = {
  id: string; t: number; a: Cam; b?: Cam; light: LightName;
  sun?: V3; disc?: boolean; blur?: number; focus?: V3;
};

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
const NB: V3 = [-0.45, 0.5, -0.74]; // matahari dari balik rumah, untuk adegan di jalan
export const CA: V3 = [-0.45, 1.74, -2.58]; // jam lama
export const CB: V3 = [0.05, 1.74, -2.58];  // jam baru

export const SHOTS: Shot[] = [
  { id: "desa", t: 0, a: c([2.4, 2.5, 10.6], [0, 1.75, -1.2], 42), b: c([1.2, 2.2, 7.4], [-0.1, 1.9, -1.8], 41), light: "sore" },
  { id: "jam", t: 1.4, a: c([-0.3, 1.75, 0.5], CA, 30), b: c([-0.38, 1.76, -0.35], CA, 30), light: "sore", blur: 8 },
  { id: "larang", t: 3.86, a: c([0.9, 1.6, 1.5], [0.1, 1.7, -1.9], 40), b: c([0.8, 1.6, 1.1], [0.1, 1.75, -1.9], 38), light: "sore", blur: 9 },
  { id: "kondangan", t: 7.72, a: c([-1.2, 1.5, 4.0], [0.4, 1.3, 7.3], 38), b: c([-0.6, 1.5, 4.6], [0.4, 1.3, 7.3], 36), light: "sore", sun: NB, blur: 6 },
  { id: "sarapan", t: 12.68, a: c([-1.0, 1.45, 2.4], [-2.2, 1.1, -0.45], 38), b: c([-1.4, 1.35, 1.9], [-2.2, 1.1, -0.45], 37), light: "sore", blur: 9 },
  { id: "pukul7", t: 17.32, a: c([-0.3, 1.75, -0.2], CA, 28), b: c([-0.4, 1.76, -0.9], CA, 28), light: "sore", blur: 8 },
  { id: "bisik", t: 19.6, a: c([-0.3, 1.55, 0.6], [-1.2, 1.5, -1.7], 34), b: c([-0.5, 1.55, 0.2], [-1.2, 1.5, -1.7], 34), light: "sore", blur: 10 },
  { id: "keluh", t: 23.72, a: c([1.3, 1.5, 1.4], [0.15, 1.55, -2.0], 40), b: c([1.1, 1.5, 1.0], [0.1, 1.6, -2.0], 38), light: "sore", blur: 9 },
  { id: "tidak", t: 26.36, a: c([1.0, 1.55, 1.4], [0.1, 1.6, -1.8], 40), b: c([0.9, 1.55, 1.0], [0.1, 1.65, -1.8], 38), light: "sore", blur: 10 },
  { id: "malam", t: 28.93, a: c([1.4, 1.5, 1.0], [0.1, 1.6, -2.2], 40), b: c([1.2, 1.55, 0.6], [0.1, 1.68, -2.3], 38), light: "mistis", blur: 8 },
  { id: "panik", t: 32.87, a: c([1.4, 1.6, 1.8], [0.4, 1.65, -1.9], 40), b: c([1.0, 1.6, 1.4], [0.2, 1.7, -1.9], 38), light: "sore", blur: 8 },
  { id: "mundur", t: 34.8, a: c([0.9, 1.65, 0.6], [0.0, 1.7, -2.5], 36), b: c([0.7, 1.7, 0.2], [-0.05, 1.72, -2.5], 34), light: "sore", blur: 10 },
  { id: "dina", t: 38.3, a: c([0.9, 1.65, 1.0], [0.2, 1.65, -1.9], 34), b: c([0.8, 1.62, 0.6], [0.25, 1.62, -1.9], 33), light: "sore", blur: 12 },
  { id: "kota", t: 45.1, a: c([1.0, 1.65, 2.2], [0.4, 1.55, -1.9], 42), b: c([0.8, 1.6, 1.8], [0.35, 1.55, -1.9], 40), light: "kenang", blur: 9 },
  { id: "jambaru", t: 49.5, a: c([1.5, 1.5, 1.4], [0.3, 1.65, -2.1], 40), b: c([1.3, 1.55, 1.0], [0.3, 1.7, -2.3], 38), light: "sore", blur: 8 },
  { id: "satukami", t: 54.6, a: c([-0.2, 1.74, 0.2], [-0.2, 1.74, -2.6], 26), b: c([-0.2, 1.74, -0.5], [-0.2, 1.74, -2.6], 26), light: "senja", blur: 8 },
  { id: "kakak", t: 56.8, a: c([0.0, 1.65, -0.2], [-0.2, 1.72, -2.6], 30), b: c([0.35, 1.8, 2.9], [-0.05, 1.55, -2.2], 42), light: "senja" },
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

/** sentakan kamera (detik, kekuatan meter) */
const KICKS: [number, number][] = [[33.0, 0.015], [23.9, 0.01]];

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

/** menit yang ditunjuk jam lama, dihitung sejak pukul 7.00 (maju 60 saat Bapak memajukan, mundur saat Ibu mengembalikan) */
export const clockAMinutes = (t: number) =>
  t * 0.12 + 60 * span(t, 30.0, 32.2) - 60 * span(t, 35.0, 37.2) + (t > 35 && t < 37.4 ? 2.5 * Math.sin(t * 38) : 0);
/** jam baru: waktu sebenarnya, satu jam di depan jam lama */
export const clockBMinutes = (t: number) => 60 + t * 0.12;
