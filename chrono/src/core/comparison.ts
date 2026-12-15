import type { TacticalBattle } from '../types/chronoglobe';

/** A single instant for five views, chosen by the editor. 10:00 Greenwich
 * mean solar time -> 4 minutes per degree east. No claim about local clocks. */
export const comparisonDate = '1812-09-07';
export const comparisonMinute = (b: TacticalBattle) => 600 + Math.round(4 * b.centre.lng);
const features: Record<string,string[]> = {
  smolensk: ['dnieper-gate','smolensk-wall','smolensk-bridge'],
  moscow: ['kremlin','kitay-gorod','trading-rows','moskvoretsky-bridge'],
  petersburg: ['admiralty','senate','winter-palace','peter-paul-cathedral','peter-paul-fortress'],
};

/** Adapt the view only. Never move an order of battle, an eyewitness or a
 * weather record from the local chapter to another day. */
export function onComparisonDay(b: TacticalBattle): TacticalBattle {
  if (b.date.start === comparisonDate) return b;
  const keep = features[b.id];
  if (!keep) return b;
  const landmarks = b.features.filter(f => keep.includes(f.id));
  const method = 'Общий момент выбран редакцией. Часы приближённо показывают местное среднее солнечное время. Ориентиры взяты с планов разных лет. Вид города на этот день условен (U).';
  return {
    id: b.id, centre: b.centre, extentKm: b.extentKm, name: '7 сентября · ' + b.name.split(/[.:·]/)[0],
    chapterId: 'borodino', date: {start:comparisonDate,precision:'day'}, features:landmarks,
    units:[], hq:[], strengths:[], losses:[], method, provenance: landmarks.map(f => f.provenance),
    phases: landmarks.map((f,i) => ({
      time: (['08:00','14:00','17:00','18:00','19:00'] as const)[i]!, timeLabel:'Условный час осмотра',
      title:f.name, text:method, provenance:f.provenance, evidence:'reconstruction',
    })),
  };
}
