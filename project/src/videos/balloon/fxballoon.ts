// Effect drawings for "Paper Balloons Over America" (flat ink cards drawn with the shared Pen). No words anywhere.
import { Pen, INK } from "./toon";

type P2 = [number, number];
const TAU = Math.PI * 2;

/** on the Pacific map (900 x 560, laid flat): a plane flies a dotted arc out of Japan and falls short with an X (k = 0..1) */
export const fxRange = (p: Pen, k: number) => {
  const a: P2 = [150, 300], c: P2 = [470, 120], b: P2 = [520, 300];
  const pts: P2[] = [];
  const n = Math.round(30 * Math.min(1, k * 1.3));
  for (let i = 0; i <= n; i++) { const t = (i / 30) * 0.62, s = 1 - t; pts.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
  for (let i = 0; i + 1 < pts.length; i += 2) p.stroke([pts[i], pts[i + 1]], 12, "#fffaf0");
  if (pts.length > 1) {
    const [x, y] = pts[pts.length - 1];
    // a tiny plane silhouette
    p.poly([[x - 26, y], [x + 26, y - 4], [x + 30, y + 2], [x - 26, y + 6]], "#2c3d6e", 4);
    p.poly([[x - 4, y - 22], [x + 8, y - 22], [x + 6, y + 26], [x - 6, y + 26]], "#2c3d6e", 4);
  }
  if (k > 0.85) {
    const s = Math.min(1, (k - 0.85) / 0.1), [x, y] = pts[pts.length - 1];
    p.stroke([[x + 40 - 30 * s, y + 40 - 30 * s], [x + 40 + 30 * s, y + 40 + 30 * s]], 16, "#e2453c");
    p.stroke([[x + 40 + 30 * s, y + 40 - 30 * s], [x + 40 - 30 * s, y + 40 + 30 * s]], 16, "#e2453c");
  }
  // the far coast with a target ring it never reaches
  p.ell(790, 230, 40, 40, null, 8);
  p.ell(790, 230, 12, 12, "#e2453c", 4);
};

/** the microscope view (800 x 800): a round field of sand grains with tiny shells and diatoms (zoom 0..1 grows them) */
export const fxScope = (p: Pen, z: number) => {
  p.ell(400, 400, 390, 390, "#1a1a20", 0);
  p.ell(400, 400, 360, 360, "#f2e6c4", 10);
  const s = 0.8 + 0.4 * z;
  const R = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 46; i++) {
    const x = 400 + (R(i, 1) - 0.5) * 620 * s, y = 400 + (R(i, 2) - 0.5) * 620 * s;
    if (Math.hypot(x - 400, y - 400) > 330) continue;
    const r = (14 + R(i, 3) * 22) * s, pts: P2[] = [];
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + R(i, 4); pts.push([x + Math.cos(a) * r * (0.75 + 0.3 * R(i, k + 5)), y + Math.sin(a) * r * (0.75 + 0.3 * R(i, k + 9))]); }
    p.poly(pts, ["#d8b878", "#c9a060", "#e4cf9c", "#b88a50", "#9a8a7a"][i % 5], 4);
  }
  // a spiral shell, a round diatom, a pennate diatom: the clues
  const sx = 330, sy = 360, sp: P2[] = [];
  for (let t = 0; t < 12; t += 0.3) sp.push([sx + Math.cos(t) * t * 5 * s, sy + Math.sin(t) * t * 5 * s]);
  p.ell(sx, sy, 64 * s, 64 * s, "#f6e6d2", 5); p.stroke(sp, 6, "#a2704a");
  p.ell(500, 470, 46 * s, 46 * s, "#bfe6c8", 5);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.stroke([[500, 470], [500 + Math.cos(a) * 42 * s, 470 + Math.sin(a) * 42 * s]], 3, "#5a9a6a"); }
  p.ell(470, 290, 70 * s, 18 * s, "#d6efe0", 5, 0, 360, -20);
  for (let i = -4; i <= 4; i++) p.stroke([[470 + i * 14 * s, 280], [470 + i * 14 * s, 300]], 3, "#5a9a6a");
  // the eyepiece rim
  p.ell(400, 400, 372, 372, null, 26);
};

/** the sand traced home (900 x 900): a coast of Japan, a dotted trail from the sample jar, a pin popping on the beach */
export const fxSandMap = (p: Pen, k: number, pin: number) => {
  p.poly([[0, 0], [900, 0], [900, 900], [0, 900]], "#4f86b8", 10);
  p.poly([[380, 0], [560, 0], [600, 140], [560, 320], [600, 480], [520, 700], [430, 900], [330, 900], [380, 700], [420, 520], [380, 360], [420, 180]], "#d9c58f", 8);
  p.poly([[640, 520], [700, 560], [690, 640], [640, 620]], "#d9c58f", 6);
  // the sample jar bottom-right, the trail curling to the east coast beach
  p.poly([[700, 760], [800, 760], [800, 860], [700, 860]], "#cfe3f2", 6);
  p.poly([[706, 810], [794, 810], [794, 854], [706, 854]], "#c9a874", 0);
  const a: P2 = [750, 760], c: P2 = [760, 520], b: P2 = [590, 470];
  const n = Math.round(24 * k);
  for (let i = 0; i < n; i += 2) {
    const t0 = i / 24, t1 = (i + 1) / 24, P = (t: number): P2 => { const s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]; };
    p.stroke([P(t0), P(t1)], 12, "#fffaf0");
  }
  if (pin > 0) {
    const [x, y] = b, s = pin;
    p.ell(x, y - 54 * s, 30 * s, 30 * s, "#e2453c", 7);
    p.stroke([[x, y - 26 * s], [x, y]], 7);
    p.ell(x, y - 58 * s, 10 * s, 10 * s, "#fffaf0", 0);
  }
};

/** an empty speech bubble with "..." (the silent radio), 300 x 220 */
export const fxDots = (p: Pen, k: number) => {
  p.ell(150, 100, 130, 82, "#fffdf6", 9);
  p.poly([[90, 160], [60, 212], [130, 172]], "#fffdf6", 0);
  for (let i = 0; i < 3; i++) if (k > i / 3) p.ell(95 + i * 55, 100, 14, 14, INK, 0);
};

/** "no": a red ring with a slash over an icon (0 newspaper, 1 camera, 2 alarm face), 400 x 400 */
export const fxNo = (p: Pen, icon: number, k: number) => {
  if (icon === 0) { p.poly([[110, 120], [290, 130], [290, 290], [110, 280]], "#f4efe2", 8); for (let i = 0; i < 5; i++) p.stroke([[130, 160 + i * 25], [270, 165 + i * 25]], 7, "#8a8f9a"); }
  else if (icon === 1) { p.poly([[100, 150], [300, 150], [300, 280], [100, 280]], "#2a2833", 8); p.ell(200, 215, 48, 48, "#9fd4ff", 8); p.poly([[250, 120], [290, 120], [290, 150], [250, 150]], "#2a2833", 6); }
  else { p.ell(200, 210, 90, 90, "#ffd36b", 8); p.ell(170, 190, 14, 18, INK, 0); p.ell(230, 190, 14, 18, INK, 0); p.ell(200, 250, 26, 30, "#5a1e28", 6); }
  const r = 170;
  p.ell(200, 200, r, r, null, 0);
  const g: P2[] = []; for (let i = 0; i <= 48 * k; i++) { const a = -Math.PI / 2 + (i / 48) * TAU; g.push([200 + Math.cos(a) * r, 200 + Math.sin(a) * r]); }
  if (g.length > 1) p.stroke(g, 26, "#e2453c");
  if (k > 0.7) p.stroke([[200 - 120, 200 - 120], [200 - 120 + 240 * Math.min(1, (k - 0.7) / 0.3), 200 - 120 + 240 * Math.min(1, (k - 0.7) / 0.3)]], 26, "#e2453c");
};
