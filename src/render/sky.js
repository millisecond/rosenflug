// Noise texture, sky dome and clouds.
import * as THREE from 'three';
import { AIR, wuni } from './air.js';
import { scene } from './renderer.js';

/* one small noise texture feeds all the surface detail */
export const tN = (() => {
  const n = 256,
    d = new Uint8Array(n * n * 4);
  let s = 99;
  for (let i = 0; i < d.length; i++) {
    s = (s * 16807) % 2147483647;
    d[i] = (s >> 8) & 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();
export const NOISE = `uniform sampler2D tN;
float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tN,(i+f+.5)/256.).r;}
float hs(vec2 p){return texture2D(tN,(floor(p)+.5)/256.).g;}
float fb(vec2 p){return tn(p)*.5+tn(p*2.03+7.)*.25+tn(p*4.1+3.)*.15+tn(p*8.3)*.1;}
`;
export const sky = new THREE.Mesh(
  new THREE.SphereGeometry(2100, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { ...wuni(), tN: { value: tN }, cov: { value: 0.4 }, dark: { value: 0 }, sunK: { value: 1 } },
    vertexShader:
      'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 fogColor;uniform float cov,dark,sunK;${AIR}${NOISE}
  void main(){vec3 n=normalize(d);float h=max(n.y,0.),s=max(dot(n,SUND),0.);vec3 c=skyLite(n);
   c+=wS*(pow(s,900.)*9.+smoothstep(.99962,.99978,s)*26.+pow(s,60.)*.35)*sunK;
   if(n.y>.01){vec2 q=n.xz/(n.y+.16)*1.5+cameraPosition.xz*.0009+wB.w*.012;q+=tn(q*1.7)*.35;
    float f=fb(q*1.15),g=fb(q*1.15+SUND.xz*.22),lo=1.-cov,a=smoothstep(lo-.06,lo+.2,f+.12);
    float lit=clamp(.55+(f-g)*3.2-(f-lo)*.7,0.,1.);
    vec3 cl=mix(mix(fogColor*.5,fogColor*.24,dark),mix(fogColor*1.15+wS*.38*sunK,fogColor*.72,dark),lit);
    cl+=wS*pow(s,9.)*(1.-a*.7)*1.3*sunK;
    float w=fb(vec2(q.x*.5,q.y*2.2)+20.);c=mix(c,fogColor*1.2+wS*.2,smoothstep(.5,.85,w)*.35*(1.-dark));
    c=mix(c,cl,a*smoothstep(.02,.22,n.y)*.96);}
   float haze=exp(-h*mix(13.,3.2,clamp(wA.x*220.-.35,0.,1.)));
   haze=max(haze,1.-exp(-wA.y*15.*exp(-(cameraPosition.y-5.)/15.)/max(h,.004)));
   gl_FragColor=vec4(mix(c,fogTint(n),n.y<0.?1.:haze),1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
  }`,
  }),
);
sky.frustumCulled = false;
sky.renderOrder = -1;
scene.add(sky);
