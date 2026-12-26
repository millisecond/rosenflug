// HDR pipeline: contact shadows, bloom, sun shafts and film curve.
import * as THREE from 'three';
import { clamp, max, smooth } from '../core/math.js';
import { lite } from '../core/env.js';
import { terrain } from '../world/terrain.js';
import { SUN, WC } from './air.js';
import { cam, gl2, renderer, scene } from './renderer.js';
import { treeLod } from '../world/trees.js';
import { grass } from '../world/grass.js';
import { wx } from './weather.js';

/* post: HDR, contact shadow, bloom, sun shafts, film curve */
export const post = gl2
  ? (() => {
      const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
        qs = new THREE.Scene(),
        qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
      qm.frustumCulled = false;
      qs.add(qm);
      const hf = {
          type: THREE.HalfFloatType,
          format: THREE.RGBAFormat,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          depthBuffer: false,
        },
        V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
      const M = (f, u, o = {}) =>
        new THREE.ShaderMaterial({
          vertexShader: V,
          fragmentShader: 'varying vec2 v;' + f,
          uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])),
          depthTest: false,
          depthWrite: false,
          ...o,
        });
      const v2 = () => new THREE.Vector2();
      let rt,
        ao,
        ao2,
        ray,
        B = [];
      const mAO = M(
        `uniform sampler2D tD;uniform mat4 inv;uniform vec2 px;uniform float pr;vec3 P(vec2 u){vec4 c=inv*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);return c.xyz/c.w;}
   void main(){vec3 p=P(v);if(-p.z>160.){gl_FragColor=vec4(1.);return;}vec3 a=P(v+vec2(px.x,0.))-p,a2=p-P(v-vec2(px.x,0.)),b=P(v+vec2(0.,px.y))-p,b2=p-P(v-vec2(0.,px.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 n=normalize(cross(a,b));
   float W=1.5+min(-p.z*.02,1.6),r=min(W*pr/-p.z,.16),A=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283,o=0.;
   for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;A+=2.4;vec3 d=P(v+vec2(cos(A)*px.x/px.y,sin(A))*r*k)-p;float l=dot(d,d);o+=max(0.,dot(d,n)-.012*-p.z*.12-.02)/(l+.12)*smoothstep(W*W,0.,l);}
   gl_FragColor=vec4(mix(clamp(1.-o*.21,0.,1.),1.,smoothstep(70.,160.,-p.z)));}`,
        { tD: null, inv: cam.projectionMatrixInverse, px: v2(), pr: 1 },
      );
      const mBl = M(
        'uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++)s+=texture2D(t,v+(vec2(i,j)+.5)*px).r;gl_FragColor=vec4(s/16.);}',
        { t: null, px: v2() },
      );
      const mDn = M(
        'uniform sampler2D t;uniform vec2 px;uniform float th;vec3 s(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(14.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-th,0.)/max(l,.001);}return c;}void main(){gl_FragColor=vec4((s(vec2(1.))+s(vec2(-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.)))*.25,1.);}',
        { t: null, px: v2(), th: 0 },
      );
      const mUp = M(
        'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;c+=texture2D(t,v+vec2(cos(a),sin(a))*px*1.4).rgb*2.+texture2D(t,v+vec2(cos(a+.785),sin(a+.785))*px*1.8).rgb;}gl_FragColor=vec4(c/16.,1.);}',
        { t: null, px: v2() },
        { blending: THREE.AdditiveBlending, transparent: true },
      );
      const mRay = M(
        'uniform sampler2D t,tD;uniform vec2 s;uniform float k;void main(){vec2 d=(s-v)/26.,u=v+d*fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));vec3 c=vec3(0.);float w=1.;for(int i=0;i<26;i++){if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.&&texture2D(tD,u).x>=.99999)c+=min(texture2D(t,u).rgb,vec3(3.))*w;u+=d;w*=.95;}gl_FragColor=vec4(c/26.*k*smoothstep(1.1,.0,length(s-v)),1.);}',
        { t: null, tD: null, s: v2(), k: 0 },
      );
      const mOut = M(
        `uniform sampler2D t,tA,tB,tR;uniform float aoK,ex;void main(){vec3 c=texture2D(t,v).rgb*mix(1.,texture2D(tA,v).r,aoK);c+=texture2D(tB,v).rgb*.09+texture2D(tR,v).rgb;c*=ex;
   c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.02);c=mix(c,c*vec3(1.03,1.,.95),l);vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=max(c,0.);
   c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031,c));gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.,1.);}`,
        { t: null, tA: null, tB: null, tR: null, aoK: 1, ex: 0.92 },
      );
      const go = (m, t) => {
          qm.material = m;
          renderer.setRenderTarget(t);
          renderer.render(qs, oc);
        },
        sp = new THREE.Vector3(),
        fw = new THREE.Vector3(),
        one = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
      one.needsUpdate = true;
      return {
        ao: !lite,
        size(w, h) {
          [rt, ao, ao2, ray, ...B].forEach((x) => x?.dispose());
          rt?.depthTexture?.dispose();
          w = max(2, w | 0);
          h = max(2, h | 0);
          const T = (k, o = hf) => new THREE.WebGLRenderTarget(max(1, (w / k) | 0), max(1, (h / k) | 0), o);
          rt = new THREE.WebGLMultisampleRenderTarget(w, h, { ...hf, depthBuffer: true, stencilBuffer: false });
          rt.samples = lite ? 2 : 4;
          rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
          const by = { ...hf, type: THREE.UnsignedByteType };
          ao = T(2, by);
          ao2 = T(2, by);
          ray = T(4);
          B = [2, 4, 8, 16, 32].map((k) => T(k));
        },
        render() {
          const auto = renderer.autoClear;
          renderer.setRenderTarget(rt);
          renderer.render(scene, cam);
          renderer.shadowMap.autoUpdate = false;
          renderer.autoClear = false;
          const U = mOut.uniforms;
          if (this.ao) {
            const u = mAO.uniforms;
            u.tD.value = rt.depthTexture;
            u.px.value.set(1 / ao.width, 1 / ao.height);
            u.pr.value = cam.projectionMatrix.elements[5] * 0.5;
            go(mAO, ao);
            mBl.uniforms.t.value = ao.texture;
            mBl.uniforms.px.value.set(1 / ao.width, 1 / ao.height);
            go(mBl, ao2);
          }
          B.forEach((b, i) => {
            const s = i ? B[i - 1] : rt,
              u = mDn.uniforms;
            u.t.value = s.texture;
            u.px.value.set(1 / s.width, 1 / s.height);
            u.th.value = i ? 0 : 1.05;
            go(mDn, b);
          });
          for (let i = B.length - 1; i; i--) {
            mUp.uniforms.t.value = B[i].texture;
            mUp.uniforms.px.value.set(1 / B[i].width, 1 / B[i].height);
            go(mUp, B[i - 1]);
          }
          cam.getWorldDirection(fw);
          const f = fw.dot(SUN),
            u = mRay.uniforms;
          sp.copy(cam.position).addScaledVector(SUN, 1000).project(cam);
          u.k.value = f > 0 ? 0.3 * wx.glow * (1 - wx.dark) * smooth(0.1, 0.55, f) : 0;
          u.s.value.set(sp.x / 2 + 0.5, sp.y / 2 + 0.5);
          u.t.value = rt.texture;
          u.tD.value = rt.depthTexture;
          go(mRay, ray);
          U.t.value = rt.texture;
          U.tA.value = this.ao ? ao2.texture : one;
          U.tB.value = B[0].texture;
          U.tR.value = ray.texture;
          U.aoK.value = clamp(1 - wx.mist * 22, 0.3, 1);
          go(mOut, null);
          renderer.shadowMap.autoUpdate = true;
          renderer.autoClear = auto;
        },
      };
    })()
  : null;
export const draw = () => {
  Object.assign(WC, { x: cam.position.x, y: cam.position.y, z: cam.position.z });
  treeLod(WC.x, WC.z);
  if (grass) {
    grass.pp.set(WC.x, WC.z);
    grass.visible = WC.y - terrain(WC.x, WC.z) < 70;
  }
  return post ? post.render() : renderer.render(scene, cam);
};
