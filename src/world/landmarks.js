// Hermannsdenkmal, Externsteine, open-air museum and Adlerwarte.
import * as THREE from 'three';
import { PI, atan2, cos, hypot, max, noise, sin, smooth } from '../core/math.js';
import { pick, rnd } from '../core/random.js';
import { ADL, EXT, EY, HER, HY, MUS, POND, terrain } from './terrain.js';
import { V, at, beam, box, cB, cR, cyl, dome, mat, put, sph, top_ } from './builder.js';
import { CU, CU2, STONE, STONE2, TIMBER, doll, house, win } from './buildings.js';

/* Hermannsdenkmal, built in real metres and enlarged */
export const HS = 1.7,
  HB = terrain(HER.x, HER.z) - 0.5;
at(HER.x, HB, HER.z, HY, HS, () => {
  cyl(11.6, 12.2, 1.2, 0, 0, 0, STONE2, 28);
  cyl(10.6, 10.9, 2, 0, 1.1, 0, STONE, 28);
  cyl(5.2, 5.6, 15, 0, 3, 0, STONE2, 20);
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) / 10) * PI * 2,
      x = sin(a) * 8.6,
      z = cos(a) * 8.6;
    cyl(1.05, 1.25, 11.4, x, 3, z, STONE, 10);
    box(3, 0.9, 3, x, 2.9, z, STONE2, 0, a);
    box(2.8, 0.8, 2.8, x, 14, z, STONE2, 0, a);
    const b = (i / 10) * PI * 2;
    for (const s of [-1, 1])
      box(2, 0.9, 1.5, sin(b) * 9 + cos(b) * s * 0.95, 14.9, cos(b) * 9 - sin(b) * s * 0.95, STONE, 0, b, -s * 0.6);
    cR(x, z, 1.3, 3, 15);
  }
  cyl(10.2, 10.2, 2.2, 0, 15.8, 0, STONE, 28);
  cyl(10.8, 10.4, 0.8, 0, 18, 0, STONE2, 28);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * PI * 2;
    box(0.8, 1, 0.4, sin(a) * 10.3, 18.8, cos(a) * 10.3, STONE, 0, a);
  }
  dome(7.4, 0, 18.8, 0, '#8fa58c', 1.05);
  cyl(3.4, 3.8, 2.6, 0, 26, 0, STONE, 18);
  cR(0, 0, 12, 0, 1.2);
  cR(0, 0, 10.8, 1, 3.1);
  cR(0, 0, 5.5, 3, 16);
  cR(0, 0, 10.6, 15.8, 18.8);
  cR(0, 0, 7.4, 18.8, 26.6, { dome: 7.8 });
  cR(0, 0, 3.6, 26, 28.6);
  at(0, 28.6, 0, 0, 1, () => {
    // Arminius in patinated copper; +z is his front
    beam([-1.1, 0, 0.3], [-0.95, 6.6, 0], 0.75, 1, CU);
    beam([1.5, 0, -0.3], [0.95, 6.6, 0], 0.75, 1, CU);
    sph(0.9, -1.1, 0.35, 0.8, CU2, 0.8, 0.45, 1.5);
    sph(0.9, 1.5, 0.35, 0.2, CU2, 0.8, 0.45, 1.5);
    sph(0.85, -1.05, 3.2, 0.35, CU2);
    sph(0.85, 1.25, 3.2, 0.1, CU2);
    cyl(1.95, 2.7, 3, 0, 5.7, 0, CU, 16);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      box(0.75, 1.7, 0.25, sin(a) * 2.55, 5.1, cos(a) * 2.55, CU2, 0, a);
    }
    cyl(2.05, 2.05, 0.6, 0, 8.6, 0, CU2);
    cyl(2.3, 1.9, 4, 0, 9.1, 0, CU, 16);
    sph(2.25, 0, 13, 0, CU, 1.05, 0.45, 0.8);
    box(2.9, 3, 0.5, 0, 9.6, 1.85, CU2, -0.1);
    box(0.3, 3.1, 0.6, 0, 9.6, 1.9, CU, -0.1);
    beam([-2.1, 13.4, 0.9], [1.7, 9.4, 2.1], 0.22, 0.22, '#a9d8c6');
    cyl(0.7, 0.8, 1.2, 0, 13.4, 0, CU);
    sph(1.2, 0, 15.3, 0, CU, 1, 1.15, 1);
    sph(0.8, 0, 14.5, 0.7, CU2, 1, 1.15, 0.7);
    sph(0.2, 0, 15.3, 1.2, CU);
    cyl(1.32, 1.36, 0.45, 0, 15.6, 0, CU2);
    dome(1.32, 0, 16, 0, CU2, 1.05);
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++)
        box(
          0.22,
          2.3 - k * 0.5,
          0.7,
          s * (1.45 + k * 0.18),
          16 - k * 0.1,
          -0.1 - k * 0.55,
          CU,
          -0.35 - k * 0.25,
          0,
          -s * 0.25,
        );
    put(new THREE.CylinderGeometry(2.1, 3.5, 12.5, 14, 1, true, PI * 0.62, PI * 0.76), CU2, mat(0, 6.9, -0.2));
    beam([-2, 12.7, 0], [-3.3, 15, 0.2], 0.85, 0.7, CU);
    beam([-3.3, 15, 0.2], [-3.2, 18, 0.2], 0.68, 0.5, CU);
    sph(0.72, -3.2, 18.2, 0.2, CU);
    box(2.2, 0.35, 0.5, -3.2, 18.9, 0.2, CU2);
    box(0.75, 5.5, 0.28, -3.2, 19.2, 0.2, '#a9d8c6');
    cyl(1.15, 0.5, 0.35, -3.2, 24.5, 0.2, '#8c5a34', 16);
    cyl(1.05, 1.05, 0.08, -3.2, 24.82, 0.2, '#d8a95f', 16);
    beam([2, 12.7, 0], [3.2, 10.2, 0.5], 0.85, 0.65, CU);
    beam([3.2, 10.2, 0.5], [3.5, 7.9, 1.1], 0.62, 0.5, CU);
    sph(0.62, 3.5, 7.8, 1.2, CU);
    cyl(1.5, 1.1, 7.6, 3.6, 0.2, 1.2, CU2, 8);
    box(1.7, 6.6, 0.3, 3.6, 0.6, 2.3, CU);
    sph(0.5, 3.6, 4, 2.5, '#f2b632', 1, 1, 0.5);
    cR(0, 0, 2.3, 0, 13.6);
    cR(0, 0, 1.3, 13.4, 17.3);
    cR(-3.2, 0.2, 0.85, 14, 19);
    cR(-3.2, 0.2, 0.5, 18.8, 24.5);
    cR(-3.2, 0.2, 1.15, 24.4, 24.9);
    cR(3.6, 1.2, 1.4, 0, 8.2);
  });
});
{
  const x = HER.x + 36,
    z = HER.z - 6;
  house(x, z, 0.6, 8, 10, 4, { y: terrain(x, z) - 0.6 });
}

/* Externsteine: a wall of worn sandstone pillars above the pond */
const RK = ['#a89c86', '#9c8f79', '#b3a68c'];
function rock(x, z, r, h) {
  const g = new THREE.CylinderGeometry(r * 0.88, r * 1.04, h, 44, max(12, (h * 1.1) | 0)),
    p = g.attributes.position,
    o = rnd() * 99;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i),
      Y = p.getY(i),
      Z = p.getZ(i),
      d = hypot(X, Z);
    if (d < 0.1) continue;
    const a = atan2(X, Z),
      y = Y + h / 2,
      e = smooth(h, h - 5, y),
      k =
        1.05 -
        0.2 * noise(sin(a) * 2.2 + o, cos(a) * 2.2 + y * 0.1 + o) -
        0.1 * max(0, sin(y * 0.62 + o + noise(sin(a) * 2 + 3, cos(a) * 2 + o) * 3)) ** 4 -
        0.13 * max(0, sin(a * 3 + o + y * 0.02)) ** 10 -
        0.1 * (1 - e) ** 2 -
        0.075 * noise(sin(a) * 7 + o, y * 0.45 + cos(a) * 7) -
        0.05 * noise(y * 1.3 + o, a * 5);
    p.setX(i, X * k);
    p.setZ(i, Z * k);
  }
  g.computeVertexNormals();
  {
    const n = g.attributes.normal,
      hs = max(12, (h * 1.1) | 0);
    for (let j = 0; j <= hs; j++) {
      const a = j * 45,
        b = a + 44,
        v = [0, 1, 2].map((k) => n.array[a * 3 + k] + n.array[b * 3 + k]),
        l = hypot(...v) || 1;
      for (const i of [a, b]) n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l);
    }
  }
  put(g, pick(RK), mat(x, h / 2 - 2, z));
  cR(x, z, r * 0.92, -2, h - 2);
}
put(
  new THREE.TorusGeometry(POND.r + 0.6, 3.4, 6, 44).rotateX(PI / 2).scale(1, 0.32, 1),
  '#b89c62',
  mat(POND.x, POND.y + 0.55, POND.z),
);
const EG = 24;
export let extTop;
at(EXT.x, EG, EXT.z, EY, 1, () => {
  // x runs along the wall, +z towards pond and town; the tower stone is 37.5 m in life, enlarged here
  rock(-46, 0, 10, 48);
  rock(-36, -3, 9, 50);
  rock(-52, -5, 7, 38); // I, with the grotto
  rock(-15, 0, 8.6, 69);
  rock(-11, -5, 6, 44); // II, tower stone
  rock(8, 0, 7.6, 50); // III, stair stone
  rock(31, 1, 8, 58);
  rock(37, -3, 6.5, 50); // IV, rocking stone
  rock(55, -1, 7, 38);
  rock(68, -3, 6, 28);
  rock(80, 0, 5.5, 21);
  rock(-68, -4, 6, 26);
  rock(-79, -1, 5, 15);
  rock(91, -3, 4.6, 13);
  rock(47, -8, 5, 24);
  rock(20, -9, 4, 15);
  sph(3.1, 30, 58.2, 2, '#94866f', 1.2, 0.85, 1);
  cR(30, 2, 3, 55, 60.6, { dome: 3.4 }); // Wackelstein
  for (const [x, s] of [
    [-48, 1],
    [-42, 0.7],
  ])
    at(x, -0.5, 9.2, 0, s, () => {
      box(3, 5, 1.6, 0, 0, 0, '#3b322b');
      put(new THREE.CylinderGeometry(1.5, 1.5, 1.6, 14), '#3b322b', mat(0, 5, 0, 1, 1, 1, PI / 2));
    });
  at(-35, 2.5, 6.2, 0, 1, () => {
    box(5.4, 6.4, 1.2, 0, 0, 0, '#c4b699');
    beam([0, 1, 0.6], [0, 5.6, 0.6], 0.22, 0.22, STONE2);
    beam([-1.5, 4.5, 0.6], [1.5, 4.5, 0.6], 0.2, 0.2, STONE2);
    for (const s of [-1.7, -0.8, 0.9, 1.8]) beam([s, 0.6, 0.7], [s * 0.8, 2.8, 0.7], 0.4, 0.25, '#ab9c7f');
  });
  const spiral = (x, z, r, y0, y1, a) => {
    for (let y = y0, i = 0; y <= y1; y += 0.55, i++) {
      const b = a + (i * 1.02) / r;
      at(x + sin(b) * r, y, z + cos(b) * r, b + PI / 2, 1, () => {
        box(2.4, 0.35, 1.35, 0, -0.35, 0, '#cbbd9f');
        if (i % 3 == 0) cyl(0.06, 0.06, 1.1, -1.1, 0, 0, TIMBER, 5);
        cB(0, 0, 1.2, 0.7, -0.35, 0);
      });
    }
  };
  spiral(8, 0, 8.4, 0.4, 48.2, 0.5);
  const by = 48;
  box(9.4, 0.5, 2.6, -2.9, by - 0.5, 0, '#8c5a34');
  for (const s of [-1, 1]) {
    box(9.4, 0.12, 0.12, -2.9, by + 1, s * 1.2, TIMBER);
    for (let i = 0; i < 5; i++) box(0.12, 1, 0.12, -7 + i * 2, by, s * 1.2, TIMBER);
  }
  cB(-2.9, 0, 4.7, 1.3, by - 0.5, by);
  spiral(-15, 0, 9.1, 48.3, 67.2, 1.5);
  cyl(2.4, 2.6, 0.4, -15, 66.9, 0, '#8c5a34', 16);
  cR(-15, 0, 2.5, 66.6, 67.3);
  V.set(-15, 67.3, 0).applyMatrix4(top_().m);
  extTop = V.clone();
});

/* Open-air museum: windmill and farmsteads */
export const MY = terrain(MUS.x, MUS.z);
at(MUS.x - 14, MY, MUS.z - 6, PI, 1, () => {
  cyl(5.6, 6.4, 3.5, 0, 0, 0, STONE2, 12);
  cyl(8.2, 8.2, 0.5, 0, 3.4, 0, '#8c5a34', 16);
  cyl(3.4, 5.2, 13, 0, 3.5, 0, '#6b4430', 8);
  dome(3.9, 0, 16.5, 0, '#3f3029', 0.9);
  for (let i = 0; i < 4; i++) win(sin((i * PI) / 2) * 4.4, 7, cos((i * PI) / 2) * 4.4, (i * PI) / 2, 1, 1.6);
  cR(0, 0, 6.2, 0, 3.5);
  cR(0, 0, 8.2, 3.4, 3.9);
  cR(0, 0, 4.6, 3.5, 16);
  cR(0, 0, 3.8, 16, 20, { dome: 3.6 });
  box(1, 1, 5, 0, 17, 3, TIMBER);
});
for (const [x, z, a] of [
  [18, 8, 0.6],
  [-2, 26, -0.4],
  [30, -18, 1.9],
  [-34, 18, 1.2],
])
  house(MUS.x + x, MUS.z + z, a, 13, 19, 4.4, {
    y: terrain(MUS.x + x, MUS.z + z) - 0.3,
    rh: 9.5,
    roof: '#8f7a4d',
    wood: TIMBER,
  });
for (let i = 0; i < 5; i++)
  doll(MUS.x + rnd() * 12 - 4, MUS.z - 16 - rnd() * 10, MY, pick(['#28506b', '#8d2430']), rnd() * 6);

/* Adlerwarte: falconry with a launch jetty */
export const AY = terrain(ADL.x, ADL.z),
  AYAW = atan2(-ADL.x, -ADL.z);
export let adlTop;
at(ADL.x, AY, ADL.z, AYAW, 1, () => {
  house(-14, -6, 0, 9, 13, 5, { y: -0.3 });
  house(14, -8, 0.4, 8, 11, 4.5, { y: -0.3 });
  for (let i = 0; i < 7; i++) {
    const x = -12 + i * 4;
    cyl(0.14, 0.18, 1.5, x, 0, 4, TIMBER, 6);
    box(1.1, 0.16, 0.2, x, 1.5, 4, '#8c5a34');
    sph(0.34, x, 2.05, 4, '#5b3a26', 0.8, 1.3, 0.9);
    sph(0.2, x, 2.6, 4.05, i % 2 ? '#fff3dc' : '#6b4430');
    put(new THREE.ConeGeometry(0.07, 0.2, 6), '#f2b632', mat(x, 2.58, 4.28, 1, 1, 1, PI / 2));
    cR(x, 4, 0.4, 0, 2);
  }
  for (const s of [-1, 1]) {
    beam([s * 2, -14, 13], [s * 2, 12, 13], 0.4, 0.35, TIMBER);
    beam([s * 2, 0, 3], [s * 2, 12, 13], 0.25, 0.25, TIMBER);
  }
  box(5, 0.5, 14, 0, 12, 13, '#a87443');
  for (const s of [-1, 1]) box(0.15, 0.15, 14, s * 2.4, 13.1, 13, TIMBER);
  cB(0, 13, 2.5, 7, 12, 12.5);
  for (let i = 0; i < 24; i++) {
    box(3, 0.3, 0.95, 0, 0.2 + i * 0.5, -6.2 + i * 0.52, '#8c5a34');
    cB(0, -6.2 + i * 0.52, 1.5, 0.48, 0.1 + i * 0.5, 0.5 + i * 0.5);
  }
  V.set(0, 12.5, 16).applyMatrix4(top_().m);
  adlTop = V.clone();
});
