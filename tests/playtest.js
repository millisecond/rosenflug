// Plays the game in headless Chrome: key input, warps, a full hoop course, climbing, weather and a production build.
// Set CHROME to the browser's path if it is not in the default place.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer, preview } from 'vite';

const CHROME =
  process.env.CHROME ||
  {
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  }[process.platform] ||
  'google-chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'rosenflug-'));
const server = await createServer({ server: { port: 5199, host: '127.0.0.1', open: false }, logLevel: 'error' });
await server.listen();
const built = fs.existsSync('dist/index.html')
  ? await preview({ preview: { port: 5198, host: '127.0.0.1', open: false }, logLevel: 'error' })
  : null;
const chrome = spawn(CHROME, [
  '--headless=new',
  '--remote-debugging-port=0',
  `--user-data-dir=${profile}`,
  '--window-size=1280,760',
  '--no-first-run',
  'about:blank',
]);
const errors = [];
let failed = false;

try {
  const port = await new Promise((resolve, reject) => {
    chrome.on('error', reject);
    setTimeout(() => reject(new Error('Chrome did not start')), 15000).unref();
    chrome.stderr.on('data', (d) => {
      const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(d);
      if (m) resolve(m[1]);
    });
  });
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  const waiting = new Map();
  let id = 0;
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) waiting.get(d.id)?.(d.result ?? d);
    else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description);
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error')
      errors.push(
        d.params.args
          .map((a) => a.value ?? a.description)
          .join(' ')
          .slice(0, 900),
      );
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      waiting.set(++id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
    return r.result.value;
  };
  const until = async (expression) => {
    for (let i = 0; i < 100; i++) {
      if (await run(expression)) return;
      await sleep(200);
    }
    throw new Error(`Timed out waiting for ${expression}. ${errors[0] ?? ''}`);
  };
  const key = async (code, k, hold = 60) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: k });
    await sleep(hold);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: k });
  };
  const shot = async (name) => {
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
    fs.mkdirSync('test-results', { recursive: true });
    fs.writeFileSync(`test-results/${name}.jpg`, Buffer.from(data, 'base64'));
  };
  const check = async (name, fn) => {
    try {
      await fn();
      console.log('ok   ', name);
    } catch (e) {
      failed = true;
      console.log('FAIL ', name, '\n', e.message);
    }
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: 'http://127.0.0.1:5199/' });
  await until('!!window.game');
  await sleep(800);

  await check('keys jump and open the canopy', async () => {
    await run(`document.getElementById('go').click()`);
    await key('Space', ' ');
    await sleep(450);
    await key('Space', ' ');
    await sleep(300);
    assert.equal(await run('game.p.st'), 'glide');
    await shot('glide');
  });
  await check('number keys warp to all four launch points', async () => {
    const heights = [178, 91, 41, 85];
    for (let i = 0; i < 4; i++) {
      await key(`Digit${i + 1}`, `${i + 1}`);
      await sleep(500);
      assert.ok(Math.abs((await run('game.p.y')) - heights[i]) < 1.5);
    }
  });
  await check('M opens and closes the map', async () => {
    await key('KeyM', 'm');
    assert.equal(await run(`document.getElementById('map').hidden`), false);
    await key('KeyM', 'm');
    assert.equal(await run(`document.getElementById('map').hidden`), true);
  });
  await run('game.manual(true)');
  await check('both hoop courses can be flown', async () => {
    for (const [course, warp] of [
      [0, 0],
      [1, 1],
    ]) {
      const best = await run(`(() => {
        const { p, keys, look } = game, c = game.courses[${course}];
        game.place(${warp});
        const aim = () => c.rings[Math.min(c.next, c.rings.length - 1)].position;
        look.yaw = Math.atan2(aim().x - p.x, aim().z - p.z); keys.f = true; game.jump();
        for (let i = 0; i < 20; i++) game.sim(1 / 60);
        game.jump(); game.sim(1 / 60);
        const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
        let last = 0;
        for (let i = 0; i < 60 * 70 && p.st === 'glide'; i++) {
          const q = aim(), dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
          const e = wrap(Math.atan2(dx, dz) - p.yaw), want = Math.atan2(q.y - 1.5 - p.y, d);
          keys.l = e > 0.05; keys.r = e < -0.05; keys.f = want < p.g - 0.04; keys.b = want > p.g + 0.04;
          game.sim(1 / 60); last = Math.max(last, c.next);
        }
        for (const k in keys) keys[k] = false;
        return JSON.stringify([last, JSON.parse(localStorage.getItem('rosenflug') || '{}').best]);
      })()`);
      assert.ok(JSON.parse(best)[1]?.[course ? 'e' : 'h'] > 5, `course ${course}: ${best}`);
    }
  });
  await check('every weather renders without shader errors', async () => {
    for (let i = 0; i < 5; i++) {
      await run(`game.setWeather(${i}, 999); game.place(0); for (let k = 0; k < 20; k++) game.frame(1); 0`);
      await shot(`weather-${i}`);
    }
  });
  if (built)
    await check('the production build starts', async () => {
      await send('Page.navigate', { url: 'http://127.0.0.1:5198/' });
      await until(`document.getElementById('compass')?.children.length > 0`);
      await run(`document.getElementById('go').click()`);
      await sleep(1500);
      await shot('production');
      assert.equal(await run(`document.getElementById('hud').hidden`), false);
    });
  await check('no errors in the console', async () => assert.deepEqual(errors, []));
} finally {
  chrome.kill();
  await server.close();
  await built?.close();
}
process.exit(failed ? 1 : 0);
