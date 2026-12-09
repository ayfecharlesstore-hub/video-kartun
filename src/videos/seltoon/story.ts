// "Anak Itu Mengirim Surat Lewat Aliran Selokan" dalam gaya cartoon-3d-short (dunia berwarna + garis tinta).
// Linimasa shot dan kamera dipakai bersama versi realistis (../batu/Selokan).
import { SHOTS as SS, camOf } from "../batu/Selokan";
export const FPS = 30;
export const TOTAL = 1767;
export const SECONDS = TOTAL / FPS;
export type V3 = [number, number, number];
export type LightName = "siang" | "kelas" | "kenang" | "mendung" | "senja";
export type Cam = { p: V3; l: V3; fov: number };
export type Shot = { id: string; t: number; light: LightName; sun?: V3; disc?: boolean; blur?: number; focus?: V3; S: (typeof SS)[number] };
const SUN_SIANG: V3 = [0.45, 0.85, 0.55], SUN_SENJA: V3 = [-0.55, 0.2, -0.8];
export const SHOTS: Shot[] = SS.map((s) => {
  const warm = s.look.el < 8, close = s.c0.f < 39;
  return { id: s.id, t: s.a, light: s.id === "s18" ? "senja" : warm ? "senja" : "siang", sun: warm ? SUN_SENJA : SUN_SIANG, disc: s.id === "s24", blur: close ? 9 : 5, S: s };
});
export const shotAt = (t: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++;
  return { s: SHOTS[i], end: SHOTS[i + 1]?.t ?? SECONDS };
};
export const camAt = (t: number): Cam => {
  const { s } = shotAt(t), c = camOf(s.S, t);
  return { p: [c.p[0] + 0.006 * Math.sin(t * 1.3), c.p[1] + 0.004 * Math.sin(t * 1.9 + 1), c.p[2]], l: c.l, fov: c.fov };
};
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
