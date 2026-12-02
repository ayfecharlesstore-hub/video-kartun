// Tekstur lukis: paving pasar, terpal, ubin dapur, dinding dapur, papan halte.
import { ctex, jit } from "../bridge/paint";

type G = CanvasRenderingContext2D;
const blot = (g: G, r: () => number, W: number, H: number, n: number, cols: string[], a: number, b: number) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.beginPath(); g.ellipse(r() * W, r() * H, a + r() * b, (a + r() * b) * 0.55, r() * 3, 0, 7); g.fill();
  }
};

/** paving beton basah, ubin persegi dengan retak */
export const paving = () => ctex("pyPaving", 1024, 1024, (g, r) => {
  g.fillStyle = "#6f7378"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = jit(r, "#9a9ca0", 0.07, 3, 0.1); g.fillRect(x * 256 + 5, y * 256 + 5, 246, 246); }
  blot(g, r, 1024, 1024, 260, ["rgba(60,70,90,.14)", "rgba(200,205,215,.12)", "rgba(80,60,40,.08)"], 8, 44);
  g.strokeStyle = "rgba(50,50,60,.4)"; g.lineWidth = 3;
  for (let i = 0; i < 10; i++) { let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
});

/** terpal bergaris dengan warna dasar bebas */
export const terpal = (a: string, b: string) => ctex("pyTerpal" + a + b, 512, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 64, 0, 64, 256); }
  g.fillStyle = "rgba(255,255,255,.09)"; g.fillRect(0, 0, 512, 40);
  g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 4;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
});

/** ubin lantai dapur: papan catur krem dan hijau pucat */
export const ubin = () => ctex("pyUbin", 1024, 1024, (g, r) => {
  g.fillStyle = "#8a7a68"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = jit(r, (x + y) % 2 ? "#e9dcc0" : "#9cbfa6", 0.05, 3, 0.08); g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
});

/** dinding dapur: cat krem di atas, keramik hijau di bawah; v = 0 di lantai */
export const dindingDapur = () => ctex("pyDindingDapur", 2048, 1024, (g, r) => {
  g.fillStyle = "#f2e0b4"; g.fillRect(0, 0, 2048, 1024);
  blot(g, r, 2048, 1024, 220, ["rgba(255,255,255,.07)", "rgba(190,150,90,.06)", "rgba(255,230,170,.08)"], 30, 90);
  g.fillStyle = "#6fa585"; g.fillRect(0, 640, 2048, 384);
  g.strokeStyle = "rgba(240,250,240,.55)"; g.lineWidth = 4;
  for (let x = 0; x <= 2048; x += 64) { g.beginPath(); g.moveTo(x, 640); g.lineTo(x, 1024); g.stroke(); }
  for (let y = 640; y <= 1024; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
  g.fillStyle = "#e8d08a"; g.fillRect(0, 628, 2048, 16);
});

/** papan nama halte */
export const rambuHalte = () => ctex("pyRambu", 256, 256, (g) => {
  g.fillStyle = "#2f6fb0"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#ffffff"; g.lineWidth = 12; g.strokeRect(14, 14, 228, 228);
  g.fillStyle = "#ffffff"; g.font = "900 110px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("H", 128, 112);
  g.font = "900 30px sans-serif"; g.fillText("HALTE", 128, 204);
});
