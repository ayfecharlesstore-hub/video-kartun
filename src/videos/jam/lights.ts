// Cahaya per suasana. lit/shade/lift = pengali RGB linear untuk shade.ts; warna langit = target di layar.
import { V3, LightName } from "./story";

export type Light = {
  lit: V3; shade: V3; lift: V3; lambert: number; sideK: number; term: number; sat: number; bounce: V3;
  charTint: V3; charShade: number; charGrad: number; bodyGrad: number; sideTint: V3;
  sky: string[]; e: number[]; fog: string; fogNear: number; fogFar: number;
  cloud: { lit: string; mid: string; shade: string }; sunDisc: string; grade: "day" | "golden"; gradeK: number;
};

export const LIGHTS: Record<LightName, Light> = {
  sore: {
    lit: [1.5, 1.2, 0.9], shade: [0.4, 0.37, 0.5], lift: [0.04, 0.045, 0.08], lambert: 0.3, sideK: 0.86, term: 0.16, sat: 1.06, bounce: [0.03, 0.02, 0.01],
    charTint: [1.0, 0.91, 0.82], charShade: 0.88, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.9, 0.86, 0.95],
    sky: ["#ffe0b0", "#f6dcc0", "#c9d9ec", "#94bdea", "#5f93d6"], e: [0, 4, 10, 20, 42], fog: "#ecd6bd", fogNear: 28, fogFar: 230,
    cloud: { lit: "#fff1dc", mid: "#f3d5c4", shade: "#c9c3e0" }, sunDisc: "#ffdcae", grade: "day", gradeK: 0.3,
  },
  senja: {
    lit: [1.55, 0.95, 0.55], shade: [0.3, 0.25, 0.46], lift: [0.04, 0.045, 0.12], lambert: 0.3, sideK: 0.84, term: 0.1, sat: 1.08, bounce: [0.05, 0.025, 0.0],
    charTint: [1.0, 0.82, 0.64], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.95],
    sky: ["#ffc47c", "#f9ab78", "#e8967c", "#bd84a0", "#74679a"], e: [0, 4, 11, 22, 44], fog: "#efb489", fogNear: 32, fogFar: 260,
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" }, sunDisc: "#ffcf9e", grade: "golden", gradeK: 0.3,
  },
  kenang: {
    lit: [1.62, 1.36, 0.98], shade: [0.6, 0.48, 0.5], lift: [0.07, 0.055, 0.06], lambert: 0.25, sideK: 0.9, term: 0.14, sat: 1.1, bounce: [0.07, 0.04, 0.01],
    charTint: [1.0, 0.92, 0.78], charShade: 0.93, charGrad: 0.06, bodyGrad: 0.14, sideTint: [0.95, 0.9, 0.9],
    sky: ["#fff0c0", "#ffe3b8", "#ffd9c0", "#c8d8f0", "#8fb8e8"], e: [0, 4, 10, 20, 42], fog: "#ffe6c0", fogNear: 16, fogFar: 150,
    cloud: { lit: "#fffaf0", mid: "#ffe8d0", shade: "#e8cfe0" }, sunDisc: "#fff0c8", grade: "golden", gradeK: 0.15,
  },
  mistis: {
    lit: [0.95, 0.75, 1.5], shade: [0.12, 0.1, 0.28], lift: [0.015, 0.01, 0.05], lambert: 0.5, sideK: 0.75, term: 0.25, sat: 0.9, bounce: [0, 0, 0],
    charTint: [0.8, 0.76, 1.0], charShade: 0.75, charGrad: 0.12, bodyGrad: 0.3, sideTint: [0.7, 0.68, 0.95],
    sky: ["#5a3f7a", "#43306a", "#33265a", "#221c48", "#151236"], e: [0, 4, 10, 20, 42], fog: "#43306a", fogNear: 10, fogFar: 90,
    cloud: { lit: "#8f74b0", mid: "#6a548f", shade: "#4a3a70" }, sunDisc: "#d8c8ff", grade: "golden", gradeK: 0,
  },
};
