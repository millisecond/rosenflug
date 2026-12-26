// River, moat and pond.
import * as THREE from 'three';
import { PI } from '../core/math.js';
import { POND, RIVER_Y, SCH, riverX } from './terrain.js';
import { AIR, wuni } from '../render/air.js';
import { scene } from '../render/renderer.js';
import { NOISE, sky, tN } from '../render/sky.js';

/* water: rippled, reflecting the sky, pocked by rain */
{
  const wm = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { ...wuni(), tN: { value: tN }, sunK: sky.material.uniforms.sunK },
    vertexShader:
      'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform vec3 fogColor;uniform float sunK;${AIR}${NOISE}
 float hgt(vec2 p){float t=wA.w;return tn(p*.55+vec2(t*.35,t*.5))*.5+tn(p*1.5-vec2(t*.6,-t*.3))*.27+tn(p*3.7+vec2(t*.8,t))*.13;}
 vec2 rip(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float h=wh(i),t=fract(wA.w*1.1+h),r=length(f);float k=sin((r-t*.48)*46.)*smoothstep(.09,0.,abs(r-t*.48))*(1.-t);return f/max(r,.01)*k*step(h,.75);}
 void main(){vec3 r=w-cameraPosition,V=normalize(r);float L=length(r),e=.12,k=.55/(1.+L*.012);float h=hgt(w.xz);vec2 g=vec2(hgt(w.xz+vec2(e,0.))-h,hgt(w.xz+vec2(0.,e))-h)/e*k*.42;
  if(L<70.)g+=(rip(w.xz*.9)+rip(w.xz*1.35+5.3))*wB.z*.35*(1.-L/70.);
  vec3 N=normalize(vec3(-g.x,1.,-g.y)),R=reflect(V,N);R.y=abs(R.y);float fr=.03+.97*pow(1.-max(dot(-V,N),0.),5.);
  vec3 c=mix(vec3(.018,.075,.075),vec3(.05,.13,.10),h)*(.5+.8*fogColor.g);c=mix(c,skyLite(R),clamp(fr*1.1+.10,0.,1.));
  c+=wS*pow(max(dot(R,SUND),0.),420.)*9.*sunK;c*=cloudShade(w.xz);
  gl_FragColor=vec4(mix(c,fogTint(V),fogAmt(r,cameraPosition.y)),.94);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
 }`,
  });
  const p = new THREE.Mesh(new THREE.CircleGeometry(POND.r + 1, 40).rotateX(-PI / 2), wm);
  p.position.set(POND.x, POND.y, POND.z);
  const q = (a) => a.map((b) => new THREE.Vector2(...b)),
    s = new THREE.Shape(
      q([
        [-52, -52],
        [52, -52],
        [52, 52],
        [-52, 52],
      ]),
    );
  s.holes.push(
    new THREE.Path(
      q([
        [-38, -38],
        [-38, 38],
        [38, 38],
        [38, -38],
      ]),
    ),
  );
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-PI / 2), wm);
  m.position.set(SCH.x, RIVER_Y, SCH.z);
  const v = [],
    ix = [];
  for (let i = 0; i <= 100; i++) {
    const z = 215 - i * 11,
      x = riverX(z);
    v.push(x - 13, RIVER_Y, z, x + 13, RIVER_Y, z);
    if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const r = new THREE.Mesh(g, wm);
  r.receiveShadow = m.receiveShadow = p.receiveShadow = true;
  scene.add(p, m, r);
}
