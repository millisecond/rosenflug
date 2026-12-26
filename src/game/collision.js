// Ground height and pushing the player out of walls.
import { abs, clamp, hypot, max, min } from '../core/math.js';
import { terrain, water } from '../world/terrain.js';
import { near, topAt } from '../world/builder.js';

/* collision queries */
const PR = 0.42,
  STEP = 0.75;
export function local(c, x, z) {
  const dx = x - c.x,
    dz = z - c.z;
  return c.r !== undefined ? [dx, dz] : [dx * c.c - dz * c.s, dx * c.s + dz * c.c];
}
export function ground(x, z, y) {
  let g = max(terrain(x, z), water(x, z) - 0.95);
  for (const c of near(x, z)) {
    const [a, b] = local(c, x, z);
    if (c.r !== undefined ? a * a + b * b > c.r * c.r : abs(a) > c.hw || abs(b) > c.hd) continue;
    const t = topAt(c, a, b);
    if (t > g && y >= t - STEP) g = t;
  }
  return g;
}
export function resolve(p) {
  let hit = null;
  for (const c of near(p.x, p.z)) {
    if (p.y + 1.7 < c.y0 || p.y > c.y1 + (c.rh || 0)) continue;
    const [a, b] = local(c, p.x, p.z);
    if (c.r !== undefined) {
      const d = hypot(a, b),
        pen = c.r + PR - d;
      if (pen <= 0) continue;
      const k = min(1, c.r / (d || 1)),
        t = topAt(c, a * k, b * k);
      if (p.y >= t - STEP) continue;
      const nx = a / (d || 1),
        nz = b / (d || 1);
      p.x += nx * pen;
      p.z += nz * pen;
      hit = { c, nx, nz, t };
    } else {
      const px = c.hw + PR - abs(a),
        pz = c.hd + PR - abs(b);
      if (px <= 0 || pz <= 0) continue;
      const t = topAt(c, clamp(a, -c.hw, c.hw), clamp(b, -c.hd, c.hd));
      if (p.y >= t - STEP) continue;
      let lx = 0,
        lz = 0,
        pen;
      if (px < pz) {
        lx = Math.sign(a) || 1;
        pen = px;
      } else {
        lz = Math.sign(b) || 1;
        pen = pz;
      }
      const nx = lx * c.c + lz * c.s,
        nz = -lx * c.s + lz * c.c;
      p.x += nx * pen;
      p.z += nz * pen;
      hit = { c, nx, nz, t };
    }
  }
  return hit;
}
