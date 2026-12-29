/* BOARD F-44: the viewer's own hands — one pair for the whole project (field3d/shared/hands.ts, tools/gen_hands.py) — and his musket in the ranks
   (field3d/self.ts). */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import data from '../src/field3d/shared/hands.generated.json';
import { fingerTurns, handGeometry, type HandsData, handTurn, poseBones } from '../src/field3d/shared/hands';
import { ASIDE, leaning, LEANS, pieceAt, STANDS } from '../src/field3d/self';
import { FIREARMS } from '../src/field3d/musket';
import { RANK } from '../src/field3d/ranks';

const hands = data as unknown as HandsData, by = new Map(hands.bones.map((b, i) => [b.name, i]));
const rest = (name: string): THREE.Matrix4 => new THREE.Matrix4().fromArray(hands.bones[by.get(name)!]!.rest);
const at = (m: THREE.Matrix4): THREE.Vector3 => new THREE.Vector3().setFromMatrixPosition(m);

describe('the hand out of the courier\'s model', () => {
  it('a mesh, seventeen bones, their weights and the skin: whole and in step', () => {
    expect(hands.bones.map((b) => b.name)).toEqual(['arm', 'hand', ...[1, 2, 3, 4, 5].flatMap((f) => [1, 2, 3].map((k) => `d${f}${k}`))]);
    expect(hands.bones[0]!.parent).toBe(-1); expect(hands.bones[1]!.parent).toBe(0);
    for (const b of hands.bones.slice(2)) expect(hands.bones[b.parent]!.name).toBe(b.name.endsWith('1') ? 'hand' : `${b.name.slice(0, 2)}${Number(b.name[2]) - 1}`);
    const g = handGeometry(hands), n = hands.vertices;
    expect(g.getAttribute('position').count).toBe(n); expect(g.getIndex()!.count).toBe(hands.triangles * 3);
    const w = g.getAttribute('skinWeight'), k = g.getAttribute('skinIndex');
    for (let i = 0; i < n; i += 37) { expect(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i)).toBeCloseTo(1, 5); for (const j of [k.getX(i), k.getY(i), k.getZ(i), k.getW(i)]) expect(j).toBeLessThan(17); }
    let top = 0; const idx = g.getIndex()!; for (let i = 0; i < idx.count; i++) top = Math.max(top, idx.getX(i));
    expect(top).toBe(n - 1);
    /* a hand and a span of forearm: some 27 cm from the fingertips to the cut */
    g.computeBoundingBox(); const size = g.boundingBox!.getSize(new THREE.Vector3());
    expect(size.y).toBeGreaterThan(0.24); expect(size.y).toBeLessThan(0.3);
    expect(hands.colour).toMatch(/^data:image\/webp;base64,/); expect(hands.relief).toMatch(/^data:image\/webp;base64,/);
    g.dispose();
  });

  it('it is the project\'s one pair, CC0, and the licences say where it is from', () => {
    expect(hands.about).toMatch(/MakeHuman HM08/); expect(hands.about).toMatch(/CC0/);
    const licences = readFileSync(join(__dirname, '..', 'LICENSES.md'), 'utf8');
    expect(licences).toMatch(/hands\.generated\.json/); expect(licences).toMatch(/MakeHuman[^\n]*CC0/);
    const tool = readFileSync(join(__dirname, '..', '..', 'tools', 'gen_hands.py'), 'utf8');
    expect(tool).toMatch(/courier\/camp\.glb/); expect(tool).toMatch(/hands\.generated\.json/);
    /* the field does not read it until a viewer stands in the ranks */
    expect(readFileSync(join(__dirname, '..', 'src', 'field3d', 'view.ts'), 'utf8')).toMatch(/await Promise\.all\(\[import\('\.\/shared\/hands\.generated\.json'\), import\('\.\/self'\)/);
  });
});

describe('a hand is laid by its wrist, its fingers\' way, its palm\'s way and the elbow', () => {
  const wrist0 = at(rest('hand')), elbow0 = at(rest('arm'));
  it('at rest it hangs: the fingers down, the palm to the thigh — and laid so, nothing moves', () => {
    const q = handTurn([0, -1, 0], [1, 0, 0]);
    expect(Math.abs(q.w)).toBeCloseTo(1, 6);
    const out = poseBones(hands, { wrist: wrist0.toArray(), fingers: [0, -1, 0], palm: [1, 0, 0], elbow: elbow0.toArray(), curl: 0 });
    for (let i = 0; i < 16; i++) expect(out[by.get('hand')!]!.elements[i]).toBeCloseTo(rest('hand').elements[i]!, 5);
    /* (the forearm is laid along the line from the elbow: at rest the wrist is a degree off straight) */
    expect(at(out[by.get('arm')!]!).distanceTo(elbow0)).toBeLessThan(0.006);
  });

  it('the wrist goes where it is told and the hand turns as it is told; the forearm comes from the elbow', () => {
    const wrist: [number, number, number] = [0.2, -0.3, -0.25], elbow: [number, number, number] = [0.32, -0.52, -0.1];
    const out = poseBones(hands, { wrist, fingers: [0, 0, -1], palm: [-1, 0, 0], elbow, curl: 0.5 });
    expect(at(out[by.get('hand')!]!).distanceTo(new THREE.Vector3(...wrist))).toBeLessThan(1e-6);
    /* the knuckle of the middle finger lies ahead of the wrist, as the fingers point */
    const knuckle = at(out[by.get('d31')!]!).sub(new THREE.Vector3(...wrist));
    expect(knuckle.z).toBeLessThan(-0.08); expect(Math.abs(knuckle.y)).toBeLessThan(0.03);
    /* the forearm's bone stands at the elbow's side of the wrist, along the line from the elbow */
    const fore = at(out[by.get('arm')!]!).sub(new THREE.Vector3(...wrist)).normalize(), want = new THREE.Vector3(...elbow).sub(new THREE.Vector3(...wrist)).normalize();
    expect(fore.dot(want)).toBeGreaterThan(0.999);
    /* a palm that is not square to the fingers is made square, not obeyed */
    const q = handTurn([0, 0, -1], [-1, 0, -0.6]), n = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
    expect(n.z).toBeCloseTo(0, 6); expect(n.x).toBeCloseTo(-1, 6);
  });

  it('a fist: the fingertips come to the palm; each finger closes by its own number', () => {
    const lay = (curl: number | [number, number, number, number, number]): THREE.Matrix4[] => poseBones(hands, { wrist: wrist0.toArray(), fingers: [0, -1, 0], palm: [1, 0, 0], elbow: elbow0.toArray(), curl });
    const open = lay(0), fist = lay(1), tip = (o: THREE.Matrix4[], f: number): THREE.Vector3 => at(o[by.get(`d${f}3`)!]!);
    /* the last joint of each finger comes up to the palm (at rest the fingers hang down from the knuckles) and stays on the palm's side */
    for (const f of [2, 3, 4, 5]) { expect(tip(fist, f).y).toBeGreaterThan(tip(open, f).y + 0.03); expect(tip(fist, f).x).toBeGreaterThan(at(rest(`d${f}1`)).x + 0.015); }
    const one = lay([0, 1, 0, 0, 0]);
    expect(tip(one, 2).distanceTo(tip(fist, 2))).toBeLessThan(1e-6); expect(tip(one, 3).distanceTo(tip(open, 3))).toBeLessThan(1e-6);
    expect(fingerTurns(1, 2)).toEqual([0.92, 1.27, 0.63]); expect(fingerTurns(0, 5)[0]).toBeCloseTo(0.28, 6);
  });
});

describe('leaning on the musket in the ranks', () => {
  const piece = FIREARMS['field-musket']!, length = new THREE.Vector3(...piece.muzzle).distanceTo(new THREE.Vector3(...piece.butt)), eye = 1.54;
  it('the butt on the ground before him, the muzzle under his chin; the piece clear of the knapsack of the man before him', () => {
    const p = leaning(eye, length, 0), v = (a: readonly number[]): THREE.Vector3 => new THREE.Vector3(a[0], a[1], a[2]);
    expect(p.butt[1]).toBeCloseTo(-eye, 6); expect(v(p.muzzle).distanceTo(v(p.butt))).toBeCloseTo(length, 2);
    expect(p.muzzle[1]).toBeLessThan(-0.05); expect(p.muzzle[1]).toBeGreaterThan(-0.3);
    /* the man before him stands a rank ahead; his knapsack's back is some 0,38 m from the eye */
    for (const q of [p.butt, p.muzzle]) { expect(q[2]).toBeGreaterThan(-(RANK - 0.3)); expect(q[2]).toBeLessThan(-0.12); expect(q[0]).toBeGreaterThan(0.1); expect(q[0]).toBeLessThan(0.3); }
    expect(STANDS).toBeCloseTo(-0.24, 6); expect(LEANS).toBeLessThan(0.1); expect(ASIDE).toBeCloseTo(0.21, 6);
  });

  it('both hands hold the barrel under the muzzle, the right over the left; the wrists nearer to him than the piece, the elbows down', () => {
    const p = leaning(eye, length, 0), v = (a: readonly number[]): THREE.Vector3 => new THREE.Vector3(a[0], a[1], a[2]);
    const axis = v(p.muzzle).sub(v(p.butt)).normalize(), off = (w: readonly number[]): number => { const d = v(w).sub(v(p.butt)); return d.sub(axis.clone().multiplyScalar(d.dot(axis))).length(); };
    for (const h of [p.right, p.left]) {
      expect(off(h.wrist)).toBeLessThan(0.11); expect(h.wrist[2]).toBeGreaterThan(p.muzzle[2]);
      expect(h.elbow[1]).toBeLessThan(h.wrist[1] - 0.15); expect(v(h.wrist).distanceTo(v(h.elbow))).toBeGreaterThan(0.2); expect(v(h.wrist).distanceTo(v(h.elbow))).toBeLessThan(0.32);
      expect(h.wrist[1]).toBeLessThan(p.muzzle[1]); expect(h.wrist[1]).toBeGreaterThan(p.muzzle[1] - 0.5);
      /* the fingers go round the piece away from him; the fist is nearly closed */
      expect(h.fingers[2]).toBeLessThan(-0.5); expect((h.curl as readonly number[])[2]).toBeGreaterThan(1);
    }
    expect(p.right.wrist[1]).toBeGreaterThan(p.left.wrist[1] + 0.05);
    /* the right elbow to the right, the left to the left */
    expect(p.right.elbow[0]).toBeGreaterThan(p.right.wrist[0]); expect(p.left.elbow[0]).toBeLessThan(p.left.wrist[0]);
    /* it breathes: a few millimetres, the same at the same second */
    const a = leaning(eye, length, 1.4), b = leaning(eye, length, 1.4);
    expect(a).toEqual(b); expect(v(a.muzzle).distanceTo(v(p.muzzle))).toBeLessThan(0.012); expect(v(a.muzzle).distanceTo(v(p.muzzle))).toBeGreaterThan(0);
  });

  it('the piece stands where its butt and muzzle are set, the barrel\'s top to him', () => {
    const p = leaning(eye, length, 0), m = pieceAt(piece, p.butt, p.muzzle, [0, 0, 1]);
    const butt = new THREE.Vector3(...piece.butt).applyMatrix4(m), muzzle = new THREE.Vector3(...piece.muzzle).applyMatrix4(m);
    expect(butt.distanceTo(new THREE.Vector3(...p.butt))).toBeLessThan(1e-3); expect(muzzle.distanceTo(new THREE.Vector3(...p.muzzle))).toBeLessThan(1e-3);
    const top = new THREE.Vector3(...piece.up).transformDirection(m);
    expect(top.z).toBeGreaterThan(0.99);
  });
});
