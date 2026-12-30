// E-4. Physical time in seconds since lift-off. Pages and assumptions in
// briefs/gagarin-zhizn/istochniki.md. No WebGL, audio or presentation time here.
export const epoch = 9*3600 + 6*60 + 59.7;
export const ms = (h:number,m:number,s=0) => Math.round((3600*h+60*m+s-epoch)*100)/100;
export const g0 = 9.80665;
export const mu = 398600.435507, radius = 6371;
const rad = Math.PI/180, spin = 2*Math.PI/86164.09, inclination = 64+57/60;
const omega = spin*Math.cos(inclination*rad); // component normal to the track
export const low = 181, high = 327;
const a = radius+(low+high)/2, e = (high-low)/(2*a);
export const visViva = (h:number) => Math.sqrt(mu*(2/(radius+h)-1/a));
export const B = 119.45, fairing = 150, ignition = 311.74, core = 312.74,
  cutoff = 674.68, release = ms(9,18,28), brake = ms(10,25,4.2), eject = ms(10,42);
export const events:[number,string,string][] = [
  [ms(6,50),'У ракеты','Пилле, Historique 06h50'],
  [ms(7,10),'Проверка связи','113/439'],[ms(7,29),'Доклад о приборах','113/440'],
  [ms(7,44),'Готовятся закрыть люк','113/441'],[ms(7,50),'Две кнопки связи','113/441'],
  [ms(7,58),'Сняли крышку','113/442 · 127/476'],[ms(8,25),'Герметичность проверена','113/444'],
  [ms(8,41),'Пульс 64, дыхание 24','113/445'],[ms(8,45),'Гермоперчатки','113/445'],
  [ms(8,55),'Гермошлем','113/445'],[ms(9,6),'Кабель-мачта','113/446'],
  [0,'Подъём','Пилле §1 · 308/728 (09:06:59)'],[70,'Изменение вибрации','113/446 · 127/477'],
  [B,'Боковые блоки · программа','109/431'],[fairing,'Обтекатель · по докладу','127/477 · 113/447 (09:10)'],
  [211,'Рост перегрузки','127/478'],[304.74,'Наддув · программа','109/431'],
  [305.74,'Предварительная · программа','109/431'],[ignition,'Запуск ГДУ · программа','109/431'],
  [core,'Главная для ЦДУ · программа','109/431 · 113/447'],
  [ms(9,18,7),'Установка глобуса','113/440'],[cutoff,'Выключение ГДУ · программа','109/431'],
  [684.68,'Отделение · программа','109/431'],[687.1,'Невесомость по справке','227/582'],
  [release,'Отделение · отчёт','308/728'],[ms(9,21),'Температура 20 °C','113/449'],
  [ms(9,48),'В тени','113/449'],[ms(10,9,15),'Выход из тени','113/453'],
  [brake,'Наддув ТДУ','308/728,730'],[brake+2.2,'Пуск ТДУ','308/730'],
  [brake+3.7,'Выход на режим','308/730'],[brake+42.2,'Падение давления','308/730'],
  [brake+44,'Отсечка по времени','308/728,730 · 127/481 (40 с по секундомеру)'],
  [ms(10,35),'Разделение по пилоту','127/481'],[ms(10,36),'Разделение по отчёту','308/728'],
  [eject,'Катапультирование на ~7 км, основной купол через несколько секунд','227/585 · 127/482–483'],
  [5801,'Катапультирование · программа','109/431'],[ms(10,48),'Посадка шара','308/728'],
  [ms(10,53),'Посадка пилота по отчёту','308/728'],[ms(10,55),'Посадка пилота по акту','163/108 · 227/586'],
];
export function clock(t:number) {
  const d=Math.round((epoch+t)*10);
  return [36000,600,10].map((n,i)=>String(Math.floor(d/n)%(i?60:24)).padStart(2,'0')).join(':')+','+d%10;
}

// Spherical, planar boundary value model. Three fitted parameters for three
// boundary conditions. This is NOT a transcription of pitch programme 20.
const shape=1.91757311, top=25.94490982, effective=.96155819;
function engine(t:number,h:number) {
  if(t<0||t>=cutoff)return {force:0,g:t<0?1:0,pitch:t<0?90:null};
  const p=Math.exp(-h/7.8);
  const mass=t<core?
    291619 - 4*40712*Math.min(1,t/B) - 93764*t/core - (t>=B?14840:0) - (t>=fairing?582:0)
    :12511-17.36*(t-ignition);
  const force=(t<B?4*970*(1-p*(1-256/313)):0)+(t<core?912*(1-p*(1-248/315)):0)
    +(t>=ignition?54.52:0);
  const pitch=t<core?90*(1-t/core)**shape:top*(t-core)/(cutoff-core);
  return {force,g:force*1000*(t<core?effective:1)/mass/g0,pitch};
}
type State = {t:number,h:number,u:number,w:number,arc:number};
function integrate(){
  let r=radius,arc=0,u=0,w=0;
  const grid:State[]=[{t:0,h:0,u,w,arc}];
  for(const end of [15,70,B,fairing,211,ignition,core,530,cutoff,release]){
    const start=grid.at(-1)!.t, n=Math.ceil((end-start)*10),dt=(end-start)/n;
    for(let j=0;j<n;j++){
      const {g,pitch}=engine(start+dt*(j+.5),r-radius), angle=(pitch??0)*rad;
      const dw=g*g0/1000*Math.sin(angle) - mu/r**2 + (u+omega*r)**2/r;
      const du=g*g0/1000*Math.cos(angle) - w*(u/r+2*omega);
      r+=dt*(w+dt*.5*dw);
      arc+=(u+dt*.5*du)*dt/r;
      w+=dt*dw; u+=dt*du;
      grid.push({t:j+1===n?end:start+dt*(j+1),h:r-radius,u,w,arc});
    }
  }
  return grid;
}
const grid=integrate();
function point(arc:number) {
  const lat0=46*rad,bearing=(34+37/60+59.2/3600)*rad;
  const lat=Math.asin(Math.sin(lat0)*Math.cos(arc)+Math.cos(lat0)*Math.sin(arc)*Math.cos(bearing));
  const lng=63+Math.atan2(Math.sin(bearing)*Math.sin(arc)*Math.cos(lat0),Math.cos(arc)-Math.sin(lat0)*Math.sin(lat))/rad;
  return {lat:lat/rad,lng};
}
const insertion=point(grid.at(-1)!.arc);
function coast(t:number) {
  const dt=t-release,i=inclination*rad,mean=dt*Math.sqrt(mu/a**3);
  let E=mean;
  for(let j=0;j<5;j++)E=mean+e*Math.sin(E);
  const u0=Math.asin(Math.sin(insertion.lat*rad)/Math.sin(i));
  const u=u0+Math.atan2(Math.sqrt(1-e*e)*Math.sin(E),Math.cos(E)-e);
  const lon=(x:number)=>Math.atan2(Math.cos(i)*Math.sin(x),Math.cos(x));
  const lng=((insertion.lng+(lon(u)-lon(u0)-dt*spin)/rad+540)%360)-180;
  const h=a*(1-e*Math.cos(E))-radius;
  const vertical=Math.sqrt(mu*a)*e*Math.sin(E)/(radius+h);
  const tangential=Math.sqrt(mu*a*(1-e*e))/(radius+h)-omega*(radius+h);
  return {lat:Math.asin(Math.sin(i)*Math.sin(u))/rad,lng,h,speed:Math.hypot(vertical,tangential)};
}
function position(t:number) {
  if(t>=release)return coast(t);
  let l=0,r=grid.length-1;
  while(r-l>1){const mid=(l+r)>>1;if(grid[mid].t<=t)l=mid;else r=mid;}
  const a=grid[l],b=grid[r],f=(Math.max(0,t)-a.t)/(b.t-a.t);
  const at=(key:keyof State)=>a[key]+f*(b[key]-a[key]);
  return {...point(at('arc')),h:at('h'),speed:Math.hypot(at('u'),at('w'))};
}
// Temperature inside, not skin temperature. Interpolate only between two reports.
export function cabinTemp(t:number){
  const start=ms(7,29),end=ms(9,21);
  return t<start?null:t>end?(t<=ms(10,23)?20:null):19+(t-start)/(end-start);
}
export function flight(t:number) {
  if(t>brake)throw new RangeError('За пределами модели свободного полёта');
  const p=position(t),dyn=engine(t,p.h);
  const stage=t<0?'На опоре':t<B?'I · Б, В, Г, Д и А':t<ignition?'II · А':t<core?'А и Е':t<cutoff?'III · Е':t<release?'До отделения':'Свободный полёт';
  return {t,...p,...dyn,stage,temp:cabinTemp(t),dip:Math.acos(radius/(radius+p.h))};
}
export type Sample=ReturnType<typeof flight>;
