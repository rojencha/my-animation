// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxPuff, Outfit, Expr, FrontOpts, SideOpts, Prop, SKIN, standFrame } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, camAt, SIT, SCREEN, SCREEN_W, SCREEN_H, PORT, BRAIN, insertShot, SAM, WOMAN, MAN, READER, RIDERS, COND0, COND1, TRAIN_CLOCK, FAN, THERMO, MINI, GEARS, WIN_P, DES_P, DESERT, JUMPER, JUMPER2, LANES, PARK, RING_R, TEACH, TOTS, DOG, MOTHER_P, SONO } from "./story";
import { fxZzz } from "./fxalarm";
import { fxGlow } from "./fxcringe";
import { drawDog, fxUltra, fxThermo, fxAir, fxGears, fxSnow, fxHeat, fxSun, fxDogs, fxTrainClock, fxHop, fxSignal, fxQuestion, fxPortTrain, fxHotPuff } from "./fxyawn";
import { SEED, SAM_O, MINI_O, MAN_O, WOMAN_O, COND_O, READER_O, RIDER_O, MUM_O, DAD_O, FRIENDS_O, STRANGERS_O, WINTER_O, DESERT_O, JUMP_O, SPRINT_O, TEACH_O, TOTS_O, MOTHER_O, SONO_O } from "./looks_yawn";
type CalCue = { col: number; row: number; circle: number };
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

type Who = { i: number; o: Outfit; okey: string; seed?: number };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = who.seed ?? seedOf(who.i);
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
// ======================================================================================================
// "Paper Balloons Over America": the cast per place (CAST.md: cream heads, hats as identity, charisma faces)
// ======================================================================================================
const GIRL = (band: string, top: string): Outfit => ({ jacket: top, pants: "#3b4a78", boots: "#2a2833", hat: "bob", hair: "#1d1a22", headband: band, skin: SKIN });
const GIRLS = [GIRL("#f4f1ea", "#f1ede2"), GIRL("#e2453c", "#e9e4da"), GIRL("#f4f1ea", "#dfe6ef"), GIRL("#f3b23a", "#f1ede2")];
const SOLDIER: Outfit = { jacket: "#8a8452", pants: "#6e6a42", boots: "#3a2418", hat: "cap", cap: "#7d7748", star: "#f3b23a", buckle: "#4a2e1c", buttons: "#d9b04a", skin: SKIN };
const OFFICER: Outfit = { ...SOLDIER, jacket: "#7a7448", vest: undefined, moustache: "#2a201a", glasses: true, build: "stout" };
const OFFICER2: Outfit = { ...SOLDIER, jacket: "#7a7448", walrus: "#2a201a" };
const EDITOR_O: Outfit = { jacket: "#f4f1ea", vest: "#5a5f6e", pants: "#3b3f52", boots: "#2a201a", hat: "visor", visor: "#2f9e5a", moustache: "#3a2418", buckle: "#2a2833", skin: SKIN };
const REPORTER_O: Outfit = { jacket: "#c9a26b", pants: "#5a4a3a", boots: "#2a201a", hat: "bowler", cap: "#6b4a2a", buttons: "#3a2418", skin: SKIN };
const PHOTOG_O: Outfit = { jacket: "#6b4a7a", pants: "#3b3f52", boots: "#2a201a", hat: "cap", cap: "#4a4f5c", skin: SKIN };
const ANNOUNCER_O: Outfit = { jacket: "#2f4f8a", pants: "#2a2f45", boots: "#2a201a", hat: null, glasses: true, buckle: "#2a2833", skin: SKIN };
const GEOLOGIST: Outfit = { jacket: "#f4f4f0", pants: "#5a4a6a", boots: "#2a201a", hat: "bob", hair: "#9a9aa6", glasses: true, skin: SKIN };
const MOTHER: Outfit = { jacket: "#c0353a", pants: "#2a2f45", boots: "#3a2418", dress: "#c0353a", hat: "bonnet", skin: SKIN };
const KIDS: Outfit[] = ["#3f6fb5", "#f3b23a", "#7fbf4a", "#e2453c", "#8a6a9a"].map((c, i) => ({ jacket: c, pants: "#3b3f52", boots: "#3a2418", hat: i % 2 ? "cap" : "bob", cap: "#c9a26b", hair: "#6b4a2a", build: "kid" as const, skin: SKIN }));

/** a full-frame insert card in front of the lens (microscope view, maps) */
const insert = (out: Stage, id: number, f: number, key: string, cw: number, ch: number, draw: (p: Pen) => void, scale = 1) => {
  const c = camAt(id, f), d = 0.32;
  const fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], n = Math.hypot(fw[0], fw[1], fw[2]) || 1;
  const h = 2 * Math.tan((c.fov * Math.PI) / 360) * d * scale;
  fxAt(out, key, cw, ch, draw, [c.pos[0] + (fw[0] / n) * d, c.pos[1] + (fw[1] / n) * d, c.pos[2] + (fw[2] / n) * d], h * (cw / ch) * (ch > cw ? 1 : 1), h, 0, false);
};

// ======================================================================================================
// "You Too": the cast per place (CAST.md: cream heads, hats and clothes as identity, charisma faces)
// ======================================================================================================
const CAVE: Outfit[] = ["#a0703a", "#8a5a30", "#b5864e", "#94643a", "#a87a44", "#7f5530"].map((c, i) => ({ jacket: c, fringe: "#6b4226", pants: "#6b4226", boots: "#3a2418", hat: "hair", hair: ["#3a2418", "#5a3b2a", "#2a201a"][i % 3], moustache: i % 2 ? "#3a2418" : undefined, build: i === 3 ? "stout" as const : undefined, skin: SKIN }));
const SCI1: Outfit = { jacket: "#f4f4f0", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a201a", glasses: true, skin: SKIN };
const SCI2: Outfit = { jacket: "#f4f4f0", pants: "#5a4a6a", boots: "#2a201a", hat: "bob", hair: "#c9763a", skin: SKIN };
const STUD: Outfit[] = [
  { jacket: "#2f6fb0", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#e0b04a", skin: SKIN },
  { jacket: "#7fbf4a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f6fb0", skin: SKIN },
  { jacket: "#e2453c", pants: "#2c2f3a", boots: "#f4f1ea", hat: "bob", hair: "#1f1a18", skin: SKIN },
  { jacket: "#8a6a9a", pants: "#2c2f3a", boots: "#f4f1ea", hat: "hair", hair: "#a0522d", glasses: true, skin: SKIN },
  { jacket: "#f3b23a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "band", headband: "#e2453c", hair: "#5a3b2a", skin: SKIN },
];
const LOUD: Outfit = { jacket: "#ff4fa0", fringe: "#3fd0c9", buttons: "#f3e23a", pants: "#2c2f3a", boots: "#f4f1ea", hat: "cap", cap: "#3fd0c9", skin: SKIN };

/** a seated card (soles on the seat; no ground shadow) */
const sit = (out: Stage, cam: CamInfo, who: Who, at: V3, fo: FrontOpts, t: number, sc = 1) =>
  out.places.push(person(cam, who, at[0], at[1], at[2], FRONT, { mode: "sit", blink: lidAt(t, who.i), ...fo }, {}, sc));
/** a creature card (custom drawing in the 600 x 1000 body space), sized by distance like the people */
const creature = (out: Stage, cam: CamInfo, key: string, draw: (p: Pen) => void, at: V3, sc = 1, shadow = true) => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.0, at[2])) / sc, [w, h, k] = tier(d);
  out.places.push({ key, draw, x: at[0], y: at[1], z: at[2], scale: sc, size: [w, h, k] });
  if (shadow) blob(out, at[0], at[1], at[2], sc * 0.8);
};

// ======================================================================================================
// "Catching": the cast per place. Every person comes from looks_yawn.ts (one outfit + one face seed each).
// ======================================================================================================
const who = (i: number, o: Outfit, okey: string, seed?: number): Who => ({ i, o, okey, seed });
const SAM_W = who(1, SAM_O, "sam", SEED.sam), MAN_W = who(2, MAN_O, "man", SEED.man), WOMAN_W = who(3, WOMAN_O, "woman", SEED.woman);
const COND_W = who(4, COND_O, "cond", SEED.cond), READER_W = who(5, READER_O, "reader", SEED.reader), MINI_W = who(1, MINI_O, "mini", SEED.sam);
/** a yawn on cue: opening 6 f before f0, the big yawn for `dur` frames (arms stretch up), then `after` */
type YawnK = { expr: Expr; arms: number; tilt: number };
const yawnAt = (f: number, f0: number, dur = 24, before: Expr = "neutral", after: Expr = "smile"): YawnK => {
  if (f < f0 - 6) return { expr: before, arms: 0, tilt: 0 };
  if (f < f0) return { expr: "yawnIn", arms: 0.25 * clamp01((f - f0 + 6) / 6), tilt: -4 };
  if (f < f0 + dur) { const u = (f - f0) / dur; return { expr: "yawn", arms: q(0.25 + 0.5 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (u < 0.8 ? 1 : 1 - (u - 0.8) / 0.2), 8), tilt: -8 }; }
  return { expr: after, arms: 0, tilt: 0 };
};
const head = (at: V3, dy = 0.98): V3 => [at[0], at[1] + dy, at[2]];
/** seated / standing with a yawn on cue */
const sitY = (out: Stage, cam: CamInfo, w: Who, at: V3, f: number, t: number, f0: number | null, before: Expr = "neutral", after: Expr = "smile", extra: Partial<FrontOpts> = {}, sc = 1) => {
  const y = f0 === null ? { expr: before, arms: 0, tilt: 0 } : yawnAt(f, f0, 24, before, after);
  sit(out, cam, w, at, { expr: y.expr, armsUp: y.arms, headTilt: y.tilt, blink: y.expr === "yawn" ? 0 : lidAt(t, w.i), ...extra }, t, sc);
};
const standY = (out: Stage, cam: CamInfo, w: Who, at: V3, f: number, t: number, f0: number | null, before: Expr = "neutral", after: Expr = "smile", extra: Partial<FrontOpts> = {}, sc = 1) => {
  const y = f0 === null ? { expr: before, arms: 0, tilt: 0 } : yawnAt(f, f0, 24, before, after);
  stand(out, cam, w, at, { expr: y.expr, armsUp: y.arms, headTilt: y.tilt, blink: y.expr === "yawn" ? 0 : lidAt(t, w.i), ...extra }, sc, t);
};
/** the dotted arc of a yawn hopping between heads, drawn between f0 and f0 + 14 */
const hop = (out: Stage, cam: CamInfo, from: V3, to: V3, f: number, f0: number) => {
  const k = q(clamp01((f - f0) / 14), 14);
  if (k <= 0 || f > f0 + 40) return;
  const mid: V3 = [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 0.35, (from[2] + to[2]) / 2];
  const w = Math.max(0.6, Math.hypot(to[0] - from[0], to[2] - from[2]) * 0.9);
  fxAt(out, `hop${k}`, 600, 300, (p) => fxHop(p, k), toward(cam, mid[0], mid[1], mid[2], 0.3), w, w / 2, 0, true);
};

// ---- the train ----
const train = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const warm = id >= 22;
  // the clock on the end wall (8:00)
  out.fx.push({ key: "trainClock", cw: 300, ch: 300, draw: fxTrainClock, x: TRAIN_CLOCK[0] + 0.02, y: TRAIN_CLOCK[1], z: TRAIN_CLOCK[2], w: 0.42, h: 0.42, face: Math.PI / 2 });
  // Sam
  const samYawn = id === 1 ? 9 : id === 4 ? 193 : id === 8 ? 350 : id === 17 ? 1030 : id === 22 ? 1470 : id === 23 ? 1688 : null;
  const samBefore: Expr = id === 1 ? "meh" : id === 9 ? "stare" : warm ? "smile" : "meh";
  const samAfter: Expr = id === 23 ? "smile_closed" : id === 1 ? "smile" : "meh";
  const samFace = id === 23 && f >= 1640 ? 0 : undefined;
  sitY(out, cam, SAM_W, SAM, f, t, samYawn, samBefore, samAfter, { facing: samFace === 0 ? 0 : 1, look: 0 });
  if (id === 9 && f >= 414) { const k = pop(t, 414 / FPS); fxAt(out, `q${q(k, 8)}`, 300, 400, fxQuestion, toward(cam, SAM_HEAD_X() + 0.24, D0 + 1.42, SAM[2], 0.6), 0.14 * k, 0.19 * k); }
  // the woman beside him, the man across, the reader, the riders
  const wy = id === 6 ? 284 : id === 8 ? 372 : id === 22 ? 1500 : null;
  sitY(out, cam, WOMAN_W, WOMAN, f, t, wy, warm ? "smile" : "neutral", warm ? "smile_closed" : "meh", { facing: -1 });
  const my = id === 5 ? 245 : id === 8 ? 360 : id === 17 ? 1054 : id === 22 ? 1486 : null;
  sitY(out, cam, MAN_W, MAN, f, t, my, warm ? "smile" : "neutral", warm ? "smile" : "meh", { facing: -1 });
  const ry = id === 2 ? 77 : id === 8 ? 384 : id === 22 ? 1520 : null;
  const reading = id === 2 ? f < 70 : id !== 8 && id !== 22;
  sitY(out, cam, READER_W, READER, f, t, ry, "neutral", warm ? "smile" : "meh", { facing: 1, prop: reading ? "news" : null });
  RIDERS.forEach((at, i) => sitY(out, cam, who(6 + i, RIDER_O[i], `rider${i}`), at, f, t, id === 8 ? 366 + i * 9 : id === 22 ? 1530 + i * 11 : null, warm ? "smile" : i % 2 ? "meh" : "neutral", warm ? "smile_closed" : "meh", { facing: i % 2 ? 1 : -1 }));
  // the conductor walks in (shot 7) and stays at the end of the aisle after
  if (id === 7 || id === 8 || id === 22) {
    const k = id === 7 ? smooth01((f - 300) / 30) : 1, at: V3 = [COND0[0] + (COND1[0] - COND0[0]) * k, D0, COND0[2]];
    const cy = id === 7 ? 318 : id === 8 ? 395 : id === 22 ? 1545 : null;
    standY(out, cam, COND_W, at, f, t, cy, warm ? "smile" : "neutral", warm ? "smile" : "meh", { mode: k > 0 && k < 1 ? "stroll" : "stand", phase: (f / 16) % 1, facing: -1 });
  }
  // the yawn hopping between heads
  if (id === 5) hop(out, cam, head(SAM), head(MAN), f, 228);
  if (id === 6) hop(out, cam, head(MAN), head(WOMAN), f, 274);
  if (id === 7) hop(out, cam, head(WOMAN), [COND1[0], D0 + 1.6, COND1[2]], f, 312);
  if (id === 17) hop(out, cam, head(SAM), head(MAN), f, 1050);
  // "a tiny signal": warm arcs over the heads
  if (id === 22 && f >= 1534) {
    const k = q(clamp01((f - 1534) / 20), 10);
    for (const at of [SAM, WOMAN, MAN, READER, RIDERS[0], RIDERS[1]]) fxAt(out, `sig${k}`, 300, 300, (p) => fxSignal(p, k), toward(cam, at[0], at[1] + 1.22, at[2], 0.15), 0.32, 0.32, 0, true);
  }
};
const SAM_HEAD_X = () => SAM[0];

// ---- inside Sam's head: the control room, Mini-Sam, the fan / the gear lever ----
const brainY = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  out.fx.push({ key: "portTrain", cw: 600, ch: 600, draw: fxPortTrain, x: PORT.x, y: PORT.y, z: BRAIN.z0 + 0.07, w: PORT.r * 2, h: PORT.r * 2, face: 0 });
  if (id === 10) {
    const e: Expr = f < 520 ? "neutral" : f < 588 ? "smile" : "grin";
    stand(out, cam, MINI_W, MINI, { expr: e, wave: f >= 470 && f < 520 ? 0.6 : undefined, facing: 1, look: f >= 574 ? 1 : 0, blink: lidAt(t, 1) }, 1, t);
    // the thermometer drops as the fan kicks in; cool air pours out of the fan
    const lv = q(0.85 - 0.55 * smooth01((f - 540) / 70), 20);
    out.fx.push({ key: `thermo${lv}`, cw: 200, ch: 600, draw: (p) => fxThermo(p, lv), x: THERMO[0], y: THERMO[1], z: THERMO[2], w: 0.3, h: 0.9, face: 0 });
    if (f >= 476) {
      const ph = q((f * (f >= 588 ? 0.05 : 0.025)) % 1, 30);
      fxAt(out, `air${ph}`, 600, 300, (p) => fxAir(p, ph), [FAN.x - 0.2, FAN.y - 0.35, FAN.z + 0.6], 1.6, 0.8, 0.25, true);
    }
  } else {
    const pull = f >= 960 && f < 976;
    stand(out, cam, MINI_W, MINI, { expr: f < 960 ? "neutral" : f < 980 ? "nervous" : "grin", armsUp: pull ? 0.4 : 0, facing: -1, look: -1, blink: lidAt(t, 1) }, 1, t);
    const a = q(f < 970 ? f * 0.01 : 9.7 + (f - 970) * 0.06, 60);
    out.fx.push({ key: `gears${a}`, cw: 600, ch: 600, draw: (p) => fxGears(p, a), x: GEARS[0], y: GEARS[1], z: GEARS[2], w: 0.8, h: 0.8, face: 0 });
  }
};

// ---- the winter street (everyone yawns) and the desert street (nobody does; the one who tries gets hot air) ----
const winter = (f: number, t: number, out: Stage, cam: CamInfo) => {
  WIN_P.forEach((at, i) => standY(out, cam, who(30 + i, WINTER_O[i], `win${i}`), at, f, t, 646 + i * 14, "smile", "smile_closed", { facing: i === 1 ? 0 : i ? -1 : 1 }));
  const ph = q((f / 90) % 1, 45);
  fxAt(out, `snow${ph}`, 1000, 1000, (p) => fxSnow(p, ph), toward(cam, WIN_P[1][0], D0 + 1.6, WIN_P[1][2], 1.8), 3.4, 3.4, 0, true);
};
const desert = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  DES_P.forEach((at, i) => {
    if (id === 13 && i === 1) {
      const y = yawnAt(f, 796, 22, "nervous", "pained");
      stand(out, cam, who(40 + i, DESERT_O[i], `des${i}`), at, { expr: y.expr, armsUp: y.arms, headTilt: y.tilt, facing: 0 }, 1, t);
    } else stand(out, cam, who(40 + i, DESERT_O[i], `des${i}`), at, { expr: i === 2 ? "pained" : "nervous", facing: i ? -1 : 1, blink: lidAt(t, 40 + i) }, 1, t);
  });
  const ph = q((f / 40) % 1, 20);
  fxAt(out, `heat${ph}`, 600, 600, (p) => fxHeat(p, ph), toward(cam, DESERT.x + 0.4, D0 + 1.4, -1.2, 0.5), 3.0, 3.0, 0, true);
  fxAt(out, `sun${q((f / 200) % 1, 20)}`, 400, 400, (p) => fxSun(p, q((f / 200) % 1, 20)), [DESERT.x + 3.5, D0 + 8.5, -14], 3.6, 3.6, 0, true);
  if (id === 13 && f >= 796 && f < 830) {
    const k = q((f - 796) / 34, 17);
    fxAt(out, `puff${k}`, 300, 300, (p) => fxHotPuff(p, k), toward(cam, DES_P[1][0] + 0.18 - 0.15 * k, D0 + 1.52, DES_P[1][2], 0.35), 0.45, 0.45, 0, true);
  }
};

// ---- the plane door; the start line ----
const plane = (f: number, t: number, out: Stage, cam: CamInfo) => {
  standY(out, cam, who(50, JUMP_O, "jump0"), JUMPER, f, t, 851, "stare", "grin", { facing: 1 });
  standY(out, cam, who(51, { ...JUMP_O, cap: "#5a6640" }, "jump1"), JUMPER2, f, t, null, "nervous", "nervous", { facing: 1 });
};
const track = (f: number, t: number, out: Stage, cam: CamInfo) => {
  LANES.forEach((at, i) => standY(out, cam, who(60 + i, SPRINT_O[i], `spr${i}`), [at[0], D0, at[2] + (i - 1) * 1.1], f, t, i === 1 ? 897 : null, i === 1 ? "neutral" : "stern", "smug", { facing: -1, wave: i === 2 ? 0.4 : undefined }));
};

// ---- the park rings: family yawns first, then friends; strangers barely notice ----
const park = (f: number, t: number, out: Stage, cam: CamInfo) => {
  const X = PARK.x;
  standY(out, cam, SAM_W, [X, D0, 0], f, t, 1084, "neutral", "smile", { facing: 0 });
  const ring = (r: number, n: number, a0: number) => Array.from({ length: n }, (_, i) => [X + Math.sin(a0 + (i / n) * Math.PI * 2) * r, D0, Math.cos(a0 + (i / n) * Math.PI * 2) * r] as V3);
  const fam = ring(RING_R[0], 2, 0.9), fr = ring(RING_R[1], 3, 0.4), st = ring(RING_R[2], 4, 0.15);
  standY(out, cam, who(70, MUM_O, "mum", SEED.mum), fam[0], f, t, 1102, "smile", "smile_closed");
  standY(out, cam, who(71, DAD_O, "dad", SEED.dad), fam[1], f, t, 1106, "smile", "smile_closed");
  fr.forEach((at, i) => standY(out, cam, who(72 + i, FRIENDS_O[i], `fr${i}`), at, f, t, 1116 + i * 4, "smile", "smile"));
  st.forEach((at, i) => standY(out, cam, who(76 + i, STRANGERS_O[i], `st${i}`), at, f, t, null, "neutral", "neutral", { look: i % 2 ? 1 : -1, ...(f >= 1146 ? { expr: "meh" as Expr } : {}) }));
};

// ---- the nursery: the teacher yawns; only the four-year-old catches it ----
const nursery = (f: number, t: number, out: Stage, cam: CamInfo) => {
  standY(out, cam, who(80, TEACH_O, "teach"), TEACH, f, t, 1182, "smile", "smile");
  TOTS.forEach((at, i) => sitY(out, cam, who(81 + i, TOTS_O[i], `tot${i}`), at, f, t, i === 2 ? 1214 : null, i === 1 ? "stare" : "neutral", "grin", { facing: i < 2 ? 1 : -1 }, i === 2 ? 0.95 : 0.78));
};

// ---- Sam's room: Sam yawns on the bed, the dog catches it ----
const home = (f: number, t: number, out: Stage, cam: CamInfo) => {
  if (insertShot(20, f)) {
    const n = Math.round(21 * smooth01((f - 1271) / 24));
    insert(out, 20, f, `dogs${n}`, 900, 1200, (p) => fxDogs(p, n), 0.66);
    return;
  }
  sitY(out, cam, SAM_W, [SIT[0], SIT[1], SIT[2]], f, t, 1250, "meh", "smile", { facing: 1 });
  const dy = f < 1308 ? 0 : f < 1316 ? (f - 1308) / 8 : f < 1336 ? 1 : Math.max(0, 1 - (f - 1336) / 8);
  const k = q(dy, 8), tail = q((f / 10) % 1, 10), bl = q(lidAt(t, 90), 4);
  creature(out, cam, `dog${k}_${tail}_${bl}`, (p) => drawDog(p, { yawn: k, blink: bl, tail, look: -1 }), DOG, 0.4);
};

// ---- the ultrasound room ----
const ultra = (f: number, t: number, out: Stage, cam: CamInfo) => {
  const [sx, sy, sz] = SCREEN;
  const mom = f >= 1412 && f < 1440 ? 1 : 0, baby = q(f < 1428 ? 0 : f < 1436 ? (f - 1428) / 8 : f < 1452 ? 1 : Math.max(0, 1 - (f - 1452) / 8), 8);
  out.fx.push({ key: `ultra${baby}_${mom}`, cw: 1200, ch: 740, draw: (p) => fxUltra(p, baby, mom), x: sx, y: sy, z: sz + 0.03, w: SCREEN_W, h: SCREEN_H, face: 0 });
  sitY(out, cam, who(95, MOTHER_O, "mother"), MOTHER_P, f, t, 1412, "smile", "smile", { facing: 1 });
  standY(out, cam, who(96, SONO_O, "sono"), SONO, f, t, null, f >= 1436 ? "shock" : "smile", "smile", { facing: -1, look: -1 });
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "train") train(id, f, t, out, cam);
  if (s.crowd === "brain") brainY(id, f, t, out, cam);
  if (s.crowd === "winter") winter(f, t, out, cam);
  if (s.crowd === "desert") desert(id, f, t, out, cam);
  if (s.crowd === "plane") plane(f, t, out, cam);
  if (s.crowd === "track") track(f, t, out, cam);
  if (s.crowd === "park") park(f, t, out, cam);
  if (s.crowd === "class") nursery(f, t, out, cam);
  if (s.crowd === "room") home(f, t, out, cam);
  if (s.crowd === "lab") ultra(f, t, out, cam);
  void fxGlow; void fxZzz;
  return out;
};
const smooth01 = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export { FPS, D0 };
