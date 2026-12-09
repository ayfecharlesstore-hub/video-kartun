// Satu dunia three.js untuk "Anak Itu Mengirim Surat Lewat Aliran Selokan" (gaya kartun). update(f, kamera) menata semuanya sebagai fungsi murni dari frame.
import * as THREE from "three";
import { cloudHD } from "../bridge/paint";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { FPS, shotAt, camAt, V3 } from "./story";
import { LIGHTS } from "./lights";
import { buildSet } from "./set";
import { M } from "../kelapa/set";
import { lam } from "../bridge/build";
import { WY, gridTex, rodBetween } from "../batu/Selokan";
import { stage, Person } from "./people";

const SUN_DEF: V3 = [0.35, 0.8, 0.5]; // langit mendung: cahaya lembut dari atas

const discTex = () => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.13, "rgba(255,250,235,1)"); gr.addColorStop(0.16, "rgba(255,235,200,.55)");
  gr.addColorStop(0.45, "rgba(255,210,150,.18)"); gr.addColorStop(1, "rgba(255,200,130,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private ghost: Actor;
  private fxs: Fx[] = [];
  private sun = new THREE.DirectionalLight("#ffffff", 3);
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh;
  private disc: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private fog = new THREE.Fog("#ffffff", 20, 200);

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.4, 1.9, 1.3), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.disc.frustumCulled = false; this.disc.layers.set(NOINK); this.disc.renderOrder = -0.5;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.disc, this.sun, this.sun.target);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.2, d = 420 + (i % 3) * 40, w = 110 + (i % 4) * 26;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 55 + (i % 4) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    buildSet(R);
    this.makeDyn();
    this.ghost = new Actor(R);
    this.ghost.mat.transparent = true; this.ghost.mat.alphaTest = 0.02; this.ghost.mat.depthWrite = false;
  }


  private boats: THREE.Group[] = []; private letter!: THREE.Mesh; private paper!: THREE.Mesh; private phone!: THREE.Group; private grid!: THREE.Mesh; private flashM!: THREE.Mesh; private hook!: THREE.Mesh;
  private paperM = lam("selPaper", () => ({ color: "#f6f2e6", side: THREE.DoubleSide }));
  private glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.9), side: THREE.DoubleSide });
  private makeDyn() {
    const R = this.root, pm = this.paperM;
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group(), hs = new THREE.Shape(); hs.moveTo(-0.11, 0); hs.lineTo(0.11, 0); hs.lineTo(0.16, 0.07); hs.lineTo(-0.16, 0.07); hs.closePath();
      const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.1, bevelEnabled: false }), pm); hull.position.z = -0.05; hull.castShadow = true;
      const s1 = new THREE.Shape(); s1.moveTo(-0.09, 0.07); s1.lineTo(0.09, 0.07); s1.lineTo(0, 0.2); s1.closePath();
      const sail = new THREE.Mesh(new THREE.ExtrudeGeometry(s1, { depth: 0.012, bevelEnabled: false }), pm); sail.position.z = -0.006;
      g.add(hull, sail); g.scale.setScalar(1.8); g.visible = false; R.add(g); this.boats.push(g);
    }
    this.letter = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.14), pm); this.paper = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), pm);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.01), M.hitam()), scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.138), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.5, 2.0) })); scr.position.z = 0.0055;
    this.phone = new THREE.Group(); this.phone.add(body, scr);
    this.grid = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.138), new THREE.MeshBasicMaterial({ map: gridTex(), toneMapped: false }));
    this.flashM = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 4.5), transparent: true }));
    this.hook = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1, 6), M.kayuTua());
    for (const o of [this.letter, this.paper, this.phone, this.grid, this.flashM, this.hook]) { o.visible = false; R.add(o); }
  }
  private placeDyn(t: number, out: any) {
    this.boats.forEach((b, i) => {
      const o = out.boats[i]; b.visible = !!o; if (!o) return;
      const y0 = o.y ?? WY + 0.02, bob = y0 < 0.05 ? 0.012 * Math.sin(t * 2.1 + i * 1.7) : 0;
      b.position.set(o.x, y0 + bob, o.z); b.rotation.set(0.05 * Math.sin(t * 1.7 + i), o.rot ?? 0, 0.06 * Math.sin(t * 2.3 + i));
      const m = o.glow ? this.glowM : this.paperM; b.children.forEach((c) => ((c as THREE.Mesh).material = m));
    });
    for (const o of [this.letter, this.paper, this.phone, this.grid, this.flashM, this.hook]) o.visible = false;
    const ss = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    for (const p of out.props as any[]) {
      if (p.kind === "letter") { this.letter.visible = true; this.letter.position.set(...(p.at as [number, number, number])); this.letter.rotation.set(-0.35, 0, 0); this.letter.scale.set(0.3 + 0.7 * (p.k ?? 1), 1, 1); }
      if (p.kind === "paper") { const k = p.k ?? 0; this.paper.visible = true; this.paper.position.set(...(p.at as [number, number, number])); this.paper.rotation.set(-0.7, 0, 0.4 * k); this.paper.scale.set(1 - 0.35 * ss(0.3, 0.6, k), 1 - 0.5 * ss(0.6, 0.9, k), 1); }
      if (p.kind === "phone") { this.phone.visible = true; this.phone.position.set(...(p.at as [number, number, number])); this.phone.rotation.set(-0.2, 0, 0.1); }
      if (p.kind === "phonegrid") { this.grid.visible = true; this.grid.position.set(...(p.at as [number, number, number])); this.grid.rotation.set(-0.35, 0, 0); this.grid.scale.setScalar(2.6); }
      if (p.kind === "flash") { this.flashM.visible = true; this.flashM.position.set(...(p.at as [number, number, number])); this.flashM.scale.setScalar(0.3 + 0.9 * (p.k ?? 1)); (this.flashM.material as THREE.MeshBasicMaterial).opacity = 0.9 * (p.k ?? 1); }
      if (p.kind === "hook" && p.to) { this.hook.visible = true; rodBetween(this.hook, p.at, p.to); }
    }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, { s } = shotAt(t), L = LIGHTS[s.light], c = camAt(t);
    cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.l);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.l), dist = cam.position.distanceTo(focus);
    // ---- cahaya ----
    const dir = new THREE.Vector3(...(s.sun ?? SUN_DEF)).normalize();
    const Rr = THREE.MathUtils.clamp(dist * 1.1 + 5, 7, 22);
    this.sun.position.copy(focus).addScaledVector(dir, 60); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 130; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.018;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...L.bounce); TONE.uSat.value = L.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    L.sky.forEach((h, i) => untone(h, su["c" + i].value));
    const e = L.e.map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.disc.visible = !!s.disc;
    if (s.disc) {
      // matahari terlihat sedikit di atas bukit, searah cahaya
      const flatDir = new THREE.Vector3(dir.x, 0.12, dir.z).normalize();
      this.disc.position.copy(cam.position).addScaledVector(flatDir, 600); this.disc.scale.setScalar(260);
      (this.disc.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.7);
    }
    const clouds = cloudsFor(s.light, L.cloud);
    this.clouds.forEach((m, i) => {
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      const mat = m.material as THREE.MeshBasicMaterial; mat.map = clouds[i % 4];
    });
    // ---- tokoh + efek ----
    const st = stage(t, c);
    const place = (a: Actor, p: Person) => {
      const [w, h, k] = p.size!;
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y + 0.02, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -1 : 1, 1, 1);
    };
    const used: Actor[] = [];
    st.places.forEach((p, i) => { const a = this.actor(i); place(a, p); a.mesh.castShadow = true; used.push(a); });
    for (let i = st.places.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    this.ghost.mesh.visible = false;
    if (st.ghost) { place(this.ghost, st.ghost); this.ghost.mesh.renderOrder = 2; this.ghost.mat.opacity = st.ghost.alpha ?? 1; used.push(this.ghost); }
    const fused: Fx[] = [];
    st.fx.forEach((p, i) => {
      const x = this.fx(i);
      x.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      x.use(!!p.soft); x.mesh.visible = true; x.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) x.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { x.mesh.quaternion.copy(cam.quaternion); x.mesh.rotateZ(p.rot ?? 0); }
      x.mesh.scale.set(p.w, p.h, 1);
      fused.push(x);
    });
    for (let i = st.fx.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.placeDyn(t, (st as any).out);
    const wm = (M.air() as any).map as THREE.Texture | null; if (wm) { wm.wrapS = wm.wrapT = THREE.RepeatWrapping; wm.offset.x = -t * 0.03; }
    this.pool.flush();
    for (const a of used) a.bind();
    for (const x of fused) x.bind();
    return focus;
  }
}

const cloudCache = new Map<string, THREE.Texture[]>();
const cloudsFor = (key: string, pal: { lit: string; mid: string; shade: string }) => {
  let l = cloudCache.get(key);
  if (!l) { l = [0, 1, 2, 3].map((k) => cloudHD(k, pal)); cloudCache.set(key, l); }
  return l;
};
