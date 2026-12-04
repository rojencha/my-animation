// Timeline of "The 'I'll Start Monday' Illusion": shots timed to shorts/start-monday/voice/words.json.
// Sets (sets.ts): Ted's bedroom (Sunday / Friday night, Monday morning), the research lab (Wharton search screen, the
// Stanford brain scanner, the snack-choice table), a university gym, and Ted's street by day (Future Ted, the runners).
// Camera grammar from the bridge short: slow push-ins, smootherstep glides, cuts on big jumps, flip kicks.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1500; // last word ("Monday") ends at f 1440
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
export type Crowd = "room" | "lab" | "gym" | "street";
export type Dress = "wharton" | "scan" | "snack";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; dress?: Dress; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 137, light: "night", crowd: "room", tau: T0 }, // Sunday night: the plan, Monday circled
  { id: 2, a: 137, b: 377, light: "lab", crowd: "lab", dress: "wharton", tau: T0 }, // Wharton: eight years of searches
  { id: 3, a: 377, b: 483, light: "lab", crowd: "gym", tau: T0 }, // the university gym: a third more on Mondays
  { id: 4, a: 483, b: 643, light: "room", crowd: "room", tau: T0 }, // fresh start: a clean page, last week's Ted leaves
  { id: 5, a: 643, b: 739, light: "day", crowd: "street", tau: T0 }, // future you is almost a stranger
  { id: 6, a: 739, b: 880, light: "lab", crowd: "lab", dress: "scan", tau: T0 }, // Stanford: the brain scanner
  { id: 7, a: 880, b: 932, light: "day", crowd: "street", tau: T0 }, // hand the hard part to the stranger
  { id: 8, a: 932, b: 1072, light: "lab", crowd: "lab", dress: "snack", tau: T0 }, // fruit for next week, chocolate now
  { id: 9, a: 1072, b: 1150, light: "room", crowd: "room", tau: T0 }, // Monday Ted / Sunday Ted
  { id: 10, a: 1150, b: 1340, light: "day", crowd: "street", tau: T0 }, // the fresh start fades: Quitter's Day
  { id: 11, a: 1340, b: TOTAL, light: "night", crowd: "room", tau: T0 }, // Friday night: he'll start again on Monday
];
/** crossfades (frames) at place changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 10, 5: 10, 9: 8, 10: 10, 11: 10 };
export const FLASH_AT = 133;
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

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 106, cut: true, s: S1b }],
  2: [{ f: 137, s: S2a }, { f: 240, cut: true, s: S2b }, { f: 312, dur: 18, s: S2c }],
  3: [{ f: 372, s: S3a }],
  4: [{ f: 478, s: S4a }, { f: 572, dur: 30, s: S4b }],
  5: [{ f: 638, s: S5a }],
  6: [{ f: 739, s: S6a }, { f: 818, cut: true, s: S6b }],
  7: [{ f: 880, s: S7a }],
  8: [{ f: 932, s: S8a }, { f: 1018, dur: 26, s: S8b }],
  9: [{ f: 1068, s: S9a }],
  10: [{ f: 1145, s: S10a }],
  11: [{ f: 1335, s: S11a }, { f: 1376, cut: true, s: S11b }, { f: 1440, cut: true, s: S11c }],
};

/** impact kicks (sign flips every frame, decays in 7 f): the dumbbell hand-off, the New Year spike, the chocolate grab */
const KICKS: [number, number][] = [[893 / FPS, 0.7], [331 / FPS, 0.45], [1049 / FPS, 0.3]];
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

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: () => HEAD_SIT },
  { f: 106, cInf: 14, focus: () => CAL },
  { f: 137, cInf: 6, focus: () => [SCI_A[0], D0 + 1.6, SCI_A[2]] },
  { f: 240, cInf: 12, focus: () => SCREEN },
  { f: 377, cInf: 7, focus: () => [TREAD_X[1], D0 + 1.6, TREAD_Z] },
  { f: 483, cInf: 8, focus: () => [TED_RM[0], D0 + 1.6, TED_RM[2]] },
  { f: 643, cInf: 10, focus: () => [TED_ST[0], D0 + 1.6, TED_ST[2]] },
  { f: 739, cInf: 7, focus: () => SCAN },
  { f: 818, cInf: 14, focus: () => MONITOR },
  { f: 880, cInf: 11, focus: () => [TED_ST[0] + 0.5, D0 + 1.5, TED_ST[2]] },
  { f: 932, cInf: 9, focus: () => [VOLS[1][0], D0 + 1.6, VOLS[1][2]] },
  { f: 1072, cInf: 9, focus: () => [300.1, D0 + 1.6, 0.5] },
  { f: 1150, cInf: 0 },
  { f: 1340, cInf: 12, focus: () => HEAD_SIT },
  { f: 1376, cInf: 14, focus: () => CAL },
  { f: 1440, cInf: 12, focus: () => HEAD_SIT },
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
