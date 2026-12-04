// Timeline of "Tickle Robot": shots timed to shorts/tickle/voice/words.json.
// Places: Leo's bedroom by day, the brain control room, the lab with the tickle robot and the rat.
// Camera: smooth pushes and glides, snaps on punch words, one kick on the tickle alarm; no sway.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1170; // "Tickle Robot": the voice ends at f 1143 (38.1 s)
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
// "Tickle Robot": why you can't tickle yourself. Shots timed to shorts/tickle/voice/words.json (frame = onset * 30)
// ======================================================================================================
/** Leo on his bed (the bedroom set by day), his sister Mia beside the bed */
export const LEO: V3 = SIT;
export const LEO_HEAD: V3 = [HEAD_SIT[0], HEAD_SIT[1] - 0.04, HEAD_SIT[2]];
export const MIA: V3 = [BED_X + 0.62, D0, -0.95];
/** the brain room: Mini-Leo at the console, the ticket slot on the console, the tickle dial on the wall */
export const MINI_L: V3 = [598.85, D0, -1.35];
export const SLOT: V3 = [598.35, D0 + 1.05, -1.6];
export const DIAL: V3 = [599.05, D0 + 2.1, -2.93];
/** the lab: the tickle robot on a small table, the volunteer behind it, the scientist at the delay knob */
export const RTABLE = { x: 400.6, z: -1.35, top: D0 + 0.8 };
export const ROBOT: V3 = [400.75, RTABLE.top, -1.35];
export const VOL: V3 = [400.15, D0, -1.75];
export const SCI: V3 = [401.6, D0, -1.55];
export const RAT: V3 = [400.45, RTABLE.top, -1.1];
/** the little home robot on the bed for the ending */
export const HOMEBOT: V3 = [BED_X + 0.32, BED.top, -1.12];

export type Dress = "wharton" | "scan" | "snack" | "geo" | "study" | "teen" | "closed";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 62, light: "room", crowd: "room", tau: T0 }, // try tickling yourself
  { id: 2, a: 62, b: 82, light: "room", crowd: "room", tau: T0 }, // nothing.
  { id: 3, a: 82, b: 157, light: "room", crowd: "room", tau: T0 }, // someone else: crying with laughter
  { id: 4, a: 157, b: 244, light: "room", crowd: "room", tau: T0 }, // same fingers, same spot. so what's going on?
  { id: 5, a: 244, b: 344, light: "room", crowd: "room", tau: T0 }, // meet Leo... (into his eye)
  { id: 6, a: 344, b: 534, light: "lab", crowd: "brain", tau: T0 }, // the prediction memo, the dial turns down
  { id: 7, a: 534, b: 625, light: "lab", crowd: "brain", tau: T0 }, // no heads-up: tickle alarm
  { id: 8, a: 625, b: 797, light: "lab", crowd: "lab", dress: "study", tau: T0 }, // the tickle robot; normally meh
  { id: 9, a: 797, b: 868, light: "lab", crowd: "lab", dress: "study", tau: T0 }, // add a delay: it tickles
  { id: 10, a: 868, b: 912, light: "lab", crowd: "brain", tau: T0 }, // the prediction misses the timing
  { id: 11, a: 912, b: 1054, light: "lab", crowd: "lab", dress: "study", tau: T0 }, // tickled rats chirp
  { id: 12, a: 1054, b: TOTAL, light: "room", crowd: "room", tau: T0 }, // you'll need a robot, and a delay
];
/** crossfades at place changes; shot 6 opens through the eye-zoom iris */
export const XFADE: Record<number, number> = { 8: 8, 10: 6, 11: 6, 12: 8 };
export const FLASH_AT = -100;
export const irisAt = (f: number) => {
  if (f >= 328 && f < 344) return 0.62 * (1 - smooth((f - 328) / 15));
  if (f >= 344 && f < 362) return 1.05 * smooth((f - 345) / 16);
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



// ---------------- the cameras (no sway; snaps on punch words; one kick on "Tickle alarm") ----------------
const [LX, LY, LZ] = LEO_HEAD;
const H1a = (f: number) => dolly([LX + 0.2, LY - 0.15, LZ + 1.9], [LX + 0.05, LY - 0.3, LZ], pushK(f, 0, 0.003), { fov: 48 * snap(f, 41, 0.12), roll: -0.04 });
const H2a = (f: number) => dolly([LX + 0.03, LY, LZ + 1.0], [LX, LY - 0.05, LZ], pushK(f, 62, 0.004), { fov: 42 * snap(f, 64, 0.15), roll: 0.03 });
const H3a = (f: number) => { const k = smooth((f - 82) / 40); return { pos: [LX + 0.55 + 0.2 * k, LY - 0.1, LZ + 2.4 - 0.4 * k] as V3, look: [LX + 0.3, LY - 0.35, LZ + 0.1] as V3, fov: 52 * snap(f, 134, 0.12), roll: 0.05 }; };
const H4a = (f: number) => dolly([LX - 0.15, LY - 0.05, LZ + 1.4], [LX, LY - 0.2, LZ], pushK(f, 157, 0.004), { fov: 46 * snap(f, 212, 0.12), roll: -0.04 });
const H5a = (f: number) => dolly([LX + 0.02, LY + 0.02, LZ + 1.7], [LX + 0.05, LY + 0.04, LZ], pushK(f, 244, 0.004, 0.02, 60), { fov: 42, roll: 0.02 });
// 6 / 7 / 10: the brain room: Mini-Leo, the slot, the memo, the dial; the alarm
const B6a = (f: number) => dolly([599.0, D0 + 1.6, 1.4], [598.85, D0 + 1.5, -2.4], pushK(f, 344, 0.0015), { fov: 54 * snap(f, 482, 0.1), roll: -0.04 });
const B7a = (f: number) => dolly([598.7, D0 + 1.55, 1.1], [598.6, D0 + 1.45, -2.4], pushK(f, 534, 0.004), { fov: 54 * snap(f, 598, 0.18), roll: 0.05 });
const B10a = (f: number) => dolly([599.2, D0 + 1.55, 1.2], [598.9, D0 + 1.45, -2.4], pushK(f, 868, 0.004), { fov: 54, roll: -0.05 });
// 8 / 9 / 11: the lab: the robot, the volunteer, the delay knob; the rat
const [RX, RY, RZ] = ROBOT;
const L8a = (f: number) => { const k = smooth((f - 625) / 50); return { pos: [RX + 1.1 - 0.5 * k, D0 + 1.55, RZ + 2.6 - 0.6 * k] as V3, look: [RX - 0.2, D0 + 1.15, RZ - 0.2] as V3, fov: 52, roll: 0.03 }; };
const L8b = (f: number) => dolly([VOL[0] + 0.15, D0 + 1.55, VOL[2] + 1.3], [VOL[0], D0 + 1.42, VOL[2]], pushK(f, 756, 0.004), { fov: 46 * snap(f, 779, 0.12), roll: -0.04 });
const L9a = (f: number) => dolly([RX + 0.4, RY + 0.55, RZ + 1.0], [RX + 0.1, RY + 0.2, RZ], pushK(f, 797, 0.003), { fov: 48 * snap(f, 808, 0.15), roll: 0.04 });
const L9b = (f: number) => dolly([VOL[0] - 0.1, D0 + 1.55, VOL[2] + 1.3], [VOL[0], D0 + 1.42, VOL[2]], pushK(f, 836, 0.004), { fov: 46 * snap(f, 842, 0.12), roll: 0.04 });
const L11a = (f: number) => dolly([RAT[0] + 0.22, RAT[1] + 0.35, RAT[2] + 1.0], [RAT[0] + 0.12, RAT[1] + 0.1, RAT[2]], pushK(f, 912, 0.003), { fov: 46 * snap(f, 966, 0.15), roll: -0.04 });
// 12: Leo and his tiny home robot: finally
const H12a = (f: number) => { const k = smooth((f - 1054) / 70); return { pos: [LX + 0.55 - 0.35 * k, LY - 0.15, LZ + 1.9 - 0.5 * k] as V3, look: [LX + 0.15 - 0.1 * k, LY - 0.35 + 0.1 * k, LZ] as V3, fov: 50 * snap(f, 1101, 0.1), roll: 0.03 }; };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: H1a }], 2: [{ f: 62, s: H2a }], 3: [{ f: 82, s: H3a }], 4: [{ f: 157, s: H4a }], 5: [{ f: 244, s: H5a }],
  6: [{ f: 344, s: B6a }], 7: [{ f: 534, s: B7a }], 8: [{ f: 621, s: L8a }, { f: 756, cut: true, s: L8b }],
  9: [{ f: 797, s: L9a }, { f: 836, cut: true, s: L9b }], 10: [{ f: 864, s: B10a }], 11: [{ f: 908, s: L11a }], 12: [{ f: 1050, s: H12a }],
};

/** impact kicks: one, the tickle alarm (f 598) */
const KICKS: [number, number][] = [[598 / FPS, 0.5]];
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
  { f: 0, cInf: 12, focus: () => LEO_HEAD },
  { f: 82, cInf: 8, focus: () => [LX + 0.3, LY - 0.2, LZ + 0.1] },
  { f: 157, cInf: 14, focus: () => LEO_HEAD },
  { f: 344, cInf: 8, focus: () => [598.9, D0 + 1.5, -2.4] },
  { f: 625, cInf: 6, focus: () => [RX, D0 + 1.2, RZ] },
  { f: 756, cInf: 14, focus: () => [VOL[0], D0 + 1.45, VOL[2]] },
  { f: 797, cInf: 12, focus: () => [RX, RY + 0.2, RZ] },
  { f: 836, cInf: 14, focus: () => [VOL[0], D0 + 1.45, VOL[2]] },
  { f: 868, cInf: 8, focus: () => [598.9, D0 + 1.5, -2.4] },
  { f: 912, cInf: 14, focus: () => [RAT[0], RAT[1] + 0.1, RAT[2]] },
  { f: 1054, cInf: 10, focus: () => LEO_HEAD },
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
