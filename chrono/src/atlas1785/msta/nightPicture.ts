import {type C,grad,patch,line} from './canvas'
import {label} from './chart'
import {nightChart} from './nightChart'
import {nightGate} from './nightGate'
import {nightPort} from './nightPort'
import {guide} from './river'
import {names,type Night,sailing,comparing} from './nightJourney'
import {mapMessage} from './nightMap'
import {grades,split} from './flow'
import {bend} from './bend'
import {plan,logline} from './profile'
import {fade} from './pilot'

export function advance(s:Night){
 if(s.planning)return s.marks.length===grades[s.p.leg].length?'Вести барку':''
 return s.stage===2?'Развернуть карту':s.stage===3&&s.route===2?'Взять кувшин':s.stage===4&&s.found?'К затвору':s.stage===5&&s.wave>=.88?'К порогам':s.stage===8?'Провести ещё раз':''
}
export function message(s:Night){
 const {age,stage,p,seen,found,marks}=s
 if(s.planning)return stage===6?marks.length<3?'Где понесёт? Поставь три метки на профиле.':'Проверь свой прогноз на воде.':marks.length<2?'Другой участок. Твои две метки?':'Теперь проведи барку.'
 if(sailing(s)){
   if(p.strike>0){
     const where=p.struckSide===0?'Носом':p.struckSide>0?'Левым бортом':'Правым бортом'
     return where+' о камень!'+(p.wet<9?' Мешок намок.':'')
   }
   if(p.ground&&p.pole>0)return 'На мели. Команда упёрлась шестами.'
   if(p.pole>0&&!p.splash)return 'От камня отталкиваемся шестами.'
   if(stage===1)return age<5?'Ты лоцман. Потяни весло.':''
   if(p.rough&&p.z<split(p)+9)return p.wet<9?'На коротком скате залило два мешка.':'На коротком скате захлестнуло борт.'
   if(stage===7&&comparing(p))return p.z<split(p)+38?'У берега мельче. Дно сильнее тормозит воду.':'Уклон виден на профиле. А камни и мели?'
   if(comparing(p))return p.z<split(p)+34?'В обоих рукавах вода падает на 22 см.':'Короткий скат вдвое круче. Там вода быстрее.'
   if(p.z>split(p)+12)return (p.rough?'Короткий скат. ':'Длинный скат. ')+'Сухих мешков — '+(9-p.wet)+'.'
   if(stage===6&&p.z>split(p)-50&&p.z<split(p)-26)return 'Впереди два рукава. Выбирай веслом.'
   return stage===6&&age<5?'Веди барку. Следи за своими метками.':''
 }
 if(stage===2)return 'Почему здесь бежит, а там стоит?'
 if(stage===3)return mapMessage(s)
 if(stage===4)return found?'Это водораздел. Капли расходятся к разным морям.':seen===3?s.tracing.length?'Продли черту вдоль гребня вверх или вниз.':'Проведи пальцем по гребню между ручьями.':seen?'Найди склон, с которого вода уйдёт в другое море.':'Вылей воду на любой склон.'
 if(stage===5)return s.wave>=.88?'Всплыли! Вода пойдёт из Мстина на пороги.':s.target>.89?'Смотри на барку. Часы здесь сжаты в секунды.':s.target>.04&&age>3?'Воды мало. Подними щит выше.':'На мели. Подними щит за кольцо.'
 return age<3.55?(p.wet===9?'Ты у пристани. Весь хлеб намок.':'Ты довёз хлеб до Петербурга.'):age<7.25?'Обратно барку не повели. Её продали на разборку.':'Перед сплавом с берега ищут мели и камни.'
}
// A caption leaves the sheet before the next one is printed. Rewinding
// must not bring text from a later decision back onto the screen.
function ink(){
 let active='',old='',view='',at=-1,time=-1
 return (c:C,s:Night,word:string,paint:(v:string)=>void)=>{
   const page=s.stage+(s.planning?'p':'')
   if(view!==page||s.time<time||s.time-time>.32){
     old='';active=word;view=page;at=-1
   }else if(active!==word){
     old=active;active=word;at=s.time
   }
   time=s.time
   const t=time-at,erasing=!!old&&t<.17
   const text=erasing?old:active
   if(!text)return
   c.save()
   c.globalAlpha*=erasing?1-fade(t/.17):fade((t-(old?.17:0))/.22)
   paint(text);c.restore()
 }
}
export function picture(){
 const flat=new URLSearchParams(location.search).has('paper')
 const draw=bend(flat),caption=ink(),button=ink(),tally=ink()
 return (c:C,s:Night,spare:number,auto:boolean)=>{
   const {stage,p,age}=s
   if(stage<=2||stage===6||stage===7)draw(c,p,spare,stage===2?fade(age/.78):0)
   if(stage===3||stage===4)nightChart(c,s)
   if(stage===5){
     nightGate(c,s.lift,s.wave,age,s.front)
     c.save();c.translate(0,Math.sin(age*1.4)*3)
     c.fillStyle=grad(c,665,68,'#d39553','#a56939','#57341e','#3d291b')
     c.beginPath();c.moveTo(0,659);c.quadraticCurveTo(670,715,1280,660)
     c.lineTo(1280,730);c.lineTo(0,730);c.fill()
     for(const h of [0,3,12,13,23,37,45]){
       c.beginPath();c.moveTo(0,659+h);c.quadraticCurveTo(670,715+h,1280,660+h)
       c.strokeStyle=h===0?'#f0ce8c':h%2?'#3d2316':'#f8cf8b92';c.lineWidth=h===0?4:2;c.stroke()
     }
     c.restore()
   }
   if(stage===8)nightPort(c,9-p.wet,age)
   c.save()
   if(s.planning)plan(c,s)

   c.fillStyle=grad(c,0,120,'#112120e2','#101e198a','#1d281500');c.fillRect(0,0,1280,120)
   c.fillStyle=grad(c,stage===8?466:570,stage===8?254:150,'#0c171700','#1019166a','#0c1717c0');c.fillRect(0,stage===8?466:570,1280,254)
   if(!s.planning&&(stage===6||stage===7)){
     c.save();c.translate(56,120);c.scale(.85,.85)
     logline(c,p,s.marks,0,0,287);c.restore()
   }
   if(stage>2)c.globalAlpha*=fade((age-(stage===3?.97:.81))/.32)
   c.shadowColor='#19160e';c.shadowBlur=5;c.fillStyle='#fff7e0'
   c.font='21px Manrope,sans-serif';c.textAlign='left';c.fillText(names[stage],30,37)
   c.font='17px Manrope,sans-serif';c.fillStyle='#f8db9f';c.fillText(stage===8?'Лето 1785':'Июнь 1785',30,64)
   caption(c,s,message(s),msg=>{
     c.save();c.font='600 38px "Cormorant Garamond",Georgia'
     label(c,msg,640,51,Math.min(38,38*878/Math.max(1,c.measureText(msg).width)),'#fff8e6');c.restore()
   })
   if(auto&&stage!==8)label(c,'Автопоказ',1176,45,24,'#f9de9f')
   if(stage===1&&!s.moved)guide(c,p.t)
   if(stage===5&&!s.moved){
     const y=383-14*Math.sin(age*3)
     line(c,'#ffedb5',5,640,441,640,y)
     patch(c,'#ffedb5',640,y-18,625,y+7,640,y,655,y+7)
   }
   if(stage===8){
     const report=s.results.slice(1).map(o=>o.matched).reduce((a,b)=>a+b,0)
     const result=age>=3.55&&age<7.25?'Спуск на 22 см за 20 м и за 40 м  ·  11 и 5,5 м/км':'Метки на быстринах  '+report+' из 5'
     tally(c,s,result,v=>label(c,'Сухих мешков  '+(9-p.wet)+' из 9     ·     '+v,640,571,31,'#fff1cd'))
   }
   button(c,s,advance(s),next=>{
     c.fillStyle='#172b29ed';c.strokeStyle='#e6c987';c.lineWidth=1.5
     c.beginPath();c.roundRect(460,610,360,62,8);c.fill();c.stroke()
     label(c,next+'    →',640,650,31,'#ffedbf')
   })
   c.restore()
 }
}
