// Keyboard, mouse, touch and gamepad.
import { $, abs, clamp, hypot, max } from '../core/math.js';
import { state } from '../core/state.js';
import { keys, look } from '../game/player.js';
import { toast } from './messages.js';
import { setWeather, wi } from '../render/weather.js';
import { master } from '../audio.js';
import { showMap, warp } from './map.js';

let tx = 0,
  ty = 0;
const K = {
  KeyW: 'f',
  ArrowUp: 'f',
  KeyS: 'b',
  ArrowDown: 'b',
  KeyA: 'l',
  ArrowLeft: 'l',
  KeyD: 'r',
  ArrowRight: 'r',
  ShiftLeft: 'run',
  ShiftRight: 'run',
};
addEventListener('keydown', (e) => {
  if (!state.playing) return;
  if (e.code === 'KeyM' || (e.code === 'Escape' && state.mapOpen)) {
    if (!e.repeat) showMap(!state.mapOpen);
    e.preventDefault();
    return;
  }
  if (e.code === 'KeyV' && !e.repeat) setWeather(wi + 1, 150);
  if (e.code === 'KeyN' && !e.repeat) {
    state.muted = !state.muted;
    if (master) master.gain.value = state.muted ? 0 : 0.5;
    toast(state.muted ? 'Sound off' : 'Sound on');
  }
  const d = /^Digit([1-4])$/.exec(e.code);
  if (d && !e.repeat) {
    warp(d[1] - 1);
    return;
  }
  if (state.mapOpen) return;
  if (K[e.code]) {
    keys[K[e.code]] = true;
    e.preventDefault();
  }
  if (e.code === 'Space') {
    if (!e.repeat) state.jumpQ = true;
    e.preventDefault();
  }
});
addEventListener('keyup', (e) => {
  if (K[e.code]) keys[K[e.code]] = false;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
});
const turn = (dx, dy, s) => {
  look.yaw -= dx * s;
  look.pitch = clamp(look.pitch + dy * s, -0.7, 1.35);
  look.idle = 0;
};
export const view = $('view');
let drag = null;
view.addEventListener('pointerdown', (e) => {
  if (!state.playing) return;
  view.focus();
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  if (e.pointerType === 'mouse') {
    try {
      const r = view.requestPointerLock?.();
      r?.catch?.(() => {});
    } catch (_) {}
  }
});
addEventListener('pointermove', (e) => {
  if (!state.playing || state.mapOpen) return;
  if (document.pointerLockElement === view) turn(e.movementX, e.movementY, 0.0024);
  else if (drag && drag.id === e.pointerId) {
    turn(e.clientX - drag.x, e.clientY - drag.y, 0.005);
    drag.x = e.clientX;
    drag.y = e.clientY;
  }
});
addEventListener('pointerup', (e) => {
  if (drag?.id === e.pointerId) drag = null;
});
addEventListener('pointercancel', () => (drag = null));
{
  const s = $('stick');
  let id = null;
  const mv = (e) => {
    const r = s.getBoundingClientRect(),
      x = (e.clientX - r.left - r.width / 2) / 48,
      y = (e.clientY - r.top - r.height / 2) / 48,
      l = max(1, hypot(x, y));
    tx = x / l;
    ty = -y / l;
    $('nub').style.transform = `translate(${tx * 40}px,${-ty * 40}px)`;
  };
  s.addEventListener('pointerdown', (e) => {
    id = e.pointerId;
    s.setPointerCapture(id);
    mv(e);
    e.stopPropagation();
  });
  s.addEventListener('pointermove', (e) => {
    if (e.pointerId === id) mv(e);
  });
  const up = () => {
    id = null;
    tx = ty = 0;
    $('nub').style.transform = '';
  };
  s.addEventListener('pointerup', up);
  s.addEventListener('pointercancel', up);
  $('jump').addEventListener('pointerdown', (e) => {
    state.jumpQ = true;
    e.preventDefault();
  });
}
let padA = false,
  padM = false;
export function input() {
  let x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + tx,
    y = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) + ty,
    run = !!keys.run || hypot(tx, ty) > 0.97;
  const g = [...(navigator.getGamepads?.() || [])].find(Boolean);
  if (g) {
    const z = (v) => (abs(v) > 0.18 ? v : 0);
    x += z(g.axes[0] || 0);
    y -= z(g.axes[1] || 0);
    const a = z(g.axes[2] || 0),
      b = z(g.axes[3] || 0);
    if (a || b) turn(a * 16, b * 12, 0.0028);
    if (g.buttons[0]?.pressed && !padA) state.jumpQ = true;
    padA = !!g.buttons[0]?.pressed;
    run = run || !!g.buttons[1]?.pressed;
    const m = !!g.buttons[9]?.pressed;
    if (m && !padM) showMap(true);
    padM = m;
  }
  const l = max(1, hypot(x, y));
  return { x: x / l, y: y / l, run };
}
