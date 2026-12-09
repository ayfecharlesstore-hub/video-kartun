// "Anak Itu Menabung di Pohon Kelapa". Rantai pasca sama dengan template (ink -> blur lensa -> bloom -> tone map -> grade),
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
import { FPS, TOTAL, shotAt, clamp01, span, MEMORY } from "./story";
import { LIGHTS } from "./lights";

export const KELAPA_FRAMES = TOTAL;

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
  const [paint] = useState(() => delayRender("kelapa paint"));
  useEffect(() => {
    const h = delayRender("kelapa redraw");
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

export const KelapaShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("kelapa siap"));
  useEffect(() => { Promise.resolve().then(() => setReady(true)); }, []);
  // lepas tahanan setelah kanvas terpasang, supaya frame tidak dipotret kosong
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  if (!ready) return null;
  const { s } = shotAt(t);
  const mem = MEMORY.has(s.id);
  const warm = s.light === "senja" || s.light === "kenang";
  // kilatan putih lembut saat masuk dan keluar kenangan
  const flashAt = (t0: number, peak: number, dur: number) => { const d = t - t0; return d < -0.12 ? 0 : d < 0 ? peak * (1 + d / 0.12) : d > dur ? 0 : peak * (1 - d / dur) ** 1.6; };
  const flash = flashAt(31.35, 0.75, 0.6) + flashAt(43.9, 0.45, 0.5);
  const titleA = span(t, 0.1, 0.45) * (1 - span(t, 1.5, 1.8));
  const black = Math.max(1 - clamp01(t / 0.35), span(t, 71.4, 72.2));
  return (
    <AbsoluteFill style={{ background: "#2a1c26" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.15, far: 1000 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: warm
        ? "radial-gradient(ellipse 80% 66% at 50% 46%, rgba(40,20,10,0) 58%, rgba(40,20,10,0.3) 100%)"
        : "radial-gradient(ellipse 82% 70% at 50% 46%, rgba(20,30,50,0) 60%, rgba(20,30,50,0.26) 100%)" }} />
      {mem && <AbsoluteFill style={{ background: "rgba(255,214,150,0.16)", mixBlendMode: "multiply" }} />}
      {mem && <AbsoluteFill style={{ background: "radial-gradient(ellipse 72% 60% at 50% 46%, rgba(255,246,225,0) 55%, rgba(255,240,210,0.55) 100%)" }} />}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff4d6", opacity: flash }} />}
      {titleA > 0 && (
        <AbsoluteFill style={{ top: "13%", bottom: "auto", height: 300, alignItems: "center", opacity: titleA, transform: `translateY(${(1 - span(t, 0.1, 0.6)) * 30}px)` }}>
          <span style={{ fontFamily: "'Arial Black', 'DejaVu Sans', sans-serif", fontWeight: 900, fontSize: 66, lineHeight: 1.15, textAlign: "center", color: "#fff3d6", WebkitTextStroke: "14px #241726", paintOrder: "stroke fill" }}>Anak Itu Menabung<br />di Pohon Kelapa</span>
        </AbsoluteFill>
      )}
      {black > 0 && <AbsoluteFill style={{ background: "#120a14", opacity: black }} />}
    </AbsoluteFill>
  );
};
