/* F-44: three places of А. С. Норов's recollections set where he is to be believed — the Guard artillery in reserve on the morning of Borodino
   (data/stories/reserve-borodino-1812.ts; field3d/vignettes.ts `rolls`). The same rules as the other people among the ranks (tests/vignettes.test.ts),
   and its own: nothing is put into anyone's mouth, the one sentence of his that is quoted is the research base's, and the ball rolls as a ball does. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { withStories } from '../src/core/stories';
import { VIGNETTES as FIELD } from '../src/data/stories/borodino-1812';
import { BALL, SOURCES, VIGNETTES } from '../src/data/stories/reserve-borodino-1812';
import { PARK_FAR } from '../src/field3d/vignettes';
import { beatAt, placeAt } from '../src/field3d/room/gait';
import { rollAt } from '../src/field3d/vignettes';
import type { Figure, RoomScene } from '../src/types/sandbox';

const base = join(__dirname, '..', '..', 'data', 'research', 'armies-1812');
const table = JSON.parse(readFileSync(join(base, 'demography.json'), 'utf8')) as { sources: Record<string, { title: string; url?: string }>; emotions: { source: string; pages: string; witness_says: string; read: string }[] };
const readme = readFileSync(join(base, 'README.md'), 'utf8');
const v = VIGNETTES[0]!, people = withStories({ id: v.id, people: v.people } as unknown as RoomScene, v.tales).people! as Figure[];
const notes = [...people.flatMap((p) => [p.note, ...(p.does ?? []).map((d) => d.note)]), ...v.tales.stories.map((s) => s.tells)];

describe('the Guard artillery in reserve, after Норов', () => {
  it('it is there from before six till nine, by Князьково, and shares no name with the people at the flèches', () => {
    expect(v.from).toBe(345); expect(v.to).toBe(540);
    /* within some four hundred metres of the village's point of the roster (55.523763, 35.849713) */
    const north = (55.523763 - v.at.lat) * 111200, east = (35.849713 - v.at.lng) * 111200 * Math.cos((55.52 * Math.PI) / 180);
    expect(Math.hypot(north, east)).toBeLessThan(420);
    expect(new Set(v.people.map((p) => p.id)).size).toBe(v.people.length);
    for (const other of FIELD) { expect(other.id).not.toBe(v.id); if (other.from < v.to && v.from < other.to) expect(other.people.filter((p) => v.people.some((q) => q.id === p.id))).toEqual([]); }
  });

  it('every person, doing and story names Норов\'s page and says what is ours; the pages are those the research base read on the pictures', () => {
    const src = table.sources['norov-1903']!;
    expect(SOURCES[0]).toMatchObject({ id: 'norov-1903', title: src.title, url: src.url });
    const read = table.emotions.filter((e) => e.source === 'norov-1903');
    expect(read.every((e) => e.read === 'page_image')).toBe(true);
    expect(read.some((e) => e.pages === '45' && /водка в крышке манерки/.test(e.witness_says))).toBe(true);
    expect(read.some((e) => e.pages === '45' && /кланяются ядрам, старые бойцы велят не кланяться/.test(e.witness_says))).toBe(true);
    expect(readme).toMatch(/медленно катящееся ядро и рука капитана Полиньяка, с\. 45–46/);
    for (const n of notes) {
      expect(n.text).toBeTruthy(); expect(n.basis).toBeTruthy(); expect(n.provenance.length).toBeGreaterThan(0);
      for (const q of n.provenance) { if (q.sourceId === 'nilus-1904') { expect(q.citationDetail).toBe('с. 20'); expect(q.certainty).toBe('S'); continue; } expect(q.sourceId).toBe('norov-1903'); expect(q.citationDetail).toMatch(/^с\. (45|45—46|55)$/); }
      /* (every note still stands on Норов's page) */
      expect(n.provenance.some((q) => q.sourceId === 'norov-1903')).toBe(true);
      expect(['mentioned', 'reconstruction']).toContain(n.evidence);
    }
    /* each of the four stories says that the spot and the minutes are ours */
    for (const s of v.tales.stories) expect(s.tells.basis, s.id).toMatch(/место и минуты — наши/);
    expect(v.tales.stories.map((s) => s.id)).toEqual(['lid', 'bow', 'ball', 'idle', 'company']);
    expect(SOURCES.map((s) => s.id)).toEqual(['norov-1903', 'nilus-1904']);
  });

  it('nothing is put into anyone\'s mouth; the one sentence quoted is the research base\'s, with his name', () => {
    for (const p of people) for (const d of p.does ?? []) expect(d.says, p.id).toBeUndefined();
    const said = table.emotions.find((e) => e.source === 'norov-1903' && e.pages === '55')!.witness_says;
    expect(said).toBe('«гораздо веселее под этим сильным огнём, чем в резерве»');
    const quoted = notes.flatMap((n) => [...`${n.text} ${n.basis ?? ''}`.matchAll(/«[^»]*»/g)].map((m) => m[0]));
    /* what stands in quotation marks: his sentence, and the names of a book and an article */
    for (const q of new Set(quoted)) expect(['«…гораздо веселее под этим сильным огнём, чем в резерве»', '«гораздо веселее под этим сильным огнём, чем в резерве»', '«Военной энциклопедии»', '«Бородино»']).toContain(q);
    const idle = v.tales.stories.find((s) => s.id === 'idle')!;
    expect(idle.tells.text).toContain(said.slice(1, -1)); expect(idle.tells.text).toMatch(/напишет Норов/);
    /* Captain Полиньяк is not named on the screen: his sentence is not read here word for word */
    for (const n of notes) expect(n.text).not.toMatch(/Полиньяк/);
    expect(v.tales.stories.find((s) => s.id === 'ball')!.tells.basis).toMatch(/фраза о капитане Полиньяке дословно здесь не сверена/);
  });

  it('each has one part, walks no faster than a man, and keeps out of the others', () => {
    for (const p of v.people) expect(v.tales.stories.filter((s) => s.cast[p.id]).length, p.id).toBe(1);
    for (const s of v.tales.stories) for (const [who, part] of Object.entries(s.cast)) { expect(part.steps[0]!.t, `${s.id}/${who}`).toBe(0); for (let n = 1; n < part.steps.length; n++) expect(part.steps[n]!.t, `${s.id}/${who}`).toBeGreaterThan(part.steps[n - 1]!.t); }
    for (const p of people) expect([...Array(80).keys()].some((t) => beatAt(p, t)), p.id).toBe(true);
    for (let t = 0; t < 600; t += 0.5) {
      const at = people.map((p) => placeAt(p, t)), next = people.map((p) => placeAt(p, t + 0.5));
      at.forEach((a, i) => { expect(Math.hypot(a.x - next[i]!.x, a.z - next[i]!.z) / 0.5, `${people[i]!.id} at ${t}`).toBeLessThan(2.2);
        for (let j = i + 1; j < at.length; j++) expect(Math.hypot(a.x - at[j]!.x, a.z - at[j]!.z), `${people[i]!.id}, ${people[j]!.id} at ${t}`).toBeGreaterThan(0.8); });
    }
  });

  it('the ball comes rolling, ever slower, passes a step before him as he is pulled back, and lies still; it runs nobody down', () => {
    expect(v.rolls).toEqual([BALL]);
    expect(rollAt(BALL, BALL.from - 0.1)).toBeNull(); expect(rollAt(BALL, BALL.to + 0.1)).toBeNull();
    const speed = (t: number): number => { const a = rollAt(BALL, t)!, b = rollAt(BALL, t + 0.1)!; return Math.hypot(b.x - a.x, b.z - a.z) / 0.1; };
    /* a spent ball: a brisk walk when it comes into sight, a slow step where the men are */
    expect(speed(BALL.from)).toBeGreaterThan(3); expect(speed(BALL.from)).toBeLessThan(5);
    for (let t = BALL.from; t < BALL.stops - 0.3; t += 0.5) expect(speed(t + 0.5), `at ${t}`).toBeLessThan(speed(t));
    expect(rollAt(BALL, BALL.stops + 1)!.still).toBe(true); expect(speed(BALL.stops + 1)).toBe(0);
    /* it has turned as far as it has rolled */
    const end = rollAt(BALL, BALL.stops)!; expect(end.far).toBeCloseTo(Math.hypot(BALL.path[1][0] - BALL.path[0][0], BALL.path[1][1] - BALL.path[0][1]), 6);
    /* Норов has stepped out to it when it goes by him: within two paces, slower than a walking man, and it touches no one at any moment */
    const norov = people.find((p) => p.id === 'norov')!;
    let nearest = 9, when = 0;
    for (let t = BALL.from; t < BALL.to; t += 0.1) {
      const b = rollAt(BALL, t)!;
      for (const p of people) { const q = placeAt(p, t), d = Math.hypot(q.x - b.x, q.z - b.z); expect(d, `${p.id} at ${t.toFixed(1)}`).toBeGreaterThan(0.55); if (p === norov && t < BALL.stops && d < nearest) { nearest = d; when = t; } }
    }
    expect(nearest).toBeLessThan(1.6); expect(when).toBeGreaterThan(30.5); expect(when).toBeLessThan(34.5); expect(speed(when)).toBeLessThan(1.3);
    /* and at the end it settles into the ground, not vanishing at a stroke */
    expect(rollAt(BALL, BALL.to - 7)!.sunk).toBe(0); expect(rollAt(BALL, BALL.to - 3)!.sunk).toBeGreaterThan(0.3); expect(rollAt(BALL, BALL.to - 0.01)!.sunk).toBeGreaterThan(0.99);
  });

  it('after he is pulled back the two do not stand like posts: a breath, a gesture at the ball, a look at it where it lies', () => {
    const norov = people.find((p) => p.id === 'norov')!, officer = people.find((p) => p.id === 'ofitser')!;
    const at = (f: Figure, t: number): string | null => { const b = beatAt(f, t); return b ? f.does![b.does]!.note.text : null; };
    expect(at(norov, 40)).toBe('Перевёл дух.'); expect(at(officer, 39)).toBe('Показывает на ядро: и такое отрывает ногу.');
    expect(at(norov, 47)).toBe('Слушает. Запомнит на всю жизнь.'); expect(at(norov, 60)).toBe('Подошёл и смотрит на ядро. Рукой не трогает.');
    expect(at(norov, 91)).toBe('Оглянулся на ядро ещё раз.');
    /* he goes to it and does not touch it: a pace away, while it lies still */
    const q = placeAt(norov, 60), b = rollAt(BALL, 60)!; expect(b.still).toBe(true); expect(Math.hypot(q.x - b.x, q.z - b.z)).toBeGreaterThan(0.7); expect(Math.hypot(q.x - b.x, q.z - b.z)).toBeLessThan(1.3);
    /* between the pull and the end of the telling neither is at one thing for longer than half a minute but at his place, looking out */
    for (const f of [norov, officer]) { let was = '', since = 0; for (let t = 34; t < 100; t += 0.5) { const now = at(f, t) ?? 'on the way'; if (now !== was) { was = now; since = t; } if (!/Смотрит, что впереди|Ждёт приказа/.test(now)) expect(t - since, `${f.id}: ${now}`).toBeLessThan(30); } }
  });

  it('a company stands about them: twelve guns in a row by the measure of a light company, each with its team; the card says what is ours', () => {
    const park = v.park!, guns = park.filter((q) => q.kind === 'gun'), horses = park.filter((q) => q.kind === 'horse'), men = park.filter((q) => q.kind === 'man');
    /* eleven stand still, the twelfth is the scene's own gun: eight metres apart, muzzles to the west */
    expect(guns.length + v.things!.filter((q) => q.kind === 'gun').length).toBe(12);
    const row = [...guns.map((q) => q.at[1]), 0].sort((a, b) => a - b);
    for (let i = 1; i < row.length; i++) expect(row[i]! - row[i - 1]!).toBe(8);
    for (const q of guns) { expect(q.at[0]).toBe(0); expect(q.turn).toBe(90); }
    expect(horses.length).toBe(48); expect(new Set(horses.map((q) => q.tone)).size).toBeGreaterThan(3);
    expect(men.length).toBeGreaterThan(30); expect(men.length).toBeLessThan(50);
    /* those by the two guns next to the scene's own are people of the scene, not standing shapes */
    for (const q of men) if (q.at[0] < 8) expect(Math.abs(q.at[1]) > 12, JSON.stringify(q.at)).toBe(true);
    expect(v.people.filter((p) => /^kanonir-[c-g]$/.test(p.id)).length).toBe(5);
    /* nothing of it stands where anyone of the scene stands or goes, or where the ball rolls */
    for (let t = 0; t < 300; t += 0.5) {
      const at = people.map((p) => placeAt(p, t)), ball = rollAt(BALL, t);
      for (const q of park) { const reach = q.kind === 'gun' ? 1.3 : q.kind === 'horse' ? 1.0 : 0.5;
        at.forEach((a, i) => expect(Math.hypot(a.x - q.at[0], a.z - q.at[1]), `${people[i]!.id} and a ${q.kind} at ${t}`).toBeGreaterThan(reach));
        if (ball) expect(Math.hypot(ball.x - q.at[0], ball.z - q.at[1])).toBeGreaterThan(reach); }
    }
    /* the far ones are in the plainer shapes, so the frame is kept */
    expect(park.filter((q) => Math.hypot(q.at[0], q.at[1]) > PARK_FAR).length).toBeGreaterThan(park.length * 0.4);
    const told = v.tales.stories.find((s) => s.id === 'company')!;
    expect(told.tells.evidence).toBe('reconstruction');
    expect(told.tells.basis).toMatch(/Сколько орудий было в роте Норова, источники этой сценки не говорят\. Лёгкая пешая рота — восемь шестифунтовых пушек и четыре четвертьпудовых единорога \(Нилус, с\. 20\)/);
    expect(told.tells.basis).toMatch(/Передки, упряжки, ездовые, расстояния и занятия людей — наше допущение/);
    /* the cartridge's own record of the 6-pounder says the same of a light company */
    const eq = readFileSync(join(__dirname, '..', 'src', 'data', 'eras', '1812', 'equipment.generated.json'), 'utf8');
    expect(eq).toContain('лёгкая пешая рота — восемь 6-фунтовых пушек и четыре ¼-пудовых единорога, конная — по шесть тех и других (Нилус, с. 20)');
  });

  it('the ground bears them: earth worn bare at the guns and the teams, ruts to the east, sward and tufts about', () => {
    const g = v.ground!;
    expect(g.sward).toBe(30); expect(g.tufts).toBeGreaterThan(5000);
    expect(g.trodden!.length).toBe(14); expect(g.ruts!.length).toBe(7);
    for (const [a, b] of g.ruts!) { expect(a[0]).toBeGreaterThan(14); expect(b[0]).toBeGreaterThan(a[0] + 10); expect(Math.abs(b[1] - a[1])).toBeLessThan(3); }
    const src = readFileSync(join(__dirname, '..', 'src', 'field3d', 'vignettes.ts'), 'utf8');
    for (const name of ["m.name = 'park'", "m.name = 'sward'", "earth.mesh.name = 'soil'", "m.name = 'tufts'"]) expect(src).toContain(name);
    expect(src).toContain('this.soil?.dispose(); this.grassy?.dispose(); this.blades?.dispose();');
    /* nothing of the ground's paint is finer than the eye can tell where it lies (a finer pattern boils as one walks), and the grass is lit as grass,
       not as a surface with a slope */
    expect(src).toContain('float px = max(length(dFdx(w.xz)), length(dFdy(w.xz)));');
    expect(src).toContain("const m = new THREE.Mesh(g, this.grassy); m.name = 'tufts';");
    expect(src).toMatch(/vec3 col = vC \* \(mix\(uGround, uSky, \.6\) \* \(\.5 \+ \.5 \* vT\) \+ uSunColour \* \(\.3 \+ \.5 \* vT\) \* lit\);/);
  });

  it('the two officers do not walk into one another: an arm\'s length when he is pulled back, and more than a pace apart after', () => {
    const n = people.find((p) => p.id === 'norov')!, o = people.find((p) => p.id === 'ofitser')!, far = (t: number): number => { const a = placeAt(n, t), b = placeAt(o, t); return Math.hypot(a.x - b.x, a.z - b.z); };
    let least = 9;
    for (let t = 0; t < BALL.round; t += 0.1) least = Math.min(least, far(t));
    /* the nearest they come is the pull itself: near enough for a hand on a sleeve, not for a shoulder in a shoulder */
    expect(least).toBeGreaterThan(0.8); expect(least).toBeLessThan(0.95);
    for (let t = 37; t < 52; t += 0.5) expect(far(t), `at ${t}`).toBeGreaterThan(1.2);
    /* he is pulled away from the one who pulls, not past him */
    expect(far(36)).toBeGreaterThan(far(34.5));
  });

  it('a story is told a sentence at a time, each at its seconds, in the story\'s own words; nothing hangs on the screen for the whole of the scene', () => {
    const words = (s: string): string[] => s.toLowerCase().replace(/[^а-яё\s-]/g, ' ').split(/\s+/).filter((w) => w.length > 1);
    for (const s of v.tales.stories) {
      const lines = v.lines![s.id]!;
      expect(lines, s.id).toBeTruthy(); expect(lines.length, s.id).toBeGreaterThan(0);
      const told = new Set(words(s.tells.text));
      let shown = 0;
      lines.forEach((l, k) => {
        expect(l.from, s.id).toBeGreaterThanOrEqual(0); expect(l.to, s.id).toBeLessThanOrEqual(s.round); expect(l.to - l.from, s.id).toBeGreaterThanOrEqual(5); expect(l.to - l.from, s.id).toBeLessThanOrEqual(11.5);
        /* time for the one to fade before the next comes */
        if (k) expect(l.from - lines[k - 1]!.to, s.id).toBeGreaterThanOrEqual(1.2);
        for (const w of words(l.text)) expect(told.has(w), `${s.id}: «${w}»`).toBe(true);
        /* long enough to be read: a fifth of a second for a word, and two seconds over */
        expect(l.to - l.from, l.text).toBeGreaterThanOrEqual(2 + 0.2 * words(l.text).length);
        shown += l.to - l.from;
      });
      /* every word of the story is said in one of its lines */
      const said = new Set(lines.flatMap((l) => words(l.text)));
      for (const w of told) expect(said.has(w), `${s.id}: «${w}» is not said`).toBe(true);
      expect(shown / s.round, s.id).toBeLessThan(0.3);
    }
    /* the ball's three sentences come with the ball, the step and the gesture */
    const [rolls, steps, why] = v.lines!.ball!;
    expect(rolls!.from).toBeGreaterThan(BALL.from); expect(rolls!.to).toBeLessThan(30.5);
    expect(steps!.from).toBe(30.5); expect(why!.from).toBeGreaterThan(BALL.stops);
    const view = readFileSync(join(__dirname, '..', 'src', 'field3d', 'view.ts'), 'utf8');
    expect(view).toContain("const text = line === undefined ? whole : line || (now - this.taleCame < Math.min(10000, Math.max(5000, 2200 + 55 * whole.length)) ? whole : '');");
    expect(view).toContain("if (on) { el.classList.remove('cg-on'); this.taleOff = now; return; }");
    /* of the stories in the look, the one with a sentence to say just now is turned to and heard out; and the whole of a story is said to a newcomer
       once for a stay by the scene, not each time the head turns */
    expect(view).toContain('const speaks = !!q?.line, mine = !!q && q.id === this.taleNow, far = p.d * (2 - ahead) - (mine ? (q!.line === undefined || speaks ? 1.6 : 0.4) : 0) - (speaks ? 1 : 0);');
    expect(view).toContain('this.taleCame = this.taleMet.has(id) ? -1e9 : now; if (id) this.taleMet.add(id); else this.taleMet.clear();');
  });

  it('the scene sounds for one who stands by it, and its card says the sound is a reconstruction', () => {
    expect(v.sounds!.guns).toBeGreaterThan(2500);
    expect(v.tales.stories.find((s) => s.id === 'company')!.tells.basis).toMatch(/Звук сценки — реконструкция: он собран из шумов .*записи 1812 года нет, и голосов в нём нет\./);
    const view = readFileSync(join(__dirname, '..', 'src', 'field3d', 'view.ts'), 'utf8');
    expect(view).toMatch(/const c = this\.camera\.position, s = this\.ranks \? null : this\.vignettes\?\.sounding\(this\.told, c\) \?\? null;/);
    expect(view).toMatch(/const on = !!\(this as unknown as \{ audible\?: boolean \}\)\.audible;\s+if \(on !== this\.sceneSoundOn\) \{ this\.sceneSoundOn = on; this\.sceneSound!\.setOn\(on\); \}/);
    /* a quiet scene is set louder as a whole, to the loudness the scenes are to have (chrono/SOUND.md: about −16 LUFS) */
    expect(v.sounds!.level).toBeGreaterThan(1); expect(v.sounds!.level).toBeLessThan(3);
    expect(view).toContain('scene: { spots: s.spots, walkers: s.walkers, rolls: s.rolls, guns: s.guns, level: s.level } });');
  });

  it('the field reads this file beside the other', () => {
    const src = readFileSync(join(__dirname, '..', 'src', 'field3d', 'vignettes.ts'), 'utf8');
    expect(src).toContain("import('../data/stories/borodino-1812'), import('../data/stories/reserve-borodino-1812')");
    expect(src).toContain('VIGNETTES: [...a.VIGNETTES, ...b.VIGNETTES], SOURCES: [...a.SOURCES, ...b.SOURCES]');
  });
});
