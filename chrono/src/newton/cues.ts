import { label, routes, rate, entry } from './cargo';
import { type State, steering, shipTime, gardenToss, riseDuration, dropLimit, windowStart } from './journey';
import { swing, returnTime } from './path';
import { course } from './course';

export function words(u:State){
  const {stage,age,turn,velocity:id}=u;
  if(stage==='aim'){
    if(u.held)return '';
    if(u.high)return id===6?'На этот раз слабее.':'Попробуй ещё раз.';
    if(u.retry)return 'Не долетело. Чуть сильнее?';
    return ['','А за ограду?','А за поле?','Теперь у тебя сказочная сила.','Поймаешь сзади?'][turn];
  }
  if(stage==='cast'){
    if(id<0)return '';
    const time=age-swing-riseDuration(u);
    if(time<0)return time< -14?'Поднимем яблоко выше облаков.':time> -4?'Дальше — вдоль Земли. Воздух здесь убран.':'';
    const span=course(u.speed).length;
    if(time>span*.23&&time<span*.53)return id===5?'Падает… и всё время мимо.':id===6?'Хватит ли притяжения, чтобы вернуть его?':'Под яблоком Земля закругляется.';
    return '';
  }
  if(stage==='miss')return id===6?'Улетело. Попробуй слабее.':'Чуть-чуть не хватило. Брось ещё раз.';
  if(stage==='turn')return 'Оглянись. Оно летит сзади!';
  if(stage==='catch')return age<windowStart||age>returnTime||u.armed?'':'Поймай!';
  if(stage==='lost')return 'Проскочило! Нажми, чтобы поймать снова.';
  if(stage==='caught')return 'То самое яблоко!';
  if(stage==='station')return age<4?'Возьмём его на станцию.':age<10?'МКС тоже падает мимо Земли.':'';
  if(stage==='cabin')return u.retry?'Улетает. Как оставить его рядом?':'Как оставить яблоко рядом с ладонью?';
  if(stage==='drift')return u.drift>dropLimit?'':age<1.2?'':age<4.7?'Ты и яблоко падаете вместе.':'На МКС даже слабый толчок отправит инструмент в полёт.';
  if(stage==='cargo')return 'Верни грузовик на Землю. Куда его толкнуть?';
  if(stage==='burn'){
    const d=u.direction!,t=shipTime(u),track=routes[d];
    if(t<.5)return label[d]+'.';
    if(d==='down')return t<3.6?'Путь пошёл ниже.':t<6.95?'Уже поднимается!':'Снова выше станции. Попробуешь иначе?';
    if(d==='ahead')return t<track.length?'Стал быстрее.':'Ушёл выше. Попробуешь иначе?';
    return t<track.length?'Грузовик замедлился.':'Вошёл в атмосферу. Так сходят с орбиты — тормозят.';
  }
  if(stage==='night')return age>5.4?'И она.':'';
  return 'И она.';
}
export function place(u:State){
  const {stage,age,velocity,high}=u;
  if(stage==='burn'||stage==='night'&&age<1.59){
    const h=stage==='night'?entry:Math.round(routes[u.direction!].height(shipTime(u)));
    return ['Время × '+rate+' · модель',h+' км над Землёй'];
  }
  if(stage==='cargo')return ['Наши дни · модель','Внутри МКС'];
  if(stage==='night'||stage==='end')return ['Ночь · 1666','Вулсторп'];
  if(stage==='station'||stage==='cabin'||stage==='drift')return ['Наши дни · модель',stage==='station'?'У станции':'Внутри МКС'];
  if(velocity>=0&&stage==='cast'&&age>swing+1&&age<swing+riseDuration(u))return ['Вечер · модель','Над Вулсторпом'];
  if(high||velocity>=0&&stage!=='aim'&&age>=swing+riseDuration(u)||stage==='miss'||stage==='turn'||stage==='catch'||stage==='lost'||stage==='caught')
    return ['Опыт Ньютона · модель',stage==='turn'||stage==='catch'||stage==='caught'?'На обратном пути':'Над Землёй'];
  return ['Вечер · 1666','Вулсторп'];
}

export function lesson(u:State){
  const {stage,age,velocity:id,high}=u;
  const station=stage==='station'||stage==='cabin'||stage==='drift'||stage==='night'&&age<1.59;
  const night=stage==='night'&&age>=1.59||stage==='end';
  const flight=stage==='cast'&&id>=0;
  const number=(n:number,d=1)=>n.toLocaleString('ru-RU',{maximumFractionDigits:d});
  const orbit=flight||high||['miss','turn','catch','lost','caught'].includes(stage);
  const f=id>=0?course(u.speed):null;
  const when=flight&&age<swing+riseDuration(u)&&!high;
  const time=id>=0&&f?(stage==='aim'||stage==='miss'?'В прошлом броске было ':'Здесь ')+number(f.speed,4)+' км/с. Время полёта ускорено в '+number(f.duration/f.length,2)+' раза.':'Скорость зависит от замаха.';
  if(night)return {
    lines:['Луна над яблоней.','Земля тянет её к себе.','Луна успевает уйти в сторону.','Коснись Луны, чтобы рассмотреть её.'],
    why:'Луна падает мимо Земли. Расстояние считают от центра Земли. Большая полуось орбиты — 384 400 км. Один оборот относительно звёзд занимает около 27,32 суток. Для наглядности мы увеличили диск в 9 раз. Вечер и фаза — реконструкция.',
    href:'https://ssd.jpl.nasa.gov/sats/elem/',source:'JPL · Planetary Satellite Mean Elements, Moon'};
  if(steering(u)||stage==='night'&&!night)return {
    lines:stage==='cargo'?['За окном грузовой корабль.','Он летит вправо по кругу.','Толкни его или выбери стрелку.','Все три толчка равны по силе.']:
      ['Огонёк — твой грузовик.','Пунктир — прежний круг.','Золотом отмечен новый путь.',u.lastBurn?'Голубым отмечена прошлая попытка.':'Высота показана крупнее.',stage==='night'?'Разверни «Повторить», чтобы вернуть корабль.':'Попробуй другую стрелку.'],
    why:'Реконструкция. Старт с высоты 400 км, скорость 7,673 км/с. Земля тянет здесь с силой около 89 % от той, что у поверхности. Каждый толчок меняет скорость на 99,06 м/с. У «Аполлона-9» взяли только величину изменения скорости (325 футов в секунду). В нашем опыте толчок мгновенный. Время ускорено в 400 раз. На схеме высоты растянуты вчетверо. Останавливаем расчёт у условной границы входа в атмосферу, на высоте 120 км. Дальше действует и воздух.',
    href:'https://www.nasa.gov/wp-content/uploads/2026/01/as09-pao.pdf#page=991',source:'NASA · Apollo 9 Mission Commentary, 649/1, с. 991 и 995'};
  if(station)return {
    lines:stage==='station'?['Впереди станция.','По бокам — солнечные батареи.','Потяни вбок и рассмотри их.','Дальше попробуешь сам.']:
      ['За окном плывёт Земля.','Ты внутри станции.','Попробуй оставить яблоко рядом.'],
    why:'Здесь другой опыт. Переносим яблоко на высоту МКС и даём ему скорость станции. На высоте 400 км притяжение составляет около 89 % земного у поверхности. В кабине есть воздух. На несколько секунд пренебрегаем его движением. Окно и вид под ним условные. Показываем полёт по меридиану, а настоящая орбита наклонена к экватору на 51,6°. Движение за окном ускорено в 12 раз.',
    href:'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/',source:'NASA · What Is Microgravity? · Why Do Objects Float in Orbit?'};
  if(orbit)return {
    lines:stage==='aim'||stage==='miss'&&age>=1.6?['Яблоко снова в руке.','Ты на высоте старта.',id===6?'Попробуй слабее.':'Брось сильнее.']:when?['Внизу сад и поля.','Яблоко поднимается над облаками.','Проследи, как загибается горизонт.']:stage==='turn'||stage==='catch'||stage==='caught'||stage==='lost'?
      ['Это место старта.','Яблоко сделало круг.',stage==='turn'?'Проведи вбок или нажми пробел.':stage==='caught'?'Ты его поймал!':stage==='lost'?'Нажми, чтобы снова поймать.':'На подлёте нажми на яблоко или пробел.']:
      ['Внизу Земля.','Ты летишь рядом с яблоком.','Потяни вбок, чтобы оглядеться.','Пробел меняет вид.'],
    why:'Подъём из сада за 18 секунд — выдумка. Дальше бросаем горизонтально со 100 км. В модели притягивает только Земля. Воздух и вращение Земли исключили. Для видимости низких орбит на общем плане прибавляем к высоте до 480 км. С высоты 100 км дуга показана в 4,1 раза выше. Вблизи масштаб высот 1 к 1. Яблоко вблизи показано отдельно, вдали оно отмечено огоньком. Ловля на скорости около 8 км/с сказочная. '+time+' От 11,10 км/с здесь можно улететь без возврата.',
    href:'https://www.physicsclassroom.com/class/circles/Lesson-4/Mathematics-of-Satellite-Motion',source:'The Physics Classroom · Mathematics of Satellite Motion'};
  return {
    lines:stage==='cast'&&age>=swing?(age<swing+gardenToss(u).time*gardenToss(u).slow?
      ['Яблоко в полёте.','Земля тянет его вниз.','Посмотри, куда ляжет дуга.']:
      ['Яблоко коснулось земли.','След в воздухе покажет дальность.','Попробуй другой замах.']):['В руке спелое яблоко.','За деревом изгородь.',u.turn&&u.trail.length?'Дуга помнит прошлый бросок.':'За оградой поле.','Потяни к себе и отпусти.'],
    why:'Сад — реконструкция. По рассказу Ньютона, он задумался, глядя на падающее яблоко. Удар по голове в рассказе не упомянут. Бросок с горы Ньютон описал позже. Текст опубликован посмертно в 1728 году. Первый полёт замедлен в 2,65 раза, следующие в 2,15. После качения можно бросить сильнее.',
    href:'https://archive.org/details/b30538567/page/n35/mode/2up',source:'Исаак Ньютон · A Treatise of the System of the World, 1728, с. 6'};
}
