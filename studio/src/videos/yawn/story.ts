// Timeline of "Catching" (why yawns spread): shots timed to shorts/yawn/voice/words.json.
// Places: the commuter train, the brain control room, the winter and desert streets, the plane door, the track, the
// park rings, the nursery, Sam's room with the dog, the ultrasound room. Camera grammar: smooth pushes, glides and
// orbits, cuts on new beats, snap zooms on punch words, no hand-held sway and no shakes (no line is a jolt).
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1760; // "Catching": the ElevenLabs voice ends at f 1714 (57.1 s)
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
export type Crowd = "room" | "lab" | "gym" | "street" | "beach" | "sky" | "shop" | "news" | "cmd" | "plant" | "forest" | "rest" | "brain" | "class" | "cave" | "train" | "winter" | "desert" | "plane" | "track" | "park";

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
// "Catching": why yawns spread. Shots timed to shorts/yawn/voice/words.json (frame = onset * 30)
// ======================================================================================================
/** the commuter train carriage: benches along both long walls facing each other, the aisle along x */
export const TRAIN = { x0: 794, x1: 806, z0: -1.4, z1: 1.4, h: 2.3 };
export const SEAT_Y = D0 + 0.35; // seated cards: soles here, hips on the bench top (D0 + 0.45)
export const SAM: V3 = [799.0, SEAT_Y, -1.12];
export const SAM_HEAD: V3 = [799.0, D0 + 1.33, -1.12];
export const WOMAN: V3 = [799.74, SEAT_Y, -1.12];
export const MAN: V3 = [799.42, SEAT_Y, 1.12];
export const READER: V3 = [797.2, SEAT_Y, 1.12];
export const RIDERS: V3[] = [[801.7, SEAT_Y, 1.12], [796.5, SEAT_Y, -1.12], [802.5, SEAT_Y, -1.12], [796.2, SEAT_Y, 1.12]];
export const COND0: V3 = [804.6, D0, 0.12], COND1: V3 = [800.75, D0, 0.12];
export const TRAIN_CLOCK: V3 = [794.03, D0 + 1.95, 0.0];
/** the brain control room (cringe set) with the cooling fan and the gear lever */
export const FAN = { x: 602.0, y: D0 + 2.0, z: -2.86, r: 0.62 };
export const THERMO: V3 = [599.6, D0 + 1.85, -2.93];
export const LEVER: V3 = [598.3, D0 + 0.99, -1.9];
export const MINI: V3 = [598.95, D0, -1.25];
export const GEARS: V3 = [597.75, D0 + 2.3, -2.93];
/** outdoors: the mild winter street, the scorching desert street, the running track, the park */
export const WINTER = { x: 1000 }, DESERT = { x: 1400 }, TRACK = { x: 1800 }, PARK = { x: 2200 };
export const WIN_P: V3[] = [[999.2, D0, 0.2], [1000.3, D0, -0.5], [1001.3, D0, 0.4]];
export const DES_P: V3[] = [[1399.3, D0, 0.3], [1400.4, D0, -0.4], [1401.4, D0, 0.5]];
export const LANES: V3[] = [[1799.0, D0, 0.0], [1800.0, D0, 0.0], [1801.0, D0, 0.0]];
/** the open-door plane cabin (golden hour outside) */
export const PLANE = { x0: 2596, x1: 2604, z0: -1.3, z1: 1.3, h: 2.2, door0: 2600.2, door1: 2601.3 };
export const JUMPER: V3 = [2600.75, D0, 0.75];
export const JUMPER2: V3 = [2599.5, D0, 0.35];
/** the rings in the park around Sam */
export const RING_R = [1.15, 2.3, 3.6];
/** the nursery (classroom set): the teacher at the board, the little ones on the rug */
export const TEACH: V3 = [499.7, D0, -2.2];
export const TOTS: V3[] = [[498.7, D0, -0.6], [499.5, D0, -0.35], [500.3, D0, -0.5], [501.1, D0, -0.65]];
/** Sam's room (bedroom set by day): Sam on the bed, the dog on the rug */
export const DOG: V3 = [300.55, D0, 0.75];
/** the ultrasound room (lab set): the mother on the exam bed, the sonographer, the wall screen */
export const EXAM = { x: 400.0, z: -1.55, top: D0 + 0.62 };
export const MOTHER_P: V3 = [400.05, D0 + 0.5, -1.5];
export const SONO: V3 = [401.0, D0, -1.25];

export type Dress = "wharton" | "scan" | "snack" | "geo" | "study" | "teen" | "closed" | "ultra";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 60, light: "lab", crowd: "train", tau: T0 }, // you're going to yawn
  { id: 2, a: 60, b: 120, light: "lab", crowd: "train", tau: T0 }, // even reading the word yawn
  { id: 3, a: 120, b: 189, light: "lab", crowd: "train", tau: T0 }, // meet Sam, 8 a.m. train
  { id: 4, a: 189, b: 222, light: "lab", crowd: "train", tau: T0 }, // Sam yawns
  { id: 5, a: 222, b: 273, light: "lab", crowd: "train", tau: T0 }, // the man across
  { id: 6, a: 273, b: 312, light: "lab", crowd: "train", tau: T0 }, // the woman next to him
  { id: 7, a: 312, b: 346, light: "lab", crowd: "train", tau: T0 }, // the conductor
  { id: 8, a: 346, b: 409, light: "lab", crowd: "train", tau: T0 }, // nobody is bored, it spreads
  { id: 9, a: 409, b: 452, light: "lab", crowd: "train", tau: T0 }, // why do we yawn at all? (into his eye)
  { id: 10, a: 452, b: 624, light: "lab", crowd: "brain", tau: T0 }, // cool the brain: the fan
  { id: 11, a: 624, b: 700, light: "day", crowd: "winter", tau: T0 }, // mild winter day: everyone yawns
  { id: 12, a: 700, b: 752, light: "day", crowd: "desert", tau: T0 }, // hot summer: nobody does
  { id: 13, a: 752, b: 837, light: "day", crowd: "desert", tau: T0 }, // hotter than you: the yawn can't cool
  { id: 14, a: 837, b: 890, light: "golden", crowd: "plane", tau: T0 }, // paratroopers
  { id: 15, a: 890, b: 936, light: "day", crowd: "track", tau: T0 }, // athletes
  { id: 16, a: 936, b: 1024, light: "lab", crowd: "brain", tau: T0 }, // shifting gears
  { id: 17, a: 1024, b: 1080, light: "lab", crowd: "train", tau: T0 }, // why do yawns spread?
  { id: 18, a: 1080, b: 1175, light: "day", crowd: "park", tau: T0 }, // family, friends, strangers
  { id: 19, a: 1175, b: 1240, light: "day", crowd: "class", tau: T0 }, // age four
  { id: 20, a: 1240, b: 1357, light: "room", crowd: "room", tau: T0 }, // the dog
  { id: 21, a: 1357, b: 1462, light: "lab", crowd: "lab", dress: "ultra", tau: T0 }, // the womb
  { id: 22, a: 1462, b: 1605, light: "room", crowd: "train", tau: T0 }, // we're in this together
  { id: 23, a: 1605, b: TOTAL, light: "room", crowd: "train", tau: T0 }, // your brain counted me as a friend
];
/** crossfades at place changes; shot 10 opens through the eye-zoom iris instead */
export const XFADE: Record<number, number> = { 11: 8, 12: 6, 14: 6, 15: 6, 16: 6, 17: 6, 18: 8, 19: 6, 20: 6, 21: 6, 22: 10 };
export const FLASH_AT = -100;
/** eye-zoom wipe into Sam's head (radius of the hole, 1 = no overlay) */
export const irisAt = (f: number) => {
  if (f >= 438 && f < 452) return 0.62 * (1 - smooth((f - 438) / 13));
  if (f >= 452 && f < 470) return 1.05 * smooth((f - 453) / 16);
  return 1;
};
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


// ---------------- the cameras (no sway: pushes, glides, orbits; cuts on new beats; snaps on punch words) ----------------
const [SX0, SY0, SZ0] = SAM_HEAD;
// 1: Sam's big yawn, close; snap on "yawn" (f 15)
const T1a = (f: number) => dolly([SX0 + 0.12, SY0 + 0.02, SZ0 + 2.0], [SX0, SY0 - 0.12, SZ0], pushK(f, 0, 0.003), { fov: 42 * snap(f, 15, 0.18), roll: -0.04 });
// 2: the reader opposite lowers his paper and yawns on "yawn" (f 80)
const T2a = (f: number) => dolly([READER[0] - 0.15, D0 + 1.3, -0.75], [READER[0], D0 + 1.2, READER[2]], pushK(f, 60, 0.003), { fov: 44 * snap(f, 80, 0.2), roll: 0.04 });
// 3: down the aisle, the whole carriage; a slow dolly toward Sam
const T3a = (f: number) => { const k = smooth((f - 120) / 69); return { pos: [804.8 - 1.6 * k, D0 + 1.55, 0.25] as V3, look: [799.0, D0 + 1.0, -0.55] as V3, fov: 52, roll: 0.03 }; };
// 4-7: the yawn hops: Sam, the man across, the woman beside, the conductor
const T4a = (f: number) => dolly([SX0 + 0.15, SY0 - 0.05, 0.85], [SX0, SY0 - 0.22, SZ0], pushK(f, 189, 0.004), { fov: 46, roll: -0.05 });
const T5a = (f: number) => dolly([MAN[0] + 0.1, D0 + 1.28, -0.85], [MAN[0], D0 + 1.12, MAN[2]], pushK(f, 222, 0.004), { fov: 46, roll: 0.05 });
const T6a = (f: number) => dolly([WOMAN[0] + 0.25, D0 + 1.28, 0.85], [WOMAN[0], D0 + 1.12, WOMAN[2]], pushK(f, 273, 0.004), { fov: 46, roll: -0.04 });
const condAt = (f: number): V3 => { const k = smooth((f - 300) / 30); return [COND0[0] + (COND1[0] - COND0[0]) * k, D0, COND0[2]]; };
const T7a = (f: number) => { const c = condAt(f); return dolly([c[0] - 1.6, D0 + 1.45, -0.75], [c[0], D0 + 1.45, c[2]], pushK(f, 312, 0.003), { fov: 46, roll: 0.04 }); };
// 8: pull back to the whole carriage, everyone mid-yawn
const T8a = (f: number) => { const k = smooth((f - 346) / 55); return { pos: [800.4 + 4.2 * k, D0 + 1.6 + 0.25 * k, 0.55 - 0.3 * k] as V3, look: [799.2 - 0.4 * k, D0 + 1.05, -0.3] as V3, fov: 52 + 6 * k, roll: -0.03 }; };
// 9: Sam wonders why; push into his eye (iris 438-452)
const T9a = (f: number) => dolly([SX0 + 0.02, SY0 + 0.02, SZ0 + 1.7], [SX0 + 0.05, SY0 + 0.04, SZ0], pushK(f, 409, 0.004, 0.012, 30), { fov: 40, roll: 0.02 });
// 10: inside his head: the control room, Mini-Sam at the console, the fan spinning up (snap on "fan", f 591)
const B10a = (f: number) => dolly([600.6, D0 + 1.65, 2.6], [600.9, D0 + 1.45, -2.0], pushK(f, 452, 0.003), { fov: 56, roll: -0.04 });
const B10b = (f: number) => dolly([MINI[0] + 0.5, D0 + 1.35, MINI[2] + 1.75], [MINI[0] + 0.1, D0 + 1.0, MINI[2] - 0.3], pushK(f, 512, 0.004), { fov: 48, roll: 0.05 });
const B10c = (f: number) => dolly([FAN.x - 0.15, FAN.y - 0.2, FAN.z + 2.3], [FAN.x, FAN.y, FAN.z], pushK(f, 574, 0.003), { fov: 46 * snap(f, 591, 0.22), roll: -0.03 });
// 11 / 12 / 13: the winter street, the desert street, the man who tries to yawn in the heat
const W11a = (f: number) => { const k = (f - 624) / 76; return { pos: [WINTER.x - 0.6 + 1.0 * k, D0 + 1.55, 4.4] as V3, look: [WINTER.x + 0.2 + 0.6 * k, D0 + 1.15, 0] as V3, fov: 50, roll: 0.03 }; };
const D12a = (f: number) => { const k = (f - 700) / 52; return { pos: [DESERT.x - 0.6 + 0.8 * k, D0 + 1.55, 4.4] as V3, look: [DESERT.x + 0.2 + 0.5 * k, D0 + 1.15, 0] as V3, fov: 50, roll: -0.03 }; };
const D13a = (f: number) => dolly([DES_P[1][0] + 0.25, D0 + 1.6, DES_P[1][2] + 1.9], [DES_P[1][0], D0 + 1.45, DES_P[1][2]], pushK(f, 752, 0.004), { fov: 46 * snap(f, 802, 0.15), roll: 0.04 });
// 14: the paratrooper at the open door; 15: the sprinters at the line
const P14a = (f: number) => dolly([2598.9, D0 + 1.55, -0.9], [JUMPER[0] + 0.05, D0 + 1.45, JUMPER[2] + 0.2], pushK(f, 837, 0.004), { fov: 50, roll: -0.04 });
const R15a = (f: number) => dolly([TRACK.x + 0.9, D0 + 1.35, 3.4], [TRACK.x + 0.1, D0 + 1.15, 0], pushK(f, 890, 0.004), { fov: 48, roll: 0.04 });
// 16: the brain shifts gears: Mini-Sam pulls the big lever
const B16a = (f: number) => dolly([598.5, D0 + 1.7, 1.3], [598.25, D0 + 1.45, -2.2], pushK(f, 936, 0.003), { fov: 56 * snap(f, 972, 0.12), roll: 0.05 });
// 17: back on the train: the two benches facing each other
const T17a = (f: number) => dolly([SX0 + 0.2, SY0 - 0.05, 0.9], [SX0, SY0 - 0.22, SZ0], pushK(f, 1024, 0.004), { fov: 46, roll: 0.04 });
const T17b = (f: number) => dolly([MAN[0] - 0.1, D0 + 1.28, -0.85], [MAN[0], D0 + 1.12, MAN[2]], pushK(f, 1050, 0.004), { fov: 46, roll: -0.04 });
// 18: the park: crane up over the three rings
const K18a = (f: number) => { const k = smooth((f - 1080) / 80); return { pos: [PARK.x + 0.4, D0 + 3.0 + 3.6 * k, 6.6 + 0.4 * k] as V3, look: [PARK.x, D0 + 0.8 - 0.4 * k, 0] as V3, fov: 52 + 8 * k, roll: 0.02 }; };
// 19: the nursery
const N19a = (f: number) => dolly([500.2, D0 + 1.25, 2.3], [500.0, D0 + 0.85, -1.0], pushK(f, 1175, 0.004), { fov: 54 * snap(f, 1219, 0.15), roll: -0.04 });
// 20: Sam's room: Sam yawns, the dog catches it; insert card "21 of 29" (1268-1300), then the dog close
const H20a = (f: number) => dolly([301.0, D0 + 1.3, 2.7], [300.3, D0 + 0.62, 0.0], pushK(f, 1240, 0.003), { fov: 54, roll: 0.04 });
const H20b = (f: number) => dolly([DOG[0] + 0.3, D0 + 0.7, DOG[2] + 1.6], [DOG[0] + 0.15, D0 + 0.45, DOG[2]], pushK(f, 1300, 0.004), { fov: 46 * snap(f, 1314, 0.15), roll: -0.04 });
// 21: the ultrasound room, then the screen
const U21a = (f: number) => dolly([400.4, D0 + 1.45, 1.4], [400.6, D0 + 1.35, -2.0], pushK(f, 1357, 0.003), { fov: 52, roll: -0.03 });
const U21b = (f: number) => dolly([401.2, D0 + 1.92, -0.55], [401.2, D0 + 1.95, -2.4], pushK(f, 1405, 0.003), { fov: 42, roll: 0.02 });
// 22: the warm carriage, everyone together; 23: Sam turns to the lens and yawns at you on "friend"
const T22a = (f: number) => { const k = smooth((f - 1462) / 140); return { pos: [804.9 - 1.2 * k, D0 + 1.65 - 0.1 * k, 0.2] as V3, look: [799.0, D0 + 1.0, -0.35] as V3, fov: 54 - 4 * k, roll: 0.03 }; };
const T23a = (f: number) => dolly([SX0 + 0.05, SY0 - 0.02, SZ0 + 2.2], [SX0, SY0 - 0.14, SZ0], pushK(f, 1605, 0.004, 0.006, 60), { fov: 44, roll: -0.02 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: T1a }], 2: [{ f: 60, s: T2a }], 3: [{ f: 120, s: T3a }], 4: [{ f: 189, s: T4a }], 5: [{ f: 222, s: T5a }],
  6: [{ f: 273, s: T6a }], 7: [{ f: 312, s: T7a }], 8: [{ f: 346, s: T8a }], 9: [{ f: 409, s: T9a }],
  10: [{ f: 452, s: B10a }, { f: 512, cut: true, s: B10b }, { f: 574, cut: true, s: B10c }],
  11: [{ f: 620, s: W11a }], 12: [{ f: 696, s: D12a }], 13: [{ f: 752, s: D13a }], 14: [{ f: 834, s: P14a }], 15: [{ f: 887, s: R15a }],
  16: [{ f: 933, s: B16a }], 17: [{ f: 1021, s: T17a }, { f: 1050, cut: true, s: T17b }], 18: [{ f: 1076, s: K18a }], 19: [{ f: 1172, s: N19a }],
  20: [{ f: 1237, s: H20a }, { f: 1300, cut: true, s: H20b }], 21: [{ f: 1354, s: U21a }, { f: 1405, cut: true, s: U21b }],
  22: [{ f: 1457, s: T22a }], 23: [{ f: 1605, s: T23a }],
};

/** impact kicks: none in this short (no line in the script is a jolt) */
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
/** a frame is an insert (a full-frame card in front of the lens): the 21-of-29 dogs card */
export const insertShot = (id: number, f: number) => id === 20 && f >= 1268 && f < 1300;

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 16, focus: () => SAM_HEAD },
  { f: 60, cInf: 14, focus: () => [READER[0], D0 + 1.15, READER[2]] },
  { f: 120, cInf: 6, focus: () => SAM_HEAD },
  { f: 189, cInf: 14, focus: () => SAM_HEAD },
  { f: 222, cInf: 14, focus: () => [MAN[0], D0 + 1.15, MAN[2]] },
  { f: 273, cInf: 14, focus: () => [WOMAN[0], D0 + 1.15, WOMAN[2]] },
  { f: 312, cInf: 12, focus: (f) => { const c = condAt(f); return [c[0], D0 + 1.5, c[2]]; } },
  { f: 346, cInf: 6, focus: () => SAM_HEAD },
  { f: 409, cInf: 16, focus: () => SAM_HEAD },
  { f: 452, cInf: 6, focus: () => [600.9, D0 + 1.4, -2.0] },
  { f: 512, cInf: 12, focus: () => [MINI[0], D0 + 1.0, MINI[2]] },
  { f: 574, cInf: 12, focus: () => [FAN.x, FAN.y, FAN.z] },
  { f: 624, cInf: 6, focus: () => [WINTER.x + 0.3, D0 + 1.4, 0] },
  { f: 700, cInf: 6, focus: () => [DESERT.x + 0.3, D0 + 1.4, 0] },
  { f: 752, cInf: 12, focus: () => [DES_P[1][0], D0 + 1.45, DES_P[1][2]] },
  { f: 837, cInf: 10, focus: () => [JUMPER[0], D0 + 1.5, JUMPER[2]] },
  { f: 890, cInf: 10, focus: () => [TRACK.x, D0 + 1.4, 0] },
  { f: 936, cInf: 10, focus: () => [LEVER[0] + 0.3, D0 + 1.1, LEVER[2] + 0.4] },
  { f: 1024, cInf: 14, focus: () => SAM_HEAD },
  { f: 1050, cInf: 14, focus: () => [MAN[0], D0 + 1.2, MAN[2]] },
  { f: 1080, cInf: 4, focus: () => [PARK.x, D0 + 1.0, 0] },
  { f: 1175, cInf: 8, focus: () => [500.0, D0 + 0.9, -0.8] },
  { f: 1240, cInf: 8, focus: () => [300.2, D0 + 0.8, -0.6] },
  { f: 1268, cInf: 0 },
  { f: 1300, cInf: 14, focus: () => [DOG[0], D0 + 0.45, DOG[2]] },
  { f: 1357, cInf: 8, focus: () => [400.6, D0 + 1.3, -1.6] },
  { f: 1405, cInf: 6, focus: () => [401.2, D0 + 1.95, -2.4] },
  { f: 1462, cInf: 6, focus: () => SAM_HEAD },
  { f: 1605, cInf: 16, focus: () => SAM_HEAD },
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
