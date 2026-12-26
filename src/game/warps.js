// The four launch points.
import { atan2 } from '../core/math.js';
import { state } from '../core/state.js';
import { SCH } from '../world/terrain.js';
import { adlTop, extTop } from '../world/landmarks.js';
import { ground } from './collision.js';
import { look, p } from './player.js';
import { endCourse, fist } from './objectives.js';

/* warps and map */
export const warps = [
  { n: 'Hermannsdenkmal', s: 'on the tip of the sword', x: fist.x, z: fist.z },
  { n: 'Externsteine', s: 'top of the tower stone', x: extTop.x, z: extTop.z },
  { n: 'Schlossturm', s: 'gallery above the palace', x: SCH.x + 25, z: SCH.z + 31.4, yaw: 0 },
  { n: 'Adlerwarte', s: 'the falconers’ jetty', x: adlTop.x, z: adlTop.z },
];
export function place(i) {
  const w = warps[i];
  Object.assign(p, {
    x: w.x,
    z: w.z,
    y: ground(w.x, w.z, 9999),
    vx: 0,
    vy: 0,
    vz: 0,
    st: 'ground',
    stam: 100,
    tired: false,
    stun: 0,
    lift: 0,
    wall: null,
  });
  p.yaw = w.yaw ?? atan2(-w.x, -w.z);
  look.yaw = p.yaw;
  look.pitch = 0.3;
  look.idle = 9;
  state.flight = null;
  endCourse();
}
