// "Dua Gelas Teh". Rantai pasca sama dengan template (ink -> blur lensa -> bloom -> tone map -> grade),
// ditambah lapisan layar: judul, kilatan, nuansa kenangan, vinyet, dan memudar di akhir.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { GradeEffect, GRADES } from "../bridge/grade";
import { World } from "./world";
import { FPS, TOTAL, shotAt, clamp01, span } from "./story";
import { LIGHTS } from "./lights";

export const TEH_FRAMES = TOTAL;

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, advance } = useThree();
  // gambar ulang setelah efek pasca terpasang (tanpa ini frame pertama bisa kosong)
  const [paint] = useState(() => delayRender("teh paint"));
  useEffect(() => {
    const h = delayRender("teh redraw");
    const t = setTimeout(() => { advance(performance.now()); continueRender(h); continueRender(paint); }, 100);
    return () => { clearTimeout(t); continueRender(h); };
  }, [f, advance, paint]);
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera, { widthNear: 4.2, widthFar: 2.4, distNear: 3, distFar: 45, color: "#1c1220" }),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, 0.3),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const target = world.update(f, cam, scene);
  noInkFallback(world.root);
  const { s } = shotAt(f / FPS), L = LIGHTS[s.light];
  cam.getWorldDirection(fwd);
  if (s.focus) fpt.set(...s.focus); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = (s.blur ?? 0) * 1.5;
  fx.grade.set(GRADES[L.grade]);
  fx.grade.amount = L.gradeK;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

export const TehShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("teh siap"));
  useEffect(() => { Promise.resolve().then(() => setReady(true)); }, []);
  // lepas tahanan setelah kanvas terpasang, supaya frame tidak dipotret kosong
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  if (!ready) return null;
  const { s } = shotAt(t);
  const memory = s.light === "kenang" ? 1 : 0;
  // kilatan putih: masuk dan keluar kenangan
  const flashAt = (t0: number, peak: number, dur: number) => { const d = t - t0; return d < -0.12 || d > dur ? 0 : d < 0 ? peak * (1 + d / 0.12) : peak * (1 - d / dur) ** 1.6; };
  const flash = Math.max(flashAt(45.55, 0.95, 0.6), flashAt(52.6, 0.8, 0.5), flashAt(17.4, 0.35, 0.2));
  const titleA = span(t, 0.1, 0.45) * (1 - span(t, 1.35, 1.65));
  const black = Math.max(1 - clamp01(t / 0.35), span(t, 66.85, 67.8));
  return (
    <AbsoluteFill style={{ background: "#2a1c26" }}>
      <AbsoluteFill style={{ filter: memory ? "sepia(0.28) saturate(1.12) brightness(1.04)" : "none" }}>
        <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.15, far: 1000 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: memory
        ? "radial-gradient(ellipse 74% 62% at 50% 45%, rgba(255,230,180,0) 52%, rgba(255,226,170,0.62) 100%)"
        : "radial-gradient(ellipse 82% 70% at 50% 46%, rgba(30,14,34,0) 62%, rgba(30,14,34,0.34) 100%)" }} />
      {flash > 0 && <AbsoluteFill style={{ background: s.id === "keramat" ? "#d8c4ff" : "#fff8ea", opacity: flash }} />}
      {titleA > 0 && (
        <AbsoluteFill style={{ top: "13%", bottom: "auto", height: 300, alignItems: "center", opacity: titleA, transform: `translateY(${(1 - span(t, 0.1, 0.6)) * 30}px)` }}>
          <span style={{ fontFamily: "'Arial Black', 'DejaVu Sans', sans-serif", fontWeight: 900, fontSize: 104, color: "#fff3d6", WebkitTextStroke: "16px #241726", paintOrder: "stroke fill" }}>Dua Gelas Teh</span>
        </AbsoluteFill>
      )}
      {black > 0 && <AbsoluteFill style={{ background: "#120a14", opacity: black }} />}
    </AbsoluteFill>
  );
};
