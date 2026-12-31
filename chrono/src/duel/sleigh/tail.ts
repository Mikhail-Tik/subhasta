import * as T from 'three';

/** the bay's tail: long hair in locks, from the dock that stands off a little at a trot down to the hocks; no two locks fall alike. (Before it hung in the air behind him like a board.) */
export function tail(horse: T.BufferGeometry): T.BufferGeometry {
  let k = 1837; const rnd = (): number => { k = (Math.imul(k, 1664525) + 1013904223) >>> 0; return k / 4294967296; }, bell = (): number => (rnd() + rnd() + rnd()) / 1.5 - 1;
  const LOCKS = 460, N = 11, pos: number[] = [], facing: number[] = [], tint: number[] = [], lit: number[] = [], kind: number[] = [], ix: number[] = [];
  const spine = (t: number, long: number): T.Vector3 => { const f = Math.min(1, t * 3.2), a = f * 1.35; return new T.Vector3(1.603, 1.392 + .035 * Math.sin(a) - (1 - Math.cos(a)) * .105 - Math.max(0, t - .3125) * long, 6.135 + .150 * Math.sin(a) + .030 * Math.sin(t * 4)); };
  for (let i = 0; i < LOCKS; i++) {
    const from = Math.pow(rnd(), 1.4) * .30, long = 1.02 + .34 * bell() * .5 + (rnd() < .12 ? -.35 * rnd() : 0), a = rnd() * Math.PI * 2, out = Math.sqrt(rnd()), w0 = .0045 + .0055 * rnd(), wave = rnd() * 6.3, much = .010 + .016 * rnd(), shade = .55 + .9 * Math.pow(rnd(), 2), red = rnd() < .3 ? 1.35 : 1, base = pos.length / 3;
    const stray = rnd() < .08 ? 2.2 : 1; let last = new T.Vector3(); const P: T.Vector3[] = [], R: number[] = [];
    for (let j = 0; j < N; j++) { const s = j / (N - 1), t = from + (1 - from) * s, c = spine(t, long), full = .012 + .070 * Math.sin(Math.min(1, t * 1.25) * Math.PI * .62) * (1 - .35 * t), r = out * full * stray; c.x += Math.cos(a) * r + much * s * Math.sin(wave + t * 7) * .9; c.z += Math.sin(a) * r * .72 + much * s * Math.cos(wave * 1.7 + t * 6) * .8; P.push(c); R.push(t); }
    for (let j = 0; j < N; j++) {
      const d = P[Math.min(N - 1, j + 1)]!.clone().sub(P[Math.max(0, j - 1)]!).normalize(), n = new T.Vector3(Math.cos(a) * .9, .1, Math.abs(Math.sin(a)) * .6 + .55).addScaledVector(d, -1 * (Math.cos(a) * .9 * d.x + .1 * d.y + (Math.abs(Math.sin(a)) * .6 + .55) * d.z)).normalize(), side = d.clone().cross(n), wide = w0 * (1 - .85 * Math.pow(j / (N - 1), 3)) * (j === 0 ? .5 : 1), move = -Math.max(0, (R[j]! - .18) / .82);
      for (const e of [-1, 1]) { const v = P[j]!.clone().addScaledVector(side, e * wide), m = n.clone().addScaledVector(side, e * .55).normalize(); pos.push(v.x, v.y, v.z); facing.push(m.x, m.y, m.z, move); const q = shade * (.75 + .5 * R[j]!); tint.push(Math.pow(.020 * q * red, 1 / 2.4), Math.pow(.0125 * q, 1 / 2.4), Math.pow(.0088 * q, 1 / 2.4), 1); const l = Math.pow(.30 + .55 * out, 1 / 2.4); lit.push(l * .80, l * .88, l, 1); kind.push(8); }
      if (j) { const b = base + j * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); }
    }
    last = P[0]!; void last;
  }
  /* the board goes */
  const k0 = horse.getAttribute('kind'), f0 = horse.getAttribute('facing'), i0 = horse.index!, keep: number[] = []; for (let i = 0; i < i0.count; i += 3) if (!(k0.getX(i0.getX(i)) === 8 && f0.getW(i0.getX(i)) < -.03)) keep.push(i0.getX(i), i0.getX(i + 1), i0.getX(i + 2)); horse.setIndex(keep);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('facing', new T.Float32BufferAttribute(facing, 4)); g.setAttribute('tint', new T.Float32BufferAttribute(tint, 4)); g.setAttribute('lit', new T.Float32BufferAttribute(lit, 4)); g.setAttribute('kind', new T.Float32BufferAttribute(kind, 1)); g.setIndex(ix); return g;
}
