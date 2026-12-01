// Tekstur lukis untuk teras desa: tegel, tembok, papan kayu, tanah, jalan, daun pisang.
import { ctex, rng, jit } from "../bridge/paint";

type G = CanvasRenderingContext2D;
type R = () => number;
const blot = (g: G, r: R, W: number, H: number, n: number, cols: string[], a: number, b: number) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.beginPath(); g.ellipse(r() * W, r() * H, a + r() * b, (a + r() * b) * 0.55, r() * 3, 0, 7); g.fill();
  }
};

/** tegel lama bermotif, 4 x 4 ubin per gambar */
export const tegel = () => ctex("tehTegel", 1024, 1024, (g, r) => {
  g.fillStyle = "#8d7766"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const X = x * 256, Y = y * 256, base = (x + y) % 2 ? "#d9c4a2" : "#b8735a";
    g.fillStyle = jit(r, base, 0.05, 3, 0.08); g.fillRect(X + 4, Y + 4, 248, 248);
    g.save(); g.translate(X + 128, Y + 128);
    g.strokeStyle = (x + y) % 2 ? "rgba(150,100,70,.5)" : "rgba(235,205,165,.5)"; g.lineWidth = 7;
    for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, 62, 26, 54, 0, 0, 7); g.stroke(); }
    g.beginPath(); g.arc(0, 0, 18, 0, 7); g.stroke();
    g.restore();
  }
});

/** tembok plester hijau lembut dengan garis bawah lebih tua; v = 0 di lantai */
export const tembok = () => ctex("tehTembok", 2048, 1024, (g, r) => {
  g.fillStyle = "#bfdcc6"; g.fillRect(0, 0, 2048, 1024);
  blot(g, r, 2048, 1024, 260, ["rgba(255,255,255,.06)", "rgba(90,130,110,.05)", "rgba(240,230,190,.06)"], 30, 90);
  g.fillStyle = "#6f9f8e"; g.fillRect(0, 760, 2048, 264);
  blot(g, r, 2048, 1024, 60, ["rgba(40,70,60,.07)"], 20, 50);
  g.fillStyle = "#efe6cc"; g.fillRect(0, 748, 2048, 18);
  g.strokeStyle = "rgba(60,80,70,.35)"; g.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    let x = r() * 2048, y = 780 + r() * 220;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 50; y += r() * 18; g.lineTo(x, y); }
    g.stroke();
  }
});

/** serat kayu dengan warna dasar bebas */
export const kayu = (col: string) => ctex("tehKayu" + col, 256, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 44; i++) {
    const x = r() * 256;
    g.strokeStyle = r() < 0.5 ? "rgba(60,28,10,.2)" : "rgba(255,215,160,.16)"; g.lineWidth = 1.5 + r() * 3;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 22, 170, x + (r() - 0.5) * 22, 340, x, 512); g.stroke();
  }
});

export const tanah = () => ctex("tehTanah", 1024, 1024, (g, r) => {
  g.fillStyle = "#c69a6c"; g.fillRect(0, 0, 1024, 1024);
  blot(g, r, 1024, 1024, 420, ["rgba(150,105,65,.18)", "rgba(225,188,140,.22)", "rgba(120,90,60,.12)"], 6, 40);
  blot(g, r, 1024, 1024, 220, ["#a88057", "#d9b78c", "#8f6c4a"], 2, 5);
});

export const aspal = () => ctex("tehAspal", 1024, 1024, (g, r) => {
  g.fillStyle = "#86756e"; g.fillRect(0, 0, 1024, 1024);
  blot(g, r, 1024, 1024, 700, ["rgba(60,50,52,.18)", "rgba(190,170,155,.2)"], 3, 22);
});

/** satu helai daun pisang (tegak, pangkal di bawah), latar tembus */
export const daunPisang = (seed: number) => ctex("tehDaun" + seed, 256, 768, (g) => {
  const r = rng(seed * 31 + 5);
  const side = (s: number) => {
    for (let i = 0; i <= 20; i++) {
      const t = s > 0 ? i / 20 : 1 - i / 20;
      const w = 116 * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.05)) ** 0.6 * (1 - 0.15 * r() * (i % 3 === 0 ? 1 : 0));
      g.lineTo(128 + s * w, 752 - t * 736);
    }
  };
  g.beginPath(); g.moveTo(128, 760); side(1); side(-1); g.closePath();
  g.fillStyle = ["#5da445", "#6fb34a", "#4f9440"][seed % 3]; g.fill();
  g.lineWidth = 7; g.strokeStyle = "#26481f"; g.stroke();
  g.strokeStyle = "rgba(35,80,25,.4)"; g.lineWidth = 3;
  for (let y = 700; y > 90; y -= 42) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * 50, y - 20, 128 + s * 96, y - 66); g.stroke(); }
  g.strokeStyle = "#bfdc7a"; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 758); g.lineTo(128, 60); g.stroke();
});
