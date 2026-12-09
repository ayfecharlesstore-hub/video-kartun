// Lima tempat dalam satu dunia: tebing + menara (x = 0), tangga dalam menara (200), dermaga (400), warung nasi (600), laut lepas (800).
import * as THREE from "three";
import { Batch, V, lam, house, prop, quad } from "../bridge/build";
import { grassHD } from "../bridge/paint";
import { kayu, tembok, tanah } from "../teh/paint";
import { M, box, mtx, flat, ball, cyl, rod, hills, trees, palm, bush } from "../kelapa/set";
import { laut, badanMenara, papanWarung, papanDermaga } from "./paint";
import { OXK, OXS, OXB, OXD, OXT, TOWER, GAL_Y, LAMP_Y, V3, BOATS } from "./story";

const N = {
  laut: () => lam("mnLautM", () => ({ map: laut() })),
  badan: () => lam("mnBadanM", () => ({ map: badanMenara() })),
  batu: () => lam("mnBatu", () => ({ color: "#8b8478" })),
  batuGelap: () => lam("mnBatuG", () => ({ color: "#6e6860" })),
  putih: () => lam("mnPutih", () => ({ color: "#f1ece0" })),
  merah: () => lam("mnMerah", () => ({ color: "#c8372d" })),
  papanW: () => lam("mnPapanW", () => ({ map: papanWarung() })),
  papanD: () => lam("mnPapanD", () => ({ map: papanDermaga() })),
  pasir: () => lam("mnPasir", () => ({ color: "#d9c79a" })),
  tembokM: () => lam("mnTembok", () => ({ map: tembok() })),
  sedap: () => lam("mnSedap", () => ({ color: "#e9b44c" })),
  kayuM: () => lam("mnKayu", () => ({ map: kayu("#9a6a3c") })),
  kayuT: () => lam("mnKayuT", () => ({ map: kayu("#6e4a2c") })),
  kayuD: () => lam("mnKayuD", () => ({ map: kayu("#a78358") })),
  pintu: () => lam("mnPintu", () => ({ map: kayu("#5a3a22") })),
  sengM: () => lam("mnSeng", () => ({ color: "#8c97a2", side: THREE.DoubleSide })),
  atapW: () => lam("mnAtapW", () => ({ color: "#b4482f", side: THREE.DoubleSide })),
  kain: () => lam("mnKain", () => ({ color: "#2f7d98", side: THREE.DoubleSide })),
  biruP: () => lam("mnBiruP", () => ({ color: "#2f6fb0" })),
  merahP: () => lam("mnMerahP", () => ({ color: "#d0453a" })),
  hijauP: () => lam("mnHijauP", () => ({ color: "#3c9a5a" })),
  kuningP: () => lam("mnKuningP", () => ({ color: "#f2c230" })),
};
/** kaca lampu menara; world.ts mengatur kecerahannya menurut waktu */
export const LAMP = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.52, 0.55), fog: false });
export const LAMP_CORE = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 0.6, 0.6), fog: false });

const cone = new THREE.ConeGeometry(1, 1, 24);
const tower = new THREE.CylinderGeometry(1.5, 2.1, 1, 28);
const ring = new THREE.CylinderGeometry(1, 1, 1, 28);

// ---------------- menara ----------------
/** tinggi total sekitar 11,6 m; pusat dasar (x, z), skala s (menara jauh di latar kecil) */
const menara = (b: Batch, x: number, z: number, s = 1, detail = true) => {
  b.add(ring, M.beton(), mtx(x, 0.15 * s, z, 0, 0, 0, [2.6 * s, 0.3 * s, 2.6 * s]));
  b.add(tower, N.badan(), mtx(x, 4.6 * s, z, 0, 0, 0, [1, 8.6 * s, 1].map((v, i) => (i === 1 ? v : v * s)) as V3));
  b.add(ring, M.beton(), mtx(x, (GAL_Y + 0.12) * s, z, 0, 0, 0, [2.25 * s, 0.25 * s, 2.25 * s]));
  b.add(ring, LAMP as any, mtx(x, (GAL_Y + 0.25 + 0.85) * s, z, 0, 0, 0, [1.15 * s, 1.7 * s, 1.15 * s]));
  b.add(ball, LAMP_CORE as any, mtx(x, LAMP_Y * s, z, 0, 0, 0, [0.4 * s, 0.4 * s, 0.4 * s]));
  b.add(ring, N.merah(), mtx(x, (GAL_Y + 1.1 + 1.3) * s * 0 + 11.0 * s, z, 0, 0, 0, [1.3 * s, 0.14 * s, 1.3 * s]));
  b.add(cone, N.merah(), mtx(x, 11.55 * s, z, 0, 0, 0, [1.45 * s, 1.1 * s, 1.45 * s]));
  b.add(ball, M.besi(), mtx(x, 12.2 * s, z, 0, 0, 0, [0.12 * s, 0.12 * s, 0.12 * s]));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; rod(b, M.hitam(), [x + 1.15 * s * Math.sin(a), (GAL_Y + 0.3) * s, z + 1.15 * s * Math.cos(a)], [x + 1.15 * s * Math.sin(a), 10.85 * s, z + 1.15 * s * Math.cos(a)], 0.035 * s); }
  if (!detail) return;
  // pagar galeri
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; rod(b, M.hitam(), [x + 2.15 * Math.sin(a), GAL_Y + 0.25, z + 2.15 * Math.cos(a)], [x + 2.15 * Math.sin(a), GAL_Y + 1.15, z + 2.15 * Math.cos(a)], 0.025); }
  b.add(new THREE.TorusGeometry(2.15, 0.03, 6, 36), M.hitam(), mtx(x, GAL_Y + 1.15, z, Math.PI / 2, 0, 0));
  // pintu menghadap +z
  box(b, N.pintu(), x - 0.5, x + 0.5, 0.16, 2.1, z + 2.0, z + 2.08, 1);
  box(b, M.hitam(), x - 0.56, x + 0.56, 2.1, 2.16, z + 1.99, z + 2.1, 1);
  b.add(ball, M.kuning(), mtx(x + 0.35, 1.15, z + 2.1, 0, 0, 0, [0.04, 0.04, 0.04]));
  // dua anak tangga di depan pintu
  box(b, M.beton(), x - 0.9, x + 0.9, 0, 0.16, z + 2.1, z + 2.7, 1);
};

// ---------------- 1. TEBING + MENARA ----------------
const buildTebing = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXK; root.add(g);
  const b = new Batch(), far = new Batch(), leaf = new Batch();
  const EDGE = -12, SEA = -14;
  b.add(flat(-140, 140, EDGE, 80, 0, 3), M.grass());
  // tebing batu
  b.add(quad(V(-140, SEA, EDGE), V(140, SEA, EDGE), V(140, 0, EDGE), V(-140, 0, EDGE), 70, 7), N.batu());
  b.add(flat(-140, 140, -12.0, -11.3, 0.004, 2), M.tanah());
  for (const [x, w] of [[-14, 5], [-4, 4], [7, 6], [18, 4]] as const) b.add(ball, N.batuGelap(), mtx(x, SEA + 1.2, EDGE + 0.5, 0, 0, 0, [w, 2.2, 1.8]));
  // laut jauh di bawah dan di cakrawala, serta pulau
  far.add(flat(-700, 700, -700, EDGE, SEA, 6), N.laut());
  // jalan setapak ke pintu menara dan ke rumah penjaga
  b.add(flat(-0.9, 0.9, -1.8, 40, 0.004, 2), M.tanah());
  b.add(flat(-9.5, 0, 1.5, 2.9, 0.005, 2), M.tanah());
  b.add(flat(-1.0, 1.0, EDGE + 0.2, -6, 0.004, 2), M.tanah());
  menara(b, TOWER[0], TOWER[2]);
  // rumah penjaga menara
  house(far, -12, -1.5, 0, 6.2, 4.4, 3.2, 1, 0);
  // bangku kayu
  box(b, N.kayuM(), 2.6, 4.4, 0.42, 0.47, 0.3, 0.8, 1);
  for (const x of [2.75, 4.25]) box(b, N.kayuT(), x - 0.04, x + 0.04, 0, 0.42, 0.35, 0.75, 0.5);
  box(b, N.kayuM(), 2.6, 4.4, 0.75, 0.8, 0.28, 0.32, 1);
  // pagar tebing
  for (let x = -40; x <= 40; x += 1.6) box(b, N.kayuT(), x - 0.05, x + 0.05, 0, 1.0, -11.4, -11.3, 0.5);
  box(b, N.kayuM(), -40, 40, 0.85, 0.92, -11.45, -11.25, 1); box(b, N.kayuM(), -40, 40, 0.5, 0.56, -11.45, -11.25, 1);
  // kelapa pantai, semak, bunga
  for (const [x, z, h, s, l] of [[-7.5, -8.5, 6.4, 5, 0.9], [8.5, -9.0, 7.0, 7, 0.8], [15, -6.5, 6.6, 9, 0.7], [-18, -9.5, 7.0, 11, 1.0], [24, -9, 6.4, 13, 0.9], [-26, -7, 6.8, 15, 0.8]] as const) palm(b, leaf, x, z, h, s, l);
  for (const [x, z, s] of [[-2.8, 1.0, 0.8], [3.0, -2.0, 0.7], [-3.6, -6.0, 1.0], [6.0, -5.0, 0.9], [-9, 5, 1.1], [10, 5, 1.0], [1.8, -9.5, 0.8]] as const) bush(b, x, z, s);
  trees(far, 0, [[-26, 10, 7, "tree_fat"], [28, 12, 7.5, "tree_oak"], [-34, -2, 6, "tree_default"], [36, 2, 6.5, "tree_oak"], [-18, 22, 8, "tree_fat"], [20, 26, 7, "tree_default"]]);
  b.build(g); far.build(g, false); leaf.build(g, false);
};

// ---------------- 2. TANGGA DALAM MENARA ----------------
const buildTangga = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXS; root.add(g);
  const b = new Batch();
  const X = 8, Z0 = -2.5, Z1 = 5.5, H = 11;
  b.add(flat(-X, X, Z0, Z1, 0, 1.5), M.beton());
  b.add(quad(V(-X, 0, Z0), V(X, 0, Z0), V(X, H, Z0), V(-X, H, Z0), 6, 4), N.tembokM());
  b.add(quad(V(-X, 0, Z1), V(-X, 0, Z0), V(-X, H, Z0), V(-X, H, Z1), 3, 4), N.tembokM());
  b.add(quad(V(X, 0, Z0), V(X, 0, Z1), V(X, H, Z1), V(X, H, Z0), 3, 4), N.tembokM());
  b.add(quad(V(-X, H, Z1), V(X, H, Z1), V(X, H, Z0), V(-X, H, Z0), 6, 3), N.putih());
  // anak tangga: 34 buah mendaki ke kanan di dekat dinding belakang
  for (let i = 0; i < 34; i++) { const x0 = -5.1 + i * 0.3; box(b, N.kayuM(), x0, x0 + 0.3, 0, (i + 1) * 0.18, -1.6, 0.4, 1); }
  // pegangan tangga
  rod(b, M.hitam(), [-5.1, 0.95, -1.7], [5.1, 7.1, -1.7], 0.03);
  for (let i = 0; i < 34; i += 4) rod(b, M.hitam(), [-5.1 + i * 0.3, (i + 1) * 0.18, -1.7], [-5.1 + i * 0.3, (i + 1) * 0.18 + 0.9, -1.7], 0.02);
  // jendela celah yang terang di dinding belakang
  for (const [x, y] of [[-3.0, 2.4], [-0.6, 3.9], [1.8, 5.4], [4.2, 6.9]] as const) { box(b, M.kuning(), x - 0.2, x + 0.2, y, y + 1.0, Z0 + 0.01, Z0 + 0.04, 0); box(b, M.hitam(), x - 0.26, x + 0.26, y - 0.06, y + 1.06, Z0 + 0.005, Z0 + 0.02, 0); }
  // tali, ember, lentera di dinding
  b.add(cyl, M.biru(), mtx(-6.5, 0.2, -1.5, 0, 0, 0, [0.22, 0.4, 0.22]));
  b.add(cyl, M.hitam(), mtx(-6.9, 0.2, -1.0, 0, 0, 0, [0.2, 0.4, 0.2]));
  box(b, N.kayuM(), 5.0, 7.4, 6.1, 6.2, -2.4, 0.4, 1);
  b.build(g);
};

// ---------------- perahu ----------------
const hullGeo = ball;
/** perahu nelayan (dalam Batch statis): badan, atap kabin, tiang */
const perahu = (b: Batch, x: number, y: number, z: number, yaw: number, hull: THREE.Material, trim: THREE.Material) => {
  b.add(hullGeo, hull, mtx(x, y + 0.08, z, 0, yaw, 0, [0.78, 0.42, 2.1]));
  b.add(hullGeo, trim, mtx(x, y + 0.34, z, 0, yaw, 0, [0.55, 0.06, 1.7]));
  const cx = x + Math.sin(yaw) * -0.35, cz = z + Math.cos(yaw) * -0.35;
  b.add(new THREE.BoxGeometry(0.8, 0.7, 0.8), trim, mtx(cx, y + 0.6, cz, 0, yaw, 0));
  b.add(new THREE.BoxGeometry(0.95, 0.07, 1.0), M.hitam(), mtx(cx, y + 1.0, cz, 0, yaw, 0));
  rod(b, M.kayuTua(), [x + Math.sin(yaw) * 0.7, y + 0.3, z + Math.cos(yaw) * 0.7], [x + Math.sin(yaw) * 0.7, y + 1.7, z + Math.cos(yaw) * 0.7], 0.035);
};
/** perahu bergerak: Group sendiri, dipasang world.ts */
export const buatPerahu = (hull: number, trim: number) => {
  const mats = [N.merahP(), N.biruP(), N.hijauP(), N.kuningP()];
  const G = new THREE.Group();
  const hm = new THREE.Mesh(hullGeo, mats[hull]); hm.scale.set(0.78, 0.42, 2.1); hm.position.y = 0.08;
  const tm = new THREE.Mesh(hullGeo, N.putih()); tm.scale.set(0.55, 0.06, 1.7); tm.position.y = 0.34;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.8), mats[trim]); cab.position.set(0, 0.6, -0.35);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 1.0), M.hitam()); roof.position.set(0, 1.0, -0.35);
  const mast = new THREE.Mesh(cyl, M.kayuTua()); mast.scale.set(0.035, 1.4, 0.035); mast.position.set(0, 1.0, 0.7);
  G.add(hm, tm, cab, roof, mast);
  return G;
};

// ---------------- 3. DERMAGA ----------------
const buildDermaga = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXB; root.add(g);
  const b = new Batch(), far = new Batch(), leaf = new Batch();
  const SEA = -0.25;
  far.add(flat(-700, 700, -700, 0, SEA, 6), N.laut());
  b.add(flat(-140, 140, 0, 14, 0.0, 2), N.pasir());
  b.add(flat(-140, 140, 14, 140, 0.0, 3), M.grass());
  // dermaga kayu
  box(b, N.kayuD(), -1.3, 1.3, 0.32, 0.45, -26, 0.8, 2);
  for (let z = -25; z <= 0; z += 2.5) for (const x of [-1.15, 1.15]) { rod(b, N.kayuT(), [x, -1.2, z], [x, 0.9, z], 0.1); b.add(ball, M.hitam(), mtx(x, 0.92, z, 0, 0, 0, [0.1, 0.05, 0.1])); }
  box(b, N.kayuT(), -1.3, -1.2, 0.9, 0.96, -26, 0.8, 1); box(b, N.kayuT(), 1.2, 1.3, 0.9, 0.96, -26, 0.8, 1);
  // tali
  rod(b, M.hitam(), [-1.15, 0.9, -2.5], [-1.15, 0.9, -25], 0.012); rod(b, M.hitam(), [1.15, 0.9, -2.5], [1.15, 0.9, -25], 0.012);
  // papan nama, tiang lampu, peti, tong
  rod(b, N.kayuT(), [-8.4, 0, 2.6], [-8.4, 2.1, 2.6], 0.06); rod(b, N.kayuT(), [-3.6, 0, 2.6], [-3.6, 2.1, 2.6], 0.06);
  box(b, N.papanD(), -8.4, -3.6, 1.6, 2.2, 2.55, 2.62, 0);
  rod(b, M.hitam(), [1.7, 0.45, -0.4], [1.7, 3.0, -0.4], 0.04); b.add(ball, M.kuning(), mtx(1.7, 3.1, -0.4, 0, 0, 0, [0.14, 0.14, 0.14]));
  for (const [x, z] of [[-3.5, 3.0], [-4.1, 3.8], [-3.2, 4.2]] as const) box(b, N.kayuM(), x - 0.35, x + 0.35, 0, 0.6, z - 0.3, z + 0.3, 1);
  b.add(cyl, M.biru(), mtx(4.2, 0.4, 3.4, 0, 0, 0, [0.28, 0.8, 0.28]));
  b.add(cyl, M.merah(), mtx(4.9, 0.4, 3.0, 0, 0, 0, [0.28, 0.8, 0.28]));
  // perahu bersandar: kiri biru (kosong, milik ayah), kanan Pak Haji merah-putih, dua lagi
  perahu(b, -2.5, SEA + 0.12, -8.6, 0.04, N.biruP(), N.kuningP());
  perahu(b, 2.7, SEA + 0.12, -8.2, -0.05, N.merahP(), N.putih());
  perahu(b, -2.8, SEA + 0.12, -17, 0.06, N.hijauP(), N.putih());
  perahu(b, 2.9, SEA + 0.12, -19, -0.05, N.kuningP(), N.merahP());
  // gudang kecil, rumah nelayan, kelapa
  box(b, N.tembokM(), -10.5, -6.5, 0, 2.8, 4, 4.2, 2); box(b, N.tembokM(), -10.5, -10.3, 0, 2.8, 1, 4.2, 2); box(b, N.tembokM(), -6.7, -6.5, 0, 2.8, 1, 4.2, 2); box(b, N.tembokM(), -10.5, -6.5, 0, 2.8, 0.8, 1, 2);
  b.add(quad(V(-11, 2.7, 6), V(-6, 2.7, 6), V(-6, 3.4, 0.5), V(-11, 3.4, 0.5), 3, 2), N.sengM());
  for (const [x, z, si, w] of [[-20, 20, 2, 6], [-9, 24, 3, 6.4], [3, 25, 1, 5.8], [14, 22, 4, 6.2], [24, 18, 5, 6]] as const) house(far, x, z, Math.PI, w, 4.4, 3.2, si, 0);
  for (const [x, z, h, s, l] of [[-8, 8, 6.6, 21, 0.9], [8, 7.5, 7.0, 23, 0.8], [18, 10, 6.4, 25, 0.9], [-18, 9, 7.2, 27, 1.0]] as const) palm(b, leaf, x, z, h, s, l);
  b.build(g); far.build(g, false); leaf.build(g, false);
};

// ---------------- 4. WARUNG NASI ----------------
const buildWarung = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXD; root.add(g);
  const b = new Batch(), far = new Batch(), leaf = new Batch();
  far.add(flat(-700, 700, -700, -12, -0.3, 6), N.laut());
  b.add(flat(-140, 140, -12, 60, 0, 3), M.tanah());
  b.add(flat(-140, 140, -12, -10, 0.004, 2), M.beton());
  // bangunan warung: lantai, dinding belakang dan samping, atap
  box(b, M.beton(), -3.8, 3.8, 0, 0.1, -4.4, -1.2, 1);
  box(b, N.tembokM(), -3.8, 3.8, 0.1, 3.0, -4.5, -4.4, 2);
  box(b, N.tembokM(), -3.9, -3.8, 0.1, 3.0, -4.5, -1.8, 2); box(b, N.tembokM(), 3.8, 3.9, 0.1, 3.0, -4.5, -1.8, 2);
  b.add(quad(V(-4.3, 3.1, -1.2), V(4.3, 3.1, -1.2), V(4.3, 3.7, -4.8), V(-4.3, 3.7, -4.8), 4, 2), N.atapW());
  box(b, N.papanW(), -2.2, 2.2, 3.1, 3.7, -1.28, -1.2, 0);
  for (const x of [-3.8, 3.8]) box(b, N.kayuT(), x - 0.07, x + 0.07, 0.1, 3.1, -1.4, -1.26, 0.5);
  // meja saji: etalase kaca berisi lauk
  box(b, N.kayuM(), -3.4, 0.6, 0, 1.0, -2.6, -2.2, 1);
  box(b, M.kaca(), -3.3, 0.5, 1.0, 1.45, -2.58, -2.25, 0);
  for (const [x, m] of [[-3.0, N.merahP()], [-2.2, N.kuningP()], [-1.4, N.hijauP()], [-0.6, N.sedap()], [0.2, N.merahP()]] as const) b.add(cyl, m, mtx(x, 1.12, -2.4, 0, 0, 0, [0.22, 0.12, 0.22]));
  // rak di dinding belakang, panci, lampu bohlam
  box(b, N.kayuT(), -3.5, 3.5, 1.4, 1.46, -4.38, -4.0, 1); box(b, N.kayuT(), -3.5, 3.5, 2.2, 2.26, -4.38, -4.0, 1);
  for (let k = 0; k < 8; k++) b.add(cyl, k % 2 ? M.besi() : N.merahP(), mtx(-3.1 + k * 0.9, 1.6, -4.2, 0, 0, 0, [0.2, 0.2, 0.2]));
  for (let k = 0; k < 6; k++) b.add(cyl, k % 2 ? N.biruP() : N.putih(), mtx(-2.8 + k * 1.1, 2.4, -4.2, 0, 0, 0, [0.16, 0.18, 0.16]));
  rod(b, M.hitam(), [-1.0, 3.1, -2.6], [-1.0, 2.6, -2.6], 0.01); b.add(ball, M.kuning(), mtx(-1.0, 2.55, -2.6, 0, 0, 0, [0.1, 0.12, 0.1]));
  // bangku dan meja makan di depan
  box(b, N.kayuM(), 1.2, 3.4, 0.4, 0.45, -1.0, -0.5, 1);
  for (const x of [1.3, 3.3]) box(b, N.kayuT(), x - 0.04, x + 0.04, 0, 0.4, -0.95, -0.55, 0.5);
  box(b, N.kayuM(), 1.0, 3.6, 0.8, 0.86, -2.1, -1.5, 1);
  for (const x of [1.1, 3.5]) box(b, N.kayuT(), x - 0.04, x + 0.04, 0, 0.8, -2.05, -1.55, 0.5);
  // tiang tambat, tong ikan, jaring
  for (const x of [-7, 7]) { rod(b, M.hitam(), [x, 0, -8], [x, 0.7, -8], 0.1); }
  b.add(cyl, M.biru(), mtx(6.0, 0.45, -1.2, 0, 0, 0, [0.35, 0.9, 0.35]));
  box(b, N.kayuM(), -7, -5.6, 0, 0.7, -2, -0.6, 1);
  // perahu di pelabuhan, tiang kapal di latar
  perahu(b, -9, -0.15, -15, 0.3, N.biruP(), N.kuningP());
  perahu(b, 4, -0.15, -18, -0.2, N.merahP(), N.putih());
  perahu(b, 14, -0.15, -24, 0.1, N.hijauP(), N.putih());
  rod(b, N.kayuT(), [-9, 0, -15], [-9, 2.4, -15], 0.04);
  // menara jauh (siluet kecil) di tanjung
  menara(far, -26, -90, 1.6, false);
  for (const [x, z, h, s, l] of [[-10.5, 0.5, 7.0, 31, 0.8], [10.5, 1.0, 6.6, 33, 0.9], [-18, -3, 6.8, 35, 1.0], [19, -2, 7.2, 37, 0.8]] as const) palm(b, leaf, x, z, h, s, l);
  for (const [x, z, si, w] of [[-18, 14, 2, 6], [-7, 16, 3, 6.4], [6, 16, 1, 5.8], [18, 14, 4, 6.2]] as const) house(far, x, z, Math.PI, w, 4.4, 3.2, si, 0);
  b.build(g); far.build(g, false); leaf.build(g, false);
};

// ---------------- 5. LAUT LEPAS ----------------
const buildLaut = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXT; root.add(g);
  const far = new Batch(), b = new Batch();
  b.add(flat(-300, 300, -400, 40, -0.25, 6), N.laut());
  far.add(flat(-700, 700, -700, -400, -0.25, 6), N.laut());
  // pelampung
  for (const [x, z] of [[-2.6, -4.5], [3.5, -9]] as const) { b.add(ball, N.merahP(), mtx(x, -0.1, z, 0, 0, 0, [0.28, 0.3, 0.28])); rod(b, M.hitam(), [x, 0.1, z], [x, 0.55, z], 0.015); }
  b.build(g); far.build(g, false);
};

export const buildSet = (root: THREE.Object3D) => { buildTebing(root); buildTangga(root); buildDermaga(root); buildWarung(root); buildLaut(root); };
void OXT; void BOATS;
