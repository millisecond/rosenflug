// Berta the eagle, who points to the nearest rose.
import * as THREE from 'three';
import { PI } from '../core/math.js';
import { scene } from '../render/renderer.js';
import { dyn } from '../world/bake.js';

/* Berta the eagle shows the way */
export const berta = new THREE.Group(),
  bw = [];
{
  const b = dyn(new THREE.SphereGeometry(0.4, 10, 8), '#5b3a26');
  b.scale.set(0.75, 0.7, 1.7);
  berta.add(b);
  const h = dyn(new THREE.SphereGeometry(0.25, 8, 6), '#fff3dc');
  h.position.set(0, 0.15, 0.75);
  berta.add(h);
  const k = dyn(new THREE.ConeGeometry(0.09, 0.28, 6).rotateX(PI / 2), '#f2b632');
  k.position.set(0, 0.1, 1.05);
  berta.add(k);
  const t = dyn(new THREE.BoxGeometry(0.6, 0.05, 0.7), '#fff3dc');
  t.position.z = -0.9;
  berta.add(t);
  for (const s of [-1, 1]) {
    const g = new THREE.Group(),
      w = dyn(new THREE.BoxGeometry(1.7, 0.06, 0.75), '#6b4430');
    w.position.x = s * 0.95;
    g.add(w);
    berta.add(g);
    bw.push(g);
  }
  scene.add(berta);
}
