// "Anak Itu Menabung di Pohon Kelapa". Tokoh dan efek gambar per waktu: stage(t) mengembalikan kartu tokoh dan efek.
import { Pen, bodyFront, fxContact, Outfit, FrontOpts, INK } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import { shotAt, span, clamp01, lerp, V3, Cam, OXS, OXB, OXD, OXT, HOLE, runRafi, runRafi2, runNisa } from "./story";

// ---- enam tokoh, masing-masing beda bentuk, rambut/penutup kepala, dan pakaian ----
const RAFI: Outfit = { jacket: "#f6f4ee", pants: "#c0392b", boots: "#2a2a2a", hat: "hair", hair: "#1e1612", buttons: "#d8d4c8", skin: "#d9a070", build: "kid" };
const RAFI_KECIL: Outfit = { jacket: "#f2a23a", pants: "#3b5b9a", boots: "#e8e0d0", hat: "hair", hair: "#1e1612", skin: "#d9a070", build: "kid" };
const NISA: Outfit = { jacket: "#f28cb0", pants: "#f28cb0", boots: "#ffffff", dress: "#f07aa4", pattern: "#fff0f5", hat: "kuncir", hair: "#2a1e1a", skin: "#d9a070", build: "kid" };
const KAKEK: Outfit = { jacket: "#f0ead8", pants: "#4a5a8a", boots: "#5a3b2a", dress: "#4a5a8a", pattern: "#c9a14a", hat: "peci", cap: "#1e1a22", moustache: "#ececec", glasses: "#4a3a2a", skin: "#c99067", buttons: "#c8bfa8" };
const GURU: Outfit = { jacket: "#eef3fa", pants: "#2f5d8a", boots: "#2a2a2a", dress: "#2f5d8a", hat: "kerudung", cap: "#8a5aa8", skin: "#f5c9a0" };
const DARTO: Outfit = { jacket: "#5f8a3a", pants: "#3a3f52", boots: "#2a2420", hat: "cap", cap: "#d8572a", moustache: "#2a201a", apron: "#6e5a48", skin: "#b9805a", build: "stout" };
const BIMO: Outfit = { jacket: "#f6f4ee", pants: "#c0392b", boots: "#2a2a2a", hat: "keriting", hair: "#1e1612", skin: "#b9805a", build: "kid" };
const DODI: Outfit = { jacket: "#f6f4ee", pants: "#c0392b", boots: "#2a2a2a", hat: "cap", cap: "#2f6fb0", glasses: "#333333", skin: "#f5c9a0", build: "kid" };

const SU = 0.00216;
export type Person = Place & { alpha?: number };
export type Stage = { places: Person[]; ghost: Person | null; fx: FxPlace[] };

const q = (v: number, n = 100) => Math.round(v * n) / n;
const key = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

const res = (cam: Cam, x: number, y: number, z: number): [number, number, number] => {
  const d = Math.hypot(cam.p[0] - x, cam.p[1] - y - 1.2, cam.p[2] - z);
  const ppu = (SU * 1920) / (2 * d * Math.tan((cam.fov * Math.PI) / 360));
  const k = Math.max(1, Math.min(3, Math.ceil(ppu * 0.75 * 2) / 2));
  return [600 * k, 1000 * k, k];
};
const blink = (t: number, off: number) => { const u = (t + off) % 2.7; return u < 0.05 ? 0.5 : u < 0.13 ? 1 : u < 0.17 ? 0.5 : 0; };
const talk = (t: number, a: FrontOpts["expr"], b: FrontOpts["expr"], rate = 5) => (Math.floor(t * rate) % 2 ? a : b);
/** koordinat desain pada kartu tokoh (kaki di x, y, z) yang tepat menutupi titik dunia w dilihat dari lensa */
const hand = (cam: Cam, x: number, y: number, z: number, w: V3): [number, number] => {
  const [cx, cy, cz] = cam.p;
  const len = Math.hypot(cx - x, cz - z) || 1, nx = (cx - x) / len, nz = (cz - z) / len;
  const k = ((x - cx) * nx + (z - cz) * nz) / ((w[0] - cx) * nx + (w[2] - cz) * nz);
  const hx = cx + (w[0] - cx) * k, hy = cy + (w[1] - cy) * k, hz = cz + (w[2] - cz) * k;
  return [300 + ((hx - x) * nz - (hz - z) * nx) / SU, 975 - (hy - y) / SU];
};
const front = (cam: Cam, who: string, o: Outfit, x: number, y: number, z: number, fo: FrontOpts, seed: number, t: number, off: number): Person => {
  const opts: FrontOpts = { mode: "stand", seed, light: -Math.PI * 0.3, ...fo, blink: blink(t, off) };
  const size = res(cam, x, y, z);
  return { key: `${who}|${size[2]}|${key(opts)}`, draw: (p: Pen) => bodyFront(p, o, opts), x, y, z, size };
};

// ---------------- efek gambar ----------------
const koin = (p: Pen) => {
  p.ell(64, 64, 52, 52, "#f2c230", 7);
  p.ell(64, 64, 36, 36, "#e0a820", 4);
  p.g.fillStyle = INK; p.g.font = "900 30px sans-serif"; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText("500", 64, 66);
  p.g.fillStyle = "rgba(255,255,240,.85)"; p.g.beginPath(); p.g.ellipse(46, 40, 12, 6, -0.6, 0, 7); p.g.fill();
};
const spark = (p: Pen) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 11 : 58; pts.push([64 + r * Math.cos(a), 64 + r * Math.sin(a)]); }
  p.poly(pts, "#fff6c8", 5);
};
const glow = (a: number) => (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(255,236,170,${0.8 * a})`); gr.addColorStop(0.45, `rgba(255,214,120,${0.35 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
const contact = (x: number, y: number, z: number, w: number): FxPlace => ({ key: "c|blob|", cw: 128, ch: 128, draw: (p) => fxContact(p, "#6a5a6c"), x, y: y + 0.006, z, w, h: w * 0.45, flat: true });

// ---------------- panggung ----------------
const S = OXS, B = OXB, D = OXD, T = OXT;
export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  const id = shotAt(t).s.id;
  const add = (p: Person, shadow = 0) => { out.places.push(p); if (shadow) out.fx.push(contact(p.x, p.y, p.z, shadow)); };
  const card = (k: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) =>
    out.fx.push({ key: k, cw, ch, draw, x, y, z, w, h, soft, rot });
  const reach = (x: number, z: number, w: V3): [number, number] => hand(cam, x, 0, z, w);
  const coin = (w: V3, s = 0.075) => card("koin", 128, 128, koin, w[0], w[1], w[2] + 0.03, s, s);
  const sparkles = (w: V3, a: number, n = 3, r = 0.14) => {
    for (let i = 0; i < n; i++) {
      const ph = t * 2.2 + i * 2.1, k = a * (0.6 + 0.4 * Math.sin(ph * 3));
      card(`spk${i}`, 128, 128, spark, w[0] + r * Math.cos(ph), w[1] + r * Math.sin(ph) * 0.8, w[2] + 0.05, 0.06 * k, 0.06 * k, false, ph);
    }
  };
  const run = (t: number) => 0.03 * Math.abs(Math.sin(t * 15));
  const H = HOLE, HX = 0.45, HZ = -1.0;

  // ---- pembuka: kilau di lubang ----
  if (id === "pohon") {
    const a = span(t, 3.0, 3.6);
    card("glow|lubang", 256, 256, glow(0.7 * a), H[0], H[1], H[2] + 0.04, 0.35, 0.35, true);
    sparkles(H, a, 3, 0.12);
  }
  // ---- kelas: pulang sekolah ----
  if (id === "pulang") {
    const u = span(t, 5.5, 6.9), z = lerp(-1.4, 0.9, u);
    add(front(cam, "rafi", RAFI, S - 0.1, 0.012 * Math.abs(Math.sin(t * 9)), z, { mode: "stroll", phase: t * 1.6, lift: 60, facing: 1, look: 1, expr: "grin", headTilt: 3 }, 4, t, 1.1), 0.5);
    add(front(cam, "bimo", BIMO, S - 1.7, 0, -0.75, { facing: 1, look: 1, expr: "smile", wave: 0.5 + 0.5 * Math.sin(t * 7) }, 12, t, 0.3), 0.5);
    add(front(cam, "dodi", DODI, S + 1.3, 0, -0.6, { facing: -1, look: -1, expr: "smile_closed", headTilt: -3 }, 13, t, 0.8), 0.5);
    add(front(cam, "guru", GURU, S - 0.9, 0, -2.75, { facing: 1, look: 1, expr: "smile_closed" }, 14, t, 1.7), 0.6);
  }
  // ---- berlari di pinggir sungai ----
  if (id === "lari") {
    const x = runRafi(t), moving = t < 9.55;
    add(front(cam, "rafi", RAFI, x, moving ? run(t) : 0, -9.3, { mode: "stroll", phase: t * 3.4, lift: moving ? 110 : 0, facing: -1, look: -1, expr: "grin", tilt: moving ? 6 : 0 }, 4, t, 1.1), 0.5);
  }
  // ---- memasukkan koin ----
  if (id === "koin") {
    const inHole = t > 10.6;
    const w: V3 = inHole ? [H[0] + 0.05, H[1], H[2] + 0.02] : [HX - 0.05, 0.85, HZ + 0.25];
    add(front(cam, "rafi", RAFI, HX, 0, HZ, { facing: -1, look: -1, expr: t > 10.9 ? "smile_closed" : "smile", armL: reach(HX, HZ, w), headTilt: -4 }, 4, t, 1.1), 0.5);
    if (t < 11.25) coin(w, 0.07);
    if (t > 10.9) sparkles(H, span(t, 10.9, 11.2) * (1 - span(t, 11.4, 11.6)), 2, 0.1);
  }
  if (id === "lubang") {
    const u = span(t, 11.7, 12.85), w: V3 = [lerp(0.22, H[0], u), lerp(H[1] + 0.06, H[1], u), H[2] + 0.04];
    if (t < 12.9) coin(w, lerp(0.07, 0.045, u));
    const a = span(t, 12.85, 13.05) * (1 - span(t, 13.3, 13.8));
    if (a > 0.02) { card("glow|lubang", 256, 256, glow(0.8 * a), H[0], H[1], H[2] + 0.05, 0.3, 0.3, true); sparkles(H, a, 3, 0.09); }
  }
  // ---- teman-teman tertawa ----
  if (id === "teman") {
    add(front(cam, "rafi", RAFI, HX, 0, HZ, { facing: -1, look: -1, expr: "neutral", headTilt: -2 }, 4, t, 1.1), 0.5);
    add(front(cam, "bimo", BIMO, -1.55, 0, -0.75, { facing: 1, look: 1, expr: talk(t, "laugh", "grin", 4), headTilt: 6 * Math.sin(t * 9), tilt: 3 * Math.sin(t * 9) }, 12, t, 0.3), 0.5);
    add(front(cam, "dodi", DODI, -0.85, 0, -0.15, { facing: 1, look: 1, expr: "laugh", armR: reach(-0.85, -0.15, [-0.45, 1.0, -0.3]), headTilt: -5 * Math.sin(t * 8) }, 13, t, 0.8), 0.5);
  }
  if (id === "ejek") {
    add(front(cam, "bimo", BIMO, -0.85, 0, -0.15, { facing: 1, look: 1, expr: talk(t, "grin", "laugh", 5), armR: reach(-0.85, -0.15, [-0.5, 1.0, -0.2]), headTilt: 5 * Math.sin(t * 7) }, 12, t, 0.3), 0.5);
    add(front(cam, "dodi", DODI, -1.55, 0, -0.75, { facing: 1, look: 1, expr: "laugh", tilt: 3 * Math.sin(t * 9) }, 13, t, 0.8), 0.5);
  }
  // ---- Bu Guru menegur ----
  if (id === "guru") {
    add(front(cam, "rafi", RAFI, S - 0.6, 0, 0.3, { facing: 1, look: 1, expr: "nervous", headTilt: -6 }, 4, t, 1.1), 0.5);
    const wag = 0.04 * Math.sin(t * 10);
    add(front(cam, "guru", GURU, S + 0.5, 0, -0.5, { facing: -1, look: -1, expr: talk(t, "stern", "neutral", 4), armL: reach(S + 0.5, -0.5, [S + 0.15, 1.38 + wag, -0.35]), headTilt: 3 }, 14, t, 1.7), 0.6);
  }
  if (id === "tegur") {
    const wag = 0.035 * Math.sin(t * 11);
    add(front(cam, "guru", GURU, S + 0.45, 0, -0.5, { facing: -1, look: -1, expr: talk(t, "stern", "neutral", 4.5), armL: reach(S + 0.45, -0.5, [S + 0.18, 1.5 + wag, -0.3]), headTilt: 4 * Math.sin(t * 3) }, 14, t, 1.7), 0.6);
  }
  // ---- bengkel Pak Darto ----
  if (id === "bengkel") {
    const pump = 0.5 + 0.5 * Math.sin(t * 6);
    add(front(cam, "darto", DARTO, B + 1.35, 0, -0.75, { facing: 0, look: -1, expr: "grin", armR: reach(B + 1.35, -0.75, [B + 1.75, 0.7 + 0.08 * pump, -0.55]) }, 15, t, 0.5), 0.7);
    const u = span(t, 22.4, 24.0);
    add(front(cam, "rafi", RAFI, lerp(B - 2.6, B - 0.2, u), u < 1 ? 0.012 * Math.abs(Math.sin(t * 9)) : 0, lerp(0.6, -0.25, u), { mode: "stroll", phase: t * 1.7, lift: u < 1 ? 60 : 0, facing: 1, look: 1, expr: "smile" }, 4, t, 1.1), 0.5);
  }
  if (id === "darto") {
    add(front(cam, "darto", DARTO, B + 0.95, 0, -0.7, { facing: -1, look: -1, expr: talk(t, "grin", "smile_closed", 4), armL: reach(B + 0.95, -0.7, [B - 0.15, 0.95, -1.4]), headTilt: 4 * Math.sin(t * 2.5) }, 15, t, 0.5), 0.7);
    add(front(cam, "rafi", RAFI, B - 0.1, 0, -0.25, { facing: 1, look: 1, expr: t > 26.0 ? "smile" : "neutral", headTilt: 3 }, 4, t, 1.1), 0.5);
  }
  if (id === "senyum") {
    add(front(cam, "rafi", RAFI, B - 0.1, 0, -0.25, { facing: 0, look: 0, expr: "smile_closed", headTilt: 4 * span(t, 27.5, 28.2) }, 4, t, 1.1), 0.5);
  }
  if (id === "lari2") {
    const x = runRafi2(t), moving = t < 31.25;
    add(front(cam, "rafi", RAFI, x, moving ? run(t) : 0, 3.0, { mode: "stroll", phase: t * 3.4, lift: moving ? 110 : 0, facing: -1, look: -1, expr: "grin", tilt: moving ? 6 : 0 }, 4, t, 1.1), 0.5);
  }
  // ---- kilas balik: Kakek menanam ----
  if (id === "dulu" || id === "tanam") {
    const pat = 0.04 * Math.abs(Math.sin(t * 5));
    add(front(cam, "kakek", KAKEK, T + 0.35, 0, -0.55, { mode: "sit", facing: -1, look: -1, expr: id === "tanam" ? "tender" : "smile_closed", armL: reach(T + 0.35, -0.55, [T - 0.42, 0.14 + pat, -0.6]), headTilt: -4 }, 16, t, 0.9), 0.8);
  }
  if (id === "sore") {
    const look = Math.sin(t * 2.2) > 0 ? 1 : -1;
    add(front(cam, "kakek", KAKEK, 0.6, 0, -0.95, { facing: look as 1 | -1, look, expr: "whistle", headTilt: 5 * Math.sin(t * 2.2) }, 16, t, 0.9), 0.8);
  }
  if (id === "selip") {
    const w: V3 = [H[0] + 0.05, H[1], H[2] + 0.02];
    add(front(cam, "kakek", KAKEK, 0.8, 0, -1.05, { facing: -1, look: -1, expr: t > 37.9 ? "smile_closed" : "whisper", armL: reach(0.8, -1.05, w), headTilt: -5 }, 16, t, 0.9), 0.8);
    if (t < 38.4) coin(w, 0.065);
    const a = span(t, 38.2, 38.45) * (1 - span(t, 38.7, 39.0));
    if (a > 0.02) sparkles(H, a, 2, 0.09);
  }
  if (id === "temu") {
    const found = t > 40.4, w: V3 = found ? [HX + 0.1, 1.08, HZ + 0.15] : [H[0] + 0.05, H[1], H[2] + 0.02];
    add(front(cam, "rafik", RAFI_KECIL, HX - 0.05, 0, HZ, { facing: found ? 0 : -1, look: found ? 1 : -1, expr: found ? "relief_open" : "shock", armR: found ? reach(HX - 0.05, HZ, w) : undefined, armL: found ? undefined : reach(HX - 0.05, HZ, w), headTilt: found ? 5 : 0 }, 5, t, 0.2), 0.5);
    coin(w, 0.07);
    if (found) sparkles(w, span(t, 40.4, 40.7), 3, 0.13);
    add(front(cam, "kakek", KAKEK, -2.75, 0, -3.25, { facing: 1, look: 1, expr: "smile_closed", headTilt: 8 }, 16, t, 0.9), 0.8);
  }
  if (id === "ajaib") {
    const w: V3 = [0.6, 1.12 + 0.02 * Math.sin(t * 3), -0.85];
    add(front(cam, "rafik", RAFI_KECIL, 0.4, 0, -1.0, { facing: 0, look: 1, expr: "relief", armR: reach(0.4, -1.0, w), headTilt: 6 }, 5, t, 0.2), 0.5);
    card("glow|koin", 256, 256, glow(0.8), w[0], w[1], w[2] + 0.02, 0.32, 0.32, true);
    coin(w, 0.075);
    sparkles(w, 1, 4, 0.15);
  }
  // ---- jalan desa, Nisa ----
  if (id === "jalan") {
    add(front(cam, "rafi", RAFI, D + 0.4, 0.12, -3.6, { facing: 0, look: -1, expr: "smile" }, 4, t, 1.1), 0.5);
    const x = runNisa(t);
    if (t > 48.8) add(front(cam, "nisa", NISA, x, run(t), 1.8, { mode: "stroll", phase: t * 3.4, lift: 100, facing: 1, look: 1, expr: "grin", tilt: 5 }, 6, t, 0.5), 0.45);
  }
  if (id === "nisa") {
    const x = runNisa(t), moving = t < 54.8, w: V3 = [x + 0.12, 0.78, 1.95];
    add(front(cam, "nisa", NISA, x, moving ? run(t) : 0, 1.8, { mode: "stroll", phase: t * 3.4, lift: moving ? 100 : 0, facing: 1, look: 1, expr: "grin", tilt: moving ? 5 : 0, armR: reach(x, 1.8, w) }, 6, t, 0.5), 0.45);
    card("glow|tangan", 256, 256, glow(0.45 + 0.2 * Math.sin(t * 6)), w[0], w[1], w[2] + 0.02, 0.22, 0.22, true);
  }
  if (id === "kak") {
    const w: V3 = [D - 0.5, 1.2 + 0.03 * Math.sin(t * 8), -1.2];
    add(front(cam, "nisa", NISA, D - 0.75, 0, -1.3, { facing: 1, look: 1, expr: t < 57.4 ? talk(t, "laugh", "grin", 5) : "grin", armR: reach(D - 0.75, -1.3, w), headTilt: 5 * Math.sin(t * 5) }, 6, t, 0.5), 0.45);
    coin(w, 0.07);
    sparkles(w, 1, 3, 0.12);
    add(front(cam, "rafi", RAFI, D + 0.35, 0, -1.9, { facing: -1, look: -1, expr: "smile_closed", headTilt: -3 }, 4, t, 1.1), 0.5);
  }
  if (id === "kaget") {
    const fake = t > 59.45;
    add(front(cam, "rafi", RAFI, D + 0.3, 0, -1.9, { facing: 0, look: fake ? 0 : -1, expr: fake ? "shock" : "smile", headTilt: fake ? -7 + 2 * Math.sin(t * 14) : 2 }, 4, t, 1.1), 0.5);
  }
  // ---- penjaga baru ----
  if (id === "penjaga") {
    const slip = t < 62.3, w: V3 = [H[0] + 0.05, H[1], H[2] + 0.02];
    add(front(cam, "rafi", RAFI, HX, 0, HZ, { facing: slip ? -1 : 0, look: slip ? -1 : 0, expr: slip ? "whisper" : "smile_closed", armL: slip ? reach(HX, HZ, w) : undefined, headTilt: slip ? -4 : 5 }, 4, t, 1.1), 0.5);
    if (slip) coin(w, 0.065);
    const a = span(t, 62.1, 62.4) * (1 - span(t, 62.8, 63.3));
    if (a > 0.02) { card("glow|lubang", 256, 256, glow(0.8 * a), H[0], H[1], H[2] + 0.05, 0.3, 0.3, true); sparkles(H, a, 3, 0.1); }
  }
  if (id === "akhir") {
    add(front(cam, "rafi", RAFI, HX + 0.05, 0, HZ + 0.1, { facing: 0, look: 0, expr: "grin", wave: clamp01(0.5 + 0.5 * Math.sin(t * 6)) }, 4, t, 1.1), 0.5);
    add(front(cam, "nisa", NISA, HX + 0.7, 0, HZ + 0.35, { facing: -1, look: -1, expr: "smile_closed", headTilt: 4 }, 6, t, 0.5), 0.45);
  }
  return out;
};
