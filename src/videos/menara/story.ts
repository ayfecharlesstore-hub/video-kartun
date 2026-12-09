// "Lampu Menara yang Dinyalakan Siang Hari": linimasa gambar. Waktu (detik) mengikuti voice/words.json (68,83 dtk, ElevenLabs).
export const FPS = 30;
export const TOTAL = 2065;
export const SECONDS = TOTAL / FPS;

export type V3 = [number, number, number];
export type LightName = "siang" | "kelas" | "kabut" | "senja";
export type Cam = { p: V3; l: V3; fov: number };
export type Shot = {
  id: string; t: number; a: Cam; b?: Cam; light: LightName;
  sun?: V3; disc?: boolean; blur?: number; focus?: V3;
  /** kabut paksa 0..1 (menimpa fogK) dan matikan kabut (dalam ruangan) */
  fog?: number; nofog?: boolean;
};

/** pusat tiap lokasi: tebing + menara (0), tangga dalam menara (200), dermaga (400), warung (600), laut lepas (800) */
export const OXK = 0, OXS = 200, OXB = 400, OXD = 600, OXT = 800;
/** menara: pusat dasar, pintu menghadap +z, tinggi lantai galeri dan lampu */
export const TOWER: V3 = [0, 0, -4];
export const GAL_Y = 8.9;
export const LAMP_Y = 10.0;
export const PIER_Y = 0.45;
/** tangga dalam menara: anak tangga pertama di x = OXS - 5,1, tiap anak 0,3 m maju dan 0,18 m naik */
export const stairY = (x: number) => Math.max(0, Math.min(6.1, (x - (OXS - 5.1)) * 0.6));

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
const S = OXS, B = OXB, D = OXD, T = OXT;
const SUN_SIANG: V3 = [0.45, 0.85, 0.55];
const SUN_SENJA: V3 = [-0.85, 0.22, -0.45];

export const SHOTS: Shot[] = [
  // ---- pembuka: menara di tebing, lampu menyala siang hari ----
  { id: "judul", t: 0, a: c([6, 2.4, 18], [0, 5.2, -4], 44), b: c([4.2, 2.4, 13.5], [0, 5.6, -4], 44), light: "siang", sun: SUN_SIANG, blur: 3 },
  { id: "menara", t: 1.8, a: c([3.0, 1.0, 5.2], [0, 7.8, -4], 50), b: c([2.4, 1.2, 4.6], [0, 8.6, -4], 50), light: "siang", sun: SUN_SIANG, blur: 5 },
  { id: "lampu", t: 3.0, a: c([0.8, 9.7, 4.0], [0, 9.8, -4], 32), b: c([0.5, 9.7, 2.6], [0, 9.8, -4], 32), light: "siang", sun: SUN_SIANG, blur: 9, focus: [0, 9.8, -4] },
  // ---- warung nasi di pelabuhan: orang menertawakan ----
  { id: "warung", t: 5.3, a: c([D + 0.4, 1.6, 7.8], [D + 0.2, 1.25, -2], 42), b: c([D + 0.3, 1.55, 6.8], [D + 0.2, 1.25, -2], 41), light: "siang", sun: SUN_SIANG, blur: 5 },
  { id: "ujung", t: 7.4, a: c([D + 0.9, 1.5, 4.8], [D + 0.6, 1.25, -1.6], 40), b: c([D + 0.8, 1.5, 4.3], [D + 0.6, 1.25, -1.6], 39), light: "siang", sun: SUN_SIANG, blur: 9 },
  // ---- Kakek naik tiap hari ----
  { id: "jalan", t: 10.8, a: c([-6.2, 1.4, 8.5], [-6.5, 1.1, 2.5], 40), light: "siang", sun: SUN_SIANG, blur: 6 },
  { id: "pintu", t: 13.7, a: c([0.7, 1.4, 3.4], [0, 1.25, -1.8], 40), b: c([0.6, 1.4, 3.0], [0, 1.25, -1.8], 39), light: "siang", sun: SUN_SIANG, blur: 9 },
  { id: "tanya", t: 15.8, a: c([1.0, 1.25, 5.6], [0.1, 1.0, -0.4], 40), b: c([0.9, 1.25, 5.1], [0.1, 1.0, -0.4], 39), light: "siang", sun: SUN_SIANG, blur: 8 },
  { id: "laut", t: 18.5, a: c([3.8, 1.4, -3.8], [-1.2, 1.1, -11], 38), b: c([2.8, 1.4, -6.0], [-1.3, 1.1, -11], 37), light: "siang", sun: SUN_SIANG, blur: 8 },
  // ---- kabut turun di dermaga ----
  { id: "dermaga", t: 21.0, a: c([B + 3.6, 2.6, 13], [B, 0.8, -6], 46), b: c([B + 2.8, 2.2, 10.5], [B, 0.9, -8], 46), light: "kabut", sun: SUN_SIANG, blur: 4 },
  { id: "putih", t: 24.2, a: c([B + 0.6, 1.6, -0.5], [B, 1.0, -11], 42), b: c([B + 0.4, 1.5, -3.5], [B, 1.0, -13], 42), light: "kabut", sun: SUN_SIANG, blur: 6 },
  { id: "ujungdermaga", t: 26.9, a: c([B + 0.9, 1.5, -3], [B, 0.9, -16], 40), b: c([B + 0.8, 1.5, -5], [B, 0.9, -17], 40), light: "kabut", sun: SUN_SIANG, blur: 7 },
  { id: "tengah", t: 29.1, a: c([T + 0.6, 1.4, 6.0], [T, 1.0, -14], 40), b: c([T + 0.3, 1.4, 5.0], [T, 1.0, -14], 40), light: "kabut", sun: SUN_SIANG, blur: 6 },
  // ---- Kakek berlari naik, lampu menyala ----
  { id: "tangga", t: 32.3, a: c([S - 4.3, 1.0, 4.8], [S - 4.6, 0.9, 0], 42), light: "kelas", nofog: true, blur: 6 },
  { id: "nyala", t: 34.9, a: c([0.55, 9.5, 3.8], [0.1, 9.5, -3.0], 34), b: c([0.45, 9.5, 3.0], [0.1, 9.5, -3.0], 34), light: "kabut", sun: SUN_SIANG, blur: 9 },
  { id: "beam", t: 36.2, a: c([6.0, 3.2, 16], [0, 7.5, -4], 44), b: c([4.6, 3.6, 13], [0, 8.0, -4], 44), light: "kabut", sun: SUN_SIANG, blur: 4 },
  { id: "muncul", t: 38.0, a: c([T + 0.2, 1.3, 5.2], [T, 1.0, -12], 40), b: c([T, 1.3, 4.4], [T, 1.0, -10], 40), light: "kabut", sun: SUN_SIANG, blur: 6 },
  // ---- Pak Haji ----
  { id: "haji", t: 41.4, a: c([B + 0.6, 1.7, 0.6], [B, 1.2, -7.5], 38), b: c([B + 0.5, 1.65, -0.8], [B, 1.2, -7.5], 38), light: "kabut", sun: SUN_SIANG, blur: 8 },
  { id: "kalau", t: 44.8, a: c([B + 0.8, 1.65, -2.6], [B, 1.28, -7], 36), b: c([B + 0.75, 1.65, -3.3], [B, 1.28, -7], 36), light: "kabut", sun: SUN_SIANG, blur: 10 },
  { id: "senyum", t: 49.3, a: c([1.0, 1.35, 3.9], [0.25, 1.15, -1.2], 40), b: c([0.9, 1.35, 3.5], [0.25, 1.15, -1.2], 40), light: "siang", sun: SUN_SIANG, blur: 9 },
  // ---- ayah yang tak pulang ----
  { id: "dulu", t: 51.4, a: c([B + 2.4, 1.5, -1.5], [B - 0.5, 0.9, -8.6], 40), b: c([B + 2.0, 1.4, -3.0], [B - 0.5, 0.95, -8.6], 39), light: "senja", sun: SUN_SENJA, blur: 6 },
  { id: "kosong", t: 53.4, a: c([T, 1.4, 5], [T, 1.0, -16], 42), b: c([T, 1.4, 4], [T, 1.05, -16], 41), light: "kabut", sun: SUN_SIANG, fog: 0.85, blur: 5 },
  // ---- sejak itu ----
  { id: "nyalakan", t: 55.8, a: c([0.55, 9.5, 3.8], [0.1, 9.5, -3.0], 34), b: c([0.45, 9.5, 3.0], [0.1, 9.5, -3.0], 34), light: "senja", sun: SUN_SENJA, blur: 9 },
  { id: "pulang", t: 58.8, a: c([10, 5.5, 13], [0, 7.5, -6], 48), b: c([8, 5.0, 11], [0, 8, -6], 48), light: "senja", sun: SUN_SENJA, disc: true, blur: 4 },
  // ---- ajakan komentar ----
  { id: "ajakan", t: 61.8, a: c([0.6, 1.2, 5.4], [0, 2.2, -2], 40), b: c([0.5, 1.2, 4.8], [0, 2.4, -2], 40), light: "senja", sun: SUN_SENJA, blur: 7 },
  { id: "akhir", t: 64.5, a: c([4.0, 2.4, 13], [0, 6.2, -4], 46), b: c([9, 4.2, 22], [0, 6.6, -4], 46), light: "senja", sun: SUN_SENJA, disc: true, blur: 3 },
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

/** kerapatan kabut 0..1 menurut waktu (turun saat "kabut turun", menipis setelah lampu menyala) */
export const fogK = (t: number) => {
  const { s } = shotAt(t);
  if (s.nofog) return 0;
  if (s.fog !== undefined) return s.fog;
  return Math.min(span(t, 21.4, 25.0), 1 - 0.5 * span(t, 41.6, 44.5) - 0.5 * span(t, 44.5, 48.5));
};
/** lampu menara: 0 mati, ~0,3 redup (siang), 1 terang. Dinyalakan pagi (2,4-6) dan lagi saat kabut (35,3 dst) */
export const lampK = (t: number) => {
  if (t < 2.2) return 0;
  if (t < 5.6) return 0.7 * span(t, 2.2, 2.9) * (1 - span(t, 5.0, 5.6));
  if (t < 35.2) return 0;
  return span(t, 35.2, 35.9);
};
/** sudut sorot (rad) */
export const beamAngle = (t: number) => 0.9 * t;

/** perahu di laut lepas (lokasi T): posisi menurut waktu; mendekat 37,8-41,5 dtk */
export const BOATS: { x: number; z0: number; z1: number; yaw: number }[] = [
  { x: 1.6, z0: -14, z1: -5.0, yaw: 0.15 }, { x: -3.4, z0: -21, z1: -8.5, yaw: -0.2 },
  { x: 4.2, z0: -26, z1: -11.5, yaw: 0.1 }, { x: -0.6, z0: -33, z1: -15.0, yaw: -0.1 },
];
export const boatPos = (i: number, t: number): V3 => {
  const o = BOATS[i], k = span(t, 37.8 + i * 0.25, 41.5);
  const bob = 0.05 * Math.sin(t * 1.3 + i * 2);
  return [T + o.x, -0.2 + bob, lerp(o.z0, o.z1, k)];
};
export const boatsVisible = (t: number) => t > 28 && t < 45;

/** posisi tokoh yang bergerak (dipakai kamera dan people.ts dengan rumus yang sama) */
export const kakekX = (t: number) => lerp(-6.2, -0.7, span(t, 10.9, 13.6));
export const kakekStairX = (t: number) => lerp(S - 5.3, S + 3.9, span(t, 32.45, 34.75));

/** sentakan kamera */
const KICKS: [number, number][] = [[6.0, 0.01], [36.0, 0.012]];

export const camAt = (t: number): Cam => {
  const { s, end } = shotAt(t);
  const b = s.b ?? s.a, u = clamp01((t - s.t) / Math.max(0.1, end - s.t));
  const k = 0.35 * u + 0.65 * smooth(u);
  let p = lerp3(s.a.p, b.p, k), l = lerp3(s.a.l, b.l, k);
  if (s.id === "jalan") { const x = kakekX(t); p = [x + 0.35, 1.4, 8.5]; l = [x + 0.15, 1.1, 2.5]; }
  if (s.id === "tangga") { const x = kakekStairX(t), y = stairY(x); p = [x + 0.9, y + 1.0, 4.8]; l = [x + 0.6, y + 0.95, 0]; }
  p[0] += 0.006 * Math.sin(t * 1.3); p[1] += 0.004 * Math.sin(t * 1.9 + 1);
  for (const [tk, amp] of KICKS) {
    const d = t - tk;
    if (d >= 0 && d < 0.26) { const e = amp * (1 - d / 0.26) ** 2; p[0] += e * Math.sin(d * 95); p[1] += e * Math.cos(d * 80); }
  }
  return { p, l, fov: lerp(s.a.fov, b.fov, k) };
};
