// "Left on Seen" props: Priya's phone (a dark rounded slab; the screen is an fx card drawn by cast.ts on its face).
import * as THREE from "three";
import { lam } from "./build";

export type Phone = { body: THREE.Group };
export const buildPhone = (root: THREE.Object3D): Phone => {
  const body = new THREE.Group();
  const s = new THREE.Shape(), w = 0.078, h = 0.16, r = 0.012;
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.009, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }).translate(0, 0, -0.0045), lam("sPhone", () => ({ color: "#2a2833" })));
  m.castShadow = true; body.add(m);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.006, 12), lam("sPhoneCam", () => ({ color: "#5a5f6e" }))); cam.position.set(-0.022, 0.06, -0.0068); cam.rotation.y = Math.PI; body.add(cam);
  root.add(body);
  return { body };
};
