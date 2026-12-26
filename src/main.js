// Entry point: main loop, resizing and adaptive resolution.
import './style.css';
// Load order matters: the world is built top to bottom from one seeded random sequence.
import { $, cos, lerp, max, min, sin } from './core/math.js';
import './core/random.js';
import { state } from './core/state.js';
import { still } from './core/env.js';
import { HER, HY, terrain } from './world/terrain.js';
import { SUN } from './render/air.js';
import { cam, renderer, sun } from './render/renderer.js';
import { sky } from './render/sky.js';
import './render/materials.js';
import './world/builder.js';
import './world/buildings.js';
import './world/town.js';
import './world/landmarks.js';
import { sails } from './world/bake.js';
import './world/trees.js';
import './world/ground.js';
import './world/water.js';
import './world/grass.js';
import { drawLeaves } from './world/thermals.js';
import { ground } from './game/collision.js';
import { keys, look, p } from './game/player.js';
import { hero } from './game/hero.js';
import './game/berta.js';
import { courses, got, roses, swordTop } from './game/objectives.js';
import { toast } from './ui/messages.js';
import { setWeather, weather, wx } from './render/weather.js';
import { audio, sound } from './audio.js';
import { place, warps } from './game/warps.js';
import { showMap } from './ui/map.js';
import { view } from './ui/input.js';
import { goals, step } from './game/simulation.js';
import { draw, post } from './render/post.js';
import { animate } from './game/animation.js';
import { camera, look3 } from './game/camera.js';
import { hud } from './ui/hud.js';

/* drop resolution, then contact shadows, if the machine struggles */
let slow = 0,
  fine = 0;
function adapt(ms) {
  if (document.hidden || ms > 250) return;
  slow = lerp(slow, ms, 0.04);
  if ((fine += ms) < 2500) return;
  if (slow > 24) {
    fine = 0;
    if (state.dpr > 1) {
      state.dpr = max(1, state.dpr - 0.35);
    } else if (post?.ao) post.ao = false;
    else if (state.dpr > 0.65) state.dpr -= 0.15;
    else return;
    slow = 16;
    resize();
  }
}
function resize() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setPixelRatio(state.dpr);
  renderer.setSize(w, h, false);
  post?.size(w * state.dpr, h * state.dpr);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
let last = performance.now(),
  acc = 0,
  manual = false;
function frame(dt) {
  state.T += dt;
  if (state.playing && !state.mapOpen) {
    acc = min(acc + dt, 0.1);
    while (acc >= 1 / 60) {
      step(1 / 60);
      acc -= 1 / 60;
    }
    goals(dt);
    animate(dt);
    camera(dt);
    hud(dt);
  } else if (!state.playing) {
    const a = HY + 0.55 + (still ? 0 : sin(state.T * 0.1) * 0.5),
      y = swordTop - 26;
    cam.position.set(HER.x + sin(a) * 88, y + 4, HER.z + cos(a) * 88);
    cam.lookAt(HER.x, y - 8, HER.z);
    animate(dt);
  }
  sound(dt);
  if (!still) sails.rotation.z = -state.T * 0.6;
  drawLeaves(state.T);
  weather(dt);
  sky.position.copy(cam.position);
  const f = state.playing ? hero.position : look3.set(HER.x, swordTop - 50, HER.z);
  const agl = max(0, f.y - terrain(f.x, f.z)),
    sz = agl > 75 ? 300 : agl > 28 ? 190 : 110,
    sc = sun.shadow.camera;
  if (sc.right !== sz) {
    sc.left = sc.bottom = -sz;
    sc.right = sc.top = sz;
    sc.updateProjectionMatrix();
  }
  look3.set(f.x, terrain(f.x, f.z) + min(agl, 20), f.z);
  if (state.playing) {
    look3.x += sin(look.yaw) * sz * 0.55;
    look3.z += cos(look.yaw) * sz * 0.55;
  }
  sun.target.position.set(Math.round(look3.x / 4) * 4, Math.round(look3.y / 4) * 4, Math.round(look3.z / 4) * 4);
  sun.position.copy(sun.target.position).addScaledVector(SUN, 450);
  draw();
}
function loop(n) {
  requestAnimationFrame(loop);
  const ms = n - last,
    dt = min(0.05, ms / 1000);
  last = n;
  if (!manual) {
    adapt(ms);
    frame(max(0, dt));
  }
}
function start() {
  if (state.playing) return;
  state.playing = true;
  $('title').hidden = true;
  $('hud').hidden = false;
  if (matchMedia('(pointer:coarse)').matches) {
    $('touch').hidden = false;
    $('gauge').style.bottom = '190px';
  }
  view.focus();
  toast('Jump, then press jump again to open your canopy');
}
$('go').onclick = () => {
  audio();
  start();
};
place(0);

// small handle for automated play-testing
if (import.meta.env.DEV)
  window.game = {
    wx,
    setWeather,
    draw,
    post,
    info: () => ({ dpr: state.dpr, slow }),
    p,
    look,
    keys,
    warps,
    roses,
    courses,
    got,
    cam,
    renderer,
    place,
    start,
    frame,
    ground,
    terrain,
    showMap,
    jump: () => {
      state.jumpQ = true;
    },
    manual: (v) => {
      manual = v;
    },
    sim: (dt) => {
      state.T += dt;
      step(dt);
      goals(dt);
      camera(dt);
    },
  };
requestAnimationFrame(loop);
