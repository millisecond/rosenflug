// Reusable pieces: houses, towers, streets and townsfolk.
import * as THREE from 'three';
import { PI, atan2, clamp, hypot, max, min } from '../core/math.js';
import { pick, rnd } from '../core/random.js';
import { CITY_Y } from './terrain.js';
import { UB, at, beam, box, cB, cR, cyl, dome, mat, prism, put, sph } from './builder.js';

/* buildings */
export const STONE = '#b9a88b',
  STONE2 = '#a08e73',
  TIMBER = '#4a2a20',
  ROOF = ['#a8432f', '#93392c', '#b8543a', '#7f3a30'],
  CU = '#5fae98',
  CU2 = '#46907d';
export function win(x, y, z, ry, w = 1, h = 1.5) {
  const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  put(UB, '#fff6e4', m.clone().multiply(mat(0, h / 2, 0, w + 0.3, h + 0.3, 0.12)));
  put(UB, '#34576b', m.clone().multiply(mat(0, h / 2, 0.05, w, h, 0.12)));
  put(UB, '#fff6e4', m.clone().multiply(mat(0, h / 2, 0.09, 0.1, h, 0.1)));
}
export function house(x, z, yaw, w, d, h, o = {}) {
  const y = o.y ?? CITY_Y,
    rh = o.rh ?? w * 0.62,
    wall = o.wall || pick(['#f6ead2', '#f3dfb8', '#efe3d6', '#e9c9a0']),
    roof = o.roof || pick(ROOF),
    wood = o.wood || pick([TIMBER, TIMBER, '#6d2f25', '#2f3b35']);
  at(x, y, z, yaw, 1, () => {
    box(w, h, d, 0, 0, 0, wall);
    box(w + 0.3, 0.8, d + 0.3, 0, 0, 0, STONE2);
    prism(w, rh, d, 0, h, 0, wall);
    const L = hypot(w / 2, rh) + 0.7,
      a = atan2(rh, w / 2);
    for (const s of [-1, 1])
      put(UB, roof, mat((s * w) / 4 + s * 0.12, h + rh / 2 + 0.08, 0, L, 0.35, d + 1.1, 0, 0, -s * a));
    if (!o.plain) {
      const B = 0.26,
        fl = max(2, Math.round(h / 3.1));
      for (const f of [-1, 1]) {
        const zz = f * (d / 2 + 0.04);
        for (let i = 0; i <= fl; i++) box(w + 0.12, B, 0.16, 0, 0.8 + ((h - 0.9) * i) / fl, zz, wood);
        const n = max(3, Math.round(w / 2.2));
        for (let i = 0; i <= n; i++) box(B, h - 0.8, 0.16, -w / 2 + B / 2 + ((w - B) * i) / n, 0.8, zz, wood);
        box(B, rh - 0.4, 0.16, 0, h, zz, wood);
        box(w * 0.52, B, 0.16, 0, h + rh * 0.45, zz, wood);
        for (const s of [-1, 1]) {
          box(B, 2.6, 0.14, s * (w / 2 - 1.1), 1.4, zz, wood, 0, 0, s * 0.5);
          box(B, rh * 0.6, 0.14, s * w * 0.2, h + 0.05, zz, wood, 0, 0, -s * 0.45);
          win(s * 0.95, h + 0.7, zz, f > 0 ? 0 : PI, 0.8, 1);
        }
        for (let l = 1; l < fl; l++)
          for (let i = 0; i < n; i++)
            win(
              -w / 2 + (w * (i + 0.5)) / n,
              0.8 + ((h - 0.9) * l) / fl + 0.75,
              zz + f * 0.03,
              f > 0 ? 0 : PI,
              0.95,
              1.25,
            );
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i <= fl; i++) box(0.16, B, d, s * (w / 2 + 0.03), 0.8 + ((h - 0.9) * i) / fl, 0, wood);
        for (let i = 1; i < 4; i++) box(0.16, h - 0.8, B, s * (w / 2 + 0.03), 0.8, -d / 2 + (d * i) / 4, wood);
        for (let l = 0; l < fl; l++)
          win(s * (w / 2 + 0.05), 0.8 + ((h - 0.9) * l) / fl + 0.8, d / 8, (s * PI) / 2, 0.95, 1.2);
      }
      box(1.5, 2.4, 0.2, 0, 0, d / 2 + 0.08, pick(['#2f7f72', '#b3202c', '#28506b', '#6b3d1f']));
      if (rnd() < 0.6) box(0.9, 2.2, 0.9, w * 0.22, h + rh * 0.55, -d * 0.2, '#8c4a38');
    }
    cB(0, 0, w / 2, d / 2, 0, h, { rh });
  });
}
export const footprints = []; // for the map and overlap tests
export const clash = (x, z, r) => footprints.some((f) => hypot(f.x - x, f.z - z) < f.r + r);
export const mark = (x, z, r, w, d, yaw) => footprints.push({ x, z, r, w, d, yaw });

/* market square and streets */
export const strip = (w, d, x, z, yaw, c, y = CITY_Y + 0.06) =>
  at(x, y, z, yaw, 1, () => box(w, 0.05, d, 0, -0.03, 0, c));
export const streets = [
  [
    [-190, 34],
    [-28, 12],
  ],
  [
    [28, 8],
    [230, 0],
  ],
  [
    [-150, 74],
    [-60, 98],
    [40, 84],
    [128, 62],
  ],
  [
    [18, 22],
    [34, 82],
    [30, 190],
  ],
  [
    [-20, 22],
    [-40, 95],
    [-74, 175],
  ],
  [
    [-28, 2],
    [-112, -40],
    [-185, -66],
  ],
  [
    [27, -14],
    [72, -40],
    [96, -90],
    [92, -195],
  ],
  [
    [-150, 74],
    [-128, 160],
  ],
  [
    [-5, -22],
    [-5, -58],
  ],
];
export const segD = (x, z) => {
  let m = 1e9;
  for (const s of streets)
    for (let i = 1; i < s.length; i++) {
      const [a, b] = [s[i - 1], s[i]],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
      m = min(m, hypot(x - a[0] - dx * t, z - a[1] - dz * t));
    }
  return m;
};

/* Erlöserkirche on the market */
export function tower(x, z, w, h, cap, wall = STONE, spire) {
  box(w, h, w, x, 0, z, wall);
  box(w + 0.6, 0.6, w + 0.6, x, h - 0.5, z, STONE2);
  for (const [a, b, r] of [
    [0, 1, 0],
    [0, -1, PI],
    [1, 0, PI / 2],
    [-1, 0, -PI / 2],
  ]) {
    win(x + (a * w) / 2, h - 6, z + (b * w) / 2, r, 1.4, 3.2);
    win(x + (a * w) / 2, h * 0.45, z + (b * w) / 2, r, 1, 2.2);
  }
  cB(x, z, w / 2, w / 2, 0, h);
  if (spire) {
    put(new THREE.ConeGeometry(w * 0.66, cap, 8), CU2, mat(x, h + cap / 2, z));
    cyl(0.7, 0.7, 0.4, x, h + cap - 1.4, z, '#f2b632');
    cR(x, z, w * 0.3, h, h + cap * 0.5);
    cR(x, z, 0.7, h + cap * 0.5, h + cap - 1);
  } else {
    dome(w * 0.62, x, h, z, CU2, 0.8);
    cyl(w * 0.2, w * 0.24, 2.4, x, h + w * 0.45, z, '#fff6e4');
    dome(w * 0.27, x, h + w * 0.45 + 2.4, z, CU);
    beam([x, h + w * 0.45 + 2.4, z], [x, h + w * 0.45 + 6.5, z], 0.15, 0.06, '#f2b632');
    cR(x, z, w * 0.6, h, h + w * 0.5, { dome: w * 0.5 });
    cR(x, z, w * 0.24, h + w * 0.4, h + w * 0.45 + 3.2);
  }
}
export function doll(x, z, y, coat, yaw) {
  at(x, y, z, yaw, 1, () => {
    cyl(0.26, 0.44, 1.05, 0, 0.1, 0, coat, 10);
    sph(0.3, 0, 1.42, 0, '#edc194');
    cyl(0.33, 0.33, 0.08, 0, 1.6, 0, '#3a2723', 10);
    cyl(0.2, 0.24, 0.28, 0, 1.66, 0, '#3a2723', 10);
    for (const s of [-1, 1]) {
      sph(0.035, s * 0.1, 1.45, 0.28, '#2b1a16');
      beam([s * 0.3, 1, 0], [s * 0.48, 0.6, 0.12], 0.08, 0.07, coat, 6);
    }
    cR(0, 0, 0.35, 0, 1.8);
  });
}
