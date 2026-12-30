/* tools/austerlitz/field.mjs — what the recorder needs of the height above Pratzen: the shaders, the land, the grass and a list of frames.
   node --experimental-strip-types --import ./tools/austerlitz/ts.mjs tools/austerlitz/field.mjs <out folder> <plan.json>      plan: { aspect, fps, seconds, from } or { aspect, at: [seconds] } */
import { closeSync, mkdirSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { readGridFile } from '../../src/field3d/gridfile.ts';
import * as sky from '../../src/austerlitz/shaders.ts';
import * as field from '../../src/austerlitz/field/shaders.ts';
import { BLADE, PATCH, height, net, roots } from '../../src/austerlitz/field/land.ts';
import { Band, Silk, drawn, weave } from '../../src/austerlitz/field/silk.ts';
import { staff } from '../../src/austerlitz/field/staff.ts';
import { FOLKS, LENS, LENS_NEAR, airAt, folk, hoist, lands, step } from '../../src/austerlitz/field/run.ts';
import { things } from '../../src/austerlitz/field/things.ts';
import { CROWD_FLOATS, crowd, mine, read } from '../../src/austerlitz/field/flesh.ts';
import MEN from '../../src/austerlitz/field/men.json' with { type: 'json' };
const [, , out, planFile] = process.argv, plan = JSON.parse(readFileSync(planFile, 'utf8')); mkdirSync(out, { recursive: true });
const file = async (n) => { const b = readFileSync(new URL(`../../../docs/img/relief/field/austerlitz-${n}.png`, import.meta.url)); return readGridFile(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { near, wide } = lands(await file('ground'), await file('far')), save = (n, a) => writeFileSync(`${out}/${n}.bin`, Buffer.from(a.buffer, a.byteOffset, a.byteLength));
const w = net(); save('near', near.data); save('wide', wide.data); save('net', w.at); save('index', w.index); save('roots', roots()); save('blade', BLADE);
const at = (g) => [g.from[0] - g.step[0] / 2, g.from[1] - g.step[1] / 2, 1 / (g.rows * g.step[0]), 1 / (g.cols * g.step[1])];
const times = plan.at ?? Array.from({ length: Math.round(plan.seconds * plan.fps) }, (_, i) => (plan.from ?? 0) + i / plan.fps);
const fb = readFileSync(new URL('../../src/austerlitz/field/flesh.bin', import.meta.url)), flesh = read(fb.buffer.slice(fb.byteOffset, fb.byteOffset + fb.length)); for (const k of ['pos', 'nor', 'bone', 'weight', 'kind', 'uv', 'index', 'told']) save(`flesh_${k}`, flesh[k]);
const people = [], frames = times.map((t) => { const s = step(t, plan.aspect, (x, z) => height(near, x, z)), c = crowd(flesh, t), at = {}; for (const [n, v] of Object.entries(c.sets)) { at[n] = [people.length, v.length / CROWD_FLOATS]; for (const x of v) people.push(x); }
  const by = c.men.filter((m) => m.near < 40).sort((a, b) => a.near - b.near), feet = Array.from({ length: 16 }, (_, i) => (by[i] ? [by[i].x, by[i].z] : [9e3, 9e3])); return { ...s, sharp: t, own: mine(flesh, t), crowd: at, feet }; }); save('people', Float32Array.from(people));
writeFileSync(`${out}/plan.json`, JSON.stringify({ shaders: { ...sky, HEAP_FS: sky.HEAP_FS.replace('STEPS = 24', 'STEPS = 56'), ...field }, near: [near.cols, near.rows], wide: [wide.cols, wide.rows], nearAt: at(near), wideAt: at(wide), lens: LENS, lens2: LENS_NEAR, patch: PATCH, folks: FOLKS, flesh: { sets: flesh.sets, bones: flesh.bones, rows: flesh.told.length / 12 / flesh.bones }, sheet: [MEN.cols, MEN.rows, MEN.high, MEN.foot], frames }));
/* the silk goes on from the scene's beginning, a sixtieth at a time, whatever seconds are asked for */
save('weave', weave()); save('staff', staff().data); save('things', things().data); save('folk', Float32Array.from(times.flatMap((t) => [...folk(t)]))); const cloth = new Silk(hoist(0)), band = new Band(hoist(0)), f = openSync(`${out}/silk.bin`, 'w'); let now = -1.5; cloth.t = band.t = now;
for (const t of times) { while (now < t - 1e-6) { cloth.go(1 / 60, hoist, airAt); band.go(1 / 60, hoist, airAt, cloth); now += 1 / 60; } const d = drawn(cloth); writeSync(f, Buffer.from(d.buffer)); writeSync(f, Buffer.from(band.drawn().buffer)); } closeSync(f);
