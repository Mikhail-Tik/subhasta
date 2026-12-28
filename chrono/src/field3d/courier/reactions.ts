import { places, type Job } from './places';
import { surfaceHeight } from './land';

// Recording marks only. These describe proposed performances, not words
// attributed to anyone in an account of the battle. No audio resources.
function cue(id: string, who: Job, speaker: string, when: string, delay: number, height: number) {
  const [, x, z] = places.find(([role]) => role === who)!;
  return { id, who, speaker, when, delay, at: [x, surfaceHeight(x, z) + height, z] as const };
}
export const voices = [
  cue('make-way', 'watch', 'Часовой у ближнего огня', 'Когда убрал ствол с пути', .67, 1.64),
  cue('by-the-birch', 'stoop', 'Солдат у берёзы', 'Приподнял голову на топот', .54, 1.52),
  cue('calling-out', 'call', 'Ищущий своих у дальнего огня', 'Вновь подносит ладонь ко рту после проезда', 1.35, 1.63),
];

function ease(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function listener([job, x, z, yaw]: typeof places[number]) {
  const reach = { asleep: 0, watch: 4.05, stoop: 3.37, warm: 3.03, mend: 2.74, call: 4.5, shoulder: 2.24, listen: 3.67 };
  const delay = { asleep: 0, watch: .08, stoop: .17, warm: .26, mend: .38, call: .11, shoulder: .32, listen: .05 };
  const rise = { asleep: 1, watch: .57, stoop: .59, warm: .96, mend: .73, call: .41, shoulder: .59, listen: .68 };
  const result = {
    job, x, z, yaw, reach: reach[job], delay: delay[job], rise: rise[job],
    value: 0, turn: 0, since: -1, last: -1, strength: 0,
    cue: voices.find(v => v.who === job), voiceAt: -1,
  };
  return result;
}

// Integrated on the same fixed clock as hoof contact. A startle has an
// attack, a pause and a much slower release, even if the horse pulls up.
// Looking away never restarts it. voiceAt is one marker per encounter.
export class Reactions {
  readonly people = places.map(listener);
  step(time: number, x: number, z: number, speed: number) {
    for (let i = 0; i < this.people.length; i++) {
      const p = this.people[i];
      if (p.job === 'asleep') continue;
      const dx = x - p.x, dz = z - p.z;
      const radius = p.reach + .42 * speed;
      const d2 = dx * dx + dz * dz;
      if (speed > .62 && d2 < radius * radius) {
        if (p.since < 0) {
          p.since = time;
          p.strength = 0;
          if (p.cue) p.voiceAt = time + p.cue.delay;
        }
        const bearing = Math.atan2(dx, dz) - p.yaw;
        const turn = Math.atan2(Math.sin(bearing), Math.cos(bearing));
        p.turn += .05 * (Math.min(1.4, Math.max(-1.4, turn)) - p.turn);
        p.strength = Math.max(p.strength, Math.min(1, .55 + speed * .087 + .48 * (1 - Math.sqrt(d2) / radius)));
        p.last = time;
      }
      if (p.since < 0) continue;
      const release = ease((time - p.last - 1.3) / 1.58);
      const onset = (time - p.since - p.delay) / (p.rise * (1.19 - p.strength * .36));
      p.value = ease(onset) * (1 - release) * p.strength;
      if (release === 1) { p.since = -1; p.turn = 0 }
    }
  }
}
