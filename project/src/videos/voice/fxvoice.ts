// Effect drawings for "Why Your Recorded Voice Sounds Wrong" (flat ink cards, drawn with the shared Pen).
// No text anywhere: symbols only (notes, rings, "?", hearts).
import { Pen, INK, SKIN, fxNote } from "./toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const AIR = "#4f9fe3", BONE = "#ff8a3d", BONE_HI = "#ffd27a";

/** the recorded voice: a thin, wobbly little line ending in a small pale note (400 x 200); t = 0..1 phase */
export const fxSquiggle = (p: Pen, t: number) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 40; i++) { const x = 20 + i * 7; pts.push([x, 110 + 16 * Math.sin(i * 0.9 + t * 12) * (0.4 + i / 60)]); }
  p.stroke(pts, 12, INK); p.stroke(pts, 5, "#d9ccff");
  const g = p.g; g.save(); g.translate(300, 30); g.scale(0.42, 0.42); fxNote(new Pen(g), 0, "#d9ccff"); g.restore();
};

/** studio microphone on a floor stand (300 x 1000): base at the bottom edge */
export const fxMic = (p: Pen) => {
  p.ell(150, 965, 115, 26, "#3a3742", 9);
  p.line([[150, 950], [150, 300]], "#8d949c", 16);
  p.line([[150, 300], [150, 268]], "#5b5f68", 26);
  p.poly([[100, 175], [200, 175], [180, 285], [120, 285]], "#2d2b34", 9);
  p.ell(150, 165, 78, 82, "#c9ccd2", 10);
  p.clip([[72, 83], [228, 83], [228, 247], [72, 247]], () => {
    for (let y = 100; y < 250; y += 20) p.stroke([[60, y], [240, y]], 4, "#8d949c");
    for (let x = 85; x < 230; x += 20) p.stroke([[x, 80], [x, 250]], 4, "#8d949c");
  });
  p.ell(150, 165, 78, 82, null, 10);
  p.ell(122, 132, 18, 26, "#f4f6f8", 0, 0, 360, -25);
};

/** headphones (400 x 300), worn over a head card */
export const fxHeadphones = (p: Pen) => {
  p.arc(200, 190, 168, 160, 180, 360, 30, INK); p.arc(200, 190, 168, 160, 180, 360, 18, "#3d4f6e");
  for (const s of [-1, 1]) p.ell(200 + s * 170, 210, 38, 62, "#2c3a54", 10);
};

/** studio "on air" lamp (200 x 200): a red glass dome on a bracket, lit or dark */
export const fxLamp = (p: Pen, on: boolean) => {
  p.poly([[70, 150], [130, 150], [130, 185], [70, 185]], "#3a3742", 8);
  p.ell(100, 110, 74, 64, on ? "#ff3b30" : "#8a2a2a", 10, 180, 360);
  p.poly([[26, 110], [174, 110], [174, 150], [26, 150]], on ? "#ff3b30" : "#8a2a2a", 10);
  if (on) p.ell(78, 92, 18, 12, "#ffd0c8", 0, 0, 360, -20);
};

/** "?" (300 x 400) */
export const fxQuestion = (p: Pen) => {
  p.line([[80, 110], [95, 60], [150, 38], [210, 60], [222, 115], [185, 160], [150, 190], [150, 250]], "#ffffff", 38);
  p.ell(150, 335, 30, 30, "#ffffff", 9);
};

/** heart (300 x 300) */
export const fxHeart = (p: Pen) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    pts.push([150 + 7.6 * x, 140 - 7.6 * y]);
  }
  p.poly(pts, "#ff4f6d", 12);
  p.ell(105, 95, 22, 14, "#ffc1cc", 0, 0, 360, -35);
};

/** "..." speech bubble (360 x 260) */
export const fxDots = (p: Pen) => {
  p.ell(180, 110, 150, 90, "#ffffff", 11);
  p.poly([[110, 180], [80, 245], [160, 192]], "#ffffff", 0);
  p.stroke([[110, 182], [80, 245], [160, 194]], 11);
  for (const x of [120, 180, 240]) p.dot(x, 110, 17);
};

/** chatter bubble with scribbled "words" (300 x 220); k = 0..1 size (they shrink away) */
export const fxChat = (p: Pen, seed: number) => {
  p.ell(150, 95, 130, 78, "#ffffff", 10);
  p.poly([[100, 160], [70, 212], [140, 168]], "#ffffff", 0);
  p.stroke([[100, 162], [70, 212], [140, 170]], 10);
  for (let r = 0; r < 3; r++) {
    const pts: P2[] = [];
    const w = 150 - r * 25 - (seed % 3) * 10;
    for (let i = 0; i <= 14; i++) pts.push([150 - w / 2 + (w * i) / 14, 62 + r * 30 + 7 * Math.sin(i * 1.7 + seed + r)]);
    p.stroke(pts, 7, "#6b6478");
  }
};

/** bass rings (600 x 600, billboard): thick warm rings spreading out; t = 0..1 phase, n rings */
export const fxBass = (p: Pen, t: number, n = 3) => {
  for (let k = 0; k < n; k++) {
    const u = (t + k / n) % 1, r = 40 + 250 * u, w = 30 * (1 - u) + 6;
    if (w < 2) continue;
    p.arc(300, 300, r, r, 0, 360, w + 8, INK);
    p.arc(300, 300, r, r, 0, 360, w, k % 2 ? BONE : BONE_HI);
  }
};

/** thin air waves ")))" travelling right (400 x 400); t = 0..1 phase */
export const fxAir = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) {
    const u = (t + k / 3) % 1, r = 60 + 260 * u;
    p.arc(40, 200, r, r * 0.9, -38, 38, 14, INK);
    p.arc(40, 200, r, r * 0.9, -38, 38, 7, AIR);
  }
};

/** a point along a polyline, by length fraction */
const along = (pts: P2[], k: number): P2[] => {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const want = L[L.length - 1] * Math.max(0, Math.min(1, k)), out: P2[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (L[i] <= want) { out.push(pts[i]); continue; }
    const u = (want - L[i - 1]) / (L[i] - L[i - 1] || 1);
    out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]);
    break;
  }
  return out;
};
const bez = (a: P2, c1: P2, c2: P2, b: P2, n = 40): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n, r = 1 - s;
    return [r * r * r * a[0] + 3 * r * r * s * c1[0] + 3 * r * s * s * c2[0] + s * s * s * b[0], r * r * r * a[1] + 3 * r * r * s * c1[1] + 3 * r * s * s * c2[1] + s * s * s * b[1]];
  });

/** The explainer card (1000 x 1000): a cartoon head in profile (facing right) with the skull showing through.
 *  air = 0..1 reveal of the outside path (mouth -> round the cheek -> into the ear, blue),
 *  bone = 0..1 reveal of the inside path (jaw -> through the skull -> inner ear, orange rings),
 *  boost = 0..1 makes the inside rings big and bright, t = ring phase. */
export const fxDiagram = (p: Pen, air: number, bone: number, boost: number, t: number) => {
  // backing disc so the diagram reads against any background
  p.ell(500, 500, 470, 470, "#fff6e4", 14);
  // head
  const head: P2[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2, rx = 270 + 30 * Math.max(0, Math.cos(a)), ry = 315;
    head.push([470 + rx * Math.cos(a), 450 + ry * Math.sin(a) * (Math.sin(a) > 0 ? 1.02 : 1)]);
  }
  p.poly(head, SKIN, 12);
  // nose + mouth (open, singing)
  p.poly([[735, 400], [800, 470], [740, 488]], SKIN, 10);
  p.ell(712, 590, 34, 40, "#5a1e28", 10);
  p.ell(640, 360, 16, 22, INK, 0);
  // skull showing through: cranium + jaw, bone white
  p.clip(head, () => {
    p.ell(450, 380, 215, 200, "#f6efe0", 9);
    p.poly([[300, 470], [610, 470], [660, 560], [640, 650], [520, 700], [360, 650], [310, 560]], "#f6efe0", 9);
    p.ell(560, 440, 48, 40, "#e9dcc6", 6);
  });
  // ear + cochlea
  p.ell(285, 470, 52, 80, SKIN, 10);
  p.arc(290, 470, 26, 46, 100, 300, 9, INK);
  const coch: P2[] = [];
  for (let i = 0; i <= 50; i++) { const a = i * 0.32, r = 34 - i * 0.55; coch.push([370 + r * Math.cos(a), 470 + r * Math.sin(a)]); }
  p.stroke(coch, 16, INK); p.stroke(coch, 8, "#e86e78");
  // inside path: rings from the jaw/throat through the bone to the cochlea
  if (bone > 0) {
    const big = 1 + 1.3 * boost;
    p.clip(head, () => {
      for (let k = 0; k < 4; k++) {
        const u = ((t + k / 4) % 1) * bone, r = (40 + 300 * u) * big, w = (26 * (1 - u) + 6) * (1 + boost);
        p.arc(640, 600, r, r, 0, 360, w + 8, INK);
        p.arc(640, 600, r, r, 0, 360, w, k % 2 ? BONE : BONE_HI);
      }
    });
    const path = along(bez([640, 600], [560, 560], [460, 520], [395, 478]), bone);
    p.line(path, BONE, 26 * (1 + 0.6 * boost));
  }
  // outside path: waves out of the mouth, a dashed arc round the face into the ear
  if (air > 0) {
    for (let k = 0; k < 3; k++) {
      const u = (t + k / 3) % 1, r = 50 + 150 * u;
      p.arc(740, 590, r, r, -40, 40, 16, INK); p.arc(740, 590, r, r, -40, 40, 8, AIR);
    }
    const route = bez([790, 650], [960, 900], [380, 1000], [270, 560], 60);
    const shown = along(route, air);
    const g = p.g; g.save(); g.setLineDash([34, 26]); g.lineDashOffset = -t * 120;
    p.stroke(shown, 26, INK); p.stroke(shown, 14, AIR); g.restore();
    if (air >= 1) { // arrow head into the ear
      const a = rad(-100);
      p.poly([[270, 545], [270 + 40 * Math.cos(a - 0.5), 545 - 40 * Math.sin(a - 0.5)], [270 + 40 * Math.cos(a + 0.5), 545 - 40 * Math.sin(a + 0.5)]], AIR, 8);
    }
  }
};
