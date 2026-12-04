// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
  cardGain?: number; // character card brightness (cardshade uGain); night cards sit darker
};
export type LightName = "day" | "golden" | "night" | "dawn" | "lab" | "room" | "obs" | "rain";
const DAY: LightPreset = {
    az: 75, el: 48,
    lit: [1.66, 1.5, 1.24], shade: [0.34, 0.29, 0.3], lift: [0.02, 0.02, 0.04], lambert: 0.35, sideK: 0.84, term: 0.2, // ref2: warm key, neutral-warm shade
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
};
export const LIGHTS: Record<LightName, LightPreset> = {
  // moonlit blue night: cool key from the moon, deep navy shade, darker character cards
  night: {
    ...DAY, az: 40, el: 32,
    lit: [0.5, 0.62, 1.0], shade: [0.1, 0.11, 0.22], lift: [0.03, 0.035, 0.08], term: 0.25,
    charTint: [0.72, 0.82, 1.0], charShade: 0.78, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.78, 0.8, 0.98],
    top: "#0a1230", hor: "#2c3d6e", fog: "#1d2a50", fogNear: 30, fogFar: 260, sunDisc: "#eef3ff",
    sunCol: "#bcd0ff", sunI: 2.0, sky: "#30406a", ground: "#141a2c", hemiI: 0.3, cardGain: 0.62,
  },
  // the body clock "raising the lights": warm amber key in the bedroom before four
  dawn: {
    ...DAY, az: 55, el: 30,
    lit: [1.5, 1.05, 0.66], shade: [0.26, 0.2, 0.32], lift: [0.06, 0.04, 0.09], term: 0.22,
    charTint: [1.0, 0.86, 0.72], charShade: 0.86, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.82, 0.95],
    top: "#3a3f7a", hor: "#f0a070", fog: "#c88a80", sunCol: "#ffc890", sky: "#e0b0a0", ground: "#6a4a50", cardGain: 0.95,
  },
  // the 1999 sleep lab: cool, even ceiling light
  lab: {
    ...DAY, az: 25, el: 58,
    lit: [1.45, 1.5, 1.48], shade: [0.38, 0.4, 0.47], lift: [0.05, 0.06, 0.1],
    charTint: [0.97, 1.0, 1.0], sideTint: [0.9, 0.92, 0.97], cardGain: 1.0,
  },
  // the knocker-upper's room at four in the afternoon: bright, warm sun through the window
  // the Love Lab apartment by day: warm window key, a warm bounced fill (white walls in a sunny room never go lavender)
  room: {
    ...DAY, az: 62, el: 34,
    lit: [1.5, 1.4, 1.2], shade: [0.66, 0.6, 0.56], lift: [0.03, 0.025, 0.02], lambert: 0.4, term: 0.25,
    charTint: [1.0, 0.95, 0.88], charShade: 0.9, sideTint: [0.96, 0.92, 0.9],
  },
  day: DAY,
  // the observation room: the same warm apartment light through the glass, the dark room made by its own paint;
  // the observer's card sits a little darker and cooler (he is in the dark)
  obs: {
    ...DAY, az: 150, el: 40,
    lit: [1.5, 1.36, 1.12], shade: [0.26, 0.25, 0.32], lift: [0.02, 0.025, 0.05],
    charTint: [0.8, 0.86, 1.0], charShade: 0.82, sideTint: [0.85, 0.88, 1.0], cardGain: 0.8,
  },
  // after the split: overcast rain, soft cool key, lifted cool shade
  rain: {
    ...DAY, az: 60, el: 50,
    lit: [1.08, 1.16, 1.3], shade: [0.36, 0.4, 0.5], lift: [0.04, 0.05, 0.08], lambert: 0.25, term: 0.3,
    charTint: [0.86, 0.92, 1.0], charShade: 0.86, sideTint: [0.88, 0.92, 1.0], cardGain: 0.9,
    top: "#6c7a8e", hor: "#aab4c0", fog: "#9aa6b4", fogNear: 20, fogFar: 200, sunCol: "#dfe8f4", sky: "#b8c4d4", ground: "#5a6270",
  },
  golden: {
    az: 6, el: 7,
    lit: [1.7, 1.08, 0.62], shade: [0.46, 0.36, 0.4], lift: [0.05, 0.035, 0.04], lambert: 0.35, sideK: 0.82, term: 0.12, // (used indoors only: the apartment at sunset)
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
};

/** world-only look per light (sky stops by elevation in degrees, river colours, cloud palette). All colours are
 *  ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;                                                 // shade.ts uBounce: albedo x bounce on shaded faces turned to the lens
  sat: number;                                                // shade.ts uSat: world albedo saturation (1 = as painted)
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK = {
  day: {
    // depth.md 2.2: horizon #9fb6e6 just above the skyline, upper sky #5e93d9 at ~20 deg (grade: frame top #5997e2)
    sky: { c: ["#a9d2ff", "#74b4fb", "#3f95f5", "#2381f2", "#1a6fe6"], e: [0, 3, 8, 16, 40] }, // ref2 noon sky #1a7cf2
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.25,
  },
  golden: {
    // sunset, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  night: {
    sky: { c: ["#2c3d6e", "#22325f", "#18264e", "#111c40", "#0a1230"], e: [0, 4, 10, 20, 45] },
    water: { near: "#1e3a6e", mid: "#1e3a6e", far: "#1e3a6e", crest: "#3a5a90", trough: "#10203f", glint: "#c0d0ff", shade: [0.4, 0.45, 0.7] },
    cloud: { lit: "#5a6a9a", mid: "#3e4c7c", shade: "#2a3560" },
    bounce: [0, 0, 0],
    sat: 1.0,
  },
  dawn: {
    sky: { c: ["#f0a070", "#d88a7c", "#a07090", "#5a5088", "#3a3f7a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.03, 0.015, 0.0],
    sat: 1.08,
  },
} as Record<LightName, WorldLook>;
LOOK.lab = LOOK.day;
LOOK.obs = LOOK.day;
LOOK.rain = {
  sky: { c: ["#b4bcc6", "#a2acb8", "#8c97a6", "#7a8698", "#6a7588"], e: [0, 4, 10, 20, 40] },
  water: LOOK.day.water,
  cloud: { lit: "#c9cfd8", mid: "#aab2be", shade: "#8a93a2" },
  bounce: [0, 0, 0],
  sat: 0.9,
};
LOOK.room = LOOK.day;
