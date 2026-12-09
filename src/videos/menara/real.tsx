// Uji dunia realistis tanpa tokoh untuk "Lampu Menara". Satu frame = satu lokasi (0..5). Semua bentuk dan tekstur dibuat dari kode.
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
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
import { LIGHTS as OLIGHTS } from "./lights";
import { stage, Person } from "./people";
import { camAt } from "./story";

export const REAL_FRAMES = 6;
export const KLIP_FRAMES = 150;
const ClipCtx = createContext(false);
const GabCtx = createContext(false);
const SoftCtx = createContext(false);
/** lembutkan garis tinta kartun: piksel warna tinta jadi ungu-cokelat sedang (dipakai agar tokoh menyatu dengan dunia realistis) */
const softInk = (cv: HTMLCanvasElement) => {
  const g = cv.getContext("2d")!, im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    const dr = d[i] - 36, dg = d[i + 1] - 23, db = d[i + 2] - 38, e = Math.hypot(dr, dg, db);
    if (e < 22) { const k = 1 - e / 22; d[i] += (112 - d[i]) * 0.7 * k; d[i + 1] += (92 - d[i + 1]) * 0.7 * k; d[i + 2] += (104 - d[i + 2]) * 0.7 * k; }
  }
  g.putImageData(im, 0, 0);
};
const SWAY: { m: THREE.Mesh; ry: number; rx: number; ph: number }[] = [];

// ---------------- noise dan tekstur ----------------
const hash = (x: number, y: number, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
const vn = (x: number, y: number, P: number, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const m = (a: number) => ((a % P) + P) % P;
  const a = hash(m(xi), m(yi), s), b = hash(m(xi + 1), m(yi), s), c = hash(m(xi), m(yi + 1), s), d = hash(m(xi + 1), m(yi + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
/** noise berulang (tileable) 0..1 */
const fbm = (x: number, y: number, P = 4, o = 5, s = 0) => { let a = 0.5, r = 0, f = 1, n = 0; for (let i = 0; i < o; i++) { r += a * vn(x * P * f, y * P * f, P * f, s + i); n += a; a *= 0.5; f *= 2; } return r / n; };
const flatFbm = (x: number, y: number, o = 5) => { let a = 0.5, r = 0, f = 1, n = 0; for (let i = 0; i < o; i++) { r += a * vn(x * f, y * f, 1e6, i); n += a; a *= 0.5; f *= 2; } return r / n; };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ss = (a: number, b: number, v: number) => { const x = cl((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const hex = (h: string): [number, number, number] => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };

type RGB = [number, number, number];
const mkTex = (w: number, h: number, fn: (u: number, v: number) => RGB, o: { rep?: [number, number]; srgb?: boolean; clamp?: boolean } = {}) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!, im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, gg, b] = fn(x / w, y / h), i = (y * w + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  if (!o.clamp) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (o.rep) t.repeat.set(...o.rep);
  t.colorSpace = o.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
const grayTex = (size: number, fn: (u: number, v: number) => number, rep: [number, number] = [1, 1]) =>
  mkTex(size, size, (u, v) => { const k = cl(fn(u, v)) * 255; return [k, k, k]; }, { rep, srgb: false });

const cache = new Map<string, any>();
const memo = <T,>(k: string, f: () => T): T => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

const T = {
  rock: () => memo("rock", () => ({
    map: mkTex(512, 512, (u, v) => { const n = fbm(u, v, 4, 6), s = fbm(u, v * 3, 3, 4, 9); const k = 0.55 + 0.9 * (n - 0.5) + 0.25 * (s - 0.5), r = hex("#8a8173"), d = hex("#4d463e"); return [mix(d[0], r[0], cl(k)), mix(d[1], r[1], cl(k)), mix(d[2], r[2], cl(k))]; }, { rep: [6, 6] }),
    bump: grayTex(512, (u, v) => fbm(u, v, 4, 6, 3) * 0.8 + 0.2 * fbm(u, v * 4, 3, 4, 5), [6, 6]),
  })),
  grass: () => memo("grass", () => ({
    map: mkTex(512, 512, (u, v) => { const n = fbm(u, v, 6, 5), f = hash(Math.floor(u * 512), Math.floor(v * 512)); const k = cl(n + (f - 0.5) * 0.25); const a = hex("#3b5a1f"), b = hex("#8fa14a"); return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }, { rep: [14, 14] }),
    bump: grayTex(512, (u, v) => fbm(u, v, 16, 3) * 0.6 + hash(Math.floor(u * 512), Math.floor(v * 512)) * 0.4, [14, 14]),
  })),
  sand: () => memo("sand", () => ({
    map: mkTex(512, 512, (u, v) => { const n = fbm(u, v, 5, 4), f = hash(Math.floor(u * 512), Math.floor(v * 512)); const k = cl(n * 0.8 + f * 0.2); const a = hex("#b69d70"), b = hex("#e3d2a6"); return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }, { rep: [12, 12] }),
    bump: grayTex(256, (u, v) => fbm(u, v, 12, 3) * 0.7 + hash(Math.floor(u * 256), Math.floor(v * 256)) * 0.3, [12, 12]),
  })),
  wood: (c: string) => memo("wood" + c, () => {
    const base = hex(c);
    return {
      map: mkTex(512, 512, (u, v) => { const g = fbm(u * 0.15, v * 5, 2, 5, 4), plank = Math.floor(v * 8), pk = hash(plank, 3), edge = Math.abs(((v * 8) % 1) - 0.5) > 0.47 ? 0.5 : 1; const k = (0.55 + 0.7 * (g - 0.5) + (pk - 0.5) * 0.3) * edge; return [base[0] * k * 1.25, base[1] * k * 1.25, base[2] * k * 1.25]; }),
      bump: grayTex(512, (u, v) => { const edge = Math.abs(((v * 8) % 1) - 0.5) > 0.47 ? 0 : 1; return (0.4 + 0.6 * fbm(u * 0.15, v * 5, 2, 5, 4)) * edge; }),
    };
  }),
  plaster: (c: string, stain = 0.5) => memo("pl" + c + stain, () => {
    const base = hex(c);
    return {
      map: mkTex(512, 512, (u, v) => { const n = fbm(u, v, 5, 6), st = fbm(u * 2, v * 0.4, 4, 4, 8); const k = 0.78 + 0.5 * (n - 0.5) - stain * 0.55 * ss(0.55, 0.9, st) * (0.5 + 0.5 * v); return [base[0] * k, base[1] * k, base[2] * k]; }, { rep: [1, 1] }),
      bump: grayTex(512, (u, v) => fbm(u, v, 8, 5, 2), [1, 1]),
    };
  }),
  tower: () => memo("tower", () => ({
    map: mkTex(512, 1024, (u, v) => {
      const band = (v > 0.16 && v < 0.27) || (v > 0.48 && v < 0.59) || (v > 0.8 && v < 0.91);
      const n = fbm(u, v, 6, 6), st = fbm(u * 3, v * 0.35, 3, 5, 6), mold = ss(0.6, 0.85, fbm(u, v * 0.6, 5, 4, 11)) * (0.6 + 0.4 * v);
      const w = band ? hex("#b8402f") : hex("#ece6d6");
      const k = 0.82 + 0.4 * (n - 0.5) - 0.35 * ss(0.5, 0.9, st);
      const m = mold * 0.35, tint: RGB = [70, 80, 55];
      return [mix(w[0] * k, tint[0], m), mix(w[1] * k, tint[1], m), mix(w[2] * k, tint[2], m)];
    }, { clamp: true }),
    bump: grayTex(512, (u, v) => fbm(u, v, 10, 5, 4)),
  })),
  seng: () => memo("seng", () => ({
    map: mkTex(512, 512, (u, v) => { const n = fbm(u, v, 5, 5), rust = ss(0.55, 0.85, fbm(u, v, 3, 5, 7)); const a = hex("#8f98a0"), r = hex("#8a4a2a"); const k = 0.75 + 0.4 * (n - 0.5); return [mix(a[0] * k, r[0], rust * 0.6), mix(a[1] * k, r[1], rust * 0.6), mix(a[2] * k, r[2], rust * 0.6)]; }, { rep: [3, 3] }),
    bump: grayTex(512, (u) => 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 16), [3, 3]),
  })),
  tiles: () => memo("tiles", () => ({
    map: mkTex(512, 512, (u, v) => { const x = (u * 6) % 1, y = (v * 6) % 1, e = x < 0.04 || y < 0.04 ? 0.55 : 1, n = hash(Math.floor(u * 6), Math.floor(v * 6)); const a = hex("#8d8a82"), k = e * (0.8 + 0.3 * n) * (0.85 + 0.3 * fbm(u, v, 8, 4)); return [a[0] * k, a[1] * k, a[2] * k]; }, { rep: [4, 4] }),
    bump: grayTex(512, (u, v) => ((u * 6) % 1 < 0.04 || (v * 6) % 1 < 0.04 ? 0 : 0.7 + 0.3 * fbm(u, v, 8, 3)), [4, 4]),
  })),
  frond: () => memo("frond", () => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 512;
    const g = c.getContext("2d")!; g.clearRect(0, 0, 256, 512);
    g.strokeStyle = "#4e7424"; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 512); g.lineTo(128, 6); g.stroke();
    for (let i = 0; i < 46; i++) {
      const y = 500 - i * 10.6, len = 118 * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * (i / 46))), 0.6) + 8;
      for (const sd of [-1, 1]) {
        g.fillStyle = i % 2 ? "#3f6d22" : "#4f8429"; g.beginPath(); g.moveTo(128, y);
        g.quadraticCurveTo(128 + sd * len * 0.55, y - 26, 128 + sd * len, y + 30);
        g.quadraticCurveTo(128 + sd * len * 0.5, y + 4, 128, y + 8); g.closePath(); g.fill();
      }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }),
  waterN: () => memo("waterN", () => {
    const N = 256, H = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = fbm(x / N, y / N, 8, 5, 21) * 1.0 + 0.5 * fbm(x / N, y / N, 24, 3, 31);
    return mkTex(N, N, (u, v) => { const x = Math.floor(u * N), y = Math.floor(v * N), g = (i: number, j: number) => H[((j + N) % N) * N + ((i + N) % N)]; const dx = (g(x + 1, y) - g(x - 1, y)) * 10, dy = (g(x, y + 1) - g(x, y - 1)) * 10, l = Math.hypot(dx, dy, 1); return [(-dx / l * 0.5 + 0.5) * 255, (-dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255]; }, { srgb: false });
  }),
};

const dotTex = () => memo("dot", () => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d")!; const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); });
const signTex = (text: string, bg: string, fg: string) => memo("sg" + text, () => { const c = document.createElement("canvas"); c.width = 1024; c.height = 220; const g = c.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, 1024, 220); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; g.fillRect(Math.random() * 1024, Math.random() * 220, 40 * Math.random(), 2); } g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, 996, 192); g.fillStyle = fg; g.font = "bold 104px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 512, 114); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
const mat = (p: { map?: THREE.Texture; bump?: THREE.Texture }, o: THREE.MeshStandardMaterialParameters = {}, bs = 1.2) => new THREE.MeshStandardMaterial({ map: p.map, bumpMap: p.bump, bumpScale: bs, roughness: 0.9, metalness: 0, ...o });
const plain = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0, ...o });

// ---------------- helper bentuk ----------------
const sh = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };
const box = (g: THREE.Object3D, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, bg = new THREE.BoxGeometry(dx, dy, dz), uv = bg.getAttribute("uv");
  const fd: [number, number][] = [[dz, dy], [dz, dy], [dx, dz], [dx, dz], [dx, dy], [dx, dy]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * fd[f][0] * 0.5, uv.getY(i) * fd[f][1] * 0.5); }
  const mm = sh(new THREE.Mesh(bg, m)); mm.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(mm); return mm;
};
const cylM = (g: THREE.Object3D, m: THREE.Material, x: number, y: number, z: number, r0: number, r1: number, h: number, seg = 20) => {
  const mm = sh(new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, seg), m)); mm.position.set(x, y + h / 2, z); g.add(mm); return mm;
};
const rod = (g: THREE.Object3D, m: THREE.Material, a: [number, number, number], b: [number, number, number], r: number) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const mm = sh(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), m)); mm.position.copy(A).add(B).multiplyScalar(0.5);
  mm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(mm); return mm;
};
const terrainH = (x: number, z: number) => { // tebing: dataran y=12 di z > -12, jurang ke laut
  const edge = -12 + 3.2 * (flatFbm(x * 0.05, 3, 3) - 0.5) * 2;
  const cliff = ss(edge - 5.5, edge + 0.5, z);
  const plateau = 12 + 0.5 * (flatFbm(x * 0.06, z * 0.06, 4) - 0.5) + 0.1 * Math.sin(x * 0.2);
  const rough = (flatFbm(x * 0.22, z * 0.22, 5) - 0.5) * 3.2 * (1 - ss(edge - 0.5, edge + 2, z)) * ss(edge - 12, edge - 6, z);
  return mix(-3, plateau, cliff) + rough + 0.8 * Math.sin(x * 0.45 + z * 0.3) * (1 - cliff) * 0;
};
const buildTerrain = (g: THREE.Group, rockM: THREE.Material, grassM: THREE.Material) => {
  const S = 200, nx = 200, nz = 150, x0 = -100, z0 = -60, z1 = 100;
  const geo = new THREE.BufferGeometry(), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (i / nx) * S, z = z0 + (j / nz) * (z1 - z0); pos.push(x, terrainH(x, z), z); uv.push(x * 0.1, z * 0.1); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  // pisah batu dan rumput menurut kemiringan lewat dua mesh dengan alpha vertex? sederhana: dua lapis, rumput hanya di permukaan datar
  const nrm = geo.getAttribute("normal"), col: number[] = [];
  for (let i = 0; i < nrm.count; i++) { const k = ss(0.72, 0.9, nrm.getY(i)); col.push(k, k, k); }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const rockMesh = new THREE.Mesh(geo, rockM); rockMesh.receiveShadow = true; rockMesh.castShadow = true;
  const gm = grassM as THREE.MeshStandardMaterial;
  gm.vertexColors = true; gm.transparent = false;
  // rumput: shader sederhana lewat onBeforeCompile (campur batu dan rumput dengan warna vertex)
  const rm = rockM as THREE.MeshStandardMaterial;
  rm.onBeforeCompile = (s) => {
    s.uniforms.gMap = { value: gm.map }; s.uniforms.gRep = { value: 1.0 };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 color; varying float vGrass;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGrass = color.r;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vGrass; uniform sampler2D gMap;")
      .replace("#include <map_fragment>", "#include <map_fragment>\n vec4 gc = texture2D(gMap, vMapUv * 2.2); diffuseColor.rgb = mix(diffuseColor.rgb, gc.rgb * 0.95, smoothstep(0.2, 0.8, vGrass));");
  };
  g.add(rockMesh); return rockMesh;
};

const palm = (g: THREE.Object3D, x: number, y: number, z: number, h: number, seed: number) => {
  const pts = []; const lean = 0.6 + (seed % 3) * 0.25, dir = seed % 2 ? 1 : -1;
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(x + dir * lean * t * t * 2.4, y + h * t, z + 0.4 * Math.sin(t * 2 + seed) * t)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = sh(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.2, 8), mat(T.wood("#7a6a58"), { roughness: 1 }, 2))); g.add(trunk);
  const top = pts[pts.length - 1], fm = new THREE.MeshStandardMaterial({ map: T.frond(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7 });
  const fg = new THREE.PlaneGeometry(2.0, 4.6, 1, 10); fg.translate(0, 2.3, 0);
  const p = fg.getAttribute("position");
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 4.6; p.setZ(i, -1.7 * t * t - 0.2 * Math.abs(p.getX(i)) * 0); }
  fg.computeVertexNormals();
  for (let k = 0; k < 11; k++) { const m = new THREE.Mesh(fg, fm); m.position.copy(top); m.rotation.order = "YXZ"; m.rotation.y = (k / 11) * Math.PI * 2 + seed; m.rotation.x = -(Math.PI / 2 - 0.55 - (k % 3) * 0.2); m.castShadow = true; g.add(m); SWAY.push({ m, ry: m.rotation.y, rx: m.rotation.x, ph: seed + k }); }
  for (let k = 0; k < 3; k++) { const m = sh(new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), plain("#4b3a22"))); m.position.set(top.x + (k - 1) * 0.15, top.y - 0.25, top.z + 0.12 * k); g.add(m); }
};

const hullGeo = (L: number, W: number, H: number) => {
  const N = 20, M = 7, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, z = (t - 0.5) * L, w = W * (t < 0.5 ? 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * t), 0.6) : Math.pow(Math.sin(Math.PI * t), 0.7) + 0.02), rise = Math.pow(Math.abs(t - 0.5) * 2, 3) * 0.28;
    for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI; const x = -Math.cos(a) * w * 0.5, y = -Math.sin(a) * H + H * 0.55 + rise; pos.push(x, y, z); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const perahu = (g: THREE.Object3D, x: number, y: number, z: number, yaw: number, hull: string, trim: string, s = 1) => {
  const G = new THREE.Group(); G.position.set(x, y + 0.12 * s, z); G.rotation.y = yaw; G.scale.setScalar(s); g.add(G);
  const hm = new THREE.MeshStandardMaterial({ color: hull, roughness: 0.55, side: THREE.DoubleSide });
  G.add(sh(new THREE.Mesh(hullGeo(5.2, 1.7, 0.7), hm)));
  box(G, plain(hull, { roughness: 0.55 }), -0.5, 0.5, -0.25, 0.5, -2.62, -2.56); box(G, mat(T.wood("#b79a6a")), -0.5, 0.5, 0.36, 0.4, -1.2, 1.4);
  box(G, plain(trim, { roughness: 0.6 }), -0.52, -0.46, 0.36, 0.52, -2.3, 2.3); box(G, plain(trim, { roughness: 0.6 }), 0.46, 0.52, 0.36, 0.52, -2.3, 2.3);
  box(G, plain(trim, { roughness: 0.6 }), -0.5, 0.5, 0.4, 1.35, -1.9, -0.9); box(G, plain("#2a2a2a"), -0.58, 0.58, 1.35, 1.42, -2.0, -0.8);
  box(G, plain("#1a2630", { roughness: 0.2 }), -0.51, 0.51, 0.8, 1.15, -1.45, -1.3);
  rod(G, plain("#6a5238"), [0, 0.4, 1.7], [0, 2.1, 1.7], 0.04);
  const bm = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 1.9, 1.1) })); bm.position.set(0, 2.1, 1.7); G.add(bm);
  return G;
};

// lampu menara -------------------------------------------------
const PLAT = 12, TX = 0, TZ = -4;
const towerAt = (g: THREE.Group, lampOn: number) => {
  const T0 = new THREE.Group(); T0.position.set(TX, PLAT, TZ); g.add(T0);
  const tm = mat(T.tower(), { roughness: 0.85 }, 1.0);
  const body = sh(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.1, 8.8, 48, 1, false), tm)); body.position.y = 4.4 + 0.3; T0.add(body);
  const base = sh(new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.65, 0.6, 32), mat(T.rock(), {}, 1))); base.position.y = 0.3; T0.add(base);
  const concrete = mat(T.plaster("#9a9a94", 0.7), { roughness: 0.95 });
  cylM(T0, concrete, 0, 9.0, 0, 2.35, 2.35, 0.28, 40);
  const GY = 9.28;
  // pagar galeri
  const iron = plain("#1d1f22", { roughness: 0.85, metalness: 0.1 });
  for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; rod(T0, iron, [2.2 * Math.sin(a), GY, 2.2 * Math.cos(a)], [2.2 * Math.sin(a), GY + 1.05, 2.2 * Math.cos(a)], 0.035); }
  const torus = sh(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.05, 10, 64), iron)); torus.rotation.x = Math.PI / 2; torus.position.y = GY + 1.05; T0.add(torus);
  const t2 = torus.clone(); t2.position.y = GY + 0.55; T0.add(t2);
  // ruang lampu: kaca + tiang
  const glass = new THREE.MeshStandardMaterial({ color: "#ffe9b0", emissive: new THREE.Color(1.0, 0.82, 0.45), emissiveIntensity: 0.1 + 1.1 * lampOn, transparent: true, opacity: 0.4, roughness: 0.05, metalness: 0, side: THREE.FrontSide, depthWrite: false });
  const lant = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.7, 32, 1, true), glass); lant.position.y = GY + 0.28 + 0.85; lant.renderOrder = 5; T0.add(lant);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; rod(T0, iron, [1.16 * Math.sin(a), GY + 0.28, 1.16 * Math.cos(a)], [1.16 * Math.sin(a), GY + 1.98, 1.16 * Math.cos(a)], 0.05); }
  cylM(T0, iron, 0, GY + 1.95, 0, 1.3, 1.3, 0.12, 32);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8 + 2.6 * lampOn, 0.7 + 2.1 * lampOn, 0.5 + 1.2 * lampOn) })); core.position.y = GY + 1.13; T0.add(core);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.9, 24, 1, false), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9 + 1.6 * lampOn, 0.8 + 1.3 * lampOn, 0.55 + 0.7 * lampOn) })); lens.position.y = GY + 1.13; T0.add(lens);
  // atap merah + puncak
  const roof = sh(new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.2, 36), plain("#a8352a", { roughness: 0.45, metalness: 0.1 }))); roof.position.y = GY + 2.01 + 0.6 + 0.0; T0.add(roof);
  const ball = sh(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), iron)); ball.position.y = GY + 3.3; T0.add(ball);
  rod(T0, iron, [0, GY + 3.2, 0], [0, GY + 3.9, 0], 0.025);
  // pintu dan jendela celah
  box(T0, mat(T.wood("#4a2f1c")), -0.52, 0.52, 0.55, 2.7, 2.02, 2.1);
  box(T0, iron, -0.6, 0.6, 2.7, 2.78, 1.99, 2.14); box(T0, concrete, -1.0, 1.0, 0.6, 0.9 - 0.3, 2.0, 2.8); box(T0, concrete, -0.9, 0.9, 0.3, 0.6, 2.0, 2.5);
  for (const [y, a] of [[3.6, 0.6], [5.6, -0.4], [7.4, 0.9]] as const) { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, 0.1), plain("#16130f"))); const r = 2.0 - (y / 9) * 0.5; m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); m.rotation.y = a; T0.add(m); }
  const pl = new THREE.PointLight("#ffcf80", 160 * lampOn, 40, 1.6); pl.position.y = GY + 1.13; T0.add(pl);
  return T0;
};

// ---------------- lokasi ----------------
type Look = { el: number; az: number; col: string; I: number; hemi: [string, string, number]; fog: string; fogD: number; turb: number; ray: number; mie: number; mieG: number; water: string; exp: number; bloom: number; lamp: number; fill?: number; fillCol?: string };
type Shot = { p: [number, number, number]; l: [number, number, number]; fov: number; loc: number; look: Look; rot?: number };

const SENJA: Look = { el: 5, az: 218, col: "#ffb870", I: 4.5, hemi: ["#8ea6c8", "#5a4a3a", 0.55], fog: "#e7c9a4", fogD: 0.0042, turb: 6, ray: 1.6, mie: 0.006, mieG: 0.88, water: "#12303d", exp: 1.0, bloom: 0.5, lamp: 1, fill: 1.5, fillCol: "#c4d2ee" };
const PAGI: Look = { el: 14, az: 100, col: "#ffe6bf", I: 3.6, hemi: ["#a9c3df", "#6d6a58", 0.7], fog: "#cfdbe4", fogD: 0.012, turb: 4, ray: 1.4, mie: 0.004, mieG: 0.8, water: "#14424e", exp: 1.0, bloom: 0.3, lamp: 0, fill: 0.6 };
const SIANG: Look = { el: 34, az: 25, col: "#fff0d6", I: 3.4, hemi: ["#9dbbe0", "#7a7658", 0.55], fog: "#c3d6ea", fogD: 0.0042, turb: 2.4, ray: 1.1, mie: 0.002, mieG: 0.8, water: "#0f4a5a", exp: 1.0, bloom: 0.2, lamp: 0.25 };
const LAUTL: Look = { el: 4, az: 236, col: "#ffa860", I: 4.2, hemi: ["#7e96b8", "#41372f", 0.5], fog: "#d6b49a", fogD: 0.0075, turb: 8, ray: 2.0, mie: 0.008, mieG: 0.9, water: "#0e2a38", exp: 1.0, bloom: 0.5, lamp: 1, fill: 0.5 };
const DALAM: Look = { el: 34, az: 118, col: "#fff0cf", I: 9, hemi: ["#6a7690", "#3a322b", 0.3], fog: "#58554e", fogD: 0.008, turb: 3, ray: 1, mie: 0.003, mieG: 0.8, water: "#0f3040", exp: 1.0, bloom: 0.4, lamp: 0 };

const SHOTS: Shot[] = [
  { p: [6.5, 13.6, 17], l: [0, 20.6, -4], fov: 52, loc: 0, look: SENJA },
  { p: [2.8, 22.7, 5.6], l: [0, 22.3, -4], fov: 42, loc: 0, look: SENJA },
  { p: [-3.5, 51.1, 3.4], l: [1.6, 54.4, -1.8], fov: 56, loc: 1, look: DALAM },
  { p: [402.4, 2.1, 9], l: [400, 1.0, -16], fov: 48, loc: 2, look: PAGI },
  { p: [600.4, 1.6, 12.5], l: [600.1, 3.2, -2], fov: 52, loc: 3, look: SIANG },
  { p: [800.2, 1.3, 8], l: [800, 2.4, -60], fov: 46, loc: 4, look: LAUTL },
];

type GShot = { t: number; loc: number; look: Look; light: "siang" | "kelas" | "kabut" | "senja"; dy: number; snap?: boolean; cam?: { p: [number, number, number]; l: [number, number, number]; fov: number } };
const SG: GShot[] = [
  { t: 62.6, loc: 0, look: SENJA, light: "senja", dy: 12, snap: true, cam: { p: [1.4, 13.6, 8.2], l: [0.2, 14.0, -2], fov: 44 } },
  { t: 57.0, loc: 0, look: SENJA, light: "senja", dy: 12.26 },
  { t: 45.5, loc: 2, look: PAGI, light: "kabut", dy: 0.45 },
  { t: 8.6, loc: 3, look: SIANG, light: "siang", dy: 0.8 },
  { t: 33.7, loc: 1, look: DALAM, light: "kelas", dy: 50 },
  { t: 16.9, loc: 0, look: SIANG, light: "siang", dy: 12, snap: true },
];
const gcam = (g: GShot): Shot => { if (g.cam) return { ...g.cam, loc: g.loc, look: g.look }; const c = camAt(g.t); return { p: [c.p[0], c.p[1] + g.dy, c.p[2]], l: [c.l[0], c.l[1] + g.dy, c.l[2]], fov: c.fov, loc: g.loc, look: g.look }; };

const Inner: React.FC = () => {
  const soft = useContext(SoftCtx);
  const clip = useContext(ClipCtx), gab = useContext(GabCtx), fr = useCurrentFrame(), f = clip ? 0 : Math.min(fr, (gab ? SG : SHOTS).length - 1);
  const { camera, scene, gl, advance } = useThree();
  const [paint] = useState(() => delayRender("real paint"));
  useEffect(() => { const h = delayRender("real redraw"); const t = setTimeout(() => { advance(performance.now()); continueRender(h); continueRender(paint); }, 150); return () => { clearTimeout(t); continueRender(h); }; }, [fr, advance, paint]);
  const G0 = gab ? SG[f] : null, sot = G0 ? gcam(G0) : SHOTS[f], L = sot.look;
  const world = useMemo(() => {
    const R = new THREE.Group();
    const rockP = T.rock(), grassP = T.grass(), sandP = T.sand();
    const rockM = mat(rockP, { roughness: 1 }, 3), grassM = mat(grassP, { roughness: 1 }, 0.5);
    const dir = new THREE.Vector3(Math.cos(THREE.MathUtils.degToRad(L.el)) * Math.sin(THREE.MathUtils.degToRad(L.az)), Math.sin(THREE.MathUtils.degToRad(L.el)), Math.cos(THREE.MathUtils.degToRad(L.el)) * Math.cos(THREE.MathUtils.degToRad(L.az)));
    // langit
    const mkSky = () => { const s = new Sky(); s.scale.setScalar(4500); const u = s.material.uniforms; u.turbidity.value = L.turb; u.rayleigh.value = L.ray; u.mieCoefficient.value = L.mie; u.mieDirectionalG.value = L.mieG; u.sunPosition.value.copy(dir); return s; };
    const sky = mkSky(); R.add(sky);
    const skyScene = new THREE.Scene(); skyScene.add(mkSky());
    const pm = new THREE.PMREMGenerator(gl); const envRT = pm.fromScene(skyScene, 0, 1, 4000); scene.environment = envRT.texture; (scene as any).environmentIntensity = 0.55;
    scene.fog = new THREE.FogExp2(L.fog, L.fogD);
    // matahari
    const sun = new THREE.DirectionalLight(L.col, L.I); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    const ctr = new THREE.Vector3(...sot.l); sun.position.copy(ctr).addScaledVector(dir, 80); sun.target.position.copy(ctr);
    const Rr = sot.loc === 0 ? 24 : sot.loc === 1 ? 10 : 22; const sc = sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 180; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
    R.add(sun, sun.target, new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]));
    if (L.fill) { const fl = new THREE.DirectionalLight(L.fillCol ?? "#bcd0ee", L.fill); fl.position.set(ctr.x + 30, ctr.y + 25, ctr.z + 60); fl.target.position.copy(ctr); R.add(fl, fl.target); }
    // laut (semua lokasi berbagi satu bidang air)
    if (sot.loc !== 1) {
      const water = new Water(new THREE.PlaneGeometry(6000, 6000), { textureWidth: 512, textureHeight: 512, waterNormals: T.waterN(), sunDirection: dir.clone(), sunColor: new THREE.Color(L.col).getHex(), waterColor: new THREE.Color(L.water).getHex(), distortionScale: 1.1, fog: true, alpha: 1 });
      water.rotation.x = -Math.PI / 2; water.position.set(sot.l[0], 0, sot.l[2]); (water.material as any).uniforms.size.value = 4.5; water.name = "water"; R.add(water);
    }
    const G = new THREE.Group(); G.position.x = 0; R.add(G);
    if (sot.loc === 0) buildTebing(G, rockM, grassM, L);
    if (sot.loc === 1) buildDalam(G, L);
    if (sot.loc === 2) buildDermaga(G, L, sandP);
    if (sot.loc === 3) buildWarung(G, L, sandP);
    if (sot.loc === 4) buildLaut(G, L);
    if (G0) {
      const oc = camAt(G0.t), st = stage(G0.t, oc), pool = new Pool(), acts: Actor[] = [], fxs: Fx[] = [];
      for (const p of st.places) {
        const a = new Actor(R), [w, h, k] = p.size!; a.r = pool.req((soft ? "S|" : "") + p.key, w, h, k, soft ? (pen: any) => { p.draw(pen); softInk(pen.g.canvas); } : p.draw);
        const y = G0.snap ? terrainH(p.x, p.z) + 0.1 : p.y + G0.dy + 0.03;
        a.mesh.visible = true; a.mesh.position.set(p.x, y, p.z); a.mesh.castShadow = true;
        a.mesh.rotation.set(0, p.yaw ?? Math.atan2(sot.p[0] - p.x, sot.p[2] - p.z), p.roll ?? 0); a.mesh.scale.set(p.mirror ? -1 : 1, 1, 1); acts.push(a);
      }
      for (const p of st.fx) {
        const x = new Fx(R); x.r = pool.req(p.key, p.cw, p.ch, 1, p.draw); x.use(!!p.soft); x.mesh.visible = true;
        x.mesh.position.set(p.x, (G0.snap ? terrainH(p.x, p.z) + 0.1 : p.y + G0.dy + 0.03) + 0.004, p.z);
        if (p.flat) x.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); x.mesh.scale.set(p.w, p.h, 1); fxs.push(x);
      }
      pool.flush(); for (const a of acts) a.bind(); for (const x of fxs) x.bind();
    }
    return R;
  }, [clip ? 0 : f]);
  const fx = useMemo(() => ({
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: L.bloom, luminanceThreshold: 1.1, luminanceSmoothing: 0.4, mipmapBlur: true, levels: 7, radius: 0.7 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    smaa: new SMAAEffect({ preset: SMAAPreset.ULTRA }),
    vig: new VignetteEffect({ offset: 0.32, darkness: 0.55 }),
  }), [f]);
  const post = useMemo(() => (
    <EffectComposer multisampling={8}>
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.smaa} dispose={null} />
      <primitive object={fx.vig} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  if (G0) { const OL = OLIGHTS[G0.light]; CHAR.uCharTint.value.set(...OL.charTint); CHAR.uCharShade.value = OL.charShade; CHAR.uGrad.value = OL.charGrad; CHAR.uBodyGrad.value = OL.bodyGrad; CHAR.uSideTint.value.set(...OL.sideTint); cam.layers.enable(NOINK); }
  const tt = fr / 30, u = clip ? Math.min(1, fr / (KLIP_FRAMES - 1)) : 0, k = u * u * (3 - 2 * u);
  const cp: [number, number, number] = clip ? [mix(7.5, 4.8, k) + 0.04 * Math.sin(tt * 1.3), mix(13.2, 16.4, k) + 0.03 * Math.sin(tt * 1.9), mix(19.5, 14.0, k)] : sot.p;
  const cl: [number, number, number] = clip ? [mix(0, 0.1, k), mix(19.6, 21.8, k), -4] : sot.l;
  cam.position.set(...cp); cam.up.set(0, 1, 0); cam.lookAt(...cl); cam.fov = clip ? mix(52, 48, k) : sot.fov; cam.near = 0.1; cam.far = 8000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  world.traverse((o) => {
    if ((o as any).name === "water") (((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.time.value = clip ? tt * 0.75 : (f * 2.1 + 3) / 30);
    if (clip && (o as any).name === "beam") o.rotation.y = 0.55 + tt * 0.9 + (o.userData.off ?? 0);
  });
  if (clip) for (const w of SWAY) { w.m.rotation.y = w.ry + 0.05 * Math.sin(tt * 1.7 + w.ph); w.m.rotation.x = w.rx + 0.05 * Math.sin(tt * 2.3 + w.ph * 1.7); }
  return (<><primitive object={world} dispose={null} />{post}</>);
};

// ---- 0: tebing + menara ----
const buildTebing = (G: THREE.Group, rockM: THREE.Material, grassM: THREE.Material, L: Look) => {
  buildTerrain(G, rockM, grassM);
  towerAt(G, L.lamp);
  // sorot lampu
  if (L.lamp > 0.5) for (const sgn of [1, -1]) {
    const geo = new THREE.CylinderGeometry(4.2, 0.35, 120, 24, 1, true); geo.rotateX(Math.PI / 2); geo.translate(0, 0, 60);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.78, 0.38), transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.set(TX, PLAT + 10.4, TZ); m.rotation.y = 0.55 + (sgn > 0 ? 0 : Math.PI); m.name = "beam"; m.userData.off = sgn > 0 ? 0 : Math.PI; G.add(m);
  }
  const wood = mat(T.wood("#8a6a46")), dark = mat(T.wood("#4f3a26"));
  // pagar tebing
  for (let x = -40; x <= 40; x += 1.7) { const y = terrainH(x, -10.5); box(G, dark, x - 0.05, x + 0.05, y - 0.1, y + 1.05, -10.55, -10.45); }
  for (let x = -40; x < 40; x += 1.7) { const y0 = terrainH(x, -10.5), y1 = terrainH(x + 1.7, -10.5); rod(G, wood, [x, y0 + 0.92, -10.5], [x + 1.7, y1 + 0.92, -10.5], 0.035); rod(G, wood, [x, y0 + 0.5, -10.5], [x + 1.7, y1 + 0.5, -10.5], 0.03); }
  // bangku
  const yb = terrainH(3.5, 1.2); box(G, wood, 2.6, 4.4, yb + 0.42, yb + 0.47, 0.8, 1.3); box(G, wood, 2.6, 4.4, yb + 0.75, yb + 0.8, 0.78, 0.82);
  for (const x of [2.75, 4.25]) box(G, dark, x - 0.04, x + 0.04, yb, yb + 0.45, 0.85, 1.25);
  // rumah penjaga
  const hx = -14, hz = -2, hy = terrainH(hx, hz);
  box(G, mat(T.plaster("#d9cdb2", 0.6)), hx - 3, hx + 3, hy, hy + 3, hz - 2.2, hz + 2.2);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(7, 0.12, 5.6), mat(T.seng())); roof.position.set(hx, hy + 3.5, hz); roof.rotation.x = 0.0; sh(roof); G.add(roof);
  const rr = new THREE.Mesh(new THREE.BoxGeometry(7, 0.12, 3.1), mat(T.seng(), { side: THREE.DoubleSide })); sh(rr); rr.position.set(hx, hy + 3.55, hz + 1.3); rr.rotation.x = 0.42; G.add(rr);
  const rr2 = rr.clone(); rr2.position.z = hz - 1.3; rr2.rotation.x = -0.42; G.add(rr2); roof.visible = false;
  box(G, plain("#2d2218"), hx - 0.5, hx + 0.5, hy, hy + 2.0, hz + 2.2, hz + 2.26);
  box(G, plain("#a8c4cc", { roughness: 0.1, metalness: 0.2 }), hx + 1.6, hx + 2.6, hy + 1.1, hy + 2.1, hz + 2.2, hz + 2.25);
  // palem dan semak
  for (const [x, z, h, s] of [[-7.5, -7.5, 8.5, 1], [9, -8, 9.2, 2], [16, -5, 8.6, 3], [-22, -8, 9, 4], [26, -7, 8, 5], [-31, -4, 9.5, 6]] as const) palm(G, x, terrainH(x, z) - 0.1, z, h, s);
  const bm = plain("#35541f", { roughness: 1 });
  for (let i = 0; i < 40; i++) { const x = -60 + hash(i, 1) * 120, z = -4 + hash(i, 2) * 60; if (Math.abs(x) < 6 && z < 10) continue; const s = 0.4 + hash(i, 3) * 0.9, b = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), bm)); b.scale.y = 0.7; b.position.set(x, terrainH(x, z) + s * 0.4, z); G.add(b); }
  // batu besar di tebing dan jalan setapak
  const rm = mat(T.rock(), {}, 3);
  for (let i = 0; i < 14; i++) { const x = -40 + hash(i, 7) * 80, z = -13 + hash(i, 8) * 4, s = 0.8 + hash(i, 9) * 1.8, b = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), rm)); b.scale.set(1.3, 0.8, 1); b.position.set(x, terrainH(x, z) - 0.2, z); b.rotation.y = i; G.add(b); }
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 40, 1, 20), mat(T.sand(), { roughness: 1 }, 0.8)); path.rotation.x = -Math.PI / 2; path.position.set(0, 12.09, 18);
  const pp = path.geometry.getAttribute("position"); for (let i = 0; i < pp.count; i++) { const wz = 18 - pp.getY(i); pp.setZ(i, terrainH(pp.getX(i), wz) - 12.09 + 0.05); } path.geometry.computeVertexNormals(); path.receiveShadow = true; G.add(path);
};

// ---- 1: dalam menara (ukuran sama dengan versi kartun: x = 200, tangga 34 anak) ----
const buildDalam = (G: THREE.Group, L: Look) => {
  G.position.set(200, 50, 0);
  const wall = mat(T.plaster("#cfc6b0", 0.25), { roughness: 0.95, side: THREE.DoubleSide }, 1.5), wood = mat(T.wood("#8a6a46")), dark = mat(T.wood("#4a3220")), iron = plain("#202225", { roughness: 0.85, metalness: 0.1 });
  const X = 8, Z0 = -2.5, Z1 = 5.5, H = 11;
  box(G, mat(T.tiles()), -X, X, -0.3, 0, Z0, Z1);
  const slits: [number, number][] = [[-3.0, 2.4], [-0.6, 3.9], [1.8, 5.4], [4.2, 6.9]], slitW = 0.5, slitH = 1.5;
  const ys: number[] = [0]; for (const [, y] of slits) ys.push(y, y + slitH); ys.push(H);
  for (let i = 0; i < ys.length - 1; i += 2) box(G, wall, -X, X, ys[i], ys[i + 1], Z0 - 0.5, Z0);
  for (const [x, y] of slits) { box(G, wall, -X, x - slitW / 2, y, y + slitH, Z0 - 0.5, Z0); box(G, wall, x + slitW / 2, X, y, y + slitH, Z0 - 0.5, Z0); }
  box(G, wall, -X - 0.4, -X, 0, H, Z0 - 0.5, Z1); box(G, wall, X, X + 0.4, 0, H, Z0 - 0.5, Z1); box(G, wall, -X, X, H, H + 0.4, Z0 - 0.5, Z1);
  for (let i = 0; i < 34; i++) { const x0 = -5.1 + i * 0.3; box(G, wood, x0, x0 + 0.3, 0, (i + 1) * 0.18, -1.6, 0.4); box(G, dark, x0, x0 + 0.3, (i + 1) * 0.18 - 0.04, (i + 1) * 0.18, -1.6, 0.42); }
  rod(G, iron, [-5.1, 0.95, -1.7], [5.1, 7.1, -1.7], 0.03); for (let i = 0; i < 34; i += 4) rod(G, iron, [-5.1 + i * 0.3, (i + 1) * 0.18, -1.7], [-5.1 + i * 0.3, (i + 1) * 0.18 + 0.9, -1.7], 0.02);
  box(G, dark, -7.4, -6.6, 0, 0.55, -1.2, -0.4); box(G, wood, -6.4, -5.8, 0, 0.35, -2.2, -1.5);
  const lant = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 1.0) })); lant.position.set(-6.9, 0.65, 1.0); G.add(lant);
  const pl = new THREE.PointLight("#ffb866", 12, 9, 1.6); pl.position.set(-6.9, 0.7, 1.0); G.add(pl);
  const pts: number[] = []; for (let i = 0; i < 900; i++) pts.push(-X + hash(i, 1) * 2 * X, hash(i, 2) * 10, Z0 + hash(i, 3) * 7.5);
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  G.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: "#fff2cf", size: 0.05, map: dotTex(), alphaTest: 0.02, transparent: true, opacity: 0.7, sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending })));
};

// ---- 2: dermaga ----
const buildDermaga = (G: THREE.Group, L: Look, sandP: any) => {
  G.position.x = 400;
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(260, 120, 80, 40), mat(sandP, { roughness: 1 }, 1.2)); sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0, 60);
  const sp = sand.geometry.getAttribute("position"); for (let i = 0; i < sp.count; i++) { const z = 60 - sp.getY(i); sp.setZ(i, -0.6 + ss(0, 14, z) * 1.3 + ss(14, 60, z) * 1.2 + (flatFbm(sp.getX(i) * 0.1, z * 0.1) - 0.5) * 0.35 * ss(1, 10, z)); }
  sand.geometry.computeVertexNormals(); sand.receiveShadow = true; G.add(sand);
  const wood = mat(T.wood("#a2825a")), dark = mat(T.wood("#4a3825")), iron = plain("#1c1d20", { roughness: 0.5, metalness: 0.6 });
  // dermaga: papan satu per satu
  for (let i = 0; i < 52; i++) { const z0 = 1.2 - i * 0.52; box(G, wood, -1.35 + (hash(i, 4) - 0.5) * 0.03, 1.35, 0.78, 0.9, z0 - 0.5, z0 - 0.02); }
  for (const x of [-1.2, 0, 1.2]) box(G, dark, x - 0.08, x + 0.08, 0.6, 0.78, -26, 1.2);
  for (let z = 0.6; z > -26; z -= 2.6) for (const x of [-1.3, 1.3]) { cylM(G, dark, x, -1.6, z, 0.13, 0.12, 2.9, 10); }
  for (let z = 0.6; z > -26; z -= 2.6) { for (const x of [-1.3, 1.3]) rod(G, dark, [x, 0.9, z], [x, 1.15, z], 0.07); }
  for (const x of [-1.3, 1.3]) rod(G, iron, [x, 1.1, 0.6], [x, 1.1, -26], 0.012);
  // lampu dermaga
  rod(G, dark, [1.45, 0.78, -2.5], [1.45, 3.4, -2.5], 0.05); const lm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.5, 1.3) })); lm.position.set(1.45, 3.5, -2.5); G.add(lm);
  const pl = new THREE.PointLight("#ffbf70", 20, 14, 1.7); pl.position.set(1.45, 3.4, -2.5); G.add(pl);
  // perahu bersandar dan di lepas pantai
  perahu(G, -3.8, 0.08, -8, 0.04, "#2e62a6", "#f0e6d0"); perahu(G, 3.8, 0.08, -9.5, -0.05, "#b8392f", "#f0e6d0"); perahu(G, -4.6, 0.08, -18, 0.08, "#2f8c58", "#f0e6d0"); perahu(G, 5.2, 0.08, -21, -0.06, "#e0b030", "#b8392f");
  for (const x of [-3.8, 3.8]) { rod(G, plain("#8c8070", { roughness: 1 }), [x * 0.35, 0.95, -7.5], [x * 0.96, 0.4, -8.0], 0.014); }
  // papan nama + tong + peti di pasir
  box(G, dark, -8.2, -8.1, 0, 2.2, 3.5, 3.6); box(G, dark, -3.6, -3.5, 0, 2.2, 3.5, 3.6); box(G, mat(T.wood("#5b7f9a")), -8.2, -3.5, 1.4, 2.3, 3.55, 3.65);
  for (const [x, z] of [[-3.5, 5], [-4.2, 5.8], [-3.0, 6.1]] as const) box(G, mat(T.wood("#8f6d44")), x - 0.35, x + 0.35, 0.4, 1.0, z - 0.3, z + 0.3);
  for (const [x, z, c] of [[4.4, 4.0, "#2f5f99"], [5.2, 3.5, "#b8392f"]] as const) cylM(G, plain(c, { roughness: 0.5, metalness: 0.3 }), x, 0.45, z, 0.3, 0.3, 0.85, 20);
  // gudang kecil
  box(G, mat(T.plaster("#cdbf9f", 0.9)), -12, -7.5, 0.6, 3.4, 6, 10); const gr = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.1, 5.2), mat(T.seng(), { side: THREE.DoubleSide })); gr.position.set(-9.75, 3.7, 8); gr.rotation.x = 0.14; sh(gr); G.add(gr);
  // palem, rumah di latar, bukit jauh
  for (const [x, z, h, s] of [[-9, 14, 9, 1], [9, 13, 9.5, 2], [19, 17, 8.8, 3], [-20, 16, 9.3, 4]] as const) palm(G, x, 1.0, z, h, s);
  for (const [x, z, c] of [[-22, 36, "#d8cdb2"], [-8, 40, "#c9d4c0"], [10, 38, "#e0d3b3"], [24, 34, "#cdbf9f"]] as const) { box(G, mat(T.plaster(c, 0.6)), x - 3, x + 3, 1.4, 4.6, z - 2.2, z + 2.2); const r = new THREE.Mesh(new THREE.BoxGeometry(7, 0.1, 5.2), mat(T.seng(), { side: THREE.DoubleSide })); r.position.set(x, 5.2, z); r.rotation.z = 0.25; sh(r); G.add(r); }
  addRidge(G, -120, 0xffffff, L, 0.0); void iron;
};
const addRidge = (G: THREE.Group, z: number, _c: number, L: Look, _o: number) => {
  const geo = new THREE.PlaneGeometry(1600, 90, 160, 1), p = geo.getAttribute("position");
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 8 + 40 * flatFbm(p.getX(i) * 0.004 + 3, 1, 4));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(L.fog).multiplyScalar(0.8), fog: true })); m.position.set(0, -2, z); m.rotation.y = Math.PI; G.add(m);
};

// ---- 3: warung nasi ----
const buildWarung = (G: THREE.Group, L: Look, sandP: any) => {
  G.position.x = 600;
  const conc = new THREE.Mesh(new THREE.PlaneGeometry(240, 70, 1, 1), mat(T.tiles(), { roughness: 0.9 }, 1)); conc.rotation.x = -Math.PI / 2; conc.position.set(0, 0.8, 25); conc.receiveShadow = true; G.add(conc);
  const edge = box(G, mat(T.tiles()), -120, 120, 0, 0.8, -10.5, -10); void edge;
  box(G, plain("#2c3a40", { roughness: 1 }), -120, 120, -2, 0, -10.5, -10);
  const wood = mat(T.wood("#9a7648")), dark = mat(T.wood("#4c3724")), wall = mat(T.plaster("#d6c7a0", 0.8)), iron = plain("#202124", { roughness: 0.5, metalness: 0.6 });
  const Y = 0.8;
  box(G, wall, -4, 4, Y, Y + 3.2, -4.6, -4.4);
  box(G, wall, -4.1, -3.9, Y, Y + 3.2, -4.6, -1.6); box(G, wall, 3.9, 4.1, Y, Y + 3.2, -4.6, -1.6);
  // atap seng + papan nama
  for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(9, 0.1, 3.7), mat(T.seng(), { side: THREE.DoubleSide })); sh(r); r.position.set(0, Y + 3.75, -3.0 - 0.0); r.rotation.x = 0.0; G.add(r); r.visible = false; void s; }
  { // atap pelana seng: dua bidang miring dengan bubungan, tritis ke depan
    const sm = mat(T.seng(), { side: THREE.DoubleSide, roughness: 0.55, metalness: 0.5 }, 1.5), ridgeY = Y + 4.5, ridgeZ = -2.7;
    const mk = (z0: number, y0: number, z1: number, y1: number) => { const len = Math.hypot(z1 - z0, y1 - y0), m = sh(new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.1, len), sm)); m.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2); m.rotation.x = -Math.atan2(y1 - y0, z1 - z0) * -1; return m; };
    const front = mk(0.4, Y + 3.3, ridgeZ, ridgeY), back = mk(ridgeZ, ridgeY, -5.0, Y + 3.5); front.rotation.x = Math.atan2(ridgeY - (Y + 3.3), ridgeZ - 0.4) * -1; back.rotation.x = Math.atan2((Y + 3.5) - ridgeY, -5.0 - ridgeZ) * -1;
    G.add(front, back);
    box(G, dark, -4.8, 4.8, Y + 3.22, Y + 3.36, 0.3, 0.45); box(G, dark, -4.8, 4.8, ridgeY - 0.05, ridgeY + 0.1, ridgeZ - 0.12, ridgeZ + 0.12);
    for (const x of [-4.4, 4.4]) { box(G, dark, x - 0.08, x + 0.08, Y, Y + 3.3, 0.2, 0.34); }
    for (const x of [-3.9, -2, 0, 2, 3.9]) box(G, dark, x - 0.05, x + 0.05, Y + 3.2, Y + 3.3, -4.5, 0.4);
  }
  { const sg = sh(new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.22), new THREE.MeshStandardMaterial({ map: signTex("WARUNG NASI", "#2c6f93", "#f6ecd0"), roughness: 0.7 }))); sg.position.set(0, Y + 2.62, 0.42); G.add(sg); for (const x of [-2.6, 2.6]) rod(G, iron, [x, Y + 3.22, 0.42], [x, Y + 3.22 - 0.0, 0.42], 0.02); sg.scale.setScalar(0.9); }
  for (const x of [-3.95, 3.95]) box(G, dark, x - 0.08, x + 0.08, Y, Y + 3.3, -1.5, -1.38);
  // meja saji + etalase
  box(G, wood, -3.7, 0.7, Y, Y + 1.0, -2.8, -2.2); box(G, mat(T.wood("#5a4129")), -3.8, 0.8, Y + 1.0, Y + 1.06, -2.9, -2.1);
  box(G, plain("#bfd6dc", { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.28 }), -3.6, 0.6, Y + 1.06, Y + 1.6, -2.7, -2.3);
  const food = [["#c0452d", -3.3], ["#e0b04a", -2.5], ["#4f8a3d", -1.7], ["#d98a3a", -0.9], ["#a8362b", -0.1], ["#ece0b8", 0.4]] as const;
  for (const [c, x] of food) { cylM(G, plain("#d8d4cb", { roughness: 0.4 }), x, Y + 1.06, -2.5, 0.28, 0.28, 0.09, 18); cylM(G, plain(c, { roughness: 0.7 }), x, Y + 1.15, -2.5, 0.22, 0.2, 0.12, 14); }
  // rak dinding + panci + lampu bohlam
  for (const y of [Y + 1.5, Y + 2.3]) box(G, dark, -3.8, 3.8, y, y + 0.06, -4.4, -4.0);
  for (let k = 0; k < 8; k++) cylM(G, plain(k % 2 ? "#b9bdc2" : "#b8392f", { roughness: 0.35, metalness: 0.5 }), -3.2 + k * 0.9, Y + 1.56, -4.2, 0.2, 0.2, 0.28, 16);
  for (let k = 0; k < 6; k++) cylM(G, plain(k % 2 ? "#2d65a8" : "#e8e0cc", { roughness: 0.4 }), -2.7 + k * 1.1, Y + 2.36, -4.2, 0.16, 0.14, 0.24, 16);
  for (const x of [-1.2, 2.0]) { rod(G, iron, [x, Y + 3.45, -2.6], [x, Y + 2.8, -2.6], 0.008); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.4, 1.2) })); b.position.set(x, Y + 2.72, -2.6); G.add(b); const pl = new THREE.PointLight("#ffc880", 7, 8, 1.8); pl.position.set(x, Y + 2.7, -2.6); G.add(pl); }
  // meja makan + bangku
  box(G, wood, 1.0, 3.6, Y + 0.8, Y + 0.86, -2.2, -1.55); for (const x of [1.1, 3.5]) box(G, dark, x - 0.04, x + 0.04, Y, Y + 0.8, -2.1, -1.65);
  box(G, wood, 1.2, 3.4, Y + 0.42, Y + 0.47, 0.2, 0.65); for (const x of [1.3, 3.3]) box(G, dark, x - 0.04, x + 0.04, Y, Y + 0.42, 0.25, 0.6);
  cylM(G, plain("#e8e4d8", { roughness: 0.3 }), 1.8, Y + 0.86, -1.9, 0.14, 0.14, 0.05, 18); cylM(G, plain("#e8e4d8", { roughness: 0.3 }), 2.8, Y + 0.86, -1.8, 0.14, 0.14, 0.05, 18);
  cylM(G, plain("#2d65a8", { roughness: 0.5 }), 5.6, Y, -1.0, 0.36, 0.36, 0.95, 20); cylM(G, plain("#b8392f", { roughness: 0.5 }), 6.3, Y, -0.6, 0.3, 0.3, 0.8, 20);
  // bangku plastik dan meja kecil di depan
  for (const [x, z] of [[-1.6, 3.2], [-0.4, 3.9], [1.2, 3.1], [2.6, 4.0]] as const) { cylM(G, plain("#c0392b", { roughness: 0.4 }), x, Y + 0.0, z, 0.2, 0.17, 0.44, 16); cylM(G, plain("#d9463a", { roughness: 0.4 }), x, Y + 0.44, z, 0.2, 0.2, 0.05, 16); }
  box(G, mat(T.wood("#8a6a46")), -0.9, 0.5, Y + 0.7, Y + 0.76, 2.9, 3.5); for (const [x, z] of [[-0.8, 3.0], [0.4, 3.0], [-0.8, 3.4], [0.4, 3.4]] as const) box(G, dark, x - 0.03, x + 0.03, Y, Y + 0.7, z - 0.03, z + 0.03);
  // properti depan: peti, pot tanaman, gulungan tali, karung
  for (const [x, z, h] of [[-6.2, 1.5, 0.55], [-6.2, 1.5 + 0.0, 1.1], [-5.3, 2.2, 0.55]] as const) box(G, mat(T.wood("#7d6140")), x - 0.4, x + 0.4, Y + h - 0.55, Y + h, z - 0.35, z + 0.35);
  for (const [x, z] of [[-4.6, -1.0], [4.5, -0.8], [7.8, 0.5]] as const) { cylM(G, plain("#a8583a", { roughness: 0.8 }), x, Y, z, 0.22, 0.3, 0.45, 14); const b = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), plain("#3a6a28", { roughness: 1 }))); b.scale.y = 1.2; b.position.set(x, Y + 0.75, z); G.add(b); }
  for (let k = 0; k < 4; k++) { const t = sh(new THREE.Mesh(new THREE.TorusGeometry(0.34 - k * 0.0, 0.07, 8, 20), plain("#b49a6a", { roughness: 1 }))); t.rotation.x = Math.PI / 2; t.position.set(-8.4, Y + 0.07 + k * 0.1, 1.2); G.add(t); }
  // perahu di pelabuhan + tiang tambat
  perahu(G, -9, 0.0, -17, 0.3, "#2e62a6", "#f0e6d0"); perahu(G, 4, 0.0, -20, -0.2, "#b8392f", "#f0e6d0"); perahu(G, 14, 0.0, -26, 0.1, "#2f8c58", "#f0e6d0");
  for (const x of [-7, 7, 12]) cylM(G, iron, x, Y, -9.3, 0.12, 0.12, 0.5, 12);
  // rumah dan palem di belakang
  for (const [x, z, c] of [[-18, 14, "#d8cdb2"], [-6, 18, "#c9d4c0"], [8, 17, "#e0d3b3"], [20, 14, "#cdbf9f"]] as const) { box(G, mat(T.plaster(c, 0.6)), x - 3, x + 3, Y, Y + 3.6, z - 2.2, z + 2.2); const r = new THREE.Mesh(new THREE.BoxGeometry(7, 0.1, 5.2), mat(T.seng(), { side: THREE.DoubleSide })); r.position.set(x, Y + 4.2, z); r.rotation.z = 0.25; sh(r); G.add(r); }
  for (const [x, z, h, s] of [[-10, 3, 8.5, 1], [10, 3.5, 8.0, 2], [-17, -2, 9, 3], [18, -1, 8.6, 4]] as const) palm(G, x, Y, z, h, s);
  addRidge(G, -140, 0, L, 0);
};

// ---- 4: laut lepas ----
const buildLaut = (G: THREE.Group, L: Look) => {
  G.position.x = 800;
  perahu(G, 2.4, 0.05, -10, 0.15, "#b8392f", "#f0e6d0", 1.1); perahu(G, -3.8, 0.05, -17, -0.2, "#2e62a6", "#f0e6d0", 1.1); perahu(G, 5.0, 0.05, -25, 0.1, "#2f8c58", "#f0e6d0", 1.1); perahu(G, -0.8, 0.05, -34, -0.1, "#e0b030", "#b8392f", 1.1);
  for (const [x, z] of [[-2.8, -5.2], [4.0, -8.8]] as const) { cylM(G, plain("#cf3a2c", { roughness: 0.4 }), x, -0.12, z, 0.3, 0.26, 0.55, 20); rod(G, plain("#222"), [x, 0.4, z], [x, 0.9, z], 0.015); }
  // tanjung jauh dengan menara kecil
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(220, 38, 80, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(L.fog).multiplyScalar(0.42), fog: true }));
  const cp = cape.geometry.getAttribute("position"); for (let i = 0; i < cp.count; i++) if (cp.getY(i) > 0) cp.setY(i, 4 + 20 * Math.exp(-Math.pow((cp.getX(i) + 55) / 34, 2)) + 2.5 * flatFbm(cp.getX(i) * 0.05, 4, 3));
  cape.position.set(-20, -1, -420); G.add(cape);
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 8, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(L.fog).multiplyScalar(0.7) })); tw.position.set(-70, 24, -419); G.add(tw);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 6, 3), fog: false })); lamp.position.set(-70, 29, -419); G.add(lamp);
  const geo = new THREE.CylinderGeometry(6, 0.4, 300, 20, 1, true); geo.rotateX(Math.PI / 2); geo.translate(0, 0, 150);
  const beam = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.75, 0.36), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.position.set(-70, 29, -419); beam.rotation.y = 2.5; G.add(beam);
};

export const MenaraGabung: React.FC = () => (<GabCtx.Provider value={true}><MenaraReal /></GabCtx.Provider>);
export const MenaraGabungLembut: React.FC = () => (<SoftCtx.Provider value={true}><GabCtx.Provider value={true}><MenaraReal /></GabCtx.Provider></SoftCtx.Provider>);
export const MenaraRealKlip: React.FC = () => (<ClipCtx.Provider value={true}><MenaraReal /></ClipCtx.Provider>);
export const MenaraReal: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("real siap"));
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

export { T, mat, plain, box, cylM, rod, sh, palm, hash, flatFbm, fbm, mix, cl, ss, mkTex, grayTex, hex, dotTex, signTex, memo, softInk, addRidge };
export type { Look };
