// Node 24. Uses the same topic numbers, content and classroom answer order as the app.
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { variants } from '../../src/istoria/shuffle.ts';
import { world } from '../../src/istoria/data/world.ts';
import { peter } from '../../src/istoria/data/peter.ts';
import { empire } from '../../src/istoria/data/empire.ts';
import { finale } from '../../src/istoria/data/finale.ts';
import { seminar } from '../../src/istoria/data/seminar.ts';
import { worldExtra } from '../../src/istoria/data/worldExtra.ts';
import { russiaExtra } from '../../src/istoria/data/russiaExtra.ts';
import { pairs } from '../../src/istoria/time/years.ts';
const out=process.argv[2];
if(!out)throw Error('Укажи папку для раздаточного материала');
mkdirSync(out,{recursive:true});
const plan=JSON.parse(readFileSync(new URL('../../src/istoria/data/plan.json',import.meta.url)));
const cases=[...world,...peter,...empire,...finale].sort((a,b)=>a.n-b.n).map(s=>({...s,plan:plan[s.n-1],order:variants(s)}));
if(cases.length!==102||cases.some((s,i)=>s.n!==i+1||s.plan.n!==s.n))throw Error('Нарушен порядок уроков');
writeFileSync(resolve(out,'materials.json'),JSON.stringify({cases,pairs,seminar}));
const table=['# История, 8 класс · навигатор по урокам','',
 'Нумерация и третья колонка следуют поурочному плану Минпросвещения России, «История. 5–9 классы», 2025, с. 163–166. В каждом сюжете три действия с разбором. Дополнительные занятия перечислены в мастерской. Страница печатной тетради совпадает с номером урока. Для перехода в отдельном файле введите номер в поиске по урокам.','',
 '| № | С. ФРП | Тема | Сюжет | Действие | Связь |','|---:|---:|---|---|---|---|',
 ...cases.map(s=>'| '+[s.n,s.plan.page,s.plan.title,s.title,{sequence:'Порядок',match:'Пары',find:'Свидетельство'}[s.mode],s.link||'—'].join(' | ')+' |'),'',
 '## Углублённые задания','',
 ...Object.entries(seminar).map(([n,v])=>'- Урок '+n+'. '+v.title),'',
 '## Дополнительные подписи к выставке','',
 ...[...worldExtra,...russiaExtra].sort((a,b)=>a.n-b.n).map(t=>'- Урок '+t.n+'. '+t.title+' · '+t.at),'',
 'Ещё четыре задания посвящены Йорктауну и Парижу (17), Священному союзу (24), открытию университета (89) и скорости доставки известий (95).','',
 '## В одно время','',
 ...pairs.map(p=>'- '+p.date+' год. '+p.world.title+' (урок '+p.world.lesson+'). '+p.russia.title+' (урок '+p.russia.lesson+').'), ''];
writeFileSync(resolve(out,'coverage.md'),table.join('\n'));
