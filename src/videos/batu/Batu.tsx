// "Nenek Itu Menyirami Batu Setiap Pagi": dunia realistis (three.js) + tokoh kartun tinta lembut. Semua bentuk dan tekstur dari kode.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, SMAAEffect, SMAAPreset } from "postprocessing";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { Water } from "three/examples/jsm/objects/Water.js";
import { Pool, Actor, Fx } from "../bridge/cast";
import { CHAR } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pen, bodyFront, fxContact, Outfit, FrontOpts } from "../bridge/toon";
import { LIGHTS as OLIGHTS } from "../menara/lights";
import { T, mat, plain, box, cylM, rod, sh, palm, hash, flatFbm, mix, cl, ss, softInk, addRidge } from "../menara/real";
import type { Look } from "../menara/real";
import TALK from "../menara/talk_batu.json";

export const BATU_FRAMES = 2200;
const FPS = 30;
type V = [number, number, number];
type LN = "siang" | "kabut" | "senja" | "kelas";

// ---------------- suasana ----------------
const FAJAR: Look = { el: 3, az: 95, col: "#ffa878", I: 3.4, hemi: ["#8fa3d4", "#5a4f58", 1.0], fog: "#cdaaa6", fogD: 0.012, turb: 5, ray: 1.8, mie: 0.006, mieG: 0.9, water: "#18313f", exp: 1, bloom: 0.45, lamp: 0, fill: 0.9, fillCol: "#a9b9e6" };
const PAGI: Look = { el: 16, az: 100, col: "#ffe6bf", I: 3.6, hemi: ["#a9c3df", "#6d6a58", 0.7], fog: "#cfdbe4", fogD: 0.01, turb: 4, ray: 1.4, mie: 0.004, mieG: 0.8, water: "#14424e", exp: 1, bloom: 0.3, lamp: 0, fill: 0.6 };
const SIANG: Look = { el: 38, az: 40, col: "#fff0d6", I: 3.4, hemi: ["#9dbbe0", "#7a7658", 0.55], fog: "#c3d6ea", fogD: 0.004, turb: 2.4, ray: 1.1, mie: 0.002, mieG: 0.8, water: "#0f4a5a", exp: 1, bloom: 0.2, lamp: 0 };
const TERBIT: Look = { el: 9, az: 95, col: "#ffc890", I: 4.2, hemi: ["#a3b8d9", "#7a6a50", 0.6], fog: "#f0d5b0", fogD: 0.007, turb: 5, ray: 1.5, mie: 0.005, mieG: 0.88, water: "#1c4650", exp: 1, bloom: 0.5, lamp: 0, fill: 0.7, fillCol: "#c6d4ee" };

// ---------------- tokoh ----------------
const NENEK: Outfit = { jacket: "#8a5a9a", pants: "#8a5a9a", boots: "#4a3b2c", dress: "#7a4f8f", pattern: "#e8d7f0", hat: "kerudung", cap: "#ece3cc", skin: "#c99067", apron: "#d9cfb0", build: "adult" };
const BAGAS: Outfit = { jacket: "#3d6a8a", pants: "#3a3f52", boots: "#4a3b2c", hat: "hair", hair: "#1d1816", skin: "#d9a070", glasses: "#3a3028" };
const LURAH: Outfit = { jacket: "#8a6a32", pants: "#2f2f36", boots: "#2a2420", hat: "peci", cap: "#161616", moustache: "#2a201a", skin: "#b9805a", build: "stout", buttons: "#e8c45a" };
const TINI: Outfit = { jacket: "#2f8f7a", pants: "#2f8f7a", boots: "#5a3b2a", dress: "#2f8f7a", pattern: "#cfeee6", hat: "kerudung", cap: "#d98a3a", skin: "#d9a070" };
const RINA: Outfit = { jacket: "#e0525e", pants: "#e0525e", boots: "#ffffff", dress: "#e0525e", pattern: "#fff1f2", hat: "kuncir", hair: "#2a1e1a", skin: "#f5c9a0", build: "kid" };
const JOKO: Outfit = { jacket: "#3a7a4a", pants: "#6a5a3a", boots: "#2a2420", hat: "cap", cap: "#e2a53c", skin: "#d9a070", build: "kid" };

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

// ---------------- lokasi ----------------
const OX = [0, 200, 400, 600];
const BANK = 0.4; // tinggi tepi sungai
const DECK = 1.12; // tinggi jembatan
const RK = { cx: 0.9, cz: -1.0, rx: 1.0, ry: 0.42, rz: 0.8 }; // batu
const rockTop = (x: number, z = RK.cz) => { const a = (x - RK.cx) / RK.rx, b = (z - RK.cz) / RK.rz, s = 1 - a * a - b * b; return s > 0 ? BANK + 0.3 + RK.ry * Math.sqrt(s) : BANK; };

type CamK = { p: V; l: V; f: number };
type Shot = { id: string; a: number; b: number; loc: 0 | 1 | 2 | 3; look: Look; light: LN; c0: CamK; c1: CamK };
const K = (p: V, l: V, f: number): CamK => ({ p, l, f });
const SHOTS: Shot[] = [
  { id: "s1", a: 0, b: 3.2, loc: 0, look: FAJAR, light: "kabut", c0: K([0.6, 1.5, 7.4], [0.35, 1.05, -1], 40), c1: K([0.5, 1.5, 6.6], [0.35, 1.05, -1], 40) },
  { id: "s2", a: 3.2, b: 5.6, loc: 3, look: FAJAR, light: "kabut", c0: K([602.6, 1.4, 4.6], [602.4, 1.0, -2.2], 40), c1: K([602.6, 1.4, 4.0], [602.4, 1.0, -2.2], 40) },
  { id: "s3", a: 5.6, b: 8.4, loc: 3, look: FAJAR, light: "kabut", c0: K([597.6, 1.5, 0.6], [597.0, 1.15, -3.6], 36), c1: K([597.4, 1.45, -0.2], [597.0, 1.2, -3.6], 32) },
  { id: "s4", a: 8.4, b: 10.6, loc: 0, look: PAGI, light: "kabut", c0: K([-6, 3.2, 14], [0, 0.8, -4], 46), c1: K([-3.2, 2.6, 11.5], [0.4, 0.8, -4], 46) },
  { id: "s5", a: 10.6, b: 13.2, loc: 0, look: PAGI, light: "kabut", c0: K([0.5, 0.8, 4.4], [0.9, 0.9, -1], 42), c1: K([0.9, 0.9, 3.6], [0.9, 0.95, -1], 42) },
  { id: "s6", a: 13.2, b: 16.1, loc: 0, look: PAGI, light: "kabut", c0: K([0.5, 1.5, 6.4], [0.3, 1.1, -0.5], 40), c1: K([0.4, 1.5, 5.6], [0.3, 1.1, -0.5], 40) },
  { id: "s7", a: 16.1, b: 19.7, loc: 0, look: PAGI, light: "kabut", c0: K([0.7, 1.4, 4.2], [0.35, 1.3, -0.8], 40), c1: K([0.6, 1.4, 3.6], [0.35, 1.3, -0.8], 40) },
  { id: "s8", a: 19.7, b: 22.0, loc: 1, look: SIANG, light: "siang", c0: K([200.5, 1.3, 6.2], [200.2, 1.0, 0], 40), c1: K([200.4, 1.3, 5.6], [200.2, 1.0, 0], 40) },
  { id: "s9", a: 22.0, b: 25.1, loc: 1, look: SIANG, light: "siang", c0: K([200.3, 1.1, 4.4], [200.2, 0.9, 0], 40), c1: K([200.3, 1.1, 3.9], [200.2, 0.9, 0], 40) },
  { id: "s10", a: 25.1, b: 26.9, loc: 1, look: SIANG, light: "siang", c0: K([203.4, 1.3, 6.4], [203.0, 1.0, 0], 40), c1: K([203.2, 1.3, 5.8], [203.0, 1.0, 0], 40) },
  { id: "s11", a: 26.9, b: 29.8, loc: 1, look: SIANG, light: "siang", c0: K([203.1, 1.2, 4.2], [203.0, 1.0, 0], 40), c1: K([203.1, 1.2, 3.7], [203.0, 1.0, 0], 40) },
  { id: "s12", a: 29.8, b: 31.8, loc: 0, look: PAGI, light: "kabut", c0: K([-0.4, 1.35, 4.8], [-0.4, 1.2, -0.2], 36), c1: K([-0.4, 1.35, 4.2], [-0.4, 1.2, -0.2], 36) },
  { id: "s13", a: 31.8, b: 34.0, loc: 0, look: PAGI, light: "kabut", c0: K([0.1, 1.7, 11.5], [0.1, 1.0, -0.6], 44), c1: K([0.1, 1.7, 10.5], [0.1, 1.0, -0.6], 44) },
  { id: "s14", a: 34.0, b: 37.5, loc: 2, look: PAGI, light: "kabut", c0: K([400.0, 2.2, 6.6], [400.0, 2.0, 0], 42), c1: K([402.0, 2.2, 5.8], [402.0, 2.0, 0], 42) },
  { id: "s15", a: 37.5, b: 39.2, loc: 1, look: FAJAR, light: "kabut", c0: K([201.2, 1.4, 6.4], [201.2, 1.0, 0], 42), c1: K([201.0, 1.4, 5.8], [201.0, 1.0, 0], 42) },
  { id: "s16", a: 39.2, b: 41.4, loc: 2, look: FAJAR, light: "kabut", c0: K([398.5, 2.2, 5.4], [398.5, 2.0, 0], 42), c1: K([399.8, 2.2, 5.4], [399.8, 2.0, 0], 42) },
  { id: "s17", a: 41.4, b: 43.2, loc: 0, look: FAJAR, light: "kabut", c0: K([0.2, 1.4, 5.6], [0.35, 1.15, -1], 40), c1: K([0.3, 1.35, 4.9], [0.35, 1.15, -1], 40) },
  { id: "s18", a: 43.2, b: 47.4, loc: 0, look: FAJAR, light: "kabut", c0: K([0.9, 0.9, 3.6], [0.9, 0.9, -1.0], 38), c1: K([0.9, 0.85, 2.7], [0.9, 0.85, -1.0], 38) },
  { id: "s19", a: 47.4, b: 50.6, loc: 0, look: FAJAR, light: "kabut", c0: K([-0.7, 1.4, 5.4], [-0.7, 1.3, 0], 38), c1: K([-0.7, 1.4, 4.8], [-0.7, 1.3, 0], 38) },
  { id: "s20", a: 50.6, b: 54.9, loc: 0, look: FAJAR, light: "kabut", c0: K([-0.1, 1.4, 7.0], [-0.1, 1.2, 0], 38), c1: K([-0.1, 1.4, 6.3], [-0.1, 1.2, 0], 38) },
  { id: "s21", a: 54.9, b: 58.5, loc: 0, look: FAJAR, light: "kabut", c0: K([-0.9, 1.35, 4.8], [-0.9, 1.2, 0], 36), c1: K([-0.9, 1.35, 4.3], [-0.9, 1.2, 0], 36) },
  { id: "s22", a: 58.5, b: 63.4, loc: 0, look: TERBIT, light: "senja", c0: K([0.8, 1.1, 3.0], [0.9, 1.1, -1], 40), c1: K([0.9, 1.4, 4.6], [0.9, 1.2, -1], 40) },
  { id: "s23", a: 63.4, b: 67.0, loc: 0, look: TERBIT, light: "senja", c0: K([0.1, 1.5, 6.6], [0.2, 1.1, -0.8], 40), c1: K([0.1, 1.5, 5.9], [0.2, 1.1, -0.8], 40) },
  { id: "s24", a: 67.0, b: 73.34, loc: 0, look: TERBIT, light: "senja", c0: K([0.5, 1.5, 8.2], [0.3, 1.1, -0.8], 40), c1: K([1.4, 3.0, 17], [0.6, 1.2, -2.5], 44) },
];
const shotAt = (t: number) => { for (let i = 0; i < SHOTS.length; i++) if (t < SHOTS[i].b) return i; return SHOTS.length - 1; };
const ease = (u: number) => u * u * (3 - 2 * u);
const camOf = (S: Shot, t: number): Cam => {
  const u = ease(cl((t - S.a) / (S.b - S.a))), m = (a: V, b: V): V => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
  return { p: m(S.c0.p, S.c1.p), l: m(S.c0.l, S.c1.l), fov: mix(S.c0.f, S.c1.f, u) };
};

// ---------------- apa yang tampak di rock ----------------
const wetAt = (t: number) => (t < 41.4 ? 0.9 : 0.9 + 0.1 * ss(41.4, 43, t));
const letterAt = (t: number) => {
  let a = ss(44.7, 46.6, t);
  if (t > 55.2) a *= 1 - 0.72 * ss(55.9, 57.7, t) * (1 - ss(58.2, 59.4, t));
  return a * (t > 59.4 ? 1.1 : 1) * (0.94 + 0.06 * Math.sin(t * 3.1));
};
/** ember: pegangan di dunia dan sudut tuang (0 tegak, ~1.05 miring) per detik */
const pourAt = (t: number): number => {
  if (t < 5.6) return 0.2 + 0.85 * ss(0.3, 1.4, t) * (1 - 0.6 * ss(2.8, 3.2, t));
  if (t >= 13.2 && t < 34) return 0.15 + 0.9 * ss(13.6, 15.2, t);
  if (t >= 41.2 && t < 54.9) return 0.15 + 0.9 * ss(41.3, 42.1, t);
  if (t >= 58.5 && t < 63.4) return 0.2 + 0.85 * ss(58.7, 59.6, t);
  if (t >= 63.4) return 0.2 + 0.85 * ss(63.9, 64.8, t);
  return 0;
};

// ---------------- panggung ----------------
type Bucket = { at: V; tilt: number; who: "nenek" | "bagas" } | null;
type CastOut = { places: Pl[]; fx: any[]; bucket: Bucket; bucketList: { at: V; tilt: number }[]; rooster: { x: number; open: number; flap: number } | null };
const cast = (t: number, S: Shot, cam: Cam): CastOut => {
  const out: CastOut = { places: [], fx: [], bucket: null, bucketList: [], rooster: null };
  const ox = OX[S.loc], id = S.id;
  const gy = (lx: number) => (S.loc === 0 ? BANK : S.loc === 2 ? DECK : 0) + (S.loc === 2 && Math.abs(lx) > 9 ? 0 : 0);
  const sway = (k: number, a = 4) => a * Math.sin(t * k);
  const add = (who: string, o: Outfit, lx: number, lz: number, fo: FrontOpts, seed: number, off: number, shadow = 0.6, dy = 0) => {
    const x = ox + lx, y = gy(lx) + dy, z = lz;
    const opts: FrontOpts = { mode: "stand", seed, light: -Math.PI * 0.3, ...fo, blink: blink(t, off) };
    const size = res(cam, x, y, z);
    out.places.push({ key: `${who}|${size[2]}|${key(opts)}`, draw: (p: Pen) => bodyFront(p, o, opts), x, y, z, size });
    if (shadow) out.fx.push({ key: "c|blob|", cw: 128, ch: 128, draw: (p: Pen) => fxContact(p, "#5a4a5c"), x, y: y + 0.006, z, w: shadow, h: shadow * 0.45, flat: true });
  };
  const R = (lx: number, lz: number, dy: number, w: V): [number, number] => hand(cam, ox + lx, gy(lx) + dy, lz, [ox + w[0], w[1], w[2]]);
  const walk = (k: number) => 0.025 * Math.abs(Math.sin(t * k));

  // Nenek menuang di tepi sungai: kiri batu, menghadap kanan
  const nenekPour = (lx = -0.35, lz = -0.3, extra: FrontOpts = {}, who: "nenek" | "bagas" = "nenek", O: Outfit = NENEK, seed = 31, off = 0.4) => {
    const th = pourAt(t), hx = lx + 0.8, hy = BANK + 1.02, hz = lz - 0.55;
    add(who, O, lx, lz, { facing: 1, look: 1, expr: "smile_closed", tilt: 4, armL: R(lx, lz, BANK - gy(lx) + 0, [hx, hy, hz]), headTilt: -3 + sway(1.3, 1.5), ...extra }, seed, off, 0.7, 0);
    out.bucket = { at: [ox + hx, hy, hz], tilt: th, who };
  };

  if (id === "s1") nenekPour(-0.35, -0.3);
  if (id === "s2") {
    // Nenek menimba air di sumur
    add("nenek", NENEK, 2.95, -1.2, { facing: -1, look: -1, expr: "smile_closed", tilt: 6, armL: R(2.95, -1.2, 0, [2.5, 1.1 + 0.1 * Math.sin(t * 2.2), -2.2]), headTilt: sway(1.1, 2) }, 31, 0.4, 0.7);
  }
  if (id === "s3") out.rooster = { x: 597.0, open: ss(6.9, 7.2, t) * (1 - ss(8.0, 8.3, t)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 9))), flap: ss(6.8, 7.4, t) };
  if (id === "s4") nenekPour(-1.6, 0.2, { }, "nenek", NENEK);
  if (id === "s6") nenekPour();
  if (id === "s7") nenekPour(-0.35, -0.3, { expr: "tender" });
  if (id === "s5") { /* batu saja */ }
  if (id === "s8") {
    add("rina", RINA, -0.7, 0, { facing: 1, look: 1, expr: "laugh", headTilt: sway(8, 5), tilt: sway(8, 2) }, 35, 0.2, 0.5);
    add("joko", JOKO, 0.5, 0.2, { facing: -1, look: -1, expr: "laugh", headTilt: -sway(7, 5) }, 36, 0.9, 0.5);
  }
  if (id === "s9") {
    add("rina", RINA, -0.5, 0, { facing: 1, look: 0, expr: "grin", ...speak(t, 22.33, 24.29), headTilt: 3 + sway(5, 2) + (speak(t, 22.33, 24.29).headTilt ?? 0), armR: R(-0.5, 0, 0, [0.05, 0.55 + 0.05 * Math.sin(t * 6), -0.1]) }, 35, 0.2, 0.5);
    add("joko", JOKO, 0.7, 0.3, { facing: -1, look: -1, expr: "laugh", headTilt: -sway(8, 5) }, 36, 0.9, 0.5);
  }
  if (id === "s10") {
    add("lurah", LURAH, 2.7, 0, { mode: "stroll", phase: t * 1.6, lift: 40, facing: 1, look: 1, expr: "stern" }, 32, 0.8, 0.8, walk(8));
    add("tini", TINI, 3.9, 0.5, { mode: "stroll", phase: t * 1.6 + 1, lift: 40, facing: 1, look: 1, expr: "smile_closed" }, 34, 0.5, 0.7, walk(8));
  }
  if (id === "s11") {
    add("lurah", LURAH, 3.0, 0, { facing: 0, look: 1, expr: "stern", ...speak(t, 27.23, 29.07), headTilt: 3 + sway(4, 2) + (speak(t, 27.23, 29.07).headTilt ?? 0), armR: R(3.0, 0, 0, [3.5, 0.95, 0.05]) }, 32, 0.8, 0.8);
  }
  if (id === "s12") add("nenek", NENEK, -0.4, 0, { facing: 0, look: 0, expr: "tender", headTilt: 4 + sway(1.4, 2) }, 31, 0.4, 0.7);
  if (id === "s13") {
    nenekPour(-0.35, -0.3, { expr: "smile_closed" });
    add("lurah", LURAH, 1.4, 1.0, { facing: -1, look: -1, expr: "stern", headTilt: 2 }, 32, 0.8, 0.8);
    add("tini", TINI, 2.3, 1.6, { facing: -1, look: -1, expr: "nervous", headTilt: 3 }, 34, 0.5, 0.7);
    add("rina", RINA, -1.3, 1.3, { facing: 1, look: 1, expr: "smile", headTilt: sway(2, 2) }, 35, 0.2, 0.5);
    add("joko", JOKO, -2.1, 1.7, { facing: 1, look: 1, expr: "smile_closed" }, 36, 0.9, 0.5);
  }
  if (id === "s14") {
    const u = cl((t - S.a) / (S.b - S.a)), lx = mix(-1.6, 1.8, u), moving = u < 0.82;
    add("bagas", BAGAS, lx, 0, { mode: "stroll", phase: t * 1.7, lift: moving ? 60 : 0, facing: 1, look: 1, expr: u > 0.62 ? "nervous" : "smile_closed", headTilt: sway(1.1, 2) }, 33, 0.7, 0.7, moving ? walk(9) : 0);
  }
  if (id === "s15") {
    add("bagas", BAGAS, 1.2, 0, { facing: 1, look: 1, expr: "nervous", headTilt: -3 }, 33, 0.7, 0.7);
    const u = cl((t - S.a) / (S.b - S.a));
    add("nenek", NENEK, mix(0.0, -1.3, u), -1.8, { mode: "stroll", phase: t * 1.4, lift: 50, facing: -1, look: -1, expr: "smile_closed", tilt: 4 }, 31, 0.4, 0.5, walk(7));
  }
  if (id === "s16") {
    const u = cl((t - S.a) / (S.b - S.a));
    const cxl = mix(-1.5, -0.2, u);
    add("nenek", NENEK, cxl + 0.8, -0.3, { mode: "stroll", phase: t * 1.4, lift: 50, facing: 1, look: 1, expr: "smile_closed", tilt: 4 }, 31, 0.4, 0.7, walk(7));
    add("bagas", BAGAS, cxl - 0.5, 0.2, { mode: "stroll", phase: t * 1.7, lift: 60, facing: 1, look: 1, expr: "nervous" }, 33, 0.7, 0.7, walk(9));
  }
  if (id === "s17" || id === "s18") {
    nenekPour(-0.45, 0.2, { expr: "smile_closed" });
    add("bagas", BAGAS, id === "s17" ? 2.4 : 2.6, 1.5, { facing: -1, look: -1, expr: id === "s17" ? "nervous" : "shock", headTilt: 3 }, 33, 0.7, 0.7);
  }
  if (id === "s19") add("bagas", BAGAS, -0.7, 0, { facing: 0, look: 0, expr: t < 49.2 ? "shock" : "tender", headTilt: sway(1.5, 2) }, 33, 0.7, 0.7);
  if (id === "s20") {
    const sp = speak(t, 51.23, 53.5);
    add("nenek", NENEK, -0.9, 0, { facing: 1, look: 1, expr: "tender", ...sp, headTilt: 3 + sway(2, 1.5) + (sp.headTilt ?? 0), armR: R(-0.9, 0, 0, [-0.55, 0.9, 0.1]) }, 31, 0.4, 0.7);
    add("bagas", BAGAS, 0.55, 0.2, { facing: -1, look: -1, expr: "tender", headTilt: -3 + sway(1.4, 1.5) }, 33, 0.7, 0.7);
  }
  if (id === "s21") {
    const sp = speak(t, 55.41, 57.77);
    add("nenek", NENEK, -0.9, 0, { facing: 0, look: 0, expr: "wistful", ...sp, headTilt: 3 + sway(2, 1.5) + (sp.headTilt ?? 0) }, 31, 0.4, 0.7);
  }
  if (id === "s22") {
    nenekPour(-0.35, -0.3, { expr: "smile_closed" });
    add("bagas", BAGAS, 1.9, 1.6, { facing: -1, look: -1, expr: "tender", headTilt: 3 + sway(1.5, 2) }, 33, 0.7, 0.7);
  }
  if (id === "s23") {
    nenekPour(-0.55, -0.3, { expr: "smile_closed", tilt: 2 }, "bagas", BAGAS, 33, 0.7);
    add("nenek", NENEK, -2.0, 0.6, { facing: 1, look: 1, expr: "smile", headTilt: 4 + sway(1.4, 2) }, 31, 0.4, 0.7);
  }
  if (id === "s24") {
    nenekPour(-0.55, -0.3, { expr: "smile_closed", tilt: 2 }, "bagas", BAGAS, 33, 0.7);
    add("nenek", NENEK, -1.9, 0.1, { facing: 1, look: 1, expr: "smile", headTilt: 3 }, 31, 0.4, 0.7);
    add("rina", RINA, 3.2, 3.4, { facing: -1, look: -1, expr: "smile" }, 35, 0.2, 0.5);
    add("joko", JOKO, 4.1, 3.9, { facing: -1, look: -1, expr: "smile" }, 36, 0.9, 0.5);
    add("lurah", LURAH, -3.2, 3.8, { facing: 1, look: 1, expr: "smile_closed" }, 32, 0.8, 0.8);
    add("tini", TINI, -4.2, 4.3, { facing: 1, look: 1, expr: "smile_closed" }, 34, 0.5, 0.7);
  }
  return out;
};

// ---------------- dunia ----------------
const rockSurf = (dx: number, dy: number, dz: number) => {
  const n = Math.sin(dx * 6.1 + 1.3) * Math.sin(dy * 5.3 + 0.4) * Math.sin(dz * 7.2 + 2.1) + 0.5 * Math.sin(dx * 13 + dy * 9) * Math.sin(dz * 11 - 1.1);
  const front = ss(0.5, 0.85, dz);
  return 1 + 0.085 * n * (1 - 0.85 * front);
};
const buildRock = (g: THREE.Group) => {
  const geo = new THREE.SphereGeometry(1, 112, 72), p = geo.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).normalize(), r = rockSurf(v.x, v.y, v.z);
    p.setXYZ(i, v.x * RK.rx * r, v.y * RK.ry * r, v.z * RK.rz * r);
  }
  geo.computeVertexNormals();
  const rp = T.rock(), m = mat(rp, { roughness: 1 }, 3);
  const rock = sh(new THREE.Mesh(geo, m)); rock.position.set(RK.cx, BANK + 0.3, RK.cz); g.add(rock);
  // huruf: lapisan mengikuti permukaan depan batu
  const W = 1.12, H = 0.34, nx = 56, ny = 20, lg = new THREE.PlaneGeometry(W, H, nx, ny), lp = lg.getAttribute("position");
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i), y = lp.getY(i) + 0.1, a = x / RK.rx, b = y / RK.ry, s = Math.max(0.0001, 1 - a * a - b * b), dz = Math.sqrt(s);
    const d = new THREE.Vector3(a, b, dz).normalize();
    lp.setXYZ(i, x, y - 0.1, RK.rz * dz * rockSurf(d.x, d.y, d.z) + 0.012);
  }
  lg.computeVertexNormals();
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 320;
  const c = cv.getContext("2d")!; c.clearRect(0, 0, 1024, 320);
  c.font = "bold 250px 'DejaVu Serif', Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.shadowColor = "#ffb347"; c.shadowBlur = 38; c.fillStyle = "#ffe9b0"; c.fillText("BAGAS", 512, 170); c.fillText("BAGAS", 512, 170);
  c.shadowBlur = 0; c.fillStyle = "#fff7da"; c.fillText("BAGAS", 512, 170);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const dm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: new THREE.Color(2.4, 1.75, 0.8), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const decal = new THREE.Mesh(lg, dm); decal.position.set(RK.cx, BANK + 0.4, RK.cz); decal.renderOrder = 3; g.add(decal);
  g.userData.rockMat = m; g.userData.decal = dm;
  // genangan dan tepi basah
  const wet = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), new THREE.MeshStandardMaterial({ color: "#1c2814", roughness: 0.7, transparent: true, opacity: 0.45 }));
  wet.rotation.x = -Math.PI / 2; wet.scale.set(1, 0.7, 1); wet.position.set(RK.cx - 0.2, BANK + 0.004, RK.cz + 0.5); wet.receiveShadow = true; g.add(wet);
  return rock;
};
const bamboo = (g: THREE.Group, x: number, y: number, z: number, h: number, seed: number) => {
  const m = plain("#6f8a3a", { roughness: 0.55 }), lm = new THREE.MeshStandardMaterial({ map: T.frond(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7, color: "#8fb04c" });
  for (let k = 0; k < 6; k++) {
    const dx = (hash(seed, k, 1) - 0.5) * 1.1, dz = (hash(seed, k, 2) - 0.5) * 1.1, hh = h * (0.7 + 0.5 * hash(seed, k, 3)), lean = (hash(seed, k, 4) - 0.5) * 0.6;
    rod(g, m, [x + dx, y, z + dz], [x + dx + lean, y + hh, z + dz], 0.045);
    for (let n = 1; n < 6; n++) { const f = n / 6; rod(g, plain("#516a28"), [x + dx + lean * f - 0.05, y + hh * f, z + dz], [x + dx + lean * f + 0.05, y + hh * f, z + dz], 0.058); }
    for (let n = 0; n < 4; n++) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.7, 1, 1), lm); pm.position.set(x + dx + lean, y + hh - 0.4 - n * 0.4, z + dz); pm.rotation.set(-0.5 + n * 0.1, (hash(seed, k, n + 5)) * 6.28, 0.2); g.add(pm); }
  }
};
const tree = (g: THREE.Group, x: number, y: number, z: number, h: number, seed: number, col = "#3f6a2a") => {
  rod(g, mat(T.wood("#6a5844"), { roughness: 1 }), [x, y, z], [x + (hash(seed, 1) - 0.5) * 0.4, y + h * 0.6, z], 0.1 + h * 0.025);
  for (let k = 0; k < 9; k++) { const s = h * (0.16 + 0.16 * hash(seed, k + 2)), b = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), plain(k % 2 ? col : "#2f5a22", { roughness: 1 }))); b.position.set(x + (hash(seed, k + 9) - 0.5) * h * 0.55, y + h * (0.6 + 0.2 * hash(seed, k + 14)), z + (hash(seed, k + 20) - 0.5) * h * 0.3); b.scale.y = 0.85; g.add(b); }
};
const groundMesh = (w: number, d: number, nx: number, nz: number, cz: number, hf: (x: number, z: number) => number, m: THREE.Material, rep = 0.5) => {
  const geo = new THREE.PlaneGeometry(w, d, nx, nz), p = geo.getAttribute("position"), uv = geo.getAttribute("uv");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = cz - p.getY(i); p.setXYZ(i, x, hf(x, z), z); uv.setXY(i, x * rep * 0.1, z * rep * 0.1); }
  geo.rotateX(0); geo.computeVertexNormals();
  // PlaneGeometry lies in XY; we wrote XZ+height directly so no rotation needed
  const mm = new THREE.Mesh(geo, m); mm.receiveShadow = true; return mm;
};
const gradeUV = (m: THREE.Mesh) => m;

const buildSungai = (G: THREE.Group, L: Look) => {
  const grass = mat(T.grass(), { roughness: 1 }, 0.5);
  const hf = (x: number, z: number) => {
    const u = ss(2.2, 4.4, -z), n = (flatFbm(x * 0.12, z * 0.12, 4) - 0.5) * 0.3 * ss(2, 6, z) + 0.02 * Math.sin(x * 1.3) * ss(-0.5, 4, z);
    return BANK + n - 1.5 * u;
  };
  G.add(gradeUV(groundMesh(220, 90, 220, 120, 40, hf, grass, 1.2)));
  buildRock(G);
  G.add(groundMesh(420, 150, 210, 60, -91, (x, z) => mix(-0.9, 0.4, ss(-15, -20.5, z)) + (flatFbm(x * 0.03, z * 0.03, 4) - 0.5) * 3 * ss(-40, -100, z) + 3 * ss(-70, -140, z), grass, 0.8));
  // pasir dan kerikil di tepi air
  const sandM = mat(T.sand(), { roughness: 1 }, 0.8);
  for (let i = 0; i < 40; i++) { const x = -9 + hash(i, 1) * 18, z = -2.9 - hash(i, 2) * 1.0, s = 0.08 + hash(i, 3) * 0.16; const b = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), mat(T.rock(), { roughness: 1 }, 2))); b.scale.y = 0.6; b.position.set(x, hf(x, z) + s * 0.25, z); G.add(b); }
  void sandM;
  // rumpun bambu, pohon, palem
  for (const [x, z, s] of [[-6, -2.0, 1], [-8.5, -1.0, 2], [7, -1.6, 3], [10, -0.4, 4], [-11, 3, 5], [14, 2, 6]] as const) bamboo(G, x, hf(x, z) - 0.05, z, 6.5, s);
  for (const [x, z, h, s] of [[-14, -23, 9, 1], [8, -26, 10, 2], [24, -24, 9, 3], [-26, -28, 10, 4]] as const) palm(G, x, 0.4, z, h, s);
  for (let i = 0; i < 14; i++) tree(G, -60 + i * 9 + hash(i, 1) * 6, 0.3, -27 - hash(i, 2) * 10, 6 + hash(i, 3) * 4, i);
  addRidge(G, -120, 0xffffff, L, 0);
  // gubuk di seberang
  const wall = mat(T.plaster("#d6c7a0", 0.7));
  box(G, wall, 15, 21, 0.2, 3.2, -36, -31);
  for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(7, 0.1, 3.6), mat(T.seng(), { side: THREE.DoubleSide })); sh(r); r.position.set(18, 4.1, -33.5 + s * 1.5); r.rotation.x = s * 0.4; G.add(r); }
};

const buildJalan = (G: THREE.Group, _L: Look) => {
  G.position.x = 200;
  const road = mat(T.sand(), { roughness: 1 }, 1), grass = mat(T.grass(), { roughness: 1 }, 0.5);
  const hf = (x: number, z: number) => (z > -1.9 && z < 1.9 ? 0 : 0.02 + (flatFbm(x * 0.1, z * 0.1, 4) - 0.5) * 0.2 * ss(2.5, 7, Math.abs(z)));
  G.add(groundMesh(260, 170, 260, 120, -10, hf, grass, 1.2));
  const rd = new THREE.Mesh(new THREE.PlaneGeometry(260, 3.6, 1, 1), road); rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0.012, 0); rd.receiveShadow = true;
  (rd.material as THREE.MeshStandardMaterial).map!.repeat.set(26, 1); G.add(rd);
  // rumah di belakang jalan
  const pl = mat(T.plaster("#d9cdb2", 0.5)), dark = mat(T.wood("#4f3a26")), wood = mat(T.wood("#8a6a46"));
  for (const [x, c] of [[-5, "#d9cdb2"], [6, "#c8d6c0"], [-16, "#e0cfaa"], [17, "#d0b9a0"]] as const) {
    const m = mat(T.plaster(c, 0.5)); box(G, m, x - 2.8, x + 2.8, 0, 2.8, -8.8, -5.2);
    for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 2.6), mat(T.seng(), { side: THREE.DoubleSide })); sh(r); r.position.set(x, 3.55, -7 + s * 1.15); r.rotation.x = s * 0.45; G.add(r); }
    box(G, dark, x - 0.5, x + 0.5, 0, 2.0, -5.22, -5.15); box(G, plain("#a8c4cc", { roughness: 0.1 }), x + 1.3, x + 2.2, 1.0, 1.9, -5.22, -5.17);
  }
  // pagar bambu
  for (let x = -30; x < 30; x += 0.35) { const h = 0.9 + 0.12 * hash(x, 1); rod(G, plain("#a58a4a", { roughness: 0.7 }), [x, 0, -3.1], [x, h, -3.1], 0.03); }
  rod(G, plain("#a58a4a"), [-30, 0.45, -3.1], [30, 0.45, -3.1], 0.03); rod(G, plain("#a58a4a"), [-30, 0.8, -3.1], [30, 0.8, -3.1], 0.03);
  // gerobak sayur
  const cx = 4.4, cz = -1.5;
  box(G, wood, cx - 0.7, cx + 0.7, 0.55, 0.62, cz - 0.4, cz + 0.4); for (const sx of [-0.7, 0.7]) box(G, wood, cx + sx - 0.03, cx + sx + 0.03, 0.62, 1.0, cz - 0.4, cz + 0.4);
  box(G, wood, cx - 0.7, cx + 0.7, 0.62, 1.0, cz + 0.37, cz + 0.4); box(G, wood, cx - 0.7, cx + 0.7, 0.62, 1.0, cz - 0.4, cz - 0.37);
  for (const sz of [-0.46, 0.46]) { const w = sh(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 28), plain("#2a2420"))); w.position.set(cx, 0.35, cz + sz); G.add(w); rod(G, plain("#2a2420"), [cx, 0.35, cz + sz], [cx, 0.35, cz + sz], 0.04); }
  rod(G, wood, [cx - 0.7, 0.6, cz - 0.3], [cx - 1.9, 0.8, cz - 0.3], 0.03); rod(G, wood, [cx - 0.7, 0.6, cz + 0.3], [cx - 1.9, 0.8, cz + 0.3], 0.03);
  for (const [k, c] of [["#c0452d", 0], ["#4f8a3d", 1], ["#e0b04a", 2], ["#7a3a8a", 3]] as const) for (let i = 0; i < 6; i++) { const s = sh(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), plain(k, { roughness: 0.6 }))); s.position.set(cx - 0.5 + c * 0.33 + (i % 2) * 0.1, 1.05 + (i % 3) * 0.04, cz - 0.2 + (i % 3) * 0.2); G.add(s); }
  // tiang listrik, pohon
  rod(G, dark, [-9, 0, -2.6], [-9, 7, -2.6], 0.1); rod(G, dark, [-10.2, 6.6, -2.6], [-7.8, 6.6, -2.6], 0.05);
  for (const [x, z, h, s] of [[-22, -9, 9, 1], [24, -10, 10, 2], [10, -14, 9, 3]] as const) palm(G, x, 0, z, h, s);
  for (let i = 0; i < 10; i++) tree(G, -50 + i * 11 + hash(i, 1) * 5, 0, -26 - hash(i, 2) * 6, 6 + hash(i, 3) * 4, i + 20);
  addRidge(G, -110, 0, _L, 0);
};

const buildJembatan = (G: THREE.Group, L: Look) => {
  G.position.x = 400;
  const grass = mat(T.grass(), { roughness: 1 }, 0.5);
  const hf = (x: number, z: number) => { const a = Math.abs(x), u = ss(7.2, 10.2, a); return mix(-1.2, DECK, u) + (flatFbm(x * 0.1, z * 0.1, 4) - 0.5) * 0.25 * u; };
  G.add(groundMesh(200, 220, 200, 120, -40, hf, grass, 1.2));
  const bm = plain("#9a8040", { roughness: 0.55 }), bm2 = plain("#7e6a34", { roughness: 0.6 }), rope = plain("#6a5a3a", { roughness: 1 });
  // papan lantai dari batang bambu melintang
  for (let x = -9; x <= 9; x += 0.13) { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), (Math.round(x * 7.7) % 3 ? bm : bm2))); m.rotation.x = Math.PI / 2; m.position.set(x, DECK - 0.05, 0); G.add(m); }
  for (const z of [-0.58, 0.58]) { rod(G, bm2, [-9.2, DECK - 0.16, z], [9.2, DECK - 0.16, z], 0.06); rod(G, bm, [-9.2, DECK + 0.95, z], [9.2, DECK + 0.95, z], 0.04); rod(G, bm, [-9.2, DECK + 0.5, z], [9.2, DECK + 0.5, z], 0.03); }
  for (let x = -9; x <= 9.01; x += 1.5) for (const z of [-0.58, 0.58]) rod(G, bm2, [x, DECK - 0.1, z], [x, DECK + 0.96, z], 0.04);
  // penyangga bentuk A
  for (let x = -6; x <= 6.1; x += 3) for (const z of [-0.5, 0.5]) { rod(G, bm2, [x - 0.5, -0.9, z * 1.5], [x, DECK - 0.2, z], 0.07); rod(G, bm2, [x + 0.5, -0.9, z * 1.5], [x, DECK - 0.2, z], 0.07); }
  for (let x = -6; x <= 6.1; x += 3) rod(G, rope, [x - 0.3, 0.2, -0.75], [x + 0.3, 0.55, 0.75], 0.02);
  // tepi: pohon dan bambu
  for (const [x, z, s] of [[-12, -3, 1], [-14, 2, 2], [12.5, -2, 3], [15, 3, 4]] as const) bamboo(G, x, DECK - 0.1, z, 6.5, s);
  for (const [x, z, h, s] of [[-22, -6, 9, 1], [20, -8, 10, 2]] as const) palm(G, x, DECK, z, h, s);
  for (let i = 0; i < 12; i++) { const tx = -60 + i * 11 + hash(i, 1) * 5; if (Math.abs(tx) > 11) tree(G, tx, DECK - 0.1, -30 - hash(i, 2) * 6, 6 + hash(i, 3) * 4, i + 40); }
  addRidge(G, -120, 0, L, 0);
  // batu kali di sungai
  for (let i = 0; i < 14; i++) { const x = -6 + hash(i, 1) * 12, z = -2 + hash(i, 2) * 4, s = 0.2 + hash(i, 3) * 0.4; const b = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), mat(T.rock(), { roughness: 1 }, 2))); b.scale.y = 0.6; b.position.set(x, -0.1 + s * 0.2, z); G.add(b); }
};

const buildKebun = (G: THREE.Group, L: Look) => {
  G.position.x = 600;
  const grass = mat(T.grass(), { roughness: 1 }, 0.5);
  const hf = (x: number, z: number) => (flatFbm(x * 0.12, z * 0.12, 4) - 0.5) * 0.18 * ss(1, 5, z);
  G.add(groundMesh(200, 170, 200, 120, -10, hf, grass, 1.2));
  const pl = mat(T.plaster("#d9cdb2", 0.6)), dark = mat(T.wood("#4f3a26")), wood = mat(T.wood("#8a6a46")), stone = mat(T.rock(), { roughness: 1 }, 2);
  // rumah (dinding belakang)
  box(G, pl, -7, 7, 0, 3.2, -9.2, -6.2); for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(15, 0.12, 2.9), mat(T.seng(), { side: THREE.DoubleSide })); sh(r); r.position.set(0, 3.9, -7.7 + s * 1.3); r.rotation.x = s * 0.42; G.add(r); }
  box(G, dark, -0.6, 0.6, 0, 2.1, -6.18, -6.1); box(G, plain("#a8c4cc", { roughness: 0.1 }), 3.2, 4.4, 1.1, 2.0, -6.18, -6.13); box(G, plain("#a8c4cc", { roughness: 0.1 }), -4.4, -3.2, 1.1, 2.0, -6.18, -6.13);
  // sumur
  const wx = 2.4, wz = -2.3;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, b = sh(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.2), stone)); b.position.set(wx + Math.cos(a) * 0.58, 0.1 + (i % 2) * 0.2 + 0.1, wz + Math.sin(a) * 0.58); b.rotation.y = -a; G.add(b); }
  cylM(G, plain("#0b1013", { roughness: 0.3 }), wx, 0.55, wz, 0.5, 0.5, 0.01, 20);
  for (const s of [-1, 1]) rod(G, dark, [wx + s * 0.75, 0, wz], [wx + s * 0.75, 1.9, wz], 0.06);
  rod(G, dark, [wx - 0.8, 1.9, wz], [wx + 0.8, 1.9, wz], 0.06); const pu = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 14), plain("#2a2420"))); pu.rotation.z = Math.PI / 2; pu.position.set(wx, 1.8, wz); G.add(pu);
  rod(G, plain("#6a5a3a", { roughness: 1 }), [wx - 0.1, 1.75, wz], [wx - 0.1, 0.95, wz], 0.012);
  cylM(G, plain("#7e8a90", { roughness: 0.55, metalness: 0.5 }), wx - 0.1, 0.72, wz, 0.15, 0.17, 0.25, 16);
  // pagar bambu + tiang tempat ayam jantan
  for (let x = -14; x <= 12; x += 0.3) { const h = 1.0 + 0.1 * hash(x, 3); rod(G, plain("#a58a4a", { roughness: 0.7 }), [x, 0, -3.8], [x, h, -3.8], 0.03); }
  rod(G, plain("#a58a4a"), [-14, 0.5, -3.8], [12, 0.5, -3.8], 0.03); rod(G, plain("#a58a4a"), [-14, 0.85, -3.8], [12, 0.85, -3.8], 0.03);
  rod(G, dark, [-3.0, 0, -3.0], [-3.0, 1.12, -3.0], 0.07); // tiang
  // bedeng sayur
  for (const x of [-6, -4.4, -2.8]) { const b = sh(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 4), plain("#3a2a1e", { roughness: 1 }))); b.position.set(x, 0.09, 2.4); G.add(b); for (let k = 0; k < 6; k++) { const l = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), plain("#4f8a3d", { roughness: 1 }))); l.position.set(x + (k % 2 ? 0.2 : -0.2), 0.25, 0.8 + k * 0.6); l.scale.y = 0.8; G.add(l); } }
  // pisang dan palem
  for (const [x, z, h, s] of [[-9, -4.8, 3.4, 1], [-10.4, -3, 3.0, 2], [7, -4.9, 3.6, 3], [8.6, -3.6, 3.2, 4]] as const) {
    rod(G, plain("#5f7a38", { roughness: 0.9 }), [x, 0, z], [x, h, z], 0.12);
    const fm = new THREE.MeshStandardMaterial({ map: T.frond(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7, color: "#7aa843" }), fg = new THREE.PlaneGeometry(1.1, 3.0, 1, 8); fg.translate(0, 1.5, 0);
    for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(fg, fm); m.position.set(x, h, z); m.rotation.order = "YXZ"; m.rotation.y = (k / 7) * Math.PI * 2 + s; m.rotation.x = -(Math.PI / 2 - 0.9 - (k % 3) * 0.15); m.castShadow = true; G.add(m); }
  }
  for (const [x, z, h, s] of [[-18, -12, 9, 1], [18, -13, 9.5, 2], [-4, -18, 9, 3]] as const) palm(G, x, 0, z, h, s);
  for (let i = 0; i < 10; i++) tree(G, -50 + i * 11 + hash(i, 1) * 5, 0, -26 - hash(i, 2) * 6, 6 + hash(i, 3) * 4, i + 60);
  addRidge(G, -100, 0, L, 0);
  void wood; void pl;
};

const buildRooster = () => {
  const g = new THREE.Group(), body = plain("#8a3a1e", { roughness: 0.7 }), dk = plain("#1d3a2a", { roughness: 0.4, metalness: 0.2 }), gold = plain("#c9892e", { roughness: 0.6 }), red = plain("#c8281e", { roughness: 0.6 }), yel = plain("#d8a030", { roughness: 0.7 });
  const e = (m: THREE.Material, rx: number, ry: number, rz: number, x: number, y: number, z: number) => { const s = sh(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), m)); s.scale.set(rx, ry, rz); s.position.set(x, y, z); g.add(s); return s; };
  e(body, 0.12, 0.1, 0.2, 0, 0.3, 0); e(gold, 0.09, 0.14, 0.1, 0, 0.45, 0.1); e(body, 0.08, 0.08, 0.08, 0, 0.58, 0.13); // badan, leher, kepala
  e(red, 0.012, 0.05, 0.05, 0, 0.67, 0.13); e(red, 0.012, 0.04, 0.04, 0, 0.64, 0.15); e(red, 0.02, 0.04, 0.02, 0, 0.52, 0.19); // jengger dan pial
  const beak = sh(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 8), yel)); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.585, 0.24); g.add(beak);
  const lower = sh(new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 8), yel)); lower.rotation.x = Math.PI / 2; lower.position.set(0, 0.56, 0.22); lower.name = "lower"; g.add(lower);
  for (const [k, c] of [[0, dk], [1, dk], [2, gold]] as const) { const t = e(c, 0.02, 0.2, 0.06, (k - 1) * 0.03, 0.45, -0.28 - k * 0.02); t.rotation.x = 0.6 + k * 0.2; }
  for (const s of [-1, 1]) { rod(g, yel, [s * 0.05, 0.2, 0], [s * 0.05, 0, 0.02], 0.012); const w = e(body, 0.02, 0.09, 0.14, s * 0.13, 0.32, -0.02); w.name = "wing" + s; }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshBasicMaterial({ color: "#111" })); eye.position.set(0.065, 0.6, 0.17); g.add(eye); const e2 = eye.clone(); e2.position.x = -0.065; g.add(e2);
  return g;
};

// ---------------- adegan ----------------
const bucketGroup = () => {
  const g = new THREE.Group(), zinc = plain("#8c979d", { roughness: 0.5, metalness: 0.5 }), rust = plain("#7a4a30", { roughness: 0.8, metalness: 0.2 });
  const body = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#8c979d", roughness: 0.5, metalness: 0.5, side: THREE.DoubleSide }))); g.add(body);
  const bot = sh(new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), zinc)); bot.rotation.x = Math.PI / 2; bot.position.y = -0.13; g.add(bot);
  const rim = sh(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 28), rust)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.13; g.add(rim);
  const hd = sh(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 6, 20, Math.PI), plain("#3a2f28", { roughness: 0.7 }))); hd.position.y = 0.13; g.add(hd);
  const wat = new THREE.Mesh(new THREE.CircleGeometry(0.155, 20), new THREE.MeshStandardMaterial({ color: "#7fb2c4", roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.85 })); wat.rotation.x = -Math.PI / 2; wat.position.y = 0.08; wat.name = "wat"; g.add(wat);
  return g;
};

let POOL: Pool | null = null;
const BUCKET = bucketGroup(), BUCKET2 = bucketGroup();
const Inner: React.FC = () => {
  const fr = useCurrentFrame(), t = fr / FPS, si = shotAt(t), S = SHOTS[si], cam0 = camOf(S, t);
  const { camera, scene, gl, advance } = useThree();
  const [paint] = useState(() => delayRender("batu paint"));
  useEffect(() => { const h = delayRender("batu redraw"); const id = setTimeout(() => { advance(performance.now()); continueRender(h); continueRender(paint); }, 150); return () => { clearTimeout(id); continueRender(h); }; }, [fr, advance, paint]);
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
    if (S.loc === 0 || S.loc === 2) {
      const water = new Water(new THREE.PlaneGeometry(1200, 1200), { textureWidth: 512, textureHeight: 512, waterNormals: T.waterN(), sunDirection: dir.clone(), sunColor: new THREE.Color(L.col).getHex(), waterColor: new THREE.Color(L.water).getHex(), distortionScale: 0.9, fog: true, alpha: 1 });
      water.rotation.x = -Math.PI / 2; water.position.set(OX[S.loc], -0.05, -20); (water.material as any).uniforms.size.value = 3.2; water.name = "water"; R.add(water);
    }
    const G = new THREE.Group(); R.add(G);
    if (S.loc === 0) buildSungai(G, L);
    if (S.loc === 1) buildJalan(G, L);
    if (S.loc === 2) buildJembatan(G, L);
    if (S.loc === 3) buildKebun(G, L);
    return { R, G };
  }, [S.loc, L]);

  // ---- bagian dinamis: tokoh, ember, aliran air, ayam ----
  const dyn = useMemo(() => {
    const D = new THREE.Group();
    const actors: Actor[] = [], fxs: Fx[] = [];
    for (let i = 0; i < 8; i++) { actors.push(new Actor(D)); fxs.push(new Fx(D)); }
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.01, 1, 8), new THREE.MeshStandardMaterial({ color: "#cfe6f0", roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.6, emissive: "#486678", emissiveIntensity: 0.4 }));
    stream.visible = false; D.add(stream);
    const drops: THREE.Mesh[] = []; for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), new THREE.MeshStandardMaterial({ color: "#d8ecf4", roughness: 0.05, transparent: true, opacity: 0.7 })); d.visible = false; D.add(d); drops.push(d); }
    D.add(BUCKET, BUCKET2); BUCKET.visible = false; BUCKET2.visible = false;
    const rooster = buildRooster(); rooster.visible = false; D.add(rooster);
    const st = { actors, fxs, stream, drops, rooster };
    return { D, st };
  }, []);

  const cam = camera as THREE.PerspectiveCamera;
  const OL = OLIGHTS[S.light]; CHAR.uCharTint.value.set(...OL.charTint); CHAR.uCharShade.value = OL.charShade; CHAR.uGrad.value = OL.charGrad; CHAR.uBodyGrad.value = OL.bodyGrad; CHAR.uSideTint.value.set(...OL.sideTint); cam.layers.enable(NOINK);
  cam.position.set(...cam0.p); cam.up.set(0, 1, 0); cam.lookAt(...cam0.l); cam.fov = cam0.fov; cam.near = 0.1; cam.far = 8000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();

  // keadaan dunia per frame
  const { R } = world, G = world.G;
  const rm = G.userData.rockMat as THREE.MeshStandardMaterial | undefined, dm = G.userData.decal as THREE.MeshBasicMaterial | undefined, w = wetAt(t);
  if (rm) { rm.color.setScalar(1.9 - 0.55 * w); rm.roughness = 1 - 0.35 * w; }
  if (dm) { const la = letterAt(t); dm.color.setRGB(2.4 * la, 1.75 * la, 0.8 * la); dm.visible = la > 0.01; }
  R.traverse((o) => { if ((o as any).name === "water") (((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.time.value = (fr * 1.1 + 3) / FPS); });

  const out = cast(t, S, cam0);
  const { actors, fxs, stream, drops, rooster } = dyn.st;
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

  // ember dan air
  stream.visible = false; drops.forEach((d) => (d.visible = false)); BUCKET.visible = false; BUCKET2.visible = false;
  if (out.bucket) {
    const b = out.bucket, th = b.tilt, B = BUCKET;
    B.visible = true; B.position.set(...b.at); B.rotation.set(0, 0, -th);
    const wat = B.getObjectByName("wat"); if (wat) wat.position.y = 0.09 - 0.1 * ss(1.0, 1.1, th) - (S.id === "s1" ? 0 : 0);
    const lipx = b.at[0] + 0.17 * Math.cos(th) + 0.13 * Math.sin(th), lipy = b.at[1] - 0.17 * Math.sin(th) + 0.13 * Math.cos(th), lx = lipx - OX[0];
    if (th > 0.5 && S.loc === 0) {
      const ly = rockTop(lx + 0.05, b.at[2]);
      stream.visible = true; stream.position.set(lipx + 0.02, (lipy + ly) / 2, b.at[2]); stream.scale.set(1, Math.max(0.05, lipy - ly), 1);
      drops.forEach((d, i) => { const ph = (t * 2.4 + i / drops.length) % 1; d.visible = true; d.position.set(lipx + 0.02 + (hash(i, 3) - 0.5) * 0.12 * ph, ly + 0.02 + 0.07 * Math.abs(Math.sin(ph * 6.28 + i)), b.at[2] + (hash(i, 4) - 0.5) * 0.12); d.scale.setScalar(0.6 + 0.7 * hash(i, 5)); });
    }
  }
  if (S.loc === 3 && S.id === "s2") {
    const B = BUCKET2; B.visible = true; B.position.set(600 + 1.2 - 0.1 + 0.8 * 0 + 0.0, 0.72 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.2)), -2.3 + 0.0); B.position.x = 602.3; B.rotation.set(0, 0, 0);
  }
  rooster.visible = false;
  if (out.rooster) {
    rooster.visible = true; rooster.position.set(out.rooster.x, 1.12, -3.0); rooster.rotation.y = 0.35;
    const lo = rooster.getObjectByName("lower"); if (lo) lo.rotation.x = Math.PI / 2 + out.rooster.open * 0.5;
    rooster.rotation.x = -out.rooster.flap * 0.35;
    for (const s of [-1, 1]) { const wg = rooster.getObjectByName("wing" + s); if (wg) wg.rotation.z = s * out.rooster.flap * 0.9 * (0.7 + 0.3 * Math.sin(t * 25)); }
  }

  const fx = useMemo(() => ({
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.4, luminanceThreshold: 1.1, luminanceSmoothing: 0.4, mipmapBlur: true, levels: 7, radius: 0.7 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    smaa: new SMAAEffect({ preset: SMAAPreset.ULTRA }),
    vig: new VignetteEffect({ offset: 0.32, darkness: 0.5 }),
  }), []);
  fx.bloom.intensity = L.bloom + 0.4 * letterAt(t);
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

export const BatuShort: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("batu siap"));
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
