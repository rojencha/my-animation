// Timeline of "Left on Seen": shots timed to shorts/seen/voice/words.json.
// Places: Priya's bedroom at night (the phone), the brain control room, the lab, a clearing (the ball game).
// Camera: smooth pushes and glides, snaps on punch words, one kick on the shock; no sway.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1410; // "Left on Seen": the voice ends at f 1374 (45.8 s)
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
// "Left on Seen": why "seen" with no reply hurts. Shots timed to shorts/seen/voice/words.json (frame = onset * 30)
// ======================================================================================================
/** Priya on her bed (the bedroom set), the phone in her hands in front of her chest */
export const PRIYA: V3 = SIT;
export const PRIYA_HEAD: V3 = [HEAD_SIT[0], HEAD_SIT[1] - 0.04, HEAD_SIT[2]];
export const PHONE: V3 = [BED_X + 0.02, D0 + 1.08, -1.02];
export const NIGHTSTAND_TOP: V3 = [STAND[0] + 0.14, D0 + 0.56, STAND[2] + 0.22];
/** the brain room: Mini-Priya at the console, the two wall lamps (rejection / pain) side by side */
export const MINI_P: V3 = [598.85, D0, -1.35];
export const LAMP_REJ: V3 = [597.75, D0 + 2.05, -2.93], LAMP_PAIN: V3 = [598.75, D0 + 2.05, -2.93];
/** the lab: volunteers in front of the wall screen */
export const VOL_A: V3 = [400.55, D0, -1.25], VOL_B: V3 = [401.85, D0, -1.25];
/** the clearing (forest set): the ball game */
export const CATCH: V3[] = [[1199.0, D0, -1.6], [1201.0, D0, -1.6], [1200.0, D0, -2.9], [1200.0, D0, -0.4]];

export type Dress = "wharton" | "scan" | "snack" | "geo" | "study" | "teen" | "closed";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 48, light: "night", crowd: "room", tau: T0 }, // "Seen." (the phone)
  { id: 2, a: 48, b: 150, light: "night", crowd: "room", tau: T0 }, // no reply; hurts more than a real "no"; your brain has a reason
  { id: 3, a: 150, b: 227, light: "night", crowd: "room", tau: T0 }, // meet Priya, a long message at nine
  { id: 4, a: 227, b: 294, light: "night", crowd: "room", tau: T0 }, // seen 9:01, then nothing (the phone)
  { id: 5, a: 294, b: 336, light: "night", crowd: "room", tau: T0 }, // to your brain... (into her eye)
  { id: 6, a: 336, b: 486, light: "lab", crowd: "brain", tau: T0 }, // a tiny rejection; the pain lamp
  { id: 7, a: 486, b: 610, light: "lab", crowd: "lab", dress: "study", tau: T0 }, // the painkiller study
  { id: 8, a: 610, b: 700, light: "night", crowd: "room", tau: T0 }, // not knowing
  { id: 9, a: 700, b: 836, light: "lab", crowd: "lab", dress: "study", tau: T0 }, // the 50/50 shock
  { id: 10, a: 836, b: 944, light: "night", crowd: "room", tau: T0 }, // a clear no is the shock; seen is the 50/50
  { id: 11, a: 944, b: 1024, light: "night", crowd: "room", tau: T0 }, // the worst guesses
  { id: 12, a: 1024, b: 1200, light: "day", crowd: "forest", tau: T0 }, // the ball game: paid, despised
  { id: 13, a: 1200, b: 1290, light: "lab", crowd: "brain", tau: T0 }, // a brain glitch
  { id: 14, a: 1290, b: 1320, light: "night", crowd: "room", tau: T0, to: "dawn", mixAt: (f) => (f - 1300) / 18 }, // put the phone down
  { id: 15, a: 1320, b: TOTAL, light: "dawn", crowd: "room", tau: T0 }, // leave your ex on seen
];
/** crossfades at place changes; shot 6 opens through the eye-zoom iris */
export const XFADE: Record<number, number> = { 7: 8, 8: 6, 9: 6, 10: 6, 12: 8, 13: 6, 14: 6 };
export const FLASH_AT = -100;
export const irisAt = (f: number) => {
  if (f >= 320 && f < 336) return 0.62 * (1 - smooth((f - 320) / 15));
  if (f >= 336 && f < 354) return 1.05 * smooth((f - 337) / 16);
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


// ---------------- the cameras (no sway; snaps on punch words; one kick on the electric shock) ----------------
const [PX, PY, PZ] = PRIYA_HEAD, [FX, FY, FZ] = PHONE;
/** the phone close-ups: the lens straight at the screen */
const phoneCam = (f: number, f0: number, d = 0.32, snapAt?: number) => dolly([FX + 0.01, FY + 0.01, FZ + d], [FX, FY, FZ], pushK(f, f0, 0.003), { fov: 40 * (snapAt ? snap(f, snapAt, 0.15) : 1), roll: -0.02 });
const S1a = (f: number) => phoneCam(f, 0, 0.34, 3);
const S2a = (f: number) => dolly([PX + 0.12, PY - 0.02, PZ + 1.25], [PX, PY - 0.12, PZ], pushK(f, 48, 0.003), { fov: 44 * snap(f, 90, 0.15), roll: 0.04 });
const S3a = (f: number) => { const k = smooth((f - 150) / 77); return { pos: [BED_X + 1.0 - 0.3 * k, D0 + 1.45, 1.6 - 0.3 * k] as V3, look: [BED_X - 0.2, D0 + 1.0, -1.3] as V3, fov: 52, roll: 0.03 }; };
const S4a = (f: number) => phoneCam(f, 227, 0.3, 241);
const S5a = (f: number) => dolly([PX + 0.02, PY + 0.02, PZ + 1.2], [PX + 0.05, PY + 0.04, PZ], pushK(f, 294, 0.004, 0.02, 40), { fov: 40, roll: 0.02 });
// 6: the brain: the panel with the two lamps, Mini-Priya at the console
const B6a = (f: number) => dolly([598.65, D0 + 1.6, 1.3], [598.45, D0 + 1.45, -2.6], pushK(f, 336, 0.003), { fov: 54 * snap(f, 458, 0.15), roll: -0.04 });
// 7 / 9: the lab: the screen and the volunteers
const L7a = (f: number) => dolly([401.2, D0 + 1.6, 2.6], [401.2, D0 + 1.35, -2.4], pushK(f, 486, 0.003), { fov: 54 * snap(f, 585, 0.12), roll: 0.03 });
const L9a = (f: number) => dolly([401.2, D0 + 1.6, 2.7], [401.2, D0 + 1.3, -2.4], pushK(f, 700, 0.003), { fov: 54, roll: -0.03 });
// 8 / 10 / 11: Priya with the phone
const S8a = (f: number) => dolly([PX - 0.15, PY - 0.05, PZ + 1.4], [PX, PY - 0.18, PZ], pushK(f, 610, 0.004), { fov: 46 * snap(f, 675, 0.12), roll: -0.04 });
const S10a = (f: number) => dolly([PX + 0.1, PY - 0.05, PZ + 1.4], [PX, PY - 0.18, PZ], pushK(f, 836, 0.003), { fov: 46 * snap(f, 872, 0.15), roll: 0.04 });
const S10b = (f: number) => phoneCam(f, 892, 0.3);
const S11a = (f: number) => { const k = smooth((f - 944) / 70); return { pos: [BED_X + 0.6 - 0.2 * k, D0 + 1.5 + 0.1 * k, 1.2 + 0.4 * k] as V3, look: [BED_X - 0.05, D0 + 1.35, -1.3] as V3, fov: 54 + 4 * k, roll: -0.03 }; };
// 12: the ball game in the clearing; an orbit around the left-out player
const C12a = (f: number) => ({ pos: orbit([CATCH[3][0], 0, CATCH[3][2]], 3.6, 0.35 - (f - 1024) * 0.004, D0 + 1.7), look: [1200.0, D0 + 1.05, -1.6] as V3, fov: 54 * snap(f, 1133, 0.1), roll: 0.03 });
// 13: the brain again: the glitch
const B13a = (f: number) => dolly([598.75, D0 + 1.5, 0.9], [598.5, D0 + 1.45, -2.6], pushK(f, 1200, 0.004), { fov: 52 * snap(f, 1252, 0.15), roll: 0.05 });
// 14: the phone goes face-down on the nightstand; 15: her ex's chat, she leaves HIM on seen, then her grin
const S14a = (f: number) => dolly([299.95, D0 + 1.25, -0.25], [299.45, D0 + 0.8, -1.55], pushK(f, 1290, 0.004), { fov: 50, roll: -0.03 });
const S15a = (f: number) => phoneCam(f, 1320, 0.32, 1358);
const S15b = (f: number) => dolly([PX + 0.05, PY - 0.03, PZ + 1.1], [PX, PY - 0.1, PZ], pushK(f, 1372, 0.004), { fov: 44, roll: -0.03 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }], 2: [{ f: 48, s: S2a }], 3: [{ f: 150, s: S3a }], 4: [{ f: 227, s: S4a }], 5: [{ f: 294, s: S5a }],
  6: [{ f: 336, s: B6a }], 7: [{ f: 482, s: L7a }], 8: [{ f: 606, s: S8a }], 9: [{ f: 696, s: L9a }],
  10: [{ f: 832, s: S10a }, { f: 892, cut: true, s: S10b }], 11: [{ f: 944, s: S11a }], 12: [{ f: 1020, s: C12a }],
  13: [{ f: 1196, s: B13a }], 14: [{ f: 1286, s: S14a }], 15: [{ f: 1320, s: S15a }, { f: 1372, cut: true, s: S15b }],
};

/** impact kicks: one, the zap ("A clear no is the shock", f 872) */
const KICKS: [number, number][] = [[871 / FPS, 0.5]];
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
  { f: 0, cInf: 14, focus: () => PHONE },
  { f: 48, cInf: 14, focus: () => PRIYA_HEAD },
  { f: 150, cInf: 6, focus: () => PRIYA_HEAD },
  { f: 227, cInf: 14, focus: () => PHONE },
  { f: 294, cInf: 16, focus: () => PRIYA_HEAD },
  { f: 336, cInf: 8, focus: () => [598.3, D0 + 1.6, -2.6] },
  { f: 486, cInf: 6, focus: () => [401.2, D0 + 1.5, -1.6] },
  { f: 610, cInf: 14, focus: () => PRIYA_HEAD },
  { f: 700, cInf: 6, focus: () => [401.2, D0 + 1.5, -1.6] },
  { f: 836, cInf: 14, focus: () => PRIYA_HEAD },
  { f: 892, cInf: 14, focus: () => PHONE },
  { f: 944, cInf: 6, focus: () => PRIYA_HEAD },
  { f: 1024, cInf: 6, focus: () => [1200, D0 + 1.2, -1.6] },
  { f: 1200, cInf: 8, focus: () => [598.3, D0 + 1.6, -2.6] },
  { f: 1290, cInf: 8, focus: () => NIGHTSTAND_TOP },
  { f: 1320, cInf: 14, focus: () => PHONE },
  { f: 1372, cInf: 14, focus: () => PRIYA_HEAD },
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
