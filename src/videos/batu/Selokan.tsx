// "Anak Itu Mengirim Surat Lewat Aliran Selokan": dunia realistis (three.js) + tokoh kartun tinta lembut.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, SMAAEffect, SMAAPreset } from "postprocessing";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { Pool, Actor, Fx } from "../bridge/cast";
import { CHAR } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pen, bodyFront, fxContact, Outfit, FrontOpts } from "../bridge/toon";
import { LIGHTS as OLIGHTS } from "../menara/lights";
import { T, mat, plain, box, rod, sh, palm, hash, flatFbm, mix, cl, ss, softInk, addRidge } from "../menara/real";
import type { Look } from "../menara/real";
import TALK from "./talk_selokan.json";

export const SELOKAN_FRAMES = 1767;
const FPS = 30;
type V = [number, number, number];
type LN = "siang" | "kabut" | "senja" | "kelas";

const SORE: Look = { el: 13, az: 250, col: "#ffd2a0", I: 4.0, hemi: ["#a9c0e0", "#7a6a50", 0.8], fog: "#e6d6c0", fogD: 0.008, turb: 4, ray: 1.4, mie: 0.005, mieG: 0.85, water: "#1c3a3a", exp: 1, bloom: 0.35, lamp: 0, fill: 0.7, fillCol: "#bcd0ee" };
const SENJA2: Look = { el: 6, az: 250, col: "#ffb070", I: 4.4, hemi: ["#9fb0d8", "#6a5a4a", 0.8], fog: "#f0c9a0", fogD: 0.01, turb: 5, ray: 1.6, mie: 0.007, mieG: 0.9, water: "#27403f", exp: 1, bloom: 0.55, lamp: 0, fill: 0.8, fillCol: "#c6d0ee" };
const DUSK: Look = { el: 2, az: 250, col: "#ff8f66", I: 2.2, hemi: ["#6f86bd", "#3a3548", 1.0], fog: "#8a8fb8", fogD: 0.012, turb: 5, ray: 2, mie: 0.006, mieG: 0.9, water: "#18283a", exp: 1, bloom: 0.6, lamp: 0, fill: 0.9, fillCol: "#8fa6e0" };

const NMA = (o: Partial<Outfit>): Outfit => ({ boots: "#4a3b2c", ...o } as Outfit);
const LARAS: Outfit = NMA({ jacket: "#f2c14e", pants: "#f2c14e", dress: "#f2c14e", pattern: "#fff6dc", hat: "kuncir", hair: "#2a1e1a", skin: "#e8b88a", build: "kid", boots: "#e0525e" });
const AKU: Outfit = NMA({ jacket: "#f2f0e8", pants: "#2f4a8a", hat: "hair", hair: "#1d1816", skin: "#d9a070", boots: "#2a2420" });
const PAKRT: Outfit = NMA({ jacket: "#5a4a7a", pants: "#2f2f36", hat: "peci", cap: "#161616", moustache: "#2a201a", skin: "#b9805a", build: "stout", buttons: "#e8c45a", glasses: "#3a3028" });
const WARTI: Outfit = NMA({ jacket: "#d98a3a", pants: "#6a4a3a", dress: "#d98a3a", pattern: "#fff0cc", hat: "sanggul", hair: "#b9b2a6", skin: "#c99067", apron: "#f4f0e6", build: "stout" });
const UJANG: Outfit = NMA({ jacket: "#4a5a3a", pants: "#6a5a3a", hat: "caping", cap: "#c9a45a", moustache: "#2a201a", skin: "#b5784f", boots: "#2a2420" });
const IBU: Outfit = NMA({ jacket: "#3a7a8a", pants: "#3a7a8a", dress: "#3a7a8a", pattern: "#d7eef0", hat: "kerudung", cap: "#efe6d0", skin: "#d9a070" });
const JOKO: Outfit = NMA({ jacket: "#3a7a4a", pants: "#6a5a3a", hat: "cap", cap: "#e2a53c", skin: "#d9a070", build: "kid", boots: "#2a2420" });
const RINA: Outfit = NMA({ jacket: "#e0525e", pants: "#e0525e", dress: "#e0525e", pattern: "#fff1f2", hat: "panjang", hair: "#2a1e1a", skin: "#f5c9a0", build: "kid", boots: "#ffffff" });

// ---------------- helper tokoh (sama pola dengan people.ts) ----------------
const SU = 0.00216;
const q = (v: number, n = 100) => Math.round(v * n) / n;
const key = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
type Cam = { p: V; l: V; fov: number };
type Pl = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; size: [number, number, number]; yaw?: number };
const res = (cam: Cam, x: number, y: number, z: number): [number, number, number] => {
  const d = Math.hypot(cam.p[0] - x, cam.p[1] - y - 1.2, cam.p[2] - z);
  const ppu = (SU * 1920) / (2 * d * Math.tan((cam.fov * Math.PI) / 360));
  const k = Math.max(1, Math.min(3, Math.ceil(ppu * 0.75 * 2) / 2));
  return [600 * k, 1000 * k, k];
};
const blink = (t: number, off: number) => { const u = (t + off) % 2.7; return u < 0.05 ? 0.5 : u < 0.13 ? 1 : u < 0.17 ? 0.5 : 0; };
const hand = (cam: Cam, x: number, y: number, z: number, w: V): [number, number] => {
  const [cx, cy, cz] = cam.p;
  const len = Math.hypot(cx - x, cz - z) || 1, nx = (cx - x) / len, nz = (cz - z) / len;
  const k = ((x - cx) * nx + (z - cz) * nz) / ((w[0] - cx) * nx + (w[2] - cz) * nz);
  const hx = cx + (w[0] - cx) * k, hy = cy + (w[1] - cy) * k, hz = cz + (w[2] - cz) * k;
  return [300 + ((hx - x) * nz - (hz - z) * nx) / SU, 975 - (hy - y) / SU];
};
const speak = (t: number, a: number, b: number): FrontOpts => {
  if (t < a || t > b) return {};
  const i = Math.max(0, Math.min(TALK.say.length - 1, Math.round(t * FPS)));
  return { say: TALK.say[i], shape: TALK.shape[i], headTilt: (TALK.say[i] - 0.4) * -3 };
};


// ---------------- lokasi dan kamera ----------------
export const OX = [0, 200, 400, 600, 800];
export const CZ0 = -0.2, CZ1 = -1.7, WY = -0.2; // tepi dekat, tepi jauh, permukaan air selokan
type CamK = { p: V; l: V; f: number };
export type Shot = { id: string; a: number; b: number; loc: 0 | 1 | 2 | 3 | 4; look: Look; light: LN; c0: CamK; c1: CamK };
const C = (loc: number, p: V, l: V, f: number): CamK => ({ p: [p[0] + OX[loc], p[1] + (loc === 4 || p[1] > 3 ? 0 : 0.45), p[2]], l: [l[0] + OX[loc], l[1], l[2]], f });
export const SHOTS: Shot[] = [
  { id: "s1", a: 0, b: 3.6, loc: 0, look: SORE, light: "siang", c0: C(0, [-1.4, 4.2, 8.6], [0, -0.1, -1.0], 44), c1: C(0, [0.8, 3.6, 7.4], [0, -0.1, -1.0], 44) },
  { id: "s2", a: 3.6, b: 6.8, loc: 0, look: SORE, light: "siang", c0: C(0, [0.1, 1.0, 3.9], [0.1, 0.75, 0.4], 36), c1: C(0, [0.1, 1.0, 3.4], [0.1, 0.75, 0.4], 36) },
  { id: "s3", a: 6.8, b: 8.3, loc: 0, look: SORE, light: "siang", c0: C(0, [0.5, 1.6, 5.4], [0.55, 0.3, -0.2], 40), c1: C(0, [0.8, 1.5, 4.8], [0.9, 0.3, -0.2], 40) },
  { id: "s4", a: 8.3, b: 10.0, loc: 0, look: SORE, light: "siang", c0: C(0, [2.4, 1.4, 7.4], [2.4, 0.9, 0.4], 40), c1: C(0, [2.4, 1.4, 6.8], [2.4, 0.9, 0.4], 40) },
  { id: "s5", a: 10.0, b: 12.2, loc: 0, look: SORE, light: "siang", c0: C(0, [2.1, 1.0, 3.9], [2.1, 0.7, 0.5], 36), c1: C(0, [2.1, 1.0, 3.4], [2.1, 0.7, 0.5], 36) },
  { id: "s6", a: 12.2, b: 13.6, loc: 0, look: SORE, light: "siang", c0: C(0, [4.0, 1.5, 5.4], [4.0, 1.1, 0.4], 40), c1: C(0, [4.0, 1.5, 5.0], [4.0, 1.1, 0.4], 40) },
  { id: "s7", a: 13.6, b: 15.8, loc: 0, look: SORE, light: "siang", c0: C(0, [4.0, 1.4, 4.5], [4.0, 1.1, 0.4], 38), c1: C(0, [4.0, 1.4, 3.9], [4.0, 1.1, 0.4], 38) },
  { id: "s8", a: 15.8, b: 18.8, loc: 0, look: SORE, light: "siang", c0: C(0, [0.9, 1.5, 6.6], [0.9, 0.5, 0], 40), c1: C(0, [0.8, 1.4, 5.8], [0.8, 0.5, 0], 40) },
  { id: "s9", a: 18.8, b: 21.6, loc: 0, look: SORE, light: "siang", c0: C(0, [-0.5, 1.4, 7.0], [-0.5, 0.9, 0.3], 40), c1: C(0, [-0.5, 1.35, 6.4], [-0.5, 0.9, 0.3], 40) },
  { id: "s10", a: 21.6, b: 24.7, loc: 0, look: SORE, light: "siang", c0: C(0, [0.2, 1.5, 6.2], [0.2, 0.7, 0.2], 40), c1: C(0, [2.6, 1.5, 6.2], [2.6, 0.7, 0.2], 40) },
  { id: "s11", a: 24.7, b: 26.1, loc: 1, look: SORE, light: "siang", c0: C(1, [0.2, 1.6, 6.6], [0.2, 0.8, 0], 40), c1: C(1, [1.6, 1.6, 6.6], [1.6, 0.8, 0], 40) },
  { id: "s12", a: 26.1, b: 27.4, loc: 2, look: SORE, light: "siang", c0: C(2, [0.2, 1.6, 6.6], [0.2, 0.8, 0], 40), c1: C(2, [1.4, 1.6, 6.6], [1.4, 0.8, 0], 40) },
  { id: "s13", a: 27.4, b: 29.2, loc: 3, look: SORE, light: "siang", c0: C(3, [0.2, 1.8, 8.0], [1.0, 0.5, -0.8], 42), c1: C(3, [1.0, 1.7, 7.0], [1.4, 0.5, -0.8], 42) },
  { id: "s14", a: 29.2, b: 31.3, loc: 3, look: SORE, light: "siang", c0: C(3, [0.7, 1.5, 6.6], [0.7, 0.8, 0.2], 40), c1: C(3, [0.9, 1.4, 5.8], [0.9, 0.8, 0.2], 40) },
  { id: "s15", a: 31.3, b: 33.1, loc: 3, look: SORE, light: "siang", c0: C(3, [1.4, 1.4, 4.4], [1.4, 1.1, 0.4], 36), c1: C(3, [1.4, 1.4, 3.9], [1.4, 1.1, 0.4], 36) },
  { id: "s16", a: 33.1, b: 36.5, loc: 3, look: SORE, light: "siang", c0: C(3, [1.4, 1.35, 3.6], [1.4, 1.2, 0.4], 34), c1: C(3, [1.4, 1.35, 3.2], [1.4, 1.2, 0.4], 34) },
  { id: "s17", a: 36.5, b: 39.2, loc: 3, look: SORE, light: "siang", c0: C(3, [1.4, 1.4, 5.0], [1.4, 1.1, 0.4], 38), c1: C(3, [1.4, 1.4, 4.4], [1.4, 1.1, 0.4], 38) },
  { id: "s18", a: 39.2, b: 41.3, loc: 4, look: DUSK, light: "kabut", c0: C(4, [0.2, 1.2, 5.0], [0.2, 0.9, 0.8], 38), c1: C(4, [0.2, 1.2, 4.2], [0.2, 0.9, 0.8], 38) },
  { id: "s19", a: 41.3, b: 43.2, loc: 3, look: SENJA2, light: "senja", c0: C(3, [0.4, 1.3, 5.6], [0.4, 1.0, 0.5], 38), c1: C(3, [0.4, 1.3, 4.8], [0.4, 1.0, 0.5], 38) },
  { id: "s20", a: 43.2, b: 45.2, loc: 0, look: SENJA2, light: "senja", c0: C(0, [0.4, 1.0, 4.4], [0.4, 0.4, -0.2], 38), c1: C(0, [0.4, 0.9, 3.7], [0.4, 0.3, -0.4], 38) },
  { id: "s21", a: 45.2, b: 47.3, loc: 0, look: SENJA2, light: "senja", c0: C(0, [0.9, 0.55, 2.8], [0.9, -0.1, -0.9], 34), c1: C(0, [0.9, 0.5, 2.3], [0.9, -0.1, -0.9], 34) },
  { id: "s22", a: 47.3, b: 49.6, loc: 0, look: SENJA2, light: "senja", c0: C(0, [-0.8, 1.5, 7.2], [-0.6, 0.9, 0.4], 40), c1: C(0, [0.0, 1.5, 6.4], [0.1, 0.9, 0.4], 40) },
  { id: "s23", a: 49.6, b: 52.0, loc: 0, look: SENJA2, light: "senja", c0: C(0, [0.2, 1.3, 4.6], [0.2, 0.9, 0.5], 38), c1: C(0, [0.2, 1.3, 3.9], [0.2, 0.9, 0.5], 38) },
  { id: "s24", a: 52.0, b: 59.0, loc: 0, look: SENJA2, light: "senja", c0: C(0, [0.4, 1.5, 7.4], [0.4, 0.8, 0.2], 42), c1: C(0, [1.2, 3.2, 15.5], [0.6, 0.4, -1.0], 44) },
];
const shotAt = (t: number) => { for (let i = 0; i < SHOTS.length; i++) if (t < SHOTS[i].b) return i; return SHOTS.length - 1; };
const ease = (u: number) => u * u * (3 - 2 * u);
export const camOf = (S: Shot, t: number): Cam => {
  const u = ease(cl((t - S.a) / (S.b - S.a))), m = (a: V, b: V): V => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
  return { p: m(S.c0.p, S.c1.p), l: m(S.c0.l, S.c1.l), fov: mix(S.c0.f, S.c1.f, u) };
};
export const FLOW = 0.55;

// ---------------- panggung ----------------
type Boat = { x: number; y?: number; z: number; rot?: number; glow?: number };
type Prop = { kind: "paper" | "phone" | "flash" | "letter" | "hook" | "phonegrid"; at: V; to?: V; k?: number };
export type CastOut = { places: Pl[]; fx: any[]; boats: Boat[]; props: Prop[] };
export const cast = (t: number, S: Shot, cam: Cam): CastOut => {
  const out: CastOut = { places: [], fx: [], boats: [], props: [] };
  const ox = OX[S.loc], id = S.id, u = cl((t - S.a) / (S.b - S.a));
  const sway = (k: number, a = 4) => a * Math.sin(t * k);
  const add = (who: string, o: Outfit, lx: number, lz: number, fo: FrontOpts, seed: number, off: number, shadow = 0.6, dy = 0) => {
    const x = ox + lx, y = dy, z = lz;
    const opts: FrontOpts = { mode: "stand", seed, light: -Math.PI * 0.3, ...fo, blink: blink(t, off) };
    const size = res(cam, x, y, z);
    out.places.push({ key: `${who}|${size[2]}|${key(opts)}`, draw: (p: Pen) => bodyFront(p, o, opts), x, y, z, size });
    if (shadow) out.fx.push({ key: "c|blob|", cw: 128, ch: 128, draw: (p: Pen) => fxContact(p, "#5a4a5c"), x, y: y + 0.006, z, w: shadow, h: shadow * 0.45, flat: true });
  };
  const R = (lx: number, lz: number, w: V, dy = 0): [number, number] => hand(cam, ox + lx, dy, lz, [ox + w[0], w[1], w[2]]);
  const W = (lx: number, w: V): V => [ox + lx, w[1], w[2]];
  const walk = (k: number) => 0.025 * Math.abs(Math.sin(t * k));
  const boat = (x: number, o: Partial<Boat> = {}) => out.boats.push({ x: ox + x, z: -0.95, ...o });
  const spk = (a: number, b: number) => speak(t, a, b);

  if (id === "s1") boat(-0.9 + FLOW * t);
  if (id === "s2") {
    add("laras", LARAS, 0.1, 0.45, { mode: "sit", facing: 0, look: 0, expr: "smile_closed", headTilt: 4 + sway(1.2, 2), armL: R(0.1, 0.45, [-0.05, 0.3, 0.85]), armR: R(0.1, 0.45, [0.25, 0.3 + 0.03 * Math.sin(t * 6), 0.85]) }, 41, 0.3, 0.6);
    out.props.push({ kind: "paper", at: W(0.1, [0, 0.3, 0.9]), k: u });
  }
  if (id === "s3") {
    const t0 = 7.3, drop = ss(t0, t0 + 0.35, t), lx = 0.45 + FLOW * Math.max(0, t - t0);
    add("laras", LARAS, 0.0, 0.4, { mode: "sit", facing: 1, look: 1, expr: "tender", tilt: 8, headTilt: sway(1.2, 2), armR: R(0.0, 0.4, [0.45, 0.2 - 0.0 * drop, 0.1]) }, 41, 0.3, 0.6);
    out.boats.push({ x: ox + lx, y: mix(0.2, WY + 0.02, drop), z: mix(0.15, -0.95, drop), rot: 0.2 });
  }
  if (id === "s4" || id === "s5") {
    boat(2.0 + FLOW * (t - 8.3));
    const sp = spk(10.18, 11.72);
    add("joko", JOKO, id === "s4" ? 2.0 : 2.1, 0.6, { facing: 1, look: 1, expr: "laugh", ...(id === "s5" ? sp : {}), headTilt: sway(8, 5) + (sp.headTilt ?? 0) }, 36, 0.9, 0.5);
    add("rina", RINA, id === "s4" ? 2.9 : 3.0, 0.9, { facing: -1, look: -1, expr: "laugh", headTilt: -sway(7, 5) }, 35, 0.2, 0.5);
  }
  if (id === "s6" || id === "s7") {
    const sp = spk(13.77, 15.27);
    add("rt", PAKRT, 4.0, 0.5, { facing: 0, look: 1, expr: id === "s6" ? "stern" : "stern", ...(id === "s7" ? sp : {}), headTilt: id === "s6" ? 10 * Math.sin((t - 12.2) * 9) : 3 + sway(4, 2) + (sp.headTilt ?? 0), armR: id === "s7" ? R(4.0, 0.5, [4.55, 0.95, 0.55]) : undefined }, 32, 0.8, 0.8);
  }
  if (id === "s8") {
    const t0 = 17.4, drop = ss(t0, t0 + 0.35, t), lx = 0.75 + FLOW * Math.max(0, t - t0);
    add("laras", LARAS, 0.3, 0.4, { mode: "sit", facing: 1, look: 1, expr: "smile_closed", tilt: 8, headTilt: sway(1.2, 2), armR: R(0.3, 0.4, [0.75, 0.2, 0.1]) }, 41, 0.3, 0.6);
    out.boats.push({ x: ox + lx, y: mix(0.2, WY + 0.02, drop), z: mix(0.15, -0.95, drop), rot: 0.2 });
    add("joko", JOKO, 1.9, 1.0, { facing: -1, look: -1, expr: "laugh", headTilt: -sway(7, 5) }, 36, 0.9, 0.5);
    add("rt", PAKRT, 2.7, 1.6, { facing: -1, look: -1, expr: "stern", headTilt: 3 }, 32, 0.8, 0.8);
  }
  if (id === "s9") {
    add("laras", LARAS, 0.7, 0.4, { mode: "sit", facing: 1, look: 1, expr: "smile_closed", headTilt: sway(1.2, 2) }, 41, 0.3, 0.6);
    add("aku", AKU, -1.5, 0.9, { facing: 1, look: 1, expr: t < 19.5 ? "nervous" : "wistful", tilt: -5, headTilt: 4 + sway(1.1, 2) }, 33, 0.7, 0.7);
    boat(1.3 + FLOW * (t - 18.8));
  }
  if (id === "s10") {
    const xc = mix(0.2, 2.6, ease(u));
    add("aku", AKU, xc - 0.5, 0.7, { mode: "stroll", phase: t * 1.7, lift: 60, facing: 1, look: 1, expr: "nervous", headTilt: sway(1.1, 2) }, 33, 0.7, 0.7, walk(9));
    boat(xc + 0.6);
  }
  if (id === "s11" || id === "s12") {
    const xc = mix(0.2, id === "s11" ? 1.6 : 1.4, ease(u));
    add("aku", AKU, xc - 0.5, 0.7, { mode: "stroll", phase: t * 1.7, lift: 60, facing: 1, look: 1, expr: "nervous" }, 33, 0.7, 0.7, walk(9));
    boat(xc + 0.6);
    if (id === "s12") add("warti", WARTI, xc + 0.4, -3.3, { facing: -1, look: 1, expr: "smile", headTilt: sway(2, 3), armR: R(xc + 0.4, -3.3, [xc + 0.9, 1.4 + 0.1 * Math.sin(t * 8), -3.2]) }, 37, 0.5, 0.8);
  }
  if (id === "s13") {
    const lx = mix(-0.8, 2.2, ease(u)), bx = mix(0.2, 2.5, ease(u));
    add("aku", AKU, lx, 0.8, { mode: "stroll", phase: t * 1.7, lift: 60, facing: 1, look: 1, expr: "nervous" }, 33, 0.7, 0.7, walk(9));
    boat(bx, { z: -0.95 });
  }
  if (id === "s14") {
    const pick = ss(29.6, 30.5, t), open = ss(30.6, 31.0, t);
    add("ujang", UJANG, 1.5, 0.5, { facing: -1, look: -1, expr: "smile_closed", tilt: -3 - 8 * Math.sin(Math.PI * pick), headTilt: 3, armR: R(1.5, 0.5, W(1.5, [0, mix(0.9, 1.15, ss(30.4, 30.7, t)), mix(-0.6, 0.65, pick)]).map((v, i) => (i === 0 ? v - OX[3] : v)) as V) }, 38, 0.6, 0.8);
    add("aku", AKU, -0.3, 1.5, { facing: 1, look: 1, expr: "nervous", tilt: -6, headTilt: 4 }, 33, 0.7, 0.7);
    if (t < 30.55) boat(mix(1.2, 1.6, pick), { y: mix(WY + 0.02, 0.9, ss(30.0, 30.55, t)), z: mix(-0.95, 0.6, ss(30.0, 30.55, t)) });
    out.props.push({ kind: "hook", at: [ox + 1.6, 0.9, 0.5], to: [ox + mix(1.2, 1.6, pick), mix(WY, 0.9, ss(30.0, 30.55, t)), mix(-0.95, 0.6, ss(30.0, 30.55, t))] });
    if (t >= 30.55) out.props.push({ kind: "letter", at: [ox + 1.45, 1.1, 0.65], k: open });
  }
  if (id === "s15" || id === "s16") {
    const sp = spk(33.3, 36.16);
    add("ujang", UJANG, 1.4, 0.5, { facing: 0, look: 0, expr: id === "s15" ? "smile_closed" : "tender", ...(id === "s16" ? sp : {}), headTilt: -4 + sway(2, 1.5) + (sp.headTilt ?? 0), armL: R(1.4, 0.5, [1.2, 1.12, 0.78]), armR: R(1.4, 0.5, [1.65, 1.12, 0.78]) }, 38, 0.6, 0.8);
    out.props.push({ kind: "letter", at: [ox + 1.43, 1.12, 0.8], k: 1 });
  }
  if (id === "s17") {
    const fl = ss(37.7, 37.78, t) * (1 - ss(37.78, 38.1, t));
    add("ujang", UJANG, 1.4, 0.5, { facing: 0, look: 0, expr: "smile", headTilt: -3 + sway(2, 1.5), armL: R(1.4, 0.5, [1.2, 1.12, 0.78]), armR: R(1.4, 0.5, [1.7, 1.28, 0.8]) }, 38, 0.6, 0.8);
    out.props.push({ kind: "letter", at: [ox + 1.28, 1.12, 0.8], k: 1 });
    out.props.push({ kind: "phone", at: [ox + 1.72, 1.28, 0.82] });
    if (fl > 0.01) out.props.push({ kind: "flash", at: [ox + 1.72, 1.28, 0.85], k: fl });
  }
  if (id === "s18") {
    add("ibu", IBU, 0.0, 0.5, { mode: "chair", facing: 0, look: 0, expr: t < 40.2 ? "wistful" : "tender", headTilt: 3 + sway(1.2, 1.5), armR: R(0.0, 0.5, [0.35, 1.0, 0.7]) }, 40, 0.5, 0.8);
    out.props.push({ kind: "phone", at: [ox + 0.36, 1.0, 0.72] });
  }
  if (id === "s19") {
    add("aku", AKU, 0.4, 0.7, { facing: 0, look: 0, expr: "wistful", headTilt: 2 + sway(1.3, 1.5) }, 33, 0.7, 0.7);
  }
  if (id === "s20") {
    add("laras", LARAS, 0.1, 0.4, { mode: "sit", facing: 1, look: 1, expr: "tender", tilt: 8, headTilt: sway(1.2, 2) }, 41, 0.3, 0.6);
    boat(0.7 + 0.35 * (t - 43.2), { rot: 0.15 });
  }
  if (id === "s21") boat(0.9 + 0.04 * Math.sin(t * 2), { z: -0.95, glow: 1 });
  if (id === "s22") {
    const lx = mix(-2.4, -0.1, ease(u));
    add("ibu", IBU, lx, 0.9, { mode: "stroll", phase: t * 1.6, lift: 55, facing: 1, look: 1, expr: "smile", headTilt: 3 }, 40, 0.5, 0.8, walk(8));
    add("laras", LARAS, 1.4, 0.45, { mode: "sit", facing: -1, look: -1, expr: "shock", headTilt: 3 }, 41, 0.3, 0.6);
    boat(0.8 + FLOW * (t - 47.3));
  }
  if (id === "s23") {
    const hug = ss(50.9, 51.4, t);
    add("ibu", IBU, mix(-0.5, 0.0, hug), 0.9, { facing: 1, look: 1, expr: "tender", headTilt: 3 + sway(1.4, 1.5), armR: R(mix(-0.5, 0.0, hug), 0.9, hug < 0.5 ? [0.0, 0.95, 1.0] : [0.55, 0.65, 0.95]) }, 40, 0.5, 0.8);
    add("laras", LARAS, mix(1.0, 0.55, hug), 0.8, { facing: -1, look: -1, expr: hug < 0.5 ? "shock" : "tender", headTilt: 3 + sway(2, 2) }, 41, 0.3, 0.6);
    if (hug < 0.5) out.props.push({ kind: "phonegrid", at: [ox + 0.4, 1.0, 1.05] });
  }
  if (id === "s24") {
    add("ibu", IBU, -0.5, 0.95, { facing: 1, look: 1, expr: "tender", headTilt: 2 + sway(1.4, 1.5), armR: R(-0.5, 0.95, [0.1, 0.65, 0.95]) }, 40, 0.5, 0.8);
    add("laras", LARAS, 0.2, 0.9, { facing: -1, look: -1, expr: "smile", headTilt: 3 + sway(2, 2) }, 41, 0.3, 0.6);
    add("aku", AKU, 1.4, 1.0, { facing: -1, look: -1, expr: "smile", headTilt: -2 + sway(1.2, 1.5) }, 33, 0.7, 0.7);
    add("ujang", UJANG, 3.6, 1.6, { facing: -1, look: -1, expr: "smile_closed" }, 38, 0.6, 0.8);
    add("rt", PAKRT, -2.6, 2.2, { facing: 1, look: 1, expr: "smile_closed" }, 32, 0.8, 0.8);
    add("warti", WARTI, -3.6, 1.8, { facing: 1, look: 1, expr: "smile" }, 37, 0.5, 0.8);
    add("joko", JOKO, 2.6, 2.1, { facing: -1, look: -1, expr: "smile" }, 36, 0.9, 0.5);
    add("rina", RINA, 3.3, 2.4, { facing: -1, look: -1, expr: "smile" }, 35, 0.2, 0.5);
    for (let i = 0; i < 9; i++) { const x = ((i * 1.37 + FLOW * (t - 52)) % 12) - 5; boat(x, { z: -0.7 - 0.5 * hash(i, 3), rot: 0.2 * Math.sin(t + i), glow: 0.5 }); }
  }
  return out;
};

// ---------------- dunia ----------------
const concrete = () => mat(T.plaster("#8d8d84", 0.9), { roughness: 0.95 });
const textPlane = (text: string, w: number, h: number, bg: string, fg: string, font = "bold 120px 'DejaVu Sans', sans-serif") => {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = Math.round((1024 * h) / w);
  const c = cv.getContext("2d")!; c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
  c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(10, 10, cv.width - 20, cv.height - 20);
  c.fillStyle = fg; c.font = font; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, cv.width / 2, cv.height / 2 + 6);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
};
const tufts = (G: THREE.Group, z: number, n: number, seed: number) => {
  const fm = new THREE.MeshStandardMaterial({ map: T.frond(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, color: "#6f9a3a" });
  for (let i = 0; i < n; i++) {
    const x = -40 + hash(seed, i, 1) * 80, g = new THREE.PlaneGeometry(0.5, 0.6, 1, 1); g.translate(0, 0.3, 0);
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(g, fm); m.position.set(x, 0, z + (hash(seed, i, 2) - 0.5) * 0.15); m.rotation.y = k * 1.05 + hash(seed, i, 3) * 3; m.rotation.x = -0.15 + hash(seed, i, k) * 0.3; G.add(m); }
  }
};
const house = (G: THREE.Group, x: number, z: number, w: number, c: string, seed: number) => {
  const m = mat(T.plaster(c, 0.6));
  box(G, m, x - w / 2, x + w / 2, 0, 2.7, z - 2.0, z + 2.0);
  for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.1, 2.5), mat(T.seng(), { side: THREE.DoubleSide })); sh(r); r.position.set(x, 3.3, z + s * 1.1); r.rotation.x = s * 0.45; G.add(r); }
  box(G, mat(T.wood("#4f3a26")), x - 0.45, x + 0.45, 0, 2.0, z + 2.0, z + 2.06);
  box(G, plain("#a8c4cc", { roughness: 0.1 }), x + w / 2 - 1.5, x + w / 2 - 0.6, 0.9, 1.8, z + 2.0, z + 2.05);
  box(G, plain("#a8c4cc", { roughness: 0.1 }), x - w / 2 + 0.6, x - w / 2 + 1.5, 0.9, 1.8, z + 2.0, z + 2.05);
  void seed;
};
const fence = (G: THREE.Group, x0: number, x1: number, z: number, h = 0.9) => {
  for (let x = x0; x <= x1; x += 0.32) rod(G, plain("#a58a4a", { roughness: 0.7 }), [x, 0, z], [x, h + 0.1 * hash(x, 1), z], 0.028);
  rod(G, plain("#a58a4a"), [x0, h * 0.35, z], [x1, h * 0.35, z], 0.026); rod(G, plain("#a58a4a"), [x0, h * 0.8, z], [x1, h * 0.8, z], 0.026);
};
const banana = (G: THREE.Group, x: number, z: number, h: number, s: number) => {
  rod(G, plain("#5f7a38", { roughness: 0.9 }), [x, 0, z], [x, h, z], 0.11);
  const fm = new THREE.MeshStandardMaterial({ map: T.frond(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7, color: "#7aa843" }), fg = new THREE.PlaneGeometry(1.0, 2.8, 1, 8); fg.translate(0, 1.4, 0);
  for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(fg, fm); m.position.set(x, h, z); m.rotation.order = "YXZ"; m.rotation.y = (k / 7) * Math.PI * 2 + s; m.rotation.x = -(Math.PI / 2 - 0.9 - (k % 3) * 0.15); m.castShadow = true; G.add(m); }
};
const buildCanal = (G: THREE.Group) => {
  const con = concrete(), grass = mat(T.grass(), { roughness: 1 }, 0.5), pave = mat(T.sand(), { roughness: 1 }, 0.8);
  box(G, con, -100, 100, -0.75, -0.0, CZ0 - 0.14, 0.32); // tepi dekat (trotoar)
  box(G, con, -100, 100, -0.75, 0.04, CZ1 - 0.0, CZ1 + 0.14); // tepi jauh
  box(G, mat(T.plaster("#6f7068", 1)), -100, 100, -0.8, -0.7, CZ1, CZ0); // dasar
  const nm = T.waterN().clone(); nm.wrapS = nm.wrapT = THREE.RepeatWrapping; nm.repeat.set(40, 2); nm.needsUpdate = true;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(200, CZ0 - CZ1), new THREE.MeshStandardMaterial({ color: "#2a4a44", roughness: 0.12, metalness: 0.15, normalMap: nm, normalScale: new THREE.Vector2(0.55, 0.55), transparent: true, opacity: 0.93 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, WY, (CZ0 + CZ1) / 2); water.name = "canalwater"; water.receiveShadow = true; G.add(water);
  G.add(groundMesh(220, 90, 220, 60, 45.32, () => -0.01, grass, 1.2));
  G.add(groundMesh(220, 90, 220, 60, -47.5, () => -0.01, grass, 1.2));
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(200, 2.4), pave); strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.004, 1.5); strip.receiveShadow = true; G.add(strip);
  tufts(G, CZ0 - 0.05, 40, 1); tufts(G, CZ1 + 0.2, 40, 2);
};
const groundMesh = (w: number, d: number, nx: number, nz: number, cz: number, hf: (x: number, z: number) => number, m: THREE.Material, rep = 0.5) => {
  const geo = new THREE.PlaneGeometry(w, d, nx, nz), p = geo.getAttribute("position"), uv = geo.getAttribute("uv");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = cz - p.getY(i); p.setXYZ(i, x, hf(x, z), z); uv.setXY(i, x * rep * 0.1, z * rep * 0.1); }
  geo.computeVertexNormals();
  const mm = new THREE.Mesh(geo, m); mm.receiveShadow = true; return mm;
};
const trees = (G: THREE.Group, seedBase: number, z0 = -20) => {
  for (let i = 0; i < 12; i++) tree(G, -60 + i * 11 + hash(i, 1) * 5, 0, z0 - hash(i, 2) * 8, 6 + hash(i, 3) * 4, i + seedBase);
};
const buildLoc = (G: THREE.Group, loc: number, L: Look) => {
  G.position.x = OX[loc];
  if (loc !== 4) buildCanal(G);
  if (loc === 0) {
    house(G, -6, -6.5, 6, "#d9cdb2", 1); house(G, 3, -7, 5.5, "#c8d6c0", 2); house(G, 11, -6.5, 6, "#e0cfaa", 3);
    fence(G, -10, 14, -4.2); banana(G, -2.2, -4.0, 3.2, 1); banana(G, 7.5, -4.6, 3.4, 2); banana(G, -9.6, -4.4, 3.0, 3);
    for (const [x, z, h, s] of [[-14, -9, 9, 1], [16, -10, 9.5, 2]] as const) palm(G, x, 0, z, h, s);
    trees(G, 10, -22);
  }
  if (loc === 1) { // halaman sekolah di seberang
    const wall = mat(T.plaster("#f0e6c8", 0.4)), trim = plain("#2f6aa8", { roughness: 0.6 });
    box(G, wall, -9, 9, 0, 3.4, -13, -8.4); box(G, trim, -9, 9, 0.9, 1.1, -8.4, -8.35); box(G, trim, -9, 9, 3.1, 3.4, -8.4, -8.35);
    for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.12, 3.4), mat(T.tiles(), { side: THREE.DoubleSide })); sh(r); r.position.set(0, 4.1, -10.7 + s * 1.5); r.rotation.x = s * 0.4; G.add(r); }
    for (let i = 0; i < 6; i++) { box(G, plain("#a8c4cc", { roughness: 0.1 }), -7.4 + i * 3, -6.2 + i * 3, 1.3, 2.5, -8.4, -8.33); }
    rod(G, plain("#d8d8d0", { metalness: 0.4 }), [5.5, 0, -5], [5.5, 7, -5], 0.05);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.72), new THREE.MeshStandardMaterial({ color: "#d63a32", side: THREE.DoubleSide, roughness: 0.8 })); fl.position.set(6.1, 6.6, -5); fl.name = "flag"; G.add(fl);
    const fl2 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.36), new THREE.MeshStandardMaterial({ color: "#f4f0e6", side: THREE.DoubleSide, roughness: 0.8 })); fl2.position.set(6.1, 6.42, -5); G.add(fl2);
    fence(G, -12, 12, -3.3, 1.3);
    const sg = textPlane("SD NEGERI 2", 3.4, 0.7, "#f4f0e6", "#2f6aa8"); sg.position.set(0, 3.6, -8.3); G.add(sg);
    for (const [x, z, h, s] of [[-13, -8, 8, 1], [14, -9, 9, 2]] as const) palm(G, x, 0, z, h, s);
    trees(G, 20, -24);
  }
  if (loc === 2) { // warung Bu Warti
    const wood = mat(T.wood("#8a6a46")), dark = mat(T.wood("#4f3a26"));
    box(G, wood, -1.2, 5.2, 0, 2.3, -6.6, -6.3); box(G, wood, -1.2, -0.9, 0, 2.3, -6.6, -3.6); box(G, wood, 4.9, 5.2, 0, 2.3, -6.6, -3.6);
    box(G, dark, -1.2, 5.2, 0.9, 1.05, -3.8, -3.55);
    for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.08, 2.1), mat(T.seng(), { side: THREE.DoubleSide })); sh(r); r.position.set(2, 2.75, -5.1 + s * 1.0); r.rotation.x = s * 0.3; G.add(r); }
    const sg = textPlane("WARUNG BU WARTI", 3.6, 0.6, "#c0392b", "#fff6dc", "bold 90px 'DejaVu Sans', sans-serif"); sg.position.set(2, 2.45, -3.45); G.add(sg);
    for (let i = 0; i < 18; i++) { const c = ["#e84a3c", "#f2c14e", "#4aa3df", "#6cbf4a", "#e07ab0"][i % 5]; const p = sh(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.05), plain(c, { roughness: 0.5 }))); p.position.set(-0.7 + (i % 9) * 0.55, i < 9 ? 1.95 : 1.5, -3.6); G.add(p); }
    box(G, mat(T.wood("#8a6a46")), 5.6, 7.4, 0, 1.0, -6.2, -4.4); box(G, plain("#4aa3df", { roughness: 0.4 }), 5.8, 7.2, 1.0, 1.1, -6.0, -4.6);
    fence(G, -9, -2, -4.2); fence(G, 8, 14, -4.2); house(G, -7, -9, 5, "#d0b9a0", 1); house(G, 13, -9.5, 5, "#c8d6c0", 2);
    banana(G, -3.6, -4.5, 3.2, 1); banana(G, 9.5, -4.8, 3.3, 2);
    trees(G, 30, -22);
  }
  if (loc === 3) { // pintu air
    const con = concrete(), steel = plain("#3a4a54", { roughness: 0.5, metalness: 0.6 });
    box(G, con, 2.6, 3.1, -0.75, 1.15, CZ1 - 0.5, CZ0 + 0.5); box(G, con, 3.5, 4.0, -0.75, 1.15, CZ1 - 0.5, CZ0 + 0.5); // pilar
    box(G, steel, 3.1, 3.5, -0.75, 1.0, CZ1, CZ0); box(G, con, 2.6, 4.0, 1.1, 1.25, CZ1 - 0.5, CZ0 + 0.5); // daun pintu dan pelat atas
    for (const s of [3.25, 3.35]) rod(G, steel, [s, 1.25, (CZ0 + CZ1) / 2], [s, 2.1, (CZ0 + CZ1) / 2], 0.03);
    const wh = sh(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 24), plain("#b03a2a", { roughness: 0.5, metalness: 0.4 }))); wh.position.set(3.3, 2.2, (CZ0 + CZ1) / 2); wh.rotation.y = Math.PI / 2; G.add(wh);
    box(G, mat(T.wood("#6a5844")), -4.6, -1.6, 0, 2.2, -5.4, -3.4); // pos jaga
    for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 1.4), mat(T.seng(), { side: THREE.DoubleSide })); sh(r); r.position.set(-3.1, 2.55, -4.4 + s * 0.65); r.rotation.x = s * 0.3; G.add(r); }
    fence(G, 6, 14, -4.2); fence(G, -12, -6, -4.2); banana(G, 8, -5, 3.3, 3); banana(G, -8, -5, 3.1, 4);
    trees(G, 40, -22);
  }
  if (loc === 4) { // terminal kota (senja kebiruan)
    const asp = plain("#35373c", { roughness: 0.95 }), conc = concrete();
    G.add(groundMesh(300, 120, 100, 40, 20, () => 0, asp, 1.2));
    box(G, conc, -100, 100, 0, 0.18, -3.4, -2.8); box(G, conc, -100, 100, 0, 0.12, 1.6, 6);
    for (let x = -30; x < 30; x += 2.4) box(G, plain("#e8e2d0"), x, x + 1.1, 0.004, 0.012, -1.3, -1.1);
    // bus
    box(G, plain("#d8d4c4", { roughness: 0.5 }), -9, 0.5, 0.5, 3.0, -9.2, -6.4); box(G, plain("#c0392b", { roughness: 0.5 }), -9, 0.5, 0.5, 1.2, -9.2, -6.4);
    for (let i = 0; i < 6; i++) box(G, plain("#a8c4cc", { roughness: 0.1 }), -8.4 + i * 1.5, -7.6 + i * 1.5, 1.7, 2.6, -6.43, -6.38);
    for (const x of [-7.5, -1.2]) { const w = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 18), plain("#1c1c1e"))); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, -6.4); G.add(w); }
    // bangunan dan jendela menyala
    for (const [x0, x1, h, c] of [[8, 18, 14, "#5a6a82"], [18, 28, 10, "#7a6a7a"], [-30, -14, 12, "#6a7a8a"]] as const) {
      box(G, plain(c, { roughness: 0.9 }), x0, x1, 0, h, -22, -14);
      for (let yy = 2; yy < h - 1; yy += 2.2) for (let xx = x0 + 1; xx < x1 - 1; xx += 1.8) if (hash(xx, yy) > 0.35) { const wd = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, 0.9) })); wd.position.set(xx, yy, -13.95); G.add(wd); }
    }
    // bangku, tiang lampu
    box(G, mat(T.wood("#a07a50")), -0.8, 0.8, 0.4, 0.46, 0.15, 0.7); box(G, mat(T.wood("#a07a50")), -0.8, 0.8, 0.46, 0.95, 0.12, 0.18);
    for (const x of [-0.7, 0.7]) rod(G, plain("#2a2a2e", { metalness: 0.5 }), [x, 0, 0.45], [x, 0.4, 0.45], 0.03);
    for (const x of [-6, 5, 14]) { rod(G, plain("#2a2a2e", { metalness: 0.5 }), [x, 0, -2.0], [x, 5, -2.0], 0.06); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.4, 1.1) })); hd.position.set(x, 5.1, -2.0); G.add(hd); }
    // koper dan tas Ibu
    box(G, plain("#9a4a3a", { roughness: 0.7 }), 1.1, 1.6, 0, 0.5, 0.65, 1.0);
  }
  addRidge(G, -110, 0, L, 0);
};
const tree = (g: THREE.Group, x: number, y: number, z: number, h: number, seed: number, col = "#3f6a2a") => {
  rod(g, mat(T.wood("#6a5844"), { roughness: 1 }), [x, y, z], [x + (hash(seed, 1) - 0.5) * 0.4, y + h * 0.6, z], 0.1 + h * 0.025);
  for (let k = 0; k < 9; k++) { const s = h * (0.16 + 0.16 * hash(seed, k + 2)), b = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), plain(k % 2 ? col : "#2f5a22", { roughness: 1 }))); b.position.set(x + (hash(seed, k + 9) - 0.5) * h * 0.55, y + h * (0.6 + 0.2 * hash(seed, k + 14)), z + (hash(seed, k + 20) - 0.5) * h * 0.3); b.scale.y = 0.85; g.add(b); }
};

// perahu kertas dan benda kecil
const boatGroup = () => {
  const g = new THREE.Group(), paper = new THREE.MeshStandardMaterial({ color: "#f6f2e6", roughness: 0.9, side: THREE.DoubleSide, emissive: "#ffb060", emissiveIntensity: 0 });
  const hs = new THREE.Shape(); hs.moveTo(-0.11, 0); hs.lineTo(0.11, 0); hs.lineTo(0.16, 0.07); hs.lineTo(-0.16, 0.07); hs.closePath();
  const hull = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.1, bevelEnabled: false }), paper)); hull.position.z = -0.05; g.add(hull);
  const ss1 = new THREE.Shape(); ss1.moveTo(-0.09, 0.07); ss1.lineTo(0.09, 0.07); ss1.lineTo(0, 0.2); ss1.closePath();
  const sail = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(ss1, { depth: 0.012, bevelEnabled: false }), paper)); sail.position.z = -0.006; g.add(sail);
  g.userData.paper = paper; return g;
};
export const rodBetween = (m: THREE.Mesh, a: V, b: V) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), len = d.length();
  m.position.copy(va).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.01, len), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
};
export const gridTex = () => {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256; const c = cv.getContext("2d")!; c.fillStyle = "#0b1118"; c.fillRect(0, 0, 128, 256);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) { c.fillStyle = ["#7fb2e0", "#f6f2e6", "#e8c46a", "#9ad0a0"][(r + k) % 4]; c.fillRect(6 + k * 30, 8 + r * 30, 26, 24); c.fillStyle = "#f6f2e6"; c.beginPath(); c.moveTo(12 + k * 30, 28 + r * 30); c.lineTo(32 + k * 30, 28 + r * 30); c.lineTo(22 + k * 30, 12 + r * 30); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ---------------- komponen utama ----------------
let POOL: Pool | null = null;
const MAXB = 12;
const Inner: React.FC = () => {
  const fr = useCurrentFrame(), t = fr / FPS, si = shotAt(t), S = SHOTS[si], cam0 = camOf(S, t);
  const { camera, scene, gl, advance } = useThree();
  const [paint] = useState(() => delayRender("selokan paint"));
  useEffect(() => { const h = delayRender("selokan redraw"); const id = setTimeout(() => { advance(performance.now()); continueRender(h); continueRender(paint); }, 150); return () => { clearTimeout(id); continueRender(h); }; }, [fr, advance, paint]);
  const L = S.look;
  const world = useMemo(() => {
    const R = new THREE.Group(), el = THREE.MathUtils.degToRad(L.el), az = THREE.MathUtils.degToRad(L.az);
    const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    const mkSky = () => { const s = new Sky(); s.scale.setScalar(4500); const u = s.material.uniforms; u.turbidity.value = L.turb; u.rayleigh.value = L.ray; u.mieCoefficient.value = L.mie; u.mieDirectionalG.value = L.mieG; u.sunPosition.value.copy(dir); return s; };
    R.add(mkSky());
    const skyScene = new THREE.Scene(); skyScene.add(mkSky());
    const pm = new THREE.PMREMGenerator(gl); const envRT = pm.fromScene(skyScene, 0, 1, 4000); scene.environment = envRT.texture; (scene as any).environmentIntensity = 0.55;
    scene.fog = new THREE.FogExp2(L.fog, L.fogD);
    const ctr = new THREE.Vector3(OX[S.loc], 0.6, 0);
    const sun = new THREE.DirectionalLight(L.col, L.I); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    sun.position.copy(ctr).addScaledVector(dir, 80); sun.target.position.copy(ctr);
    const sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 5; sc.far = 180; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
    R.add(sun, sun.target, new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]));
    if (L.fill) { const fl = new THREE.DirectionalLight(L.fillCol ?? "#bcd0ee", L.fill); fl.position.set(ctr.x + 30, ctr.y + 25, ctr.z + 60); fl.target.position.copy(ctr); R.add(fl, fl.target); }
    const G = new THREE.Group(); R.add(G);
    buildLoc(G, S.loc, L);
    return { R, G };
  }, [S.loc, L]);

  const dyn = useMemo(() => {
    const D = new THREE.Group();
    const actors: Actor[] = [], fxs: Fx[] = [];
    for (let i = 0; i < 8; i++) { actors.push(new Actor(D)); fxs.push(new Fx(D)); }
    const boats: THREE.Group[] = [];
    for (let i = 0; i < MAXB; i++) { const b = boatGroup(); b.visible = false; b.scale.setScalar(1.8); const pm = (b.userData.paper as THREE.MeshStandardMaterial).clone(); b.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = pm; }); b.userData.paper = pm; D.add(b); boats.push(b); }
    const letter = sh(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.14), new THREE.MeshStandardMaterial({ color: "#f4efe2", roughness: 0.9, side: THREE.DoubleSide }))); letter.visible = false; D.add(letter);
    const paper = sh(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ color: "#f6f2e6", roughness: 0.9, side: THREE.DoubleSide }))); paper.visible = false; D.add(paper);
    const phone = new THREE.Group(); const body = sh(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.01), plain("#16181c", { roughness: 0.3 }))); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.138), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.9, 2.4) })); scr.position.z = 0.0055; phone.add(body, scr); phone.visible = false; D.add(phone);
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.138), new THREE.MeshBasicMaterial({ map: gridTex(), toneMapped: false })); grid.visible = false; D.add(grid);
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9, 8), transparent: true, opacity: 0.9 })); flash.visible = false; D.add(flash);
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1, 6), plain("#6a4a2a", { roughness: 0.8 })); hook.visible = false; D.add(hook);
    return { D, st: { actors, fxs, boats, letter, paper, phone, grid, flash, hook } };
  }, []);

  const cam = camera as THREE.PerspectiveCamera;
  const OL = OLIGHTS[S.light]; CHAR.uCharTint.value.set(...OL.charTint); CHAR.uCharShade.value = OL.charShade; CHAR.uGrad.value = OL.charGrad; CHAR.uBodyGrad.value = OL.bodyGrad; CHAR.uSideTint.value.set(...OL.sideTint); cam.layers.enable(NOINK);
  cam.position.set(...cam0.p); cam.up.set(0, 1, 0); cam.lookAt(...cam0.l); cam.fov = cam0.fov; cam.near = 0.1; cam.far = 8000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();

  // aliran air selokan
  const cw = world.G.getObjectByName("canalwater") as THREE.Mesh | undefined;
  if (cw) { const nm = (cw.material as THREE.MeshStandardMaterial).normalMap!; nm.offset.x = -t * 0.012 * FLOW; nm.offset.y = 0.004 * Math.sin(t * 0.7); }

  const out = cast(t, S, cam0);
  const { actors, fxs, boats, letter, paper, phone, grid, flash, hook } = dyn.st;
  POOL = POOL ?? new Pool();
  const pool = POOL;
  const used: Actor[] = [], usedFx: Fx[] = [];
  out.places.forEach((p, i) => {
    const a = actors[i]; a.r = pool.req("S|" + p.key, p.size[0], p.size[1], p.size[2], (pen: any) => { p.draw(pen); softInk(pen.g.canvas); });
    a.mesh.visible = true; a.mesh.position.set(p.x, p.y + 0.03, p.z); a.mesh.castShadow = true; a.mesh.rotation.set(0, Math.atan2(cam0.p[0] - p.x, cam0.p[2] - p.z), 0); a.mesh.scale.set(1, 1, 1); used.push(a);
  });
  out.fx.forEach((p: any, i: number) => {
    const x = fxs[i]; x.r = pool.req(p.key, p.cw, p.ch, 1, p.draw); x.use(false); x.mesh.visible = true; x.mesh.position.set(p.x, p.y + 0.03 + 0.004, p.z);
    x.mesh.rotation.set(-Math.PI / 2, 0, 0); x.mesh.scale.set(p.w, p.h, 1); usedFx.push(x);
  });
  for (let i = out.places.length; i < actors.length; i++) actors[i].mesh.visible = false;
  for (let i = out.fx.length; i < fxs.length; i++) fxs[i].mesh.visible = false;
  pool.flush(); used.forEach((a) => a.bind()); usedFx.forEach((x) => x.bind());

  // perahu kertas
  boats.forEach((b, i) => {
    const o = out.boats[i]; b.visible = !!o; if (!o) return;
    const bob = 0.012 * Math.sin(t * 2.1 + i * 1.7), onWater = (o.y ?? WY + 0.02) < 0.05;
    b.position.set(o.x, (o.y ?? WY + 0.02) + (onWater ? bob : 0), o.z); b.rotation.set(0.05 * Math.sin(t * 1.7 + i), o.rot ?? 0, 0.06 * Math.sin(t * 2.3 + i));
    (b.userData.paper as THREE.MeshStandardMaterial).emissiveIntensity = o.glow ?? 0;
  });
  letter.visible = paper.visible = phone.visible = grid.visible = flash.visible = hook.visible = false;
  for (const p of out.props) {
    if (p.kind === "letter") { letter.visible = true; letter.position.set(...p.at); letter.rotation.set(-0.35, 0, 0); letter.scale.set(0.3 + 0.7 * (p.k ?? 1), 1, 1); }
    if (p.kind === "paper") { paper.visible = true; paper.position.set(...p.at); paper.rotation.set(-0.7, 0, 0.4 * (p.k ?? 0)); const k = p.k ?? 0; paper.scale.set(1 - 0.35 * ss(0.3, 0.6, k), 1 - 0.5 * ss(0.6, 0.9, k), 1); }
    if (p.kind === "phone") { phone.visible = true; phone.position.set(...p.at); phone.rotation.set(-0.2, 0, 0.1); }
    if (p.kind === "phonegrid") { grid.visible = true; grid.position.set(...p.at); grid.rotation.set(-0.35, 0, 0); grid.scale.setScalar(2.6); }
    if (p.kind === "flash") { flash.visible = true; flash.position.set(...p.at); flash.scale.setScalar(0.3 + 0.9 * (p.k ?? 1)); (flash.material as THREE.MeshBasicMaterial).opacity = 0.9 * (p.k ?? 1); }
    if (p.kind === "hook" && p.to) { hook.visible = true; rodBetween(hook, p.at, p.to); }
  }

  const fx = useMemo(() => ({
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.4, luminanceThreshold: 1.1, luminanceSmoothing: 0.4, mipmapBlur: true, levels: 7, radius: 0.7 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    smaa: new SMAAEffect({ preset: SMAAPreset.ULTRA }),
    vig: new VignetteEffect({ offset: 0.32, darkness: 0.5 }),
  }), []);
  fx.bloom.intensity = L.bloom;
  const post = useMemo(() => (
    <EffectComposer multisampling={8}>
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.smaa} dispose={null} />
      <primitive object={fx.vig} dispose={null} />
    </EffectComposer>
  ), [fx]);
  return (<><primitive object={world.R} dispose={null} /><primitive object={dyn.D} dispose={null} />{post}</>);
};

export const SelokanShort: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("selokan siap"));
  useEffect(() => { Promise.resolve().then(() => setReady(true)); }, []);
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#101820" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.1, far: 8000 }}>
        <Inner />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
