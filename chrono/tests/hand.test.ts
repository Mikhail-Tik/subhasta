/* The shared hand (field3d/shared/hand.ts; task F-4): how far a thing is held, how it is first turned, the spring it rises and
   goes back on, what the hand measures of a shape. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { firstTurn, handDistance, measure, springTo } from '../src/field3d/shared/hand';
import { SHAPES } from '../src/field3d/room/props';

const src = (file: string): string => readFileSync(join(__dirname, '..', 'src', file), 'utf8');

describe('the thing in the hand', () => {
  it('a long thing lies across the picture and fills seven tenths of its width; a compact one under half of the smaller side', () => {
    const fov = 55, t = Math.tan((fov * Math.PI) / 360);
    /* a musket, 0,75 m from its middle to its end, on a wide screen */
    const d = handDistance(0.75, fov, 16 / 9, true);
    expect((0.75 / (d * t * (16 / 9)))).toBeCloseTo(0.7, 5);
    /* a round shot is held at arm's length, never nearer */
    expect(handDistance(0.06, fov, 16 / 9, false)).toBe(0.42);
    /* a canister: under half of the picture's height */
    const c = handDistance(0.2, fov, 16 / 9, false);
    expect(0.2 / (c * t)).toBeCloseTo(0.45, 5);
  });

  it('on a narrow screen a long thing is held farther, and nothing is held farther than a few steps', () => {
    expect(handDistance(0.75, 55, 9 / 16, true)).toBeGreaterThan(handDistance(0.75, 55, 16 / 9, true));
    expect(handDistance(1.5, 55, 9 / 19, true)).toBeLessThanOrEqual(6);
    expect(handDistance(40, 55, 1, false)).toBe(6);
    /* a card that takes a quarter of the width: the thing is fitted to the rest */
    expect(handDistance(0.75, 55, (16 / 9) * 0.75, true)).toBeGreaterThan(handDistance(0.75, 55, 16 / 9, true));
  });

  it('a thing that lay flat comes up with its upper face to the eye and its length across; one that stands keeps its feet down', () => {
    const flat = firstTurn(true), up = new THREE.Vector3(0, 1, 0).applyQuaternion(flat), along = new THREE.Vector3(1, 0, 0).applyQuaternion(flat);
    expect(up.z).toBeGreaterThan(0.9);            // the face that was up looks at the eye (+z in the eye's frame)
    expect(Math.abs(along.x)).toBeGreaterThan(0.95);
    const stood = firstTurn(false), top = new THREE.Vector3(0, 1, 0).applyQuaternion(stood);
    expect(top.y).toBeGreaterThan(0.9);
    expect(top.z).toBeGreaterThan(0.1);           // tipped a little: its top is in sight
  });

  it('the spring rises and comes back without a jump and without passing its end', () => {
    const s = { k: 0, v: 0 };
    let most = 0, step = 0;
    for (let i = 0; i < 120; i++) { const was = s.k; springTo(s, 1, 1 / 60); step = Math.max(step, s.k - was); most = Math.max(most, s.k); }
    expect(s.k).toBeGreaterThan(0.995); expect(most).toBeLessThanOrEqual(1.0005);
    expect(step).toBeLessThan(0.08);
    for (let i = 0; i < 120; i++) springTo(s, 0, 1 / 60);
    expect(s.k).toBeLessThan(0.005); expect(s.k).toBeGreaterThanOrEqual(-0.0005);
    /* a slow frame (a quarter of a second) gives the same curve in small steps, not a leap past the end */
    const slow = { k: 0, v: 0 };
    for (let i = 0; i < 8; i++) { springTo(slow, 1, 0.25); expect(slow.k).toBeLessThanOrEqual(1.0005); }
    expect(slow.k).toBeGreaterThan(0.995);
  });

  it('measures a shape: a musket lies flat and is long, a shot is neither', () => {
    const musket = measure(SHAPES['field-musket']!(0)), shot = measure(SHAPES['field-shot-12']!(0)), tesak = measure(SHAPES['field-tesak']!(0));
    expect(musket.flat).toBe(true); expect(musket.long).toBe(true);
    expect(musket.size).toBeGreaterThan(0.7); expect(musket.size).toBeLessThan(0.8);
    expect(tesak.flat).toBe(true); expect(tesak.long).toBe(true);
    expect(shot.flat).toBe(false); expect(shot.long).toBe(false);
    expect(shot.centre.y).toBeGreaterThan(0.04);
  });

  it('nothing in the hand jumps: the pose is the spring\'s, the place\'s light is put back, the veil is taken away', () => {
    const hand = src('field3d/shared/hand.ts');
    expect(hand).toMatch(/m\.position\.lerpVectors\(home, tmp, k\)/);
    expect(hand).toMatch(/m\.quaternion\.slerpQuaternions\(homeQ, wq, k\)/);
    expect(hand).toMatch(/if \(ground\) m\.material = ground;/);
    expect(hand).toMatch(/veil\.visible = false/);
    expect(hand).not.toMatch(/camera\.position\.set\(/);
  });
});
