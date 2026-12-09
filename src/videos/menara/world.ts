// Satu dunia three.js untuk "Lampu Menara yang Dinyalakan Siang Hari". update(f, kamera) menata semuanya sebagai fungsi murni dari frame.
import * as THREE from "three";
import { cloudHD } from "../bridge/paint";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { FPS, shotAt, camAt, V3, fogK, lampK, beamAngle, boatPos, boatsVisible, BOATS, TOWER, LAMP_Y, lerp } from "./story";
import { LIGHTS } from "./lights";
import { buildSet, LAMP, LAMP_CORE, buatPerahu } from "./set";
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
  private beams: THREE.Mesh[] = [];
  private beamPivot = new THREE.Group();
  private boats: THREE.Group[] = [];
  private tmpC = new THREE.Color();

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
    // sorot lampu menara: dua kerucut tipis berlawanan arah, berputar
    this.beamPivot.position.set(TOWER[0], LAMP_Y, TOWER[2]);
    for (const sgn of [1, -1]) {
      const geo = new THREE.CylinderGeometry(5.5, 0.5, 110, 20, 1, true);
      geo.rotateX(Math.PI / 2); geo.translate(0, 0, 55);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#ffd060", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.layers.set(NOINK); m.scale.z = sgn; m.frustumCulled = false; m.renderOrder = 1;
      this.beams.push(m); this.beamPivot.add(m);
    }
    R.add(this.beamPivot);
    BOATS.forEach((_o, i) => { const bt = buatPerahu(i % 4, (i + 1) % 4); this.boats.push(bt); R.add(bt); });
    this.ghost = new Actor(R);
    this.ghost.mat.transparent = true; this.ghost.mat.alphaTest = 0.02; this.ghost.mat.depthWrite = false;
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
    const su = this.skyMat.uniforms, fk = fogK(t), K = LIGHTS.kabut;
    L.sky.forEach((h, i) => { untone(h, su["c" + i].value); untone(K.sky[i], this.tmpC); su["c" + i].value.lerp(this.tmpC, fk); });
    const e = L.e.map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); untone(K.fog, this.tmpC); this.fog.color.lerp(this.tmpC, fk);
    this.fog.near = lerp(L.fogNear, 2.0, fk); this.fog.far = lerp(L.fogFar, 26, fk);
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
    // ---- lampu menara, sorot, perahu ----
    const lk = lampK(t), day = s.light === "siang" || s.light === "kabut" ? 0.55 : 1;
    LAMP.color.setRGB(lerp(0.5, 3.0, lk), lerp(0.52, 2.5, lk), lerp(0.55, 1.4, lk));
    LAMP_CORE.color.setRGB(lerp(0.6, 4.0, lk), lerp(0.6, 3.6, lk), lerp(0.6, 2.6, lk));
    this.beamPivot.rotation.y = beamAngle(t);
    this.beams.forEach((m) => ((m.material as THREE.MeshBasicMaterial).opacity = (0.14 + 0.24 * fk) * lk));
    this.boats.forEach((bt, i) => {
      const p = boatPos(i, t);
      bt.visible = boatsVisible(t);
      bt.position.set(...p); bt.rotation.set(0.02 * Math.sin(t * 1.1 + i), BOATS[i].yaw, 0.03 * Math.sin(t * 1.4 + i));
    });
    // ---- tokoh + efek ----
    const st = stage(t, c);
    const place = (a: Actor, p: Person) => {
      const [w, h, k] = p.size!;
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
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
