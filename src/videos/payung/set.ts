// Tiga tempat dalam satu dunia: pasar (x = 0), dapur rumah (x = 60), halte (x = 120). Satuan meter, tanah y = 0.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house, prop, quad } from "../bridge/build";
import { grassHD, roofHD, stoneHD } from "../bridge/paint";
import { kayu, tegel, aspal, tanah } from "../teh/paint";
import { paving, terpal, ubin, dindingDapur, rambuHalte } from "./paint";
import { OXD, OXH, OXP, V3 } from "./story";

const M = {
  grass: () => lam("pyGrass", () => ({ map: grassHD() })),
  paving: () => lam("pyPavingM", () => ({ map: paving() })),
  aspal: () => lam("pyAspalM", () => ({ map: aspal() })),
  tanah: () => lam("pyTanahM", () => ({ map: tanah() })),
  puddle: () => lam("pyPuddle", () => ({ color: "#8fa4b8" })),
  tepi: () => lam("pyTepi", () => ({ map: stoneHD("pyTepiT", ["#cdc6bc", "#c0b8ac", "#d6d0c4"], "#847c72") })),
  kayu: () => lam("pyKayu", () => ({ map: kayu("#9a6a3c") })),
  kayuTua: () => lam("pyKayuTua", () => ({ map: kayu("#6e4a2c") })),
  rotan: () => lam("pyRotan", () => ({ map: kayu("#c9964f") })),
  teal: () => lam("pyTeal", () => ({ map: kayu("#3f7f86") })),
  ubin: () => lam("pyUbinM", () => ({ map: ubin() })),
  dinding: () => lam("pyDinding", () => ({ map: dindingDapur() })),
  krem: () => lam("pyKrem", () => ({ color: "#efe3c8" })),
  gelap: () => lam("pyGelap", () => ({ color: "#3a2c34" })),
  besi: () => lam("pyBesi", () => ({ color: "#7d848c" })),
  malam: () => new THREE.MeshBasicMaterial({ color: "#26385c" }),
  bohlam: () => new THREE.MeshBasicMaterial({ color: "#fff1c0" }),
  rambu: () => lam("pyRambuM", () => ({ map: rambuHalte() })),
  atapH: () => lam("pyAtapH", () => ({ map: roofHD("#5b7488"), side: THREE.DoubleSide })),
  tomat: () => lam("pyTomat", () => ({ color: "#d8402f" })),
  kol: () => lam("pyKol", () => ({ color: "#8fc25a" })),
  wortel: () => lam("pyWortel", () => ({ color: "#ec8a2a" })),
  terong: () => lam("pyTerong", () => ({ color: "#6a3a7a" })),
  cabai: () => lam("pyCabai", () => ({ color: "#c9261e" })),
  jeruk: () => lam("pyJeruk", () => ({ color: "#f09a2a" })),
  pisang: () => lam("pyPisang", () => ({ color: "#f2d24a" })),
  panci: () => lam("pyPanci", () => ({ color: "#b8bcc2" })),
  bukit: () => lam("pyBukit", () => ({ color: "#6f8f78" })),
  bukit2: () => lam("pyBukit2", () => ({ color: "#7f93a0" })),
  pot: () => lam("pyPot", () => ({ color: "#b8603f" })),
  daun: () => lam("pyDaun", () => ({ color: "#4f9a3c" })),
  bingkai: () => lam("pyBingkai", () => ({ map: kayu("#5a3a22") })),
};
const tarp = (a: string, b: string) => lam("pyT" + a + b, () => ({ map: terpal(a, b), side: THREE.DoubleSide }));

const box = (b: Batch, mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 1) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat);
const mtx = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), V(...s));
const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);
const ball = new THREE.SphereGeometry(1, 12, 8);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 14);

const farWorld = (far: Batch, ox: number) => {
  far.add(flat(ox - 120, ox + 120, -120, 120, -0.012, 3), M.grass());
};
const hills = (far: Batch, ox: number) => {
  const hill = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, rx, ry, m] of [[-55, -78, 42, 11, 0], [8, -112, 55, 9, 1], [62, -72, 38, 10, 0], [-80, 10, 35, 12, 1], [96, -40, 30, 10, 1]])
    far.add(hill, m ? M.bukit2() : M.bukit(), mtx(ox + x, -0.5, z, 0, 0, 0, [rx, ry, rx * 0.7]));
};
const trees = (far: Batch, ox: number, list: [number, number, number, string][]) => { for (const [x, z, h, n] of list) prop(far, {}, n, ox + x, 0, z, h); };

// ---------------- 1. PASAR ----------------
/** lapak: x0..x1, tengah z = zc; tinggi counter 0.85 */
const stall = (b: Batch, x0: number, x1: number, zc: number, a: string, c: string, goods: "sayur" | "buah" | "kosong") => {
  for (const x of [x0 - 0.1, x1 + 0.1]) for (const z of [zc + 0.9, zc - 0.9]) box(b, M.kayuTua(), x - 0.04, x + 0.04, 0, z > zc ? 2.35 : 2.0, z - 0.04, z + 0.04, 0.5);
  b.add(quad(V(x0 - 0.3, 2.37, zc + 1.0), V(x1 + 0.3, 2.37, zc + 1.0), V(x1 + 0.3, 2.0, zc - 1.05), V(x0 - 0.3, 2.0, zc - 1.05), 3, 1), tarp(a, c));
  box(b, M.kayuTua(), x0 - 0.2, x1 + 0.2, 0, 2.3, zc - 1.1, zc - 1.0, 1.2);
  box(b, M.kayu(), x0, x1, 0, 0.82, zc - 0.1, zc + 0.3, 1);
  box(b, M.rotan(), x0 - 0.04, x1 + 0.04, 0.82, 0.86, zc - 0.14, zc + 0.34, 1);
  const n = Math.floor((x1 - x0) / 0.45);
  for (let i = 0; i < n; i++) {
    const cx = x0 + 0.25 + i * ((x1 - x0 - 0.5) / Math.max(1, n - 1)), cz = zc + 0.1;
    if (goods === "kosong") continue;
    const kinds = goods === "sayur" ? [M.tomat(), M.kol(), M.wortel(), M.terong(), M.cabai()] : [M.jeruk(), M.pisang(), M.tomat(), M.kol()];
    const mat = kinds[i % kinds.length], big = mat === kinds[1] && goods === "sayur";
    box(b, M.kayuTua(), cx - 0.19, cx + 0.19, 0.86, 0.96, cz - 0.17, cz + 0.17, 0.5);
    for (let k = 0; k < 9; k++) { const r = big ? 0.095 : 0.055; b.add(ball, mat, mtx(cx + ((k % 3) - 1) * r * 1.9, 0.96 + r * (k > 5 ? 1.8 : 0.9), cz + (Math.floor(k / 3) % 3 - 1) * r * 1.4 * (k > 5 ? 0 : 1), 0, 0, 0, [r, r, r])); }
  }
  for (const x of [x0 + 0.3, x1 - 0.3]) box(b, M.rotan(), x - 0.18, x + 0.18, 0, 0.3, zc + 0.35, zc + 0.7, 0.5);
};
const buildPasar = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXP; root.add(g);
  const b = new Batch(), far = new Batch();
  farWorld(far, OXP); hills(far, OXP);
  b.add(flat(-12, 12, -4.6, 7.5, 0, 2.5), M.paving());
  for (const [x0, x1, z0, z1] of [[-1.7, -0.9, -0.6, -0.1], [2.0, 3.2, 0.2, 0.6], [-4.2, -3.2, -1.8, -1.3], [4.8, 5.8, -1.0, -0.5], [0.4, 1.4, 3.0, 3.6]]) b.add(flat(x0, x1, z0, z1, 0.006, 1), M.puddle());
  stall(b, -3.4, -0.6, -3.4, "#d9534a", "#f4e6c8", "sayur");
  stall(b, 0.8, 3.4, -3.4, "#2f7fc0", "#f4f0e0", "buah");
  stall(b, 4.6, 7.4, -3.4, "#e0a02e", "#f6e9c0", "sayur");
  stall(b, -7.2, -4.2, -3.4, "#4a9a5c", "#f2eed8", "kosong");
  for (const [x, z] of [[-1.0, -1.2], [1.2, -0.8], [4.2, -1.8], [-5.4, -1.2]]) box(b, M.rotan(), x - 0.25, x + 0.25, 0, 0.32, z - 0.2, z + 0.2, 0.5);
  b.add(flat(-14, -12, -4.6, 7.5, 0.002, 2), M.tanah()); b.add(flat(12, 14, -4.6, 7.5, 0.002, 2), M.tanah());
  trees(far, OXP, [[-9, -9, 7, "tree_oak"], [10, -10, 7.5, "tree_fat"], [-14, 2, 6, "tree_default"], [15, 1, 6.5, "tree_oak"], [0, -16, 8, "tree_default"], [-5, -18, 8, "tree_fat"]]);
  house(far, OXP - 6.5, -9.5, 0, 5.4, 4.2, 3.0, 0, 0); house(far, OXP + 1.5, -10.5, 0, 6.0, 4.4, 3.2, 2, 0); house(far, OXP + 9.0, -9.8, 0, 5.0, 4.0, 3.0, 4, 0);
  b.build(g); far.build(g, false);
};

// ---------------- 2. DAPUR ----------------
export const FOTO: V3 = [OXD + 1.3, 1.7, -3.02];
const buildDapur = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXD; root.add(g);
  const b = new Batch();
  b.add(flat(-4, 4, -3.1, 4, 0, 1.2), M.ubin());
  b.add(quad(V(-4, 0, -3.1), V(4, 0, -3.1), V(4, 3.4, -3.1), V(-4, 3.4, -3.1), 2, 1), M.dinding());
  for (const sx of [-1, 1]) b.add(quad(V(sx * 4, 0, sx > 0 ? 4 : -3.1), V(sx * 4, 0, sx > 0 ? -3.1 : 4), V(sx * 4, 3.4, sx > 0 ? -3.1 : 4), V(sx * 4, 3.4, sx > 0 ? 4 : -3.1), 2, 1), M.dinding());
  box(b, M.kayuTua(), -4, 4, 0, 0.1, -3.1, -3.0, 2);
  // jendela malam di dinding belakang
  const wx = -1.9;
  box(b, M.kayu(), wx - 0.62, wx + 0.62, 1.1, 2.32, -3.1, -3.04, 0.8);
  box(b, M.malam(), wx - 0.52, wx + 0.52, 1.2, 2.22, -3.04, -3.02, 1);
  for (const x of [wx - 0.17, wx + 0.17]) box(b, M.kayu(), x - 0.015, x + 0.015, 1.2, 2.22, -3.02, -2.99, 0.5);
  box(b, M.kayu(), wx - 0.52, wx + 0.52, 1.7, 1.73, -3.02, -2.99, 0.5);
  // bingkai foto Kakek
  box(b, M.bingkai(), FOTO[0] - OXD - 0.25, FOTO[0] - OXD + 0.25, FOTO[1] - 0.31, FOTO[1] + 0.31, -3.1, -3.03, 0.6);
  // meja makan
  const tx = 0.5, tz = -1.9;
  box(b, M.kayu(), tx - 0.95, tx + 0.95, 0.72, 0.77, tz - 0.5, tz + 0.5, 1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, M.kayuTua(), tx + sx * 0.88 - 0.04, tx + sx * 0.88 + 0.04, 0, 0.72, tz + sz * 0.42 - 0.04, tz + sz * 0.42 + 0.04, 0.5);
  b.add(cyl, M.rotan(), mtx(tx - 0.3, 0.8, tz, 0, 0, 0, [0.2, 0.03, 0.2]));
  for (const [dx, dz] of [[-0.35, 0.02], [-0.25, -0.08], [-0.28, 0.1]]) b.add(ball, M.jeruk(), mtx(tx + dx, 0.88, tz + dz, 0, 0, 0, [0.055, 0.055, 0.055]));
  b.add(cyl, M.panci(), mtx(tx + 0.4, 0.9, tz - 0.05, 0, 0, 0, [0.07, 0.26, 0.07]));
  // kursi
  for (const cx of [0.1, 0.95]) {
    const cz = tz - 0.78;
    box(b, M.kayu(), cx - 0.22, cx + 0.22, 0.43, 0.47, cz - 0.22, cz + 0.22, 0.5);
    box(b, M.kayuTua(), cx - 0.22, cx + 0.22, 0.47, 0.95, cz - 0.24, cz - 0.2, 0.5);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(b, M.kayuTua(), cx + dx * 0.2 - 0.02, cx + dx * 0.2 + 0.02, 0, 0.43, cz + dz * 0.2 - 0.02, cz + dz * 0.2 + 0.02, 0.5);
  }
  // kompor di kanan + rak
  box(b, M.krem(), 2.2, 3.5, 0, 0.86, -3.05, -2.3, 1);
  box(b, M.besi(), 2.15, 3.55, 0.86, 0.9, -3.08, -2.25, 1);
  for (const x of [2.55, 3.15]) b.add(cyl, M.gelap(), mtx(x, 0.91, -2.7, 0, 0, 0, [0.14, 0.02, 0.14]));
  b.add(cyl, M.panci(), mtx(2.55, 1.07, -2.7, 0, 0, 0, [0.17, 0.2, 0.17]));
  b.add(cyl, M.besi(), mtx(3.15, 1.0, -2.7, 0, 0, 0, [0.15, 0.1, 0.15]));
  box(b, M.kayu(), 2.0, 3.6, 1.9, 1.95, -3.08, -2.8, 1);
  for (const x of [2.3, 2.7, 3.1, 3.4]) b.add(cyl, x % 0.4 < 0.2 ? M.pot() : M.panci(), mtx(x, 2.05, -2.95, 0, 0, 0, [0.1, 0.11, 0.1]));
  // lampu gantung
  b.add(cyl, M.gelap(), mtx(tx, 2.9, tz, 0, 0, 0, [0.008, 0.9, 0.008]));
  b.add(ball, M.bohlam(), mtx(tx, 2.4, tz, 0, 0, 0, [0.11, 0.11, 0.11]));
  b.add(new THREE.ConeGeometry(0.22, 0.14, 20, 1, true), lam("pyShade", () => ({ color: "#d8a050", side: THREE.DoubleSide })), mtx(tx, 2.5, tz));
  // pot tanaman di sudut
  b.add(cyl, M.pot(), mtx(-3.4, 0.2, -2.6, 0, 0, 0, [0.2, 0.2, 0.2]));
  for (const [dx, dy] of [[0, 0.6], [-0.12, 0.45], [0.14, 0.5]]) b.add(ball, M.daun(), mtx(-3.4 + dx, dy, -2.6, 0, 0, 0, [0.16, 0.16, 0.16]));
  b.build(g);
};

// ---------------- 3. HALTE ----------------
const buildHalte = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXH; root.add(g);
  const b = new Batch(), far = new Batch();
  farWorld(far, OXH); hills(far, OXH);
  b.add(flat(-14, 14, -2.6, 1.5, 0, 2.5), M.paving());
  box(b, M.tepi(), -40, 40, -0.05, 0.14, 1.5, 1.7, 1);
  b.add(flat(-40, 40, 1.7, 7.4, 0.004, 3), M.aspal());
  for (let x = -12; x <= 12; x += 2.4) b.add(flat(x, x + 1.2, 4.5, 4.62, 0.012, 1), M.krem());
  for (const [x0, x1, z0, z1] of [[-2.2, -1.0, 0.8, 1.3], [1.5, 3.0, 2.0, 2.8], [-5, -3.2, 2.6, 3.6], [4.2, 5.4, 0.2, 0.9]]) b.add(flat(x0, x1, z0, z1, 0.008, 1), M.puddle());
  // bangunan halte
  for (const x of [-2.7, 2.7]) for (const z of [-1.0, 0.7]) box(b, M.teal(), x - 0.05, x + 0.05, 0, z < 0 ? 2.5 : 2.3, z - 0.05, z + 0.05, 0.5);
  box(b, M.teal(), -2.8, 2.8, 0.15, 2.25, -1.25, -1.15, 1.2);
  b.add(quad(V(-3.1, 2.3, 0.9), V(3.1, 2.3, 0.9), V(3.1, 2.55, -1.4), V(-3.1, 2.55, -1.4), 3, 1), M.atapH());
  box(b, M.kayuTua(), -3.1, 3.1, 2.25, 2.33, 0.82, 0.9, 1);
  box(b, M.kayu(), -2.0, 2.0, 0.44, 0.5, -1.1, -0.65, 1);
  for (const x of [-1.9, 1.9]) box(b, M.kayuTua(), x - 0.04, x + 0.04, 0, 0.44, -1.0, -0.75, 0.5);
  // tiang rambu
  b.add(cyl, M.besi(), mtx(3.9, 1.3, 1.0, 0, 0, 0, [0.04, 1.3, 0.04]));
  box(b, M.rambu(), 3.65, 4.15, 2.2, 2.7, 0.97, 1.0, 1);
  // tiang listrik dan pohon
  b.add(cyl, M.kayuTua(), mtx(-4.6, 3.5, 1.25, 0, 0, 0, [0.09, 3.5, 0.09]));
  trees(far, OXH, [[-8, -6, 7, "tree_oak"], [9, -7, 7, "tree_fat"], [-15, -2, 6, "tree_default"], [15, 0, 6.5, "tree_oak"], [-6, 12, 7, "tree_fat"], [8, 13, 7, "tree_oak"], [0, -14, 8, "tree_default"]]);
  house(far, OXH - 6.5, -7.5, 0, 5.2, 4.2, 3.0, 1, 0); house(far, OXH + 6.8, -8, 0, 5.6, 4.4, 3.1, 3, 0); house(far, OXH - 13.5, -8.5, 0, 4.8, 4.0, 2.9, 5, 0);
  b.build(g); far.build(g, false);
};

export const buildSet = (root: THREE.Object3D) => { buildPasar(root); buildDapur(root); buildHalte(root); };
