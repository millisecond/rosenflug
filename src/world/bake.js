// Turns everything built so far into tiled meshes, and adds the windmill sails.
import * as THREE from 'three';
import { PI, floor } from '../core/math.js';
import { MUS } from './terrain.js';
import { scene } from '../render/renderer.js';
import { dynMat, staticMat } from '../render/materials.js';
import { C, KA, NO, P } from './builder.js';
import { TIMBER } from './buildings.js';
import { MY } from './landmarks.js';

/* bake the static world into tiles, so what is off screen is skipped */
{
  const tl = new Map(),
    sm = staticMat();
  for (let i = 0; i < P.length; i += 9) {
    const k = floor((P[i] + P[i + 3] + P[i + 6]) / 360) + ',' + floor((P[i + 2] + P[i + 5] + P[i + 8]) / 360);
    let a = tl.get(k);
    if (!a) tl.set(k, (a = []));
    a.push(i / 9);
  }
  for (const l of tl.values()) {
    const g = new THREE.BufferGeometry();
    for (const [n, src, w] of [
      ['position', P, 9],
      ['normal', NO, 9],
      ['color', C, 9],
      ['kind', KA, 3],
    ]) {
      const a = new Float32Array(l.length * w);
      l.forEach((t, q) => {
        for (let e = 0; e < w; e++) a[q * w + e] = src[t * w + e];
      });
      g.setAttribute(n, new THREE.BufferAttribute(a, w / 3));
    }
    const m = new THREE.Mesh(g, sm);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }
  P.length = NO.length = C.length = KA.length = 0;
}
export const dyn = (geo, c, o = {}) => {
  const m = new THREE.Mesh(geo, dynMat(c, o));
  m.castShadow = true;
  return m;
};
export const sails = new THREE.Group();
sails.position.set(MUS.x - 14, MY + 17.5, MUS.z - 11.8);
for (let i = 0; i < 4; i++) {
  const g = new THREE.Group();
  g.rotation.z = (i * PI) / 2;
  const a = dyn(new THREE.BoxGeometry(0.3, 11, 0.3), TIMBER),
    b = dyn(new THREE.BoxGeometry(2, 8.5, 0.1), '#fff3dc');
  a.position.y = 5.5;
  b.position.set(1.1, 6.4, 0);
  g.add(a, b);
  sails.add(g);
}
scene.add(sails);
