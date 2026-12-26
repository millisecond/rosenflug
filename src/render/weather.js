// Weather presets, transitions, rain and wind-blown leaves.
import * as THREE from 'three';
import { $, clamp, exp, lerp, max } from '../core/math.js';
import { state } from '../core/state.js';
import { lite, still } from '../core/env.js';
import { AIR, FOGC, WA, WB, WS, WZ, col, wuni } from './air.js';
import { cam, hemi, scene, sun } from './renderer.js';
import { sky } from './sky.js';
import { lampU } from './materials.js';

/* weather */
const WX = [
  {
    n: 'Golden haze',
    d: 0.00142,
    mist: 0.0008,
    glow: 1,
    cov: 0.42,
    shade: 0.38,
    sun: 2.5,
    hemi: 0.78,
    wet: 0,
    rain: 0,
    leaf: 0.25,
    dark: 0,
    lamp: 0.03,
    hor: '#c3cfca',
    zen: '#2f74a6',
    sc: '#ffdcb4',
  },
  {
    n: 'Valley fog',
    d: 0.0016,
    mist: 0.022,
    glow: 1.2,
    cov: 0.3,
    shade: 0.1,
    sun: 2.2,
    hemi: 0.85,
    wet: 0.25,
    rain: 0,
    leaf: 0.1,
    dark: 0,
    lamp: 0.8,
    hor: '#cdd0ca',
    zen: '#5f97b8',
    sc: '#ffdfba',
  },
  {
    n: 'Blustery',
    d: 0.0018,
    mist: 0.0015,
    glow: 0.6,
    cov: 0.62,
    shade: 0.55,
    sun: 2.3,
    hemi: 0.78,
    wet: 0,
    rain: 0,
    leaf: 1,
    dark: 0.3,
    lamp: 0.1,
    hor: '#b4c0c4',
    zen: '#3f6f92',
    sc: '#ffe4c6',
  },
  {
    n: 'Autumn rain',
    d: 0.0027,
    mist: 0.005,
    glow: 0.12,
    cov: 0.95,
    shade: 0.12,
    sun: 0.45,
    hemi: 1,
    wet: 1,
    rain: 0.7,
    leaf: 0.3,
    dark: 0.75,
    lamp: 1,
    hor: '#8f9ca1',
    zen: '#5b6b76',
    sc: '#d8d0c4',
  },
  {
    n: 'Thunderstorm',
    d: 0.0031,
    mist: 0.004,
    glow: 0.05,
    cov: 1.02,
    shade: 0.2,
    sun: 0.22,
    hemi: 0.8,
    wet: 1,
    rain: 1,
    leaf: 0.7,
    dark: 1,
    lamp: 1.5,
    hor: '#5f6d78',
    zen: '#333f4c',
    sc: '#b9c2cc',
    storm: 1,
  },
];
for (const w of WX) for (const k of ['hor', 'zen', 'sc']) w[k] = col(w[k]);
export const wx = { ...WX[0], hor: WX[0].hor.clone(), zen: WX[0].zen.clone(), sc: WX[0].sc.clone() };
export let wi = 0,
  wt = 70,
  flash = 0,
  bolt = 8,
  drift = 0;
export function setWeather(i, hold = 70) {
  wi = (i + WX.length) % WX.length;
  wt = hold;
  $('wxbtn').textContent = WX[wi].n;
}
$('wxbtn').onclick = () => {
  setWeather(wi + 1, 150);
  $('view').focus();
};

/* rain and wind-blown leaves live in a box that wraps round the camera */
const wrapBox = (n, size, frag, vert, uni) => {
  const g = new THREE.BufferGeometry(),
    b = new Float32Array(n * 16),
    c = new Float32Array(n * 8),
    ix = [];
  for (let i = 0; i < n; i++) {
    const r = [0, 0, 0, 0].map(Math.random);
    for (let k = 0; k < 4; k++) {
      b.set(r, (i * 4 + k) * 4);
      c.set([k % 2 ? 1 : -1, k > 1 ? 1 : -1], (i * 4 + k) * 2);
    }
    ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  }
  g.setAttribute('bs', new THREE.BufferAttribute(b, 4));
  g.setAttribute('cn', new THREE.BufferAttribute(c, 2));
  g.setIndex(ix);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        ...wuni(),
        off: { value: new THREE.Vector3() },
        amt: { value: 0 },
        vel: { value: new THREE.Vector3() },
        ...uni,
      },
      vertexShader: `attribute vec4 bs;attribute vec2 cn;uniform vec3 off,vel;uniform float amt;uniform vec4 wA;varying vec2 u;varying vec3 r;varying float s;void main(){u=cn;s=bs.w;const float B=${size.toFixed(1)};vec3 c=mod(bs.xyz*B+off-cameraPosition,B)-B*.5;r=c;${vert}gl_Position=projectionMatrix*viewMatrix*vec4(r+cameraPosition,1.);if(s>amt)gl_Position=vec4(2.,2.,2.,1.);}`,
      fragmentShader: `uniform vec3 fogColor;varying vec2 u;varying vec3 r;varying float s;${AIR}void main(){${frag}
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 5;
  scene.add(m);
  return m;
};
const rainM = wrapBox(
  lite ? 3500 : 11000,
  46,
  'float a=(1.-abs(u.x))*(1.-u.y*u.y)*smoothstep(23.,12.,length(r))*smoothstep(.6,2.5,length(r));gl_FragColor=vec4(fogColor*1.7+.05,a*.42);',
  'vec3 st=vel*.02;st*=min(1.,1.5/length(st));vec3 sd=normalize(cross(st,r)+1e-4);r+=st*cn.y+sd*cn.x*max(.008,length(r)*.0011);',
  {},
);
const windM = wrapBox(
  lite ? 250 : 700,
  60,
  'if(abs(u.x)>1.-u.y*u.y)discard;vec3 c=mix(vec3(.5,.13,.02),vec3(.75,.42,.05),fract(s*37.));gl_FragColor=vec4(mix(c*(.35+fogColor),fogTint(normalize(r)),fogAmt(r,cameraPosition.y)),smoothstep(30.,20.,length(r))*smoothstep(2.,5.,length(r)));',
  'float A=wA.w*(2.+s*4.)+s*90.;vec3 ax=normalize(vec3(sin(A),cos(A*.7),cos(A))),ay=normalize(cross(ax,vec3(.3,sin(A*1.3),.7)));r+=vec3(sin(A*.6),sin(A*.4),cos(A*.5))*.7+(ax*cn.x*.6+ay*cn.y)*.17;',
  {},
);
const camV = new THREE.Vector3(),
  camP = new THREE.Vector3(),
  wv = new THREE.Vector3();
export function weather(dt) {
  const t = WX[wi],
    k = 1 - exp(-dt / 3.2);
  if (state.playing && !state.mapOpen && (wt -= dt) < 0) setWeather(wi + 1);
  for (const q in t)
    if (typeof t[q] === 'number')
      wx[q] = lerp(wx[q] || 0, t[q], q === 'wet' ? 1 - exp(-dt / (t.wet > wx.wet ? 5 : 14)) : k);
  wx.hor.lerp(t.hor, k);
  wx.zen.lerp(t.zen, k);
  wx.sc.lerp(t.sc, k);
  if (!still && t.storm && wx.dark > 0.85 && (bolt -= dt) < 0) {
    bolt = 9 + Math.random() * 9;
    flash = 1;
  }
  flash = max(0, flash - dt * 1.6);
  const fl = flash * flash;
  drift += dt * (2.2 + wx.leaf * 5 + wx.rain * 3);
  Object.assign(WA, { x: wx.d, y: wx.mist, z: wx.glow, w: still ? 0 : state.T });
  Object.assign(WB, { x: wx.shade, y: wx.wet, z: wx.rain, w: still ? 0 : drift });
  FOGC.copy(wx.hor).multiplyScalar(1 + fl * 0.7);
  WZ.copy(wx.zen).multiplyScalar(1 + fl * 1.1);
  WS.copy(wx.sc);
  sun.color.copy(wx.sc);
  sun.intensity = wx.sun;
  hemi.intensity = wx.hemi * (1 + fl * 0.9);
  lampU.value = wx.lamp * 0.9;
  const U = sky.material.uniforms;
  U.cov.value = wx.cov;
  U.dark.value = wx.dark;
  U.sunK.value = clamp(wx.glow * (1 - wx.dark), 0, 1);
  if (dt > 0) {
    wv.copy(cam.position).sub(camP).divideScalar(dt);
    if (wv.length() > 60) wv.set(0, 0, 0);
    camV.lerp(wv, 1 - exp(-dt * 6));
  }
  camP.copy(cam.position);
  const R = rainM.material.uniforms,
    L = windM.material.uniforms;
  R.amt.value = wx.rain > 0.03 ? wx.rain : 0;
  L.amt.value = still ? 0 : wx.leaf;
  rainM.visible = R.amt.value > 0;
  windM.visible = L.amt.value > 0.02;
  wv.set(5 + wx.leaf * 5, -25, 3);
  R.vel.value.copy(wv).sub(camV);
  const o = R.off.value.addScaledVector(wv, still ? dt * 0.4 : dt);
  for (const a of ['x', 'y', 'z']) o[a] = ((o[a] % 46) + 46) % 46;
  const l = L.off.value;
  l.x = (l.x + dt * (2 + wx.leaf * 9)) % 60;
  l.y = (l.y - dt * 1.6 + 60) % 60;
  l.z = (l.z + dt * (1 + wx.leaf * 4)) % 60;
}
