// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, townsfolk, KID, fxNote, fxBurst, fxPuff, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts, Prop } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, BridgeState, HAROLD, MIC, MIC_H, NEPHEW, STUDIO, PARTY, NEIGHBOUR, LINEUP, DIAGRAM } from "./story";
import { fxSquiggle, fxMic, fxHeadphones, fxLamp, fxQuestion, fxHeart, fxDots, fxChat, fxBass, fxAir, fxDiagram } from "./fxvoice";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- the cast of "Why Your Recorded Voice Sounds Wrong" ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const F = (t: number) => t * FPS;
/** Harold: stout, moustache, a red coat with brass buttons and no hat (so he never reads as one of the crowd) */
export const HAROLD_O: Outfit = { jacket: "#b4473a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#6b4a2e", moustache: "#6b4a2e", build: "stout", buttons: "#e8c45a", skin: "#f5c9a0" };
const ENGINEER_O: Outfit = { jacket: "#2f5f6a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a201a", skin: "#c99067" };
const FRONT = { side: false, mirror: false };

/** a card placed a little toward the lens from (x, y, z), so it sits in front of the character it belongs to */
const toward = (cam: CamInfo, x: number, y: number, z: number, d: number): V3 => {
  const dx = cam.pos.x - x, dz = cam.pos.z - z, l = Math.hypot(dx, dz) || 1;
  return [x + (dx / l) * d, y, z + (dz / l) * d];
};
/** the raised right hand of a front card standing at (x, y, z) (phone height), in world space */
const handAt = (cam: CamInfo, x: number, y: number, z: number, sc = 1): V3 =>
  toward(cam, x + cam.right.x * 0.42 * sc, y + 1.22 * sc, z + cam.right.z * 0.42 * sc, 0.12);
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, rot, soft });
/** a pop-in scale: 0 before t0, overshoots to 1 over ~6 frames */
const pop = (t: number, t0: number) => { const u = (t - t0) * FPS / 6; return u <= 0 ? 0 : u >= 1 ? 1 : 1.25 * Math.sin(u * Math.PI * 0.62) / Math.sin(Math.PI * 0.62); };

// ---- Harold ----
type HPose = { expr: Expr; prop?: Prop; wave?: number; headTilt?: number };
const haroldPose = (id: number, f: number, t: number): HPose => {
  const sway = q(Math.sin(t * 5.2), 30); // the singing arm
  switch (id) {
    case 1: case 2: return { expr: "sing", wave: sway };
    case 3: return { expr: "sing", wave: sway };
    case 4: return { expr: f < 412 ? "sing" : "shock" };
    case 5: return { expr: f < 552 ? "stern" : "shock", prop: "bigphone" };
    case 6: return { expr: f < 630 ? "sing" : "shock", wave: f < 630 ? sway : undefined };
    case 8: return { expr: f < 844 ? "nervous" : "shock", prop: "phone" };
    case 9: return { expr: "stern" };
    case 10: return { expr: "pained" };
    case 11: return { expr: f < 1050 ? "neutral" : "sing", wave: f < 1050 ? undefined : sway };
    case 13: return { expr: f < 1440 ? "sing" : "grin", wave: sway };
    case 14: return { expr: "sing" };
    case 15: return { expr: "cringe", prop: "phone" };
    case 18: return { expr: f < 2022 ? "sing" : "smug", wave: f < 2022 ? sway : undefined };
    default: return { expr: "neutral" };
  }
};
const harold = (cam: CamInfo, id: number, f: number, t: number, out: Stage, at: V3 = HAROLD, override?: Partial<HPose>) => {
  const hp = { ...haroldPose(id, f, t), ...override };
  const fo: FrontOpts = { mode: "stand", expr: hp.expr, prop: hp.prop ?? null, wave: hp.wave, headTilt: hp.headTilt, blink: hp.expr === "sing" ? 0 : lidAt(t, 1) };
  out.places.push(person(cam, { i: 1, o: HAROLD_O, okey: "harold" }, at[0], at[1], at[2], FRONT, fo, {}, 1.05));
  blob(out, at[0], at[1], at[2], 1.1);
  // big rich notes while he sings (shots 1-2, 6, 11, 13, 18)
  if (hp.expr === "sing" && id !== 3 && id !== 14) notes(out, cam, at, t, 1.0);
  if (hp.prop === "phone" || hp.prop === "bigphone") return handAt(cam, at[0], at[1], at[2], 1.05);
  return null;
};
/** notes drifting up beside a singer's head */
const notes = (out: Stage, cam: CamInfo, at: V3, t: number, s: number) => {
  for (let n = 0; n < 4; n++) {
    const age = ((t + n * 0.45) % 1.8) / 1.8, k = Math.min(1, age * 7) * (age > 0.8 ? (1 - age) / 0.2 : 1);
    if (k <= 0.02) continue;
    const side = (n % 2 ? 1 : -1) * (0.35 + 0.35 * age);
    out.fx.push({ key: `note${n % 2}`, cw: 220, ch: 260, draw: (p) => fxNote(p, n % 2, "#5b2a86"), x: at[0] + cam.right.x * side, y: at[1] + 1.85 * s + 0.9 * age, z: at[2] + cam.right.z * side + 0.05,
      w: 0.24 * k * s, h: 0.28 * k * s, rot: 0.3 * Math.sin(age * 6 + n) });
  }
};
/** the recorded voice coming out of a phone / mic: a thin wobbly line drifting up and away */
const squeak = (out: Stage, cam: CamInfo, at: V3, t: number, t0: number, s = 1) => {
  if (t < t0) return;
  const age = t - t0;
  for (let n = 0; n < 2; n++) {
    const u = ((age * 0.8 + n * 0.5) % 1), k = Math.min(1, u * 6) * (u > 0.75 ? (1 - u) / 0.25 : 1);
    if (k <= 0.02) continue;
    fxAt(out, `squig${q(u, 15)}`, 400, 200, (p) => fxSquiggle(p, q(u, 15)), [at[0] + cam.right.x * (0.18 + 0.4 * u) * s, at[1] + (0.1 + 0.45 * u) * s, at[2] + cam.right.z * (0.18 + 0.4 * u) * s], 0.5 * k * s, 0.25 * k * s, 0.15);
  }
};

// ---- the town square crowd ----
const SQUARE: [number, number][] = [[-14.0, -33.6], [-12.9, -32.5], [-12.0, -33.9], [-14.5, -31.9], [-11.6, -31.6], [-13.2, -30.9],
  [-6.2, -33.9], [-5.3, -32.6], [-6.0, -31.4], [-4.6, -34.1], [-6.9, -34.7], [-4.2, -33.0]];
const crowd = (cam: CamInfo, id: number, f: number, t: number, out: Stage) => {
  SQUARE.forEach(([x, z], i) => {
    const o = FOLK[i % 6];
    let expr: Expr = (["smile", "smile_closed", "grin", "smile"] as Expr[])[i % 4], nod = 0;
    if (id === 4 && f >= 412) expr = i % 3 === 0 ? "laugh" : "grin";
    if (id === 5 || id === 6) expr = i % 2 ? "grin" : "smile";
    if (id === 8) { expr = f < 844 ? "neutral" : "smile_closed"; if (f >= 844) nod = 0.035 * Math.max(0, Math.sin((t - 844 / FPS) * 9 + i)); }
    if (id === 18) expr = i % 3 === 0 ? "laugh" : "grin";
    const cheer = id === 18 || id === 2;
    const fo: FrontOpts = { mode: "stand", expr, wave: cheer && i % 3 === 1 ? q(Math.sin(t * 8 + i * 1.3), 30) : undefined, blink: lidAt(t, i + 40), headTilt: nod * 300 };
    out.places.push(person(cam, { i: i + 200, o, okey: `f${i % 6}` }, x, D0, z, FRONT, fo, {}));
    blob(out, x, D0, z);
  });
};
const nephew = (cam: CamInfo, id: number, f: number, t: number, out: Stage, phone: boolean) => {
  const expr: Expr = id === 4 && f >= 412 ? "laugh" : id === 3 && f >= 343 ? "grin" : "smile";
  const fo: FrontOpts = { mode: "stand", expr, prop: phone ? "phone" : null, blink: lidAt(t, 7) };
  out.places.push(person(cam, { i: 7, o: KID, okey: "kid" }, NEPHEW[0], D0, NEPHEW[2], FRONT, fo, {}, 0.72));
  blob(out, NEPHEW[0], D0, NEPHEW[2], 0.72);
  return handAt(cam, NEPHEW[0], D0, NEPHEW[2], 0.72);
};
const mic = (out: Stage, cam: CamInfo) => {
  const [x, y, z] = toward(cam, MIC[0], MIC[1], MIC[2], 0);
  fxAt(out, "mic", 300, 1000, fxMic, [x, y + MIC_H / 2, z], MIC_H * 0.3, MIC_H);
};
/** the head diagram above Harold: air / bone reveal, boost, phase */
const diagram = (out: Stage, f: number, t: number, id: number) => {
  const air = id === 11 ? clamp01((f - 1091) / 50) : 1;
  const bone = id === 11 ? clamp01((f - 1159) / 40) : 1;
  const boost = id === 13 ? clamp01((f - 1436) / 12) : 0;
  const ph = q((t * 0.9) % 1, 24), s = id === 11 ? pop(t, 1050 / FPS) : 1;
  if (s <= 0.01) return;
  fxAt(out, `diag|${q(air, 24)}|${q(bone, 24)}|${q(boost, 12)}|${ph}`, 1000, 1000, (p) => fxDiagram(p, q(air, 24), q(bone, 24), q(boost, 12), ph), DIAGRAM, 1.55 * s, 1.55 * s);
};

// ---- the studio ----
const CHOIR: [number, number][] = [[12.6, -35.2], [13.3, -34.6], [15.1, -34.7], [15.8, -35.2], [12.4, -33.9], [15.6, -33.8], [16.4, -34.3]];
const studio = (cam: CamInfo, f: number, t: number, out: Stage) => {
  CHOIR.forEach(([x, z], i) => {
    const fo: FrontOpts = { mode: "stand", expr: f < 761 ? (i % 2 ? "sing" : "smile_closed") : "neutral", blink: lidAt(t, i + 60) };
    out.places.push(person(cam, { i: i + 300, o: FOLK[(i + 2) % 6], okey: `f${(i + 2) % 6}` }, x, D0, z, FRONT, fo, {}));
    blob(out, x, D0, z);
  });
  harold(cam, 7, f, t, out, [13.9, D0, -33.3], { expr: f < 761 ? "smile_closed" : "nervous" });
  const [ex, ey, ez] = STUDIO;
  const fo: FrontOpts = { mode: "stand", expr: f < 755 ? "neutral" : "smile", blink: lidAt(t, 9) };
  out.places.push(person(cam, { i: 9, o: ENGINEER_O, okey: "eng" }, ex, ey, ez, FRONT, fo, {}));
  blob(out, ex, ey, ez);
  fxAt(out, "phones", 400, 300, fxHeadphones, toward(cam, ex, ey + 1.47, ez, 0.06), 0.66, 0.5);
  fxAt(out, `lamp|${f % 30 < 22}`, 200, 200, (p) => fxLamp(p, true), [ex - 1.3, ey + 3.0, -36.3], 0.42, 0.42);
  const s = pop(t, 761 / FPS);
  if (s > 0) fxAt(out, "dots", 360, 260, fxDots, toward(cam, ex + 0.3, ey + 1.9, ez, 0.1), 0.42 * s, 0.3 * s);
};

// ---- the party next door ----
const party = (cam: CamInfo, f: number, t: number, out: Stage) => {
  const [px, py, pz] = PARTY, gone = clamp01((f - 1276) / 14);
  // chatter bubbles at the windows shrink away on "disappears"; notes and bass keep coming
  for (let i = 0; i < 5; i++) {
    const s = (1 - gone) * (0.85 + 0.15 * Math.sin(t * 6 + i));
    if (s > 0.02) fxAt(out, `chat${i % 3}`, 300, 220, (p) => fxChat(p, i), [px + 0.6 + i * 0.85, py + 2.4 + (i % 2) * 2.6, pz + 0.4], 0.75 * s, 0.55 * s, 0.1 * Math.sin(i));
  }
  for (let n = 0; n < 5; n++) {
    const age = ((t + n * 0.37) % 1.85) / 1.85, k = Math.min(1, age * 6) * (age > 0.8 ? (1 - age) / 0.2 : 1);
    if (k > 0.02) out.fx.push({ key: `pnote${n % 2}`, cw: 220, ch: 260, draw: (p) => fxNote(p, n % 2, "#7a2a86"), x: px + 0.8 + n * 0.8, y: py + 3 + 2.2 * age, z: pz + 0.5, w: 0.4 * k, h: 0.46 * k });
  }
  // the bass: rings through the shared wall, growing on "the bass comes right through"
  const big = clamp01((f - 1306) / 10), ph = q((t * 1.3) % 1, 24);
  fxAt(out, `bass${ph}`, 600, 600, (p) => fxBass(p, ph), [NEIGHBOUR[0] - 2.2 + 0.8 * big, py + 2.4, pz + 0.3], 2.2 + 2.6 * big, 2.2 + 2.6 * big, 0, true);
  harold(cam, 12, f, t, out, NEIGHBOUR, { expr: f < 1306 ? "smile" : "shock", headTilt: -8 });
};

// ---- the lineup (shots 16-17) ----
const lineup = (cam: CamInfo, id: number, f: number, t: number, out: Stage) => {
  LINEUP.forEach(([x, y, z], i) => {
    let expr: Expr = "neutral";
    if (id === 16 && f >= 1700) expr = i % 2 ? "nervous" : "neutral";
    if (id === 17) expr = f < 1888 ? "smile" : i === 2 ? "smug" : "grin";
    const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, i + 80) };
    out.places.push(person(cam, { i: i + 400, o: FOLK[(i + 3) % 6], okey: `f${(i + 3) % 6}` }, x, y, z, FRONT, fo, {}));
    blob(out, x, y, z);
    fxAt(out, "phones", 400, 300, fxHeadphones, toward(cam, x, y + 1.47, z, 0.06), 0.66, 0.5);
    if (id === 16) {
      const s = pop(t, (1703 + i * 3) / FPS);
      if (s > 0) fxAt(out, "q", 300, 400, fxQuestion, [x, y + 2.35 + 0.04 * Math.sin(t * 4 + i), z + 0.05], 0.36 * s, 0.48 * s, 0.12 * Math.sin(i * 2.1));
    } else {
      const s = pop(t, (1891 + i * 4) / FPS);
      if (s > 0) fxAt(out, "heart", 300, 300, fxHeart, [x, y + 2.3 + 0.05 * Math.sin(t * 5 + i), z + 0.05], 0.42 * s, 0.42 * s);
    }
  });
  // the clip they listen to: a thin line from a phone on a stool in front of them
  squeak(out, cam, [LINEUP[2][0] - 0.3, D0 + 0.9, LINEUP[2][2] + 1.0], t, id === 16 ? 1660 / FPS : 1795 / FPS, 1.2);
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: BridgeState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "square") {
    crowd(cam, id, f, t, out);
    const hand = harold(cam, id, f, t, out);
    const kidPhone = id <= 4 || id === 18;
    const kh = nephew(cam, id, f, t, out, kidPhone);
    if (id === 3) squeak(out, cam, kh, t, 343 / FPS, 0.9);
    if (id === 4) squeak(out, cam, kh, t, 372 / FPS, f < 418 ? 0.6 : 0.9);
    if (hand && id === 5) squeak(out, cam, hand, t, 554 / FPS);
    if (hand && (id === 8 || id === 15)) squeak(out, cam, hand, t, (id === 8 ? 799 : 1566) / FPS);
    if (id === 6 || id === 9 || id === 10 || id === 14) mic(out, cam);
    if (id === 6) squeak(out, cam, [MIC[0], MIC[1] + 1.3, MIC[2] + 0.1], t, 632 / FPS);
    if (id === 9) { // a little gleam on "nothing wrong"
      const u = (t - 903 / FPS) / 0.4;
      if (u >= 0 && u < 1) fxAt(out, `burst${q(u, 30)}`, 500, 500, (p) => fxBurst(p, q(u, 30)), toward(cam, MIC[0] + 0.1, MIC[1] + 1.4, MIC[2], 0.1), 0.5, 0.5);
    }
    if (id === 14) { // air waves into the mic; the bass rings poof on "gone"
      const ph = q((t * 1.4) % 1, 24), m: V3 = toward(cam, MIC[0], MIC[1] + 1.29, MIC[2], 0.15);
      fxAt(out, `air${ph}`, 400, 400, (p) => fxAir(p, ph), [m[0] - cam.right.x * 0.55, m[1], m[2] - cam.right.z * 0.55], 0.6, 0.6, Math.PI);
      const g = (t - 1537 / FPS) / 0.5;
      if (g < 0) fxAt(out, `bass${ph}`, 600, 600, (p) => fxBass(p, ph, 2), [m[0] - cam.right.x * 0.6, m[1] - 0.15, m[2] - cam.right.z * 0.6], 0.9, 0.9, 0, true);
      else if (g < 1) fxAt(out, `puff${q(g, 20)}`, 400, 400, (p) => fxPuff(p, q(g, 20)), [m[0] - cam.right.x * 0.6, m[1] - 0.15, m[2] - cam.right.z * 0.6], 0.8, 0.8);
    }
    if (id === 11 || id === 13) diagram(out, f, t, id);
  }
  if (s.crowd === "studio") studio(cam, f, t, out);
  if (s.crowd === "party") party(cam, f, t, out);
  if (s.crowd === "lineup") lineup(cam, id, f, t, out);
  return out;
};

// kept for the shared world code
export const SIGN_AT: V3 = [2.25, D0, -30.9];
export { FPS };
