// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxPuff, Outfit, Expr, FrontOpts, SideOpts, Prop, SKIN, standFrame } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, camAt, balloonAt, PAD, MAPT, RADIO, PLANT, FOREST, EDITOR, REPORTER, PHOTOG, ANNOUNCER, GIRL_A, GEO } from "./story";
import { fxSpark, fxQuestion } from "./fxalarm";
import { fxRange, fxDots, fxNo, fxScope, fxSandMap } from "./fxballoon";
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

// ---- the launch beach ----
const beach = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  if (id === 1) {
    if (f >= 84) return; // the wide sky full of balloons: the crew is lost in the distance
    const let_go = f >= 22, up = clamp01((f - 22) / 30);
    const spots: V3[] = [[PAD[0] - 2.4, D0, PAD[2] + 2.4], [PAD[0] + 2.3, D0, PAD[2] + 2.6], [PAD[0] - 0.9, D0, PAD[2] + 3.6], [PAD[0] + 1.0, D0, PAD[2] + 3.9]];
    spots.forEach((at, i) => stand(out, cam, { i: 20 + i, o: i < 2 ? SOLDIER : GIRLS[i], okey: `crew${i}` }, at, {
      expr: let_go ? (i % 2 ? "shock" : "grin") : "meh", armsUp: let_go ? up * (i % 2 ? 1 : 0.6) : 0, look: (i % 2 ? -1 : 1) * 0.5, headTilt: let_go ? -6 * up : 0, facing: i % 2 ? -1 : 1,
    }, 1, t));
    stand(out, cam, { i: 24, o: OFFICER, okey: "officerB" }, [PAD[0] + 3.4, D0, PAD[2] + 1.2], { expr: let_go ? "smug" : "stern", wave: let_go ? 0.4 + 0.3 * Math.sin(f / 5) : undefined, facing: -1 }, 1, t);
  } else {
    // April 1945, sunset: two soldiers fold the deflated balloon, the officer looks away
    stand(out, cam, { i: 20, o: SOLDIER, okey: "crew0" }, [PAD[0] - 0.5, D0, PAD[2] + 1.6], { expr: "meh", tilt: 6 + 2 * Math.sin(f / 9), facing: 1 }, 1, t);
    stand(out, cam, { i: 21, o: SOLDIER, okey: "crew1" }, [PAD[0] + 3.2, D0, PAD[2] + 1.2], { expr: "pained", tilt: -5, facing: -1 }, 1, t);
    stand(out, cam, { i: 24, o: OFFICER, okey: "officerB" }, [PAD[0] + 1.6, D0, PAD[2] + 3.4], { expr: "meh", headTilt: 8, look: -1 }, 1, t);
  }
};

// ---- the newsroom ----
const news = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const ed = (fo: FrontOpts) => stand(out, cam, { i: 30, o: EDITOR_O, okey: "editor" }, EDITOR, { facing: 1, ...fo }, 1, t);
  if (id === 2) ed({ expr: f < 130 ? "smug" : "meh", shush: clamp01((f - 124) / 12), headTilt: -3 });
  else if (id === 8) { /* the wall map only */ }
  else if (id === 15) ed({ expr: "meh", shush: 1, headTilt: 2 });
  else if (id === 10) {
    if (f < 1017) ed({ expr: f < 996 ? "neutral" : "shock", prop: "handset", headTilt: f < 996 ? 0 : -4 });
    else ed({ expr: f < 1070 ? "stern" : "meh", shush: clamp01((f - 1066) / 10), wave: f < 1066 ? 0.5 + 0.4 * Math.sin(f / 4) : undefined });
    const no = (f0: number) => (f >= f0 ? 1 : 0);
    stand(out, cam, { i: 31, o: REPORTER_O, okey: "reporter" }, REPORTER, { expr: no(1099) ? "pained" : "grin", prop: f < 1104 ? "news" : null, facing: -1, tilt: no(1099) ? -4 : 0 }, 1, t);
    stand(out, cam, { i: 32, o: PHOTOG_O, okey: "photog" }, PHOTOG, { expr: no(1119) ? "nervous" : "smile", prop: f < 1123 ? "camera" : null, facing: -1, headTilt: no(1119) ? 5 : 0 }, 1, t);
    stand(out, cam, { i: 33, o: ANNOUNCER_O, okey: "announcer" }, ANNOUNCER, { expr: no(1141) ? "meh" : "laugh", shush: clamp01((f - 1137) / 5), facing: 1 }, 1, t);
    // the three "No" stamps over each character's thing
    const stamp = (f0: number, icon: number, at: V3) => { const k = clamp01((f - f0 + 4) / 9); if (f >= f0 - 4 && f < f0 + 22) fxAt(out, `no${icon}${q(k, 20)}`, 400, 400, (p) => fxNo(p, icon, k), beside(cam, at, -0.28, 1.12, 0.35), 0.3, 0.3); };
    stamp(1099, 0, REPORTER); stamp(1119, 1, PHOTOG); stamp(1141, 2, ANNOUNCER);
  }
};

// ---- the command room ----
const cmd = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  if (id === 3) {
    const point = f < 202 ? 0.5 + 0.3 * Math.sin(f / 6) : undefined;
    stand(out, cam, { i: 40, o: OFFICER, okey: "officer" }, [MAPT[0] - 0.75, D0, MAPT[2] + 0.75], { expr: f < 214 ? "stern" : "pained", wave: point, armsUp: f >= 214 ? 0.35 : 0, facing: 1 }, 1, t);
    stand(out, cam, { i: 41, o: OFFICER2, okey: "officer2" }, [MAPT[0] + 0.85, D0, MAPT[2] - 0.85], { expr: f < 214 ? "meh" : "nervous", facing: -1 }, 1, t);
    if (f >= 202) { const k = clamp01((f - 206) / 30); out.fx.push({ key: `range${q(k, 30)}`, cw: 900, ch: 560, draw: (p) => fxRange(p, k), x: MAPT[0], y: MAPT[1] + 0.012, z: MAPT[2], w: 1.9, h: 1.15, flat: true }); }
  } else {
    stand(out, cam, { i: 40, o: OFFICER, okey: "officer" }, [RADIO[0] - 1.0, D0, RADIO[2] + 0.75], { expr: f < 1222 ? "stare" : "meh", look: 1, headTilt: 5, armsUp: f >= 1222 ? 0.3 : 0, facing: 1 }, 1, t);
    stand(out, cam, { i: 41, o: OFFICER2, okey: "officer2" }, [RADIO[0] - 0.1, D0, RADIO[2] + 1.05], { expr: f < 1222 ? "stare" : "smug", look: -1, headTilt: -4, facing: -1 }, 1, t);
    const k = clamp01((f - 1170) / 30);
    if (f >= 1170) fxAt(out, `dots${q(k, 6)}`, 300, 220, (p) => fxDots(p, k), toward(cam, RADIO[0] + 0.3, RADIO[1] + 0.85, RADIO[2], 0.3), 0.55, 0.4);
    const s = pop(t, 1196 / FPS);
    if (s > 0 && f < 1222) fxAt(out, "q", 300, 400, fxQuestion, beside(cam, [RADIO[0] - 1.0, D0, RADIO[2] + 0.75], 0.25, 2.05, 0.2), 0.2 * s, 0.27 * s, 0.15);
  }
};

// ---- the workshop ----
const shop = (f: number, t: number, out: Stage, cam: CamInfo) => {
  const look = f >= 501 ? 0 : 1;
  [GIRL_A, [GIRL_A[0] + 1.6, D0, GIRL_A[2]], [GIRL_A[0] + 3.2, D0, GIRL_A[2]], [GIRL_A[0] + 4.8, D0, GIRL_A[2] + 2.6 + 1.1]].forEach((at, i) => {
    const up = f >= 501 && f < 556;
    stand(out, cam, { i: 50 + i, o: GIRLS[i], okey: `girl${i}` }, at as V3, {
      expr: up ? "shock" : i % 2 ? "smile" : "neutral", prop: up ? null : "brush", look: up ? 0 : look * (i % 2 ? 1 : -1) * 0.3,
      headTilt: up ? -8 : 4 * Math.sin(f / 9 + i), tilt: up ? 0 : 3 * Math.sin(f / 7 + i * 2), armsUp: up ? 0.25 : 0, facing: i % 2 ? -1 : 1,
    }, 1, t);
  });
  const s = pop(t, 455 / FPS);
  if (s > 0 && f < 499) fxAt(out, "puffPaste", 300, 300, (p) => fxPuff(p, 0.2), beside(cam, GIRL_A, 0.35, 0.95, 0.5), 0.25 * s, 0.25 * s);
};

// ---- the sky (no cast: puffs for the sandbag and the gas vent) ----
const sky = (id: number, f: number, out: Stage) => {
  const b = balloonAt(id, f);
  if (!b || id !== 6) return;
  const [x, y, z] = b.pos;
  if (f >= 677 && f < 700) { const k = (f - 677) / 23; fxAt(out, `drop${q(k, 12)}`, 300, 300, (p) => fxPuff(p, k), [x + 0.8, y - 9.6, z + 0.6], 2.2, 2.2); }
  if (f >= 696 && f < 736) { const k = (f - 696) / 40; fxAt(out, `vent${q(k, 20)}`, 300, 300, (p) => fxPuff(p, k), [x, y + 5.6 + 2 * k, z + 0.5], 4.5, 4.5, 0, true); }
};

// ---- the power works ----
const plant = (f: number, t: number, out: Stage) => {
  if (f >= 922 && f < 950) {
    const tw = Math.sin(f * 1.7) * 0.5 + 0.5;
    fxAt(out, `spark${q(tw, 6)}`, 200, 200, (p) => fxSpark(p, tw), [PLANT.x - 1.2, PLANT.wireY + 0.15, PLANT.wireZ + 0.4], 1.6 + 0.5 * tw, 1.6 + 0.5 * tw, f * 0.3);
  }
  void t;
};

// ---- the lab: the geologist, the microscope view, the sand map ----
const geo = (f: number, t: number, out: Stage, cam: CamInfo) => {
  if (f < 1283) stand(out, cam, { i: 60, o: GEOLOGIST, okey: "geo" }, GEO, { expr: f < 1262 ? "stare" : "shock", tilt: f < 1262 ? 8 : 2, facing: 1, look: 1 }, 1, t);
  if (f >= 1287 && f < 1323) { const z = clamp01((f - 1287) / 36); insert(out, 12, f, `scope${q(z, 18)}`, 800, 800, (p) => fxScope(p, z), 0.95); }
  if (f >= 1323) { const k = clamp01((f - 1327) / 40), pin = pop(t, 1377 / FPS); insert(out, 12, f, `sandmap${q(k, 20)}_${q(pin, 8)}`, 900, 900, (p) => fxSandMap(p, k, pin), 0.56); }
};

// ---- the Oregon forest (the victims are shown small, from far away, and never in the moment of the blast) ----
const forest = (f: number, t: number, out: Stage, cam: CamInfo) => {
  if (f >= 1601) return; // the empty blanket, then the memorial stone
  const walk = f < 1553, k = walk ? (f - 1455) / 98 : 1;
  const base: V3 = walk ? [FOREST.x - 2.6 + 2.4 * k, D0, -5.5] : [FOREST.x - 0.4, D0, -5.4];
  [MOTHER, ...KIDS].forEach((o, i) => {
    const at: V3 = [base[0] + (i % 3) * 0.55 - 0.5, D0, base[2] - Math.floor(i / 3) * 0.6 - 0.2 * (i % 2)];
    stand(out, cam, { i: 70 + i, o, okey: `picnic${i}` }, at, { mode: walk ? "stroll" : "stand", phase: (f / 18 + i * 0.3) % 1, expr: walk ? "smile" : "stare", look: walk ? 0 : 1, facing: walk ? 1 : 1 }, i === 0 ? 1 : 0.95, t);
  });
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "beach") beach(id, f, t, out, cam);
  if (s.crowd === "news") news(id, f, t, out, cam);
  if (s.crowd === "cmd") cmd(id, f, t, out, cam);
  if (s.crowd === "shop") shop(f, t, out, cam);
  if (s.crowd === "sky") sky(id, f, out);
  if (s.crowd === "plant") plant(f, t, out);
  if (s.crowd === "lab") geo(f, t, out, cam);
  if (s.crowd === "forest") forest(f, t, out, cam);
  return out;
};
export { FPS, D0 };
