import { label, routes, speedup, entry, turnTime, pullOut } from './cargo';
import { type State, flightTime, approaching, wide, steering, shipTime, returnTimeLeft, gardenToss, riseDuration, dropLimit, windowStart } from './journey';
import { swing, toss, returnTime } from './path';
import { course } from './course';

export function words(u:State){
  const {stage,age,turn,velocity:id}=u;
  if(stage==='aim'){
    if(u.held)return '';
    if(u.high)return id===6?'На этот раз слабее.':'Попробуй ещё раз.';
    if(u.retry)return 'Не долетело. Чуть сильнее?';
    const last=u.trail[turn-1];
    if(last&&(turn===1||turn===2)){
      const a=toss(turn-1,...last);
      if(a.range>(turn===1?14:30))return turn===1?'За оградой! Сможешь ещё раз?':'За полем! Повтори такой бросок.';
    }
    return ['','А за ограду?','А за поле?','Теперь у тебя сказочная сила.','Поймаешь сзади?'][turn];
  }
  if(stage==='cast'){
    if(id<0)return '';
    const time=age-swing-riseDuration(u);
    if(time<0)return u.high?'':time< -14?'Поднимем яблоко выше облаков.':time> -4?'Дальше — вдоль Земли. Воздух здесь убран.':'';
    const span=course(u.speed).length;
    if(time>=span&&id!==5)return id===4?'Коснулось Земли.':'Улетает всё дальше.';
    if(time>span*.23&&time<span*.53)return id===5?'Падает… и всё время мимо.':id===6?'Хватит ли притяжения, чтобы вернуть его?':'Под яблоком Земля закругляется.';
    return '';
  }
  if(stage==='miss'){
    if(id===6)return 'Улетело. Попробуй слабее.';
    if(u.previousSpeed>0&&u.previousSpeed<u.speed)return 'Уже дальше! Ещё сильнее.';
    return u.speed>7.78?'Чуть-чуть не хватило. Брось ещё раз.':'Не долетело. Попробуй сильнее.';
  }
  if(stage==='turn')return 'Оглянись. Оно летит сзади!';
  if(stage==='catch')return age<windowStart||age>returnTime||u.armed?'':'Поймай!';
  if(stage==='lost')return 'Проскочило! Нажми, чтобы повторить.';
  if(stage==='caught')return 'То самое яблоко!';
  if(stage==='station')return age<4?'Возьмём его на станцию.':age<10?'МКС тоже падает мимо Земли.':'';
  if(stage==='cabin')return u.retry?'Улетает. Как оставить его рядом?':'Как оставить яблоко рядом с ладонью?';
  if(stage==='drift')return u.drift>dropLimit?'':age<1.2?'':age<4.7?'Ты и яблоко падаете вместе.':'На МКС даже слабый толчок отправит инструмент в полёт.';
  if(stage==='cargo')return 'Верни грузовик на Землю. Куда потянешь корабль?';
  if(stage==='burn'){
    const d=u.direction!,t=shipTime(u),track=routes[d];
    if(t<.5)return label[d]+'.';
    if(returnTimeLeft(u)<-1.56&&d!=='back')return 'Потяни корабль в другую сторону.';
    if(d==='down')return t<3.6?'Путь пошёл ниже.':t<track.length?'Уже поднимается!':'Выше прежнего круга. Попробуешь иначе?';
    if(d==='ahead')return t<track.length?'Толчок вперёд поднимает дальнюю часть пути.':'Ушёл выше. Попробуешь иначе?';
    return t<track.length?'Торможение опускает дальнюю часть пути.':'Вошёл в атмосферу. Так сходят с орбиты — тормозят.';
  }
  if(stage==='night')return age>6.6?'И она.':age>2.45&&age<6.15?'На орбите яблоко и станция падают мимо Земли.':'';
  return 'И она.';
}
export function place(u:State){
  const {stage,age,velocity,high}=u;
  if(stage==='burn'||stage==='night'&&age<1.59){
    const h=stage==='night'?entry:Math.round(routes[u.direction!].height(shipTime(u)));
    if(stage==='night'||returnTimeLeft(u)<-.6)return ['Наши дни · модель',stage==='night'||u.direction==='back'?'120 км над Землёй':'Внутри МКС'];
    if(age<u.delay-.05)return ['Время сжато · модель','У станции'];
    return ['Время × '+speedup[u.direction!]+' · модель',h+' км над Землёй'];
  }
  if(stage==='cargo')return ['Наши дни · модель','Внутри МКС'];
  if(stage==='night'||stage==='end')return [stage==='end'?'Ночь · 1666 · Конец':'Ночь · 1666','Вулсторп'];
  if(stage==='station'||stage==='cabin'||stage==='drift')return ['Наши дни · модель',approaching(u)?'У станции':'Внутри МКС'];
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
  const time=id>=0&&f&&stage!=='aim'?'Начальная скорость '+number(f.speed,4)+' км/с. Ускорение времени ×'+number(f.duration/f.length,2)+'.':'Скорость зависит от замаха.';
  if(night)return {
    lines:['Луна над яблоней.','Земля тянет её к себе.','Луна успевает уйти в сторону.','Коснись Луны, чтобы рассмотреть её.'],
    why:'Луна падает мимо Земли. Расстояние считают от центра Земли. Большая полуось орбиты — 384 400 км. Один оборот относительно звёзд занимает около 27,32 суток. Диск Луны здесь примерно в девять раз крупнее, чем на настоящем небе. Вечер, ночь и фаза — реконструкция.',
    href:'https://ssd.jpl.nasa.gov/sats/elem/',source:'JPL · Planetary Satellite Mean Elements, Moon'};
  if(steering(u)||stage==='night'&&!night)return {
    lines:stage==='cargo'?['За окном грузовой корабль.','Он летит вправо по кругу.','Потяни корабль и отпусти.','Меняется только направление толчка.']:stage==='night'||returnTimeLeft(u)<-.46?
      (u.direction==='back'?['Светлая черта у края Земли — след входа.','Толчок замедлил корабль.','В «Повторить» можно проверить другой выбор.']:
      ['Корабль остался на орбите.','Вернулись к началу опыта.','Потяни в другую сторону.']):
      age<u.delay-.12?
      [age<u.delay-pullOut+turnTime?'Корабль разворачивается.':'Корабль получил толчок.','Вспышка направлена против толчка.',u.lastBurn&&u.lastBurn!==u.direction?'Голубая дуга покажет последний завершённый полёт.':'Сейчас увидишь путь со стороны.']:
      ['Огонёк — твой грузовик.','Пунктир — прежний круг.','Золотом отмечен новый путь.',u.lastBurn&&u.lastBurn!==u.direction?'Голубая дуга — последний завершённый полёт.':'Высота показана крупнее.','Попробуй другую стрелку.'],
    why:'Реконструкция. Старт с высоты 400 км, скорость 7,673 км/с. Земля тянет здесь с силой около 89 % от той, что у поверхности. Каждый толчок добавляет 99,06 м/с в выбранном направлении. Из плана полёта «Аполлона-9» взяли только величину изменения скорости (325 футов в секунду). В нашем опыте толчок мгновенный. Поворот и время вспышки показаны сжато. На дуге время ускорено для каждого направления по-своему. Смотри множитель вверху. На схеме высоты растянуты вчетверо. Останавливаем расчёт у условной границы входа в атмосферу, на высоте 120 км. Дальше действует и воздух.',
    href:'https://www.nasa.gov/wp-content/uploads/2026/01/as09-pao.pdf#page=991',source:'NASA · Apollo 9 Mission Commentary, 649/1, с. 991 и 995'};
  if(station)return {
    lines:approaching(u)?['Впереди станция.','По бокам — солнечные батареи.','Потяни вбок и рассмотри их.']:
      stage!=='drift'?['Ты внутри станции.','У окна поручень и экран пульта.','За окном плывёт Земля.','Попробуй оставить яблоко рядом.']:
      u.drift<=dropLimit?[age<.8?'Пальцы разжимаются.':'Ты отпустил яблоко.','Оно остаётся у руки.','Вы падаете вместе.','Нажми, чтобы взять его снова.']:
      ['Ты толкнул яблоко.',age<2.45?'Оно уходит от ладони.':'Рука ловит его снова.','Попробуй отпустить без толчка.'],
    why:'Здесь другой опыт. Переносим яблоко на высоту МКС и даём ему скорость станции. На высоте 400 км притяжение составляет около 89 % земного у поверхности. В кабине есть воздух. На несколько секунд пренебрегаем его движением. Кабина, экран пульта и вид из окна — реконструкция. Показываем полёт по меридиану, а настоящая орбита наклонена к экватору на 51,6°. Движение за окном ускорено в 12 раз.',
    href:'https://www.nasa.gov/wp-content/uploads/2017/09/np-2015-05-022-jsc-iss-guide-2015-update-111015-508c.pdf#page=35',source:'NASA · Reference Guide to the ISS, с. 21, 35, 78'};
  if(orbit)return {
    lines:flight&&f&&id!==5&&flightTime(u)>=f.length?
      [id===4?'Яблоко коснулось Земли.':'Яблоко уже не вернётся.','Ты возвращаешься на высоту старта.',id===4?'Попробуй чуть сильнее.':'Попробуй слабее.']:wide(u)>.5?
      ['Огонёк — яблоко.','Золотая дуга — пройденный путь.',...(u.previousSpeed>0?['Голубая дуга — прошлый бросок.']:[]),'Пробел вернёт тебя к яблоку.']:
      stage==='miss'&&age<1.6?['Ты на высоте старта.',id===6?'Яблоко улетело.':'Яблоко упало.','Снова потяни и отпусти.']:
      stage==='catch'&&age>returnTime?['Яблоко пролетело мимо.','Ещё можно его поймать.','Передвинь время чуть назад.']:
      stage==='aim'||stage==='miss'?['Яблоко снова в руке.','Ты на высоте старта.',id===6?'Попробуй слабее.':'Брось сильнее.']:when?['Внизу сад и поля.','Поднимемся выше облаков.','Проследи, как загибается горизонт.']:stage==='turn'||stage==='catch'||stage==='caught'||stage==='lost'?
      ['Это место старта.','Яблоко облетело Землю.',stage==='turn'?'Проведи вбок или нажми пробел.':stage==='caught'?'Ты его поймал!':stage==='lost'?'Нажми, чтобы снова поймать.':'На подлёте нажми на яблоко или пробел.']:
      ['Внизу Земля.','Ты летишь рядом с яблоком.','Потяни вбок, чтобы оглядеться.','Держи пробел, чтобы следить за дугой.'],
    why:'Подъём из сада за 18 секунд — выдумка. Дальше бросаем горизонтально со 100 км. В модели притягивает только Земля. Воздух и вращение Земли исключили. Для видимости низких орбит на общем плане прибавляем к высоте до 480 км. С высоты 100 км дуга показана в 4,1 раза выше. Вблизи высоту не растягиваем. Ниже 14 км камера остаётся над яблоком. Яблоко вблизи показано отдельно, вдали оно отмечено огоньком. Поймать его рукой можно только в нашей сказке. '+time+' От 11,10 км/с здесь можно улететь без возврата.',
    href:'https://www.physicsclassroom.com/class/circles/Lesson-4/Mathematics-of-Satellite-Motion',source:'The Physics Classroom · Mathematics of Satellite Motion'};
  return {
    lines:stage==='cast'&&age>=swing?(age<swing+gardenToss(u).time*gardenToss(u).slow?
      ['Яблоко в полёте.','Земля тянет его вниз.','Посмотри, куда ляжет дуга.']:
      ['Яблоко коснулось земли.','След в воздухе покажет дальность.','Попробуй другой замах.']):['В руке спелое яблоко.','За деревом изгородь.',u.turn&&u.trail.length?'Дуга помнит прошлый бросок.':'За оградой поле.','Потяни к себе и отпусти.'],
    why:'Сад и вечер 1666 года — реконструкция. Точный год неизвестен. По рассказу Ньютона, он задумался, глядя на падающее яблоко. Удар по голове в рассказе не упомянут. Бросок с горы Ньютон описал позже. Текст опубликован посмертно в 1728 году. Первый полёт замедлен в 2,65 раза, следующие в 2,15. После качения можно бросить сильнее.',
    other:'https://www.newtonproject.ox.ac.uk/view/texts/normalized/OTHE00001',otherLabel:'Уильям Стьюкли · Воспоминания о Ньютоне, л. 15r',
    href:'https://archive.org/details/b30538567/page/n35/mode/2up',source:'Исаак Ньютон · A Treatise of the System of the World, 1728, с. 6'};
}
