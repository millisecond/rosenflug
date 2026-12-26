// Detmold: market square, palace, churches, theatre and streets.
import * as THREE from 'three';
import { PI, abs, atan2, cos, hypot, max, sin } from '../core/math.js';
import { pick, rnd } from '../core/random.js';
import { CITY_Y, SCH, riverX } from './terrain.js';
import { at, beam, box, cB, cR, cyl, dome, mat, prism, put, sph } from './builder.js';
import {
  CU,
  CU2,
  STONE,
  STONE2,
  TIMBER,
  clash,
  doll,
  house,
  mark,
  segD,
  streets,
  strip,
  tower,
  win,
} from './buildings.js';

strip(58, 46, 0, 0, 0, '#cdb692');
for (let i = -28; i <= 28; i += 4) strip(0.22, 46, i, 0, 0, '#b79c77', CITY_Y + 0.075);
for (let i = -20; i <= 20; i += 4) strip(58, 0.22, 0, i, 0, '#b79c77', CITY_Y + 0.075);
for (const s of streets)
  for (let i = 1; i < s.length; i++) {
    const [a, b] = [s[i - 1], s[i]],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = hypot(dx, dz);
    strip(7, l + 5, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, atan2(dx, dz), '#c7ad88', CITY_Y + 0.04 + i * 0.004);
  }
at(165, 0, 2, 0, 1, () => {
  box(38, 0.7, 9, 0, 4.6, 0, STONE);
  cB(0, 0, 19, 4.5, 4.4, 5.3);
  for (const s of [-1, 1]) box(38, 1, 0.5, 0, 5.2, s * 4.3, STONE2);
});

/* landing target and Donop fountain */
for (const [r, c, k] of [
  [4.5, '#b3202c', 0],
  [3.1, '#fff3dc', 0.02],
  [1.7, '#f2b632', 0.04],
])
  cyl(r, r, 0.06, 6, CITY_Y + 0.08 + k, 6, c, 30);
at(-14, CITY_Y, 2, 0, 1, () => {
  cyl(4.4, 4.7, 1, 0, 0, 0, STONE, 20);
  cyl(4, 4, 0.08, 0, 0.96, 0, '#58a7b5', 20);
  cyl(1, 1.4, 3, 0, 0, 0, STONE2);
  cyl(2, 0.6, 0.6, 0, 3, 0, STONE);
  cyl(1.7, 1.7, 0.06, 0, 3.6, 0, '#58a7b5');
  cyl(0.3, 0.45, 2, 0, 3.6, 0, CU2);
  sph(0.45, 0, 6, 0, CU);
  beam([0, 5.4, 0], [0.9, 6.2, 0.1], 0.12, 0.1, CU);
  cR(0, 0, 4.6, 0, 1);
  cR(0, 0, 1.5, 0, 3.6);
});

/* Rathaus: classicist, columns and open stairs */
at(20, CITY_Y, -36, 0, 1, () => {
  box(30, 11, 15, 0, 0, 0, '#f1dfb6');
  box(31, 0.7, 16, 0, 10.8, 0, '#fff6e4');
  for (let i = 0; i < 4; i++) box(13 - i, 0.45, 5 - i, 0, i * 0.45, 9.5 - i * 0.4, STONE);
  for (let i = 0; i < 4; i++) cyl(0.5, 0.58, 8, -4.5 + i * 3, 1.8, 9, '#fff6e4');
  box(12, 0.9, 4, 0, 9.7, 8.4, '#fff6e4');
  prism(12, 2.6, 4, 0, 10.6, 8.4, '#fff6e4');
  prism(10, 1.9, 0.2, 0, 10.8, 10.45, '#e4bd70');
  for (const f of [0, 1])
    for (let i = 0; i < 8; i++) {
      const x = -13 + i * 3.7;
      if (f || abs(x) > 6) win(x, 1.8 + f * 4.6, 7.55, 0, 1.3, 2.4);
    }
  box(28, 3, 13, 0, 11.4, 0, '#7f3a30');
  cyl(1.3, 1.5, 3, 0, 14.4, 0, '#fff6e4');
  dome(1.6, 0, 17.4, 0, CU);
  cB(0, 0, 15, 7.5, 0, 11.5);
  cB(0, 0, 14, 6.5, 11.4, 14.4);
  cR(0, 0, 1.5, 14.4, 18.4);
  cB(0, 8.4, 6, 2, 9.7, 10.7, { rh: 2.6 });
  for (let i = 0; i < 4; i++) {
    cB(0, 9.5 - i * 0.4, (13 - i) / 2, (5 - i) / 2, 0, (i + 1) * 0.45);
    cR(-4.5 + i * 3, 9, 0.55, 1.8, 9.7);
  }
});
mark(20, -36, 18, 30, 15, 0);
at(-27, CITY_Y, -37, 0, 1, () => {
  house(5, 0, PI / 2, 13, 24, 9, { y: 0, rh: 9, plain: 1, wall: STONE, roof: '#8e3f30' });
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) win(-4 + i * 4.4, 2.6, s * 6.55, s > 0 ? 0 : PI, 1.4, 4.6);
  tower(-10.5, 0, 8, 23, 0);
});
mark(-27, -37, 19, 34, 13, 0);

/* Christuskirche: the tall neo-Gothic spire */
at(84, CITY_Y, 132, 0.2, 1, () => {
  house(0, -14, 0, 15, 34, 14, { y: 0, rh: 12, plain: 1, wall: '#c4ae88', roof: '#5b5a60' });
  for (let i = 0; i < 6; i++)
    for (const s of [-1, 1]) {
      win(s * 7.55, 4, -28 + i * 5, (s * PI) / 2, 1.5, 7);
      box(1.6, 11, 0.9, s * 8, 0, -25.5 + i * 5, STONE2);
    }
  tower(0, 7, 9, 34, 30, '#c4ae88', 1);
  for (const a of [-4, 4]) for (const b of [3, 11]) put(new THREE.ConeGeometry(1, 7, 6), STONE, mat(a, 37, b));
});
mark(84, 120, 28, 15, 40, 0.2);

/* Residenzschloss: moat, four wings, round tower */
at(SCH.x, 0, SCH.z, 0, 1, () => {
  const W = '#f1dcae',
    R = '#8e3a2d';
  for (const [r, t] of [
    [37.6, 1.6],
    [52.6, 1.6],
  ])
    for (const s of [-1, 1]) {
      box(r * 2 + t, 6.1, t, 0, -0.4, s * r, STONE);
      box(t, 6.1, r * 2 + t, s * r, -0.4, 0, STONE);
      if (s < 0) cB(0, s * r, r + t / 2, t / 2, -1, 5.7);
      else for (const q of [-1, 1]) cB(q * (r / 2 + 3), r, r / 2 - 1, t / 2, -1, 5.7);
      cB(s * r, 0, t / 2, r + t / 2, -1, 5.7);
    }
  box(8, 1.4, 20, 0, 4.33, 45, STONE);
  for (const s of [-1, 1]) box(0.6, 1, 20, s * 4, 5.6, 45, STONE2);
  cB(0, 45, 4, 10, 4.2, 5.72);
  at(0, CITY_Y, 0, 0, 1, () => {
    strip(72, 72, 0, 0, 0, '#c9b48f', 0.05);
    for (const s of [-1, 1]) {
      house(0, s * 23, PI / 2, 11, 56, 14, { y: 0, rh: 9, plain: 1, wall: W, roof: R });
      house(s * 23, 0, 0, 11, 46, 14, { y: 0, rh: 9, plain: 1, wall: W, roof: R });
      for (let i = 0; i < 11; i++)
        for (let f = 0; f < 3; f++) {
          if (!(s > 0 && i == 5 && !f)) win(-25 + i * 5, 1.8 + f * 4.1, s * 28.55, s > 0 ? 0 : PI, 1.3, 2.2);
          win(s * 28.55, 1.8 + f * 4.1, -22 + i * 4.4, (s * PI) / 2, 1.3, 2.2);
        }
      for (let i = -2; i <= 2; i++) {
        if (!i) continue;
        at(i * 10.5, 14, s * 27.4, s > 0 ? 0 : PI, 1, () => {
          // stepped Weser Renaissance gables
          for (let k = 0; k < 4; k++) {
            box(7 - k * 1.8, 2, 1.6, 0, k * 2, 0, W);
            for (const q of [-1, 1]) sph(0.55, q * (3.2 - k * 0.9), k * 2 + 2.2, 0.3, STONE);
          }
          win(0, 1.2, 0.82, 0, 1.4, 2);
          box(7.2, 0.3, 1.9, 0, 2, 0, STONE);
          box(5.4, 0.3, 1.9, 0, 4, 0, STONE);
          sph(0.6, 0, 8.6, 0, '#f2b632');
        });
      }
    }
    box(5, 6.4, 0.6, 0, 0, 28.7, STONE);
    box(3.4, 5, 0.7, 0, 0, 28.75, '#5b2a22');
    sph(1.1, 0, 7.6, 28.8, '#b3202c', 1, 1, 0.4);
    sph(0.45, 0, 7.6, 29.2, '#f2b632');
    for (const [a, b] of [
      [-17, -17],
      [17, -17],
      [-17, 17],
    ]) {
      cyl(3, 3.2, 19, a, 0, b, W);
      dome(3.6, a, 19, b, CU2, 1);
      beam([a, 22.5, b], [a, 26, b], 0.3, 0.05, '#f2b632');
      cR(a, b, 3.2, 0, 22.5, { dome: 3.5 });
    }
    at(3, 0, 3, 0, 1, () => {
      cyl(7, 7.6, 34, 22, 0, 22, STONE, 22);
      for (let i = 0; i < 5; i++) {
        win(27.1, 5 + i * 6, 27.1, PI / 4, 1.2, 2);
        win(19, 5 + i * 6, 28.6, -0.4, 1.2, 2);
      }
      cyl(8.6, 7.2, 1.5, 22, 34, 22, STONE2, 22);
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * PI * 2;
        cyl(0.18, 0.22, 1.1, 22 + cos(a) * 8.2, 35.5, 22 + sin(a) * 8.2, '#fff6e4', 6);
      }
      cyl(4.6, 4.8, 7, 22, 35.5, 22, W, 18);
      dome(5.6, 22, 42.5, 22, CU2, 0.95);
      cyl(1.8, 2, 3.5, 22, 47, 22, '#fff6e4');
      dome(2.3, 22, 50.5, 22, CU, 1.1);
      beam([22, 52.5, 22], [22, 58, 22], 0.25, 0.05, '#f2b632');
      cR(22, 22, 7.5, 0, 35.5);
      cR(22, 22, 8.6, 34, 35.5);
      cR(22, 22, 4.8, 35.5, 42.5);
      cR(22, 22, 5.6, 42.5, 47.8, { dome: 5.3 });
      cR(22, 22, 2.2, 47, 52.8);
    });
  });
});
mark(SCH.x, SCH.z, 75, 56, 56, 0);

/* Landestheater */
at(-112, CITY_Y, -128, 1.18, 1, () => {
  const W = '#fbf1dd';
  box(28, 13, 38, 0, 0, -10, W);
  box(29, 0.8, 39, 0, 12.6, -10, '#e5cf9f');
  box(18, 18, 16, 0, 0, -18, W);
  prism(20, 4, 18, 0, 18, -18, '#5f8f86');
  for (let i = 0; i < 6; i++) cyl(0.75, 0.85, 10, -8 + i * 3.2, 1.4, 13, W);
  box(21, 1.4, 8, 0, 0, 12, STONE);
  box(20, 1.6, 6, 0, 11.4, 12, W);
  prism(20, 4.4, 6, 0, 13, 12, '#5f8f86');
  prism(17, 3.4, 0.2, 0, 13.2, 15.1, W);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) win(s * 14.05, 4, -26 + i * 5.2, (s * PI) / 2, 1.5, 3.6);
  box(21, 0.7, 1.6, 0, 0, 16.6, STONE);
  cB(0, -10, 14, 19, 0, 13.2);
  cB(0, -18, 10, 9, 13, 18, { rh: 4 });
  cB(0, 12, 10, 3, 11.4, 13, { rh: 4.4 });
  cB(0, 12, 10.5, 4, 0, 1.4);
  cB(0, 16.6, 10.5, 0.8, 0, 0.7);
  for (let i = 0; i < 6; i++) cR(-8 + i * 3.2, 13, 0.8, 1.4, 11.4);
});
mark(-112, -128, 34, 28, 38, 1.18);

/* half-timbered rows along the streets */
for (const s of streets.slice(0, 8))
  for (let i = 1; i < s.length; i++) {
    const [a, b] = [s[i - 1], s[i]],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = hypot(dx, dz),
      yaw = atan2(dx, dz);
    for (const side of [-1, 1])
      for (let t = 5; t < l - 3;) {
        const w = 8 + rnd() * 3.2,
          d = 10 + rnd() * 3,
          o = 4.4 + d / 2,
          x = a[0] + (dx / l) * (t + w / 2) + cos(yaw) * side * o,
          z = a[1] + (dz / l) * (t + w / 2) - sin(yaw) * side * o,
          r = max(w, d) / 2;
        if (
          (abs(x) < 34 && abs(z) < 29) ||
          hypot(x, z) > 212 ||
          abs(x - riverX(z)) < 20 ||
          segD(x, z) < 3.6 + d / 2 - 1 ||
          clash(x, z, r - 1.2)
        ) {
          t += 3;
          continue;
        }
        house(x, z, yaw - (side * PI) / 2, w, d, 6.2 + rnd() * 4);
        mark(x, z, r - 0.8, w, d, yaw - (side * PI) / 2);
        t += w + 0.5 + rnd() * 1.4;
      }
  }

/* market stalls and wooden townsfolk */
for (const [x, z, c] of [
  [-22, -13, '#b3202c'],
  [-22, 14, '#2f7f72'],
  [22, 16, '#f2b632'],
  [23, -14, '#b3202c'],
  [10, 18, '#28506b'],
])
  at(x, CITY_Y, z, rnd() * 0.5, 1, () => {
    for (const a of [-1.8, 1.8]) for (const b of [-1.2, 1.2]) cyl(0.1, 0.1, 2.6, a, 0, b, TIMBER, 6);
    box(3.8, 1, 1.6, 0, 0, 0, '#8c5a34');
    prism(4.4, 1.1, 3.2, 0, 2.6, 0, c);
    for (let i = 0; i < 6; i++)
      sph(0.24, -1.4 + i * 0.55, 1.15, 0.3, pick(['#e08a2c', '#b3202c', '#d8b53c', '#7f9a3f']));
    cB(0, 0, 1.9, 0.8, 0, 1);
    cB(0, 0, 2.2, 1.6, 2.6, 2.7, { rh: 1.1 });
  });
for (let i = 0; i < 16; i++) {
  const x = -24 + rnd() * 48,
    z = -18 + rnd() * 36;
  if (hypot(x - 6, z - 6) < 6 || hypot(x + 14, z - 2) < 7) continue;
  doll(x, z, CITY_Y + 0.05, pick(['#28506b', '#7a3b63', '#2f7f72', '#c0702a', '#8d2430']), rnd() * 6);
}
