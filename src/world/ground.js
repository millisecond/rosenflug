// Ground mask, terrain material and mesh.
import * as THREE from 'three';
import { atan2, hash, hypot, noise, smooth } from '../core/math.js';
import { lite } from '../core/env.js';
import { CELL, EXT, H, HALF, HER, N, POND, SCH, riverX, terrain } from './terrain.js';
import { scene } from '../render/renderer.js';
import { enrich } from '../render/materials.js';
import { cc, grid } from './builder.js';
import { streets } from './buildings.js';
import { treeList } from './trees.js';

export const maskT = (() => {
  const n = lite ? 1024 : 2048,
    cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const g = cv.getContext('2d'),
    k = n / 1200;
  g.fillStyle = '#000';
  g.fillRect(0, 0, n, n);
  g.setTransform(k, 0, 0, k, n / 2, n / 2);
  g.globalCompositeOperation = 'lighter';
  for (const t of treeList) {
    const r = 5.5 * t[3],
      q = g.createRadialGradient(t[0], t[2], 0, t[0], t[2], r);
    q.addColorStop(0, 'rgba(0,190,0,1)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(t[0] - r, t[2] - r, r * 2, r * 2);
  }
  g.fillStyle = g.strokeStyle = '#f00';
  g.lineCap = 'round';
  g.lineWidth = 8.6;
  for (const s of streets) {
    g.beginPath();
    s.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](x, z));
    g.stroke();
  }
  g.fillRect(-30, -24, 60, 48);
  const seen = new Set();
  for (const l of grid.values())
    for (const c of l) {
      if (c.soft || seen.has(c)) continue;
      seen.add(c);
      if (c.y0 > terrain(c.x, c.z) + 1.5) continue;
      g.save();
      g.translate(c.x, c.z);
      if (c.r !== undefined) {
        g.beginPath();
        g.arc(0, 0, c.r + 0.5, 0, 7);
        g.fill();
      } else {
        g.rotate(-atan2(c.s, c.c));
        g.fillRect(-c.hw - 0.5, -c.hd - 0.5, c.hw * 2 + 1, c.hd * 2 + 1);
      }
      g.restore();
    }
  g.fillRect(SCH.x - 54, SCH.z - 54, 108, 108);
  g.beginPath();
  g.arc(POND.x, POND.z, POND.r + 3.4, 0, 7);
  g.fill();
  g.lineWidth = 27;
  g.beginPath();
  for (let z = -600; z <= 222; z += 8) g.lineTo(riverX(z), z);
  g.stroke();
  const t = new THREE.CanvasTexture(cv);
  t.flipY = false;
  t.anisotropy = 4;
  return t;
})();
const terrainMat = () =>
  enrich(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }), {
    fs: 'uniform sampler2D tM;',
    uni: { tM: { value: maskT } },
    color: `
 vec2 q=vW.xz;vec4 M=texture2D(tM,(q+600.)/1200.);float near=1.-smoothstep(.06,.4,px),mid=1.-smoothstep(.4,2.5,px);
 float a=fb(q*.055),b=fb(q*.6+9.),d=tn(q*5.)*.6+tn(q*11.)*.4,sl=smoothstep(.86,.66,wNo.y+(b-.5)*.12);vec3 c=diffuseColor.rgb;
 c*=(.52+.62*a)*mix(1.,.72+.56*b,mid)*mix(1.,.62+.76*d,near);c=mix(c,c*vec3(1.18,1.02,.72),smoothstep(.5,.72,fb(q*.021+40.))*.6);
 vec3 lt=mix(vec3(.30,.10,.025),vec3(.50,.25,.045),d*.6+b*.4)*(.6+.6*b);c=mix(c,lt,clamp(M.g*1.25*(.5+b),0.,.9));
 c=mix(c,vec3(.17,.125,.08)*(.6+.8*b),max(sl*.85,smoothstep(.25,.75,M.r+(b-.5)*.5)*.8));
 bH=mid*b*.35+near*d*.07;c*=1.-.34*wB.y;rO=mix(.97,.6,wB.y);
 {vec3 V=normalize(vW-cameraPosition);float fr=pow(1.-max(dot(-V,wNo),0.),5.);eM+=skyLite(reflect(V,wNo))*fr*wB.y*.12*smoothstep(.5,.65,a);}
 diffuseColor.rgb=c;`,
  });

/* terrain mesh */
export let TC;
{
  const pos = new Float32Array((N + 1) * (N + 1) * 3),
    c = new Float32Array(pos.length),
    idx = new Uint32Array(N * N * 6),
    A = ['#839a48', '#8b9a46', '#c08a3e', '#a6603a', '#9a8b6c', '#7d9147'].map(cc),
    t = new THREE.Color();
  for (let j = 0, k = 0; j <= N; j++)
    for (let i = 0; i <= N; i++, k++) {
      const x = i * CELL - HALF,
        z = j * CELL - HALF,
        h = H[k],
        d = hypot(x, z),
        n = noise(x / 38 + 9, z / 38);
      pos.set([x, h, z], k * 3);
      t.copy(A[5]).lerp(A[1], n);
      if (d > 215) t.lerp(A[2], smooth(0.45, 0.8, noise(x / 90, z / 90 + 4)) * 0.8);
      t.lerp(A[3], smooth(22, 60, h) * 0.75);
      if (hypot(x - HER.x, z - HER.z) < 27 || hypot(x - EXT.x, z - EXT.z) < 24) t.lerp(A[4], 0.6);
      if (h < 3 || (h < 21 && hypot(x - POND.x, z - POND.z) < POND.r)) t.copy(A[4]);
      const v = 0.93 + hash(i, j) * 0.12;
      c.set([t.r * v, t.g * v, t.b * v], k * 3);
    }
  for (let j = 0, k = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i,
        b = a + 1,
        d = a + N + 1,
        e = d + 1;
      idx.set([a, d, b, b, d, e], k);
      k += 6;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, terrainMat());
  m.receiveShadow = true;
  scene.add(m);
  TC = c;
}
