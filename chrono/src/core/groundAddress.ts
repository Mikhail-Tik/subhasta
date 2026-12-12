import { isoToJdn, jdnToIso } from './calendar';
import type { BattleEntry } from './shelves';

/** A four-digit clock alone loses the day on multi-date grounds, and
 * 'paris-1812' is already a city address. Keep legacy clocks readable. */
export function groundAddress(b: Pick<BattleEntry,'id'|'date'>, minutes: number, eyes: string) {
  const t = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const day = jdnToIso(isoToJdn(b.date.start) + Math.floor(minutes / 1440));
  const hm = String(Math.floor(t / 60)).padStart(2,'0') + String(t % 60).padStart(2,'0');
  return `#ground-${b.id}-d${day}-${hm}${eyes ? '-' + eyes : ''}`;
}
export function readGroundAddress(hash: string, entries: ReadonlyMap<string, BattleEntry>) {
  const parts = /^#ground-([a-z0-9-]+)-d(\d{4}-\d{2}-\d{2})-([01]\d|2[0-3])([0-5]\d)(?:-([a-z0-9-]+))?$/.exec(hash);
  if (!parts) return;
  const id = parts[1]!, date = parts[2]!, b = entries.get(id);
  if (!b || jdnToIso(isoToJdn(date)) !== date) return;
  const day = isoToJdn(date) - isoToJdn(b.date.start);
  return {id, minutes: day * 1440 + Number(parts[3]) * 60 + Number(parts[4]), eyes: parts[5] ?? ''};
}
