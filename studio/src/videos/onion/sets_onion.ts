// The places of "Onion Attack" (coordinates from story.ts), in the same painted-toon look as the other shorts:
//  * the kitchen: tiled back wall, wall cabinets, a window with daylight, a fridge, hanging pans, the island with the
//    cutting board; a chef's knife that world.ts poses over the onion every frame
//  * the inside of an onion cell: translucent layered walls, two glass tanks on pedestals (the two chemicals kept
//    apart), pipes, and a giant blade that world.ts drops between the tanks
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { ctex, rep, planksHD } from "./paint";
import { NOINK } from "./ink";
import { D0, V3, KITCHEN, ISLAND, BOARD, CELL, TANK_A, TANK_B, BLADE_X } from "./story";

const M4 = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const glowMat = (key: string, col: string, k: number) => lam(key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));

// ---------------- painted textures ----------------
const tileTex = () => ctex("oTiles", 512, 512, (g, r) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = ["#f4efe2", "#eae2cf", "#f1e9d6"][(x * 3 + y + Math.floor(r() * 2)) % 3]; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = "rgba(150,130,110,0.6)"; g.lineWidth = 4; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = Math.floor(r() * 8) * 64, y = Math.floor(r() * 8) * 64; g.fillStyle = "#5fa0c9"; g.fillRect(x + 8, y + 8, 48, 48); g.fillStyle = "#f4efe2"; g.beginPath(); g.arc(x + 32, y + 32, 14, 0, Math.PI * 2); g.fill(); }
});
const winTex = () => ctex("oWindow", 512, 512, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#7fb6ee"); sky.addColorStop(1, "#e2eef7"); g.fillStyle = sky; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(150, 120, 80, 24, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(380, 80, 60, 18, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#6faa52"; g.beginPath(); g.ellipse(130, 540, 220, 160, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#4f8a3a"; g.beginPath(); g.ellipse(420, 560, 200, 170, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#f7f2e8"; g.lineWidth = 18; g.strokeRect(0, 0, 512, 512); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
});
const boardTex = () => ctex("oBoard", 512, 384, (g, r) => {
  g.fillStyle = "#d9a86a"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "rgba(150,95,45,0.45)"; g.lineWidth = 3; for (let i = 0; i < 22; i++) { const y = r() * 384; g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + 5 * Math.sin(x / 50 + i)); g.stroke(); }
  for (let i = 0; i < 18; i++) { g.strokeStyle = "rgba(120,80,40,0.25)"; g.lineWidth = 2; const x = r() * 512, y = r() * 384; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 * (r() - 0.5), y + 40 * (r() - 0.5)); g.stroke(); }
});
/** the onion-cell wall: pale gold-green translucent panels with brick-like cell outlines */
const cellTex = () => ctex("oCellWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#e9e6b0"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 96) { const off = (y / 96) % 2 ? 80 : 0; for (let x = -160; x < 1024; x += 160) {
    const xx = x + off + r() * 10, ww = 150 + r() * 10;
    g.fillStyle = `rgba(${200 + r() * 30},${215 + r() * 30},${140 + r() * 40},0.9)`; g.beginPath(); g.ellipse(xx + ww / 2, y + 48, ww / 2 - 6, 42, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(150,150,80,0.7)"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "rgba(170,140,190,0.6)"; g.beginPath(); g.ellipse(xx + ww / 2 + 20, y + 40, 14, 11, 0, 0, Math.PI * 2); g.fill();
  } }
});

// ======================================================================================================
// the kitchen
// ======================================================================================================
export type Kitchen = { knife: THREE.Group };
export const buildKitchen = (root: THREE.Object3D): Kitchen => {
  const b = new Batch(), walls = new Batch(), { x0, x1, z0, z1, h } = KITCHEN;
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0), 3, 2.4), lam("oFloor", () => ({ map: planksHD() })));
  const wall = lam("oWall", () => ({ color: "#bfe0d6" }));
  walls.add(quad(V(x0, D0, z0), V(x1, D0, z0), V(x1, D0 + h, z0), V(x0, D0 + h, z0)), wall);
  walls.add(quad(V(x0, D0, z1), V(x0, D0, z0), V(x0, D0 + h, z0), V(x0, D0 + h, z1)), wall);
  walls.add(quad(V(x1, D0, z0), V(x1, D0, z1), V(x1, D0 + h, z1), V(x1, D0 + h, z0)), wall);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1), V(x0, D0 + h, z1)), lam("oCeil", () => ({ color: "#f4efe2" })));
  walls.build(root, false);
  // back counter + tiled splashback + wall cabinets + window
  const cab = lam("oCab", () => ({ color: "#e98a5a" })), top = lam("oTop", () => ({ color: "#f4efe2" })), knob = lam("oKnob", () => ({ color: "#2f3440" }));
  b.add(boxGeo(V(x0, D0, z0), V(x1 - 1.2, D0 + 0.88, z0 + 0.62)), cab);
  b.add(boxGeo(V(x0, D0 + 0.88, z0 - 0.02), V(x1 - 1.2, D0 + 0.93, z0 + 0.66)), top);
  for (let x = x0 + 0.5; x < x1 - 1.3; x += 0.6) { b.add(boxGeo(V(x - 0.27, D0 + 0.1, z0 + 0.62), V(x + 0.27, D0 + 0.8, z0 + 0.64)), lam("oCabDoor", () => ({ color: "#f19a6a" }))); b.add(boxGeo(V(x + 0.18, D0 + 0.6, z0 + 0.64), V(x + 0.21, D0 + 0.7, z0 + 0.67)), knob); }
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(x1 - 1.2 - x0, 0.62), lam("oSplash", () => ({ map: rep(tileTex(), 5, 0.6) }))); sp.position.set((x0 + x1 - 1.2) / 2, D0 + 1.24, z0 + 0.01); sp.receiveShadow = true; root.add(sp);
  for (const [a, c] of [[x0, x0 + 2.6], [x0 + 4.9, x1 - 1.2]] as const) {
    b.add(boxGeo(V(a, D0 + 1.6, z0), V(c, D0 + 2.4, z0 + 0.36)), cab);
    for (let x = a + 0.3; x < c - 0.1; x += 0.6) b.add(boxGeo(V(x - 0.27, D0 + 1.65, z0 + 0.36), V(x + 0.27, D0 + 2.35, z0 + 0.38)), lam("oCabDoor", () => ({ color: "#f19a6a" })));
  }
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.0), new THREE.MeshBasicMaterial({ map: winTex(), color: new THREE.Color(1.15, 1.15, 1.15) }));
  win.position.set(x0 + 3.75, D0 + 1.95, z0 + 0.02); win.layers.set(NOINK); root.add(win);
  b.add(boxGeo(V(x0 + 2.75, D0 + 1.42, z0), V(x0 + 4.75, D0 + 1.47, z0 + 0.12)), top);
  // a pot plant and jars on the counter, hanging pans on a rail
  b.add(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 12), lam("oPot", () => ({ color: "#c9775a" })), M4(x0 + 3.2, D0 + 1.01, z0 + 0.25));
  b.add(new THREE.SphereGeometry(0.16, 10, 8), lam("oLeaves", () => ({ color: "#4f8a3a" })), M4(x0 + 3.2, D0 + 1.2, z0 + 0.25));
  ["#f3c43a", "#e2453c", "#7fbf4a"].forEach((c, i) => b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 12), lam("oJar" + i, () => ({ color: c })), M4(x0 + 1.0 + i * 0.2, D0 + 1.04, z0 + 0.2)));
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 1.6, 6).rotateZ(Math.PI / 2), knob, M4(x0 + 6.0, D0 + 2.0, z0 + 0.6));
  for (let i = 0; i < 3; i++) {
    b.add(new THREE.CylinderGeometry(0.16 - i * 0.02, 0.14 - i * 0.02, 0.06, 18).rotateX(Math.PI / 2), lam("oPan", () => ({ color: "#c9ccd2" })), M4(x0 + 5.5 + i * 0.45, D0 + 1.72, z0 + 0.62));
    b.add(boxGeo(V(x0 + 5.48 + i * 0.45, D0 + 1.86, z0 + 0.6), V(x0 + 5.52 + i * 0.45, D0 + 2.0, z0 + 0.64)), knob);
  }
  // the fridge in the corner
  b.add(boxGeo(V(x1 - 1.1, D0, z0), V(x1 - 0.2, D0 + 2.0, z0 + 0.75)), lam("oFridge", () => ({ color: "#f7f6f2" })));
  b.add(boxGeo(V(x1 - 1.08, D0 + 1.3, z0 + 0.75), V(x1 - 0.22, D0 + 1.32, z0 + 0.77)), knob);
  b.add(boxGeo(V(x1 - 1.0, D0 + 0.9, z0 + 0.76), V(x1 - 0.97, D0 + 1.25, z0 + 0.8)), knob);
  // the island with the cutting board
  const I = ISLAND;
  b.add(boxGeo(V(I.x0, D0, I.z0), V(I.x1, I.top - 0.04, I.z1)), lam("oIsland", () => ({ color: "#5f8fc9" })));
  b.add(boxGeo(V(I.x0 - 0.05, I.top - 0.04, I.z0 - 0.05), V(I.x1 + 0.05, I.top, I.z1 + 0.05)), lam("oIslandTop", () => ({ color: "#e9e4d6" })));
  b.add(boxGeo(V(BOARD[0] - 0.3, I.top, BOARD[2] - 0.2), V(BOARD[0] + 0.3, BOARD[1], BOARD[2] + 0.2)), lam("oBoardM", () => ({ map: boardTex() })));
  // a second onion and a half onion at the board's edge
  b.add(new THREE.SphereGeometry(0.06, 14, 10), lam("oOnion2", () => ({ color: "#c9864a" })), M4(BOARD[0] + 0.45, I.top + 0.06, BOARD[2] - 0.1));
  // the chef's knife: a group world.ts moves (blade + handle), blade edge down along local x
  const knife = new THREE.Group();
  const blade = new THREE.Shape(); blade.moveTo(0, 0); blade.lineTo(0.24, 0); blade.quadraticCurveTo(0.3, 0.0, 0.32, 0.03); blade.lineTo(0.0, 0.06); blade.closePath();
  const bm = new THREE.Mesh(new THREE.ExtrudeGeometry(blade, { depth: 0.004, bevelEnabled: false }).translate(0, 0, -0.002), lam("oSteelS", () => ({ color: "#e4e8ee", side: THREE.DoubleSide })));
  const hm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.032, 0.024).translate(-0.065, 0.03, 0), lam("oHandle", () => ({ color: "#3a3f4a" })));
  bm.castShadow = hm.castShadow = true; knife.add(bm, hm); root.add(knife);
  b.build(root);
  return { knife };
};

// ======================================================================================================
// the inside of an onion cell
// ======================================================================================================
export type Cell = { blade: THREE.Group; glassA: THREE.Mesh; glassB: THREE.Mesh };
export const buildCell = (root: THREE.Object3D): Cell => {
  const b = new Batch(), walls = new Batch(), { x0, x1, z0, z1, h } = CELL;
  const wm = lam("oCellW", () => ({ map: rep(cellTex(), 1, 1) }));
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0), 2, 1.5), lam("oCellFloor", () => ({ map: rep(cellTex(), 2, 2), color: "#d9d49a" })));
  // the back wall curves like an onion layer: segments on an arc
  for (let i = 0; i < 10; i++) {
    const a0 = -0.7 + i * 0.14, a1 = a0 + 0.14, R = 6.5, cz = z0 + R - 0.4;
    const p0 = V((x0 + x1) / 2 + Math.sin(a0) * R, D0, cz - Math.cos(a0) * R), p1 = V((x0 + x1) / 2 + Math.sin(a1) * R, D0, cz - Math.cos(a1) * R);
    walls.add(quad(p0, p1, V(p1.x, D0 + h, p1.z), V(p0.x, D0 + h, p0.z), 0.6, 1.4), wm);
  }
  walls.add(quad(V(x0, D0 + h, z0 - 1), V(x1, D0 + h, z0 - 1), V(x1, D0 + h, z1), V(x0, D0 + h, z1)), lam("oCellCeil", () => ({ color: "#efe9b8" })));
  walls.build(root, false);
  // two pedestals with glass tanks; labels are colour only (purple tank = the enzyme, yellow tank = the sulfur compound)
  const ped = lam("oPed", () => ({ color: "#8a7aa0" }));
  const tank = (at: V3, tint: string) => {
    b.add(new THREE.CylinderGeometry(0.62, 0.7, 0.22, 28), ped, M4(at[0], D0 + 0.11, at[2]));
    b.add(new THREE.TorusGeometry(0.58, 0.04, 8, 30).rotateX(Math.PI / 2), lam("oRim", () => ({ color: "#d9b04a" })), M4(at[0], D0 + 1.62, at[2]));
    const g = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
    g.position.set(at[0], D0 + 0.92, at[2]); g.layers.set(NOINK); root.add(g);
    return g;
  };
  const glassA = tank(TANK_A, "#c9a0ff"), glassB = tank(TANK_B, "#ffe28a");
  // pipes along the wall, glowing spots like little organelles
  const pipe = lam("oPipe", () => ({ color: "#b5a8d0" }));
  for (const x of [x0 + 1.2, x1 - 1.2]) b.add(new THREE.CylinderGeometry(0.08, 0.08, h, 12), pipe, M4(x, D0 + h / 2, z0 + 0.6));
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12 + 0.05 * (i % 3), 14, 10), glowMat("oOrg" + (i % 3), ["#bfe07a", "#e0a0ff", "#ffd27a"][i % 3], 0.9)); m.position.set(x0 + 0.8 + i * 1.05, D0 + 2.6 + 0.4 * Math.sin(i * 1.7), z0 + 0.9 + 0.3 * (i % 2)); m.layers.set(NOINK); root.add(m); }
  // the giant blade: a steel slab, edge down, world.ts sets its height
  const blade = new THREE.Group();
  const bs = new THREE.Shape(); bs.moveTo(-1.6, 0); bs.lineTo(1.6, 0); bs.lineTo(1.6, 2.2); bs.lineTo(-1.6, 2.6); bs.closePath();
  const steel = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }).translate(0, 0, -0.03), lam("oSteelB", () => ({ color: "#e4e8ee", side: THREE.DoubleSide })));
  steel.castShadow = true; blade.add(steel); blade.rotation.y = Math.PI / 2;
  blade.position.set(BLADE_X, D0 + 6, TANK_A[2]); root.add(blade);
  b.build(root);
  return { blade, glassA, glassB };
};
