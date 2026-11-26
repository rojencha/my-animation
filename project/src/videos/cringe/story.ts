// Timeline of "The 'I'll Start Monday' Illusion": shots timed to shorts/start-monday/voice/words.json.
// Sets (sets.ts): Ted's bedroom (Sunday / Friday night, Monday morning), the research lab (Wharton search screen, the
// Stanford brain scanner, the snack-choice table), a university gym, and Ted's street by day (Future Ted, the runners).
// Camera grammar from the bridge short: slow push-ins, smootherstep glides, cuts on big jumps, flip kicks.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1830; // "You Too": voice ends at f 1802 (60.1 s)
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

export type Dress = "wharton" | "scan" | "snack" | "geo" | "study" | "teen" | "closed";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 164, light: "night", crowd: "room", tau: T0 }, // 2 a.m.: grown-up Dev, the memory in HD (and wrong)
  { id: 2, a: 164, b: 316, light: "room", crowd: "rest", tau: T0 }, // "Enjoy your meal." "You too." -> push into his eye
  { id: 3, a: 316, b: 630, light: "lab", crowd: "brain", tau: T0 }, // the almond alarm, noradrenaline, the seahorse: save
  { id: 4, a: 630, b: 724, light: "golden", crowd: "cave", tau: T0, sunAz: 150, sunEl: 16 }, // the tribe stares at the one who tripped
  { id: 5, a: 724, b: 820, light: "lab", crowd: "lab", dress: "scan", tau: T0 }, // rejection lights up the pain area
  { id: 6, a: 820, b: 886, light: "night", crowd: "room", dress: "teen", tau: T0 }, // teen Dev goes to sleep
  { id: 7, a: 886, b: 1065, light: "night", crowd: "brain", tau: T0 }, // overnight: the background fades, the face stays
  { id: 8, a: 1065, b: 1095, light: "night", crowd: "room", tau: T0 }, // here's the weird part
  { id: 9, a: 1095, b: 1245, light: "night", crowd: "brain", tau: T0 }, // every replay: opened, changed, saved again
  { id: 10, a: 1245, b: 1462, light: "lab", crowd: "lab", dress: "study", tau: T0 }, // the shocking day vs the normal day
  { id: 11, a: 1462, b: 1483, light: "room", crowd: "rest", tau: T0 }, // and the waiter?
  { id: 12, a: 1483, b: 1658, light: "day", crowd: "class", tau: T0 }, // the embarrassing T-shirt
  { id: 13, a: 1658, b: 1726, light: "room", crowd: "rest", tau: T0 }, // embarrassed people are trusted more
  { id: 14, a: 1726, b: 1758, light: "night", crowd: "rest", dress: "closed", tau: T0 }, // the waiter forgot that night
  { id: 15, a: 1758, b: TOTAL, light: "night", crowd: "room", tau: T0 }, // the only one still replaying it is you
];
/** crossfades (frames) at place changes; shot 3 opens through the eye-zoom iris instead */
export const XFADE: Record<number, number> = { 2: 8, 4: 8, 5: 6, 6: 6, 7: 6, 10: 6, 12: 8, 13: 6, 14: 8, 15: 10 };
export const FLASH_AT = -100;
/** eye-zoom wipe: radius of the hole (1 = no overlay) */
export const irisAt = (f: number) => {
  if (f >= 300 && f < 316) return 0.62 * (1 - smooth((f - 300) / 15));
  if (f >= 316 && f < 334) return 1.05 * smooth((f - 317) / 16);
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

const [HX, HSY, HSZ] = HEAD_SIT;
// 1 / 8 / 15: grown-up Dev awake in bed at 2 a.m., the glowing memory above him
const D1a = (f: number) => dolly([HX + 0.75, HSY + 0.3, HSZ + 2.7], [HX + 0.05, HSY + 0.22, HSZ], pushK(f, 0, 0.003, 0.006, 25), { fov: 48, roll: -0.04 });
const D1b = (f: number) => dolly([MEM[0] + 0.14, MEM[1] - 0.04, MEM[2] + 1.75], MEM, pushK(f, 52, 0.003), { fov: 40 * snap(f, 56, 0.2), roll: 0.03 });
const D1c = (f: number) => dolly([HX - 0.35, HSY - 0.2, HSZ + 1.5], [HX, HSY + 0.25, HSZ], pushK(f, 115, 0.004), { fov: 50, roll: 0.05 });
const D1d = (f: number) => dolly([MEM[0] - 0.12, MEM[1], MEM[2] + 1.6], MEM, pushK(f, 142, 0.004), { fov: 40 * snap(f, 149, 0.22), roll: -0.04 });
const D8a = (f: number) => dolly([HX + 0.3, HSY + 0.05, HSZ + 1.6], [HX, HSY + 0.02, HSZ], pushK(f, 1065, 0.004), { fov: 44 * snap(f, 1075, 0.3), roll: -0.06 });
const D15a = (f: number) => dolly([HX + 0.55, HSY + 0.3, HSZ + 2.6], [HX + 0.02, HSY + 0.25, HSZ], pushK(f, 1754, 0.007), { fov: 48, roll: 0.02 });
// 6: teen Dev flops into the same bed
const D6a = (f: number) => dolly([HX + 0.8, HSY + 0.25, HSZ + 2.6], [HX, HSY - 0.15, HSZ], pushK(f, 816, 0.004), { fov: 48 * snap(f, 871, 0.2), roll: 0.05 });
// 2 / 11 / 13 / 14: the restaurant
const [DX, DY, DZ] = DEV_T;
const R2a = (f: number) => dolly([199.3, D0 + 1.05, 2.5], [200.1, D0 + 0.95, -0.9], pushK(f, 160, 0.004), { fov: 52, roll: -0.05 });
const R2b = (f: number) => dolly([200.5, D0 + 1.35, 3.3], [200.4, D0 + 1.1, -0.7], pushK(f, 196, 0.003), { fov: 60, roll: 0.04 });
const R2c = (f: number) => dolly([DX + 0.18, DY + 0.75, DZ + 1.45], [DX, DY + 0.7, DZ], pushK(f, 243, 0.004), { fov: 44 * snap(f, 258, 0.25), roll: 0.06 });
const R2d = (f: number) => dolly([WAITER[0] - 0.25, D0 + 1.65, WAITER[2] + 1.75], [WAITER[0], D0 + 1.6, WAITER[2]], pushK(f, 275, 0.003), { fov: 42 * snap(f, 289, 0.15), roll: -0.05 });
const R2e = (f: number) => { const k = smooth((f - 300) / 16); return dolly([DX + 0.1, DY + 0.72, DZ + 1.2], [DX, DY + 0.72, DZ], 1 - 0.75 * k, { fov: 42 - 14 * k, roll: 0.03 }); };
const R11a = (f: number) => dolly([199.0, D0 + 1.5, 2.0], [197.4, D0 + 1.4, -1.5], 1, { fov: 50, roll: 0.05 + 0 * f });
const R11b = (f: number) => dolly([WAITER_OFF[0] - 0.6, D0 + 1.55, WAITER_OFF[2] + 2.2], [WAITER_OFF[0], D0 + 1.5, WAITER_OFF[2]], pushK(f, 1462, 0.004), { fov: 46, roll: -0.04 });
const R13a = (f: number) => dolly([200.7, D0 + 1.3, 3.3], [200.55, D0 + 1.05, -0.75], pushK(f, 1654, 0.003), { fov: 60, roll: 0.04 });
const R14a = (f: number) => dolly([198.0, D0 + 1.15, 0.5], [198.1, D0 + 0.85, -1.4], pushK(f, 1722, 0.003), { fov: 48, roll: -0.03 });
// 3 / 7 / 9: inside the brain
const [AX, , AZ] = ALMOND, [KX, KY, KZ] = DESK;
const K3a = (f: number) => dolly([599.5, D0 + 1.6, 2.6], [599.0, D0 + 1.15, -1.6], pushK(f, 316, 0.003, 0.006, 20), { fov: 56 * snap(f, 344, 0.15), roll: -0.05 });
const K3b = (f: number) => ({ pos: orbit([AX, 0, AZ], 2.0, -0.5 + (f - 392) * 0.012, D0 + 1.2), look: [AX, D0 + 0.85, AZ] as V3, fov: 46 * snap(f, 398, 0.12), roll: 0.06 });
const K3c = (f: number) => { const k = smooth((f - 448) / 40); return { pos: [598.0, D0 + 1.7, 1.4] as V3, look: lerpV([596.6, D0 + 2.5, -0.6], [597.6, D0 + 0.1, -0.9], k), fov: 60, roll: -0.08 }; };
const K3d = (f: number) => dolly([KX - 0.2, D0 + 1.45, 1.2], [KX, D0 + 1.15, KZ - 0.5], pushK(f, 529, 0.004), { fov: 48 * snap(f, 586, 0.25), roll: 0.05 });
const K3e = (f: number) => dolly([FOLDER[0] + 0.05, FOLDER[1] + 1.35, FOLDER[2] + 0.75], FOLDER, pushK(f, 604, 0.004), { fov: 44 * snap(f, 610, 0.2), roll: -0.04 });
const K7a = (f: number) => dolly([KX - 0.5, D0 + 1.45, 0.9], [KX, D0 + 1.0, KZ - 0.2], pushK(f, 882, 0.003), { fov: 48, roll: -0.04 });
const K7b = (f: number) => dolly([FOLDER[0], FOLDER[1] + 0.9, FOLDER[2] + 0.5], FOLDER, pushK(f, 958, 0.002), { fov: 42, roll: 0.02 });
const K9e = (f: number) => dolly([FOLDER[0] - 0.05, FOLDER[1] + 1.35, FOLDER[2] + 0.75], FOLDER, pushK(f, 1205, 0.004), { fov: 44 * snap(f, 1211, 0.2), roll: 0.04 });
const K9a = (f: number) => dolly([602.4, D0 + 1.4, 0.8], [602.9, D0 + 1.1, -1.9], pushK(f, 1095, 0.004), { fov: 50, roll: 0.06 });
const K9c = (f: number) => ({ pos: orbit([KX, 0, KZ - 0.3], 1.9, 0.5 - (f - 1158) * 0.01, D0 + 1.4), look: [KX, D0 + 1.0, KZ - 0.4] as V3, fov: 50, roll: -0.06 });
// 4: the tribe around the fire
const [FX, , FZ] = FIRE;
const C4a = (f: number) => ({ pos: orbit([FX, 0, FZ], 4.3 - (f - 630) * 0.008, 0.25 + (f - 630) * 0.012, D0 + 1.45), look: [FX, D0 + 0.9, FZ] as V3, fov: 54 * snap(f, 707, 0.2), roll: 0.06 });
// 5 / 10: the lab screen
const [SX, SY, SZ] = SCREEN;
const L5a = (f: number) => dolly([401.0, D0 + 1.6, 2.0], [401.0, D0 + 1.5, -2.2], pushK(f, 720, 0.003), { fov: 54, roll: 0.04 });
const L5b = (f: number) => dolly([SX - 0.33, SY - 0.05, SZ + 2.1], [SX - 0.375, SY, SZ], pushK(f, 776, 0.002), { fov: 40, roll: -0.03 });
const L5c = (f: number) => dolly([SX + 0.42, SY - 0.05, SZ + 2.1], [SX + 0.375, SY, SZ], pushK(f, 797, 0.003), { fov: 40 * snap(f, 807, 0.15), roll: 0.03 });
const L10a = (f: number) => dolly([400.2 + (f - 1245) * 0.006, D0 + 1.6, 1.9], [SX, SY - 0.05, SZ], pushK(f, 1245, 0.0022), { fov: 48, roll: -0.04 });
const L10b = (f: number) => dolly([SX + 0.42, SY - 0.02, SZ + 2.1], [SX + 0.375, SY, SZ], pushK(f, 1360, 0.003), { fov: 40, roll: 0.03 });
const L10c = (f: number) => dolly([SX - 0.42, SY, SZ + 2.1], [SX - 0.375, SY, SZ], pushK(f, 1403, 0.003), { fov: 40 * snap(f, 1438, 0.2), roll: -0.05 });
// 12: the classroom
const C12a = (f: number) => { const k = smooth((f - 1505) / 40); return dolly([500.9, D0 + 1.55, 4.3], [500.3 + 1.6 * k, D0 + 1.0, -1.2 + 0.6 * k], pushK(f, 1479, 0.002), { fov: 60, roll: 0.03 }); };
const C12b = (f: number) => ({ pos: orbit([WALK1[0], 0, WALK1[2]], 2.0, 0.55 - (f - 1546) * 0.012, D0 + 1.4), look: [WALK1[0], D0 + 1.3, WALK1[2]] as V3, fov: 50, roll: -0.05 });
const C12c = (f: number) => dolly([501.4, D0 + 1.3, 1.7], [499.6, D0 + 0.95, -1.95], pushK(f, 1619, 0.004), { fov: 52 * snap(f, 1630, 0.25), roll: -0.05 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: D1a }, { f: 52, cut: true, s: D1b }, { f: 115, cut: true, s: D1c }, { f: 142, cut: true, s: D1d }],
  2: [{ f: 160, s: R2a }, { f: 196, dur: 22, s: R2b }, { f: 243, cut: true, s: R2c }, { f: 275, dur: 7, s: R2d }, { f: 300, cut: true, s: R2e }],
  3: [{ f: 316, s: K3a }, { f: 392, cut: true, s: K3b }, { f: 443, cut: true, s: K3c }, { f: 529, cut: true, s: K3d }, { f: 604, cut: true, s: K3e }],
  4: [{ f: 626, s: C4a }],
  5: [{ f: 720, s: L5a }, { f: 776, cut: true, s: L5b }, { f: 797, dur: 8, s: L5c }],
  6: [{ f: 816, s: D6a }],
  7: [{ f: 882, s: K7a }, { f: 958, cut: true, s: K7b }],
  8: [{ f: 1065, s: D8a }],
  9: [{ f: 1095, s: K9a }, { f: 1128, cut: true, s: K7b }, { f: 1158, cut: true, s: K9c }, { f: 1183, cut: true, s: K7b }, { f: 1205, cut: true, s: K9e }],
  10: [{ f: 1241, s: L10a }, { f: 1360, cut: true, s: L10b }, { f: 1403, cut: true, s: L10c }],
  11: [{ f: 1462, s: R11a }, { f: 1463, dur: 8, s: R11b }],
  12: [{ f: 1479, s: C12a }, { f: 1546, cut: true, s: C12b }, { f: 1619, cut: true, s: C12c }],
  13: [{ f: 1654, s: R13a }],
  14: [{ f: 1722, s: R14a }],
  15: [{ f: 1754, s: D15a }],
};

/** impact kicks (sign flips every frame, decays in 7 f). Only where the script calls for a jolt: the alarm "goes off".
 *  Punch words get snap zooms and cuts, not shakes (user note: shakes on every beat read as jitter). */
const KICKS: [number, number][] = [[374 / FPS, 0.6]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6); // story frames can be fractional (time-warp): one flip per story frame
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f)); // no hand-held sway: every move is a smooth push, glide or orbit
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** a frame is an insert (a full-frame card in front of the lens) */
export const insertShot = (id: number, f: number) =>
  (id === 7 && f >= 958) || (id === 9 && ((f >= 1128 && f < 1158) || (f >= 1183 && f < 1205)));

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: () => [HX, HSY + 0.3, HSZ] },
  { f: 52, cInf: 16, focus: () => MEM },
  { f: 115, cInf: 14, focus: () => [HX, HSY, HSZ] },
  { f: 142, cInf: 16, focus: () => MEM },
  { f: 164, cInf: 10, focus: () => [200.1, D0 + 1.0, -0.9] },
  { f: 243, cInf: 18, focus: () => [DX, DY + 0.75, DZ] },
  { f: 275, cInf: 16, focus: () => [WAITER[0], D0 + 1.6, WAITER[2]] },
  { f: 300, cInf: 18, focus: () => [DX, DY + 0.72, DZ] },
  { f: 316, cInf: 8, focus: () => [AX, D0 + 1.0, AZ] },
  { f: 392, cInf: 14, focus: () => [AX, D0 + 0.85, AZ] },
  { f: 443, cInf: 6 },
  { f: 529, cInf: 14, focus: () => [SEAHORSE[0], D0 + 1.2, SEAHORSE[2]] },
  { f: 604, cInf: 10, focus: () => FOLDER },
  { f: 630, cInf: 8, focus: () => [FX, D0 + 1.0, FZ] },
  { f: 724, cInf: 10, focus: () => SCREEN },
  { f: 820, cInf: 12, focus: () => [HX, HSY - 0.1, HSZ] },
  { f: 886, cInf: 12, focus: () => [SEAHORSE[0], D0 + 1.1, SEAHORSE[2]] },
  { f: 958, cInf: 0 },
  { f: 1065, cInf: 16, focus: () => [HX, HSY, HSZ] },
  { f: 1095, cInf: 14, focus: () => [CABS[0][0], D0 + 1.2, CABS[0][1] + 0.5] },
  { f: 1128, cInf: 0 },
  { f: 1158, cInf: 14, focus: () => [SEAHORSE[0], D0 + 1.1, SEAHORSE[2]] },
  { f: 1183, cInf: 0 },
  { f: 1205, cInf: 10, focus: () => FOLDER },
  { f: 1245, cInf: 8, focus: () => SCREEN },
  { f: 1360, cInf: 6, focus: () => SCREEN },
  { f: 1462, cInf: 14, focus: () => [WAITER_OFF[0], D0 + 1.5, WAITER_OFF[2]] },
  { f: 1483, cInf: 6, focus: () => [500.5, D0 + 1.0, -1.6] },
  { f: 1546, cInf: 14, focus: () => [WALK1[0], D0 + 1.3, WALK1[2]] },
  { f: 1619, cInf: 12, focus: () => [499.6, D0 + 1.0, -1.95] },
  { f: 1658, cInf: 12, focus: () => [200.3, D0 + 1.0, -0.8] },
  { f: 1726, cInf: 12, focus: () => [WAITER_DOZE[0], D0 + 0.9, WAITER_DOZE[2]] },
  { f: 1758, cInf: 14, focus: () => [HX, HSY + 0.25, HSZ] },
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
