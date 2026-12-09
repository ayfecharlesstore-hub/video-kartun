// Cahaya per suasana. lit/shade/lift = pengali RGB linear untuk shade.ts; warna langit = target di layar.
import { LightName } from "./story";
import { Light, LIGHTS as JAM } from "../jam/lights";
import { LIGHTS as PAY } from "../payung/lights";

export type { Light };
export const LIGHTS: Record<LightName, Light> = {
  siang: {
    lit: [1.45, 1.32, 1.12], shade: [0.46, 0.48, 0.62], lift: [0.04, 0.05, 0.08], lambert: 0.3, sideK: 0.86, term: 0.15, sat: 1.06, bounce: [0.03, 0.03, 0.01],
    charTint: [1.0, 0.97, 0.92], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.9, 0.9, 0.98],
    sky: ["#e6eef2", "#cfe2ef", "#a9cdea", "#7eb2e2", "#4f8fd6"], e: [0, 4, 10, 20, 42], fog: "#d9e6ee", fogNear: 30, fogFar: 230,
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, sunDisc: "#fff6e0", grade: "day", gradeK: 0.3,
  },
  kelas: {
    lit: [1.38, 1.3, 1.16], shade: [0.6, 0.58, 0.66], lift: [0.07, 0.065, 0.075], lambert: 0.22, sideK: 0.9, term: 0.12, sat: 1.04, bounce: [0.05, 0.04, 0.02],
    charTint: [1.0, 0.97, 0.93], charShade: 0.9, charGrad: 0.06, bodyGrad: 0.16, sideTint: [0.93, 0.92, 0.98],
    sky: ["#e6eef2", "#cfe2ef", "#a9cdea", "#7eb2e2", "#4f8fd6"], e: [0, 4, 10, 20, 42], fog: "#d9e6ee", fogNear: 30, fogFar: 200,
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, sunDisc: "#fff6e0", grade: "day", gradeK: 0.25,
  },
  kenang: JAM.kenang,
  mendung: PAY.mendung,
  senja: JAM.senja,
};
