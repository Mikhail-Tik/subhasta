import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { LIKENESSES, likenessOf, type Likeness } from '../src/field3d/room/likeness';
import { buildPeople, DRESSES, faceFor, inScene, signatureOf } from '../src/field3d/room/people';
import { STUFF } from '../src/field3d/room/cloth';
import { lookOf as fieldLook } from '../src/field3d/persons';
import type { Figure } from '../src/types/sandbox';
import battles1812 from '../src/data/eras/1812/battles.generated.json';
import { austerlitz } from '../src/data/eras/europe/austerlitz';

/* lane P (the owner's decision of 23 Dec 2026): the historical people of the 1:1 scenes are drawn to their portraits, one record a
   person read by every scene; the others are unlike each other */
const man = (id: string, over: Partial<Figure> = {}): Figure => ({ id, space: 'a', dress: 'general-1812', pose: 'stand', at: [0, 0], turn: 0, ...over } as Figure);
/** the head of a figure as built: the vertices of its head bone, in the figure's own axes */
const headOf = (f: Figure): number[] => {
  const p = buildPeople([f])!, g = p.mesh.geometry, at = g.getAttribute('position'), bone = g.getAttribute('aBone'), out: number[] = [];
  for (let i = 0; i < at.count; i++) if (bone.getX(i) === 1) out.push(+at.getX(i).toFixed(5), +at.getY(i).toFixed(5), +at.getZ(i).toFixed(5));
  p.dispose();
  return out;
};

describe('the likeness of a historical person', () => {
  it('rests on sources: each record says what it is drawn from, graded, and stands in the range of a person', () => {
    expect(new Set(LIKENESSES.map((l) => l.id)).size).toBe(LIKENESSES.length);
    for (const l of LIKENESSES) {
      expect(l.sources.length, l.id).toBeGreaterThan(0);
      for (const s of l.sources) { expect(s.text.length, l.id).toBeGreaterThan(20); expect(['V', 'S', 'U'], l.id).toContain(s.grade); if (s.url) expect(s.url, l.id).toMatch(/^https:\/\//); }
      expect(l.basis.length, l.id).toBeGreaterThan(30);
      expect(l.height, l.id).toBeGreaterThan(1.5); expect(l.height, l.id).toBeLessThan(1.95);
      expect(l.seen - l.born, l.id).toBeGreaterThan(10); expect(l.seen - l.born, l.id).toBeLessThan(90);
      /* no web encyclopaedia among them (CLAUDE.md §8) */
      for (const s of l.sources) expect(`${s.text} ${s.url ?? ''}`, l.id).not.toMatch(/wiki/i);
    }
  });

  it('the named people of the 1812 scenes have their records', async () => {
    const named = ['kutuzov', 'bennigsen', 'barclay', 'ermolov', 'toll', 'konovnitsyn', 'raevsky', 'ostermann', 'dokhturov', 'uvarov', 'napoleon', 'berthier'];
    const ids = new Set<string>();
    for (const id of ['fili-1812', 'tarutino-1812', 'maloyaroslavets-1812', 'poklonnaya-1812', 'petrovsky-1812']) for (const f of (await ROOM_SCENES[id]!()).people ?? []) ids.add(f.id);
    for (const id of named) { expect(ids.has(id), id).toBe(true); expect(likenessOf(id), id).toBeDefined(); }
  });

  it('a scene borrows a face only within the life of its person: every figure a record names stands in a year he lived', async () => {
    let found = 0;
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const scene = await load();
      for (const f of scene.people ?? []) {
        const l = likenessOf(f.id);
        if (!l) continue;
        found++;
        expect(scene.year, `${id}/${f.id}`).toBeGreaterThanOrEqual(l.born + 10);
        expect(scene.year, `${id}/${f.id}`).toBeLessThanOrEqual(l.died ?? l.born + 95);
      }
    }
    /* an alias stands for the person only in the scenes the record names: a new scene with a «poet» or a «nicholas» of its own
       must give its figure another id, or be named here after a look at who it is */
    for (const l of LIKENESSES) for (const a of l.aliases ?? []) {
      for (const [id, load] of Object.entries(ROOM_SCENES)) if (((await load()).people ?? []).some((f) => f.id === a)) expect(l.aliasIn ?? [], `${l.id}: «${a}» in ${id}`).toContain(id);
    }
    /* Nicholas II in the Pskov carriage is «nicholas» there */
    expect(likenessOf('nicholas')?.id).toBe('nicholas-ii');
    expect(found).toBeGreaterThanOrEqual(16);
  });

  it('is one man in every scene: the same head whatever he does and wherever he stands', () => {
    const a = headOf(man('kutuzov', { space: 'izba', pose: 'sit' })), b = headOf(man('kutuzov', { space: 'izba', pose: 'talk', at: [4, -2], turn: 90 }));
    expect(a.length).toBeGreaterThan(1000); expect(b).toEqual(a);
    /* and at the record's own height, whatever height the scene wrote for him */
    const top = (f: Figure): number => { const v = headOf(f); let y = 0; for (let i = 1; i < v.length; i += 3) y = Math.max(y, v[i]!); return y; };
    expect(top(man('barclay', { height: 1.6 }))).toBeCloseTo(top(man('barclay', { height: 1.85 })), 6);
    expect(top(man('barclay'))).toBeGreaterThan(top(man('dokhturov')) + 0.12);
  });

  it('Kutuzov wears a frock coat without epaulettes, his sash over the shoulder, and a cap out of doors only', () => {
    /* gold on the left shoulder (the epaulette's bullion: the scarf of black and orange silk crosses the right one, P-10); white over the crown (the forage cap) */
    const read = (f: Figure) => {
      const b = buildPeople([f])!, g = b.mesh.geometry, at = g.getAttribute('position'), c = g.getAttribute('color'), st = g.getAttribute('aStuff'), s = (f.height ?? likenessOf(f.id)?.height ?? 1.68) / 1.7;
      let gold = 0, cap = 0;
      for (let i = 0; i < at.count; i++) {
        const y = at.getY(i) / s, x = -at.getX(i) / s, r = c.getX(i), gg = c.getY(i), bl = c.getZ(i);
        if (y > 1.33 && y < 1.46 && x > 0.15 && r > 0.25 && r > bl * 2.2 && gg > bl * 1.5) gold++;
        /* (P-20: the cap's own cloth, not his hair, which Vendramini's plate of 1813 shows white over the crown) */
        if (y > 1.67 && r > 0.6 && gg > 0.6 && bl > 0.55 && (!st || st.getX(i) !== STUFF.hair)) cap++;
      }
      b.dispose();
      return { gold, cap };
    };
    expect(read(man('general-a', { space: 'izba' })).gold).toBeGreaterThan(25);
    expect(read(man('kutuzov', { space: 'izba' })).gold).toBe(0);
    expect(read(man('kutuzov', { space: 'izba' })).cap).toBe(0);
    expect(read(man('kutuzov', { space: 'street' })).cap).toBeGreaterThan(50);
  });

  it('the people of the council at Fili are each their own: no two heads alike', async () => {
    const council = ((await ROOM_SCENES['fili-1812']!()).people ?? []).filter((f) => f.space === 'izba' && f.dress === 'general-1812');
    const heads = council.map((f) => headOf(f).join(','));
    expect(new Set(heads).size).toBe(council.length);
  });
});

describe('the nameless of a scene', () => {
  it('no two of one dress in a scene share a look: hair, its way and the face differ by more than a hair', async () => {
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const people = inScene(id, ((await load()).people ?? []).filter((f) => !likenessOf(f.id)));
      for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
        const a = people[i]!, b = people[j]!;
        if (a.dress !== b.dress || a.id === b.id) continue;
        const sa = signatureOf(a), sb = signatureOf(b), d = Math.hypot(...sa.map((x, k) => x - sb[k]!));
        expect(d, `${id}: ${a.id} and ${b.id}`).toBeGreaterThan(0.25);
      }
    }
  });
  it('their hair is of more than one colour where the dress gives one', async () => {
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const people = inScene(id, ((await load()).people ?? []).filter((f) => !likenessOf(f.id) && DRESSES[f.dress].hat !== 'wig'));
      if (people.length < 6) continue;
      const tones = new Set(people.map((f) => { const s = signatureOf(f); return new THREE.Color(s[13]! / 3, s[14]! / 3, s[15]! / 3).getHexString(); }));
      expect(tones.size, id).toBeGreaterThan(3);
    }
  });
  it('are each their own scene\'s: no one of them is met in another scene with the same face', async () => {
    const all: (Figure & { scene: string })[] = [];
    for (const [id, load] of Object.entries(ROOM_SCENES)) all.push(...inScene(id, ((await load()).people ?? []).filter((f) => !likenessOf(f.id))).map((f) => ({ ...f, scene: id })));
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i]!, b = all[j]!;
      if (a.dress !== b.dress || a.id === b.id || a.scene === b.scene) continue;
      const sa = signatureOf(a), sb = signatureOf(b), d = Math.hypot(...sa.map((x, k) => x - sb[k]!));
      expect(d, `${a.id} and ${b.id}`).toBeGreaterThan(0.25);
    }
  });
});

/** What tells one historical person from another at a glance, from the record alone: the face's traits, the hair (its colour, grey, how
 *  far gone, its way), a beard or a moustache, a pince-nez, the height and the build. */
const lookOf = (l: Likeness): number[] => {
  const f = l.face, h = l.hair, c = new THREE.Color(h.colour), b = l.beard;
  return [f.wide ?? 1, f.jaw ?? 1, f.long ?? 1, f.noseLen ?? 1, f.hook ?? 0, f.noseW ?? 1, f.lips ?? 1, f.chin ?? 0, f.cheek ?? 0, f.browH ?? 0, f.browThick ?? 1,
    f.eyeGap ?? 1, f.eyeSize ?? 1, f.lid ?? 0, c.r * 3, c.g * 3, c.b * 3, h.grey ?? 0, h.bald ?? 0, h.crown ?? 0, h.temple ?? 0, h.volume ?? 0, h.curl ?? 0,
    h.fringe ?? 0, (h.part ?? 0) / 2, h.burn ?? 0, b ? 1 + Math.min(1, b.len * 10) : 0, l.moustache || b ? 1 : 0, l.pinceNez ? 1 : 0, (l.height - 1.7) * 5, l.stout];
};
describe('the historical people of all the scenes', () => {
  it('no two of them look alike: each record is its own face, wherever the two stand', () => {
    for (let i = 0; i < LIKENESSES.length; i++) for (let j = i + 1; j < LIKENESSES.length; j++) {
      const a = LIKENESSES[i]!, b = LIKENESSES[j]!, la = lookOf(a), lb = lookOf(b);
      /* H-44: one man at two moments of his life (Lenin shaved in October 1917) is himself */
      if (a.name === b.name && a.born === b.born) continue;
      expect(Math.hypot(...la.map((x, k) => x - lb[k]!)), `${a.id} and ${b.id}`).toBeGreaterThan(0.45);
    }
  });
  it('every named person of the revolution\'s scenes has a record: the ministers at the Winter Palace, the Ipatiev house, Pskov, the station, the First Duma', async () => {
    const named: Record<string, string[]> = {
      'winter-palace-1917': ['antonov', 'chudnovsky', 'konovalov', 'malyantovich', 'kartashev', 'kishkin', 'nikitin', 'maslov', 'liverovsky', 'tretyakov', 'bernatsky', 'verderevsky', 'tereshchenko', 'gvozdev', 'palchinsky'],
      'ipatiev-1918': ['botkin', 'trupp', 'demidova', 'kharitonov', 'sednev'],
      'pskov-1917': ['guchkov', 'shulgin', 'naryshkin'],
      'finland-station-1917': ['chkheidze', 'sukhanov', 'skobelev'],
      'tauride-duma-1906': ['muromtsev', 'petrunkevich', 'onipko', 'kokovtsov', 'korolenko'],
    };
    for (const [scene, ids] of Object.entries(named)) {
      const here = new Set(((await ROOM_SCENES[scene]!()).people ?? []).map((f) => f.id));
      for (const id of ids) { expect(here.has(id), `${scene}: ${id}`).toBe(true); expect(likenessOf(id), id).toBeDefined(); }
    }
  });
});

describe('the commanders on the field (P-7)', () => {
  it('are the men of the 1:1 scenes: the height, the build, the hair, the beard of the likeness record', () => {
    for (const id of ['kutuzov', 'napoleon', 'bagration', 'barclay', 'raevsky', 'bennigsen', 'konovnitsyn', 'uvarov', 'dokhturov', 'alexander-i']) {
      const like = likenessOf(id)!, look = fieldLook(undefined, id);
      expect(look.height, id).toBeCloseTo(like.height / 1.7, 5);
      expect(look.girth, id).toBeCloseTo(0.93 + 0.27 * like.stout, 5);
      expect(look.hair, id).toBe(true);
      expect(look.bald, id).toBe(Math.max(like.hair.bald ?? 0, like.hair.crown ?? 0));
      expect(look.beard, id).toBe(like.beard?.len ?? 0);
      expect(look.colours.get(22), id).toBe(`#${like.hair.colour.toString(16).padStart(6, '0')}`);
    }
    /* Kutuzov is stout, Barclay tall and lean and bald to the crown: not one figure twice (P-20: Kutuzov's lifetime portraits — Cardelli's
       profile, Orłowski's of 1812, Hopwood's of 1813 — show grey hair over the whole head, gone back from a high forehead, not a bald crown) */
    const k = fieldLook(undefined, 'kutuzov'), b = fieldLook(undefined, 'barclay');
    expect(k.girth).toBeGreaterThan(b.girth);
    expect(k.bald).toBeGreaterThan(0.2);
    expect(b.bald - k.bald).toBeGreaterThan(0.5);
  });
  it('a man without a record keeps the look of his package', () => {
    const look = fieldLook(undefined, 'someone-unknown');
    expect(look.height).toBe(1);
    expect(look.bald).toBe(0);
  });
  it('every commander who stands at a field\'s headquarters has a record: Wittgenstein, Oudinot, Osterman, Murat, Eugène, Davout, Ney among them', () => {
    const ids = new Set<string>();
    const walk = (o: unknown): void => {
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'personId' && typeof v === 'string') ids.add(v); else walk(v); }
    };
    const all = battles1812 as unknown as { battles?: { hq?: unknown }[] } | { hq?: unknown }[];
    for (const b of Array.isArray(all) ? all : Object.values(all.battles ?? all)) walk((b as { hq?: unknown }).hq);
    walk(austerlitz.hq);
    expect(ids.size).toBeGreaterThanOrEqual(13);
    for (const id of ids) expect(likenessOf(id), id).toBeDefined();
    expect(likenessOf('osterman')?.id).toBe('ostermann');
  });
  it('no two nameless of one dress in a scene share a face: the face alone, without the hair, differs by more than a glance (P-8)', async () => {
    const K: [string, number][] = [['wide', 0.17], ['jaw', 0.25], ['long', 0.13], ['noseLen', 0.32], ['hook', 1], ['noseW', 0.4], ['lips', 0.56], ['mouth', 0.28], ['chin', 1.5], ['browH', 1.7], ['browSlant', 1.8], ['eyeSize', 0.26], ['lid', 0.62]];
    let pairs = 0;
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s = await load(), ppl = inScene(id, (s.people ?? []).filter((f) => !likenessOf(f.id)));
      const v = ppl.map((f) => { const fc = faceFor(f, 0, s.year) as unknown as Record<string, number | undefined>; return K.map(([k, r]) => (fc[k] ?? 0) / r); });
      for (let i = 0; i < ppl.length; i++) for (let j = i + 1; j < ppl.length; j++) {
        if (ppl[i]!.dress !== ppl[j]!.dress) continue;
        pairs++;
        const d = Math.sqrt(v[i]!.reduce((a, x, k) => a + (x - v[j]![k]!) ** 2, 0) / K.length);
        expect(d, `${ppl[i]!.id} ~ ${ppl[j]!.id}`).toBeGreaterThan(0.12);
      }
    }
    expect(pairs).toBeGreaterThan(1000);
  });
});

describe('the build of a person (P-9)', () => {
  const stand = (id: string, dress: string): Figure => ({ id, space: 's', dress, pose: 'stand', at: [0, 0], turn: 0, note: { text: 'x', provenance: [] } } as unknown as Figure);
  /* the farthest point forward over the belly and the highest point of the neck below the jaw (m, at the scene's scale) */
  const measure = (id: string, dress: string): { belly: number; chest: number } => {
    const p = buildPeople([stand(id, dress)], { year: 1812 })!, at = p.mesh.geometry.getAttribute('position');
    let belly = 0, chest = 0;
    for (let i = 0; i < at.count; i++) { const y = at.getY(i), z = at.getZ(i); if (y > 1 && y < 1.12) belly = Math.min(belly, z); if (y > 1.22 && y < 1.32) chest = Math.min(chest, z); }
    p.dispose();
    return { belly: -belly, chest: -chest };
  };
  it('the stout of 1812 stand out of their dress: Napoleon by Constant, Kutuzov by Wilson, Ermolov by Pushkin', () => {
    const plain = measure('nobody-p9', 'fr-guard-chasseur'), napoleon = measure('napoleon', 'fr-guard-chasseur');
    expect(napoleon.belly - plain.belly).toBeGreaterThan(0.05);
    expect(napoleon.chest - plain.chest).toBeGreaterThan(0.01);
    const general = measure('nobody-p9', 'general-1812'), kutuzov = measure('kutuzov', 'general-1812'), ermolov = measure('ermolov', 'general-1812');
    expect(kutuzov.belly - general.belly).toBeGreaterThan(0.06);
    expect(ermolov.chest - general.chest).toBeGreaterThan(0.015);
  });
  it('every build rests on a source of the card, and stays within reason', () => {
    for (const l of LIKENESSES.filter((x) => x.build)) {
      const b = l.build!;
      expect(l.sources.some((s) => s.kind === 'words'), l.id).toBe(true);
      expect(b.head ?? 1).toBeGreaterThan(0.94); expect(b.head ?? 1).toBeLessThan(1.08);
      expect(b.neck ?? 0).toBeGreaterThanOrEqual(0); expect(b.neck ?? 0).toBeLessThan(0.035);
      expect(b.chest ?? 0).toBeLessThanOrEqual(1); expect(b.belly ?? 0).toBeLessThanOrEqual(1);
    }
  });
});

describe('Kutuzov and Napoleon by their dress (P-10)', () => {
  const stand = (id: string, dress: string): Figure => ({ id, space: 'izba', dress, pose: 'stand', at: [0, 0], turn: 0, note: { text: 'x', provenance: [] } } as unknown as Figure);
  const count = (f: Figure, keep: (x: number, y: number, z: number, r: number, g: number, b: number) => boolean): number => {
    const p = buildPeople([f], { year: 1812 })!, at = p.mesh.geometry.getAttribute('position'), c = p.mesh.geometry.getAttribute('color');
    let n = 0;
    for (let i = 0; i < at.count; i++) if (keep(at.getX(i), at.getY(i), at.getZ(i), c.getX(i), c.getY(i), c.getZ(i))) n++;
    p.dispose();
    return n;
  };
  const dark = (r: number, g: number, b: number): boolean => r < 0.08 && g < 0.12 && b < 0.1, white = (r: number, g: number, b: number): boolean => r > 0.6 && g > 0.6 && b > 0.55;
  it('Kutuzov\'s frock coat closes over his thighs in front, where a general\'s tailcoat shows the breeches', () => {
    const front = (x: number, y: number, z: number, r: number, g: number, b: number): boolean => y > 0.62 && y < 0.85 && z < -0.12 && Math.abs(x) < 0.06 && dark(r, g, b);
    expect(count(stand('kutuzov', 'general-1812'), front)).toBeGreaterThan(10);
    expect(count(stand('nobody-p10', 'general-1812'), front)).toBe(0);
  });
  it('Napoleon\'s coat stands open on the white waistcoat, with a star on the left breast', () => {
    const waistcoat = (x: number, y: number, z: number, r: number, g: number, b: number): boolean => y > 1.1 && y < 1.33 && Math.abs(x) < 0.04 && z < -0.11 && white(r, g, b);
    expect(count(stand('napoleon', 'fr-guard-chasseur'), waistcoat)).toBeGreaterThan(20);
    expect(count(stand('nobody-p10', 'fr-guard-chasseur'), waistcoat)).toBe(0);
    const star = (x: number, y: number, z: number, r: number, g: number, b: number): boolean => x < -0.08 && x > -0.17 && y > 1.13 && y < 1.25 && z < -0.1 && white(r, g, b);
    expect(count(stand('napoleon', 'fr-guard-chasseur'), star)).toBeGreaterThan(10);
  });
});
