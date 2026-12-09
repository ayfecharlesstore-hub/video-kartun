// Lima tempat dalam satu dunia: kebun kelapa + sungai (x = 0), ruang kelas (200), bengkel sepeda (400), jalan desa (600),
// kebun waktu Kakek menanam (800). Satuan meter, tanah y = 0.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house, prop, quad } from "../bridge/build";
import { grassHD, roofHD } from "../bridge/paint";
import { kayu, tegel, tembok, aspal, tanah } from "../teh/paint";
import { batang, daunKelapa, airSungai, papanTulis, dindingKelas, papanBengkel, poster } from "./paint";
import { OXK, OXS, OXB, OXD, OXT, TREE, HOLE, V3 } from "./story";

export const M = {
  grass: () => lam("klGrass", () => ({ map: grassHD() })),
  tanah: () => lam("klTanahM", () => ({ map: tanah() })),
  aspal: () => lam("klAspalM", () => ({ map: aspal() })),
  air: () => lam("klAirM", () => ({ map: airSungai() })),
  batang: () => lam("klBatangM", () => ({ map: batang() })),
  kelapa: () => lam("klButir", () => ({ color: "#7a8a3a" })),
  kelapaTua: () => lam("klButirTua", () => ({ color: "#8a5a32" })),
  lubang: () => new THREE.MeshBasicMaterial({ color: "#1c1210" }),
  kayu: () => lam("klKayu", () => ({ map: kayu("#9a6a3c") })),
  kayuTua: () => lam("klKayuTua", () => ({ map: kayu("#6e4a2c") })),
  meja: () => lam("klMeja", () => ({ map: kayu("#b5814a") })),
  tegel: () => lam("klTegel", () => ({ map: tegel() })),
  dinding: () => lam("klDindingM", () => ({ map: dindingKelas() })),
  tembok: () => lam("klTembokM", () => ({ map: tembok() })),
  plafon: () => lam("klPlafon", () => ({ color: "#f4eedc" })),
  papan: () => lam("klPapanM", () => ({ map: papanTulis() })),
  poster: () => lam("klPosterM", () => ({ map: poster() })),
  kaca: () => new THREE.MeshBasicMaterial({ color: "#bfe0f4" }),
  pintu: () => lam("klPintu", () => ({ map: kayu("#7a4a2a") })),
  beton: () => lam("klBeton", () => ({ color: "#a9a49c" })),
  atap: () => lam("klAtap", () => ({ map: roofHD("#a8553a"), side: THREE.DoubleSide })),
  seng: () => lam("klSeng", () => ({ map: roofHD("#7c8a96"), side: THREE.DoubleSide })),
  papanB: () => lam("klPapanB", () => ({ map: papanBengkel() })),
  ban: () => lam("klBan", () => ({ color: "#2a2428" })),
  besi: () => lam("klBesi", () => ({ color: "#8d949c" })),
  merah: () => lam("klMerah", () => ({ color: "#d0453a" })),
  biru: () => lam("klBiru", () => ({ color: "#2f7fd0" })),
  hijau: () => lam("klHijau", () => ({ color: "#3c9a5a" })),
  kuning: () => lam("klKuning", () => ({ color: "#f2c230" })),
  hitam: () => lam("klHitam", () => ({ color: "#2e2a30" })),
  tiang: () => lam("klTiang", () => ({ color: "#8a8478" })),
  bukit: () => lam("klBukit", () => ({ color: "#6f9a6a" })),
  bukit2: () => lam("klBukit2", () => ({ color: "#7f98a6" })),
  sawah: () => lam("klSawah", () => ({ color: "#8cc25a" })),
  pot: () => lam("klPot", () => ({ color: "#b8603f" })),
  daun: () => lam("klDaunBola", () => ({ color: "#4f9a3c" })),
};
export const daun = (col: string) => lam("klDaunM" + col, () => ({ map: daunKelapa(col), alphaTest: 0.5, side: THREE.DoubleSide }));

export const box = (b: Batch, mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 1) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat);
export const mtx = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), V(...s));
export const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);
export const ball = new THREE.SphereGeometry(1, 14, 10);
export const cyl = new THREE.CylinderGeometry(1, 1, 1, 14);
const UP = V(0, 1, 0);
/** batang silinder dari titik a ke b */
export const rod = (b: Batch, mat: THREE.Material, a: V3, c: V3, r: number) => {
  const A = V(...a), C = V(...c), d = C.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  b.add(cyl, mat, new THREE.Matrix4().compose(A.clone().add(C).multiplyScalar(0.5), q, V(r, len, r)));
};
export const hills = (far: Batch, ox: number, oz = 0) => {
  const hill = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, rx, ry, m] of [[-55, -88, 42, 13, 0], [8, -120, 55, 11, 1], [62, -82, 38, 12, 0], [-90, -40, 30, 10, 1], [96, -50, 30, 10, 1]])
    far.add(hill, m ? M.bukit2() : M.bukit(), mtx(ox + x, -0.5, oz + z, 0, 0, 0, [rx, ry, rx * 0.7]));
};
export const trees = (far: Batch, ox: number, list: [number, number, number, string][]) => { for (const [x, z, h, n] of list) prop(far, {}, n, ox + x, 0, z, h); };

// ---------------- pohon kelapa ----------------
/** x batang pada ketinggian y (lengkung ke +x dan +z sedikit) */
export const trunkAt = (h: number, lean: number, a: number, y: number): [number, number] => {
  const k = lean * (y / h) ** 2;
  return [k * Math.cos(a), k * Math.sin(a)];
};
export const palm = (b: Batch, leaf: Batch, x: number, z: number, h: number, seed: number, lean = 0.6, nFr = 9, hole = false) => {
  const a = seed * 2.39, n = Math.max(6, Math.round(h * 2)), r0 = Math.min(0.21, 0.05 + 0.022 * h);
  for (let i = 0; i < n; i++) {
    const y = (i + 0.5) * (h / n), [dx, dz] = trunkAt(h, lean, a, y), r = r0 * (1 - 0.32 * (i / n)) * (i === 0 ? 1.15 : 1);
    b.add(cyl, M.batang(), mtx(x + dx, y, z + dz, 0, 0, 0, [r, (h / n) * 1.06, r]));
  }
  const [tx, tz] = trunkAt(h, lean, a, h), top = V(x + tx, h, z + tz);
  const L = Math.max(0.7, 0.42 * h + 0.4), W = Math.max(0.35, 0.12 * h + 0.25);
  for (let k = 0; k < nFr; k++) {
    const yaw = a + (k * Math.PI * 2) / nFr + Math.sin(seed * 7 + k) * 0.25, cx = Math.cos(yaw), cz = Math.sin(yaw);
    const up = k % 3 === 0 ? 0.9 : 0.55, down = k % 3 === 0 ? 1.1 : 1.55;
    const S = 6, pt = (t: number) => V(top.x + cx * L * t, top.y + up * L * 0.4 * t - down * L * 0.45 * t * t, top.z + cz * L * t);
    const px = -cz * W * 0.5, pz = cx * W * 0.5;
    const col = (seed + k) % 3 === 0 ? "#3f8a3a" : (seed + k) % 3 === 1 ? "#55a03f" : "#4a9640";
    for (let s = 0; s < S; s++) {
      const p0 = pt(s / S), p1 = pt((s + 1) / S), sag = 0.06 * W;
      leaf.add(quad(V(p0.x - px, p0.y - sag, p0.z - pz), V(p0.x + px, p0.y - sag, p0.z + pz), V(p1.x + px, p1.y - sag, p1.z + pz), V(p1.x - px, p1.y - sag, p1.z - pz), 1, (s + 1) / S, 0, s / S), daun(col));
    }
  }
  if (h > 2.5) for (let k = 0; k < 5; k++) {
    const ang = a + k * 1.3, rr = 0.2;
    b.add(ball, k % 2 ? M.kelapa() : M.kelapaTua(), mtx(top.x + Math.cos(ang) * rr, h - 0.32 - (k % 2) * 0.1, top.z + Math.sin(ang) * rr, 0, 0, 0, [0.14, 0.16, 0.14]));
  }
  if (hole) {
    // lubang kecil menghadap +z di batang, tinggi HOLE[1]
    const [hx, hz] = trunkAt(h, lean, a, HOLE[1]), r = r0 * (1 - 0.32 * (HOLE[1] / h));
    b.add(cyl, M.kayuTua(), mtx(x + hx, HOLE[1], z + hz + r * 0.97, Math.PI / 2, 0, 0, [0.1, 0.03, 0.082]));
    b.add(cyl, M.lubang(), mtx(x + hx, HOLE[1] - 0.004, z + hz + r * 0.97 + 0.012, Math.PI / 2, 0, 0, [0.07, 0.012, 0.056]));
  }
};
export const bush = (b: Batch, x: number, z: number, s: number) => {
  for (const [dx, dy, r] of [[0, 0.3, 0.45], [-0.35, 0.22, 0.35], [0.35, 0.2, 0.32], [0.1, 0.55, 0.3]]) b.add(ball, M.daun(), mtx(x + dx * s, dy * s, z, 0, 0, 0, [r * s, r * s * 0.85, r * s]));
};

// ---------------- 1. KEBUN KELAPA + SUNGAI ----------------
const buildKebun = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXK; root.add(g);
  const b = new Batch(), far = new Batch(), leaf = new Batch();
  b.add(flat(-140, 140, -10.2, 140, 0, 3), M.grass());
  // tepi sungai, air, seberang
  b.add(flat(-140, 140, -10.6, -10.2, 0.003, 2), M.tanah());
  b.add(quad(V(-140, -0.35, -10.6), V(140, -0.35, -10.6), V(140, 0.003, -10.6), V(-140, 0.003, -10.6), 70, 1), M.tanah());
  b.add(flat(-140, 140, -27, -10.6, -0.16, 6), M.air());
  b.add(quad(V(140, -0.35, -27), V(-140, -0.35, -27), V(-140, 0.003, -27), V(140, 0.003, -27), 70, 1), M.tanah());
  far.add(flat(-140, 140, -140, -27, 0, 3), M.grass());
  // jalan setapak tanah menuju pohon dan di sepanjang sungai
  b.add(flat(-0.7, 0.7, -1.0, 14, 0.004, 2), M.tanah());
  b.add(flat(-30, 30, -9.9, -8.7, 0.005, 2), M.tanah());
  for (const [x0, x1, z0, z1] of [[-1.4, 1.4, -2.3, -0.8], [2.5, 4.5, -4, -3], [-5, -3.4, 1.5, 2.6]]) b.add(flat(x0, x1, z0, z1, 0.006, 2), M.tanah());
  // pohon celengan
  palm(b, leaf, TREE[0], TREE[2], 7.2, 3, 0.0, 10, true);
  // kelapa lain (koridor lari x 2,5..10 dan z -10..-4,5 dibiarkan kosong)
  for (const [x, z, h, s, l] of [[-3.2, -2.8, 6.6, 5, 0.9], [2.4, -3.2, 7.8, 7, 0.7], [-1.7, -5.6, 8.4, 9, 0.5], [-5.8, -0.8, 6.0, 11, 1.1], [5.4, -1.8, 6.8, 13, 0.8],
    [-7.2, -5.2, 7.4, 15, 0.6], [12.5, -3.0, 7.0, 17, 0.9], [-9.5, -1.8, 6.4, 19, 1.0], [-4.2, -8.0, 7.6, 21, 0.4], [11.5, -7.0, 6.6, 23, 0.7], [0.8, -8.2, 8.0, 25, 0.6],
    [-12, -6.5, 7.2, 27, 0.8], [8.5, 2.5, 6.2, 29, 1.0], [-6.5, 4.2, 6.8, 31, 0.9], [15, 1.0, 7.0, 33, 0.7], [-14, 2.0, 7.4, 35, 0.8], [4.5, 8.0, 6.6, 37, 1.1], [-3.5, 10, 7.0, 39, 0.9]] as const)
    palm(b, leaf, x, z, h, s, l);
  for (const [x, z, h, s] of [[-8, -33, 8, 41], [-2, -36, 7, 43], [5, -32, 7.5, 45], [12, -38, 8, 47], [-15, -35, 7, 49], [20, -34, 7, 51], [-24, -32, 8, 53], [28, -37, 7.5, 55]] as const)
    palm(far, leaf, x, z, h, s, 0.8, 8);
  for (const [x, z, s] of [[-2.2, -1.2, 0.8], [1.6, -2.4, 0.7], [-4.5, -3.8, 1.0], [6.5, -4.0, 0.9], [-8, -8.6, 1.1], [3.0, -7.0, 0.6], [3.4, 1.6, 0.6]] as const) bush(b, x, z, s);
  trees(far, 0, [[-20, 6, 7, "tree_fat"], [22, 8, 7.5, "tree_oak"], [-26, -4, 6, "tree_default"], [30, -2, 6.5, "tree_oak"], [-18, -45, 8, "tree_fat"], [34, -46, 7, "tree_default"]]);
  hills(far, 0, -30);
  b.build(g); far.build(g, false); leaf.build(g, false);
};

// ---------------- 2. RUANG KELAS ----------------
const buildKelas = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXS; root.add(g);
  const b = new Batch();
  const X = 4.6, Z0 = -3.5, Z1 = 5.5, H = 3.3;
  b.add(flat(-X, X, Z0, Z1, 0, 1.2), M.tegel());
  b.add(quad(V(-X, 0, Z0), V(X, 0, Z0), V(X, H, Z0), V(-X, H, Z0), 2, 1), M.dinding());
  b.add(quad(V(-X, 0, Z1), V(-X, 0, Z0), V(-X, H, Z0), V(-X, H, Z1), 2, 1), M.dinding());
  b.add(quad(V(X, 0, Z0), V(X, 0, Z1), V(X, H, Z1), V(X, H, Z0), 2, 1), M.dinding());
  b.add(quad(V(-X, H, Z1), V(X, H, Z1), V(X, H, Z0), V(-X, H, Z0), 2, 2), M.plafon());
  // papan tulis
  box(b, M.kayuTua(), -1.9, 1.9, 0.95, 2.35, Z0, Z0 + 0.05, 1);
  box(b, M.papan(), -1.8, 1.8, 1.02, 2.28, Z0 + 0.05, Z0 + 0.07, 0);
  box(b, M.kayuTua(), -1.9, 1.9, 0.92, 0.96, Z0 + 0.05, Z0 + 0.14, 1);
  // jendela di dinding kiri
  for (const z of [-1.6, 1.4]) {
    box(b, M.kayu(), -X, -X + 0.06, 1.0, 2.4, z - 0.8, z + 0.8, 1);
    box(b, M.kaca(), -X + 0.06, -X + 0.08, 1.08, 2.32, z - 0.72, z + 0.72, 1);
    for (const dz of [-0.24, 0.24]) box(b, M.kayu(), -X + 0.08, -X + 0.11, 1.08, 2.32, z + dz - 0.02, z + dz + 0.02, 0.5);
  }
  // pintu dan poster di dinding kanan
  box(b, M.pintu(), X - 0.06, X, 0, 2.2, -2.4, -1.4, 1);
  box(b, M.poster(), X - 0.04, X, 1.3, 2.1, 0.4, 1.6, 0);
  // meja guru
  box(b, M.meja(), 1.0, 2.4, 0.74, 0.8, -2.9, -2.2, 1);
  box(b, M.kayuTua(), 1.05, 2.35, 0, 0.74, -2.85, -2.8, 1);
  b.add(cyl, M.biru(), mtx(1.3, 0.86, -2.55, 0, 0, 0, [0.06, 0.12, 0.06]));
  box(b, M.kuning(), 1.7, 2.1, 0.8, 0.86, -2.7, -2.4, 1);
  // bangku murid di dua kolom, lorong tengah kosong
  for (const cx of [-2.6, 2.5]) for (const cz of [-1.6, 0.2, 2.0]) {
    box(b, M.meja(), cx - 0.85, cx + 0.85, 0.7, 0.75, cz - 0.3, cz + 0.3, 1);
    for (const sx of [-1, 1]) box(b, M.kayuTua(), cx + sx * 0.8 - 0.03, cx + sx * 0.8 + 0.03, 0, 0.7, cz - 0.25, cz + 0.25, 0.5);
    box(b, M.meja(), cx - 0.85, cx + 0.85, 0.42, 0.46, cz + 0.45, cz + 0.75, 1);
    for (const sx of [-1, 1]) box(b, M.kayuTua(), cx + sx * 0.8 - 0.03, cx + sx * 0.8 + 0.03, 0, 0.42, cz + 0.5, cz + 0.7, 0.5);
  }
  // tas dan buku di meja
  for (const [x, z, m] of [[-2.9, -1.6, M.merah()], [-2.2, 0.2, M.biru()], [2.2, 2.0, M.hijau()], [2.8, -1.6, M.kuning()]] as const) box(b, m, x - 0.15, x + 0.15, 0.75, 0.83, z - 0.1, z + 0.1, 1);
  // tanaman di sudut
  b.add(cyl, M.pot(), mtx(-X + 0.5, 0.22, Z0 + 0.5, 0, 0, 0, [0.22, 0.22, 0.22]));
  for (const [dx, dy] of [[0, 0.65], [-0.14, 0.5], [0.15, 0.52]]) b.add(ball, M.daun(), mtx(-X + 0.5 + dx, dy, Z0 + 0.5, 0, 0, 0, [0.18, 0.18, 0.18]));
  b.build(g);
};

// ---------------- 3. BENGKEL SEPEDA ----------------
const bike = (b: Batch, x: number, z: number, frame: THREE.Material, yaw = 0) => {
  const p = (lx: number, y: number): V3 => [x + lx * Math.cos(yaw), y, z - lx * Math.sin(yaw)];
  const tor = new THREE.TorusGeometry(0.33, 0.028, 8, 28);
  for (const lx of [-0.52, 0.52]) {
    const [wx, , wz] = p(lx, 0);
    b.add(tor, M.ban(), mtx(wx, 0.36, wz, 0, yaw, 0));
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; rod(b, M.besi(), p(lx - 0.3 * Math.cos(a), 0.36 - 0.3 * Math.sin(a)), p(lx + 0.3 * Math.cos(a), 0.36 + 0.3 * Math.sin(a)), 0.006); }
  }
  rod(b, frame, p(-0.52, 0.36), p(-0.05, 0.36), 0.025);
  rod(b, frame, p(-0.05, 0.36), p(-0.15, 0.82), 0.025);
  rod(b, frame, p(-0.52, 0.36), p(-0.15, 0.82), 0.022);
  rod(b, frame, p(-0.15, 0.8), p(0.38, 0.8), 0.025);
  rod(b, frame, p(-0.05, 0.36), p(0.38, 0.8), 0.025);
  rod(b, frame, p(0.52, 0.36), p(0.42, 0.95), 0.022);
  const [hx, , hz] = p(0.42, 0);
  rod(b, M.hitam(), [hx - 0.25 * Math.sin(yaw), 0.98, hz - 0.25 * Math.cos(yaw)], [hx + 0.25 * Math.sin(yaw), 0.98, hz + 0.25 * Math.cos(yaw)], 0.018);
  const [sx, , sz] = p(-0.17, 0);
  b.add(ball, M.hitam(), mtx(sx, 0.88, sz, 0, yaw, 0, [0.13, 0.04, 0.07]));
};
const buildBengkel = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXB; root.add(g);
  const b = new Batch(), far = new Batch(), leaf = new Batch();
  far.add(flat(-140, 140, -140, 140, -0.012, 3), M.grass());
  b.add(flat(-6, 6, -3.6, 1.6, 0.004, 2), M.beton());
  b.add(flat(-140, 140, 1.6, 8.0, 0.006, 3), M.aspal());
  for (let x = -40; x <= 40; x += 3) b.add(flat(x, x + 1.5, 4.7, 4.85, 0.012, 1), lam("klMarka", () => ({ color: "#eee6d0" })));
  // bangunan bengkel
  box(b, M.tembok(), -4.2, 4.2, 0, 3.0, -3.8, -3.5, 2);
  box(b, M.tembok(), -4.2, -3.9, 0, 3.0, -3.8, -0.6, 2);
  box(b, M.tembok(), 3.9, 4.2, 0, 3.0, -3.8, -0.6, 2);
  for (const x of [-4.05, 4.05]) box(b, M.kayuTua(), x - 0.07, x + 0.07, 0, 2.7, 0.55, 0.69, 0.5);
  b.add(quad(V(-4.6, 2.65, 1.0), V(4.6, 2.65, 1.0), V(4.6, 3.25, -4.0), V(-4.6, 3.25, -4.0), 3, 2), M.seng());
  box(b, M.papanB(), -2.1, 2.1, 2.72, 3.22, 1.02, 1.08, 0);
  // ban tergantung di dinding belakang
  for (const [x, y] of [[-3.1, 2.15], [-2.3, 2.2], [-1.5, 2.1], [2.6, 2.2]] as const) b.add(new THREE.TorusGeometry(0.3, 0.05, 8, 26), M.ban(), mtx(x, y, -3.42));
  // meja kerja dan perkakas
  box(b, M.kayu(), 2.0, 3.7, 0.85, 0.92, -3.4, -2.7, 1);
  for (const x of [2.05, 3.65]) box(b, M.kayuTua(), x - 0.04, x + 0.04, 0, 0.85, -3.35, -2.75, 0.5);
  for (const [x, m] of [[2.3, M.merah()], [2.8, M.biru()], [3.3, M.besi()]] as const) box(b, m, x - 0.18, x + 0.18, 0.92, 1.1, -3.2, -2.9, 1);
  rod(b, M.besi(), [3.2, 1.6, -3.46], [3.2, 2.4, -3.46], 0.02); rod(b, M.besi(), [3.4, 1.6, -3.46], [3.4, 2.3, -3.46], 0.02);
  // pompa
  rod(b, M.merah(), [1.75, 0, -0.55], [1.75, 0.75, -0.55], 0.035); rod(b, M.hitam(), [1.6, 0.78, -0.55], [1.9, 0.78, -0.55], 0.025);
  // sepeda: dua sepeda lama, satu sepeda baru (biru) yang dipajang
  bike(b, -2.7, -2.4, M.merah());
  bike(b, -0.8, -1.9, M.biru(), 0.25);
  bike(b, 2.9, -1.6, M.hijau(), -0.3);
  // rumah tetangga, pohon, tiang listrik, seberang jalan
  house(far, -11.5, -5.5, 0, 6.0, 4.4, 3.2, 1, 0); house(far, 11.5, -5.8, 0, 5.6, 4.2, 3.0, 3, 0);
  house(far, -7, 14.5, Math.PI, 6.2, 4.4, 3.2, 2, 0); house(far, 2, 15, Math.PI, 5.4, 4.0, 3.0, 4, 0); house(far, 10, 14.5, Math.PI, 6.0, 4.2, 3.1, 5, 0);
  for (const x of [-16, -2, 12]) { rod(b, M.tiang(), [x, 0, 1.3], [x, 7.2, 1.3], 0.09); rod(b, M.tiang(), [x - 0.7, 6.8, 1.3], [x + 0.7, 6.8, 1.3], 0.04); }
  for (const [x, z, h, s] of [[-7.5, -3.0, 7.0, 61], [7.5, -2.6, 6.6, 63], [-20, -4, 7.4, 65], [17, 10.5, 7.0, 67]] as const) palm(b, leaf, x, z, h, s, 0.8);
  trees(far, 0, [[-14, 11, 7, "tree_oak"], [15, -8, 7, "tree_fat"], [-24, -6, 6.5, "tree_default"], [24, 12, 7, "tree_oak"], [-2, -14, 8, "tree_default"]]);
  hills(far, 0);
  b.build(g); far.build(g, false); leaf.build(g, false);
};

// ---------------- 4. JALAN DESA ----------------
const buildDesa = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXD; root.add(g);
  const b = new Batch(), far = new Batch(), leaf = new Batch();
  far.add(flat(-140, 140, -140, 140, -0.012, 3), M.grass());
  b.add(flat(-140, 140, 0, 4.2, 0.005, 2.5), M.tanah());
  b.add(flat(-1.2, 1.2, -4.6, 0, 0.006, 2), M.tanah());
  // sawah di seberang jalan
  for (let i = 0; i < 6; i++) b.add(flat(-60 + i * 20, -42 + i * 20, 9, 40, 0.004, 4), M.sawah());
  for (let i = 0; i <= 6; i++) box(b, M.tanah(), -60.2 + i * 20, -59.8 + i * 20, 0, 0.12, 9, 40, 2);
  // deretan rumah di sisi utara; rumah Rafi di x = 0
  for (const [x, si, w] of [[-27, 1, 6.0], [-18, 2, 5.6], [-9, 3, 6.2], [0, 0, 6.4], [9, 4, 5.8], [18, 5, 6.0], [27, 2, 5.6]] as const)
    house(far, x, -6.6, 0, w, 4.4, 3.2, si, 0);
  // teras rumah Rafi: lantai, tiang, bangku
  box(b, M.beton(), -3.0, 3.0, 0, 0.12, -4.4, -3.0, 1);
  for (const x of [-2.8, 2.8]) box(b, M.kayuTua(), x - 0.07, x + 0.07, 0.12, 2.8, -3.2, -3.06, 0.5);
  b.add(quad(V(-3.3, 2.75, -2.7), V(3.3, 2.75, -2.7), V(3.3, 3.2, -4.5), V(-3.3, 3.2, -4.5), 3, 1), M.atap());
  box(b, M.kayu(), 1.2, 2.4, 0.4, 0.46, -4.2, -3.8, 1);
  for (const x of [1.25, 2.35]) box(b, M.kayuTua(), x - 0.03, x + 0.03, 0.12, 0.4, -4.15, -3.85, 0.5);
  // pagar bambu rendah di antara rumah
  for (let x = -31; x <= 31; x += 0.5) if (Math.abs(x) > 3.4) box(b, M.kayu(), x - 0.03, x + 0.03, 0, 0.75, -1.9, -1.84, 0.5);
  box(b, M.kayu(), -31, -3.4, 0.55, 0.6, -1.92, -1.82, 1); box(b, M.kayu(), 3.4, 31, 0.55, 0.6, -1.92, -1.82, 1);
  // tiang listrik di tepi jalan
  for (const x of [-22, -8, 6, 20]) { rod(b, M.tiang(), [x, 0, -0.6], [x, 7.2, -0.6], 0.09); rod(b, M.tiang(), [x - 0.7, 6.8, -0.6], [x + 0.7, 6.8, -0.6], 0.04); }
  // pot bunga di teras
  for (const x of [-2.2, -1.6]) { b.add(cyl, M.pot(), mtx(x, 0.32, -3.3, 0, 0, 0, [0.16, 0.2, 0.16])); b.add(ball, M.daun(), mtx(x, 0.62, -3.3, 0, 0, 0, [0.2, 0.18, 0.2])); }
  for (const [x, z, h, s, l] of [[-4.6, -3.0, 7.4, 71, 0.9], [4.6, -2.6, 6.8, 73, 1.0], [-13.5, -3.0, 7.0, 75, 0.7], [13.5, -3.2, 7.6, 77, 0.8], [-22.5, -2.8, 6.6, 79, 1.0], [22.5, -3.0, 7.2, 81, 0.9],
    [-30, 8.5, 7.0, 83, 0.8], [-15, 8.8, 7.6, 85, 1.0], [2, 9.2, 6.8, 87, 0.7], [16, 8.6, 7.4, 89, 0.9]] as const) palm(b, leaf, x, z, h, s, l);
  trees(far, 0, [[-36, -10, 8, "tree_fat"], [36, -11, 7.5, "tree_oak"], [-10, -14, 8, "tree_default"], [10, -15, 8, "tree_oak"], [0, -18, 9, "tree_fat"]]);
  hills(far, 0, 30);
  hills(far, 0);
  b.build(g); far.build(g, false); leaf.build(g, false);
};

// ---------------- 5. KEBUN WAKTU KAKEK MENANAM ----------------
export const BIBIT: V3 = [OXT - 0.6, 0, -0.75];
const buildTanam = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXT; root.add(g);
  const b = new Batch(), far = new Batch(), leaf = new Batch();
  far.add(flat(-140, 140, -140, 140, -0.012, 3), M.grass());
  b.add(flat(-3, 3, -3, 2.5, 0.004, 2), M.tanah());
  b.add(ball, M.kelapaTua(), mtx(-0.6, 0, -0.75, 0, 0, 0, [0.5, 0.12, 0.45]));
  palm(b, leaf, -0.6, -0.75, 0.9, 91, 0.05, 6);
  // cangkul bersandar dan ember
  rod(b, M.kayu(), [-1.2, 0, -1.4], [-1.0, 1.15, -1.5], 0.025);
  box(b, M.besi(), -1.32, -1.08, 0.0, 0.22, -1.42, -1.36, 1);
  b.add(cyl, M.biru(), mtx(1.1, 0.16, -1.3, 0, 0, 0, [0.16, 0.32, 0.16]));
  for (const [x, z, h, s] of [[-5, -4, 6.2, 93], [5.5, -5, 7.0, 95], [-9, 1, 6.6, 97], [9, 0, 7.2, 99], [-2, -9, 7.6, 101], [3, -11, 7.0, 103], [-13, -7, 7.2, 105], [13, -9, 6.8, 107]] as const)
    palm(b, leaf, x, z, h, s, 0.8);
  for (const [x, z, s] of [[-2.5, -2, 0.7], [2.3, -2.4, 0.8], [3.5, 1.2, 0.6]] as const) bush(b, x, z, s);
  trees(far, 0, [[-18, -10, 7, "tree_fat"], [20, -12, 7, "tree_oak"]]);
  hills(far, 0);
  b.build(g); far.build(g, false); leaf.build(g, false);
};

export const buildSet = (root: THREE.Object3D) => { buildKebun(root); buildKelas(root); buildBengkel(root); buildDesa(root); buildTanam(root); };
