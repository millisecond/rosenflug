// Beeches and firs with two levels of detail.
import * as THREE from 'three';
import { PI, abs, clamp, cos, floor, hash, hypot, max, min, noise, sin, smooth, sqrt } from '../core/math.js';
import { rnd } from '../core/random.js';
import { lite } from '../core/env.js';
import { ADL, CITY_Y, EXT, EY, HER, MUS, riverX, terrain, water } from './terrain.js';
import { scene } from '../render/renderer.js';
import { cR, cc } from './builder.js';
import { clash, segD } from './buildings.js';

/* trees */
export let treeList, treeLod;
{
  const beech = [],
    fir = [],
    dm = new THREE.Object3D();
  const ok = (x, z) => {
    const h = terrain(x, z);
    if (
      water(x, z) > h ||
      hypot(x - HER.x, z - HER.z) < 36 ||
      hypot(x - HER.x - 36, z - HER.z + 6) < 11 ||
      hypot(x - MUS.x, z - MUS.z) < 52 ||
      hypot(x - ADL.x, z - ADL.z) < 34
    )
      return false;
    const ex = x - EXT.x,
      ez = z - EXT.z,
      lz = ex * sin(EY) + ez * cos(EY),
      lx = ex * cos(EY) - ez * sin(EY);
    if (abs(lx) < 104 && lz > -18 && lz < 88) return false;
    if (z < 220 && abs(x - riverX(z)) < 17) return false;
    return hypot(x, z) >= 222 || (segD(x, z) > 7 && !clash(x, z, 4) && !(abs(x) < 34 && abs(z) < 28));
  };
  for (let i = 0; i < 15000 && beech.length + fir.length < 5600; i++) {
    const x = (rnd() - 0.5) * 1440,
      z = (rnd() - 0.5) * 1440,
      h = terrain(x, z),
      d = hypot(x, z),
      den = d < 222 ? 0.2 : clamp((h - 14) / 28, 0.05, 1) * smooth(0.2, 0.5, noise(x / 60 + 3, z / 60));
    if (rnd() > den || !ok(x, z)) continue;
    (rnd() < (d < 222 ? 0.05 : 0.26) ? fir : beech).push([x, h, z, 0.8 + rnd() * 0.75]);
  }
  for (const [x, z] of [
    [-65, -65],
    [-68, -90],
    [-66, -150],
    [50, -165],
    [20, -172],
    [-30, -172],
    [62, -130],
  ])
    beech.push([x, CITY_Y, z, 1.2]);
  const inTiles = (list, make) => {
    const m = new Map();
    for (const t of list) {
      const k = floor(t[0] / 240) + ',' + floor(t[2] / 240);
      m.has(k) ? m.get(k).push(t) : m.set(k, [t]);
    }
    for (const l of m.values()) make(l);
  };
  const treeTiles = [];
  const inst = (list, geo, material, colors, y, cast, depth, lod = 0) =>
    inTiles(list, (l) => {
      let x0 = 1e9,
        x1 = -1e9,
        z0 = 1e9,
        z1 = -1e9,
        y0 = 1e9,
        y1 = -1e9;
      for (const t of l) {
        x0 = min(x0, t[0]);
        x1 = max(x1, t[0]);
        z0 = min(z0, t[2]);
        z1 = max(z1, t[2]);
        y0 = min(y0, t[1]);
        y1 = max(y1, t[1]);
      }
      const g = new THREE.BufferGeometry();
      for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]);
      g.setIndex(geo.index);
      g.boundingSphere = new THREE.Sphere(
        new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2 + 7, (z0 + z1) / 2),
        hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 16,
      );
      const m = new THREE.InstancedMesh(g, material, l.length);
      l.forEach((t, i) => {
        dm.position.set(t[0], t[1] + y * t[3], t[2]);
        dm.rotation.y = t[4] * 2.4;
        dm.scale.setScalar(t[3]);
        dm.updateMatrix();
        m.setMatrixAt(i, dm.matrix);
        const h = hash(t[4], 3.1),
          c = cc(colors[floor(hash(t[4], 7.7) * colors.length)]).clone();
        c.multiplyScalar(0.8 + h * 0.42);
        m.setColorAt(i, c);
      });
      m.castShadow = cast;
      m.receiveShadow = true;
      if (depth) m.customDepthMaterial = depth;
      scene.add(m);
      treeTiles.push({ m, lod, x: (x0 + x1) / 2, z: (z0 + z1) / 2 });
    });
  treeLod = (x, z) => {
    for (const t of treeTiles) {
      const q = hypot(t.x - x, t.z - z);
      t.m.visible = q < 1250 && (!t.lod || q < 290 === (t.lod === 1));
    }
  };
  treeList = [...beech, ...fir];
  treeList.forEach((t, i) => t.push(i + 1));
  /* leaf sprite: a spray of little leaves drawn once */
  const leafT = (() => {
    const n = 256,
      cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const g = cv.getContext('2d');
    for (let i = 0; i < 78; i++) {
      const a = hash(i, 1) * 7,
        r = sqrt(hash(i, 2)) * 104,
        s = 11 + hash(i, 3) * 9,
        v = (150 + hash(i, 4) * 105) | 0;
      g.save();
      g.translate(n / 2 + cos(a) * r, n / 2 + sin(a) * r);
      g.rotate(hash(i, 5) * 7);
      g.fillStyle = `rgb(${v},${(v - 8) | 0},${(v - 22) | 0})`;
      g.beginPath();
      g.moveTo(0, -s * 1.5);
      g.quadraticCurveTo(s, -s * 0.2, 0, s * 1.3);
      g.quadraticCurveTo(-s, -s * 0.2, 0, -s * 1.5);
      g.fill();
      g.strokeStyle = 'rgba(90,60,30,.5)';
      g.beginPath();
      g.moveTo(0, -s * 1.2);
      g.lineTo(0, s * 1.2);
      g.stroke();
      g.restore();
    }
    const d = g.getImageData(0, 0, n, n);
    for (let i = 0; i < d.data.length; i += 4)
      if (d.data[i + 3] < 8) {
        d.data[i] = 195;
        d.data[i + 1] = 185;
        d.data[i + 2] = 170;
      }
    const t = new THREE.DataTexture(new Uint8Array(d.data.buffer), n, n, THREE.RGBAFormat);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  })();
  const SWAY =
    '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 ip=instanceMatrix[3].xyz;float g=.5+.5*sin(wA.w*.7+ip.x*.02+ip.z*.015);transformed.x+=(sin(wA.w*1.7+ip.x*.4+position.y*.5)*.10+sin(wA.w*4.3+position.x*2.+position.z*3.)*.045)*(.4+g+wB.z);transformed.z+=cos(wA.w*1.4+ip.z*.4+position.y*.5)*.08*(.4+g+wB.z);}\n#endif';
  const leafy = (o, back = 0.5) => {
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true, ...o });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', SWAY);
      s.fragmentShader = s.fragmentShader.replace(
        /\(\s*gl_FrontFacing\s*\)\s*\?\s*vLightFront\s*:\s*vLightBack/g,
        `vLightFront+vLightBack*${back.toFixed(2)}`,
      );
    };
    return m;
  };
  const mkCards = (n, big) => {
    const po = [],
      no = [],
      uv = [],
      co = [],
      ix = [],
      a = new THREE.Vector3(),
      u = new THREE.Vector3(),
      v = new THREE.Vector3(),
      c = new THREE.Vector3(),
      e = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n,
        r = sqrt(1 - y * y),
        t = i * 2.39996,
        k = 2.05 + hash(i, 11) * 1.35;
      c.set(cos(t) * r * k, y * k * 1.12, sin(t) * r * k);
      a.set(hash(i, 12) - 0.5, hash(i, 13) - 0.5, hash(i, 14) - 0.5)
        .addScaledVector(e.copy(c).normalize(), 0.55)
        .normalize();
      u.set(0, 1, 0).cross(a).normalize();
      v.crossVectors(a, u);
      const s = (1.15 + hash(i, 15) * 0.55) * big,
        b = i * 4;
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach(([p, q]) => {
        e.copy(c)
          .addScaledVector(u, p * s)
          .addScaledVector(v, q * s);
        po.push(e.x, e.y, e.z);
        uv.push(p / 2 + 0.5, q / 2 + 0.5);
        const sh = clamp(0.42 + e.length() * 0.13 + e.y * 0.075, 0.35, 1.1);
        co.push(sh, sh, sh);
        e.normalize();
        e.y += 0.35;
        e.normalize();
        no.push(e.x, e.y, e.z);
      });
      ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const g = new THREE.BufferGeometry();
    for (const [k, d, s] of [
      ['position', po, 3],
      ['normal', no, 3],
      ['uv', uv, 2],
      ['color', co, 3],
    ])
      g.setAttribute(k, new THREE.Float32BufferAttribute(d, s));
    g.setIndex(ix);
    return g;
  };
  const white = (g, f) => {
    const p = g.attributes.position,
      a = [];
    for (let i = 0; i < p.count; i++) {
      const v = f(p.getX(i), p.getY(i), p.getZ(i));
      a.push(v, v, v);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3));
    return g;
  };
  const core = new THREE.IcosahedronGeometry(2.35, 2);
  {
    const q = core.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i),
        y = q.getY(i),
        z = q.getZ(i),
        k = 0.8 + noise(x * 1.1 + 7, z * 1.1 + y) * 0.4;
      q.setXYZ(i, x * k, y * k * 1.12, z * k);
    }
    core.setAttribute('normal', new THREE.Float32BufferAttribute([...q.array], 3));
    core.normalizeNormals();
    white(core, (x, y) => 0.34 + clamp(y * 0.05, -0.1, 0.12));
  }
  const LC = ['#d8862f', '#c5612b', '#e2ad3d', '#b54a2a', '#cf7a2a', '#9b9a3f', '#e0962f'];
  const alphaDepth = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: leafT,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });
  inst(beech, core, leafy({}), LC, 7.4, lite);
  {
    const lm = leafy({ map: leafT, alphaTest: 0.42 }, 0.62);
    inst(beech, mkCards(lite ? 26 : 58, lite ? 1.35 : 1), lm, LC, 7.4, !lite, alphaDepth, 1);
    inst(beech, mkCards(lite ? 14 : 20, lite ? 1.7 : 1.5), lm, LC, 7.4, !lite, alphaDepth, 2);
  }
  /* trunks fork into a few boughs */
  const merge = (l) => {
    const g = new THREE.BufferGeometry(),
      q = l.map((x) => (x.index ? x.toNonIndexed() : x));
    for (const k of ['position', 'normal'])
      g.setAttribute(
        k,
        new THREE.Float32BufferAttribute(
          q.flatMap((x) => [...x.attributes[k].array]),
          3,
        ),
      );
    return g;
  };
  const bough = (r, h, rz, ry) =>
    new THREE.CylinderGeometry(r * 0.4, r, h, 5)
      .translate(0, h / 2, 0)
      .rotateZ(rz)
      .rotateY(ry)
      .translate(0, 1.4, 0);
  const trunk = white(
    merge([
      new THREE.CylinderGeometry(0.24, 0.5, 6, 8).translate(0, 0, 0),
      ...[0, 2.1, 4.3].map((a, i) => bough(0.17, 3.6, 0.65 + i * 0.1, a)),
    ]),
    (x, y) => 0.75 + y * 0.06,
  );
  {
    const tm = leafy({}, 0),
      tc = ['#6b4a36', '#7c6350', '#5c4636'];
    inst(treeList, trunk, tm, tc, 2.7, !lite, undefined, 1);
    inst(
      treeList,
      white(new THREE.CylinderGeometry(0.24, 0.5, 6, 5, 1, true), (x, y) => 0.75 + y * 0.06),
      tm,
      tc,
      2.7,
      false,
      undefined,
      2,
    );
  }
  /* firs: tiers of drooping, ragged boughs */
  const firG = (() => {
    const l = [];
    for (let k = 0; k < 8; k++) {
      const r = 2.9 * (1 - k / 8.6),
        y = k * 1.22,
        n = 11,
        p = [],
        h = 1.9;
      for (let i = 0; i < n * 2; i++) {
        const a = (i / (n * 2)) * PI * 2 + k,
          b = ((i + 1) / (n * 2)) * PI * 2 + k,
          ra = r * (i % 2 ? 0.6 : 1 + 0.16 * sin(i * 5 + k)),
          rb = r * (i % 2 ? 1 + 0.16 * sin((i + 1) * 5 + k) : 0.6),
          ya = y - (i % 2 ? 0 : 0.45),
          yb = y - (i % 2 ? 0.45 : 0);
        p.push(0, y + h, 0, sin(b) * rb, yb, cos(b) * rb, sin(a) * ra, ya, cos(a) * ra);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          p.map((v, i) => v),
          3,
        ),
      );
      g.computeVertexNormals();
      const nn = g.attributes.normal;
      for (let i = 0; i < nn.count; i++) if (nn.getY(i) < 0) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i));
      l.push(g);
    }
    return white(merge(l), (x, y, z) => 0.42 + min(0.62, hypot(x, z) * 0.24) + y * 0.018);
  })();
  inst(fir, firG, leafy({}, 0.25), ['#2f6350', '#3a7058', '#2a5644', '#4a7a55'], 1.9, true);
  for (const t of [...beech, ...fir]) cR(t[0], t[2], 0.5, t[1] - 1, t[1] + 5 * t[3], { soft: 1 });
}
