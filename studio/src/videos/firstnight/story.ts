// Timeline of "First Night": shots timed to shorts/first-night/voice/words.json.
// Places: the park bench (and the wedding arch, the dog park) in the forest clearing, the aging insert, the face lab.
// Camera: smooth pushes and glides, soft snaps on punch words; no sway, no shakes.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1725; // "First Night": the voice ends at f 1690 (56.3 s)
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
export type Crowd = "hotel" | "bar" | "trat" | "pond" | "room" | "lab" | "gym" | "street" | "beach" | "sky" | "shop" | "news" | "cmd" | "plant" | "forest" | "rest" | "brain" | "class" | "cave";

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
// "First Night": why you sleep badly in a new place. Shots timed to shorts/first-night/voice/words.json.
// Places (sets_first.ts, every one built for this film): a Roman street (x -40..40), a Roman espresso bar (x 196..204),
// a trattoria (x 96..104), the Rome hotel room (x 298..302.6), the Florence room (same plan at x + 400),
// the Brown sleep lab (x 396..404), the mallard pond at dusk (x 1200).
// ======================================================================================================
/** the Roman street: palazzo fronts at z = RS.zN (north row, facing +z) and RS.zS (south row, facing -z) */
export const RS = { zN: -3.6, zS: 3.6, x0: -40, x1: 40 };
export const NASONE: V3 = [-1.7, D0, RS.zN + 0.32];
export const GELATERIA = { x: 5.4, w: 3.2 };
export const SPQR: V3 = [0.6, D0, 0.9];
export const PARKED: [number, string][] = [[9.2, "#9fd6c4"], [10.2, "#d23b3b"], [11.25, "#efe6cf"]];
export const samWalk = (f: number): V3 => [-3.6 + 3.3 * clamp01((f - 96) / 64), D0, -1.15];
/** Giulia whips past on her scooter, right to left */
export const giuliaAt = (f: number): V3 => [7.5 - 15 * clamp01((f - 340) / 28), D0, 0.35];
export const SAM_GEL: V3 = [5.05, D0, -2.55];
export const SAM_DAY: V3 = [1.7, D0, 0.1];
/** the bar (Roman "bar": counter service) */
export const BAR = { x0: 196, x1: 204, z0: -3, z1: 3, h: 3.6 };
export const COUNTER = { x0: 197.2, x1: 202.9, zb: -2.15, zf: -1.55, top: D0 + 1.1 };
export const MACHINE: V3 = [201.95, COUNTER.top, -1.9];
export const MARCO_AT: V3 = [201.15, D0, -2.55];
export const SAM_BAR: V3 = [200.35, D0, -1.0];
export const BAR_TABLES: [number, number][] = [[203.15, -0.1], [203.15, 1.45]];
export const BAR_CLOCK: V3 = [199.0, D0 + 2.62, -2.96];
/** the trattoria */
export const TRAT = { x0: 96, x1: 104, z0: -3, z1: 3, h: 3.4 };
export const TT: [number, number] = [100, -1.0];
export const SAM_TRAT: V3 = [100.0, D0 - 0.18, -1.62];
export const LUCA_T: V3 = [99.25, D0, -0.95];
export const ROSA_T: V3 = [100.75, D0, -2.6];
/** the hotel room (Rome); the Florence room is the same plan at x + FLO_DX */
export const HOTEL = { x0: 298, x1: 302.6, z0: -2.2, z1: 2.6, h: 3.6 };
export const FLO_DX = 400;
export const HBED = { x0: 299.3, x1: 300.9, z0: -2.15, z1: -0.05, top: D0 + 0.6 };
export const HBX = (HBED.x0 + HBED.x1) / 2;
/** Sam's head on the pillow (a flat card tilted to the lens) */
export const SAM_HEAD: V3 = [HBX, HBED.top + 0.17, -1.78];
export const SAM_SIT: V3 = [HBX, HBED.top, -1.55];
export const SAM_STAND: V3 = [301.02, D0, -0.55];
export const HSTAND: V3 = [301.3, D0, -1.9];
export const HCLOCK: V3 = [301.2, D0 + 0.6, -1.82];
export const HDOOR = { x0: 298.2, x1: 299.1, h: 2.45 };
export const RADIATOR = { x0: 301.75, x1: 302.5 };
export const HWIN = { z0: -1.55, z1: -0.35, y0: D0 + 0.75, y1: D0 + 3.0 };
export const SAM_DOOR: V3 = [298.65 + FLO_DX, D0, -2.42];
/** the sleep lab */
export const SLAB = { x0: 396, x1: 404, z0: -2.6, z1: 2.6, h: 3.0 };
export const LBED = { x0: 398.6, x1: 399.8, z0: -2.55, z1: -0.45, top: D0 + 0.68 };
export const BEN_HEAD: V3 = [399.2, LBED.top + 0.17, -2.18];
export const EEG: V3 = [400.15, D0 + 1.62, -2.56];
export const EEG_W = 1.0, EEG_H = 0.62;
export const LENA_AT: V3 = [400.95, D0, -1.05];
export const CTRL = { x0: 401.7, x1: 403.6, y0: D0 + 1.0, y1: D0 + 2.2 };
/** the pond at dusk: four mallards in a row, the ends with one eye open facing outward */
export const POND = { x: 1200, z: -5.2, r: 7.5, y: D0 - 0.07 };
export const DUCKS: V3[] = [1199.12, 1199.7, 1200.28, 1200.86].map((x) => [x, POND.y, -4.3] as V3);

export type Dress = "rome" | "florence";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 96, light: "night", crowd: "hotel", tau: T0 },            // hook: half your brain refuses to sleep
  { id: 2, a: 96, b: 158, light: "day", crowd: "street", tau: T0, sunAz: 70, sunEl: 50 }, // Sam lands in Rome
  { id: 3, a: 158, b: 252, light: "day", crowd: "bar", tau: T0, sunAz: 40, sunEl: 55 },   // espresso, standing
  { id: 4, a: 252, b: 316, light: "day", crowd: "bar", tau: T0, sunAz: 40, sunEl: 55 },   // a cappuccino? morning only
  { id: 5, a: 316, b: 342, light: "day", crowd: "trat", tau: T0, sunAz: 40, sunEl: 55 },  // pasta
  { id: 6, a: 342, b: 366, light: "day", crowd: "street", tau: T0, sunAz: 70, sunEl: 50 }, // scooters
  { id: 7, a: 366, b: 392, light: "day", crowd: "street", tau: T0, sunAz: 60, sunEl: 45 }, // gelato
  { id: 8, a: 392, b: 418, light: "golden", crowd: "street", tau: T0, sunAz: 0, sunEl: 10 }, // a perfect day
  { id: 9, a: 418, b: 520, light: "night", crowd: "hotel", tau: T0 },          // midnight, big bed, quiet hotel
  { id: 10, a: 520, b: 586, light: "night", crowd: "hotel", tau: T0 },         // a scooter: awake
  { id: 11, a: 586, b: 646, light: "night", crowd: "hotel", tau: T0 },         // a door: awake
  { id: 12, a: 646, b: 694, light: "night", crowd: "hotel", tau: T0 },         // the pipes: awake
  { id: 13, a: 694, b: 786, light: "room", crowd: "hotel", tau: T0, sunAz: -60, sunEl: 25 }, // 7 am, the alarm
  { id: 14, a: 786, b: 856, light: "room", crowd: "hotel", tau: T0, sunAz: -60, sunEl: 25 }, // the bed was great
  { id: 15, a: 856, b: 980, light: "lab", crowd: "lab", tau: T0 },             // Brown, 2016
  { id: 16, a: 980, b: 1078, light: "lab", crowd: "lab", tau: T0 },            // night one: left half lighter
  { id: 17, a: 1078, b: 1176, light: "lab", crowd: "lab", tau: T0 },           // beeps: that half reacted
  { id: 18, a: 1176, b: 1234, light: "lab", crowd: "lab", tau: T0 },           // night two: both normal
  { id: 19, a: 1234, b: 1274, light: "night", crowd: "hotel", tau: T0 },       // posting a guard (X-ray insert)
  { id: 20, a: 1274, b: 1426, light: "golden", crowd: "pond", tau: T0, sunAz: 4, sunEl: 6 }, // the ducks
  { id: 21, a: 1426, b: 1505, light: "lab", crowd: "lab", tau: T0 },           // labs don't count night one
  { id: 22, a: 1505, b: 1540, light: "lab", crowd: "lab", tau: T0 },           // everybody sleeps badly
  { id: 23, a: 1540, b: 1596, light: "night", crowd: "hotel", tau: T0 },       // night two, like a baby
  { id: 24, a: 1596, b: 1658, light: "day", crowd: "street", tau: T0, sunAz: 70, sunEl: 50 }, // the train to Florence
  { id: 25, a: 1658, b: TOTAL, light: "night", crowd: "hotel", dress: "florence", tau: T0 }, // new hotel
];
/** crossfades at time changes (cuts everywhere else) */
export const XFADE: Record<number, number> = { 9: 10, 13: 8, 23: 10 };
export const FLASH_AT = -100;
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






// ---------------- the cameras: glides and creeping pushes, snaps on punch words; the one shake is the alarm ----------------
const HX = HBX, HZ = SAM_HEAD[2], HY = SAM_HEAD[1];
/** 1 / 23: straight down over the bed, pushing to his face */
const H1 = (f0: number) => (f: number) => dolly([HX + 0.15, D0 + 3.3, HZ + 1.55], [HX, HY, HZ + 0.35], pushK(f, f0, 0.003, 0.008), { fov: 50 * snap(f, f0 + 49, 0.05), roll: 0.03 });
/** 2: low on the sampietrini, gliding with Sam */
const S2 = (f: number) => { const x = samWalk(f)[0]; return { pos: [x + 2.4, D0 + 0.42, 2.0] as V3, look: [x - 0.2, D0 + 1.55, -1.6] as V3, fov: 54, roll: -0.04 }; };
/** 3: behind the counter (Marco's side), the machine soft in the foreground; whip to the tables on "sitting" */
const B3a = (f: number) => dolly([199.85, D0 + 1.62, -2.85], [200.4, D0 + 1.4, -0.95], pushK(f, 158, 0.0025, 0.007), { fov: 50 * snap(f, 186, 0.06), roll: 0.02 });
const B3b = (f: number) => dolly([199.6, D0 + 1.7, -2.8], [203.15, D0 + 1.2, 0.3], pushK(f, 212, 0.003), { fov: 50, roll: -0.03 });
/** 4: the two-shot from the customers' side */
const B4 = (f: number) => dolly([200.8, D0 + 1.6, 1.45], [200.75, D0 + 1.45, -1.8], pushK(f, 252, 0.0028, 0.008), { fov: 50 * snap(f, 293, 0.1), roll: 0.02 });
/** 5: the trattoria, high over the table, easing down to Luca */
const T5 = (f: number) => { const k = smooth((f - 316) / 26); return { pos: [100.05, D0 + 2.4 - 0.6 * k, 0.6 + 0.5 * k] as V3, look: [100.0, D0 + 0.9 + 0.35 * k, -1.4] as V3, fov: 52, roll: 0.03 }; };
/** 6: kerb height, Giulia whips past */
const S6 = (f: number) => dolly([1.4, D0 + 0.6, 3.25], [-0.2, D0 + 1.25, -1.0], pushK(f, 342, 0.004), { fov: 56, roll: -0.06 + 0.04 * smooth((f - 342) / 24) });
/** 7: the gelateria window */
const S7 = (f: number) => dolly([6.2, D0 + 1.5, 0.55], [5.2, D0 + 1.55, -2.9], pushK(f, 366, 0.004, 0.01), { fov: 48 * snap(f, 370, 0.08), roll: 0.03 });
/** 8: a perfect day: crane up over Sam, the street in gold */
const S8 = (f: number) => { const k = smooth((f - 392) / 26); return { pos: [4.2, D0 + 1.3 + 2.6 * k, 0.9] as V3, look: [-18, D0 + 2.0 + 2.2 * k, -0.4] as V3, fov: 52, roll: 0.02 }; };
/** 9: from the window side onto the bed, pushing in */
const H9 = (f: number) => dolly([302.15, D0 + 2.05, -0.15], [HX, HY + 0.05, HZ + 0.1], pushK(f, 418, 0.003, 0.008), { fov: 46 * snap(f, 423, 0.05), roll: -0.03 });
/** 10: from the foot of the bed, looking up past him to the wall and ceiling (the headlight sweep) */
const H10 = (f: number) => dolly([HX + 0.2, D0 + 1.7, 1.1], [HX + 0.05, D0 + 1.0, -2.0], pushK(f, 520, 0.003, 0.012), { fov: 54 * snap(f, 530, 0.12), roll: 0.03 });
/** 11: the door upstage left, Sam downstage */
const H11 = (f: number) => dolly([300.45, D0 + 1.95, 1.85], [299.55, D0 + 0.95, -2.0], pushK(f, 586, 0.003, 0.012), { fov: 60 * snap(f, 597, 0.12), roll: -0.03 });
/** 12: the radiator right, Sam left */
const H12 = (f: number) => dolly([301.55, D0 + 2.05, 2.0], [300.5, D0 + 0.85, -2.0], pushK(f, 646, 0.003, 0.012), { fov: 56 * snap(f, 651, 0.12), roll: 0.03 });
/** 13: morning: medium from the foot, snap on "rings" (the one scripted shake) */
const H13 = (f: number) => dolly([HX - 0.15, D0 + 1.6, 1.45], [HX, D0 + 1.2, -1.75], pushK(f, 694, 0.003, 0.01), { fov: 52 * snap(f, 719, 0.14), roll: -0.02 });
/** 14: the perfect pillow, then a slow tilt up to Sam */
const H14a = (f: number) => dolly([300.35, D0 + 1.25, 1.6], [HX, D0 + 0.68, -1.85], pushK(f, 786, 0.002), { fov: 44, roll: 0 });
const H14b = (f: number) => dolly([300.35, D0 + 1.25, 1.6], [SAM_STAND[0], D0 + 1.3, SAM_STAND[2]], pushK(f, 806, 0.002, 0.01), { fov: 44 * snap(f, 829, 0.1), roll: 0.02 });
/** 15: the lab, wide, pushing in */
const L15 = (f: number) => dolly([401.75, D0 + 1.75, 2.3], [399.95, D0 + 1.15, -1.8], pushK(f, 856, 0.0028, 0.007), { fov: 50 * snap(f, 902, 0.06), roll: 0.03 });
/** 16: the EEG monitor */
const L16 = (f: number) => dolly([EEG[0] - 0.05, EEG[1] - 0.02, -1.0], [EEG[0], EEG[1], EEG[2]], pushK(f, 980, 0.0025, 0.008), { fov: 44 * snap(f, 1011, 0.06), roll: -0.02 });
/** 17: Ben close, the monitor beside him */
const L17 = (f: number) => dolly([399.75, D0 + 1.75, 0.9], [399.15, D0 + 1.0, -2.2], pushK(f, 1078, 0.003, 0.01), { fov: 48 * snap(f, 1151, 0.12), roll: 0.03 });
const L18 = (f: number) => dolly([399.7, D0 + 1.72, 0.95], [399.65, D0 + 1.2, -2.2], pushK(f, 1176, 0.003), { fov: 50, roll: -0.02 });
/** 19: the X-ray insert over Sam asleep */
const H19 = (f: number) => dolly([HX, D0 + 3.1, HZ + 0.9], [HX, HY, HZ + 0.12], pushK(f, 1234, 0.004, 0.01), { fov: 40 * snap(f, 1258, 0.06), roll: -0.02 });
/** 20: low on the water, golden backlight, drifting along the row; snap to the end drake on "edge" */
const P20a = (f: number) => { const k = smooth((f - 1274) / 80); return dolly([1199.55 + 0.8 * k, D0 + 0.28, -0.6], [1200.0, POND.y + 0.3, -4.3], pushK(f, 1274, 0.0022), { fov: 40, roll: 0.03 }); };
const P20b = (f: number) => dolly([1201.5, D0 + 0.32, -1.6], [DUCKS[3][0] - 0.05, POND.y + 0.3, -4.3], pushK(f, 1362, 0.003, 0.01), { fov: 34, roll: -0.03 });
/** 21: the clipboard insert over Lena */
const L21 = (f: number) => dolly([400.7, D0 + 1.55, 0.6], [LENA_AT[0], D0 + 1.45, LENA_AT[2]], pushK(f, 1426, 0.003, 0.01), { fov: 40 * snap(f, 1477, 0.06), roll: 0.02 });
/** 22: Lena, deadpan to the lens */
const L22 = (f: number) => dolly([400.75, D0 + 1.55, 0.45], [LENA_AT[0], D0 + 1.5, LENA_AT[2]], pushK(f, 1505, 0.004, 0.01), { fov: 36, roll: -0.02 });
/** 24: the ticket insert over the street */
const S24 = (f: number) => dolly([1.4, D0 + 1.6, 2.4], [-0.4, D0 + 2.2, -3.4], pushK(f, 1596, 0.003, 0.008), { fov: 50 * snap(f, 1633, 0.06), roll: 0.02 });
/** 25: Florence: the new room, Sam in the doorway */
const F25 = (f: number) => dolly([300.75 + FLO_DX, D0 + 1.42, 1.15], [SAM_DOOR[0] + 0.25, D0 + 1.3, SAM_DOOR[2]], pushK(f, 1658, 0.0035, 0.009), { fov: 44 * snap(f, 1665, 0.08), roll: 0.02 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: H1(0) }], 2: [{ f: 96, s: S2 }], 3: [{ f: 158, s: B3a }, { f: 210, dur: 8, s: B3b }], 4: [{ f: 252, s: B4 }], 5: [{ f: 316, s: T5 }],
  6: [{ f: 342, s: S6 }], 7: [{ f: 366, s: S7 }], 8: [{ f: 392, s: S8 }], 9: [{ f: 413, s: H9 }], 10: [{ f: 520, s: H10 }], 11: [{ f: 586, s: H11 }],
  12: [{ f: 646, s: H12 }], 13: [{ f: 690, s: H13 }], 14: [{ f: 786, s: H14a }, { f: 806, dur: 36, s: H14b }], 15: [{ f: 856, s: L15 }],
  16: [{ f: 980, s: L16 }], 17: [{ f: 1078, s: L17 }], 18: [{ f: 1176, s: L18 }], 19: [{ f: 1234, s: H19 }],
  20: [{ f: 1274, s: P20a }, { f: 1360, cut: true, s: P20b }], 21: [{ f: 1426, s: L21 }], 22: [{ f: 1505, s: L22 }], 23: [{ f: 1535, s: H1(1540) }],
  24: [{ f: 1596, s: S24 }], 25: [{ f: 1658, s: F25 }],
};

/** impact kicks: the alarm bell at 7:00 (the film's one scripted shake) */
const KICKS: [number, number][] = [[717 / FPS, 7]];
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
export const insertShot = (id: number, _f: number) => id === 19 || id === 21 || id === 24;

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
/** a point d metres along the lens axis (the insert cards hang 0.32 m in front of the lens) */
const nearFocus = (id: number, f: number, d = 0.32): V3 => { const c = camAt(id, f), v = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], n = Math.hypot(v[0], v[1], v[2]) || 1; return [c.pos[0] + v[0] / n * d, c.pos[1] + v[1] / n * d, c.pos[2] + v[2] / n * d]; };
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: () => SAM_HEAD },
  { f: 96, cInf: 0 },
  { f: 158, cInf: 12, focus: () => [SAM_BAR[0], D0 + 1.5, SAM_BAR[2]] },
  { f: 212, cInf: 9, focus: () => [BAR_TABLES[0][0], D0 + 0.9, BAR_TABLES[0][1]] },
  { f: 252, cInf: 9, focus: () => [SAM_BAR[0], D0 + 1.5, SAM_BAR[2]] },
  { f: 316, cInf: 8, focus: () => [TT[0], D0 + 0.85, TT[1]] },
  { f: 342, cInf: 4, focus: () => [0, D0 + 1.0, 0.35] },
  { f: 366, cInf: 11, focus: () => [SAM_GEL[0], D0 + 1.5, SAM_GEL[2]] },
  { f: 392, cInf: 0 },
  { f: 418, cInf: 12, focus: () => SAM_HEAD },
  { f: 520, cInf: 10, focus: () => SAM_HEAD },
  { f: 586, cInf: 10, focus: () => SAM_HEAD },
  { f: 596, dur: 10, cInf: 10, focus: () => [298.65, D0 + 1.2, -2.2] },
  { f: 612, dur: 10, cInf: 10, focus: () => SAM_HEAD },
  { f: 646, cInf: 10, focus: () => SAM_HEAD },
  { f: 694, cInf: 11, focus: () => [HBX, D0 + 1.35, SAM_SIT[2]] },
  { f: 786, cInf: 11, focus: () => [HBX, D0 + 0.7, -1.85] },
  { f: 812, dur: 24, cInf: 11, focus: () => [SAM_STAND[0], D0 + 1.45, SAM_STAND[2]] },
  { f: 856, cInf: 5, focus: () => [LENA_AT[0], D0 + 1.5, LENA_AT[2]] },
  { f: 980, cInf: 3, focus: () => EEG },
  { f: 1078, cInf: 10, focus: () => BEN_HEAD },
  { f: 1176, cInf: 7, focus: () => BEN_HEAD },
  { f: 1234, cInf: 16, focus: (f) => nearFocus(19, f) },
  { f: 1274, cInf: 8, focus: () => [1200.0, POND.y + 0.25, -4.3] },
  { f: 1360, cInf: 12, focus: () => [DUCKS[3][0], POND.y + 0.3, DUCKS[3][2]] },
  { f: 1426, cInf: 16, focus: (f) => nearFocus(21, f) },
  { f: 1505, cInf: 11, focus: () => [LENA_AT[0], D0 + 1.5, LENA_AT[2]] },
  { f: 1540, cInf: 12, focus: () => SAM_HEAD },
  { f: 1596, cInf: 6, focus: () => [-0.9, D0 + 1.5, -0.9] },
  { f: 1600, dur: 6, cInf: 16, focus: (f) => nearFocus(24, f) },
  { f: 1658, cInf: 9, focus: () => [SAM_DOOR[0], D0 + 1.5, SAM_DOOR[2]] },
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

