// Timeline of "Onion Attack" (why we cry when cutting onions): shots timed to shorts/onion/voice/words.json.
// Places: the kitchen (the cook behind the island, the onion on the board) and the inside of an onion cell.
// Camera: smooth pushes and glides, snaps on punch words, one kick on "Boom"; shot 15 lands on shot 1 (loop).
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1062; // "Onion Attack": the voice ends at f 1054 (35.1 s); the last frame matches the first (loop)
export const D0 = 6.0; // street / floor level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- the street ----------------
/** a house on the street: centre x, width, wall height, style index; north row fronts at z = -5 (facing +z), south at z = 5 */
export type HouseDef = { x: number; w: number; h: number; si: number; zf: number; dir: 1 | -1 };
export const STREET_N = -5, STREET_S = 5;
const row = (x0: number, widths: number[], hs: number[], sis: number[], zf: number, dir: 1 | -1): HouseDef[] => {
  let x = x0; const out: HouseDef[] = [];
  widths.forEach((w, i) => { out.push({ x: x + w / 2, w, h: hs[i % hs.length], si: sis[i % sis.length], zf, dir }); x += w + 0.25; });
  return out;
};
// north row: the bakery (cream, x = 0) is the 6th house; Mary Smith's target is the 5th, the knocker-upper's the 7th
export const NORTH = row(-46.75, [9, 9, 7, 9, 7, 9, 7, 9, 7, 9, 9], [9.8, 8.4, 7, 8.4, 8.4, 8.4, 8.4, 9.8, 7, 8.4], [3, 1, 4, 6, 2, 0, 5, 7, 1, 3, 4], STREET_N, 1);
export const SOUTH = row(-45, [7, 9, 9, 7, 9, 9, 7, 9, 7, 9, 9], [8.4, 9.8, 7, 8.4, 8.4, 7, 9.8, 8.4], [6, 2, 7, 1, 4, 0, 3, 5], STREET_S, -1);
export const BAKERY = NORTH[5];
/** centre of a window's glass (floor fl, index i from the house's own left when facing it), in world space */
export const winAt = (h: HouseDef, fl: number, i: number): V3 => {
  const n = Math.max(1, Math.floor(h.w / 2.2)), lx = -h.w / 2 + ((i + 0.5) / n) * h.w;
  return [h.x + lx * h.dir, D0 + fl * 2.8 + 1.525, h.zf + 0.03 * h.dir];
};
export const MABEL_WIN = winAt(BAKERY, 1, 1);
export const KNOCK_WIN = winAt(NORTH[6], 1, 2);
export const MARY_WIN = winAt(NORTH[4], 1, 0);
export const MABEL_DOOR: V3 = [BAKERY.x + 1.15, D0, STREET_N + 0.65];
export const KNOCKER: V3 = [KNOCK_WIN[0] - 1.25, D0, STREET_N + 1.45];
export const MARY: V3 = [MARY_WIN[0] + 0.7, D0, STREET_N + 3.6];

// ---------------- Ted's bedroom (x 298 .. 302, z -2 .. 2.2, floor D0) ----------------
export const ROOM = { x0: 298, x1: 302, z0: -2, z1: 2.2, h: 2.7 };
export const BED = { x0: 299.6, x1: 301.0, z0: -2, z1: 0.05, top: D0 + 0.55 };
export const BED_X = (BED.x0 + BED.x1) / 2;
export const LIE: V3 = [BED_X, D0 - 0.06, -1.62];
export const SIT: V3 = [BED_X, BED.top - 0.02, -1.32];
export const HEAD_LIE: V3 = [BED_X, D0 + 0.8, -1.62];
export const HEAD_SIT: V3 = [BED_X, D0 + 1.4, -1.32];
export const STAND: V3 = [299.15, D0, -1.72]; // nightstand
export const CLOCK: V3 = [STAND[0], D0 + 0.6, STAND[2] + 0.04];
/** the wall calendar on the north wall, right of the window (centre of the page) */
export const CAL: V3 = [301.38, D0 + 1.78, -1.975];
export const CAL_W = 0.46, CAL_H = 0.54;
/** standing spots on the rug (Monday morning) */
export const TED_RM: V3 = [300.5, D0, 0.3];
export const OLD_RM: V3 = [301.3, D0, 0.6];
export const DOOR: V3 = [301.95, D0, 1.05];

// ---------------- the lab (x 396.5 .. 403.5, z -2.5 .. 2.5) ----------------
export const LAB = { x0: 396.5, x1: 403.5, z0: -2.5, z1: 2.5, h: 2.9 };
export const CART: V3 = [400.0, D0, -2.2];
export const MONITOR: V3 = [399.95, D0 + 1.28, -2.15];
/** the big wall screen (Wharton search trends) */
export const SCREEN: V3 = [401.2, D0 + 1.95, -2.4];
export const SCREEN_W = 1.5, SCREEN_H = 0.93;
export const SCI_A: V3 = [400.6, D0, -0.95];
export const SCI_B: V3 = [401.85, D0, -0.9];
/** the scanner ring (axis along z) and its bed */
export const SCAN: V3 = [398.3, D0 + 1.0, -1.55];
export const SCAN_SCI: V3 = [399.3, D0, -0.5];
/** the snack table and the three volunteers behind it */
export const TABLE: V3 = [402.0, D0 + 0.82, -0.95];
export const VOLS: V3[] = [[401.45, D0, -1.5], [402.0, D0, -1.55], [402.55, D0, -1.5]];

// ---------------- the university gym (x 496.5 .. 503.5, z -2.5 .. 2.5) ----------------
export const GYM = { x0: 496.5, x1: 503.5, z0: -2.5, z1: 2.5, h: 3.2 };
export const TREAD_X = [498.9, 499.75, 500.6, 501.45];
export const TREAD_Z = -1.4, TREAD_TOP = D0 + 0.2;

// ---------------- the street by day ----------------
export const TED_ST: V3 = [3.2, D0, -1.6];
export const FUT_ST: V3 = [4.35, D0, -1.75];
/** the January runners: start points, jogging toward +x */
export const RUN0: V3[] = [[-6.5, D0, 0.6], [-5.2, D0, 1.7], [-4.1, D0, 0.1], [-3.0, D0, 1.2], [-1.9, D0, 2.2], [-0.9, D0, 0.8]];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "room" | "lab" | "gym" | "street" | "beach" | "sky" | "shop" | "news" | "cmd" | "plant" | "forest" | "rest" | "brain" | "class" | "cave" | "kitchen" | "cell";

// ---------------- balloon-bomb sets (sets_balloon.ts) ----------------
/** the launch beach in Japan (sea toward -z), the pad and the crew */
export const BEACH = { x: 0, z: 0 };
export const PAD: V3 = [0, D0, -6];
/** the jet-stream sky (cloud sea far below) and the low sky over the ocean */
export const SKY = { x: 3000, hi: D0 + 300, cloud: D0 + 250, lo: D0 + 45 };
/** the school-hall workshop */
export const SHOP = { x0: 192, x1: 208, z0: -9, z1: 5, h: 13 };
export const SHOP_BALLOON: V3 = [200, D0 + 6.8, -3.5];
export const SHOP_TABLE_Z = 1.4;
/** the US newsroom; the wall map of North America on the back wall */
export const NEWS = { x0: 296, x1: 304, z0: -3, z1: 3, h: 3.2 };
export const NMAP: V3 = [301.6, D0 + 1.85, -2.97];
export const NMAP_W = 2.0, NMAP_H = 1.5;
/** the Japanese command room: the Pacific map table and the radio */
export const CMD = { x0: 596, x1: 604, z0: -3, z1: 3, h: 3.2 };
export const MAPT: V3 = [600, D0 + 0.86, -0.9];
export const RADIO: V3 = [602.4, D0 + 0.9, -2.3];
/** the power works at night: poles + wires along z = -3 */
export const PLANT = { x: 800, wireY: D0 + 7.4, wireZ: -3 };
/** the Oregon forest */
export const FOREST = { x: 1200 };
export const BLANKET: V3 = [1200, D0, -2];
export const STONE: V3 = [1197.6, D0, -0.6];
export const DRAPE: V3 = [1201.4, D0 + 0.3, -7.4];
// ---------------- "You Too" places ----------------
/** the restaurant; TABLES[0] is the family's table */
export const REST = { x0: 196, x1: 204, z0: -3, z1: 3, h: 3.2 };
export const TABLES: [number, number][] = [[200, -0.9], [197.5, -1.8], [202.6, -1.7]];
/** seated cards: soles at the chair seat (the table hides the legs) */
export const DEV_T: V3 = [199.3, D0 + 0.3, -0.85];
export const DAD: V3 = [200.72, D0 + 0.3, -0.85];
export const MUM: V3 = [200.0, D0 + 0.3, -1.62];
export const WAITER: V3 = [201.35, D0, -0.5];
export const WAITER_OFF: V3 = [202.7, D0, -0.2];
export const WAITER_DOZE: V3 = [198.2, D0 + 0.3, -1.3];
/** the brain control room */
export const BRAIN = { x0: 596, x1: 604, z0: -3, z1: 3, h: 3.4 };
export const CONSOLE: V3 = [598.3, D0 + 0.95, -1.9];
export const ALMOND: V3 = [598.82, D0, -1.42];
export const DESK: V3 = [601.7, D0 + 0.78, -1.5];
export const SEAHORSE: V3 = [601.75, D0, -2.05];
export const CABS: [number, number][] = [[602.95, -2.62], [603.7, -2.62]];
export const PORT = { x: 600.1, y: D0 + 2.25, r: 0.6 };
/** the folder on the desk (memory photo + stamp) */
export const FOLDER: V3 = [601.55, D0 + 0.785, -1.4];
/** the classroom: students sit behind a row of desks facing the lens, the board behind them */
export const CLASS = { x0: 496, x1: 504, z0: -3, z1: 3, h: 3.2 };
export const DESKS_C: [number, number][] = [[497.6, -1.4], [498.6, -1.4], [499.6, -1.4], [500.6, -1.4], [501.6, -1.4]];
export const SEATS_C: V3[] = DESKS_C.map(([x, z]) => [x, D0 + 0.3, z - 0.55] as V3);
export const WALK0: V3 = [503.4, D0, 1.1], WALK1: V3 = [502.55, D0, -0.15];
/** the dusk forest campfire */
export const FIRE: V3 = [1200, D0, -3];
/** the memory photo floating over grown-up Dev in bed */
export const MEM: V3 = [HEAD_SIT[0], HEAD_SIT[1] + 0.62, HEAD_SIT[2] + 0.12];


// ======================================================================================================
// "Onion Attack": why we cry when cutting onions. Shots timed to shorts/onion/voice/words.json (frame = onset * 30)
// ======================================================================================================
/** the kitchen: an island in the middle (the cook stands behind it facing the lens), counters + window on the back wall */
export const KITCHEN = { x0: 2996, x1: 3004, z0: -3.2, z1: 3, h: 2.8 };
export const ISLAND = { x0: 2999.0, x1: 3001.0, z0: -1.55, z1: -0.85, top: D0 + 0.92 };
export const BOARD: V3 = [3000.0, ISLAND.top + 0.02, -1.2];
export const ONION: V3 = [3000.0, ISLAND.top + 0.04, -1.2];
export const ONION_HEAD: V3 = [3000.0, ISLAND.top + 0.13, -1.2];
export const COOK: V3 = [3000.05, D0, -1.95];
export const COOK_HEAD: V3 = [3000.05, D0 + 1.55, -1.95];
/** the inside of an onion cell: two glass tanks keep the two chemicals apart; the giant blade comes down between them */
export const CELL = { x0: 3196, x1: 3204, z0: -3, z1: 3, h: 4.2 };
export const TANK_A: V3 = [3199.27, D0, -1.3], TANK_B: V3 = [3200.73, D0, -1.3];
export const BLADE_X = 3200.0;

export type Dress = "wharton" | "scan" | "snack" | "geo" | "study" | "teen" | "closed";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 64, light: "room", crowd: "kitchen", tau: T0 }, // this onion is about to attack you
  { id: 2, a: 64, b: 114, light: "room", crowd: "kitchen", tau: T0 }, // and it's planned the whole thing
  { id: 3, a: 114, b: 181, light: "room", crowd: "kitchen", tau: T0 }, // here's how it does it, and how to beat it
  { id: 4, a: 181, b: 284, light: "lab", crowd: "cell", tau: T0 }, // two chemicals, stored apart
  { id: 5, a: 284, b: 368, light: "lab", crowd: "cell", tau: T0 }, // the knife slices in, they mix
  { id: 6, a: 368, b: 505, light: "lab", crowd: "cell", tau: T0 }, // boom: the gas
  { id: 7, a: 505, b: 616, light: "room", crowd: "kitchen", tau: T0 }, // up into your eyes: DANGER
  { id: 8, a: 616, b: 715, light: "room", crowd: "kitchen", tau: T0 }, // tears wash the gas out
  { id: 9, a: 715, b: 752, light: "room", crowd: "kitchen", tau: T0 }, // you're not sad
  { id: 10, a: 752, b: 802, light: "room", crowd: "kitchen", tau: T0 }, // your eyes are fighting back
  { id: 11, a: 802, b: 833, light: "room", crowd: "kitchen", tau: T0 }, // want to win?
  { id: 12, a: 833, b: 874, light: "room", crowd: "kitchen", tau: T0 }, // slice it slowly
  { id: 13, a: 874, b: 916, light: "room", crowd: "kitchen", tau: T0 }, // use a sharp knife
  { id: 14, a: 916, b: 963, light: "room", crowd: "kitchen", tau: T0 }, // cut the root end last
  { id: 15, a: 963, b: TOTAL, light: "room", crowd: "kitchen", tau: T0 }, // ...this onion is about to attack you (loops)
];
/** crossfades at place changes */
export const XFADE: Record<number, number> = { 4: 8, 7: 8 };
export const FLASH_AT = 368;
export const irisAt = (_f: number) => 1;
export const lightMix = (id: number, f: number): { a: Light; b?: Light; t: number } => {
  const s = SHOTS[id - 1];
  return s.to && s.mixAt ? { a: s.light, b: s.to, t: clamp01(s.mixAt(f)) } : { a: s.light, t: 0 };
};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** snap zoom: the fov tightens by `amt` over 5 f, landing 1 f before the word at f0 */
const snap = (f: number, f0: number, amt = 0.22) => 1 - amt * easeOut((f - (f0 - 6)) / 5);
const orbit = (c: V3, r: number, ang: number, y: number): V3 => [c[0] + Math.sin(ang) * r, y, c[2] + Math.cos(ang) * r];
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];


// ---------------- the cameras (no sway; snaps on punch words; one kick on "Boom") ----------------
const [OX, OY, OZ] = ONION_HEAD, [CX, CY, CZ] = COOK_HEAD;
/** the hook frame: low and close on the onion with the knife hanging above it. Shot 15 ends exactly here (loop). */
const HOOK_POS: V3 = [OX + 0.16, OY + 0.06, OZ + 0.62], HOOK_LOOK: V3 = [OX, OY + 0.05, OZ];
const O1a = (f: number) => dolly(HOOK_POS, HOOK_LOOK, pushK(f, 0, 0.003), { fov: 44 * snap(f, 34, 0.18), roll: -0.04 });
// 2: the onion's evil plan, closer
const O2a = (f: number) => dolly([OX - 0.1, OY + 0.06, OZ + 0.6], [OX - 0.04, OY + 0.05, OZ], pushK(f, 64, 0.004), { fov: 42, roll: 0.05 });
// 3: the cook behind the island, knife raised; a glide in
const O3a = (f: number) => { const k = smooth((f - 114) / 67); return { pos: [CX + 0.5 - 0.3 * k, D0 + 1.45, 1.4 - 0.5 * k] as V3, look: [CX, D0 + 1.2, CZ + 0.3] as V3, fov: 52, roll: 0.03 }; };
// 4-6: the cell: the two tanks; the blade comes down between them; they mix; BOOM, the gas rises (tilt up)
const C4a = (f: number) => dolly([BLADE_X + 0.15, D0 + 1.25, 2.6], [BLADE_X, D0 + 0.78, TANK_A[2]], pushK(f, 181, 0.002), { fov: 56 * snap(f, 252, 0.1), roll: -0.04 });
const C5a = (f: number) => dolly([BLADE_X - 0.2, D0 + 1.15, 2.0], [BLADE_X, D0 + 0.75, -0.9], pushK(f, 284, 0.003), { fov: 54 * snap(f, 344, 0.18), roll: 0.05 });
const C6a = (f: number) => { const k = smooth((f - 380) / 110); return { pos: [BLADE_X + 0.1, D0 + 1.1 + 1.3 * k, 2.2] as V3, look: [BLADE_X, D0 + 1.0 + 2.0 * k, TANK_A[2]] as V3, fov: 56, roll: -0.04 }; };
// 7-11: the cook: the gas floats up to her eyes (DANGER, snap), the tears, "not sad", fighting back, "want to win?"
const K7a = (f: number) => { const k = smooth((f - 505) / 60); return { pos: [CX + 0.2, CY - 0.35 + 0.3 * k, CZ + 1.6 - 0.2 * k] as V3, look: [CX, CY - 0.45 + 0.4 * k, CZ] as V3, fov: 50 * snap(f, 583, 0.25), roll: 0.04 }; };
const K8a = (f: number) => dolly([CX - 0.1, CY, CZ + 1.05], [CX, CY - 0.05, CZ], pushK(f, 616, 0.003), { fov: 46, roll: -0.05 });
const K9a = (f: number) => dolly([CX + 0.15, CY - 0.05, CZ + 1.3], [CX, CY - 0.12, CZ], pushK(f, 715, 0.004), { fov: 46, roll: 0.05 });
const K10a = (f: number) => dolly([CX - 0.12, CY, CZ + 0.95], [CX, CY - 0.02, CZ], pushK(f, 752, 0.005), { fov: 44, roll: -0.04 });
const K11a = (f: number) => dolly([CX + 0.1, CY - 0.1, CZ + 1.4], [CX, CY - 0.18, CZ], pushK(f, 802, 0.004), { fov: 48 * snap(f, 810, 0.2), roll: 0.06 });
// 12-14: the three tips on the board: slow slice, the sharp knife, the root end (overhead)
const B12a = (f: number) => dolly([OX + 0.35, OY + 0.25, OZ + 0.7], [OX, OY, OZ], pushK(f, 833, 0.002), { fov: 44, roll: -0.04 });
const B13a = (f: number) => dolly([OX - 0.3, OY + 0.2, OZ + 0.65], [OX - 0.05, OY + 0.08, OZ], pushK(f, 874, 0.004), { fov: 44 * snap(f, 892, 0.15), roll: 0.05 });
const B14a = (f: number) => dolly([OX + 0.25, OY + 0.3, OZ + 0.62], [OX, OY - 0.04, OZ], pushK(f, 916, 0.003), { fov: 46, roll: 0.03 });
// 15: back to the hook frame: a slow push that lands exactly on shot 1's first frame (the Short loops)
const O15a = (f: number) => { const k = clamp01((f - 963) / (TOTAL - 1 - 963)); return dolly(HOOK_POS, HOOK_LOOK, 1.35 - 0.35 * smooth(k), { fov: 44, roll: -0.04 * smooth(k) + 0.02 * (1 - smooth(k)) }); };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: O1a }], 2: [{ f: 64, s: O2a }], 3: [{ f: 114, s: O3a }], 4: [{ f: 177, s: C4a }], 5: [{ f: 284, s: C5a }], 6: [{ f: 368, s: C6a }],
  7: [{ f: 501, s: K7a }], 8: [{ f: 616, s: K8a }], 9: [{ f: 715, s: K9a }], 10: [{ f: 752, s: K10a }], 11: [{ f: 802, s: K11a }],
  12: [{ f: 833, s: B12a }], 13: [{ f: 874, s: B13a }], 14: [{ f: 916, s: B14a }], 15: [{ f: 963, s: O15a }],
};

/** impact kicks: one, on "Boom" (the chemicals react) */
const KICKS: [number, number][] = [[370 / FPS, 0.7]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const insertShot = (_id: number, _f: number) => false;

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 16, focus: () => ONION_HEAD },
  { f: 114, cInf: 8, focus: () => COOK_HEAD },
  { f: 181, cInf: 6, focus: () => [BLADE_X, D0 + 1.0, TANK_A[2]] },
  { f: 368, cInf: 6, focus: () => [BLADE_X, D0 + 2.0, TANK_A[2]] },
  { f: 505, cInf: 14, focus: () => COOK_HEAD },
  { f: 833, cInf: 16, focus: () => ONION_HEAD },
  { f: 916, cInf: 10, focus: () => ONION },
  { f: 963, cInf: 16, focus: () => ONION_HEAD },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

/** near framing objects (Kenney GLBs; skipped when the model files are missing) */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
// legacy names some shared set builders still import
export const EDITOR: V3 = [299.4, D0, -0.9];
export const ANNOUNCER: V3 = [297.6, D0, 0.6];
export const MICRO: V3 = [400.95, D0 + 0.82, -1.35];
