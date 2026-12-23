/* ui/drawings.ts — plates drawn from the sources' descriptions: a uniform, a gun, a musket, a blade.

   Nothing here is a picture of a real object. A uniform plate takes the colours and the cut the cartridge records (UniformDrawing,
   set by the editor from the words of Viskovatov, the museums and the other authorities, and marked as a reconstruction); a weapon
   is drawn to the proportions of its recorded dimensions, so two guns side by side are drawn to one scale. The style is the
   uniform plate's: flat colour, a fine ink line, a figure standing front on. Only the parts whose colour the source names are
   coloured: a part it leaves unnamed ('unknown') is left as an uncoloured engraving, hatched, so the plate shows what the source
   says and no more. Every function returns SVG markup as a string. */
import type { EquipmentItem, UniformDrawing } from '../types/chronoglobe';

const INK = '#2a241c', SKIN = '#d8b08c', BLACK = '#1b1a18', STEEL = '#a9b0b6', BRASS = '#c29a3e', WOOD = '#7a4b2a', LEATHER = '#3a2a1e';
const METAL: Record<UniformDrawing['metal'], string> = { gold: '#c9a23f', silver: '#c9cdd2' };
const line = (w = 1.1): string => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

let plates = 0;
/** Paints for one plate: a named colour as it is, two colours split in half, an unnamed one hatched. */
function paints(): { fill(c: string | undefined, fallback: string, across?: boolean): string; defs(): string } {
  const id = `cgu${++plates}`, defs: string[] = [];
  let hatch = false, n = 0;
  return {
    fill(c, fallback, across = false) {
      const v = c ?? fallback;
      if (v === 'unknown') { hatch = true; return `url(#${id}h)`; }
      const two = v.split('/');
      if (two.length === 2) {
        const g = `${id}g${n++}`;
        defs.push(`<linearGradient id="${g}" x1="0" y1="0" x2="${across ? 1 : 0}" y2="${across ? 0 : 1}"><stop offset=".5" stop-color="${two[0]}"/><stop offset=".5" stop-color="${two[1]}"/></linearGradient>`);
        return `url(#${g})`;
      }
      return v;
    },
    defs() {
      if (hatch) defs.push(`<pattern id="${id}h" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.4" height="3.4" fill="#d9d1c1"/><line x1="0" y1="0" x2="0" y2="3.4" stroke="${INK}" stroke-width=".9" opacity=".62"/></pattern>`);
      return defs.length ? `<defs>${defs.join('')}</defs>` : '';
    },
  };
}

/** A soldier of the drawing's arm, front on, 200 × 400. */
export function uniformSvg(d: UniformDrawing, title: string): string {
  const p = paints();
  const coat = p.fill(d.coat, 'unknown'), facing = p.fill(d.facing, 'unknown'), collar = p.fill(d.collar, d.facing), cuffs = p.fill(d.cuffs, d.facing), lapels = p.fill(d.lapels, d.facing);
  const metal = METAL[d.metal], belts = p.fill(d.belts, '#efeae0'), trousers = p.fill(d.trousers, 'unknown'), piping = p.fill(d.piping, d.facing);
  const epaulettes = d.epaulettesColour ? p.fill(d.epaulettesColour, metal, true) : metal;
  const look = { ...d, plume: d.plume ? p.fill(d.plume, d.plume) : undefined, headgearColour: d.headgearColour ? p.fill(d.headgearColour, BLACK) : undefined,
    facing, pelisse: d.pelisse ? p.fill(d.pelisse, d.pelisse) : undefined, frogging: d.frogging && d.frogging !== 'unknown' ? d.frogging : undefined };
  const long = d.body === 'kaftan', short = d.body === 'dolman' || d.body === 'kolet';
  const hem = long ? 300 : short ? 214 : 226;
  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 400" role="img" aria-label="${esc(title)}">`);
  out.push(`<ellipse cx="100" cy="389" rx="58" ry="7" fill="${INK}" opacity=".14"/>`);
  /* the lance or the musket stands behind the figure */
  if (d.weapon === 'lance') {
    out.push(`<line x1="152" y1="8" x2="152" y2="386" ${line(3.2)} stroke="${WOOD}"/><path d="M152 4 l-4 14 h8 z" fill="${STEEL}" ${line(.8)}/>`);
    out.push(`<path d="M152 22 l-30 7 l30 7 z" fill="${look.plume ?? facing}" ${line(.8)}/><path d="M152 29 l-30 0 l30 7 z" fill="#efeae0" opacity=".85"/>`);
  }
  if (d.weapon === 'musket' || d.weapon === 'rifle') {
    const top = d.weapon === 'musket' ? 26 : 60;
    out.push(`<path d="M150 ${top + 34} L150 330" ${line(3.4)} stroke="${STEEL}"/>`);
    if (d.weapon === 'musket') out.push(`<line x1="150" y1="${top}" x2="150" y2="${top + 36}" ${line(1.4)} stroke="${STEEL}"/>`);
    out.push(`<path d="M146 170 L154 170 L157 318 Q150 336 143 318 Z" fill="${WOOD}" ${line(.9)}/>`);
  }
  /* legs, trousers and boots */
  const legL = `M78 ${hem - 16} L96 ${hem - 16} L97 352 L80 352 Z`, legR = `M104 ${hem - 16} L122 ${hem - 16} L120 352 L103 352 Z`;
  out.push(`<path d="${legL}" fill="${trousers}" ${line()}/><path d="${legR}" fill="${trousers}" ${line()}/>`);
  const bootTop = d.body === 'dolman' || d.body === 'kolet' || d.body === 'kaftan' || d.headgear === 'helmet-crest' ? 300 : 330;
  out.push(`<path d="M79 ${bootTop} L97 ${bootTop} L98 380 L74 382 Q72 372 79 368 Z" fill="${BLACK}" ${line(.9)}/>`);
  out.push(`<path d="M103 ${bootTop} L121 ${bootTop} L126 368 Q129 372 127 382 L103 380 Z" fill="${BLACK}" ${line(.9)}/>`);
  /* the coat's skirts: turnbacks in the facing colour show at the sides */
  if (!short && !long) {
    out.push(`<path d="M70 196 L66 ${hem + 18} L80 ${hem + 22} L84 206 Z" fill="${coat}" ${line()}/><path d="M68 210 L66 ${hem + 18} L74 ${hem + 20} Z" fill="${piping}" opacity=".95"/>`);
    out.push(`<path d="M130 196 L134 ${hem + 18} L120 ${hem + 22} L116 206 Z" fill="${coat}" ${line()}/><path d="M132 210 L134 ${hem + 18} L126 ${hem + 20} Z" fill="${piping}" opacity=".95"/>`);
  }
  /* the body of the coat */
  out.push(`<path d="M74 122 Q100 112 126 122 L132 ${hem - 18} Q100 ${hem - 4} 68 ${hem - 18} Z" fill="${coat}" ${line()}/>`);
  if (long) out.push(`<path d="M68 ${hem - 18} L64 ${hem} Q100 ${hem + 10} 136 ${hem} L132 ${hem - 18}" fill="${coat}" ${line()}/><line x1="100" y1="124" x2="100" y2="${hem + 6}" ${line(.8)}/>`);
  /* sleeves, cuffs, hands */
  out.push(`<path d="M74 124 L58 140 L54 226 L68 228 L76 152 Z" fill="${coat}" ${line()}/><path d="M126 124 L142 140 L146 226 L132 228 L124 152 Z" fill="${coat}" ${line()}/>`);
  out.push(`<path d="M54 214 L68 216 L68 229 L54 227 Z" fill="${cuffs}" ${line(.9)}/><path d="M132 216 L146 214 L146 227 L132 229 Z" fill="${cuffs}" ${line(.9)}/>`);
  out.push(`<circle cx="61" cy="236" r="7" fill="${SKIN}" ${line(.8)}/><circle cx="139" cy="236" r="7" fill="${SKIN}" ${line(.8)}/>`);
  /* the front: lapels, a single row of buttons, a dolman's cords, a kaftan's edge */
  if (d.body === 'lapelled-coat') {
    out.push(`<path d="M86 124 L99 124 L99 186 L88 182 Z" fill="${lapels}" ${line(.9)}/><path d="M101 124 L114 124 L112 182 L101 186 Z" fill="${lapels}" ${line(.9)}/>`);
    for (let i = 0; i < 6; i++) out.push(`<circle cx="91" cy="${131 + i * 9}" r="1.6" fill="${metal}"/><circle cx="109" cy="${131 + i * 9}" r="1.6" fill="${metal}"/>`);
  } else if (d.body === 'dolman') {
    const cord = look.frogging ?? metal;
    for (let i = 0; i < 9; i++) out.push(`<line x1="84" y1="${132 + i * 8}" x2="116" y2="${132 + i * 8}" stroke="${cord}" stroke-width="1.8"/><circle cx="100" cy="${132 + i * 8}" r="1.8" fill="${metal}"/>`);
  } else if (!long) {
    for (let i = 0; i < 7; i++) out.push(`<circle cx="100" cy="${130 + i * 10}" r="1.7" fill="${metal}"/>`);
    out.push(`<line x1="100" y1="124" x2="100" y2="${hem - 8}" stroke="${piping}" stroke-width="1" opacity=".8"/>`);
  }
  /* a cuirass over the coat */
  if (d.armour) {
    const c = d.armour === 'cuirass-brass' ? BRASS : d.armour === 'cuirass-black' ? '#2b2b2b' : STEEL;
    out.push(`<path d="M76 126 Q100 118 124 126 L126 196 Q100 206 74 196 Z" fill="${c}" ${line(1.2)}/><path d="M84 132 Q100 126 116 132" fill="none" ${line(.6)} opacity=".6"/>`);
    for (let i = 0; i < 4; i++) out.push(`<circle cx="${80 + i * 13.3}" cy="${199 - Math.abs(1.5 - i) * 1.5}" r="1.5" fill="${metal}"/>`);
  }
  /* belts: two crossed for the foot, one over the shoulder for the horse */
  const foot = d.weapon === 'musket' || d.weapon === 'rifle';
  if (foot && !d.armour) {
    out.push(`<path d="M76 126 L124 200 L118 204 L72 132 Z" fill="${belts}" ${line(.8)}/><path d="M124 126 L76 200 L82 204 L128 132 Z" fill="${belts}" ${line(.8)}/>`);
    out.push(`<circle cx="100" cy="164" r="3.2" fill="${metal}" ${line(.6)}/>`);
  } else if (d.weapon === 'sabre' || d.weapon === 'sword' || d.weapon === 'lance') {
    out.push(`<path d="M124 126 L78 206 L84 209 L129 131 Z" fill="${belts}" ${line(.8)}/>`);
  }
  out.push(`<path d="M68 ${hem - 22} Q100 ${hem - 10} 132 ${hem - 22} L132 ${hem - 15} Q100 ${hem - 3} 68 ${hem - 15} Z" fill="${d.weapon === 'none' ? metal : belts}" ${line(.8)}/>`);
  /* the sabre hangs at the left hip */
  if (d.weapon === 'sabre' || d.weapon === 'sword') {
    const curve = d.weapon === 'sabre' ? 'Q46 300 52 352' : 'L48 352';
    out.push(`<path d="M70 ${hem - 12} ${curve}" fill="none" stroke="${d.weapon === 'sword' ? STEEL : BLACK}" stroke-width="5" stroke-linecap="round"/><path d="M66 ${hem - 22} q-6 -6 0 -12 q8 2 8 12 z" fill="${metal}" ${line(.7)}/>`);
  }
  /* a pelisse over the left shoulder */
  if (look.pelisse) {
    out.push(`<path d="M70 120 L48 136 L52 250 L74 246 L80 140 Z" fill="${look.pelisse}" ${line()}/><path d="M48 136 L52 250 L58 249 L54 136 Z" fill="#5b4632" opacity=".9"/>`);
  }
  /* epaulettes or shoulder straps */
  if (d.epaulettes) {
    const fringe = d.epaulettesColour ? (d.epaulettesColour.split('/')[0] ?? metal) : metal;
    out.push(`<path d="M64 124 Q74 114 84 120 L80 130 Q70 132 64 128 Z" fill="${epaulettes}" ${line(.8)}/><path d="M136 124 Q126 114 116 120 L120 130 Q130 132 136 128 Z" fill="${epaulettes}" ${line(.8)}/>`);
    for (let i = 0; i < 6; i++) out.push(`<line x1="${64 + i * 3}" y1="128" x2="${63 + i * 3}" y2="136" stroke="${fringe === 'unknown' ? INK : fringe}" stroke-width="1.1"/><line x1="${121 + i * 3}" y1="128" x2="${122 + i * 3}" y2="136" stroke="${fringe === 'unknown' ? INK : fringe}" stroke-width="1.1"/>`);
  } else {
    out.push(`<path d="M70 123 L84 118 L85 124 L72 129 Z" fill="${piping}" ${line(.7)}/><path d="M130 123 L116 118 L115 124 L128 129 Z" fill="${piping}" ${line(.7)}/>`);
  }
  /* collar, neck and head */
  out.push(`<path d="M90 100 L110 100 L111 118 L89 118 Z" fill="${SKIN}" ${line(.8)}/>`);
  out.push(`<path d="M86 108 Q100 102 114 108 L116 124 Q100 128 84 124 Z" fill="${collar}" ${line(.9)}/>`);
  out.push(`<ellipse cx="100" cy="84" rx="15" ry="19" fill="${SKIN}" ${line()}/>`);
  out.push(headgear(look, metal));
  out.push('</svg>');
  out.splice(1, 0, p.defs());
  return out.join('');
}

function headgear(d: UniformDrawing, metal: string): string {
  const c = d.headgearColour ?? BLACK, plume = d.plume;
  switch (d.headgear) {
    case 'shako': return `<path d="M84 72 L82 30 Q100 26 118 30 L116 72 Z" fill="${c}" ${line()}/><path d="M80 72 Q100 82 120 72 L118 66 Q100 74 82 66 Z" fill="${BLACK}" ${line(.8)}/>`
      + `<path d="M93 44 L107 44 L105 60 L95 60 Z" fill="${metal}" ${line(.6)}/>${plume ? `<ellipse cx="100" cy="22" rx="5" ry="9" fill="${plume}" ${line(.7)}/>` : ''}`;
    case 'kiver': return `<path d="M85 72 Q83 50 81 32 Q100 36 119 32 Q117 50 115 72 Z" fill="${c}" ${line()}/><path d="M81 72 Q100 82 119 72 L117 66 Q100 74 83 66 Z" fill="${BLACK}" ${line(.8)}/>`
      + `<path d="M100 42 l7 9 l-7 11 l-7 -11 z" fill="${metal}" ${line(.6)}/><circle cx="100" cy="34" r="4" fill="${plume ?? metal}" ${line(.6)}/>${plume ? `<path d="M100 32 q-5 -16 0 -26 q5 10 0 26" fill="${plume}" ${line(.6)}/>` : ''}`;
    case 'bicorne': return `<path d="M64 70 Q100 32 136 70 Q100 60 64 70 Z" fill="${c}" ${line()}/><path d="M66 70 Q100 62 134 70" fill="none" stroke="${metal}" stroke-width="1.4"/>`
      + `<circle cx="112" cy="58" r="4" fill="${plume ?? '#e8e2d6'}" ${line(.6)}/>${plume ? `<path d="M64 70 Q100 50 136 70" fill="none" stroke="${plume}" stroke-width="2" opacity=".7"/>` : ''}`;
    case 'bearskin': return `<path d="M80 74 Q74 30 100 16 Q126 30 120 74 Z" fill="${c}" ${line()}/><path d="M89 52 L111 52 L109 70 L91 70 Z" fill="${metal}" ${line(.6)}/>`
      + `${plume ? `<path d="M116 30 q8 -6 6 -18 q-8 6 -6 18" fill="${plume}" ${line(.6)}/>` : ''}<path d="M84 34 q6 -8 14 -4" fill="none" stroke="#000" stroke-width=".7" opacity=".5"/>`;
    case 'helmet-crest': return `<path d="M82 74 Q80 44 100 40 Q120 44 118 74 Z" fill="${c === BLACK ? STEEL : c}" ${line()}/><path d="M80 74 Q100 80 120 74 L118 68 Q100 74 82 68 Z" fill="${metal}" ${line(.7)}/>`
      + `<path d="M100 40 Q96 22 112 18 Q126 30 120 72" fill="none" stroke="${INK}" stroke-width="1"/><path d="M104 22 Q124 26 126 60 Q130 92 118 110 Q118 70 104 40 Z" fill="${BLACK}" ${line(.7)}/>${plume ? `<path d="M88 38 q-4 -14 2 -22 q4 10 -2 22" fill="${plume}" ${line(.6)}/>` : ''}`;
    case 'czapka': return `<path d="M86 72 L88 50 L112 50 L114 72 Z" fill="${c}" ${line()}/><path d="M80 50 L100 36 L120 50 L100 58 Z" fill="${c}" ${line()}/><path d="M84 72 Q100 80 116 72" fill="none" ${line(1.4)}/>`
      + `<path d="M94 58 L106 58 L104 68 L96 68 Z" fill="${metal}" ${line(.5)}/>${plume ? `<path d="M100 36 q-4 -14 0 -22 q4 8 0 22" fill="${plume}" ${line(.6)}/>` : ''}`;
    case 'busby': case 'colpack': return `<path d="M82 74 Q78 40 100 36 Q122 40 118 74 Z" fill="${c === BLACK ? '#3b2a1e' : c}" ${line()}/><path d="M112 40 Q130 46 128 70 Q120 58 112 52 Z" fill="${d.facing}" ${line(.7)}/>`
      + `${plume ? `<path d="M100 36 q-4 -18 0 -26 q4 10 0 26" fill="${plume}" ${line(.6)}/>` : ''}`;
    case 'cossack-cap': return `<path d="M84 74 L84 40 Q100 34 116 40 L116 74 Z" fill="${c}" ${line()}/><path d="M84 40 Q100 30 116 40 Q100 46 84 40 Z" fill="${d.facing}" ${line(.7)}/>${plume ? `<path d="M110 40 q4 -12 -2 -20" fill="none" stroke="${plume}" stroke-width="3"/>` : ''}`;
    case 'militia-cap': return `<path d="M84 72 Q82 48 100 44 Q118 48 116 72 Z" fill="${c}" ${line()}/><path d="M98 50 h4 v6 h6 v4 h-6 v10 h-4 v-10 h-6 v-4 h6 z" fill="${metal}" ${line(.4)}/>`;
    case 'none': return `<path d="M85 80 Q83 62 100 61 Q117 62 115 80 Q110 69 100 69 Q90 69 85 80 Z" fill="#4a3526" ${line(.6)}/>`;
    case 'forage-cap': default: return `<path d="M84 72 Q84 54 100 52 Q116 54 116 72 Z" fill="${c}" ${line()}/><path d="M84 66 Q100 72 116 66 L116 72 Q100 78 84 72 Z" fill="${d.facing}" ${line(.6)}/>`;
  }
}

/** A weapon drawn to its recorded dimensions. `mmPerPx` fixes the scale, so that two weapons can be compared side by side. */
export function weaponSvg(item: EquipmentItem, mmPerPx?: number): { svg: string; mmPerPx: number } {
  const g = item.drawing ?? {};
  const k = item.kind;
  if (k === 'cannon' || k === 'unicorn' || k === 'howitzer' || k === 'mortar') {
    const cal = g.calibreMm ?? (k === 'mortar' ? 200 : k === 'howitzer' ? 150 : 110);
    const lenCal = g.barrelCalibres ?? (k === 'mortar' ? 2.5 : k === 'howitzer' ? 7 : k === 'unicorn' ? 10 : 17);
    const L = cal * lenCal, wheel = k === 'mortar' ? 0 : 1370;
    const width = Math.max(L * 1.7, 3400), height = 1900;
    const s = mmPerPx ?? width / 560;
    const W = width / s, H = height / s, ground = H - 10;
    const breech = 2.4 * cal, muzzle = 1.7 * cal;
    const trunnionX = W * 0.5, trunnionY = ground - (wheel ? wheel / s / 2 + 6 : 60);
    const bx = trunnionX - (L * 0.44) / s, mx = trunnionX + (L * 0.56) / s;
    const tilt = k === 'mortar' ? -40 : k === 'howitzer' ? -8 : -3;
    const parts: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" role="img" aria-label="${esc(item.name)}">`];
    parts.push(`<line x1="0" y1="${ground}" x2="${W}" y2="${ground}" ${line(.8)} opacity=".5"/>`);
    /* the carriage: two cheeks from the trunnions down to the trail */
    if (k !== 'mortar') {
      parts.push(`<path d="M${trunnionX + 26} ${trunnionY - 6} L${trunnionX - 4} ${trunnionY - 16} L${(W * 0.08).toFixed(1)} ${ground - 4} L${(W * 0.08 + 22).toFixed(1)} ${ground} L${trunnionX + 30} ${trunnionY + 18} Z" fill="${WOOD}" ${line(1)}/>`);
      const r = wheel / s / 2;
      parts.push(`<circle cx="${trunnionX}" cy="${ground - r}" r="${r.toFixed(1)}" fill="none" stroke="${LEATHER}" stroke-width="${Math.max(3, r * 0.09).toFixed(1)}"/>`);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; parts.push(`<line x1="${trunnionX}" y1="${(ground - r).toFixed(1)}" x2="${(trunnionX + Math.cos(a) * r * 0.92).toFixed(1)}" y2="${(ground - r + Math.sin(a) * r * 0.92).toFixed(1)}" stroke="${WOOD}" stroke-width="2"/>`); }
      parts.push(`<circle cx="${trunnionX}" cy="${(ground - r).toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="${WOOD}" ${line(.8)}/>`);
    } else {
      parts.push(`<path d="M${trunnionX - 70} ${ground} L${trunnionX + 70} ${ground} L${trunnionX + 60} ${ground - 40} L${trunnionX - 60} ${ground - 40} Z" fill="${WOOD}" ${line(1)}/>`);
    }
    /* the barrel: from the breech to the muzzle, a unicorn's narrower chamber at the breech */
    const by = breech / s / 2, my = muzzle / s / 2;
    const chamber = k === 'unicorn' || k === 'howitzer' ? by * 0.72 : by;
    parts.push(`<g transform="rotate(${tilt} ${trunnionX} ${trunnionY})">`);
    parts.push(`<path d="M${bx} ${trunnionY - chamber} L${bx + (mx - bx) * 0.18} ${trunnionY - by} L${mx} ${trunnionY - my} L${mx} ${trunnionY + my} L${bx + (mx - bx) * 0.18} ${trunnionY + by} L${bx} ${trunnionY + chamber} Z" fill="${BRASS}" ${line(1.1)}/>`);
    for (const f of [0.18, 0.42, 0.7]) { const x = bx + (mx - bx) * f, h = by + (my - by) * f + 2; parts.push(`<line x1="${x}" y1="${trunnionY - h}" x2="${x}" y2="${trunnionY + h}" ${line(1)}/>`); }
    parts.push(`<circle cx="${bx - 6}" cy="${trunnionY}" r="5" fill="${BRASS}" ${line(.8)}/><circle cx="${trunnionX}" cy="${trunnionY}" r="${Math.max(3, by * 0.4).toFixed(1)}" fill="${BRASS}" ${line(.8)}/>`);
    if (k === 'unicorn') parts.push(`<path d="M${trunnionX - 18} ${trunnionY - by} q8 -14 18 -6 q-6 2 -6 8" fill="none" ${line(1.3)}/>`);
    parts.push('</g>');
    parts.push(scaleBar(W, H, s));
    parts.push('</svg>');
    return { svg: parts.join(''), mmPerPx: s };
  }
  /* small arms and blades: a profile along the length */
  const len = g.lengthMm ?? g.bladeMm ?? (k === 'musket' ? 1460 : k === 'rifle' ? 1200 : k === 'carbine' ? 1100 : k === 'pistol' ? 420 : k === 'lance' ? 2900 : k === 'bayonet' ? 450 : 950);
  const width = Math.max(len * 1.08, 1500), height = k === 'lance' ? 260 : 300;
  const s = mmPerPx ?? width / 560;
  const W = width / s, H = height / s, y = H / 2, x0 = (W - len / s) / 2, x1 = x0 + len / s;
  const parts: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" role="img" aria-label="${esc(item.name)}">`];
  if (k === 'musket' || k === 'rifle' || k === 'carbine' || k === 'pistol') {
    const butt = (x1 - x0) * (k === 'pistol' ? 0.36 : 0.26), b = (x1 - x0) * 0.012 + 2;
    parts.push(`<path d="M${x0} ${y + 10} Q${x0 + butt * 0.4} ${y + 14} ${x0 + butt} ${y + 3} L${x1 - (x1 - x0) * 0.06} ${y + 2} L${x1 - (x1 - x0) * 0.06} ${y - 2} L${x0 + butt * 0.9} ${y - 3} Q${x0 + butt * 0.4} ${y - 2} ${x0} ${y - 14} Z" fill="${WOOD}" ${line(.9)}/>`);
    parts.push(`<rect x="${x0 + butt * 0.95}" y="${y - b}" width="${x1 - x0 - butt * 0.95}" height="${b * 1.4}" fill="${STEEL}" ${line(.7)}/>`);
    parts.push(`<path d="M${x0 + butt * 1.02} ${y - 3} q4 -8 10 -6 l2 8 z" fill="${STEEL}" ${line(.6)}/>`);
    for (const f of [0.45, 0.68, 0.88]) parts.push(`<line x1="${x0 + (x1 - x0) * f}" y1="${y - b - 1}" x2="${x0 + (x1 - x0) * f}" y2="${y + b}" stroke="${BRASS}" stroke-width="2"/>`);
  } else if (k === 'lance') {
    parts.push(`<line x1="${x0}" y1="${y}" x2="${x1 - 30}" y2="${y}" stroke="${WOOD}" stroke-width="3"/><path d="M${x1 - 32} ${y - 4} L${x1} ${y} L${x1 - 32} ${y + 4} Z" fill="${STEEL}" ${line(.7)}/>`);
    parts.push(`<path d="M${x1 - 70} ${y} L${x1 - 140} ${y - 18} L${x1 - 140} ${y} Z" fill="#b3262a" ${line(.6)}/><path d="M${x1 - 70} ${y} L${x1 - 140} ${y} L${x1 - 140} ${y + 18} Z" fill="#efeae0" ${line(.6)}/>`);
  } else {
    /* a blade: straight for a broadsword or a bayonet, curved for a sabre */
    const curve = g.curve ?? (k === 'sabre' ? 0.06 : k === 'sidearm' ? 0.02 : 0);   // тесак: «клинок незначительной кривизны»
    const hilt = Math.min(140, (x1 - x0) * 0.16), sag = (x1 - x0) * curve;
    parts.push(`<path d="M${x0 + hilt} ${y - 4} Q${(x0 + x1) / 2} ${y - 4 + sag} ${x1} ${y + sag * 0.4 - 6} Q${(x0 + x1) / 2} ${y + 6 + sag} ${x0 + hilt} ${y + 5} Z" fill="${STEEL}" ${line(.8)}/>`);
    parts.push(`<rect x="${x0}" y="${y - 5}" width="${hilt}" height="10" rx="4" fill="${LEATHER}" ${line(.7)}/><path d="M${x0 + hilt - 4} ${y - 16} q10 16 0 32" fill="none" stroke="${BRASS}" stroke-width="3"/>`);
  }
  parts.push(scaleBar(W, H, s));
  parts.push('</svg>');
  return { svg: parts.join(''), mmPerPx: s };
}

/** One metre (or half a metre, if the drawing is small) under the drawing: the scale is part of the plate. */
function scaleBar(W: number, H: number, s: number): string {
  const mm = W * s > 2500 ? 1000 : 500, px = mm / s, x = W - px - 12, y = H - 4;
  return `<g opacity=".7"><line x1="${x}" y1="${y}" x2="${x + px}" y2="${y}" ${line(1)}/><line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y}" ${line(1)}/><line x1="${x + px}" y1="${y - 4}" x2="${x + px}" y2="${y}" ${line(1)}/>`
    + `<text x="${x + px / 2}" y="${y - 6}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="10" fill="${INK}">${mm === 1000 ? '1 м' : '0,5 м'}</text></g>`;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
