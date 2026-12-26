// Wind, rain and short effects. No music.
import { floor, hypot, min } from './core/math.js';
import { state } from './core/state.js';
import { p } from './game/player.js';
import { wx } from './render/weather.js';

/* sound: wind, rain and short effects, no music */
export let ac, master, windG, windF, rainG;
export function audio() {
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = 0.5;
    master.connect(ac.destination);
    const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource();
    s.buffer = b;
    s.loop = true;
    windF = ac.createBiquadFilter();
    windF.type = 'bandpass';
    windF.Q.value = 0.6;
    windG = ac.createGain();
    windG.gain.value = 0;
    s.connect(windF).connect(windG).connect(master);
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;
    rainG = ac.createGain();
    rainG.gain.value = 0;
    s.connect(hp).connect(rainG).connect(master);
    s.start();
  } catch (e) {
    ac = null;
  }
}
export function note(f, t = 0, v = 0.14, l = 1.6) {
  if (!ac) return;
  const o = ac.createOscillator(),
    o2 = ac.createOscillator(),
    g = ac.createGain(),
    g2 = ac.createGain(),
    n = ac.currentTime + t;
  o.frequency.value = f;
  o2.frequency.value = f * 4.02;
  g2.gain.value = 0.16;
  g.gain.setValueAtTime(0, n);
  g.gain.linearRampToValueAtTime(v, n + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0004, n + l);
  o.connect(g);
  o2.connect(g2).connect(g);
  g.connect(master);
  o.start(n);
  o2.start(n);
  o.stop(n + l);
  o2.stop(n + l);
}
export const chime = (a, s = 0.08) => a.forEach((f, i) => note(f, i * s, 0.2)),
  any = (a) => a[floor(Math.random() * a.length)];
export const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
export function sound(dt) {
  if (!ac) return;
  const v = hypot(p.vx, p.vy, p.vz),
    q = p.st === 'ground' ? 0.02 : 0.03 + v * 0.011;
  windG.gain.setTargetAtTime(min(0.5, q), ac.currentTime, 0.15);
  windF.frequency.setTargetAtTime(260 + v * 34, ac.currentTime, 0.2);
  rainG.gain.setTargetAtTime(wx.rain * 0.16, ac.currentTime, 0.4);
}
