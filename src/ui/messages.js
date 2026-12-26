// Toasts and place names.
import { $, hypot } from '../core/math.js';
import { ADL, EXT, HER, MUS, SCH } from '../world/terrain.js';
import { p } from '../game/player.js';

let tt;
export function toast(s) {
  $('toast').textContent = s;
  $('toast').classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => $('toast').classList.remove('on'), 2800);
}
let pt,
  lastArea = '';
export function placeName() {
  const a = areas.find((a) => hypot(p.x - a[2], p.z - a[3]) < a[4]),
    n = a ? a[0] : '';
  if (n && n !== lastArea) {
    $('place').textContent = n;
    const s = document.createElement('small');
    s.textContent = a[1];
    $('place').append(s);
    $('place').classList.add('on');
    clearTimeout(pt);
    pt = setTimeout(() => $('place').classList.remove('on'), 2600);
  }
  if (n) lastArea = n;
}
export const areas = [
  ['Hermannsdenkmal', 'Grotenburg', HER.x, HER.z, 75],
  ['Externsteine', 'Sandstone giants above the pond', EXT.x, EXT.z, 105],
  ['Residenzschloss', 'Seat of the Lippe counts', SCH.x, SCH.z, 50],
  ['Marktplatz', 'Heart of the old town', 0, 0, 32],
  ['Adlerwarte Berlebeck', 'Home of Berta the eagle', ADL.x, ADL.z, 45],
  ['Freilichtmuseum', 'Windmill and farmsteads', MUS.x, MUS.z, 55],
  ['Landestheater', 'White columns, red curtains', -112, -128, 30],
];
