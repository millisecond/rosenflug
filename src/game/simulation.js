// Fixed-step movement: running, falling, gliding and climbing.
import { $, abs, atan2, clamp, cos, exp, hypot, lerp, max, min, sin, smooth, wrap } from '../core/math.js';
import { state } from '../core/state.js';
import { water } from '../world/terrain.js';
import { liftAt } from '../world/thermals.js';
import { ground, resolve } from './collision.js';
import { look, p } from './player.js';
import { best, courses, endCourse, got, roses, save } from './objectives.js';
import { toast } from '../ui/messages.js';
import { SC, chime, note } from '../audio.js';
import { input } from '../ui/input.js';

/* simulation */
function land(hard) {
  const f = state.flight;
  state.flight = null;
  if (f && f.d > 25) {
    const b = hypot(p.x - 6, p.z - 6);
    if (b < 4.6 && p.y < 6.5) {
      toast(b < 1.8 ? 'Bullseye on the Marktplatz!' : 'On target! Marktplatz landing');
      chime([523, 659, 784, 1047]);
    } else toast(`Flight: ${Math.round(f.d)} m in ${f.t.toFixed(0)} s`);
  }
  p.st = 'ground';
  if (hard) {
    p.stun = 0.8;
    note(90, 0, 0.35, 0.3);
  } else note(150, 0, 0.12, 0.15);
}
function openGlide() {
  const h = hypot(p.vx, p.vz);
  p.v = clamp(max(8, h) + max(0, -p.vy) * 0.35, 8, 28);
  p.g = clamp(atan2(p.vy, max(6, h)), -0.9, 0.2);
  if (h > 2) p.yaw = atan2(p.vx, p.vz);
  p.rate = 0;
  p.lift = 0;
  p.st = 'glide';
  look.idle = min(look.idle, 1.2);
  if (!state.flight) state.flight = { d: 0, t: 0 };
  note(330, 0, 0.12, 0.3);
  note(494, 0.05, 0.12, 0.4);
}
export function step(dt) {
  const i = input();
  let jump = state.jumpQ;
  state.jumpQ = false;
  if (p.stun > 0) {
    p.stun -= dt;
    i.x = i.y = 0;
    jump = false;
  }
  const s = sin(look.yaw),
    c = cos(look.yaw),
    wx = s * i.y - c * i.x,
    wz = c * i.y + s * i.x,
    mag = hypot(wx, wz);
  if (p.st === 'ground') {
    const wet = water(p.x, p.z) > p.y + 0.3,
      run = i.run && mag > 0.3 && !p.tired,
      sp = wet ? 3.2 : p.tired ? 4 : run ? 11 : 6.6;
    if (run) p.stam -= dt * 11;
    else p.stam += dt * 32;
    const k = 1 - exp(-dt * 11);
    p.vx = lerp(p.vx, wx * sp, k);
    p.vz = lerp(p.vz, wz * sp, k);
    if (mag > 0.1) p.yaw += wrap(atan2(wx, wz) - p.yaw) * (1 - exp(-dt * 12));
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    const hit = resolve(p),
      g = ground(p.x, p.z, p.y);
    if (jump) {
      p.vy = 8.8;
      p.st = 'air';
      p.air = 0;
      note(220, 0, 0.08, 0.15);
    } else if (p.y - g > 0.8) {
      p.st = 'air';
      p.vy = 0;
      p.air = 0;
    } else {
      p.y = g;
      p.vy = 0;
    }
    if (hit) tryClimb(hit, wx, wz, mag);
  } else if (p.st === 'air') {
    p.air += dt;
    p.vy = max(-48, p.vy - 22 * dt);
    const k = 1 - exp(-dt * 2.2);
    if (mag > 0.1) {
      p.vx = lerp(p.vx, wx * 8.5, k);
      p.vz = lerp(p.vz, wz * 8.5, k);
      p.yaw += wrap(atan2(wx, wz) - p.yaw) * (1 - exp(-dt * 6));
    }
    if (jump && p.air > 0.05 && p.y - ground(p.x, p.z, p.y) > 1) openGlide();
    else sweep(dt, wx, wz, mag);
  } else if (p.st === 'glide') {
    if (jump) {
      p.st = 'air';
      p.air = 0;
      return;
    }
    p.rate = lerp(p.rate, -i.x * 1.35, 1 - exp(-dt * 4));
    p.yaw += p.rate * dt;
    let gt = i.y > 0 ? -0.13 - 0.47 * i.y : -0.13 - 0.55 * i.y;
    if (p.v < 9.5) gt -= (9.5 - p.v) * 0.13;
    p.g = lerp(p.g, gt, 1 - exp(-dt * 2.6));
    p.v = clamp(p.v + (-9.8 * sin(p.g) - 0.0075 * p.v * p.v) * dt, 5, 34);
    p.lift = lerp(p.lift, liftAt(p.x, p.y, p.z), 1 - exp(-dt * 1.8));
    const h = p.v * cos(p.g);
    p.vx = sin(p.yaw) * h;
    p.vz = cos(p.yaw) * h;
    p.vy = p.v * sin(p.g) + p.lift;
    const r = hypot(p.x, p.z);
    if (r > 760) p.yaw += wrap(atan2(-p.x, -p.z) - p.yaw) * dt * smooth(760, 860, r) * 2.5;
    p.stam += dt * 14;
    if (state.flight) {
      state.flight.d += h * dt;
      state.flight.t += dt;
    }
    sweep(dt, sin(p.yaw), cos(p.yaw), 1);
  } else if (p.st === 'climb') {
    const w = p.wall,
      up = i.y,
      side = i.x;
    p.stam -= dt * (mag > 0.1 ? 7.5 : 2.5);
    p.y += up * 3.7 * dt;
    p.x += w.nz * side * 2.6 * dt - w.nx * 0.25;
    p.z += -w.nx * side * 2.6 * dt - w.nz * 0.25;
    const hit = resolve(p),
      t = ground(p.x, p.z, p.y);
    p.vx = p.vz = p.vy = 0;
    if (jump) {
      p.st = 'air';
      p.air = 0;
      p.vx = w.nx * 7;
      p.vz = w.nz * 7;
      p.vy = 6;
      p.yaw = atan2(w.nx, w.nz);
    } else if (!hit) {
      p.x -= w.nx * 0.35;
      p.z -= w.nz * 0.35;
      const g = ground(p.x, p.z, p.y + 0.4);
      if (abs(g - p.y) < 1.6) {
        p.y = max(p.y, g);
        p.st = 'ground';
      } else {
        p.st = 'air';
        p.air = 0;
      }
    } else if (p.stam <= 0) {
      p.tired = true;
      p.st = 'air';
      p.air = 0;
      p.vx = w.nx * 2;
      p.vz = w.nz * 2;
      toast('Out of breath');
    } else {
      p.wall = hit;
      p.yaw = atan2(-hit.nx, -hit.nz);
      if (up < 0 && p.y <= t + 0.02) {
        p.y = t;
        p.st = 'ground';
      }
    }
  }
  if (p.stam <= 0) {
    p.stam = 0;
    p.tired = true;
  }
  p.stam = min(100, p.stam);
  if (p.tired && p.stam > 45) p.tired = false;
  const r = hypot(p.x, p.z);
  if (r > 870) {
    p.x *= 870 / r;
    p.z *= 870 / r;
  }
}
function tryClimb(h, wx, wz, mag) {
  if (h.c.soft || p.tired || p.stam < 6 || mag < 0.3 || h.t - p.y < 1.1) return false;
  if ((wx * h.nx + wz * h.nz) / mag < -0.55) {
    p.wall = h;
    p.st = 'climb';
    p.vx = p.vy = p.vz = 0;
    state.flight = null;
    return true;
  }
  return false;
}
function sweep(dt, wx, wz, mag) {
  const n = Math.ceil((hypot(p.vx, p.vy, p.vz) * dt) / 0.35) || 1,
    d = dt / n;
  for (let k = 0; k < n; k++) {
    p.x += p.vx * d;
    p.z += p.vz * d;
    p.y += p.vy * d;
    const hit = resolve(p);
    if (hit) {
      if (tryClimb(hit, wx, wz, mag)) return;
      const q = p.vx * hit.nx + p.vz * hit.nz;
      if (q < 0) {
        if (p.st === 'glide') {
          p.yaw = atan2(p.vx - hit.nx * q * 1.7, p.vz - hit.nz * q * 1.7);
          p.v = max(7, p.v * 0.6);
          p.vx = sin(p.yaw) * p.v;
          p.vz = cos(p.yaw) * p.v;
        } else {
          p.vx -= hit.nx * q;
          p.vz -= hit.nz * q;
        }
      }
    }
    const g = ground(p.x, p.z, p.y);
    if (p.y <= g && (p.vy <= 0 || p.st === 'glide')) {
      const hard = p.st === 'air' && p.vy < -27 && water(p.x, p.z) < g;
      p.y = g;
      p.vy = 0;
      land(hard);
      return;
    }
  }
}
export function goals(dt) {
  roses.forEach((r, i) => {
    if (!r.visible) return;
    r.rotation.y = state.T * 1.8 + i;
    if (hypot(r.position.x - p.x, r.position.y - p.y - 1, r.position.z - p.z) < (p.st === 'glide' ? 4.2 : 2.4)) {
      r.visible = false;
      got.add(i);
      save();
      chime([659, 784, 988, 1319], 0.06);
      toast(
        got.size === roses.length
          ? 'Every golden rose found. Detmold is in bloom!'
          : `Golden rose ${got.size} of ${roses.length}`,
      );
    }
  });
  if (state.active) {
    state.active.t += dt;
    if (p.st === 'ground' && state.active.t > 1.5) {
      toast(state.active.n + ' ended early');
      endCourse();
    }
  }
  for (const c of courses) {
    if (state.active && state.active !== c) continue;
    const q = c.rings[c.next].position;
    if (p.st === 'glide' && hypot(q.x - p.x, q.y - p.y - 1.5, q.z - p.z) < 6.6) {
      c.next++;
      note(440 * 2 ** (SC[c.next % 10] / 12), 0, 0.2);
      if (c.next === 1) {
        state.active = c;
        c.t = 0;
      }
      if (c.next === c.rings.length) {
        const t = c.t,
          rec = !best[c.id] || t < best[c.id];
        if (rec) best[c.id] = t;
        save();
        toast(
          `${c.n}: ${t.toFixed(1)} s${rec ? ', new best!' : ` (best ${best[c.id].toFixed(1)} s).`} Now land on the target`,
        );
        chime([523, 659, 784, 1047]);
        endCourse();
        break;
      }
    } else if (state.active === c && hypot(q.x - p.x, q.z - p.z) > 230) {
      toast('Course lost');
      endCourse();
    }
  }
  for (const c of courses)
    c.rings.forEach((r, i) => {
      r.material = i === c.next ? c.mat : c.dim;
      r.visible = state.active ? state.active === c && i >= c.next : true;
    });
  $('course').textContent = state.active
    ? `${state.active.n}  hoop ${state.active.next} of ${state.active.rings.length}  ${state.active.t.toFixed(1)} s`
    : '';
}
