// Drawings for "You Too": the brain crew (the almond guard, the seahorse librarian), the memory photo, the brain scans,
// the study photos, the thought bubble, the stamp mark, flames, the orange gush. No words anywhere: symbols only.
import { Pen, INK, SKIN, Expr, faceFront, sweat, bodyFront } from "./toon";
import { SEED, DEV_TEEN, WAITER_O } from "./looks";

type P2 = [number, number];
const TAU = Math.PI * 2;
const WHITE = "#fffdf6";

/** 4 thin ink fingers spreading from a hand point toward angle a */
const hand = (p: Pen, x: number, y: number, a: number, s: number, spread = 0.9) => {
  for (let i = 0; i < 4; i++) {
    const b = a + (i - 1.5) * 0.32 * spread;
    p.stroke([[x, y], [x + Math.cos(b) * 26 * s, y + Math.sin(b) * 26 * s]], 7 * s);
  }
  p.dot(x, y, 9 * s);
};
const limb = (p: Pen, a: P2, k: P2, b: P2, w: number) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10, s = 1 - t; pts.push([s * s * a[0] + 2 * s * t * k[0] + t * t * b[0], s * s * a[1] + 2 * s * t * k[1] + t * t * b[1]]); }
  p.stroke(pts, w);
};

// ======================================================================================================
// the almond guard (the amygdala): an almond with a face, a guard's cap and a badge (600 x 1000, soles at 975)
// ======================================================================================================
export type AlmondOpts = { expr: Expr; slam?: number; armsUp?: number; blink?: number; look?: number; sweat?: boolean; seed?: number };
export const drawAlmond = (p: Pen, o: AlmondOpts) => {
  const cx = 300, cy = 620, rx = 150, ry = 235;
  // legs + boots
  for (const s of [-1, 1]) {
    p.stroke([[cx + s * 42, cy + ry - 30], [cx + s * 50, 958]], 13);
    p.ell(cx + s * 62, 962, 30, 15, "#2a1d24", 5);
  }
  // body: an almond (pointed top, round bottom)
  const pts: P2[] = [];
  for (let i = 0; i < 72; i++) {
    const t = (i / 72) * TAU, top = Math.max(0, Math.cos(t));
    pts.push([cx + rx * Math.sin(t) * (1 - 0.42 * top * top), cy - ry * Math.cos(t) * (1 + 0.06 * top)]);
  }
  p.shadedFill(pts, "#d39a5c", "#a96d36", -2.1, rx);
  // ridges of the shell
  for (let i = 0; i < 9; i++) {
    const y = cy - ry * 0.65 + i * 46, w = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)) * 0.8;
    p.stroke([[cx - w, y + 6], [cx - w * 0.3, y], [cx + w * 0.4, y + 4]], 4, "rgba(122,72,30,0.55)");
  }
  p.brushRing(pts, 12, -0.6, o.seed ?? 3);
  // face
  faceFront(p, cx, cy - 20, 210, o.expr, 0, o.look ?? 0, o.blink ?? 0, true, "#d39a5c", undefined, false, false, o.seed ?? 3);
  if (o.sweat) { sweat(p, cx + 120, cy - 120, 18, 0.3); sweat(p, cx - 128, cy - 80, 14, -0.3); }
  // the guard's cap with a peak and a gold star badge
  const capY = cy - ry + 70;
  p.poly([[cx - 92, capY + 8], [cx - 78, capY - 52], [cx + 70, capY - 62], [cx + 96, capY + 2]], "#2c3d6e", 7);
  p.poly([[cx - 110, capY + 8], [cx + 116, capY + 2], [cx + 128, capY + 22], [cx - 104, capY + 26]], "#1d2a4c", 6);
  const star: P2[] = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 9 : 22; star.push([cx + Math.cos(a) * r, capY - 26 + Math.sin(a) * r]); }
  p.poly(star, "#f3b23a", 4);
  // arms: hanging, both up, or the right one slamming down onto the button (slam 0 = raised high .. 1 = down)
  const shL: P2 = [cx - rx * 0.88, cy + 10], shR: P2 = [cx + rx * 0.88, cy + 10];
  const up = o.armsUp ?? 0;
  if (o.slam !== undefined) {
    const k = o.slam, hy = cy - 210 + 330 * k, hx = cx - rx - 110 + 20 * k;
    limb(p, shL, [cx - rx - 80, cy - 40 + 80 * k], [hx, hy], 12); hand(p, hx, hy, k > 0.6 ? Math.PI - 1.4 : Math.PI + 1.2, 1.2);
    limb(p, shR, [cx + rx + 40, cy + 90], [cx + rx + 30, cy + 170], 12); hand(p, cx + rx + 30, cy + 170, 1.3, 1);
  } else {
    for (const s of [-1, 1]) {
      const sh = s < 0 ? shL : shR, hx = cx + s * (rx + 40 + 50 * up), hy = cy + 170 - 330 * up;
      limb(p, sh, [cx + s * (rx + 50), cy + 60 - 120 * up], [hx, hy], 12);
      hand(p, hx, hy, up > 0.3 ? -Math.PI / 2 + s * 0.4 : Math.PI / 2 + s * 0.2, 1.1, up > 0.3 ? 1.3 : 0.8);
    }
  }
};

// ======================================================================================================
// the seahorse librarian (the hippocampus): teal seahorse, round glasses, a stamp or a pencil (600 x 1000)
// ======================================================================================================
export type SeaOpts = { eye: "open" | "wide" | "happy" | "half"; blink?: number; tool?: "stamp" | "pencil" | "folder" | null; raise?: number; mouth?: "smile" | "o" | "flat"; look?: number };
export const drawSeahorse = (p: Pen, o: SeaOpts) => {
  const teal = "#46b9aa", tealD = "#2f8a80", belly = "#f2cf6a";
  // tail curl
  const tail: P2[] = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, a = 1.2 + t * 4.6, r = 120 * (1 - t) + 26; tail.push([310 + Math.cos(a) * r * 0.7 - 30 * (1 - t), 860 + Math.sin(a) * r * 0.55 - 160 * (1 - t)]); }
  p.stroke(tail, 70, INK); p.stroke(tail, 56, teal);
  // dorsal fin
  const fin: P2[] = [[175, 470], [110, 520], [100, 600], [130, 660], [190, 650]];
  p.poly(fin, "#8fe0d4", 6);
  for (let i = 0; i < 4; i++) p.stroke([[185, 500 + i * 40], [118 + i * 3, 540 + i * 32]], 4, "rgba(40,110,100,0.7)");
  // body
  const body: P2[] = [];
  for (let i = 0; i < 60; i++) { const t = (i / 60) * TAU; body.push([300 + 118 * Math.sin(t) + 18 * Math.sin(2 * t), 560 - 175 * Math.cos(t)]); }
  p.shadedFill(body, teal, tealD, -2.2, 140);
  const bel: P2[] = [];
  for (let i = 0; i < 40; i++) { const t = (i / 40) * TAU; bel.push([352 + 58 * Math.sin(t), 590 - 140 * Math.cos(t)]); }
  p.poly(bel, belly, 0);
  for (let i = 0; i < 7; i++) p.stroke([[318, 470 + i * 38], [398, 474 + i * 38]], 4, "rgba(170,120,40,0.6)");
  p.brushRing(body, 11, -0.6, 5);
  // head + snout
  const head: P2[] = [];
  for (let i = 0; i < 48; i++) { const t = (i / 48) * TAU; head.push([318 + 98 * Math.cos(t), 300 + 88 * Math.sin(t)]); }
  p.poly([[390, 278], [520, 300], [528, 338], [392, 344]], teal, 9);
  p.shadedFill(head, teal, tealD, -2.2, 110);
  p.brushRing(head, 11, -0.6, 7);
  p.ell(522, 318, 10, 18, "#2a1d24", 0); // the snout tip
  // a little crown of spines
  for (let i = 0; i < 4; i++) p.poly([[250 + i * 34, 222 + i * 2], [262 + i * 34, 180 + i * 4], [276 + i * 34, 226 + i * 2]], "#8fe0d4", 5);
  // eye (big), glasses, brow, mouth
  const ex = 336, ey = 292, lk = (o.look ?? 0) * 8, lid = o.blink ?? 0;
  if (o.eye === "happy") p.arc(ex, ey + 10, 30, 22, 200, 340, 9);
  else {
    const r = o.eye === "wide" ? 40 : 32;
    p.ell(ex, ey, r, r * 1.08, WHITE, 8);
    p.dot(ex + 6 + lk, ey + 4, o.eye === "wide" ? 11 : 14);
    const l = Math.max(lid, o.eye === "half" ? 0.5 : 0);
    if (l > 0) { p.clip([[ex - r - 4, ey - r - 8], [ex + r + 4, ey - r - 8], [ex + r + 4, ey - r + 2 * r * l], [ex - r - 4, ey - r + 2 * r * l]], () => p.ell(ex, ey, r + 1, r * 1.08 + 1, teal, 0)); p.stroke([[ex - r, ey - r + 2 * r * l], [ex + r, ey - r + 2 * r * l]], 8); }
  }
  p.ell(ex, ey, 52, 52, null, 7); p.stroke([[388, 286], [418, 290]], 7);
  p.stroke([[300, 226], [356, 232]], 13);
  const m = o.mouth ?? "flat";
  if (m === "smile") p.arc(470, 344, 22, 10, 20, 160, 6);
  else if (m === "o") p.ell(486, 350, 9, 11, "#5a1e28", 5);
  else p.stroke([[452, 352], [494, 350]], 6);
  // little arm holding the tool
  const k = o.raise ?? 0, hx = 450, hy = 560 - 170 * k;
  limb(p, [380, 520], [440, 560 - 60 * k], [hx, hy], 11);
  hand(p, hx, hy, -0.4, 0.9, 0.7);
  if (o.tool === "stamp") {
    p.poly([[hx - 14, hy - 60], [hx + 14, hy - 60], [hx + 12, hy + 6], [hx - 12, hy + 6]], "#b5864e", 5);
    p.ell(hx, hy - 66, 24, 16, "#b5864e", 5);
    p.poly([[hx - 42, hy + 6], [hx + 42, hy + 6], [hx + 38, hy + 34], [hx - 38, hy + 34]], "#d23b3b", 6);
  } else if (o.tool === "pencil") {
    p.band([[hx - 30, hy + 50], [hx + 30, hy - 50]], "#f3b23a", 14, 4);
    p.poly([[hx - 30, hy + 50], [hx - 38, hy + 66], [hx - 22, hy + 58]], "#f2d6a6", 3);
  } else if (o.tool === "folder") {
    p.poly([[hx - 90, hy - 70], [hx + 70, hy - 76], [hx + 76, hy + 40], [hx - 84, hy + 46]], "#f3d27a", 7);
    p.poly([[hx - 70, hy - 50], [hx + 50, hy - 54], [hx + 54, hy + 26], [hx - 66, hy + 30]], "#fbf6ea", 4);
  }
};

// ======================================================================================================
// the memory: a photo of the restaurant moment (800 x 600)
// ======================================================================================================
export type MemOpts = { bg?: number; food?: number; glitch?: number; tall?: number; dark?: number; tie?: string; zoom?: number; zx?: number; zy?: number; stamp?: number; glow?: number };
const doodleHead = (p: Pen, x: number, y: number, r: number, face: "grin" | "flat") => {
  p.ell(x, y, r, r * 1.02, SKIN, r * 0.12);
  if (face === "grin") {
    p.arc(x - r * 0.32, y - r * 0.05, r * 0.14, r * 0.1, 200, 340, r * 0.09); p.arc(x + r * 0.32, y - r * 0.05, r * 0.14, r * 0.1, 200, 340, r * 0.09);
    p.ell(x, y + r * 0.35, r * 0.42, r * 0.28, "#5a1e28", r * 0.08, 0, 180);
  } else {
    p.stroke([[x - r * 0.48, y - r * 0.1], [x - r * 0.18, y - r * 0.1]], r * 0.09); p.stroke([[x + r * 0.18, y - r * 0.1], [x + r * 0.48, y - r * 0.1]], r * 0.09);
    p.dot(x - r * 0.33, y - r * 0.02, r * 0.07); p.dot(x + r * 0.33, y - r * 0.02, r * 0.07);
    p.stroke([[x - r * 0.25, y + r * 0.5], [x + r * 0.25, y + r * 0.48]], r * 0.09);
  }
};
export const fxMemory = (p: Pen, o: MemOpts) => {
  const g = p.g, bg = o.bg ?? 1, food = o.food ?? 1, tall = o.tall ?? 0, dark = o.dark ?? 0;
  if (o.glow) { const gr = g.createRadialGradient(400, 300, 200, 400, 300, 420); gr.addColorStop(0, `rgba(255,236,190,${0.7 * o.glow})`); gr.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, 800, 600); }
  p.poly([[20, 16], [782, 22], [778, 586], [16, 580]], "#fbf8ef", 8); // the photo's white border
  g.save();
  g.beginPath(); g.rect(48, 44, 704, 450); g.clip();
  const z = o.zoom ?? 1;
  if (z !== 1) { g.translate(o.zx ?? 400, o.zy ?? 270); g.scale(z, z); g.translate(-(o.zx ?? 400), -(o.zy ?? 270)); }
  // the background: red wall + lamp (fades away into pale paper)
  g.fillStyle = "#efe8d8"; g.fillRect(0, 0, 800, 600);
  g.globalAlpha = bg;
  g.fillStyle = "#7a2a2c"; g.fillRect(0, 0, 800, 330);
  g.fillStyle = "#4a2a1a"; g.fillRect(0, 330, 800, 200);
  g.fillStyle = "#ffe2a0"; g.beginPath(); g.moveTo(370, 40); g.lineTo(430, 40); g.lineTo(460, 90); g.lineTo(340, 90); g.closePath(); g.fill();
  g.globalAlpha = 1;
  if (bg < 1) { // the fading background blows away as specks
    for (let i = 0; i < 40; i++) { const x = (i * 137) % 760 + 20, y = (i * 61) % 400 + 40; g.fillStyle = `rgba(122,42,44,${0.5 * bg * (1 - bg) * 4})`; g.fillRect(x + (1 - bg) * 60, y - (1 - bg) * 30, 10, 6); }
  }
  // the SAME character models as the 3D cards (looks.ts): teen Dev grinning with the thumbs-up wave, the deadpan waiter
  const model = (cx: number, sole: number, sc: number, draw: () => void) => { g.save(); g.translate(cx, sole); g.scale(sc, sc); g.translate(-300, -975); draw(); g.restore(); };
  model(220, 430, 0.6, () => bodyFront(p, DEV_TEEN, { mode: "sit", expr: "grin", wave: 0.75, facing: 1, seed: SEED.dev }));
  const s = 1 + tall * 0.35, wx = 560, base = 610; // the waiter grows taller with each re-save
  g.save(); g.translate(wx, base); g.scale(s, s); g.translate(-wx, -base);
  model(wx, base, 0.5, () => bodyFront(p, { ...WAITER_O, bowtie: o.tie ?? WAITER_O.bowtie }, { mode: "stand", expr: "neutral", facing: -1, look: -1, seed: SEED.waiter }));
  g.restore();
  // the table in front of them, with the plate of food
  g.globalAlpha = bg;
  p.ell(400, 470, 300, 60, "#f6f1e6", 6); p.poly([[100, 470], [700, 470], [700, 600], [100, 600]], "#f6f1e6", 0);
  g.globalAlpha = Math.min(bg, food) > 0.02 ? Math.min(1, food) : 0;
  p.ell(360, 452, 70, 18, "#ffffff", 4); p.ell(356, 444, 34, 12, "#e0873a", 3); p.ell(382, 446, 10, 6, "#6fae3a", 2);
  g.globalAlpha = 1;
  if (dark > 0) { g.fillStyle = `rgba(20,18,50,${0.55 * dark})`; g.fillRect(0, 0, 800, 600); }
  g.restore();
  // glitch: shifted slices and colour bars
  if (o.glitch) {
    const k = o.glitch;
    for (let i = 0; i < 7; i++) {
      const y = 50 + ((i * 97) % 430), h = 14 + (i % 3) * 10, dx = (i % 2 ? 1 : -1) * 40 * k;
      g.fillStyle = ["rgba(255,0,90,0.55)", "rgba(0,220,255,0.55)", "rgba(250,250,240,0.7)"][i % 3]; g.fillRect(Math.max(48, 48 + dx), y, 704 - Math.abs(dx), h * 0.5);
      g.fillStyle = "rgba(20,18,40,0.35)"; g.fillRect(Math.max(48, 48 - dx), y + h * 0.5, 704 - Math.abs(dx), h * 0.3);
    }
  }
  if (o.stamp) fxStampMark(p, o.stamp, 400, 250, 0.9);
};

/** the "save" stamp: a red ring with a star (scale pops in with k) at (x, y) */
export const fxStampMark = (p: Pen, k: number, x = 150, y = 150, sc = 1) => {
  const s = sc * (k < 1 ? 1.4 - 0.4 * k : 1), r = 110 * s;
  p.g.save(); p.g.globalAlpha = Math.min(1, k * 1.5);
  p.ell(x, y, r, r, null, 0);
  const ring: P2[] = [];
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU; ring.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  p.stroke(ring, 18 * s, "#d23b3b");
  const star: P2[] = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 26 * s : 64 * s; star.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  p.poly(star, "#d23b3b", 0);
  p.g.restore();
};

// ======================================================================================================
// the lab screen: two brain scans (1200 x 740). k1 = the left glow (rejection), k2 = the right glow (a stubbed toe)
// ======================================================================================================
const brainSide = (p: Pen, cx: number, cy: number, s: number, glow: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 60; i++) { const t = (i / 60) * TAU; pts.push([cx + 200 * s * Math.cos(t) * (1 + 0.08 * Math.sin(t)), cy + 140 * s * Math.sin(t) * (Math.sin(t) > 0 ? 0.85 : 1)]); }
  p.poly(pts, "#2a3a6a", 6);
  p.g.save(); p.g.globalAlpha = 0.7;
  for (let i = 0; i < 9; i++) { const y = cy - 100 * s + i * 24 * s; const w: P2[] = []; for (let x = -170; x <= 170; x += 10) w.push([cx + x * s, y + 8 * s * Math.sin(x / 18 + i)]); p.stroke(w, 4, "#5a78b8"); }
  p.g.restore();
  p.ell(cx + 120 * s, cy + 150 * s, 50 * s, 26 * s, "#2a3a6a", 6); // brain stem-ish
  if (glow > 0) {
    const g = p.g, x = cx + 10 * s, y = cy - 62 * s, r = 90 * s * (0.6 + 0.4 * glow);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,240,170,${glow})`); gr.addColorStop(0.45, `rgba(255,140,40,${0.9 * glow})`); gr.addColorStop(1, "rgba(255,80,20,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
};
export const fxScan = (p: Pen, k1: number, k2: number) => {
  p.poly([[0, 0], [1200, 0], [1200, 740], [0, 740]], "#0f1730", 0);
  for (const [i, k] of [[0, k1], [1, k2]] as const) {
    const cx = 300 + i * 600;
    p.poly([[cx - 270, 40], [cx + 270, 40], [cx + 270, 700], [cx - 270, 700]], "#16224a", 6);
    brainSide(p, cx, 270, 1, k);
  }
  // under the left scan: a group of three and one left out
  for (let j = 0; j < 3; j++) { const x = 200 + j * 60; p.ell(x, 540, 22, 22, SKIN, 5); p.stroke([[x, 562], [x, 640]], 10, "#9fb8ff"); }
  p.ell(420, 560, 22, 22, SKIN, 5); p.stroke([[420, 582], [420, 650]], 10, "#9fb8ff");
  p.arc(416, 572, 10, 6, 200, 340, 4);
  // under the right scan: a foot with a red star at the toe
  p.poly([[800, 600], [830, 520], [870, 520], [880, 600], [990, 610], [1000, 650], [800, 650]], SKIN, 6);
  const st: P2[] = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 14 : 36; st.push([1010 + Math.cos(a) * r, 600 + Math.sin(a) * r]); }
  p.poly(st, "#e2453c", 4);
};

// ======================================================================================================
// the study: a shocking day vs a normal day (1200 x 740). blur 0..1 on both; glow 0..1 on the shocking one
// ======================================================================================================
export const fxStudy = (p: Pen, blur: number, glow: number) => {
  const g = p.g;
  p.poly([[0, 0], [1200, 0], [1200, 740], [0, 740]], "#20304f", 0);
  for (const i of [0, 1]) {
    const cx = 300 + i * 600, cy = 360;
    if (i === 0 && glow > 0) { const gr = g.createRadialGradient(cx, cy, 120, cx, cy, 330); gr.addColorStop(0, `rgba(255,210,90,${glow})`); gr.addColorStop(1, "rgba(255,210,90,0)"); g.fillStyle = gr; g.fillRect(cx - 330, cy - 330, 660, 660); }
    p.poly([[cx - 230, cy - 250], [cx + 230, cy - 244], [cx + 226, cy + 250], [cx - 234, cy + 244]], "#fbf8ef", 8);
    g.save();
    g.beginPath(); g.rect(cx - 200, cy - 220, 400, 380); g.clip();
    g.filter = blur > 0 ? `blur(${(blur * 14).toFixed(1)}px)` : "none";
    if (i === 0) {
      g.fillStyle = "#3a3f6a"; g.fillRect(cx - 200, cy - 220, 400, 380);
      p.ell(cx - 50, cy - 110, 110, 60, "#8a90b0", 0); p.ell(cx + 60, cy - 120, 100, 56, "#9aa0c0", 0);
      p.poly([[cx + 10, cy - 70], [cx - 50, cy + 30], [cx - 5, cy + 30], [cx - 40, cy + 140], [cx + 60, cy - 10], [cx + 15, cy - 10], [cx + 45, cy - 70]], "#ffd34a", 7);
    } else {
      g.fillStyle = "#cfe6f2"; g.fillRect(cx - 200, cy - 220, 400, 380);
      p.poly([[cx - 140, cy + 10], [cx + 140, cy + 10], [cx + 130, cy + 50], [cx - 130, cy + 50]], "#e8c27a", 6);
      p.poly([[cx - 150, cy - 10], [cx + 150, cy - 10], [cx + 140, cy + 14], [cx - 140, cy + 14]], "#6fae3a", 4);
      p.poly([[cx - 145, cy - 30], [cx + 145, cy - 30], [cx + 150, cy - 8], [cx - 150, cy - 8]], "#e2453c", 4);
      p.poly([[cx - 140, cy - 80], [cx + 140, cy - 80], [cx + 130, cy - 30], [cx - 130, cy - 30]], "#e8c27a", 6);
    }
    g.filter = "none";
    g.restore();
    // a "certainty" meter under each photo: the shocking one stays full, the normal one drops with the blur
    const full = i === 0 ? 1 : 1 - 0.75 * blur;
    p.poly([[cx - 160, cy + 196], [cx + 160, cy + 196], [cx + 160, cy + 226], [cx - 160, cy + 226]], "#2a2833", 5);
    p.poly([[cx - 156, cy + 200], [cx - 156 + 312 * full, cy + 200], [cx - 156 + 312 * full, cy + 222], [cx - 156, cy + 222]], i === 0 ? "#f3b23a" : "#7fbf4a", 0);
  }
};

/** thought bubble full of staring eyes (500 x 400), k = pop 0..1 */
export const fxBubble = (p: Pen, k: number) => {
  for (const [x, y, r] of [[70, 370, 14], [110, 330, 22]] as const) p.ell(x, y, r * k, r * k, WHITE, 6);
  const c: P2[] = [];
  for (let i = 0; i < 60; i++) { const t = (i / 60) * TAU, w = 1 + 0.08 * Math.sin(t * 9); c.push([270 + 210 * k * Math.cos(t) * w, 170 + 140 * k * Math.sin(t) * w]); }
  p.poly(c, WHITE, 8);
  if (k < 0.8) return;
  for (let i = 0; i < 5; i++) {
    const x = 150 + (i % 3) * 120 + (i > 2 ? 60 : 0), y = 120 + (i > 2 ? 110 : 0);
    for (const s of [-1, 1]) { p.ell(x + s * 22, y, 18, 22, WHITE, 5); p.dot(x + s * 22 + 6, y + 6, 9); }
  }
};

/** a flame (300 x 450), ph = flicker phase */
export const fxFlame = (p: Pen, ph: number) => {
  const layer = (w: number, h: number, col: string, ol: number, o: number) => {
    const pts: P2[] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, a = t * TAU;
      const x = 150 + Math.sin(a) * w * (1 - 0.65 * Math.max(0, -Math.cos(a))) + 10 * Math.sin(ph * 6 + t * 9 + o) * (1 - t * 0);
      const y = 420 - h * (0.5 - 0.5 * Math.cos(a)) * (1 + 0.08 * Math.sin(ph * 5 + o));
      pts.push([x, y]);
    }
    p.poly(pts, col, ol);
  };
  layer(110, 380, "#ff6a2a", 8, 0); layer(80, 290, "#ffa23a", 0, 1.3); layer(46, 190, "#ffe27a", 0, 2.1);
};

/** orange droplets gushing from a spout (300 x 300), t 0..1 */
export const fxGush = (p: Pen, t: number) => {
  for (let i = 0; i < 9; i++) {
    const u = (t * 2 + i / 9) % 1, x = 60 + i * 6 + 180 * u, y = 40 + 230 * u * u;
    p.ell(x, y, 16 - 6 * u, 20 - 6 * u, "#ff9a2e", 4);
  }
};

/** blush marks (300 x 120): two pink ovals with hatch lines */
export const fxBlush = (p: Pen) => {
  for (const x of [60, 240]) {
    p.ell(x, 60, 46, 26, "#ff8aa0", 0);
    for (let i = -1; i <= 1; i++) p.stroke([[x - 14 + i * 16, 74], [x + 2 + i * 16, 44]], 5, "#d2405e");
  }
};

/** a soft warm glow (256 x 256, soft card) */
export const fxGlow = (p: Pen, col = "255,226,160") => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(${col},0.75)`); gr.addColorStop(0.5, `rgba(${col},0.3)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
