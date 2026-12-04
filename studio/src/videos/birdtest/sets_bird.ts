// The places of "The Bird Test", each built for this film:
//  * the Love Lab apartment, a cosy bed-and-breakfast: honey-oak floor, a kilim rug, sage sprig wallpaper over white
//    wainscot, a teal velvet sofa with mustard and terracotta cushions, a walnut coffee table (mugs, a paper, tulips),
//    a bookcase, a sage kitchenette with a butcher-block top and a red kettle, potted plants, a brass floor lamp,
//    framed botanical prints, and the giveaways: ceiling cameras with red tally lights, a boom mic, the one-way mirror
//  * the garden behind the big north window: lawn, a cedar fence, pink rhododendrons, blue hydrangeas, Douglas firs,
//    and the bird feeder on its post (the goldfinch's stage); the house front is cedar shingle with white trim
//  * the observation room behind the mirror: navy walls and acoustic foam, the desk of CRT monitors, VHS decks,
//    a physiology chart recorder, shelves of tapes
//  * the University of Washington quad: Collegiate Gothic red brick and cast stone, Yoshino cherries in bloom,
//    lawns and paths, Mt Rainier at the end of the vista
//  * after the split: two small rooms side by side (a dividing wall, the front open like a doll's house), rain on
//    both windows
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, Kit, prop } from "./build";
import { ctex, rep, grassHD } from "./paint";
import { NOINK } from "./ink";
import { D0, APT, WIN, MIRROR, SOFA, TABLE, FEEDER, FEEDER_TOP, OBS, CRTS, CRT_W, CRT_H, QUAD, SPLIT } from "./story";

const M4 = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const MS = (x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(sx, sy, sz));
const glow = (key: string, c: string, k: number) => lam(key, () => ({ color: "#000000", emissive: new THREE.Color(c).multiplyScalar(k) }));
const unlit = (map: THREE.Texture, k = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k), fog: false });
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const tex = (key: string, map: THREE.Texture) => lam(key, () => ({ map }));
const box = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), m);
const CYL = (r0: number, r1: number, h: number, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const SPH = new THREE.SphereGeometry(1, 18, 12);
/** a vertical wall quad from (ax, az) to (cx, cz), y0..y1 above the floor; its face looks to the left of a -> c */
const wq = (b: Batch, m: THREE.Material, ax: number, az: number, cx: number, cz: number, y0: number, y1: number, tile = 0) => {
  const len = Math.hypot(cx - ax, cz - az);
  b.add(quad(V(ax, D0 + y0, az), V(cx, D0 + y0, cz), V(cx, D0 + y1, cz), V(ax, D0 + y1, az), tile ? len / tile : 1, tile ? (y1 - y0) / tile : 1), m);
};

// ======================================================================================================
// painted textures
// ======================================================================================================
const noise = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, a: number, s = 3) => {
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${a * r()})` : `rgba(40,25,20,${a * r()})`; g.fillRect(r() * w, r() * h, s * (0.5 + r()), s * (0.5 + r())); }
};
/** honey-oak floor boards, 14 cm wide, staggered ends, grain and knots */
const oakTex = () => ctex("oakFloor", 1024, 1024, (g, r) => {
  const bw = 1024 / 9;
  for (let i = 0; i < 9; i++) {
    let y = -r() * 400;
    while (y < 1024) {
      const L = 380 + r() * 420, v = r();
      const c = new THREE.Color().setHSL(0.085 + v * 0.015, 0.55 + v * 0.1, 0.5 + v * 0.1);
      g.fillStyle = "#" + c.getHexString(); g.fillRect(i * bw, y, bw, L);
      g.strokeStyle = "rgba(110,60,25,0.25)"; g.lineWidth = 1.5;
      for (let k = 0; k < 7; k++) { const x = i * bw + 6 + r() * (bw - 12); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + L * 0.3, x - 6, y + L * 0.6, x + 3, y + L); g.stroke(); }
      if (r() < 0.25) { g.fillStyle = "rgba(90,45,20,0.45)"; g.beginPath(); g.ellipse(i * bw + bw * (0.3 + r() * 0.4), y + L * r(), 5, 9, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "rgba(60,30,15,0.7)"; g.fillRect(i * bw, y, bw, 3);
      y += L;
    }
    g.fillStyle = "rgba(60,30,15,0.7)"; g.fillRect(i * bw, 0, 3, 1024);
  }
  noise(g, r, 1024, 1024, 2500, 0.06);
});
/** sage wallpaper with cream leaf sprigs */
const sprigTex = () => ctex("sprigPaper", 512, 512, (g, r) => {
  g.fillStyle = "#9fb896"; g.fillRect(0, 0, 512, 512);
  noise(g, r, 512, 512, 1500, 0.05, 2);
  for (let row = 0; row < 6; row++) for (let i = 0; i < 6; i++) {
    const x = i * 85.3 + (row % 2) * 42.6, y = row * 85.3 + 20;
    g.save(); g.translate(x, y); g.rotate((row % 2 ? -1 : 1) * 0.3);
    g.strokeStyle = "#f2ead6"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, 18, 0, 36); g.stroke();
    for (let k = 0; k < 4; k++) { const yy = 6 + k * 8, s = k % 2 ? 1 : -1; g.fillStyle = k === 3 ? "#e8a06a" : "#f2ead6"; g.beginPath(); g.ellipse(s * 7, yy, 6, 3, s * 0.6, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
});
/** a kilim: terracotta field, teal and mustard lozenges, cream borders */
const kilimTex = () => ctex("kilim", 1024, 640, (g, r) => {
  g.fillStyle = "#b8543a"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#f0e2c4"; g.fillRect(24, 24, 976, 592); g.fillStyle = "#b8543a"; g.fillRect(44, 44, 936, 552);
  for (let x = 30; x < 1000; x += 40) { g.fillStyle = x % 80 ? "#2f7a78" : "#e2a63a"; g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 10, 24); g.lineTo(x + 20, 34); g.lineTo(x + 10, 44); g.fill(); g.beginPath(); g.moveTo(x, 606); g.lineTo(x + 10, 596); g.lineTo(x + 20, 606); g.lineTo(x + 10, 616); g.fill(); }
  for (let i = 0; i < 4; i++) {
    const cx = 175 + i * 225, cy = 320;
    for (const [s, c] of [[150, "#2f7a78"], [118, "#f0e2c4"], [92, "#e2a63a"], [60, "#1f3b4a"], [30, "#f0e2c4"]] as const) { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - s * 1.5); g.lineTo(cx + s * 0.62, cy); g.lineTo(cx, cy + s * 1.5); g.lineTo(cx - s * 0.62, cy); g.closePath(); g.fill(); }
  }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.05 * r()})`; g.fillRect(r() * 1024, r() * 640, 3, 1); }
});
/** teal velvet: a soft nap gradient */
const velvetTex = () => ctex("velvet", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, "#2f8a86"); gr.addColorStop(0.5, "#277672"); gr.addColorStop(1, "#2f8a86");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); noise(g, r, 256, 256, 1600, 0.06, 2);
});
const spinesTex = () => ctex("spines", 512, 512, (g, r) => {
  g.fillStyle = "#5a3a24"; g.fillRect(0, 0, 512, 512);
  const pal = ["#b8432f", "#2f6f8a", "#e2a63a", "#3f7a4a", "#efe6d2", "#6a3f6a", "#1f3b4a", "#d9774a", "#8aa0b8"];
  for (let sh = 0; sh < 4; sh++) {
    let x = 6; const y1 = sh * 128 + 118;
    while (x < 500) {
      const w = 10 + r() * 16, h = 70 + r() * 38, c = pal[Math.floor(r() * pal.length)];
      if (r() < 0.07) { x += 30; continue; }
      g.fillStyle = c; g.fillRect(x, y1 - h, w, h);
      g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x + 2, y1 - h + 10, w - 4, 3); g.fillRect(x + 2, y1 - 18, w - 4, 3);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x + w - 2, y1 - h, 2, h);
      x += w + 1;
    }
    g.fillStyle = "#7a5232"; g.fillRect(0, y1, 512, 10);
  }
});
/** a framed botanical print (cream paper, one plant) */
const printTex = (key: string, leaf: string, flower: string) => ctex(key, 256, 320, (g, r) => {
  g.fillStyle = "#f6efdd"; g.fillRect(0, 0, 256, 320); noise(g, r, 256, 320, 400, 0.04, 2);
  g.strokeStyle = "#5a7a4a"; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 290); g.bezierCurveTo(120, 220, 140, 150, 128, 80); g.stroke();
  for (let k = 0; k < 6; k++) { const y = 260 - k * 30, s = k % 2 ? 1 : -1; g.fillStyle = leaf; g.beginPath(); g.ellipse(128 + s * 26, y, 26, 10, s * 0.5, 0, Math.PI * 2); g.fill(); }
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.fillStyle = flower; g.beginPath(); g.ellipse(128 + Math.cos(a) * 16, 70 + Math.sin(a) * 16, 14, 9, a, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#e2a63a"; g.beginPath(); g.arc(128, 70, 8, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#6a5a4a"; g.font = "italic 16px Georgia, serif"; g.textAlign = "center"; g.fillText("Plate XII", 128, 310);
});
/** the one-way mirror from the apartment side: a dark silvered glass with a sheen */
const mirrorTex = () => ctex("oneWay", 256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, "#9aa7b4"); gr.addColorStop(0.45, "#5f6c7c"); gr.addColorStop(0.55, "#b8c4d0"); gr.addColorStop(0.62, "#6a7888"); gr.addColorStop(1, "#4a5666");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(40, 256); g.lineTo(100, 256); g.lineTo(220, 0); g.lineTo(160, 0); g.fill();
});
/** cedar shingles, staggered courses */
const shingleTex = () => ctex("shingle", 512, 512, (g, r) => {
  g.fillStyle = "#7a4a2e"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    let x = -r() * 40;
    while (x < 512) {
      const w = 30 + r() * 40, v = r();
      g.fillStyle = `hsl(${22 + v * 8}, ${42 + v * 12}%, ${40 + v * 12}%)`; g.fillRect(x, row * 64, w - 2, 64);
      g.fillStyle = "rgba(255,230,200,0.08)"; g.fillRect(x + 2, row * 64 + 4, 3, 56);
      x += w;
    }
    g.fillStyle = "rgba(30,15,8,0.55)"; g.fillRect(0, row * 64 + 60, 512, 4);
  }
});
/** cedar fence boards */
const fenceTex = () => ctex("fence", 512, 256, (g, r) => {
  for (let x = 0; x < 512; x += 32) { const v = r(); g.fillStyle = `hsl(${24 + v * 6}, ${35 + v * 10}%, ${48 + v * 10}%)`; g.fillRect(x, 0, 30, 256); g.fillStyle = "rgba(40,20,10,0.6)"; g.fillRect(x + 30, 0, 2, 256); }
  noise(g, r, 512, 256, 900, 0.07, 2);
});
/** a flowering shrub canopy: green with flower clusters (rhododendron pink / hydrangea blue / cherry blossom) */
const bloomTex = (key: string, leaf: string, flowers: string[], density: number) => ctex(key, 512, 256, (g, r) => {
  g.fillStyle = leaf; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,40,0,0.12)"; g.beginPath(); g.ellipse(r() * 512, r() * 256, 8, 4, r() * 3, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < density; i++) {
    const x = r() * 512, y = 10 + r() * 236, rr = 7 + r() * 10, c = flowers[Math.floor(r() * flowers.length)];
    for (let k = 0; k < 6; k++) { g.fillStyle = c; g.beginPath(); g.arc(x + (r() - 0.5) * rr, y + (r() - 0.5) * rr, rr * 0.45, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(x - rr * 0.2, y - rr * 0.25, rr * 0.25, 0, Math.PI * 2); g.fill();
  }
});
/** the observation room: navy acoustic foam (wedge pattern) */
const foamTex = () => ctex("foam", 256, 256, (g) => {
  g.fillStyle = "#263252"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) {
    const v = ((x + y) / 32) % 2;
    for (let k = 0; k < 4; k++) { g.fillStyle = (v ? k % 2 : (k + 1) % 2) ? "#2e3c62" : "#1d2742"; if (v) g.fillRect(x + k * 8, y, 8, 32); else g.fillRect(x, y + k * 8, 32, 8); }
  }
});
const vhsTex = () => ctex("vhs", 512, 256, (g, r) => {
  g.fillStyle = "#3a2e2a"; g.fillRect(0, 0, 512, 256);
  for (let sh = 0; sh < 2; sh++) {
    let x = 6;
    while (x < 500) { const w = 18 + r() * 4; g.fillStyle = r() < 0.75 ? "#1b1b20" : "#2a2a32"; g.fillRect(x, sh * 128 + 18, w, 100); g.fillStyle = ["#f4efe2", "#f2d36a", "#e8a0a0", "#a8d0e8"][Math.floor(r() * 4)]; g.fillRect(x + 3, sh * 128 + 34, w - 6, 60); g.fillStyle = "rgba(0,0,0,0.4)"; for (let k = 0; k < 3; k++) g.fillRect(x + 5, sh * 128 + 42 + k * 14, w - 10, 2); x += w + 2; }
    g.fillStyle = "#6a4a32"; g.fillRect(0, sh * 128 + 118, 512, 10);
  }
});
/** Collegiate Gothic: red brick, cast-stone trims, tall pointed-arch windows with leaded lights, a buttress rhythm */
const gothicTex = (key: string, bays: number) => ctex(key, bays * 256, 832, (g, r) => {
  const W = bays * 256, H = 832; // 64 px per metre: 13 m high
  // brick
  for (let y = 0; y < H; y += 8) for (let x = -(y % 16) * 1.5; x < W; x += 24) { const v = r(); g.fillStyle = `hsl(${8 + v * 10}, ${48 + v * 14}%, ${36 + v * 10}%)`; g.fillRect(x, y, 23, 7); }
  g.fillStyle = "rgba(200,180,160,0.25)"; for (let y = 7; y < H; y += 8) g.fillRect(0, y, W, 1);
  const stone = "#e2d6bd", stoneD = "#bcae92";
  g.fillStyle = stone; g.fillRect(0, H - 64, W, 64); g.fillRect(0, H - 300, W, 12); g.fillRect(0, 40, W, 20);
  for (let i = 0; i < bays; i++) {
    const cx = i * 256 + 128;
    // buttress
    g.fillStyle = "rgba(60,20,15,0.35)"; g.fillRect(i * 256, 60, 14, H - 124); g.fillStyle = stone; for (let y = 140; y < H - 64; y += 160) g.fillRect(i * 256, y, 16, 10);
    for (const [y0, y1] of [[H - 280, H - 100], [180, 520]] as const) {
      const w = 92;
      g.fillStyle = stone; g.beginPath(); g.moveTo(cx - w / 2 - 12, y1 + 10); g.lineTo(cx - w / 2 - 12, y0 + 40); g.quadraticCurveTo(cx - w / 2 - 12, y0 - 30, cx, y0 - 60); g.quadraticCurveTo(cx + w / 2 + 12, y0 - 30, cx + w / 2 + 12, y0 + 40); g.lineTo(cx + w / 2 + 12, y1 + 10); g.fill();
      const glass = g.createLinearGradient(0, y0 - 40, 0, y1); glass.addColorStop(0, "#5f7f9f"); glass.addColorStop(1, "#2a3a52");
      g.fillStyle = glass; g.beginPath(); g.moveTo(cx - w / 2, y1); g.lineTo(cx - w / 2, y0 + 40); g.quadraticCurveTo(cx - w / 2, y0 - 22, cx, y0 - 46); g.quadraticCurveTo(cx + w / 2, y0 - 22, cx + w / 2, y0 + 40); g.lineTo(cx + w / 2, y1); g.fill();
      g.strokeStyle = stoneD; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, y0 - 46); g.lineTo(cx, y1); g.stroke();
      g.strokeStyle = "rgba(20,20,30,0.6)"; g.lineWidth = 1.5; for (let y = y0; y < y1; y += 22) { g.beginPath(); g.moveTo(cx - w / 2, y); g.lineTo(cx + w / 2, y); g.stroke(); }
      for (let x = cx - w / 2 + 23; x < cx + w / 2; x += 23) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
      g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(cx - w / 2 + 6, y1 - 10); g.lineTo(cx - w / 2 + 30, y1 - 10); g.lineTo(cx + 10, y0); g.lineTo(cx - 14, y0); g.fill();
      g.fillStyle = stone; g.fillRect(cx - w / 2 - 16, y1 + 6, w + 32, 12);
    }
  }
  // crenellated parapet line
  g.fillStyle = stone; for (let x = 0; x < W; x += 48) g.fillRect(x, 0, 30, 44);
  noise(g, r, W, H, 4000, 0.06, 2);
});
/** the end of the vista: Mt Rainier over the treeline (an unlit backdrop) */
const rainierTex = () => ctex("rainier", 2048, 1024, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 1024); sky.addColorStop(0, "rgba(160,200,245,0)"); sky.addColorStop(0.55, "rgba(184,212,240,0)"); sky.addColorStop(0.75, "rgba(190,214,238,0.6)"); sky.addColorStop(1, "rgba(190,214,238,1)");
  g.fillStyle = sky; g.fillRect(0, 0, 2048, 1024);
  // the mountain: snow cone, blue rock shadow on the left, a haze foot
  g.beginPath(); g.moveTo(300, 860); g.bezierCurveTo(700, 700, 880, 360, 1000, 300); g.lineTo(1060, 296); g.bezierCurveTo(1180, 360, 1380, 690, 1760, 860); g.closePath();
  const m = g.createLinearGradient(0, 300, 0, 860); m.addColorStop(0, "#ffffff"); m.addColorStop(0.55, "#eef3fb"); m.addColorStop(1, "#b9c9e0"); g.fillStyle = m; g.fill();
  g.save(); g.clip();
  g.fillStyle = "rgba(110,135,180,0.45)"; g.beginPath(); g.moveTo(1000, 300); g.bezierCurveTo(940, 420, 820, 560, 300, 860); g.lineTo(820, 860); g.bezierCurveTo(900, 620, 980, 470, 1030, 310); g.fill();
  for (let i = 0; i < 26; i++) { const x = 760 + r() * 540, y = 470 + r() * 300; g.strokeStyle = "rgba(120,140,180,0.35)"; g.lineWidth = 3 + r() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x < 1030 ? -1 : 1) * (40 + r() * 80), y + 90 + r() * 60); g.stroke(); }
  g.restore();
  // haze band and the far evergreen ridge
  const hz = g.createLinearGradient(0, 760, 0, 900); hz.addColorStop(0, "rgba(200,220,240,0)"); hz.addColorStop(1, "rgba(200,220,240,0.9)"); g.fillStyle = hz; g.fillRect(0, 760, 2048, 140);
  g.fillStyle = "#5f7f86"; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, 880 - Math.abs(Math.sin(x * 0.07)) * 26 - r() * 14); g.lineTo(2048, 1024); g.fill();
});
/** the rainy window view (soft grey, blurred neighbour lights) */
const rainViewTex = () => ctex("rainView", 512, 512, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#8a96a6"); sky.addColorStop(1, "#5a6676"); g.fillStyle = sky; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#4a5464"; g.fillRect(0, 300, 512, 212); for (let i = 0; i < 6; i++) { g.fillStyle = "#3e4858"; g.fillRect(i * 90 + r() * 20, 220 + r() * 60, 70, 300); }
  for (let i = 0; i < 14; i++) { const x = r() * 512, y = 260 + r() * 200, gr = g.createRadialGradient(x, y, 0, x, y, 18); gr.addColorStop(0, "rgba(255,210,140,0.8)"); gr.addColorStop(1, "rgba(255,210,140,0)"); g.fillStyle = gr; g.fillRect(x - 18, y - 18, 36, 36); }
  for (let i = 0; i < 160; i++) { const x = r() * 512, y = r() * 512; g.fillStyle = "rgba(220,230,245,0.35)"; g.beginPath(); g.ellipse(x, y, 2.5, 4, 0, 0, Math.PI * 2); g.fill(); g.fillRect(x - 0.6, y, 1.2, 10 + r() * 20); }
});

// ======================================================================================================
// small furniture helpers
// ======================================================================================================
const cushion = (b: Batch, m: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0) => b.add(SPH, m, MS(x, y, z, sx, sy, sz, ry));
const pot = (b: Batch, x: number, z: number, r0: number, h: number, c = "#c56a42") => {
  b.add(CYL(r0, r0 * 0.75, h, 18), col("pot" + c, c), M4(x, D0 + h / 2, z));
  b.add(CYL(r0 * 1.06, r0 * 1.06, 0.04, 18), col("potRim" + c, c), M4(x, D0 + h - 0.02, z));
  b.add(CYL(r0 * 0.95, r0 * 0.95, 0.01, 18), col("soil", "#3a2a1e"), M4(x, D0 + h - 0.03, z));
};
/** a leafy house plant: a fan of dark-green leaf ellipsoids on stems (fiddle-leaf fig / monstera stand-in) */
const leafy = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const leaf = col("houseLeaf" + (seed % 2), seed % 2 ? "#2f7a3a" : "#3f8a42"), stem = col("stem", "#4a6a2a");
  for (let i = 0; i < 11; i++) {
    const a = seed * 1.7 + i * 2.39, rr = 0.06 + (i % 4) * 0.05, hh = h * (0.45 + (i / 11) * 0.55);
    const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
    b.add(CYL(0.006, 0.008, hh, 5), stem, M4((x + px) / 2, y + hh / 2, (z + pz) / 2));
    b.add(SPH, leaf, new THREE.Matrix4().compose(V(px, y + hh, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5 * Math.cos(a), a, 0.6 * Math.sin(a))), V(0.09 * h, 0.012, 0.16 * h)));
  }
};
const frame = (b: Batch, root: THREE.Object3D, map: THREE.Texture, x: number, y: number, z: number, w: number, h: number, ry: number, frameCol = "#2a2420") => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam("print" + map.uuid, () => ({ map })));
  m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; root.add(m);
  const fr = col("frame" + frameCol, frameCol), d = 0.03, nx = Math.sin(ry), nz = Math.cos(ry), tx = Math.cos(ry), tz = -Math.sin(ry);
  for (const [ox, oy, sw, sh] of [[0, h / 2, w + 0.06, 0.03], [0, -h / 2, w + 0.06, 0.03], [w / 2, 0, 0.03, h], [-w / 2, 0, 0.03, h]] as const)
    b.add(new THREE.BoxGeometry(sw, sh, d), fr, new THREE.Matrix4().compose(V(x + tx * ox - nx * 0.005, y + oy, z + tz * ox - nz * 0.005), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(1, 1, 1)));
};

// ======================================================================================================
// the Love Lab apartment + its garden
// ======================================================================================================
export type Apt = { lampShade: THREE.Mesh; tally: THREE.Mesh[]; mirrorFront: THREE.Mesh };
export const buildApartment = (root: THREE.Object3D, kit: Kit): Apt => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h } = APT;
  // ---- floor, ceiling ----
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0), (x1 - x0) / 1.25, (z1 - z0) / 1.25), lam("oak", () => ({ map: rep(oakTex(), 1, 1) })));
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1), V(x0, D0 + h, z1)), col("aptCeil", "#f6efe0"));
  // ---- walls: sage sprig paper over a white wainscot (to 0.9 m) ----
  const paper = lam("sprig", () => ({ map: rep(sprigTex(), 1, 1) })), wains = col("wainscot", "#f4efe4");
  const wall = (ax: number, az: number, cx: number, cz: number, y0 = 0, y1 = h) => {
    if (y1 > 0.9) wq(walls, paper, ax, az, cx, cz, Math.max(y0, 0.9), y1, 0.9);
    if (y0 < 0.9) wq(walls, wains, ax, az, cx, cz, y0, Math.min(0.9, y1));
  };
  // north wall (faces +z) around the window
  wall(x0, z0, WIN.x0, z0); wall(WIN.x0, z0, WIN.x1, z0, 0, WIN.y0 - D0); wall(WIN.x0, z0, WIN.x1, z0, WIN.y1 - D0, h); wall(WIN.x1, z0, x1, z0);
  // west wall (faces +x) around the mirror
  wall(x0, z1, x0, MIRROR.z1); wall(x0, MIRROR.z1, x0, MIRROR.z0, 0, MIRROR.y0 - D0); wall(x0, MIRROR.z1, x0, MIRROR.z0, MIRROR.y1 - D0, h); wall(x0, MIRROR.z0, x0, z0);
  // east wall (faces -x), south wall (faces -z) with the entry door
  wall(x1, z0, x1, z1);
  wall(x1, z1, 302.4, z1); wall(302.4, z1, 301.5, z1, 2.15, h); wall(301.5, z1, x0, z1);
  walls.build(root, false);
  const trim = col("aptTrim", "#f8f4ea"), walnut = col("walnut", "#5e3a24"), oakM = col("oakFurn", "#b07a44"), brass = col("brass", "#c9a24a");
  // wainscot panels (raised moulding rails), skirting, picture rail, crown
  for (const [ax, az, cx, cz] of [[x0, z0, x1, z0], [x0, z0, x0, z1], [x1, z0, x1, z1], [x0, z1, x1, z1]] as const) {
    const nx = ax === cx ? (ax === x0 ? 1 : -1) : 0, nz = az === cz ? (az === z0 ? 1 : -1) : 0;
    const lo = V(Math.min(ax, cx) + (nx < 0 ? -0.03 : 0), 0, Math.min(az, cz) + (nz < 0 ? -0.03 : 0)), hi = V(Math.max(ax, cx) + (nx > 0 ? 0.03 : 0), 0, Math.max(az, cz) + (nz > 0 ? 0.03 : 0));
    box(b, trim, lo.x, D0, lo.z, hi.x, D0 + 0.14, hi.z);
    box(b, trim, lo.x, D0 + 0.88, lo.z, hi.x, D0 + 0.93, hi.z);
    box(b, trim, lo.x, D0 + h - 0.12, lo.z, hi.x, D0 + h, hi.z);
    box(b, trim, lo.x, D0 + 2.2, lo.z, hi.x, D0 + 2.225, hi.z);
  }
  // ---- the big north window: white sash frame, mullions, sill, café curtains on a brass rod ----
  const sash = col("sash", "#fbf8f0");
  for (const x of [WIN.x0 - 0.08, WIN.x1]) box(b, sash, x, WIN.y0, z0 - 0.08, x + 0.08, WIN.y1 + 0.08, z0 + 0.05);
  box(b, sash, WIN.x0 - 0.08, WIN.y1, z0 - 0.08, WIN.x1 + 0.08, WIN.y1 + 0.1, z0 + 0.05);
  box(b, sash, WIN.x0 - 0.14, WIN.y0 - 0.05, z0 - 0.08, WIN.x1 + 0.14, WIN.y0, z0 + 0.2);
  for (const x of [WIN.x0 + (WIN.x1 - WIN.x0) / 3, WIN.x0 + (2 * (WIN.x1 - WIN.x0)) / 3]) box(b, sash, x - 0.025, WIN.y0, z0 - 0.04, x + 0.025, WIN.y1, z0);
  box(b, sash, WIN.x0, WIN.y0 + 1.0 - 0.025, z0 - 0.04, WIN.x1, WIN.y0 + 1.0 + 0.025, z0);
  b.add(CYL(0.014, 0.014, WIN.x1 - WIN.x0 + 0.7, 8).rotateZ(Math.PI / 2), brass, M4((WIN.x0 + WIN.x1) / 2, WIN.y1 + 0.2, z0 + 0.1));
  const curtain = lam("curtain", () => ({ map: ctex("curtainTex", 256, 256, (g) => { g.fillStyle = "#f3e8d0"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(200,90,60,0.55)"; g.lineWidth = 8; for (let k = 0; k < 256; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } }) }));
  for (const s of [-1, 1]) {
    const xc = s < 0 ? WIN.x0 - 0.28 : WIN.x1 + 0.28;
    for (let k = 0; k < 4; k++) b.add(CYL(0.07, 0.1, WIN.y1 - WIN.y0 + 0.35, 10), curtain, M4(xc + (k - 1.5) * 0.09, (WIN.y0 + WIN.y1) / 2 + 0.03, z0 + 0.12 + (k % 2) * 0.03));
  }
  // a pot of red geraniums and a trailing pothos on the sill
  pot(b, WIN.x1 - 0.3, z0 + 0.12, 0.08, 0.14);
  box(b, col("winSillTop", "#fbf8f0"), WIN.x1 - 0.42, WIN.y0, z0 + 0.04, WIN.x1 - 0.18, WIN.y0 + 0.001, z0 + 0.2);
  for (let i = 0; i < 7; i++) cushion(b, col("geranium", "#d8323a"), WIN.x1 - 0.3 + Math.cos(i * 2.3) * 0.06, WIN.y0 + 0.24 + (i % 3) * 0.03, z0 + 0.12 + Math.sin(i * 2.3) * 0.05, 0.035, 0.035, 0.035);
  leafy(b, WIN.x1 - 0.3, WIN.y0 + 0.14, z0 + 0.12, 0.18, 3);
  // ---- the one-way mirror: a heavy frame; the silvered face looks into the apartment (see-through from behind) ----
  const mz = (MIRROR.z0 + MIRROR.z1) / 2, mh = MIRROR.y1 - MIRROR.y0, mw = MIRROR.z1 - MIRROR.z0;
  const mirrorFront = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), new THREE.MeshLambertMaterial({ map: mirrorTex() }));
  mirrorFront.position.set(x0 + 0.004, MIRROR.y0 + mh / 2, mz); mirrorFront.rotation.y = Math.PI / 2; root.add(mirrorFront);
  for (const z of [MIRROR.z0 - 0.07, MIRROR.z1]) box(b, walnut, x0, MIRROR.y0 - 0.07, z, x0 + 0.06, MIRROR.y1 + 0.07, z + 0.07);
  for (const y of [MIRROR.y0 - 0.07, MIRROR.y1]) box(b, walnut, x0, y, MIRROR.z0 - 0.07, x0 + 0.06, y + 0.07, MIRROR.z1 + 0.07);
  // ---- the sofa: teal velvet, rolled arms, button back, mustard + terracotta cushions, a knitted throw ----
  const velvet = lam("velvetM", () => ({ map: rep(velvetTex(), 2, 2) })), { x0: sx0, x1: sx1, z0: sz0, z1: sz1, seat } = SOFA;
  box(b, walnut, sx0 + 0.05, D0, sz0 + 0.08, sx0 + 0.1, D0 + 0.12, sz0 + 0.13); box(b, walnut, sx1 - 0.1, D0, sz0 + 0.08, sx1 - 0.05, D0 + 0.12, sz0 + 0.13);
  box(b, velvet, sx0, D0 + 0.12, sz0, sx1, seat - 0.1, sz1);
  for (const k of [0, 1]) cushion(b, velvet, sx0 + 0.18 + 0.15 + k * 0.82, seat - 0.05, (sz0 + sz1) / 2 - 0.08, 0.42, 0.08, 0.36);
  box(b, velvet, sx0, D0 + 0.12, sz1 - 0.24, sx1, D0 + 0.98, sz1);
  cushion(b, velvet, (sx0 + sx1) / 2, D0 + 0.96, sz1 - 0.12, (sx1 - sx0) / 2, 0.07, 0.13);
  for (const x of [sx0 + 0.09, sx1 - 0.09]) { box(b, velvet, x - 0.09, D0 + 0.12, sz0 + 0.02, x + 0.09, D0 + 0.62, sz1); b.add(CYL(0.11, 0.11, sz1 - sz0 - 0.02, 16).rotateX(Math.PI / 2), velvet, M4(x, D0 + 0.62, (sz0 + sz1) / 2 + 0.01)); }
  for (let i = 0; i < 6; i++) b.add(new THREE.SphereGeometry(0.012, 6, 5), col("button", "#1f5a58"), M4(sx0 + 0.35 + i * 0.26, D0 + 0.75 + (i % 2) * 0.1, sz1 - 0.245));
  cushion(b, col("cushMustard", "#e3a52c"), sx0 + 0.32, seat + 0.22, sz1 - 0.3, 0.2, 0.18, 0.07, 0.2);
  cushion(b, col("cushTerra", "#c8573a"), sx1 - 0.32, seat + 0.22, sz1 - 0.3, 0.2, 0.18, 0.07, -0.2);
  box(b, col("throwCream", "#efe2c6"), sx1 - 0.3, seat - 0.02, sz0 - 0.03, sx1 - 0.02, seat + 0.42, sz1 - 0.2);
  // ---- the coffee table: walnut, two mugs, a newspaper, tulips in a jug, a coaster stack ----
  const { x0: tx0, x1: tx1, z0: tz0, z1: tz1, top } = TABLE;
  box(b, walnut, tx0, top - 0.05, tz0, tx1, top, tz1);
  for (const [lx, lz] of [[tx0 + 0.05, tz0 + 0.05], [tx1 - 0.05, tz0 + 0.05], [tx0 + 0.05, tz1 - 0.05], [tx1 - 0.05, tz1 - 0.05]]) b.add(CYL(0.022, 0.016, top - 0.05 - D0, 8), walnut, M4(lx, D0 + (top - 0.05 - D0) / 2, lz));
  box(b, walnut, tx0 + 0.05, D0 + 0.1, tz0 + 0.05, tx1 - 0.05, D0 + 0.12, tz1 - 0.05);
  for (const [mx, mzz, c] of [[tx0 + 0.25, tz1 - 0.18, "#f4efe4"], [tx0 + 0.42, tz1 - 0.12, "#2f8a86"]] as const) { b.add(CYL(0.04, 0.037, 0.09, 14), col("mug" + c, c), M4(mx, top + 0.045, mzz)); b.add(CYL(0.034, 0.034, 0.002, 12), col("coffee", "#4a2a18"), M4(mx, top + 0.086, mzz)); }
  box(b, col("paperNews", "#ece8dc"), tx1 - 0.42, top, tz0 + 0.1, tx1 - 0.08, top + 0.012, tz0 + 0.36);
  b.add(CYL(0.06, 0.07, 0.18, 14), col("jug", "#2f6f8a"), M4(tx0 + 0.2, top + 0.09, tz0 + 0.18));
  for (let i = 0; i < 6; i++) { const a = i * 1.05, fx = tx0 + 0.2 + Math.cos(a) * 0.05, fz = tz0 + 0.18 + Math.sin(a) * 0.05; b.add(CYL(0.004, 0.004, 0.22, 4), col("stem", "#4a6a2a"), M4(fx, top + 0.25, fz)); b.add(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 1.4, 1), col(i % 2 ? "tulipY" : "tulipR", i % 2 ? "#f2c33a" : "#e2453c"), M4(fx + Math.cos(a) * 0.02, top + 0.38, fz + Math.sin(a) * 0.02)); }
  // ---- the kilim under the table ----
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7).rotateX(-Math.PI / 2), lam("kilimM", () => ({ map: kilimTex() })));
  rug.position.set((tx0 + tx1) / 2, D0 + 0.004, (tz0 + sz0) / 2 + 0.05); rug.receiveShadow = true; root.add(rug);
  // ---- the bookcase on the east wall ----
  box(b, oakM, x1 - 0.34, D0, 0.05, x1 - 0.02, D0 + 2.0, 1.75);
  const shelves = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.85), lam("spinesM", () => ({ map: spinesTex() })));
  shelves.position.set(x1 - 0.345, D0 + 1.02, 0.9); shelves.rotation.y = -Math.PI / 2; root.add(shelves);
  b.add(CYL(0.06, 0.05, 0.14, 12), col("vaseTeal", "#2f8a86"), M4(x1 - 0.18, D0 + 2.07, 0.4)); leafy(b, x1 - 0.18, D0 + 2.12, 0.4, 0.25, 4);
  // ---- the kitchenette: sage cabinets, butcher block, a red kettle, a fruit bowl, open shelf with jars ----
  const sage = col("cabSage", "#7fa08a"), block = col("butcher", "#c48a52");
  box(b, sage, x1 - 0.62, D0, z0 + 0.02, x1 - 0.02, D0 + 0.86, z0 + 1.7);
  box(b, block, x1 - 0.66, D0 + 0.86, z0 + 0.0, x1 - 0.0, D0 + 0.91, z0 + 1.72);
  for (let i = 0; i < 4; i++) { box(b, col("cabLine", "#5f806a"), x1 - 0.63, D0 + 0.08, z0 + 0.05 + i * 0.42, x1 - 0.62, D0 + 0.8, z0 + 0.06 + i * 0.42); b.add(CYL(0.008, 0.008, 0.12, 6), brass, M4(x1 - 0.64, D0 + 0.7, z0 + 0.3 + i * 0.42)); }
  b.add(CYL(0.08, 0.1, 0.17, 16), col("kettle", "#d43a2f"), M4(x1 - 0.35, D0 + 1.0, z0 + 0.5)); b.add(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), col("kettleH", "#2a2420"), M4(x1 - 0.35, D0 + 1.08, z0 + 0.5, Math.PI / 2));
  b.add(new THREE.SphereGeometry(0.13, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), col("bowlW", "#f4efe4"), M4(x1 - 0.32, D0 + 1.04, z0 + 1.2));
  for (const [dx, dz, c] of [[0, 0, "#e2453c"], [0.06, 0.04, "#f2c33a"], [-0.05, 0.05, "#6aa84a"], [0.03, -0.06, "#e2453c"]] as const) b.add(new THREE.SphereGeometry(0.045, 10, 8), col("fruit" + c, c), M4(x1 - 0.32 + dx, D0 + 1.0, z0 + 1.2 + dz));
  box(b, oakM, x1 - 0.26, D0 + 1.55, z0 + 0.1, x1 - 0.02, D0 + 1.58, z0 + 1.6);
  for (let i = 0; i < 5; i++) b.add(CYL(0.045, 0.045, 0.16, 12), col("jar" + (i % 3), ["#e8d4a8", "#c8573a", "#f4efe4"][i % 3]), M4(x1 - 0.14, D0 + 1.66, z0 + 0.25 + i * 0.28));
  // ---- an armchair (mustard) by the kitchenette, a side table and the brass floor lamp behind the sofa ----
  const mustard = col("chairMustard", "#d9982a");
  box(b, mustard, 302.25, D0 + 0.15, -0.95, 302.95, D0 + 0.45, -0.25); box(b, mustard, 302.85, D0 + 0.15, -0.95, 303.05, D0 + 0.95, -0.25);
  for (const z of [-0.95, -0.37]) box(b, mustard, 302.25, D0 + 0.15, z, 303.0, D0 + 0.62, z + 0.12);
  for (const [lx, lz] of [[302.3, -0.9], [302.95, -0.9], [302.3, -0.3], [302.95, -0.3]]) box(b, walnut, lx - 0.02, D0, lz - 0.02, lx + 0.02, D0 + 0.15, lz + 0.02);
  cushion(b, col("cushTeal", "#2f8a86"), 302.75, D0 + 0.68, -0.6, 0.06, 0.16, 0.2);
  b.add(CYL(0.02, 0.025, 1.55, 10), brass, M4(302.1, D0 + 0.78, 2.05)); b.add(CYL(0.16, 0.16, 0.02, 18), brass, M4(302.1, D0 + 0.01, 2.05));
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.26, 20, 1, true), lam("lampShadeApt", () => ({ color: "#fff1d0", emissive: new THREE.Color("#ffb860").multiplyScalar(0.9), side: THREE.DoubleSide })));
  lampShade.position.set(302.1, D0 + 1.62, 2.05); root.add(lampShade);
  box(b, walnut, 298.75, D0, 1.75, 299.35, D0 + 0.6, 2.35); b.add(CYL(0.05, 0.08, 0.3, 14), col("lampBase2", "#e8d4a8"), M4(299.05, D0 + 0.75, 2.05));
  b.add(new THREE.CylinderGeometry(0.11, 0.16, 0.18, 18, 1, true), lam("lampShade2", () => ({ color: "#fff1d0", emissive: new THREE.Color("#ffb860").multiplyScalar(0.7), side: THREE.DoubleSide })), M4(299.05, D0 + 1.0, 2.05));
  // ---- plants: a big fiddle-leaf fig by the window, a monstera by the sofa, a trailing plant on the bookcase ----
  pot(b, 302.6, z0 + 0.45, 0.2, 0.36, "#e8d4a8"); leafy(b, 302.6, D0 + 0.36, z0 + 0.45, 1.25, 1);
  pot(b, 298.4, 1.0, 0.17, 0.3); leafy(b, 298.4, D0 + 0.3, 1.0, 0.8, 2);
  pot(b, 297.6, z0 + 0.4, 0.16, 0.3, "#2f6f8a"); leafy(b, 297.6, D0 + 0.3, z0 + 0.4, 0.9, 5);
  // ---- art over the sofa: three botanical prints and a round brass mirror by the door ----
  const pr = [printTex("printA", "#5a8a4a", "#e2453c"), printTex("printB", "#4a7a5a", "#e2a63a"), printTex("printC", "#5a8a4a", "#d87aa0")];
  pr.forEach((t, i) => frame(b, root, t, 299.85 + i * 0.6, D0 + 1.62, z1 - 0.02, 0.4, 0.5, Math.PI, i === 1 ? "#c9a24a" : "#2a2420"));
  frame(b, root, printTex("printD", "#3f7a4a", "#f2c33a"), x0 + 0.02, D0 + 1.6, -2.0, 0.45, 0.56, Math.PI / 2);
  // ---- a low credenza by the window corner (record player, records, a trailing plant), a pendant lamp, a wall clock ----
  box(b, walnut, x0 + 0.02, D0, -2.75, x0 + 0.47, D0 + 0.62, -1.25);
  for (let i = 0; i < 3; i++) box(b, col("credDoor", "#6e4a30"), x0 + 0.47, D0 + 0.08, -2.7 + i * 0.49, x0 + 0.48, D0 + 0.56, -2.26 + i * 0.49);
  box(b, col("player", "#e8dcc4"), x0 + 0.08, D0 + 0.62, -2.6, x0 + 0.42, D0 + 0.72, -2.2);
  b.add(CYL(0.14, 0.14, 0.01, 24), col("vinyl", "#1a1a1e"), M4(x0 + 0.25, D0 + 0.725, -2.4)); b.add(CYL(0.04, 0.04, 0.012, 12), col("label", "#e5473b"), M4(x0 + 0.25, D0 + 0.727, -2.4));
  for (let i = 0; i < 8; i++) box(b, col("rec" + (i % 4), ["#e2a63a", "#2f6f8a", "#c8573a", "#3f7a4a"][i % 4]), x0 + 0.08, D0 + 0.62, -1.95 + i * 0.022, x0 + 0.4, D0 + 0.94, -1.94 + i * 0.022);
  pot(b, x0 + 0.25, -1.45, 0.09, 0.14, "#f4efe4"); for (let i = 0; i < 6; i++) b.add(CYL(0.006, 0.006, 0.35 + i * 0.04, 4), col("stemT", "#3f8a42"), M4(x0 + 0.33 + (i % 2) * 0.03, D0 + 0.58 - i * 0.02, -1.45 + (i - 3) * 0.03));
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), lam("clockFace", () => ({ map: ctex("clockFace", 256, 256, (g) => { g.fillStyle = "#fbf8f0"; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill(); g.lineWidth = 12; g.strokeStyle = "#2a2420"; g.stroke(); for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.fillStyle = "#2a2420"; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 4, 8, 8); } g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 - 30); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 20, 128 + 80); g.stroke(); }) })));
  clock.position.set(298.25, D0 + 1.85, z0 + 0.02); root.add(clock);
  // ---- the entry door (south wall) ----
  box(b, col("doorApt", "#2f6f6a"), 301.55, D0, z1 - 0.04, 302.35, D0 + 2.1, z1); b.add(new THREE.SphereGeometry(0.03, 8, 6), brass, M4(301.65, D0 + 1.0, z1 - 0.06));
  for (const x of [301.48, 302.35]) box(b, trim, x, D0, z1 - 0.05, x + 0.07, D0 + 2.2, z1);
  // ---- the Love Lab giveaways: ceiling cameras with red tally lights, a boom microphone over the sofa ----
  const camBody = col("camBody", "#26262c"), tally: THREE.Mesh[] = [];
  for (const [cx, cz, ry] of [[x0 + 0.25, z0 + 0.25, -Math.PI * 0.75], [x1 - 0.25, z0 + 0.25, Math.PI * 0.75], [x1 - 0.25, z1 - 0.25, Math.PI * 0.25]] as const) {
    b.add(CYL(0.012, 0.012, 0.18, 6), camBody, M4(cx, D0 + h - 0.09, cz));
    b.add(new THREE.BoxGeometry(0.12, 0.1, 0.22), camBody, MS(cx, D0 + h - 0.22, cz, 1, 1, 1, ry));
    const fx = cx + Math.sin(ry) * 0.12, fz = cz + Math.cos(ry) * 0.12;
    b.add(CYL(0.04, 0.04, 0.04, 12).rotateX(Math.PI / 2), col("camLens", "#121216"), MS(fx, D0 + h - 0.22, fz, 1, 1, 1, ry));
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), glow("tally", "#ff2a1a", 4.0)); t.position.set(cx + Math.sin(ry) * 0.1 + Math.cos(ry) * 0.04, D0 + h - 0.16, cz + Math.cos(ry) * 0.1 - Math.sin(ry) * 0.04); t.layers.set(NOINK); root.add(t); tally.push(t);
  }
  b.add(CYL(0.006, 0.006, 0.55, 5), camBody, M4(300.6, D0 + h - 0.28, 0.6)); b.add(CYL(0.025, 0.025, 0.16, 10).rotateZ(Math.PI / 2), camBody, M4(300.6, D0 + h - 0.58, 0.6));
  b.build(root);

  // ======================== outside: the house front and the garden ========================
  const out = new Batch(), shell = new Batch();
  const shing = lam("shingleM", () => ({ map: rep(shingleTex(), 1, 1) })), white = col("extTrim", "#f8f4ea");
  const ez = z0 - 0.12; // exterior face (faces -z)
  wq(shell, shing, 307, ez, WIN.x1 + 0.1, ez, 0, 3.4, 1.6); wq(shell, shing, WIN.x0 - 0.1, ez, 291, ez, 0, 3.4, 1.6);
  wq(shell, shing, WIN.x1 + 0.1, ez, WIN.x0 - 0.1, ez, 0, WIN.y0 - D0, 1.6); wq(shell, shing, WIN.x1 + 0.1, ez, WIN.x0 - 0.1, ez, WIN.y1 - D0, 3.4, 1.6);
  // the window reveal (thickness) so the glass opening reads as a real wall
  for (const x of [WIN.x0 - 0.1, WIN.x1 + 0.1]) box(out, white, x - 0.01, WIN.y0, ez, x + 0.01, WIN.y1, z0);
  box(out, white, WIN.x0 - 0.1, WIN.y1, ez, WIN.x1 + 0.1, WIN.y1 + 0.01, z0); box(out, white, WIN.x0 - 0.1, WIN.y0 - 0.01, ez, WIN.x1 + 0.1, WIN.y0, z0);
  for (const x of [WIN.x0 - 0.24, WIN.x1 + 0.1]) box(out, white, x, WIN.y0 - 0.05, ez - 0.04, x + 0.14, WIN.y1 + 0.14, ez);
  box(out, white, WIN.x0 - 0.3, WIN.y1 + 0.06, ez - 0.06, WIN.x1 + 0.3, WIN.y1 + 0.22, ez); box(out, white, WIN.x0 - 0.3, WIN.y0 - 0.1, ez - 0.14, WIN.x1 + 0.3, WIN.y0 - 0.03, ez);
  // a window box of geraniums and lobelia under the sill
  box(out, col("winBox", "#2f6f6a"), WIN.x0 - 0.1, WIN.y0 - 0.34, ez - 0.32, WIN.x1 + 0.1, WIN.y0 - 0.12, ez - 0.02);
  // a leafy mound, geranium heads (clusters of small florets) on short stems, trailing lobelia over the front
  for (let i = 0; i < 14; i++) cushion(out, col("boxLeaf" + (i % 2), i % 2 ? "#3f8a42" : "#4f9a48"), WIN.x0 - 0.02 + i * 0.205, WIN.y0 - 0.12 + (i % 3) * 0.01, ez - 0.17, 0.11, 0.06, 0.12, i);
  for (let i = 0; i < 11; i++) {
    const x = WIN.x0 + 0.1 + i * 0.24, z = ez - 0.14 - (i % 2) * 0.06, y = WIN.y0 - 0.02 + (i % 3) * 0.025;
    out.add(CYL(0.005, 0.005, 0.1, 4), col("stem", "#4a6a2a"), M4(x, y - 0.05, z));
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + i; cushion(out, col(k % 3 ? "geranium" : "geraniumL", k % 3 ? "#d8323a" : "#ee5a5a"), x + Math.cos(a) * 0.028, y + (k % 2) * 0.018, z + Math.sin(a) * 0.028, 0.022, 0.02, 0.022); }
  }
  for (let i = 0; i < 40; i++) cushion(out, col(i % 4 ? "lobelia" : "lobeliaW", i % 4 ? "#5a6ae0" : "#f4f1ea"), WIN.x0 - 0.05 + (i / 39) * (WIN.x1 - WIN.x0 + 0.1), WIN.y0 - 0.2 - (i % 5) * 0.035, ez - 0.33, 0.018, 0.018, 0.018);
  // eaves, a gutter, the foundation band
  box(out, white, 291, D0 + 3.3, ez - 0.5, 307, D0 + 3.42, ez); box(out, col("gutter", "#e8e4da"), 291, D0 + 3.24, ez - 0.56, 307, D0 + 3.34, ez - 0.48);
  box(out, col("foundation", "#8a8a86"), 291, D0 - 0.05, ez - 0.05, 307, D0 + 0.3, ez);
  shell.build(root, false);
  // ---- the lawn, a flagstone path, a cedar fence, the beds ----
  out.add(quad(V(270, D0 - 0.01, ez), V(330, D0 - 0.01, ez), V(330, D0 - 0.01, -40), V(270, D0 - 0.01, -40), 30, 18), lam("lawnBT", () => ({ map: rep(grassHD(), 1, 1) })));
  for (let i = 0; i < 7; i++) out.add(CYL(0.22 + (i % 3) * 0.04, 0.22, 0.03, 9), col("flag" + (i % 2), i % 2 ? "#a8a090" : "#b8b0a0"), M4(302.6 + Math.sin(i * 1.3) * 0.18, D0, -3.9 - i * 0.62));
  const fence = lam("fenceM", () => ({ map: rep(fenceTex(), 1, 1) }));
  out.add(quad(V(288, D0, -9.2), V(314, D0, -9.2), V(314, D0 + 1.85, -9.2), V(288, D0 + 1.85, -9.2), 13, 1), fence);
  box(out, col("fenceCap", "#7a5232"), 288, D0 + 1.85, -9.26, 314, D0 + 1.9, -9.14);
  for (let x = 288; x <= 314; x += 2.4) box(out, col("fencePost", "#6a4a32"), x - 0.05, D0, -9.15, x + 0.05, D0 + 1.95, -9.05);
  // a dark mulch bed along the house and the fence
  out.add(quad(V(291, D0 + 0.005, ez - 0.05), V(291, D0 + 0.005, ez - 1.0), V(307, D0 + 0.005, ez - 1.0), V(307, D0 + 0.005, ez - 0.05)), col("mulch", "#4a3424"));
  // rhododendrons (pink / magenta), hydrangeas (blue), along the fence and the house
  const rhodo = lam("rhodoM", () => ({ map: bloomTex("rhodoT", "#3f7a3a", ["#e86aa0", "#d8428a", "#f4a0c4"], 70) })), hydr = lam("hydrM", () => ({ map: bloomTex("hydrT", "#4a8a42", ["#6a8ae8", "#8aa4f0", "#b4a0e8"], 60) }));
  const shrub = (m: THREE.Material, x: number, z: number, r0: number) => { for (let k = 0; k < 5; k++) { const a = k * 1.3 + x, rr = k ? r0 * 0.55 : 0; cushion(out, m, x + Math.cos(a) * rr, D0 + r0 * (k ? 0.65 : 0.85), z + Math.sin(a) * rr * 0.6, r0 * (k ? 0.72 : 0.95), r0 * 0.72, r0 * 0.8, a); } };
  for (const [x, z, r0] of [[296.2, -8.3, 0.95], [298.6, -8.4, 0.8], [302.8, -8.3, 0.9], [305.3, -8.4, 1.0], [293.6, -8.3, 0.85], [308.0, -8.2, 0.9]] as const) shrub(rhodo, x, z, r0);
  for (const [x, z, r0] of [[298.4, -3.7, 0.45], [303.3, -3.75, 0.5], [296.6, -3.7, 0.4], [305.0, -3.7, 0.45]] as const) shrub(hydr, x, z, r0);
  // Douglas firs and a big-leaf maple beyond the fence; a tall cedar hedge far back
  for (const [x, z, hh] of [[291.5, -13, 15], [295.5, -16, 18], [300.5, -14, 16], [304.5, -17, 19], [309.5, -12.5, 14], [313, -18, 20], [287, -17, 17], [298, -22, 21], [306.5, -24, 22]] as const) prop(out, kit, "tree_cone", x, D0, z, hh, x);
  for (const [x, z, hh] of [[293.0, -11.0, 8.5], [307.5, -11.2, 9]] as const) prop(out, kit, "tree_oak", x, D0, z, hh, x);
  // ---- the bird feeder: a cedar post, a tray with seed, a little roof ----
  const [fx, , fz] = FEEDER, cedar = col("feederCedar", "#9a6a44");
  box(out, cedar, fx - 0.04, D0, fz - 0.04, fx + 0.04, FEEDER_TOP - 0.2, fz + 0.04);
  box(out, cedar, fx - 0.24, FEEDER_TOP - 0.22, fz - 0.18, fx + 0.24, FEEDER_TOP - 0.2, fz + 0.18);
  for (const [x0b, z0b, x1b, z1b] of [[-0.24, -0.18, 0.24, -0.16], [-0.24, 0.16, 0.24, 0.18], [-0.24, -0.18, -0.22, 0.18], [0.22, -0.18, 0.24, 0.18]] as const) box(out, cedar, fx + x0b, FEEDER_TOP - 0.2, fz + z0b, fx + x1b, FEEDER_TOP - 0.16, fz + z1b);
  box(out, col("seed", "#c8a86a"), fx - 0.21, FEEDER_TOP - 0.2, fz - 0.15, fx + 0.21, FEEDER_TOP - 0.185, fz + 0.15);
  // a few sunflower seeds scattered on the rim
  for (let i = 0; i < 14; i++) out.add(new THREE.SphereGeometry(0.008, 5, 4).scale(1, 0.5, 1.6), col("sunSeed", "#2a2420"), M4(fx - 0.18 + ((i * 37) % 36) / 100, FEEDER_TOP - 0.183, fz - 0.12 + ((i * 53) % 24) / 100, i));
  out.build(root);
  return { lampShade, tally, mirrorFront };
};

// ======================================================================================================
// the observation room behind the mirror
// ======================================================================================================
export type Obs = { screens: THREE.Mesh[] };
export const buildObservation = (root: THREE.Object3D) => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h } = OBS;
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0), 3, 4), lam("obsCarpet", () => ({ map: rep(ctex("obsCarpet", 256, 256, (g, r) => { g.fillStyle = "#3a4258"; g.fillRect(0, 0, 256, 256); noise(g, r, 256, 256, 3000, 0.1, 2); }), 1, 1) })));
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1), V(x0, D0 + h, z1)), col("obsCeil", "#2a3148"));
  const foam = lam("foamM", () => ({ map: rep(foamTex(), 1, 1) })), navy = col("obsNavy", "#2a3456");
  // the mirror wall (x = x1, faces -x), the glass opening
  wq(walls, navy, x1, z0, x1, MIRROR.z0, 0, h); wq(walls, navy, x1, MIRROR.z1, x1, z1, 0, h);
  wq(walls, navy, x1, MIRROR.z0, x1, MIRROR.z1, 0, MIRROR.y0 - D0); wq(walls, navy, x1, MIRROR.z0, x1, MIRROR.z1, MIRROR.y1 - D0, h);
  wq(walls, foam, x0, z1, x0, z0, 0, h, 0.5); wq(walls, foam, x0, z0, x1, z0, 0, h, 0.5); wq(walls, foam, x1, z1, x0, z1, 0, h, 0.5);
  walls.build(root, false);
  // the see-through face of the mirror: a faint smoky tint, unlit, no ink
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(MIRROR.z1 - MIRROR.z0, MIRROR.y1 - MIRROR.y0), new THREE.MeshBasicMaterial({ color: "#1a2238", transparent: true, opacity: 0.16, depthWrite: false }));
  glass.position.set(x1 - 0.004, (MIRROR.y0 + MIRROR.y1) / 2, (MIRROR.z0 + MIRROR.z1) / 2); glass.rotation.y = -Math.PI / 2; glass.layers.set(NOINK); glass.renderOrder = 2; root.add(glass);
  for (const z of [MIRROR.z0 - 0.06, MIRROR.z1]) box(b, col("obsFrame", "#1a1e2a"), x1 - 0.05, MIRROR.y0 - 0.06, z, x1, MIRROR.y1 + 0.06, z + 0.06);
  // the desk under the glass, running right to the monitors
  const desk = col("obsDesk", "#6a5848"), metal = col("obsMetal", "#4a4e5a");
  box(b, desk, x1 - 0.75, D0 + 0.72, z0 + 0.3, x1 - 0.02, D0 + 0.76, z1 - 0.1);
  for (const z of [z0 + 0.35, z1 - 0.15]) box(b, metal, x1 - 0.7, D0, z - 0.03, x1 - 0.64, D0 + 0.72, z + 0.03);
  // CRT monitors: grey cases with dark bezels (the live picture is an effect card on each face)
  const crtCase = col("crtCase", "#c9c4b4"), bezel = col("crtBezel", "#2a2a30");
  const screens: THREE.Mesh[] = [];
  for (const [cx, cy, cz] of CRTS) {
    box(b, crtCase, cx + 0.02, cy - CRT_H / 2 - 0.07, cz - CRT_W / 2 - 0.06, cx + 0.42, cy + CRT_H / 2 + 0.06, cz + CRT_W / 2 + 0.06);
    box(b, bezel, cx, cy - CRT_H / 2 - 0.03, cz - CRT_W / 2 - 0.03, cx + 0.03, cy + CRT_H / 2 + 0.03, cz + CRT_W / 2 + 0.03);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(CRT_W, CRT_H), glow("crtGlow", "#8ab0a0", 0.35)); s.position.set(cx - 0.002, cy, cz); s.rotation.y = -Math.PI / 2; s.layers.set(NOINK); root.add(s); screens.push(s);
  }
  // VHS decks with green counters, a chart recorder with its paper, headphones on a hook
  for (let i = 0; i < 3; i++) { box(b, col("vcr", "#2a2a30"), x1 - 0.5, D0 + 0.76 + i * 0.11, -2.2, x1 - 0.1, D0 + 0.86 + i * 0.11, -1.62); const led = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.03), glow("vcrLed", "#3aff7a", 2.5)); led.position.set(x1 - 0.505, D0 + 0.81 + i * 0.11, -1.82); led.rotation.y = -Math.PI / 2; led.layers.set(NOINK); root.add(led); }
  box(b, col("recorder", "#d8d2c0"), x1 - 0.6, D0 + 0.76, -1.45, x1 - 0.12, D0 + 0.92, -1.0);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3).rotateX(-Math.PI / 2), lam("chartPaper", () => ({ map: ctex("chartPaper", 256, 192, (g, r) => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, 256, 192); g.strokeStyle = "rgba(200,80,80,0.3)"; g.lineWidth = 1; for (let x = 0; x < 256; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 192); g.stroke(); } for (let k = 0; k < 4; k++) { g.strokeStyle = ["#1b1517", "#2f6fd1", "#c8402f", "#2f8f5a"][k]; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < 256; x += 3) g.lineTo(x, 30 + k * 44 + Math.sin(x * 0.2 + k) * 8 + (r() - 0.5) * 10); g.stroke(); } }) })));
  paper.position.set(x1 - 0.36, D0 + 0.925, -1.22); root.add(paper);
  // back wall shelves of tapes, a pinboard of charts, a swivel chair
  box(b, col("obsShelf", "#5a4636"), x0 + 0.02, D0 + 0.9, -1.6, x0 + 0.34, D0 + 2.2, 1.0);
  const tapes = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.25), lam("vhsM", () => ({ map: vhsTex() }))); tapes.position.set(x0 + 0.345, D0 + 1.55, -0.3); tapes.rotation.y = Math.PI / 2; root.add(tapes);
  const pin = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), lam("pinM", () => ({ map: ctex("pinboard", 384, 256, (g, r) => { g.fillStyle = "#b8905a"; g.fillRect(0, 0, 384, 256); noise(g, r, 384, 256, 1200, 0.15, 2); for (let i = 0; i < 6; i++) { const x = 20 + (i % 3) * 120 + r() * 10, y = 20 + Math.floor(i / 3) * 118 + r() * 8; g.fillStyle = "#f6f2e6"; g.fillRect(x, y, 100, 96); g.strokeStyle = ["#c8402f", "#2f6fd1", "#2f8f5a"][i % 3]; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 10; k++) g.lineTo(x + 8 + k * 9, y + 70 - r() * 50); g.stroke(); g.fillStyle = "#e2453c"; g.beginPath(); g.arc(x + 50, y + 4, 5, 0, Math.PI * 2); g.fill(); } }) })));
  pin.position.set(x0 + 1.3, D0 + 1.6, z0 + 0.01); root.add(pin);
  b.add(CYL(0.22, 0.22, 0.08, 16), col("chairSeat", "#1f2432"), M4(x1 - 1.0, D0 + 0.48, 1.55)); b.add(CYL(0.03, 0.03, 0.42, 8), metal, M4(x1 - 1.0, D0 + 0.22, 1.55));
  box(b, col("chairSeat", "#1f2432"), x1 - 1.25, D0 + 0.5, 1.33, x1 - 1.2, D0 + 1.05, 1.77);
  // a desk lamp pooling warm light on the desk
  b.add(CYL(0.06, 0.07, 0.02, 12), metal, M4(x1 - 0.5, D0 + 0.77, z0 + 0.6)); b.add(CYL(0.008, 0.008, 0.4, 6), metal, M4(x1 - 0.5, D0 + 0.96, z0 + 0.6));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.1, 14, 1, true), lam("deskLamp", () => ({ color: "#d8b060", emissive: new THREE.Color("#ffb860").multiplyScalar(1.4), side: THREE.DoubleSide }))); shade.position.set(x1 - 0.42, D0 + 1.12, z0 + 0.6); root.add(shade);
  b.build(root);
  return { screens } as Obs;
};

// ======================================================================================================
// Seattle: the UW quad, cherries in bloom, the vista to Mt Rainier
// ======================================================================================================
export const buildQuad = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), shell = new Batch();
  const { w, z0, z1 } = QUAD;
  b.add(quad(V(-60, D0, z0 + 20), V(60, D0, z0 + 20), V(60, D0, z1 - 80), V(-60, D0, z1 - 80), 40, 50), lam("quadLawn", () => ({ map: rep(grassHD(), 1, 1) })));
  // the brick paths: a centre walk and a cross walk
  const brickPath = lam("pathBrick", () => ({ map: rep(ctex("pathBrick", 256, 256, (g, r) => { for (let y = 0; y < 256; y += 16) for (let x = -(y % 32); x < 256; x += 32) { const v = r(); g.fillStyle = `hsl(${12 + v * 8}, ${35 + v * 10}%, ${46 + v * 10}%)`; g.fillRect(x + 1, y + 1, 30, 14); } }), 1, 1) }));
  b.add(quad(V(-1.5, D0 + 0.01, z0 + 20), V(1.5, D0 + 0.01, z0 + 20), V(1.5, D0 + 0.01, z1 - 40), V(-1.5, D0 + 0.01, z1 - 40), 3 / 2, (z0 - z1 + 60) / 2), brickPath);
  b.add(quad(V(-w, D0 + 0.012, -6.5), V(w, D0 + 0.012, -6.5), V(w, D0 + 0.012, -9.5), V(-w, D0 + 0.012, -9.5), w, 1.5), brickPath);
  // Collegiate Gothic halls both sides (facades face the quad), gabled slate roofs behind a parapet
  const goth = lam("gothM", () => ({ map: rep(gothicTex("gothic", 6), 1, 1) }));
  for (const s of [-1, 1]) {
    const x = s * (w + 4);
    for (let k = 0; k < 4; k++) {
      const za = 6 - k * 16, zb = za - 16;
      if (s < 0) wq(shell, goth, x, za, x, zb, 0, 13); else wq(shell, goth, x, zb, x, za, 0, 13);
      // a stone entry porch with a pointed arch every other hall
      if (k % 2 === 0) box(b, col("castStone", "#e2d6bd"), s < 0 ? x : x - 0.6, D0, za - 9.2, s < 0 ? x + 0.6 : x, D0 + 3.6, za - 6.8);
    }
    box(shell, col("slate", "#4a5260"), s < 0 ? x - 12 : x, D0 + 13, z1 - 20, s < 0 ? x : x + 12, D0 + 13.3, z0);
    // the roof ridge
    const ridgeX = x + s * 6;
    for (let k = 0; k < 2; k++) shell.add(new THREE.BoxGeometry(8.5, 0.2, z0 - z1 + 20), col("slate", "#4a5260"), new THREE.Matrix4().compose(V(ridgeX + (k ? 1 : -1) * s * 3, D0 + 15.2, (z0 + z1 - 20) / 2), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), (k ? -1 : 1) * 0.55), V(1, 1, 1)));
  }
  // the central hall's bell tower far down the quad on the left (the skyline accent)
  box(shell, goth, -w - 9, D0, -36, -w - 3, D0 + 26, -30);
  for (let i = 0; i < 4; i++) box(shell, col("castStone", "#e2d6bd"), -w - 9 + i * 1.7, D0 + 26, -36, -w - 8.4 + i * 1.7, D0 + 27.2, -35.4);
  shell.build(root, false);
  // the Yoshino cherries: dark trunks, broad pink-white crowns, petals on the grass under them
  const blossom = lam("blossomM", () => ({ map: bloomTex("blossomT", "#f2c4d0", ["#fbe4ea", "#f6b8c8", "#ffffff", "#f0a4b8"], 240) }));
  const bark = col("cherryBark", "#3a2a2a"), petals = lam("petalsM", () => ({ map: ctex("petalsT", 256, 256, (g, r) => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { const x = 128 + (r() - 0.5) * 250 * r(), y = 128 + (r() - 0.5) * 250 * r(); g.fillStyle = r() < 0.5 ? "#fbe4ea" : "#f6b8c8"; g.beginPath(); g.ellipse(x, y, 3, 2, r() * 3, 0, Math.PI * 2); g.fill(); } }), transparent: true, alphaTest: 0.3 }));
  const cherry = (x: number, z: number, s: number) => {
    const lean = x < 0 ? 0.18 : -0.18;
    b.add(CYL(0.12 * s, 0.2 * s, 2.2 * s, 9), bark, new THREE.Matrix4().compose(V(x, D0 + 1.1 * s, z), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), lean), V(1, 1, 1)));
    for (const [bx, by, a] of [[-0.9, 2.3, 0.9], [0.8, 2.4, -0.8], [0.1, 2.6, 0.1]] as const) b.add(CYL(0.05 * s, 0.09 * s, 1.6 * s, 7), bark, new THREE.Matrix4().compose(V(x + bx * 0.5 * s - lean * 2 * s, D0 + by * s, z), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a), V(1, 1, 1)));
    for (let k = 0; k < 9; k++) {
      const a = k * 0.7 + x, rr = k ? 1.5 * s : 0;
      cushion(b, blossom, x - lean * 3 * s + Math.cos(a) * rr, D0 + (3.4 + (k % 3) * 0.35) * s, z + Math.sin(a) * rr * 0.8, (k ? 1.25 : 1.6) * s, 0.85 * s, 1.2 * s, a);
    }
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(6 * s, 6 * s).rotateX(-Math.PI / 2), petals); pm.position.set(x, D0 + 0.015, z); pm.receiveShadow = true; root.add(pm);
  };
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) cherry(s * (4.6 + (k % 2) * 0.4), 5 - k * 5.2, 1.0 + ((k * 3 + (s > 0 ? 1 : 0)) % 3) * 0.08);
  // benches and lamp posts along the walk
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) {
    const z = 2.5 - k * 7.8, x = s * 2.4;
    box(b, col("bench", "#6a4a2a"), x - 0.25, D0 + 0.42, z - 0.8, x + 0.25, D0 + 0.47, z + 0.8);
    box(b, col("benchIron", "#2a2a30"), x - 0.22, D0, z - 0.75, x + 0.22, D0 + 0.42, z - 0.7); box(b, col("benchIron", "#2a2a30"), x - 0.22, D0, z + 0.7, x + 0.22, D0 + 0.42, z + 0.75);
    if (k % 2) { b.add(CYL(0.05, 0.07, 3.4, 8), col("benchIron", "#2a2a30"), M4(s * 3.2, D0 + 1.7, z + 3.9)); b.add(new THREE.SphereGeometry(0.2, 12, 10), col("globe", "#f6f0e0"), M4(s * 3.2, D0 + 3.55, z + 3.9)); }
  }
  // evergreens behind the halls and at the far end; bushes at the hall plinths
  for (let k = 0; k < 10; k++) for (const s of [-1, 1]) prop(b, kit, "tree_cone", s * (w + 18 + (k % 3) * 4), D0, 4 - k * 9, 18 + (k % 4) * 3, k);
  for (let k = 0; k < 8; k++) prop(b, kit, "tree_cone", -20 + k * 5.5, D0, z1 - 30 - (k % 2) * 6, 16 + (k % 3) * 4, k);
  for (let k = 0; k < 12; k++) for (const s of [-1, 1]) prop(b, kit, "plant_bushLarge", s * (w + 3.2), D0, 4 - k * 4.2, 1.2, k);
  b.build(root);
  // Mt Rainier backdrop at the end of the vista (unlit, no ink, no fog)
  const back = new THREE.Mesh(new THREE.PlaneGeometry(520, 260), new THREE.MeshBasicMaterial({ map: rainierTex(), transparent: true, fog: false, depthWrite: false }));
  back.position.set(0, D0 + 60, -420); back.layers.set(NOINK); back.renderOrder = -0.6; root.add(back);
};

// ======================================================================================================
// after the split: two rooms side by side, rain on both windows
// ======================================================================================================
export const buildSplit = (root: THREE.Object3D) => {
  const b = new Batch(), walls = new Batch();
  const { x0, x1, z0, z1, h, wall } = SPLIT;
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0), 6, 3), lam("oakSplit", () => ({ map: rep(oakTex(), 1, 1), color: "#c8c4c0" })));
  const paintL = col("splitL", "#8a98a8"), paintR = col("splitR", "#a8a0b0");
  const W1 = { l: [398.0, 399.5], r: [400.5, 402.0] }, y0 = 0.9, y1 = 2.25;
  for (const [ax, bx, p, win] of [[x0, wall - 0.1, paintL, W1.l], [wall + 0.1, x1, paintR, W1.r]] as const) {
    wq(walls, p, ax, z0, win[0], z0, 0, h); wq(walls, p, win[1], z0, bx, z0, 0, h); wq(walls, p, win[0], z0, win[1], z0, 0, y0); wq(walls, p, win[0], z0, win[1], z0, y1, h);
    walls.add(quad(V(ax, D0 + h, z0), V(bx, D0 + h, z0), V(bx, D0 + h, z1), V(ax, D0 + h, z1)), col("splitCeil", "#d8dce0"));
    const view = new THREE.Mesh(new THREE.PlaneGeometry(win[1] - win[0] + 0.4, y1 - y0 + 0.4), unlit(rainViewTex(), 0.95));
    view.position.set((win[0] + win[1]) / 2, D0 + (y0 + y1) / 2, z0 - 0.3); view.layers.set(NOINK); root.add(view);
    for (const x of [win[0] - 0.06, win[1]]) box(b, col("splitSash", "#e8e8e4"), x, D0 + y0, z0 - 0.04, x + 0.06, D0 + y1, z0 + 0.04);
    box(b, col("splitSash", "#e8e8e4"), win[0] - 0.06, D0 + y1, z0 - 0.04, win[1] + 0.06, D0 + y1 + 0.06, z0 + 0.04);
    box(b, col("splitSash", "#e8e8e4"), win[0] - 0.1, D0 + y0 - 0.04, z0 - 0.04, win[1] + 0.1, D0 + y0, z0 + 0.16);
    box(b, col("splitSash", "#e8e8e4"), (win[0] + win[1]) / 2 - 0.02, D0 + y0, z0 - 0.03, (win[0] + win[1]) / 2 + 0.02, D0 + y1, z0);
  }
  wq(walls, paintL, x0, z1, x0, z0, 0, h); wq(walls, paintR, x1, z0, x1, z1, 0, h);
  walls.build(root, false);
  // the dividing wall: a thick slab, its cut face toward the lens
  box(b, col("splitWall", "#e8e4dc"), wall - 0.07, D0, z0, wall + 0.07, D0 + h, z1);
  box(b, col("splitCut", "#3a3a40"), wall - 0.07, D0 + h, z0, wall + 0.07, D0 + h + 0.05, z1);
  // left: James on a grey loveseat, a TV glow, an unmade blanket; right: Maya by her window with a lamp and a plant
  const grey = col("loveseat", "#6a7080");
  box(b, grey, 398.2, D0 + 0.12, -1.3, 399.75, D0 + 0.42, -0.6); box(b, grey, 398.2, D0 + 0.12, -1.5, 399.75, D0 + 0.85, -1.25);
  for (const x of [398.1, 399.68]) box(b, grey, x, D0 + 0.12, -1.5, x + 0.12, D0 + 0.6, -0.6);
  box(b, col("blanketBlue", "#4a5a8a"), 398.3, D0 + 0.42, -1.25, 398.8, D0 + 0.47, -0.65);
  // rugs, a photo frame turned face down on each side, the lamp on the left too
  for (const [x, c] of [[398.4, "#5a6a8a"], [401.6, "#8a6a7a"]] as const) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1).rotateX(-Math.PI / 2), col("rugS" + c, c)); r.position.set(x, D0 + 0.004, 0.0); r.receiveShadow = true; root.add(r); }
  box(b, col("sideL", "#5a4a3a"), 396.4, D0, -1.6, 396.9, D0 + 0.55, -1.1); b.add(CYL(0.05, 0.08, 0.3, 14), col("lampBaseR", "#c8c0b0"), M4(396.65, D0 + 0.7, -1.35));
  b.add(new THREE.CylinderGeometry(0.1, 0.15, 0.18, 16, 1, true), lam("lampShadeR", () => ({ color: "#fff1d0", emissive: new THREE.Color("#ffb060").multiplyScalar(1.1), side: THREE.DoubleSide })), M4(396.65, D0 + 0.95, -1.35));
  box(b, col("tvStand", "#3a3430"), 398.0, D0, 0.9, 399.0, D0 + 0.45, 1.3);
  b.add(CYL(0.06, 0.07, 0.16, 12), col("mugLone", "#f4efe4"), M4(398.3, D0 + 0.53, 1.1));
  box(b, col("sideR", "#8a6a4a"), 402.6, D0, -1.5, 403.1, D0 + 0.55, -1.0);
  b.add(CYL(0.05, 0.08, 0.3, 14), col("lampBaseR", "#c8c0b0"), M4(402.85, D0 + 0.7, -1.25));
  b.add(new THREE.CylinderGeometry(0.1, 0.15, 0.18, 16, 1, true), lam("lampShadeR", () => ({ color: "#fff1d0", emissive: new THREE.Color("#ffb060").multiplyScalar(1.1), side: THREE.DoubleSide })), M4(402.85, D0 + 0.95, -1.25));
  pot(b, 403.3, -1.7, 0.15, 0.3, "#8a98a8"); leafy(b, 403.3, D0 + 0.3, -1.7, 0.8, 6);
  b.build(root);
};
