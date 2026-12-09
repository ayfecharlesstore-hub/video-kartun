// "Anak Itu Menabung di Pohon Kelapa": linimasa gambar. Waktu (detik) mengikuti voice/words.json (72,24 dtk, ElevenLabs).
export const FPS = 30;
export const TOTAL = 2168;
export const SECONDS = TOTAL / FPS;

export type V3 = [number, number, number];
export type LightName = "siang" | "kelas" | "kenang" | "mendung" | "senja";
export type Cam = { p: V3; l: V3; fov: number };
export type Shot = {
  id: string; t: number; a: Cam; b?: Cam; light: LightName;
  sun?: V3; disc?: boolean; blur?: number; focus?: V3;
};

/** pusat tiap lokasi di dunia (jarak 200 m supaya bukit satu lokasi tidak masuk kamera lokasi lain) */
export const OXK = 0, OXS = 200, OXB = 400, OXD = 600, OXT = 800;
/** pohon kelapa celengan: pangkal batang dan lubang (menghadap +z) */
export const TREE: V3 = [0, 0, -1.5];
export const HOLE: V3 = [0.012, 0.95, -1.31];
/** linimasa langsung mengikuti rekaman (tanpa pemetaan) */
export const tm = (t: number) => t;

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
const S = OXS, B = OXB, D = OXD, T = OXT;
const SUN_SIANG: V3 = [0.45, 0.85, 0.55];
const SUN_SENJA: V3 = [-0.55, 0.2, -0.8]; // matahari rendah di belakang pohon, cahaya dari belakang
const SUN_JALAN: V3 = [-0.85, 0.22, -0.45];

export const SHOTS: Shot[] = [
  // ---- pembuka: kebun kelapa di pinggir sungai ----
  { id: "judul", t: 0, a: c([3.2, 2.5, 10.0], [0.2, 2.8, -3], 46), b: c([2.4, 2.1, 8.0], [0, 2.4, -3], 44), light: "siang", sun: SUN_SIANG, blur: 3 },
  { id: "pohon", t: 1.8, a: c([0.3, 1.3, 1.0], [0.01, 1.05, -1.3], 36), b: c([0.25, 1.2, 0.55], [0.01, 1.0, -1.3], 34), light: "siang", sun: SUN_SIANG, blur: 10, focus: HOLE },
  // ---- sekolah, lalu berlari ke kebun ----
  { id: "pulang", t: 5.45, a: c([S + 2.7, 1.75, 3.8], [S - 0.2, 1.2, -1.4], 44), b: c([S + 2.3, 1.65, 3.3], [S - 0.3, 1.2, -1.4], 43), light: "kelas", blur: 6 },
  { id: "lari", t: 6.95, a: c([9.8, 1.3, -5.2], [9.5, 0.95, -9.6], 40), light: "siang", sun: SUN_SIANG, blur: 6 },
  { id: "koin", t: 9.75, a: c([1.55, 1.35, 2.5], [0.2, 0.95, -1.2], 38), b: c([1.4, 1.32, 2.15], [0.2, 0.95, -1.2], 37), light: "siang", sun: SUN_SIANG, blur: 9 },
  { id: "lubang", t: 11.6, a: c([0.18, 1.02, 0.25], [0.01, 0.95, -1.3], 30), b: c([0.14, 1.0, 0.05], [0.01, 0.95, -1.3], 29), light: "siang", sun: SUN_SIANG, blur: 12, focus: HOLE },
  { id: "teman", t: 13.85, a: c([-0.45, 1.4, 5.1], [-0.5, 1.0, -0.4], 43), b: c([-0.45, 1.35, 4.7], [-0.5, 1.0, -0.4], 42), light: "siang", sun: SUN_SIANG, blur: 6 },
  { id: "ejek", t: 15.6, a: c([-1.15, 1.2, 3.6], [-1.2, 0.95, -0.45], 40), b: c([-1.15, 1.2, 3.3], [-1.2, 0.95, -0.45], 39), light: "siang", sun: SUN_SIANG, blur: 10 },
  // ---- ditegur Bu Guru ----
  { id: "guru", t: 17.7, a: c([S + 2.0, 1.55, 3.8], [S - 0.05, 1.25, -0.2], 40), b: c([S + 1.8, 1.5, 3.4], [S - 0.05, 1.25, -0.2], 39), light: "kelas", blur: 8 },
  { id: "tegur", t: 19.7, a: c([S - 0.1, 1.5, 2.1], [S + 0.45, 1.4, -0.5], 34), b: c([S - 0.1, 1.5, 1.85], [S + 0.45, 1.42, -0.5], 34), light: "kelas", blur: 11 },
  // ---- bengkel sepeda Pak Darto ----
  { id: "bengkel", t: 22.3, a: c([B + 0.2, 1.8, 9.6], [B + 0.1, 1.55, -1.2], 46), b: c([B + 0.2, 1.7, 8.6], [B + 0.1, 1.5, -1.2], 45), light: "siang", sun: SUN_SIANG, blur: 5 },
  { id: "darto", t: 24.7, a: c([B + 0.45, 1.4, 3.4], [B + 0.45, 1.15, -0.7], 40), b: c([B + 0.45, 1.4, 3.05], [B + 0.45, 1.15, -0.7], 40), light: "siang", sun: SUN_SIANG, blur: 9 },
  { id: "senyum", t: 27.35, a: c([B - 0.1, 1.0, 2.15], [B - 0.1, 0.92, -0.25], 34), b: c([B - 0.1, 1.0, 1.95], [B - 0.1, 0.93, -0.25], 34), light: "siang", sun: SUN_SIANG, blur: 12 },
  { id: "lari2", t: 28.85, a: c([B - 1.0, 1.3, 7.4], [B - 1.0, 0.9, 3.0], 40), light: "siang", sun: SUN_SIANG, blur: 6 },
  // ---- kenangan (kilas balik) ----
  { id: "dulu", t: 31.35, a: c([T + 1.2, 1.9, 5.4], [T - 0.1, 0.8, -0.6], 42), b: c([T + 1.0, 1.75, 4.6], [T - 0.1, 0.8, -0.6], 41), light: "kenang", sun: SUN_SIANG, blur: 5 },
  { id: "tanam", t: 33.2, a: c([T - 0.1, 1.0, 3.1], [T - 0.1, 0.6, -0.6], 40), b: c([T - 0.1, 0.98, 2.8], [T - 0.1, 0.6, -0.6], 40), light: "kenang", sun: SUN_SIANG, blur: 10 },
  { id: "sore", t: 34.65, a: c([1.8, 1.55, 3.9], [0.25, 1.2, -1.2], 40), b: c([1.6, 1.5, 3.5], [0.25, 1.2, -1.2], 40), light: "kenang", sun: SUN_SIANG, blur: 7 },
  { id: "selip", t: 36.95, a: c([0.55, 1.35, 2.6], [0.38, 1.05, -1.2], 38), b: c([0.55, 1.33, 2.3], [0.38, 1.03, -1.2], 37), light: "kenang", sun: SUN_SIANG, blur: 10 },
  { id: "temu", t: 39.1, a: c([-0.9, 1.5, 6.4], [-0.95, 1.05, -1.8], 48), b: c([-0.9, 1.45, 6.0], [-0.95, 1.05, -1.8], 47), light: "kenang", sun: SUN_SIANG, blur: 6 },
  { id: "ajaib", t: 41.6, a: c([0.6, 1.05, 0.95], [0.42, 1.05, -1.0], 34), b: c([0.6, 1.07, 0.75], [0.42, 1.07, -1.0], 34), light: "kenang", sun: SUN_SIANG, blur: 12 },
  // ---- sejak Kakek pergi ----
  { id: "pergi", t: 43.9, a: c([2.6, 2.0, 7.2], [0, 2.0, -1.5], 42), b: c([2.1, 1.8, 6.0], [0, 1.9, -1.5], 41), light: "mendung", blur: 4 },
  { id: "kosong", t: 45.5, a: c([0.16, 1.0, 0.15], [0.01, 0.95, -1.3], 30), b: c([0.14, 0.99, 0.0], [0.01, 0.95, -1.3], 30), light: "mendung", blur: 12, focus: HOLE },
  // ---- jalan desa, sore ----
  { id: "jalan", t: 47.45, a: c([D + 0.8, 2.3, 10.0], [D - 1.6, 1.6, -1.0], 46), b: c([D + 0.6, 2.0, 8.8], [D - 1.6, 1.5, -1.0], 45), light: "senja", sun: SUN_JALAN, disc: true, blur: 4 },
  { id: "nisa", t: 50.2, a: c([D - 9.0, 1.2, 5.0], [D - 9.3, 0.8, 1.8], 40), light: "senja", sun: SUN_JALAN, blur: 7 },
  { id: "kak", t: 55.25, a: c([D - 0.25, 1.25, 3.0], [D - 0.25, 1.05, -1.6], 40), b: c([D - 0.25, 1.25, 2.7], [D - 0.25, 1.05, -1.6], 40), light: "senja", sun: SUN_JALAN, blur: 9 },
  { id: "kaget", t: 58.35, a: c([D + 0.3, 1.05, 0.0], [D + 0.3, 1.0, -1.9], 34), b: c([D + 0.3, 1.05, -0.15], [D + 0.3, 1.0, -1.9], 34), light: "senja", sun: SUN_JALAN, blur: 12 },
  // ---- penjaga baru ----
  { id: "penjaga", t: 60.7, a: c([1.9, 1.35, 3.1], [0.25, 1.1, -1.2], 38), b: c([1.6, 1.3, 2.6], [0.25, 1.1, -1.2], 37), light: "senja", sun: SUN_SENJA, blur: 8 },
  { id: "akhir", t: 64.9, a: c([1.6, 1.6, 4.4], [0.1, 1.6, -1.5], 40), b: c([4.4, 4.8, 13.5], [0, 3.2, -3], 46), light: "senja", sun: SUN_SENJA, disc: true, blur: 3 },
];

/** shot kilas balik (diberi nuansa kenangan di layar) */
export const MEMORY = new Set(["dulu", "tanam", "sore", "selip", "temu", "ajaib"]);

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

/** posisi tokoh yang berlari (dipakai kamera dan people.ts dengan rumus yang sama) */
export const runRafi = (t: number) => lerp(9.6, 3.2, span(t, 7.05, 9.6));
export const runRafi2 = (t: number) => lerp(B - 0.6, B - 8.5, span(t, 29.0, 31.3));
export const runNisa = (t: number) => lerp(D - 11.5, D - 1.6, span(t, 50.3, 54.9));

/** sentakan kamera (detik, kekuatan meter): Nisa berteriak, Rafi pura-pura kaget */
const KICKS: [number, number][] = [[55.37, 0.012], [58.6, 0.016]];

export const camAt = (t: number): Cam => {
  const { s, end } = shotAt(t);
  const b = s.b ?? s.a, u = clamp01((t - s.t) / Math.max(0.1, end - s.t));
  const k = 0.35 * u + 0.65 * smooth(u);
  let p = lerp3(s.a.p, b.p, k), l = lerp3(s.a.l, b.l, k);
  // kamera mengikuti tokoh yang berlari
  if (s.id === "lari") { const x = runRafi(t); p = [x + 0.25, 1.3, -5.2]; l = [x, 0.9, -9.6]; }
  if (s.id === "lari2") { const x = runRafi2(t); p = [x - 0.4, 1.3, 7.4]; l = [x - 0.2, 0.85, 3.0]; }
  if (s.id === "nisa") { const x = runNisa(t); p = [x + 0.5, 1.2, 5.6]; l = [x + 0.3, 0.8, 1.8]; }
  p[0] += 0.006 * Math.sin(t * 1.3); p[1] += 0.004 * Math.sin(t * 1.9 + 1);
  for (const [tk, amp] of KICKS) {
    const d = t - tk;
    if (d >= 0 && d < 0.26) { const e = amp * (1 - d / 0.26) ** 2; p[0] += e * Math.sin(d * 95); p[1] += e * Math.cos(d * 80); }
  }
  return { p, l, fov: lerp(s.a.fov, b.fov, k) };
};
