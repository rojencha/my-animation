// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, fxShadow, fxContact } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, easeOut, camAt, MAYA_AT, ALEX_AT, ALEX_STAND, HEADS, EASEL, BOARD, SIT_Z } from "./story";
import { fxCloud, fxEasel, fxFolders, fxHugBubble, fxReport, fxHardHat, fxDict, fxReceipt, fxBoard } from "./fxhug";
import { useCtx, reseed, figure, Preset } from "./inkpill/cast2d";
import { MAYA, MAYA_DRY, ALEX, ALEX_FIX, ALEX_LAPTOP, ALEX_ASK } from "./inkpill/casts/hug";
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
  scale?: number; mirror?: boolean; yaw?: number; pitch?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; face?: number };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: string = "day";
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

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<string, [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.35, 0.37, 0.5], lab: [0.3, 0.32, 0.4], room: [0.3, 0.3, 0.38], dawn: [0.3, 0.27, 0.38], obs: [0.3, 0.3, 0.4], rain: [0.34, 0.36, 0.44] };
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
  const cc = hexOf(CONTACT[LNAME] ?? CONTACT.day, k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

const toward = (cam: CamInfo, x: number, y: number, z: number, d: number): V3 => {
  const dx = cam.pos.x - x, dz = cam.pos.z - z, l = Math.hypot(dx, dz) || 1;
  return [x + (dx / l) * d, y, z + (dz / l) * d];
};
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, rot, soft });
/** a pop-in scale: 0 before t0, overshoots to 1 over ~6 frames */
const pop = (t: number, t0: number) => { const u = (t - t0) * FPS / 6; return u <= 0 ? 0 : u >= 1 ? 1 : 1.25 * Math.sin(u * Math.PI * 0.62) / Math.sin(Math.PI * 0.62); };
/** pop in at f0, shrink away over 5 f from f1 */
const popOut = (f: number, f0: number, f1: number) => (f >= f1 ? Math.max(0, 1 - (f - f1) / 5) : pop(f / FPS, f0 / FPS));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** a point beside a head (screen right of the lens by r metres, up by h) */
const beside = (cam: CamInfo, at: V3, r: number, h: number, d = 0.2): V3 => toward(cam, at[0] + cam.right.x * r, at[1] + h, at[2] + cam.right.z * r, d);
const insert = (out: Stage, id: number, f: number, key: string, cw: number, ch: number, draw: (p: Pen) => void, scale = 1) => {
  const c = camAt(id, f), d = 0.32;
  const fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], n = Math.hypot(fw[0], fw[1], fw[2]) || 1;
  const h = 2 * Math.tan((c.fov * Math.PI) / 360) * d * scale;
  fxAt(out, key, cw, ch, draw, [c.pos[0] + (fw[0] / n) * d, c.pos[1] + (fw[1] / n) * d, c.pos[2] + (fw[2] / n) * d], h * (cw / ch) * (ch > cw ? 1 : 1), h, 0, false);
};

const creature = (out: Stage, cam: CamInfo, key: string, draw: (p: Pen) => void, at: V3, sc = 1, shadow = true) => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.0, at[2])) / sc, [w, h, k] = tier(d);
  out.places.push({ key, draw, x: at[0], y: at[1], z: at[2], scale: sc, size: [w, h, k] });
  if (shadow) blob(out, at[0], at[1], at[2], sc * 0.8);
};

// ======================================================================================================
// "First Night": the INK-PILL cast (inkpill/casts/italy.js, one preset per character) as lit cards
// ======================================================================================================
export type Stage = { places: Place[]; fx: FxPlace[] };
const F = (t: number) => t * FPS;
/** INK-PILL head width in card design units (600 x 1000 card, soles at y 975): adults ~1.6 m + headwear */
const WH = 285;
const seedOf2 = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100000; return h + 1; };
type Pre = Preset & { name?: string };
/** one INK-PILL drawing: same random texture every frame (reseed), no painted ground shadow (the world adds its own) */
const ink2d = (p: Pen, o: Pre, W: number, cx = 300, y0 = 975) => { useCtx(p.g); reseed(seedOf2(o.name ?? "x")); figure(cx, y0, W, { ...o, noGround: true }); };
/** cache key: everything that changes the drawing (name, face, blink, facing, seat, pose) */
const okey = (o: Pre, extra = "") => `${o.name}|${o.expr}|${o.blink ? 1 : 0}|${o.dir ?? 1}|${o.sit ?? 0}|${fkey(o.pose ?? {})}|${extra}`;
/** a standing INK-PILL card at `at` (soles), facing the lens, with a contact shadow */
const standI = (out: Stage, cam: CamInfo, o: Pre, at: V3, t: number, i: number, extra = "", sc = 1, shadow = true, W = WH) => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) / sc, [w, h, k] = tier(d);
  const oo = { ...o, blink: lidAt(t, i) >= 1 && o.expr !== "sleep" && o.expr !== "shock" };
  out.places.push({ key: okey(oo, extra + W), draw: (p) => ink2d(p, oo, W), x: at[0], y: at[1], z: at[2], scale: sc, size: [w, h, k] });
  if (shadow) blob(out, at[0], at[1], at[2], sc * 0.85);
};
// ======================================================================================================
// "Hug, Not a Spreadsheet": the INK-PILL cast (inkpill/casts/hug.js) staged per shot
// ======================================================================================================
type P2 = [number, [number, number], [number, number]];
const withArms = (o: Pre, arms: [P2, P2], extra: Record<string, unknown> = {}): Pre => ({ ...o, ...extra, pose: { ...o.pose, ...(extra.pose as object ?? {}), arms } });
const LAP: [P2, P2] = [[-1, [-0.16, 0.2], [0.02, 0.36]], [1, [0.16, 0.2], [-0.02, 0.36]]];
/** Maya sits on the screen right of Alex (cameras look +z, so screen right is -x): she faces left (dir -1), he faces right */
const M = (o: Pre, extra: Record<string, unknown> = {}): Pre => ({ ...o, dir: -1, ...extra });
const A = (o: Pre, extra: Record<string, unknown> = {}): Pre => ({ ...o, dir: 1, ...extra });
const MAYA_SLUMP = M(withArms(MAYA, LAP), { name: "MAYA_SLUMP", expr: "tired", pose: { lean: -4, step: 0.05, tilt: -7, arms: LAP } });
const MAYA_DRY_S = M(MAYA_DRY, { pose: { ...MAYA_DRY.pose, tilt: 4 } });
const MAYA_HUG = M(withArms(MAYA, [[-1, [-0.2, 0.06], [-0.36, -0.02]], LAP[1]]), { name: "MAYA_HUG", expr: "laugh", pose: { lean: 8, step: 0.05, tilt: 10, arms: [[-1, [-0.2, 0.06], [-0.36, -0.02]], LAP[1]] } });
const ALEX_UP = A(ALEX, { expr: "laugh" });
const ALEX_SEAT = A(withArms(ALEX, LAP), { name: "ALEX_SEAT", expr: "neutral" });
const ALEX_HUG = A(withArms(ALEX, [LAP[0], [1, [0.2, 0.06], [0.36, -0.02]]]), { name: "ALEX_HUG", expr: "laugh", pose: { lean: 8, step: 0.05, tilt: 10, arms: [LAP[0], [1, [0.2, 0.06], [0.36, -0.02]]] } });

/** a seated card: the whole figure (o.sit = hip height 0.85 W ~ 0.52 m), soles on the floor just in front of the sofa,
 *  so the hips rest on the cushion line and the shins reach the floor (nothing is clipped or sunk into the seat) */
const sitI = (out: Stage, cam: CamInfo, o: Pre, at: V3, t: number, i: number, extra = "", W = WH) => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.0, at[2])), [w, h, k] = tier(d);
  const oo = { ...o, sit: o.sit ?? 0.85, blink: lidAt(t, i) >= 1 && o.expr !== "sleep" && o.expr !== "shock" };
  out.places.push({ key: okey(oo, "sit" + extra + W), draw: (p) => ink2d(p, oo, W), x: at[0], y: at[1], z: at[2], size: [w, h, k] });
  blob(out, at[0], at[1], at[2], 0.75);
};

/** a card at a screen position (sx, sy in -1..1, y up) d metres down the lens axis, `hf` of the frame height tall */
const screenAt = (id: number, f: number, sx: number, sy: number, d: number) => {
  const c = camAt(id, f), fw = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]).normalize();
  const rt = fw.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
  const hh = d * Math.tan((c.fov * Math.PI) / 360), hw = hh * (9 / 16);
  const p = new THREE.Vector3(...c.pos).addScaledVector(fw, d).addScaledVector(rt, sx * hw).addScaledVector(up, sy * hh);
  return { at: [p.x, p.y, p.z] as V3, H: 2 * hh };
};
const card = (out: Stage, id: number, f: number, key: string, cw: number, ch: number, draw: (p: Pen) => void, sx: number, sy: number, d: number, hf: number, k = 1, rot = 0, soft = false) => {
  if (k <= 0.001) return;
  const { at, H } = screenAt(id, f, sx, sy, d), h = H * hf * k;
  fxAt(out, key, cw, ch, draw, at, h * (cw / ch), h, rot, soft);
};
const dist = (id: number, f: number, p: V3) => { const c = camAt(id, f); return Math.hypot(p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]); };
const above = (head: V3, h: number): V3 => [head[0], head[1] + h, head[2] - 0.05];

/** a prop standing in the room: a fixed yaw (it does not turn with the camera), `at` = its foot on the floor */
const prop = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, face: number, foot = 0) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1] + h / 2 - foot * h, z: at[2], w, h, face });
/** the yaw that turns a prop at `at` toward the camera position `from` (cards face +z unrotated) */
const yawTo = (from: V3, at: V3) => Math.atan2(from[0] - at[0], from[2] - at[2]);
/** a point `up` metres over a head, nudged `dx` metres to screen right and `toCam` toward the lens */
const overHead = (cam: CamInfo, head: V3, up: number, dx = 0, toCam = 0.12): V3 => toward(cam, head[0] + cam.right.x * dx, head[1] + up, head[2] + cam.right.z * dx, toCam);
const cloud = (out: Stage, cam: CamInfo, f: number, at: V3, k: number, rain = 1) => {
  if (k <= 0.01) return; const ph = q((f % 24) / 24, 24);
  fxAt(out, `cloud${ph}${q(rain, 4)}`, 520, 460, (p) => fxCloud(p, ph, rain), at, 0.5 * k, 0.44 * k);
};
/** the chalkboard menu: chalked up item by item in shot 9, the pick circled at 1062; blank menu before */
const board = (out: Stage, f: number) => {
  const w = clamp01((f - 973) / 10) + clamp01((f - 995) / 10) + clamp01((f - 1030) / 12), pk = clamp01((f - 1062) / 12);
  prop(out, `board${q(w, 12)}${q(pk, 12)}`, 760, 600, (p) => fxBoard(p, w, pk), [BOARD[0], BOARD[1] - 0.3, BOARD[2]], 0.7, 0.553, Math.PI);
};

const apt = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const D = (p: V3) => dist(id, f, p) * 0.8;
  board(out, f);
  // ---- 1-4: Maya slumped on the sofa, Alex up by the arm, full of solutions ----
  if (id <= 4) {
    if (id !== 2 && id !== 4) sitI(out, cam, MAYA_SLUMP, MAYA_AT, t, 1);
    const alex = id === 1 ? (f < 80 ? A(ALEX, { expr: "neutral" }) : ALEX_UP) : A(ALEX_FIX, { expr: "laugh" });
    if (id !== 3) standI(out, cam, alex, ALEX_STAND, t, 2, `s${id}`);
  }
  // 1: "the worst day": a raincloud over her head
  if (id === 1 && f >= 36) cloud(out, cam, f, overHead(cam, HEADS.maya, 0.62), pop(t, 36 / FPS));
  // 2 / 4: his flip-chart easel on the floor beside him: the business plan, then three sticky notes
  if (id === 2 || id === 4) {
    const face = yawTo([301.35, D0, -2.6], EASEL);
    if (id === 2) { const k = clamp01((f - 97) / 5), u = clamp01((f - 103) / 24); if (k > 0) { prop(out, `easelP${q(u, 24)}`, 640, 1500, (p) => fxEasel(p, "plan", u), [EASEL[0] + (1 - easeOut(k)) * -0.9, EASEL[1], EASEL[2]], 0.79, 1.85, face, 0.008); blob(out, EASEL[0], D0, EASEL[2], 0.9); } }
    else { const n = [212, 248, 281].map((f0) => q(pop(t, f0 / FPS), 8)); prop(out, `easelF${n.join(",")}`, 640, 1500, (p) => fxEasel(p, "fix", 1, n), EASEL, 0.79, 1.85, face, 0.008); blob(out, EASEL[0], D0, EASEL[2], 0.9); }
  }
  // 3: "dumped another project on me": the folders drop into her lap (kick on landing, 157)
  if (id === 3 && f >= 147) {
    const u = clamp01((f - 147) / 10), y = D0 + 0.66 + (1 - u * u) * 1.3;
    fxAt(out, "folders", 600, 520, (p) => fxFolders(p), toward(cam, MAYA_AT[0], y, SIT_Z, 0.24), 0.5, 0.433, (1 - u) * 0.25);
  }
  // ---- 5: Maya, deadpan: what she wanted (thought bubble) vs what she got (his report, handed in from screen left) ----
  if (id === 5) {
    sitI(out, cam, { ...MAYA_DRY_S, expr: f < 392 ? "cool" : "smug" }, MAYA_AT, t, 1);
    if (f >= 333) { const k = popOut(f, 333, 394); fxAt(out, `hugb${q(k, 8)}`, 640, 560, (p) => fxHugBubble(p), overHead(cam, HEADS.maya, 0.5, 0.12), 0.5 * k, 0.49 * k); }
    if (f >= 382) { const u = easeOut(clamp01((f - 382) / 8)); card(out, 5, f, `report`, 760, 620, (p) => fxReport(p), -1.7 + 1.22 * u, -0.06, D(HEADS.maya), 0.26, 1, 0.04 * (1 - u)); }
  }
  // ---- 6-9: both on the sofa ----
  if (id >= 6 && id <= 9) {
    const me = id === 6 ? (f >= 538 ? "sad" : "tired") : id === 9 ? (f >= 1062 ? "laugh" : f >= 950 ? "neutral" : "tired") : "neutral";
    sitI(out, cam, id === 9 ? { ...MAYA_SLUMP, expr: me, pose: { ...MAYA_SLUMP.pose, lean: f >= 1062 ? 4 : -2, tilt: f >= 1062 ? 6 : -5 } } : { ...MAYA_SLUMP, expr: me }, MAYA_AT, t, 1, `m${id}`);
    const al = id === 9 ? (f < 932 ? A(ALEX_LAPTOP) : A(ALEX_ASK, { expr: f >= 1062 ? "laugh" : "neutral" })) : id === 6 ? { ...ALEX_SEAT, expr: f >= 470 && f < 520 ? "laugh" : "neutral" } : ALEX_SEAT;
    sitI(out, cam, al, ALEX_AT, t, 2, `a${id}`);
  }
  if (id === 6) {
    // "solving the problem": a hard hat drops onto Alex; "how she felt": her raincloud is back
    if (f >= 474) { const u = clamp01((f - 474) / 5), bob = f >= 479 && f < 485 ? 0.025 * Math.sin(((f - 479) / 6) * Math.PI) : 0; fxAt(out, "hardhat", 520, 360, (p) => fxHardHat(p), overHead(cam, HEADS.alex, HAT_UP + (1 - u * u) * 0.7 - bob, 0, 0.16), 0.8, 0.554, -0.06); }
    if (f >= 538) cloud(out, cam, f, overHead(cam, HEADS.maya, 0.5), pop(t, 538 / FPS));
  }
  // 7: the dictionary page (insert), highlighted word by word
  if (id === 7) {
    const k = pop(t, 577 / FPS), h1 = clamp01((f - 600) / 9), h2 = clamp01((f - 633) / 9), h3 = clamp01((f - 662) / 9), hw = clamp01((f - 683) / 30);
    card(out, 7, f, `dict${q(k, 8)}${q(h1, 9)}${q(h2, 9)}${q(h3, 9)}${q(hw, 15)}`, 900, 1100, (p) => fxDict(p, h1, h2, h3, hw), 0, 0.29, 0.32, 0.6, k, -0.02);
  }
  // 8: the receipt (insert): the order, the substitution, Maya's pen, one star
  if (id === 8) {
    const u = easeOut(clamp01((f - 760) / 9)), s1 = clamp01((f - 764) / 6), s2 = clamp01((f - 838) / 6), pen = clamp01((f - 848) / 20), st = f >= 871 ? 1 : 0;
    card(out, 8, f, `rcpt${q(s1, 6)}${q(s2, 6)}${q(pen, 20)}${st}`, 560, 1160, (p) => fxReceipt(p, s1, s2, pen, st), 0.02, 0.33 + (1 - u) * 1.3, 0.32, 0.62, 1, 0.025);
  }
  // ---- 10: the hug; the last of the cloud evaporates ----
  if (id === 10) {
    sitI(out, cam, MAYA_HUG, [MAYA_AT[0] + 0.07, MAYA_AT[1], MAYA_AT[2]], t, 1, "hug");
    sitI(out, cam, ALEX_HUG, [ALEX_AT[0] - 0.07, ALEX_AT[1], ALEX_AT[2] + 0.01], t, 2, "hug");
    if (f < 1104) { const k = 1 - clamp01((f - 1070) / 34); cloud(out, cam, f, overHead(cam, HEADS.maya, 0.62 + (1 - k) * 0.2, 0.07), k * (0.7 + 0.3 * k), clamp01(1 - (f - 1068) / 12)); }
  }
};
/** hard-hat card centre over the seated head centre (tuned on stills) */
const HAT_UP = 0.3;

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  apt(id, f, t, out, cam);
  void viewOf; void beside; void insert; void creature; void light2D; void hh; void seedOf; void easeOut; void SU_SWING;
  return out;
};
export { FPS, D0 };
