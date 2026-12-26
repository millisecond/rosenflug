import assert from 'node:assert/strict';
import test from 'node:test';
import { noise, smooth, wrap } from '../src/core/math.js';
import { ADL, CELL, EXT, HER, N, POND, SCH, SIZE, riverX, terrain, water } from '../src/world/terrain.js';

test('wrap keeps angles within half a turn', () => {
  assert.ok(Math.abs(wrap(Math.PI * 2.5) - Math.PI / 2) < 1e-9);
});

test('smooth clamps, and also works with reversed edges', () => {
  assert.equal(smooth(0, 1, -1), 0);
  assert.equal(smooth(0, 1, 2), 1);
  assert.equal(smooth(1, 0, 2), 0);
});

test('noise is repeatable and stays between 0 and 1', () => {
  for (let i = 0; i < 500; i++) {
    const v = noise(i * 0.37, i * -0.21);
    assert.ok(v >= 0 && v <= 1);
    assert.equal(v, noise(i * 0.37, i * -0.21));
  }
});

test('the map grid covers the world', () => assert.equal(N * CELL, SIZE));

test('launch hills stand above the town', () => {
  const town = terrain(0, 0);
  for (const hill of [HER, ADL]) assert.ok(terrain(hill.x, hill.z) > town + 50);
  assert.ok(terrain(EXT.x, EXT.z) > town + 10);
});

test('river, moat and pond hold water, the market does not', () => {
  assert.ok(water(riverX(0), 0) > terrain(riverX(0), 0));
  assert.ok(water(SCH.x + 45, SCH.z) > terrain(SCH.x + 45, SCH.z));
  assert.ok(water(POND.x, POND.z) > terrain(POND.x, POND.z));
  assert.ok(water(0, 0) < terrain(0, 0));
});
