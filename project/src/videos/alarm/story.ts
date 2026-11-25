// Timeline of "Why You Wake Up Just Before Your Alarm": shots timed to shorts/wake-alarm/voice/words.json.
// Sets (sets.ts): a cobbled street with Mabel's bakery (night) that doubles as the 1930s knocker-upper street (golden),
// Mabel's bedroom above the bakery (night, the "lights up" dawn ramp; the knocker-upper's room at 4 pm), and a 1999
// sleep lab. Camera grammar from the bridge short: slow push-ins, smootherstep glides, cuts on big jumps, flip kicks.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1530; // last word ("afternoon") ends at f 1481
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

// ---------------- the bedroom (x 298 .. 302, z -2 .. 2.2, floor D0) ----------------
export const ROOM = { x0: 298, x1: 302, z0: -2, z1: 2.2, h: 2.7 };
export const BED = { x0: 299.6, x1: 301.0, z0: -2, z1: 0.05, top: D0 + 0.55 };
export const BED_X = (BED.x0 + BED.x1) / 2;
/** card feet when lying (head on the pillow) / sitting up */
export const LIE: V3 = [BED_X, D0 - 0.06, -1.62];
export const SIT: V3 = [BED_X, BED.top - 0.02, -1.32];
export const HEAD_LIE: V3 = [BED_X, D0 + 0.8, -1.62];
export const HEAD_SIT: V3 = [BED_X, D0 + 1.4, -1.32];
export const STAND: V3 = [299.15, D0, -1.72]; // nightstand
export const CLOCK: V3 = [STAND[0], D0 + 0.6, STAND[2] + 0.04];
export const CAT: V3 = [BED_X + 0.25, BED.top + 0.12, -0.3];

// ---------------- the sleep lab (x 396.5 .. 403.5, z -2.5 .. 2.5) ----------------
export const LAB = { x0: 396.5, x1: 403.5, z0: -2.5, z1: 2.5, h: 2.9 };
export const LBED = [{ x: 399.0 }, { x: 401.0 }]; // heads at z -2.5, 2 m long, top D0 + 0.62
export const LBED_TOP = D0 + 0.62;
export const LHEAD = (i: number): V3 => [LBED[i].x, D0 + 0.87, -2.12];
export const LIE_LAB = (i: number): V3 => [LBED[i].x, D0 + 0.01, -2.12];
export const SIT_LAB = (i: number): V3 => [LBED[i].x, LBED_TOP - 0.02, -1.85];
export const CART: V3 = [400.0, D0, -2.2];
export const LCLOCK: V3 = [400.42, D0 + 0.98, -2.05];
export const SCIENTIST: V3 = [400.05, D0, -0.35];
export const MONITOR: V3 = [399.95, D0 + 1.28, -2.15];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "room" | "street" | "lab" | "olden" | "afternoon";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 112, light: "night", crowd: "room", tau: T0 }, // hook: wide awake, then lying there waiting
  { id: 2, a: 112, b: 174, light: "night", crowd: "street", tau: T0 }, // Meet Mabel: the bakery at night
  { id: 3, a: 174, b: 292, light: "night", crowd: "room", tau: T0 }, // the alarm clock: set for four, cobwebs
  { id: 4, a: 292, b: 410, light: "night", crowd: "room", tau: T0 }, // a clock in her brain, smaller than rice
  { id: 5, a: 410, b: 508, light: "night", crowd: "room", tau: T0 }, // 24 hours, loves a routine
  { id: 6, a: 508, b: 708, light: "night", to: "dawn", mixAt: (f) => smooth((f - 560) / 140), crowd: "room", tau: T0 }, // warming, hormones, lights up
  { id: 7, a: 708, b: 940, light: "lab", crowd: "lab", tau: T0 }, // 1999 sleep lab
  { id: 8, a: 940, b: 1072, light: "night", crowd: "room", tau: T0 }, // by four, light sleep, the smallest noise
  { id: 9, a: 1072, b: 1192, light: "lab", crowd: "lab", tau: T0 }, // an alarm drags you out of deep sleep: groggy
  { id: 10, a: 1192, b: 1380, light: "golden", crowd: "olden", tau: T0 }, // knocker-uppers; Mary Smith's pea shooter
  { id: 11, a: 1380, b: 1422, light: "golden", crowd: "olden", tau: T0 }, // who woke the knocker-uppers?
  { id: 12, a: 1422, b: TOTAL, light: "room", crowd: "afternoon", tau: T0 }, // nobody: asleep till four in the afternoon
];
/** crossfades (frames) at place changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 7: 10, 8: 10, 9: 8, 10: 10 };
export const FLASH_AT = 108;
/** light blend for a shot at frame f: base light, optional target and amount */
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

const [HX, HLY, HLZ] = HEAD_LIE, [, HSY, HSZ] = HEAD_SIT;
const CK: V3 = [CLOCK[0], CLOCK[1] + 0.13, CLOCK[2]]; // clock face centre
// 1 hook: CU Mabel sitting up, wide awake -> cut on "Then you lie there": lying, eyes open, clock at frame left
const S1a = (f: number) => dolly([HX + 0.55, HSY - 0.02, HSZ + 1.35], [HX, HSY - 0.02, HSZ], pushK(f, 0, 0.0025, 0.005, 30), { fov: 38, roll: -0.03 });
const S1b = (f: number) => dolly([299.25, D0 + 1.95, 1.2], [299.8, D0 + 0.85, -1.62], pushK(f, 57, 0.002), { fov: 44 });
// 2 the bakery at night, low across the street; Mabel in the doorway with a loaf, her bedroom window above
const S2a = (f: number) => dolly([BAKERY.x + 3.2, D0 + 1.25, 3.6], [BAKERY.x + 0.4, D0 + 2.85, STREET_N], pushK(f, 105, 0.0022), { fov: 52 });
// 3 clock insert: set for four -> cobwebs on the bells
const S3a = (f: number) => dolly([CK[0] + 0.45, CK[1] + 0.22, CK[2] + 1.0], [CK[0], CK[1] + 0.05, CK[2]], pushK(f, 174, 0.0028, 0.006, 26), { fov: 36 });
// 4 the brain clock over sleeping Mabel (side-on MS); 5 the 24-hour dial from the other side
const S4a = (f: number) => dolly([HX + 1.6, HLY + 0.75, HLZ + 1.5], [HX + 0.05, HLY + 0.42, HLZ + 0.02], pushK(f, 292, 0.0018), { fov: 42 });
const S4b = (f: number) => dolly([HX + 1.25, HLY + 0.75, HLZ + 1.15], [HX + 0.02, HLY + 0.5, HLZ], pushK(f, 360, 0.002, 0.005, 28), { fov: 40, roll: 0.03 });
const S5a = (f: number) => dolly([HX - 1.35, HLY + 0.85, HLZ + 1.6], [HX - 0.05, HLY + 0.48, HLZ], pushK(f, 410, 0.002), { fov: 42, roll: -0.03 });
// 6 slow push from the foot of the bed while the light comes up
const S6a = (f: number) => dolly([HX + 0.6, D0 + 1.55, 1.5], [HX - 0.05, D0 + 0.98, HLZ], pushK(f, 508, 0.0026), { fov: 42 });
// 7 the lab: wide -> monitor insert (cut on "Their wake-up hormones") -> the two sleepers with bubbles (cut on "Their brains")
const S7a = (f: number) => dolly([400.3, D0 + 1.75, 3.6], [400.0, D0 + 1.05, -1.6], pushK(f, 703, 0.0018), { fov: 54 });
const S7b = (f: number) => dolly([MONITOR[0] + 0.3, MONITOR[1] + 0.02, MONITOR[2] + 0.95], MONITOR, pushK(f, 825, 0.0025), { fov: 36 });
const S7c = (f: number) => dolly([400.0, D0 + 1.9, 3.0], [400.0, D0 + 1.35, -2.0], pushK(f, 896, 0.0022, 0.005, 26), { fov: 56 });
// 8 by four: clock CU (3:59 -> 4:00) -> glide to Mabel; she wakes on "finishes the job"
const S8a = (f: number) => dolly([CK[0] - 0.25, CK[1] + 0.06, CK[2] + 0.66], CK, pushK(f, 935, 0.0025), { fov: 36 });
const S8b = (f: number) => dolly([HX + 1.1, D0 + 1.45, 0.75], [HX - 0.25, D0 + 0.95, HLZ + 0.1], pushK(f, 968, 0.0018), { fov: 46 });
// 9 the lab volunteer and the alarm clock on the cart: kick on "drag"
const S9a = (f: number) => dolly([LBED[1].x + 1.05, D0 + 1.45, 0.2], [LBED[1].x - 0.3, D0 + 1.05, -2.0], pushK(f, 1068, 0.002, 0.005, 30), { fov: 46 });
// 10 golden: the knocker-upper's pole at a window -> Mary Smith's pea shooter (cut on "In London")
const S10a = (f: number) => dolly([KNOCKER[0] - 3.4, D0 + 1.0, KNOCKER[2] + 5.4], [KNOCKER[0] + 0.55, D0 + 2.75, STREET_N + 0.3], pushK(f, 1187, 0.002), { fov: 50 });
const S10b = (f: number) => dolly([MARY[0] + 2.0, D0 + 1.05, MARY[2] + 3.7], [MARY[0] - 0.45, D0 + 2.4, MARY[2] - 1.0], pushK(f, 1323, 0.0022), { fov: 50, roll: 0.03 });
// 11 the knocker-upper, puzzled
const S11a = (f: number) => dolly([KNOCKER[0] - 0.55, D0 + 1.62, KNOCKER[2] + 2.3], [KNOCKER[0], D0 + 1.62, KNOCKER[2]], pushK(f, 1380, 0.0025, 0.005, 30), { fov: 38, roll: -0.035 });
// 12 4 pm: the knocker-upper asleep in the sun; push toward the clock on "four in the afternoon"
const S12a = (f: number) => dolly([299.3, D0 + 1.6, 1.4], [299.85, D0 + 0.85, -1.62], pushK(f, 1422, 0.0018), { fov: 46 });
const S12b = (f: number) => dolly([CK[0] + 0.5, CK[1] + 0.22, CK[2] + 1.05], [CK[0] + 0.12, CK[1] + 0.08, CK[2]], pushK(f, 1450, 0.0022), { fov: 38, roll: 0.03 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 57, cut: true, s: S1b }],
  2: [{ f: 105, s: S2a }],
  3: [{ f: 174, s: S3a }],
  4: [{ f: 292, s: S4a }, { f: 360, dur: 28, s: S4b }], // glide in on "smaller than a grain of rice"
  5: [{ f: 410, s: S5a }],
  6: [{ f: 508, s: S6a }],
  7: [{ f: 703, s: S7a }, { f: 825, cut: true, s: S7b }, { f: 896, cut: true, s: S7c }],
  8: [{ f: 935, s: S8a }, { f: 968, dur: 26, s: S8b }],
  9: [{ f: 1068, s: S9a }],
  10: [{ f: 1187, s: S10a }, { f: 1323, cut: true, s: S10b }],
  11: [{ f: 1380, s: S11a }],
  12: [{ f: 1422, s: S12a }, { f: 1450, dur: 34, s: S12b }],
};

/** impact kicks (sign flips every frame, decays in 7 f): the volunteer dragged awake */
const KICKS: [number, number][] = [[1087 / FPS, 0.8], [1040 / FPS, 0.35]];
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
  { f: 0, cInf: 14, focus: () => HEAD_SIT },
  { f: 57, cInf: 9, focus: () => HEAD_LIE },
  { f: 112, cInf: 0 }, // street wide
  { f: 174, cInf: 15 }, // clock insert
  { f: 292, cInf: 11, focus: () => [HX, HLY + 0.5, HLZ] },
  { f: 410, cInf: 11, focus: () => [HX, HLY + 0.5, HLZ] },
  { f: 508, cInf: 9, focus: () => HEAD_LIE },
  { f: 708, cInf: 0 }, // lab wide
  { f: 825, cInf: 14 }, // monitor insert
  { f: 896, cInf: 8 },
  { f: 940, cInf: 15 }, // clock CU
  { f: 968, dur: 26, cInf: 10, focus: () => HEAD_LIE },
  { f: 1072, cInf: 10, focus: () => LHEAD(1) },
  { f: 1192, cInf: 0 }, // golden street
  { f: 1323, cInf: 6, focus: () => [MARY[0], D0 + 1.6, MARY[2]] },
  { f: 1380, cInf: 13, focus: () => [KNOCKER[0], D0 + 1.65, KNOCKER[2]] },
  { f: 1422, cInf: 7, focus: () => HEAD_LIE },
  { f: 1450, dur: 34, cInf: 12, focus: () => CK },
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
