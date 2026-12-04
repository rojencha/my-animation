// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxPuff, Outfit, Expr, FrontOpts, SideOpts, Prop, SKIN, standFrame } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, camAt, insertShot, MAYA_LAB, HOLDER, MONITOR_T, MAYA_HOME, HUSB_HOME, COUPLE_HEAD_Y, SEATS, MAYA_SEAT, HUSB_SEAT } from "./story";
import { fxZzz } from "./fxalarm";
import { fxHands, heart, fxThreat, fxWaves, fxBeats, fxPain, fxWindow, fxTV, fxLamp } from "./fxhands";
import { SEED, MAYA_O, HUSB_O, TECH_O, DENT_O } from "./looks_hands";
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
// "Lending a Hand": the cast per place (looks_hands.ts: one outfit + one face seed per person)
// ======================================================================================================
const MAYA_W: Who = { i: 1, o: MAYA_O, okey: "maya", seed: SEED.maya };
const HUSB_W: Who = { i: 2, o: HUSB_O, okey: "husb", seed: SEED.husb };
const smooth01 = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
/** a small pair of clasped hands between two people (the same drawing as the close-up) */
const clasp = (out: Stage, cam: CamInfo, at: V3, size = 0.34, glow = 0) => fxAt(out, `clasp${q(glow, 4)}`, 900, 1200, (p) => fxHands(p, 1, 0, glow), toward(cam, at[0], at[1], at[2], 0.25), size, size * 1.33, 0, false);

// ---- home: the sofa (and the hands close-ups) ----
const home = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const night = id === 10;
  const mE: Expr = id === 10 ? "scared" : id === 8 ? "relief" : id === 7 ? (f < 700 ? "neutral" : "relief") : "smile";
  const hE: Expr = id === 10 ? "nervous" : id === 8 ? (f < 800 ? "pained" : "smile") : "smile";
  sit(out, cam, MAYA_W, MAYA_HOME, { expr: mE, facing: 1, look: 1, blink: lidAt(t, 1) }, t);
  sit(out, cam, HUSB_W, HUSB_HOME, { expr: hE, facing: -1, look: -1, blink: lidAt(t, 2) }, t);
  const mid: V3 = [(MAYA_HOME[0] + HUSB_HOME[0]) / 2, D0 + 0.95, MAYA_HOME[2]];
  if (id === 1 || id === 13) {
    const k = id === 1 ? q(smooth01((f - 8) / 20), 12) : 1, zap = id === 1 && f >= 86 && f < 100 ? q(1 - (f - 86) / 14, 7) : 0, glow = id === 1 ? q(smooth01((f - 30) / 30), 10) : 1;
    insert(out, id, f, `hands${k}_${zap}_${glow}`, 900, 1200, (p) => fxHands(p, k, zap, glow), 0.9);
    return;
  }
  clasp(out, cam, mid, 0.3, id === 12 ? 1 : 0.4);
  const above: V3 = [mid[0], COUPLE_HEAD_Y + 0.42, mid[2]];
  if (id === 7) {
    const k = q(smooth01((f - 600) / 52), 12), ph = q((f / 40) % 1, 20);
    if (f >= 570) fxAt(out, `waves${k}_${ph}`, 900, 360, (p) => fxWaves(p, k, ph), toward(cam, above[0], above[1], above[2], 0.2), 0.95, 0.38, 0, true);
    const lv = q(0.85 - 0.6 * smooth01((f - 700) / 24), 20);
    if (f >= 660) fxAt(out, `pain${lv}`, 300, 600, (p) => fxPain(p, lv), toward(cam, mid[0] + 0.78, D0 + 1.2, mid[2], 0.2), 0.2, 0.4, 0, false);
  }
  if (id === 8) {
    const ph = q((f / 40) % 1, 20);
    if (f < 818) fxAt(out, `wavesG${ph}`, 900, 360, (p) => fxWaves(p, 1, ph, q(smooth01((f - 760) / 20), 6)), toward(cam, above[0], above[1], above[2], 0.2), 0.95, 0.38, 0, true);
    else { const k = q(smooth01((f - 822) / 30), 12), ph2 = q((f / 28) % 1, 28); fxAt(out, `beats${k}_${ph2}`, 900, 300, (p) => fxBeats(p, k, ph2), toward(cam, above[0], above[1], above[2], 0.2), 0.95, 0.32, 0, true); }
  }
  if (night) { const fl = q(0.5 + 0.5 * Math.sin(f * 1.7), 4); fxAt(out, `tv${fl}`, 400, 400, (p) => fxTV(p, fl), toward(cam, mid[0], D0 + 0.8, mid[2], 0.3), 1.1, 1.1, 0, true); }
  if (id === 12 && f >= 1017) { const k = pop(t, 1017 / FPS); for (const dx of [-0.25, 0.25]) fxAt(out, `heart${q(k, 8)}`, 200, 200, (p) => heart(p, 100, 100, 70, "#ff6a8a"), toward(cam, mid[0] + dx, COUPLE_HEAD_Y + 0.35, mid[2], 0.2), 0.16 * k, 0.16 * k, 0, false); }
};

// ---- the scan lab (and the dentist quick cut) ----
const labH = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const [mx, my, mz] = MAYA_LAB;
  const dentist = id === 9;
  const holder = id === 4 ? 1 : id === 5 || id === 6 || dentist ? 2 : 0;
  const mE: Expr = dentist ? "scared" : id === 2 ? "nervous" : id === 3 ? (f < 262 ? "nervous" : "scared") : id === 4 ? "nervous" : id === 5 ? (f < 420 ? "nervous" : "relief") : "smile";
  sit(out, cam, MAYA_W, MAYA_LAB, { expr: mE, facing: 1, look: holder ? 1 : 0, blink: lidAt(t, 1), wave: holder ? 0.35 : undefined }, t);
  if (holder === 1) stand(out, cam, { i: 3, o: TECH_O, okey: "tech", seed: SEED.tech }, HOLDER, { expr: "meh", facing: -1, look: -1, wave: 0.4, blink: q(0.4 + 0.3 * lidAt(t, 3), 4) }, 1, t);
  if (holder === 2) stand(out, cam, HUSB_W, HOLDER, { expr: id === 6 ? "smile" : "smile_closed", facing: -1, look: -1, wave: 0.4, blink: lidAt(t, 2) }, 1, t);
  if (holder) clasp(out, cam, [(mx + HOLDER[0]) / 2 + 0.05, D0 + 0.98, (mz + HOLDER[2]) / 2], 0.24, holder === 2 ? 0.5 : 0);
  if (dentist) {
    stand(out, cam, { i: 4, o: DENT_O, okey: "dentist" }, [mx - 0.38, D0, mz - 0.3], { expr: "smile", facing: 1, look: 1, wave: 0.5 }, 1, t);
    fxAt(out, "dlamp", 400, 300, fxLamp, toward(cam, mx - 0.12, D0 + 1.72, mz + 0.05, 0.2), 0.45, 0.34, 0, true);
    return;
  }
  // the threat monitor
  let lv = 0.3, who: 0 | 1 | 2 | 3 = 0;
  if (id === 2) lv = 0.3 + 0.1 * Math.sin(f * 0.2);
  if (id === 3) lv = 0.35 + 0.65 * smooth01((f - 262) / 16);
  if (id === 4) { who = 1; lv = 1 - 0.35 * smooth01((f - 342) / 14); }
  if (id === 5) { who = 2; lv = 0.65 - 0.45 * smooth01((f - 416) / 14); }
  if (id === 6) { who = 3; lv = 0.2 - 0.12 * smooth01((f - 488) / 14); }
  const L = q(lv, 30);
  out.fx.push({ key: `threat${L}_${who}`, cw: 840, ch: 600, draw: (p) => fxThreat(p, L, who), x: MONITOR_T[0], y: MONITOR_T[1], z: MONITOR_T[2], w: 0.84, h: 0.6, face: 0 });
  // the tiny zap at her hand
  if ((id === 2 && f >= 190 && f < 202) || (id === 3 && f >= 262 && f < 272)) { const k = q(((f % 6) / 6), 6); fxAt(out, `zap${k}`, 900, 1200, (p) => fxHands(p, 0, 0.6 + 0.4 * k, 0), toward(cam, mx + 0.15, D0 + 0.95, mz, 0.3), 0.3, 0.4, 0, true); }
};

// ---- the plane (quick cut) ----
const plane = (f: number, t: number, out: Stage, cam: CamInfo) => {
  sit(out, cam, MAYA_W, MAYA_SEAT, { expr: "nervous", facing: 1, look: 1, headTilt: q(4 * Math.sin(f * 0.6), 4), blink: lidAt(t, 1) }, t);
  sit(out, cam, HUSB_W, HUSB_SEAT, { expr: "smile_closed", facing: -1, look: -1, headTilt: q(4 * Math.sin(f * 0.6 + 1), 4), blink: lidAt(t, 2) }, t);
  clasp(out, cam, [SEATS.x, D0 + 0.85, SEATS.z + 0.05], 0.24, 0.4);
  const ph = q((f / 30) % 1, 30);
  out.fx.push({ key: `win${ph}`, cw: 300, ch: 420, draw: (p) => fxWindow(p, ph), x: SEATS.x + 0.02, y: D0 + 1.55, z: SEATS.z - 0.69, w: 0.3, h: 0.42, face: 0 });
  out.fx.push({ key: `win2${ph}`, cw: 300, ch: 420, draw: (p) => fxWindow(p, (ph + 0.4) % 1), x: SEATS.x + 0.95, y: D0 + 1.35, z: SEATS.z - 0.69, w: 0.36, h: 0.5, face: 0 });
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "room") home(id, f, t, out, cam);
  if (s.crowd === "lab") labH(id, f, t, out, cam);
  if (s.crowd === "sky") plane(f, t, out, cam);
  void fxZzz; void insertShot; void lerp3;
  return out;
};
export { FPS, D0 };
