// "Payung Hijau Tak Pernah Basah". Rantai pasca sama dengan template (ink -> blur lensa -> bloom -> tone map -> grade),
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
import { FPS, TOTAL, shotAt, clamp01, span, rainAt, tm } from "./story";
import { LIGHTS } from "./lights";

export const PAYUNG_FRAMES = TOTAL;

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
  const [paint] = useState(() => delayRender("payung paint"));
  useEffect(() => {
    const h = delayRender("payung redraw");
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


/** hujan di layar: garis miring jatuh, deterministik per frame */
const Rain: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const streaks = useMemo(() => Array.from({ length: 150 }, (_, i) => {
    const r = (n: number) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
    return { x: r(1) * 1180 - 50, off: r(2), sp: 1.5 + r(3) * 1.1, len: 60 + r(4) * 90, a: 0.25 + r(5) * 0.35, w: 2 + r(6) * 2.4 };
  }), []);
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, k) }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {streaks.map((s, i) => {
          const y = ((t * s.sp + s.off) % 1) * 2200 - 150, x = s.x - y * 0.18;
          return <line key={i} x1={x} y1={y} x2={x - s.len * 0.18} y2={y + s.len} stroke={`rgba(235,242,255,${s.a})`} strokeWidth={s.w} strokeLinecap="round" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

export const PayungShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("payung siap"));
  useEffect(() => { Promise.resolve().then(() => setReady(true)); }, []);
  // lepas tahanan setelah kanvas terpasang, supaya frame tidak dipotret kosong
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  if (!ready) return null;
  const { s } = shotAt(t);
  const rain = rainAt(t);
  const warm = s.light === "dapur" || s.light === "senja";
  // kilatan hangat saat payung terbuka
  const flashAt = (t0: number, peak: number, dur: number) => { const d = t - t0; return d < -0.08 || d > dur ? 0 : d < 0 ? peak * (1 + d / 0.08) : peak * (1 - d / dur) ** 1.6; };
  const flash = flashAt(tm(54.9), 0.55, 0.5);
  const titleA = span(t, 0.1, 0.45) * (1 - span(t, 2.5, 2.8));
  const black = Math.max(1 - clamp01(t / 0.35), span(t, tm(60.45), tm(61.1)));
  return (
    <AbsoluteFill style={{ background: "#2a1c26" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.15, far: 1000 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      {rain > 0.01 && <Rain t={t} k={rain} />}
      <AbsoluteFill style={{ background: warm
        ? "radial-gradient(ellipse 80% 66% at 50% 46%, rgba(40,20,10,0) 58%, rgba(40,20,10,0.32) 100%)"
        : "radial-gradient(ellipse 82% 70% at 50% 46%, rgba(20,30,50,0) 60%, rgba(20,30,50,0.34) 100%)" }} />
      {flash > 0 && <AbsoluteFill style={{ background: "#fff4d6", opacity: flash }} />}
      {titleA > 0 && (
        <AbsoluteFill style={{ top: "13%", bottom: "auto", height: 300, alignItems: "center", opacity: titleA, transform: `translateY(${(1 - span(t, 0.1, 0.6)) * 30}px)` }}>
          <span style={{ fontFamily: "'Arial Black', 'DejaVu Sans', sans-serif", fontWeight: 900, fontSize: 50, color: "#fff3d6", WebkitTextStroke: "12px #241726", paintOrder: "stroke fill" }}>Payung Hijau Tak Pernah Basah</span>
        </AbsoluteFill>
      )}
      {black > 0 && <AbsoluteFill style={{ background: "#120a14", opacity: black }} />}
    </AbsoluteFill>
  );
};
