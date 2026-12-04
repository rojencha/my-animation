// Timeline of "Lending a Hand": shots timed to shorts/hands/voice/words.json.
// Places: the scan lab (threat meter), the couple's sofa (the bedroom set), quick cuts (dentist, scary movie, a plane).
// Camera: smooth pushes and glides, soft snaps on punch words; no sway, no shakes.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1130; // "Lending a Hand": the voice ends at f 1097 (36.6 s)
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
// "Lending a Hand": your partner's hand is a painkiller. Shots timed to shorts/hands/voice/words.json
// ======================================================================================================
/** the lab: Maya sits on the end of the scanner bed, the hand-holder stands at her right, the threat monitor on an arm */
export const MAYA_LAB: V3 = [SCAN[0], D0 + 0.62, 0.3];
export const HOLDER: V3 = [SCAN[0] + 0.62, D0, 0.45];
export const MONITOR_T: V3 = [SCAN[0] - 0.1, D0 + 1.72, -0.35];
/** the sofa at home (the bed in the bedroom set): Maya and her husband side by side */
export const MAYA_HOME: V3 = [BED_X - 0.22, BED.top - 0.02, -1.25];
export const HUSB_HOME: V3 = [BED_X + 0.32, BED.top - 0.02, -1.25];
export const COUPLE_HEAD_Y = D0 + 1.38;
/** the plane seats (quick cut): a small cabin in the clearing area */
export const SEATS = { x: 2000, z: 0 };
export const MAYA_SEAT: V3 = [SEATS.x - 0.25, D0 + 0.35, SEATS.z];
export const HUSB_SEAT: V3 = [SEATS.x + 0.3, D0 + 0.35, SEATS.z];

export type Dress = "wharton" | "scan" | "snack" | "geo" | "study" | "teen" | "closed";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 117, light: "room", crowd: "room", tau: T0 }, // two hands meet: the painkiller
  { id: 2, a: 117, b: 218, light: "lab", crowd: "lab", dress: "scan", tau: T0 }, // Maya waits for a tiny zap
  { id: 3, a: 218, b: 303, light: "lab", crowd: "lab", dress: "scan", tau: T0 }, // alone: full volume
  { id: 4, a: 303, b: 384, light: "lab", crowd: "lab", dress: "scan", tau: T0 }, // a stranger's hand
  { id: 5, a: 384, b: 454, light: "lab", crowd: "lab", dress: "scan", tau: T0 }, // her husband's hand
  { id: 6, a: 454, b: 529, light: "lab", crowd: "lab", dress: "scan", tau: T0 }, // happier marriage, quieter alarm
  { id: 7, a: 529, b: 742, light: "room", crowd: "room", tau: T0 }, // brain waves sync, less pain
  { id: 8, a: 742, b: 875, light: "room", crowd: "room", tau: T0 }, // empathy; breathing and heartbeats
  { id: 9, a: 875, b: 915, light: "lab", crowd: "lab", dress: "study", tau: T0 }, // the dentist
  { id: 10, a: 915, b: 946, light: "night", crowd: "room", tau: T0 }, // the scary movie
  { id: 11, a: 946, b: 980, light: "golden", crowd: "sky", tau: T0, sunAz: -30, sunEl: 10 }, // the bumpy flight
  { id: 12, a: 980, b: 1050, light: "room", crowd: "room", tau: T0 }, // not just sweet: science
  { id: 13, a: 1050, b: TOTAL, light: "room", crowd: "room", tau: T0 }, // send this to the hand you want to hold
];
/** crossfades at place changes */
export const XFADE: Record<number, number> = { 2: 8, 7: 10, 12: 8 };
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




// ---------------- the cameras (no sway, no shakes; soft snaps on punch words) ----------------
const [MX, MY, MZ] = MAYA_LAB;
const HC: V3 = [(MAYA_HOME[0] + HUSB_HOME[0]) / 2, COUPLE_HEAD_Y, MAYA_HOME[2]];
/** shot 1 and 13: the hands close-up (fx card in front of the lens over the blurred room) */
const O1a = (f: number) => dolly([BED_X + 0.1, D0 + 1.1, 0.6], [BED_X + 0.05, D0 + 0.95, -1.25], pushK(f, 0, 0.002), { fov: 44 * snap(f, 28, 0.1), roll: -0.03 });
const L2a = (f: number) => { const k = smooth((f - 117) / 70); return { pos: [MX + 1.9 - 0.6 * k, D0 + 1.55, MZ + 2.4 - 0.6 * k] as V3, look: [MX + 0.15, D0 + 1.2, MZ - 0.3] as V3, fov: 52, roll: 0.03 }; };
const L3a = (f: number) => dolly([MX + 0.9, D0 + 1.45, MZ + 1.9], [MX + 0.05, D0 + 1.35, MZ - 0.35], pushK(f, 218, 0.003), { fov: 52 * snap(f, 271, 0.12), roll: -0.04 });
const L4a = (f: number) => dolly([MX + 1.0, D0 + 1.45, MZ + 1.9], [MX + 0.2, D0 + 1.3, MZ - 0.3], pushK(f, 303, 0.003), { fov: 52 * snap(f, 350, 0.08), roll: 0.04 });
const L5a = (f: number) => dolly([MX + 0.95, D0 + 1.45, MZ + 1.85], [MX + 0.2, D0 + 1.3, MZ - 0.3], pushK(f, 384, 0.003), { fov: 52 * snap(f, 423, 0.12), roll: -0.04 });
const L6a = (f: number) => dolly([MX + 0.7, D0 + 1.4, MZ + 1.5], [MX + 0.2, D0 + 1.3, MZ - 0.2], pushK(f, 454, 0.004), { fov: 50, roll: 0.04 });
// 7-8: the couple on the sofa
const S7a = (f: number) => { const k = smooth((f - 529) / 90); return { pos: [HC[0] + 0.9 - 0.7 * k, D0 + 1.45, 1.5 - 0.3 * k] as V3, look: [HC[0], D0 + 1.15, HC[2]] as V3, fov: 54 * snap(f, 716, 0.08), roll: 0.03 }; };
const S8a = (f: number) => dolly([HC[0] - 0.1, D0 + 1.35, HC[2] + 1.9], [HC[0], D0 + 1.2, HC[2]], pushK(f, 742, 0.003), { fov: 50 * snap(f, 851, 0.08), roll: -0.03 });
// 9-11: quick cuts: the dentist, the scary movie, the bumpy flight
const Q9a = (f: number) => dolly([MX + 0.8, D0 + 1.4, MZ + 1.6], [MX + 0.2, D0 + 1.25, MZ - 0.3], pushK(f, 875, 0.004), { fov: 50, roll: -0.05 });
const Q10a = (f: number) => dolly([HC[0] + 0.15, D0 + 1.3, HC[2] + 1.7], [HC[0], D0 + 1.15, HC[2]], pushK(f, 915, 0.005), { fov: 48, roll: 0.05 });
const Q11a = (f: number) => dolly([SEATS.x + 0.05, D0 + 1.15, SEATS.z + 1.5], [SEATS.x, D0 + 1.0, SEATS.z], pushK(f, 946, 0.005), { fov: 50, roll: -0.04 });
// 12-13: home again; the hands close-up
const S12a = (f: number) => dolly([HC[0] + 0.25, D0 + 1.35, HC[2] + 1.8], [HC[0], D0 + 1.15, HC[2]], pushK(f, 980, 0.003), { fov: 50 * snap(f, 1023, 0.1), roll: 0.03 });
const O13a = (f: number) => dolly([BED_X + 0.1, D0 + 1.1, 0.6], [BED_X + 0.05, D0 + 0.95, -1.25], pushK(f, 1050, 0.003), { fov: 44, roll: 0.02 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: O1a }], 2: [{ f: 113, s: L2a }], 3: [{ f: 218, s: L3a }], 4: [{ f: 303, s: L4a }], 5: [{ f: 384, s: L5a }], 6: [{ f: 454, s: L6a }],
  7: [{ f: 524, s: S7a }], 8: [{ f: 742, s: S8a }], 9: [{ f: 875, s: Q9a }], 10: [{ f: 915, s: Q10a }], 11: [{ f: 946, s: Q11a }],
  12: [{ f: 976, s: S12a }], 13: [{ f: 1050, s: O13a }],
};

/** impact kicks: none */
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
export const insertShot = (id: number, _f: number) => id === 1 || id === 13;

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 18, focus: () => [BED_X, D0 + 1.0, 0.0] },
  { f: 117, cInf: 8, focus: () => [MX, D0 + 1.3, MZ] },
  { f: 529, cInf: 8, focus: () => HC },
  { f: 875, cInf: 10, focus: () => [MX, D0 + 1.3, MZ] },
  { f: 915, cInf: 10, focus: () => HC },
  { f: 946, cInf: 10, focus: () => [SEATS.x, D0 + 1.1, SEATS.z] },
  { f: 980, cInf: 8, focus: () => HC },
  { f: 1050, cInf: 18, focus: () => [BED_X, D0 + 1.0, 0.0] },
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
