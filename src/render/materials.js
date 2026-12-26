// Procedural surface detail: tiles, masonry, timber, glass, copper, rock and cobbles.
import * as THREE from 'three';
import { col } from './air.js';
import { NOISE, tN } from './sky.js';

/* surface detail */
export const lampU = { value: 0 };
const BUMP = `vec3 bumpN(vec3 p,vec3 N,float h){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,N),t=cross(N,a);float D=dot(a,r);return normalize(abs(D)*N-sign(D)*(dFdx(h)*r+dFdy(h)*t));}
`;
export function enrich(m, { vs = '', vb = '', fs = '', color = '', rough = '', emis = '', uni = {} }) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tN: { value: tN }, lamp: lampU }, uni);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;' + vs)
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vWN=normal;' + vb,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vW;varying vec3 vWN;uniform float lamp;' + NOISE + BUMP + fs,
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat bH=0.,rO=roughness;vec3 eM=vec3(0.);vec3 wNo=normalize(vWN);float px=length(fwidth(vW));\n' +
          color,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rO;' + rough)
      .replace('#include <normal_fragment_maps>', 'normal=bumpN(-vViewPosition,normal,bH);')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=eM;${emis}`);
  };
  return m;
}

// kinds: 0 paint, 1 roof tile, 2 masonry, 3 wood, 4 glass, 5 copper, 6 rock, 7 basin water, 8 cobbles
export const KIND = {};
[
  ['#a8432f', '#93392c', '#b8543a', '#7f3a30', '#8e3f30', '#8e3a2d', '#5b5a60'],
  ['#b9a88b', '#a08e73', '#c4ae88', '#cbbd9f', '#c4b699'],
  ['#4a2a20', '#6d2f25', '#2f3b35', '#8c5a34', '#a87443', '#6b4430', '#3f3029', '#8f7a4d'],
  ['#34576b'],
  ['#5fae98', '#46907d', '#5f8f86', '#a9d8c6'],
  ['#a89c86', '#9c8f79', '#b3a68c', '#94866f', '#b89c62'],
  ['#58a7b5'],
  ['#cdb692', '#c7ad88', '#c9b48f', '#b79c77'],
].forEach((a, i) => a.forEach((c) => (KIND[c] = i + 1)));
export const staticMat = () =>
  enrich(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.86 }), {
    vs: 'attribute float kind;varying float vK;',
    vb: 'vK=kind;',
    fs: 'varying float vK;',
    color: `
 float K=floor(vK+.0005),R=fract(vK+.0005);vec3 q=vW;vec2 bx=abs(wNo.x)>abs(wNo.z)?q.zy:q.xy;if(abs(wNo.y)>.75)bx=q.xz;
 float near=1.-smoothstep(.05,.22,px),mid=1.-smoothstep(.25,1.1,px),gr=fb(bx*.45+R*40.),up=smoothstep(.25,.8,wNo.y);
 vec3 c=diffuseColor.rgb;
 if(K==1.){vec3 t=normalize(cross(vec3(0.,1.,0.),wNo)+vec3(1e-4,0.,0.)),b=cross(wNo,t);float v=dot(q,b)/.42,r=floor(v),u=dot(q,t)/.34+.5*mod(r,2.);vec2 f=vec2(fract(u),fract(v));float id=hs(vec2(floor(u),r)+R*200.);
  c*=mix(1.,(.72+.56*id)*(1.-.45*smoothstep(.8,1.,f.y))*(1.-.3*smoothstep(.38,.5,abs(f.x-.5))),mid);c*=.84+.36*R;c=mix(c,vec3(.13,.14,.06),smoothstep(.55,.8,gr)*.5);bH=near*(.05*(1.-f.y)+.03*(1.-pow(abs(f.x-.5)*2.,3.)));rO=.72;}
 else if(K==2.){float v=bx.y/.55,r=floor(v),u=bx.x/1.05+.5*mod(r,2.)+hs(vec2(r,3.))*.3;vec2 f=abs(vec2(fract(u),fract(v))-.5);float m=smoothstep(.44,.49,max(f.x*1.02,f.y)),id=hs(vec2(floor(u),r)+9.);
  c*=mix(1.,(.8+.36*id)*(1.-.42*m),mid)*(.72+.5*gr);c=mix(c,vec3(.12,.13,.07),up*smoothstep(.45,.75,gr)*.35);bH=near*(-.05*m+.035*fb(bx*5.));}
 else if(K==3.){float g=tn(vec2(bx.x*13.+R*90.,bx.y*1.3))*.6+tn(bx*22.)*.4;c*=mix(1.,.68+.62*g,near)*(.8+.4*R);bH=near*g*.02;rO=.8;}
 else if(K==4.||K==7.){rO=.1;c*=.45;}
 else if(K==5.){float s=tn(vec2(bx.x*2.2+R*50.,q.y*.22)),g=fb(bx*1.4);c=mix(c*.55,c*1.3,smoothstep(.2,.8,s*.55+g*.45));c=mix(c,vec3(.13,.075,.04),smoothstep(.62,.85,g)*.45);bH=near*g*.03;rO=.52;}
 else if(K==6.){float s=fb(vec2(bx.x*.32,q.y*.9)),d=fb(bx*1.7+5.),k=smoothstep(.03,.0,abs(tn(vec2(bx.x*.55,q.y*.14)+30.)-.5));c*=(.55+.75*s)*(.72+.56*d)*(1.-.2*k);c=mix(c,vec3(.33,.2,.1),smoothstep(.55,.8,fb(bx*.2+60.))*.35);c=mix(c,vec3(.10,.13,.045),clamp(up*.8+smoothstep(.6,.85,fb(bx*.35+80.))*.45,0.,.85));bH=mid*(d*.22+s*.3-k*.05)+near*tn(bx*9.)*.03;rO=.95;}
 else if(K==8.){vec2 g=vec2(q.x,q.z)/.42;g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float m=smoothstep(.36,.5,length(f*vec2(1.,1.05))*.62+max(f.x,f.y)*.42),id=hs(g);c*=mix(.86,(.7+.5*id)*(1.-.5*m),mid)*(.75+.45*fb(q.xz*.16));bH=near*.018*(1.-m);rO=.8;}
 else{c*=mix(1.,.88+.24*fb(bx*2.6),mid)*(.93+.14*R);c*=1.-.22*smoothstep(.45,.8,tn(vec2(bx.x*1.7,q.y*.16)));bH=near*tn(bx*11.)*.008;}
 float wet=wB.y*(K==4.?0.:1.);c*=1.-.38*wet;float pud=wet*up*(K==8.?smoothstep(.42,.6,fb(q.xz*.22+11.)):.25);rO=mix(rO,.22,wet*.6);bH*=1.-pud;
 {vec3 V=normalize(q-cameraPosition),N=dot(V,wNo)>0.?-wNo:wNo;float fr=.04+.96*pow(1.-max(dot(-V,N),0.),5.);vec3 rf=reflect(V,N);
  if(K==4.||K==7.){eM+=skyLite(rf)*(fr+.16)*.8;if(K==4.)eM+=vec3(1.,.5,.16)*lamp*step(.42,R)*(.5+.9*R);}else eM+=skyLite(rf)*fr*(pud*.9+wet*.12);}
 diffuseColor.rgb=c;`,
  });
export const dynMat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.68, ...o });
