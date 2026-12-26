// Shorthand maths, easing and value noise.

export const $ = (i) => document.getElementById(i),
  { sin, cos, abs, min, max, hypot, atan2, sqrt, PI, floor, exp } = Math;
export const clamp = (v, a, b) => min(b, max(a, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
export const wrap = (a) => atan2(sin(a), cos(a));

/* terrain */
export const hash = (x, z) => {
  const s = sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - floor(s);
};
export function noise(x, z) {
  const a = floor(x),
    b = floor(z),
    u = smooth(0, 1, x - a),
    v = smooth(0, 1, z - b);
  return lerp(lerp(hash(a, b), hash(a + 1, b), u), lerp(hash(a, b + 1), hash(a + 1, b + 1), u), v);
}
