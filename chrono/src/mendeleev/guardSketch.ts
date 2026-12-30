import * as T from 'three';
import { placeOf, type ActionView } from './dream';
import { FIRST } from './elements';
import { still } from './playScore';

/** If the context is unavailable, keep the same camera, hit positions, clock and tasks. */
export function paperDesk() {
  const things: Record<string, { at: T.Vector3; body: T.Group }> = {};
  for (const e of FIRST) things[e.sign] = { at: placeOf(e.sign), body: new T.Group() };
  const whole = new T.Group();
  const right = { whole, set(at: T.Vector3, turn: T.Quaternion) {
    whole.position.set(.259, -.79, -.03).applyQuaternion(turn).add(at).multiplyScalar(whole.scale.x);
  } };
  return {
    things, desk: { hand: { right } },
    step(_film: number, shot?: ActionView) {
      FIRST.forEach(({ sign }, i) => {
        const { body, at } = things[sign];
        body.position.copy(at);
        body.visible = !!shot && (shot.order?.indexOf(i)??i) <= (shot.order?.indexOf(shot.index)??shot.index);
        if (i === shot?.index && FIRST[i].volume !== null) body.position.y += 2.7 * Math.min(1, Math.max(0, -shot.age * 1.7));
      });
      return 0;
    },
  };
}

const pigments = ['#a2a8a4', '#a5aba8', '#7b4231', '#39302b', '#b8d1c9', '#acd3d6', '#d1c185',
  '#abaeab', '#c3c4be', '#ced1c5', '#504d4d', '#ded89b', '#f5c300', '#c1cf47'];

type SketchWorld = { things: ReturnType<typeof paperDesk>['things']; desk: { hand: { right: { whole: T.Group } } } };

export function sketch(canvas: HTMLCanvasElement, camera: T.PerspectiveCamera, world: SketchWorld,
                       shot: ActionView | undefined, time: number) {
  const c = canvas.getContext('2d')!;
  const { width: w, height: h } = canvas;
  const ink = c.createRadialGradient(w * .55, h * .57, 0, w * .53, h * .42, Math.max(w, h) * .78);
  ink.addColorStop(0, '#486439'); ink.addColorStop(.5, '#21392b'); ink.addColorStop(1, '#160e09');
  c.fillStyle = ink; c.fillRect(0, 0, w, h);
  const point = (v: T.Vector3) => {
    const p = v.clone().project(camera);
    return { x: (.5 + p.x / 2) * w, y: (.5 - p.y / 2) * h, z: p.z };
  };
  const oval = (x: number, y: number, a: number, b: number, fill: string | CanvasGradient) => {
    c.beginPath(); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
  };
  const size = Math.min(w, h);
  if (!shot || shot.bare) {
    for (let i = 0; i < 14; i++) {
      const x = w * .5 + (i % 7 - 3) * size * .125, y = h * (.4 + .18 * Math.floor(i / 7));
      c.fillStyle = '#dfcaa4'; c.fillRect(x - size * .055, y - size * .07, size * .11, size * .14);
      c.fillStyle = '#34261a'; c.textAlign = 'center'; c.font = 'italic ' + size * .05 + 'px Georgia';
      c.fillText(FIRST[i].sign, x, y + size * .014);
    }
    return;
  }
  const drop = point(new T.Vector3(.02, .06, .10));
  const water = size * .135;
  oval(drop.x, drop.y, water, water * .48, '#d8e4eabc');
  oval(drop.x, drop.y - 2, water * .99, water * .46, '#346157');
  oval(drop.x - water * .36, drop.y - water * .23, water * .24, water * .055, '#f6ebcf');
  if (shot.index === 0 && world.desk.hand.right.whole.visible) {
    const v = world.desk.hand.right.whole.position;
    const p = point(v.lengthSq() ? v : new T.Vector3(.14, .32, .4)), r = size * .11;
    for (let i = 0; i < 4; i++) oval(p.x - r * .84, p.y - r * .41 + i * .25 * r, r * (1 - .04 * Math.abs(1 - i)), r * .12, '#d8976a');
    oval(p.x, p.y, r, r * .64, '#df9f70'); oval(p.x + r * .03, p.y - r * .61, r * .49, r * .18, '#eeaf7f');
  }
  const across = (shot.across ?? 0) > .44;
  const stroke = (a: {x: number; y: number}, b: {x: number; y: number}, width: number, colour: string) => {
    c.lineWidth = width; c.strokeStyle = colour; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
  };
  for (let i = FIRST.length-1; i >= 0; i--) {
    const e = FIRST[i], { body } = world.things[e.sign];
    if (!body.visible) continue;
    const v = body.position.clone(); v.y += .098;
    const { x, y, z } = point(v);
    if (z < -1 || z > 1) continue;
    const r = Math.min(size * .16, Math.max(5, Math.abs(point(v.add(new T.Vector3(.135, 0, 0))).x - x)));
    const shine = c.createRadialGradient(x - r * .36, y - r * .43, 0, x, y, r);
    shine.addColorStop(0, '#fff3d8'); shine.addColorStop(.47, pigments[i]); shine.addColorStop(1, '#493933');
    oval(x, y + r * .63, r, r * .23, '#130b0966');
    if (['N','O','Cl'].includes(e.sign)) {
      const top = point(body.position.clone().add(new T.Vector3(0, .43, 0)));
      c.fillStyle = i === 13 ? '#bbd12f96' : '#a7efeb5e'; c.strokeStyle = '#d1e6d2bd'; c.lineWidth = 2;
      c.fillRect(x - r, top.y, r * 2, y + .63 * r - top.y); c.strokeRect(x - r, top.y, r * 2, y + .63 * r - top.y);
      oval(x, top.y, r, r * .23, '#c6f1d396');
    } else oval(x, y, r, r * .79, shine);
    if (across && i >= 7 && (i !== shot.index || shot.link > .08)) {
      const left = point(world.things[FIRST[i - 7].sign].at);
      for (let n = 0; n < e.atomicity; n++) {
        const y0 = y + (n - (e.atomicity - 1) / 2) * size * .015;
        stroke({ x: left.x + 1.8 * r, y: y0 }, { x: x - 1.8 * r, y: y0 }, size * .004, '#fff2d9');
      }
    }
    if (!across && (i !== shot.index || shot.chalk > .08)) {
      c.textAlign = 'center'; c.fillStyle = '#fff2d9'; c.font = 'italic ' + Math.max(16, size * .046) + 'px Georgia';
      c.fillText(e.sign + ' = ' + String(e.weight).replace('.', ','), x, y + 1.36 * r);
    }
  }
  const sign = FIRST[shot.index].sign, p = world.things[sign].body.position;
  const age = shot.age - still(shot.index);
  if (age < 0 || age > 5.4 || across) return;
  const u = Math.max(0, Math.min(1, (shot.reach ?? 0) + age * 2)), side = shot.cross ?? 0;
  if (sign === 'Li' || sign === 'Na') {
    const source = point(p.clone().add(new T.Vector3(.064 * (sign === 'Li' ? 1 : -1), .067, .202)));
    const t = time * (shot.index ? 2.8 : .51);
    const x = source.x * (1 - u) + (drop.x + water * .52 * Math.sin(t)) * u;
    const y = source.y * (1 - u) + (drop.y + water * .18 * Math.cos(t)) * u - water * .3 * Math.sin(u * Math.PI) + side * .21 * water;
    oval(x, y, water * .11, water * .088, '#dddcd3');
    if (age > .51) for (let k = 0; k < 9; k++) oval(x + water * .22 * Math.sin(k * 5 + t), y - water * .55 * ((t + k / 9) % 1), 2, 2, '#effff9');
  } else if (sign === 'C' || sign === 'N' || sign === 'O') {
    const carbon = sign === 'C';
    if (age > (carbon ? 1.22 : 3.54)) return;
    const offset = carbon ? new T.Vector3(.465 - u * .245 + .15 * side, .371 - u * .315, .1) :
      new T.Vector3(.197 * (1 - u) + .24 * side * (1 - u), .594 - u * .289, 0);
    const end = p.clone().add(offset), tip = point(end);
    const handle = point(end.add(new T.Vector3(carbon ? .48 : .11, carbon ? .18 : .53, 0)));
    stroke(tip, handle, size * .009, '#c18e4d');
    const flame = carbon || (sign === 'N' ? age < .61 : age > .62);
    if (flame) {
      const r = size * (.039 + .003 * Math.sin(time * 23));
      oval(tip.x, tip.y - r, r * .56, r, '#ff9e2c'); oval(tip.x, tip.y - .68 * r, r * .31, .65 * r, '#fff1b1');
    } else if (sign === 'O') oval(tip.x, tip.y, size * .012, size * .012, '#f27029');
  }
}
