// Tekstur lukis: laut, badan menara belang, papan nama warung dan dermaga.
import { ctex } from "../bridge/paint";

/** laut: biru kehijauan dengan garis riak putih */
export const laut = () => ctex("mnLaut", 1024, 1024, (g, r) => {
  g.fillStyle = "#2f7d98"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 160; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(20,70,100,.18)" : "rgba(120,200,215,.16)";
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 80, 8 + r() * 30, r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(240,252,252,.6)"; g.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const x = r() * 1024, y = r() * 1024, w = 30 + r() * 100; g.lineWidth = 3 + r() * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 7, x + w, y); g.stroke();
  }
});

/** badan menara: pita putih dan merah, jendela kecil di sisi (v = 0 di dasar, u = 0 menghadap +z) */
export const badanMenara = () => ctex("mnBadan", 512, 1024, (g, r) => {
  const bands = ["#f4f0e6", "#c8372d", "#f4f0e6", "#c8372d", "#f4f0e6"];
  const h = 1024 / bands.length;
  bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, 1024 - (i + 1) * h, 512, h + 1); });
  for (let i = 0; i < 70; i++) { g.fillStyle = r() > 0.5 ? "rgba(60,40,30,.06)" : "rgba(255,255,255,.07)"; g.beginPath(); g.ellipse(r() * 512, r() * 1024, 6 + r() * 20, 4 + r() * 14, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#2a2a3a";
  for (const [u, y] of [[0.25, 0.62], [0.75, 0.62], [0.5, 0.4], [0.25, 0.3], [0.75, 0.3]] as const) { g.fillRect(u * 512 - 16, (1 - y) * 1024 - 28, 32, 56); g.fillStyle = "#f2c230"; g.fillRect(u * 512 - 10, (1 - y) * 1024 - 22, 20, 44); g.fillStyle = "#2a2a3a"; }
});

/** papan nama warung nasi */
export const papanWarung = () => ctex("mnWarung", 1024, 256, (g) => {
  g.fillStyle = "#f2c230"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#7a2a1c"; g.lineWidth = 14; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = "#b02a1c"; g.font = "900 100px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("WARUNG NASI", 512, 100);
  g.fillStyle = "#2a2430"; g.font = "bold 66px sans-serif"; g.fillText("BU WARSIH", 512, 194);
});

/** papan nama dermaga */
export const papanDermaga = () => ctex("mnDermaga", 768, 192, (g) => {
  g.fillStyle = "#e9e2cf"; g.fillRect(0, 0, 768, 192);
  g.strokeStyle = "#2a4a6a"; g.lineWidth = 12; g.strokeRect(6, 6, 756, 180);
  g.fillStyle = "#2a4a6a"; g.font = "900 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("DERMAGA DESA", 384, 100);
});
