// Grass tufts that follow the camera.
import * as THREE from 'three';
import { cos, hash, min, sin, sqrt } from '../core/math.js';
import { lite } from '../core/env.js';
import { CELL, H, HALF, N } from './terrain.js';
import { gl2, scene } from '../render/renderer.js';
import { TC, maskT } from './ground.js';

/* grass: a patch of tufts that follows the player, planted on the height map */
export const grass = gl2
  ? (() => {
      const n = N + 1,
        ht = new THREE.DataTexture(H, n, n, THREE.RedFormat, THREE.FloatType);
      ht.needsUpdate = true;
      const cd = new Uint8Array(n * n * 4);
      for (let i = 0; i < n * n; i++) {
        for (let k = 0; k < 3; k++) cd[i * 4 + k] = min(255, sqrt(TC[i * 3 + k]) * 255);
        cd[i * 4 + 3] = 255;
      }
      const ct = new THREE.DataTexture(cd, n, n, THREE.RGBAFormat);
      ct.magFilter = ct.minFilter = THREE.LinearFilter;
      ct.needsUpdate = true;
      const count = lite ? 14000 : 62000,
        g = new THREE.InstancedBufferGeometry(),
        po = [],
        no = [],
        tip = [];
      for (let b = 0; b < 5; b++) {
        const a = b * 1.26,
          x = cos(a) * 0.16 * (b % 3),
          z = sin(a) * 0.16 * ((b % 2) + 0.5),
          h = 0.42 + hash(b, 2) * 0.36,
          w = 0.045,
          l = 0.22;
        po.push(
          x - cos(a) * w,
          0,
          z - sin(a) * w,
          x + cos(a) * w,
          0,
          z + sin(a) * w,
          x + sin(a) * l,
          h,
          z - cos(a) * l,
        );
        tip.push(0, 0, 1);
        for (let k = 0; k < 3; k++) no.push(0, 1, 0);
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(po, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3));
      g.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1));
      const o = new Float32Array(count * 4);
      for (let i = 0; i < o.length; i++) o[i] = Math.random();
      g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4));
      g.instanceCount = count;
      const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, color: 0xffffff }),
        pu = { value: new THREE.Vector2() };
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { tH: { value: ht }, tC: { value: ct }, tM: { value: maskT }, pp: pu });
        s.vertexShader = s.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
    attribute vec4 o;attribute float tip;uniform sampler2D tH,tC,tM;uniform vec2 pp;varying vec3 gc;
    float hh(vec2 p){vec2 f=(p+${HALF}.)/${CELL.toFixed(1)},i=floor(f);f-=i;float a=texture2D(tH,(i+.5)/${n}.).r,b=texture2D(tH,(i+vec2(1.5,.5))/${n}.).r,c=texture2D(tH,(i+vec2(.5,1.5))/${n}.).r,d=texture2D(tH,(i+1.5)/${n}.).r;return f.x+f.y<=1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}`,
          )
          .replace(
            '#include <begin_vertex>',
            `const float RG=${lite ? '70.' : '120.'};vec2 c=mod(o.xy*RG-pp,RG)-RG*.5+pp;vec4 M=texture2D(tM,(c+600.)/1200.);float y=hh(c),D=length(c-pp);
    float sc=(.55+o.z*.95)*(1.-smoothstep(RG*.3,RG*.5,D))*step(M.r,.2)*(1.-M.g*.55);float A=o.w*6.28,cs=cos(A),sn=sin(A);vec3 q=position*vec3(1.+D*.02,1.,1.+D*.02)*sc;q.xz=mat2(cs,sn,-sn,cs)*q.xz;
    float wv=sin(wA.w*2.1+c.x*.22+c.y*.17)+.5*sin(wA.w*3.7+c.x*.9);q.xz+=tip*sc*vec2(.10,.06)*wv*(.7+wB.z);vec3 transformed=vec3(c.x+q.x,y-.03+q.y,c.y+q.z);
    vec3 b0=texture2D(tC,((c+${HALF}.)/${CELL.toFixed(1)}+.5)/${n}.).rgb;b0*=b0;gc=b0*mix(.5,1.55,tip)*(.75+.5*o.z)*mix(vec3(1.),vec3(1.4,1.1,.55),step(.72,o.w)*tip);if(o.z>.985)gc=mix(gc,vec3(.75,.45,.5),tip);gc*=1.-.3*wB.y;`,
          );
        s.fragmentShader = s.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 gc;')
          .replace('#include <color_fragment>', 'diffuseColor.rgb=gc;')
          .replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vLightFront\s*:\s*vLightBack/g, 'vLightFront');
      };
      const q = new THREE.Mesh(g, m);
      q.frustumCulled = false;
      q.receiveShadow = true;
      scene.add(q);
      q.pp = pu.value;
      return q;
    })()
  : null;
