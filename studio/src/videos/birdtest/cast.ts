// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, fxShadow, fxContact } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, easeOut, camAt, finchFlyAt, MAYA_SEAT, JAMES_SEAT, MAYA_WIN, MAYA_BID, PERCH, OBSERVER, CRTS, CRT_W, CRT_H, WALK_A, HEADS, SPLIT, JAMES_ALONE, MAYA_ALONE } from "./story";
import { fxClip, fxTitle, fxSign, fxCouples, fxCrt, fxBid, fxStamp, fxCal, fxGauge, fxJar, fxGestures, fxPhone, fxRain, fxHeart, fxNotes } from "./fxbird";
import { useCtx, reseed, figure, Preset } from "./inkpill/cast2d";
import { MAYA, JAMES_TOWARD, JAMES_AWAY, JAMES_AGAINST, OBSERVER as OBS_P, goldfinch } from "./inkpill/casts/birdtest";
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
const okey = (o: Pre, extra = "") => `${o.name}|${o.expr}|${o.blink ? 1 : 0}|${extra}`;
/** a standing INK-PILL card at `at` (soles), facing the lens, with a contact shadow */
const standI = (out: Stage, cam: CamInfo, o: Pre, at: V3, t: number, i: number, extra = "", sc = 1, shadow = true, W = WH) => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) / sc, [w, h, k] = tier(d);
  const oo = { ...o, blink: lidAt(t, i) >= 1 && o.expr !== "sleep" && o.expr !== "shock" };
  out.places.push({ key: okey(oo, extra + W), draw: (p) => ink2d(p, oo, W), x: at[0], y: at[1], z: at[2], scale: sc, size: [w, h, k] });
  if (shadow) blob(out, at[0], at[1], at[2], sc * 0.85);
};
// ======================================================================================================
// "The Bird Test": the INK-PILL cast (inkpill/casts/birdtest.js) staged per shot
// ======================================================================================================
type P2 = [number, [number, number], [number, number]];
const withArms = (o: Pre, arms: [P2, P2], extra: Record<string, unknown> = {}): Pre => ({ ...o, ...extra, pose: { ...o.pose, ...(extra.pose as object ?? {}), arms } });
const REST: [P2, P2] = [[-1, [-0.14, 0.24], [-0.06, 0.46]], [1, [0.14, 0.24], [0.06, 0.46]]];
const LAP: [P2, P2] = [[-1, [-0.16, 0.2], [0.02, 0.34]], [1, [0.16, 0.2], [-0.02, 0.34]]];
/** Maya: relaxed with her mug (left hand), pointing (the bid), hugging the mug (alone) */
const MAYA_SIT: Pre = withArms(MAYA, [MAYA.pose.arms[0], [1, [0.14, 0.24], [0.06, 0.46]]], { name: "MAYA_SIT" });
const MAYA_LOOK: Pre = withArms(MAYA, [MAYA.pose.arms[0], [1, [0.14, 0.24], [0.06, 0.46]]], { name: "MAYA_LOOK", pose: { lean: 0, step: 0.06, tilt: -3 } });
const MAYA_HUG: Pre = withArms(MAYA, [[-1, [-0.16, 0.2], [0.02, 0.3]], [1, [0.16, 0.2], [-0.02, 0.32]]], { name: "MAYA_HUG", pose: { lean: 2, step: 0.04, tilt: 6 } });
const MAYA_LOVE: Pre = withArms(MAYA, [MAYA.pose.arms[0], [1, [0.2, 0.06], [0.34, -0.02]]], { name: "MAYA_LOVE", pose: { lean: 7, step: 0.06, tilt: 9 } });
const MAYA_WALK = (f: number): Pre => withArms(MAYA, [MAYA.pose.arms[0], [1, [0.16, 0.18], [0.3, 0.3]]], { name: "MAYA_WALK", pose: { step: Math.floor(f / 7) % 2 ? 0.18 : -0.04, lean: 4, tilt: 4 } });
/** James: the base look with relaxed arms; the three responses come from the cast sheet */
const JAMES_SIT: Pre = withArms(JAMES_TOWARD, REST, { name: "JAMES_SIT", expr: "neutral" });
const JAMES_LOVE: Pre = withArms(JAMES_TOWARD, [[-1, [-0.2, 0.06], [-0.34, -0.02]], [1, [0.14, 0.24], [0.06, 0.46]]], { name: "JAMES_LOVE", expr: "laugh", pose: { lean: -7, step: 0.06, tilt: -9 } });
const JAMES_LONE: Pre = withArms(JAMES_TOWARD, LAP, { name: "JAMES_LONE", expr: "sad", pose: { lean: 4, step: 0.03, tilt: 5 } });
const JAMES_WALK = (f: number): Pre => withArms(JAMES_TOWARD, [[-1, [-0.16, 0.18], [-0.3, 0.3]], REST[1]], { name: "JAMES_WALK", expr: "laugh", pose: { step: Math.floor(f / 7) % 2 ? -0.04 : 0.18, lean: -4, tilt: -4 } });
const OBS_LEAN: Pre = { ...OBS_P, name: "OBS_LEAN", pose: { ...OBS_P.pose, lean: 9, tilt: -8 } };

/** a seated card: the figure clipped just below the hips, the hips on the seat (the sofa front hides the cut) */
const sitDraw = (o: Pre, W: number) => (p: Pen) => {
  const g = p.g, L = W * (o.legs ?? 1.05);
  g.save(); g.beginPath(); g.rect(0, 0, 600, 975 - L * 0.78); g.clip();
  ink2d(p, o, W);
  g.restore();
};
const sitI = (out: Stage, cam: CamInfo, o: Pre, seat: V3, t: number, i: number, extra = "", W = WH) => {
  const L = W * (o.legs ?? 1.05) * SU, d = cam.pos.distanceTo(tmp.set(seat[0], seat[1] + 0.6, seat[2])), [w, h, k] = tier(d);
  const oo = { ...o, blink: lidAt(t, i) >= 1 && o.expr !== "sleep" && o.expr !== "shock" };
  out.places.push({ key: okey(oo, "sit" + extra + W), draw: sitDraw(oo, W), x: seat[0], y: seat[1] - L + 0.04, z: seat[2], size: [w, h, k] });
};

/** the goldfinch as a small lit card (scale 0.15: the bird is ~16 cm long), perched / singing / flying */
const FINCH_SC = 0.15;
const finchI = (out: Stage, cam: CamInfo, at: V3, o: { fly?: boolean; sing?: boolean; dir?: number }, roll = 0) => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 0.05, at[2])) / FINCH_SC, [w, h, k] = tier(d);
  const key = `finch|${o.fly ? 1 : 0}|${o.sing ? 1 : 0}|${o.dir ?? 1}`;
  out.places.push({ key, draw: (p) => { useCtx(p.g); reseed(31); goldfinch(300, 975, 300, { dir: o.dir ?? 1, fly: o.fly, sing: false }); }, x: at[0], y: at[1], z: at[2], scale: FINCH_SC, size: [w, h, k], roll });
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

/** the couple on the sofa, in the mood of the moment */
const couch = (out: Stage, cam: CamInfo, t: number, mood: "calm" | "love") => {
  if (mood === "love") { sitI(out, cam, { ...MAYA_LOVE, expr: "laugh" }, [MAYA_SEAT[0] + 0.06, MAYA_SEAT[1], MAYA_SEAT[2]], t, 1); sitI(out, cam, JAMES_LOVE, [JAMES_SEAT[0] - 0.06, JAMES_SEAT[1], JAMES_SEAT[2]], t, 2); return; }
  sitI(out, cam, { ...MAYA_SIT, expr: "laugh" }, MAYA_SEAT, t, 1);
  sitI(out, cam, { ...JAMES_SIT, expr: "cool" }, JAMES_SEAT, t, 2);
};

// ---- the observation room (the couple through the mirror, the CRT feeds) ----
const crts = (out: Stage, f: number) => CRTS.forEach((c, i) => {
  const ph = q(((f / 90) + i * 0.31) % 1, 30);
  out.fx.push({ key: `crt${i}|${ph}`, cw: 400, ch: 300, draw: (p) => fxCrt(p, ph, i), x: c[0] - 0.006, y: c[1], z: c[2], w: CRT_W, h: CRT_H, face: -Math.PI / 2 });
});
const obsRoom = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  crts(out, f);
  couch(out, cam, t, "calm");
  if (id === 7) {
    const e = f < 466 ? "cool" : f < 490 ? "shock" : "smug";
    standI(out, cam, { ...(f < 466 ? OBS_P : OBS_LEAN), expr: e }, OBSERVER, t, 3, "", 1, false);
  } else standI(out, cam, { ...OBS_P, expr: id === 1 && f > 70 ? "smug" : "cool" }, OBSERVER, t, 3, "", 1, false);
  if (id === 1 && f >= 18) { const k = popOut(f, 18, 60); card(out, 1, f, `clip${q(k, 8)}`, 720, 900, (p) => fxClip(p, 0), 0.42, 0.55, 2.1, 0.3, k, 0.06); }
};

// ---- the garden ----
const garden = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  if (id === 2) {
    if (f < 103) finchI(out, cam, PERCH, { dir: -1 });
    else {
      // take off and fly straight at the lens, wings beating (a rock of the card every 2 frames)
      finchI(out, cam, finchFlyAt(f), { fly: true, dir: -1 }, (f % 4 < 2 ? 1 : -1) * 0.12);
    }
    return;
  }
  // 9 / 20: the goldfinch sings on the feeder; inside the window, Maya points (9) or the couple sit together (20)
  finchI(out, cam, PERCH, { sing: true, dir: -1 });
  const ph = q((f / 36) % 1, 18);
  if ((id === 9 && f >= 568) || id === 20) fxAt(out, `notes${ph}`, 300, 300, (p) => fxNotes(p, ph), [PERCH[0] - 0.14, PERCH[1] + 0.26, PERCH[2] + 0.05], 0.22, 0.22, 0, true);
  if (id === 9) standI(out, cam, { ...(f < 572 ? MAYA_LOOK : MAYA), expr: f < 572 ? "neutral" : "laugh" }, [MAYA_WIN[0] + 1.0, D0, MAYA_WIN[2] + 0.05], t, 1, "win");
  if (id === 20) couch(out, cam, t, "love");
};

// ---- Seattle ----
const seattle = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  void id;
  const z = -3.5 + 3.0 * clamp01((f - 132) / 100), bob = Math.abs(Math.sin((f / 7) * Math.PI / 2)) * 0.025;
  standI(out, cam, MAYA_WALK(f), [WALK_A[0] - 0.1, D0 + bob, z], t, 1, `w${Math.floor(f / 7) % 2}`);
  standI(out, cam, JAMES_WALK(f), [WALK_A[0] + 0.62, D0 + (0.025 - bob), z - 0.1], t, 2, `w${Math.floor(f / 7) % 2}`);
  if (f >= 138) { const k = popOut(f, 138, 200); card(out, 3, f, `title${q(k, 8)}`, 1000, 260, (p) => fxTitle(p, "SEATTLE", "UNIVERSITY OF WASHINGTON"), 0, 0.55, 3.0, 0.11, k); }
  if (f >= 207) { const k = pop(t, 207 / FPS); card(out, 3, f, `sign${q(k, 8)}`, 800, 360, (p) => fxSign(p), 0, 0.5, 3.0, 0.13, k, -0.04); }
};

// ---- the apartment ----
const apt = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const near = (sx: number, sy: number, hf: number) => ({ sx, sy, hf });
  if (id === 4 || id === 5) couch(out, cam, t, "calm");
  if (id === 5 && f >= 322) { const k = popOut(f, 322, 390), n = clamp01((f - 326) / 30); card(out, 5, f, `couples${q(k, 8)}${q(n, 30)}`, 900, 900, (p) => fxCouples(p, n), 0, 0.6, dist(5, f, HEADS.couch) * 0.8, 0.3, k); }
  if (id === 8) {
    standI(out, cam, { ...MAYA_LOOK, expr: f < 548 ? "neutral" : "laugh" }, MAYA_WIN, t, 1, "w8", 1, true);
    sitI(out, cam, { ...JAMES_SIT, expr: "cool" }, JAMES_SEAT, t, 2);
  }
  if (id === 10) {
    standI(out, cam, { ...MAYA, expr: f < 700 ? "laugh" : "neutral" }, MAYA_BID, t, 1, "bid");
    sitI(out, cam, { ...JAMES_SIT, expr: "cool" }, JAMES_SEAT, t, 2);
    if (f >= 668) { const k = pop(t, 668 / FPS), pulse = f >= 698 ? Math.max(0, Math.sin(((f - 698) / 12) * Math.PI)) : 0; card(out, 10, f, `bid${q(k, 8)}${q(pulse, 8)}`, 640, 520, (p) => fxBid(p, pulse), -0.25, 0.5, dist(10, f, MAYA_BID) * 0.8, 0.2, k); }
  }
  if (id === 11 || id === 12 || id === 13) {
    const o = id === 11 ? (f < 742 ? { ...JAMES_SIT, expr: "neutral" } : JAMES_TOWARD) : id === 12 ? (f < 799 ? { ...JAMES_SIT, expr: "neutral" } : JAMES_AWAY) : (f < 862 ? { ...JAMES_SIT, expr: "neutral" } : JAMES_AGAINST);
    sitI(out, cam, o, JAMES_SEAT, t, 2, `r${id}`);
    sitI(out, cam, { ...MAYA_SIT, expr: id === 13 && f > 890 ? "sad" : id === 11 && f >= 742 ? "laugh" : "neutral" }, MAYA_SEAT, t, 1, `r${id}`);
    const [kind, f0] = id === 11 ? ["toward", 757] as const : id === 12 ? ["away", 805] as const : ["against", 876] as const;
    if (f >= f0) { const k = clamp01((f - f0) / 5); card(out, id, f, `stamp${kind}${q(k, 10)}`, 520, 520, (p) => fxStamp(p, kind, k), 0.5, 0.66, dist(id, f, HEADS.james) * 0.7, 0.17, 1, 0); }
  }
  if (id === 14 && f >= 928) { const k = pop(t, 928 / FPS), u = clamp01((f - 934) / 40); card(out, 14, f, `cal${q(k, 8)}${q(u, 48)}`, 600, 680, (p) => fxCal(p, u), 0, 0.55, dist(14, f, HEADS.couch) * 0.75, 0.28, k); }
  if (id === 15) {
    couch(out, cam, t, "love");
    if (f >= 1050) { const k = pop(t, 1050 / FPS), v = 0.86 * easeOut((f - 1052) / 26); card(out, 15, f, `g86${q(k, 8)}${q(v, 50)}`, 640, 700, (p) => fxGauge(p, v, 0.86, false), 0, 0.62, dist(15, f, HEADS.couch) * 0.75, 0.25, k); }
  }
  if (id === 17) {
    couch(out, cam, t, "love");
    const fill = 0.12 + 0.2 * clamp01((f - 1214) / 8) + 0.2 * clamp01((f - 1276) / 8);
    const drop = f >= 1200 && f < 1214 ? (f - 1200) / 14 : f >= 1262 && f < 1276 ? (f - 1262) / 14 : -1;
    const k = pop(t, 1167 / FPS);
    card(out, 17, f, `jar${q(k, 8)}${q(fill, 40)}${q(drop, 14)}`, 600, 820, (p) => fxJar(p, fill, drop, 0), 0.0, 0.18, 0.32, 0.62, k);
  }
  if (id === 19) {
    couch(out, cam, t, "calm");
    const k = pop(t, 1382 / FPS), cross = clamp01((f - 1394) / 8);
    card(out, 19, f, `gest${q(k, 8)}${q(cross, 10)}`, 800, 600, (p) => fxGestures(p, cross), 0, 0.15, 0.32, 0.42, k);
  }
  if (id === 21) {
    couch(out, cam, t, "love");
    const st = f < 1458 ? 0 : f < 1500 ? 1 : 2, ty = st === 1 && f > 1470 ? q(((f - 1470) / 20) % 1, 3) : 0, k = pop(t, 1453 / FPS);
    card(out, 21, f, `phone${q(k, 8)}${st}${ty}`, 560, 980, (p) => fxPhone(p, st, ty), 0.0, 0.12, 0.32, 0.7, k);
  }
};

// ---- after the split ----
const split = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  sitI(out, cam, JAMES_LONE, JAMES_ALONE, t, 2);
  standI(out, cam, { ...MAYA_HUG, expr: "sad" }, MAYA_ALONE, t, 1, "alone");
  for (const [x0, x1] of [[398.0, 399.5], [400.5, 402.0]] as const) { const ph = q((f / 50) % 1, 25); fxAt(out, `rain${ph}${x0}`, 256, 512, (p) => fxRain(p, ph), [(x0 + x1) / 2, D0 + 1.575, SPLIT.z0 + 0.03], x1 - x0, 1.35, 0, true); out.fx[out.fx.length - 1].face = 0; }
  if (id === 16 && f >= 1118) {
    const k = pop(t, 1118 / FPS); card(out, 16, f, `heartB${q(k, 8)}`, 300, 300, (p) => fxHeart(p, true), 0, 0.72, 0.9, 0.11, k);
    if (f >= 1134) { const k2 = pop(t, 1134 / FPS), v = 0.33 * easeOut((f - 1136) / 14); card(out, 16, f, `g33${q(k2, 8)}${q(v, 50)}`, 640, 700, (p) => fxGauge(p, v, 0.33, true), 0, 0.42, 0.9, 0.26, k2); }
  }
  if (id === 18) {
    const fill = 0.52 * (1 - clamp01((f - 1306) / 52)), crack = clamp01((f - 1352) / 10), k = pop(t, 1301 / FPS);
    card(out, 18, f, `jarD${q(k, 8)}${q(fill, 40)}${q(crack, 10)}`, 600, 820, (p) => fxJar(p, fill, -1, crack), 0, 0.18, 0.32, 0.62, k);
  }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "obs") obsRoom(id, f, t, out, cam);
  if (s.crowd === "garden") garden(id, f, t, out, cam);
  if (s.crowd === "seattle") seattle(id, f, t, out, cam);
  if (s.crowd === "apt") apt(id, f, t, out, cam);
  if (s.crowd === "split") split(id, f, t, out, cam);
  void viewOf; void beside; void insert; void creature; void light2D; void hh; void seedOf;
  return out;
};
export { FPS, D0 };
