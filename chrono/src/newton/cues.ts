import { type State, gardenToss, riseDuration, dropLimit, castDuration, windowStart } from './journey';
import { legSeconds, swing, returnTime } from './path';
import { flights } from './orbit';

export function words(u:State){
  const {stage,age,turn,velocity:id,power}=u;
  if(stage==='aim'){
    if(u.held)return turn>=3&&power>1.33?'Так яблоко улетит навсегда.':'';
    if(u.high&&id===6)return 'На этот раз слабее.';
    if(u.retry)return 'Не долетело. Чуть сильнее?';
    return ['','А за ограду?','А за поле?','Теперь у тебя сказочная сила.','Ещё чуть сильнее. Поймаешь сзади?'][turn];
  }
  if(stage==='cast'){
    if(id<0)return '';
    const time=age-swing-riseDuration(u);
    if(time<0)return time< -14?'Поднимем яблоко выше облаков.':time> -4?'Дальше — вдоль Земли. Воздух здесь убран.':'';
    if(time<3.2&&u.high)return 'Воздух здесь убран.';
    if(time>legSeconds[id]*.27&&time<legSeconds[id]*.57)return id===5?'Падает… и всё время мимо.':id===6?'Хватит ли притяжения, чтобы вернуть его?':'Под яблоком Земля закругляется.';
    return '';
  }
  if(stage==='miss')return id===6?'Улетело. Попробуй слабее.':id<4?'Не долетело. Потяни дальше.':'Чуть-чуть не хватило. Брось ещё раз.';
  if(stage==='catch')return age<windowStart?'Оглянись. Оно летит сзади!':age>returnTime+.6?'':u.armed?'':'Поймай!';
  if(stage==='lost')return 'Проскочило! Нажми, чтобы поймать снова.';
  if(stage==='caught')return 'То самое яблоко!';
  if(stage==='station')return age<4?'Возьмём его на станцию.':age<10?'МКС тоже падает мимо Земли.':'';
  if(stage==='cabin')return u.retry?'Улетает. Как оставить его рядом?':'Как оставить яблоко рядом с ладонью?';
  if(stage==='drift')return u.drift>dropLimit?'':age<1.2?'':age<4.7?'Ты и яблоко падаете вместе.':'На МКС даже слабый толчок отправит инструмент в полёт.';
  if(stage==='night')return age>5.4?'И она.':'';
  return 'И она.';
}
export function place(u:State){
  const {stage,age,velocity,high}=u;
  if(stage==='night'&&age<1.59)return ['Наши дни · модель','Внутри МКС'];
  if(stage==='night'||stage==='end')return ['Ночь · 1666','Вулсторп'];
  if(stage==='station'||stage==='cabin'||stage==='drift')return ['Наши дни · модель',stage==='station'?'У станции':'Внутри МКС'];
  if(velocity>=0&&stage==='cast'&&age>swing+1&&age<swing+riseDuration(u))return ['Вечер · модель','Над Вулсторпом'];
  if(high||velocity>=0&&stage!=='aim'&&age>=swing+riseDuration(u)||stage==='miss'||stage==='catch'||stage==='lost'||stage==='caught')
    return ['Опыт Ньютона · модель',stage==='catch'||stage==='caught'?'На обратном пути':'Над Землёй'];
  return ['Вечер · 1666','Вулсторп'];
}

export function lesson(u:State){
  const {stage,age,velocity:id,high}=u;
  const station=stage==='station'||stage==='cabin'||stage==='drift'||stage==='night'&&age<1.59;
  const night=stage==='night'&&age>=1.59||stage==='end';
  const flight=stage==='cast'&&id>=0;
  const number=(n:number,d=1)=>n.toLocaleString('ru-RU',{maximumFractionDigits:d});
  const orbit=flight||high||['miss','catch','lost','caught'].includes(stage);
  const f=flights[id];
  const when=flight&&age<castDuration(u)-legSeconds[id]&&!high;
  const time=id>=0&&f?(stage==='aim'||stage==='miss'?'В прошлом броске было ':'Здесь ')+number(f.speed,2)+' км/с. Время полёта ускорено в '+number(f.duration/legSeconds[id],2)+' раза.':'Скорость зависит от замаха.';
  if(night)return {
    lines:['Луна над яблоней.','Земля тянет её к себе.','Луна успевает уйти в сторону.','Коснись Луны, чтобы рассмотреть её.'],
    why:'Луна падает мимо Земли. Расстояние считают от центра Земли. Большая полуось орбиты — 384 400 км. Один оборот относительно звёзд занимает около 27,32 суток. Для наглядности мы увеличили диск в 6 раз. Вечер и фаза — реконструкция.',
    href:'https://ssd.jpl.nasa.gov/sats/elem/',source:'JPL · Planetary Satellite Mean Elements, Moon'};
  if(station)return {
    lines:stage==='station'?['Впереди станция.','По бокам — солнечные батареи.','Потяни вбок и рассмотри их.','Дальше попробуешь сам.']:
      ['За окном плывёт Земля.','Ты внутри станции.','Попробуй оставить яблоко рядом.'],
    why:'Здесь другой опыт. Переносим яблоко на высоту МКС и даём ему скорость станции. На высоте 400 км притяжение составляет около 89 % земного у поверхности. В кабине есть воздух. На несколько секунд пренебрегаем его движением. Окно и вид под ним условные. Показываем полёт по меридиану, а настоящая орбита наклонена к экватору на 51,6°. Движение за окном ускорено в 12 раз.',
    href:'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/',source:'NASA · What Is Microgravity? · Why Do Objects Float in Orbit?'};
  if(orbit)return {
    lines:stage==='aim'||stage==='miss'&&age>=1.6?['Яблоко снова в руке.','Ты на высоте старта.',id===6?'Попробуй слабее.':'Брось сильнее.']:when?['Внизу сад и поля.','Яблоко поднимается над облаками.','Проследи, как загибается горизонт.']:stage==='catch'||stage==='caught'||stage==='lost'?
      ['Это место старта.','Яблоко сделало круг.',stage==='caught'?'Ты его поймал!':stage==='lost'?'Нажми, чтобы снова поймать.':'На подлёте нажми на яблоко или пробел.']:
      ['Внизу Земля.','Золотая дуга — путь яблока.','Заметь, где кончается дуга.'],
    why:'Подъём из сада за 18 секунд — выдумка. Дальше бросаем горизонтально со 100 км. Воздух и вращение Земли исключили. На общем плане высота дуги над Землёй увеличена в 6 раз. На близком плане и для улетающего яблока масштаб 1 к 1. Яблоко вблизи показано отдельно, вдали оно отмечено огоньком. Ловля на скорости около 8 км/с сказочная. '+time+' От 11,10 км/с здесь можно улететь без возврата. Для этого потяни длиннее трети экрана.',
    href:'https://www.physicsclassroom.com/class/circles/Lesson-4/Mathematics-of-Satellite-Motion',source:'The Physics Classroom · Mathematics of Satellite Motion'};
  return {
    lines:stage==='cast'&&age>=swing?(age<swing+gardenToss(u).time*gardenToss(u).slow?
      ['Яблоко в полёте.','Земля тянет его вниз.','Посмотри, куда ляжет дуга.']:
      ['Яблоко коснулось земли.','След в воздухе покажет дальность.','Попробуй другой замах.']):['В руке спелое яблоко.','За деревом изгородь.',u.turn&&u.trail.length?'Дуга помнит прошлый бросок.':'За оградой поле.','Потяни к себе и отпусти.'],
    why:'Сад — реконструкция. По рассказу Ньютона, он задумался, глядя на падающее яблоко. Удар по голове в рассказе не упомянут. Бросок с горы Ньютон описал позже. Текст опубликован посмертно в 1728 году. Первый полёт замедлен в 2,65 раза, следующие в 2,15. После качения можно бросить сильнее.',
    href:'https://archive.org/details/b30538567/page/n35/mode/2up',source:'Исаак Ньютон · A Treatise of the System of the World, 1728, с. 6'};
}
