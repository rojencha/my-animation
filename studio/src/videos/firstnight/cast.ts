// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, fxShadow, fxContact } from "./toon";
import { FPS, D0, SHOTS, V3, clamp01, camAt, insertShot, SAM_HEAD, SAM_SIT, SAM_STAND, HCLOCK, HBX, RS, PARKED, samWalk, giuliaAt, SAM_GEL, SAM_DAY, SAM_BAR, MARCO_AT, MACHINE, BAR_TABLES, BAR_CLOCK, SAM_TRAT, LUCA_T, ROSA_T, BEN_HEAD, LENA_AT, EEG, EEG_W, EEG_H, DUCKS, POND, SAM_DOOR } from "./story";
import { fxZzz } from "./fxalarm";
import { fxBrain, BrainOpts, fxSound, fxPrice, fxNoon, fxColosseum, fxEeg, EegMode, fxBeep, fxClipboard, fxTicket, scooter, speedLines, fxClockFace, fxSteam, fxTitle } from "./fxfirst";
import { useCtx, reseed, figure, ctx as ctxOf, Preset } from "./inkpill/cast2d";
import { SAM, MARCO, GIULIA, ROSA, LUCA, LENA, BEN, duck } from "./inkpill/casts/italy";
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
export type ClockCue = { pos: V3; hh: number; mm: number; alarm: number; ring: number; glow: boolean; scale?: number };
export type Stage = { places: Place[]; fx: FxPlace[]; clock?: ClockCue; cal?: CalCue };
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
/** head on the pillow: the figure drawn with its head centre at card (300, 880), clipped below the shoulders, a sheet
 *  fold across them; the card tilts to face the lens (flat when the lens is overhead) */
const HEAD_C = 880, HEAD_DY = (975 - HEAD_C) * SU;
const headOff = (o: Pre, W: number) => { const L = W * (o.legs ?? 1.05), T = W * (o.torso ?? 0.95), H = W * 0.84; return L + T - 0.1 * W - 0.12 * W + H / 2; };
const bedDraw = (o: Pre, W: number, sheet: string, fold: string) => (p: Pen) => {
  const g = p.g, H = W * 0.84;
  g.save(); g.beginPath(); g.rect(0, 0, 600, HEAD_C + H * 0.5 + W * 0.32); g.clip();
  ink2d(p, o, W, 300, HEAD_C + headOff(o, W));
  g.restore();
  // the turned-down sheet over the shoulders, the bedspread beyond it
  const y = HEAD_C + H * 0.5 + W * 0.12;
  g.beginPath(); g.moveTo(300 - W * 0.95, y + W * 0.1); g.quadraticCurveTo(300, y - W * 0.08, 300 + W * 0.95, y + W * 0.1); g.lineTo(300 + W * 0.95, 1000); g.lineTo(300 - W * 0.95, 1000); g.closePath();
  g.fillStyle = fold; g.fill(); g.lineWidth = W * 0.03; g.strokeStyle = "#1b1517"; g.lineJoin = "round"; g.stroke();
  g.beginPath(); g.moveTo(300 - W * 0.95, y + W * 0.3); g.quadraticCurveTo(300, y + W * 0.14, 300 + W * 0.95, y + W * 0.3); g.lineTo(300 + W * 0.95, 1000); g.lineTo(300 - W * 0.95, 1000); g.closePath();
  g.fillStyle = sheet; g.fill(); g.stroke();
};
const inBed = (out: Stage, cam: CamInfo, o: Pre, head: V3, t: number, i: number, sheet = "#efe6d2", fold = "#f6f3ec", W = WH) => {
  const dx = cam.pos.x - head[0], dz = cam.pos.z - head[2], yaw = Math.atan2(dx, dz);
  const elev = Math.atan2(cam.pos.y - head[1], Math.hypot(dx, dz)), pitch = -Math.min(1.4, Math.max(0.15, elev * 0.95));
  // the card origin sits HEAD_DY below the head centre along the tilted card's up axis
  const ux = Math.sin(-pitch) * Math.sin(yaw) * -1, uy = Math.cos(pitch), uz = Math.sin(-pitch) * Math.cos(yaw) * -1;
  const d = cam.pos.distanceTo(tmp.set(...head)), [w, h, k] = tier(d * 0.7);
  const oo = { ...o, blink: lidAt(t, i) >= 1 && o.expr !== "sleep" && o.expr !== "shock" };
  out.places.push({ key: okey(oo, `bed${sheet}${W}`), draw: bedDraw(oo, W, sheet, fold), x: head[0] - ux * HEAD_DY, y: head[1] - uy * HEAD_DY, z: head[2] - uz * HEAD_DY,
    yaw, pitch, size: [w, h, k] });
};
const SAM_BED: Pre = { ...SAM, hat: undefined, over: undefined, behind: undefined };
/** the morning after: hat off, hair wrecked (ink tufts sticking up) */
const tufts = (cx: number, hy: number, W: number, H: number) => {
  const g = (useCtx as unknown as { g?: CanvasRenderingContext2D }).g ?? null; void g;
};
const SAM_WRECK: Pre = { ...SAM_BED, name: "SAM_W", hairOver: (cx: number, hy: number, W: number, H: number) => {
  const g = ctx2();
  for (const [a, l, s] of [[-0.3, 0.16, -1], [-0.08, 0.2, 1], [0.14, 0.17, 1], [0.32, 0.12, 1]] as const) {
    const bx = cx + a * W, by = hy - H * 0.4 - Math.abs(a) * H * 0.1;
    g.beginPath(); g.moveTo(bx - W * 0.07, by + H * 0.05);
    g.bezierCurveTo(bx - W * 0.06, by - l * H, bx + s * W * 0.12, by - l * H * 1.1, bx + s * W * 0.14, by - l * H * 0.45);
    g.quadraticCurveTo(bx + s * W * 0.03, by - l * H * 0.35, bx + W * 0.07, by + H * 0.05); g.closePath();
    g.fillStyle = "#5a3a26"; g.fill(); g.lineWidth = W * 0.02; g.strokeStyle = "#1b1517"; g.lineJoin = "round"; g.stroke();
  }
} };
void tufts;
const arm = (o: Pre, right: [number, [number, number], [number, number]]): Pre => ({ ...o, pose: { ...o.pose, arms: [o.pose.arms[0], right] } });
const cupProp = (hands: Record<number, [number, number]>, W: number) => {
  const c = ctx2(), [x, y] = hands[1];
  c.beginPath(); c.moveTo(x - W * 0.07, y - W * 0.09); c.lineTo(x + W * 0.07, y - W * 0.09); c.quadraticCurveTo(x + W * 0.065, y + W * 0.02, x, y + W * 0.02); c.quadraticCurveTo(x - W * 0.065, y + W * 0.02, x - W * 0.07, y - W * 0.09); c.closePath();
  c.fillStyle = "#fbfaf4"; c.fill(); c.lineWidth = W * 0.02; c.strokeStyle = "#1b1517"; c.stroke();
  c.beginPath(); c.ellipse(x, y - W * 0.09, W * 0.07, W * 0.018, 0, 0, Math.PI * 2); c.fillStyle = "#4a2a18"; c.fill(); c.stroke();
};
const SAM_SIP: Pre = { ...arm(SAM, [1, [0.22, 0.04], [0.04, -0.16]]), name: "SAM_SIP", prop: cupProp, expr: "cool" };
const SAM_POINT: Pre = { ...arm(SAM, [1, [0.26, -0.02], [0.48, -0.1]]), name: "SAM_PT" };
const SAM_GELATO: Pre = { ...arm(SAM, [1, [0.18, 0.08], [0.2, -0.04]]), name: "SAM_GEL", prop: GIULIA.prop };
const SAM_JOY: Pre = { ...SAM, name: "SAM_JOY", pose: { ...SAM.pose, arms: [[-1, [-0.2, 0.0], [-0.32, -0.24]], [1, [0.2, 0.0], [0.32, -0.24]]] } };
const SAM_WALK = (f: number): Pre => ({ ...SAM, name: "SAM_WALK", pose: { ...SAM.pose, step: Math.floor(f / 6) % 2 ? 0.2 : -0.04, lean: 6 } });
const ctx2 = () => ctxOf();

/** a scooter + Giulia: drawn at 1/sc so the card (scaled sc) is ~1.7 m long; faces -x (mirrored), speed lines behind */
const RIDE_SC = 1.55;
const rideDraw = (expr: string, blink: boolean) => (p: Pen) => {
  const g = p.g, W = WH / RIDE_SC, L = 1.72 / (SU * RIDE_SC), x = 300 - L * 0.5, y = 975;
  g.save(); g.translate(600, 0); g.scale(-1, 1);
  speedLines(g, 10, y - L * 0.7, y - L * 0.15, -0);
  ink2d(p, { ...GIULIA, expr, blink, pose: { ...GIULIA.pose, arms: [[-1, [0.1, 0.12], [0.28, 0.02]], [1, [0.16, 0.1], [0.3, 0.0]]] }, prop: undefined }, W, x + L * 0.42, y - L * 0.12);
  scooter(g, x, y, L, "#9fd6c4");
  g.restore();
};
const parkedDraw = (colr: string) => (p: Pen) => { const L = 1.65 / (SU * RIDE_SC); scooter(p.g, 300 - L / 2, 975, L, colr); };

/** a mallard on the water (house ink), card scaled so the drake is ~0.55 m long */
const DUCK_W = 150;
const duckDraw = (sex: "drake" | "hen", eye: "open" | "closed", dir: number) => (p: Pen) => { useCtx(p.g); reseed(sex === "drake" ? 11 : 23); duck(300, 975, DUCK_W, { sex, eye, dir, water: true }); };

const brainOpts = (left: BrainOpts["left"], torch: number, beam: number, z: number, label = false): BrainOpts => ({ left, right: "sleep", torch, beam, z, label });
const brainKey = (o: BrainOpts) => `brain|${o.left}|${q(o.torch, 10)}|${q(o.beam, 4)}|${q(o.z, 6)}|${o.label}`;
/** the X-ray brain card hovering over a head, popping in at f0 */
const brainAt = (out: Stage, cam: CamInfo, head: V3, f: number, f0: number, o: BrainOpts, size = 0.62, up = 0.42) => {
  if (f < f0) return;
  const k = pop(f / FPS, f0 / FPS);
  const fx = head[0] - cam.pos.x, fy = head[1] - cam.pos.y, fz = head[2] - cam.pos.z, fl = Math.hypot(fx, fy, fz) || 1;
  // screen up = right x forward
  const rx = cam.right.x, ry = cam.right.y, rz = cam.right.z, ux = ry * fz / fl - rz * fy / fl, uy = rz * fx / fl - rx * fz / fl, uz = rx * fy / fl - ry * fx / fl;
  const at: V3 = [head[0] + ux * up + rx * up * 0.55 - fx / fl * 0.25, head[1] + uy * up + ry * up * 0.55 - fy / fl * 0.25, head[2] + uz * up + rz * up * 0.55 - fz / fl * 0.25];
  fxAt(out, brainKey(o) + q(k, 8), 600, 440, (p) => fxBrain(p, o), at, size * k, size * 0.733 * k);
};
/** the guard's torch: a slow patrol sweep, snapping toward a sound and holding there */
const torchAt = (f: number, snaps: [number, number][]) => {
  let a = Math.sin(f / 22) * 0.35;
  for (const [f0, dir] of snaps) { const u = f - f0; if (u >= 0 && u < 40) a = dir * (u < 4 ? u / 4 : 1) * 0.9; }
  return a;
};
const SOUNDS: [number, number][] = [[528, 1], [595, -1], [649, 0.6]];
const alertAt = (f: number) => SOUNDS.some(([f0]) => f >= f0 - 1 && f < f0 + 34);

// ---- the hotel (Rome), all night and morning shots ----
const hotel = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const night = id <= 12 || id === 19 || id === 23 || id === 1;
  // the bedside clock: the night creeps on (0:00 at "Midnight", 7:00 rings)
  const time: Record<number, [number, number]> = { 1: [2, 47], 9: [f < 421 ? 23 : 0, f < 421 ? 59 : 0], 10: [0, 23], 11: [1, 41], 12: [3, 12], 13: [7, 0], 14: [7, 2], 19: [3, 30], 23: [1, 10] };
  const [hh, mm] = time[id] ?? [0, 0];
  out.clock = { pos: [HCLOCK[0], HCLOCK[1], HCLOCK[2]], hh, mm, alarm: 7, ring: id === 13 && f >= 717 && f < 760 ? 1 : 0, glow: night, scale: 1.1 };
  if (id === 19) {
    // the X-ray insert: the guard reports for duty on "guard"
    const o = brainOpts(f < 1256 ? "sleep" : "guard", torchAt(f, []), f < 1256 ? 0 : clamp01((f - 1256) / 6), (f / 50) % 1, true);
    insert(out, id, f, brainKey(o), 600, 440, (p) => fxBrain(p, o), 0.62);
    inBed(out, cam, { ...SAM_BED, expr: "sleep" }, SAM_HEAD, t, 1);
    return;
  }
  if (id === 13) {
    if (f < 719) inBed(out, cam, { ...SAM_WRECK, expr: "tired" }, SAM_HEAD, t, 1);
    else {
      const s = clamp01((f - 719) / 5), at: V3 = [SAM_SIT[0], SAM_SIT[1] - (SU * 285 * 1.02) - 0.25 * (1 - s), SAM_SIT[2]];
      standI(out, cam, { ...SAM_WRECK, expr: f < 728 ? "shock" : "tired", pose: { ...SAM.pose, arms: [[-1, [-0.16, 0.2], [-0.22, 0.42]], [1, [0.16, 0.2], [0.22, 0.42]]] } }, at, t, 1, "sit", 1, false);
    }
    if (f >= 757) { const k = pop(t, 757 / FPS); fxAt(out, `colo${q(k, 8)}`, 560, 440, (p) => fxColosseum(p, k), beside(cam, [HBX, D0 + 1.85, SAM_SIT[2]], 0.28, 0.1, 0.3), 0.62, 0.49); }
    return;
  }
  if (id === 14) { standI(out, cam, { ...SAM_WRECK, expr: "tired" }, SAM_STAND, t, 1, "stand"); return; }
  // asleep / awake in bed
  let e = "sleep";
  if (id === 9) e = f < 470 ? "cool" : "sleep";
  if (id >= 10 && id <= 12) {
    const s0 = SOUNDS[id - 10][0];
    e = f < s0 - 1 ? (id === 10 ? "sleep" : "tired") : f < s0 + 10 ? "shock" : "tired";
  }
  if (id === 23) e = "sleep";
  inBed(out, cam, { ...SAM_BED, expr: e }, SAM_HEAD, t, 1);
  // the brain
  if (id === 1) brainAt(out, cam, SAM_HEAD, f, 45, brainOpts("guard", torchAt(f, []), 1, (f / 50) % 1), 0.56, 0.3);
  if (id === 9 && f >= 500) brainAt(out, cam, SAM_HEAD, f, 506, brainOpts("guard", torchAt(f, []), 1, (f / 50) % 1));
  if (id >= 10 && id <= 12) brainAt(out, cam, SAM_HEAD, f, id === 10 ? 520 : -100, brainOpts(alertAt(f) ? "alert" : "guard", torchAt(f, SOUNDS), 1, 0), 0.6);
  if (id === 23) { brainAt(out, cam, SAM_HEAD, f, 1546, brainOpts("sleep", 0, 0, (f / 40) % 1)); }
  // the sounds
  const word = (f0: number, w: string, colr: string, at: V3, size: number) => {
    if (f < f0 || f > f0 + 36) return;
    const k = f < f0 + 30 ? pop(t, f0 / FPS) : Math.max(0, 1 - (f - f0 - 30) / 6), j = f < f0 + 12 ? (f % 2 ? 1 : -1) * 0.03 : 0;
    fxAt(out, `snd${w}${q(k, 8)}`, 500, 300, (p) => fxSound(p, w, colr, 1), [at[0] + j, at[1] + j, at[2]], size * k, size * 0.6 * k, j);
  };
  if (id === 10) word(528, "BZZZZ", "#e2453c", [HBX - 0.15, D0 + 1.85, -2.0], 0.8);
  if (id === 11) word(595, "SLAM!", "#3f6fb5", [298.8, D0 + 1.8, -2.05], 0.75);
  if (id === 12) word(649, "GROAN", "#8a6a9a", [301.1, D0 + 1.6, -2.0], 0.65);
};

// ---- the street ----
const street = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  for (const [x, c] of PARKED) creature(out, cam, `parked${c}`, parkedDraw(c), [x, D0, RS.zN + 0.7], RIDE_SC, true);
  if (id === 2) {
    const at = samWalk(f), bob = Math.abs(Math.sin((f / 6) * Math.PI / 2)) * 0.03;
    standI(out, cam, { ...SAM_WALK(f), expr: "cool" }, [at[0], at[1] + bob, at[2]], t, 1, `w${Math.floor(f / 6) % 2}`);
  }
  if (id === 6) {
    const at = giuliaAt(f), bl = lidAt(t, 3) >= 1;
    creature(out, cam, `ride|laugh|${bl}`, rideDraw("laugh", bl), at, RIDE_SC, true);
  }
  if (id === 7) standI(out, cam, { ...SAM_GELATO, expr: "laugh" }, SAM_GEL, t, 1);
  if (id === 8) standI(out, cam, { ...SAM_JOY, expr: "laugh" }, SAM_DAY, t, 1);
  if (id === 24) {
    standI(out, cam, { ...SAM, expr: "cool", dir: -1 }, [-0.9, D0, -0.9], t, 1, "d");
    if (f >= 1600) { const k = pop(t, 1600 / FPS); insert(out, id, f, `ticket${q(k, 8)}`, 900, 420, (p) => fxTicket(p, k), 0.36); }
  }
};

// ---- the bar ----
const bar = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  standI(out, cam, { ...MARCO, expr: id === 4 && f >= 289 ? "smug" : "cool" }, MARCO_AT, t, 2, "", 1, false);
  // two regulars at the far end of the counter
  standI(out, cam, { ...LUCA, name: "REG1", expr: "cool", hat: undefined, prop: SAM_SIP.prop, cloth: "#5a6a8a", pose: SAM_SIP.pose, skin: "tan" }, [198.1, D0, -1.05], t, 5, "", 0.98);
  const sam = id === 3 ? SAM_SIP : f < 289 ? { ...SAM_POINT, expr: "neutral" } : { ...SAM_POINT, expr: "sad" };
  standI(out, cam, sam, SAM_BAR, t, 1);
  const ph = q((f / 45) % 1, 15);
  fxAt(out, `steam${ph}`, 256, 400, (p) => fxSteam(p, ph), [MACHINE[0] - 0.1, MACHINE[1] + 0.95, MACHINE[2] - 0.2], 0.4, 0.62, 0, true);
  fxAt(out, `cf12`, 256, 256, (p) => fxClockFace(p, 12, 0), [BAR_CLOCK[0], BAR_CLOCK[1], BAR_CLOCK[2] + 0.07], 0.42, 0.42);
  out.fx[out.fx.length - 1].face = 0;
  if (id === 3) {
    if (f >= 197 && f < 212) { const k = pop(t, 197 / FPS); fxAt(out, `pBanco${q(k, 8)}`, 500, 300, (p) => fxPrice(p, "AL BANCO", "€", "#2f6f4a"), [SAM_BAR[0] + 0.55, D0 + 2.05, -1.6], 0.62 * k, 0.37 * k); }
    if (f >= 222) { const k = pop(t, 222 / FPS); fxAt(out, `pTavolo${q(k, 8)}`, 500, 300, (p) => fxPrice(p, "AL TAVOLO", "€€€", "#b8322a"), [BAR_TABLES[0][0] - 0.1, D0 + 1.45, BAR_TABLES[0][1] + 0.4], 0.66 * k, 0.4 * k); }
  }
  if (id === 4 && f >= 258) {
    const k = pop(t, 258 / FPS), cross = clamp01((f - 291) / 10);
    fxAt(out, `noon${q(k, 8)}${q(cross, 10)}`, 600, 360, (p) => fxNoon(p, cross), [200.8, D0 + 2.25, -1.75], 0.8 * k, 0.48 * k);
  }
};

// ---- the trattoria ----
const trat = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  void id;
  standI(out, cam, { ...SAM, expr: "laugh", hat: SAM.hat }, SAM_TRAT, t, 1, "", 1, false);
  standI(out, cam, { ...LUCA, expr: "cool" }, LUCA_T, t, 4);
  standI(out, cam, { ...ROSA, expr: "smug" }, ROSA_T, t, 6, "", 0.95);
  void f;
};

// ---- the lab ----
const EEG_PH = (f: number) => q((f / 30) % 12, 6);
const eegCard = (out: Stage, f: number, left: EegMode, right: EegMode, spike: number, hiL: number, hiR: number, night: 1 | 2) => {
  const ph = EEG_PH(f);
  out.fx.push({ key: `eeg${ph}${left}${right}${q(spike, 8)}${q(hiL, 4)}${q(hiR, 4)}${night}`, cw: 1200, ch: 744, draw: (p) => fxEeg(p, ph, left, right, spike, hiL, hiR, night),
    x: EEG[0], y: EEG[1], z: EEG[2] + 0.11, w: EEG_W, h: EEG_H, face: 0 });
};
const lab = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  const night2 = id === 18;
  const benE = id === 17 && f >= 1149 ? (f < 1162 ? "shock" : "tired") : "sleep";
  inBed(out, cam, { ...BEN, expr: benE }, BEN_HEAD, t, 7, "#5a8fc2", "#f6f3ec");
  if (id !== 16 && id !== 18) standI(out, cam, { ...LENA, expr: "cool" }, LENA_AT, t, 8);
  const spike = id === 17 ? clamp01((f - 1118) / 6) * (1 - clamp01((f - 1160) / 12)) : 0;
  const left: EegMode = night2 ? "deep" : spike > 0 ? "spike" : "light";
  const hiL = id === 16 ? clamp01((f - 1009) / 6) * (1 - clamp01((f - 1058) / 6)) : 0, hiR = id === 16 ? clamp01((f - 1058) / 6) : 0;
  eegCard(out, f, left, "deep", spike, hiL, hiR, night2 ? 2 : 1);
  if (id === 15 && f >= 900) { const k = popOut(f, 900, 972); fxAt(out, `title${q(k, 8)}`, 1000, 260, (p) => fxTitle(p, "2016", "BROWN UNIVERSITY"), [399.85, D0 + 2.4, -2.3], 1.1 * k, 0.29 * k); }
  if (id === 17 && f >= 1101 && f < 1150) { const k = q(((f - 1101) / 10) % 1, 8); fxAt(out, `beep${k}`, 400, 300, (p) => fxBeep(p, k), beside(cam, BEN_HEAD, -0.36, 0.12, 0.15), 0.5, 0.375); }
  if (id === 18 || (id === 15 && f < 900)) {
    const ph = (f / 40) % 1; fxAt(out, `zz${q(ph, 10)}`, 300, 300, (p) => fxZzz(p, ph), beside(cam, BEN_HEAD, 0.28, 0.32, 0.1), 0.34, 0.34);
  }
  if (id === 21) {
    const strike = clamp01((f - 1473) / 8), tick = f >= 1452 ? 1 : 0;
    insert(out, id, f, `clip${q(strike, 10)}${tick}`, 720, 960, (p) => fxClipboard(p, strike, tick), 0.9);
  }
};

// ---- the pond ----
const pond = (id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  void id; void t;
  DUCKS.forEach((at, i) => {
    const end = i === 0 || i === 3, dir = i === 0 ? -1 : i === 3 ? 1 : i === 1 ? 1 : -1;
    const bob = Math.sin(f / 18 + i * 1.7) * 0.008;
    creature(out, cam, `duck${i}`, duckDraw(i % 2 ? "hen" : "drake", end ? "open" : "closed", dir), [at[0], at[1] + bob, at[2]], 1, false);
  });
  for (const i of [1, 2]) { const ph = ((f / 40) + i * 0.4) % 1; fxAt(out, `dz${q(ph, 10)}`, 300, 300, (p) => fxZzz(p, ph), [DUCKS[i][0], POND.y + 0.52, DUCKS[i][2] + 0.05], 0.22, 0.22); }
};

// ---- Florence ----
const florence = (_id: number, f: number, t: number, out: Stage, cam: CamInfo) => {
  standI(out, cam, { ...SAM, expr: f < 1666 ? "neutral" : "tired" }, SAM_DOOR, t, 1, "flo");
  const head: V3 = [SAM_DOOR[0], D0 + 1.5, SAM_DOOR[2]];
  brainAt(out, cam, head, f, 1665, brainOpts("alert", torchAt(f, [[1665, 1]]), 1, 0), 0.58, 0.55);
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: unknown, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(F(t));
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "hotel") { if (s.dress === "florence") florence(id, f, t, out, cam); else hotel(id, f, t, out, cam); }
  if (s.crowd === "street") street(id, f, t, out, cam);
  if (s.crowd === "bar") bar(id, f, t, out, cam);
  if (s.crowd === "trat") trat(id, f, t, out, cam);
  if (s.crowd === "lab") lab(id, f, t, out, cam);
  if (s.crowd === "pond") pond(id, f, t, out, cam);
  void insertShot; void lerp3; void popOut;
  return out;
};
export { FPS, D0 };
