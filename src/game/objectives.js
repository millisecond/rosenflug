// Golden roses, hoop courses and saved progress.
import * as THREE from 'three';
import { $, PI, atan2, cos, hypot, lerp, max, sin } from '../core/math.js';
import { state } from '../core/state.js';
import { ADL, CITY_Y, EXT, EY, HER, HY, MUS, POND, SCH, riverX } from '../world/terrain.js';
import { col } from '../render/air.js';
import { scene } from '../render/renderer.js';
import { AYAW, HS, extTop } from '../world/landmarks.js';
import { ground } from './collision.js';

/* roses and hoop courses */
export const fist = (() => {
  const a = -3.2 * HS,
    b = 0.2 * HS;
  return { x: HER.x + a * cos(HY) + b * sin(HY), z: HER.z - a * sin(HY) + b * cos(HY) };
})();
const spots = [
  [HER.x, HER.z, 1.6],
  [HER.x + sin(HY) * 70, HER.z + cos(HY) * 70, 75],
  [EXT.x + cos(EY) * 8, EXT.z - sin(EY) * 8, 1.6],
  [EXT.x + cos(EY) * 30, EXT.z - sin(EY) * 30, 2],
  [POND.x, POND.z, 3],
  [SCH.x + 25, SCH.z + 25, 2],
  [SCH.x, SCH.z, 2],
  [-37.5, -37, 3],
  [20, -36, 2],
  [-14, 2, 3],
  [MUS.x - 14, MUS.z - 6, 1.8],
  [ADL.x + sin(AYAW) * 45, ADL.z + cos(AYAW) * 45, 45],
  [165, 0, 2],
  [riverX(-160), -160, 3],
  [-112, -128, 2],
  [84, 139, 3],
  [-190, 190, 110],
  [150, 170, 95],
  [-210, -60, 120],
  [60, -215, 100],
  [290, 120, 100],
  [-430, 130, 120],
  [-40, 96, 2],
  [470, 390, 110],
];
const coin = new THREE.Group();
{
  const pg = new THREE.SphereGeometry(0.42, 10, 7);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * PI * 2,
      m = new THREE.Mesh(pg);
    m.position.set(sin(a) * 0.62, cos(a) * 0.62, 0);
    m.scale.set(1, 1, 0.45);
    coin.add(m);
  }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 7));
  c.userData.c = 1;
  c.scale.z = 0.8;
  coin.add(c);
}
const gold = new THREE.MeshLambertMaterial({ color: col('#f2b632'), emissive: col('#a8690a') }),
  redm = new THREE.MeshLambertMaterial({ color: col('#b3202c'), emissive: col('#5a0a10') });
export const got = new Set();
export let best = {};
try {
  const s = JSON.parse(localStorage.getItem('rosenflug') || '{}');
  (s.got || []).forEach((i) => got.add(i));
  best = s.best || {};
} catch (e) {}
export const save = () => {
  try {
    localStorage.setItem('rosenflug', JSON.stringify({ got: [...got], best }));
  } catch (e) {}
};
export const roses = spots.map(([x, z, o], i) => {
  const g = coin.clone();
  g.traverse((m) => {
    if (m.isMesh) m.material = m.userData.c ? redm : gold;
  });
  g.scale.setScalar(1.3);
  g.position.set(x, ground(x, z, 9999) + o, z);
  g.visible = !got.has(i);
  scene.add(g);
  return g;
});
export const swordTop = ground(fist.x, fist.z, 9999);
export const courses = [
  { n: 'Hermann run', id: 'h', c: '#f2b632', a: [HER.x, swordTop - 16, HER.z] },
  { n: 'Externstein run', id: 'e', c: '#5fd0b5', a: [extTop.x, extTop.y - 7, extTop.z] },
].map((c) => {
  const [ax, ay, az] = c.a,
    l = hypot(ax, az);
  c.mat = new THREE.MeshLambertMaterial({ color: col(c.c), emissive: col(c.c), emissiveIntensity: 0.45 });
  c.dim = new THREE.MeshLambertMaterial({ color: col('#c08a50') });
  c.rings = [];
  for (let i = 0; i < 9; i++) {
    const t = 0.13 + i * 0.098,
      w = sin((t - 0.13) * PI * 2.6) * 34,
      m = new THREE.Mesh(new THREE.TorusGeometry(6, 0.38, 8, 30), c.dim);
    m.position.set(lerp(ax, 6, t) - (az / l) * w, lerp(ay, CITY_Y + 10, t), lerp(az, 6, t) + (ax / l) * w);
    m.position.y = max(m.position.y, ground(m.position.x, m.position.z, 9999) + 9);
    m.rotation.y = atan2(ax, az);
    m.castShadow = true;
    scene.add(m);
    c.rings.push(m);
  }
  c.next = 0;
  c.t = 0;
  return c;
});
export function endCourse() {
  if (state.active) {
    state.active.next = 0;
    state.active.t = 0;
    state.active = null;
    $('course').textContent = '';
  }
}
