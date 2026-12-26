// Jette and the rose canopy.
import * as THREE from 'three';
import { PI, cos, sin } from '../core/math.js';
import { col } from '../render/air.js';
import { scene } from '../render/renderer.js';
import { dyn } from '../world/bake.js';

/* Jette, turned from wood */
export const hero = new THREE.Group(),
  rig = new THREE.Group();
hero.add(rig);
scene.add(hero);
const part = (geo, c, x, y, z, par = rig) => {
  const m = dyn(geo, c);
  m.position.set(x, y, z);
  par.add(m);
  return m;
};
part(new THREE.CylinderGeometry(0.24, 0.42, 0.78, 12), '#7a3b63', 0, 0.88, 0);
part(new THREE.CylinderGeometry(0.43, 0.43, 0.09, 12), '#f2b632', 0, 0.52, 0);
part(new THREE.TorusGeometry(0.2, 0.08, 6, 12).rotateX(PI / 2), '#2f7f72', 0, 1.27, 0);
part(new THREE.SphereGeometry(0.29, 14, 10), '#edc194', 0, 1.52, 0);
part(new THREE.SphereGeometry(0.31, 14, 8, 0, PI * 2, 0, PI * 0.62), '#33211f', 0, 1.53, -0.045);
part(new THREE.SphereGeometry(0.325, 14, 7, 0, PI * 2, 0, PI * 0.42), '#b3202c', 0, 1.58, -0.03);
part(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 14), '#fff3dc', 0, 1.68, -0.03);
part(new THREE.SphereGeometry(0.11, 8, 6), '#fff3dc', 0, 1.96, -0.03);
for (const s of [-1, 1]) {
  part(new THREE.SphereGeometry(0.035, 6, 5), '#2b1a16', s * 0.1, 1.53, 0.28);
  part(new THREE.SphereGeometry(0.05, 6, 5), '#e08a6c', s * 0.18, 1.45, 0.22);
}
const limb = (x, y, c, l, r, tip) => {
  const g = new THREE.Group();
  g.position.set(x, y, 0);
  part(new THREE.CylinderGeometry(r, r * 0.85, l, 8), c, 0, -l / 2, 0, g);
  part(new THREE.SphereGeometry(r * 1.45, 8, 6), tip, 0, -l, 0.03, g);
  rig.add(g);
  return g;
};
export const aL = limb(0.3, 1.18, '#7a3b63', 0.5, 0.085, '#edc194'),
  aR = limb(-0.3, 1.18, '#7a3b63', 0.5, 0.085, '#8c5a34'),
  lL = limb(0.15, 0.55, '#33505f', 0.46, 0.1, '#e0a02c'),
  lR = limb(-0.15, 0.55, '#33505f', 0.46, 0.1, '#e0a02c');

/* rose canopy */
export const canopy = new THREE.Group();
canopy.position.y = 3.5;
rig.add(canopy);
for (let i = 0; i < 5; i++) {
  const g = new THREE.Group();
  g.rotation.y = (i / 5) * PI * 2;
  const a = part(new THREE.SphereGeometry(1, 30, 14, 0, PI * 2, 0, PI * 0.5), '#c3222f', 0, -0.12, 1.35, g);
  a.scale.set(1.2, 0.42, 1.08);
  a.material.side = THREE.DoubleSide;
  a.material.emissive = col('#5a060c');
  a.material.emissiveIntensity = 0.2;
  part(new THREE.SphereGeometry(1, 24, 10, 0, PI * 2, 0, PI * 0.5), '#e04a4a', 0, -0.02, 1.35, g).scale.set(
    0.7,
    0.42,
    0.62,
  );
  const s = part(new THREE.ConeGeometry(0.24, 1.1, 4), '#f2b632', sin(PI / 5) * 1.9, 0.02, cos(PI / 5) * 1.9, g);
  s.rotation.set(PI / 2, 0, -PI / 5);
  s.scale.z = 0.35;
  canopy.add(g);
}
part(new THREE.SphereGeometry(0.62, 14, 8), '#f2b632', 0, 0.12, 0, canopy).scale.y = 0.6;
{
  const v = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2;
    v.push(sin(a) * 2.05, -0.12, cos(a) * 2.05, i <= 5 && i > 0 ? 0.45 : -0.45, -1.85, 0.05);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  canopy.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col('#fff3dc') })));
}
