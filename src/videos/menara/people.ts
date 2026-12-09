// "Lampu Menara yang Dinyalakan Siang Hari". Tokoh dan efek gambar per waktu: stage(t) mengembalikan kartu tokoh dan efek.
import { Pen, bodyFront, fxContact, Outfit, FrontOpts } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import TALK from "./talk.json";
import { shotAt, span, clamp01, lerp, V3, Cam, OXS, OXB, OXD, OXT, GAL_Y, PIER_Y, kakekX, kakekStairX, stairY, boatPos } from "./story";

// ---- enam tokoh, masing-masing beda bentuk, rambut/penutup kepala, dan pakaian ----
const DINA: Outfit = { jacket: "#f2c23a", pants: "#f2c23a", boots: "#ffffff", dress: "#f0b82a", pattern: "#fff6d8", hat: "kuncir", hair: "#2a1e1a", skin: "#d9a070", build: "kid" };
const KAKEK: Outfit = { jacket: "#35557a", pants: "#3a3f52", boots: "#2a2420", hat: "cap", cap: "#1f3350", moustache: "#ececec", glasses: "#4a3a2a", skin: "#c99067", buttons: "#e8c45a" };
const HAJI: Outfit = { jacket: "#e6efe2", pants: "#2f6f5a", boots: "#5a3b2a", dress: "#2f6f5a", pattern: "#b8d8c8", hat: "peci", cap: "#f2efe6", moustache: "#d8d8d8", skin: "#b9805a", build: "stout" };
const UJANG: Outfit = { jacket: "#8a9bb0", pants: "#3a3f52", boots: "#2a2420", hat: "cap", cap: "#2d4a7a", moustache: "#2a201a", skin: "#b9805a", buttons: "#d9dde0", build: "stout" };
const WARSIH: Outfit = { jacket: "#c0603a", pants: "#c0603a", boots: "#3a2a22", dress: "#c0603a", pattern: "#f4e4c4", hat: "sanggul", hair: "#2a1e1a", apron: "#f4efe0", skin: "#c99067" };
const DODI: Outfit = { jacket: "#f6f4ee", pants: "#2a4a7a", boots: "#2a2a2a", hat: "cap", cap: "#2f6fb0", glasses: "#333333", skin: "#f5c9a0", build: "kid" };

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


const contact = (x: number, y: number, z: number, w: number): FxPlace => ({ key: "c|blob|", cw: 128, ch: 128, draw: (p) => fxContact(p, "#6a5a6c"), x, y: y + 0.006, z, w, h: w * 0.45, flat: true });

/** mulut berbicara menurut suara asli (bukaan dan bentuk per frame) selama tokoh itu berbicara antara a dan b detik */
const speak = (t: number, a: number, b: number): FrontOpts => {
  if (t < a || t > b) return {};
  const i = Math.max(0, Math.min(TALK.say.length - 1, Math.round(t * 30)));
  return { say: TALK.say[i], shape: TALK.shape[i], headTilt: (TALK.say[i] - 0.4) * -3 };
};

// ---------------- panggung ----------------
const D = OXD, B = OXB, S = OXS, T = OXT;
export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  const id = shotAt(t).s.id;
  const add = (p: Person, shadow = 0) => { out.places.push(p); if (shadow) out.fx.push(contact(p.x, p.y, p.z, shadow)); };
  const reach = (x: number, y: number, z: number, w: V3): [number, number] => hand(cam, x, y, z, w);
  const run = (t: number) => 0.03 * Math.abs(Math.sin(t * 15));
  const sway = (k: number, a = 4) => a * Math.sin(t * k);

  // ---- warung nasi: semua orang menertawakan ----
  if (id === "warung") {
    add(front(cam, "warsih", WARSIH, D - 1.0, 0, -1.8, { facing: 1, look: 1, expr: "laugh", headTilt: sway(8, 5) }, 21, t, 0.7), 0.6);
    add(front(cam, "ujang", UJANG, D + 0.4, 0, -1.1, { facing: -1, look: -1, expr: "laugh", armR: reach(D + 0.4, 0, -1.1, [D + 0.75, 0.85, -0.9]), headTilt: sway(9, 6), tilt: sway(9, 3) }, 22, t, 0.3), 0.8);
    add(front(cam, "dodi", DODI, D + 1.6, 0, -0.5, { facing: -1, look: -1, expr: "laugh", headTilt: -sway(7, 5) }, 23, t, 1.1), 0.5);
  }
  if (id === "ujung") {
    const pt = 0.06 * Math.sin(t * 3);
    add(front(cam, "warsih", WARSIH, D - 0.7, 0, -1.9, { facing: 1, look: 1, expr: "grin", headTilt: sway(6, 4) }, 21, t, 0.7), 0.6);
    add(front(cam, "ujang", UJANG, D + 0.6, 0, -1.6, { facing: 0, look: -1, expr: "grin", armR: reach(D + 0.6, 0, -1.6, [D + 1.05, 2.15 + pt, -1.5]), ...speak(t, 7.5, 9.9), headTilt: -4 + sway(5, 3) + (speak(t, 7.5, 9.9).headTilt ?? 0) }, 22, t, 0.3), 0.8);
    add(front(cam, "dodi", DODI, D + 1.6, 0, -0.8, { facing: -1, look: -1, expr: "smile", headTilt: sway(6, 4) }, 23, t, 1.1), 0.5);
  }
  // ---- Kakek berjalan ke menara ----
  if (id === "jalan") {
    const x = kakekX(t), moving = t < 13.55;
    add(front(cam, "kakek", KAKEK, x, moving ? 0.012 * Math.abs(Math.sin(t * 9)) : 0, 2.5, { mode: "stroll", phase: t * 1.7, lift: moving ? 60 : 0, facing: 1, look: 1, expr: "smile_closed" }, 16, t, 0.9), 0.8);
  }
  if (id === "pintu") {
    if (t < 14.75) add(front(cam, "kakek", KAKEK, -0.05, 0, -1.0, { facing: 0, look: 0, expr: "smile_closed", armR: reach(-0.05, 0, -1.0, [0.38, 1.1, -1.95]), headTilt: sway(2, 3) }, 16, t, 0.9), 0.8);
  }
  if (id === "tanya") {
    add(front(cam, "dina", DINA, -0.55, 0, -0.1, { facing: 1, look: 1, expr: "smile_closed", ...speak(t, 16.0, 18.0), headTilt: 4 + sway(3, 2) }, 24, t, 0.5), 0.5);
    add(front(cam, "kakek", KAKEK, 0.85, 0, -0.4, { facing: -1, look: -1, expr: "smile_closed", headTilt: -3 }, 16, t, 0.9), 0.8);
  }
  if (id === "laut") {
    add(front(cam, "kakek", KAKEK, -1.5, 0, -10.3, { facing: -1, look: -1, expr: "wistful", headTilt: sway(1.4, 2) }, 16, t, 0.9), 0.8);
  }
  // ---- dermaga ----
  if (id === "dermaga") {
    add(front(cam, "ujang", UJANG, B + 0.9, PIER_Y, -2.8, { facing: 0, look: -1, expr: "nervous", headTilt: -3 }, 22, t, 0.3), 0.8);
  }
  if (id === "tengah") {
    const p = boatPos(0, t);
    add(front(cam, "haji", HAJI, p[0], p[1] + 0.42, p[2] - 0.2, { facing: 0, look: -1, expr: "nervous", headTilt: sway(1.7, 4) }, 25, t, 1.3), 0.8);
  }
  // ---- tangga menara ----
  if (id === "tangga") {
    const x = kakekStairX(t), moving = t < 34.7, y = stairY(x);
    add(front(cam, "kakek", KAKEK, x, y + (moving ? run(t) : 0), -0.6, { mode: "stroll", phase: t * 3.4, lift: moving ? 110 : 0, facing: 1, look: 1, expr: "stern", tilt: moving ? 7 : 0 }, 16, t, 0.9), 0.7);
  }
  if (id === "nyala" || id === "nyalakan") {
    const lit = id === "nyala" ? t > 35.3 : true;
    add(front(cam, "kakek", KAKEK, 0.55, GAL_Y + 0.12, -1.75, { facing: -1, look: -1, expr: id === "nyalakan" ? "tender" : lit ? "relief" : "stern", armL: reach(0.55, GAL_Y + 0.12, -1.75, [0.15, GAL_Y + 1.15, -2.7]), headTilt: -3 }, 16, t, 0.9), 0.8);
  }
  if (id === "muncul") {
    const p = boatPos(0, t), a = span(t, 39.8, 41.2);
    add(front(cam, "haji", HAJI, p[0], p[1] + 0.42, p[2] - 0.2, { facing: 0, look: 0, expr: a > 0.5 ? "relief" : "nervous", headTilt: sway(1.7, 4) }, 25, t, 1.3), 0.8);
  }
  // ---- Pak Haji turun ----
  if (id === "haji") {
    add(front(cam, "haji", HAJI, B, PIER_Y, -7.0, { facing: 0, look: 0, expr: "tender", headTilt: 4 + sway(1.5, 2) }, 25, t, 1.3), 0.9);
  }
  if (id === "kalau") {
    add(front(cam, "haji", HAJI, B, PIER_Y, -7.0, { facing: 0, look: 0, expr: "tender", armL: reach(B, PIER_Y, -7.0, [B + 0.18, PIER_Y + 1.05, -6.9]), ...speak(t, 45.1, 48.8), headTilt: 5 + sway(3, 3) + (speak(t, 45.1, 48.8).headTilt ?? 0) }, 25, t, 1.3), 0.9);
  }
  // ---- Kakek tersenyum ----
  if (id === "senyum") {
    add(front(cam, "dina", DINA, -0.05, 0, -0.5, { facing: 1, look: 1, expr: "smile", headTilt: 5 + sway(2, 2) }, 24, t, 0.5), 0.5);
    add(front(cam, "kakek", KAKEK, 0.8, 0, -0.7, { facing: -1, look: 1, expr: "smile_closed", headTilt: -4 * span(t, 49.8, 50.6) }, 16, t, 0.9), 0.8);
  }
  // ---- ayah yang tak pulang ----
  if (id === "dulu") {
    add(front(cam, "kakek", KAKEK, B - 0.4, PIER_Y, -8.0, { facing: -1, look: -1, expr: "wistful", headTilt: -4 + sway(1.2, 2) }, 16, t, 0.9), 0.8);
  }
  // ---- ajakan: Dina dan Kakek memandang lampu ----
  if (id === "ajakan") {
    add(front(cam, "dina", DINA, -0.3, 0, 0.5, { facing: 1, look: 1, expr: "smile", ...speak(t, 62.0, 68.6), headTilt: 6 + sway(1.6, 2) }, 24, t, 0.5), 0.5);
    add(front(cam, "kakek", KAKEK, 0.7, 0, 0.5, { facing: -1, look: -1, expr: "smile_closed", headTilt: -4 }, 16, t, 0.9), 0.8);
  }
  return out;
};
