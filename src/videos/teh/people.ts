// Tokoh dan efek gambar per waktu: stage(t) mengembalikan kartu tokoh, kartu hantu (kenangan), dan efek.
import { Pen, bodyFront, bodySide, fxContact, Outfit, FrontOpts, SideOpts, INK } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import { shotAt, span, clamp01, lerp, V3, Cam } from "./story";
import { FLOOR, TOP, STOOL } from "./set";

const IBU: Outfit = { jacket: "#c25d6a", pants: "#5a3b2a", boots: "#5a3b2a", dress: "#7a4a30", pattern: "#d9a45a", hat: "sanggul", hair: "#6a5d66", skin: "#f5c9a0" };
const IBU_MUDA: Outfit = { ...IBU, jacket: "#e0863f", hair: "#2c2028", dress: "#5c3a6a", pattern: "#e8b86a" };
const AYAH: Outfit = { jacket: "#e8d29a", pants: "#4a5272", boots: "#4a3426", hat: "peci", cap: "#2a2430", moustache: "#2a201a", skin: "#e6b085", buttons: "#8a5a34", belt: null };
const ANAK: Outfit = { jacket: "#f2b52e", pants: "#c0453c", boots: "#5a3b2a", hat: "hair", hair: "#2a1e1a", skin: "#f5c9a0", build: "kid" };
const BU: Outfit = { jacket: "#3f86a8", pants: "#4a3a66", boots: "#4a3426", dress: "#5d4a86", hat: "kerudung", cap: "#e0a03c", skin: "#f8d3ac" };
const PAK: Outfit = { jacket: "#6a8a45", pants: "#4a3d36", boots: "#3a2a22", hat: "caping", moustache: "#3a2a20", skin: "#c99067", build: "stout" };

const SU = 0.00216;
export type Person = Place & { alpha?: number };
export type Stage = { places: Person[]; ghost: Person | null; fx: FxPlace[] };

const q = (v: number, n = 100) => Math.round(v * n) / n;
const key = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

/** resolusi kanvas menurut jarak ke lensa (tajam di close-up, hemat di wide) */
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
  const len = Math.hypot(cx - x, cz - z) || 1, nx = (cx - x) / len, nz = (cz - z) / len; // normal kartu (menghadap lensa)
  const k = ((x - cx) * nx + (z - cz) * nz) / ((w[0] - cx) * nx + (w[2] - cz) * nz);
  const hx = cx + (w[0] - cx) * k, hy = cy + (w[1] - cy) * k, hz = cz + (w[2] - cz) * k;
  return [300 + ((hx - x) * nz - (hz - z) * nx) / SU, 975 - (hy - y) / SU];
};

const front = (cam: Cam, who: string, o: Outfit, x: number, y: number, z: number, fo: FrontOpts, seed: number, t: number, off: number): Person => {
  const opts: FrontOpts = { mode: "stand", seed, light: -Math.PI * 0.3, ...fo, blink: blink(t, off) };
  const size = res(cam, x, y, z);
  return { key: `${who}|${size[2]}|${key(opts)}`, draw: (p: Pen) => bodyFront(p, o, opts), x, y, z, size };
};
const side = (cam: Cam, who: string, o: Outfit, x: number, y: number, z: number, so: SideOpts, mirror = false): Person => {
  const size = res(cam, x, y, z);
  return { key: `${who}|s|${size[2]}|${key(so)}`, draw: (p: Pen) => bodySide(p, o, so), x, y, z, size, mirror };
};

// ---------------- efek gambar ----------------
const mark = (kind: "?" | "!") => (p: Pen) => {
  p.ol = 9;
  if (kind === "?") p.line([[34, 58], [40, 30], [66, 20], [92, 32], [94, 58], [70, 80], [64, 104], [64, 122]], "#ffd83d", 22);
  else p.line([[64, 24], [64, 112]], "#ffd83d", 24);
  p.ell(64, 164, 17, 17, "#ffd83d", 9);
};
const spark = (p: Pen) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 11 : 58; pts.push([64 + r * Math.cos(a), 64 + r * Math.sin(a)]); }
  p.poly(pts, "#f4eaff", 5);
};
const leaf = (p: Pen) => { p.poly([[10, 64], [34, 36], [74, 30], [118, 62], [76, 92], [34, 90]], "#e0a03c", 8); p.stroke([[14, 64], [108, 62]], 5, INK); };
const steam = (k: number) => (p: Pen) => {
  const g = p.g;
  g.save(); g.lineCap = "round"; g.filter = "blur(5px)";
  for (let w = 0; w < 3; w++) {
    const ph = (k / 24 + w / 3) % 1, y0 = 250 - ph * 90, len = 130;
    for (let i = 0; i < 20; i++) {
      const u = i / 20, y = y0 - u * len, x = 64 + (w - 1) * 17 + Math.sin(u * 7 + ph * 6.28 + w * 2) * (6 + 14 * u);
      const y2 = y0 - (u + 0.05) * len, x2 = 64 + (w - 1) * 17 + Math.sin((u + 0.05) * 7 + ph * 6.28 + w * 2) * (6 + 14 * (u + 0.05));
      g.strokeStyle = `rgba(255,255,255,${(0.7 * Math.sin(Math.PI * u) * Math.sin(Math.PI * ph)).toFixed(3)})`;
      g.lineWidth = 7 + 6 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    }
  }
  g.restore();
};
const glow = (a: number) => (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(255,236,180,${0.75 * a})`); gr.addColorStop(0.45, `rgba(255,214,140,${0.35 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
const contact = (x: number, y: number, z: number, w: number): FxPlace => ({ key: "c|blob|", cw: 128, ch: 128, draw: (p) => fxContact(p, "#8a6a78"), x, y: y + 0.006, z, w, h: w * 0.45, flat: true });

// ---------------- panggung ----------------
export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  const id = shotAt(t).s.id;
  const add = (p: Person, shadow = 0) => { out.places.push(p); if (shadow) out.fx.push(contact(p.x, p.y, p.z, shadow)); };
  const card = (k: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) =>
    out.fx.push({ key: k, cw, ch, draw, x, y, z, w, h, soft, rot });
  const stoolZ = STOOL[2] + 0.2, chairZ = -0.35;

  /** Ibu duduk di kursinya, menghadap kursi kosong */
  const ibuSit = (fo: FrontOpts, o = IBU) => add(front(cam, o === IBU ? "ibu" : "ibum", o, STOOL[0], FLOOR, stoolZ, { mode: "chair", facing: -1, look: -1, ...fo }, 3, t, 0.9));

  // ---- tetangga di balik pagar ----
  if (["bisik", "keramatA", "anehB", "curiga", "kata"].includes(id)) {
    const close = id === "curiga" || id === "kata";
    const ax = close ? 1.54 : 1.45, bx = close ? 2.08 : 2.18;
    const pop = (t0: number) => { const u = clamp01((t - t0) / 0.55); return -1.0 * (1 - u) ** 2 + 0.06 * Math.sin(Math.PI * clamp01((t - t0 - 0.4) / 0.35)); };
    const ya = id === "bisik" ? pop(14.35) : 0, yb = id === "bisik" ? pop(14.75) : 0;
    let a: FrontOpts = { facing: -1, look: -0.8, expr: "nervous", headTilt: -5 }, b: FrontOpts = { facing: 1, look: 0.8, expr: "nervous", headTilt: 6 };
    const mouthA: [number, number] = [232, 392], mouthB: [number, number] = [372, 398];
    if (id === "bisik" && t > 15.4) { b = { ...b, expr: talk(t, "whisper", "nervous", 6), armR: mouthB, tilt: 5 }; a = { ...a, expr: "shock" }; }
    if (id === "keramatA") { a = { facing: 0, look: -0.3, expr: t < 17.0 ? talk(t, "whisper", "nervous", 6) : "shock", armL: [228, 372], headTilt: -4 + 2 * Math.sin(t * 5) }; }
    if (id === "anehB") { b = { facing: 0, look: 0.3, expr: talk(t, "whisper", "stern", 6), armR: mouthB, headTilt: 7 + 2 * Math.sin(t * 5) }; }
    if (id === "curiga") { a = { facing: -1, look: -1, expr: "stern", headTilt: -3 }; b = { facing: -1, look: -1, expr: "stern", headTilt: -6 }; }
    if (id === "kata") {
      const aTalks = t > 40.2;
      a = { facing: aTalks ? 1 : -1, look: aTalks ? 1 : -1, expr: aTalks ? talk(t, "whisper", "neutral", 7) : "nervous", armL: aTalks ? [236, 394] : undefined, headTilt: -6 };
      b = { facing: 1, look: 1, expr: aTalks ? "shock" : talk(t, "whisper", "nervous", 7), armR: aTalks ? undefined : mouthB, headTilt: 7 };
    }
    add(front(cam, "bu", BU, ax, ya, 5.12, a, 5, t, 0.2));
    add(front(cam, "pak", PAK, bx, yb, 5.2, b, 2, t, 1.5));
    if (id === "curiga" && t > 38.5) card("q?", 128, 192, mark("?"), 1.8, 1.98 + 0.02 * Math.sin(t * 7), 4.95, 0.17 * span(t, 38.5, 38.75), 0.255 * span(t, 38.5, 38.75));
    if (id === "keramatA" && t > 17.0) card("q!", 128, 192, mark("!"), 1.19, 1.7, 4.95, 0.12, 0.18, false, -0.15);
  }

  // ---- pembuka ----
  if (id === "kenapa" && t > 5.76) {
    const s = span(t, 5.76, 5.98) * (1 + 0.15 * Math.sin(Math.PI * clamp01((t - 5.9) / 0.3)));
    card("q?", 128, 192, mark("?"), -0.14, 1.36, -0.3, 0.19 * s, 0.285 * s, false, -0.18);
  }
  if (id === "keramat") {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + t * 1.4, r = 0.4 + 0.22 * ((i * 7) % 3) / 2, s = 0.09 * Math.max(0, Math.sin(t * 6 + i * 1.7)) + 0.015;
      card("spark", 128, 128, spark, -0.3 + Math.cos(a) * r, 0.9 + ((i * 0.37 + t * 0.25) % 1) * 0.85, -0.4 + Math.sin(a) * 0.25, s, s);
    }
    card("glow|10", 256, 256, glow(0.5), -0.3, 1.0, -0.85, 1.7, 1.9, true);
  }
  if (["kosong", "jalan", "tunggu", "selama", "pergi"].includes(id)) {
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.16 + i * 0.371) % 1;
      card("leaf", 128, 128, leaf, -1.5 + i * 0.55 + 0.25 * Math.sin(t * 1.7 + i * 2), 2.1 - u * 1.8, 0.35 + (i % 3) * 0.55, 0.075, 0.075, false, t * (1.5 + i * 0.2) + i);
    }
  }

  // ---- Ibu mengelap kursi ----
  if (id === "lap") {
    const x = 0.16, z = -0.12, w = (t - 19.86) * 7;
    add(front(cam, "ibu", IBU, x, FLOOR, z, { facing: -1, look: -1, expr: "tender", headTilt: -7, tilt: -4, prop: "cloth", armL: hand(cam, x, FLOOR, z, [-0.42 + 0.08 * Math.cos(w), FLOOR + 1.08 + 0.035 * Math.sin(w), -0.74]) }, 3, t, 0.4), 0.7);
  }

  // ---- anak kecil ----
  if (id === "datang") {
    const walk = span(t, 21.55, 23.25), up = span(t, 23.22, 23.6);
    const x = lerp(lerp(-2.15, -0.92, walk), -0.66, up), z = lerp(lerp(1.2, 0.45, walk), 0.05, up);
    const y = up * FLOOR + 0.1 * Math.sin(Math.PI * up);
    const moving = t < 23.55;
    add(side(cam, "anak", ANAK, x, y, z, { mode: moving ? "march" : "stand", phase: ((Math.round(t * 30) / 30) * 1.7) % 1, stride: 0.62, expr: "smile", seed: 4 }), 0.5);
  }
  if (id === "duduk") {
    const h = span(t, 23.75, 24.2), seated = t >= 24.17;
    const x = lerp(-0.62, -0.3, h), z = lerp(0.02, chairZ, h);
    const y = FLOOR + (seated ? 0.03 * Math.max(0, Math.sin(Math.PI * clamp01((t - 24.17) / 0.28))) : 0.18 * Math.sin(Math.PI * h));
    const fo: FrontOpts = seated
      ? { mode: "chair", expr: t > 24.55 ? "grin" : "smile_closed", tilt: 3 * Math.sin((t - 24.2) * 6), headTilt: -5 * Math.sin((t - 24.2) * 3) }
      : { mode: "stand", expr: "smile", facing: 1, look: 1, wave: h > 0.2 ? 0.5 : undefined };
    add(front(cam, "anak", ANAK, x, y, z, fo, 4, t, 1.1));
  }
  if (id === "senyum") {
    add(front(cam, "anak", ANAK, -0.3, FLOOR, chairZ, { mode: "chair", expr: "smile", facing: 1, look: 1 }, 4, t, 1.1));
    const x = 0.4;
    add(front(cam, "ibu", IBU, x, FLOOR, -0.3, { facing: -1, look: -1, expr: t < 25.9 ? "smile_closed" : "tender", headTilt: -3 - 5 * span(t, 25.8, 26.6) }, 3, t, 0.1));
  }
  if (id === "tarik") {
    const m = span(t, 27.5, 28.55);
    const kx = lerp(-0.3, -0.04, m), kz = lerp(chairZ, 0.08, m), ix = lerp(0.42, 0.52, m), iz = -0.05;
    const grip: V3 = [(kx + ix) / 2 + 0.01, FLOOR + lerp(0.8, 0.72, m), (kz + iz) / 2 + 0.03];
    const reach = t > 27.15;
    add(front(cam, "ibu", IBU, ix, FLOOR, iz, { facing: -1, look: -1, expr: "tender", headTilt: -6, tilt: reach ? -5 + 3 * m : 0, armL: reach ? hand(cam, ix, FLOOR, iz, grip) : undefined }, 3, t, 0.5), 0.7);
    const sitting = t < 27.62;
    add(front(cam, "anak", ANAK, kx, FLOOR, kz, { mode: sitting ? "chair" : "stand", facing: 1, look: 1, expr: sitting ? "smile" : "smile_closed", armR: reach ? hand(cam, kx, FLOOR, kz, grip) : undefined, headTilt: 5 }, 4, t, 1.1), sitting ? 0 : 0.45);
  }

  // ---- menyeduh teh ----
  if (id === "seduh" || id === "tuang" || id === "duagelas") {
    const x = 0.8, pot = potAt(t);
    add(front(cam, "ibu", IBU, x, FLOOR, -0.98, { facing: -1, look: -1, expr: "smile_closed", headTilt: -6, armL: hand(cam, x, FLOOR, -0.98, [pot[0] + 0.165, pot[1] + 0.1, pot[2]]) }, 3, t, 0.5));
  }
  if (id === "milikIbu") ibuSit({ facing: -1, look: -0.4, expr: t < 33.9 ? "smile" : "smile_closed", prop: "glass", armL: [262, 626 - 34 * span(t, 33.8, 34.5)], headTilt: -4 });
  if (id === "letak") {
    const x = 0.74, z = -0.22, g = chairGlassAt(t), away = span(t, 35.75, 36.5);
    add(front(cam, "ibu", IBU, x, FLOOR, z, { facing: -1, look: -1, expr: "tender", headTilt: -8, tilt: -3 * (1 - away), armL: hand(cam, x, FLOOR, z, [lerp(g[0] + 0.064, 0.56, away), lerp(g[1] + 0.07, TOP + 0.16, away), g[2]]) }, 3, t, 0.5));
  }

  // ---- Ibu menemani kursi ----
  if (id === "bicara" || id === "sendiri") {
    const laugh = (t > 41.7 && t < 42.5) || (t > 43.9 && t < 44.8);
    ibuSit({ expr: laugh ? "laugh" : talk(t, "grin", "smile_closed", 4), prop: "glass", armL: [250, 618], headTilt: -6 + 3 * Math.sin(t * 2.4), tilt: laugh ? 2 * Math.sin(t * 22) : -2 });
  }

  // ---- kenangan ----
  if (id === "dulu" || id === "ayah" || id === "tawa") {
    const laugh = t > 49.4 && t < 51.6;
    add(front(cam, "ayah", AYAH, -0.3, FLOOR, chairZ, { mode: "chair", facing: 1, look: 0.8, expr: laugh ? talk(t, "laugh", "grin", 3) : t > 48.2 ? "relief_open" : "smile_closed", headTilt: 4 + (laugh ? 3 * Math.sin(t * 18) : 0), tilt: laugh ? 2 * Math.sin(t * 18) : 0 }, 6, t, 1.8));
    ibuSit({ expr: laugh ? talk(t + 0.17, "laugh", "grin", 3) : "tender", headTilt: -5 - (laugh ? 3 * Math.sin(t * 17 + 1) : 0), tilt: laugh ? 2 * Math.sin(t * 17 + 2) : 0 }, IBU_MUDA);
  }

  // ---- Ayah tidak pernah pergi ----
  if (["ternyata", "tempat", "tehkedua", "cara", "selama", "pergi"].includes(id)) {
    const expr = id === "ternyata" ? "wistful" : t > 63.2 ? "tender" : id === "cara" ? (t < 59.4 ? "wistful" : "tender") : "tender";
    ibuSit({ expr, headTilt: -4 - 4 * span(t, 59.3, 60.2), prop: id === "cara" ? "glass" : null, armL: id === "cara" ? [252, 632] : undefined });
    const a = t < 55.45 ? 0 : t < 58.4 ? 0.82 * span(t, 55.5, 56.5) : t < 62.9 ? 0.82 * (1 - span(t, 59.8, 61.2)) : 0.84 * span(t, 62.95, 63.75) - 0.34 * span(t, 65.3, 66.7);
    if (a > 0.02) {
      out.ghost = { ...front(cam, "ayah", AYAH, -0.3, FLOOR, chairZ, { mode: "chair", facing: 1, look: 1, expr: "tender", headTilt: 4 }, 6, t, 1.8), alpha: a };
      const s = q(a, 20);
      card(`glow|${s}`, 256, 256, glow(s), -0.3, 1.15, -0.7, 1.35, 1.75, true);
    }
  }

  // ---- uap teh ----
  for (const [gx, gy, gz, on] of glasses(t)) {
    if (!on) continue;
    const k = Math.floor((t * 12 + gx * 31) % 24 + 24) % 24;
    card(`steam|${k}`, 128, 256, steam(k), gx, gy + 0.25, gz + 0.01, 0.13, 0.26, true);
  }
  return out;
};

// ---------------- teh: posisi gelas dan teko ----------------
const G1: V3 = [0.4, TOP, -0.45], G1_END: V3 = [0.25, TOP, -0.49], G2: V3 = [0.6, TOP, -0.45];
const REST: V3 = [0.62, TOP, -0.7];

/** gelas untuk kursi Ayah: dipindahkan ke sisi kursi saat "diletakkan" */
export const chairGlassAt = (t: number): V3 => {
  const u = span(t, 34.95, 35.42);
  return [lerp(G1[0], G1_END[0], u), TOP + 0.11 * Math.sin(Math.PI * u), lerp(G1[2], G1_END[2], u)];
};
export const ibuGlassAt = (): V3 => G2;
/** [x, y, z, beruap] untuk kedua gelas */
const glasses = (t: number): [number, number, number, boolean][] => {
  if (t < 29.2) return [];
  const g1 = chairGlassAt(t);
  const held = inHand(t);
  return [[g1[0], g1[1], g1[2], t > 31.3], [G2[0], G2[1], G2[2], t > 32.5 && !held]];
};
/** gelas Ibu sedang dipegang (tidak ada di meja) */
export const inHand = (t: number) => ["milikIbu", "bicara", "sendiri", "cara"].includes(shotAt(t).s.id);
export const fillAt = (t: number): [number, number] => [span(t, 30.85, 31.8), span(t, 32.0, 32.85)];

/** posisi dasar teko, kemiringan, dan apakah sedang menuang ke gelas ke-n */
export const potState = (t: number) => {
  // ujung cerat saat menuang: sedikit di atas bibir gelas
  const over = (g: V3, tilt: number): V3 => {
    const sx = -0.205 * Math.cos(tilt) - 0.15 * Math.sin(tilt), sy = -0.205 * Math.sin(tilt) + 0.15 * Math.cos(tilt);
    return [g[0] + 0.012 - sx, g[1] + 0.215 - sy, g[2] - sy * 0];
  };
  const TILT = 0.62;
  const a = span(t, 30.35, 30.85), b = span(t, 31.72, 32.02), c = span(t, 32.88, 33.35);
  const P1 = over(G1, TILT), P2 = over(G2, TILT);
  const mid: V3 = [lerp(P1[0], P2[0], b), lerp(P1[1], P2[1], b) + 0.04 * Math.sin(Math.PI * b), lerp(P1[2], P2[2], b)];
  const pos: V3 = [lerp(lerp(REST[0], mid[0], a), REST[0] + 0.1, c), lerp(lerp(REST[1], mid[1], a), REST[1], c) + 0.05 * Math.sin(Math.PI * a), lerp(lerp(REST[2], mid[2], a), REST[2], c)];
  const tilt = TILT * a * (1 - 0.55 * Math.sin(Math.PI * b)) * (1 - c);
  const pour = t > 30.85 && t < 31.74 ? 1 : t > 32.03 && t < 32.85 ? 2 : 0;
  return { pos, tilt, pour: pour as 0 | 1 | 2, target: pour === 2 ? G2 : G1 };
};
const potAt = (t: number) => potState(t).pos;
