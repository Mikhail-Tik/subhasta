/* the takes that are recorded: a second of the recording to a second of the scene */
import { lidsOf } from '../../src/austerlitz/look.ts';
import { eyes } from '../../src/austerlitz/look.ts';
export const TAKES = {
  morning: (t) => ({ t, day: 0, shut: lidsOf(t) }),
  /* he looks, shuts his eyes at 2.5 s, and opens them on the evening */
  evening: (t) => { const e = eyes(t, 2.5, 9.5); return { t: 40 + t, day: e.day, shut: e.shut, open: t - 9.5 }; },
  /* the morning from the fall: his breath grows quiet and two lines of the book come and go; thirty-four seconds */
  line: (t) => ({ t, day: 0, shut: lidsOf(t) }),
};
