// Tekstur lukis: batang dan daun kelapa, air sungai, papan tulis, dinding kelas, papan nama bengkel.
import { ctex, jit } from "../bridge/paint";

type G = CanvasRenderingContext2D;
const blot = (g: G, r: () => number, W: number, H: number, n: number, cols: string[], a: number, b: number) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.beginPath(); g.ellipse(r() * W, r() * H, a + r() * b, (a + r() * b) * 0.55, r() * 3, 0, 7); g.fill();
  }
};

/** kulit batang kelapa: cincin mendatar */
export const batang = () => ctex("klBatang", 256, 512, (g, r) => {
  g.fillStyle = "#9a8070"; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 22 + r() * 10) {
    g.fillStyle = jit(r, "#7d6556", 0.08, 3, 0.1); g.fillRect(0, y, 256, 7 + r() * 4);
    g.fillStyle = "rgba(220,200,180,.25)"; g.fillRect(0, y + 9, 256, 3);
  }
  blot(g, r, 256, 512, 60, ["rgba(70,60,50,.12)", "rgba(230,215,200,.1)"], 4, 14);
});

/** daun kelapa: tulang tengah dan anak daun, transparan di luar daun (v = 0 di pangkal) */
export const daunKelapa = (col: string) => ctex("klDaun" + col, 256, 1024, (g, r) => {
  g.clearRect(0, 0, 256, 1024);
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const y = 40 + i * 21, len = 118 * Math.sin(Math.PI * (0.15 + 0.85 * (y / 1024))) + 8;
    for (const s of [-1, 1]) {
      g.strokeStyle = jit(r, col, 0.1, 4, 0.1); g.lineWidth = 15;
      g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * len * 0.6, y + 10, 128 + s * len, y + 34); g.stroke();
    }
  }
  g.strokeStyle = "#b8a058"; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 1024); g.stroke();
});

/** air sungai: hijau kebiruan dengan garis riak */
export const airSungai = () => ctex("klAir", 1024, 1024, (g, r) => {
  g.fillStyle = "#5f9fae"; g.fillRect(0, 0, 1024, 1024);
  blot(g, r, 1024, 1024, 180, ["rgba(40,90,110,.18)", "rgba(150,205,210,.16)"], 20, 80);
  g.strokeStyle = "rgba(235,250,250,.55)"; g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x = r() * 1024, y = r() * 1024, w = 30 + r() * 90; g.lineWidth = 3 + r() * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke();
  }
});

/** papan tulis hijau dengan tulisan kapur */
export const papanTulis = () => ctex("klPapan", 1024, 512, (g, r) => {
  g.fillStyle = "#2f5446"; g.fillRect(0, 0, 1024, 512);
  blot(g, r, 1024, 512, 90, ["rgba(255,255,255,.04)", "rgba(0,0,0,.05)"], 30, 90);
  g.fillStyle = "rgba(245,245,235,.9)"; g.font = "bold 58px sans-serif"; g.textAlign = "left";
  g.fillText("MENABUNG", 70, 120);
  g.font = "48px sans-serif";
  g.fillText("2 + 3 = 5", 80, 230); g.fillText("Rp500 + Rp500 = Rp1.000", 80, 320);
  g.strokeStyle = "rgba(245,245,235,.8)"; g.lineWidth = 5;
  g.beginPath(); g.arc(820, 260, 80, 0, 7); g.stroke();
  g.fillText("Rp", 785, 275);
});

/** dinding kelas: krem di atas, plint hijau tua di bawah; v = 0 di lantai */
export const dindingKelas = () => ctex("klDinding", 2048, 1024, (g, r) => {
  g.fillStyle = "#f1e6c6"; g.fillRect(0, 0, 2048, 1024);
  blot(g, r, 2048, 1024, 200, ["rgba(255,255,255,.07)", "rgba(190,160,100,.05)"], 30, 90);
  g.fillStyle = "#4f7a62"; g.fillRect(0, 800, 2048, 224);
  g.fillStyle = "#e6d39a"; g.fillRect(0, 790, 2048, 14);
});

/** papan nama bengkel */
export const papanBengkel = () => ctex("klPapanBengkel", 1024, 256, (g) => {
  g.fillStyle = "#f2c230"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#2a2430"; g.lineWidth = 16; g.strokeRect(10, 10, 1004, 236);
  g.fillStyle = "#c0392b"; g.font = "900 104px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("BENGKEL SEPEDA", 512, 112);
  g.fillStyle = "#2a2430"; g.font = "bold 46px sans-serif"; g.fillText("PAK DARTO", 512, 202);
});

/** poster dinding kelas: peta sederhana */
export const poster = () => ctex("klPoster", 512, 384, (g, r) => {
  g.fillStyle = "#cfe6f0"; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#7fbf6a";
  for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(60 + r() * 400, 60 + r() * 260, 30 + r() * 60, 16 + r() * 30, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "#5a3a22"; g.lineWidth = 14; g.strokeRect(0, 0, 512, 384);
});
