// Extract the on-screen lines, including the page attribution, without
// creating a second transcript for a later change to get out of sync.
import {readFileSync,writeFileSync} from 'node:fs';
const raw=['route','revolution'].map(name=>readFileSync('src/gagarin-zhizn/'+name+'.ts','utf8')).join('\n');
const lines=[...raw.matchAll(/\[([.0-9a-z]+),([.0-9a-z]+),(\d+),'([^']+)','([^']+)'\]/g)];
const roles=new Map([
  ['Кедр','Ю. А. Гагарин · борт'],
  ['Каманин','Н. П. Каманин · Заря 1'],
  ['Титарев','Г. И. Титарев · Заря 2, Колпашево'],
  ['Карпенко','М. Ф. Карпенко · Заря 3, Елизово'],
  ['Кадушкин','М. П. Кадушкин · Весна, Хабаровск'],
  ['Быков','Ю. С. Быков · Заря 1'],
  ['Королёв','С. П. Королёв · Заря 1'],
  ['Селезнёв','Б. В. Селезнёв · Заря 2, Колпашево'],
]);
const stamp=x=>{
  const s=x==='contact'?137:+x;
  return String(Math.floor(s/60)).padStart(2,'0')+':'+(s%60).toFixed(1).padStart(4,'0').replace('.',',');
};
const chunks=['# Лист записи · «Кресло», «Старт» и «Виток»',
  'Только выбранные дословные фрагменты [№ 113](https://docs.historyrussia.org/ru/nodes/481443), кн. 1, с. 438–453. На полях указано время показа, не длина будущего дубля. На переходе 02:17 ждём нажатия. Проверить по изображению полосы перед студийной записью. Несколько фрагментов внутри фраз начинаются с маленькой буквы. Позывные, страницы и редакторские ремарки вслух не читаются. Паузы и провалы не дописывать.'];
for(const [id,name] of roles){
  chunks.push('## '+name);
  const table=['| Путь | Страница | Текст |','|---|---|---|'];
  for(const [,a,b,n,role,quote] of lines)if(role===id)table.push('| '+stamp(a)+'–'+stamp(b)+' | '+n+' | '+quote+' |');
  chunks.push(table.join('\n'));
}
if(lines.some(l=>!roles.has(l[4])))throw Error('Unknown role');
console.log(lines.length,'cues');
writeFileSync('briefs/gagarin-zhizn/repliki.md',chunks.join('\n\n')+'\n');
