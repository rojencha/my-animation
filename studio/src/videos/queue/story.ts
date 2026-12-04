// Timeline of "The Slow Line": shots timed to shorts/queue/voice/words.json.
// Places: the supermarket checkouts (three lanes; later one snake line), the brain room, the 1909 exchange (sepia).
// Camera: smooth pushes and glides, snaps on punch words; no sway, no shakes.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1140; // "The Slow Line": the voice ends at f 1110 (37 s)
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
export type Crowd = "room" | "lab" | "gym" | "street" | "beach" | "sky" | "shop" | "news" | "cmd" | "plant" | "forest" | "rest" | "brain" | "class" | "cave";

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
// "The Slow Line": why you always pick the slowest checkout line. Shots timed to shorts/queue/voice/words.json
// ======================================================================================================
/** the supermarket: three checkout lanes; registers near the lens (z ~ 0.3), the queues run back toward the shelves */
export const SHOP_Q = { x0: 3396, x1: 3404, z0: -4.6, z1: 3.2, h: 3.2 };
export const LANE_X = [3399.05, 3400.0, 3400.95];
export const FRONT_Z = -0.25, GAP_Z = 0.8;
export const REG_Z = 0.3;
/** Nina's spot: the middle lane, third in line; after the switch, the left lane, third in line */
export const NINA_MID: V3 = [LANE_X[1], D0, FRONT_Z - GAP_Z];
export const NINA_LEFT: V3 = [LANE_X[0], D0, FRONT_Z - GAP_Z];
export const NINA_HEAD_Y = D0 + 1.52;
export const SHOP_CLOCK: V3 = [3400.0, D0 + 2.55, SHOP_Q.z0 + 0.05];
/** the snake line: a zigzag path from the registers back between rope posts (x, z points) */
export const SNAKE: [number, number][] = [[3400.0, -0.5], [3400.0, -1.0], [3398.9, -1.0], [3398.9, -1.8], [3401.1, -1.8], [3401.1, -2.6], [3398.9, -2.6], [3398.9, -3.4], [3401.1, -3.4]];
/** the brain room: Mini-Nina and the scoreboard on the wall */
export const MINI_N: V3 = [598.85, D0, -1.35];
export const BOARD_W: V3 = [599.05, D0 + 2.05, -2.93];
/** 1909: the telephone exchange (the lab set in sepia): the switchboard on the wall screen, two operators, Erlang */
export const OPS: V3[] = [[400.55, D0, -1.6], [401.85, D0, -1.6]];
export const ERLANG: V3 = [401.2, D0, -0.7];

export type Dress = "wharton" | "scan" | "snack" | "geo" | "study" | "teen" | "closed";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number; sepia?: boolean };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 119, light: "room", crowd: "shop", tau: T0 }, // the slowest line, every single time
  { id: 2, a: 119, b: 171, light: "room", crowd: "shop", tau: T0 }, // not bad luck, math
  { id: 3, a: 171, b: 257, light: "room", crowd: "shop", tau: T0 }, // meet Nina, three lines, the middle one
  { id: 4, a: 257, b: 326, light: "room", crowd: "shop", tau: T0 }, // one in three
  { id: 5, a: 326, b: 397, light: "room", crowd: "shop", tau: T0 }, // two times out of three, another line wins
  { id: 6, a: 397, b: 560, light: "lab", crowd: "brain", tau: T0 }, // the brain's unfair scoreboard
  { id: 7, a: 560, b: 641, light: "room", crowd: "shop", tau: T0 }, // she switches, the old line speeds up
  { id: 8, a: 641, b: 700, light: "room", crowd: "shop", tau: T0 }, // waiting with nothing to do
  { id: 9, a: 700, b: 883, light: "lab", crowd: "lab", dress: "study", tau: T0, sepia: true }, // 1909, Erlang
  { id: 10, a: 883, b: 1016, light: "room", crowd: "shop", dress: "teen", tau: T0 }, // one snake line
  { id: 11, a: 1016, b: TOTAL, light: "room", crowd: "shop", dress: "teen", tau: T0 }, // it's just the math
];
/** crossfades at place changes */
export const XFADE: Record<number, number> = { 6: 8, 7: 8, 9: 10, 10: 10 };
export const FLASH_AT = -100;
export const irisAt = (_f: number) => 1;
export const lightMix = (id: number, f: number): { a: Light; b?: Light; t: number } => {
  const s = SHOTS[id - 1];
  return s.to && s.mixAt ? { a: s.light, b: s.to, t: clamp01(s.mixAt(f)) } : { a: s.light, t: 0 };
};
/** is the shop in snake-line mode (shots 10-11) */
export const snakeMode = (id: number) => id >= 10;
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




// ---------------- the cameras (no sway, no shakes; snaps on punch words) ----------------
const [NX, , NZ] = NINA_MID, NY = NINA_HEAD_Y;
/** the lanes from behind the registers, a little high */
const lanes = (f: number, f0: number, d = 1.0, snaps: number[] = []) => {
  let fov = 54; for (const s of snaps) fov *= snap(f, s, 0.07);
  return dolly([3400.0, D0 + 2.0, 3.0], [3400.0, D0 + 1.0, -1.7], d * pushK(f, f0, 0.0025), { fov, roll: 0.02 });
};
const Q1a = (f: number) => lanes(f, 0, 1.0, [56, 76, 97]);
const Q2a = (f: number) => dolly([NX + 0.45, NY + 0.02, NZ + 1.15], [NX, NY - 0.15, NZ], pushK(f, 119, 0.004), { fov: 44 * snap(f, 151, 0.15), roll: -0.04 });
const Q3a = (f: number) => { const k = smooth((f - 171) / 80); return { pos: [3401.6 - 1.2 * k, D0 + 2.4, 2.6] as V3, look: [3400.0, D0 + 0.9, -1.6] as V3, fov: 56, roll: 0.03 }; };
const Q4a = (f: number) => dolly([3400.0, D0 + 3.4, 1.8], [3400.0, D0 + 0.6, -1.6], pushK(f, 257, 0.002), { fov: 56 * snap(f, 299, 0.12), roll: 0 });
const Q5a = (f: number) => lanes(f, 326, 0.95, [376]);
// 6: the brain: the scoreboard and Mini-Nina
const B6a = (f: number) => dolly([599.0, D0 + 1.6, 1.4], [598.85, D0 + 1.5, -2.4], pushK(f, 397, 0.0015), { fov: 54 * snap(f, 538, 0.1), roll: -0.04 });
// 7: the switch: a side view along the lanes, then the old lane zooms
const Q7a = (f: number) => { const k = smooth((f - 560) / 40); return { pos: [3400.2 - 0.4 * k, D0 + 2.3, 2.4] as V3, look: [3399.9 - 0.3 * k, D0 + 1.0, -1.4] as V3, fov: 54 * snap(f, 607, 0.1), roll: -0.03 }; };
// 8: the crawling clock, then Nina bored
const Q8a = (f: number) => dolly([SHOP_CLOCK[0] + 0.1, SHOP_CLOCK[1] - 0.25, SHOP_CLOCK[2] + 1.5], SHOP_CLOCK, pushK(f, 641, 0.004), { fov: 40, roll: 0.03 });
const Q8b = (f: number) => dolly([NINA_LEFT[0] - 1.2, NY - 0.05, NINA_LEFT[2] + 1.35], [NINA_LEFT[0], NY - 0.15, NINA_LEFT[2]], pushK(f, 668, 0.004), { fov: 44, roll: -0.04 });
// 9: 1909 (sepia): the switchboard, the operators, Erlang
const E9a = (f: number) => dolly([401.2, D0 + 1.6, 2.4], [401.2, D0 + 1.4, -2.4], pushK(f, 700, 0.002), { fov: 54, roll: 0.03 });
const E9b = (f: number) => dolly([ERLANG[0] + 0.15, D0 + 1.55, ERLANG[2] + 1.4], [ERLANG[0], D0 + 1.45, ERLANG[2]], pushK(f, 806, 0.004), { fov: 46 * snap(f, 814, 0.12), roll: -0.04 });
// 10-11: the snake line, then Nina in it
const Q10a = (f: number) => { const k = smooth((f - 883) / 90); return { pos: [3400.0 + 1.3 - 1.3 * k, D0 + 2.9 - 0.5 * k, 2.8] as V3, look: [3400.0, D0 + 0.7, -1.8] as V3, fov: 58, roll: 0.02 }; };
const Q11a = (f: number) => dolly([3398.6, NY - 0.05, 0.9], [3399.35, NY - 0.18, -1.0], pushK(f, 1016, 0.003, 0.006, 40), { fov: 46, roll: -0.03 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: Q1a }], 2: [{ f: 119, s: Q2a }], 3: [{ f: 171, s: Q3a }], 4: [{ f: 257, s: Q4a }], 5: [{ f: 326, s: Q5a }],
  6: [{ f: 393, s: B6a }], 7: [{ f: 556, s: Q7a }], 8: [{ f: 641, s: Q8a }, { f: 668, cut: true, s: Q8b }],
  9: [{ f: 695, s: E9a }, { f: 806, cut: true, s: E9b }], 10: [{ f: 878, s: Q10a }], 11: [{ f: 1016, s: Q11a }],
};

/** impact kicks: none (no line is a jolt) */
const KICKS: [number, number][] = [];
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
  { f: 0, cInf: 5, focus: () => [3400.0, D0 + 1.2, -1.2] },
  { f: 119, cInf: 14, focus: () => [NX, NY, NZ] },
  { f: 171, cInf: 5, focus: () => [NX, NY, NZ] },
  { f: 397, cInf: 8, focus: () => [598.9, D0 + 1.6, -2.4] },
  { f: 560, cInf: 6, focus: () => [3399.6, D0 + 1.3, -1.7] },
  { f: 641, cInf: 12, focus: () => SHOP_CLOCK },
  { f: 668, cInf: 14, focus: () => [NINA_LEFT[0], NY, NINA_LEFT[2]] },
  { f: 700, cInf: 6, focus: () => [401.2, D0 + 1.5, -1.6] },
  { f: 806, cInf: 12, focus: () => [ERLANG[0], D0 + 1.5, ERLANG[2]] },
  { f: 883, cInf: 4, focus: () => [3400.0, D0 + 1.0, -1.8] },
  { f: 1016, cInf: 12, focus: () => [3400.0, NY - 0.1, -1.0] },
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
