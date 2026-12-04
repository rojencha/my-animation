// Timeline of "The 'I'll Start Monday' Illusion": shots timed to shorts/start-monday/voice/words.json.
// Sets (sets.ts): Ted's bedroom (Sunday / Friday night, Monday morning), the research lab (Wharton search screen, the
// Stanford brain scanner, the snack-choice table), a university gym, and Ted's street by day (Future Ted, the runners).
// Camera grammar from the bridge short: slow push-ins, smootherstep glides, cuts on big jumps, flip kicks.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1830; // "Paper Balloons Over America": voice ends at f 1790 (59.67 s)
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
export type Crowd = "room" | "lab" | "gym" | "street" | "beach" | "sky" | "shop" | "news" | "cmd" | "plant" | "forest";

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
export type Dress = "wharton" | "scan" | "snack" | "geo";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 116, light: "dawn", crowd: "beach", tau: T0 }, // launch at dawn -> nine thousand balloons
  { id: 2, a: 116, b: 159, light: "room", crowd: "news", tau: T0 }, // America fought back with silence
  { id: 3, a: 159, b: 249, light: "lab", crowd: "cmd", tau: T0 }, // 1944: Japan's planes can't reach America
  { id: 4, a: 249, b: 379, light: "day", crowd: "sky", tau: T0 }, // the jet stream, three days across
  { id: 5, a: 379, b: 586, light: "room", crowd: "shop", tau: T0 }, // schoolgirls, paper, konjac paste; 30 ft, bombs
  { id: 6, a: 586, b: 744, light: "day", crowd: "sky", tau: T0 }, // the clever part: sandbags and gas
  { id: 7, a: 744, b: 824, light: "day", crowd: "sky", tau: T0, to: "golden", mixAt: (f) => (f - 750) / 70 }, // 5,000 miles, no pilot
  { id: 8, a: 824, b: 888, light: "room", crowd: "news", tau: T0 }, // bombs fall from Alaska to Mexico (wall map)
  { id: 9, a: 888, b: 975, light: "night", crowd: "plant", tau: T0 }, // the plutonium plant loses power
  { id: 10, a: 975, b: 1157, light: "room", crowd: "news", tau: T0 }, // say nothing; no stories, no photos, no panic
  { id: 11, a: 1157, b: 1239, light: "lab", crowd: "cmd", tau: T0 }, // the generals hear only silence
  { id: 12, a: 1239, b: 1391, light: "lab", crowd: "lab", dress: "geo", tau: T0 }, // the geologists read the sand
  { id: 13, a: 1391, b: 1455, light: "golden", crowd: "beach", tau: T0, sunAz: 150, sunEl: 18 } as ShotDef, // April 1945: Japan gives up
  { id: 14, a: 1455, b: 1709, light: "golden", crowd: "forest", tau: T0, sunAz: 145, sunEl: 22 } as ShotDef, // the picnic, the balloon, the memorial
  { id: 15, a: 1709, b: TOTAL, light: "night", crowd: "news", tau: T0 }, // the silence that left them unwarned
];
/** crossfades (frames) at place changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 6, 6: 6, 13: 8, 14: 10, 15: 10 };
export const FLASH_AT = -100;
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
/** push-in factor since f0 (~rate per frame); `punch` raises it with 8 f soft edges for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

const [HX, HSY, HSZ] = HEAD_SIT;
const CK = CAL;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// 1 Sunday night: MS Ted sitting up in bed with his list -> cut to the calendar on "Starting Monday"
const S1a = (f: number) => dolly([HX + 0.9, HSY + 0.35, HSZ + 2.9], [HX + 0.05, HSY - 0.05, HSZ], pushK(f, 0, 0.0022, 0.005, 30), { fov: 44, roll: -0.03 });
const S1b = (f: number) => dolly([CK[0] - 0.3, CK[1] - 0.05, CK[2] + 1.05], [CK[0], CK[1] - 0.02, CK[2]], pushK(f, 106, 0.003), { fov: 38, roll: 0.03 });
// 2 Wharton: wide on the scientists and the wall screen -> screen insert on "Searches for diet"
const S2a = (f: number) => dolly([401.3, D0 + 1.65, 2.4], [401.2, D0 + 1.45, -2.0], pushK(f, 137, 0.0016), { fov: 54 });
const S2b = (f: number) => dolly([SCREEN[0] - 0.4, SCREEN[1] - 0.1, SCREEN[2] + 1.75], [SCREEN[0] - 0.33, SCREEN[1] - 0.04, SCREEN[2]], pushK(f, 240, 0.0018, 0.006, 26), { fov: 38 });
const S2c = (f: number) => dolly([SCREEN[0] + 0.45, SCREEN[1] - 0.05, SCREEN[2] + 1.75], [SCREEN[0] + 0.33, SCREEN[1] + 0.02, SCREEN[2]], pushK(f, 316, 0.0025, 0.006, 26), { fov: 38, roll: 0.03 });
// 3 the gym, diagonal along the row of treadmills
const S3a = (f: number) => dolly([503.0, D0 + 1.8, 3.3], [500.2, D0 + 1.05, -1.45], pushK(f, 372, 0.002, 0.005, 24), { fov: 54, roll: 0.03 });
// 4 Monday morning: Ted and the calendar -> glide right to last week's Ted leaving by the door
const S4a = (f: number) => dolly([300.45, D0 + 1.5, 3.7], [300.95, D0 + 1.45, -0.6], pushK(f, 478, 0.0018), { fov: 52 });
const S4b = (f: number) => dolly([300.75, D0 + 1.4, 3.6], [301.25, D0 + 1.15, 0.4], pushK(f, 572, 0.002), { fov: 50, roll: -0.03 });
// 5 the street: Ted alone, then Future Ted walks in beside him
const S5a = (f: number) => dolly([TED_ST[0] + 0.75, D0 + 1.4, 2.9], [TED_ST[0] + 0.6, D0 + 1.15, TED_ST[2]], pushK(f, 638, 0.0022, 0.005, 26), { fov: 50, roll: -0.02 });
// 6 Stanford: the scanner wide -> the scanner monitor insert on "Their brains"
const S6a = (f: number) => dolly([399.6, D0 + 1.6, 2.2], [398.75, D0 + 1.05, -1.4], pushK(f, 739, 0.002), { fov: 50, roll: 0.03 });
const S6b = (f: number) => dolly([MONITOR[0] + 0.1, MONITOR[1] + 0.03, MONITOR[2] + 1.3], MONITOR, pushK(f, 818, 0.0022, 0.005, 28), { fov: 36 });
// 7 the hand-off: MS on both Teds
const S7a = (f: number) => dolly([TED_ST[0] + 0.5, D0 + 1.35, 2.3], [TED_ST[0] + 0.6, D0 + 1.1, TED_ST[2]], pushK(f, 880, 0.003), { fov: 50, roll: 0.03 });
// 8 the snack table: volunteers behind it
const S8a = (f: number) => dolly([402.0, D0 + 1.65, 1.9], [402.0, D0 + 1.45, -1.3], pushK(f, 932, 0.0018, 0.005, 24), { fov: 48 });
const S8b = (f: number) => dolly([402.2, D0 + 1.6, 1.6], [402.0, D0 + 1.45, -1.3], pushK(f, 1020, 0.0022), { fov: 46, roll: -0.03 });
// 9 Monday Ted and Sunday Ted side by side
const S9a = (f: number) => dolly([300.12, D0 + 1.5, 3.6], [300.12, D0 + 1.2, 0.5], pushK(f, 1068, 0.0025), { fov: 48, roll: 0.02 });
// 10 the street in January: runners jog toward the lens and drop out
const S10a = (f: number) => dolly([7.5, D0 + 1.9, 3.4], [-1.0, D0 + 0.9, 0.9], pushK(f, 1145, 0.0014), { fov: 48, roll: -0.03 });
// 11 Friday night: Ted with the chocolate -> the calendar -> Ted with a new list
const S11a = (f: number) => dolly([HX - 0.85, HSY + 0.3, HSZ + 2.7], [HX - 0.05, HSY - 0.08, HSZ], pushK(f, 1335, 0.0022), { fov: 44, roll: 0.03 });
const S11b = (f: number) => dolly([CK[0] - 0.25, CK[1] - 0.05, CK[2] + 1.0], [CK[0], CK[1] - 0.02, CK[2]], pushK(f, 1376, 0.003), { fov: 38, roll: -0.03 });
const S11c = (f: number) => dolly([HX + 0.8, HSY + 0.3, HSZ + 2.6], [HX + 0.02, HSY - 0.08, HSZ], pushK(f, 1440, 0.0025), { fov: 44, roll: -0.03 });
void add;

// ---------------- balloon short cameras (SCENE.md §5: fast and dynamic) ----------------
/** snap zoom: the fov tightens by `amt` over 5 f, landing 1 f before the word at f0 */
const snap = (f: number, f0: number, amt = 0.22) => 1 - amt * easeOut((f - (f0 - 6)) / 5);
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const orbit = (c: V3, r: number, ang: number, y: number): V3 => [c[0] + Math.sin(ang) * r, y, c[2] + Math.cos(ang) * r];
/** the main balloon's centre per shot (world.ts poses the envelope, cast.ts the crew around it) */
export const balloonAt = (id: number, f: number): { pos: V3; s: number; flat?: number } | null => {
  if (id === 1) { const k = clamp01((f - 18) / 90); return { pos: [PAD[0], D0 + 6.2 + 26 * k * k, PAD[2]], s: 1 }; }
  if (id === 4) { const x = SKY.x - 60 + (f - 249) * (f < 317 ? 0.25 : 0.9); return { pos: [x, SKY.hi + 2 * Math.sin(f / 30), 0], s: 1 }; }
  if (id === 5) return { pos: SHOP_BALLOON, s: 1 };
  if (id === 6) {
    const dip = smooth((f - 613) / 50) * (1 - smooth((f - 677) / 30)), rise = smooth((f - 680) / 40) * (1 - smooth((f - 712) / 32));
    return { pos: [SKY.x, SKY.lo - 9 * dip + 7 * rise + 0.6 * Math.sin(f / 17), 0], s: 1 };
  }
  if (id === 7) return { pos: [SKY.x + (f - 744) * 0.55, SKY.lo + 6 * Math.sin((f - 744) / 13), 0], s: 1 };
  if (id === 9) { const k = smooth((f - 888) / 40); return { pos: lerpV([PLANT.x - 22, PLANT.wireY + 12, PLANT.wireZ - 1.5], [PLANT.x - 1.2, PLANT.wireY + 8.2, PLANT.wireZ], k), s: 0.85 }; }
  if (id === 13) return { pos: [PAD[0] - 1.6, D0 + 0.12, PAD[2] - 2.2], s: 0.36, flat: 0.12 };
  if (id === 14) return { pos: DRAPE, s: 0.3, flat: 0.42 };
  return null;
};
// 1 the beach at dawn: low on the crew as the balloon lifts, tilt up with it; cut wide to the sky full of balloons
const B1a = (f: number) => {
  const b = balloonAt(1, f)!.pos, k = smooth((f - 20) / 70);
  return dolly([PAD[0] + 3.0, D0 + 0.95, PAD[2] + 10.5], [PAD[0] + 0.5, D0 + 1.6 + (b[1] - D0 - 1.6) * 0.8 * k, PAD[2]], pushK(f, 0, 0.004, 0.008, 25), { fov: 62 * snap(f, 46, 0.1), roll: -0.06 });
};
const B1b = (f: number) => dolly([PAD[0] + 6, D0 + 1.2, PAD[2] + 16], [PAD[0] - 4, D0 + 26, PAD[2] - 60], 1, { fov: 46 + 26 * easeOut((f - 84) / 7) + 0.05 * (f - 91), roll: 0.05 });
// 2 the newsroom: MS on the editor; snap to his finger on "silence"
const E2a = (f: number) => dolly([EDITOR[0] + 0.25, D0 + 1.5, EDITOR[2] + 2.6], [EDITOR[0] + 0.05, D0 + 1.5, EDITOR[2]], pushK(f, 116, 0.004), { fov: 44 * snap(f, 142, 0.32), roll: 0.05 });
// 3 the command room: dutch on the officer at the map -> top-down onto the map ("can't reach")
const C3a = (f: number) => dolly([MAPT[0] - 2.2, D0 + 1.7, MAPT[2] + 2.6], [MAPT[0] - 0.1, D0 + 1.35, MAPT[2] - 0.3], pushK(f, 159, 0.005), { fov: 50, roll: -0.12 });
const C3b = (f: number) => dolly([MAPT[0] + 0.05, MAPT[1] + 1.95, MAPT[2] + 1.95], [MAPT[0], MAPT[1], MAPT[2] - 0.05], pushK(f, 204, 0.003, 0.006, 12), { fov: 54 * snap(f, 230, 0.1), roll: 0.05 });
// 4 the jet stream: wide orbit over the cloud sea -> fast tracking beside the racing balloon
const K4a = (f: number) => { const b = balloonAt(4, f)!.pos; return { pos: orbit(b, 42, 0.9 - (f - 249) * 0.006, b[1] + 9), look: [b[0], b[1] - 3, b[2]] as V3, fov: 55, roll: -0.08 }; };
const K4b = (f: number) => { const b = balloonAt(4, f)!.pos; return { pos: [b[0] - 9 - (f - 317) * 0.05, b[1] - 2, b[2] + 19] as V3, look: [b[0] + 3, b[1] - 3, b[2]] as V3, fov: 60, roll: 0.1 }; };
// 5 the workshop: push along the table -> CU on a brush -> tilt up the giant balloon -> snap onto the bomb ring
const W5a = (f: number) => dolly([SHOP.x0 + 3.4 + (f - 379) * 0.012, D0 + 1.05, SHOP_TABLE_Z + 3.0], [SHOP.x0 + 6.2 + (f - 379) * 0.012, D0 + 1.0, SHOP_TABLE_Z - 0.2], pushK(f, 379, 0.003), { fov: 52, roll: -0.05 });
const W5b = (f: number) => dolly([GIRL_A[0] + 0.45, D0 + 1.3, SHOP_TABLE_Z + 1.9], [GIRL_A[0] + 0.2, D0 + 1.15, GIRL_A[2]], pushK(f, 440, 0.004, 0.008, 16), { fov: 44 * snap(f, 455, 0.15), roll: 0.06 });
const W5c = (f: number) => {
  const k = smooth((f - 501) / 46);
  return dolly([SHOP_BALLOON[0] + 2.0, D0 + 1.0, SHOP_TABLE_Z + 7.5], [SHOP_BALLOON[0] + 0.3, D0 + 1.4 + 8.6 * k, SHOP_BALLOON[2]], 1, { fov: 64, roll: -0.04 + 0.06 * k });
};
const W5d = (f: number) => dolly([SHOP_BALLOON[0] + 1.3, D0 + 1.7, SHOP_BALLOON[2] + 3.2], [SHOP_BALLOON[0], D0 + 1.0, SHOP_BALLOON[2]], pushK(f, 556, 0.004), { fov: 52 * snap(f, 566, 0.2), roll: 0.09 });
// 6 the low sky: snap onto the ring ("clever") -> the dip and the sandbag -> tilt up to the vent
const L6a = (f: number) => { const b = balloonAt(6, f)!.pos; return dolly([b[0] + 3, b[1] - 8.2, b[2] + 6.5], [b[0], b[1] - 8.6, b[2]], pushK(f, 586, 0.004), { fov: 50 * snap(f, 597, 0.3), roll: -0.08 }); };
const L6b = (f: number) => { const b = balloonAt(6, f)!.pos; return { pos: [b[0] - 10, SKY.lo - 3, b[2] + 24] as V3, look: [b[0], b[1] - 4, b[2]] as V3, fov: 48 * snap(f, 677, 0.15), roll: 0.06 }; };
const L6c = (f: number) => { const b = balloonAt(6, f)!.pos; return { pos: [b[0] + 8, b[1] - 6, b[2] + 17] as V3, look: [b[0], b[1] + 2.5, b[2]] as V3, fov: 50 * snap(f, 700, 0.2), roll: -0.1 }; };
// 7 5,000 miles: fast track with the bobbing balloon, a whip at the middle
const M7a = (f: number) => { const b = balloonAt(7, f)!.pos; return { pos: [b[0] - 14, SKY.lo + 1, b[2] + 26] as V3, look: [b[0] + 2, b[1] - 3, b[2]] as V3, fov: 55, roll: 0.07 }; };
const M7b = (f: number) => { const b = balloonAt(7, f)!.pos; return { pos: [b[0] + 18, SKY.lo + 8, b[2] + 18] as V3, look: [b[0], b[1] - 3, b[2]] as V3, fov: 58, roll: -0.09 }; };
// 8 the wall map: push down the coast as the pins pop
const N8a = (f: number) => { const k = smooth((f - 824) / 60); return { pos: [NMAP[0] - 0.25, NMAP[1] + 0.35 - 0.6 * k, NMAP[2] + 1.55 - 0.25 * k] as V3, look: [NMAP[0] - 0.35, NMAP[1] + 0.3 - 0.65 * k, NMAP[2]] as V3, fov: 46, roll: 0.03 }; };
// 9 night at the power works: wide drift -> CU sparks on "plutonium" -> wide as the windows die
const P9a = (f: number) => { const b = balloonAt(9, f)!.pos; return dolly([PLANT.x - 4, D0 + 1.8, PLANT.wireZ + 30], [b[0] + 3, b[1] - 6, b[2]], pushK(f, 888, 0.003), { fov: 60, roll: -0.05 }); };
const P9b = (f: number) => dolly([PLANT.x - 3.5, PLANT.wireY - 1.5, PLANT.wireZ + 7], [PLANT.x - 1.2, PLANT.wireY + 0.6, PLANT.wireZ], pushK(f, 918, 0.004), { fov: 44 * snap(f, 933, 0.25), roll: 0.12 });
const P9c = (f: number) => dolly([PLANT.x + 12, D0 + 2.2, PLANT.wireZ + 22], [PLANT.x + 17, D0 + 5.5, -18], pushK(f, 944, 0.003), { fov: 58, roll: -0.04 });
// 10 the newsroom: the phone call -> wide, "say nothing" snap -> three snaps for No stories / photos / panic
const E10a = (f: number) => dolly([EDITOR[0] - 0.3, D0 + 1.45, EDITOR[2] + 2.4], [EDITOR[0] + 0.05, D0 + 1.55, EDITOR[2]], pushK(f, 975, 0.004), { fov: 44 * snap(f, 999, 0.2), roll: -0.07 });
const E10b = (f: number) => dolly([NEWS.x0 + 1.6, D0 + 1.7, NEWS.z1 - 0.3], [EDITOR[0] - 0.3, D0 + 1.3, EDITOR[2] - 0.6], pushK(f, 1019, 0.003), { fov: 62 * snap(f, 1081, 0.42), roll: 0.05 });
const E10c = (f: number) => dolly([REPORTER[0] + 0.3, D0 + 1.45, REPORTER[2] + 1.9], [REPORTER[0], D0 + 1.4, REPORTER[2]], pushK(f, 1093, 0.006), { fov: 42 * snap(f, 1099, 0.2), roll: 0.1 });
const E10d = (f: number) => dolly([PHOTOG[0] - 0.4, D0 + 1.35, PHOTOG[2] + 1.9], [PHOTOG[0], D0 + 1.35, PHOTOG[2]], pushK(f, 1113, 0.006), { fov: 42 * snap(f, 1119, 0.2), roll: -0.1 });
const E10e = (f: number) => dolly([ANNOUNCER[0] + 0.2, D0 + 1.3, ANNOUNCER[2] + 1.9], [ANNOUNCER[0], D0 + 1.3, ANNOUNCER[2]], pushK(f, 1135, 0.006), { fov: 42 * snap(f, 1141, 0.22), roll: 0.08 });
// 11 the command room: slow orbit round the officers at the silent radio; snap on "failed"
const C11a = (f: number) => ({ pos: orbit([RADIO[0] - 0.6, 0, RADIO[2] + 0.6], 2.6, 0.5 - (f - 1157) * 0.006, D0 + 1.5), look: [RADIO[0] - 0.6, D0 + 1.25, RADIO[2] + 0.5] as V3, fov: 50 * snap(f, 1228, 0.25), roll: -0.07 });
// 12 the lab: the geologist at the microscope -> snap into the eyepiece -> the map
const G12a = (f: number) => dolly([GEO[0] + 1.0, D0 + 1.5, GEO[2] + 2.3], [GEO[0] + 0.25, D0 + 1.3, GEO[2]], pushK(f, 1239, 0.005), { fov: 46 * snap(f, 1272, 0.1), roll: 0.06 });
const G12b = (f: number) => dolly([MICRO[0] + 0.05, MICRO[1] + 1.0, MICRO[2] + 0.75], [MICRO[0], MICRO[1] + 0.45, MICRO[2] - 0.05], pushK(f, 1283, 0.006), { fov: 42 * snap(f, 1288, 0.35), roll: 0.0 });
// 13 April 1945: the beach at sunset, slow pull-out over the folded balloon
const B13a = (f: number) => dolly([PAD[0] + 3.5, D0 + 1.7, PAD[2] + 9.5], [PAD[0] + 0.3, D0 + 1.1, PAD[2] + 0.5], 1 + (f - 1386) * 0.004, { fov: 54, roll: 0.03 });
// 14 the forest: wide golden walk -> the balloon in the trees -> the empty blanket -> the memorial stone
const F14a = (f: number) => dolly([FOREST.x - 2.5, D0 + 1.6, 12], [FOREST.x + 1, D0 + 1.4, -2], pushK(f, 1450, 0.0015), { fov: 46, roll: 0 });
const F14b = (f: number) => dolly([FOREST.x - 1.5, D0 + 1.4, 5.0], [DRAPE[0] - 1.4, D0 + 1.1, DRAPE[2] + 2], pushK(f, 1555, 0.002), { fov: 50, roll: 0.02 });
const F14c = (f: number) => dolly([BLANKET[0] + 1.6, D0 + 1.3, BLANKET[2] + 4.2], [BLANKET[0], D0 + 0.2, BLANKET[2]], pushK(f, 1603, 0.0018), { fov: 44, roll: 0 });
const F14d = (f: number) => dolly([STONE[0] + 0.6, D0 + 0.9, STONE[2] + 2.6], [STONE[0], D0 + 0.55, STONE[2]], pushK(f, 1660, 0.002), { fov: 40, roll: 0 });
// 15 the newsroom at night: slow push on the editor's "shh"
const E15a = (f: number) => dolly([EDITOR[0] + 0.15, D0 + 1.5, EDITOR[2] + 2.8], [EDITOR[0] + 0.05, D0 + 1.55, EDITOR[2]], pushK(f, 1705, 0.004), { fov: 44, roll: 0.02 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: B1a }, { f: 84, cut: true, s: B1b }],
  2: [{ f: 116, s: E2a }],
  3: [{ f: 159, s: C3a }, { f: 202, cut: true, s: C3b }],
  4: [{ f: 246, s: K4a }, { f: 312, dur: 8, s: K4b }],
  5: [{ f: 379, s: W5a }, { f: 438, cut: true, s: W5b }, { f: 499, cut: true, s: W5c }, { f: 556, cut: true, s: W5d }],
  6: [{ f: 583, s: L6a }, { f: 611, dur: 8, s: L6b }, { f: 687, dur: 10, s: L6c }],
  7: [{ f: 744, s: M7a }, { f: 786, dur: 7, s: M7b }],
  8: [{ f: 824, s: N8a }],
  9: [{ f: 888, s: P9a }, { f: 918, cut: true, s: P9b }, { f: 944, cut: true, s: P9c }],
  10: [{ f: 975, s: E10a }, { f: 1017, cut: true, s: E10b }, { f: 1093, cut: true, s: E10c }, { f: 1113, cut: true, s: E10d }, { f: 1135, cut: true, s: E10e }],
  11: [{ f: 1157, s: C11a }],
  12: [{ f: 1239, s: G12a }, { f: 1283, cut: true, s: G12b }],
  13: [{ f: 1386, s: B13a }],
  14: [{ f: 1450, s: F14a }, { f: 1553, cut: true, s: F14b }, { f: 1601, cut: true, s: F14c }, { f: 1658, cut: true, s: F14d }],
  15: [{ f: 1704, s: E15a }],
};
/** cast spots referenced by cameras and cast.ts */
export const EDITOR: V3 = [299.4, D0, -0.9];
export const REPORTER: V3 = [301.4, D0, 0.2];
export const PHOTOG: V3 = [302.6, D0, -0.5];
export const ANNOUNCER: V3 = [297.6, D0, 0.6];
export const GIRL_A: V3 = [197.5, D0, SHOP_TABLE_Z - 0.55];
export const GEO: V3 = [400.55, D0, -1.0];
export const MICRO: V3 = [400.95, D0 + 0.82, -1.35];

/** impact kicks (sign flips every frame, decays in 7 f): the dumbbell hand-off, the New Year spike, the chocolate grab */
const KICKS: [number, number][] = [[566 / FPS, 0.5], [677 / FPS, 0.35], [933 / FPS, 0.8], [1099 / FPS, 0.3], [1119 / FPS, 0.3], [1141 / FPS, 0.3], [89 / FPS, 0.35]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
const swayCam = (c: Cam, f: number): Cam => {
  // SCENE.md §5: a gentle sway on top of every move (period ~21 f, ~1 % framing) so no frame is ever static
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = Math.tan((c.fov * Math.PI) / 360) * L * 0.012;
  const sx = Math.sin((f / 21) * Math.PI * 2) * m, sy = Math.sin(((f + 6) / 25) * Math.PI * 2) * m * 0.6;
  return { ...c, look: [c.look[0] - (d[2] / h) * sx, c.look[1] + sy, c.look[2] + (d[0] / h) * sx], roll: c.roll + Math.sin(((f + 11) / 33) * Math.PI * 2) * 0.006 };
};
export const camAt = (id: number, f: number): Cam => {
  const c = swayCam(run(CAMS[id], f), f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: () => [PAD[0] + 0.4, D0 + 1.4, PAD[2] + 1.5] },
  { f: 84, cInf: 4 },
  { f: 116, cInf: 18, focus: () => [EDITOR[0], D0 + 1.55, EDITOR[2]] },
  { f: 159, cInf: 14, focus: () => [MAPT[0] - 0.2, D0 + 1.4, MAPT[2] - 0.2] },
  { f: 202, cInf: 10, focus: () => MAPT },
  { f: 249, cInf: 3 },
  { f: 379, cInf: 15, focus: () => [GIRL_A[0] + 0.6, D0 + 1.1, GIRL_A[2]] },
  { f: 438, cInf: 20, focus: () => [GIRL_A[0], D0 + 1.1, GIRL_A[2]] },
  { f: 499, cInf: 8 },
  { f: 556, cInf: 16, focus: () => [SHOP_BALLOON[0], D0 + 1.1, SHOP_BALLOON[2]] },
  { f: 586, cInf: 6 },
  { f: 824, cInf: 10, focus: () => NMAP },
  { f: 888, cInf: 5 },
  { f: 918, cInf: 14, focus: () => [PLANT.x - 1.2, PLANT.wireY, PLANT.wireZ] },
  { f: 944, cInf: 4 },
  { f: 975, cInf: 18, focus: () => [EDITOR[0], D0 + 1.55, EDITOR[2]] },
  { f: 1017, cInf: 10, focus: () => [EDITOR[0], D0 + 1.5, EDITOR[2]] },
  { f: 1093, cInf: 20, focus: () => [REPORTER[0], D0 + 1.45, REPORTER[2]] },
  { f: 1113, cInf: 20, focus: () => [PHOTOG[0], D0 + 1.4, PHOTOG[2]] },
  { f: 1135, cInf: 20, focus: () => [ANNOUNCER[0], D0 + 1.4, ANNOUNCER[2]] },
  { f: 1157, cInf: 16, focus: () => [RADIO[0] - 0.6, D0 + 1.4, RADIO[2] + 0.6] },
  { f: 1239, cInf: 16, focus: () => [GEO[0], D0 + 1.5, GEO[2]] },
  { f: 1283, cInf: 0 }, // the microscope / map inserts sit right at the lens: keep them sharp
  { f: 1391, cInf: 8, focus: () => [PAD[0] + 0.5, D0 + 1, PAD[2]] },
  { f: 1455, cInf: 6, focus: () => [FOREST.x + 0.5, D0 + 1, -2] },
  { f: 1553, cInf: 10, focus: () => DRAPE },
  { f: 1601, cInf: 12, focus: () => BLANKET },
  { f: 1658, cInf: 14, focus: () => [STONE[0], D0 + 0.5, STONE[2]] },
  { f: 1709, cInf: 18, focus: () => [EDITOR[0], D0 + 1.55, EDITOR[2]] },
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
