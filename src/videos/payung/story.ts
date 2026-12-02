// "Payung Hijau Tak Pernah Basah": linimasa gambar. Waktu (detik) mengikuti voice/words.json (66,0 dtk; jeda dilebarkan).
export const FPS = 30;
export const SECONDS = 66.0;
export const TOTAL = 1980;

export type V3 = [number, number, number];
export type LightName = "mendung" | "hujan" | "dapur" | "senja";
export type Cam = { p: V3; l: V3; fov: number };
export type Shot = {
  id: string; t: number; a: Cam; b?: Cam; light: LightName;
  sun?: V3; disc?: boolean; blur?: number; focus?: V3;
};

/** pusat tiap lokasi di dunia: pasar, dapur rumah, halte */
export const OXP = 0, OXD = 60, OXH = 120;


/** pemetaan waktu: linimasa ditulis untuk rekaman asli (61,15 dtk); jeda dilebarkan jadi 66,0 dtk.
 *  Pasangan [lama, baru] = awal tiap kata. */
const ANCH: [number, number][] = [[0,0],[0.12,0.12],[0.7,0.7],[1.3,1.3],[1.68,1.68],[1.94,1.94],[2.86,2.92],[3.96,4.04],[4.3,4.36],[4.48,4.54],[4.68,4.74],[4.96,5.02],[6.06,6.38],[6.2,6.52],[6.86,7.18],[7.24,7.56],[7.48,7.8],[8.48,8.86],[8.64,9.02],[9.4,9.78],[9.8,10.18],[10.26,10.64],[10.94,11.32],[11.18,11.56],[11.32,11.7],[12.92,13.3],[13.22,13.6],[13.46,13.84],[14.32,14.7],[14.72,15.1],[15.14,15.52],[15.44,15.82],[15.78,16.2],[16.78,17.25],[16.94,17.43],[17.48,17.95],[17.82,18.29],[18.3,18.77],[18.86,19.35],[19.06,19.53],[19.89,20.37],[20.17,20.67],[21.19,22.15],[22.25,23.23],[22.47,23.43],[23.57,24.55],[24.13,25.11],[24.55,25.53],[25.41,26.63],[25.73,26.95],[26.73,27.97],[27.05,28.29],[27.33,28.57],[28.17,29.47],[28.35,29.65],[28.75,30.05],[29.03,30.35],[29.43,30.75],[29.55,30.85],[30.37,32.44],[30.71,32.78],[31.63,33.7],[31.99,34.06],[32.25,34.32],[32.49,34.56],[32.99,35.06],[33.21,35.28],[34.92,37.12],[35.14,37.36],[36.0,38.2],[36.48,38.68],[36.82,39.02],[37.58,40.02],[37.92,40.36],[38.22,40.66],[39.26,41.7],[39.62,42.06],[40.0,42.44],[41.0,43.89],[41.74,44.63],[42.12,45.01],[42.42,45.29],[42.72,45.59],[42.82,45.71],[43.6,46.63],[43.92,46.93],[44.32,47.35],[45.18,48.21],[45.66,48.69],[46.55,49.77],[46.75,49.97],[47.19,50.43],[47.61,50.83],[48.37,51.83],[48.99,52.43],[49.35,52.81],[49.57,53.01],[51.29,54.75],[51.59,55.03],[52.45,55.91],[52.95,56.39],[54.17,58.24],[54.83,59.1],[55.11,59.38],[55.45,59.72],[55.81,60.08],[56.27,60.54],[57.19,62.04],[57.33,62.18],[58.37,63.22],[58.67,63.52],[59.45,64.3],[59.91,64.76],[60.37,65.22],[60.55,65.4],[61.153,66.0]];
export const tm = (t: number) => {
  if (t <= 0) return t;
  for (let i = 1; i < ANCH.length; i++) if (t <= ANCH[i][0]) { const [a0, b0] = ANCH[i - 1], [a1, b1] = ANCH[i]; return b0 + ((t - a0) / (a1 - a0)) * (b1 - b0); }
  return t + (66.0 - 61.153);
};

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
const D = OXD, H = OXH;
const KS: V3 = [0.45, 0.55, 0.8]; // cahaya dapur: dari depan atas

export const SHOTS: Shot[] = [
  { id: "nenek", t: tm(0), a: c([0.5, 1.5, 2.6], [0.1, 1.35, -1.8], 36), b: c([0.45, 1.5, 1.9], [0.1, 1.38, -1.8], 35), light: "mendung", blur: 8 },
  { id: "payung", t: tm(2.86), a: c([0.2, 1.4, 1.3], [0.2, 1.3, -1.8], 36), b: c([0.2, 1.42, 1.05], [0.2, 1.32, -1.8], 36), light: "mendung", blur: 9 },
  { id: "pasar", t: tm(6.06), a: c([1.8, 2.4, 6.8], [0, 1.4, -3], 42), b: c([1.0, 2.0, 5.2], [-0.2, 1.4, -3], 41), light: "hujan", blur: 6 },
  { id: "tini", t: tm(8.48), a: c([-1.2, 1.5, 1.6], [-1.9, 1.45, -3.3], 36), b: c([-1.35, 1.5, 1.2], [-1.9, 1.5, -3.3], 35), light: "hujan", blur: 9 },
  { id: "lari", t: tm(12.92), a: c([-2.3, 1.4, 2.4], [-1.9, 1.25, -1.6], 40), b: c([2.6, 1.4, 2.4], [3.0, 1.25, -1.6], 40), light: "hujan", blur: 8 },
  { id: "anto", t: tm(16.78), a: c([2.7, 1.6, 3.3], [2.7, 1.35, -2.3], 40), b: c([2.7, 1.6, 3.0], [2.7, 1.35, -2.3], 40), light: "hujan", blur: 9 },
  { id: "malam", t: tm(21.19), a: c([D + 1.1, 1.4, 2.3], [D - 0.35, 1.3, -1.1], 38), b: c([D + 0.9, 1.4, 1.9], [D - 0.35, 1.3, -1.1], 36), light: "dapur", sun: KS, blur: 9 },
  { id: "rusak", t: tm(25.41), a: c([D - 0.7, 1.3, 1.9], [D - 0.7, 1.3, -1.2], 34), b: c([D - 0.7, 1.3, 1.65], [D - 0.7, 1.3, -1.2], 34), light: "dapur", sun: KS, blur: 10 },
  { id: "foto", t: tm(28.17), a: c([D + 1.3, 1.5, 2.4], [D + 1.3, 1.45, -2.5], 40), b: c([D + 1.3, 1.5, 2.1], [D + 1.3, 1.45, -2.5], 40), light: "dapur", sun: KS, blur: 8 },
  { id: "pesan", t: tm(30.37), a: c([D + 1.0, 1.62, -0.5], [D + 1.25, 1.65, -2.95], 27), b: c([D + 1.1, 1.62, -0.8], [D + 1.25, 1.65, -2.95], 27), light: "dapur", sun: KS, blur: 8 },
  { id: "ibu", t: tm(34.7), a: c([D + 2.85, 1.45, 1.5], [D + 2.85, 1.35, -2.2], 36), b: c([D + 2.85, 1.45, 1.2], [D + 2.85, 1.35, -2.2], 36), light: "dapur", sun: KS, blur: 9 },
  { id: "basah", t: tm(37.45), a: c([D - 1.6, 1.4, 1.2], [D - 1.6, 1.35, -2.4], 36), b: c([D - 1.6, 1.4, 0.9], [D - 1.6, 1.35, -2.4], 36), light: "dapur", sun: KS, blur: 10 },
  { id: "halte", t: tm(40.95), a: c([H + 0.6, 2.0, 7.8], [H, 1.4, -0.6], 42), b: c([H + 0.3, 1.8, 6.4], [H, 1.4, -0.6], 40), light: "hujan", blur: 6 },
  { id: "sendiri", t: tm(43.6), a: c([H - 0.4, 1.4, 2.7], [H - 0.4, 1.3, -0.3], 36), b: c([H - 0.4, 1.4, 2.4], [H - 0.4, 1.3, -0.3], 36), light: "hujan", blur: 9 },
  { id: "lari2", t: tm(46.55), a: c([H - 1.0, 1.4, 4.4], [H - 1.0, 1.3, -0.3], 42), b: c([H - 0.9, 1.4, 4.1], [H - 0.9, 1.3, -0.3], 42), light: "hujan", blur: 8 },
  { id: "berdua", t: tm(48.37), a: c([H - 0.5, 1.4, 4.9], [H - 0.5, 1.3, -0.3], 40), b: c([H - 0.5, 1.4, 4.6], [H - 0.5, 1.3, -0.3], 40), light: "hujan", blur: 9 },
  { id: "tawa", t: tm(51.29), a: c([H - 0.4, 1.4, 3.2], [H - 0.4, 1.35, -0.3], 34), b: c([H - 0.4, 1.4, 2.95], [H - 0.4, 1.35, -0.3], 34), light: "hujan", blur: 10 },
  { id: "klik", t: tm(54.17), a: c([H - 0.3, 1.45, 2.5], [H - 0.5, 1.5, -0.5], 34), b: c([H - 0.35, 1.6, 3.1], [H - 0.5, 1.55, -0.5], 34), light: "senja", blur: 8 },
  { id: "pulang", t: tm(56.9), a: c([H - 0.4, 1.5, 4.2], [H - 0.9, 1.5, -0.4], 36), b: c([H + 0.6, 1.7, 6.2], [H + 0.9, 1.5, -0.4], 38), light: "senja", blur: 7 },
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
const KICKS: [number, number][] = [[tm(54.9), 0.014]];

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
  if (s.id === "pulang") {
    // kamera mengikuti pasangan Nenek (payung) dan Raka yang berjalan: posisi tokoh sama dengan people.ts
    const w = span(t, tm(56.9), tm(61.1)), cx = lerp(H - 0.6, H + 1.6, w) + 0.3;
    const z = lerp(5.6, 5.2, clamp01((t - s.t) / Math.max(0.1, end - s.t)));
    return { p: [cx + 0.01 * Math.sin(t * 1.3), 1.5, z], l: [cx, 1.4, -0.4], fov: 38 };
  }
  return { p, l, fov: lerp(s.a.fov, b.fov, k) };
};

/** kekuatan hujan di layar (0..1) */
export const rainAt = (t: number) =>
  span(t, tm(5.9), tm(7.4)) * (1 - span(t, tm(20.6), tm(21.2))) + span(t, tm(40.6), tm(41.2)) * (1 - 0.45 * span(t, tm(54.8), tm(56.5)));
