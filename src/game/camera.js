// Chase camera.
import * as THREE from 'three';
import { abs, clamp, cos, exp, hypot, lerp, max, min, sin, wrap } from '../core/math.js';
import { terrain } from '../world/terrain.js';
import { cam } from '../render/renderer.js';
import { near, topAt } from '../world/builder.js';
import { local } from './collision.js';
import { look, p } from './player.js';

export const look3 = new THREE.Vector3();
function solid(x, y, z) {
  if (y < terrain(x, z) + 0.4) return true;
  for (const c of near(x, z)) {
    if (c.soft || y < c.y0 || y > c.y1 + (c.rh || 0) + 0.3) continue;
    const [a, b] = local(c, x, z);
    if (
      (c.r !== undefined ? hypot(a, b) < c.r + 0.3 : abs(a) < c.hw + 0.3 && abs(b) < c.hd + 0.3) &&
      y < topAt(c, a, b) + 0.3
    )
      return true;
  }
  return false;
}
export function camera(dt) {
  look.idle += dt;
  const gl = p.st === 'glide';
  if (gl && look.idle > 1.1) {
    const k = 1 - exp(-dt * 2.2);
    look.yaw += wrap(p.yaw - look.yaw) * k;
    look.pitch = lerp(look.pitch, clamp(0.24 - p.g * 0.45, 0.05, 0.6), k * 0.6);
  }
  look.d = lerp(look.d, gl ? 11.5 : p.st === 'air' ? 8.5 : 6.6, 1 - exp(-dt * 2.5));
  const hy = gl ? 2.3 : 1.6,
    cp = cos(look.pitch),
    dx = -sin(look.yaw) * cp,
    dy = sin(look.pitch),
    dz = -cos(look.yaw) * cp;
  let d = 1;
  while (d < look.d && !solid(p.x + dx * d, p.y + hy + dy * d, p.z + dz * d)) d += 0.4;
  d = max(1.2, min(d, look.d) - 0.3);
  cam.position.set(p.x + dx * d, p.y + hy + dy * d, p.z + dz * d);
  look3.set(p.x - dx * 6, p.y + hy - dy * 6, p.z - dz * 6);
  cam.lookAt(look3);
  const fv = 62 + (gl ? clamp((p.v - 13) * 0.9, 0, 18) : 0);
  if (abs(cam.fov - fv) > 0.05) {
    cam.fov = lerp(cam.fov, fv, 1 - exp(-dt * 3));
    cam.updateProjectionMatrix();
  }
}
