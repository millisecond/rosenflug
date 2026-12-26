// Compass, stamina and altitude.
import { $, PI, abs, atan2, hypot, max, wrap } from '../core/math.js';
import { EXT, HER, terrain, water } from '../world/terrain.js';
import { look, p } from '../game/player.js';
import { got, roses } from '../game/objectives.js';
import { placeName } from './messages.js';

const marks = [
  { n: 'N', a: PI },
  { n: 'E', a: PI / 2 },
  { n: 'S', a: 0 },
  { n: 'W', a: -PI / 2 },
  { n: 'Hermann', o: HER },
  { n: 'Externsteine', o: EXT },
  { n: 'Markt', o: { x: 0, z: 0 } },
];
marks.forEach((m) => {
  m.e = document.createElement('span');
  m.e.textContent = m.n;
  if (m.o) m.e.style.color = '#ffd36b';
  else m.e.style.top = '25px';
  $('compass').append(m.e);
});
let hudT = 0;
export function hud(dt) {
  const w = $('compass').clientWidth;
  for (const m of marks) {
    const a = m.o ? atan2(m.o.x - p.x, m.o.z - p.z) : m.a,
      d = wrap(look.yaw - a);
    m.e.style.transform = `translateX(${w / 2 + ((d / 1.25) * w) / 2}px) translateX(-50%)`;
    m.e.style.visibility = abs(d) < 1.35 && (w > 260 || !m.o || m.n === 'Markt') ? 'visible' : 'hidden';
  }
  const st = $('stam');
  st.classList.toggle('on', p.stam < 99);
  st.style.background = `conic-gradient(${p.tired ? '#e04a4a' : '#f2b632'} ${p.stam * 3.6}deg,rgba(43,26,22,.55) 0)`;
  hudT -= dt;
  if (hudT > 0) return;
  hudT = 0.12;
  const up = max(0, p.y - max(terrain(p.x, p.z), water(p.x, p.z)));
  $('gauge').innerHTML = `<b>${Math.round(up)}</b> m up<br>${Math.round(hypot(p.vx, p.vy, p.vz) * 3.6)} km/h`;
  $('rc').textContent = `${got.size} / ${roses.length}`;
  $('jump').textContent = p.st === 'ground' ? 'Jump' : p.st === 'air' ? 'Open' : p.st === 'glide' ? 'Close' : 'Leap';
  $('hint').textContent =
    p.st === 'glide'
      ? p.lift > 2
        ? 'Warm air! Circle here to climb'
        : 'W dive for speed, S pull up, A and D turn, Space closes the canopy'
      : p.st === 'air'
        ? 'Space: open the rose canopy'
        : p.st === 'climb'
          ? 'W climb, Space leap off'
          : up > 12
            ? 'Run off the edge, then press Space'
            : 'Run into a wall to climb it. M: warp somewhere high';
  placeName();
}
