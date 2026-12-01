// Tempat: teras rumah desa menghadap jalan (+z), kursi kayu Ayah, meja teh, pagar bambu, kebun, dan seberang jalan.
// Satuan meter. Halaman y = 0, lantai teras y = FLOOR.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, boxGeo, V, lam, house, prop, quad } from "../bridge/build";
import { grassHD, roofHD, stoneHD } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { tegel, tembok, kayu, tanah, aspal, daunPisang } from "./paint";
import { V3 } from "./story";

export const FLOOR = 0.28;
export const CHAIR: V3 = [-2.2, FLOOR, -0.55];
export const STOOL: V3 = [1.12, FLOOR, -0.55];
export const TABLE: V3 = [-1.45, FLOOR, -0.55];
export const TOP = FLOOR + 0.59; // permukaan meja

const M = {
  grass: () => lam("tehGrass", () => ({ map: grassHD() })),
  tanah: () => lam("tehTanahM", () => ({ map: tanah() })),
  aspal: () => lam("tehAspalM", () => ({ map: aspal() })),
  tegel: () => lam("tehTegelM", () => ({ map: tegel() })),
  tembok: () => lam("tehTembokM", () => ({ map: tembok() })),
  tepi: () => lam("tehTepi", () => ({ map: stoneHD("tehTepiT", ["#cdb9a4", "#c2ad98", "#d8c6b0"], "#8f7f72") })),
  tiang: () => lam("tehTiang", () => ({ map: kayu("#4f8c82") })),
  kusen: () => lam("tehKusen", () => ({ map: kayu("#2f6d66") })),
  pintu: () => lam("tehPintu", () => ({ map: kayu("#4b948a") })),
  gelap: () => lam("tehGelap", () => ({ color: "#3a2c34" })),
  krem: () => lam("tehKrem", () => ({ color: "#efe3c8" })),
  jati: () => lam("tehJati", () => ({ map: kayu("#a8602f") })),
  jati2: () => lam("tehJati2", () => ({ map: kayu("#8a4a26") })),
  rotan: () => lam("tehRotan", () => ({ map: kayu("#c9964f") })),
  bambu: () => lam("tehBambu", () => ({ map: kayu("#c9a45c") })),
  genteng: () => lam("tehGenteng", () => ({ map: roofHD("#c4644a"), side: THREE.DoubleSide })),
  pot: () => lam("tehPot", () => ({ color: "#b8603f" })),
  daun: () => lam("tehDaunPot", () => ({ color: "#4f9a3c" })),
  bunga: () => lam("tehBunga", () => ({ color: "#e8596a" })),
  bukit: () => lam("tehBukit", () => ({ color: "#6f9a63" })),
  bukit2: () => lam("tehBukit2", () => ({ color: "#7f9c8c" })),
  batang: () => lam("tehBatang", () => ({ color: "#8c6a44" })),
  taplak: () => lam("tehTaplak", () => ({ color: "#f3ead6" })),
  enamel: () => lam("tehEnamel", () => ({ color: "#eef0ea" })),
  biru: () => lam("tehBiru", () => ({ color: "#2f5f9e" })),
};

const box = (b: Batch, mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 1) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat);
const mtx = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), V(...s));
const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);

/** kursi kayu bersandaran tinggi, menghadap +z; asal = titik lantai di tengah dudukan */
const chair = (b: Batch, [x, y, z]: V3, mat: THREE.Material, dark: THREE.Material, arms: boolean, backH: number) => {
  const W = 0.3, D = 0.23;
  for (const sx of [-1, 1]) {
    box(b, dark, x + sx * W - 0.035, x + sx * W + 0.035, y, y + (arms ? 0.66 : 0.43), z + D - 0.07, z + D, 0.4);
    box(b, dark, x + sx * W - 0.035, x + sx * W + 0.035, y, y + backH, z - D, z - D + 0.07, 0.4);
    box(b, dark, x + sx * W - 0.015, x + sx * W + 0.015, y + 0.13, y + 0.17, z - D, z + D, 0.4);
    if (arms) {
      box(b, mat, x + sx * W - 0.055, x + sx * W + 0.055, y + 0.66, y + 0.705, z - D, z + D + 0.05, 0.5);
      box(b, mat, x + sx * W - 0.018, x + sx * W + 0.018, y + 0.45, y + 0.66, z - 0.02, z + 0.02, 0.4);
    }
  }
  for (let i = 0; i < 4; i++) box(b, mat, x - W - 0.02, x + W + 0.02, y + 0.41, y + 0.45, z - D + i * 0.117 + 0.004, z - D + (i + 1) * 0.117 - 0.004, 0.5);
  box(b, dark, x - W, x + W, y + 0.35, y + 0.41, z + D - 0.05, z + D - 0.02, 0.4);
  box(b, mat, x - W - 0.06, x + W + 0.06, y + backH - 0.03, y + backH + 0.08, z - D - 0.01, z - D + 0.075, 0.5);
  box(b, dark, x - W, x + W, y + 0.55, y + 0.6, z - D + 0.01, z - D + 0.05, 0.4);
  for (const dx of [-0.165, 0, 0.165]) box(b, mat, x + dx - 0.048, x + dx + 0.048, y + 0.6, y + backH - 0.02, z - D + 0.015, z - D + 0.04, 0.4);
  const knob = new THREE.SphereGeometry(0.04, 14, 10);
  for (const sx of [-1, 1]) b.add(knob, dark, mtx(x + sx * (W + 0.02), y + backH + 0.11, z - D + 0.03));
};

const table = (b: Batch, [x, y, z]: V3) => {
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(new THREE.CylinderGeometry(0.022, 0.03, 0.56, 10), M.jati2(), mtx(x + dx * 0.15, y + 0.28, z + dz * 0.15));
  b.add(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 40), M.jati(), mtx(x, y + 0.555, z));
  b.add(new THREE.CylinderGeometry(0.272, 0.285, 0.02, 40), M.taplak(), mtx(x, y + 0.58, z));
};

/** gelas teh kecil + tatakan; level 0..1 mengisi teh */
export class Glass {
  g = new THREE.Group();
  private tea: THREE.Mesh; private foam: THREE.Mesh;
  constructor() {
    const lathe = (pts: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 28), m);
    const saucer = lathe([[0.001, 0], [0.05, 0], [0.074, 0.012], [0.07, 0.016], [0.048, 0.008], [0.001, 0.008]], M.enamel());
    const rimS = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.0032, 8, 36), M.biru()); rimS.rotation.x = Math.PI / 2; rimS.position.y = 0.014;
    this.tea = new THREE.Mesh(new THREE.CylinderGeometry(0.0405, 0.034, 1, 28).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: "#a8430a" }));
    this.foam = new THREE.Mesh(new THREE.CircleGeometry(0.0395, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#d8761a" }));
    const glassM = new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
    const wall = lathe([[0.0375, 0.012], [0.047, 0.125]], glassM); wall.layers.set(NOINK);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.003, 8, 36), M.enamel()); rim.rotation.x = Math.PI / 2; rim.position.y = 0.125;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.0385, 0.0375, 0.012, 28), M.enamel()); base.position.y = 0.014;
    const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.007, 0.08), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false }));
    shine.position.set(-0.022, 0.067, 0.043); shine.layers.set(NOINK);
    this.g.add(saucer, rimS, this.tea, this.foam, wall, rim, base, shine);
    this.g.scale.setScalar(1.06);
    this.fill(1);
  }
  fill(level: number) {
    this.tea.visible = this.foam.visible = level > 0.02;
    const h = 0.082 * Math.max(0.01, level);
    this.tea.scale.set(1, h, 1); this.tea.position.y = 0.02; this.foam.position.y = 0.021 + h;
  }
}

/** teko enamel; asal = alas; cerat mengarah ke -x */
export const SPOUT = new THREE.Vector3(-0.205, 0.15, 0);
export const teapot = () => {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.SphereGeometry(0.1, 28, 20).scale(1, 0.9, 1), M.enamel(), 0, 0.095);
  add(new THREE.CylinderGeometry(0.062, 0.07, 0.025, 24), M.biru(), 0, 0.012);
  add(new THREE.CylinderGeometry(0.048, 0.058, 0.022, 24), M.biru(), 0, 0.183);
  add(new THREE.SphereGeometry(0.02, 14, 10), M.biru(), 0, 0.213);
  add(new THREE.CylinderGeometry(0.012, 0.026, 0.15, 14), M.enamel(), -0.135, 0.105, 0, 0.9);
  add(new THREE.TorusGeometry(0.014, 0.004, 8, 16).rotateX(Math.PI / 2), M.biru(), SPOUT.x + 0.012, SPOUT.y - 0.004, 0, 0.9);
  add(new THREE.TorusGeometry(0.062, 0.012, 10, 24, Math.PI * 1.25), M.biru(), 0.1, 0.1, 0, -Math.PI * 0.62);
  return g;
};

const banana = (root: THREE.Object3D, b: Batch, x: number, z: number, h: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.06, 0.11, h, 10), lam("tehGedebog", () => ({ color: "#8a9a4c" })), mtx(x, h / 2, z));
  for (let i = 0; i < 8; i++) {
    const len = 1.15 + ((seed + i * 3) % 4) * 0.16, geo = new THREE.PlaneGeometry(len * 0.4, len, 1, 10).translate(0, len / 2, 0);
    const p = geo.attributes.position as THREE.BufferAttribute;
    const bend = 0.5 + (i % 3) * 0.28;
    for (let k = 0; k < p.count; k++) { const u = p.getY(k) / len; p.setY(k, len * (u - 0.22 * bend * u * u * u)); p.setZ(k, len * bend * 0.62 * u * u); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, lam("tehDaunM" + (i % 3), () => ({ map: daunPisang(i % 3), alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#1c3010" })));
    m.position.set(x, h - 0.12 + (i % 2) * 0.12, z);
    m.rotation.order = "YXZ"; m.rotation.set(0.22 + (i % 3) * 0.12, (i / 8) * Math.PI * 2 + seed, 0);
    m.castShadow = true; m.receiveShadow = true;
    root.add(m);
  }
};

const pot = (b: Batch, x: number, y: number, z: number, s: number, flower: boolean) => {
  b.add(new THREE.CylinderGeometry(0.13 * s, 0.09 * s, 0.2 * s, 16), M.pot(), mtx(x, y + 0.1 * s, z));
  b.add(new THREE.TorusGeometry(0.13 * s, 0.018 * s, 8, 20).rotateX(Math.PI / 2), M.pot(), mtx(x, y + 0.2 * s, z));
  const ball = new THREE.SphereGeometry(1, 14, 10);
  for (const [dx, dy, dz, r] of [[0, 0.31, 0, 0.13], [-0.09, 0.27, 0.03, 0.09], [0.09, 0.28, -0.02, 0.095], [0.02, 0.4, 0.02, 0.08]]) b.add(ball, M.daun(), mtx(x + dx * s, y + dy * s, z + dz * s, 0, 0, 0, [r * s, r * s, r * s]));
  if (flower) for (const [dx, dy, dz] of [[-0.1, 0.35, 0.09], [0.08, 0.38, 0.09], [0.01, 0.45, 0.08], [0.12, 0.27, 0.08]]) b.add(ball, M.bunga(), mtx(x + dx * s, y + dy * s, z + dz * s, 0, 0, 0, [0.028 * s, 0.028 * s, 0.028 * s]));
};

export const buildSet = (root: THREE.Object3D) => {
  const b = new Batch(), far = new Batch();
  // tanah, jalan setapak, jalan desa
  far.add(flat(-120, 120, -120, 120, -0.012, 3), M.grass());
  b.add(flat(-3.2, 3.0, -0.2, 4.55, 0, 2.5), M.tanah());
  b.add(flat(-1.0, 1.0, 4.55, 5.7, 0.001, 2.5), M.tanah());
  b.add(flat(-40, 40, 5.7, 9.4, 0.004, 3), M.aspal());
  for (const z of [5.65, 9.45]) box(b, M.tepi(), -40, 40, -0.05, 0.035, z - 0.08, z + 0.08, 1);
  // lantai teras + anak tangga
  box(b, M.tepi(), -3.7, 3.7, -0.05, FLOOR - 0.012, -2.7, 0.22, 1.2);
  b.add(flat(-3.7, 3.7, -2.7, 0.22, FLOOR, 1.4), M.tegel());
  box(b, M.tepi(), -2.0, -0.95, -0.05, 0.14, 0.22, 0.52, 0.8);
  // tembok depan
  const wz = -2.6;
  b.add(quad(V(-3.6, FLOOR, wz), V(3.6, FLOOR, wz), V(3.6, FLOOR + 3.2, wz), V(-3.6, FLOOR + 3.2, wz), 2, 1), M.tembok());
  box(b, M.tembok(), -3.6, 3.6, FLOOR, FLOOR + 3.2, wz - 3.2, wz - 0.01, 4);
  // pintu dua daun
  const dx = -1.55;
  box(b, M.kusen(), dx - 0.68, dx + 0.68, FLOOR, FLOOR + 2.28, wz, wz + 0.06, 0.8);
  for (const s of [-1, 1]) {
    box(b, M.pintu(), dx + s * 0.295 - 0.28, dx + s * 0.295 + 0.28, FLOOR + 0.02, FLOOR + 2.18, wz + 0.05, wz + 0.095, 0.8);
    for (const [y0, y1] of [[0.18, 0.88], [1.04, 2.0]]) box(b, M.kusen(), dx + s * 0.295 - 0.19, dx + s * 0.295 + 0.19, FLOOR + y0, FLOOR + y1, wz + 0.09, wz + 0.108, 0.8);
    b.add(new THREE.SphereGeometry(0.032, 12, 8), M.krem(), mtx(dx + s * 0.07, FLOOR + 1.0, wz + 0.13));
  }
  // jendela dengan jeruji
  for (const wx of [0.95, 2.5]) {
    box(b, M.kusen(), wx - 0.56, wx + 0.56, FLOOR + 0.95, FLOOR + 2.15, wz, wz + 0.07, 0.8);
    box(b, M.gelap(), wx - 0.47, wx + 0.47, FLOOR + 1.03, FLOOR + 2.07, wz + 0.05, wz + 0.078);
    for (let i = -2; i <= 2; i++) box(b, M.krem(), wx + i * 0.16 - 0.014, wx + i * 0.16 + 0.014, FLOOR + 1.03, FLOOR + 2.07, wz + 0.08, wz + 0.1);
    box(b, M.krem(), wx - 0.62, wx + 0.62, FLOOR + 0.9, FLOOR + 0.96, wz, wz + 0.16);
    for (const s of [-1, 1]) box(b, M.pintu(), wx + s * 0.62 - 0.07, wx + s * 0.62 + 0.07, FLOOR + 0.99, FLOOR + 2.11, wz + 0.02, wz + 0.09, 0.8);
  }
  // tiang, balok, atap teras dan atap rumah
  for (const x of [-3.35, 3.35]) {
    box(b, M.tepi(), x - 0.14, x + 0.14, FLOOR, FLOOR + 0.22, -0.14, 0.14, 0.5);
    box(b, M.tiang(), x - 0.075, x + 0.075, FLOOR + 0.2, 3.0, -0.075, 0.075, 0.8);
  }
  box(b, M.tiang(), -3.85, 3.85, 2.9, 3.07, -0.09, 0.09, 1.5);
  b.add(quad(V(-4.1, 2.98, 0.48), V(4.1, 2.98, 0.48), V(4.1, 3.6, -2.55), V(-4.1, 3.6, -2.55), 3, 1.2), M.genteng());
  box(b, M.tiang(), -4.1, 4.1, 2.92, 3.0, 0.42, 0.5, 1.5);
  b.add(quad(V(-4.3, 3.45, -2.4), V(4.3, 3.45, -2.4), V(4.3, 5.35, -4.4), V(-4.3, 5.35, -4.4), 3, 1.2), M.genteng());
  b.add(quad(V(4.3, 3.45, -6.2), V(-4.3, 3.45, -6.2), V(-4.3, 5.35, -4.4), V(4.3, 5.35, -4.4), 3, 1.2), M.genteng());
  // kursi Ayah, meja, kursi Ibu
  chair(b, CHAIR, M.jati(), M.jati2(), true, 1.08);
  table(b, TABLE);
  // pot bunga
  pot(b, -2.75, FLOOR, -0.15, 1.35, true); pot(b, 2.2, FLOOR, -0.3, 1.2, true); pot(b, 2.75, FLOOR, -0.1, 0.9, false);
  pot(b, -2.95, FLOOR, -2.2, 1.1, false); pot(b, 2.9, 0, 0.75, 1.5, true); pot(b, -2.5, 0, 0.7, 1.1, false);
  // pagar bambu rendah di tepi halaman, celah pintu di tengah
  for (const [x0, x1] of [[-9, -1.05], [1.05, 9]]) {
    for (let x = x0; x <= x1 + 0.001; x += 0.19) {
      const h = 0.92 + 0.05 * Math.sin(x * 7.3);
      b.add(new THREE.CylinderGeometry(0.032, 0.036, h, 8), M.bambu(), mtx(x, h / 2, 4.6));
    }
    for (const y of [0.28, 0.68]) box(b, M.bambu(), x0 - 0.05, x1 + 0.05, y, y + 0.055, 4.555, 4.585, 0.6);
  }
  for (const x of [-1.05, 1.05]) { box(b, M.jati2(), x - 0.07, x + 0.07, 0, 1.15, 4.53, 4.67, 0.5); b.add(new THREE.SphereGeometry(0.085, 14, 10), M.jati(), mtx(x, 1.22, 4.6)); }
  // kebun: pisang dan semak di samping rumah
  banana(root, b, -4.7, -0.8, 1.7, 1); banana(root, b, -5.5, 1.4, 1.35, 4); banana(root, b, 4.9, -1.2, 1.9, 2); banana(root, b, 6.0, 2.2, 1.3, 5);
  banana(root, b, -6.5, 10.9, 1.8, 3); banana(root, b, 7.4, 11.2, 1.7, 6);
  for (const [x, z, h] of [[-4.2, 3.6, 0.55], [4.3, 3.8, 0.6], [-4.0, 0.5, 0.45], [4.1, 0.3, 0.5], [-7.5, 4.0, 0.8], [7.8, 4.1, 0.7], [-2.4, 10.1, 0.6], [3.6, 10.2, 0.7]]) prop(b, {}, "plant_bushLarge", x, 0, z, h);
  // pohon dan rumah tetangga
  for (const [x, z, h, n] of [[-8.5, -4, 6.5, "tree_oak"], [8.8, -5.5, 7, "tree_fat"], [-6, -10, 8, "tree_default"], [3.5, -11, 7.5, "tree_oak"], [11, 3, 5, "tree_default"], [-11.5, 2.5, 5.5, "tree_fat"],
    [-9, 12.5, 5, "tree_oak"], [0.8, 20, 6, "tree_fat"], [10.5, 13, 5.5, "tree_default"], [-15, 18, 7, "tree_oak"], [17, 19, 7.5, "tree_oak"], [-4, 26, 8, "tree_default"], [8, 27, 8, "tree_fat"],
    [-18, -14, 9, "tree_oak"], [18, -12, 9, "tree_default"]] as const) prop(far, {}, n, x, 0, z, h);
  house(far, -5.4, 14.5, Math.PI, 5.2, 4.2, 2.9, 0, 0);
  house(far, 5.6, 15.2, Math.PI, 5.6, 4.4, 3.0, 1, 0);
  house(far, -13.5, 13.8, Math.PI, 4.6, 4.0, 2.8, 2, 0);
  house(far, 13.8, 14.4, Math.PI, 4.8, 4.2, 2.8, 3, 0);
  house(far, -12.5, -3.5, 0.5, 4.8, 4.2, 2.9, 4, 0);
  house(far, 13, -2.5, -0.5, 4.8, 4.2, 2.9, 5, 0);
  // perbukitan jauh
  const hill = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, rx, ry, m] of [[-55, 78, 42, 13, 0], [8, 112, 55, 10, 1], [62, 72, 38, 11, 0], [-80, 10, 35, 14, 1], [84, 6, 36, 13, 1], [-40, -68, 40, 15, 0], [36, -74, 44, 18, 1]])
    far.add(hill, m ? M.bukit2() : M.bukit(), mtx(x, -0.5, z, 0, 0, 0, [rx, ry, rx * 0.7]));
  b.build(root);
  far.build(root, false);
};

/** gabungan kecil untuk daun gugur */
export const leafGeo = () => mergeGeometries([new THREE.CircleGeometry(0.045, 7).scale(1, 0.6, 1)], false);

/** jam dinding bulat menghadap +z; asal = titik tengah wajah. Jarum diputar lewat setClock(menit sejak pukul 12.00) */
export class Clock {
  g = new THREE.Group();
  private hourH = new THREE.Group(); private minH = new THREE.Group();
  constructor(rim: "kayu" | "merah" = "kayu") {
    const R = 0.23;
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.035, R + 0.035, 0.05, 40).rotateX(Math.PI / 2), rim === "kayu" ? M.jati2() : M.pot());
    frame.position.z = 0.025;
    const face = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.02, 40).rotateX(Math.PI / 2), M.krem());
    face.position.z = 0.055;
    this.g.add(frame, face);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, big = i % 3 === 0;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.022 : 0.012, big ? 0.05 : 0.03, 0.01), M.gelap());
      tick.position.set(Math.sin(a) * (R - 0.04), Math.cos(a) * (R - 0.04), 0.07); tick.rotation.z = -a; this.g.add(tick);
    }
    const hand = (len: number, w: number, z: number) => {
      const grp = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.012), M.gelap());
      m.position.y = len / 2 - 0.02; grp.position.z = z; grp.add(m); this.g.add(grp); return grp;
    };
    this.hourH = hand(0.115, 0.024, 0.078); this.minH = hand(0.17, 0.016, 0.09);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 12).rotateX(Math.PI / 2), M.gelap()); cap.position.z = 0.097; this.g.add(cap);
    this.g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  }
  setClock(minutes: number) {
    this.minH.rotation.z = -((minutes % 60) / 60) * Math.PI * 2;
    this.hourH.rotation.z = -((minutes % 720) / 720) * Math.PI * 2;
  }
}
