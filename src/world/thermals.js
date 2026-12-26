// Rising warm air and the leaves it carries.
import * as THREE from 'three';
import { PI, cos, hypot, max, sin, smooth } from '../core/math.js';
import { pick } from '../core/random.js';
import { ADL, MUS, terrain } from './terrain.js';
import { AIR, wuni } from '../render/air.js';
import { scene } from '../render/renderer.js';
import { cc } from './builder.js';

/* thermals: warm air that carries leaves */
export const thermals = [
  [-190, 190, 30, 190],
  [150, 170, 28, 170],
  [MUS.x - 60, MUS.z - 55, 26, 170],
  [ADL.x - 80, ADL.z - 40, 32, 230],
  [290, 120, 26, 180],
  [-60, 140, 20, 130],
  [-210, -60, 28, 180],
  [60, -215, 26, 180],
  [-430, 130, 30, 220],
  [470, 390, 28, 210],
].map(([x, z, r, h]) => ({ x, z, r, h, y: terrain(x, z) }));
const LEAF = 46,
  leaves = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.9, 1.3),
    new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }),
    thermals.length * LEAF,
  );
for (let i = 0; i < leaves.count; i++) leaves.setColorAt(i, cc(pick(['#f2b632', '#d8622b', '#b3202c', '#e8902f'])));
leaves.frustumCulled = false;
scene.add(leaves);
const cm = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  uniforms: wuni(),
  vertexShader:
    'varying vec2 u;varying vec3 r;varying float e;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);r=q.xyz-cameraPosition;e=abs(dot(normalize(r.xz),normalize(mat3(modelMatrix)*normal).xz));gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:
    'varying vec2 u;varying vec3 r;varying float e;uniform vec3 fogColor;' +
    AIR +
    'void main(){float s=.6+.8*wn(vec2(u.x*26.+u.y*4.,u.y*5.-wA.w*.35));gl_FragColor=vec4(fogColor*.5+wS*.75,.17*s*e*e*(1.-u.y)*smoothstep(0.,.1,u.y)*(1.-fogAmt(r,cameraPosition.y)));}',
});
for (const t of thermals) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(t.r * 0.8, t.r * 0.55, t.h, 28, 1, true), cm);
  m.position.set(t.x, t.y + t.h / 2, t.z);
  scene.add(m);
}
const lo = new THREE.Object3D();
export function drawLeaves(T) {
  let i = 0;
  for (const t of thermals)
    for (let k = 0; k < LEAF; k++, i++) {
      const q = (k / LEAF + T * 0.035 * (1 + (k % 5) * 0.13)) % 1,
        a = k * 2.4 + T * (0.5 + (k % 3) * 0.2),
        r = t.r * (0.18 + (k % 7) / 9);
      lo.position.set(t.x + cos(a) * r, t.y + q * t.h, t.z + sin(a) * r);
      lo.rotation.set(T * 1.7 + k, T + k * 2, k);
      lo.scale.setScalar(sin(q * PI) * 0.8 + 0.1);
      lo.updateMatrix();
      leaves.setMatrixAt(i, lo.matrix);
    }
  leaves.instanceMatrix.needsUpdate = true;
}
export function liftAt(x, y, z) {
  let l = 0;
  for (const t of thermals) {
    const d = hypot(x - t.x, z - t.z);
    if (d < t.r && y < t.y + t.h) l = max(l, 10 * smooth(t.r, t.r * 0.45, d) * smooth(t.y + t.h, t.y + t.h - 35, y));
  }
  return l;
}
