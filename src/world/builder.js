// Static geometry builder and collider registry.
import * as THREE from 'three';
import { PI, abs, cos, floor, hash, hypot, max, min, sin, sqrt } from '../core/math.js';
import { col } from '../render/air.js';
import { KIND } from '../render/materials.js';

/* static world builder: everything lands in one mesh */
export const P = [],
  NO = [],
  C = [],
  KA = [];
let kn = 0;
export const V = new THREE.Vector3(),
  stack = [{ m: new THREE.Matrix4(), yaw: 0, s: 1 }],
  top_ = () => stack[stack.length - 1];
export const cols = {},
  cc = (h) => cols[h] || (cols[h] = col(h));
export function at(x, y, z, yaw, s, fn) {
  const t = top_(),
    m = new THREE.Matrix4()
      .makeRotationY(yaw)
      .scale(new THREE.Vector3(s, s, s))
      .setPosition(x, y, z);
  stack.push({ m: t.m.clone().multiply(m), yaw: t.yaw + yaw, s: t.s * s });
  fn();
  stack.pop();
}
export function put(geo, color, m) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (m) g.applyMatrix4(m);
  g.applyMatrix4(top_().m);
  const p = g.attributes.position.array,
    n = g.attributes.normal.array,
    c = cc(color);
  for (let i = 0; i < p.length; i++) {
    P.push(p[i]);
    NO.push(n[i]);
  }
  const kv = (KIND[color] || 0) + 0.02 + hash(++kn, 5.3) * 0.95;
  for (let i = 0; i < p.length; i += 3) {
    C.push(c.r, c.g, c.b);
    KA.push(kv);
  }
}
export const UB = new THREE.BoxGeometry(1, 1, 1),
  Q = new THREE.Quaternion();
export const mat = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz),
  );
export const box = (w, h, d, x, y, z, c, rx, ry, rz) => put(UB, c, mat(x, y + h / 2, z, w, h, d, rx, ry, rz));
export const cyl = (rt, rb, h, x, y, z, c, seg = 20) =>
  put(new THREE.CylinderGeometry(rt, rb, h, seg), c, mat(x, y + h / 2, z));
export const sph = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) =>
  put(new THREE.SphereGeometry(r, r < 0.3 ? 10 : 20, r < 0.3 ? 7 : 13), c, mat(x, y, z, sx, sy, sz));
export const dome = (r, x, y, z, c, k = 1) =>
  put(new THREE.SphereGeometry(r, 28, 12, 0, PI * 2, 0, PI / 2), c, mat(x, y, z, 1, k, 1));
export function beam(a, b, r1, r2, c, seg = 10) {
  const A = new THREE.Vector3(...a),
    D = new THREE.Vector3(...b).sub(A),
    l = D.length();
  Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize());
  put(
    new THREE.CylinderGeometry(r2, r1, l, seg),
    c,
    new THREE.Matrix4().compose(A.addScaledVector(D, 0.5), Q, new THREE.Vector3(1, 1, 1)),
  );
}
export function prism(w, h, d, x, y, z, c) {
  // gable, ridge along z
  const a = w / 2,
    b = d / 2,
    t = [
      [-a, 0, b],
      [a, 0, b],
      [0, h, b],
      [a, 0, -b],
      [-a, 0, -b],
      [0, h, -b],
      [a, 0, b],
      [a, 0, -b],
      [0, h, -b],
      [a, 0, b],
      [0, h, -b],
      [0, h, b],
      [-a, 0, -b],
      [-a, 0, b],
      [0, h, b],
      [-a, 0, -b],
      [0, h, b],
      [0, h, -b],
    ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(t.flat(), 3));
  g.computeVertexNormals();
  put(g, c, mat(x, y, z));
}

/* colliders: circles and yawed boxes with a shaped top */
export const grid = new Map(),
  GC = 20,
  none = [];
function reg(c, r) {
  for (let i = floor((c.x - r - 2) / GC); i <= floor((c.x + r + 2) / GC); i++)
    for (let j = floor((c.z - r - 2) / GC); j <= floor((c.z + r + 2) / GC); j++) {
      const k = i * 1000 + j;
      grid.has(k) ? grid.get(k).push(c) : grid.set(k, [c]);
    }
  return c;
}
export const near = (x, z) => grid.get(floor(x / GC) * 1000 + floor(z / GC)) || none;
export function cR(x, z, r, y0, y1, o = {}) {
  const t = top_();
  V.set(x, y0, z).applyMatrix4(t.m);
  const c = { x: V.x, z: V.z, r: r * t.s, y0: V.y, y1: V.y + (y1 - y0) * t.s, ...o };
  if (c.dome) c.dome *= t.s;
  return reg(c, r * t.s);
}
export function cB(x, z, hw, hd, y0, y1, o = {}) {
  const t = top_();
  V.set(x, y0, z).applyMatrix4(t.m);
  const c = {
    x: V.x,
    z: V.z,
    hw: hw * t.s,
    hd: hd * t.s,
    c: cos(t.yaw),
    s: sin(t.yaw),
    y0: V.y,
    y1: V.y + (y1 - y0) * t.s,
    ...o,
  };
  if (c.rh) c.rh *= t.s;
  return reg(c, hypot(c.hw, c.hd));
}
export function topAt(c, lx, lz) {
  if (c.r !== undefined)
    return c.dome ? c.y1 - c.dome + (sqrt(max(0, c.r * c.r - lx * lx - lz * lz)) / c.r) * c.dome : c.y1;
  return c.rh ? c.y1 + (1 - min(1, abs(lx) / c.hw)) * c.rh : c.y1;
}
