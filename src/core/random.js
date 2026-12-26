// Seeded random numbers, so the town is the same on every visit.
import { floor } from './math.js';

let seed = 1875; // the year Hermann was unveiled
export const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
export const pick = (a) => a[floor(rnd() * a.length)];
