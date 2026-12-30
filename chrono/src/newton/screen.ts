import { PRODUCT_NAME } from "../brand";
import { speeds } from './physics';
import './style.css';

const icon=(path:string)=>`<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const volume=icon('M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14');
const muted=icon('M3 9h4l5-4v14l-5-4H3z M16 9l6 6 M22 9l-6 6');
const stop=icon('M8 5v14 M16 5v14'), go=icon('M7 4l12 8-12 8z');
export function screen(host:HTMLElement){
  const root=document.createElement('div');
  root.className='phy';host.append(root);
  root.innerHTML=`
    <header>
      <div class="phy-where"><small>Исаак Ньютон · 1666</small><strong>Вулсторп</strong></div>
      <nav>
        <button data-id="see">Что я вижу</button><button data-id="book">Тетрадь</button><button data-id="hands">Две руки</button><button data-id="home">В сад</button><button data-id="hill">На гору</button>
        <button data-id="ladder">Выше</button><button data-id="sound" aria-label="Включить звук">${muted}</button>
        <button data-id="pause" aria-label="Пауза">${stop}</button>
        <button data-id="info" aria-label="Как играть и что известно">${icon('M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v.3')}</button>
      </nav>
    </header>
    <button class="phy-tip" data-id="tip">Сравнить с Луной</button>
    <footer>
      <div class="phy-caption" aria-live="polite"></div>
      <button data-id="action" class="phy-cta"></button>
      <div class="phy-panel">
        <div class="phy-speed">${speeds.map((s,i)=>`<button data-speed="${i}">${String(s).replace('.',',')}</button>`).join('')}<span>км/с</span></div>
        <button data-id="launch" class="phy-cta">Бросить ${icon('M3 12h18 M15 6l6 6-6 6')}</button>
      </div>
    </footer>
    <dialog>
      <button data-id="close" aria-label="Закрыть">${icon('M5 5l14 14 M19 5L5 19')}</button>
      <small>Вулсторп · реконструкция</small>
      <h2>Почему не вверх?</h2>
      <p>Вы — Исаак Ньютон. В саду идите по щелчку или стрелками, оглядывайтесь перетаскиванием. Клавиша F включает полёт, Q и E меняют высоту. Нажмите на яблоко, чтобы увидеть его рядом с Луной. Потяните за крупное яблоко. Пунктир покажет пробный путь с толчком, настоящий плод отпускаем из покоя.</p>
      <p>Размер яблока в сравнении подогнан к Луне. Потянув за плод, вы задаёте скорость по рисунку. В саду g ≈ 9,81 м/с².</p>
      <p>В «Двух руках» поставьте флажок на траву или сдвиньте ползунок. Оба яблока падают с высоты 1,8 м до касания. Синяя линия после броска соответствует вашей догадке при том же времени падения. Без сопротивления воздуха, отскока и столкновений между плодами. Глаза чуть выше рук, чтобы был виден удар.</p>
      <p>На горе выберите скорость и бросьте яблоко к югу. Пробел останавливает время. Ведите по экрану, чтобы облететь дугу. Колесо меняет масштаб. Двойной щелчок вернёт исходный ракурс.</p>
      <h3>Что здесь известно</h3>
      <p>О падении яблока Ньютон рассказал уже стариком. В рассказе Стьюкли удара по голове нет. У Кондуитта Ньютон спрашивает себя, доходит ли земное притяжение до Луны.</p>
      <p>Вечер 26 августа (5 сентября) 1666 года, вид сада и одновременное появление Луны и яблока — реконструкция. О точной дате и месте падения свидетельства молчат.</p>
      <p>Гору Ньютон описал почти двадцать лет спустя. В опыте на горе Земля не вращается, воздуха нет. Гора лишь отмечает высоту старта. Крупный пролёт и шорох у виска условны, это замедление. Яблоко в полёте увеличено. След показывает путь, расстояние измерено по поверхности.</p>
      <p>На лестнице меняйте высоту рукой. Участки шкалы растянуты по-разному. Это разные круговые орбиты. Радиус Земли 6 371 км, сопротивлением воздуха пренебрегаем. МКС движется по наклонной орбите, суточный спутник идёт на восток над экватором. Период равен звёздным суткам, около 23 ч 56 мин. Масштаб времени меняется.</p>
      <p>Наше время, 2026 год. МКС, яблоко, спутник и Луна увеличены. Станция и иллюминатор — реконструкция, без привязки к конкретному витку. Яблоко вынесено за борт на рисунке, в опыте оно внутри. Возмущениями и движением воздуха в модуле пренебрегаем. Наклон орбиты МКС 51,6°. Для сравнения Луна показана на круге в плоскости экватора, фаза сохранена из сада. Тяжесть сравниваем с GM/R² у поверхности, GM ≈ 398 600 км³/с². Голубая копия начинает с той же скоростью. За 240 с пробуем поле, в котором на высоте МКС тяжесть равна вашей отметке. Изгиб измеряем по направлению к центру в начале опыта. Луна идёт по сложной орбите, её звёздный период дан по наблюдениям. Рядом для сравнения лёгкое тело на круге в поле одной Земли. На листе сдвиг за секунду увеличен, ускорение на каждой отметке считаем постоянным. В задаче радиус округлён до 6 400 км.</p>
      <details><summary>Источники и звук</summary>
      <p>У. Стьюкли, MS/142, л. 15r (V, поздняя запись). «Why should it not go sideways, or upwards?» Перевод редакции. Дж. Кондуитт, Keynes MS 130.04, л. 5v–6r (V). И. Ньютон, A Treatise of the System of the World, 1728, с. 6 и гравюра (V). Датировка рукописи — Cambridge, Add. 3990 (S).</p>
      <p>Луна — NASA/GSFC, Ernie Wright, LRO, LROC и LOLA, SVS 4720. Земля — глобус ${PRODUCT_NAME}, Natural Earth. Открытые данные.</p>
      <p>Ветер — Frank Schulte, Longsdorf, 2012 (Public Domain Mark). Шорох рукава и пролёт — ткань, удар в траву — деревянная бочка. Замены из архива USC, Craig Smith (CC0).</p></details>
    </dialog>`;
  const get=<E extends HTMLElement>(s:string)=>root.querySelector<E>(s)!;
  const button=(id:string)=>get<HTMLButtonElement>(`[data-id="${id}"]`);
  const dialog=get<HTMLDialogElement>('dialog'),tip=button('tip'),action=button('action');
  const panel=get('.phy-panel'),caption=get('.phy-caption'),where=get('strong');
  const choices=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-speed]'));
  const toggle=(id:string,html:string,label:string)=>{
    const b=button(id);b.innerHTML=html;b.setAttribute('aria-label',label);b.title=label;
  };
  return {root,button,dialog,tip,action,panel,caption,choices,where,
    pause:(yes:boolean)=>toggle('pause',yes?go:stop,yes?'Продолжить':'Пауза'),
    audio:(yes:boolean)=>toggle('sound',yes?volume:muted,yes?'Выключить звук':'Включить звук')};
}
