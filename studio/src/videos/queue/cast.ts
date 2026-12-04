// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxPuff, Outfit, Expr, FrontOpts, SideOpts, Prop, SKIN, standFrame } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, camAt, insertShot, LANE_X, FRONT_Z, GAP_Z, NINA_MID, NINA_LEFT, NINA_HEAD_Y, SHOP_CLOCK, SNAKE, snakeMode, MINI_N, BOARD_W, OPS, ERLANG, PORT, BRAIN, SCREEN, SCREEN_W, SCREEN_H } from "./story";
import { fxZzz } from "./fxalarm";
import { fxBadge, fxCrown, fxCoins, fxScore, fxClock, fxSwitchboard, fxSums, fxQuestion, fxMath } from "./fxqueue";
import { SEED, NINA_O, MINI_O, SHOPPERS_O, OP_O, ERLANG_O, COINS_O } from "./looks_queue";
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
// "The Slow Line": the cast per place (looks_queue.ts: one outfit + one face seed per person)
// ======================================================================================================
const NINA_W: Who = { i: 1, o: NINA_O, okey: "nina", seed: SEED.nina };
const MINI_W: Who = { i: 1, o: MINI_O, okey: "miniN", seed: SEED.nina };
const smooth01 = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** lane speeds (m/s) per shot: [left, middle, right] */
const SPEED: Record<number, [number, number, number]> = {
  1: [0.9, 0, 0.8], 2: [0.5, 0, 0], 3: [0.12, 0.06, 0.1], 4: [0.15, 0.05, 0.12], 5: [0.6, 0.05, 0.5], 7: [0.0, 0.0, 0.2], 8: [0, 0.4, 0.2],
};
/** where Nina is in a shop shot (lane index + slot), and whether she is walking */
const ninaAt = (id: number, f: number): { at: V3; walking: boolean } => {
  if (id === 3) { const k = smooth01((f - 222) / 24); return { at: lerpV([LANE_X[1] + 1.6, D0, NINA_MID[2] + 0.4], NINA_MID, k), walking: k > 0 && k < 1 }; }
  if (id === 7) { const k = smooth01((f - 564) / 26); return { at: lerpV(NINA_MID, NINA_LEFT, k), walking: k > 0 && k < 1 }; }
  if (id === 8) return { at: NINA_LEFT, walking: false };
  return { at: NINA_MID, walking: false };
};
/** the generic shoppers flowing through one lane; `skipSlot` leaves Nina's place empty */
const laneShoppers = (out: Stage, cam: CamInfo, lane: number, p: number, skipSlot: number | null, t: number, happy: boolean, coinSlot = false) => {
  const cyc = Math.floor(p / GAP_Z), off = p - cyc * GAP_Z;
  for (let k = -3; k < 6; k++) {
    if ((skipSlot !== null && k === skipSlot && p < GAP_Z * 0.5) || (coinSlot && k === 0)) continue;
    const z = FRONT_Z - GAP_Z * k + off;
    const gone = clamp01((z - (FRONT_Z + 0.3)) / 0.45); // served: a few steps past the register, then they shrink away
    if (gone >= 0.95) continue;
    const idx = ((((k + cyc) % 8) + 8) + lane * 3) % 8, o = SHOPPERS_O[idx];
    stand(out, cam, { i: 50 + idx, o, okey: `shop${idx}` }, [LANE_X[lane], D0, z], { expr: happy ? "smile" : k % 2 ? "meh" : "neutral", mode: off > 0.02 && off < GAP_Z - 0.02 ? "stroll" : "stand", phase: (z * 1.6) % 1, facing: 0, blink: lidAt(t, 50 + idx) }, q(1 - gone, 10), t);
  }
};

// ---- the supermarket ----
const shopQ = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  out.fx.push({ key: `clock${q(((f / 30) * (id === 8 ? 0.3 : 2)) % 60, 60)}`, cw: 400, ch: 400, draw: (p) => fxClock(p, q(((f / 30) * (id === 8 ? 0.3 : 2)) % 60, 60)), x: SHOP_CLOCK[0], y: SHOP_CLOCK[1], z: SHOP_CLOCK[2] + 0.02, w: 0.5, h: 0.5, face: 0 });
  const s = SHOTS[id - 1];
  if (snakeMode(id)) {
    // one snake line: everyone shuffles forward evenly; Nina is fifth, then nearer the front
    const segs: number[] = [0]; for (let i = 1; i < SNAKE.length; i++) segs.push(segs[i - 1] + Math.hypot(SNAKE[i][0] - SNAKE[i - 1][0], SNAKE[i][1] - SNAKE[i - 1][1]));
    const along = (sv: number): V3 => { if (sv < 0) return [SNAKE[0][0], D0, SNAKE[0][1] - sv]; let i = 1; while (i < segs.length - 1 && segs[i] < sv) i++; const u = clamp01((sv - segs[i - 1]) / (segs[i] - segs[i - 1])); return [SNAKE[i - 1][0] + (SNAKE[i][0] - SNAKE[i - 1][0]) * u, D0, SNAKE[i - 1][1] + (SNAKE[i][1] - SNAKE[i - 1][1]) * u]; };
    const prog = 0.15 * Math.max(0, f - 883) / 30, cyc = Math.floor(prog / 0.7);
    for (let k = 0; k < 12; k++) {
      const sv = 0.7 * k - (prog % 0.7) + 0.2;
      if (sv < -1.6 || sv > segs[segs.length - 1]) continue;
      const g = k + cyc, isNina = g === 2;
      if (isNina) stand(out, cam, NINA_W, along(sv), { expr: id === 10 ? (f < 970 ? "neutral" : "relief") : f < 1080 ? "smile" : "grin", facing: 0, look: 0, wave: id === 11 && f >= 1045 && f < 1080 ? 0.5 : undefined, blink: lidAt(t, 1) }, 1, t);
      else { const idx = ((g % 8) + 8) % 8; stand(out, cam, { i: 50 + idx, o: SHOPPERS_O[idx], okey: `shop${idx}` }, along(sv), { expr: k % 3 ? "smile" : "neutral", mode: "stroll", phase: (sv * 1.4) % 1, facing: 0, blink: lidAt(t, 50 + idx) }, 1, t); }
    }
    return;
  }
  const sp = SPEED[id] ?? [0.2, 0.1, 0.2], df = Math.max(0, f - s.a) / 30;
  const nn = ninaAt(id, f);
  for (let lane = 0; lane < 3; lane++) {
    let p = sp[lane] * df;
    if (id === 7 && lane === 1) p = 0.75 * Math.max(0, (f - 600) / 30); // the moment she leaves, her old lane zooms
    const ninaSlot = (lane === 1 && (id < 7 || (id === 7 && f < 580))) || (lane === 0 && (id === 8 || (id === 7 && f >= 580))) ? 1 : null;
    laneShoppers(out, cam, lane, p, ninaSlot, t, sp[lane] > 0.4 || (id === 7 && lane === 1 && f >= 600), lane === 1 && id <= 5);
  }
  if (id <= 5) stand(out, cam, { i: 49, o: COINS_O, okey: "coins" }, [LANE_X[1], D0, FRONT_Z], { expr: id === 1 ? "nervous" : "neutral", facing: 1, look: 1 }, 0.82, t);
  // Nina
  const e: Expr = id === 1 ? "meh" : id === 2 ? (f < 146 ? "stare" : "meh") : id === 3 ? "smile" : id === 4 ? "neutral" : id === 5 ? (f < 374 ? "neutral" : "pained")
    : id === 7 ? (f < 600 ? "smug" : "shock") : "meh";
  stand(out, cam, NINA_W, nn.at, { expr: e, mode: nn.walking ? "stroll" : "stand", phase: (f / 15) % 1, facing: nn.walking ? -1 : 0, blink: e === "shock" ? 0 : id === 8 ? q(lidAt(t, 1) * 0.5 + 0.35, 4) : lidAt(t, 1) }, 1, t);
  const head: V3 = [nn.at[0], NINA_HEAD_Y, nn.at[2]];
  // fx: the coin counter's coins (hook), math symbols (2), the 1-in-3 badge (4), the crown over the winning lane (5)
  if (id === 1) { const ph = q((f / 20) % 1, 6); fxAt(out, `coins${ph}`, 300, 200, (p) => fxCoins(p, ph), [LANE_X[1] + 0.3, D0 + 0.98, FRONT_Z + 0.1], 0.3, 0.2, 0, false); }
  if (id === 2 && f >= 146) { const ph = q(((f - 146) / 40) % 1, 40); fxAt(out, `math${ph}`, 500, 500, (p) => fxMath(p, ph), toward(cam, head[0], head[1] - 0.05, head[2], 0.2), 0.75, 0.75, 0, true); }
  if (id === 4 && f >= 296) { const k = pop(t, 296 / FPS); fxAt(out, `b13${q(k, 8)}`, 600, 300, (p) => fxBadge(p, "1 in 3", "#3f6fb5"), [LANE_X[1], D0 + 1.95, NINA_MID[2] - 0.6], 1.0 * k, 0.5 * k, 0, false); }
  if (id === 5 && f >= 372) { const k = pop(t, 372 / FPS); for (const lane of [0, 2]) fxAt(out, `crown${q(k, 8)}`, 300, 220, fxCrown, [LANE_X[lane], D0 + 2.0, FRONT_Z - 0.2], 0.4 * k, 0.29 * k, 0, false); }
  if (id === 7 && f >= 604) { const k = pop(t, 604 / FPS); fxAt(out, `q${q(k, 8)}`, 300, 400, fxQuestion, beside(cam, head, 0.2, 0.2, 0.25), 0.15 * k, 0.2 * k); }
};

// ---- inside her head: the unfair scoreboard ----
const brainQ = (f: number, t: number, out: Stage, cam: CamInfo) => {
  const losses = (f >= 410 ? 1 : 0) + (f >= 458 ? 1 : 0) + (f >= 482 ? 1 : 0), fade = q(smooth01((f - 524) / 20), 10);
  out.fx.push({ key: `score${losses}_${fade}`, cw: 800, ch: 600, draw: (p) => fxScore(p, losses, fade), x: BOARD_W[0], y: BOARD_W[1], z: BOARD_W[2], w: 1.3, h: 0.98, face: 0 });
  const e: Expr = f < 450 ? "stern" : f < 524 ? "smug" : "grin";
  stand(out, cam, MINI_W, MINI_N, { expr: e, wave: (f >= 405 && f < 420) || (f >= 452 && f < 466) || (f >= 476 && f < 490) ? 0.75 : undefined, facing: -1, look: -1, blink: lidAt(t, 1) }, 1, t);
  out.fx.push({ key: "portShop", cw: 600, ch: 600, draw: (p) => { p.ell(300, 300, 296, 296, "#bfe0d6", 10); for (let i = 0; i < 3; i++) p.poly([[100 + i * 150, 600], [140 + i * 150, 600], [140 + i * 150, 380], [100 + i * 150, 380]], "#3f6fb5", 4); }, x: PORT.x, y: PORT.y, z: BRAIN.z0 + 0.07, w: PORT.r * 2, h: PORT.r * 2, face: 0 });
};

// ---- 1909: the exchange (sepia in the composition) ----
const exchange = (f: number, t: number, out: Stage, cam: CamInfo) => {
  const [sx, sy, sz] = SCREEN;
  const ph = q((f / 24) % 1, 24);
  out.fx.push({ key: `board${ph}`, cw: 1200, ch: 740, draw: (p) => fxSwitchboard(p, ph), x: sx, y: sy, z: sz + 0.03, w: SCREEN_W, h: SCREEN_H, face: 0 });
  OPS.forEach((at, i) => stand(out, cam, { i: 60 + i, o: OP_O[i], okey: `op${i}` }, at, { expr: i ? "nervous" : "stare", wave: ((f >> 4) + i) % 2 ? 0.7 : 0.4, facing: i ? 1 : -1, look: i ? 1 : -1 }, 1, t));
  stand(out, cam, { i: 62, o: ERLANG_O, okey: "erlang", seed: SEED.erlang }, ERLANG, { expr: f < 812 ? "neutral" : "smug", wave: f >= 812 ? 0.5 : undefined, facing: 0, blink: lidAt(t, 62) }, 1, t);
  if (f >= 812) { const k = pop(t, 812 / FPS); fxAt(out, `sums${q(k, 8)}`, 400, 300, fxSums, [ERLANG[0] + 0.3, D0 + 1.25, ERLANG[2] + 0.15], 0.36 * k, 0.27 * k, 0.1, false); }
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "shop") shopQ(id, f, t, out, cam);
  if (s.crowd === "brain") brainQ(f, t, out, cam);
  if (s.crowd === "lab") exchange(f, t, out, cam);
  void fxZzz; void insertShot; void lerp3;
  return out;
};
export { FPS, D0 };
