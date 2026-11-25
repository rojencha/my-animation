// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts, Prop, SKIN, standFrame } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, LIE, SIT, HEAD_SIT, CLOCK, MONITOR, SCREEN, SCREEN_W, SCREEN_H, SCI_A, SCI_B, SCAN, SCAN_SCI, VOLS, TREAD_X, TREAD_Z, TREAD_TOP, TED_RM, OLD_RM, DOOR, TED_ST, FUT_ST, RUN0, CAL, ST_A, ST_B } from "./story";
import { clockIcon, fxSpark, fxQuestion } from "./fxalarm";
import { fxPlan, fxCalendar, fxSearch, fxBrains, fxShine } from "./fxmonday";
import type { CalCue } from "./sets";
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
const CONTACT: Record<string, [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.35, 0.37, 0.5], lab: [0.3, 0.32, 0.4], room: [0.3, 0.3, 0.38], dawn: [0.3, 0.27, 0.38] };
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

// ---------------- the cast of "The 'I'll Start Monday' Illusion" ----------------
export type ClockCue = { pos: V3; hh: number; mm: number; alarm: number; ring: number; glow: boolean; scale?: number };
export type Stage = { places: Place[]; fx: FxPlace[]; clock?: ClockCue; pole?: [V3, V3]; cal?: CalCue };
const F = (t: number) => t * FPS;
const HAIR = "#6b3e26";
export const TED_PJ: Outfit = { jacket: "#5fb3a0", pants: "#3f7f74", boots: "#f4f1ea", hat: "hair", hair: HAIR, skin: SKIN };
const TED_DAY: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: HAIR, skin: SKIN };
const TED_GYM: Outfit = { jacket: "#e2453c", pants: "#2c3d6e", boots: "#f4f1ea", hat: "hair", hair: HAIR, headband: "#f3b23a", skin: SKIN };
const TED_OLD: Outfit = { ...TED_PJ, jacket: "#7fa69a", pants: "#55706a", stain: "#b5864e" };
const FUTURE: Outfit = { jacket: "#8a6a9a", pants: "#4a4f5c", boots: "#5a3b2a", hat: "hair", hair: "#d4d4dc", glasses: true, moustache: "#c9c9d2", build: "stout", skin: SKIN };
const SCI_O: Outfit = { jacket: "#f4f4f0", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a201a", glasses: true, skin: "#c99067" };
const SCI_O2: Outfit = { jacket: "#f4f4f0", pants: "#5a4a6a", boots: "#2a201a", hat: "hair", hair: "#c9763a", skin: "#f5c9a0" };
const VOL_O: Outfit[] = [
  { jacket: "#7fbf4a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#a0522d", skin: "#f5c9a0" },
  { jacket: "#f3b23a", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", skin: "#ecd0b6" },
  { jacket: "#7b5ac9", pants: "#3b5b9a", boots: "#4a3426", hat: "hair", hair: "#1f1a18", skin: "#c99067" },
];
const STUDENT: Outfit[] = [
  { jacket: "#2f6fb0", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#e0b04a", skin: "#f5c9a0" },
  { jacket: "#e2453c", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#1f1a18", skin: "#c99067" },
  { jacket: "#7fbf4a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f6fb0", skin: "#ecd0b6" },
  { jacket: "#f3b23a", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#a0522d", headband: "#e2453c", skin: SKIN },
];
const RUNNER: Outfit[] = [
  { jacket: "#e2453c", pants: "#2c3d6e", boots: "#f4f1ea", hat: "cap", cap: "#2c3d6e", skin: SKIN },
  { jacket: "#3f6fb5", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#a0522d", headband: "#f3b23a", skin: "#f5c9a0" },
  { jacket: "#7fbf4a", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#1f1a18", skin: "#c99067" },
  { jacket: "#f3b23a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#e0b04a", skin: "#ecd0b6" },
  { jacket: "#c25a7a", pants: "#2c2f3a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", skin: "#f5c9a0" },
  TED_GYM,
];
const FRONT = { side: false, mirror: false };

/** a card placed a little toward the lens from (x, y, z), so it sits in front of the character it belongs to */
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

const stand = (out: Stage, cam: CamInfo, who: Who, at: V3, fo: FrontOpts, sc = 1, t = 0, shadow = true) => {
  out.places.push(person(cam, who, at[0], at[1], at[2], FRONT, { mode: "stand", blink: lidAt(t, who.i), ...fo }, {}, sc));
  if (shadow) blob(out, at[0], at[1], at[2], sc);
};
const TED: Who = { i: 1, o: TED_PJ, okey: "tedPJ" };
const tedIn = (o: Outfit, key: string): Who => ({ i: 1, o, okey: key });
/** Ted sitting up in bed */
const tedBed = (out: Stage, cam: CamInfo, t: number, fo: FrontOpts) =>
  out.places.push(person(cam, TED, SIT[0], SIT[1], SIT[2], FRONT, { mode: "sit", blink: lidAt(t, 1), ...fo }, {}, 1));

// ---- Ted's bedroom ----
const room = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  if (id === 1) {
    // Sunday night: Ted writes his plan; a dumbbell, a salad and a clock at ten pop up beside him; Monday gets circled
    tedBed(out, cam, t, { expr: f < 50 ? "smile" : f < 100 ? "smile_closed" : "grin", prop: "clipboard" });
    [50, 66, 84].forEach((f0, i) => {
      const k = pop(t, f0 / FPS);
      if (k > 0) fxAt(out, `plan${i}`, 400, 400, (p) => fxPlan(p, i), beside(cam, HEAD_SIT, -0.26 + i * 0.33, 0.55 + (i === 1 ? 0.1 : 0), 0.35), 0.27 * k, 0.27 * k);
    });
    out.cal = { col: 0, row: 2, circle: clamp01((f - 110) / 14) };
    out.clock = { pos: CLOCK, hh: 9, mm: 40, alarm: 7, ring: 0, glow: true };
  } else if (id === 4) {
    // Monday morning: the old page tears off on "fresh start", a clean page shines on "clean page";
    // last week's Ted (stained, dazed) shuffles out of the door on "last week's failures ... an older Ted"
    const tear = clamp01((f - 497) / 26);
    out.cal = f < 497 ? { col: 0, row: 2, circle: 1 } : { col: 0, row: 3, circle: 0, fresh: true, shine: clamp01((f - 548) / 8) };
    if (tear > 0 && tear < 1) {
      const P: V3 = [CAL[0] + 0.35 * tear, CAL[1] - 1.1 * tear * tear + 0.1 * Math.sin(tear * 3), CAL[2] + 0.25 + 0.5 * tear];
      fxAt(out, "page", 600, 700, (p) => fxCalendar(p, 0, 2, 1), P, 0.46, 0.54, 1.6 * tear);
    }
    stand(out, cam, tedIn(TED_PJ, "tedPJ"), TED_RM, { expr: f < 524 ? "smile" : "grin", wave: f >= 524 && f < 575 ? 0.6 : undefined }, 1, t);
    if (f < 642) {
      const go = clamp01((f - 590) / 50), at = lerp3(OLD_RM, DOOR, go), fade = 1 - clamp01((f - 630) / 10);
      if (fade > 0) {
        const fo: FrontOpts = { mode: go > 0 && go < 1 ? "stroll" : "stand", phase: (f / 18) % 1, expr: f < 579 ? "dazed" : "pained", blink: lidAt(t, 2) };
        out.places.push(person(cam, { i: 2, o: TED_OLD, okey: "tedOld" }, at[0], at[1], at[2], FRONT, fo, {}, fade));
        if (fade > 0.5) blob(out, at[0], at[1], at[2]);
      }
    }
    out.clock = { pos: CLOCK, hh: 7, mm: 15, alarm: 7, ring: 0, glow: false };
  } else if (id === 9) {
    // Monday Ted (headband, apple, shining) beside Sunday Ted (pyjamas, chocolate, smug)
    const mon: V3 = [299.76, D0, 0.5], sun: V3 = [300.5, D0, 0.5];
    stand(out, cam, tedIn(TED_GYM, "tedGym"), mon, { expr: f < 1082 ? "smile" : "grin", prop: "apple" }, 1, t);
    stand(out, cam, { i: 3, o: TED_PJ, okey: "tedPJ" }, sun, { expr: f < 1119 ? "neutral" : "lick", prop: "choc" }, 1, t);
    const k1 = pop(t, 1080 / FPS);
    if (k1 > 0) fxAt(out, `shine${q((t * 0.8) % 1, 20)}`, 300, 300, (p) => fxShine(p, q((t * 0.8) % 1, 20) * 6.283), toward(cam, mon[0], D0 + 1.62, mon[2], -0.25), 0.95 * k1, 0.95 * k1);
    out.cal = { col: 0, row: 3, circle: 1 };
    out.clock = { pos: CLOCK, hh: 8, mm: 0, alarm: 7, ring: 0, glow: false };
  } else {
    // Friday night: chocolate, not worried; the calendar shows Friday, then the circle jumps to next Monday
    const late = f >= 1440;
    tedBed(out, cam, t, { expr: f < 1352 ? "lick" : late ? "grin" : "smug", prop: late ? "clipboard" : "choc" });
    out.cal = f < 1405 ? { col: 4, row: 3, circle: clamp01((f - 1381) / 12) } : { col: 0, row: 4, circle: clamp01((f - 1418) / 14) };
    out.clock = { pos: CLOCK, hh: 11, mm: 30, alarm: 7, ring: 0, glow: true };
    if (late) { const k = pop(t, 1446 / FPS); if (k > 0) fxAt(out, "plan0", 400, 400, (p) => fxPlan(p, 0), beside(cam, HEAD_SIT, 0.4, 0.6, 0.35), 0.3 * k, 0.3 * k); }
  }
};

// ---- the lab ----
const lab = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  if (id === 2) {
    // Wharton: two scientists at the search screen; the line draws, weekly spikes pulse, New Year's spike fireworks
    stand(out, cam, { i: 30, o: SCI_O, okey: "sci" }, SCI_A, { expr: f < 200 ? "neutral" : "smile", prop: "clipboard" }, 1, t);
    stand(out, cam, { i: 31, o: SCI_O2, okey: "sci2" }, SCI_B, { expr: f < 330 ? "smile" : "shock", wave: f >= 180 && f < 240 ? 0.5 : undefined }, 1, t);
    const k = clamp01((f - 170) / 120), pulse = f >= 292 && f < 316 ? Math.sin(((f - 292) / 24) * Math.PI) : 0, boom = easeOutQ(clamp01((f - 328) / 10));
    fxAt(out, `search${q(k, 40)}|${q(pulse, 8)}|${q(boom, 12)}`, 900, 560, (p) => fxSearch(p, q(k, 40), q(pulse, 8), q(boom, 12)),
      [SCREEN[0], SCREEN[1], SCREEN[2] + 0.09], SCREEN_W, SCREEN_H);
  } else if (id === 6) {
    // Stanford: a volunteer inside the scanner, a scientist with a clipboard; the monitor shows two brains:
    // "me now" lit, "me in ten years" appears on "imagining" and dims on "less like it was them"
    stand(out, cam, { i: 30, o: SCI_O, okey: "sci" }, SCAN_SCI, { expr: f < 790 ? "neutral" : "smile", prop: "clipboard" }, 1, t);
    const k = f < 790 ? 0 : pop(t, 790 / FPS), dim = clamp01((f - 846) / 18);
    fxAt(out, `brains${q(dim, 18)}|${q(k, 12)}`, 900, 560, (p) => fxBrains(p, q(dim, 18), Math.min(1, q(k, 12))), toward(cam, MONITOR[0], MONITOR[1], MONITOR[2], 0.17), 0.44, 0.275);
    void SCAN;
  } else {
    // the snack study: three volunteers behind the table. A calendar (next week) pops: fruit, fruit, chocolate.
    // A clock (right now) pops: chocolate, chocolate, fruit.
    const now = f >= 1049;
    const props: Prop[] = f < 999 ? [null, null, null] : now ? ["choc", "choc", "apple"] : ["apple", "apple", "choc"];
    const ex: Expr[] = f < 999 ? ["neutral", "smile", "neutral"] : now ? ["lick", "grin", "smile"] : ["smile_closed", "smile", "nervous"];
    VOLS.forEach((v, i) => stand(out, cam, { i: 20 + i, o: VOL_O[i], okey: `vol${i}` }, v, { expr: ex[i], prop: props[i] }, 0.95, t, false));
    const top: V3 = [VOLS[1][0] + 0.02, D0 + 2.2, VOLS[1][2]];
    const kc = popOut(f, 980, 1020);
    if (kc > 0) fxAt(out, "cal", 600, 700, (p) => fxCalendar(p, 0, 3, 1), toward(cam, ...top, 0.3), 0.36 * kc, 0.42 * kc);
    const kn = pop(t, 1020 / FPS);
    if (kn > 0) fxAt(out, `now${Math.round(t * 4) % 2}`, 400, 400, (p) => { p.ell(200, 200, 180, 180, "#fffaf0", 12); clockIcon(p, 200, 210, 120, 1, 0, true); }, toward(cam, ...top, 0.3), 0.36 * kn, 0.36 * kn, Math.round(t * 8) % 2 ? 0.06 : -0.06);
  }
};

// ---- the university gym ----
const gym = (f: number, t: number, out: Stage, cam: CamInfo) => {
  // three students jogging; on "a third" a fourth jogs in from the right and steps onto the last treadmill
  for (let i = 0; i < 3; i++) {
    const fo: FrontOpts = { mode: "march", phase: (t * 2.3 + i * 0.31) % 1, lift: 40, expr: (["smile_closed", "smile", "grin"] as Expr[])[i], blink: lidAt(t, 50 + i) };
    out.places.push(person(cam, { i: 50 + i, o: STUDENT[i], okey: `stu${i}` }, TREAD_X[i], TREAD_TOP, TREAD_Z, FRONT, fo, {}, 0.95));
  }
  if (f >= 425) {
    const k = clamp01((f - 425) / 18), at: V3 = lerp3([503.0, D0, TREAD_Z + 0.9], [TREAD_X[3], TREAD_TOP, TREAD_Z], k);
    const fo: FrontOpts = { mode: k < 1 ? "stroll" : "march", phase: (t * 2.3) % 1, lift: 40, expr: "grin", blink: lidAt(t, 53) };
    out.places.push(person(cam, { i: 53, o: STUDENT[3], okey: "stu3" }, at[0], at[1], at[2], FRONT, fo, {}, 0.95));
    if (k < 1) blob(out, at[0], D0, at[2], 0.95);
    const s = pop(t, 443 / FPS);
    if (s > 0 && f < 470) fxAt(out, `spk${Math.floor(f / 3) % 2}`, 200, 200, (p) => fxSpark(p, Math.floor(f / 3) % 2), toward(cam, TREAD_X[3] + 0.3, D0 + 2.25, TREAD_Z, 0.3), 0.22 * s, 0.22 * s);
  }
};

// ---- Ted's street by day ----
// style test cast (CAST.md / references/ref2): our own two neighbours, no hair helmets, costume = identity
const WES: Outfit = { jacket: "#2fbfa6", pants: "#2d2a4a", boots: "#3a2418", hat: "band", headband: "#e2453c", fringe: "#c8f5ec", buckle: "#5a3a22", buttons: "#e8c45a", skin: SKIN };
const GUS: Outfit = { jacket: "#e6b422", pants: "#2c3550", boots: "#3a2418", hat: "bowler", cap: "#3f5a3c", walrus: "#3a2418", vest: "#8a5a2b", buckle: "#4a2e1c", buttons: "#e8c45a", skin: SKIN };
const street = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  if (id === 1) {
    // Wes chats away, then something makes him jump (f 84): arms up, ring eyes, sweat; Gus stays unimpressed, then a side-eye
    const talk = ["grin", "smile", "relief_open", "smile"] as const;
    const shock = f >= 84, k = clamp01((f - 84) / 5);
    const wesExpr = shock ? "scared" : f < 54 ? talk[Math.floor(f / 5) % 4] : "smug";
    stand(out, cam, { i: 11, o: WES, okey: "wes" }, ST_A, {
      expr: wesExpr, facing: 1, look: shock ? 0 : 1,
      wave: !shock && f >= 16 && f < 54 ? 0.5 + 0.5 * Math.sin(f / 4) : undefined,
      armsUp: shock ? k : 0,
      tilt: shock ? -3 * k + 1.2 * Math.sin(f * 1.7) * Math.max(0, 1 - (f - 84) / 20) : 1.2 * Math.sin(f / 13),
      headTilt: shock ? 0 : 3 * Math.sin(f / 7),
      seed: 4,
    }, 1, t);
    stand(out, cam, { i: 12, o: GUS, okey: "gus" }, ST_B, {
      expr: f >= 110 ? "smug" : "meh", facing: -1, look: f >= 96 ? -1 : 0, headTilt: f >= 110 ? -4 : 1.5 * Math.sin(f / 23),
      seed: 9,
    }, 1, t);
    const b = popOut(f, 84, 100);
    void b;
    return;
  }
  if (id === 5) {
    // Ted alone; Future Ted (grey hair, glasses, cardigan) strolls in on "future you"; a "?" on "almost a stranger"
    stand(out, cam, tedIn(TED_DAY, "tedDay"), TED_ST, { expr: f < 691 ? "smile" : f < 716 ? "neutral" : "nervous", look: f >= 700 ? 1 : 0 }, 1, t);
    if (f >= 682) {
      const k = clamp01((f - 682) / 22), at = lerp3([FUT_ST[0] + 1.6, D0, FUT_ST[2] + 0.4], FUT_ST, k);
      stand(out, cam, { i: 4, o: FUTURE, okey: "future" }, at, { mode: k < 1 ? "stroll" : "stand", phase: (f / 18) % 1, expr: f < 716 ? "smile" : "stare", look: -1 }, 1, t);
    }
    const s = pop(t, 718 / FPS);
    if (s > 0) fxAt(out, "q", 300, 400, fxQuestion, beside(cam, [TED_ST[0], D0, TED_ST[2]], 0.05, 2.25, 0.15), 0.2 * s, 0.27 * s, -0.12);
  } else if (id === 7) {
    // Ted hands the big dumbbell to Future Ted on "the hard part": Future Ted sags, Ted brushes off his hands
    const given = f >= 893;
    stand(out, cam, tedIn(TED_DAY, "tedDay"), TED_ST, { expr: given ? "smug" : "grin", prop: given ? null : "bigdumb", wave: given ? 0.2 : undefined, tilt: given ? 0 : -3 }, 1, t);
    stand(out, cam, { i: 4, o: FUTURE, okey: "future" }, FUT_ST, { expr: given ? "pained" : "nervous", prop: given ? "bigdumb" : null, tilt: given ? 4 : 0, look: -1 }, 1, t);
  } else {
    // January: six runners jog toward the lens; one by one they stop and sit down; one jogs on
    const quit = [1182, 1212, 1240, 1265, 1291, 99999];
    RUN0.forEach((p0, i) => {
      const fq = quit[i], ft = Math.min(f, fq), d = (ft - 1150) * 0.028;
      const at: V3 = [p0[0] + d, D0, p0[2]];
      if (f < fq) {
        const fo: FrontOpts = { mode: "march", phase: (t * 2.1 + i * 0.27) % 1, lift: 45, expr: i === 5 ? "grin" : "smile", blink: lidAt(t, 60 + i), facing: 1 };
        out.places.push(person(cam, { i: 60 + i, o: RUNNER[i], okey: `run${i}` }, at[0], at[1], at[2], FRONT, fo, {}, 1));
      } else {
        const fo: FrontOpts = { mode: "sit", expr: f - fq < 10 ? "pained" : "dazed", blink: lidAt(t, 60 + i) };
        out.places.push(person(cam, { i: 60 + i, o: RUNNER[i], okey: `run${i}` }, at[0], D0, at[2], FRONT, fo, {}, 1));
      }
      blob(out, at[0], D0, at[2]);
    });
    // the January calendar with the second Friday circled, on "the second Friday of January"
    const k = pop(t, 1310 / FPS);
    if (k > 0) {
      const c = cam.pos, fw = [-(c.x - 1.5), 0, -(c.z - 1.0)];
      const n = Math.hypot(fw[0], fw[2]) || 1;
      const at: V3 = [c.x + (fw[0] / n) * 2.2 + cam.right.x * 0.05, c.y + 0.22, c.z + (fw[2] / n) * 2.2 + cam.right.z * 0.05];
      const circle = clamp01((f - 1318) / 12);
      fxAt(out, `jan${q(circle, 24)}`, 600, 700, (p) => fxCalendar(p, 4, 1, q(circle, 24), "#2c3d6e"), at, 0.55 * k, 0.64 * k, 0.04);
    }
  }
};
const easeOutQ = (u: number) => 1 - (1 - u) ** 3;

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "room") room(id, f, t, out, cam);
  if (s.crowd === "lab") lab(id, f, t, out, cam);
  if (s.crowd === "gym") gym(f, t, out, cam);
  if (s.crowd === "street") street(id, f, t, out, cam);
  return out;
};
export { FPS, D0 };
