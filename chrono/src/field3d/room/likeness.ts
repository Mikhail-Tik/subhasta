/* field3d/room/likeness.ts — what a historical person looked like: one record a person, read by every 1:1 scene in which a figure
   of that id stands, so Kutuzov is the same man at Fili, at Tarutino and before Maloyaroslavets (the owner's decision of 23 Dec 2026,
   CLAUDE.md: «create the sense of being among real people with all their differences, however slight»).

   A record is a reconstruction from portraits of the time and the words of those who saw the person; every trait it sets says where it
   comes from (`sources`, graded V/S/U like the rest of the product, CLAUDE.md §8). The traits are those of the head model of figure.ts
   (`Face`, `HairStyle`, `BeardStyle`): proportions, not pictures — no portrait is copied onto a face. What the record does not set,
   the figure keeps from its dress and its seed. */
import type { BeardStyle, Face, HairCut, HairStyle, TashStyle } from './figure';

export type Grade = 'V' | 'S' | 'U';
export interface LikenessSource {
  /** what it gives: «портрет», «описание», «фотография» */
  kind: 'portrait' | 'words' | 'photo';
  /** the work, its maker and date, where it is kept, and where we saw it (the edition, its plate or page) */
  text: string;
  url?: string;
  grade: Grade;
}
/** what a record changes in a figure's dress on the day: a cap, the epaulettes left off, an order's sash */
export interface Wear {
  /** a cap worn outdoors; not in the spaces named (an izba): there the head is bare */
  cap?: { kind: 'forage'; colour: number; except?: readonly string[] };
  /** the gold epaulettes and their bullion are not worn (a frock coat without epaulettes) */
  plain?: boolean;
  /** the sash over the right shoulder, not about the waist */
  sashOver?: boolean;
  /** P-10: a frock coat to the knee, closed, with no tails, over the dress's own (Kutuzov «в сюртуке без эполет») */
  surtout?: boolean;
  /** P-10: the coat worn open on the breast over the white waistcoat (Napoleon on the portraits of 1812) */
  open?: boolean;
  /** P-10: the orders on the coat's left breast: stars and crosses, each cross on its ribbon (colours as on the ribbon) */
  orders?: { stars: number; crosses: readonly { ribbon: readonly number[]; cross: number }[] };
}
export interface Likeness {
  id: string;
  /** as on the screen: «М. И. Кутузов» */
  name: string;
  /** the year of birth (as the cartridge has it); the age is the scene's year less this */
  born: number;
  /** the year in which the 1:1 scenes show the person, until the scene passes its own */
  seen: number;
  /** the year of death, so that a scene after it cannot borrow the face */
  died?: number;
  /** other ids the 1:1 scenes give the person (Pskov 1917 calls Nicholas II «nicholas») */
  aliases?: string[];
  /** the scenes where an alias stands for the person: a test fails when a new scene uses the alias and is not named here */
  aliasIn?: string[];
  /** metres */
  height: number;
  /** 0 lean … 1 stout */
  stout: number;
  face: Partial<Face>;
  hair: { colour: number; grey?: number; cut?: HairCut } & HairStyle;
  beard?: { len: number; colour?: number } & BeardStyle;
  /** its own colour, where it is not the hair's (Stanislavsky: white hair, a black moustache and black brows) */
  moustache?: TashStyle & { colour?: number };
  browColour?: number;
  /** the iris */
  eyes?: number;
  /** the skin, where it differs from the dress's (linear in sRGB hex) */
  skin?: number;
  pinceNez?: boolean;
  /** the build beyond height and stoutness, where a portrait or a witness gives it (P-9): the head against the body (1 the usual;
   *  Napoleon's «très-forte, ayant vingt-deux pouces de circonférence»), how much shorter the neck is (metres at 1.7 m: the head sits
   *  lower in the collar), how much broader the chest (0 the usual), how much heavier the belly than `stout` alone gives (0 none) */
  build?: { head?: number; neck?: number; chest?: number; belly?: number;
    /** P-10: the bearing at rest: a stoop of the back over the years (0 none … 0.3 bowed), the shoulders let down (metres, negative: lower) */
    stoop?: number; shoulders?: number;
    /** P-20: how a heavy, tired man sinks into a chair (0 upright … 1): the back rounded, the head forward and down into the shoulders */
    slump?: number };
  wear?: Wear;
  /** one line for the card: what the likeness rests on */
  basis: string;
  sources: LikenessSource[];
}

/* ———— the editions where we saw the portraits ———— */
const VORONOVSKY = 'В. М. Вороновский. Отечественная война 1812 г. в пределах Смоленской губернии. СПб., 1912';
const plate = (frame: number): string => `https://archive.org/details/otechestvennajavojna1812gvpredelahsmole96/page/n${frame - 1}/mode/1up`;
/** the portraits of George Dawe's workshop in the Winter Palace, as the album of 1912 prints them, four to a plate */
const GALLERY = 'Вел. кн. Николай Михайлович. Военная галерея 1812 года. СПб., 1912';
const gallery = (leaf: number): string => `https://archive.org/details/nikolajmihajlovichvelknrosvoennaj53/page/n${leaf}/mode/1up`;
const OVRO3 = 'Отечественная война и русское общество. 1812–1912. Т. 3. М.: Т-во И. Д. Сытина, 1912';
const ovro3 = (leaf: number): string => `https://archive.org/details/otechestvennajavojnairusskoeobschestvo183/page/n${leaf}/mode/1up`;
const TOLL = 'Из записок К. Ф. Толя // Русский инвалид. 1899. № 162; по: М. А. Булатов, Н. М. Коробков, с. 20';
const MAL = 'П. Н. Малянтович. В Зимнем дворце 25—26 октября 1917 года // Былое. 1918. № 12. С. 111—141';
const MAL_URL = 'https://archive.org/details/byloe-12-13';
const ANT33 = 'В. А. Антонов-Овсеенко. В семнадцатом году. М.: ГИХЛ, 1933';
const SOK = 'Н. А. Соколов. Убийство царской семьи. Берлин: Слово, 1925';
const SOK_URL = 'https://archive.org/details/B-001-026-956-ALL';
const SHUL = 'В. В. Шульгин. Дни. Л.: Прибой, 1925';
const SHUL_URL = 'https://archive.org/details/shulginvvdnizapiskil192590';
const DUMA1906 = 'Члены Государственной думы (портреты и биографии). Первый созыв. Сост. М. М. Боиович. М.: Т-во И. Д. Сытина, 1906';
const DUMA1906_URL = 'https://archive.org/details/chlenygosudarstvennojdumy38';
const DUMA4 = 'Члены Государственной думы (портреты и биографии). Четвертый созыв. Сост. М. М. Боиович. М.: Т-во И. Д. Сытина, 1913';
const DUMA4_URL = 'https://archive.org/details/chlenygosudarstvennojdumy33';
const CONSTANT = 'Констан (L. Constant Wairy). Mémoires. Paris, 1830; по картриджу 1812 г.';

const BARR = 'На баррикадах революции. Орехово-Зуево, 1927';
const barr = (leaf: number): string => `https://archive.org/details/nabarrikadahrevoljutsii61/page/n${leaf}/mode/1up`;
const MHAT = 'Московский Художественный театр в иллюстрациях и документах. 1898—1938. М., 1938';
const mhat = (leaf: number): string => `https://archive.org/details/1898-1938-1938/page/n${leaf}/mode/1up`;
export const LIKENESSES: readonly Likeness[] = [
  {
    id: 'kutuzov', name: 'М. И. Кутузов', born: 1747, seen: 1812, died: 1813, height: 1.68, stout: 1,
    /* P-9: «so very corpulent and unwieldy» (Wilson); on the 1912 plate the head sits low on a heavy trunk, the neck hardly seen */
    /* P-20: a big head on that trunk, as every lifetime type shows it (Hopwood's and Orłowski's heads are a fifth of the shoulders' breadth
       and more): a reconstruction of the measure */
    build: { head: 1.075, neck: 0.028, chest: 0.35, belly: 0.75, stoop: 0.08, shoulders: -0.012, slump: 0.5 },
    /* the stoop and the let-down shoulders are ours (a reconstruction): a heavy man of 65 «unwieldy» (Wilson), bent forward on the 1912 plate;
       P-20: the neck short, the double chin resting on the collar (Cardelli's profile, Hopwood), but the chin and the neck under it seen
       over the collar, as on Halliday's medal (the coordinator's second look: sunk lower, the neck was lost in it); sunk into his chair
       at Fili, the head down in the shoulders (a reconstruction of a tired, heavy man; no witness tells how he sat) */
    /* a broad fleshy face, heavy jowls and a double chin, a small mouth, a short round nose; the right eye narrowed since the wounds */
    /* P-10: rounder and puffier, as on the 1912 plate — heavy cheeks hanging over the jaw, the double chin, bags under the eyes; a fleshy nose,
       not a sharp one; the right eye nearly shut */
    /* P-20, by the three lifetime types of Rovinsky (cols. 573–576): Cardelli's profile, «самый лучший и похожий», a high forehead
       sloping back, brows in a high arch, a straight nose with a fleshy round tip, a small mouth with the upper lip forward, soft cheeks
       and a soft double chin with no edge; Hopwood after Saint-Aubin (London, 1813): a round heavy face, the brows raised, both eyes open,
       the right one smaller; Orłowski–Cardelli (1812): the right eye's slit narrower and lower. The face lively, as Mme de Staël and
       Wilson saw it («vivacité dans la physionomie», «engagingly intellectual»): not the half-shut eyes of before. The brows thick and dark
       (Hopwood's), not a drawn line; the scars of 1774 and 1788 healed thirty and more years before: pale and faint, no plate shows them;
       the skin even and warm, as all three show it (a painter's kindness, perhaps: the spots of his years fainter, not gone) */
    /* (P-20, step 6: sixty-seven in 1812, as the coordinator read the plates: lines at the eyes and the nose, slack skin under the eyes and on
       the neck, an uneven colour, pores; the right eye more shut. A reconstruction of how far: the engravings smooth all of it) */
    face: { wide: 1.02, long: 0.99, full: 1.35, jowl: 1.4, chin2: 1.15, chin: -0.3, jaw: 1.02, noseLen: 1.04, hook: 0.05, noseW: 1.08, bulb: 0.6, lips: 0.86, mouth: 0.86,
      eyeGap: 1.0, eyeSize: 1.04, lid: 0.15, squint: [0.65, 0], browH: 1.3, browArch: 1.2, browTail: 0.7, browThick: 1.15, browHead: 0.15, forehead: 0.85, scar: 0.35, even: 0.45, cheek: 0.45, old: 0.8, rough: 1.25 },
    /* P-20: not bald: every lifetime image of 1812–1813 shows grey hair over the whole head — on Cardelli's profile curled and brought up
       and forward over the temple in rolls, on Hopwood's brushed up off a high forehead; the line gone back from the brow and the temples,
       short hair before the ears, no whiskers (the bald crown of before came from the 1912 plate, where a cap hides the head) */
    /* (P-20, second look: brushed up and back off the brow, not combed forward in a fringe, and fuller over the ears, in curls, as on both) */
    /* (P-20, step 5: Vendramini after Saint-Aubin, 1813, the lifetime face with shade: white hair in full curls swept back off a high brow and
       out at the temples over the ears, two rolls one over the other at the side as on Cardelli's profile; a reconstruction of their depth) */
    hair: { colour: 0xdcd8d0, grey: 1, bald: 0.4, temple: 0.15, back: 0.55, sides: 0.8, volume: 0.1, curl: 0.4, curly: 0.2, rolls: 0, strands: 1, nape: 0.15, burn: 0.25, burnW: 0.12 },
    eyes: 0x4a4a42,
    /* P-14: the brows darker than the grey hair, as on the 1912 plate; a pale grey of their own read blue in the evening light of a room */
    /* (P-20, the coordinator's second look: thinner, lighter and evener than they were, black and heavy in a high arch, which made the face
       plaintive: on the portraits they are grey-brown, set level, and the look calm and a little mocking) */
    browColour: 0x7d7468, skin: 0xd8ae92,
    wear: { plain: true, sashOver: true, surtout: true, cap: { kind: 'forage', colour: 0xeeebe3, except: ['izba'] } },
    basis: 'По трём прижизненным типам портретов у Ровинского (профиль Кардели, Орловский — Кардели 1812, Гопвуд 1813), запискам К. Ф. Толя, словам Вильсона и изданию 1813 г.: грузный, седые волосы надо лбом и у висков, правый глаз сужен после двух пуль; повязки на глазу ни одно прижизненное изображение не показывает.',
    sources: [
      { kind: 'portrait', text: `Фельдмаршал князь М. И. Кутузов-Смоленский, с портрета из «Императора Александра I» Н. К. Шильдера; ${VORONOVSKY}, ил. 28 к с. 168`, url: plate(245), grade: 'V' },
      { kind: 'portrait', text: 'Кн. М. И. Кутузов, профиль, грав. Кардели (по Ровинскому — «самый лучший и похожий» тип, прототип медалей): Отечественная война и русское общество. 1812–1912. Т. 4. М.: Т-во И. Д. Сытина, 1912, с. 3', url: 'https://archive.org/details/otechestvennajavojnairusskoeobschestvo172/page/n12/mode/1up', grade: 'V' },
      { kind: 'portrait', text: '«Prince Koutousoff», engraved by Hopwood, from an original drawing; London, Longman & Co., 2 Aug. 1813 (тип Сент-Обена): Н. К. Шильдер. Император Александр Первый. Т. 3. СПб.: изд. А. С. Суворина, 1905, лист к с. 38', url: 'https://archive.org/details/imperatoraleksandrpervyjt317/page/n48/mode/1up', grade: 'V' },
      { kind: 'portrait', text: 'Кутузов на коне, рис. А. Орловский, грав. Кардели, 1812 (по Ровинскому «очень схож»): Н. К. Шильдер. Император Александр Первый. Т. 3. СПб.: изд. А. С. Суворина, 1905, лист к с. 177', url: 'https://archive.org/details/imperatoraleksandrpervyjt317/page/n230/mode/1up', grade: 'V' },
      { kind: 'words', text: 'Типы портретов и их сходство: Д. А. Ровинский. Подробный словарь русских гравированных портретов. Т. 1. СПб., 1886, стб. 573–576', url: 'https://archive.org/details/rovinskijdapodrobnyjslovarrusskihgrav4/page/n304/mode/1up', grade: 'S' },
      { kind: 'words', text: 'Рана 1774 г.: пуля «вошла в левый висок и вышла у правого глаза» (с. 17); рана 1788 г.: «пуля вошла в щоку, и прошла насквозь в затылок» (с. 362, примеч.). Жизнь и военные подвиги генерал-фельдмаршала светлейшего князя М. И. Голенищева-Кутузова-Смоленского. СПб.: Военная тип., 1813', url: 'https://archive.org/details/Zhiznivoennyepodvigigeneralfeldmarsha8/page/n17/mode/1up', grade: 'V' },
      { kind: 'words', text: `«в сюртуке без эполет, в белой фуражке без козырька, в шарфе через плечо и с нагайкой в руке»: ${TOLL}`, grade: 'S' },
      { kind: 'words', text: '«so very corpulent and unwieldy that he was obliged to move about, even when in the field, in a little four-wheeled carriage with a head, called a droska» — «так тучен и неповоротлив, что даже в поле передвигался в маленьких четырёхколёсных дрожках с верхом» (перевод редакции; лет ему Уилсон даёт 74, на деле 67): Sir Robert Wilson. Narrative of Events during the Invasion of Russia by Napoleon Bonaparte. London, 1860, с. 131', url: 'https://archive.org/details/narrativeofevent00wils/page/n162/mode/1up', grade: 'V' },
      { kind: 'words', text: 'Рана 1774 г.: «пуля ударила его в левый висок и вылетела у правого глаза»; рана 1788 г. «не оставила других последствий, как только, что один глаз несколько искосило». Русский биографический словарь. Т. 9. СПб., 1903, с. 631–633 (по распознанному тексту, страница не сверена)', url: 'https://archive.org/details/russkijbiograficheskijslovart9knap39', grade: 'S' },
    ],
  },
  {
    id: 'napoleon', name: 'Наполеон I', born: 1769, seen: 1812, died: 1821, height: 1.69, stout: 0.8,
    /* P-9, by Constant: a big head (22 pouces about), the neck a little short, the chest broad, «plus tard il engraissa beaucoup» */
    build: { head: 1.045, neck: 0.024, chest: 0.6, belly: 0.35 },
    /* P-10: the coat open on the white waistcoat; «un crachat et deux croix»: the Legion of Honour's cross on its red ribbon, the Iron Crown's
       on its orange one edged in green (the ribbons' colours by the orders' statutes, which we have not read: a reconstruction) */
    wear: { open: true, orders: { stars: 1, crosses: [{ ribbon: [0xb3202a], cross: 0xefece4 }, { ribbon: [0xd8781e, 0x2e6a3c], cross: 0xc9a24a }] } },
    /* the face of 1812: full, a strong square chin, a straight nose, a thin wide mouth, deep-set blue-grey eyes, a high open forehead */
    /* P-10: broader and fuller than before, as on Adam's lithograph: full cheeks, flesh at the jaw, the beginning of a double chin */
    face: { wide: 1.12, long: 0.95, full: 1.4, jowl: 0.9, chin2: 0.5, chin: 0.55, jaw: 1.1, noseLen: 1.04, hook: 0.15, noseW: 0.95, bulb: 0, lips: 0.7, mouth: 1.04,
      eyeGap: 1.03, eyeSize: 1, lid: 0.2, browH: -0.35, browThick: 0.9, forehead: 0.9, cheek: 0.6 },
    /* chestnut, fine and thin, sparse at the temples; the short hair brushed forward to a lock on the brow */
    hair: { colour: 0x4a3828, grey: 0, bald: 0.35, temple: 0.9, fringe: 0.75, burn: 0.12, volume: 0 },
    eyes: 0x5d7387,
    basis: 'По портрету Ж.-Л. Давида 1812 г. и литографии В. Адама (в издании 1912 г.), по словам камердинера Констана: рост около 1,69 м, располнел, волосы каштановые, редкие на висках, глаза голубые.',
    sources: [
      { kind: 'portrait', text: 'Ж.-Л. Давид. Император Наполеон в своём кабинете в Тюильри, 1812. Национальная галерея искусства, Вашингтон, 1961.9.15 (общественное достояние)', url: 'https://www.nga.gov/artworks/46114-emperor-napoleon-his-study-tuileries', grade: 'V' },
      { kind: 'portrait', text: `Наполеон, с портрета художника Адама; ${VORONOVSKY}, ил. 2 к с. 8`, url: plate(21), grade: 'V' },
      { kind: 'words', text: `«il avait peu de cheveux, surtout sur les tempes… Il les avait châtains, et les yeux d'un beau bleu» (с. 52); «Sa taille était de cinq pieds deux pouces trois lignes… Plus tard il engraissa beaucoup» (с. 53): ${CONSTANT}`, grade: 'V' },
      { kind: 'words', text: `«Sa tête était très-forte, ayant vingt-deux pouces de circonférence» (с. 52–53); «il avait le cou un peu court, les épaules effacées, la poitrine large… la cuisse et la jambe moulées» (с. 53); привычка «relever fréquemment et rapidement l'épaule droite» (с. 54): ${CONSTANT}, т. 2`, url: 'https://archive.org/details/mmoiresdeconst02wairuoft/page/n58/mode/1up', grade: 'V' },
      { kind: 'words', text: `«Il ne portait à ses habits qu'un crachat et deux croix, celle de la Légion-d'Honneur et celle de la Couronne-de-Fer. Sous son uniforme et sur sa veste, il avait un cordon rouge dont les deux bouts ne se voyaient qu'à peine» (с. 95); «Les vestes et les culottes de l'empereur étaient toujours de casimir blanc» (с. 92): ${CONSTANT}, т. 2`, url: 'https://archive.org/details/mmoiresdeconst02wairuoft/page/n100/mode/1up', grade: 'V' },
    ],
  },
  {
    id: 'barclay', name: 'М. Б. Барклай-де-Толли', born: 1761, seen: 1812, died: 1818, height: 1.82, stout: 0,
    /* tall and lean; a long narrow face under a high bald dome, a long straight nose, thin lips; long side whiskers */
    face: { wide: 0.93, long: 1.07, jaw: 0.95, chin: 0.2, noseLen: 1.14, hook: 0.25, noseW: 0.9, lips: 0.7, mouth: 0.95, eyeGap: 0.98, lid: 0.35, browH: 0.2, browThick: 0.8, forehead: 1, cheek: 0.45, full: 0 },
    hair: { colour: 0x6b5a48, grey: 0.25, crown: 0.85, bald: 1, burn: 1, burnW: 0.35 },
    eyes: 0x55606a,
    basis: 'По портрету Дж. Доу из Военной галереи 1812 г. (Эрмитаж, ГЭ-7809) в издании 1912 г.: высокий, худой, лысый, с бакенбардами.',
    sources: [{ kind: 'portrait', text: `Барклай-де-Толли, с портрета из «Военной галереи 1812 г.» (Дж. Доу; Эрмитаж, ГЭ-7809); ${VORONOVSKY}, ил. 4 к с. 76`, url: plate(97), grade: 'V' }],
  },
  {
    id: 'bennigsen', name: 'Л. Л. Беннигсен', born: 1745, seen: 1812, died: 1826, height: 1.8, stout: 0,
    /* an old man's long thin face, a long nose, thin smiling lips; white hair brushed up, no whiskers */
    face: { wide: 0.93, long: 1.05, jaw: 0.94, chin: 0.15, noseLen: 1.12, hook: 0.35, noseW: 0.95, lips: 0.7, mouth: 1, eyeSize: 0.95, lid: 0.45, browH: 0.3, browThick: 0.8, forehead: 0.5, cheek: 0.55 },
    hair: { colour: 0xd8d4cc, grey: 1, bald: 0.55, temple: 0.4, volume: 0.25, burn: 0.15 },
    eyes: 0x5a6468,
    basis: 'По портрету Дж. Доу в издании «Отечественная война и русское общество» (1912): длинное худое лицо, длинный нос, белые волосы.',
    sources: [{ kind: 'portrait', text: `Л. Л. Беннигсен, портрет в очерке В. П. Федорова; ${OVRO3}, с. 167 по листу`, url: ovro3(167), grade: 'V' }],
  },
  {
    id: 'ermolov', name: 'А. П. Ермолов', born: 1777, seen: 1812, died: 1861, height: 1.88, stout: 0.25,
    /* P-9: «Голова тигра на геркулесовом торсе» (Pushkin, 1829): a big head on a massive chest */
    build: { head: 1.04, chest: 0.85 },
    /* a big head, broad face, heavy brows over deep-set eyes, a fleshy nose; a thick tousled mane and long side whiskers */
    face: { wide: 1.1, long: 1.03, jaw: 1.1, chin: 0.35, noseLen: 1.06, hook: 0.2, noseW: 1.25, bulb: 0.35, lips: 1, mouth: 1, eyeGap: 1.02, eyeSize: 0.92, lid: 0.3, browH: -0.6, browThick: 1.6, forehead: 0.2, cheek: 0.5 },
    hair: { colour: 0x2a2018, grey: 0, volume: 1, curl: 0.9, fringe: 0.25, burn: 1, burnW: 0.6, nape: 0.25 },
    eyes: 0x3a3028,
    basis: 'По портрету Дж. Доу из Военной галереи 1812 г. в издании 1912 г.: крупная голова, густые вьющиеся волосы, бакенбарды, тяжёлые брови.',
    sources: [{ kind: 'portrait', text: `А. П. Ермолов, с портрета из «Военной галереи 1812 г.»; ${VORONOVSKY}, ил. 6 к с. 84`, url: plate(111), grade: 'V' },
      { kind: 'words', text: 'Пушкин у Ермолова в Орле, май 1829 г. (через 17 лет после 1812-го): «Лицо круглое, огненное, серые глаза, седые волосы дыбом. Голова тигра на геркулесовом торсе»; рассказ из рукописи «Путешествия в Арзрум», выпущенный в печати (впервые: Библиографические записки, 1859). А. С. Пушкин. Путешествие в Арзрум во время похода 1829 года / под ред. и с примеч. М. Л. Гофмана. Париж: издание С. Лифаря, 1935 (факсимиле: Ardis, 1978), примечания, с. 66', url: 'https://archive.org/details/pushkin_puteshestvie_v_arzrum_1935_reprint_ardis_1978/page/n66/mode/1up', grade: 'S' }],
  },
  {
    id: 'raevsky', name: 'Н. Н. Раевский', born: 1771, seen: 1812, died: 1829, height: 1.74, stout: 0.15,
    /* a broad face with a short broad nose, heavy brows, a square jaw; dark tousled hair and thick whiskers */
    face: { wide: 1.06, jaw: 1.1, chin: 0.25, noseLen: 0.97, hook: -0.1, noseW: 1.25, bulb: 0.45, lips: 0.95, mouth: 1.02, eyeGap: 1.04, lid: 0.25, browH: -0.4, browThick: 1.4, forehead: 0.3, cheek: 0.6 },
    hair: { colour: 0x231a14, grey: 0.05, volume: 0.55, curl: 0.7, fringe: 0.35, burn: 1, burnW: 0.5 },
    eyes: 0x3a2c22,
    basis: 'По портрету из Военной галереи 1812 г. в издании 1912 г.: тёмные вьющиеся волосы, густые бакенбарды, широкий нос.',
    sources: [{ kind: 'portrait', text: `Раевский, с портрета из «Военной галереи 1812 г.»; ${VORONOVSKY}, ил. 9 к с. 100`, url: plate(137), grade: 'V' }],
  },
  {
    id: 'dokhturov', name: 'Д. С. Дохтуров', born: 1756, seen: 1812, died: 1816, height: 1.63, stout: 0.85,
    /* a round full face, heavy jowls, a fleshy nose, small eyes; the hair gone back from the brow */
    face: { wide: 1.08, full: 0.9, jowl: 0.6, chin2: 0.5, chin: -0.1, jaw: 1.02, noseLen: 0.98, noseW: 1.2, bulb: 0.55, lips: 1, mouth: 0.95, eyeSize: 0.88, lid: 0.45, browH: 0.1, browThick: 1, forehead: 0.7, cheek: 0.1 },
    hair: { colour: 0x5a4a3c, grey: 0.4, bald: 0.85, temple: 0.6, burn: 0.55, burnW: 0.2, fringe: 0.2 },
    eyes: 0x4a4038,
    basis: 'По портрету из Военной галереи 1812 г. в издании 1912 г.: полное круглое лицо, высокие залысины.',
    sources: [{ kind: 'portrait', text: `Дохтуров, с портрета из «Военной галереи 1812 г.»; ${VORONOVSKY}, ил. 12 к с. 118`, url: plate(161), grade: 'V' }],
  },
  {
    id: 'konovnitsyn', name: 'П. П. Коновницын', born: 1764, seen: 1812, died: 1822, height: 1.76, stout: 0.1,
    /* a long face with high cheekbones and a long straight nose, a firm mouth; light hair, wavy, gone back at the temples */
    face: { wide: 0.98, long: 1.04, jaw: 1.02, chin: 0.3, noseLen: 1.08, hook: 0.1, noseW: 1, lips: 0.8, mouth: 0.98, eyeGap: 1, lid: 0.3, browH: 0.1, browThick: 0.9, forehead: 0.6, cheek: 0.7 },
    hair: { colour: 0xa8a090, grey: 0.55, bald: 0.4, temple: 0.6, volume: 0.35, curl: 0.45, burn: 0.45 },
    eyes: 0x56626a,
    basis: 'По портрету из Военной галереи 1812 г. в издании 1912 г.: светлые волнистые волосы с залысинами, высокие скулы.',
    sources: [{ kind: 'portrait', text: `Коновницын, с портрета из «Военной галереи 1812 г.»; ${VORONOVSKY}, ил. 13 к с. 120`, url: plate(165), grade: 'V' }],
  },
  {
    id: 'vorontsov', name: 'М. С. Воронцов', born: 1782, seen: 1812, died: 1856, height: 1.8, stout: 0,
    /* a young long face with an even jaw and a rounded chin, a straight nose, a small mouth with a full lower lip, dark straight brows low over light eyes; wavy fair-brown hair
       combed forward from the crown, short whiskers */
    face: { wide: 0.98, long: 1.05, jaw: 0.98, chin: 0.35, noseLen: 1.05, hook: 0, noseW: 0.96, lips: 1, mouth: 0.9, eyeSize: 1.05, lid: 0.2, browH: -0.1, browThick: 1.1, forehead: 0.35, cheek: 0.35 },
    hair: { colour: 0x5c4a38, grey: 0, volume: 0.6, curl: 0.45, fringe: 0.35, burn: 0.4, burnW: 0.05 },
    eyes: 0x6a7680,
    basis: 'По портрету мастерской Дау из Военной галереи: длинное ровное лицо, прямой нос, волнистые русые волосы. Портрет позже 1812 года; рост и цвет глаз — оценка.',
    sources: [{ kind: 'portrait', text: `Светлейший князь М. С. Воронцов; ${GALLERY}, № 51, с. 13`, url: gallery(50), grade: 'V' }],
  },
  {
    id: 'baggovut', name: 'К. Ф. Багговут', born: 1761, seen: 1812, died: 1812, height: 1.76, stout: 0.4,
    /* a full smooth face, the brow very high where the hair has gone back, dark curls left at the temples and behind, whiskers down to the jaw, a short straight nose, a small mouth that
       all but smiles */
    face: { wide: 1.02, long: 1.02, full: 0.55, jowl: 0.2, chin2: 0.15, chin: 0.2, noseLen: 0.98, hook: 0, noseW: 1, lips: 0.85, mouth: 0.92, eyeSize: 1, lid: 0.15, browH: 0.05, browThick: 0.9, forehead: 0.85, cheek: 0.15 },
    hair: { colour: 0x3a2c22, grey: 0.15, bald: 0.75, temple: 0.4, volume: 0.35, curl: 0.55, burn: 0.75, burnW: 0.25 },
    eyes: 0x5a5a56,
    basis: 'По портрету мастерской Дау из Военной галереи: высокий лоб с большими залысинами, тёмные кудри у висков, бакенбарды. Портрет посмертный; рост — оценка.',
    sources: [{ kind: 'portrait', text: `К. Ф. Багговут; ${GALLERY}, № 9, с. 3`, url: gallery(30), grade: 'V' }],
  },
  {
    id: 'ostermann', name: 'А. И. Остерман-Толстой', born: 1770, seen: 1812, died: 1857, aliases: ['osterman'], height: 1.78, stout: 0,
    /* a profile with a long straight nose and a strong chin; light hair brushed up and back */
    face: { wide: 0.96, long: 1.04, jaw: 1, chin: 0.5, noseLen: 1.12, hook: 0.05, noseW: 0.92, lips: 0.85, mouth: 0.98, eyeSize: 1.05, lid: 0.15, browH: 0.2, browThick: 0.8, forehead: 0.4, cheek: 0.4 },
    hair: { colour: 0xb3a58e, grey: 0.2, volume: 0.6, curl: 0.25, bald: 0.15, burn: 0.3 },
    eyes: 0x5a6a78,
    basis: 'По портрету в издании «Отечественная война и русское общество» (1912), лист «Вожди русской армии»: профиль, длинный прямой нос, светлые волосы.',
    sources: [{ kind: 'portrait', text: `Гр. А. И. Остерман-Толстой; ${OVRO3}, лист «Вожди русской армии», с. 17 по нумерации листа`, url: ovro3(190), grade: 'V' }],
  },
  {
    id: 'toll', name: 'К. Ф. Толь', born: 1777, seen: 1812, died: 1842, height: 1.72, stout: 0.45,
    /* a young round full face, small smiling mouth, a short nose; fair hair gone back from the brow, short whiskers */
    face: { wide: 1.05, full: 0.7, jowl: 0.2, chin2: 0.15, chin: 0.1, noseLen: 0.95, hook: -0.15, noseW: 1.05, bulb: 0.3, lips: 0.95, mouth: 0.95, eyeSize: 1, lid: 0.15, browH: 0.2, browThick: 0.8, forehead: 0.5, cheek: 0.1 },
    hair: { colour: 0x8a7050, grey: 0, bald: 0.55, temple: 0.5, volume: 0.25, fringe: 0.2, burn: 0.6, burnW: 0.1 },
    eyes: 0x5a6a74,
    basis: 'По портретам из Военной галереи 1812 г. в изданиях 1912 г.: молодое полное лицо, светлые волосы с залысинами.',
    sources: [
      { kind: 'portrait', text: `Толь, с портрета из «Военной галереи 1812 г.»; ${VORONOVSKY}, ил. 6 к с. 84`, url: plate(111), grade: 'V' },
      { kind: 'portrait', text: `Гр. К. Ф. Толь (рис. Клюквина); ${OVRO3}, лист «Вожди русской армии»`, url: ovro3(191), grade: 'V' },
    ],
  },
  {
    id: 'uvarov', name: 'Ф. П. Уваров', born: 1769, seen: 1812, died: 1824, height: 1.84, stout: 0.4,
    /* tall; a broad full face, a straight nose; dark hair, whiskers */
    face: { wide: 1.04, full: 0.5, jowl: 0.3, chin2: 0.2, chin: 0.1, noseLen: 1.02, hook: 0.05, noseW: 1.08, bulb: 0.25, lips: 1.05, mouth: 1, eyeSize: 0.98, lid: 0.3, browH: -0.1, browThick: 1.1, forehead: 0.3, cheek: 0.25 },
    hair: { colour: 0x2e231b, grey: 0.15, bald: 0.25, volume: 0.35, fringe: 0.3, burn: 0.8, burnW: 0.3 },
    eyes: 0x3e342c,
    basis: 'Портрет в изданиях, которые мы видели, не найден: рост и черты — реконструкция, чтобы он не походил на других в совете.',
    sources: [{ kind: 'words', text: 'Портрет не сверен; черты подобраны, чтобы отличить его от соседей по совету (реконструкция)', grade: 'U' }],
  },
  {
    id: 'berthier', name: 'Л.-А. Бертье', born: 1753, seen: 1812, died: 1815, height: 1.66, stout: 0.35,
    /* a heavy head, a short snub nose, a wide mouth; thick frizzy hair going grey */
    face: { wide: 1.06, full: 0.4, jowl: 0.35, chin: 0, jaw: 1.04, noseLen: 0.92, hook: -0.35, noseW: 1.15, bulb: 0.4, lips: 1.05, mouth: 1.08, eyeSize: 0.96, lid: 0.4, browH: 0, browThick: 1.1, forehead: 0.3, cheek: 0.3 },
    hair: { colour: 0x6a5a48, grey: 0.45, volume: 0.75, curl: 1, fringe: 0.3, burn: 0.35 },
    eyes: 0x4a4038,
    basis: 'По портрету на листе французских маршалов в издании 1912 г.: густые курчавые волосы, короткий вздёрнутый нос.',
    sources: [{ kind: 'portrait', text: `Бертье, на листе «Вице-король. Мюрат, Мортье, Бертье»; ${VORONOVSKY}, ил. 39 к с. 212`, url: plate(311), grade: 'V' }],
  },
  {
    id: 'alexander-i', name: 'Александр I', born: 1777, seen: 1812, died: 1825, height: 1.78, stout: 0.2,
    /* a round soft face, a straight nose, a small full mouth, blue eyes; fair hair thin over the brow, curls brought forward at the
       temples, short whiskers */
    face: { wide: 1.02, full: 0.35, chin: 0.15, jaw: 0.98, noseLen: 1.02, hook: 0, noseW: 0.95, lips: 1.05, mouth: 0.92, eyeSize: 1.06, lid: 0.15, browH: 0.3, browThick: 0.7, forehead: 0.9, cheek: 0.1 },
    hair: { colour: 0x9a8058, grey: 0, bald: 0.85, temple: 0.4, fringe: 0.2, curl: 0.5, volume: 0.15, burn: 0.6, burnW: 0.15 },
    eyes: 0x5f7a92,
    basis: 'По портрету Дж. Доу (в издании «Александр I и двенадцатый год», 1911) и словам А. И. Михайловского-Данилевского: высокого роста, светлые редеющие волосы.',
    sources: [
      { kind: 'portrait', text: 'Александр I, с портрета Дж. Доу; Александр I и двенадцатый год. М., 1911 (Библиотека Конгресса, WDL 17158, т. 1, кадр 5)', url: 'https://tile.loc.gov/storage-services/service/gdc/gdcwdl/wd/l_/17/15/8_/00/1/wdl_17158_001/wdl_17158_001.pdf#page=5', grade: 'V' },
      { kind: 'words', text: '«Император Александр был высокого роста, прекрасен в юности, величествен в летах мужества»: А. И. Михайловский-Данилевский, с. 23; по картриджу 1812 г.', grade: 'V' },
    ],
  },
  {
    id: 'bagration', name: 'П. И. Багратион', born: 1769, seen: 1812, died: 1812, height: 1.68, stout: 0,
    /* a long face with the long aquiline nose, dark eyes; black curling hair and long whiskers */
    /* P-10: the nose of Dawe's portrait, long, with a high hump on its bridge; the curls standing up off the brow and the temples */
    face: { wide: 0.97, long: 1.05, jaw: 1, chin: 0.25, noseLen: 1.26, hook: 1.6, noseW: 1.02, bulb: 0.1, lips: 0.9, mouth: 0.96, eyeSize: 1.04, lid: 0.3, browH: -0.1, browThick: 1.3, forehead: 0.4, cheek: 0.45 },
    hair: { colour: 0x1c1612, grey: 0.05, volume: 0.95, curl: 1, fringe: 0.55, burn: 1, burnW: 0.5, nape: 0.1 },
    eyes: 0x2e241c, skin: 0xbc8f6e,
    basis: 'По портрету Дж. Доу и мастерской из Военной галереи 1812 г. (Эрмитаж, ГЭ-7818) в издании 1912 г.: длинный орлиный нос, чёрные вьющиеся волосы, бакенбарды.',
    sources: [{ kind: 'portrait', text: `Багратион, с портрета из «Военной галереи 1812 г.» (Дж. Доу и мастерская; Эрмитаж, ГЭ-7818); ${VORONOVSKY}, ил. 5 к с. 80`, url: plate(103), grade: 'V' }],
  },
  /* ———— the 19th and 20th centuries: from photographs (the Library of Congress, the Bain collection: no known restrictions) ———— */
  {
    id: 'marx', name: 'К. Маркс', born: 1818, seen: 1867, died: 1883, height: 1.75, stout: 0.4,
    /* a broad face behind the beard, a broad nose, dark brows under the white of the hair; the mane swept back to the collar */
    face: { wide: 1.07, full: 0.4, jaw: 1.06, chin: 0.1, noseLen: 1.02, hook: 0.1, noseW: 1.2, bulb: 0.35, lips: 1, mouth: 1, eyeSize: 0.95, lid: 0.3, browH: -0.3, browThick: 1.5, forehead: 0.7, cheek: 0.3 },
    hair: { colour: 0x8f8a82, grey: 0.6, volume: 1, curl: 0.55, nape: 0.75, bald: 0.2, burn: 1, burnW: 0.6 },
    beard: { len: 0.12, colour: 0xa49e94, thick: 1.6, spread: 0.85, span: 1 },
    moustache: { k: 1.1, droop: 0.6, thick: 1.4 },
    eyes: 0x3a2e26,
    basis: 'По гравюре из архива Библиотеки Конгресса: густая грива назад, большая борода с проседью, тёмные брови.',
    sources: [{ kind: 'portrait', text: 'Karl Marx, гравюра на дереве, без даты; Library of Congress, Prints and Photographs Division, BIOG FILE - Marx, Karl [item] [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2004672075/', grade: 'V' }],
  },
  {
    id: 'alexander-ii', name: 'Александр II', born: 1818, seen: 1866, died: 1881, height: 1.85, stout: 0.15,
    /* a long face, large eyes, a straight nose; the hair receding at the temples, combed back; bushy whiskers grown down the cheeks
       into the great moustache, the chin shaved */
    face: { wide: 1, long: 1.05, jaw: 1.02, chin: 0.25, noseLen: 1.06, hook: 0.1, noseW: 1, lips: 0.95, mouth: 1, eyeSize: 1.08, lid: 0.25, browH: 0.1, browThick: 1, forehead: 0.8, cheek: 0.3 },
    hair: { colour: 0x5e4a36, grey: 0.15, bald: 0.2, temple: 0.6, volume: 0.55, nape: 0.1, burn: 0.6, burnW: 0.5 },
    beard: { len: 0.008, colour: 0x5e4a36, thick: 0.75, chops: true, span: 0.86 },
    moustache: { k: 1.35, droop: 0.35, thick: 1.45 },
    eyes: 0x5a6a7a,
    basis: 'По снимку С. Л. Левицкого (визитная карточка, Библиотека Конгресса): высокий лоб с залысинами, волосы назад, пышные бакенбарды, переходящие в усы, бритый подбородок.',
    sources: [
      { kind: 'photo', text: 'Alexander II, Emperor of Russia, half-length portrait, seated; photo by Levitskii, St. Petersburg, between 1870 and 1886; Library of Congress, LOT 13255-1, no. 1 [P&P]', url: 'https://www.loc.gov/item/99615678/', grade: 'V' },
    ],
  },
  {
    id: 'nicholas-ii', name: 'Николай II', born: 1868, seen: 1917, died: 1918, aliases: ['nicholas', 'nicholas-balkon'], aliasIn: ['pskov-1917', 'ipatiev-1918', 'winter-palace-1914'], height: 1.7, stout: 0.1,
    /* a narrow face, light eyes, a straight nose; short hair parted on the left; a short trimmed beard and moustache */
    face: { wide: 0.96, long: 1.02, jaw: 0.98, chin: 0, noseLen: 1.03, hook: 0.05, noseW: 0.98, lips: 0.9, mouth: 0.96, eyeSize: 1.04, lid: 0.35, browH: 0.15, browThick: 0.9, forehead: 0.5, cheek: 0.3 },
    hair: { colour: 0x6e5034, grey: 0.15, part: 0.9, temple: 0.4, bald: 0.2, burn: 0.7 },
    beard: { len: 0.03, colour: 0x7a5636, thick: 0.85, span: 0.96, spread: 0.1 },
    moustache: { k: 1.05, droop: 0.15, thick: 1 },
    eyes: 0x6a7f92,
    basis: 'По снимкам Bain News Service (Библиотека Конгресса): узкое лицо, светлые глаза, пробор слева, короткая борода и усы.',
    sources: [
      { kind: 'photo', text: 'Czar at age when he inherited throne, 1894; Bain News Service; Library of Congress, LC-B2- 792-3 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014683867/', grade: 'V' },
      { kind: 'photo', text: 'Николай II и цесаревич Алексей, 1917; Bain News Service; Library of Congress, LC-B2- 3681-1 [P&P]', url: 'https://www.loc.gov/item/2014700375/', grade: 'V' },
    ],
  },
  {
    id: 'lenin', name: 'В. И. Ленин', born: 1870, seen: 1917, died: 1924, aliases: ['lenin-tsar-room', 'lenin-perron'], aliasIn: ['finland-station-1917'], height: 1.65, stout: 0.15,
    /* a great bald dome over a broad forehead, high cheekbones, narrowed eyes; reddish hair left at the sides; a small pointed beard */
    face: { wide: 1.04, long: 0.98, jaw: 1, chin: 0.1, noseLen: 0.98, hook: -0.1, noseW: 1.1, bulb: 0.25, lips: 0.95, mouth: 1, eyeSize: 0.9, lid: 0.45, squint: [0.18, 0.18], browH: -0.2, browThick: 1, forehead: 1, cheek: 0.75 },
    hair: { colour: 0x7a4e30, grey: 0, crown: 1, burn: 0.5, burnW: 0.2 },
    beard: { len: 0.032, colour: 0x8a5634, thick: 0.75, span: 0.62, point: 0.7 },
    moustache: { k: 0.95, droop: 0.1, thick: 0.9 },
    eyes: 0x4a3a2c,
    basis: 'По снимкам Bain News Service (Библиотека Конгресса): лысый купол, рыжеватые волосы по бокам, прищур, бородка клинышком.',
    sources: [
      { kind: 'photo', text: 'Lenin, ок. 1915–1920; Bain News Service; Library of Congress, LC-B2- 5239-8 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014710954/', grade: 'V' },
      { kind: 'photo', text: 'Lenin, ок. 1920–1925; Bain News Service; Library of Congress, LC-B2- 5834-15 [P&P]', url: 'https://www.loc.gov/item/2014715123/', grade: 'V' },
    ],
  },
  {
    id: 'lenin-smolny', name: 'В. И. Ленин', born: 1870, seen: 1917, died: 1924, height: 1.65, stout: 0.15,
    /* a great bald dome over a broad forehead, high cheekbones, narrowed eyes; reddish hair left at the sides */
    face: { wide: 1.04, long: 0.98, jaw: 1, chin: 0.1, noseLen: 0.98, hook: -0.1, noseW: 1.1, bulb: 0.25, lips: 0.95, mouth: 1, eyeSize: 0.9, lid: 0.45, squint: [0.18, 0.18], browH: -0.2, browThick: 1, forehead: 1, cheek: 0.75 },
    hair: { colour: 0x7a4e30, grey: 0, crown: 1, burn: 0.25, burnW: 0.2 },
    /* shaved off in July 1917, just beginning to grow */
    beard: { len: 0.0006, colour: 0xc99b7b, thick: 0.02, span: 0.86 },
    moustache: { k: 0.9, droop: 0, thick: 0.03, colour: 0xc99b7b },
    eyes: 0x4a3a2c,
    basis: 'Лицо — по тем же снимкам Bain; в октябре 1917 года бороды не было: «чисто выбрит, но уже начинает пробиваться хорошо знакомая борода» (Дж. Рид, 1919, p. 125, перевод наш).',
    sources: [
      { kind: 'photo', text: 'Lenin, ок. 1915–1920; Bain News Service; Library of Congress, LC-B2- 5239-8 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014710954/', grade: 'V' },
      { kind: 'photo', text: 'Lenin, ок. 1920–1925; Bain News Service; Library of Congress, LC-B2- 5834-15 [P&P]', url: 'https://www.loc.gov/item/2014715123/', grade: 'V' },
    ],
  },
  {
    id: 'trotsky', name: 'Л. Д. Троцкий', born: 1879, seen: 1917, died: 1940, height: 1.74, stout: 0,
    /* a high forehead under a shock of dark hair brushed up; a small pointed beard and moustache; the pince-nez */
    face: { wide: 1, long: 1.04, jaw: 0.98, chin: 0.2, noseLen: 1.05, hook: 0.25, noseW: 1.02, lips: 1, mouth: 0.98, eyeSize: 1, lid: 0.2, browH: 0.1, browThick: 1.1, forehead: 0.8, cheek: 0.35 },
    hair: { colour: 0x2a2018, grey: 0, volume: 1, curl: 0.85, nape: 0.2, temple: 0.2 },
    beard: { len: 0.036, colour: 0x2a2018, thick: 0.8, span: 0.55, point: 0.85 },
    moustache: { k: 1, droop: 0.1, thick: 1 },
    pinceNez: true, eyes: 0x4a5a68,
    basis: 'По снимкам Bain News Service (Библиотека Конгресса): густые тёмные волосы вверх, бородка и усы, пенсне.',
    sources: [
      { kind: 'photo', text: 'Trotzky [Trotsky], ок. 1920–1925; Bain News Service; Library of Congress, LC-B2- 5858-2 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014715282/', grade: 'V' },
      { kind: 'photo', text: 'Trotsky, ок. 1915–1920 (снимок с рисованного портрета); Bain News Service; Library of Congress, LC-B2- 4931-8 [P&P]', url: 'https://www.loc.gov/item/2014709056/', grade: 'V' },
    ],
  },
  /* the generals of the Pskov carriage, 2 (15) March 1917 (pskov-1917; lane R): one by his photograph, two by Shulgin's words */
  {
    id: 'ruzsky', name: 'Н. В. Рузский', born: 1854, seen: 1917, died: 1918, height: 1.7, stout: 0,
    /* a lean, long face; close-cropped grey hair brushed up; a broad moustache; round spectacles */
    face: { wide: 0.93, long: 1.05, jaw: 0.95, chin: 0.1, noseLen: 1.02, hook: 0.1, noseW: 0.96, lips: 0.85, mouth: 0.98, eyeSize: 0.98, lid: 0.35, browH: 0.15, browThick: 1, forehead: 0.6, cheek: 0.4 },
    hair: { colour: 0x8c877c, grey: 0.6, volume: 0.55, temple: 0.35, bald: 0.1, nape: 0.1 },
    moustache: { k: 1.35, droop: 0.05, thick: 1.2 },
    pinceNez: true,
    basis: 'По снимку Bain News Service (Библиотека Конгресса): худое вытянутое лицо, коротко стриженные седеющие волосы, широкие усы, круглые очки. Имя — по подписи Bain, не сверенной Библиотекой.',
    sources: [
      { kind: 'photo', text: 'Gen. Nicholas V. Ruzsky, ок. 1910–1915; Bain News Service; Library of Congress, LC-B2- 3418-6 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014697324/', grade: 'S' },
    ],
  },
  {
    id: 'fredericks', name: 'В. Б. Фредерикс', born: 1838, seen: 1917, died: 1927, height: 1.8, stout: 0,
    /* «old, lean, tall, yellowish-grey» */
    face: { wide: 0.92, long: 1.06, jaw: 0.94, cheek: 0.55, jowl: 0.2, noseLen: 1.06, hook: 0.2, noseW: 0.98, lips: 0.8, eyeSize: 0.96, lid: 0.6, browH: 0.05, browThick: 1.1, forehead: 0.7 },
    hair: { colour: 0xd8cfae, grey: 0.85, bald: 0.45, temple: 0.6, volume: 0.5, nape: 0.15 },
    moustache: { k: 1.3, droop: 0.35, thick: 1.1 },
    basis: 'По словам Шульгина: «старый, худой, высокий, желтовато-седой генерал». Усы — реконструкция: снимка мы не нашли.',
    sources: [
      { kind: 'words', text: 'В. В. Шульгин, «Дни» (1925), с. 175—176, по выписке сцены «Отречение во Пскове» (pskov-1917)', grade: 'S' },
    ],
  },
  {
    id: 'danilov', name: 'Ю. Н. Данилов', born: 1866, seen: 1917, died: 1937, height: 1.74, stout: 0.3,
    /* «a general with black hair and white shoulder straps» */
    face: { wide: 1.02, long: 1, jaw: 1.02, cheek: 0.3, noseLen: 1, noseW: 1.02, lips: 0.95, eyeSize: 1, lid: 0.3, browH: 0.1, browThick: 1.2, forehead: 0.5 },
    hair: { colour: 0x1e1a16, grey: 0.1, volume: 0.65, temple: 0.25, part: 0.6, nape: 0.15 },
    moustache: { k: 1.05, droop: 0.2, thick: 1 },
    basis: 'По словам Шульгина: генерал «волосами черный». Черты и усы — реконструкция: снимка мы не нашли.',
    sources: [
      { kind: 'words', text: 'В. В. Шульгин, «Дни» (1925), с. 177, 179, по выписке сцены «Отречение во Пскове» (pskov-1917)', grade: 'S' },
    ],
  },
  /* P-5: the named people of the other 1:1 scenes */
  {
    id: 'pushkin', name: 'А. С. Пушкин', born: 1799, seen: 1825, died: 1837, height: 1.66, stout: 0, aliases: ['poet'], aliasIn: ['pushkin-mikhailovskoe-1825'],
    /* dark curls standing round the head; side-whiskers down the cheeks to the jaw, the chin shaven; full lips, a long straight nose */
    face: { wide: 0.98, long: 1.01, jaw: 0.97, chin: 0.1, noseLen: 1.06, hook: 0.08, noseW: 1.06, bulb: 0.2, lips: 1.25, mouth: 1.04, eyeSize: 1.06, lid: 0.25, browH: 0.15, browThick: 1, forehead: 0.65, cheek: 0.3 },
    hair: { colour: 0x2e2218, grey: 0, volume: 0.95, curl: 1, temple: 0.15, nape: 0.3, burn: 1, burnW: 1.15 },
    beard: { len: 0.004, colour: 0x2e2218, chops: true, thick: 0.8, span: 0.82 },
    basis: 'По литографии с портрета О. А. Кипренского (1827), снятой фотографией Везенберга и К° (Библиотека Конгресса): тёмные кудри, бакенбарды до челюсти, бритый подбородок, полные губы.',
    sources: [
      { kind: 'portrait', text: 'Aleksandr Sergeevich Pushkin, half-length portrait; photographic reproduction of a lithograph, Vezenberg & Co., St. Petersburg, 1880–1886; Library of Congress, LOT 13255-4, no. 48 [P&P]', url: 'https://www.loc.gov/item/99615588/', grade: 'V' },
    ],
  },
  {
    id: 'tolstoy', name: 'Л. Н. Толстой', born: 1828, seen: 1873, died: 1910, height: 1.78, stout: 0.2,
    /* thick dark wavy hair thrown back; a full dark beard and moustache; heavy brows over deep-set eyes; a broad nose */
    face: { wide: 1.04, long: 1.02, jaw: 1.03, chin: 0, noseLen: 1.02, hook: 0, noseW: 1.16, bulb: 0.45, lips: 1, mouth: 1, eyeSize: 0.92, lid: 0.5, browH: -0.15, browThick: 1.45, forehead: 0.55, cheek: 0.4 },
    hair: { colour: 0x33261b, grey: 0.03, volume: 1, curl: 0.65, temple: 0.1, nape: 0.55 },
    beard: { len: 0.06, colour: 0x2e2218, thick: 1.15, span: 1, spread: 0.3 },
    moustache: { k: 1.1, droop: 0.4, thick: 1.2 },
    basis: 'По снимку 1868 года (Библиотека Конгресса): густые тёмные волнистые волосы назад, полная тёмная борода, тяжёлые брови, глубоко посаженные глаза, широкий нос; к 1873 году — та же внешность, на пять лет старше.',
    sources: [
      { kind: 'photo', text: 'Tolstoi, Lev Nikolaevich, graf, 1828–1910, photograph, 1868; Library of Congress, LOT 6609 [P&P]', url: 'https://www.loc.gov/item/2004668360/', grade: 'V' },
      { kind: 'photo', text: 'Л. Н. Толстой в кабинете, Ясная Поляна, май 1908; С. М. Прокудин-Горский; Library of Congress (черты лица в старости)', url: 'https://www.loc.gov/item/2018679015/', grade: 'V' },
    ],
  },
  {
    id: 'krusenstern', name: 'И. Ф. Крузенштерн', born: 1770, seen: 1803, died: 1846, height: 1.76, stout: 0,
    /* an oval clean-shaven face; thick curly hair brushed forward over the temples; a straight nose */
    face: { wide: 0.99, long: 1.03, jaw: 1, chin: 0.15, noseLen: 1.04, hook: 0, noseW: 1, lips: 1, mouth: 0.98, eyeSize: 1.02, lid: 0.3, browH: 0.1, browThick: 1, forehead: 0.6, cheek: 0.3 },
    hair: { colour: 0x5a4030, grey: 0, volume: 0.9, curl: 0.85, fringe: 0.4, temple: 0.1, burn: 0.6, nape: 0.2 },
    basis: 'По гравюре «A. F. de Krusenstern, né en 1772» (Библиотека Конгресса): овальное бритое лицо, густые кудри, зачёсанные на виски, прямой нос.',
    sources: [
      { kind: 'portrait', text: 'A. F. de Krusenstern, né en 1772, engraving, between 1830(?) and 1880(?); Library of Congress, BIOG FILE — Krusenstern [P&P]', url: 'https://www.loc.gov/item/98507349/', grade: 'V' },
    ],
  },
  /* the family in the Ipatiev house, July 1918 (ipatiev-1918; lane R): the faces after the photographs of 1914, the year's hair and
     build after the witnesses in Sokolov */
  {
    id: 'alexandra', name: 'Александра Фёдоровна', born: 1872, seen: 1918, died: 1918, aliases: ['alexandra-balkon'], aliasIn: ['winter-palace-1914'], height: 1.74, stout: 0,
    /* a long face, high cheekbones, a long straight nose, thin lips held tight, heavy lids; the hair up, greying */
    face: { wide: 0.93, long: 1.06, jaw: 0.95, chin: 0.25, noseLen: 1.07, hook: 0.05, noseW: 0.94, lips: 0.78, mouth: 0.94, eyeSize: 1, lid: 0.5, browH: 0.1, browThick: 0.8, forehead: 0.6, cheek: 0.45 },
    hair: { colour: 0x80654a, grey: 0.3, cut: 'bun', volume: 0.6, ears: 1, centre: 1 },
    basis: 'Лицо — по снимку семьи 1914 года (Harris & Ewing, Библиотека Конгресса): длинное лицо, высокие скулы, прямой длинный нос, тонкие сжатые губы. Рост, худоба и седина — по словам свидетелей у Соколова.',
    sources: [{ kind: 'photo', text: 'The Imperial Royal Family of Russia (seated: Olga, the Czar, Anastasia, Alexis, Tatiana; standing: Marie, the Czarina), 1914; Harris & Ewing; Library of Congress, LC-H261- 4383-A [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2016865807/', grade: 'V' }, { kind: 'words', text: 'Н. А. Соколов, «Убийство царской семьи» (1925), с. 130, 144, 147, по выпискам сцены «Екатеринбург: дом особого назначения» (ipatiev-1918)', grade: 'S' }],
  },
  {
    id: 'olga', name: 'Великая княжна Ольга Николаевна', born: 1895, seen: 1918, died: 1918, height: 1.65, stout: 0.1,
    /* a broad face, wide cheekbones, eyes set wide, a short tilted nose; fair hair grown to the shoulders */
    face: { wide: 1.05, long: 0.97, jaw: 1, chin: 0, noseLen: 0.92, hook: -0.25, noseW: 1.04, lips: 1, mouth: 1, eyeSize: 1.05, eyeGap: 1.06, lid: 0.2, browH: 0.15, browThick: 0.75, forehead: 0.5, cheek: 0.45 },
    hair: { colour: 0xa8895e, cut: 'long', volume: 0.5, nape: 0.6, ears: 1, centre: 1 },
    basis: 'Лицо — по снимкам 1914 года (Библиотека Конгресса): широкое лицо, широко поставленные глаза, короткий вздёрнутый нос. Волосы, остриженные в 1917 году, «доходили сзади до уровня плеч» — по Соколову.',
    sources: [{ kind: 'photo', text: 'The Imperial Royal Family of Russia (seated: Olga, the Czar, Anastasia, Alexis, Tatiana; standing: Marie, the Czarina), 1914; Harris & Ewing; Library of Congress, LC-H261- 4383-A [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2016865807/', grade: 'V' }, { kind: 'photo', text: 'The Czar\'s children: Grand Duchess Tatiana, Marie, Anastasia, Olga and the Czarevitch; Bain News Service; Library of Congress, LC-B2- 1257-15 [P&P]', url: 'https://www.loc.gov/item/2014686523/', grade: 'V' }, { kind: 'words', text: 'Н. А. Соколов, «Убийство царской семьи» (1925), с. 130, 144, 147, по выпискам сцены «Екатеринбург: дом особого назначения» (ipatiev-1918)', grade: 'S' }],
  },
  {
    id: 'tatiana', name: 'Великая княжна Татьяна Николаевна', born: 1897, seen: 1918, died: 1918, height: 1.72, stout: 0,
    /* a narrow oval, a straight nose, almond eyes; dark chestnut hair to the shoulders */
    face: { wide: 0.93, long: 1.05, jaw: 0.94, chin: 0.15, noseLen: 1.03, hook: 0, noseW: 0.94, lips: 0.95, mouth: 0.97, eyeSize: 1.02, lid: 0.35, browH: 0.15, browThick: 0.8, forehead: 0.55, cheek: 0.35 },
    hair: { colour: 0x5a3c2a, cut: 'long', volume: 0.5, nape: 0.6, ears: 1, centre: 1 },
    basis: 'Лицо — по снимкам 1914 года (Библиотека Конгресса): узкий овал, прямой нос, тёмные волосы. Волосы до плеч — по Соколову.',
    sources: [{ kind: 'photo', text: 'The Imperial Royal Family of Russia (seated: Olga, the Czar, Anastasia, Alexis, Tatiana; standing: Marie, the Czarina), 1914; Harris & Ewing; Library of Congress, LC-H261- 4383-A [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2016865807/', grade: 'V' }, { kind: 'photo', text: 'The Czar\'s children: Grand Duchess Tatiana, Marie, Anastasia, Olga and the Czarevitch; Bain News Service; Library of Congress, LC-B2- 1257-15 [P&P]', url: 'https://www.loc.gov/item/2014686523/', grade: 'V' }, { kind: 'words', text: 'Н. А. Соколов, «Убийство царской семьи» (1925), с. 130, 144, 147, по выпискам сцены «Екатеринбург: дом особого назначения» (ipatiev-1918)', grade: 'S' }],
  },
  {
    id: 'maria', name: 'Великая княжна Мария Николаевна', born: 1899, seen: 1918, died: 1918, height: 1.68, stout: 0.35,
    /* a round full face, large eyes, full lips; light brown hair to the shoulders */
    face: { wide: 1.06, long: 0.97, jaw: 1.03, chin: 0, noseLen: 0.96, hook: -0.1, noseW: 1.02, lips: 1.12, mouth: 1, eyeSize: 1.12, lid: 0.15, browH: 0.2, browThick: 0.8, forehead: 0.5, cheek: 0.2 },
    hair: { colour: 0x8a6a48, cut: 'long', volume: 0.55, nape: 0.6, ears: 1, centre: 1 },
    basis: 'Лицо — по снимкам 1914 года (Библиотека Конгресса): круглое полное лицо, большие глаза, полные губы. Волосы до плеч — по Соколову.',
    sources: [{ kind: 'photo', text: 'The Imperial Royal Family of Russia (seated: Olga, the Czar, Anastasia, Alexis, Tatiana; standing: Marie, the Czarina), 1914; Harris & Ewing; Library of Congress, LC-H261- 4383-A [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2016865807/', grade: 'V' }, { kind: 'photo', text: 'The Czar\'s children: Grand Duchess Tatiana, Marie, Anastasia, Olga and the Czarevitch; Bain News Service; Library of Congress, LC-B2- 1257-15 [P&P]', url: 'https://www.loc.gov/item/2014686523/', grade: 'V' }, { kind: 'words', text: 'Н. А. Соколов, «Убийство царской семьи» (1925), с. 130, 144, 147, по выпискам сцены «Екатеринбург: дом особого назначения» (ipatiev-1918)', grade: 'S' }],
  },
  {
    id: 'anastasia', name: 'Великая княжна Анастасия Николаевна', born: 1901, seen: 1918, died: 1918, height: 1.6, stout: 0.25,
    /* a round face, a small nose, a firm chin; light brown hair to the shoulders */
    face: { wide: 1.03, long: 0.96, jaw: 1.01, chin: 0.15, noseLen: 0.92, hook: -0.15, noseW: 1, lips: 1, mouth: 0.98, eyeSize: 1.05, lid: 0.2, browH: 0.1, browThick: 0.8, forehead: 0.5, cheek: 0.25 },
    hair: { colour: 0x95754e, cut: 'long', volume: 0.5, nape: 0.6, ears: 1, centre: 1 },
    basis: 'Лицо — по снимкам 1914 года (Библиотека Конгресса): круглое лицо, небольшой нос, твёрдый подбородок. Волосы до плеч — по Соколову.',
    sources: [{ kind: 'photo', text: 'The Imperial Royal Family of Russia (seated: Olga, the Czar, Anastasia, Alexis, Tatiana; standing: Marie, the Czarina), 1914; Harris & Ewing; Library of Congress, LC-H261- 4383-A [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2016865807/', grade: 'V' }, { kind: 'photo', text: 'The Czar\'s children: Grand Duchess Tatiana, Marie, Anastasia, Olga and the Czarevitch; Bain News Service; Library of Congress, LC-B2- 1257-15 [P&P]', url: 'https://www.loc.gov/item/2014686523/', grade: 'V' }, { kind: 'words', text: 'Н. А. Соколов, «Убийство царской семьи» (1925), с. 130, 144, 147, по выпискам сцены «Екатеринбург: дом особого назначения» (ipatiev-1918)', grade: 'S' }],
  },
  {
    id: 'alexei', name: 'Цесаревич Алексей Николаевич', born: 1904, seen: 1918, died: 1918, height: 1.6, stout: 0,
    /* a boy's narrow face, a straight nose; short fair-brown hair parted */
    face: { wide: 0.96, long: 1, jaw: 0.95, chin: 0.1, noseLen: 0.98, hook: 0, noseW: 0.96, lips: 0.95, mouth: 0.96, eyeSize: 1.04, lid: 0.25, browH: 0.15, browThick: 0.8, forehead: 0.55, cheek: 0.2 },
    hair: { colour: 0x7a5e40, cut: 'short', part: 0.8, volume: 0.35, temple: 0.1 },
    basis: 'Лицо — по снимкам 1914 года (Библиотека Конгресса): узкое мальчишеское лицо, короткие волосы с пробором. Высокий рост — по Сторожеву у Соколова.',
    sources: [{ kind: 'photo', text: 'The Imperial Royal Family of Russia (seated: Olga, the Czar, Anastasia, Alexis, Tatiana; standing: Marie, the Czarina), 1914; Harris & Ewing; Library of Congress, LC-H261- 4383-A [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2016865807/', grade: 'V' }, { kind: 'photo', text: 'The Czar\'s children: Grand Duchess Tatiana, Marie, Anastasia, Olga and the Czarevitch; Bain News Service; Library of Congress, LC-B2- 1257-15 [P&P]', url: 'https://www.loc.gov/item/2014686523/', grade: 'V' }, { kind: 'words', text: 'Н. А. Соколов, «Убийство царской семьи» (1925), с. 130, 144, 147, по выпискам сцены «Екатеринбург: дом особого назначения» (ipatiev-1918)', grade: 'S' }],
  },
  {
    id: 'kamenev', name: 'Л. Б. Каменев', born: 1883, seen: 1917, died: 1936, height: 1.72, stout: 0.15,
    /* a straight nose, short hair brushed back, a full moustache and a short trimmed beard */
    face: { wide: 1, long: 1.01, jaw: 1, chin: 0.1, noseLen: 1.03, hook: 0.05, noseW: 1, lips: 1, mouth: 1, eyeSize: 1, lid: 0.35, browH: 0.05, browThick: 1, forehead: 0.6, cheek: 0.3 },
    hair: { colour: 0x4a3a2c, grey: 0.05, volume: 0.5, curl: 0.3, temple: 0.3, nape: 0.15 },
    beard: { len: 0.02, colour: 0x4a3a2c, thick: 0.9, span: 0.95, point: 0.2 },
    moustache: { k: 1.1, droop: 0.3, thick: 1.15 },
    basis: 'По бюсту работы Клэр Шеридан (1920), снятому Bain News Service (Библиотека Конгресса): прямой нос, короткие волосы назад, густые усы и короткая борода.',
    sources: [
      { kind: 'portrait', text: 'Hamenev [i.e. Kamenev] by Sheridan, ок. 1915–1920; Bain News Service; Library of Congress, LC-B2- 5406-2 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014712150/', grade: 'S' },
    ],
  },
  /* P-5, third pass: the people of the Winter Palace, Pskov, the Finland Station and the Ipatiev house. Few of them left a free
     photograph in an open collection we can reach; what eyewitnesses wrote of them is set where they wrote it, and the rest is a
     reconstruction, said as such on the card — so that no two of them share a face (the owner's ask of 23 Dec 2026). */
  {
    id: 'antonov', name: 'В. А. Антонов-Овсеенко', born: 1883, seen: 1917, died: 1938, height: 1.62, stout: 0.05,
    /* «a little man… on reddish long hair… In spectacles. With short clipped red moustaches and a small beard. The short upper lip rose
       towards the nose when he spoke. Colourless eyes, a tired face» */
    face: { wide: 0.96, long: 1.02, jaw: 0.95, chin: 0.15, noseLen: 1.02, hook: 0.1, noseW: 0.95, lips: 0.85, mouth: 0.95, eyeSize: 0.95, lid: 0.45, browH: 0.1, browThick: 0.8, forehead: 0.55, cheek: 0.25 },
    hair: { colour: 0x8a4a26, grey: 0, volume: 0.6, curl: 0.2, nape: 0.7, temple: 0.1 },
    beard: { len: 0.012, colour: 0x8a4422, thick: 0.6, span: 0.8, point: 0.4 },
    moustache: { k: 0.75, droop: 0, thick: 0.7 },
    eyes: 0x8c9490, pinceNez: true,
    basis: 'По словам П. Н. Малянтовича (1918): маленький, рыжеватые длинные волосы, очки, короткие рыжие усики и небольшая бородка, бесцветные глаза, утомлённое лицо. Очки показаны пенсне: другой оправы в модели пока нет.',
    sources: [{ kind: 'words', text: `${MAL}, с. 130—131`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'chudnovsky', name: 'Г. И. Чудновский', born: 1890, seen: 1917, died: 1918, height: 1.84, stout: 0.05,
    face: { wide: 0.97, long: 1.05, jaw: 1.04, chin: 0.3, noseLen: 1.05, hook: 0.2, noseW: 0.95, lips: 0.95, mouth: 1.02, eyeSize: 1, lid: 0.2, browH: -0.1, browThick: 1.25, forehead: 0.4, cheek: 0.5 },
    hair: { colour: 0x231a14, volume: 0.75, curl: 0.55, nape: 0.3, temple: 0.05 },
    basis: 'По словам Малянтовича: «высокий молодой человек в военной солдатской форме, цвета хаки». Тёмные курчавые волосы и бритое лицо — реконструкция: снимка в открытых собраниях мы не нашли.',
    sources: [{ kind: 'words', text: `${MAL}, с. 131`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'konovalov', name: 'А. И. Коновалов', born: 1875, seen: 1917, died: 1949, height: 1.76, stout: 0.35,
    /* a full round shaven face, glasses, short dark hair parted at the side */
    face: { wide: 1.07, long: 0.97, jaw: 1.06, chin: 0.05, noseLen: 0.98, hook: 0, noseW: 1.08, bulb: 0.3, lips: 1, mouth: 1.02, eyeSize: 0.95, lid: 0.35, browH: 0, browThick: 1.05, forehead: 0.6, cheek: 0.1, jowl: 0.35, chin2: 0.2 },
    hair: { colour: 0x2e2620, grey: 0.1, bald: 0.2, temple: 0.35, volume: 0.3, part: 0.7 },
    pinceNez: true,
    basis: 'По снимку в альбоме «Члены Государственной думы» четвёртого созыва (1913): полное круглое бритое лицо, очки, короткие тёмные волосы на пробор. Малянтович в Зимнем: отвечал, «глядя на меня поверх пенснэ».',
    sources: [
      { kind: 'photo', text: `${DUMA4}, с. 140`, url: `${DUMA4_URL}/page/n209/mode/1up`, grade: 'V' },
      { kind: 'words', text: `${MAL}, с. 116`, url: MAL_URL, grade: 'S' },
    ],
  },
  {
    id: 'malyantovich', name: 'П. Н. Малянтович', born: 1869, seen: 1917, died: 1940, height: 1.72, stout: 0.3,
    face: { wide: 1.02, long: 1.03, jaw: 1, chin: -0.1, noseLen: 1.08, hook: 0.35, noseW: 1, lips: 0.9, mouth: 0.96, eyeSize: 0.98, lid: 0.5, browH: 0.2, browThick: 0.9, forehead: 0.6, cheek: 0.2 },
    hair: { colour: 0x4a3c30, grey: 0.45, volume: 0.55, curl: 0.15, temple: 0.3, part: -0.6, nape: 0.25 },
    beard: { len: 0.03, thick: 0.9, span: 0.95, point: 0.35 },
    moustache: { k: 1.05, droop: 0.35, thick: 1 },
    basis: 'Автор воспоминаний о ночи в Зимнем; своей внешности он не описывает. Облик — реконструкция, возраст — по году рождения.',
    sources: [{ kind: 'words', text: `${MAL}, с. 130`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'kartashev', name: 'А. В. Карташев', born: 1875, seen: 1917, died: 1960, height: 1.74, stout: 0.2,
    /* «looks with deep and gentle eyes» */
    face: { wide: 0.98, long: 1.04, jaw: 0.97, chin: 0.05, noseLen: 1.04, hook: 0.1, noseW: 0.98, lips: 1.05, mouth: 1, eyeSize: 1.08, lid: 0.15, browH: 0.25, browThick: 0.85, forehead: 0.7, cheek: 0.1 },
    hair: { colour: 0x2e241c, grey: 0.15, volume: 0.4, temple: 0.35, part: 0.6 },
    beard: { len: 0.05, thick: 1, span: 1, spread: 0.2 },
    moustache: { k: 1.05, droop: 0.25 },
    basis: 'По словам Малянтовича: смотрит «глубокими и ласковыми глазами». Борода и причёска — реконструкция.',
    sources: [{ kind: 'words', text: `${MAL}, с. 131—132`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'kishkin', name: 'Н. М. Кишкин', born: 1864, seen: 1917, died: 1930, height: 1.7, stout: 0.45,
    face: { wide: 1.06, long: 0.96, jaw: 1.05, chin: -0.15, noseLen: 0.96, hook: -0.1, noseW: 1.12, bulb: 0.5, lips: 1.05, mouth: 1.05, eyeSize: 0.92, lid: 0.55, browH: -0.15, browThick: 1.1, forehead: 0.4, cheek: 0.05, jowl: 0.5, chin2: 0.3 },
    hair: { colour: 0x6e6458, grey: 0.75, bald: 0.25, temple: 0.35, volume: 0.35, curl: 0.25 },
    beard: { len: 0.05, thick: 1.05, span: 1, spread: 0.35 },
    moustache: { k: 1.1, thick: 1.05, droop: 0.2 },
    basis: 'Внешности Кишкина Малянтович не описывает. Облик — реконструкция, возраст — по году рождения.',
    sources: [{ kind: 'words', text: `${MAL}, с. 118, 130`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'nikitin', name: 'А. М. Никитин', born: 1876, seen: 1917, died: 1957, height: 1.75, stout: 0.25,
    face: { wide: 0.99, long: 1, jaw: 1.06, chin: 0.25, noseLen: 0.97, hook: -0.2, noseW: 1.02, lips: 0.9, mouth: 0.98, eyeSize: 1.02, lid: 0.3, browH: -0.25, browThick: 1.3, forehead: 0.35, cheek: 0.4 },
    hair: { colour: 0x262019, grey: 0.1, volume: 0.35, part: -0.7, temple: 0.2 },
    moustache: { k: 1.15, thick: 1.2, droop: 0 },
    basis: 'Внешности Никитина очевидцы ночи не описывают. Облик — реконструкция, возраст — по году рождения.',
    sources: [{ kind: 'words', text: `${MAL}, с. 116, 120`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'maslov', name: 'С. Л. Маслов', born: 1873, seen: 1917, died: 1938, height: 1.7, stout: 0.15,
    face: { wide: 0.95, long: 1.06, jaw: 0.94, chin: -0.05, noseLen: 1.1, hook: 0.45, noseW: 0.94, lips: 0.88, mouth: 0.95, eyeSize: 0.96, lid: 0.4, browH: 0.15, browThick: 0.95, forehead: 0.65, cheek: 0.35 },
    hair: { colour: 0x5e4632, grey: 0.1, volume: 0.7, curl: 0.65, temple: 0.15, nape: 0.4, fringe: 0.25 },
    beard: { len: 0.04, point: 0.6, thick: 0.8, span: 0.9 },
    moustache: { k: 1, droop: 0.3 },
    basis: 'Внешности Маслова очевидцы ночи не описывают. Облик — реконструкция, возраст — по году рождения.',
    sources: [{ kind: 'words', text: `${MAL}, с. 116, 124`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'liverovsky', name: 'А. В. Ливеровский', born: 1867, seen: 1917, died: 1951, height: 1.78, stout: 0.3,
    face: { wide: 1.01, long: 1.02, jaw: 1.02, chin: 0.1, noseLen: 1, hook: 0.05, noseW: 1.05, bulb: 0.25, lips: 0.95, mouth: 1, eyeSize: 0.94, lid: 0.45, browH: 0.05, browThick: 1.15, forehead: 0.8, cheek: 0.2, jowl: 0.25 },
    hair: { colour: 0x6a6258, grey: 0.75, bald: 0.15, temple: 0.3, volume: 0.45, curl: 0.35 },
    beard: { len: 0.035, thick: 0.9, span: 0.95, spread: 0.5 },
    moustache: { k: 1.05, thick: 1 },
    basis: 'Внешности Ливеровского очевидцы ночи не описывают. Облик — реконструкция, возраст — по году рождения.',
    sources: [{ kind: 'words', text: `${MAL}, с. 116`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'tretyakov', name: 'С. Н. Третьяков', born: 1882, seen: 1917, died: 1944, height: 1.74, stout: 0.1,
    /* «his face was very tired and dark rings lay under the eyes» */
    face: { wide: 0.97, long: 1.03, jaw: 0.98, chin: 0.1, noseLen: 1.03, hook: 0.15, noseW: 0.97, lips: 0.92, mouth: 0.97, eyeSize: 0.97, lid: 0.65, browH: -0.05, browThick: 0.9, forehead: 0.5, cheek: 0.45 },
    hair: { colour: 0x3a3028, grey: 0.05, volume: 0.45, part: 0.75, temple: 0.25 },
    moustache: { k: 0.95, thick: 0.85, droop: 0.1 },
    basis: 'По словам Малянтовича: «лицо было очень утомлено и под глазами залегли темные круги» — тяжёлые веки. Остальное — реконструкция.',
    sources: [{ kind: 'words', text: `${MAL}, с. 138`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'bernatsky', name: 'М. В. Бернацкий', born: 1876, seen: 1917, died: 1943, height: 1.72, stout: 0.4,
    face: { wide: 1.07, long: 0.97, jaw: 1, chin: -0.2, noseLen: 0.93, hook: -0.15, noseW: 1.1, bulb: 0.45, lips: 1.08, mouth: 1.03, eyeSize: 1, lid: 0.35, browH: 0.3, browThick: 0.8, forehead: 0.85, cheek: 0.1, jowl: 0.35 },
    hair: { colour: 0x4a3a2a, grey: 0.25, bald: 0.45, temple: 0.45, volume: 0.15, part: 0.5 },
    beard: { len: 0.015, thick: 0.7, span: 0.85, point: 0.3 },
    moustache: { k: 1, thick: 0.9 },
    basis: 'Внешности Бернацкого очевидцы ночи не описывают. Облик — реконструкция, возраст — по году рождения.',
    sources: [{ kind: 'words', text: `${MAL}, с. 116`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'verderevsky', name: 'Д. Н. Вердеревский', born: 1873, seen: 1917, died: 1946, height: 1.78, stout: 0.2,
    /* calm as ever; «only a tic twitched the cheek at the corner of the right eye» */
    face: { wide: 1, long: 1.01, jaw: 1.04, chin: 0.2, noseLen: 1, hook: 0.25, noseW: 0.98, lips: 0.9, mouth: 1, eyeSize: 0.98, lid: 0.3, squint: [0.18, 0], browH: 0, browThick: 1, forehead: 0.55, cheek: 0.3 },
    hair: { colour: 0x5c544a, grey: 0.6, volume: 0.3, temple: 0.35, part: -0.6 },
    beard: { len: 0.01, thick: 0.8, span: 0.9, point: 0.5 },
    moustache: { k: 1, thick: 0.95, droop: 0.05 },
    basis: 'По словам Малянтовича: всегда спокоен, руки в карманах брюк, только «щеку в углу правого глаза задергал тик» — правый глаз чуть прищурен. Остальное — реконструкция.',
    sources: [{ kind: 'words', text: `${MAL}, с. 120, 126`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'tereshchenko', name: 'М. И. Терещенко', born: 1886, seen: 1917, died: 1956, height: 1.8, stout: 0.05,
    face: { wide: 0.96, long: 1.04, jaw: 1, chin: 0.2, noseLen: 1.02, hook: 0, noseW: 0.95, lips: 1, mouth: 1, eyeSize: 1.04, lid: 0.15, browH: 0.1, browThick: 0.95, forehead: 0.45, cheek: 0.25 },
    hair: { colour: 0x2c2219, volume: 0.5, part: 0.8, temple: 0.1 },
    basis: 'Самый молодой в правительстве (31 год). По словам Малянтовича: курил папиросу за папиросой, «лицо его постоянно меняло выражение». Бритое лицо и причёска — реконструкция.',
    sources: [{ kind: 'words', text: `${MAL}, с. 126—127, 132`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'gvozdev', name: 'К. А. Гвоздев', born: 1882, seen: 1917, died: 1956, height: 1.7, stout: 0.3,
    /* «on his face set an expression of offence» — the brows drawn down */
    face: { wide: 1.05, long: 0.98, jaw: 1.08, chin: -0.1, noseLen: 0.95, hook: -0.3, noseW: 1.15, bulb: 0.4, lips: 1.1, mouth: 0.95, eyeSize: 0.94, lid: 0.4, browH: -0.35, browThick: 1.2, forehead: 0.3, cheek: 0.55 },
    hair: { colour: 0x5a4430, volume: 0.55, fringe: 0.35, temple: 0.1 },
    moustache: { k: 1.1, thick: 1.1, droop: 0.4 },
    basis: 'По словам Малянтовича: «простой рабочий, от станка»; на лице «застыло выражение обиды» — брови сведены вниз. Остальное — реконструкция.',
    sources: [{ kind: 'words', text: `${MAL}, с. 132, 135`, url: MAL_URL, grade: 'S' }],
  },
  {
    id: 'palchinsky', name: 'П. И. Пальчинский', born: 1875, seen: 1917, died: 1929, height: 1.7, stout: 0,
    face: { wide: 0.95, long: 1.02, jaw: 0.96, chin: 0.3, noseLen: 1.06, hook: 0.3, noseW: 0.92, lips: 0.9, mouth: 1.02, eyeSize: 1.06, lid: 0.1, browH: 0.35, browThick: 0.9, forehead: 0.6, cheek: 0.4 },
    hair: { colour: 0x3a2c20, grey: 0.2, volume: 0.3, temple: 0.3, part: 0.7 },
    beard: { len: 0.012, point: 0.7, thick: 0.7, span: 0.8 },
    moustache: { k: 0.95, thick: 0.9, droop: 0 },
    basis: 'По словам Антонова-Овсеенко: «юркая, подвижная сюртучная фигура»; по Малянтовичу — «всегда бодрый». Худощав; лицо — реконструкция.',
    sources: [
      { kind: 'words', text: `${ANT33}, с. 319`, url: 'https://archive.org/details/antonovovseenkovavsemnadtsatomgodu26', grade: 'S' },
      { kind: 'words', text: `${MAL}, с. 126—127`, url: MAL_URL, grade: 'S' },
    ],
  },
  /* the Ipatiev house: N. A. Sokolov's investigation (Berlin, 1925) gives what the guards and the priest saw */
  {
    id: 'botkin', name: 'Е. С. Боткин', born: 1865, seen: 1918, died: 1918, height: 1.84, stout: 0.35,
    face: { wide: 1.05, long: 1.02, jaw: 1.04, chin: 0, noseLen: 1.02, hook: 0.05, noseW: 1.08, bulb: 0.3, lips: 1, mouth: 1.02, eyeSize: 0.95, lid: 0.45, browH: 0.05, browThick: 1.05, forehead: 0.8, cheek: 0.15, jowl: 0.4 },
    hair: { colour: 0x4a4038, grey: 0.45, bald: 0.55, temple: 0.5, volume: 0.15 },
    beard: { len: 0.03, thick: 0.9, span: 0.95, point: 0.2 },
    moustache: { k: 1.05, thick: 1, droop: 0.2 },
    pinceNez: true,
    basis: 'По материалам следствия Н. А. Соколова: «высокий пожилой господин» (протоиерей Сторожев); носил пенсне и всегда имел при себе щёточку «для усов и бороды». Черты лица — реконструкция.',
    sources: [
      { kind: 'words', text: `${SOK}, с. 144 (показание протоиерея И. В. Сторожева)`, url: SOK_URL, grade: 'S' },
      { kind: 'words', text: `${SOK}, с. 209 (показания П. Жильяра и Е. С. Кобылинского о пенсне, Кобылинского — о щёточке)`, url: SOK_URL, grade: 'S' },
    ],
  },
  {
    id: 'trupp', name: 'А. Е. Трупп', born: 1856, seen: 1918, died: 1918, height: 1.85, stout: 0.1,
    face: { wide: 0.96, long: 1.07, jaw: 1, chin: 0.2, noseLen: 1.08, hook: 0.4, noseW: 1, lips: 0.85, mouth: 0.95, eyeSize: 0.94, lid: 0.55, browH: -0.1, browThick: 1.1, forehead: 0.6, cheek: 0.45 },
    hair: { colour: 0x8a847a, grey: 0.85, bald: 0.4, temple: 0.5, volume: 0.15, burn: 0.6, burnW: 0.5 },
    moustache: { k: 1.05, droop: 0.1, thick: 0.9 },
    basis: 'Протоиерей Сторожев видел среди слуг одного «высокого роста» — что это лакей Трупп, наше чтение. Седина по возрасту (62 года); бакенбарды и черты — реконструкция.',
    sources: [{ kind: 'words', text: `${SOK}, с. 147 (показание протоиерея И. В. Сторожева)`, url: SOK_URL, grade: 'S' }],
  },
  {
    id: 'demidova', name: 'А. С. Демидова', born: 1878, seen: 1918, died: 1918, height: 1.72, stout: 0.35,
    face: { wide: 1.02, long: 1, jaw: 1, chin: 0, noseLen: 0.98, hook: -0.1, noseW: 1.02, lips: 0.95, mouth: 1, eyeSize: 1, lid: 0.3, browH: 0, browThick: 0.9, forehead: 0.5, cheek: 0.3 },
    hair: { colour: 0x6a5038, grey: 0.05, cut: 'bun', ears: 1, centre: 1, volume: 0.3 },
    basis: 'Караульный П. С. Медведев: «служанка (как ее зовут, не знаю, высокого роста женщина)». Черты и причёска — реконструкция.',
    sources: [{ kind: 'words', text: `${SOK}, с. 235 (показание П. С. Медведева на допросе у И. А. Сергеева)`, url: SOK_URL, grade: 'S' }],
  },
  {
    id: 'kharitonov', name: 'И. М. Харитонов', born: 1870, seen: 1918, died: 1918, height: 1.63, stout: 0.85,
    face: { wide: 1.1, long: 0.95, jaw: 1.06, chin: -0.25, noseLen: 0.94, hook: -0.2, noseW: 1.12, bulb: 0.6, lips: 1.05, mouth: 1.02, eyeSize: 0.96, lid: 0.4, browH: 0.1, browThick: 1, forehead: 0.4, cheek: 0.1, jowl: 0.6, chin2: 0.5 },
    hair: { colour: 0x3a3026, grey: 0.3, volume: 0.35, temple: 0.2, fringe: 0.2 },
    moustache: { k: 1.1, thick: 1.1, droop: 0.25 },
    basis: 'Сторожев видел среди слуг «низенький полный» — что это повар Харитонов, наше чтение. Черты — реконструкция.',
    sources: [{ kind: 'words', text: `${SOK}, с. 147 (показание протоиерея И. В. Сторожева)`, url: SOK_URL, grade: 'S' }],
  },
  {
    id: 'sednev', name: 'Л. И. Седнёв', born: 1903, seen: 1918, died: 1942, height: 1.56, stout: 0.05,
    face: { wide: 0.97, long: 0.98, jaw: 0.92, chin: 0.05, noseLen: 0.92, hook: -0.15, noseW: 0.95, lips: 1.02, mouth: 0.97, eyeSize: 1.06, lid: 0.1, browH: 0.2, browThick: 0.7, forehead: 0.4, cheek: 0.2 },
    hair: { colour: 0x6a4a2c, volume: 0.6, fringe: 0.5, temple: 0 },
    basis: 'Сторожев видел среди слуг «молодой мальчик» — поварской ученик Седнёв, четырнадцати лет. Черты — реконструкция.',
    sources: [{ kind: 'words', text: `${SOK}, с. 147 (показание протоиерея И. В. Сторожева)`, url: SOK_URL, grade: 'S' }],
  },
  /* Pskov, 2 March 1917: V. V. Shulgin's «Days» */
  {
    id: 'guchkov', name: 'А. И. Гучков', born: 1862, seen: 1917, died: 1936, height: 1.72, stout: 0.3,
    /* dark hair cut short and brushed up, going back at the temples; heavy brows; a full trimmed beard and moustache */
    face: { wide: 1.02, long: 1.03, jaw: 1.02, chin: 0.05, noseLen: 1.04, hook: 0.1, noseW: 1.04, lips: 0.95, mouth: 1, eyeSize: 0.93, lid: 0.5, browH: -0.15, browThick: 1.25, forehead: 0.6, cheek: 0.2, jowl: 0.15 },
    hair: { colour: 0x3a3028, grey: 0.35, bald: 0.15, temple: 0.5, volume: 0.35 },
    beard: { len: 0.025, thick: 1.05, span: 1, point: 0.1 },
    moustache: { k: 1.1, thick: 1.1, droop: 0.2 },
    basis: 'По снимку в альбоме «Члены Государственной думы» третьего созыва (изд. 1913): короткие тёмные волосы вверх, тяжёлые брови, полная подстриженная борода. К 1917 году — с проседью. Как говорил — по Шульгину: «положив правую руку на стол и опустив глаза».',
    sources: [
      { kind: 'photo', text: 'Члены Государственной думы (портреты и биографии). Третий созыв. Сост. М. М. Боиович. 6-е изд. М.: Т-во И. Д. Сытина, 1913, с. 181', url: 'https://archive.org/details/chlenygosudarstvennojdumy3/page/n250/mode/1up', grade: 'V' },
      { kind: 'words', text: `${SHUL}, с. 176`, url: SHUL_URL, grade: 'S' },
    ],
  },
  {
    id: 'shulgin', name: 'В. В. Шульгин', born: 1878, seen: 1917, died: 1976, height: 1.8, stout: 0.05,
    /* light-brown hair cropped short and going back at the temples, a long face, a big moustache with its ends turned up, the chin shaven */
    face: { wide: 0.97, long: 1.05, jaw: 0.98, chin: 0.1, noseLen: 1.04, hook: 0.1, noseW: 0.98, lips: 0.9, mouth: 1, eyeSize: 1, lid: 0.3, browH: 0.15, browThick: 0.9, forehead: 0.7, cheek: 0.3, ears: 1.08 },
    hair: { colour: 0x6a5440, grey: 0.05, bald: 0.25, temple: 0.55, volume: 0.15 },
    moustache: { k: 1.25, thick: 1.2, droop: -0.4 },
    eyes: 0x6a7a86,
    basis: 'По снимку в альбоме «Члены Государственной думы» четвёртого созыва (1913): коротко стриженные светлые волосы, длинное лицо, большие усы концами вверх, бритый подбородок. Сам о себе в Пскове: «небритый, в смятом воротничке, в пиджаке» (щетины модель лица пока не передаёт).',
    sources: [
      { kind: 'photo', text: `${DUMA4}, с. 51`, url: `${DUMA4_URL}/page/n120/mode/1up`, grade: 'V' },
      { kind: 'words', text: `${SHUL}, с. 175`, url: SHUL_URL, grade: 'S' },
    ],
  },
  {
    id: 'naryshkin', name: 'К. А. Нарышкин', born: 1868, seen: 1917, died: 1924, height: 1.7, stout: 0.3,
    face: { wide: 1.01, long: 1.01, jaw: 1.03, chin: 0.1, noseLen: 0.99, hook: 0.2, noseW: 1.02, lips: 0.92, mouth: 0.99, eyeSize: 0.96, lid: 0.4, browH: 0.2, browThick: 0.95, forehead: 0.65, cheek: 0.25, jowl: 0.2 },
    hair: { colour: 0x6a6056, grey: 0.6, volume: 0.25, temple: 0.4, part: 0.65 },
    moustache: { k: 1.2, thick: 1.05, droop: 0.3 },
    basis: 'Начальник военно-походной канцелярии; его внешности очевидцы не описывают. Облик — реконструкция, возраст — по году рождения.',
    sources: [{ kind: 'words', text: `${SHUL}, с. 177`, url: SHUL_URL, grade: 'S' }],
  },
  /* the Finland Station, 3 April 1917 */
  {
    id: 'chkheidze', name: 'Н. С. Чхеидзе', born: 1864, seen: 1917, died: 1926, height: 1.6, stout: 0.1,
    /* a high brow where the hair has gone back, heavy dark brows over deep eyes, a long thick dark beard and a big moustache */
    face: { wide: 0.99, long: 1.03, jaw: 1, chin: 0, noseLen: 1.06, hook: 0.35, noseW: 1.02, lips: 0.95, mouth: 1, eyeSize: 0.95, lid: 0.6, browH: -0.2, browThick: 1.35, forehead: 0.75, cheek: 0.35 },
    hair: { colour: 0x2a221c, grey: 0.25, bald: 0.5, temple: 0.6, volume: 0.2, curl: 0.1 },
    beard: { len: 0.05, thick: 1.1, span: 1, spread: 0.25 },
    moustache: { k: 1.15, thick: 1.2, droop: 0.4 },
    basis: 'По снимку в альбоме «Члены Государственной думы» четвёртого созыва (1913): высокий лоб, тяжёлые тёмные брови, длинная густая борода и большие усы. По Шульгину: «маленькая фигурка», «совершенно усталые глаза».',
    sources: [
      { kind: 'photo', text: `${DUMA4}, с. 427`, url: `${DUMA4_URL}/page/n496/mode/1up`, grade: 'V' },
      { kind: 'words', text: `${SHUL}, с. 154`, url: SHUL_URL, grade: 'S' },
    ],
  },
  {
    id: 'skobelev', name: 'М. И. Скобелев', born: 1885, seen: 1917, died: 1938, height: 1.76, stout: 0.2,
    /* young, a broad shaven face, heavy lids, full lips; thick dark hair in a wave up and to the side */
    face: { wide: 1.04, long: 0.99, jaw: 1.03, chin: 0, noseLen: 0.98, hook: 0, noseW: 1.05, lips: 1.08, mouth: 1, eyeSize: 0.95, lid: 0.55, browH: -0.15, browThick: 1.05, forehead: 0.4, cheek: 0.35 },
    hair: { colour: 0x2e241c, volume: 0.85, curl: 0.45, part: 0.6, temple: 0.05 },
    basis: 'По снимку в альбоме «Члены Государственной думы» четвёртого созыва (1913): молод, широкое бритое лицо, тяжёлые веки, густые тёмные волосы волной.',
    sources: [{ kind: 'photo', text: `${DUMA4}, с. 422`, url: `${DUMA4_URL}/page/n491/mode/1up`, grade: 'V' }],
  },
  {
    id: 'sukhanov', name: 'Н. Н. Суханов', born: 1882, seen: 1917, died: 1940, height: 1.62, stout: 0,
    /* «dry, small, shaven, with a face such as comic singers of bad cafés-chantants have» */
    face: { wide: 0.94, long: 1, jaw: 0.95, chin: 0.25, noseLen: 1.04, hook: 0.2, noseW: 0.94, lips: 0.9, mouth: 1.06, eyeSize: 1.02, lid: 0.2, browH: 0.3, browThick: 0.85, forehead: 0.55, cheek: 0.5 },
    hair: { colour: 0x2e241a, volume: 0.45, part: 0.7, temple: 0.2 },
    basis: 'По Шульгину: «сухой, маленький, бритый, с лицом, как бывает у куплетистов скверных шантанов». Черты — реконструкция по этим словам.',
    sources: [{ kind: 'words', text: `${SHUL}, с. 119`, url: SHUL_URL, grade: 'S' }],
  },
  {
    id: 'zinoviev', name: 'Г. Е. Зиновьев', born: 1883, seen: 1917, died: 1936, height: 1.72, stout: 0.35,
    /* a thick shock of dark curly hair, a full shaven face, heavy lids */
    face: { wide: 1.05, long: 1, jaw: 1.04, chin: -0.05, noseLen: 1, hook: 0.1, noseW: 1.06, lips: 1.05, mouth: 1, eyeSize: 0.95, lid: 0.55, browH: -0.1, browThick: 1.1, forehead: 0.5, cheek: 0.2, jowl: 0.3 },
    hair: { colour: 0x2a221c, volume: 1, curl: 0.85, temple: 0.05, nape: 0.4 },
    basis: 'По снимку Bain News Service (около 1915—1920, Библиотека Конгресса): густые тёмные курчавые волосы шапкой, полное бритое лицо, тяжёлые веки.',
    sources: [{ kind: 'photo', text: 'G. Zinoviev, ок. 1915–1920; Bain News Service; Library of Congress, LC-B2- 4931-12 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014709060/', grade: 'S' }],
  },
  {
    id: 'krupskaya', name: 'Н. К. Крупская', born: 1869, seen: 1917, died: 1939, height: 1.66, stout: 0.4,
    /* a broad face, wide cheekbones, heavy upper lids over large eyes, a short straight nose, full lips; the hair smoothed back from a parting into a knot */
    face: { wide: 1.07, long: 0.98, jaw: 1.02, chin: -0.05, noseLen: 0.95, hook: -0.15, noseW: 1.06, bulb: 0.3, lips: 1.08, mouth: 1, eyeSize: 1.06, lid: 0.6, browH: -0.05, browThick: 0.95, forehead: 0.6, cheek: 0.6, jowl: 0.2 },
    hair: { colour: 0x4a3a2c, grey: 0.25, cut: 'bun', ears: 1, centre: 1, volume: 0.25 },
    eyes: 0x6a7068,
    basis: 'По снимкам в альбоме «Надежда Константиновна Крупская» (1974): широкое лицо, скулы, крупные глаза под тяжёлыми веками, гладко убранные волосы. Седина и рост — наше допущение.',
    sources: [{ kind: 'photo', text: 'Надежда Константиновна Крупская: Жизнь и деятельность в фотографиях и документах. М.: Политиздат, 1974, фронтиспис; с. 51 (Стокгольм, 31 марта 1917 г.); с. 57 (1917 г.)', url: 'https://archive.org/details/n_k_krupskaya_albom', grade: 'V' }],
  },
  {
    id: 'armand', name: 'Инесса Арманд', born: 1874, seen: 1917, died: 1920, height: 1.67, stout: 0,
    /* a narrow long face, a straight nose, large light eyes; a mass of wavy hair pinned up */
    face: { wide: 0.95, long: 1.05, jaw: 0.95, chin: 0.1, noseLen: 1.05, hook: 0, noseW: 0.94, lips: 1, mouth: 1.02, eyeSize: 1.06, lid: 0.35, browH: 0.05, browThick: 0.9, forehead: 0.4, cheek: 0.4 },
    hair: { colour: 0x6a4a30, grey: 0.08, cut: 'bun', ears: 1, volume: 0.75, curl: 0.35 },
    basis: 'По портрету на обложке книги «Статьи, речи, письма» (1975): узкое лицо, прямой нос, пышные волосы. Цвет волос и глаз по чёрно-белому снимку не виден — наше допущение.',
    sources: [{ kind: 'photo', text: 'Арманд И. Ф. Статьи, речи, письма. М.: Политиздат, 1975, обложка; год рождения — с. 9', url: 'https://archive.org/details/inessa_armand_statyi_rechi_pisma', grade: 'S' }],
  },
  /* the marshals and generals of the smaller 1812 fields (Klyastitsy, Ostrovno, Saltanovka, Valutina Gora), from the sheets of
     «Отечественная война и русское общество» (1912); their heights are not on record and are given as a guess */
  {
    id: 'wittgenstein', name: 'П. Х. Витгенштейн', born: 1769, seen: 1812, died: 1843, height: 1.8, stout: 0.2,
    /* a long face with a big straight nose, dark hair cropped and brushed forward, the whiskers down the cheek, a small moustache */
    face: { wide: 0.98, long: 1.07, jaw: 1.02, chin: 0.15, noseLen: 1.12, hook: 0.1, noseW: 1.02, lips: 0.9, mouth: 0.98, eyeSize: 1.02, lid: 0.25, browH: 0.15, browThick: 1.05, forehead: 0.55, cheek: 0.35 },
    hair: { colour: 0x2e261e, temple: 0.35, fringe: 0.15, volume: 0.3, part: 0, burn: 0.8, burnW: 0.3 },
    moustache: { k: 0.8, thick: 0.9, droop: 0.1 },
    basis: 'По гравюре из собрания Ушакова (1822) в издании «Отечественная война и русское общество» (1912): длинное лицо, крупный прямой нос, тёмные волосы зачёсаны вперёд, бакенбарды и небольшие усы. Рост — оценка.',
    sources: [{ kind: 'portrait', text: `Гр. П. Х. Витгенштейн (из собрания Ушакова, 1822); ${OVRO3}, с. 106`, url: ovro3(161), grade: 'V' }],
  },
  {
    id: 'oudinot', name: 'Н.-Ш. Удино', born: 1767, seen: 1812, died: 1847, height: 1.76, stout: 0.15,
    /* a long lean face, a long nose, the dark hair cut short and brushed forward to a point, long whiskers to the jaw, shaven lips */
    face: { wide: 0.94, long: 1.08, jaw: 0.97, chin: 0.2, noseLen: 1.14, hook: 0.15, noseW: 0.96, lips: 0.85, mouth: 0.96, eyeSize: 1, lid: 0.3, squint: [0, 0], browH: 0.1, browThick: 0.95, forehead: 0.5, cheek: 0.45 },
    hair: { colour: 0x352a20, grey: 0.1, temple: 0.4, fringe: 0.2, volume: 0.15, burn: 1, burnW: 0.25 },
    basis: 'По портрету из собрания в Версале на листе 20 издания «Отечественная война и русское общество» (1912): длинное худое лицо, длинный нос, коротко стриженные тёмные волосы зачёсаны вперёд, бакенбарды до скулы, бритые губы. Рост — оценка.',
    sources: [{ kind: 'portrait', text: `Удино (из собрания в Версале); ${OVRO3}, лист 20`, url: ovro3(222), grade: 'V' }],
  },
  {
    id: 'davout', name: 'Л.-Н. Даву', born: 1770, seen: 1812, died: 1823, height: 1.7, stout: 0.45,
    /* bald over a high domed brow, a fringe of hair over the ears, short whiskers, a broad full face, a strong nose */
    face: { wide: 1.06, long: 1.02, jaw: 1.06, chin: 0.05, noseLen: 1.06, hook: 0.2, noseW: 1.06, lips: 0.92, mouth: 1, eyeSize: 0.96, lid: 0.35, browH: 0, browThick: 0.95, forehead: 0.95, cheek: 0.2, jowl: 0.3, chin2: 0.2 },
    hair: { colour: 0x4a3c30, grey: 0.15, bald: 1, crown: 0.7, temple: 0.8, burn: 0.6, burnW: 0.25 },
    basis: 'По портрету из собрания в Версале на листе 20 издания «Отечественная война и русское общество» (1912): лысый, высокий выпуклый лоб, волосы только над ушами, короткие бакенбарды, широкое полное лицо, крупный нос. Рост — оценка.',
    sources: [{ kind: 'portrait', text: `Даву (из собрания в Версале); ${OVRO3}, лист 20`, url: ovro3(222), grade: 'V' }],
  },
  {
    id: 'murat', name: 'И. Мюрат', born: 1767, seen: 1812, died: 1815, height: 1.8, stout: 0.15,
    /* long black curls falling to the collar, a long face, a long straight nose, full lips, shaven */
    face: { wide: 0.97, long: 1.08, jaw: 1.02, chin: 0.15, noseLen: 1.12, hook: 0.05, noseW: 1, lips: 1.1, mouth: 1.02, eyeSize: 1.02, lid: 0.4, browH: 0.1, browThick: 1, forehead: 0.35, cheek: 0.3 },
    hair: { colour: 0x1e1814, volume: 1, curl: 1, nape: 1, temple: 0, fringe: 0.3, burn: 0.7, burnW: 0.3 },
    basis: 'По портрету из собрания в Версале на листе 21 издания «Отечественная война и русское общество» (1912): длинные чёрные кудри до воротника, длинное лицо, длинный прямой нос, полные губы, бритое лицо. Рост — оценка.',
    sources: [{ kind: 'portrait', text: `Мюрат (из собрания в Версале); ${OVRO3}, лист 21`, url: ovro3(232), grade: 'V' }],
  },
  {
    id: 'ney', name: 'М. Ней', born: 1769, seen: 1812, died: 1815, height: 1.78, stout: 0.2,
    /* light reddish hair curling over the brow and the temples, long whiskers, a broad brow, a straight nose, shaven lips */
    face: { wide: 1.02, long: 1.03, jaw: 1.04, chin: 0.1, noseLen: 1.04, hook: 0, noseW: 1, lips: 0.9, mouth: 1, eyeSize: 0.98, lid: 0.3, browH: 0.05, browThick: 0.85, forehead: 0.6, cheek: 0.3 },
    hair: { colour: 0x8a6a4c, volume: 0.55, curl: 0.6, temple: 0.3, fringe: 0.2, burn: 1, burnW: 0.35 },
    basis: 'По портрету из собрания в Версале на листе 21 и по портрету работы Брюна на листе «Маршалы Наполеона» издания «Отечественная война и русское общество» (1912): светлые рыжеватые волосы вьются надо лбом и на висках, длинные бакенбарды, бритые губы (у Брюна — небольшие усы молодым). Волосы светлее, чем у Мюрата на соседнем портрете; цвета на гравюре нет, тон — реконструкция. Рост — оценка.',
    sources: [
      { kind: 'portrait', text: `Ней (из собрания в Версале); ${OVRO3}, лист 21`, url: ovro3(232), grade: 'V' },
      { kind: 'portrait', text: `Марш. Ней (Брюн); ${OVRO3}, лист «Маршалы Наполеона»`, url: ovro3(297), grade: 'V' },
    ],
  },
  {
    id: 'eugene', name: 'Е. Богарне', born: 1781, seen: 1812, died: 1824, height: 1.74, stout: 0.15,
    /* dark hair brushed up and back from a high brow, thick whiskers, a full dark moustache, a strong straight nose */
    face: { wide: 1, long: 1.04, jaw: 1.03, chin: 0.15, noseLen: 1.08, hook: 0.1, noseW: 1.02, lips: 0.92, mouth: 1, eyeSize: 1.04, lid: 0.25, browH: -0.05, browThick: 1.15, forehead: 0.65, cheek: 0.3 },
    hair: { colour: 0x2a2018, temple: 0.45, volume: 0.35, burn: 1, burnW: 0.45 },
    moustache: { k: 1.05, thick: 1.15, droop: 0.15 },
    basis: 'По портрету на листе «Маршалы Наполеона» издания «Отечественная война и русское общество» (1912): тёмные волосы назад и вверх от высокого лба, густые бакенбарды, тёмные усы, крупный прямой нос. Рост — оценка.',
    sources: [{ kind: 'portrait', text: `Евг. Богарне, вице-король Итальянский; ${OVRO3}, лист «Маршалы Наполеона»`, url: ovro3(297), grade: 'V' }],
  },
  /* the Tauride Palace, February 1917 (lane R's scene): the Duma's men from the album of the fourth convocation (1913) */
  {
    id: 'rodzianko', name: 'М. В. Родзянко', born: 1859, seen: 1917, died: 1924, height: 1.85, stout: 0.85,
    /* a huge heavy man; the hair cropped close and gone back from a high brow; a big fleshy face, a moustache and a short beard on the chin */
    face: { wide: 1.12, long: 1.01, jaw: 1.1, chin: -0.1, noseLen: 1.02, hook: 0, noseW: 1.14, bulb: 0.45, lips: 1.02, mouth: 1, eyeSize: 0.9, lid: 0.55, browH: -0.1, browThick: 1.15, forehead: 0.85, cheek: 0.1, jowl: 0.7, chin2: 0.5 },
    hair: { colour: 0x5a5048, grey: 0.4, bald: 0.55, temple: 0.65, volume: 0.05 },
    beard: { len: 0.02, thick: 0.9, span: 0.6, point: 0.3 },
    moustache: { k: 1.1, thick: 1.1, droop: 0.3 },
    basis: 'По снимку в альбоме «Члены Государственной думы» четвёртого созыва (1913): огромный и грузный, коротко стриженная голова с высоким лбом, мясистое лицо, усы и бородка на подбородке.',
    sources: [{ kind: 'photo', text: `${DUMA4}, с. 99`, url: `${DUMA4_URL}/page/n168/mode/1up`, grade: 'V' }],
  },
  {
    id: 'milyukov', name: 'П. Н. Милюков', born: 1859, seen: 1917, died: 1943, height: 1.76, stout: 0.3,
    /* grey hair parted and brushed up, round wire spectacles, a great moustache, the chin shaven */
    face: { wide: 1.02, long: 1.03, jaw: 1.04, chin: 0.1, noseLen: 1.02, hook: 0.05, noseW: 1.06, lips: 0.95, mouth: 1, eyeSize: 0.94, lid: 0.35, browH: 0.05, browThick: 1.05, forehead: 0.6, cheek: 0.2, jowl: 0.25 },
    hair: { colour: 0xb0aaa0, grey: 0.75, temple: 0.3, volume: 0.55, part: 0.6 },
    moustache: { k: 1.3, thick: 1.35, droop: 0.35 },
    pinceNez: true,
    basis: 'По снимку в альбоме «Члены Государственной думы» четвёртого созыва (1913): седые волосы на пробор, круглые очки, огромные усы, бритый подбородок. Очки показаны пенсне: другой оправы в модели пока нет.',
    sources: [{ kind: 'photo', text: `${DUMA4}, с. 290`, url: `${DUMA4_URL}/page/n359/mode/1up`, grade: 'V' }],
  },
  {
    id: 'kerensky', name: 'А. Ф. Керенский', born: 1881, seen: 1917, died: 1970, height: 1.76, stout: 0.05,
    /* young; a narrow shaven face, the hair cut short at the sides and standing up over the brow */
    face: { wide: 0.95, long: 1.05, jaw: 0.98, chin: 0.15, noseLen: 1.04, hook: 0.1, noseW: 0.96, lips: 0.92, mouth: 1, eyeSize: 0.98, lid: 0.45, browH: -0.05, browThick: 1.05, forehead: 0.45, cheek: 0.35, ears: 1.06 },
    hair: { colour: 0x3a2e24, temple: 0.15, volume: 0.6, fringe: 0, part: 0 },
    basis: 'По снимку в альбоме «Члены Государственной думы» четвёртого созыва (1913): молод, узкое бритое лицо, волосы коротко по бокам и торчком надо лбом.',
    sources: [{ kind: 'photo', text: `${DUMA4}, с. 300`, url: `${DUMA4_URL}/page/n369/mode/1up`, grade: 'V' }],
  },
  /* Portsmouth, 1905, and the Winter Palace, 1914 (lane R's scenes): the envoys and the Grand Duke from photographs of the time */
  {
    id: 'witte', name: 'С. Ю. Витте', born: 1849, seen: 1905, died: 1915, height: 1.85, stout: 0.5,
    /* a big heavy man; the hair gone from the crown, a broad face, a short full beard going grey and a moustache */
    face: { wide: 1.08, long: 1.03, jaw: 1.06, chin: 0, noseLen: 1.04, hook: 0.05, noseW: 1.12, bulb: 0.35, lips: 1, mouth: 1.02, eyeSize: 0.92, lid: 0.55, browH: -0.1, browThick: 1.1, forehead: 0.85, cheek: 0.15, jowl: 0.35 },
    hair: { colour: 0x8a7a66, grey: 0.45, bald: 0.6, crown: 0.4, temple: 0.6, volume: 0.1 },
    beard: { len: 0.03, colour: 0x8a8070, thick: 1, span: 0.95, point: 0.35 },
    moustache: { k: 1.05, thick: 1.05, droop: 0.25 },
    basis: 'По снимкам 1905 года из Портсмута (Библиотека Конгресса): крупный, лысеющий, широкое лицо, короткая седеющая борода и усы.',
    sources: [
      { kind: 'photo', text: 'Serge Witte at Portsmouth, 1905; Library of Congress, LC-DIG-ppmsca-08799 (no known restrictions)', url: 'https://www.loc.gov/item/2005680332/', grade: 'S' },
      { kind: 'photo', text: 'Portraits of envoys at the Portsmouth Peace Conference (Komura, Takahira, Witte, Rosen), открытка 1905; Library of Congress, LC-DIG-ppmsca-08186 (no known restrictions)', url: 'https://www.loc.gov/item/2005680008/', grade: 'S' },
    ],
  },
  {
    id: 'rosen', name: 'барон Р. Р. Розен', born: 1847, seen: 1905, died: 1921, height: 1.74, stout: 0.2,
    /* white hair brushed back from a high brow, heavy brows, a long face, a big white moustache and a short white beard on the chin */
    face: { wide: 0.98, long: 1.07, jaw: 1.02, chin: 0.15, noseLen: 1.08, hook: 0.25, noseW: 1.02, lips: 0.9, mouth: 1, eyeSize: 0.95, lid: 0.45, browH: -0.15, browThick: 1.3, forehead: 0.75, cheek: 0.3 },
    hair: { colour: 0xd8d4cc, grey: 0.9, temple: 0.45, volume: 0.4 },
    beard: { len: 0.025, colour: 0xd4d0c8, thick: 0.9, span: 0.55, point: 0.3 },
    moustache: { k: 1.2, thick: 1.2, droop: 0.3 },
    basis: 'По снимку Bain News Service (Библиотека Конгресса) и открытке 1905 года: седые волосы назад, тяжёлые брови, большие белые усы и короткая бородка.',
    sources: [
      { kind: 'photo', text: 'Baron Rosen, Bain News Service; Library of Congress, LC-DIG-ggbain-24018 (no known restrictions)', url: 'https://www.loc.gov/item/2014704190/', grade: 'S' },
      { kind: 'photo', text: 'Portraits of envoys at the Portsmouth Peace Conference, открытка 1905; Library of Congress, LC-DIG-ppmsca-08186 (no known restrictions)', url: 'https://www.loc.gov/item/2005680008/', grade: 'S' },
    ],
  },
  {
    id: 'komura', name: 'барон Комура Дзютаро', born: 1855, seen: 1905, died: 1911, height: 1.58, stout: 0.05,
    /* small and lean; short dark hair; a moustache; narrow eyes under heavy lids */
    face: { wide: 0.98, long: 0.98, jaw: 0.97, chin: 0.05, noseLen: 0.94, hook: -0.2, noseW: 1.06, lips: 0.95, mouth: 0.98, eyeSize: 0.88, lid: 0.6, browH: -0.05, browThick: 0.95, forehead: 0.55, cheek: 0.5 },
    hair: { colour: 0x2a2420, grey: 0.25, bald: 0.2, temple: 0.35, volume: 0.2 },
    moustache: { k: 1, thick: 0.95, droop: 0.3 },
    basis: 'По открытке 1905 года с портретами послов в Портсмуте (Библиотека Конгресса): невысокий, худой, короткие волосы, усы.',
    sources: [{ kind: 'photo', text: 'Portraits of envoys at the Portsmouth Peace Conference, открытка 1905; Library of Congress, LC-DIG-ppmsca-08186 (no known restrictions)', url: 'https://www.loc.gov/item/2005680008/', grade: 'S' }],
  },
  {
    id: 'takahira', name: 'Такахира Когоро', born: 1854, seen: 1905, died: 1926, height: 1.64, stout: 0.25,
    /* a round face, short dark hair cut close, a full moustache */
    face: { wide: 1.06, long: 0.96, jaw: 1.03, chin: -0.05, noseLen: 0.94, hook: -0.25, noseW: 1.1, lips: 1.02, mouth: 1, eyeSize: 0.9, lid: 0.55, browH: 0.05, browThick: 1.1, forehead: 0.45, cheek: 0.45 },
    hair: { colour: 0x1e1a16, grey: 0.15, temple: 0.15, volume: 0.15 },
    moustache: { k: 1.1, thick: 1.15, droop: 0.15 },
    basis: 'По открытке 1905 года с портретами послов в Портсмуте (Библиотека Конгресса): круглое лицо, коротко стриженные волосы, густые усы.',
    sources: [{ kind: 'photo', text: 'Portraits of envoys at the Portsmouth Peace Conference, открытка 1905; Library of Congress, LC-DIG-ppmsca-08186 (no known restrictions)', url: 'https://www.loc.gov/item/2005680008/', grade: 'S' }],
  },
  {
    id: 'nikolai-nikolaevich', name: 'великий князь Николай Николаевич', born: 1856, seen: 1914, died: 1929, height: 1.85, stout: 0.05,
    /* tall and lean; a long face, a straight strong nose, a grey pointed beard and a moustache */
    face: { wide: 0.95, long: 1.09, jaw: 1.02, chin: 0.25, noseLen: 1.1, hook: 0.3, noseW: 0.98, lips: 0.88, mouth: 0.98, eyeSize: 0.95, lid: 0.4, browH: -0.05, browThick: 1.1, forehead: 0.6, cheek: 0.4 },
    hair: { colour: 0x9a948a, grey: 0.7, temple: 0.4, volume: 0.25 },
    beard: { len: 0.035, colour: 0xa8a298, thick: 0.9, span: 0.85, point: 0.65 },
    moustache: { k: 1.1, thick: 1.05, droop: 0.2 },
    basis: 'По снимку 1914 года (Библиотека Конгресса): длинное лицо, прямой сильный нос, седая клиновидная борода и усы. Высокий рост — по росписи сцены.',
    sources: [{ kind: 'photo', text: 'Nicholas, Grand Duke of Russia, 1856-1929, 16 дек. 1914; Library of Congress, LC-USZ62-73357 (no known restrictions)', url: 'https://www.loc.gov/item/2003669984/', grade: 'S' }],
  },
  /* Brest-Litovsk, 1918 (lane R's scene): the delegations at the table */
  {
    id: 'czernin', name: 'граф О. Чернин', born: 1872, seen: 1918, died: 1932, height: 1.86, stout: 0.1,
    /* a lean face, a long straight nose, a full moustache hanging over the lip, the chin shaven and firm; short hair going grey */
    face: { wide: 0.95, long: 1.07, jaw: 1.02, chin: 0.3, noseLen: 1.12, hook: 0.15, noseW: 0.95, lips: 0.85, mouth: 0.98, eyeSize: 0.96, lid: 0.45, browH: 0, browThick: 1, forehead: 0.6, cheek: 0.35 },
    hair: { colour: 0x5a5048, grey: 0.4, temple: 0.35, volume: 0.25, part: 0.6 },
    moustache: { k: 1.15, thick: 1.2, droop: 0.45 },
    basis: 'По снимку Bain News Service (1917, Библиотека Конгресса): худое лицо, длинный прямой нос, густые усы над губой, бритый твёрдый подбородок.',
    sources: [{ kind: 'photo', text: 'Count Czernin, 1917; Bain News Service; Library of Congress, LC-B2- 4187-2 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014704413/', grade: 'S' }],
  },
  /* the Tauride Palace, 27 April 1906: the album of the First Duma's members (Moscow: Sytin, 1906) printed a photograph of each */
  {
    id: 'korolenko', name: 'В. Г. Короленко', born: 1853, seen: 1906, died: 1921, height: 1.72, stout: 0.35,
    /* a thick head of hair, a great full beard to the chest, deep-set eyes under heavy brows */
    face: { wide: 1.03, long: 1.02, jaw: 1.02, chin: 0, noseLen: 1.02, hook: 0.1, noseW: 1.08, bulb: 0.3, lips: 1, mouth: 1, eyeSize: 0.92, lid: 0.45, browH: -0.2, browThick: 1.3, forehead: 0.55, cheek: 0.25 },
    hair: { colour: 0x5a4c40, grey: 0.45, volume: 0.85, curl: 0.6, temple: 0.15, nape: 0.5 },
    beard: { len: 0.075, colour: 0x6a6056, thick: 1.15, span: 1, spread: 0.4 },
    moustache: { k: 1.15, thick: 1.15, droop: 0.35 },
    basis: 'По снимку в книге «Памяти Вл. Г. Короленко» (1922): густые волосы, большая окладистая борода, глубоко посаженные глаза под тяжёлыми бровями. Снимок поздний; в 1906 году волосы темнее, с проседью — реконструкция.',
    sources: [{ kind: 'photo', text: 'Памяти Вл. Г. Короленко. Под ред. В. А. Мякотина. М.: Задруга, 1922, фронтиспис', url: 'https://archive.org/details/1922_20261002/page/n5/mode/1up', grade: 'S' }],
  },
  {
    id: 'muromtsev', name: 'С. А. Муромцев', born: 1850, seen: 1906, died: 1910, height: 1.78, stout: 0.2,
    /* white hair brushed back from a high brow, spectacles, a long straight nose, a full grey beard to a point and a grey moustache */
    face: { wide: 0.98, long: 1.05, jaw: 1, chin: 0.1, noseLen: 1.08, hook: 0.1, noseW: 1.02, lips: 0.9, mouth: 0.98, eyeSize: 0.96, lid: 0.4, browH: -0.1, browThick: 1.15, forehead: 0.8, cheek: 0.2 },
    hair: { colour: 0xcfcac0, grey: 0.9, temple: 0.5, volume: 0.35, part: 0 },
    beard: { len: 0.04, colour: 0xc8c2b6, thick: 0.95, span: 0.95, point: 0.45 },
    moustache: { k: 1.1, thick: 1.1, droop: 0.35 },
    pinceNez: true,
    basis: 'По снимку в альбоме «Члены Государственной думы» (1906): седые волосы назад, очки, прямой длинный нос, седая борода клином. Очки показаны пенсне: другой оправы в модели пока нет.',
    sources: [{ kind: 'photo', text: `${DUMA1906}, с. 187`, url: `${DUMA1906_URL}/page/n224/mode/1up`, grade: 'V' }],
  },
  {
    id: 'petrunkevich', name: 'И. И. Петрункевич', born: 1844, seen: 1906, died: 1928, height: 1.74, stout: 0.55,
    /* a broad heavy face, white hair standing up and back, small spectacles, a white moustache and a short white beard on the chin */
    face: { wide: 1.09, long: 0.98, jaw: 1.08, chin: -0.05, noseLen: 0.98, hook: 0, noseW: 1.1, bulb: 0.35, lips: 1, mouth: 1.02, eyeSize: 0.92, lid: 0.5, browH: 0.05, browThick: 1.1, forehead: 0.6, cheek: 0.15, jowl: 0.6, chin2: 0.3 },
    hair: { colour: 0xe0dcd2, grey: 1, volume: 0.6, temple: 0.25, curl: 0.2 },
    beard: { len: 0.015, colour: 0xdcd8ce, thick: 0.8, span: 0.38, point: 0.3 },
    moustache: { k: 1.1, thick: 1.05, droop: 0.2 },
    pinceNez: true,
    basis: 'По снимку в альбоме «Члены Государственной думы» (1906): широкое тяжёлое лицо, белые волосы вверх и назад, очки, белые усы и короткая бородка.',
    sources: [{ kind: 'photo', text: `${DUMA1906}, с. 354`, url: `${DUMA1906_URL}/page/n389/mode/1up`, grade: 'V' }],
  },
  {
    id: 'onipko', name: 'Ф. М. Онипко', born: 1879, seen: 1906, died: 1938, height: 1.86, stout: 0.1,
    /* young; thick dark hair thrown up and back in a wave; a strong jaw; shaven but for a thin moustache */
    face: { wide: 1.01, long: 1.03, jaw: 1.09, chin: 0.25, noseLen: 1, hook: 0.1, noseW: 1.02, lips: 0.95, mouth: 1, eyeSize: 0.98, lid: 0.35, browH: -0.2, browThick: 1.2, forehead: 0.35, cheek: 0.45 },
    hair: { colour: 0x2a2018, volume: 0.95, curl: 0.5, temple: 0, fringe: 0 },
    moustache: { k: 0.7, thick: 0.4, droop: 0.05 },
    basis: 'По снимку в альбоме «Члены Государственной думы» (1906): молод, густые тёмные волосы волной вверх, сильная челюсть. Высокий рост — по воспоминаниям В. Н. Коковцова.',
    sources: [
      { kind: 'photo', text: `${DUMA1906}, с. 331`, url: `${DUMA1906_URL}/page/n366/mode/1up`, grade: 'V' },
      { kind: 'words', text: 'В. Н. Коковцов. Из моего прошлого. Т. I. Париж, 1933, с. 173, по выписке сцены «Первая Дума» (tauride-duma-1906)', grade: 'S' },
    ],
  },
  {
    id: 'kokovtsov', name: 'В. Н. Коковцов', born: 1853, seen: 1906, died: 1943, height: 1.78, stout: 0.25,
    /* a high brow, the hair cut short and brushed back; a full moustache and a short full beard going grey; calm eyes under heavy lids */
    face: { wide: 1, long: 1.04, jaw: 1.02, chin: 0, noseLen: 1.03, hook: 0.05, noseW: 1.04, lips: 0.95, mouth: 1, eyeSize: 0.95, lid: 0.5, browH: 0.15, browThick: 1, forehead: 0.9, cheek: 0.15, jowl: 0.2 },
    hair: { colour: 0x6a645c, grey: 0.5, bald: 0.35, temple: 0.55, volume: 0.15 },
    beard: { len: 0.025, colour: 0x8a847a, thick: 1, span: 0.92, point: 0.2 },
    moustache: { k: 1.1, thick: 1.15, droop: 0.3 },
    basis: 'По снимку Bain News Service (около 1910—1915, Библиотека Конгресса): высокий лоб, волосы назад, полные усы и короткая борода с проседью. В 1906 году седины меньше.',
    sources: [{ kind: 'photo', text: 'M. Kokovsoff, ок. 1910–1915; Bain News Service; Library of Congress, LC-B2- 2584-11 [P&P] (no known restrictions)', url: 'https://www.loc.gov/item/2014691689/', grade: 'S' }],
  },
  /* ———— the Morozovs and their weavers (S-2) ———— */
  {
    id: 'volkov', name: 'В. С. Волков', born: 1859, seen: 1885, height: 1.74, stout: 0,
    /* a long lean young face, clean-shaven, straight brows low over deep-set eyes, a straight nose, a firm chin; a thick dark shock of hair thrown back and to the side */
    face: { wide: 0.95, long: 1.05, jaw: 0.98, chin: 0.35, noseLen: 1.06, hook: 0.05, noseW: 0.95, lips: 0.9, mouth: 1, eyeGap: 0.99, eyeSize: 0.98, lid: 0.25, browH: -0.55, browThick: 1.15, forehead: 0.3, cheek: 0.45, full: 0, old: 0.05 },
    hair: { colour: 0x2a1f18, grey: 0, volume: 0.75, curl: 0.45, fringe: 0.15, part: 0.4, burn: 0.15 },
    eyes: 0x3a3028,
    basis: 'По тюремной фотографии 1885 года: молодой, худощавый, бритый, густые тёмные волосы откинуты назад. Год рождения принят по виду: в прочитанных книгах его нет.',
    sources: [{ kind: 'photo', text: `В. С. Волков в арестантском халате (1885 г.); ${BARR}, с. 10`, url: barr(13), grade: 'V' }],
  },
  {
    id: 'moiseenko', name: 'П. А. Моисеенко', born: 1852, seen: 1885, died: 1923, height: 1.7, stout: 0.1,
    /* a broad-browed face with light deep-set eyes; the hair combed straight back; a short beard along the jaw, the lip nearly bare */
    face: { wide: 1.02, long: 1.02, jaw: 0.97, chin: 0.1, noseLen: 1.02, hook: -0.05, noseW: 1.08, bulb: 0.25, lips: 0.85, mouth: 0.98, eyeGap: 1.02, eyeSize: 1, lid: 0.2, browH: -0.3, browThick: 0.9, forehead: 0.55, cheek: 0.5, full: 0.05, old: 0.15 },
    hair: { colour: 0x3a2c20, grey: 0, volume: 0.45, temple: 0.25, burn: 0.55, burnW: 0.3 },
    beard: { len: 0.02, thick: 0.6 }, moustache: { k: 0.6, thick: 0.35 },
    eyes: 0x66727a,
    basis: 'По тюремной фотографии 1885 года: волосы зачёсаны назад, короткая борода по краю лица, усов почти нет, светлые глаза.',
    sources: [
      { kind: 'photo', text: `Пётр Анисимович Моисеенко в арестантском халате (1885 г.); ${BARR}, с. 12`, url: barr(15), grade: 'V' },
      { kind: 'photo', text: `П. А. Моисеенко в центре группы, март 1923 г.; ${BARR}, с. 158`, url: barr(161), grade: 'V' },
    ],
  },
  {
    id: 'savva', name: 'С. Т. Морозов', born: 1862, seen: 1902, died: 1905, height: 1.68, stout: 0.75,
    /* a round full face with high cheekbones, small quick narrowed eyes, a short broad nose; the hair cropped like a brush, a short dark moustache */
    face: { wide: 1.1, long: 0.97, jaw: 1.06, chin: 0.1, full: 0.75, jowl: 0.3, chin2: 0.35, noseLen: 0.94, hook: -0.15, noseW: 1.15, bulb: 0.35, lips: 0.95, mouth: 0.95, eyeGap: 1.04, eyeSize: 0.88, lid: 0.5, squint: [0.2, 0.2], browH: 0.1, browThick: 0.9, forehead: 0.35, cheek: 0.75, old: 0.25 },
    hair: { colour: 0x2a221c, grey: 0.05, bald: 0.12, volume: 0.12, burn: 0.1 },
    moustache: { k: 0.55, thick: 0.9 },
    eyes: 0x33291f,
    basis: 'По фотографии и словам Горького: коренастый, круглое скуластое лицо, острый взгляд, волосы коротким ёжиком, небольшие усы.',
    sources: [
      { kind: 'photo', text: `Савва Тимофеевич Морозов; ${BARR}, с. 8`, url: barr(11), grade: 'V' },
      { kind: 'words', text: '«коренастый человек с лицом татарина»; «острый взгляд проницательных глаз»: М. Горький. Литературные портреты. М., 1957, очерк «Савва Морозов» (по распознанному тексту)', grade: 'S' },
    ],
  },
  {
    id: 'ivan-morozov', name: 'И. А. Морозов', born: 1871, seen: 1919, died: 1921, height: 1.78, stout: 0.95,
    /* a heavy square face on a short neck, full cheeks, light tired eyes; the brown hair parted, a lock over the brow; a curled moustache and a small pointed beard */
    face: { wide: 1.1, long: 1.0, jaw: 1.12, chin: 0.05, full: 0.9, jowl: 0.6, chin2: 0.6, noseLen: 1.0, hook: 0, noseW: 1.12, bulb: 0.35, lips: 0.95, mouth: 0.95, eyeGap: 1.0, eyeSize: 0.92, lid: 0.45, browH: -0.1, browThick: 0.9, forehead: 0.6, cheek: 0.2, old: 0.4 },
    hair: { colour: 0x4a3626, grey: 0.15, temple: 0.35, fringe: 0.2, curl: 0.35, volume: 0.2, nape: 0, part: -0.5, burn: 0.1 },
    beard: { len: 0.03, thick: 0.6, span: 0.35, point: 0.5 }, moustache: { k: 0.9, thick: 1.1, droop: -0.2 },
    eyes: 0x6a7a82,
    basis: 'По портрету В. А. Серова 1910 года: грузный, полное лицо, светлые глаза, закрученные усы и маленькая бородка. К 1919 году прибавили лет.',
    sources: [{ kind: 'portrait', text: 'В. А. Серов. Портрет И. А. Морозова, 1910; по цветной вклейке: И. Грабарь. Валентин Александрович Серов. М.: Кнебель, 1914, между с. 216 и 217', url: 'https://archive.org/details/valentinaleksandrovichserov16/page/n248/mode/1up', grade: 'V' }],
  },
  {
    id: 'stanislavsky', name: 'К. С. Станиславский', born: 1863, seen: 1902, died: 1938, height: 1.88, stout: 0.1,
    /* very tall and well made; white hair already at thirty-three over thick black brows and a thick black moustache; a large nose, a wide mouth */
    face: { wide: 1.0, long: 1.05, jaw: 1.0, chin: 0.15, full: 0.1, noseLen: 1.12, hook: 0.1, noseW: 1.15, bulb: 0.35, lips: 1.1, mouth: 1.12, eyeGap: 1.0, eyeSize: 1, lid: 0.3, browH: 0.1, browThick: 1.7, forehead: 0.7, cheek: 0.5, ears: 1.1, old: 0.2 },
    hair: { colour: 0xd9d6cf, grey: 1, temple: 0.3, volume: 0.55, burn: 0.2 },
    moustache: { k: 0.95, thick: 1.4, colour: 0x1c1816 }, browColour: 0x1c1816,
    eyes: 0x3a3430,
    basis: 'По словам Немировича-Данченко: очень высокий, в 33 года «совершенно седая голова, но толстые черные усы и густые черные брови»; черты лица — по фотографии 1924 года.',
    sources: [
      { kind: 'words', text: '«Очень высокого роста, отличного сложения… В тридцать три года у него была совершенно седая голова, но толстые черные усы и густые черные брови»: Вл. И. Немирович-Данченко. Из прошлого. М.: Academia, 1936, с. 83 (по распознанному тексту)', grade: 'S' },
      { kind: 'photo', text: 'Constantin Stanislavsky in 1924; фронтиспис: My Life in Art. Boston, 1924 (печать 1938 г.)', url: 'https://archive.org/details/mylifeinart00stanrich/page/n7/mode/1up', grade: 'V' },
    ],
  },
  {
    id: 'gorky', name: 'Максим Горький', born: 1868, seen: 1902, died: 1936, height: 1.84, stout: 0,
    /* long and stooping; a bony face with high cheekbones, a short upturned broad nose, hollow cheeks; long straight hair thrown back, a moustache over the lip */
    face: { wide: 0.98, long: 1.06, jaw: 1.02, chin: 0.3, full: 0, noseLen: 0.98, hook: -0.35, noseW: 1.25, bulb: 0.4, lips: 0.9, mouth: 1, eyeGap: 1.02, eyeSize: 0.92, lid: 0.35, browH: -0.35, browThick: 1.05, forehead: 0.35, cheek: 0.95, old: 0.15 },
    hair: { colour: 0x4a3828, grey: 0, volume: 0.7, nape: 0.55, fringe: 0.2, part: 0.2, burn: 0.2 },
    moustache: { k: 0.7, thick: 0.8, droop: 0.4 },
    eyes: 0x5a6a78,
    basis: 'По портрету В. А. Серова 1904 года: худое скуластое лицо, длинные волосы откинуты назад, усы, тёмная блуза.',
    sources: [{ kind: 'portrait', text: 'В. А. Серов. Максим Горький, 1904; И. Грабарь. Валентин Александрович Серов. М.: Кнебель, 1914, с. 171', url: 'https://archive.org/details/valentinaleksandrovichserov16/page/n196/mode/1up', grade: 'V' }],
  },
  {
    id: 'kandinsky', name: 'В. В. Кандинский', born: 1866, seen: 1919, died: 1944, height: 1.8, stout: 0.05,
    /* a long narrow clean-shaven face, heavy lids and a slightly eastern cut of the eyes behind a rimless pince-nez, a long straight nose, full lips; dark wavy hair brushed up and back */
    face: { wide: 0.98, long: 1.07, jaw: 1.0, chin: 0.2, full: 0.05, noseLen: 1.14, hook: 0.1, noseW: 1.05, bulb: 0.15, lips: 1.12, mouth: 1.02, eyeGap: 1.0, eyeSize: 0.94, lid: 0.55, squint: [0.12, 0.12], browH: 0.15, browThick: 0.8, forehead: 0.55, cheek: 0.65, ears: 1.08, old: 0.35 },
    hair: { colour: 0x2e241c, grey: 0.12, temple: 0.35, volume: 0.6, curl: 0.45, part: 0.35, burn: 0.05 },
    eyes: 0x4a5058, pinceNez: true,
    basis: 'По фотографии в альбоме «Kandinsky 1901–1913»: длинное бритое лицо, пенсне, тёмные волнистые волосы. К 1919 году прибавили шесть лет.',
    sources: [{ kind: 'photo', text: 'Фотография с подписью художника; Kandinsky, 1901–1913. Berlin: Der Sturm, 1913, фронтиспис', url: 'https://archive.org/details/kandinsky190119102kand/page/n8/mode/1up', grade: 'V' }],
  },
  {
    id: 'ternovets', name: 'Б. Н. Терновец', born: 1884, seen: 1919, died: 1941, height: 1.73, stout: 0.35,
    /* a round full clean-shaven face, a high open forehead, a short broad nose, full lips, dark eyes; the hair smooth, receding, brushed back from the side */
    face: { wide: 1.06, long: 1.0, jaw: 1.03, chin: -0.05, full: 0.45, jowl: 0.1, noseLen: 0.96, hook: -0.2, noseW: 1.18, bulb: 0.4, lips: 1.15, mouth: 0.95, eyeGap: 1.02, eyeSize: 1.02, lid: 0.35, browH: 0.05, browThick: 0.85, forehead: 0.95, cheek: 0.3, ears: 1.08, old: 0.12 },
    hair: { colour: 0x3a2c22, grey: 0, bald: 0.3, temple: 0.5, volume: 0.12, part: 0.6, burn: 0.05 },
    eyes: 0x3a2c22,
    basis: 'По фотографии на фронтисписе книги его писем: круглое бритое лицо, высокий лоб, гладко зачёсанные волосы. Снимок поздний, лет убавили.',
    sources: [{ kind: 'photo', text: 'Фронтиспис: Б. Н. Терновец. Письма. Дневники. Статьи. М.: Советский художник, 1977', url: 'https://archive.org/details/1977_20220804/page/n2/mode/1up', grade: 'V' }],
  },
  /* S-6: the first night of «The Cherry Orchard», 17 (30) January 1904; the players as they stand in their parts, made up */
  {
    id: 'chekhov', name: 'А. П. Чехов', born: 1860, seen: 1904, died: 1904, height: 1.85, stout: 0,
    /* a long worn face, hollow at the temples and the cheeks, tired eyes behind a pince-nez, one brow a little higher; the hair thrown up off the brow, a moustache and a small pointed beard going grey */
    face: { wide: 0.97, long: 1.06, jaw: 0.96, chin: 0.05, full: 0, noseLen: 1.06, hook: 0.08, noseW: 1.05, bulb: 0.3, lips: 1.0, mouth: 0.98, eyeGap: 1.0, eyeSize: 0.96, lid: 0.45, squint: [0.12, 0.16], browH: 0.1, browAsym: 0.4, browSlant: 0.35, browThick: 0.95, forehead: 0.55, cheek: 0.55, ears: 1.05, old: 0.45 },
    hair: { colour: 0x4a382a, grey: 0.22, temple: 0.4, volume: 0.55, part: 0.3, burn: 0.15 },
    beard: { len: 0.035, thick: 0.7, span: 0.45, point: 0.6 }, moustache: { k: 0.95, thick: 1.0, droop: 0.25 },
    eyes: 0x5a4c3c, skin: 0xd9c4ad, pinceNez: true,
    basis: 'По фотографиям последних лет: худое усталое лицо, пенсне, волосы назад, усы и маленькая бородка. Бледность — по словам Станиславского и Качалова; рост наш.',
    sources: [
      { kind: 'photo', text: 'А. П. Чехов за столом, с подписью; Памяти А. П. Чехова. М.: Общество любителей российской словесности, 1906, фронтиспис', url: 'https://archive.org/details/pamjatiapchehova80/page/n13/mode/1up', grade: 'V' },
      { kind: 'words', text: '«мертвенно-бледный и худой»: К. С. Станиславский; «изредка покашливая в платок»: В. И. Качалов. А. П. Чехов в воспоминаниях современников. М., 1986, с. 412, 423', url: 'https://archive.org/details/1986_20221007', grade: 'V' },
    ],
  },
  {
    id: 'knipper', name: 'О. Л. Книппер', born: 1868, seen: 1904, died: 1959, height: 1.66, stout: 0.35,
    /* an open full face with a strong chin, dark brows, a straight nose; thick dark hair dressed high */
    face: { wide: 1.02, long: 1.0, jaw: 1.0, chin: 0.2, full: 0.35, noseLen: 1.04, hook: 0.05, noseW: 1.02, bulb: 0.2, lips: 1.08, mouth: 1.05, eyeGap: 1.02, eyeSize: 1.02, lid: 0.4, browH: 0.05, browThick: 1.0, forehead: 0.35, cheek: 0.35, old: 0.12 },
    hair: { colour: 0x2a201a, volume: 0.6, ears: 0.3 }, eyes: 0x3a2e24,
    basis: 'По фотографии в роли Раневской: полное открытое лицо, тёмные волосы высоко убраны.',
    sources: [{ kind: 'photo', text: `О. Л. Книппер — Раневская; ${MHAT}, с. 166`, url: mhat(201), grade: 'V' }],
  },
  {
    id: 'lilina', name: 'М. П. Лилина', born: 1866, seen: 1904, died: 1943, height: 1.57, stout: 0.15,
    /* a small girlish round face, a short nose, large eyes; dark hair, soft over the ears */
    face: { wide: 1.02, long: 0.96, jaw: 0.94, chin: 0, full: 0.3, noseLen: 0.92, hook: -0.25, noseW: 0.95, bulb: 0.25, lips: 1.05, mouth: 0.95, eyeGap: 1.03, eyeSize: 1.1, lid: 0.15, browH: 0.3, browThick: 0.8, forehead: 0.3, cheek: 0.3, old: 0.05 },
    hair: { colour: 0x33261e, volume: 0.45, ears: 0.5 }, eyes: 0x4a3c30,
    basis: 'По фотографии в роли Ани: виден профиль, маленькая, тёмные волосы. Черты в фас наши.',
    sources: [{ kind: 'photo', text: `М. П. Лилина — Аня, К. С. Станиславский — Гаев; ${MHAT}, с. 168`, url: mhat(203), grade: 'V' }],
  },
  {
    id: 'kachalov', name: 'В. И. Качалов', born: 1875, seen: 1904, died: 1948, height: 1.85, stout: 0.05,
    /* the eternal student: a long clean-shaven good-humoured face, a wide laughing mouth, spectacles; thin fair hair laid across the brow */
    face: { wide: 0.99, long: 1.06, jaw: 1.02, chin: 0.25, full: 0.1, noseLen: 1.1, hook: 0, noseW: 1.05, bulb: 0.25, lips: 1.0, mouth: 1.16, eyeGap: 1.0, eyeSize: 0.92, lid: 0.3, squint: [0.15, 0.15], browH: 0.15, browThick: 0.8, forehead: 0.6, cheek: 0.4, ears: 1.05, old: 0.05 },
    hair: { colour: 0x7a6242, temple: 0.45, volume: 0.2, part: 0.5, burn: 0.1 },
    eyes: 0x6a7680, pinceNez: true,
    basis: 'По фотографии в роли Трофимова: длинное бритое лицо, широкая улыбка, очки, жидкие волосы набок.',
    sources: [{ kind: 'photo', text: `В. И. Качалов — Трофимов; ${MHAT}, с. 169`, url: mhat(204), grade: 'V' }],
  },
  {
    id: 'leonidov', name: 'Л. М. Леонидов', born: 1873, seen: 1904, died: 1941, height: 1.8, stout: 0.45,
    /* a broad heavy face, eyes that look from under the brows, a tuft of dark hair, a full dark beard cut round */
    face: { wide: 1.07, long: 1.02, jaw: 1.08, chin: 0.1, full: 0.35, noseLen: 1.02, hook: 0.1, noseW: 1.18, bulb: 0.35, lips: 1.05, mouth: 1.02, eyeGap: 1.02, eyeSize: 0.98, lid: 0.35, browH: -0.35, browSlant: -0.4, browThick: 1.3, forehead: 0.5, cheek: 0.4, old: 0.15 },
    hair: { colour: 0x2c211a, temple: 0.3, volume: 0.75, curl: 0.3, burn: 0.25 },
    beard: { len: 0.03, thick: 0.95, span: 0.8 }, moustache: { k: 0.95, thick: 1.1 }, eyes: 0x33281f,
    basis: 'По фотографии в роли Лопахина: широкое лицо, взгляд исподлобья, тёмная борода.',
    sources: [{ kind: 'photo', text: `Л. М. Леонидов — Лопахин; ${MHAT}, с. 170`, url: mhat(205), grade: 'V' }],
  },
  {
    id: 'gribunin', name: 'В. Ф. Грибунин', born: 1873, seen: 1904, died: 1933, height: 1.79, stout: 0.95,
    /* made up as a stout old squire: a long white beard over the whole breast, puffy eyes, smooth white hair */
    face: { wide: 1.1, long: 1.0, jaw: 1.1, chin: 0, full: 0.8, jowl: 0.4, noseLen: 1.0, noseW: 1.2, bulb: 0.55, lips: 1.0, mouth: 1.0, eyeGap: 1.0, eyeSize: 0.86, lid: 0.55, squint: [0.2, 0.2], browH: 0.1, browThick: 1.2, forehead: 0.6, cheek: 0.3, old: 0.7 },
    hair: { colour: 0xcfcabc, grey: 0.9, temple: 0.4, volume: 0.25, burn: 0.4 },
    beard: { len: 0.24, thick: 1.4, span: 1, spread: 0.35 }, moustache: { k: 1.1, thick: 1.3, droop: 0.4 }, eyes: 0x5a5048,
    basis: 'По фотографии в роли Симеонова-Пищика, в гриме: тучный старик, борода во всю грудь. Самому актёру тридцать лет.',
    sources: [{ kind: 'photo', text: `В. Ф. Грибунин — Симеонов-Пищик; ${MHAT}, с. 171`, url: mhat(206), grade: 'V' }],
  },
  {
    id: 'moskvin', name: 'И. М. Москвин', born: 1874, seen: 1904, died: 1946, height: 1.67, stout: 0.2,
    /* the unlucky clerk: a round astonished face, brows flown up, a small waxed moustache, a tuft of hair standing up */
    face: { wide: 1.05, long: 0.97, jaw: 1.0, chin: -0.1, full: 0.35, noseLen: 0.96, hook: -0.2, noseW: 1.2, bulb: 0.5, lips: 1.05, mouth: 0.9, eyeGap: 1.04, eyeSize: 1.12, lid: 0.05, browH: 0.8, browSlant: 0.6, browThick: 0.9, forehead: 0.4, cheek: 0.3, ears: 1.15, old: 0.05 },
    hair: { colour: 0x4a3626, volume: 0.8, curl: 0.4, part: -0.4, burn: 0.15 },
    moustache: { k: 0.7, thick: 0.6, droop: -0.35 }, eyes: 0x5a5446,
    basis: 'По фотографии в роли Епиходова, в гриме: удивлённое круглое лицо, вздёрнутые брови, усики, хохол.',
    sources: [{ kind: 'photo', text: `И. М. Москвин — Епиходов; ${MHAT}, с. 172`, url: mhat(207), grade: 'V' }],
  },
  {
    id: 'artem', name: 'А. Р. Артём', born: 1842, seen: 1904, died: 1914, height: 1.58, stout: 0.4,
    /* a small bent old man: white hair, long white whiskers, a clean chin, heavy brows over sunken eyes */
    face: { wide: 1.05, long: 0.98, jaw: 1.02, chin: -0.1, full: 0.35, jowl: 0.6, noseLen: 1.02, hook: 0.15, noseW: 1.22, bulb: 0.55, lips: 0.85, mouth: 1.0, eyeGap: 0.98, eyeSize: 0.84, lid: 0.7, browH: -0.2, browThick: 1.4, forehead: 0.5, cheek: 0.2, ears: 1.2, old: 1 },
    hair: { colour: 0xe6e2d8, grey: 1, bald: 0.35, temple: 0.4, volume: 0.35, burn: 1, burnW: 0.7, nape: 0.3 },
    eyes: 0x6a655a,
    basis: 'По фотографии в роли Фирса: седая голова, длинные белые бакенбарды, бритый подбородок.',
    sources: [{ kind: 'photo', text: `А. Р. Артём — Фирс; ${MHAT}, с. 173`, url: mhat(208), grade: 'V' }],
  },
  {
    id: 'aleksandrov', name: 'Н. Г. Александров', born: 1870, seen: 1904, died: 1930, height: 1.72, stout: 0.1,
    /* the insolent young footman: a clean-shaven face held back, a sharp nose, sleek hair */
    face: { wide: 1.0, long: 1.0, jaw: 1.0, chin: 0.2, full: 0.15, noseLen: 1.08, hook: 0.1, noseW: 0.98, bulb: 0.15, lips: 1.1, mouth: 1.02, eyeGap: 0.98, eyeSize: 0.92, lid: 0.55, browH: 0.35, browThick: 0.85, forehead: 0.3, cheek: 0.35, old: 0 },
    hair: { colour: 0x33271f, volume: 0.05, part: 0.4, burn: 0.2 }, eyes: 0x4a4238,
    basis: 'По фотографии в роли Яши: бритое лицо, гладкие волосы, голова откинута. На снимке он в кепи и против света, черты отчасти наши.',
    sources: [{ kind: 'photo', text: `Н. Г. Александров — Яша; ${MHAT}, с. 174`, url: mhat(209), grade: 'V' }],
  },
  {
    id: 'nemirovich', name: 'Вл. И. Немирович-Данченко', born: 1858, seen: 1904, died: 1943, height: 1.68, stout: 0.5,
    /* a square calm face with a high bare forehead, straight brows, a trimmed broad beard and a full moustache */
    face: { wide: 1.06, long: 1.02, jaw: 1.08, chin: 0.05, full: 0.35, noseLen: 1.0, hook: 0, noseW: 1.05, bulb: 0.25, lips: 0.95, mouth: 1.0, eyeGap: 1.0, eyeSize: 0.94, lid: 0.45, browH: -0.1, browThick: 1.1, forehead: 0.95, cheek: 0.25, old: 0.3 },
    hair: { colour: 0x33281f, grey: 0.12, bald: 0.4, temple: 0.55, volume: 0.15, burn: 0.3 },
    beard: { len: 0.06, thick: 1.15, span: 0.9, spread: 0.2 }, moustache: { k: 1.05, thick: 1.25 }, eyes: 0x3e342a,
    basis: 'По фотографии в американской книге Станиславского: высокий лоб, прямые брови, подстриженная борода. Снимок поздний, седины убавили.',
    sources: [{ kind: 'photo', text: 'Vladimir Ivanovich Nemirovich-Danchenko; вклейка: K. Stanislavsky. My Life in Art. Boston, 1924', url: 'https://archive.org/details/mylifeinart00stanrich/page/n330/mode/1up', grade: 'V' }],
  },
  {
    id: 'bulgakov', name: 'М. А. Булгаков', born: 1891, seen: 1922, died: 1940, height: 1.77, stout: 0.05,
    /* a long clean-shaven face with high cheekbones and a firm chin, a straight nose a little turned up at its end, thin wide lips, light narrow eyes under straight brows;
       fair hair parted on the side and brushed back, a strand falling over the brow */
    face: { wide: 0.98, long: 1.07, jaw: 1.03, chin: 0.25, full: 0.0, noseLen: 1.04, hook: -0.2, noseW: 1.02, bulb: 0.3, lips: 0.85, mouth: 1.08, eyeGap: 1.0, eyeSize: 0.98, lid: 0.35, browH: 0.05, browThick: 0.75, forehead: 0.55, cheek: 0.7 },
    hair: { colour: 0x6e5a42, grey: 0, volume: 0.42, part: 0.62, temple: 0.25, burn: 0.08 },
    eyes: 0x6a86a0,
    basis: 'По фотографиям 1926 и 1928 годов: длинное бритое лицо, высокие скулы, светлые глаза, русые волосы на боковой пробор. К 1922 году убавили четыре года.',
    sources: [{ kind: 'photo', text: 'М. А. Булгаков. 1926, Москва // Собрание сочинений в 5 т. Т. 1. М.: Художественная литература, 1989, фронтиспис', grade: 'V' }, { kind: 'photo', text: 'М. А. Булгаков. 1928, Москва // там же, т. 2, 1989, альбом', grade: 'V' }],
  },
];


/** H-8: heroes of books: their looks as the author gives them, not from life. Kept apart from the list above, which is of people who lived. */
export const HEROES: readonly Likeness[] = [
  {
    id: 'rasp-chinovnik', name: 'Мармеладов, герой романа', born: 1813, seen: 1866, height: 1.7, stout: 0.62,
    /* past fifty, of middle height, thickset; grizzled, a great bald patch; a face swollen with drink, puffy lids, eyes like slits */
    face: { wide: 1.07, long: 0.99, full: 0.8, jowl: 0.65, chin2: 0.45, jaw: 1.02, noseW: 1.18, bulb: 0.55, lips: 0.95, eyeSize: 0.8, lid: 0.7, squint: [0.3, 0.3], browH: 0.15, browThick: 0.8, forehead: 0.6, cheek: 0.1 },
    hair: { colour: 0x6a5f52, grey: 0.45, crown: 0.92, burn: 0.3, burnW: 0.2, volume: 0.3 },
    eyes: 0x5a4a38, skin: 0xc49c74,
    basis: 'По описанию в романе (ч. I, гл. II): за пятьдесят, среднего роста, плотный, с проседью и большой лысиной, лицо отёкшее и желтоватое, веки припухли; выбрит «по-чиновничьи», но давно (щетину фигура не передаёт).',
    sources: [{ kind: 'words', text: 'Ф. М. Достоевский. Преступление и наказание. Ч. I, гл. II: внешность Мармеладова в глазах Раскольникова. Это слова романа, а не свидетельство о живом человеке', grade: 'V' }],
  },
];
const BY_ID = new Map([...LIKENESSES, ...HEROES].flatMap((l) => [l.id, ...(l.aliases ?? [])].map((id) => [id, l] as const)));
/** The person whose figure this is, if any: a figure stands for a person when its id is the person's
 *  or one of the record's aliases. */
export const likenessOf = (id: string): Likeness | undefined => BY_ID.get(id);
/** A person's age in a year: the scene's, or the year the record shows the person in. */
export const ageOf = (l: Likeness, year = l.seen): number => year - l.born;
