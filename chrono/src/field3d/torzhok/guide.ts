import * as T from 'three';
import { sectionTime } from './route';
import type { Note, View } from './look';

type Place=[number,number,number];
export const roadCount='От Можайска через Москву ≈ 320 вёрст · До Петербурга ≈ 500 вёрст';
const roadSource='Глушков, «Ручной дорожник», 1802, таблица прогонов. «Почтовый дорожник», 1829, с. 25. Путь через Москву предположительный.';
export function stationNotes(scene:T.Scene,cart:T.Object3D|null,mount:T.Object3D,t:number,post:boolean):View{
  const notes:Note[]=[];
  function place(what:string,why:string,at:Place,model?:T.Object3D){
    for(let node:T.Object3D|null|undefined=model;node;node=node.parent)if(!node.visible)return;
    const point=new T.Vector3(...at);
    notes.push({what,why,at:model?model.localToWorld(point):point});
  }
  function actor(id:string,what:string,why:string){
    const bone=scene.getObjectByName(id)?.getObjectByName('chest');
    if(bone)place(what,why,[0,.095,0],bone);
  }
  const inRoom=sectionTime(t)>52.8;
  const where=inRoom?'На станции у смотрителя':t<10.4?'Подъезд к станции':
    t>=90?'Петербургский тракт':sectionTime(t)>45?'Крыльцо станции':'Почтовый двор';
  const road=t>=88||t<11;
  const master=()=>actor('torzhok-master','Смотритель','Ведёт книгу и выдаёт лошадей.');
  const driver=()=>actor('torzhok-driver','Ямщик','Везёт до следующей станции.');
  if(inRoom){
    master();
    place('Книга','Здесь отмечают, кто проехал.',[-1.73,1.097,-7.47]);
    const paper=scene.getObjectByName('podorozhnaya');
    if(paper)place('Подорожная','Даёт право на смену лошадей.',[0,0,0],paper);
    place('Чернильница','Сюда макают гусиное перо.',[-1.704,1.166,-7.921]);
    place('Часы','Отмечают час приезда.',[-3.49,2.157,-8.731]);
    place('Свеча','Нагар снимают щипцами.',[-1.46,1.385,-7.75]);
    place('Печь','В сенях холоднее, чем здесь.',[-2.73,1.3,-10.5]);
  }else{
    if(post&&cart&&t>64){
      driver();
      place('Пара','На одного седока летом полагаются две лошади.',[.13,1.31,2.73],cart);
      place('Дуга','Гужи держат оглобли у хомута.',[.254,2.12,3.74],cart);
      place('Кибитка','Верх укрывает седока от дождя.',[.07,1.59,-1.1],cart);
      if(t>=77&&t<=98)place('Пристяжная','Идёт сбоку на постромках.',[1.06,1.27,2.59],cart);
    }else{
      if(!road){master();driver();}
      place(t>64?'Сменный конь':'Конь гонца',t>64?'Отсюда едем верхом.':'На станции он останется отдыхать.',[0,1.61,-.91],mount);
    }
    if(t>98){
      const axle=scene.getObjectByName('torzhok-load');
      if(axle)place('Воз','Телега с поклажей, в упряжи один конь.',[0,1.304,-.22],axle);
      if(t<108)actor('torzhok-runner','Прохожий','Бежит за вестями из армии.');
      else actor('torzhok-lantern','Сосед','Вышел за ворота с фонарём.');
    }
    if(road){
      if(t>98){
        place('Ворота','У ворот узнают новости с дороги.',[-3.98,2.29,53.92]);
        place('Лучина','Щепка даёт свет в избе.',[-5.38,1.776,55.82]);
      }
      place('Мостки','Доски положены над канавой.',[2.76,.3,21.317]);
      if(t>90)place('Колокольня','На старом виде их несколько.',[3.38,9.14,102]);
    }
    if(t<9||t>90)place('Тракт','Здесь едут на перекладных.',[.66,.043,16]);
    place('Ворота','Въезд на почтовый двор.',[1.83,2.694,14.734]);
    if(t>7.8)place('Фонарь','Под ним вход к смотрителю.',[1.18,2.938,-3.96]);
    if(!road)place('Телега','Сюда кладут поклажу.',[5.1,1.04,3.35]);
    if(!road)place('Колодец','Здесь набирают воду для лошадей.',[-9.5,1,3.5]);
  }
  if(road)notes.push({what:'Дальше',why:'До Петербурга около 500 вёрст.'});
  notes.push({what:'Гонец',why:'Везёте рапорт о Бородине.'},
    {what:'Смена',why:'Усталые лошади останутся здесь.'},
    {what:'Станция',why:'Здесь записывают подорожную.'});
  return {where:'Торжок · '+(t>98?'ночь':'вечер')+' · '+where,route:'Гонец с рапортом · '+roadCount,
    notes,sources:'«Почтовый дорожник», 1829, с. 440–441, 443. Аткинсон и Уокер, 1803, лист 9. Вид Торжка у Глушкова, с. 116–117. Обстановка и путь гонца — реконструкция. '+roadSource};
}
