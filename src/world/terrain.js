// Places, the height map, and where the water is. Metres; x east, z south.
import { abs, atan2, clamp, cos, exp, floor, hypot, lerp, max, noise, sin, smooth } from '../core/math.js';

/* places (metres; x east, z south) */
export const HER = { x: -320, z: 320 },
  EXT = { x: 375, z: 250 },
  ADL = { x: 70, z: 510 },
  MUS = { x: 50, z: 300 },
  SCH = { x: -5, z: -108 };
export const EY = atan2(-EXT.x, -EXT.z),
  POND = { x: EXT.x + sin(EY) * 50, z: EXT.z + cos(EY) * 50, r: 35, y: 22.6 };
export const HY = atan2(-HER.x, -HER.z),
  RIVER_Y = 3.4,
  CITY_Y = 5;
export const riverX = (z) => 165 + 18 * sin(z / 70);
const moatD = (x, z) => max(abs(x - SCH.x), abs(z - SCH.z));
function rawH(x, z) {
  const d = hypot(x, z);
  let h = CITY_Y + smooth(215, 330, d) * (noise(x / 70, z / 70) * 14 + noise(x / 23, z / 23) * 3);
  h += 46 * exp(-(((z - 470 - x * 0.12) / 115) ** 2)) * smooth(230, 380, d); // the forest ridge
  h += smooth(640, 880, d) * 75;
  const dh = hypot(x - HER.x, z - HER.z);
  h = lerp(h, 88, exp(-((max(0, dh - 24) / 88) ** 2)));
  const da = hypot(x - ADL.x, z - ADL.z);
  h = lerp(h, 72, exp(-((max(0, da - 22) / 80) ** 2)));
  h = lerp(24, h, smooth(88, 150, hypot(x - EXT.x, z - EXT.z)));
  h = lerp(12, h, smooth(48, 95, hypot(x - MUS.x, z - MUS.z)));
  if (z < 230) {
    const r = abs(x - riverX(z)),
      s = smooth(170, 230, z);
    h = lerp(lerp(CITY_Y, h, smooth(14, 75, r)), h, s);
    h = lerp(lerp(0.5, h, smooth(7, 13, r)), h, s);
  }
  const m = moatD(x, z);
  if (m > 37 && m < 53) h = 0.5;
  return lerp(18, h, smooth(POND.r - 9, POND.r, hypot(x - POND.x, z - POND.z)));
}
export const N = 360,
  SIZE = 1800,
  CELL = SIZE / N,
  HALF = SIZE / 2,
  H = new Float32Array((N + 1) * (N + 1));
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = rawH(i * CELL - HALF, j * CELL - HALF);
export function terrain(x, z) {
  const fx = clamp((x + HALF) / CELL, 0, N - 0.001),
    fz = clamp((z + HALF) / CELL, 0, N - 0.001),
    i = floor(fx),
    j = floor(fz),
    u = fx - i,
    v = fz - j,
    k = j * (N + 1) + i;
  const a = H[k],
    b = H[k + 1],
    c = H[k + N + 1],
    d = H[k + N + 2];
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export function water(x, z) {
  if (hypot(x - POND.x, z - POND.z) < POND.r + 1) return POND.y;
  const m = moatD(x, z);
  if (m > 38 && m < 52) return RIVER_Y;
  if (z < 215 && abs(x - riverX(z)) < 13) return RIVER_Y;
  return -99;
}
