// Cahaya per suasana (nilai dasar dari kelapa/jam).
import { LightName } from "./story";
import { Light, LIGHTS as JAM } from "../jam/lights";
import { LIGHTS as KL } from "../kelapa/lights";

export type { Light };
export const LIGHTS: Record<LightName, Light> = {
  siang: KL.siang,
  kelas: KL.kelas,
  senja: JAM.senja,
  kabut: {
    lit: [1.2, 1.2, 1.18], shade: [0.66, 0.7, 0.78], lift: [0.08, 0.085, 0.1], lambert: 0.2, sideK: 0.92, term: 0.1, sat: 0.88, bounce: [0.05, 0.05, 0.05],
    charTint: [1.0, 0.99, 0.98], charShade: 0.92, charGrad: 0.05, bodyGrad: 0.14, sideTint: [0.95, 0.96, 1.0],
    sky: ["#eef2f3", "#e3eaec", "#d6e0e4", "#c9d6dc", "#bccbd3"], e: [0, 4, 10, 20, 42], fog: "#e7edef", fogNear: 30, fogFar: 230,
    cloud: { lit: "#f4f6f6", mid: "#dde4e7", shade: "#c8d2d8" }, sunDisc: "#fff6e0", grade: "day", gradeK: 0.2,
  },
};
