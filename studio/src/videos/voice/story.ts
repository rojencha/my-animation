// Timeline of "Why Your Recorded Voice Sounds Wrong": shots timed to shorts/recorded-voice/voice/words.json.
// Set: a cobbled town square with a fountain, a studio and a party house (build.ts buildSquare). The bridge
// physics constants below are leftovers the shared helpers still import; nothing in this short uses them.
// Camera grammar (from the bridge short):
// story physics (column position, march phase, deck bounce, collapse) and the camera grammar measured in the
// reference study: continuous slow push-ins; symmetric ease-in-out moves ~23 f (10 in / 10 out), peak ~15 px/f at 720p;
// big reframes are cuts; impacts are 7-frame kicks that flip sign every frame; no hand-held float.
export const FPS = 30;
export const TOTAL = 2070; // last word ends at f 2051
export const D0 = 6.0; // bank top + deck height (m)
export const HALF = 27; // towers at z = +-27, span 54 m
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75]; // swing pivot base (x, ground y, z)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics (tau = story time in seconds) ----------------
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4); // z of the front row, marching toward -z
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1; // 1 Hz cycle = 2 steps/s, footfalls at 0 and 0.5
export const SNAP = 34.62, DROP0 = 36.35, DROP1 = 36.95;
export const amp = (tau: number) =>
  lin([[14.85, 0], [17.8, 0.07], [21.4, 0.13], [27.4, 0.26], [33.0, 0.46], [SNAP, 0.55], [SNAP + 0.35, 0.0]], tau);
export const stomp = (tau: number) => lin([[21.4, 1.0], [27.4, 1.35], [33, 1.5]], tau); // "a little harder every step"
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26); // 1 on the near half, 0 at the far tower
export const dropU = (tau: number) => (tau < DROP0 ? 0 : Math.min(1, ((tau - DROP0) / (DROP1 - DROP0)) ** 2));
export const DROP_H = 6.6;

export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * DROP_H * dropW(z);

// ---------------- places ----------------
/** Harold's soap-box crate on the cobbled quay at the bridge end (the town square); he stands on its top */
export const CRATE: V3 = [-9.6, D0, -35.2]; // clear of the bridge anchorage and backstays (x +-2.7)
export const CRATE_H = 0.5;
export const HAROLD: V3 = [CRATE[0], D0 + CRATE_H, CRATE[2]];
/** the professional microphone on its stand, at the front edge of the crate */
export const MIC: V3 = [CRATE[0] + 0.45, D0 + CRATE_H, CRATE[2] + 0.4];
export const MIC_H = 1.55; // card height; the grille centre sits ~1.29 m over the crate
export const NEPHEW: V3 = [-7.5, D0, -32.7];
/** the studio: a riverfront house front at x 14 (fronts at z -36.5), engineer in the door */
export const STUDIO: V3 = [14.2, D0, -36.0];
/** the party house front and Harold next door */
export const PARTY: V3 = [-27.0, D0, -36.5];
export const NEIGHBOUR: V3 = [-20.4, D0, -35.4];
/** the listening lineup along the quay */
export const LINEUP: V3[] = [5.0, 6.5, 8.0, 9.5, 11.0].map((x, i) => [x, D0, -34.5 + (i % 2) * 0.25] as V3);
/** the head diagram card above Harold in the explanation shots */
export const DIAGRAM: V3 = [CRATE[0] + 0.75, D0 + 3.55, -34.95];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "square" | "studio" | "party" | "lineup" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
const T0 = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 109, light: "day", crowd: "square", tau: T0 }, // hook: Harold mid-note
  { id: 2, a: 109, b: 269, light: "day", crowd: "square", tau: T0 }, // Meet Harold / deepest, richest voice
  { id: 3, a: 269, b: 366, light: "day", crowd: "square", tau: T0 }, // nephew records, plays it back
  { id: 4, a: 366, b: 476, light: "day", crowd: "square", tau: T0 }, // thin nasal voice, Harold shocked
  { id: 5, a: 476, b: 577, light: "day", crowd: "square", tau: T0 }, // better phone, same voice
  { id: 6, a: 577, b: 655, light: "day", crowd: "square", tau: T0 }, // professional microphone, same voice
  { id: 7, a: 655, b: 782, light: "day", crowd: "studio", tau: T0 }, // choir at the studio, engineer shrugs
  { id: 8, a: 782, b: 885, light: "day", crowd: "square", tau: T0 }, // plays it to the crowd: "Yep, that's you"
  { id: 9, a: 885, b: 952, light: "day", crowd: "square", tau: T0 }, // Luckily ... microphone
  { id: 10, a: 952, b: 1022, light: "day", crowd: "square", tau: T0 }, // Unluckily ...
  { id: 11, a: 1022, b: 1213, light: "golden", crowd: "square", tau: T0 }, // hear yourself twice: air + skull
  { id: 12, a: 1213, b: 1346, light: "golden", crowd: "party", tau: T0 }, // party through the wall
  { id: 13, a: 1346, b: 1469, light: "golden", crowd: "square", tau: T0 }, // free bass boost
  { id: 14, a: 1469, b: 1563, light: "golden", crowd: "square", tau: T0 }, // the microphone only hears the air
  { id: 15, a: 1563, b: 1645, light: "day", crowd: "square", tau: T0 }, // voice confrontation: the cringe
  { id: 16, a: 1645, b: 1777, light: "day", crowd: "lineup", tau: T0 }, // most can't recognise their own voice
  { id: 17, a: 1777, b: 1966, light: "day", crowd: "lineup", tau: T0 }, // ... but rate it more attractive
  { id: 18, a: 1966, b: TOTAL, light: "golden", crowd: "square", tau: T0 }, // Harold sings on; crane out
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 7: 8, 8: 8, 11: 8, 12: 8, 13: 8, 15: 8, 16: 8, 18: 8 };
export const FLASH_AT = 105;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** the bridge is scenery here: intact and still in every shot */
export const bridgeState = (_id: number, _t: number): BridgeState => ({ bounce: 0, drop: 0, snap: 0, collapsed: false });

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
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
const Fz = (id: number, f: number) => front(SHOTS[id - 1].tau(T(f)));
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put, for lenses next to towers / houses): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });


// kept for the shared world code (the bridge's anchorage bolt); never animated in this short
export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];
export const snapEnd = (_snap: number): V3 => [ANCHOR[0], ANCHOR[1], ANCHOR[2]];

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
const [HX, HY, HZ] = HAROLD;
const EYE = HY + 1.6; // Harold's eye height on the crate
// 1 hook: low MS of Harold mid-note on the crate -> CU on "real voice", roll on "is you"
const S1a = (f: number) => dolly([HX + 0.55, HY + 0.9, HZ + 3.6], [HX, EYE - 0.15, HZ], pushK(f, 0, 0.0025), { fov: 40 });
const S1b = (f: number) => dolly([HX + 0.3, EYE - 0.05, HZ + 2.3], [HX, EYE - 0.05, HZ], pushK(f, 60, 0.002, 0.006, 30), { fov: 36, roll: -0.04 });
// 2 town square wide from the bridge deck (the towers frame it) -> low heroic MS on "deepest, richest voice"
const S2a = (f: number) => dolly([-3.6, D0 + 4.0, -25.5], [HX + 0.6, D0 + 1.3, HZ + 0.8], pushK(f, 109, 0.0022), { fov: 46 });
const S2b = (f: number) => dolly([HX + 0.7, D0 + 0.9, HZ + 3.1], [HX, EYE - 0.1, HZ], pushK(f, 199, 0.002, 0.006, 35), { fov: 40, roll: 0.04 });
// 3 over the nephew's shoulder toward Harold -> reverse: nephew + phone facing the lens, the bridge behind
const S3a = (f: number) => dolly([NEPHEW[0] + 0.45, D0 + 1.2, NEPHEW[2] + 1.15], [HX + 0.35, EYE - 0.45, HZ], pushK(f, 269, 0.0025), { fov: 42 });
const S3b = (f: number) => dolly([NEPHEW[0] - 0.35, D0 + 1.1, NEPHEW[2] - 2.3], [NEPHEW[0] + 0.05, D0 + 0.95, NEPHEW[2]], pushK(f, 331, 0.002, 0.005, 30), { fov: 38 });
// 4 phone insert (the thin little voice comes out) -> Harold CU, shocked
const S4a = (f: number) => dolly([NEPHEW[0] - 0.12, D0 + 1.08, NEPHEW[2] - 1.5], [NEPHEW[0] - 0.14, D0 + 1.02, NEPHEW[2]], pushK(f, 366, 0.003), { fov: 40 }); // looking +z: screen right = -x
const S4b = (f: number) => dolly([HX - 0.25, EYE, HZ + 2.0], [HX, EYE - 0.05, HZ], pushK(f, 418, 0.0022, 0.006, 30), { fov: 36, roll: 0.035 });
// 5 Harold glares at a bigger borrowed phone -> punch on "Same voice"
const S5a = (f: number) => dolly([HX + 0.9, EYE - 0.2, HZ + 2.9], [HX + 0.1, EYE - 0.25, HZ], pushK(f, 476, 0.0025), { fov: 40 });
const S5b = (f: number) => dolly([HX + 0.4, EYE - 0.1, HZ + 1.9], [HX + 0.1, EYE - 0.15, HZ], pushK(f, 552, 0.002, 0.006, 24), { fov: 36, roll: -0.04 });
// 6 the professional microphone: low across the mic to Harold -> punch on "Same voice"
const S6a = (f: number) => dolly([HX + 0.9, D0 + 1.8, HZ + 3.3], [HX + 0.25, EYE - 0.35, HZ], pushK(f, 577, 0.0025), { fov: 40 });
const S6b = (f: number) => dolly([HX + 0.55, EYE - 0.2, HZ + 2.3], [HX + 0.2, EYE - 0.2, HZ], pushK(f, 630, 0.002, 0.006, 24), { fov: 36, roll: 0.04 });
// 7 the studio front: the whole choir crammed at the door -> MS engineer on "the engineer just shrugs"
const S7a = (f: number) => dolly([STUDIO[0] - 0.3, D0 + 2.4, -28.6], [STUDIO[0] - 0.3, D0 + 1.9, -35.6], pushK(f, 651, 0.002), { fov: 52 });
const S7b = (f: number) => dolly([STUDIO[0] + 0.4, D0 + 1.65, STUDIO[2] + 2.6], [STUDIO[0], D0 + 1.45, STUDIO[2]], pushK(f, 738, 0.002, 0.005, 30), { fov: 38 });
// 8 back on the square: Harold holds the phone up to the crowd (3/4 from the river side) -> crowd faces on "Yep, that's you"
const S8a = (f: number) => dolly([HX + 4.2, D0 + 2.6, -29.2], [HX + 0.4, D0 + 1.5, -33.9], pushK(f, 778, 0.0022), { fov: 46 });
const S8b = (f: number) => dolly([HX - 1.2, D0 + 1.75, HZ + 0.7], [HX - 2.5, D0 + 1.5, -32.6], pushK(f, 844, 0.002, 0.005, 26), { fov: 44, roll: -0.03 });
// 9-10 microphone insert ("Luckily"), then the same lens racks to Harold behind it ("Unluckily", roll)
const S9a = (f: number) => dolly([MIC[0] + 0.3, MIC[1] + 1.35, MIC[2] + 1.3], [MIC[0], MIC[1] + 1.3, MIC[2]], pushK(f, 881, 0.0025), { fov: 36 });
const S10a = (f: number) => dolly([MIC[0] + 0.35, MIC[1] + 1.55, MIC[2] + 1.9], [MIC[0] - 0.3, MIC[1] + 1.5, MIC[2] - 0.3], pushK(f, 948, 0.002), { fov: 38, roll: 0.04 });
// 11 / 13 golden: Harold low in frame, the head diagram over him
const S11a = (f: number) => dolly([HX + 0.6, D0 + 2.4, HZ + 5.4], [HX + 0.5, D0 + 2.75, HZ], pushK(f, 1018, 0.0018), { fov: 42 });
const S11b = (f: number) => dolly([DIAGRAM[0] + 0.3, DIAGRAM[1] - 0.2, DIAGRAM[2] + 3.3], [DIAGRAM[0], DIAGRAM[1] - 0.1, DIAGRAM[2]], pushK(f, 1150, 0.002, 0.005, 30), { fov: 38 });
const S13a = (f: number) => dolly([DIAGRAM[0] - 0.3, DIAGRAM[1] - 0.4, DIAGRAM[2] + 3.6], [DIAGRAM[0], DIAGRAM[1] - 0.3, DIAGRAM[2]], pushK(f, 1342, 0.0018), { fov: 40 });
const S13b = (f: number) => dolly([DIAGRAM[0] + 0.2, DIAGRAM[1] - 0.15, DIAGRAM[2] + 2.5], [DIAGRAM[0], DIAGRAM[1] - 0.05, DIAGRAM[2]], pushK(f, 1436, 0.002, 0.007, 24), { fov: 38, roll: -0.04 });
// 12 golden: the party house and Harold next door, ear to the wall
const S12a = (f: number) => dolly([-23.6, D0 + 3.0, -26.5], [-23.8, D0 + 3.4, -36.0], pushK(f, 1209, 0.002), { fov: 52 });
const S12b = (f: number) => dolly([-21.3, D0 + 1.9, -32.2], [NEIGHBOUR[0] - 0.4, D0 + 1.7, NEIGHBOUR[2]], pushK(f, 1302, 0.002, 0.005, 26), { fov: 42 });
// 14 golden mic insert: thin air waves in, the bass rings fall away on "gone"
const S14a = (f: number) => dolly([MIC[0] + 0.9, MIC[1] + 1.3, MIC[2] + 1.6], [MIC[0] - 0.2, MIC[1] + 1.3, MIC[2]], pushK(f, 1465, 0.0025), { fov: 40, roll: -0.03 });
// 15 the cringe: Harold CU with the phone held at arm's length
const S15a = (f: number) => dolly([HX + 0.2, EYE - 0.05, HZ + 2.1], [HX + 0.05, EYE - 0.1, HZ], pushK(f, 1559, 0.0025, 0.006, 30), { fov: 36 });
// 16-17 the lineup: wide -> along the row; punch on "more attractive"
const LX = (LINEUP[0][0] + LINEUP[4][0]) / 2;
const S16a = (f: number) => dolly([LX, D0 + 2.0, -28.9], [LX, D0 + 1.45, -34.4], pushK(f, 1641, 0.002), { fov: 48 });
const S16b = (f: number) => dolly([LX + 2.2, D0 + 1.75, -31.4], [LX - 0.6, D0 + 1.6, -34.5], pushK(f, 1700, 0.002), { fov: 42, roll: 0.03 });
const S17a = (f: number) => dolly([LX - 2.4, D0 + 1.6, -31.6], [LX + 0.4, D0 + 1.55, -34.5], pushK(f, 1773, 0.002), { fov: 42 });
const S17b = (f: number) => dolly([LX - 0.2, D0 + 1.85, -30.6], [LX, D0 + 1.7, -34.5], pushK(f, 1888, 0.002, 0.006, 32), { fov: 44, roll: -0.04 });
// 18 golden: Harold sings on, MS -> crane up and out over the square, the bridge and the river
const S18a = (f: number) => dolly([HX + 0.4, EYE - 0.1, HZ + 2.8], [HX, EYE - 0.1, HZ], pushK(f, 1962, 0.0022), { fov: 40 });
const CRANE: V3[] = [[HX + 3, D0 + 5, HZ + 7], [HX + 5.5, D0 + 8.5, -24.5], [HX + 1.5, D0 + 2.6, HZ + 0.5]]; // ends high over the square looking back at Harold: crowd, houses and bunting in frame
const S18b = (f: number): Shot => {
  const a = S18a(2010), s = glide((f - 2010) / 60), r = 1 - s, [C, B, L] = CRANE;
  return { pos: [0, 1, 2].map((i) => r * r * a.pos[i] + 2 * s * r * C[i] + s * s * B[i]) as V3,
    look: [0, 1, 2].map((i) => a.look[i] + (L[i] - a.look[i]) * s) as V3, fov: (a.fov ?? 40) + (46 - (a.fov ?? 40)) * s, roll: 0 };
};

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 60, dur: 30, s: S1b }], // glide centred on "real voice", roll on "is you"
  2: [{ f: 105, s: S2a }, { f: 199, cut: true, s: S2b }], // cut on "he's sure"
  3: [{ f: 269, s: S3a }, { f: 331, cut: true, s: S3b }], // cut on "plays it back"
  4: [{ f: 366, s: S4a }, { f: 418, cut: true, s: S4b }], // cut to Harold on "voice Harold"
  5: [{ f: 476, s: S5a }, { f: 552, cut: true, s: S5b }], // cut on "Same voice"
  6: [{ f: 577, s: S6a }, { f: 630, cut: true, s: S6b }],
  7: [{ f: 651, s: S7a }, { f: 738, cut: true, s: S7b }], // cut on "the engineer"
  8: [{ f: 778, s: S8a }, { f: 844, cut: true, s: S8b }], // cut on "Yep"
  9: [{ f: 881, s: S9a }, { f: 948, dur: 22, s: S10a }], // glide centred on "Unluckily", runs across the 9 -> 10 change
  11: [{ f: 1018, s: S11a }, { f: 1150, dur: 30, s: S11b }], // centred on "bones of your own skull"
  12: [{ f: 1209, s: S12a }, { f: 1302, cut: true, s: S12b }], // cut on "the bass"
  13: [{ f: 1342, s: S13a }, { f: 1436, cut: true, s: S13b }], // cut on "free bass boost"
  14: [{ f: 1465, s: S14a }],
  15: [{ f: 1559, s: S15a }],
  16: [{ f: 1641, s: S16a }, { f: 1700, dur: 30, s: S16b }],
  17: [{ f: 1773, s: S17a }, { f: 1888, dur: 28, s: S17b }], // centred on "rated themselves"
  18: [{ f: 1962, s: S18a }, { f: 2010, cut: true, s: S18b }],
};
CAMS[10] = CAMS[9];

/** impact kicks (sign flips every frame, decays in 7 f): the two "Same voice" punches, the bass boost */
const KICKS: [number, number][] = [[554 / FPS, 0.6], [632 / FPS, 0.6], [1446 / FPS, 0.8]];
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
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const hEyes = (): V3 => [HX, EYE, HZ];
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: hEyes }, // hook MS / CU
  { f: 109, cInf: 0 }, // square wide (establishing)
  { f: 199, cInf: 12, focus: hEyes }, // heroic MS
  { f: 269, cInf: 10, focus: () => [NEPHEW[0], D0 + 1.4, NEPHEW[2]] }, // over the nephew's shoulder
  { f: 331, cInf: 12, focus: () => [NEPHEW[0], D0 + 1.2, NEPHEW[2]] }, // nephew + phone
  { f: 366, cInf: 15 }, // phone insert (focus = look)
  { f: 418, cInf: 13, focus: hEyes }, // Harold CU
  { f: 476, cInf: 12, focus: hEyes },
  { f: 577, cInf: 11, focus: hEyes }, // over the mic
  { f: 655, cInf: 0 }, // studio wide
  { f: 738, cInf: 11 }, // engineer MS
  { f: 782, cInf: 0 }, // square 3/4
  { f: 844, cInf: 11 }, // crowd faces
  { f: 885, cInf: 15 }, // mic insert
  { f: 948, dur: 22, cInf: 13, focus: hEyes }, // rack to Harold
  { f: 1022, cInf: 6 }, // golden: diagram over Harold
  { f: 1150, dur: 30, cInf: 10 },
  { f: 1213, cInf: 5 }, // party house (golden, mild)
  { f: 1302, cInf: 10 },
  { f: 1346, cInf: 8 }, // diagram
  { f: 1469, cInf: 14 }, // mic insert golden
  { f: 1563, cInf: 13, focus: hEyes }, // cringe CU
  { f: 1645, cInf: 0 }, // lineup wide
  { f: 1700, dur: 30, cInf: 9 },
  { f: 1777, cInf: 9 },
  { f: 1966, cInf: 12, focus: hEyes }, // Harold sings on
  { f: 2010, dur: 40, cInf: 0 }, // crane out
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

/** near framing objects (Kenney GLBs; skipped when the model files are missing) */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
