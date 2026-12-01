// "Jam Dinding Telat Sejam". Tokoh dan efek gambar per waktu: stage(t) mengembalikan kartu tokoh, kartu hantu (kenangan), dan efek.
import { Pen, bodyFront, bodySide, fxContact, Outfit, FrontOpts, SideOpts, INK } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import { shotAt, span, clamp01, lerp, V3, Cam, CA, CB } from "./story";
import { FLOOR } from "./set";

const IBU: Outfit = { jacket: "#c25d6a", pants: "#5a3b2a", boots: "#5a3b2a", dress: "#7a4a30", pattern: "#d9a45a", hat: "sanggul", hair: "#6a5d66", skin: "#f5c9a0" };
const IBU_MUDA: Outfit = { ...IBU, jacket: "#e0863f", hair: "#2c2028", dress: "#5c3a6a", pattern: "#e8b86a" };
const BAPAK: Outfit = { jacket: "#7fa6c9", pants: "#4a5272", boots: "#4a3426", hat: "peci", cap: "#2a2430", moustache: "#2a201a", skin: "#e6b085", buttons: "#f0e6cc", belt: null };
const DINA: Outfit = { jacket: "#6bb5a6", pants: "#46506e", boots: "#5a3b2a", hat: "hair", hair: "#2c2028", skin: "#f5c9a0" };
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
const AIM = (w: V3) => w; // titik di dinding yang dituju tangan
export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  const id = shotAt(t).s.id;
  const add = (p: Person, shadow = 0) => { out.places.push(p); if (shadow) out.fx.push(contact(p.x, p.y, p.z, shadow)); };
  const card = (k: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) =>
    out.fx.push({ key: k, cw, ch, draw, x, y, z, w, h, soft, rot });
  const toA: V3 = AIM([CA[0] + 0.12, CA[1] - 0.05, CA[2] + 0.1]);
  const toB: V3 = AIM([CB[0] - 0.1, CB[1] - 0.05, CB[2] + 0.1]);
  const reach = (x: number, z: number, w: V3): [number, number] => hand(cam, x, FLOOR, z, w);

  // ---- 1. pembuka: Ibu melarang, jam di dinding ----
  if (id === "larang") {
    const x = 0.65, z = -1.5;
    add(front(cam, "ibu", IBU, x, FLOOR, z, { facing: -1, look: -1, expr: t > 5.2 ? "stern" : "tender", headTilt: -5, armL: t > 5.1 ? reach(x, z, toA) : undefined, tilt: -3 }, 3, t, 0.4), 0.7);
  }
  // ---- 2. Bapak telat ke kondangan ----
  if (id === "kondangan") {
    const x = 0.4, z = 7.3;
    add(front(cam, "bapak", BAPAK, x, 0, z, { facing: 0, look: 0, expr: t > 9.6 ? "shock" : "neutral", headTilt: 3 * Math.sin(t * 2), tilt: 0 }, 6, t, 0.8), 0.7);
    if (t > 9.5) card("q?", 128, 192, mark("?"), x + 0.05, 2.5 + 0.02 * Math.sin(t * 7), z - 0.05, 0.19 * span(t, 9.5, 9.8), 0.285 * span(t, 9.5, 9.8), false, -0.15);
  }
  // ---- 3. aku sarapan, upacara sudah mulai ----
  if (id === "sarapan") {
    const shock = t > 14.6;
    add(front(cam, "anak", ANAK, -2.2, FLOOR, -0.35, { mode: "chair", facing: 1, look: 1, expr: shock ? "shock" : "grin", headTilt: shock ? 0 : 4 * Math.sin(t * 2.2) }, 4, t, 1.1));
    if (shock) card("q!", 128, 192, mark("!"), -2.02, 1.85, -0.3, 0.17 * span(t, 14.6, 14.85), 0.255 * span(t, 14.6, 14.85), false, 0.15);
  }
  // ---- 4. pukul tujuh, Ibu berbisik ----
  if (id === "pukul7") {
    card("glow|8", 256, 256, glow(0.35), CA[0], CA[1], CA[2] + 0.2, 1.4, 1.4, true);
  }
  if (id === "bisik") {
    const x = -1.0, z = -1.75;
    add(front(cam, "ibu", IBU, x, FLOOR, z, { facing: -1, look: -1, expr: t > 20.7 ? talk(t, "whisper", "tender", 5) : "tender", headTilt: -6, armL: t > 20.6 ? [232, 392] : undefined, tilt: -2 }, 3, t, 0.6), 0.7);
  }
  // ---- 5. keluhan Bapak dan jawaban Ibu ----
  if (id === "keluh") {
    const x = 0.8, z = -1.5;
    add(front(cam, "bapak", BAPAK, x, FLOOR, z, { facing: -1, look: -1, expr: talk(t, "stern", "neutral", 5), headTilt: -5, armL: reach(x, z, toA), tilt: -4 }, 6, t, 0.5), 0.7);
  }
  if (id === "tidak") {
    const x = 0.6, z = -1.8;
    add(front(cam, "ibu", IBU, x, FLOOR, z, { facing: -1, look: -1, expr: t > 26.6 ? "stern" : "tender", headTilt: -3, tilt: -2 }, 3, t, 0.9), 0.7);
    if (t > 27.2) add(front(cam, "bapak", BAPAK, 1.5, FLOOR, -1.3, { facing: -1, look: -1, expr: "nervous", headTilt: 4 }, 6, t, 1.4), 0.6);
  }
  // ---- 6. malam: Bapak memajukan jarum ----
  if (id === "malam") {
    const x = 0.7, z = -2.0, on = t > 29.7 && t < 32.3;
    const y = FLOOR + (on ? 0.02 * Math.abs(Math.sin(t * 9)) : 0);
    add(front(cam, "bapak", BAPAK, x, y, z, { facing: -1, look: -1, expr: on ? "nervous" : "whisper", headTilt: -6, armL: on ? reach(x, z, toA) : undefined, tilt: -3 }, 6, t, 0.3), 0.7);
  }
  // ---- 7. pagi: Ibu panik lalu memutar mundur ----
  if (id === "panik") {
    const run = span(t, 33.0, 34.1), x = lerp(2.1, 0.6, run), z = -1.8;
    add(front(cam, "ibu", IBU, x, FLOOR + (run < 1 ? 0.06 * Math.abs(Math.sin(t * 14)) : 0), z, { facing: -1, look: -1, expr: "shock", headTilt: -5, tilt: -5 * run }, 3, t, 0.2), 0.7);
    if (t > 33.2) card("q!", 128, 192, mark("!"), x + 0.1, 2.55, z - 0.05, 0.17 * span(t, 33.2, 33.45), 0.255 * span(t, 33.2, 33.45), false, 0.15);
  }
  if (id === "mundur") {
    const x = 0.6, z = -2.0, shake = 0.012 * Math.sin(t * 38);
    add(front(cam, "ibu", IBU, x, FLOOR, z, { facing: -1, look: -1, expr: "nervous", headTilt: -6, armL: reach(x, z, [toA[0] + shake, toA[1], toA[2]]), tilt: -3 + 1.5 * Math.sin(t * 30) }, 3, t, 0.2), 0.7);
  }
  // ---- 8. alasannya: Dina ----
  if (id === "dina") {
    const x = 0.5, z = -1.9, talking = t > 38.6 && t < 44.0;
    add(front(cam, "ibu", IBU, x, FLOOR, z, { facing: -1, look: -0.5, expr: t > 43.1 ? "wistful" : talking ? talk(t, "tender", "smile_closed", 4) : "tender", headTilt: -6 - 3 * span(t, 40, 44), tilt: -2 }, 3, t, 0.5), 0.7);
  }
  if (id === "kota") {
    const x = 0.4, z = -1.9;
    add(front(cam, "ibu", IBU, x, FLOOR, z, { facing: -1, look: -1, expr: "wistful", headTilt: -7 }, 3, t, 0.5), 0.7);
    const a = 0.75 * span(t, 45.5, 46.6) * (1 - span(t, 48.0, 48.5));
    if (a > 0.02) {
      out.ghost = { ...front(cam, "dina", DINA, 1.05, FLOOR, -1.7, { facing: -1, look: -1, expr: "smile", wave: 0.5, headTilt: 3 }, 8, t, 1.7), alpha: a };
      const s = q(a, 20);
      card(`glow|${s}`, 256, 256, glow(s), 1.05, 1.3, -1.95, 1.3, 1.7, true);
    }
  }
  // ---- 9. jam baru ----
  if (id === "jambaru") {
    const x = 0.85, z = -1.9, hang = t > 50.6 && t < 52.4;
    add(front(cam, "bapak", BAPAK, x, FLOOR, z, { facing: -1, look: -1, expr: t > 52.4 ? "smile_closed" : "grin", headTilt: -5, armL: hang ? reach(x, z, toB) : undefined, tilt: -3 }, 6, t, 0.6), 0.7);
    add(front(cam, "ibu", IBU, 1.7, FLOOR, -1.6, { facing: -1, look: -1, expr: t > 52.3 ? "tender" : "neutral", headTilt: -5 }, 3, t, 0.9), 0.6);
  }
  if (id === "satukami") {
    card("glow|10", 256, 256, glow(0.3), -0.2, 1.74, -2.4, 1.6, 1.6, true);
  }
  if (id === "kakak") {
    const k = span(t, 57.0, 59.0);
    add(front(cam, "anak", ANAK, -0.55, FLOOR, -1.8, { facing: 1, look: 1, expr: "smile", headTilt: 4 }, 4, t, 1.1), 0.5);
    add(front(cam, "ibu", IBU, 0.2, FLOOR, -1.9, { facing: 0, look: 0, expr: "tender", headTilt: -4 }, 3, t, 0.5), 0.7);
    add(front(cam, "bapak", BAPAK, 0.85, FLOOR, -1.8, { facing: -1, look: -1, expr: "smile_closed", headTilt: -4 }, 6, t, 0.6), 0.7);
    card("glow|10", 256, 256, glow(0.3 * (1 - 0.4 * k)), -0.2, 1.74, -2.4, 1.6, 1.6, true);
  }
  return out;
};
