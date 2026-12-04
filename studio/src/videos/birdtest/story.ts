// Timeline of "The Bird Test": shots timed to shorts/bird-test/voice/words.json (voice ends ~f 1529).
// Places (sets_bird.ts): the Love Lab apartment (x 297 .. 303.6) with the garden and bird feeder behind its north
// window, the observation room behind the one-way mirror (x 293.4 .. 297), the University of Washington quad with
// Yoshino cherries and Mt Rainier (x ~0), and the two rainy rooms after the split (x 396 .. 404).
// Camera: smootherstep glides and creeping pushes, snap zooms on punch words; no shakes (nothing in the script jolts).
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1545; // the voice ends at f ~1529 (51.0 s); a short tail for the button and the fade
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
export const MAYA_SEAT: V3 = [300.2, SOFA.seat, 0.8];
export const JAMES_SEAT: V3 = [301.0, SOFA.seat, 0.8];
/** Maya making the bid: up from the sofa, half turned to the window */
export const MAYA_BID: V3 = [300.45, D0, -0.55];
/** Maya at the window (left of the opening, seen from inside) */
export const MAYA_WIN: V3 = [299.05, D0, -2.45];
/** the bird feeder in the garden and the goldfinch's perch on its tray */
export const FEEDER: V3 = [300.6, D0, -4.9];
export const FEEDER_TOP = D0 + 1.5;
export const PERCH: V3 = [300.72, D0 + 1.33, -4.86];
/** shot 2: the goldfinch takes off at f 103 and flies straight at the lens (ends 0.42 m in front of it at f 114) */
export const finchFlyAt = (f: number): V3 => {
  const c = camAt(2, f), u = clamp01((f - 103) / 11), fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], n = Math.hypot(fw[0], fw[1], fw[2]);
  const end: V3 = [c.pos[0] + fw[0] / n * 0.42, c.pos[1] + fw[1] / n * 0.42 - 0.05, c.pos[2] + fw[2] / n * 0.42], k = u * u * (3 - 2 * u);
  return [PERCH[0] + (end[0] - PERCH[0]) * k, PERCH[1] + 0.04 + (end[1] - PERCH[1] - 0.04) * k + Math.sin(f * 1.4) * 0.01, PERCH[2] + (end[2] - PERCH[2]) * k];
};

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
export type Crowd = "obs" | "garden" | "seattle" | "apt" | "split";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; to?: Light; mixAt?: (f: number) => number; sunAz?: number; sunEl?: number };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, light: "obs", crowd: "obs", tau: T0, sunAz: 150, sunEl: 40 },          // the scientist behind the mirror
  { id: 2, a: 100, b: 132, light: "day", crowd: "garden", tau: T0, sunAz: 120, sunEl: 45 },     // ...using a bird (it flies at the lens)
  { id: 3, a: 132, b: 232, light: "day", crowd: "seattle", tau: T0, sunAz: 110, sunEl: 40 },    // Seattle, the UW quad, the Love Lab
  { id: 4, a: 232, b: 305, light: "room", crowd: "apt", tau: T0, sunAz: -40, sunEl: 35 },       // a cosy bed-and-breakfast
  { id: 5, a: 305, b: 395, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },        // 130 newlywed couples
  { id: 6, a: 395, b: 455, light: "obs", crowd: "obs", tau: T0, sunAz: 150, sunEl: 40 },        // his team watches everything
  { id: 7, a: 455, b: 510, light: "obs", crowd: "obs", tau: T0, sunAz: 150, sunEl: 40 },        // he spots something tiny
  { id: 8, a: 510, b: 565, light: "room", crowd: "apt", tau: T0, sunAz: 30, sunEl: 35 },        // one partner looks out the window
  { id: 9, a: 565, b: 625, light: "day", crowd: "garden", tau: T0, sunAz: 120, sunEl: 45 },     // "Hey! Look at that beautiful bird!"
  { id: 10, a: 625, b: 735, light: "room", crowd: "apt", tau: T0, sunAz: 30, sunEl: 35 },       // it's a bid
  { id: 11, a: 735, b: 795, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },       // turn toward
  { id: 12, a: 795, b: 840, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },       // turn away
  { id: 13, a: 840, b: 925, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },       // turn against
  { id: 14, a: 925, b: 985, light: "golden", crowd: "apt", tau: T0, sunAz: 165, sunEl: 12 },      // six years later
  { id: 15, a: 985, b: 1110, light: "golden", crowd: "apt", tau: T0, sunAz: 150, sunEl: 12 },    // still together: 86 %
  { id: 16, a: 1110, b: 1165, light: "rain", crowd: "split", tau: T0, sunAz: 60, sunEl: 50 },   // split: 33 %
  { id: 17, a: 1165, b: 1300, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },     // every "Ooh, where?" is a deposit
  { id: 18, a: 1300, b: 1380, light: "rain", crowd: "split", tau: T0, sunAz: 60, sunEl: 50 },   // the account runs dry
  { id: 19, a: 1380, b: 1420, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },     // not the big gestures
  { id: 20, a: 1420, b: 1452, light: "day", crowd: "garden", tau: T0, sunAz: 150, sunEl: 40 },  // it's the birds
  { id: 21, a: 1452, b: TOTAL, light: "room", crowd: "apt", tau: T0, sunAz: 40, sunEl: 35 },    // memes on "seen"
];
/** crossfades at time changes (cuts everywhere else) */
export const XFADE: Record<number, number> = { 14: 10, 16: 8 };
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

const COUCH: V3 = [(MAYA_SEAT[0] + JAMES_SEAT[0]) / 2, D0 + 1.05, MAYA_SEAT[2]];
const MAYA_HEAD: V3 = [MAYA_SEAT[0], D0 + 1.12, MAYA_SEAT[2]];
const JAMES_HEAD: V3 = [JAMES_SEAT[0], D0 + 1.15, JAMES_SEAT[2]];
const OBS_HEAD: V3 = [OBSERVER[0], D0 + 1.5, OBSERVER[2]];
export const HEADS = { couch: COUCH, maya: MAYA_HEAD, james: JAMES_HEAD, obs: OBS_HEAD };

/** 1: over the observer's shoulder, through the one-way mirror at the couple; snap on "last" */
const C1 = (f: number) => dolly([293.65, D0 + 1.55, -0.95], [300.6, D0 + 1.05, 0.8], pushK(f, 0, 0.0022, 0.006), { fov: 54 * snap(f, 72, 0.08), roll: 0.03 });
/** 2: the garden: low by the feeder; the goldfinch takes off and flies at the lens ("bird" at 111) */
const C2 = (f: number) => dolly([301.35, D0 + 1.32, -6.9], [300.75, D0 + 1.45, -4.6], pushK(f, 100, 0.004, 0.012), { fov: 46 * snap(f, 111, 0.1), roll: -0.03 });
/** 3: the quad: rise out of the cherry blossom up the vista to Mt Rainier */
const C3 = (f: number) => { const k = glide((f - 132) / 90); return { pos: lerpV([1.6, D0 + 1.0, 9.5], [0.3, D0 + 6.2, 13.5], k), look: lerpV([0.4, D0 + 2.2, -6], [0, D0 + 5.0, -40], k), fov: 50, roll: 0.03 - 0.03 * k }; };
/** 4: the apartment reveal: a slow glide from the kitchenette corner past the plants toward the sofa and the window */
const C4 = (f: number) => { const k = glide((f - 232) / 70); return { pos: lerpV([303.25, D0 + 2.05, 2.25], [302.85, D0 + 1.6, 0.6], k), look: lerpV([300.2, D0 + 1.0, -1.6], [300.4, D0 + 1.05, -0.4], k), fov: 58, roll: 0.02 }; };
/** 5: the couple on the sofa from the window side, wide; snap on "couples" (353) */
const C5 = (f: number) => dolly([300.8, D0 + 1.7, -2.45], COUCH, pushK(f, 305, 0.0028, 0.008), { fov: 54 * snap(f, 353, 0.08), roll: -0.02 });
/** 6: the monitors: a push along the CRT stack (screens face the room); snap on "watches" (419) */
const C6 = (f: number) => dolly([295.55, D0 + 1.3, 1.25], [296.5, D0 + 1.18, 1.98], pushK(f, 395, 0.003, 0.01), { fov: 48 * snap(f, 419, 0.12), roll: 0.03 });
/** 7: the observer from the glass side, leaning in; snap on "spots" (468) and "tiny" (495) */
const C7 = (f: number) => dolly([296.7, D0 + 1.45, -2.15], OBS_HEAD, pushK(f, 455, 0.002, 0.006), { fov: 50 * snap(f, 468, 0.1) * snap(f, 495, 0.05), roll: -0.03 });
/** 8: Maya at the window, James on the sofa behind; from the east side */
const C8 = (f: number) => dolly([302.55, D0 + 1.55, 0.35], [300.0, D0 + 1.25, -1.6], pushK(f, 510, 0.003, 0.008), { fov: 56 * snap(f, 551, 0.08), roll: 0.02 });
/** 9: outside: the goldfinch on the feeder sings, Maya points from the window behind; snap on "bird!" (607) */
const C9 = (f: number) => dolly([301.2, D0 + 1.46, -6.0], [300.15, D0 + 1.5, -3.6], pushK(f, 565, 0.003, 0.01), { fov: 44 * snap(f, 581, 0.06) * snap(f, 607, 0.12), roll: -0.03 });
/** 10: the bid: Maya at the window (left), James on the sofa (right); snap on "bid" (672) */
const C10 = (f: number) => dolly([301.25, D0 + 1.45, -2.85], [300.75, D0 + 1.3, 0.8], pushK(f, 625, 0.0025, 0.008), { fov: 58 * snap(f, 672, 0.1), roll: 0.03 });
/** 11-13: James on the sofa, medium close; a fresh angle per response */
const C11 = (f: number) => dolly([301.55, D0 + 1.35, -0.75], JAMES_HEAD, pushK(f, 735, 0.003, 0.012), { fov: 42 * snap(f, 760, 0.12), roll: -0.03 });
const C12 = (f: number) => dolly([300.5, D0 + 1.3, -0.7], JAMES_HEAD, pushK(f, 795, 0.002), { fov: 42 * snap(f, 814, 0.06), roll: 0.0 });
const C13 = (f: number) => dolly([301.95, D0 + 1.25, -0.55], JAMES_HEAD, pushK(f, 840, 0.003, 0.012), { fov: 44 * snap(f, 878, 0.14), roll: 0.04 });
/** 14: six years later: the golden apartment, the empty sofa, a slow glide in from the window */
const C14 = (f: number) => { const k = glide((f - 920) / 64); return { pos: lerpV([300.0, D0 + 1.9, -2.6], [300.35, D0 + 1.55, -1.75], k), look: lerpV([301.2, D0 + 0.95, 0.9], [300.6, D0 + 1.0, 0.9], k), fov: 54, roll: 0.02 }; };
/** 15: still together: the couple on the sofa in the golden light; snap on "eighty-six" (1061) */
const C15 = (f: number) => dolly([300.45, D0 + 1.45, -1.55], COUCH, pushK(f, 985, 0.0025, 0.008), { fov: 50 * snap(f, 1061, 0.1), roll: -0.02 });
/** 16 / 18: the two rainy rooms, the dividing wall in the middle */
const C16 = (f: number) => dolly([400.0, D0 + 1.55, 4.3], [400.0, D0 + 1.15, -1.4], pushK(f, 1110, 0.003, 0.01), { fov: 58 * snap(f, 1142, 0.08), roll: 0.0 });
const C18 = (f: number) => dolly([400.0, D0 + 1.6, 4.1], [400.0, D0 + 1.2, -1.4], pushK(f, 1300, 0.003, 0.01), { fov: 58 * snap(f, 1360, 0.1), roll: 0.02 });
/** 17: the couple on the sofa, the jar card in front of the lens */
const C17 = (f: number) => dolly([300.65, D0 + 1.35, -1.3], COUCH, pushK(f, 1165, 0.0025, 0.008), { fov: 48 * snap(f, 1214, 0.06), roll: 0.02 });
/** 19: the big gestures card over the coffee table */
const C19 = (f: number) => dolly([301.6, D0 + 1.6, -1.7], COUCH, pushK(f, 1380, 0.004, 0.01), { fov: 50 * snap(f, 1400, 0.08), roll: -0.03 });
/** 20: the hero: from the garden, the goldfinch on the feeder in front, the couple together through the window */
const C20 = (f: number) => dolly([300.95, D0 + 1.62, -6.15], [300.7, D0 + 1.22, -2.4], pushK(f, 1420, 0.002, 0.005), { fov: 50 * snap(f, 1430, 0.1), roll: 0.02 });
/** 21: the phone insert over the sofa */
const C21 = (f: number) => dolly([300.6, D0 + 1.4, -1.15], COUCH, pushK(f, 1452, 0.003, 0.008), { fov: 46 * snap(f, 1503, 0.08), roll: -0.02 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: C1 }], 2: [{ f: 100, s: C2 }], 3: [{ f: 132, s: C3 }], 4: [{ f: 232, s: C4 }], 5: [{ f: 305, s: C5 }],
  6: [{ f: 395, s: C6 }], 7: [{ f: 455, s: C7 }], 8: [{ f: 510, s: C8 }], 9: [{ f: 565, s: C9 }], 10: [{ f: 625, s: C10 }],
  11: [{ f: 735, s: C11 }], 12: [{ f: 795, s: C12 }], 13: [{ f: 840, s: C13 }], 14: [{ f: 920, s: C14 }], 15: [{ f: 985, s: C15 }],
  16: [{ f: 1106, s: C16 }], 17: [{ f: 1165, s: C17 }], 18: [{ f: 1300, s: C18 }], 19: [{ f: 1380, s: C19 }], 20: [{ f: 1420, s: C20 }],
  21: [{ f: 1452, s: C21 }],
};

/** no impact kicks in this film (nothing in the script jolts) */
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
export const insertShot = (id: number, _f: number) => id === 17 || id === 19 || id === 21;

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
/** a point d metres along the lens axis (the insert cards hang 0.32 m in front of the lens) */
const nearFocus = (id: number, f: number, d = 0.32): V3 => { const c = camAt(id, f), v = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], n = Math.hypot(v[0], v[1], v[2]) || 1; return [c.pos[0] + v[0] / n * d, c.pos[1] + v[1] / n * d, c.pos[2] + v[2] / n * d]; };
export const DOF: Dof[] = [
  { f: 0, cInf: 9, focus: () => OBS_HEAD },
  { f: 58, dur: 12, cInf: 9, focus: () => COUCH },
  { f: 100, cInf: 13, focus: () => [PERCH[0], PERCH[1] + 0.06, PERCH[2]] },
  { f: 103, cInf: 13, focus: (f) => finchFlyAt(f) },
  { f: 132, cInf: 0 },
  { f: 232, cInf: 4, focus: () => COUCH },
  { f: 305, cInf: 8, focus: () => COUCH },
  { f: 395, cInf: 12, focus: () => CRTS[0] },
  { f: 455, cInf: 12, focus: () => OBS_HEAD },
  { f: 510, cInf: 9, focus: () => [MAYA_WIN[0], D0 + 1.45, MAYA_WIN[2]] },
  { f: 565, cInf: 13, focus: () => [PERCH[0], PERCH[1] + 0.06, PERCH[2]] },
  { f: 625, cInf: 7, focus: () => [MAYA_BID[0], D0 + 1.45, MAYA_BID[2]] },
  { f: 690, dur: 14, cInf: 7, focus: () => JAMES_HEAD },
  { f: 735, cInf: 12, focus: () => JAMES_HEAD },
  { f: 925, cInf: 5, focus: () => COUCH },
  { f: 985, cInf: 10, focus: () => COUCH },
  { f: 1110, cInf: 3, focus: () => [400, D0 + 1.3, -1.1] },
  { f: 1165, cInf: 15, focus: (f) => nearFocus(17, f) },
  { f: 1300, cInf: 15, focus: (f) => nearFocus(18, f) },
  { f: 1380, cInf: 15, focus: (f) => nearFocus(19, f) },
  { f: 1420, cInf: 12, focus: () => [PERCH[0], PERCH[1] + 0.06, PERCH[2]] },
  { f: 1452, cInf: 15, focus: (f) => nearFocus(21, f) },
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
