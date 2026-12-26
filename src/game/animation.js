// Poses for Jette, the canopy and Berta.
import { PI, abs, atan2, clamp, cos, exp, hypot, lerp, max, min, sin, wrap } from '../core/math.js';
import { state } from '../core/state.js';
import { cam } from '../render/renderer.js';
import { p } from './player.js';
import { aL, aR, canopy, hero, lL, lR, rig } from './hero.js';
import { berta, bw } from './berta.js';
import { roses } from './objectives.js';
import { input } from '../ui/input.js';

/* presentation */
let phase = 0,
  roll = 0,
  tilt = 0;
export function animate(dt) {
  hero.position.set(p.x, p.y, p.z);
  hero.rotation.y = p.yaw;
  const gl = p.st === 'glide',
    sp = hypot(p.vx, p.vz);
  state.open = lerp(state.open, gl ? 1 : 0, 1 - exp(-dt * 11));
  canopy.visible = state.open > 0.03;
  canopy.scale.set(state.open, 0.4 + state.open * 0.6, state.open);
  roll = lerp(roll, gl ? p.rate * -0.42 : 0, 1 - exp(-dt * 6));
  tilt = lerp(
    tilt,
    gl
      ? clamp(-p.g * 0.75 + 0.06, -0.3, 0.55)
      : p.st === 'climb'
        ? -0.08
        : p.st === 'air' && p.vy < -14
          ? 0.5
          : p.stun > 0
            ? 1.2
            : sp * 0.018,
    1 - exp(-dt * 7),
  );
  rig.rotation.set(tilt, 0, roll);
  const inp = input();
  phase += dt * (p.st === 'climb' ? (hypot(inp.x, inp.y) > 0.1 ? 8 : 0) : sp * 1.55);
  const w = sin(phase),
    a = min(1, sp / 7);
  if (gl || state.open > 0.5) {
    aL.rotation.set(0, 0, 2.75);
    aR.rotation.set(0, 0, -2.75);
    const q = sin(state.T * 2.2) * 0.09;
    lL.rotation.x = 0.3 + q;
    lR.rotation.x = 0.5 - q;
  } else if (p.st === 'climb') {
    aL.rotation.set(-2.5 + w * 0.5, 0, 0.2);
    aR.rotation.set(-2.5 - w * 0.5, 0, -0.2);
    lL.rotation.x = -0.5 - w * 0.4;
    lR.rotation.x = -0.5 + w * 0.4;
  } else if (p.st === 'air') {
    const q = sin(state.T * 14) * 0.25;
    aL.rotation.set(0, 0, 1.7 + q);
    aR.rotation.set(0, 0, -1.7 - q);
    lL.rotation.x = 0.5;
    lR.rotation.x = -0.4;
  } else {
    aL.rotation.set(-w * a, 0, 0.16);
    aR.rotation.set(w * a, 0, -0.16);
    lL.rotation.x = w * a;
    lR.rotation.x = -w * a;
  }
  rig.position.y = p.st === 'ground' ? abs(w) * a * 0.09 : 0;
  let n = null,
    nd = 1e9;
  for (const r of roses)
    if (r.visible) {
      const d = hypot(r.position.x - p.x, r.position.y - p.y, r.position.z - p.z);
      if (d < nd) {
        nd = d;
        n = r.position;
      }
    }
  const o = n ? min(11, nd) : 0,
    bx = p.x + (n ? ((n.x - p.x) / nd) * o : sin(state.T * 0.6) * 9),
    by = p.y + 4.2 + (n ? ((n.y - p.y) / nd) * o * 0.7 : 0),
    bz = p.z + (n ? ((n.z - p.z) / nd) * o : cos(state.T * 0.6) * 9),
    B = berta.position,
    k = 1 - exp(-dt * 3);
  if (hypot(B.x - p.x, B.z - p.z) > 140) B.set(bx, by, bz);
  B.x += (bx - B.x) * k;
  B.y += (by + sin(state.T * 2) * 0.4 - B.y) * k;
  B.z += (bz - B.z) * k;
  const ba = n ? atan2(n.x - p.x, n.z - p.z) : state.T * 0.6 + PI / 2;
  berta.rotation.y += wrap(ba - berta.rotation.y) * k;
  const f = sin(state.T * 7) * 0.55 * (0.4 + 0.6 * max(0, sin(state.T * 0.9))) + 0.12;
  bw[0].rotation.z = -f;
  bw[1].rotation.z = f;
  berta.visible = !state.playing || B.distanceTo(cam.position) > 6.5;
}
