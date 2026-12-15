/* globe/tactics.ts — «Тактика сверху» as a drawing: the lines of deployment, the numbered arrows of the records and the
   formations the sources name, as vector marks through whatever projection the caller has — the plan over the globe
   (globe/field.ts) and the ground at 1:1 seen straight down (field3d/tactics.ts) draw the same picture.

   What is drawn is core/tactics.ts's reading of the records: an arrow runs straight from one record of a unit to its next (the
   sources say where, not by which way); a withdrawal is dashed with an open head; an attack recorded at one place is a pair of
   chevrons at that place. Arrows whose hour has not come yet are pale; those of the phase on the clock are the brightest. */
import type { Move, Tactics, Term } from '../core/tactics';

type Pt = [number, number];
const f1 = (n: number): string => n.toFixed(1);
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hhmm = (m: number): string => { const t = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };

export interface TacticsDraw {
  /** a place on the screen, or null when it is behind the camera */
  project(lat: number, lng: number): Pt | null;
  colour(side: string): string;
  minutes: number;
  /** the phase picked in the panel (an index into `phases`): its arrows stand out, the rest step back; -1 for none */
  focus: number;
  /** how the source of a term reads on the screen */
  cite?(t: Term): string;
}

/** A box on the screen a text of the layer takes, or one it must keep off. */
export interface Box { x: number; y: number; w: number; h: number }
const hits = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/* the layer's type (ui/styles/tactics.css): 9.5 px mono in capitals, letter-spaced — a letter is about 6.9 px wide */
const CH = 6.9, LH = 12;
/** the box of a text of n letters centred on (x, y), turned by deg about its centre */
const turned = (x: number, y: number, n: number, deg: number): Box => {
  const a = (deg * Math.PI) / 180, w = n * CH + 4, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const W = c * w + s * LH, H = s * w + c * LH;
  return { x: x - W / 2, y: y - H / 2, w: W, h: H };
};

/** The whole layer as SVG, and the boxes its texts take on the screen.

    The texts give way by a fixed order, never by what was drawn a frame before, so one moment is always the same picture: first
    the numbered badges (they are the arrows' names, always drawn), then the formations named on the arrows in the records'
    order, then the formations of the units that stand, then «начало» and «конец» of the lines; a text that would fall on one
    already set, or on a box the caller keeps (`keep`: the sheet's scale and north), is left to the badge's and the arrow's
    title. The caller sets its own names after these, around the returned boxes: while the layer is on, tactics come first. */
export function tacticsSvg(t: Tactics, o: TacticsDraw, keep: readonly Box[] = []): { svg: string; boxes: Box[] } {
  const out: string[] = [], badges: string[] = [], texts: string[] = [];
  const taken: Box[] = [...keep], mine: Box[] = [];
  const set = (b: Box, force = false): boolean => {
    if (!force && taken.some((q) => hits(q, b))) return false;
    taken.push(b); mine.push(b);
    return true;
  };
  type Wanted = { prio: number; order: number; box: Box; svg: string };
  const wanted: Wanted[] = [];
  /* the lines of deployment: the start solid, the end dashed; a tick at each record */
  for (const l of t.lines) {
    const col = o.colour(l.side);
    for (const run of l.runs) {
      const pts = run.map((p) => o.project(p.lat, p.lng)).filter((p): p is Pt => !!p);
      if (pts.length < 2) continue;
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('');
      out.push(`<g class="cg-t-line cg-t-${l.when}"><path d="${d}" stroke="${col}"/>${pts.map((p) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.6" fill="${col}"/>`).join('')}</g>`);
      const word = l.when === 'start' ? 'начало' : 'конец', x = pts[0]![0], y = pts[0]![1] - 9;
      wanted.push({ prio: 3, order: wanted.length, box: { x: x - 2, y: y - 9, w: word.length * 7 + 4, h: LH }, svg: `<g class="cg-t-line cg-t-${l.when}"><text x="${f1(x)}" y="${f1(y)}" fill="${col}">${word}</text></g>` });
    }
  }
  const centre = new Map<string, Pt>();
  for (const s of t.sides) {
    const pts = t.battle.units.filter((u) => u.side === s.side).map((u) => o.project(u.positions[0]!.coord.lat, u.positions[0]!.coord.lng)).filter((p): p is Pt => !!p);
    if (pts.length) centre.set(s.side, [pts.reduce((n, p) => n + p[0], 0) / pts.length, pts.reduce((n, p) => n + p[1], 0) / pts.length]);
  }
  const state = (m: Move): string => {
    const when = m.end <= o.minutes ? 'done' : m.start <= o.minutes && m.from ? 'live' : 'ahead';
    const pick = o.focus < 0 ? '' : m.phase === o.focus ? ' cg-t-on' : ' cg-t-off';
    return `cg-t-${when}${pick}`;
  };
  for (const m of t.moves) {
    const to = o.project(m.to.lat, m.to.lng);
    if (!to) continue;
    const col = o.colour(m.unit.side);
    const title = `<title>${esc(`${m.order}. ${m.unit.name}${m.unit.commander ? ` — ${m.unit.commander}` : ''}: ${m.kind === 'attack' ? 'атака' : 'отход'}, ${m.from ? `${hhmm(m.start)}–` : ''}${hhmm(m.end)}`)}</title>`;
    let at: Pt, body: string;
    const from = m.from ? o.project(m.from.lat, m.from.lng) : null;
    if (from && Math.hypot(to[0] - from[0], to[1] - from[1]) > 10) {
      const a = Math.atan2(to[1] - from[1], to[0] - from[0]), len = Math.hypot(to[0] - from[0], to[1] - from[1]), head = Math.min(15, len * 0.4);
      const ex = to[0] - Math.cos(a) * head * 0.8, ey = to[1] - Math.sin(a) * head * 0.8;
      const wing = (s: number): string => `${f1(to[0] - Math.cos(a + s * 0.42) * head)} ${f1(to[1] - Math.sin(a + s * 0.42) * head)}`;
      body = `<path class="cg-t-shaft" d="M${f1(from[0])} ${f1(from[1])}L${f1(ex)} ${f1(ey)}" stroke="${col}"/>`
        + (m.kind === 'attack' ? `<path d="M${f1(to[0])} ${f1(to[1])}L${wing(1)}L${wing(-1)}Z" fill="${col}"/>` : `<path class="cg-t-open" d="M${wing(1)}L${f1(to[0])} ${f1(to[1])}L${wing(-1)}" stroke="${col}"/>`);
      at = [from[0] + (to[0] - from[0]) * 0.34, from[1] + (to[1] - from[1]) * 0.34];
      if (m.terms.length) {
        const mid: Pt = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
        let deg = (a * 180) / Math.PI; if (deg > 90 || deg < -90) deg += 180;
        const word = m.terms.map((x) => x.label).join(' · '), r = (deg * Math.PI) / 180;
        /* the text's baseline stands 7 px off the shaft on the side its own «up» points to; its middle 3.5 px further */
        const cx = mid[0] + Math.sin(r) * 10.5, cy = mid[1] - Math.cos(r) * 10.5;
        wanted.push({ prio: 1, order: m.order, box: turned(cx, cy, word.length, deg), svg: `<g class="cg-t-move cg-t-${m.kind} ${state(m)}"><text class="cg-t-term" transform="translate(${f1(mid[0])} ${f1(mid[1])}) rotate(${f1(deg)})" y="-7" text-anchor="middle">${esc(word)}</text></g>` });
      }
    } else {
      /* one record: chevrons at its place, pointing away from the side's own first places */
      const c = centre.get(m.unit.side) ?? to, a = Math.atan2(to[1] - c[1], to[0] - c[0]) || 0;
      const chev = (back: number): string => {
        const x = to[0] - Math.cos(a) * back, y = to[1] - Math.sin(a) * back;
        return `M${f1(x - Math.cos(a - 0.7) * 9)} ${f1(y - Math.sin(a - 0.7) * 9)}L${f1(x)} ${f1(y)}L${f1(x - Math.cos(a + 0.7) * 9)} ${f1(y - Math.sin(a + 0.7) * 9)}`;
      };
      body = `<path class="cg-t-open" d="${chev(-13)}${chev(-6)}" stroke="${col}"/>`;
      at = [to[0] - Math.cos(a) * 9, to[1] - Math.sin(a) * 9];
      if (m.terms.length) {
        const word = m.terms.map((x) => x.label).join(' · ');
        wanted.push({ prio: 1, order: m.order, box: turned(to[0], to[1] + 19, word.length, 0), svg: `<g class="cg-t-move cg-t-${m.kind} ${state(m)}"><text class="cg-t-term" x="${f1(to[0])}" y="${f1(to[1] + 22)}" text-anchor="middle">${esc(word)}</text></g>` });
      }
    }
    out.push(`<g class="cg-t-move cg-t-${m.kind} ${state(m)}" data-move="${esc(m.id)}">${title}${body}</g>`);
    badges.push(`<g class="cg-t-badge ${state(m)}"><circle cx="${f1(at[0])}" cy="${f1(at[1])}" r="8.5" stroke="${col}"/><text x="${f1(at[0])}" y="${f1(at[1])}">${m.order}</text></g>`);
    set({ x: at[0] - 9.5, y: at[1] - 9.5, w: 19, h: 19 }, true);
  }
  /* a formation a source names for a unit that stands */
  const said = new Set<string>();
  for (const s of t.stands) {
    const p = o.project(s.at.lat, s.at.lng);
    if (!p || s.minute > o.minutes + 720) continue;
    /* units a source places together under one formation are named once */
    const key = `${Math.round(p[0] / 40)}:${Math.round(p[1] / 16)}:${s.terms.map((x) => x.id).join()}`;
    if (said.has(key)) continue;
    said.add(key);
    const word = s.terms.map((x) => x.label).join(' · ');
    wanted.push({ prio: 2, order: wanted.length, box: turned(p[0], p[1] + 18, word.length, 0), svg: `<text class="cg-t-term cg-t-stand" x="${f1(p[0])}" y="${f1(p[1] + 21)}" text-anchor="middle"><title>${esc(`${s.unit.name}: ${s.terms.map((x) => `${x.label} — ${o.cite ? o.cite(x) : x.words}`).join('; ')}`)}</title>${esc(word)}</text>` });
  }
  wanted.sort((a, b) => a.prio - b.prio || a.order - b.order);
  for (const q of wanted) if (set(q.box)) texts.push(q.svg);
  return { svg: `<g class="cg-t">${out.join('')}${texts.join('')}${badges.join('')}</g>`, boxes: mine };
}
