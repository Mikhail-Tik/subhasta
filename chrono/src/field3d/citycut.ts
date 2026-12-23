/* field3d/citycut.ts — the cutting list of a town's film: Moscow from the army's entry to the rain that put the fire out,
   Smolensk through its two days of assault — the same reel as a battle's (field3d/cut.ts: the pace, the flights, the dark
   passages), with a town's grammar of shots.

   A scene is a phase of the town's record (battle.phases), in the order of its hours; a span of rain in the record that falls
   between two phases is a scene of its own, its line the span's own words and sources. The shots:
     · the wide shot — the phase's place from the air, the camera sweeping slowly round it;
     · on the street — a man's eye on an open way between the houses (found in the drawn town itself: where nothing stands
       taller than a man), walking slowly towards the phase's place;
     · from the wall — on the walk of the nearest wall (the Kremlin's, Kitay-gorod's, Smolensk's), between its towers, looking
       out at the place, or along the wall when the place is inside it;
     · the panorama — a long lens on the town from a height: at Moscow the ground's manifest names the bank (the Sparrow Hills),
       and the shot is named after it; elsewhere from the side where a river or a height lies before the town, the eye high
       enough to look into its streets.
   What the screen says is the phase's text and its source; the choice of shots and of the camera's places is the editors'
   (a camera is not a fact), and the card says so. Every pose is a function of the town's minute.

   A phase's place: the features its words name (a name in its title weighs most), the headquarters of a commander it names, the
   town's fire while the words speak of fire; else the place before. */
import { battleClock } from '../core/battle';
import type { EraIndex } from '../core/era';
import { clamp, D2R, smoothstep } from '../core/math';
import type { AtmosphereSpan, TacticalBattle } from '../types/chronoglobe';
import { dayOfYear, localSun } from './common';
import { type Body, bodyDistance, type CutScene, type CutShot, namePattern, Reel, type ShotKind, type Vec } from './cut';
import type { Ground } from './ground';
import type { BlazeSeat, Masonry } from './plan1812';
import { sight } from './sight';

/** What stands on the ground, as drawn: the height of the tallest thing over each cell of a fine grid (0: open ground). */
export interface Built { cell: number; x0: number; z0: number; cols: number; rows: number; h: Float32Array }

/** The drawn town's height map, from the works' own triangles (field3d/works.ts): every triangle sampled every half cell, each
 *  sample marking its cell with the triangle's height over the ground. Made once, when the film starts. */
export function builtFrom(pos: ArrayLike<number>, index: ArrayLike<number> | null, g: Ground, cell = 3, box?: { x0: number; z0: number; x1: number; z1: number }): Built {
  /* the grid covers only what is drawn (a whole ground at 3 m would be tens of millions of cells), or the box it is told */
  let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity;
  if (box) ({ x0: bx0, z0: bz0, x1: bx1, z1: bz1 } = box);
  else for (let k = 0; k + 2 < pos.length; k += 3) { const x = pos[k]!, z = pos[k + 2]!; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (z < bz0) bz0 = z; if (z > bz1) bz1 = z; }
  if (!(bx1 > bx0)) { bx0 = g.x0; bz0 = g.z0; bx1 = g.x0 + cell; bz1 = g.z0 + cell; }
  const x0 = Math.floor(bx0 / cell) * cell - cell * 4, z0 = Math.floor(bz0 / cell) * cell - cell * 4;
  const cols = Math.ceil((bx1 - x0) / cell) + 5, rows = Math.ceil((bz1 - z0) / cell) + 5;
  const h = new Float32Array(cols * rows);
  const n = index ? index.length : pos.length / 3;
  const v = (k: number): number => (index ? index[k]! : k);
  for (let t = 0; t + 2 < n; t += 3) {
    const a = v(t) * 3, b = v(t + 1) * 3, c = v(t + 2) * 3;
    const ax = pos[a]!, az = pos[a + 2]!, bx = pos[b]!, bz = pos[b + 2]!, cx = pos[c]!, cz = pos[c + 2]!;
    const top = Math.max(pos[a + 1]!, pos[b + 1]!, pos[c + 1]!) - g.heightAt((ax + bx + cx) / 3, (az + bz + cz) / 3);
    if (top < 1.2) continue;
    const span = Math.max(Math.hypot(bx - ax, bz - az), Math.hypot(cx - ax, cz - az), Math.hypot(cx - bx, cz - bz));
    const k = Math.max(1, Math.min(400, Math.ceil(span / (cell * 0.5))));
    for (let i = 0; i <= k; i++) for (let j = 0; j <= k - i; j++) {
      const u = i / k, w = j / k, x = ax + (bx - ax) * u + (cx - ax) * w, z = az + (bz - az) * u + (cz - az) * w;
      const ci = Math.floor((x - x0) / cell), cj = Math.floor((z - z0) / cell);
      if (ci < 0 || cj < 0 || ci >= cols || cj >= rows) continue;
      const q = cj * cols + ci;
      if (top > h[q]!) h[q] = top;
    }
  }
  return { cell, x0, z0, cols, rows, h };
}

/** The town's fire at a minute as one glow (the records' seats, as field3d/blaze.ts burns them: each between its hours, rising
 *  and falling over a quarter of an hour either side): the seats' weighted middle, how far they spread, how strong together. */
export function fireGlow(seats: readonly BlazeSeat[], m: number): { x: number; z: number; r: number; k: number } {
  let W = 0, X = 0, Z = 0, S = 0;
  const on = (q: BlazeSeat): number => smoothstep(q.from - 15, q.from + 15, m) * (1 - smoothstep(q.to - 15, q.to + 15, m)) * q.strength;
  for (const q of seats) { const o = on(q); if (o <= 0) continue; const w = o * q.r * q.r; W += w; X += q.x * w; Z += q.z * w; }
  if (W <= 0) return { x: 0, z: 0, r: 1000, k: 0 };
  X /= W; Z /= W;
  for (const q of seats) { const o = on(q); if (o > 0) S += o * q.r * q.r * ((q.x - X) ** 2 + (q.z - Z) ** 2 + q.r * q.r); }
  return { x: X, z: Z, r: Math.sqrt(S / W) + 250, k: Math.min(1, Math.sqrt(W) / 400) };
}

export interface CityCutOptions {
  ground: Ground;
  battle: TacticalBattle;
  ix: EraIndex;
  masonry: Masonry | null;
  blazes: readonly BlazeSeat[];
  built: Built | null;
  /** where trees stand (0..1), for the lines of sight */
  wood?: ((x: number, z: number) => number) | null;
  /** the men at the battle's second (the units of the record, where it has any) */
  bodies?: ((sec: number) => Body[]) | null;
  /** where a house of the quarters stands (City.solidAt): no eye in one, and a street is a way between them */
  solid?: ((x: number, z: number) => boolean) | null;
}

interface Plan {
  phase: number; air?: AtmosphereSpan; m: number; title: string; text: string; start: number; end: number; place: { x: number; z: number }; fire: boolean;
  /** the place the words name first, when it lies far from the scene's place (Napoleon leaves the Kremlin for the Petrovsky palace) */
  alt?: { x: number; z: number };
  /** the words look at the town from a height («с холма»): the panorama, not named after a place the words do not name */
  hill: boolean;
}
/** the panorama's place: the ground's height there, how high over it the eye starts, its name, the lens (vertical, degrees) that
 *  takes in the town */
interface Pano { x: number; z: number; y: number; eye: number; label: string; fov: number }
const V = (x: number, y: number, z: number): Vec => ({ x, y, z });
const norm = (s: string): string => s.replace(/ё/g, 'е').replace(/Ё/g, 'Е');
const FIRE_WORDS = /огон|огн|пожар|плам|гор[яи]т|горящ|загора|зарев|искр|головн|дым/i;
const HILL_WORDS = /с холма|с высот|с горы|видна вся окрестность/i;
const GAP = 240;

export class CityCut extends Reel {
  private readonly o: CityCutOptions;
  private readonly built: Built | null;
  /** the panorama's place and its name, when the relief gives a high bank over the river */
  private pano: Pano | null = null;
  private readonly centre: { x: number; z: number };
  private readonly walls: { name: string; pts: { x: number; z: number }[]; height: number; closed: boolean }[];
  private readonly towers: { x: number; z: number }[];

  constructor(o: CityCutOptions) {
    super(o.ground, o.battle);
    this.flightMax = 8;
    this.o = o;
    this.built = o.built;
    const g = this.g, b = this.b, at = battleClock(b);
    const local = (p: { lat: number; lng: number }): { x: number; z: number } => g.toLocal(p.lat, p.lng);
    this.walls = (o.masonry?.walls ?? []).filter((w) => w.pts.length >= 2).map((w) => {
      const a = w.pts[0]!, z = w.pts[w.pts.length - 1]!;
      return { name: w.name, pts: w.pts, height: w.height, closed: Math.hypot(a.x - z.x, a.z - z.z) < 60 };
    });
    this.towers = (o.masonry?.towers ?? []).map((t) => ({ x: t.x, z: t.z }));
    /* the town's middle: its first wall's middle, else the record's centre */
    const w0 = this.walls[0];
    this.centre = w0 ? { x: w0.pts.reduce((s, p) => s + p.x, 0) / w0.pts.length, z: w0.pts.reduce((s, p) => s + p.z, 0) / w0.pts.length } : local(b.centre);
    this.pano = this.findPanorama();

    /* the phases in order of their hours, and what each names */
    const feats = b.features.filter((f) => f.point).map((f) => ({
      p: local(f.point!), re: [f.name.split(/[:(,]/)[0]!.trim(), ...f.name.split(/[:(,]/)[0]!.trim().split(/\s+/).filter((x) => x.length >= 5)]
        .map((n) => namePattern(n)).filter((r): r is RegExp => !!r),
    }));
    const chiefs = [...new Set(b.hq.map((q) => q.who))].map((who) => ({ who, re: namePattern(who, true) }));
    const plans: Plan[] = b.phases.map((p, i) => ({ phase: i, m: at(p.time, p.date), title: norm(p.title), text: norm(`${p.title} ${p.text}`), start: 0, end: 0, place: this.centre, fire: false, hill: false }));
    /* a span of rain is a scene of its own, at the middle of its full hours, when it falls inside the film */
    for (const sp of b.atmosphere ?? []) {
      if (sp.kind !== 'rain') continue;
      const a = at(sp.from, sp.date), z = at(sp.to, sp.date);
      plans.push({ phase: -1, air: sp, m: Math.round((a + z) / 2), title: '', text: norm(sp.text), start: 0, end: 0, place: this.centre, fire: false, hill: false });
    }
    plans.sort((x, y) => x.m - y.m || x.phase - y.phase);
    const first = plans.findIndex((p) => p.phase >= 0), lastPh = plans.map((p) => p.phase >= 0).lastIndexOf(true);
    const list = plans.filter((_p, i) => i >= first && i <= lastPh);
    let place = this.centre;
    for (const p of list) {
      p.fire = FIRE_WORDS.test(p.text);
      p.hill = HILL_WORDS.test(p.text);
      const named: { x: number; z: number; w: number; at: number }[] = [];
      const body = p.text.slice(p.title.length);
      for (const f of feats) if (f.re.some((r) => r.test(p.text))) {
        const hits = f.re.map((r) => body.search(r)).filter((k) => k >= 0);
        named.push({ ...f.p, w: f.re.some((r) => r.test(p.title)) ? 3 : 1, at: hits.length ? Math.min(...hits) : 1e9 });
      }
      for (const c of chiefs) if (c.re?.test(p.text)) { const h = this.hqOf(c.who, p.m, at); if (h) named.push({ ...h, w: 2, at: 1e9 }); }
      const fire = fireGlow(o.blazes, p.m + 10);
      if (p.fire && fire.k > 0.05) named.push({ x: fire.x, z: fire.z, w: 2, at: 1e9 });
      if (named.length) {
        const W = named.reduce((s, q) => s + q.w, 0);
        place = { x: named.reduce((s, q) => s + q.x * q.w, 0) / W, z: named.reduce((s, q) => s + q.z * q.w, 0) / W };
        /* a scatter of names far apart (a road out of town and the wall): the heaviest one alone */
        if (named.some((q) => Math.hypot(q.x - place.x, q.z - place.z) > 2500)) { const top = [...named].sort((a, c) => c.w - a.w)[0]!; place = { x: top.x, z: top.z }; }
      }
      p.place = place;
      const first = [...named].sort((a, c) => a.at - c.at)[0];
      if (first && first.at < 1e9 && Math.hypot(first.x - place.x, first.z - place.z) > 1500) p.alt = { x: first.x, z: first.z };
    }
    /* the minutes each scene covers: from its hour to the next; phases at one hour share the time to the next evenly */
    for (let i = 0; i < list.length; i++) list[i]!.start = Math.max(list[i]!.m, i ? list[i - 1]!.start + 1.5 : -Infinity);
    for (let i = 0; i < list.length;) {
      let j = i;
      while (j + 1 < list.length && list[j + 1]!.m === list[i]!.m) j++;
      const next = list[j + 1]?.start;
      if (j > i && next !== undefined) {
        const a = list[i]!.start, span = Math.min(next - a, (j - i + 1) * 60);
        for (let k = i; k <= j; k++) list[k]!.start = a + ((k - i) * span) / (j - i + 1);
      }
      i = j + 1;
    }
    for (let i = 0; i < list.length; i++) list[i]!.end = list[i + 1]?.start ?? list[i]!.start + 40;
    this.start = list[0]!.start;
    this.end = list[list.length - 1]!.end;

    /* the scenes and their shots */
    let turn = 1, lastPano = -9;
    const doy = dayOfYear(b.date.start), lat = g.m.origin.lat, lng = g.m.origin.lng;
    const night = (m: number): boolean => localSun(lat, lng, doy + Math.floor(m / 1440), (((m % 1440) + 1440) % 1440) / 60).y < -0.07;
    list.forEach((p, i) => {
      let end = p.end;
      if (end - p.start > GAP) end = p.start + 60;
      const scene: CutScene = { phase: p.phase, a: p.start, b: end, shots: [], place: p.place, ...(p.air ? { air: p.air } : {}) };
      const words = p.air ? p.air.text.length + (p.air.timing?.length ?? 0) * 0.3 : (b.phases[p.phase]!.title.length + b.phases[p.phase]!.text.length);
      const read = clamp(words / 16 + 1.5, 6.5, 15);
      const mid = (p.start + end) / 2, dark = night(mid), glow = fireGlow(o.blazes, mid).k;
      const nearWall = this.wallPoint(p.place) !== null;
      /* the kinds, by what the scene is: the opening sets the town from the height; a night of fire is seen from the height
         and from the wall; a scene of rain is on the street; the others from the air and on the street */
      let kinds: ShotKind[];
      if (i === 0) kinds = ['panorama', 'wide', 'street'];
      else if (p.hill) kinds = ['panorama', 'wide'];
      else if (p.alt) kinds = this.wallPoint(p.alt) ? ['wall', 'wide', 'street'] : ['wide', 'wide', 'street'];
      else if (p.air) kinds = ['street', 'wide'];
      else if (dark && glow > 0.2) kinds = i - lastPano > 2 ? ['panorama', 'wall', 'street'] : ['wall', 'wide', 'street'];
      else kinds = read >= 11 && nearWall ? ['wide', 'wall', 'street'] : ['wide', 'street'];
      kinds = kinds.filter((k, n) => (k !== 'panorama' || this.pano) && (k !== 'wall' || (n === 0 && p.alt ? this.wallPoint(p.alt) !== null : nearWall)));
      if (read < 9.5 && kinds.length > 2) kinds = kinds.slice(0, 2);
      if (kinds.includes('panorama')) lastPano = i;
      const share = kinds.length === 1 ? [1] : kinds.length === 2 ? [0.5, 0.5] : [0.36, 0.32, 0.32];
      let m0 = p.start;
      kinds.forEach((k, n) => {
        const m1 = n === kinds.length - 1 ? end : m0 + (end - p.start) * share[n]!;
        const sec = Math.max(4.5, read * share[n]!);
        /* a scene that names a far place first opens there */
        const shot = this.shot(k, m0, m1, sec, n === 0 && p.alt ? { ...p, place: p.alt } : p, (turn = -turn), dark);
        if (shot) scene.shots.push(shot);
        else if (scene.shots.length) { scene.shots[scene.shots.length - 1]!.b = m1; scene.shots[scene.shots.length - 1]!.seconds += sec; }
        m0 = m1;
      });
      if (!scene.shots.length) scene.shots.push(this.shot('wide', p.start, end, read, p, turn, dark)!);
      this.scenes.push(scene);
      if (end < p.end) {
        const pass: CutScene = { phase: -1, a: end, b: p.end, shots: [], place: p.place };
        pass.shots = [{ kind: 'dark', a: end, b: p.end, seconds: 3.6, label: '', lead: end, pose: () => { throw new Error('dark'); } }];
        this.scenes.push(pass);
      }
    });
    this.finish();
  }

  /* ───────── the shots ───────── */
  private shot(kind: ShotKind, a: number, b: number, seconds: number, p: Plan, turn: number, dark: boolean): CutShot | null {
    const g = this.g, c = p.place, ty = g.heightAt(c.x, c.z);
    const name = this.nameNear(c);
    if (kind === 'wide') {
      /* the classic side of the town: from the panorama's quarter when there is one, else from the south */
      const base = this.pano ? Math.atan2(c.x - this.pano.x, -(c.z - this.pano.z)) / D2R : 0;
      const dist = dark ? 1500 : 1900, pitch = dark ? 17 : 22;
      return { kind, a, b, seconds, label: name ? `Общий план · ${name}` : 'Общий план', lead: a,
        pose: (_m, u) => {
          const s = smoothstep(0, 1, clamp(u, 0, 1.25)), bear = (base + 28 * turn + 16 * turn * (s - 0.5)) * D2R, e = pitch * D2R, d = dist * (1.05 - 0.12 * s);
          return { eye: V(c.x - Math.sin(bear) * d * Math.cos(e), ty + d * Math.sin(e), c.z + Math.cos(bear) * d * Math.cos(e)), at: V(c.x, ty + 20, c.z), fov: 40 };
        } };
    }
    if (kind === 'panorama' && this.pano) {
      const q = this.pano, ax = this.centre.x, az = this.centre.z, ay = g.heightAt(ax, az);
      const L = Math.hypot(ax - q.x, az - q.z) || 1, sx = -(az - q.z) / L, sz = (ax - q.x) / L;
      return { kind, a, b, seconds, label: p.hill ? 'Панорама с высоты' : q.label, lead: a,
        pose: (_m, u) => {
          const s = smoothstep(0, 1, clamp(u, 0, 1.25)), side = (s - 0.5) * 70 * turn;
          /* a slow crane up and a truck across; the lens on the town */
          return { eye: V(q.x + sx * side, q.y + q.eye + 26 * s, q.z + sz * side), at: V(ax + (c.x - ax) * 0.4, ay + 30, az + (c.z - az) * 0.4), fov: q.fov * (1 - 0.16 * s) };
        } };
    }
    if (kind === 'wall') {
      /* looking out at the fire when the words speak of it: the strongest seat burning outside the walls, from the stretch of
         the wall that faces it; else the stretch nearest the place */
      const seat = p.fire ? this.seatOutside((a + b) / 2) : null;
      const w = this.wallPoint(seat ?? c, !!seat);
      if (!w) return null;
      const inside = w.inside && !seat;
      /* out at the place (or the fire), or along the wall to the next tower when the place is inside it */
      const look = seat ?? (inside ? { x: w.x + w.tx * 160, z: w.z + w.tz * 160 } : c);
      const lookY = inside ? w.y + 6 : g.heightAt(look.x, look.z) + 25;
      const ox = w.tx * 4 * turn, oz = w.tz * 4 * turn;
      return { kind, a, b, seconds, label: w.label, lead: a,
        pose: (_m, u) => {
          const s = smoothstep(0, 1, clamp(u, 0, 1.25)), pan = (s - 0.5) * 10 * turn * D2R;
          const dx = look.x - w.x, dz = look.z - w.z, cs = Math.cos(pan), sn = Math.sin(pan);
          return { eye: V(w.x + ox * (s - 0.5), w.y + 1.3, w.z + oz * (s - 0.5)), at: V(w.x + dx * cs - dz * sn, lookY, w.z + dx * sn + dz * cs), fov: 50 };
        } };
    }
    if (kind === 'street') {
      const st = this.streetNear(c, a, b);
      if (!st) return null;
      const where = st.homes === 2 || (!this.o.solid && st.sides) ? 'На улице' : 'С высоты глаз';
      return { kind, a, b, seconds, label: name ? `${where} · ${name}` : where, lead: a,
        pose: (_m, u) => {
          /* a man's slow walk towards the place: eight metres over the shot, the eye at 1.7 m */
          const s = smoothstep(0, 1, clamp(u, 0, 1.25)), x = st.x + st.ux * 8 * s, z = st.z + st.uz * 8 * s;
          const tx = st.x + st.ux * 400, tz = st.z + st.uz * 400;
          return { eye: V(x, g.heightAt(x, z) + 1.7, z), at: V(tx, g.heightAt(st.x, st.z) + 1.7 + st.rise * 400, tz), fov: 56 };
        } };
    }
    return null;
  }

  /** the name of the feature nearest a place (within 900 m), for the shot's label */
  private nameNear(c: { x: number; z: number }): string {
    let best = 900, out = '';
    for (const f of this.b.features) {
      if (!f.point || f.kind === 'river' || f.kind === 'road') continue;
      const q = this.g.toLocal(f.point.lat, f.point.lng), d = Math.hypot(q.x - c.x, q.z - c.z);
      if (d < best) { best = d; out = f.name.split(/[:(,]/)[0]!.trim(); }
    }
    return out;
  }

  private hqOf(who: string, m: number, at: (t: string, d?: string) => number): { x: number; z: number } | null {
    let last: { x: number; z: number } | null = null, lm = -Infinity;
    for (const q of this.b.hq) if (q.who === who) { const t = at(q.time, q.date); if (t <= m + 1 && t > lm) { lm = t; last = this.g.toLocal(q.coord.lat, q.coord.lng); } }
    return last;
  }

  /** The strongest seat of the town's fire burning at a minute outside every closed wall (what one sees from a wall's walk). */
  private seatOutside(m: number): { x: number; z: number } | null {
    let best: { x: number; z: number } | null = null, top = 0;
    for (const q of this.o.blazes) {
      const on = smoothstep(q.from - 15, q.from + 15, m) * (1 - smoothstep(q.to - 15, q.to + 15, m)) * q.strength * q.r * q.r;
      if (on <= top || this.walls.some((w) => w.closed && this.inPoly(q, w.pts))) continue;
      top = on; best = { x: q.x, z: q.z };
    }
    return best;
  }

  /** A place on the walk of the wall nearest the target (within 1.4 km), clear of the towers: where the eye stands, the wall's
   *  direction there, and whether the target is inside that wall. `facing`: the target is out beyond the wall and the eye
   *  takes the stretch that faces it (the nearest stretch from outside, not one across the walled ground). */
  private wallPoint(c: { x: number; z: number }, facing = false): { x: number; z: number; y: number; tx: number; tz: number; inside: boolean; label: string } | null {
    let best: { x: number; z: number; y: number; tx: number; tz: number; inside: boolean; label: string } | null = null, low = facing ? 6000 : 1400;
    for (const w of this.walls) {
      const inside = w.closed && this.inPoly(c, w.pts);
      for (let k = 0; k < w.pts.length - 1; k++) {
        const a = w.pts[k]!, e = w.pts[k + 1]!, L = Math.hypot(e.x - a.x, e.z - a.z);
        if (L < 50) continue;
        for (let f = 0.2; f <= 0.8; f += 0.15) {
          const x = a.x + (e.x - a.x) * f, z = a.z + (e.z - a.z) * f;
          if (this.towers.some((t) => Math.hypot(t.x - x, t.z - z) < 24)) continue;
          /* inside the wall: the walk nearest the place; outside: the stretch that faces it */
          const d = Math.hypot(x - c.x, z - c.z);
          if (d < low) {
            low = d;
            const m = /^Стена\s+(.+)$/i.exec(w.name), fort = /^Крепостная стена/i.test(w.name);
            best = { x, z, y: this.g.heightAt(x, z) + w.height + 1.7, tx: (e.x - a.x) / L, tz: (e.z - a.z) / L, inside, label: m ? `Со стены ${m[1]}` : fort ? 'С крепостной стены' : 'Со стены' };
          }
        }
      }
    }
    return best;
  }
  private inPoly(p: { x: number; z: number }, poly: { x: number; z: number }[]): boolean {
    let on = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i]!, b = poly[j]!;
      if ((a.z > p.z) !== (b.z > p.z) && p.x < ((b.x - a.x) * (p.z - a.z)) / (b.z - a.z) + a.x) on = !on;
    }
    return on;
  }

  /** The drawn height of what stands at a point (the tallest within a cell round it); 0 on open ground. */
  /** what the works and landmarks draw in the one cell of a point (builtAt looks a cell round it) */
  private builtCell(x: number, z: number): number {
    const B = this.built;
    if (!B) return 0;
    const i = Math.floor((x - B.x0) / B.cell), j = Math.floor((z - B.z0) / B.cell);
    return i < 0 || j < 0 || i >= B.cols || j >= B.rows ? 0 : B.h[j * B.cols + i]!;
  }
  builtAt(x: number, z: number): number {
    const B = this.built;
    if (!B) return 0;
    const ci = Math.floor((x - B.x0) / B.cell), cj = Math.floor((z - B.z0) / B.cell);
    let h = 0;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
      if (i < 0 || j < 0 || i >= B.cols || j >= B.rows) continue;
      h = Math.max(h, B.h[j * B.cols + i]!);
    }
    return h;
  }
  private water(x: number, z: number): boolean {
    const g = this.g, i = Math.round((x - g.x0) / g.dx), j = Math.round((z - g.z0) / g.dz);
    if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) return true;
    return (g.marks[j * g.cols + i]! & 4) !== 0;
  }

  /** An open way among the houses near a place: a point on open ground, with houses close on both hands where it can, and the
   *  longest free view towards the place; the eye walks along that view. */
  private streetNear(c: { x: number; z: number }, a: number, b: number): { x: number; z: number; ux: number; uz: number; rise: number; sides: number; homes: number } | null {
    const g = this.g, bodies = this.o.bodies?.(((a + b) / 2) * 60) ?? null;
    let best: { x: number; z: number; ux: number; uz: number; rise: number; sides: number; homes: number } | null = null, top = -Infinity;
    const house = (x: number, z: number): boolean => !!this.o.solid?.(x, z);
    const free = (x: number, z: number): boolean => this.builtAt(x, z) < 0.6 && !house(x, z) && !this.water(x, z) && g.contains(x, z, 60);
    /* no tree at the eye's face: a crown a few metres off fills the frame */
    const clear = (x: number, z: number): boolean => {
      const w = this.o.wood;
      if (!w) return true;
      for (const dx of [-12, 0, 12]) for (const dz of [-12, 0, 12]) if (w(x + dx, z + dz) > 0.3) return false;
      return true;
    };
    for (const r of [140, 220, 320, 460, 640]) for (let k = 0; k < 28; k++) {
      const ang = (k / 28) * Math.PI * 2 + r * 0.01, x = c.x + Math.sin(ang) * r, z = c.z - Math.cos(ang) * r;
      if (!free(x, z) || !clear(x, z)) continue;
      if (bodies && bodies.some((q) => bodyDistance(q, x, z) < 8)) continue;
      const ux = (c.x - x) / r, uz = (c.z - z) / r;
      /* the free way ahead, and the walls of houses on either hand */
      let run = 0;
      for (let s = 3; s <= 180; s += 3) { if (!free(x + ux * s, z + uz * s)) break; run = s; }
      if (run < 18) continue;
      let sides = 0;
      /* houses on either hand, not at the eye's elbow (a wall a step away fills the frame) */
      let close = false;
      for (const sgn of [-1, 1]) {
        for (let s = 2; s <= 6; s += 2) if (this.builtAt(x - uz * s * sgn, z + ux * s * sgn) >= 1.2 || house(x - uz * s * sgn, z + ux * s * sgn)) close = true;
        for (let s = 7; s <= 26; s += 3) if (this.builtAt(x - uz * s * sgn, z + ux * s * sgn) >= 2.5 || house(x - uz * s * sgn, z + ux * s * sgn)) { sides++; break; }
      }
      if (close) continue;
      /* a street of the quarters: their houses on both hands */
      let homes = 0;
      for (const sgn of [-1, 1]) for (let s = 7; s <= 26; s += 3) if (house(x - uz * s * sgn, z + ux * s * sgn)) { homes++; break; }
      const rise = clamp((g.heightAt(c.x, c.z) + 25 - g.heightAt(x, z) - 1.7) / r, -0.05, 0.12);
      const ay = g.heightAt(x, z) + 1.7 + rise * 400;
      if (![0, 4, 8].every((s) => this.clearView({ x: x + ux * s, y: g.heightAt(x + ux * s, z + uz * s) + 1.7, z: z + uz * s }, { x: x + ux * 400, y: ay, z: z + uz * 400 }))) continue;
      const vis = sight(g, this.o.wood ?? null, x, z, 1.7, c.x, c.z, 25).visible;
      /* the scene's event must be in the frame: the men of the record down the street's free way, near its axis, in sight —
         else at least the place itself in sight */
      let seen = 0;
      if (bodies) for (const q of bodies) {
        const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz);
        if (d < 20 || d > Math.min(600, run + 60) || (dx * ux + dz * uz) / d < 0.92) continue;
        if (sight(g, this.o.wood ?? null, x, z, 1.7, q.x, q.z, 1.5).visible) { seen = 1; break; }
      }
      const score = Math.min(run, 150) + sides * 45 + homes * 40 + (homes === 2 ? 60 : 0) + (vis ? 110 : 0) + seen * 160 - r * 0.05 + (this.o.wood?.(x, z) ?? 0) * -60;
      if (score > top) { top = score; best = { x, z, ux, uz, sides, homes, rise }; }
    }
    return best;
  }

  /** The panorama's place. Where the ground's manifest names the heights over the river (at Moscow, «Воробьёвы горы»): the highest
   *  bank within 2.5–8 km that sees the town. Elsewhere the best side of the town at the distance the lens takes it in from. */
  private findPanorama(): Pano | null {
    const g = this.g, c = this.centre, cy = g.heightAt(c.x, c.z);
    if (!g.m.method.some((t) => /Воробь[её]вы горы/.test(t))) return this.bestSide(cy);
    let best: { x: number; z: number; y: number } | null = null, top = -Infinity;
    const step = 3;
    for (let j = 0; j < g.rows; j += step) for (let i = 0; i < g.cols; i += step) {
      const x = g.x0 + i * g.dx, z = g.z0 + j * g.dz, d = Math.hypot(x - c.x, z - c.z);
      if (d < 2500 || d > 8000 || !g.contains(x, z, 300) || this.water(x, z)) continue;
      const h = g.h[j * g.cols + i]!;
      /* a bank: water within 700 m below it */
      let river = false;
      for (let k = 0; k < 12 && !river; k++) { const ang = (k / 12) * Math.PI * 2; for (const r of [250, 450, 700]) if (this.water(x + Math.cos(ang) * r, z + Math.sin(ang) * r)) { river = true; break; } }
      if (!river) continue;
      const score = (h - cy) - d * 0.002;
      if (score > top) { top = score; best = { x, z, y: h }; }
    }
    if (!best || top < 15 || !sight(g, null, best.x, best.z, 40, c.x, c.z, 40).visible) return null;
    return { ...best, eye: 130, label: 'Над Воробьёвыми горами', fov: 19 };
  }
  /** Round the town, near enough for its houses to be read through the haze (the highest bank alone stood seven kilometres off,
   *  and Smolensk was a grey line there): the side with the most water lying before the town, or the highest ground, and not
   *  against the sun of the film's first minute. The eye stands at four degrees over the town's middle. */
  private bestSide(cy: number): Pano | null {
    const g = this.g, c = this.centre;
    /* the town's reach: its first wall, or the places its record names within two kilometres */
    const ring = this.walls[0]?.pts ?? this.b.features.filter((f) => f.point).map((f) => g.toLocal(f.point!.lat, f.point!.lng)).filter((p) => Math.hypot(p.x - c.x, p.z - c.z) < 2000);
    const reach = Math.max(...ring.map((p) => Math.hypot(p.x - c.x, p.z - c.z)), 0);
    /* a wall round a citadel and not round the town (Petersburg's fortress) says nothing of the town: no panorama */
    if (reach < 600) return null;
    const b = this.b, m0 = Math.min(...b.phases.map((p) => battleClock(b)(p.time, p.date)));
    const sun = localSun(b.centre.lat, b.centre.lng, dayOfYear(b.date.start) + Math.floor(m0 / 1440), (((m0 % 1440) + 1440) % 1440) / 60);
    let best: { x: number; z: number; y: number; d: number } | null = null, top = 0.15;
    for (const d of [reach * 1.9, reach * 2.3]) for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2, x = c.x + Math.sin(a) * d, z = c.z - Math.cos(a) * d;
      if (!g.contains(x, z, 300) || this.water(x, z)) continue;
      let wet = 0, n = 0;
      for (let q = -4; q <= 4; q++) for (let r = 0.12; r < 0.62; r += 0.02) { const e = a + Math.PI + q * 0.075; n++; if (this.water(x + Math.sin(e) * d * r, z - Math.cos(e) * d * r)) wet++; }
      /* the sun behind the eye lights the town's walls; ahead of it, the haze shines and hides them */
      const y = g.heightAt(x, z), light = 1 + 0.35 * (Math.sin(a) * sun.x - Math.cos(a) * sun.z) * (sun.y > -0.07 ? 1 : 0);
      const score = (Math.min(1, (wet / n) * 6) + clamp((y - cy) / 60, 0, 1)) * light * (reach * 1.9 / d);
      if (score > top) { top = score; best = { x, z, y, d }; }
    }
    if (!best) return null;
    const lens = (2 * Math.atan((reach * 1.1 * 9) / (best.d * 16))) / D2R;
    return { x: best.x, z: best.z, y: best.y, eye: Math.max(22, best.d * 0.07 - (best.y - cy)), label: 'Панорама с высоты', fov: clamp(lens, 19, 36) };
  }

  /** How high above the ground the eye must keep: over what is drawn there (a roof, a wall's walk), over the men. */
  /** the ground, what the works and the landmarks draw, the quarters' houses */
  protected override blocked(x: number, y: number, z: number): boolean {
    const gy = this.g.heightAt(x, z);
    if (y < gy + 1 || this.builtCell(x, z) > y - gy) return true;
    return !!this.o.solid && y < gy + 13 && this.o.solid(x, z);
  }
  clearance(x: number, z: number, bodies: Body[] | null): number {
    let need = 1.2;
    const h = this.builtAt(x, z);
    if (h > 0) need = Math.max(need, h + 1.5);
    if (bodies) for (const q of bodies) {
      if (Math.abs(x - q.x) > 300 || Math.abs(z - q.z) > 300) continue;
      if (bodyDistance(q, x, z) < 10) need = Math.max(need, q.top + 1.1);
    }
    return need;
  }
}

