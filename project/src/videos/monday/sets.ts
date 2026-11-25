// The places of "Why You Wake Up Just Before Your Alarm" (all coordinates from story.ts):
//  * the street: two rows of terraced houses on a cobbled street with pavements and lamp posts; Mabel's bakery (cream
//    house at x 0) gets a painted shopfront, a striped awning and a loaf sign; warm lit windows for the night shots
//  * Mabel's bedroom above the bakery: wallpaper, wainscot, plank floor, rug, a bed with a quilt, nightstand,
//    a window onto the night (or the 4 pm sun), a coat hook with her baker's whites (or the knocker-upper's cap + pole)
//  * the 1999 sleep lab: tiled floor, mint walls, two hospital beds, an instrument cart with a monitor
//  * the twin-bell alarm clock (a live object: hands, ringing shake) and the knocker-upper's pole
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, house, Ray, setSight, Kit, prop } from "./build";
import { ctex, rng, rep, planksHD, cobbleHD, stoneHD, grassHD, beam } from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pen, INK } from "./toon";
import { D0, NORTH, SOUTH, BAKERY, STREET_N, STREET_S, winAt, HouseDef, ROOM, BED, BED_X, STAND, LAB, CART, CAL, CAL_W, CAL_H, SCREEN, SCREEN_W, SCREEN_H, SCAN, TABLE, GYM, TREAD_X, TREAD_Z, TREAD_TOP } from "./story";
import { fxCalendar } from "./fxmonday";

// ---------------- painted textures ----------------
const wallpaper = (key: string, base: string, stripe: string, dot: string) => ctex("wp" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 128) { g.fillStyle = stripe; g.fillRect(x + 50, 0, 28, 512); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 54, 0, 4, 512); }
  for (let y = 32; y < 512; y += 96) for (let x = 0; x < 512; x += 128) {
    const cx = x + 14 + ((y / 96) % 2) * 0, cy = y + 30 * ((x / 128) % 2);
    g.fillStyle = dot; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.beginPath(); g.arc(cx + 7 * Math.cos(a), cy + 7 * Math.sin(a), 5, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#f3d27a"; g.beginPath(); g.arc(cx, cy, 3.5, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(120,90,70,${0.02 + r() * 0.03})`; g.beginPath(); g.arc(r() * 512, r() * 512, 20 + r() * 60, 0, Math.PI * 2); g.fill(); }
});
const quiltTex = (key: string, cols: string[]) => ctex("quilt" + key, 512, 512, (g, r) => {
  const n = 8, s = 512 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = cols[(x + y * 3 + Math.floor(r() * 2)) % cols.length]; g.fillRect(x * s, y * s, s, s); }
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.setLineDash([8, 7]); g.lineWidth = 3;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
  g.setLineDash([]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x + y) % 2 === 0) {
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(x * s + s / 2, y * s + s / 2, 7, 0, Math.PI * 2); g.fill();
  }
});
const rugTex = () => ctex("rug", 512, 340, (g) => {
  g.fillStyle = "#b5483f"; g.fillRect(0, 0, 512, 340);
  g.strokeStyle = "#f0d58a"; g.lineWidth = 14; g.strokeRect(24, 24, 464, 292);
  g.strokeStyle = "#2f5f6a"; g.lineWidth = 10; g.strokeRect(54, 54, 404, 232);
  g.fillStyle = "#f0d58a"; for (const [x, y] of [[256, 170], [150, 170], [362, 170]]) { g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + 30, y); g.lineTo(x, y + 40); g.lineTo(x - 30, y); g.closePath(); g.fill(); }
});
const tileTex = () => ctex("labTile", 512, 512, (g, r) => {
  const n = 8, s = 512 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? "#d9dccf" : "#c7ccc0"; g.fillRect(x * s, y * s, s, s); g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(x * s, y * s, s, s); }
  g.fillStyle = "rgba(80,90,80,0.35)"; for (let i = 0; i <= n; i++) { g.fillRect(i * s - 1, 0, 2, 512); g.fillRect(0, i * s - 1, 512, 2); }
});
/** the view out of the bedroom window: night (stars, moon, roofs, a lit window) or a sunny afternoon */
const viewTex = (kind: "night" | "day") => ctex("view" + kind, 512, 560, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 560);
  if (kind === "night") { sky.addColorStop(0, "#0b1433"); sky.addColorStop(1, "#2a3a6a"); } else { sky.addColorStop(0, "#5c9be0"); sky.addColorStop(1, "#bcd8f2"); }
  g.fillStyle = sky; g.fillRect(0, 0, 512, 560);
  if (kind === "night") {
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; const s = 1 + r() * 2.2; g.fillRect(r() * 512, r() * 330, s, s); }
    g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(360, 130, 46, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#14204a"; g.beginPath(); g.arc(382, 116, 42, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = "rgba(255,255,255,0.9)";
    for (const [x, y, s] of [[120, 120, 1], [380, 80, 0.8], [300, 210, 0.6]]) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + (k - 1.5) * 32 * s, y - (k % 2) * 16 * s, 34 * s, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(70, 60, 30, 0, Math.PI * 2); g.fill();
  }
  // rooftops across the street
  const roofs = kind === "night" ? ["#1b2244", "#222a52", "#161c3a"] : ["#c9775a", "#b8644f", "#8f97a8"];
  const walls = kind === "night" ? ["#232b55", "#2a3360"] : ["#ecdab2", "#d8a95f", "#e2c49a"];
  let x = -20;
  for (let i = 0; x < 540; i++) {
    const w = 110 + r() * 80, top = 360 + r() * 60;
    g.fillStyle = walls[i % walls.length]; g.fillRect(x, top, w, 560 - top);
    g.fillStyle = roofs[i % roofs.length]; g.beginPath(); g.moveTo(x - 8, top + 4); g.lineTo(x + w / 2, top - 70); g.lineTo(x + w + 8, top + 4); g.closePath(); g.fill();
    g.fillStyle = roofs[(i + 1) % roofs.length]; g.fillRect(x + w * 0.65, top - 95, 22, 60);
    for (let k = 0; k < 2; k++) {
      const lit = kind === "night" ? r() < 0.35 : false;
      g.fillStyle = lit ? "#ffd27a" : kind === "night" ? "#151b38" : "#6670b0";
      g.fillRect(x + 22 + k * (w / 2), top + 40, 26, 36);
    }
    x += w + 6;
  }
  // frame shadow inside the reveal
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, 0, 512, 14); g.fillRect(0, 0, 14, 560);
});
/** the bakery shopfront: dark green frame, two big windows of bread on shelves, a half-glazed door */
const shopTex = () => ctex("shopfront", 1024, 330, (g) => {
  g.fillStyle = "#24553f"; g.fillRect(0, 0, 1024, 330);
  g.fillStyle = "#1a3d2d"; g.fillRect(0, 300, 1024, 30);
  for (const [x0, w] of [[30, 380], [700, 300]]) {
    g.fillStyle = "#ffd98a"; g.fillRect(x0, 30, w, 250);
    for (let s = 0; s < 3; s++) {
      const y = 95 + s * 75;
      g.fillStyle = "#8a5a34"; g.fillRect(x0 + 6, y, w - 12, 8);
      for (let x = x0 + 22; x < x0 + w - 30; x += 52) {
        g.fillStyle = ["#c98a46", "#b5743a", "#dca055"][(x + s) % 3]; g.beginPath(); g.ellipse(x + 18, y - 16, 22, 15, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#8a5428"; g.lineWidth = 3; for (const k of [-8, 2, 12]) { g.beginPath(); g.moveTo(x + 18 + k - 4, y - 26); g.lineTo(x + 18 + k + 4, y - 8); g.stroke(); }
      }
    }
    g.strokeStyle = "#f7f2e8"; g.lineWidth = 8; g.strokeRect(x0, 30, w, 250);
    g.fillStyle = "#f7f2e8"; g.fillRect(x0 + w / 2 - 3, 30, 6, 250);
  }
  // door
  g.fillStyle = "#3a2a20"; g.fillRect(450, 40, 200, 260);
  g.fillStyle = "#ffd98a"; g.fillRect(470, 60, 160, 110);
  g.strokeStyle = "#f7f2e8"; g.lineWidth = 6; g.strokeRect(450, 40, 200, 260);
  g.fillStyle = "#d9b04a"; g.beginPath(); g.arc(620, 200, 8, 0, Math.PI * 2); g.fill();
});
/** where the shopfront glows at night: its windows (same layout as shopTex) */
const shopMask = () => ctex("shopMask", 1024, 330, (g) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 330);
  g.fillStyle = "#c98a3a"; for (const [x0, w] of [[30, 380], [700, 300]]) g.fillRect(x0, 30, w, 250);
  g.fillRect(470, 60, 160, 110);
});
/** hanging sign: a loaf of bread pictogram (no words) */
const loafSign = () => ctex("loafSign", 256, 256, (g) => {
  g.fillStyle = "#24553f"; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#e8c45a"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#dca055"; g.beginPath(); g.ellipse(128, 136, 80, 50, -0.15, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#7a4a22"; g.lineWidth = 6; g.stroke();
  g.lineWidth = 7; for (const k of [-36, -6, 24]) { g.beginPath(); g.moveTo(128 + k - 10, 110); g.lineTo(128 + k + 14, 160); g.stroke(); }
});
const awningTex = () => ctex("awnBakery", 512, 128, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f7f1e1" : "#2f7a55"; g.fillRect(i * 64, 0, 64, 128); }
  g.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 1; i < 8; i++) g.fillRect(i * 64 - 2, 0, 4, 128);
});

// ---------------- helpers ----------------
const M4 = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const glowMat = (key: string, col: string, k: number) => {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), fog: false });
  m.name = key; return m;
};
const unlit = (map: THREE.Texture, k = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k), fog: false });

// ======================================================================================================
// the street
// ======================================================================================================
export type Street = { glow: THREE.Object3D; lamps: THREE.Object3D; shop: THREE.MeshLambertMaterial };
export const buildStreet = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Street => {
  const b = new Batch(), r = rng(41);
  setSight(rays);
  const grass = lam("grassSt", () => ({ map: grassHD() })), cob = lam("cobbleSt", () => ({ map: cobbleHD() }));
  const pave = lam("paveSt", () => ({ map: rep(stoneHD("paveHD", ["#c9c2b6", "#bfb8ac", "#d3ccc0", "#b8b0a3"], "#8f877b"), 1, 1) }));
  const flat = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy: number) =>
    quad(V(x0, D0 + dy, z1), V(x1, D0 + dy, z1), V(x1, D0 + dy, z0), V(x0, D0 + dy, z0), u, v);
  b.add(flat(-900, 900, -900, 900, 450, 450, -0.02), grass);
  b.add(flat(-60, 60, STREET_N + 1.6, STREET_S - 1.6, 60, (STREET_S - STREET_N - 3.2) / 2, 0.0), cob);
  for (const [z0, z1] of [[STREET_N - 0.2, STREET_N + 1.6], [STREET_S - 1.6, STREET_S + 0.2]]) {
    b.add(boxGeo(V(-60, D0 - 0.05, z0), V(60, D0 + 0.14, z1), 1.5), pave);
  }
  // houses: both rows (the sight-line culler drops any that block a camera)
  const all: HouseDef[] = [...NORTH, ...SOUTH];
  for (const h of all) house(b, h.x, h.zf - h.dir * 4, h.dir > 0 ? 0 : Math.PI, h.w, 8, h.h, h.si, D0 + 0.14);
  // back streets for depth
  for (const zf of [-26, 26]) for (let x = -60, i = 0; x < 60; i++) { const w = i % 2 ? 9 : 7; house(b, x + w / 2, zf + (zf < 0 ? -4 : 4), zf < 0 ? 0 : Math.PI, w, 8, [8.4, 9.8, 7][i % 3], (i * 5) % 8); x += w + 0.25; }
  // ---- the bakery: shopfront, awning, hanging sign ----
  const bx = BAKERY.x, fz = STREET_N + 0.02;
  b.add(quad(V(bx - 4.1, D0 + 0.14, fz + 0.06), V(bx + 4.1, D0 + 0.14, fz + 0.06), V(bx + 4.1, D0 + 2.75, fz + 0.06), V(bx - 4.1, D0 + 2.75, fz + 0.06)), lam("shopfront", () => ({ map: shopTex(), emissive: new THREE.Color("#ffffff"), emissiveMap: shopMask(), emissiveIntensity: 0 })));
  const green = lam("shopGreen", () => ({ color: "#24553f" })), gold = lam("shopGold", () => ({ color: "#e8c45a" }));
  b.add(boxGeo(V(bx - 4.25, D0 + 2.75, fz), V(bx + 4.25, D0 + 3.15, fz + 0.22)), green); // fascia (plain: no lettering)
  b.add(boxGeo(V(bx - 4.25, D0 + 2.72, fz + 0.2), V(bx + 4.25, D0 + 2.79, fz + 0.26)), gold);
  const aw = lam("awnBakery", () => ({ map: awningTex(), side: THREE.DoubleSide }));
  b.add(quad(V(bx - 4.0, D0 + 3.05, fz + 0.2), V(bx + 4.0, D0 + 3.05, fz + 0.2), V(bx + 4.0, D0 + 2.55, fz + 1.35), V(bx - 4.0, D0 + 2.55, fz + 1.35), 4, 1), aw);
  const iron = lam("lampIron", () => ({ color: "#2f3340" }));
  b.add(boxGeo(V(bx - 4.6, D0 + 3.45, fz), V(bx - 4.54, D0 + 3.51, fz + 1.0)), iron);
  const sign = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), lam("loafSign", () => ({ map: loafSign(), side: THREE.DoubleSide })));
  sign.position.set(bx - 4.57, D0 + 3.0, fz + 0.75); sign.rotation.y = Math.PI / 2; sign.castShadow = true; sign.receiveShadow = true;
  root.add(sign);
  // ---- lamp posts along the pavements ----
  const lamps = new THREE.Group();
  const glass = glowMat("lampGlow", "#ffcf6a", 2.6), glassOff = lam("lampGlass", () => ({ color: "#ffe9a8" }));
  for (const [x, z] of [[-14, STREET_N + 1.2], [6.2, STREET_N + 1.2], [-4.5, STREET_S - 1.2], [15.5, STREET_S - 1.2], [24, STREET_N + 1.2], [-24, STREET_S - 1.2]]) {
    b.add(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), iron, M4(x, D0 + 1.84, z));
    b.add(new THREE.ConeGeometry(0.32, 0.3, 4).rotateY(Math.PI / 4), iron, M4(x, D0 + 4.15, z));
    b.add(boxGeo(V(x - 0.2, D0 + 3.5, z - 0.2), V(x + 0.2, D0 + 4.0, z + 0.2)), glassOff);
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.36), glass); g.position.set(x, D0 + 3.75, z); g.layers.set(NOINK); lamps.add(g);
  }
  root.add(lamps);
  // ---- crates and barrels by the doors ----
  const wood = lam("crateWood", () => ({ map: beam() }));
  for (const [x, z] of [[-6.4, STREET_N + 0.6], [9.6, STREET_S - 0.7], [-17.5, STREET_N + 0.55]]) b.add(boxGeo(V(x - 0.35, D0 + 0.14, z - 0.3), V(x + 0.35, D0 + 0.74, z + 0.3), 1), wood);
  for (const [x, z] of [[5.3, STREET_N + 0.5], [-20.5, STREET_S - 0.6]]) b.add(new THREE.CylinderGeometry(0.32, 0.3, 0.9, 16), lam("barrel", () => ({ color: "#8a5a3c" })), M4(x, D0 + 0.59, z));
  // trees at the street ends
  for (const [x, z] of [[-52, -1], [52, 1.5]]) prop(b, kit, "tree_oak", x, D0, z, 8, x);
  b.build(root);
  // ---- warm lit windows (night only): glass-sized glowing panes over the painted windows ----
  const glow = new THREE.Group(), warm = glowMat("winGlow", "#ffc46a", 1.7), mabel = glowMat("winMabel", "#ffb35a", 0.9);
  const pane = new THREE.PlaneGeometry(0.85, 1.25);
  for (const h of all) {
    const floors = Math.max(1, Math.floor(h.h / 2.8)), n = Math.max(1, Math.floor(h.w / 2.2));
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
      if (fl === 0 && i === Math.floor(n / 2)) continue; // door
      if (h === BAKERY && fl === 0) continue; // shopfront
      const isMabel = h === BAKERY && fl === 1 && i === 1;
      if (!isMabel && r() > 0.22) continue;
      const [x, y, z] = winAt(h, fl, i), m = new THREE.Mesh(pane, isMabel ? mabel : warm);
      m.position.set(x, y + 0.14, z + 0.02 * h.dir); m.rotation.y = h.dir > 0 ? 0 : Math.PI; m.layers.set(NOINK);
      glow.add(m);
    }
  }
  root.add(glow);
  setSight([]);
  return { glow, lamps, shop: lam("shopfront", () => ({})) as THREE.MeshLambertMaterial };
};

// ======================================================================================================
// the bedroom
// ======================================================================================================
export type Room = { window: THREE.MeshBasicMaterial; quilt: THREE.MeshLambertMaterial; mabel: THREE.Object3D; knocker: THREE.Object3D; lamp: THREE.Mesh };
export const QUILTS = { mabel: ["#d9a441", "#c25a7a", "#5a8fc2", "#e9dcc0"], knocker: ["#5d7a3a", "#8c3b4a", "#3f6fb5", "#d8c8a0"] };
export const buildRoom = (root: THREE.Object3D): Room => {
  const walls = new Batch(), b = new Batch();
  const { x0, x1, z0, z1, h } = ROOM;
  const paper = lam("wpMabel", () => ({ map: rep(wallpaper("mabel", "#e7c3b4", "#dcae9c", "#b8665f"), 1, 1) }));
  const wains = lam("wainscot", () => ({ color: "#8f5a3c" })), trim = lam("roomTrim", () => ({ color: "#f3e9d6" }));
  const floor = lam("roomFloor", () => ({ map: rep(planksHD(), (x1 - x0) / 2.2, (z1 - z0) / 2.2) }));
  // floor + three walls (no south wall: the cameras stand there); walls cast no shadow so the key reaches the room
  b.add(quad(V(x0 - 2, D0, z1 + 3), V(x1 + 2, D0, z1 + 3), V(x1 + 2, D0, z0), V(x0 - 2, D0, z0), (x1 - x0 + 4) / 2.2, (z1 - z0 + 3) / 2.2), floor);
  const wall = (a: THREE.Vector3, c: THREE.Vector3, len: number) => {
    // a -> c along the floor, facing the room
    walls.add(quad(V(a.x, D0 + 0.9, a.z), V(c.x, D0 + 0.9, c.z), V(c.x, D0 + h, c.z), V(a.x, D0 + h, a.z), len / 1.4, (h - 0.9) / 1.4), paper);
    walls.add(quad(V(a.x, D0, a.z), V(c.x, D0, c.z), V(c.x, D0 + 0.9, c.z), V(a.x, D0 + 0.9, a.z)), wains);
  };
  // north wall in two parts around the window (x 299.8 .. 300.8, sill 1.25 .. 2.35)
  const WX0 = 299.82, WX1 = 300.78, WY0 = D0 + 1.3, WY1 = D0 + 2.36;
  walls.add(quad(V(x0, D0 + 0.9, z0), V(WX0, D0 + 0.9, z0), V(WX0, D0 + h, z0), V(x0, D0 + h, z0), (WX0 - x0) / 1.4, (h - 0.9) / 1.4), paper);
  walls.add(quad(V(WX1, D0 + 0.9, z0), V(x1, D0 + 0.9, z0), V(x1, D0 + h, z0), V(WX1, D0 + h, z0), (x1 - WX1) / 1.4, (h - 0.9) / 1.4), paper);
  walls.add(quad(V(WX0, D0 + 0.9, z0), V(WX1, D0 + 0.9, z0), V(WX1, WY0, z0), V(WX0, WY0, z0), 0.7, 0.3), paper);
  walls.add(quad(V(WX0, WY1, z0), V(WX1, WY1, z0), V(WX1, D0 + h, z0), V(WX0, D0 + h, z0), 0.7, 0.25), paper);
  walls.add(quad(V(x0, D0, z0), V(x1, D0, z0), V(x1, D0 + 0.9, z0), V(x0, D0 + 0.9, z0)), wains);
  wall(V(x0, 0, z1 + 3), V(x0, 0, z0), z1 + 3 - z0); // west
  wall(V(x1, 0, z0), V(x1, 0, z1 + 3), z1 + 3 - z0); // east
  // ceiling (above every lens) + rails
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 3), V(x0, D0 + h, z1 + 3)), lam("ceiling", () => ({ color: "#efe6d8" })));
  for (const [ax, az, cx, cz] of [[x0, z0 + 0.03, x1, z0 + 0.03], [x0 + 0.03, z0, x0 + 0.03, z1 + 3], [x1 - 0.03, z0, x1 - 0.03, z1 + 3]] as const) {
    b.add(boxGeo(V(Math.min(ax, cx) - 0.03, D0 + 0.86, Math.min(az, cz) - 0.03), V(Math.max(ax, cx) + 0.03, D0 + 0.94, Math.max(az, cz) + 0.03)), trim);
    b.add(boxGeo(V(Math.min(ax, cx) - 0.03, D0, Math.min(az, cz) - 0.03), V(Math.max(ax, cx) + 0.03, D0 + 0.12, Math.max(az, cz) + 0.03)), trim);
  }
  walls.build(root, false);
  // ---- window: frame, sill, the view, curtains ----
  const view = unlit(viewTex("night"), 1.0);
  const vm = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0, WY1 - WY0), view);
  vm.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, z0 - 0.06); vm.layers.set(NOINK); root.add(vm);
  const frame = lam("winFrame", () => ({ color: "#f7f2e8" }));
  for (const [a, c] of [[V(WX0 - 0.07, WY0 - 0.07, z0 - 0.06), V(WX0, WY1 + 0.07, z0 + 0.05)], [V(WX1, WY0 - 0.07, z0 - 0.06), V(WX1 + 0.07, WY1 + 0.07, z0 + 0.05)],
    [V(WX0, WY1, z0 - 0.06), V(WX1, WY1 + 0.07, z0 + 0.05)], [V(WX0 - 0.12, WY0 - 0.1, z0 - 0.06), V(WX1 + 0.12, WY0, z0 + 0.12)],
    [V((WX0 + WX1) / 2 - 0.025, WY0, z0 - 0.05), V((WX0 + WX1) / 2 + 0.025, WY1, z0 - 0.02)], [V(WX0, (WY0 + WY1) / 2 - 0.025, z0 - 0.05), V(WX1, (WY0 + WY1) / 2 + 0.025, z0 - 0.02)]] as const)
    b.add(boxGeo(a, c), frame);
  const curtain = lam("curtain", () => ({ color: "#4f7fb8" }));
  for (const s of [-1, 1]) {
    const cx = s < 0 ? WX0 - 0.2 : WX1 + 0.2, g = new THREE.CylinderGeometry(0.17, 0.24, 1.45, 10, 1, false);
    b.add(g, curtain, M4(cx, D0 + 1.88, z0 + 0.14));
  }
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 8).rotateZ(Math.PI / 2), lam("rail", () => ({ color: "#8a6a3a" })), M4((WX0 + WX1) / 2, D0 + 2.62, z0 + 0.12));
  // ---- the bed ----
  const wood = lam("bedWood", () => ({ map: beam() }));
  const sheet = lam("sheet", () => ({ color: "#f4f1ea" }));
  const quilt = lam("quiltMat", () => ({ map: rep(quiltTex("mabel", QUILTS.mabel), 1.2, 1.6) })) as THREE.MeshLambertMaterial;
  const { x0: bx0, x1: bx1, z0: bz0, z1: bz1, top } = BED;
  b.add(boxGeo(V(bx0 - 0.06, D0 + 0.12, bz0), V(bx1 + 0.06, D0 + 0.36, bz1), 1), wood); // frame rail
  for (const [x, z, hh] of [[bx0 - 0.04, bz0 + 0.04, 1.12], [bx1 + 0.04, bz0 + 0.04, 1.12], [bx0 - 0.04, bz1 - 0.04, 0.72], [bx1 + 0.04, bz1 - 0.04, 0.72]] as const)
    b.add(boxGeo(V(x - 0.05, D0, z - 0.05), V(x + 0.05, D0 + hh, z + 0.05)), wood);
  b.add(boxGeo(V(bx0, D0 + 0.4, bz0 + 0.0), V(bx1, D0 + 1.02, bz0 + 0.05)), wood); // headboard
  b.add(new THREE.CylinderGeometry(0.33, 0.33, bx1 - bx0, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), wood, M4(BED_X, D0 + 1.02, bz0 + 0.025).multiply(new THREE.Matrix4().makeScale(1, 1, 0.08)));
  b.add(boxGeo(V(bx0, D0 + 0.36, bz1 - 0.06), V(bx1, D0 + 0.66, bz1 - 0.01)), wood); // footboard
  b.add(boxGeo(V(bx0 + 0.02, D0 + 0.36, bz0 + 0.05), V(bx1 - 0.02, top, bz1 - 0.06)), sheet); // mattress
  const pil = new THREE.SphereGeometry(1, 24, 12);
  b.add(pil, sheet, new THREE.Matrix4().compose(V(BED_X, top + 0.07, bz0 + 0.24), new THREE.Quaternion(), V(0.42, 0.1, 0.16)));
  // quilt: a slab with a soft body hump and a turned-down sheet at the top
  b.add(boxGeo(V(bx0 - 0.05, top - 0.12, -1.5), V(bx1 + 0.05, top + 0.06, bz1 - 0.03)), quilt);
  b.add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), quilt, new THREE.Matrix4().compose(V(BED_X, top + 0.03, -0.7), new THREE.Quaternion(), V(0.4, 0.08, 0.66)));
  b.add(boxGeo(V(bx0 - 0.05, top + 0.0, -1.52), V(bx1 + 0.05, top + 0.08, -1.36)), sheet);
  // ---- nightstand + a little lamp (off) ----
  const [sx, , sz] = STAND;
  b.add(boxGeo(V(sx - 0.25, D0, sz - 0.24), V(sx + 0.25, D0 + 0.56, sz + 0.24), 1), wood);
  b.add(boxGeo(V(sx - 0.28, D0 + 0.56, sz - 0.27), V(sx + 0.28, D0 + 0.6, sz + 0.27), 1), wood);
  b.add(boxGeo(V(sx - 0.2, D0 + 0.32, sz + 0.24), V(sx + 0.2, D0 + 0.5, sz + 0.26)), lam("drawer", () => ({ color: "#a8724a" })));
  b.add(new THREE.SphereGeometry(0.025, 8, 6), gold(), M4(sx, D0 + 0.41, sz + 0.27));
  b.add(new THREE.CylinderGeometry(0.05, 0.07, 0.22, 12), lam("lampBase", () => ({ color: "#3f6fb5" })), M4(sx - 0.14, D0 + 0.71, sz - 0.12));
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.16, 16, 1, true), lam("lampShade", () => ({ color: "#f3e3c6", side: THREE.DoubleSide })));
  lamp.position.set(sx - 0.14, D0 + 0.88, sz - 0.12); lamp.castShadow = true; lamp.receiveShadow = true; root.add(lamp);
  // ---- rug, picture, door ----
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.13), lam("rug", () => ({ map: rugTex() })));
  rug.rotation.x = -Math.PI / 2; rug.position.set(BED_X - 0.1, D0 + 0.006, 0.9); rug.receiveShadow = true; root.add(rug);
  const pic = ctex("picHills", 256, 200, (g) => {
    g.fillStyle = "#9cc6ea"; g.fillRect(0, 0, 256, 200); g.fillStyle = "#6aab4f"; g.beginPath(); g.ellipse(80, 200, 140, 90, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#4c9a37"; g.beginPath(); g.ellipse(210, 210, 120, 70, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(200, 50, 22, 0, Math.PI * 2); g.fill();
  });
  b.add(boxGeo(V(x0, D0 + 1.45, -0.6), V(x0 + 0.04, D0 + 2.05, 0.15)), lam("picFrame", () => ({ color: "#b5864e" })));
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.48), lam("picHills", () => ({ map: pic })));
  pm.position.set(x0 + 0.045, D0 + 1.75, -0.225); pm.rotation.y = Math.PI / 2; pm.receiveShadow = true; root.add(pm);
  b.add(boxGeo(V(x1 - 0.05, D0, 0.6), V(x1, D0 + 2.1, 1.5)), lam("roomDoor", () => ({ color: "#7a4a2c" })));
  b.add(boxGeo(V(x1 - 0.07, D0, 0.52), V(x1, D0 + 2.18, 0.6)), trim); b.add(boxGeo(V(x1 - 0.07, D0, 1.5), V(x1, D0 + 2.18, 1.58)), trim);
  b.add(boxGeo(V(x1 - 0.07, D0 + 2.1, 0.52), V(x1, D0 + 2.18, 1.58)), trim);
  // a chair with a cardigan at the east wall
  const chair = lam("chairWood", () => ({ color: "#a8724a" }));
  b.add(boxGeo(V(x1 - 0.62, D0 + 0.42, -1.3), V(x1 - 0.18, D0 + 0.47, -0.86)), chair);
  for (const [dx, dz] of [[-0.6, -1.28], [-0.2, -1.28], [-0.6, -0.88], [-0.2, -0.88]]) b.add(boxGeo(V(x1 + dx - 0.02, D0, dz - 0.02), V(x1 + dx + 0.02, D0 + 0.42, dz + 0.02)), chair);
  b.add(boxGeo(V(x1 - 0.22, D0 + 0.47, -1.3), V(x1 - 0.18, D0 + 0.98, -0.86)), chair);
  b.build(root);
  // ---- dressing per owner: Mabel's baker's whites on the hook / the knocker-upper's cap and pole ----
  const hook = (g: THREE.Object3D) => { g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); root.add(g); return g; };
  const mabel = new THREE.Group(), knocker = new THREE.Group();
  const whites = lam("bakerWhite", () => ({ color: "#f6f2ea" }));
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.75, 0.42), whites); apron.position.set(x1 - 0.03, D0 + 1.42, -0.2); mabel.add(apron);
  const toque = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.26, 16), whites); toque.position.set(x1 - 0.16, D0 + 1.98, -0.2); mabel.add(toque);
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 10), whites); puff.position.set(x1 - 0.16, D0 + 2.15, -0.2); puff.scale.set(1, 0.6, 1); mabel.add(puff);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam("capCloth", () => ({ color: "#5a4a3c" })));
  cap.position.set(x1 - 0.12, D0 + 1.86, -0.2); cap.scale.set(1, 0.5, 1); knocker.add(cap);
  const coat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.5), lam("coatBrown", () => ({ color: "#6e4a30" }))); coat.position.set(x1 - 0.05, D0 + 1.35, -0.2); knocker.add(coat);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 2.6, 8), lam("poleWood", () => ({ color: "#8a5a34" })));
  pole.position.set(x1 - 0.12, D0 + 1.28, 0.25); pole.rotation.z = 0.06; knocker.add(pole);
  hook(mabel); hook(knocker);
  return { window: view, quilt, mabel, knocker, lamp };
};
const gold = () => lam("knobGold", () => ({ color: "#d9b04a" }));
export const setView = (m: THREE.MeshBasicMaterial, kind: "night" | "day") => {
  const t = viewTex(kind);
  if (m.map !== t) { m.map = t; m.needsUpdate = true; }
  m.color.setScalar(kind === "day" ? 1.25 : 1.0);
};
export const setQuilt = (m: THREE.MeshLambertMaterial, who: "mabel" | "knocker") => {
  const t = quiltTex(who, QUILTS[who]);
  if ((m.map as THREE.Texture & { _k?: string })?._k !== who) { const c = rep(t, 1.2, 1.6) as THREE.Texture & { _k?: string }; c._k = who; m.map = c; m.needsUpdate = true; }
};

// ======================================================================================================
// the sleep lab
// ======================================================================================================
export const buildLab = (root: THREE.Object3D) => {
  const walls = new Batch(), b = new Batch();
  const { x0, x1, z0, z1, h } = LAB;
  const mint = lam("labWall", () => ({ color: "#bfe0d2" })), dado = lam("labDado", () => ({ color: "#7fb0a3" }));
  b.add(quad(V(x0 - 2, D0, z1 + 3), V(x1 + 2, D0, z1 + 3), V(x1 + 2, D0, z0), V(x0 - 2, D0, z0), (x1 - x0 + 4) / 2, (z1 - z0 + 3) / 2), lam("labTile", () => ({ map: tileTex() })));
  const wall = (a: THREE.Vector3, c: THREE.Vector3) => {
    walls.add(quad(V(a.x, D0 + 1.0, a.z), V(c.x, D0 + 1.0, c.z), V(c.x, D0 + h, c.z), V(a.x, D0 + h, a.z)), mint);
    walls.add(quad(V(a.x, D0, a.z), V(c.x, D0, c.z), V(c.x, D0 + 1.0, c.z), V(a.x, D0 + 1.0, a.z)), dado);
  };
  wall(V(x0, 0, z0), V(x1, 0, z0)); wall(V(x0, 0, z1 + 3), V(x0, 0, z0)); wall(V(x1, 0, z0), V(x1, 0, z1 + 3));
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 3), V(x0, D0 + h, z1 + 3)), lam("labCeil", () => ({ color: "#eef2ee" })));
  walls.build(root, false);
  // ceiling light panels (glow)
  for (const x of [398.6, 401.4]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.5), glowMat("labLight", "#f4fbff", 1.6)); m.position.set(x, D0 + h - 0.03, -0.8); m.layers.set(NOINK); root.add(m); }
  // window with closed blinds on the west wall, a notice board with pinned graphs
  const blinds = ctex("blinds", 256, 256, (g) => { g.fillStyle = "#e8e4d6"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#c9c4b4"; for (let y = 0; y < 256; y += 16) g.fillRect(0, y, 256, 4); });
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.2), lam("blinds", () => ({ map: blinds })));
  bl.position.set(x0 + 0.02, D0 + 1.75, 0.2); bl.rotation.y = Math.PI / 2; bl.receiveShadow = true; root.add(bl);
  const board = ctex("labBoard", 256, 200, (g) => {
    g.fillStyle = "#c9a26b"; g.fillRect(0, 0, 256, 200);
    for (const [x, y] of [[20, 20], [140, 30], [40, 110], [150, 115]]) {
      g.fillStyle = "#fbfaf4"; g.fillRect(x, y, 90, 66); g.strokeStyle = "#3f6fb5"; g.lineWidth = 3; g.beginPath();
      for (let k = 0; k <= 8; k++) g.lineTo(x + 8 + k * 9, y + 50 - 30 * Math.abs(Math.sin(k * 0.7 + x))); g.stroke();
      g.fillStyle = "#d23b3b"; g.beginPath(); g.arc(x + 45, y + 4, 4, 0, Math.PI * 2); g.fill();
    }
  });
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.86), lam("labBoard", () => ({ map: board })));
  bm.position.set(x1 - 0.02, D0 + 1.7, -0.9); bm.rotation.y = -Math.PI / 2; bm.receiveShadow = true; root.add(bm);
  const steel = lam("labSteel", () => ({ color: "#aeb6bf" })), sheet = lam("sheet", () => ({ color: "#f4f1ea" })), blanket = lam("labBlanket", () => ({ color: "#8fb3d9" }));
  // ---- dressing groups (world.ts shows one per shot): the wall screen, the scanner, the snack table ----
  const wharton = new THREE.Group(), scan = new THREE.Group(), snack = new THREE.Group();
  const add = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, at?: THREE.Matrix4) => {
    const me = new THREE.Mesh(geo, m); if (at) me.applyMatrix4(at); me.castShadow = true; me.receiveShadow = true; g.add(me); return me;
  };
  const caseM = lam("screenCase", () => ({ color: "#2a2d36" }));
  add(wharton, boxGeo(V(SCREEN[0] - SCREEN_W / 2 - 0.08, SCREEN[1] - SCREEN_H / 2 - 0.08, z0), V(SCREEN[0] + SCREEN_W / 2 + 0.08, SCREEN[1] + SCREEN_H / 2 + 0.08, z0 + 0.07)), caseM);
  add(wharton, boxGeo(V(SCREEN[0] - 0.9, D0 + 0.74, z0), V(SCREEN[0] + 0.9, D0 + 0.8, z0 + 0.7)), lam("deskTop", () => ({ color: "#c9a26b" })));
  for (const dx of [-0.85, 0.85]) add(wharton, boxGeo(V(SCREEN[0] + dx - 0.03, D0, z0 + 0.05), V(SCREEN[0] + dx + 0.03, D0 + 0.74, z0 + 0.65)), steel);
  add(wharton, boxGeo(V(SCREEN[0] - 0.5, D0 + 0.8, z0 + 0.2), V(SCREEN[0] - 0.1, D0 + 0.82, z0 + 0.45)), caseM); // keyboard
  for (let i = 0; i < 3; i++) add(wharton, boxGeo(V(SCREEN[0] + 0.2 + i * 0.12, D0 + 0.8, z0 + 0.2), V(SCREEN[0] + 0.3 + i * 0.12, D0 + 0.8 + 0.06 + i * 0.03, z0 + 0.34)), lam("paper" + i, () => ({ color: ["#fbfaf4", "#f3e3a6", "#d8e6f4"][i] })));
  // the scanner: a white ring (axis along z) on a plinth, a bed sliding into it with a blanket over the feet
  const white = lam("scanWhite", () => ({ color: "#eef0f2" }));
  const ring = new THREE.TorusGeometry(0.62, 0.3, 20, 48); ring.scale(1, 1, 1.5);
  add(scan, ring, white, M4(SCAN[0], SCAN[1], SCAN[2]));
  add(scan, new THREE.TorusGeometry(0.62, 0.31, 8, 48, Math.PI * 2).scale(1, 1, 0.12), lam("scanBlue", () => ({ color: "#3f6fb5" })), M4(SCAN[0], SCAN[1], SCAN[2] + 0.46));
  add(scan, boxGeo(V(SCAN[0] - 0.55, D0, SCAN[2] - 0.45), V(SCAN[0] + 0.55, SCAN[1] - 0.6, SCAN[2] + 0.45)), white);
  add(scan, boxGeo(V(SCAN[0] - 0.28, D0, SCAN[2] + 0.45), V(SCAN[0] + 0.28, D0 + 0.62, SCAN[2] + 2.1)), white);
  add(scan, boxGeo(V(SCAN[0] - 0.3, D0 + 0.62, SCAN[2] - 0.6), V(SCAN[0] + 0.3, D0 + 0.72, SCAN[2] + 2.1)), sheet);
  add(scan, new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), blanket, new THREE.Matrix4().compose(V(SCAN[0], D0 + 0.7, SCAN[2] + 1.35), new THREE.Quaternion(), V(0.3, 0.16, 0.72)));
  for (const s2 of [-1, 1]) add(scan, new THREE.SphereGeometry(1, 12, 8), lam("sock", () => ({ color: "#f3b23a" })), new THREE.Matrix4().compose(V(SCAN[0] + s2 * 0.09, D0 + 0.82, SCAN[2] + 2.02), new THREE.Quaternion(), V(0.06, 0.08, 0.06)));
  // the snack table: a cloth, a bowl of apples and bananas on the left, chocolate bars on the right
  const [tx, ty, tz] = TABLE;
  add(snack, boxGeo(V(tx - 0.9, ty - 0.04, tz - 0.36), V(tx + 0.9, ty, tz + 0.36)), lam("tableTop", () => ({ color: "#b5864e" })));
  add(snack, boxGeo(V(tx - 0.92, ty - 0.3, tz + 0.34), V(tx + 0.92, ty, tz + 0.38)), lam("tableCloth", () => ({ color: "#f4f1ea" })));
  for (const [dx, dz] of [[-0.84, -0.3], [0.84, -0.3], [-0.84, 0.3], [0.84, 0.3]]) add(snack, boxGeo(V(tx + dx - 0.03, D0, tz + dz - 0.03), V(tx + dx + 0.03, ty - 0.04, tz + dz + 0.03)), lam("tableLeg", () => ({ color: "#8a5a34" })));
  add(snack, new THREE.SphereGeometry(0.2, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lam("bowl", () => ({ color: "#3f6fb5", side: THREE.DoubleSide })), M4(tx - 0.45, ty + 0.17, tz));
  const red = lam("appleRed", () => ({ color: "#d8392f" }));
  for (const [dx, dz, dy] of [[-0.08, -0.05, 0], [0.07, -0.06, 0], [0, 0.07, 0], [-0.02, 0, 0.08], [0.1, 0.06, 0.02]]) add(snack, new THREE.SphereGeometry(0.065, 14, 10), red, M4(tx - 0.45 + dx, ty + 0.07 + dy, tz + dz));
  const yel = lam("banana", () => ({ color: "#f3cf3a" }));
  for (const k of [0, 1, 2]) { const g = new THREE.TorusGeometry(0.14, 0.03, 8, 16, Math.PI * 0.7); add(snack, g, yel, M4(tx - 0.06, ty + 0.05 + k * 0.035, tz + 0.02 - k * 0.04).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(new THREE.Matrix4().makeRotationZ(0.3 + k * 0.3))); }
  const wrap = lam("chocWrap", () => ({ color: "#d23b3b" })), choc = lam("choc", () => ({ color: "#6b3a22" }));
  for (let i = 0; i < 6; i++) {
    const x = tx + 0.3 + (i % 3) * 0.17, z = tz - 0.12 + Math.floor(i / 3) * 0.2, y = ty + 0.012;
    add(snack, boxGeo(V(x - 0.07, y, z - 0.035), V(x + 0.07, y + 0.022, z + 0.035)), i % 2 ? wrap : lam("chocWrap2", () => ({ color: "#7a3fa0" })));
    add(snack, boxGeo(V(x + 0.03, y + 0.001, z - 0.036), V(x + 0.072, y + 0.024, z + 0.036)), choc);
  }
  for (const g of [wharton, scan, snack]) { g.visible = false; root.add(g); }
  // instrument cart between the beds: shelves, a monitor box (screen = effect card), dials
  const [cx, , cz] = CART, cart = lam("cartGrey", () => ({ color: "#d4d8dc" })), dark = lam("monitorCase", () => ({ color: "#3a3d47" }));
  b.add(boxGeo(V(cx - 0.32, D0 + 0.1, cz - 0.25), V(cx + 0.32, D0 + 0.94, cz + 0.25)), cart);
  b.add(boxGeo(V(cx - 0.34, D0 + 0.94, cz - 0.27), V(cx + 0.34, D0 + 0.98, cz + 0.27)), steel);
  b.add(boxGeo(V(cx - 0.3, D0 + 0.98, cz - 0.2), V(cx + 0.2, D0 + 1.56, cz + 0.08)), dark);
  for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12).rotateX(Math.PI / 2), lam("dial" + i, () => ({ color: ["#e2453c", "#f3b23a", "#7fbf4a"][i] })), M4(cx - 0.18 + i * 0.13, D0 + 0.8, cz + 0.26));
  for (const [dx, dz] of [[-0.28, -0.2], [0.28, -0.2], [-0.28, 0.2], [0.28, 0.2]]) b.add(new THREE.SphereGeometry(0.05, 8, 6), dark, M4(cx + dx, D0 + 0.05, cz + dz));
  // a coat stand by the door
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), steel, M4(x1 - 0.4, D0 + 0.9, 1.6));
  b.build(root);
  return { wharton, scan, snack };
};
export type Lab = ReturnType<typeof buildLab>;

// ======================================================================================================
// the university gym: rubber floor, cream + blue walls, a mirror wall, four treadmills, a dumbbell rack, balls
// ======================================================================================================
export const buildGym = (root: THREE.Object3D) => {
  const walls = new Batch(), b = new Batch();
  const { x0, x1, z0, z1, h } = GYM;
  const rubber = ctex("gymFloor", 512, 512, (g, r) => {
    g.fillStyle = "#3c4456"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = ["#58627a", "#2c3240", "#c9ccd2", "#3f6fb5"][Math.floor(r() * 4)]; g.fillRect(r() * 512, r() * 512, 2, 2); }
    g.fillStyle = "rgba(0,0,0,0.35)"; for (let i = 0; i <= 2; i++) { g.fillRect(i * 256 - 2, 0, 4, 512); g.fillRect(0, i * 256 - 2, 512, 4); }
  });
  b.add(quad(V(x0 - 2, D0, z1 + 3), V(x1 + 2, D0, z1 + 3), V(x1 + 2, D0, z0), V(x0 - 2, D0, z0), (x1 - x0 + 4) / 2, (z1 - z0 + 3) / 2), lam("gymFloor", () => ({ map: rep(rubber, 1, 1) })));
  const cream = lam("gymWall", () => ({ color: "#f2e6c4" })), blue = lam("gymBlue", () => ({ color: "#2f6fb0" })), stripe = lam("gymStripe", () => ({ color: "#f3b23a" }));
  const wall = (a: THREE.Vector3, c: THREE.Vector3) => {
    walls.add(quad(V(a.x, D0 + 1.2, a.z), V(c.x, D0 + 1.2, c.z), V(c.x, D0 + h, c.z), V(a.x, D0 + h, a.z)), cream);
    walls.add(quad(V(a.x, D0 + 1.1, a.z), V(c.x, D0 + 1.1, c.z), V(c.x, D0 + 1.2, c.z), V(a.x, D0 + 1.2, a.z)), stripe);
    walls.add(quad(V(a.x, D0, a.z), V(c.x, D0, c.z), V(c.x, D0 + 1.1, c.z), V(a.x, D0 + 1.1, a.z)), blue);
  };
  wall(V(x0, 0, z0), V(x1, 0, z0)); wall(V(x0, 0, z1 + 3), V(x0, 0, z0)); wall(V(x1, 0, z0), V(x1, 0, z1 + 3));
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1 + 3), V(x0, D0 + h, z1 + 3)), lam("gymCeil", () => ({ color: "#e8e4da" })));
  walls.build(root, false);
  for (const z of [-1.4, 0.6]) { const m = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.04, 0.3), glowMat("gymLight", "#f4fbff", 1.7)); m.position.set((x0 + x1) / 2, D0 + h - 0.03, z); m.layers.set(NOINK); root.add(m); }
  // the mirror wall behind the treadmills (unlit, pale blue with streaks)
  const mirror = ctex("gymMirror", 512, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 512, 256); gr.addColorStop(0, "#cfe3f2"); gr.addColorStop(1, "#9fc0dc"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "rgba(255,255,255,0.55)"; for (const x of [60, 90, 300, 330]) { g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 70, 0); g.lineTo(x + 86, 0); g.lineTo(x + 16, 256); g.fill(); }
    g.fillStyle = "#8a909c"; for (let i = 0; i <= 4; i++) g.fillRect(i * 128 - 3, 0, 6, 256);
  });
  const mm = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.5), unlit(mirror, 0.95)); mm.position.set((x0 + x1) / 2 - 0.2, D0 + 1.95, z0 + 0.02); mm.layers.set(NOINK); root.add(mm);
  // pennants along the top of the mirror
  for (let i = 0; i < 9; i++) {
    const x = x0 + 0.9 + i * 0.62, g = new THREE.BufferGeometry().setFromPoints([V(x - 0.18, D0 + 2.95, z0 + 0.04), V(x + 0.18, D0 + 2.95, z0 + 0.04), V(x, D0 + 2.66, z0 + 0.04)]);
    g.computeVertexNormals(); const pm = new THREE.Mesh(g, lam("pennant" + (i % 2), () => ({ color: i % 2 ? "#f3b23a" : "#2f6fb0", side: THREE.DoubleSide }))); pm.receiveShadow = true; root.add(pm);
  }
  // treadmills facing the room (+z): deck, belt, two uprights at the front, a console, side rails
  const deck = lam("tmDeck", () => ({ color: "#3a3d47" })), belt = lam("tmBelt", () => ({ color: "#22242b" })), metal = lam("tmMetal", () => ({ color: "#b9c0c8" })), cons = lam("tmConsole", () => ({ color: "#4a4f5c" }));
  for (const x of TREAD_X) {
    b.add(boxGeo(V(x - 0.36, D0, TREAD_Z - 0.75), V(x + 0.36, TREAD_TOP - 0.02, TREAD_Z + 0.6)), deck);
    b.add(boxGeo(V(x - 0.26, TREAD_TOP - 0.02, TREAD_Z - 0.72), V(x + 0.26, TREAD_TOP, TREAD_Z + 0.55)), belt);
    for (const s2 of [-1, 1]) {
      b.add(boxGeo(V(x + s2 * 0.31 - 0.025, D0, TREAD_Z + 0.5), V(x + s2 * 0.31 + 0.025, D0 + 1.05, TREAD_Z + 0.56)), metal);
      b.add(boxGeo(V(x + s2 * 0.31 - 0.02, D0 + 0.95, TREAD_Z + 0.0), V(x + s2 * 0.31 + 0.02, D0 + 0.99, TREAD_Z + 0.56)), metal);
    }
    b.add(boxGeo(V(x - 0.3, D0 + 1.02, TREAD_Z + 0.48), V(x + 0.3, D0 + 1.16, TREAD_Z + 0.62)), cons);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.08), glowMat("tmScreen", "#7dd3ff", 1.2)); sc.position.set(x, D0 + 1.09, TREAD_Z + 0.625); sc.layers.set(NOINK); root.add(sc);
  }
  // the dumbbell rack on the east wall, exercise balls, a bench
  const rack = lam("rack", () => ({ color: "#2a2d36" }));
  b.add(boxGeo(V(x1 - 0.55, D0, -1.6), V(x1 - 0.05, D0 + 0.7, 0.9)), rack);
  for (let i = 0; i < 6; i++) for (const y of [0.45, 0.75]) {
    const z = -1.4 + i * 0.4, r = 0.05 + i * 0.01;
    b.add(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 8).rotateX(Math.PI / 2), metal, M4(x1 - 0.3, D0 + y, z));
    for (const s2 of [-1, 1]) b.add(new THREE.CylinderGeometry(r, r, 0.05, 14).rotateX(Math.PI / 2), deck, M4(x1 - 0.3, D0 + y, z + s2 * 0.13));
  }
  for (const [x, z, r, c] of [[x0 + 0.6, 0.2, 0.33, "#e2453c"], [x0 + 0.9, 1.2, 0.28, "#3f6fb5"], [x1 - 0.9, 1.6, 0.3, "#7fbf4a"]] as const)
    b.add(new THREE.SphereGeometry(r, 24, 14), lam("ball" + c, () => ({ color: c })), M4(x, D0 + r, z));
  b.add(boxGeo(V(x0 + 0.3, D0 + 0.42, -1.0), V(x0 + 0.65, D0 + 0.5, 0.1)), lam("benchPad", () => ({ color: "#c0353a" })));
  for (const z of [-0.9, 0.0]) b.add(boxGeo(V(x0 + 0.42, D0, z - 0.03), V(x0 + 0.53, D0 + 0.42, z + 0.03)), metal);
  b.build(root);
};

// ======================================================================================================
// the wall calendar in Ted's room: a live canvas page (Monday circled, a clean new page, Friday, ...)
// ======================================================================================================
export type CalCue = { col: number; row: number; circle: number; header?: string; fresh?: boolean; shine?: number };
export class WallCal {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; cv: HTMLCanvasElement; tex: THREE.CanvasTexture; key = "";
  constructor(root: THREE.Object3D) {
    this.cv = document.createElement("canvas"); this.cv.width = 600; this.cv.height = 700;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, fog: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(CAL_W, CAL_H), this.mat);
    this.mesh.position.set(...CAL); this.mesh.layers.set(NOINK); this.mesh.visible = false;
    root.add(this.mesh);
  }
  set(c: CalCue, k: number) {
    const key = JSON.stringify([c.col, c.row, Math.round(c.circle * 40), c.header, c.fresh, Math.round((c.shine ?? 0) * 20)]);
    if (key !== this.key) {
      const g = this.cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 600, 700);
      fxCalendar(new Pen(g), c.col, c.row, Math.round(c.circle * 40) / 40, c.header ?? "#d23b3b", !!c.fresh, Math.round((c.shine ?? 0) * 20) / 20);
      this.tex.needsUpdate = true; this.key = key;
    }
    this.mat.color.setScalar(k); this.mesh.visible = true;
  }
  hide() { this.mesh.visible = false; }
}

// ======================================================================================================
// the alarm clock: red twin-bell clock that always turns its face to the lens; hands and ring are live
// ======================================================================================================
const faceDraw = (g: CanvasRenderingContext2D, hh: number, mm: number, alarm: number, glow: boolean) => {
  const p = new Pen(g);
  g.clearRect(0, 0, 256, 256);
  p.ell(128, 128, 118, 118, glow ? "#fff4cf" : "#fbf6ea", 10);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, r0 = i % 3 === 0 ? 80 : 92;
    p.stroke([[128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0], [128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104]], i % 3 === 0 ? 10 : 6);
  }
  const hand = (a: number, len: number, w: number, col = INK) => p.stroke([[128, 128], [128 + Math.sin(a) * len, 128 - Math.cos(a) * len]], w, col);
  hand(((alarm % 12) / 12) * Math.PI * 2, 58, 6, "#d23b3b");
  hand((((hh % 12) + mm / 60) / 12) * Math.PI * 2, 58, 12);
  hand((mm / 60) * Math.PI * 2, 88, 8);
  p.dot(128, 128, 11);
};
export class AlarmClock {
  group = new THREE.Group(); private body = new THREE.Group();
  private face: THREE.Mesh; private cv: HTMLCanvasElement; private tex: THREE.CanvasTexture; private key = "";
  constructor(root: THREE.Object3D) {
    const red = twoTone(new THREE.MeshLambertMaterial({ color: "#d23b3b" })), metal = twoTone(new THREE.MeshLambertMaterial({ color: "#c9ccd2" }));
    const R = 0.1;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.06, 32).rotateX(Math.PI / 2), red); drum.position.y = 0.13; this.body.add(drum);
    for (const s of [-1, 1]) {
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), metal);
      bell.position.set(s * 0.065, 0.225, 0); bell.rotation.z = -s * 0.5; this.body.add(bell);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.06, 8), metal); leg.position.set(s * 0.06, 0.03, 0); leg.rotation.z = s * 0.4; this.body.add(leg);
    }
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), metal); knob.position.set(0, 0.25, 0); this.body.add(knob);
    const hammer = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), metal); hammer.position.set(0, 0.27, 0); this.body.add(hammer);
    this.cv = document.createElement("canvas"); this.cv.width = this.cv.height = 256;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.face = new THREE.Mesh(new THREE.CircleGeometry(0.085, 32), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, fog: false }));
    this.face.position.set(0, 0.13, 0.031); this.face.layers.set(NOINK); this.body.add(this.face);
    this.body.traverse((o) => { if (o !== this.face) { o.castShadow = true; o.receiveShadow = true; } });
    this.group.add(this.body); this.group.visible = false; root.add(this.group);
  }
  /** pos = base point; time hh:mm; alarm hour; ring 0..1 shake amount; glow = luminous dial at night */
  set(pos: [number, number, number], cam: THREE.Vector3, hh: number, mm: number, alarm: number, ring: number, glow: boolean, f: number, scale = 1) {
    this.group.visible = true;
    this.group.position.set(...pos); this.group.scale.setScalar(scale);
    this.group.rotation.set(0, Math.atan2(cam.x - pos[0], cam.z - pos[2]), 0);
    this.body.rotation.z = ring * 0.09 * (f % 2 ? 1 : -1);
    this.body.position.y = ring * 0.008 * ((f >> 1) % 2);
    const key = `${hh}:${mm}:${alarm}:${glow}`;
    if (key !== this.key) { faceDraw(this.cv.getContext("2d")!, hh, mm, alarm, glow); this.tex.needsUpdate = true; this.key = key; }
    (this.face.material as THREE.MeshBasicMaterial).color.setScalar(glow ? 1.35 : 1.0);
  }
  hide() { this.group.visible = false; }
}

/** the knocker-upper's long pole: a thin stick from his hand to the window, live every frame */
export class Pole {
  mesh: THREE.Mesh;
  constructor(root: THREE.Object3D) {
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1, 10), twoTone(new THREE.MeshLambertMaterial({ color: "#8a5a34" })));
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.visible = false; root.add(this.mesh);
  }
  set(a: THREE.Vector3, c: THREE.Vector3) {
    const d = c.clone().sub(a);
    this.mesh.visible = true;
    this.mesh.position.copy(a).addScaledVector(d, 0.5);
    this.mesh.scale.set(1, d.length(), 1);
    this.mesh.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  }
  hide() { this.mesh.visible = false; }
}
