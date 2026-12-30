import { density, format, trials } from './evidence';
import { lines, melting, skin } from './physics';

export type View = 'desk'|'eye'|'article'|'balance'|'palm'|'pen';
export interface Question {
  view: View;
  ask: string;
  common: string;
  answer: () => number;
  explain: string;
  grade: number;
  source: string;
  unit: string;
}
const round=(x:number)=>Math.round(x*10)/10;
const shells=[2,8,18,3];
const outer=()=>shells[shells.length-1];
const fraction=(ga:number,o:number)=>round(100*2*ga/(2*ga+3*o));
const mass=()=>fraction(70,16);
export const preciseMass=fraction(69.723,15.999);
export const withTables='По таблице RSC с массами 69,723 и 15,999 получается 74,4 %.';

const table='RSC · Gallium, Fact box';
const trial=trials[0];

export const questions:Record<string, Question>={
  light:{view:'desk',ask:'У лампы виден непрерывный спектр. Во сколько раз длина волны 600 нм больше 400 нм?',
    common:'Сколько раз по 400 помещается в 600?',answer:()=>600/400,
    explain:'Отношение длин волн равно 600 / 400.',grade:9,source:'OpenStax · Chemistry 2e, § 6.1',unit:'раза'},
  doublet:{view:'eye',ask:'Две жёлтые линии натрия лежат у 589,0 и 589,6 нм. Каков промежуток в нм до десятых?',
    common:'Вычтите меньшую длину волны из большей.',answer:()=>round(lines.sodium[1][0]-lines.sodium[0][0]),
    explain:'Две близкие линии при широкой щели выглядят как одна.',grade:9,source:'NIST · Strong Lines of Sodium, Na I',unit:'нм'},
  oxide:{view:'article',ask:'В Э₂O₃ у кислорода степень окисления −2. Чему равна степень окисления Э?',
    common:'Три атома O дают вместе −6. На долю двух Э остаётся +6.',answer:()=>-3*(-2)/2,
    explain:'Сумма степеней окисления в оксиде равна нулю.',grade:8,source:'Менделеев · т. 81, с. 969–972. ФИПИ, ОГЭ 2026, химия № 4',unit:''},
  balance:{view:'balance',ask:`В воздухе ${trial.air} мг, в воде ${format(trial.submerged,2)} мг. Вода — 1 г/см³. Плотность образца до десятых?`,
    common:'Разделите показание в воздухе на разность двух показаний.',answer:()=>round(density(trial.air,trial.submerged)),
    explain:'Разность равна массе вытесненной воды. Показания реконструированы.',grade:7,source:'OpenStax · University Physics I, § 14.4, рис. 14.23',unit:'г/см³'},
  hand:{view:'palm',ask:'Кожа при 33 °C теплее точки плавления галлия (29,8 °C). На сколько градусов?',
    common:'Сравните температуру кожи с температурой плавления.',answer:()=>round(skin-melting),
    explain:'Тепло идёт к более холодному телу. Температура кожи в опыте условна.',grade:8,source:table,unit:'°C'},
  mass:{view:'pen',ask:'Сколько процентов массы Ga₂O₃ приходится на галлий? До десятых. Aᵣ(Ga) ≈ 70, Aᵣ(O) ≈ 16.',
    common:'В числителе два атома Ga, в знаменателе вся формульная единица. Умножьте на 100.',
    answer:mass,explain:'Доля галлия равна 140 / 188. В процентах это 74,5 % после округления.',
    grade:8,source:'OpenStax · Chemistry 2e, § 3.2. ФИПИ, ОГЭ 2026, химия № 18',unit:'%'},
  period:{view:'pen',ask:'В каком периоде находится галлий?',common:'Посчитайте занятые электронные слои.',
    answer:()=>shells.length,explain:'У атома галлия занят четвёртый слой.',grade:8,source:table,unit:''},
  group:{view:'pen',ask:'В какой группе находится галлий по нумерации от 1 до 18?',common:'Галлий под Al, сразу после Zn из группы 12.',
    answer:()=>10+outer(),explain:'Галлий — p-элемент. На внешнем слое у него три электрона, группа 13.',grade:8,source:table,unit:''},
  outer:{view:'pen',ask:'Сколько электронов на внешнем слое нейтрального атома Ga?',common:'Сложите электроны на 4s и 4p.',
    answer:outer,explain:'Два электрона на 4s и один на 4p.',grade:8,source:table,unit:''},
};
export const exercises=['mass','period','group','outer'];
export function correct(question:Question,raw:string){
  const value=raw.trim().replace(',','.').replace(question.unit==='%'?/\s*%$/:/^$/,'');
  return /^[+-]?\d+(\.\d+)?$/.test(value) && (Math.abs(Number(value)-question.answer())<1e-7 ||
    (question===questions.mass && Number(value)===preciseMass));
}
export const chemical=(raw:string)=>raw.trim().replaceAll('₂','2').replaceAll('₃','3')==='Ga2O3';
