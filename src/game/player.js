// Player, camera look and pressed keys.
import { state } from '../core/state.js';

/* player */
export const p = {
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  yaw: 0,
  st: 'ground',
  stam: 100,
  tired: false,
  v: 12,
  g: 0,
  rate: 0,
  wall: null,
  stun: 0,
  air: 0,
  lift: 0,
};
export const look = { yaw: 0, pitch: 0.25, d: 7, idle: 9 };

/* input */
export const keys = {};
