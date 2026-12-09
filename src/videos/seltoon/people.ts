import type { Place, FxPlace } from "../bridge/cast";
import { shotAt, Cam } from "./story";
import { cast, CastOut } from "../batu/Selokan";
export type Person = Place & { alpha?: number };
export type Stage = { places: Person[]; ghost: Person | null; fx: FxPlace[]; out: CastOut };
export const stage = (t: number, cam: Cam): Stage => {
  const { s } = shotAt(t), out = cast(t, s.S, cam);
  return { places: out.places as unknown as Person[], ghost: null, fx: out.fx as FxPlace[], out };
};
