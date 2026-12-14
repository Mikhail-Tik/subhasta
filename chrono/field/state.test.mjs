import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readThemes, readPlates } from './catalog.mjs';
import { parseFieldRoute, fieldHash, overlaps } from './state.mjs';
import { validateThemes } from './validate.mjs';

const themes = readThemes();
const records = themes.flatMap(theme => theme.scenes.map(scene => ({theme,scene})));
test('each time step restores its own scene, spatial target, perspective and map on a shared link', () => {
  for (const {theme,scene} of records) for (const beat of scene.beats) {
    const point = scene.map.points.find(p => p.id === beat.point);
    const voice = scene.voices.findIndex(v => v.point === point.id);
    const state = {theme,scene,beat,point,voice,source:beat.sources[0],view:'plan',tab:'sources',period:true,timeAnchor:scene.id,ordered:true};
    assert.deepEqual(parseFieldRoute(records,fieldHash(state)),state);
  }
});
test('a stale point or incompatible witness never overrides the time step', () => {
  const {scene} = records[0], beat = scene.beats[0];
  const route = parseFieldRoute(records,'#scene=' + scene.id + '&beat=' + beat.id + '&point=unknown&voice=999');
  assert.equal(route.point.id,beat.point);
  assert.equal(route.voice,-1);
  assert.equal(parseFieldRoute(records,'#scene=missing&view=unknown').view,'ground');
});
test('the synchrony filter intersects inclusive year ranges and preserves uncertain dates', () => {
  assert.ok(overlaps({startYear:930,endYear:975},{startYear:975,endYear:999}));
  assert.equal(overlaps({startYear:930,endYear:975},{startYear:976,endYear:990}),false);
});
test('every place, perspective, time step, archival record and illustrated plate is linked', () => {
  validateThemes(themes,readPlates());
});

test('travelling to Birka from the dated Mogao scroll keeps 868 as the comparison interval', () => {
  const route = parseFieldRoute(records,'#scene=birka&view=world&time=period&anchor=mogao-scroll');
  assert.equal(route.timeAnchor,'mogao-scroll');
  assert.equal(parseFieldRoute(records,fieldHash(route)).timeAnchor,'mogao-scroll');
  const anchor = records.find(record => record.scene.id === route.timeAnchor).scene;
  assert.ok(!overlaps(records.find(record => record.scene.id === 'coppergate').scene, anchor));
});

test('a class can switch observers at the same step, then reopen a portable link', () => {
  assert.equal(parseFieldRoute(records,'#world').view, 'world');
  const {scene} = records.find(r => r.scene.id === 'birka');
  const beat = scene.beats[0], i = scene.voices.findIndex(v => v.point !== beat.point);
  assert.notEqual(i,-1);
  const route = parseFieldRoute(records,'#scene=birka&beat=' + beat.id + '&point=' + scene.voices[i].point + '&voice=' + i);
  assert.equal(route.voice,i);
  assert.equal(route.beat.id,beat.id);
  const hash = fieldHash(route);
  assert.match(hash,/^#field-[a-z0-9-]+$/);
  assert.deepEqual(parseFieldRoute(records,hash),route);
});
