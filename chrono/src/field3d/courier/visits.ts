import type { Journey } from './journey';
import { mountTime, tick } from './ride';

export const visits = ['camp', 'hollow', 'halt', 'field', 'road', 'sentry', 'sleep', 'listen'] as const;
export type Visit = typeof visits[number];
export function isVisit(view: string): view is Visit {
  return visits.some(name => name === view);
}

// Photo / smooth only. Replay the ordinary controls from the opening mark.
// No teleport to an unobstructed point, no steering of an interactive ride.
// The time is measured from the start of the approach (or the turn east).
export function visit(j: Journey, view: Visit, time: number) {
  j.reset();
  const run = (ticks: number, pace: number, turn = 0) => {
    j.target = pace;
    for (let i = 0; i < ticks; i++) j.advance(tick, turn);
  };
  run(Math.ceil(mountTime / tick), 0);
  const left = view === 'hollow' || view === 'listen';
  const road = view === 'road' || view === 'field';
  run(road ? 130 : view === 'hollow' ? 152 : left ? 167 : 115, 0, 1);
  const ticks = Math.round(time / tick);
  if (road) {
    run(574, 2);
    run(99, 0);
    run(100, 0, -1);
    j.look = view === 'field' ? -1.745 - Math.min(time, 3) * .22 : .32;
    j.tilt = view === 'field' ? -.184 : -.24;
    run(ticks, 2);
  } else if (view === 'halt') {
    j.look = -.87;
    run(346, 1);
    j.changeSeat();
    run(Math.min(ticks, 424), 0);
    if (ticks > 424) {
      j.changeSeat();
      run(ticks - 424, 0);
    }
  } else {
    j.look = left ? .266 : -.933;
    j.tilt = left ? -.074 : -.084;
    run(ticks, left ? 2 : 1);
  }
}
