import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { sceneFor } from '../site/habitats.js';

const site = new URL('../site/', import.meta.url);
const dex = JSON.parse(readFileSync(new URL('dex.json', site)));
const forms = JSON.parse(readFileSync(new URL('forms.json', site)));

test('Every form has a scene and every main type has multiple settings', () => {
  const files = new Set(readdirSync(new URL('scenes/', site)).filter(s => s.endsWith('.webp')));
  const used = new Set();
  const types = new Map();
  for (const species of dex) {
    for (const form of [species, ...(forms[species.id] || []).slice(1)]) {
      const scene = sceneFor(species, form);
      const type = form.types[0];
      assert(files.has(scene + '.webp'), 'Missing scene for form ' + form.id);
      used.add(scene + '.webp');
      if (!types.has(type)) types.set(type, new Set());
      types.get(type).add(scene);
    }
  }
  assert.deepEqual(used, files);
  assert.equal(types.size, 18);
  for (const [type, scenes] of types) assert(scenes.size >= 2, 'Single setting for type ' + type);
});

test('Matching primary types can have different scenery, including within a species', () => {
  const settings = (...ids) => ids.map(id => sceneFor(dex[id-1], dex[id-1]));
  assert.deepEqual(settings(1, 2, 3), ['meadow', 'bloom', 'jungle']);
  assert.deepEqual(settings(4, 6), ['hearth', 'volcano']);
  assert.deepEqual(settings(7, 9, 54, 116), ['lagoon', 'breaker', 'brook', 'reef']);
  assert.deepEqual(settings(150, 151), ['mind', 'prism']);
  const charizard = dex[5];
  assert.equal(sceneFor(charizard, forms[6].find(f => f.id === 10034)), 'soulfire');
  assert.equal(sceneFor(charizard, forms[6].find(f => f.id === 10035)), 'solar');
});

test('Regional forms changing type never inherit an incompatible setting', () => {
  const meowth = dex[51];
  assert.equal(sceneFor(meowth, meowth), 'grove');
  assert.equal(sceneFor(meowth, forms[52].find(f => f.id === 10161)), 'foundry');
  const castform = dex[350];
  const snowy = forms[351].find(f => f.id === 10015);
  assert.equal(sceneFor(castform, snowy), 'aurora');
});
