// Lima tempat selokan dalam gaya kartun: kampung (x=0), sekolah (200), warung (400), pintu air (600), terminal (800).
import * as THREE from "three";
import { Batch, V, quad, house } from "../bridge/build";
import { M, box, mtx, flat, rod, ball, cyl, palm, bush, hills } from "../kelapa/set";
import { OX, CZ0, CZ1, WY } from "../batu/Selokan";

const col = (c: string) => { const k = "sel" + c; return (M as any)[k] ? (M as any)[k]() : null; };
void col;
const canal = (b: Batch, far: Batch) => {
  b.add(flat(-140, 140, CZ0 + 0.14, 140, 0, 3), M.grass());
  far.add(flat(-140, 140, -140, CZ1 - 0.14, 0, 3), M.grass());
  b.add(flat(-140, 140, CZ1, CZ0, WY, 5), M.air());
  box(b, M.beton(), -140, 140, WY - 0.5, 0.02, CZ0, CZ0 + 0.14);
  box(b, M.beton(), -140, 140, WY - 0.5, 0.02, CZ1 - 0.14, CZ1);
  box(b, M.tiang(), -140, 140, WY - 0.6, WY - 0.5, CZ1, CZ0);
  b.add(flat(-140, 140, 0.35, 2.7, 0.006, 2), M.tanah());
  rod(b, M.kuning(), [-12, 0, 8], [-12, 0, 8.01], 0.01);
};
const bamboo = (b: Batch, x0: number, x1: number, z: number, h = 0.9) => {
  for (let x = x0; x <= x1; x += 0.32) rod(b, M.kayu(), [x, 0, z], [x, h, z], 0.028);
  rod(b, M.kayu(), [x0, h * 0.35, z], [x1, h * 0.35, z], 0.026); rod(b, M.kayu(), [x0, h * 0.8, z], [x1, h * 0.8, z], 0.026);
};
const common = (far: Batch, leaf: Batch, b: Batch, seed: number) => {
  for (let i = 0; i < 9; i++) palm(far, leaf, -48 + i * 12 + (i % 3) * 2, -14 - (i % 4) * 4, 7 + (i % 3), seed + i, 0.8, 8);
  hills(far, 0, -30);
  void b;
};
export const buildSet = (root: THREE.Object3D) => {
  for (let loc = 0; loc < 5; loc++) {
    const g = new THREE.Group(); g.position.x = OX[loc]; root.add(g);
    const b = new Batch(), far = new Batch(), leaf = new Batch();
    if (loc !== 4) canal(b, far); else { b.add(flat(-140, 140, -140, 140, 0, 3), M.aspal()); }
    if (loc === 0) {
      house(far, -6, -6.5, 0, 6.0, 4.4, 3.2, 1, 0); house(far, 3, -7, 0, 5.5, 4.2, 3.0, 3, 0); house(far, 11, -6.5, 0, 6.0, 4.4, 3.2, 2, 0);
      bamboo(b, -10, 14, -4.2); palm(b, leaf, -9.5, -4.6, 6.0, 71, 0.8, 8); palm(b, leaf, 7.5, -4.8, 6.4, 73, 0.7, 8);
      for (const [x, z, s] of [[-2.2, -3.8, 0.9], [4.5, -3.8, 0.8], [9, -3.6, 0.7]] as const) bush(b, x, z, s);
    }
    if (loc === 1) {
      box(b, M.tembok(), -9, 9, 0, 3.4, -13, -8.4); box(b, M.biru(), -9, 9, 0.9, 1.1, -8.4, -8.34); box(b, M.biru(), -9, 9, 3.1, 3.4, -8.4, -8.34);
      for (let i = 0; i < 6; i++) box(b, M.kaca(), -7.4 + i * 3, -6.2 + i * 3, 1.3, 2.5, -8.4, -8.32);
      for (const s of [1, -1]) b.add(quad(V(-9.8, 3.4 + (s > 0 ? 0 : 0), -10.7 + s * 0.2), V(9.8, 3.4, -10.7 + s * 0.2), V(9.8, 4.6, -10.7), V(-9.8, 4.6, -10.7), 6, 1), M.atap());
      rod(b, M.tiang(), [5.5, 0, -5], [5.5, 7, -5], 0.05); box(b, M.merah(), 5.5, 6.6, 6.2, 6.7, -5.02, -4.98); box(b, M.tembok(), 5.5, 6.6, 5.7, 6.2, -5.02, -4.98);
      bamboo(b, -12, 12, -3.3, 1.3); palm(b, leaf, -13, -8, 7, 81, 0.8, 8); palm(b, leaf, 14, -9, 7.5, 83, 0.7, 8);
    }
    if (loc === 2) {
      box(b, M.kayu(), -1.2, 5.2, 0, 2.3, -6.6, -6.3); box(b, M.kayu(), -1.2, -0.9, 0, 2.3, -6.6, -3.6); box(b, M.kayu(), 4.9, 5.2, 0, 2.3, -6.6, -3.6);
      box(b, M.kayuTua(), -1.2, 5.2, 0.9, 1.05, -3.8, -3.55);
      for (const sgn of [1, -1]) b.add(quad(V(-1.6, 2.5, -5.1 + sgn * 1.1), V(5.6, 2.5, -5.1 + sgn * 1.1), V(5.6, 3.1, -5.1), V(-1.6, 3.1, -5.1), 4, 1), M.seng());
      box(b, M.merah(), -0.6, 4.6, 2.35, 2.75, -3.46, -3.4);
      const cs = [M.merah(), M.kuning(), M.biru(), M.hijau(), M.pot()];
      for (let i = 0; i < 18; i++) box(b, cs[i % 5], -0.7 + (i % 9) * 0.55, -0.45 + (i % 9) * 0.55, i < 9 ? 1.8 : 1.35, i < 9 ? 2.2 : 1.75, -3.62, -3.55);
      house(far, -7, -9, 0, 5.0, 4.0, 3.0, 2, 0); house(far, 13, -9.5, 0, 5.0, 4.0, 3.0, 4, 0);
      bamboo(b, -9, -2, -4.2); bamboo(b, 8, 14, -4.2); palm(b, leaf, -3.6, -4.5, 6, 91, 0.7, 8);
    }
    if (loc === 3) {
      box(b, M.beton(), 2.6, 3.1, WY - 0.5, 1.15, CZ1 - 0.5, CZ0 + 0.5); box(b, M.beton(), 3.5, 4.0, WY - 0.5, 1.15, CZ1 - 0.5, CZ0 + 0.5);
      box(b, M.besi(), 3.1, 3.5, WY - 0.5, 1.0, CZ1, CZ0); box(b, M.beton(), 2.6, 4.0, 1.1, 1.25, CZ1 - 0.5, CZ0 + 0.5);
      b.add(new THREE.TorusGeometry(0.28, 0.04, 8, 20), M.merah(), mtx(3.3, 2.0, (CZ0 + CZ1) / 2, 0, Math.PI / 2, 0));
      rod(b, M.besi(), [3.3, 1.25, (CZ0 + CZ1) / 2], [3.3, 2.0, (CZ0 + CZ1) / 2], 0.03);
      box(b, M.kayu(), -4.6, -1.6, 0, 2.2, -5.4, -3.4);
      for (const sgn of [1, -1]) b.add(quad(V(-5.0, 2.3, -4.4 + sgn * 0.9), V(-1.2, 2.3, -4.4 + sgn * 0.9), V(-1.2, 2.9, -4.4), V(-5.0, 2.9, -4.4), 3, 1), M.seng());
      bamboo(b, 6, 14, -4.2); bamboo(b, -12, -6, -4.2); palm(b, leaf, 8, -5, 6, 93, 0.7, 8); palm(b, leaf, -8, -5, 6.2, 95, 0.7, 8);
    }
    if (loc === 4) {
      box(b, M.beton(), -140, 140, 0, 0.16, 1.6, 6); box(b, M.beton(), -140, 140, 0, 0.12, -3.4, -2.8);
      for (let x = -30; x < 30; x += 2.4) box(b, M.kuning(), x, x + 1.1, 0.004, 0.012, -1.3, -1.1);
      box(b, M.kuning(), -9, 0.5, 0.5, 3.0, -9.2, -6.4); box(b, M.merah(), -9, 0.5, 0.5, 1.2, -9.2, -6.4);
      for (let i = 0; i < 6; i++) box(b, M.kaca(), -8.4 + i * 1.5, -7.6 + i * 1.5, 1.7, 2.6, -6.43, -6.38);
      for (const x of [-7.5, -1.2]) b.add(cyl, M.ban(), mtx(x, 0.5, -6.4, Math.PI / 2, 0, 0, [0.5, 0.3, 0.5]));
      for (const [x0, x1, h, m] of [[8, 18, 14, M.tembok()], [18, 28, 10, M.beton()], [-30, -14, 12, M.tembok()]] as const) box(b, m, x0, x1, 0, h, -22, -14);
      box(b, M.kayu(), -0.8, 0.8, 0.4, 0.46, 0.15, 0.7); box(b, M.kayu(), -0.8, 0.8, 0.46, 0.95, 0.12, 0.18);
      for (const x of [-6, 5, 14]) { rod(b, M.hitam(), [x, 0, -2], [x, 5, -2], 0.06); b.add(ball, M.kuning(), mtx(x, 5.1, -2, 0, 0, 0, [0.25, 0.25, 0.25])); }
      box(b, M.pot(), 1.1, 1.6, 0, 0.5, 0.65, 1.0);
    }
    if (loc !== 4) common(far, leaf, b, loc * 20); else hills(far, 0, -40);
    b.build(g); far.build(g, false); leaf.build(g, false);
  }
};
