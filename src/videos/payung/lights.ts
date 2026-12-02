// Cahaya per suasana. lit/shade/lift = pengali RGB linear untuk shade.ts; warna langit = target di layar.
import { V3, LightName } from "./story";
import { Light } from "../jam/lights";

export type { Light };
export const LIGHTS: Record<LightName, Light> = {
  mendung: {
    lit: [1.18, 1.12, 1.05], shade: [0.58, 0.6, 0.72], lift: [0.05, 0.055, 0.075], lambert: 0.2, sideK: 0.9, term: 0.12, sat: 0.98, bounce: [0.02, 0.02, 0.02],
    charTint: [0.97, 0.95, 0.93], charShade: 0.9, charGrad: 0.06, bodyGrad: 0.16, sideTint: [0.92, 0.92, 0.98],
    sky: ["#dfe4e8", "#d2dae2", "#c3cfdb", "#aebfd2", "#94a9c3"], e: [0, 4, 10, 20, 42], fog: "#d4dce4", fogNear: 20, fogFar: 170,
    cloud: { lit: "#eef1f4", mid: "#d5dbe3", shade: "#a9b4c8" }, sunDisc: "#f0f0f0", grade: "day", gradeK: 0.25,
  },
  hujan: {
    lit: [1.0, 1.02, 1.1], shade: [0.46, 0.5, 0.66], lift: [0.04, 0.05, 0.085], lambert: 0.18, sideK: 0.92, term: 0.1, sat: 0.92, bounce: [0.01, 0.02, 0.03],
    charTint: [0.92, 0.93, 0.98], charShade: 0.88, charGrad: 0.05, bodyGrad: 0.14, sideTint: [0.88, 0.9, 1.0],
    sky: ["#c4ced8", "#b4c0cd", "#a2b0c2", "#8c9db5", "#76889f"], e: [0, 4, 10, 20, 42], fog: "#b9c4d0", fogNear: 14, fogFar: 120,
    cloud: { lit: "#cfd6df", mid: "#b2bccb", shade: "#8793a9" }, sunDisc: "#dfe5ee", grade: "day", gradeK: 0.3,
  },
  dapur: {
    lit: [1.5, 1.18, 0.82], shade: [0.62, 0.48, 0.52], lift: [0.07, 0.05, 0.05], lambert: 0.22, sideK: 0.88, term: 0.14, sat: 1.08, bounce: [0.08, 0.04, 0.01],
    charTint: [1.0, 0.9, 0.78], charShade: 0.9, charGrad: 0.07, bodyGrad: 0.18, sideTint: [0.95, 0.86, 0.88],
    sky: ["#4a3a52", "#3a2e48", "#2c2440", "#221c38", "#181430"], e: [0, 4, 10, 20, 42], fog: "#3a2e48", fogNear: 25, fogFar: 160,
    cloud: { lit: "#6a5a80", mid: "#52456a", shade: "#3c3256" }, sunDisc: "#ffe0b0", grade: "golden", gradeK: 0.2,
  },
  senja: {
    lit: [1.5, 1.05, 0.72], shade: [0.42, 0.4, 0.6], lift: [0.05, 0.05, 0.1], lambert: 0.26, sideK: 0.86, term: 0.12, sat: 1.06, bounce: [0.05, 0.03, 0.01],
    charTint: [1.0, 0.86, 0.72], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.84, 0.97],
    sky: ["#ffcf94", "#f5b488", "#dc9aa0", "#aa8cb4", "#7f78a6"], e: [0, 4, 10, 20, 42], fog: "#e7bc9c", fogNear: 18, fogFar: 150,
    cloud: { lit: "#ffd3ae", mid: "#e9a498", shade: "#a58fc2" }, sunDisc: "#ffd6a8", grade: "golden", gradeK: 0.3,
  },
};
