// Map screen and warping.
import { $, PI, clamp, floor, lerp, smooth } from '../core/math.js';
import { state } from '../core/state.js';
import { terrain, water } from '../world/terrain.js';
import { footprints, streets } from '../world/buildings.js';
import { thermals } from '../world/thermals.js';
import { keys, p } from '../game/player.js';
import { got, roses } from '../game/objectives.js';
import { areas } from './messages.js';
import { chime } from '../audio.js';
import { place, warps } from '../game/warps.js';

const MR = 600,
  mx = (v) => ((v + MR) / (2 * MR)) * 760;
const base = document.createElement('canvas');
base.width = base.height = 760;
{
  const g = base.getContext('2d'),
    n = 190,
    q = 4;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * 2 * MR - MR,
        z = ((j + 0.5) / n) * 2 * MR - MR,
        h = terrain(x, z),
        s = clamp((terrain(x + 7, z + 7) - h) * 0.035, -0.22, 0.22),
        w = water(x, z) > h,
        f = smooth(12, 60, h),
        c = w ? [74, 150, 164] : [lerp(217, 187, f), lerp(196, 112, f), lerp(140, 66, f)];
      g.fillStyle = `rgb(${c.map((v) => floor(v * (1 + (w ? 0 : s)))).join()})`;
      g.fillRect(i * q, j * q, q, q);
    }
  g.strokeStyle = '#fff3dc';
  g.lineWidth = 4;
  for (const s of streets) {
    g.beginPath();
    s.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](mx(x), mx(z)));
    g.stroke();
  }
  g.fillStyle = '#fff3dc';
  g.fillRect(mx(-29), mx(-23), 37, 29);
  for (const f of footprints) {
    g.save();
    g.translate(mx(f.x), mx(f.z));
    g.rotate(-f.yaw);
    g.fillStyle = '#8e3a2d';
    const k = 760 / (2 * MR);
    g.fillRect((-f.w * k) / 2, (-f.d * k) / 2, f.w * k, f.d * k);
    g.restore();
  }
  g.fillStyle = 'rgba(255,243,220,.75)';
  for (const t of thermals) {
    g.beginPath();
    g.arc(mx(t.x), mx(t.z), 5, 0, 7);
    g.fill();
  }
}
function drawMap() {
  const g = $('chart').getContext('2d');
  g.drawImage(base, 0, 0);
  g.font = '700 17px "Alegreya Sans",sans-serif';
  g.textAlign = 'center';
  g.lineJoin = 'round';
  for (const [n, , x, z] of areas) {
    const y = mx(z) + (n == 'Residenzschloss' ? -30 : n == 'Marktplatz' ? 32 : n == 'Landestheater' ? 26 : 40),
      X = mx(x) - (n == 'Landestheater' ? 34 : 0);
    g.lineWidth = 4;
    g.strokeStyle = '#fff3dc';
    g.strokeText(n, X, y);
    g.fillStyle = '#2b1a16';
    g.fillText(n, X, y);
  }
  roses.forEach((r, i) => {
    if (got.has(i)) return;
    g.fillStyle = '#f2b632';
    g.strokeStyle = '#7a3b10';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(mx(r.position.x), mx(r.position.z), 5, 0, 7);
    g.fill();
    g.stroke();
  });
  g.save();
  g.translate(clamp(mx(p.x), 8, 752), clamp(mx(p.z), 8, 752));
  g.rotate(PI - p.yaw);
  g.fillStyle = '#7a3b63';
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, -14);
  g.lineTo(9, 10);
  g.lineTo(-9, 10);
  g.closePath();
  g.stroke();
  g.fill();
  g.restore();
}
warps.forEach((w, i) => {
  const b = document.createElement('button');
  b.innerHTML = `${i + 1}. ${w.n}<br><span style="font-weight:500">${w.s}</span>`;
  b.onclick = () => warp(i);
  $('warps').append(b);
  const q = document.createElement('button');
  q.className = 'pin';
  q.textContent = i + 1;
  q.setAttribute('aria-label', 'Warp to ' + w.n);
  q.style.left = ((w.x + MR) / (2 * MR)) * 100 + '%';
  q.style.top = ((w.z + MR) / (2 * MR)) * 100 + '%';
  q.onclick = () => warp(i);
  $('pins').append(q);
});
export function warp(i) {
  showMap(false);
  $('fade').classList.add('on');
  chime([392, 523, 659, 784], 0.07);
  setTimeout(() => {
    place(i);
    $('fade').classList.remove('on');
  }, 300);
}
export function showMap(o) {
  if (!state.playing) return;
  state.mapOpen = o;
  $('map').hidden = !o;
  for (const k in keys) keys[k] = false;
  if (o) {
    document.exitPointerLock?.();
    drawMap();
    $('warps').firstChild.focus();
  } else $('view').focus();
}
$('mapbtn').onclick = () => showMap(true);
$('closemap').onclick = () => showMap(false);
