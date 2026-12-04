// "The Slow Line" set: a bright supermarket. Three checkout counters with conveyor belts and registers near the lens,
// the lanes running back to shelves full of colourful products; rope posts for the snake line (shown in shots 10-11).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { ctex, rep } from "./paint";
import { NOINK } from "./ink";
import { D0, SHOP_Q, LANE_X, FRONT_Z, SNAKE } from "./story";

const M4 = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
const glowMat = (key: string, col: string, k: number) => lam(key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));

const floorTex = () => ctex("qFloor", 512, 512, (g) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#e9e4d6" : "#d9d2c2"; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = "rgba(120,110,90,0.4)"; g.lineWidth = 3; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
});
/** a shelf face full of products: rows of boxes, cans and bottles in bright colours */
const shelfTex = () => ctex("qShelf", 1024, 512, (g, r) => {
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 1024, 512);
  const cols = ["#e2453c", "#f3b23a", "#3f6fb5", "#7fbf4a", "#c25a7a", "#3fa49c", "#f08a2c", "#8a6a9a"];
  for (let row = 0; row < 4; row++) {
    const y0 = row * 128;
    g.fillStyle = "#9aa6b5"; g.fillRect(0, y0 + 116, 1024, 12);
    let x = 6;
    while (x < 1010) {
      const w = 26 + Math.floor(r() * 40), h = 50 + Math.floor(r() * 50), c = cols[Math.floor(r() * cols.length)];
      g.fillStyle = c; g.fillRect(x, y0 + 116 - h, w, h);
      g.fillStyle = "rgba(255,255,255,0.75)"; g.fillRect(x + 4, y0 + 116 - h * 0.65, w - 8, h * 0.22);
      g.strokeStyle = "rgba(36,23,38,0.6)"; g.lineWidth = 3; g.strokeRect(x, y0 + 116 - h, w, h);
      x += w + 4;
    }
  }
});
const beltTex = () => { const t = ctex("qBelt", 256, 64, (g) => { g.fillStyle = "#2f3440"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#3a3f4a"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 64); }); t.wrapS = THREE.RepeatWrapping; return t; };

export type Shop = { belts: THREE.Texture[]; snake: THREE.Group };
export const buildShop = (root: THREE.Object3D): Shop => {
  const b = new Batch(), walls = new Batch(), { x0, x1, z0, z1, h } = SHOP_Q;
  b.add(quad(V(x0, D0, z1), V(x1, D0, z1), V(x1, D0, z0), V(x0, D0, z0), 4, 4), lam("qFloorM", () => ({ map: rep(floorTex(), 1, 1) })));
  const wall = lam("qWall", () => ({ color: "#bfe0d6" }));
  walls.add(quad(V(x0, D0, z0), V(x1, D0, z0), V(x1, D0 + h, z0), V(x0, D0 + h, z0)), wall);
  walls.add(quad(V(x0, D0, z1), V(x0, D0, z0), V(x0, D0 + h, z0), V(x0, D0 + h, z1)), wall);
  walls.add(quad(V(x1, D0, z0), V(x1, D0, z1), V(x1, D0 + h, z1), V(x1, D0 + h, z0)), wall);
  walls.add(quad(V(x0, D0 + h, z0), V(x1, D0 + h, z0), V(x1, D0 + h, z1), V(x0, D0 + h, z1)), lam("qCeil", () => ({ color: "#f4f1ea" })));
  walls.build(root, false);
  // shelves: the back wall and both side walls (painted product faces on deep boxes)
  const shelf = lam("qShelfM", () => ({ map: shelfTex() })), unit = lam("qShelfUnit", () => ({ color: "#d9dde3" }));
  for (let i = 0; i < 3; i++) {
    const xa = x0 + 0.4 + i * 2.5, xb = xa + 2.3;
    b.add(boxGeo(V(xa, D0, z0), V(xb, D0 + 2.0, z0 + 0.5)), unit);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(xb - xa - 0.1, 1.9), shelf); m.position.set((xa + xb) / 2, D0 + 1.0, z0 + 0.51); root.add(m);
  }
  for (const [x, ry] of [[x0 + 0.01, Math.PI / 2], [x1 - 0.01, -Math.PI / 2]] as const) {
    b.add(boxGeo(V(Math.min(x, x + (ry > 0 ? 0.5 : -0.5)), D0, z0 + 0.6), V(Math.max(x, x + (ry > 0 ? 0.5 : -0.5)), D0 + 2.0, z0 + 3.6)), unit);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.9), shelf); m.position.set(x + (ry > 0 ? 0.51 : -0.51), D0 + 1.0, z0 + 2.1); m.rotation.y = ry; root.add(m);
  }
  // a hanging "checkout" lamp sign row and ceiling lights
  for (const x of [x0 + 1.5, (x0 + x1) / 2, x1 - 1.5]) for (const z of [-2.5, 0.5]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.3), glowMat("qLight", "#fff6e0", 1.1)); m.position.set(x, D0 + h - 0.03, z); m.layers.set(NOINK); root.add(m); }
  // the checkout counters: one to the right of each lane, a conveyor belt, a register with a screen, a lane number light
  const counter = lam("qCounter", () => ({ color: "#3f6fb5" })), top = lam("qCounterTop", () => ({ color: "#e9e4d6" })), dark = lam("qReg", () => ({ color: "#2f3440" }));
  const belts: THREE.Texture[] = [];
  LANE_X.forEach((lx, i) => {
    const cx0 = lx + 0.24, cx1 = lx + 0.62, za = FRONT_Z - 1.0, zb = FRONT_Z + 0.9;
    b.add(boxGeo(V(cx0, D0, za), V(cx1, D0 + 0.86, zb)), counter);
    b.add(boxGeo(V(cx0 - 0.02, D0 + 0.86, za - 0.02), V(cx1 + 0.02, D0 + 0.9, zb + 0.02)), top);
    const bt = beltTex().clone(); bt.wrapS = THREE.RepeatWrapping; bt.repeat.set(3, 1); bt.needsUpdate = true; belts.push(bt);
    const belt = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.26).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), lam(`qBelt${i}`, () => ({ map: bt })));
    belt.position.set((cx0 + cx1) / 2, D0 + 0.905, za + 0.75); root.add(belt);
    b.add(boxGeo(V(cx0 + 0.04, D0 + 0.9, FRONT_Z + 0.25), V(cx1 - 0.04, D0 + 1.15, FRONT_Z + 0.55)), dark);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), glowMat("qRegScreen", "#7fd4ff", 0.9)); scr.position.set((cx0 + cx1) / 2, D0 + 1.26, FRONT_Z + 0.56); scr.rotation.x = -0.3; scr.layers.set(NOINK); root.add(scr);
    b.add(boxGeo(V((cx0 + cx1) / 2 - 0.12, D0 + 1.15, FRONT_Z + 0.44), V((cx0 + cx1) / 2 + 0.12, D0 + 1.33, FRONT_Z + 0.48)), dark);
  });
  // the snake line: chrome posts with red ropes along SNAKE (both sides of the path)
  const snake = new THREE.Group(); root.add(snake);
  const post = new THREE.MeshLambertMaterial({ color: "#d9dde3" }), rope = new THREE.MeshLambertMaterial({ color: "#c0353a" });
  const P = SNAKE.map(([x, z]) => new THREE.Vector3(x, 0, z));
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], c = P[i + 1], d = c.clone().sub(a), L = d.length(), n = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(0.38);
    for (const s of [-1, 1]) {
      const pa = a.clone().addScaledVector(n, s), pc = c.clone().addScaledVector(n, s);
      for (const pp of [pa, pc]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.95, 10), post); m.position.set(pp.x, D0 + 0.475, pp.z); m.castShadow = true; snake.add(m); }
      const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, L, 8), rope); r2.position.set((pa.x + pc.x) / 2, D0 + 0.88, (pa.z + pc.z) / 2); r2.rotation.set(Math.PI / 2, 0, 0); r2.rotation.y = 0; r2.lookAt(pc.x, D0 + 0.88, pc.z); r2.rotateX(Math.PI / 2); snake.add(r2);
    }
  }
  snake.visible = false;
  b.build(root);
  return { belts, snake };
};
