# Rosenflug

An original gliding game over a wooden-toy Detmold in autumn, built with three.js and Vite.

**Play it: https://millisecond.github.io/rosenflug/**

## Run it

Needs Node 22.12 or newer.

    npm install
    npm run dev        # opens the game and reloads on every save
    npm run build      # writes a static site to dist/
    npm run preview    # serves dist/ locally

Opening `index.html` directly from disk does not work; use one of the commands above.

## Controls

- WASD move and steer, Space jump / open canopy, Shift sprint, mouse look
- M map and warp, 1 to 4 warp directly, V next weather, N sound
- Run into a wall to climb it. Touch and gamepad also work.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/main.js` | Main loop, start-up, adaptive resolution |
| `src/core/` | Maths, seeded random numbers, shared state |
| `src/world/` | Terrain, town, landmarks, trees, grass, water, thermals |
| `src/render/` | Fog, sky, surface materials, weather, post-processing |
| `src/game/` | Player movement, collision, camera, hoops and roses |
| `src/ui/` | HUD, map, input, messages |
| `src/audio.js` | Wind, rain and short effects |

Useful places to tune:

- Weather: the `WX` table in `src/render/weather.js` (`d` distance haze, `mist` ground fog, `rain`, `leaf`)
- Flight feel: the `glide` branch of `step` in `src/game/simulation.js`
- Launch points: `src/game/warps.js`; roses and hoop courses: `src/game/objectives.js`

The world is built from one seeded random sequence, so changing the import order in `src/main.js`
or adding random calls early in the town moves the houses and trees that come after.

three.js is pinned to 0.128.0 because the fog and materials patch its built-in shaders.

## Tests

    npm test           # terrain and maths
    npm run test:play  # plays the game in headless Chrome, screenshots go to test-results/

Every push to `main` is tested, built and deployed to GitHub Pages by `.github/workflows/pages.yml`.
