/* S-6: the first night of «The Cherry Orchard» (scene cherry-orchard-1904): the witnesses who disagree both have their say, nobody is put
   there whom no source puts there, the paper leaves its doors free, the people stand clear of the furniture. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { cherryOrchard1904 as scene } from '../src/data/eras/timemachine/cherry-orchard-1904';
import { DRAWING_ROOM, orchardPaperGeometry } from '../src/field3d/room/orchard';
import { throngOf } from '../src/field3d/room/throng';
import { likenessOf } from '../src/field3d/room/likeness';
import { atDetail, hairOf } from '../src/field3d/room/figure';
import { buildFigure, faceFor } from '../src/field3d/room/people';
import { portalGeometry } from '../src/field3d/room/theatre';
import { WAYS } from '../src/field3d/room/acts';
import { personOf } from '../src/field3d/room/poses';

describe('the evening', () => {
  it('lets both sides speak about the armchair, and calls neither right', () => {
    const c = scene.choice!;
    expect(c.options.map((o) => o.id)).toEqual(['kreslo', 'kriknut', 'molchat']);
    expect(c.options[0]!.reveal.evidence).toBe('mentioned');
    expect(c.options[0]!.reveal.provenance[0]!.sourceId).toBe('izmailov1916');
    for (const o of c.options.slice(1)) expect(o.reveal.provenance[0]!.sourceId).toBe('tikhonov1986');
  });
  it('has no Savva Morozov in it, and says why', () => {
    expect(scene.people!.some((p) => p.id === 'savva')).toBe(false);
    expect(scene.gaps!.some((g) => g.includes('Савву Морозова'))).toBe(true);
  });
  it('has the players’ own faces', () => {
    for (const id of ['chekhov', 'knipper', 'lilina', 'kachalov', 'leonidov', 'gribunin', 'moskvin', 'artem', 'aleksandrov', 'nemirovich', 'stanislavsky', 'gorky']) { expect(scene.people!.some((p) => p.id === id), id).toBe(true); expect(likenessOf(id), id).toBeDefined(); }
  });
});

describe('the stage', () => {
  it('keeps everyone out of the furniture and apart from one another', () => {
    for (const f of scene.people!) {
      const s = scene.spaces.find((x) => x.id === f.space)!;
      for (const [x0, x1, z0, z1] of s.blocks ?? []) expect(f.at[0] > x0 && f.at[0] < x1 && f.at[1] > z0 && f.at[1] < z1, `${f.id} in ${x0},${z0}`).toBe(false);
      for (const g of scene.people!) if (g !== f && g.space === f.space) expect(Math.hypot(g.at[0] - f.at[0], g.at[1] - f.at[1]), `${f.id} ${g.id}`).toBeGreaterThan(0.55);
    }
  });
  it('has leaves on the paper and none across a door', () => {
    const g = orchardPaperGeometry(), p = g.getAttribute('position'), v = new THREE.Vector3();
    let n = 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n++; for (const d of DRAWING_ROOM.doors) expect(v.x > d.x0 && v.x < d.x1 && v.y < d.y1, `${v.x} ${v.y}`).toBe(false); }
    expect(n).toBeGreaterThan(4000);
  });
  it('is played to a full house', () => {
    const { souls } = throngOf(scene);
    expect(souls.filter((s) => s.sit).length).toBeGreaterThan(380);
  });
});

describe('the hall seen from behind (S-9)', () => {
  const souls = throngOf(scene);
  it('has heads of many kinds: women with their hair put up in at least four ways, men bald, cropped and long-haired', () => {
    const nape = (i: number): string => {
      const m = souls.makes[i]!, g = atDetail(0.6, () => buildFigure(m.figure, 0, 0, null, 1904, m.over)), p = g.getAttribute('position'), st = g.getAttribute('aStuff');
      const rows = [1.47, 1.53, 1.59, 1.65, 1.71].map((y) => { let z = 0; for (let k = 0; k < p.count; k++) if (st.getX(k) === 1 && Math.abs(p.getY(k) - y) < 0.03) z = Math.max(z, p.getZ(k)); return Math.round(z * 60); });
      g.dispose(); return rows.join();
    };
    const women = souls.makes.map((_, i) => i).filter((i) => souls.makes[i]!.figure.dress === 'dress-1917'), men = souls.makes.map((_, i) => i).filter((i) => !women.includes(i));
    expect(new Set(women.map(nape)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(men.map(nape)).size).toBeGreaterThanOrEqual(3);
  });
  it('shows no bare coin of skin on a crown that has hair, near or far', () => {
    const f = faceFor({ id: 'x', dress: 'suit-1917' });
    for (const d of [1, 0.6, 0.3]) for (const cut of ['short', 'bun'] as const) {
      const p = atDetail(d, () => hairOf(cut, f, 1, {}))[0]!.getAttribute('position'); let top = -1; for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i));
      let r = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) > top - 0.0005) r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i) - 0.006));
      expect(r, `${cut} ${d}`).toBeLessThan(0.004);
    }
  });
  it('keeps the gentlemen\'s coats dark under a roof', () => {
    const s = souls.souls.filter((q) => souls.makes[q.make]!.figure.dress === 'frockcoat-19c');
    for (const q of s) { const c = q.coat ?? 0; expect(((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255)).toBeLessThan(3 * 90); }
  });
});

describe('the prompter\'s hood', () => {
  it('grows out of the curve of the stage\'s edge, no stone laid on it', () => {
    const p = portalGeometry().getAttribute('position'), front = (x: number): number => { let z = 0; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - x) < 0.12 && p.getY(i) < 0.9) z = Math.max(z, p.getZ(i)); return z; }, high = (x: number): number => { let y = 0; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - x) < 0.06 && p.getZ(i) > 0.12 && p.getY(i) < 2) y = Math.max(y, p.getY(i)); return y; };
    expect(front(0)).toBeGreaterThan(1.05); expect(front(3)).toBeLessThan(0.6); expect(front(1)).toBeLessThan(front(0)); expect(front(1)).toBeGreaterThan(front(3));
    expect(high(0)).toBeGreaterThan(1.45); expect(high(0)).toBeLessThan(1.65); expect(high(0.65)).toBeLessThan(high(0)); expect(high(0.65)).toBeGreaterThan(1.15);
  });
});

describe('what a live eye found (S-11)', () => {
  it('shows the telephone from the foyer and the old servant\'s stick from the seat\'s own side', () => {
    const t = scene.items.find((i) => i.id === 'telefon')!, p = scene.items.find((i) => i.id === 'palka')!, side = (a: number): [number, number] => [-Math.sin(a * Math.PI / 180), -Math.cos(a * Math.PI / 180)];
    expect(side(t.seen![0])[0]).toBeLessThan(-0.9); /* the wall stands at +x */
    expect(side(p.seen![0])[1]).toBeLessThan(-0.9); expect(p.seen![1]).toBeGreaterThan(20); /* the back of the sofa stands at +z */
  });
  it('lays the casket in Luzhsky\'s hands: one under it, one at its side', () => {
    const l = scene.people!.find((q) => q.id === 'luzhsky')!, laid = WAYS.hold!(3, personOf(l), { seated: false, prop: l.does![0]!.holds })[0]!.gesture;
    expect(l.does![0]!.holds).toBe('casket');
    const k = l.height! / 1.7, box = scene.items.find((i) => i.id === 'larets')!, base = box.at[1] + (l.depth ?? 0);
    expect(laid.right!.at![1] * k).toBeLessThan(base); expect(laid.right!.at![1] * k).toBeGreaterThan(base - 0.05);
    expect(laid.left!.at![1] * k).toBeGreaterThan(base); expect(laid.left!.at![1] * k).toBeLessThan(base + 0.13);
    expect(laid.left!.at![0] * k).toBeGreaterThan(0.17); expect(laid.left!.at![0] * k).toBeLessThan(0.23);
  });
});
