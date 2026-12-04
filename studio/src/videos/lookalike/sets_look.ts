// "Born Alike" props: the park bench in the forest clearing, the flowered wedding arch, and the stand for the AI eye
// in the lab.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { D0, BENCH, ARCH, AI_EYE } from "./story";

const M4 = (x: number, y: number, z: number) => new THREE.Matrix4().setPosition(x, y, z);
export const buildLookSets = (root: THREE.Object3D) => {
  const b = new Batch();
  const wood = lam("lBenchWood", () => ({ color: "#a8693a" })), iron = lam("lBenchIron", () => ({ color: "#2f3440" }));
  const [bx, , bz] = BENCH;
  b.add(boxGeo(V(bx - 0.85, D0 + 0.4, bz - 0.22), V(bx + 0.85, D0 + 0.45, bz + 0.2)), wood);
  for (const dy of [0.55, 0.72]) b.add(boxGeo(V(bx - 0.85, D0 + dy, bz - 0.26), V(bx + 0.85, D0 + dy + 0.09, bz - 0.22)), wood);
  for (const s of [-0.78, 0.78]) b.add(boxGeo(V(bx + s - 0.04, D0, bz - 0.26), V(bx + s + 0.04, D0 + 0.86, bz + 0.2)), iron);
  // the wedding arch: two white posts, a half-ring on top, flowers along it
  const white = lam("lArch", () => ({ color: "#f4f1ea" }));
  const [ax, , az] = ARCH;
  for (const s of [-0.75, 0.75]) b.add(new THREE.CylinderGeometry(0.05, 0.06, 2.0, 10), white, M4(ax + s, D0 + 1.0, az));
  b.add(new THREE.TorusGeometry(0.75, 0.05, 8, 30, Math.PI), white, M4(ax, D0 + 2.0, az));
  const cols = ["#ff8ac2", "#f4f1ea", "#ffd23a", "#ff6a8a"];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI, x = ax + Math.cos(a) * 0.75, y = D0 + 2.0 + Math.sin(a) * 0.75;
    b.add(new THREE.SphereGeometry(0.075, 10, 8), lam("lFlower" + (i % 4), () => ({ color: cols[i % 4] })), M4(x, y, az + 0.03));
  }
  for (const s of [-0.75, 0.75]) for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.06, 8, 6), lam("lFlower" + (k % 4), () => ({ color: cols[k % 4] })), M4(ax + s + 0.04 * (k % 2 ? 1 : -1), D0 + 0.4 + k * 0.28, az + 0.04));
  // the AI eye's stand in the lab
  b.add(boxGeo(V(AI_EYE[0] - 0.2, D0, AI_EYE[2] - 0.2), V(AI_EYE[0] + 0.2, D0 + 0.05, AI_EYE[2] + 0.2)), iron);
  b.add(new THREE.CylinderGeometry(0.03, 0.03, AI_EYE[1] - D0 - 0.2, 10), iron, M4(AI_EYE[0], (D0 + AI_EYE[1] - 0.2) / 2, AI_EYE[2]));
  b.build(root);
};
