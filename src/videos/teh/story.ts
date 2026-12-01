// "Dua Gelas Teh": linimasa gambar. Semua waktu dalam detik mengikuti rekaman (voice/words.json).
export const FPS = 30;
export const SECONDS = 67.864;
export const TOTAL = 2036;

export type V3 = [number, number, number];
export type LightName = "sore" | "senja" | "kenang" | "mistis";
export type Cam = { p: V3; l: V3; fov: number };
export type Shot = {
  id: string; t: number; a: Cam; b?: Cam; light: LightName;
  /** arah menuju matahari (dunia) */
  sun?: V3; disc?: boolean;
  /** blur latar (0 = tajam); fokus default = titik pandang kamera */
  blur?: number; focus?: V3;
};

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
const NB: V3 = [-0.45, 0.5, -0.74];      // matahari dari sisi halaman, untuk adegan di balik pagar
const BACK: V3 = [-0.1, 0.19, 0.98];    // matahari di depan kamera saat memandang ke jalan

export const SHOTS: Shot[] = [
  // 1. Pembuka: kursi
  { id: "desa", t: 0, a: c([2.4, 2.5, 10.6], [0, 1.75, -1.2], 42), b: c([1.4, 2.05, 8.0], [-0.1, 1.5, -1.2], 41), light: "sore" },
  { id: "kursi", t: 1.62, a: c([0.9, 1.6, 4.0], [-0.12, 1.0, -0.55], 36), b: c([0.35, 1.45, 2.85], [-0.25, 0.92, -0.55], 36), light: "sore", blur: 7 },
  { id: "larang", t: 4.06, a: c([-1.5, 0.82, 1.3], [-0.3, 0.9, -0.55], 36), b: c([-1.15, 0.9, 1.4], [-0.3, 0.9, -0.55], 36), light: "sore", blur: 12 },
  { id: "kenapa", t: 5.7, a: c([-0.28, 1.5, 1.45], [-0.3, 1.0, -0.6], 36), b: c([-0.28, 1.42, 1.15], [-0.3, 1.0, -0.6], 36), light: "sore", blur: 13 },
  // 2. Kursi kosong menghadap jalan
  { id: "kosong", t: 7.05, a: c([-2.35, 1.45, 0.75], [-0.18, 0.88, -0.55], 38), b: c([-1.85, 1.35, 1.35], [-0.22, 0.9, -0.55], 38), light: "sore", blur: 9 },
  { id: "jalan", t: 10.36, a: c([-0.45, 2.1, -2.45], [-0.2, 1.25, 2.2], 52), b: c([-0.4, 2.05, -2.35], [-0.2, 1.3, 2.8], 51), light: "senja", sun: BACK, disc: true },
  { id: "tunggu", t: 11.84, a: c([-0.4, 2.05, -2.35], [-0.2, 1.3, 2.8], 51), b: c([-0.35, 1.9, -2.1], [-0.2, 1.3, 5.0], 47), light: "senja", sun: BACK, disc: true, blur: 6, focus: [-0.3, 1.1, -0.6] },
  // 3. Tetangga berbisik
  { id: "bisik", t: 14.22, a: c([0.8, 1.55, 0.9], [1.75, 1.2, 5.1], 36), b: c([1.15, 1.5, 1.7], [1.78, 1.28, 5.1], 36), light: "sore", sun: NB, blur: 7 },
  { id: "keramatA", t: 16.5, a: c([1.2, 1.5, 2.75], [1.45, 1.38, 5.1], 30), b: c([1.25, 1.48, 3.05], [1.45, 1.38, 5.1], 30), light: "sore", sun: NB, blur: 10 },
  { id: "keramat", t: 17.4, a: c([-0.3, 0.55, 2.3], [-0.3, 1.0, -0.55], 38), b: c([-0.3, 0.62, 1.75], [-0.3, 1.0, -0.55], 38), light: "mistis", blur: 9 },
  { id: "anehB", t: 18.9, a: c([2.8, 1.5, 2.3], [2.18, 1.4, 5.15], 31), b: c([2.68, 1.5, 2.6], [2.18, 1.4, 5.15], 31), light: "sore", sun: NB, blur: 10 },
  { id: "lap", t: 19.86, a: c([0.75, 1.55, 3.15], [-0.08, 1.1, -0.4], 36), b: c([0.45, 1.5, 2.5], [-0.12, 1.1, -0.4], 36), light: "sore", blur: 8 },
  // 4. Anak kecil
  { id: "datang", t: 21.55, a: c([-0.5, 1.4, 4.35], [-1.0, 0.82, 0], 42), b: c([-0.35, 1.3, 3.7], [-0.7, 0.82, -0.1], 42), light: "sore", blur: 5 },
  { id: "duduk", t: 23.62, a: c([0.55, 1.4, 2.65], [-0.37, 1.04, -0.4], 38), b: c([0.25, 1.28, 1.9], [-0.3, 0.99, -0.4], 37), light: "sore", blur: 9 },
  { id: "senyum", t: 25.45, a: c([0.12, 1.66, 2.55], [0.36, 1.52, -0.3], 31), b: c([0.16, 1.66, 2.15], [0.36, 1.53, -0.3], 31), light: "sore", blur: 13 },
  { id: "tarik", t: 26.98, a: c([0.2, 1.52, 3.45], [0.18, 1.13, -0.2], 40), b: c([0.28, 1.5, 3.1], [0.2, 1.12, -0.2], 40), light: "sore", blur: 7 },
  // 5. Teh
  { id: "seduh", t: 29.22, a: c([1.85, 1.75, 3.9], [0.4, 1.12, -0.7], 37), b: c([1.3, 1.6, 2.9], [0.45, 1.12, -0.7], 37), light: "sore", blur: 7, focus: [0.7, 1.4, -0.95] },
  { id: "tuang", t: 30.7, a: c([0.46, 1.4, 0.95], [0.5, 1.07, -0.5], 34), b: c([0.5, 1.36, 0.8], [0.49, 1.03, -0.5], 34), light: "sore", blur: 11, focus: [0.49, 0.95, -0.45] },
  { id: "duagelas", t: 32.3, a: c([0.5, 1.28, 0.55], [0.49, 0.96, -0.48], 34), b: c([0.5, 1.24, 0.72], [0.49, 0.95, -0.48], 34), light: "sore", blur: 13, focus: [0.49, 0.94, -0.45] },
  { id: "milikIbu", t: 33.42, a: c([0.92, 1.55, 1.9], [1.09, 1.24, -0.4], 34), b: c([0.97, 1.52, 1.6], [1.1, 1.26, -0.4], 34), light: "sore", blur: 11 },
  { id: "letak", t: 34.9, a: c([0.7, 1.65, 1.8], [0.07, 1.1, -0.55], 40), b: c([0.4, 1.55, 1.55], [0.0, 1.08, -0.55], 40), light: "sore", blur: 11, focus: [0.28, 0.93, -0.48] },
  // 6. Tetangga curiga
  { id: "curiga", t: 37.62, a: c([1.45, 1.65, 1.4], [1.78, 1.28, 5.1], 36), b: c([1.6, 1.5, 2.45], [1.78, 1.33, 5.1], 34), light: "sore", sun: NB, blur: 8 },
  { id: "kata", t: 39.6, a: c([1.8, 1.5, 2.35], [1.81, 1.36, 5.14], 37), b: c([1.8, 1.5, 2.65], [1.81, 1.36, 5.14], 37), light: "sore", sun: NB, blur: 10 },
  { id: "bicara", t: 40.82, a: c([-1.85, 1.58, 3.2], [0.45, 1.1, -0.5], 41), b: c([-1.5, 1.55, 3.05], [0.48, 1.1, -0.5], 40), light: "sore", blur: 7 },
  { id: "sendiri", t: 42.56, a: c([0.35, 1.75, 5.9], [0.4, 1.15, -0.6], 34), b: c([0.3, 2.15, 9.2], [0.35, 1.3, -0.8], 34), light: "senja" },
  // 7. Kenangan
  { id: "dulu", t: 45.55, a: c([0.7, 1.55, 2.9], [-0.15, 1.05, -0.55], 36), b: c([0.25, 1.5, 2.35], [-0.25, 1.08, -0.55], 36), light: "kenang", blur: 8 },
  { id: "ayah", t: 47.4, a: c([-1.15, 1.5, 1.65], [-0.3, 1.27, -0.45], 34), b: c([-0.8, 1.52, 1.5], [-0.3, 1.3, -0.45], 33), light: "kenang", blur: 12 },
  { id: "tawa", t: 49.38, a: c([-1.95, 1.62, 3.55], [0.45, 1.07, -0.55], 43), b: c([-1.35, 1.62, 3.95], [0.47, 1.1, -0.55], 43), light: "kenang", blur: 6 },
  // 8. Penutup
  { id: "ternyata", t: 52.6, a: c([-1.25, 1.45, 2.1], [-0.18, 0.95, -0.55], 36), b: c([-0.8, 1.38, 1.65], [-0.25, 0.97, -0.55], 36), light: "senja", blur: 10 },
  { id: "tempat", t: 55.4, a: c([-0.15, 1.5, 2.4], [-0.3, 1.18, -0.45], 34), b: c([-0.2, 1.5, 1.95], [-0.3, 1.22, -0.45], 34), light: "senja", blur: 11 },
  { id: "tehkedua", t: 57.05, a: c([0.7, 1.25, 0.8], [0.27, 0.96, -0.5], 33), b: c([0.55, 1.2, 0.65], [0.24, 0.97, -0.5], 33), light: "senja", blur: 13, focus: [0.26, 0.95, -0.46] },
  { id: "cara", t: 58.28, a: c([-0.15, 1.5, 1.85], [0.87, 1.22, -0.45], 36), b: c([0.12, 1.5, 1.7], [0.92, 1.24, -0.45], 35), light: "senja", blur: 10, focus: [1.12, 1.5, -0.38] },
  { id: "selama", t: 60.84, a: c([0.45, 1.6, 4.0], [0.42, 1.14, -0.55], 42), b: c([0.45, 1.6, 4.3], [0.4, 1.15, -0.55], 42), light: "senja", blur: 5 },
  { id: "pergi", t: 62.9, a: c([0.45, 1.6, 4.3], [0.4, 1.15, -0.55], 42), b: c([1.6, 2.55, 10.4], [0.1, 1.6, -1.2], 40), light: "senja" },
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
/** 0 sebelum a, 1 sesudah b, halus di antaranya */
export const span = (t: number, a: number, b: number) => smooth((t - a) / (b - a));

/** sentakan kamera (detik, kekuatan meter) */
const KICKS: [number, number][] = [[5.74, 0.02], [17.95, 0.015], [24.2, 0.018], [35.4, 0.006]];

export const camAt = (t: number): Cam => {
  const { s, end } = shotAt(t);
  const b = s.b ?? s.a, u = clamp01((t - s.t) / Math.max(0.1, end - s.t));
  // meluncur: halus di awal dan akhir, tetap bergerak pelan
  const k = 0.35 * u + 0.65 * smooth(u);
  const k2 = s.id === "pergi" ? smooth(clamp01((t - 63.4) / 3.8)) : k;
  const p = lerp3(s.a.p, b.p, k2), l = lerp3(s.a.l, b.l, k2);
  p[0] += 0.006 * Math.sin(t * 1.3); p[1] += 0.004 * Math.sin(t * 1.9 + 1);
  for (const [tk, amp] of KICKS) {
    const d = t - tk;
    if (d >= 0 && d < 0.26) { const e = amp * (1 - d / 0.26) ** 2; p[0] += e * Math.sin(d * 95); p[1] += e * Math.cos(d * 80); }
  }
  return { p, l, fov: lerp(s.a.fov, b.fov, k2) };
};
