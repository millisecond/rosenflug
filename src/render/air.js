// Shared weather uniforms and the fog that replaces the built-in three.js fog.
import * as THREE from 'three';

export const col = (h) => new THREE.Color(h).convertSRGBToLinear();
export const SUN = new THREE.Vector3(-0.34, 0.44, -0.83).normalize();
export const WA = { x: 0.0019, y: 0, z: 1, w: 0 },
  WB = { x: 0, y: 0, z: 0, w: 0 },
  WC = { x: 0, y: 0, z: 0 },
  WS = col('#ffc98a'),
  WZ = col('#4f8fb0'),
  FOGC = col('#cfd8cf');
export const wuni = () => ({
  wA: { value: WA },
  wB: { value: WB },
  wC: { value: WC },
  wS: { value: WS },
  wZ: { value: WZ },
  fogColor: { value: FOGC },
});
const f3 = (v) => `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`;

// wA: haze density, ground mist, sun glow, time.  wB: cloud shade, wetness, rain, wind drift
export const AIR = `uniform vec3 wC;uniform vec4 wA;uniform vec4 wB;uniform vec3 wS;uniform vec3 wZ;
float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
const vec3 SUND=${f3(SUN)};
vec3 fogTint(vec3 d){float s=max(dot(d,SUND),0.);return fogColor+wS*(pow(s,5.)*.32+pow(s,28.)*.45)*wA.z;}
vec3 skyLite(vec3 d){return mix(fogTint(d),wZ,1.-exp(-max(d.y,0.)*2.6));}
float fogAmt(vec3 r,float cy){float L=length(r),a=wA.x*L,y0=exp(-(cy-5.)/15.),y1=exp(-(cy+r.y-5.)/15.);
 float m=abs(r.y)<.5?y0:15.*(y0-y1)/r.y;vec2 q=(wC.xz+r.xz)*.014+wB.w*.02;
 return 1.-exp(-a*a-wA.y*L*min(m,2.)*(.65+.7*wn(q)));}
float cloudShade(vec2 p){return 1.-wB.x*smoothstep(.42,.72,wn(p*.0062+wB.w*.012)*.7+wn(p*.017+wB.w*.02)*.3);}
`;
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogV;\nuniform vec4 wA;uniform vec4 wB;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFogV;\n' + AIR + '#endif';
THREE.ShaderChunk.fog_fragment =
  '#ifdef USE_FOG\n{vec3 fr=(vec4(vFogV,0.)*viewMatrix).xyz;gl_FragColor.rgb*=cloudShade(wC.xz+fr.xz);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogTint(normalize(fr)),fogAmt(fr,wC.y));}\n#endif';
for (const n of ['basic', 'lambert', 'phong', 'standard', 'physical'])
  Object.assign(THREE.ShaderLib[n].uniforms, {
    wA: { value: WA },
    wB: { value: WB },
    wC: { value: WC },
    wS: { value: WS },
    wZ: { value: WZ },
  });
