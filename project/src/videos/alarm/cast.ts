// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts, Prop, SKIN, standFrame } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, LIE, SIT, HEAD_LIE, CLOCK, CAT, LHEAD, LIE_LAB, SIT_LAB, LCLOCK, SCIENTIST, MONITOR, MABEL_DOOR, KNOCKER, KNOCK_WIN, MARY, MARY_WIN } from "./story";
import { fxBrainClock, fxDial, fxThermo, fxSpark, fxMonitor, fxThinkClock, fxZzz, fxCobweb, fxSpider, fxRingLines, fxMew, fxPea, fxQuestion, fxRoutine, fxElectrodes, catCard } from "./fxalarm";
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

// ---------------- the cast of "Why You Wake Up Just Before Your Alarm" ----------------
export type ClockCue = { pos: V3; hh: number; mm: number; alarm: number; ring: number; glow: boolean; scale?: number };
export type Stage = { places: Place[]; fx: FxPlace[]; clock?: ClockCue; pole?: [V3, V3] };
const F = (t: number) => t * FPS;
export const MABEL_BED: Outfit = { jacket: "#9fb8e8", pants: "#5a6fa8", boots: "#f4f1ea", hat: "nightcap", nightcap: "#e88aa0", skin: SKIN };
export const MABEL_BAKER: Outfit = { jacket: "#c25a7a", pants: "#3b3f52", boots: "#4a3426", hat: "toque", apron: "#fbf8f2", skin: SKIN };
export const KNOCKER_O: Outfit = { jacket: "#6e4a30", pants: "#4a4038", boots: "#2a201a", hat: "cap", cap: "#5a4a3c", moustache: "#3a2a20", build: "stout", skin: "#ecd0b6" };
export const KNOCKER_BED: Outfit = { ...KNOCKER_O, jacket: "#e9dcc0", hat: "nightcap", nightcap: "#7a9a5a" };
const MARY_O: Outfit = { jacket: "#4a4f6a", pants: "#3b3f52", boots: "#2a201a", hat: "bonnet", dress: "#5a4a6a", skin: "#f5c9a0" };
const SCI_O: Outfit = { jacket: "#f4f4f0", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a201a", glasses: true, skin: "#c99067" };
const VOL_O: Outfit[] = [
  { jacket: "#7fbf4a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#a0522d", skin: "#f5c9a0" },
  { jacket: "#f3b23a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", skin: "#ecd0b6" },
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
/** world point of a canvas point (design units) on a front card standing at `at` facing the lens */
const cardPoint = (cam: CamInfo, at: V3, cx: number, cy: number, sc = 1): V3 => {
  const yaw = Math.atan2(cam.pos.x - at[0], cam.pos.z - at[2]), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const lx = (cx - 300) * SU * sc, ly = (975 - cy) * SU * sc;
  return [at[0] + rx * lx + Math.sin(yaw) * 0.02, at[1] + ly, at[2] + rz * lx + Math.cos(yaw) * 0.02];
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** someone in bed: a front card behind the quilt; `up` 0 = head on the pillow, 1 = sitting up */
const inBed = (out: Stage, cam: CamInfo, who: { i: number; o: Outfit; okey: string }, lie: V3, sit: V3, up: number, fo: FrontOpts, sc = 1) => {
  const at = lerp3(lie, sit, up);
  out.places.push(person(cam, who, at[0], at[1], at[2], FRONT, { mode: "sit", ...fo }, {}, sc));
};
const mabelBed = (out: Stage, cam: CamInfo, up: number, expr: Expr, t: number, extra: Partial<FrontOpts> = {}) =>
  inBed(out, cam, { i: 1, o: MABEL_BED, okey: "mabelBed" }, LIE, SIT, up, { expr, blink: expr === "sleep" || expr === "snore" ? 0 : lidAt(t, 1), ...extra });
const cat = (out: Stage, cam: CamInfo, t: number, up = false, ear = 0) => {
  const blink = lidAt(t, 5);
  out.places.push({ key: `cat|${up}|${q(ear, 4)}|${blink}`, draw: (p) => catCard(p, up, q(ear, 4), blink), x: CAT[0], y: CAT[1] - 0.08, z: CAT[2], scale: 0.62, size: [600, 1000, 1] });
};
/** sleepy Zzz rising beside a head */
const zzz = (out: Stage, cam: CamInfo, head: V3, t: number, s = 1) => {
  const ph = q((t * 0.45) % 1, 30);
  fxAt(out, `zzz${ph}`, 300, 360, (p) => fxZzz(p, ph), toward(cam, head[0] + cam.right.x * 0.38 * s, head[1] + 0.42 * s, head[2] + cam.right.z * 0.38 * s, 0.1), 0.55 * s, 0.66 * s);
};

// ---- the bedroom at night ----
const room = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  let hh = 3, mm = 58;
  const glow = id !== 6 || f < 640;
  if (id === 1) {
    if (f < 57) mabelBed(out, cam, 1, "stare", t);
    else mabelBed(out, cam, 0, "stare", t, { look: f > 75 ? -1 : 0 });
    cat(out, cam, t);
  } else if (id === 3) {
    mabelBed(out, cam, 0, "sleep", t);
    // cobwebs on the bells on "hasn't heard it ring", the spider drops in on "three years"
    const s = pop(t, 239 / FPS);
    if (s > 0) fxAt(out, "cobweb", 400, 400, fxCobweb, toward(cam, CLOCK[0] + cam.right.x * 0.05, CLOCK[1] + 0.27, CLOCK[2] + cam.right.z * 0.05, 0.07), 0.2 * s, 0.2 * s, -0.3);
    const d = clamp01((f - 266) / 14);
    if (d > 0) fxAt(out, `spider${q(d, 20)}`, 120, 400, (p) => fxSpider(p, q(d, 20)), toward(cam, CLOCK[0] - cam.right.x * 0.12, CLOCK[1] + 0.45, CLOCK[2] - cam.right.z * 0.12, 0.08), 0.07, 0.24);
  } else if (id === 4) {
    hh = 2; mm = 40;
    mabelBed(out, cam, 0, "sleep", t);
    cat(out, cam, t);
    const k = pop(t, 299 / FPS), rice = clamp01((f - 362) / 26), ph = q(t % 1, 15);
    if (k > 0) fxAt(out, `brain|${q(k, 30)}|${q(rice, 26)}|${ph}`, 1000, 1000, (p) => fxBrainClock(p, Math.min(1, q(k, 30)), q(rice, 26), ph),
      toward(cam, HEAD_LIE[0], HEAD_LIE[1] + 0.58, HEAD_LIE[2], 0.25), 0.62 * k, 0.62 * k);
  } else if (id === 5) {
    hh = 3; mm = 0;
    mabelBed(out, cam, 0, "sleep", t);
    cat(out, cam, t);
    const at = toward(cam, HEAD_LIE[0], HEAD_LIE[1] + 0.6, HEAD_LIE[2], 0.25);
    if (f < 481) {
      const k = pop(t, 412 / FPS), a = q(clamp01((f - 418) / 52), 60);
      if (k > 0) fxAt(out, `dial${a}`, 800, 800, (p) => fxDial(p, a), at, 0.58 * k, 0.58 * k);
    } else {
      const n = (f >= 485 ? 1 : 0) + (f >= 491 ? 1 : 0) + (f >= 497 ? 1 : 0);
      fxAt(out, `routine${n}`, 900, 300, (p) => fxRoutine(p, n), at, 0.75, 0.25);
    }
  } else if (id === 6) {
    hh = 3; mm = 5 + Math.floor(clamp01((f - 508) / 200) * 40);
    mabelBed(out, cam, 0, f < 690 ? "sleep" : "relief", t, f >= 690 ? { blink: 1 } : {});
    cat(out, cam, t);
    // warming: a thermometer rises beside her on "warming her body"
    const s = pop(t, 562 / FPS), lv = 0.15 + 0.75 * clamp01((f - 566) / 70);
    if (s > 0) fxAt(out, `thermo${q(lv, 30)}`, 200, 600, (p) => fxThermo(p, q(lv, 30)), toward(cam, HEAD_LIE[0] + cam.right.x * 0.52, HEAD_LIE[1] + 0.18, HEAD_LIE[2] + cam.right.z * 0.52, 0.2), 0.13 * s, 0.39 * s);
    // wake-up hormones: sparkles drifting up around her from "releasing wake-up hormones"
    if (f >= 598) for (let n = 0; n < 6; n++) {
      const age = ((t - 598 / FPS) * 0.6 + n / 6) % 1, k = Math.min(1, age * 5) * (age > 0.8 ? (1 - age) / 0.2 : 1), side = (n % 2 ? 1 : -1) * (0.18 + 0.12 * (n % 3));
      if ((t - 598 / FPS) * 0.6 < n / 6 - 1e-6 || k <= 0.02) continue;
      fxAt(out, `spark${n % 2}`, 200, 200, (p) => fxSpark(p, n % 2), toward(cam, HEAD_LIE[0] + cam.right.x * side, HEAD_LIE[1] - 0.05 + 0.6 * age, HEAD_LIE[2] + cam.right.z * side, 0.22), 0.1 * k, 0.1 * k, age * 2);
    }
  } else if (id === 8) {
    if (f >= 951) { hh = 4; mm = 0; } else { hh = 3; mm = 59; }
    // light sleep: eyes flutter from "light sleep"; the cat's ear twitches and it mews on "the smallest noise";
    // her eyes pop open on "finishes" and she sits up, pleased, on "the job"
    const up = clamp01((f - 1044) / 7);
    let expr: Expr = "sleep", extra: Partial<FrontOpts> = {};
    if (f >= 985 && f < 1039) { const fl = Math.floor((f - 985) / 5) % 3; expr = fl === 1 ? "stare" : "sleep"; if (fl === 1) extra = { blink: 0.5 }; }
    if (f >= 1039) expr = f < 1052 ? "shock" : "smug";
    mabelBed(out, cam, up, expr, t, extra);
    const ear = f >= 1015 && f < 1030 ? Math.abs(Math.sin((f - 1015) * 0.8)) : 0;
    cat(out, cam, t, f >= 1018, ear);
    if (f >= 1021) { const k = clamp01((f - 1021) / 8), fade = 1 - clamp01((f - 1040) / 6); if (fade > 0) fxAt(out, `mew${q(k, 8)}`, 240, 200, (p) => fxMew(p, q(k, 8)), toward(cam, CAT[0] - 0.2, CAT[1] + 0.38, CAT[2], 0.15), 0.24 * fade, 0.2 * fade); }
  }
  out.clock = { pos: [CLOCK[0], CLOCK[1], CLOCK[2]], hh, mm, alarm: 4, ring: 0, glow };
};

// ---- the bakery at night ----
const street = (f: number, t: number, out: Stage, cam: CamInfo) => {
  const fo: FrontOpts = { mode: "stand", expr: f < 137 ? "smile" : f < 154 ? "smile_closed" : "grin", prop: "loaf", blink: lidAt(t, 3) };
  out.places.push(person(cam, { i: 3, o: MABEL_BAKER, okey: "mabelBaker" }, MABEL_DOOR[0], MABEL_DOOR[1] + 0.14, MABEL_DOOR[2], FRONT, fo, {}, 0.98));
  blob(out, MABEL_DOOR[0], MABEL_DOOR[1] + 0.14, MABEL_DOOR[2]);
};

// ---- the sleep lab ----
const volunteer = (out: Stage, cam: CamInfo, i: number, up: number, expr: Expr, t: number) => {
  inBed(out, cam, { i: 20 + i, o: VOL_O[i], okey: `vol${i}` }, LIE_LAB(i), SIT_LAB(i), up, { expr, blink: expr === "sleep" || expr === "snore" ? 0 : lidAt(t, 20 + i) });
  if (up < 0.5) { const h = LHEAD(i); fxAt(out, "wires", 400, 300, fxElectrodes, toward(cam, h[0], h[1] + 0.14, h[2], 0.12), 0.42, 0.32); }
};
const lab = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  if (id === 7) {
    volunteer(out, cam, 0, 0, "sleep", t); volunteer(out, cam, 1, 0, "snore", t);
    const point = f >= 768 && f < 830;
    const fo: FrontOpts = { mode: "stand", expr: point ? "smile" : "neutral", prop: point ? null : "clipboard", wave: point ? 0.4 : undefined, blink: lidAt(t, 30) };
    if (f < 896) { // he steps out of the shot for the two thought bubbles
      out.places.push(person(cam, { i: 30, o: SCI_O, okey: "sci" }, SCIENTIST[0], SCIENTIST[1], SCIENTIST[2], FRONT, fo, {}));
      blob(out, SCIENTIST[0], SCIENTIST[1], SCIENTIST[2]);
    }
    const k = clamp01((f - 832) / 52);
    fxAt(out, `mon${q(k, 40)}`, 640, 420, (p) => fxMonitor(p, q(k, 40)), toward(cam, MONITOR[0], MONITOR[1], MONITOR[2], 0.17), 0.44, 0.29);
    if (f >= 896) for (let i = 0; i < 2; i++) {
      const s = pop(t, (899 + i * 5) / FPS), h = LHEAD(i), ph = q(t % 1, 20);
      if (s > 0) fxAt(out, `think${ph}`, 420, 380, (p) => fxThinkClock(p, ph), toward(cam, h[0] + (i ? 0.12 : -0.12), h[1] + 0.62, h[2], 0.3), 0.62 * s, 0.56 * s);
    }
    out.clock = { pos: LCLOCK, hh: 5, mm: Math.min(59, Math.floor((f - 708) / 4)), alarm: 6, ring: 0, glow: false, scale: 0.9 };
  } else {
    // shot 9: the alarm rings, the volunteer is dragged up on "drag", groggy on "groggy"
    const ring = f >= 1077 ? 1 : 0, up = clamp01((f - 1086) / 4);
    volunteer(out, cam, 0, 0, "sleep", t);
    const expr: Expr = f < 1086 ? "snore" : f < 1110 ? "shock" : f < 1170 ? "pained" : "dazed";
    volunteer(out, cam, 1, up, expr, t);
    if (ring) {
      const ph = q((t * 3) % 1, 12);
      fxAt(out, `rings${ph}`, 500, 300, (p) => fxRingLines(p, ph), toward(cam, LCLOCK[0], LCLOCK[1] + 0.26, LCLOCK[2], 0.08), 0.34, 0.2);
    }
    if (f >= 1086 && f < 1096) { const u = (f - 1086) / 10; fxAt(out, `burst${q(u, 10)}`, 500, 500, (p) => fxBurst(p, q(u, 10)), toward(cam, ...LHEAD(1), 0.2), 0.9, 0.9); }
    out.clock = { pos: LCLOCK, hh: 6, mm: 0, alarm: 6, ring, glow: false, scale: 0.9 };
  }
};

// ---- the knocker-uppers (golden, 1930s) ----
const olden = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const kAt: V3 = [KNOCKER[0], KNOCKER[1] + 0.14, KNOCKER[2]];
  const kseed = seedOf(40);
  if (id === 10 && f < 1323) {
    const fo: FrontOpts = { mode: "stand", expr: f < 1262 ? "neutral" : "whistle", prop: "pole", blink: lidAt(t, 40) };
    out.places.push(person(cam, { i: 40, o: KNOCKER_O, okey: "knock" }, kAt[0], kAt[1], kAt[2], FRONT, fo, {}, 1.02));
    blob(out, kAt[0], kAt[1], kAt[2], 1.05);
    const sf = standFrame(KNOCKER_O, kseed), hand = cardPoint(cam, kAt, sf.pole[0], sf.pole[1], 1.02);
    // taps from "tap on their windows": the pole end hops on and off the glass, a little star on each hit
    const tapT = f >= 1262 ? ((f - 1262) % 9) / 9 : 0, lift = f >= 1262 ? 0.16 * Math.abs(Math.sin(tapT * Math.PI)) : 0.12;
    const tip: V3 = [KNOCK_WIN[0] - 0.05, KNOCK_WIN[1] - 0.35 + lift, KNOCK_WIN[2] + 0.12 + lift * 0.4];
    out.pole = [hand, tip];
    if (f >= 1262 && tapT < 0.34) { const u = tapT / 0.34; fxAt(out, `tap${q(u, 6)}`, 500, 500, (p) => fxBurst(p, q(u, 6), "#fff3b0", 8, 30, 160), [tip[0], tip[1] + 0.02, tip[2] + 0.06], 0.34, 0.34); }
  } else if (id === 10) {
    // Mary Smith: a pea shooter up at a bedroom window, peas in flight from "pea shooter"
    const mAt: V3 = [MARY[0], MARY[1] + 0.14, MARY[2]];
    const fo: FrontOpts = { mode: "stand", expr: f < 1355 ? "neutral" : "whistle", prop: "shooter", blink: lidAt(t, 41) };
    out.places.push(person(cam, { i: 41, o: MARY_O, okey: "mary" }, mAt[0], mAt[1], mAt[2], FRONT, fo, {}, 0.96));
    blob(out, mAt[0], mAt[1], mAt[2]);
    const sf = standFrame(MARY_O, seedOf(41)), tip = cardPoint(cam, mAt, sf.tip[0], sf.tip[1], 0.96);
    const goal: V3 = [MARY_WIN[0], MARY_WIN[1] - 0.1, MARY_WIN[2] + 0.1];
    for (let n = 0; n < 6; n++) {
      const t0 = 1360 + n * 7, u = (f - t0) / 9;
      if (u < 0 || u > 1.6) continue;
      if (u <= 1) {
        const P = lerp3(tip, goal, u); P[1] += 0.35 * Math.sin(u * Math.PI);
        fxAt(out, "pea", 100, 100, fxPea, P, 0.07, 0.07);
      } else { const v = (u - 1) / 0.6; fxAt(out, `ptap${q(v, 6)}`, 500, 500, (p) => fxBurst(p, q(v, 6), "#fff3b0", 8, 30, 150), [goal[0], goal[1], goal[2] + 0.05], 0.26, 0.26); }
    }
  } else {
    // shot 11: who woke the knocker-uppers?
    const fo: FrontOpts = { mode: "stand", expr: "nervous", blink: lidAt(t, 40), headTilt: 6 };
    out.places.push(person(cam, { i: 40, o: KNOCKER_O, okey: "knock" }, kAt[0], kAt[1], kAt[2], FRONT, fo, {}, 1.02));
    blob(out, kAt[0], kAt[1], kAt[2], 1.05);
    const s = pop(t, 1392 / FPS);
    if (s > 0) fxAt(out, "q", 300, 400, fxQuestion, toward(cam, kAt[0] + cam.right.x * 0.24, kAt[1] + 2.36, kAt[2] + cam.right.z * 0.24, 0.1), 0.26 * s, 0.35 * s, 0.15);
  }
};

// ---- 4 pm: the knocker-upper asleep ----
const afternoon = (f: number, t: number, out: Stage, cam: CamInfo) => {
  inBed(out, cam, { i: 42, o: KNOCKER_BED, okey: "knockBed" }, [LIE[0], LIE[1] - 0.03, LIE[2]], SIT, 0, { expr: "snore", blink: 0 }, 1.02);
  zzz(out, cam, HEAD_LIE, t);
  out.clock = { pos: [CLOCK[0], CLOCK[1], CLOCK[2]], hh: f < 1455 ? 3 : 4, mm: f < 1455 ? 59 : 0, alarm: 12, ring: 0, glow: false };
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "room") room(id, f, t, out, cam);
  if (s.crowd === "street") street(f, t, out, cam);
  if (s.crowd === "lab") lab(id, f, t, out, cam);
  if (s.crowd === "olden") olden(id, f, t, out, cam);
  if (s.crowd === "afternoon") afternoon(f, t, out, cam);
  return out;
};
export { FPS, D0 };
