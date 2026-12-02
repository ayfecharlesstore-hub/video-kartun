// "Payung Hijau Tak Pernah Basah". Tokoh dan efek gambar per waktu: stage(t) mengembalikan kartu tokoh dan efek.
import { Pen, bodyFront, fxContact, fxBurst, Outfit, FrontOpts, INK } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import { shotAt, span, clamp01, lerp, tm, V3, Cam, OXD, OXH } from "./story";
import { FOTO } from "./set";

const NEK: Outfit = { jacket: "#b0586a", pants: "#5a3b2a", boots: "#5a3b2a", dress: "#7a5a8c", pattern: "#e8c07a", hat: "kerudung", cap: "#e6b8c8", glasses: "#5a3a2a", skin: "#e6b085", build: "stout" };
const RAKA: Outfit = { jacket: "#f2c230", pants: "#c0453c", boots: "#e8e0d0", hat: "keriting", hair: "#2a1e1a", skin: "#f5c9a0", build: "kid" };
const TINI: Outfit = { jacket: "#c25d6a", pants: "#4a3d36", boots: "#3a2a22", hat: "kuncir", hair: "#2c2028", apron: "#e8c45a", skin: "#c99067" };
const ANTO: Outfit = { jacket: "#e07a2c", pants: "#3a3f52", boots: "#2a2420", hat: "cap", cap: "#2f6fb0", moustache: "#2a201a", skin: "#d9a070", buttons: "#f0e6cc" };
const IBU: Outfit = { jacket: "#e8d29a", pants: "#5a3b2a", boots: "#5a3b2a", dress: "#5d7ab0", pattern: "#f0e0b0", hat: "panjang", hair: "#2c2028", skin: "#f5c9a0" };
const KAKEK: Outfit = { jacket: "#ececec", pants: "#444", boots: "#222", hat: "peci", cap: "#2a2430", moustache: "#5a5a5a", skin: "#e6b085", buttons: "#bbb" };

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
const spark = (p: Pen) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 11 : 58; pts.push([64 + r * Math.cos(a), 64 + r * Math.sin(a)]); }
  p.poly(pts, "#f4eaff", 5);
};
const jas = (p: Pen) => {
  p.poly([[14, 52], [60, 20], [108, 40], [118, 90], [84, 118], [26, 104]], "#f2c230", 7);
  p.stroke([[30, 60], [90, 50]], 4, "#c99a10"); p.stroke([[34, 84], [92, 76]], 4, "#c99a10");
  p.ell(66, 28, 20, 12, "#e6b420", 6);
};
const foto = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#cdbb94"; g.fillRect(0, 0, 256, 320);
  g.save(); g.beginPath(); g.rect(14, 14, 228, 292); g.clip();
  g.fillStyle = "#b8a47a"; g.fillRect(14, 14, 228, 292);
  g.translate(128, 190); g.scale(0.72, 0.72); g.translate(-300, -405);
  bodyFront(p, KAKEK, { mode: "stand", expr: "smile_closed", seed: 11, light: -Math.PI * 0.3, facing: 0, look: 0 });
  g.restore();
  g.fillStyle = "rgba(110,80,40,.32)"; g.fillRect(0, 0, 256, 320);
  const gr = g.createRadialGradient(128, 160, 80, 128, 160, 200); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(40,24,10,.45)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
};
const burst = (t: number) => (p: Pen) => fxBurst(p, t, "#fff3b0", 10, 20, 120);
const contact = (x: number, y: number, z: number, w: number): FxPlace => ({ key: "c|blob|", cw: 128, ch: 128, draw: (p) => fxContact(p, "#7a6a7c"), x, y: y + 0.006, z, w, h: w * 0.45, flat: true });

// ---------------- panggung ----------------
const D = OXD, H = OXH;
export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  const id = shotAt(t).s.id;
  const add = (p: Person, shadow = 0) => { out.places.push(p); if (shadow) out.fx.push(contact(p.x, p.y, p.z, shadow)); };
  const card = (k: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) =>
    out.fx.push({ key: k, cw, ch, draw, x, y, z, w, h, soft, rot });
  const reach = (x: number, z: number, w: V3): [number, number] => hand(cam, x, 0, z, w);

  // kartu foto Kakek dan cahaya lampu selalu ada di dapur
  if (["malam", "rusak", "foto", "pesan", "ibu", "basah"].includes(id)) {
    card("foto", 256, 320, foto, FOTO[0], FOTO[1], FOTO[2] + 0.02, 0.4, 0.5);
    card("glow|lampu", 256, 256, glow(0.45), D + 0.5, 2.4, -1.9, 1.9, 1.9, true);
  }

  // ---- 1. Nenek dengan payung hijau tertutup ----
  if (id === "nenek" || id === "payung") {
    add(front(cam, "nek", NEK, 0.1, 0, -1.8, { prop: "payung", facing: 0, look: 0, expr: t > tm(4.9) ? "smile" : id === "payung" ? "neutral" : "smile_closed", headTilt: 2 * Math.sin(t * 1.6) }, 3, t, 0.4), 0.8);
  }
  // ---- 2. pasar: hujan deras ----
  if (id === "pasar") {
    add(front(cam, "tini", TINI, -2.0, 0, -3.55, { wave: 0.5 + 0.5 * Math.sin(t * 6), facing: 0, expr: "grin" }, 5, t, 0.9), 0.6);
    add(front(cam, "nek", NEK, 1.6, 0, -1.2, { prop: "payung", facing: -1, look: -1, expr: "smile_closed", headTilt: 2 }, 3, t, 0.4), 0.8);
    add(front(cam, "anto", ANTO, 3.3, 0, -2.5, { facing: 0, expr: "neutral" }, 7, t, 1.3), 0.7);
  }
  if (id === "tini") {
    add(front(cam, "tini", TINI, -2.0, 0, -3.55, { wave: 0.5 + 0.5 * Math.sin(t * 6), facing: 1, look: 1, expr: talk(t, "grin", "smile_closed", 5), headTilt: 3 * Math.sin(t * 3) }, 5, t, 0.9), 0.6);
    add(front(cam, "nek", NEK, -0.45, 0, -2.2, { prop: "payung", facing: -1, look: -1, expr: "smile_closed", headTilt: 3 }, 3, t, 0.4), 0.8);
  }
  if (id === "lari") {
    const u = span(t, tm(12.92), tm(16.6)), x = lerp(-2.4, 3.0, u);
    add(front(cam, "nek", NEK, x, 0 + (u < 1 ? 0.025 * Math.abs(Math.sin(t * 11)) : 0), -1.6, { mode: "stroll", phase: t * 2.4, lift: 90, prop: "payung", facing: 1, look: 1, expr: "smile", tilt: 4 }, 3, t, 0.4), 0.8);
  }
  if (id === "anto") {
    const ax = 3.3, az = -2.5, w: V3 = [ax - 0.5, 1.28, az + 0.2];
    add(front(cam, "anto", ANTO, ax, 0, az, { facing: -1, look: -1, expr: talk(t, "grin", "smile_closed", 4), armL: reach(ax, az, w), headTilt: 3 }, 7, t, 1.3), 0.7);
    card("jas", 128, 128, jas, w[0] - 0.04, w[1] + 0.06, w[2] + 0.1, 0.32, 0.32);
    const shake = t > tm(18.4) && t < tm(20.7) ? 7 * Math.sin((t - tm(18.4)) * 11) : 0;
    add(front(cam, "nek", NEK, 2.1, 0, -2.2, { prop: "payung", facing: 1, look: 1, expr: "smile_closed", headTilt: shake }, 3, t, 0.4), 0.8);
  }
  // ---- 3. dapur ----
  const NX = D - 0.7, NZ = -1.2, RX = D + 0.05, RZ = -0.95;
  if (id === "malam") {
    add(front(cam, "nek", NEK, NX, 0, NZ, { prop: "payung", facing: 1, look: 1, expr: "tender", headTilt: -2 }, 3, t, 0.4), 0.8);
    add(front(cam, "raka", RAKA, RX, 0, RZ, { facing: -1, look: -1, expr: t > tm(21.9) && t < tm(24.9) ? talk(t, "smile", "tender", 5) : "smile", headTilt: 4 }, 4, t, 1.1), 0.5);
  }
  if (id === "rusak") {
    add(front(cam, "nek", NEK, NX, 0, NZ, { prop: "payung", facing: 0, look: 0, expr: t > tm(26.0) ? talk(t, "tender", "smile_closed", 4) : "tender", headTilt: -2 }, 3, t, 0.4), 0.8);
  }
  if (id === "foto" || id === "pesan") {
    const nx = D + 1.85, nz = -2.5, w: V3 = [FOTO[0] + 0.28, 1.5, FOTO[2] + 0.1];
    const pointing = id === "foto" ? t > tm(28.5) : false;
    add(front(cam, "nek", NEK, nx, 0, nz, { prop: pointing ? null : "payung", armL: pointing ? reach(nx, nz, w) : undefined, facing: -1, look: -1, expr: id === "pesan" ? talk(t, "whisper", "tender", 4) : "tender", headTilt: -3 }, 3, t, 0.4), 0.8);
    add(front(cam, "raka", RAKA, D + 0.75, 0, -1.2, { facing: 1, look: 1, expr: "neutral", headTilt: 3 }, 4, t, 1.1), 0.5);
  }
  if (id === "ibu") {
    const ix = D + 2.85, iz = -2.2, ph = t * 3.2;
    const w: V3 = [D + 2.55 + 0.05 * Math.cos(ph), 1.1, -2.7 + 0.05 * Math.sin(ph)];
    add(front(cam, "ibu", IBU, ix, 0, iz, { facing: -1, look: -1, expr: "tender", armL: reach(ix, iz, w), headTilt: 9 }, 9, t, 0.6), 0.7);
    card(`steam|${Math.floor(t * 30) % 48}`, 128, 256, steam(Math.floor(t * 30) % 48), D + 2.55, 1.5, -2.65, 0.55, 1.1, true);
  }
  if (id === "basah") {
    add(front(cam, "nek", NEK, D - 1.6, 0, -2.4, { prop: "payung", facing: -1, look: -1, expr: "wistful", headTilt: -4 - 2 * span(t, tm(38), tm(40)) }, 3, t, 0.4), 0.8);
  }
  // ---- 4. halte ----
  const HX = H - 0.4, HZ = -0.3;
  if (id === "halte" || id === "sendiri") {
    add(front(cam, "nek", NEK, HX, 0, HZ, { prop: "payung", facing: 1, look: 1, expr: "wistful", headTilt: -3 }, 3, t, 0.4), 0.8);
  }
  if (id === "lari2") {
    const u = span(t, tm(46.75), tm(48.1)), rx = lerp(H - 3.2, H - 1.0, u), run = u < 1;
    add(front(cam, "nek", NEK, HX, 0, HZ, { prop: "payung", facing: -1, look: -1, expr: "shock", headTilt: -3 }, 3, t, 0.4), 0.8);
    add(front(cam, "raka", RAKA, rx, run ? 0.03 * Math.abs(Math.sin(t * 15)) : 0, -0.1, { mode: "stroll", phase: t * 3.2, lift: 100, facing: 1, look: 1, expr: "grin", tilt: run ? 5 : 0 }, 4, t, 1.1), 0.5);
  }
  if (id === "berdua" || id === "tawa") {
    const rx = H - 1.0, w: V3 = [H - 0.72, 0.7, -0.2];
    add(front(cam, "nek", NEK, HX, 0, HZ, { prop: "payung", armL: reach(HX, HZ, w), facing: -1, look: -1, expr: id === "tawa" ? (t > tm(52.2) ? "laugh" : "tender") : "tender", headTilt: -3 }, 3, t, 0.4), 0.8);
    add(front(cam, "raka", RAKA, rx, 0, -0.1, { armR: reach(rx, -0.1, w), facing: 1, look: 1, expr: id === "berdua" && t > tm(48.4) && t < tm(50.0) ? talk(t, "grin", "smile", 5) : "grin", headTilt: 5 }, 4, t, 1.1), 0.5);
    if (id === "tawa") {
      const a = span(t, tm(52.1), tm(52.6));
      card("glint1", 128, 128, spark, HX - 0.07, 1.36, HZ + 0.05, 0.07 * a, 0.07 * a, false, 0.4);
      card("glint2", 128, 128, spark, HX + 0.12, 1.34, HZ + 0.05, 0.05 * a, 0.05 * a, false, 0.2);
    }
  }
  if (id === "klik") {
    const open = t >= tm(54.9), w: V3 = [H - 0.72, 0.7, -0.2];
    add(front(cam, "nek", NEK, HX, 0, HZ, { prop: open ? "payung_buka" : "payung", armL: open ? undefined : reach(HX, HZ, w), facing: -1, look: -1, expr: open ? "smile_closed" : "laugh", headTilt: -2 }, 3, t, 0.4), 0.8);
    add(front(cam, "raka", RAKA, HX + 0.5, 0, -0.1, { facing: 1, look: 0, expr: open ? "relief" : "grin", headTilt: 3 }, 4, t, 1.1), 0.5);
    const b = span(t, tm(54.9), tm(55.5)) * (1 - span(t, tm(55.5), tm(56.0)));
    if (b > 0.02) card(`burst|${q(b, 10)}`, 256, 256, burst(clamp01(span(t, tm(54.9), tm(55.7)))), HX + 0.22, 2.0, HZ + 0.05, 1.2 * (0.5 + b), 1.2 * (0.5 + b));
  }
  if (id === "pulang") {
    const u = span(t, tm(56.9), tm(61.1)), x = lerp(H - 0.6, H + 1.6, u), ph = t * 1.5;
    add(front(cam, "nek", NEK, x, 0.012 * Math.abs(Math.sin(ph * 6.28)), -0.4, { mode: "stroll", phase: ph, lift: 40, prop: "payung_buka", facing: 1, look: 1, expr: "smile_closed", headTilt: -1 }, 3, t, 0.4), 0.8);
    add(front(cam, "raka", RAKA, x + 0.55, 0.012 * Math.abs(Math.sin(ph * 6.28 + 1)), -0.3, { mode: "stroll", phase: ph + 0.25, lift: 50, facing: 1, look: 1, expr: "grin", headTilt: 2 }, 4, t, 1.1), 0.5);
  }
  return out;
};
