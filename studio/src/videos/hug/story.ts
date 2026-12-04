// Timeline of "Hug, Not a Spreadsheet": shots timed to shorts/hug/voice/words.json (voice ends ~f 1140).
// Place (sets_bird.ts): the couple's flat (x 297 .. 303.6): the sofa facing the big window onto the garden.
// Camera: smootherstep glides and creeping pushes, snap zooms on punch words; one small kick when the folders land.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1185; // the last word ends at f ~1140 (38.0 s); a tail for the hug and the fade
export const D0 = 6.0; // floor level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- the Love Lab apartment ----------------
export const APT = { x0: 297, x1: 303.6, z0: -3, z1: 2.6, h: 2.75 };
/** the big north window onto the garden */
export const WIN = { x0: 299.3, x1: 301.9, y0: D0 + 0.8, y1: D0 + 2.4 };
/** the one-way mirror in the west wall (x = APT.x0) */
export const MIRROR = { z0: -0.9, z1: 1.3, y0: D0 + 0.95, y1: D0 + 2.25 };
/** the sofa against the south wall, facing the window (-z) */
export const SOFA = { x0: 299.6, x1: 301.6, z0: 0.45, z1: 1.4, seat: D0 + 0.46 };
export const TABLE = { x0: 300.0, x1: 301.2, z0: -0.75, z1: -0.15, top: D0 + 0.42 };
// ---- the couple (cards stand in front of the sofa: soles on the floor, hips at seat height, see cast.ts sitI) ----
/** the bird feeder in the garden behind the window (set dressing) */
export const FEEDER: V3 = [300.6, D0, -4.9];
export const FEEDER_TOP = D0 + 1.5;
/** seated cards stand just in front of the sofa's front edge so the cushion never cuts into them */
export const SIT_Z = SOFA.z0 - 0.04;
/** 0.9 m apart (heads are 0.62 m wide): the two faces never overlap, even leaning in for the hug */
export const MAYA_AT: V3 = [300.15, D0, SIT_Z];
export const ALEX_AT: V3 = [301.05, D0, SIT_Z];
/** Alex standing by the sofa's east arm, just in front of it (shots 1-4) */
export const ALEX_STAND: V3 = [301.85, D0, 0.38];
/** his flip-chart easel, on the floor screen right of him (shots 2-4) */
export const EASEL: V3 = [301.22, D0, 0.12];
/** the chalkboard menu on the wall over the sofa (between the two botanical prints), faces -z */
export const BOARD: V3 = [300.6, D0 + 1.8, 2.555];

// ---------------- the observation room ----------------
export const OBS = { x0: 293.4, x1: 297, z0: -2.6, z1: 2.6, h: 2.75 };
export const OBSERVER: V3 = [295.7, D0, -0.98];
/** the CRT monitors on the desk under the mirror wall, right of the glass (screen centres, screens face -x) */
export const CRTS: V3[] = [[296.55, D0 + 1.02, 1.72], [296.55, D0 + 1.02, 2.2], [296.55, D0 + 1.42, 1.96]];
export const CRT_W = 0.3, CRT_H = 0.23;

// ---------------- Seattle: the UW quad ----------------
export const QUAD = { x: 0, w: 9, z0: 8, z1: -46 };
export const WALK_A: V3 = [-0.4, D0, 1.5];

// ---------------- after the split: two rooms, rain ----------------
export const SPLIT = { x0: 396, x1: 404, z0: -2.0, z1: 1.8, h: 2.7, wall: 400 };
export const JAMES_ALONE: V3 = [399.12, D0 + 0.44, -0.95];
export const MAYA_ALONE: V3 = [400.88, D0, -1.3];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "apt";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 94, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },       // "I had the worst day"
  { id: 2, a: 94, b: 140, light: "room", crowd: "apt", tau: T0, sunAz: 30, sunEl: 35 },     // ...and get a business plan back
  { id: 3, a: 140, b: 208, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },    // my boss dumped another project on me
  { id: 4, a: 208, b: 318, light: "room", crowd: "apt", tau: T0, sunAz: 30, sunEl: 35 },    // email, spreadsheet, boundaries
  { id: 5, a: 318, b: 432, light: "room", crowd: "apt", tau: T0, sunAz: 45, sunEl: 35 },    // a hug... not a quarterly strategy
  { id: 6, a: 432, b: 575, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },    // the fixer and the feeler
  { id: 7, a: 575, b: 758, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },    // perceived partner responsiveness
  { id: 8, a: 758, b: 890, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },    // the wrong kind of support
  { id: 9, a: 890, b: 1068, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },   // comfort, advice, or a plan?
  { id: 10, a: 1068, b: TOTAL, light: "golden", crowd: "apt", tau: T0, sunAz: 150, sunEl: 12 }, // love can ask
];
/** crossfades at time changes (cuts everywhere else) */
export const XFADE: Record<number, number> = { 10: 12 };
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
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** seated heads sit 1.25 m up (hips 0.52 m), Alex standing 1.39 m */
const MAYA_HEAD: V3 = [MAYA_AT[0], D0 + 1.2, MAYA_AT[2]];
const ALEX_HEAD: V3 = [ALEX_AT[0], D0 + 1.2, ALEX_AT[2]];
const ALEX_UP: V3 = [ALEX_STAND[0], D0 + 1.34, ALEX_STAND[2]];
const COUCH: V3 = [(MAYA_AT[0] + ALEX_AT[0]) / 2, D0 + 1.08, SIT_Z];
const TRIO: V3 = [301.05, D0 + 1.1, 0.45];
export const HEADS = { couch: COUCH, maya: MAYA_HEAD, alex: ALEX_HEAD, alexUp: ALEX_UP };

/** 1: diagonal from the window's west corner: Maya slumped on the sofa (right), Alex up by the arm (left); snap on "worst" (57) */
const C1 = (f: number) => dolly([298.6, D0 + 1.7, -2.6], [300.85, D0 + 1.1, 0.45], pushK(f, 0, 0.0018, 0.005), { fov: 54 * snap(f, 57, 0.06), roll: -0.02 });
/** 2: Alex, eager, medium (he stands screen left, the plan pops on the right); snap on "business" (103) */
const C2 = (f: number) => dolly([301.35, D0 + 1.5, -2.6], [301.42, D0 + 1.2, 0.3], pushK(f, 94, 0.0025, 0.008), { fov: 50 * snap(f, 103, 0.08), roll: 0.03 });
/** 3: Maya, medium close; snap on "dumped" (155) */
const C3 = (f: number) => dolly([299.8, D0 + 1.5, -2.3], [MAYA_AT[0] + 0.04, D0 + 1.05, SIT_Z], pushK(f, 140, 0.002, 0.008), { fov: 46 * snap(f, 155, 0.1), roll: 0.02 });
/** 4: Alex, medium close, talking fast: a punch on each fix (214, 250, 283) */
const C4 = (f: number) => dolly([301.75, D0 + 1.55, -2.75], [301.42, D0 + 1.25, 0.3], pushK(f, 208, 0.001, 0.004), { fov: 50 * snap(f, 214, 0.04) * snap(f, 250, 0.04) * snap(f, 283, 0.04), roll: -0.03 });
/** 5: Maya, deadpan, from the other side; snap on "hug" (341) and "strategy" (400) */
const C5 = (f: number) => dolly([300.65, D0 + 1.5, -2.3], [MAYA_AT[0] + 0.2, D0 + 1.1, SIT_Z], pushK(f, 318, 0.0012, 0.005), { fov: 46 * snap(f, 341, 0.06) * snap(f, 400, 0.08), roll: 0.02 });
/** 6: both on the sofa now: a glide from Alex ("solving", 479) to Maya ("notice", 542) */
const C6a = (f: number) => dolly([301.35, D0 + 1.5, -2.3], [ALEX_AT[0] - 0.12, D0 + 1.05, SIT_Z], pushK(f, 432, 0.002, 0.006), { fov: 50 * snap(f, 479, 0.08), roll: -0.02 });
const C6b = (f: number) => dolly([300.0, D0 + 1.5, -2.3], [MAYA_AT[0] + 0.12, D0 + 1.05, SIT_Z], pushK(f, 505, 0.0025, 0.008), { fov: 50 * snap(f, 542, 0.08), roll: 0.02 });
/** 7 / 8: insert cards in front of the lens, the couple soft behind */
const C7 = (f: number) => dolly([300.6, D0 + 1.5, -2.0], COUCH, pushK(f, 575, 0.002, 0.006), { fov: 50 * snap(f, 685, 0.06), roll: 0.02 });
const C8 = (f: number) => dolly([300.85, D0 + 1.5, -1.95], COUCH, pushK(f, 758, 0.0025, 0.006), { fov: 50 * snap(f, 849, 0.08), roll: -0.03 });
/** 9: the two-shot again: the laptop, then the question; snap on "comfort" (975) */
const C9 = (f: number) => dolly([COUCH[0], D0 + 1.6, -2.9], [COUCH[0], D0 + 1.25, SIT_Z], pushK(f, 890, 0.0018, 0.006), { fov: 50 * snap(f, 975, 0.08), roll: 0.02 });
/** 10: the hug in the lamp light: a slow push in */
const C10 = (f: number) => { const k = glide((f - 1062) / 110); return { pos: lerpV([300.7, D0 + 1.75, -2.9], [300.6, D0 + 1.5, -2.4], k), look: lerpV([300.6, D0 + 1.0, SIT_Z], COUCH, k), fov: 50, roll: 0.02 - 0.02 * k }; };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: C1 }], 2: [{ f: 94, s: C2 }], 3: [{ f: 140, s: C3 }], 4: [{ f: 208, s: C4 }], 5: [{ f: 318, s: C5 }],
  6: [{ f: 432, s: C6a }, { f: 505, dur: 30, s: C6b }], 7: [{ f: 575, s: C7 }], 8: [{ f: 758, s: C8 }], 9: [{ f: 890, s: C9 }], 10: [{ f: 1062, s: C10 }],
};

/** no impact kicks except the folders landing on "dumped" */
const KICKS: [number, number][] = [[T(157), 0.8]];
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
export const insertShot = (id: number, _f: number) => id === 7 || id === 8;

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
/** a point d metres along the lens axis (the insert cards hang 0.32 m in front of the lens) */
const nearFocus = (id: number, f: number, d = 0.32): V3 => { const c = camAt(id, f), v = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], n = Math.hypot(v[0], v[1], v[2]) || 1; return [c.pos[0] + v[0] / n * d, c.pos[1] + v[1] / n * d, c.pos[2] + v[2] / n * d]; };
export const DOF: Dof[] = [
  { f: 0, cInf: 6, focus: () => TRIO },
  { f: 94, cInf: 11, focus: () => ALEX_UP },
  { f: 140, cInf: 12, focus: () => MAYA_HEAD },
  { f: 208, cInf: 12, focus: () => ALEX_UP },
  { f: 318, cInf: 12, focus: () => MAYA_HEAD },
  { f: 432, cInf: 9, focus: () => ALEX_HEAD },
  { f: 505, dur: 24, cInf: 9, focus: () => MAYA_HEAD },
  { f: 575, cInf: 15, focus: (f) => nearFocus(7, f) },
  { f: 758, cInf: 15, focus: (f) => nearFocus(8, f) },
  { f: 890, cInf: 8, focus: () => COUCH },
  { f: 1068, cInf: 7, focus: () => COUCH },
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
