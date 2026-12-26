// Renderer, scene, camera and lights.
import * as THREE from 'three';
import { $, max, min, sqrt } from '../core/math.js';
import { state } from '../core/state.js';
import { lite } from '../core/env.js';
import { FOGC, col } from './air.js';

/* three */
export const renderer = new THREE.WebGLRenderer({
  canvas: $('view'),
  antialias: false,
  powerPreference: 'high-performance',
});
export const gl2 = renderer.capabilities.isWebGL2 && !!renderer.getContext().getExtension('EXT_color_buffer_float');
state.dpr = min(devicePixelRatio, lite ? 1.25 : 1.75, max(1, sqrt(2.5e6 / (innerWidth * innerHeight))));
renderer.setPixelRatio(state.dpr);
if (!gl2) {
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(62, 1, 0.3, 2400);
scene.fog = new THREE.Fog(0, 1, 2);
scene.fog.color = FOGC;
export const hemi = new THREE.HemisphereLight(col('#bcd6e6'), col('#8a6a45'), 0.8);
scene.add(hemi);
export const sun = new THREE.DirectionalLight(col('#ffd49a'), 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(lite ? 2048 : 4096, lite ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 900 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.3;
scene.add(sun, sun.target);
