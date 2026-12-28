/* story/courier/facts.ts — what the courier of 27 August 1812 can have seen and can therefore say (board F-45; the author's word
   of 28 Dec 2026: «…подготовка к экзаменам происходила естественно и затягивала»).

   A fact is a short thing a man who was there could say. Each stands on a record the cartridge of 1812 already carries — the
   same source, the same place in it, the same mark — so nothing is said at a post station that the package does not hold; the
   test (tests/courier-story.test.ts) holds every one of them to the cartridge. How the courier words it is ours.
   `seenAt` says where on his way he sees it: by his errand itself, in the camp at dawn, on the field, on the road. A fact not
   seen cannot be told (story/courier/asking.ts) — and is what a second ride is for. */
import type { Provenance } from '../../types/chronoglobe';

export type Topic = 'command' | 'battle' | 'ground' | 'decision' | 'packet';
export type SeenAt = 'errand' | 'camp' | 'field' | 'road';
export interface Fact {
  id: string;
  topic: Topic;
  /** as the courier says it */
  said: string;
  seenAt: SeenAt;
  /** the cartridge's own citation of it; none for what is ours (`basis` then says so) */
  provenance: Provenance[];
  basis?: string;
}

const REPORT: Provenance = { sourceId: 'c10-bogdanovich-t2-1859-doc', citationDetail: 'т. 2, с. 229–230 (рапорт от 27 августа 1812 г.; «Северная почта», 1812, № 70)', certainty: 'S' };
const BRE_BATTLE: Provenance = { sourceId: 'bolshaya-rossiiskaya-entsikl-2fb8d1', citationDetail: 'статья «Бородинское сражение 1812»: «П. И. Багратион был тяжело ранен…»', certainty: 'S' };

export const FACTS: readonly Fact[] = [
  { id: 'commander', topic: 'command', seenAt: 'errand', said: 'Главнокомандующий — князь Кутузов. От него и пакет.',
    provenance: [{ sourceId: 'bolshaya-rossiiskaya-entsikl-731fd9', citationDetail: 'статья целиком (у веб-страницы нет страниц); «died, on 28 April, 1813»', certainty: 'S' }] },
  { id: 'first-army', topic: 'command', seenAt: 'camp', said: 'Первой армией командовал Барклай-де-Толли.',
    provenance: [{ sourceId: 'russkii-biograficheskii-slov-2b0994', citationDetail: 'статья словаря о самом лице', certainty: 'S' }] },
  { id: 'left-wing', topic: 'command', seenAt: 'field', said: 'Левым крылом командовал князь Багратион. Он тяжело ранен.',
    provenance: [{ sourceId: 'bolshaya-rossiiskaya-entsikl-49e10e', citationDetail: 'статья целиком (у веб-страницы нет страниц)', certainty: 'S' }, BRE_BATTLE] },
  { id: 'all-day', topic: 'battle', seenAt: 'camp', said: 'Сражение было общее и шло до самой ночи.', provenance: [REPORT] },
  { id: 'losses', topic: 'battle', seenAt: 'field', said: 'Потеря с обеих сторон велика.', provenance: [REPORT] },
  { id: 'batteries', topic: 'battle', seenAt: 'field', said: 'Батареи переходили из рук в руки.', provenance: [REPORT] },
  { id: 'fleches', topic: 'ground', seenAt: 'field', said: 'Флеши на левом крыле к полудню остались за неприятелем.', provenance: [BRE_BATTLE] },
  { id: 'retreat', topic: 'decision', seenAt: 'road', said: 'Армия отходит за Можайск.', provenance: [REPORT] },
  { id: 'sealed', topic: 'packet', seenAt: 'errand', said: 'Что в пакете — не знаю: он запечатан.', provenance: [],
    basis: 'Что гонец не читал донесения, которое вёз, — допущение редакции: источники пакета не говорят, знал ли он его слова.' },
];
export const factOf = (id: string): Fact | undefined => FACTS.find((f) => f.id === id);

/** The item of the official codifier the whole errand belongs to (as the cartridge's chapters cite it). */
export const EXAM = {
  exam: 'ОГЭ', subject: 'история', code: '4.2', wording: 'Отечественная война 1812 г. – важнейшее событие отечественной и мировой истории XIX в.',
  provenance: { sourceId: 'fipi-oge-2026-history', citationDetail: 'элемент содержания 4.2', certainty: 'V' } as Provenance,
} as const;
