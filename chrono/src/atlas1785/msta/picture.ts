import {type C,grad,line,patch} from './canvas'
import {chart,label} from './chart'
import {gate} from './gate'
import {wharf} from './wharf'
import {river,guide} from './river'
import {names,type State,waiting} from './journey'
import {life} from './notes'
import {fade} from './pilot'

export const advance=(s:State)=>s.stage===2?'Развернуть карту':s.stage===3&&s.route===2?'Взять кувшин':s.stage===4&&s.found?'К затвору':s.stage===5&&s.wave>=.93?'Вести барку':s.stage===7?'Провести ещё раз':''
export function message(s:State){
 const {age,stage,p,route,seen,found}=s
 switch(stage){
   case 1:return age<5?'Вы — лоцман. Потяните весло вбок.':age<10?'Хлеб везём с Волги в Петербург.':age<15?'При том же падении короче путь — круче уклон.':p.z<78?'На крутом участке вода бежит быстрее.':'Вышли на тихую воду.'
   case 2:return 'Откуда на порогах столько воды?'
   case 3:return ['С Волги к Волочку. Вверх по какой реке?','Волга несёт нас к Каспию. Как попасть к Волочку?','Вверх по Тверце, дальше каналом в Цну.','Мста за Волочком. Как до него добраться?'][route]
   case 4:return found?'Это водораздел. Капли расходятся к разным морям.':seen===3?'Коснитесь гребня между ручьями.':seen?'Найдите склон, откуда вода уйдёт к другому морю.':'Вылейте воду на любой склон.'
   case 5:return s.wave>=.93?'Из озера Мстино дадут воду на пороги Мсты.':s.lift>.75?'Вода идёт вниз. Поднимается ли барка?':s.lift>.05?'Тяните выше. Смотрите на барку.':'На мели. Поднимите щит.'
   case 6:return waiting(s)?'Какой рукав выберете для хлеба?':p.z>237?(p.fork>0?'2 м за 200 м. Вдвое круче! Борт зачерпнул воду.':p.wet?'Спуск положе. У камней можно зачерпнуть воду.':'Те же 2 м за 400 м. Хлеб сухой!'):p.splash>.36&&p.wet?'Борт зачерпнул воду!':p.z>211?(p.fork<0?'Пологий рукав. Держитесь левее камня.':'Крутой рукав. Держитесь правее камня.'):p.z>92?'Впереди ещё один порог.':'Между камнями. Сберегите хлеб.'
   default:return age>10?life:age>5?'Вместо обратного пути барки часто продавали на разборку.':p.wet?'Хлеб доставлен. Подмокло мешков — '+p.wet+'.':'Хлеб доставлен сухим!'
 }
}
function panel(c:C,x:number,y:number,w:number,h:number){
 c.fillStyle='#172b29ed';c.strokeStyle='#e6c987';c.lineWidth=1.5
 c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,8);c.fill();c.stroke()
}
export function picture(){
 const draw=river()
 return (c:C,s:State,spare:number,auto:boolean)=>{
   const {stage,p,age}=s
   if(stage<=2||stage===6||stage===3&&age<1.3)draw(c,p,spare)
   if(stage===3||stage===4){
     c.save()
     if(stage===3){const f=fade(age/1.3);c.globalAlpha=f;c.translate(0,110*(1-f))}
     chart(c,s);c.restore()
   }
   if(stage===5)gate(c,s.lift,s.wave,age)
   if(stage===7)wharf(c,p.wet/9,age)
   c.save()
   c.fillStyle=grad(c,0,126,'#112120e2','#101e19a4','#1d281500');c.fillRect(0,0,1280,126)
   c.fillStyle=grad(c,stage===7?486:570,stage===7?234:150,'#0c171700','#101916c2','#0c1717e0');c.fillRect(0,stage===7?486:570,1280,234)
   c.shadowColor='#19160e';c.shadowBlur=5;c.fillStyle='#fff7e0'
   c.font='21px Manrope,sans-serif';c.textAlign='left';c.fillText(names[stage],30,37)
   c.font='17px Manrope,sans-serif';c.fillStyle='#f8db9f';c.fillText(stage===7?'Лето 1785':'Июнь 1785',30,64)
   c.save();c.font='600 36px "Cormorant Garamond",Georgia'
   const msg=message(s),size=Math.min(36,36*861/c.measureText(msg).width)
   label(c,msg,640,51,size,'#fff8e6');c.restore()
   if(auto&&stage!==7)label(c,'Автопоказ',1176,45,24,'#f9de9f')
   if(stage===1&&!s.moved)guide(c,p.t)
   if(stage===5&&!s.moved){
     const y=383-14*Math.sin(age*3)
     line(c,'#ffedb5',5,640,441,640,y)
     patch(c,'#ffedb5',640,y-18,625,y+7,640,y,655,y+7)
   }
   if(waiting(s))for(const sign of [-1,1]){
     const x=640+sign*271
     panel(c,x,343,440,106)
     label(c,sign===-1?'Левый рукав':'Правый рукав',x,334,28,'#f6d493')
     label(c,'Спуск на 2 м за '+(sign===-1?'400':'200')+' м',x,372,32,'#fff6dd')
   }
   if(stage===7)label(c,'Река течёт туда, куда падает земля. Кто это понял, накормил город.',640,560,32,'#fff1cd')
   const next=advance(s)
   if(next){
     panel(c,640,641,360,62)
     label(c,next+'    →',640,650,31,'#ffedbf')
   }
   c.restore()
 }
}
