import type { Thing } from './thing';

const sodium={id:'shchelochnye',name:'Натрий',why:'Внешний электрон натрия слабее связан с ядром.',src:'energy'};
const chlorine={id:'chlor',name:'Хлор',why:'Атом хлора принимает электрон и становится ионом Cl⁻.',src:'bond'};
const salt={id:'sol',name:'Поваренная соль',why:'Ионы двух знаков чередуются по трём осям.',src:'rock'};
const physics={id:'zaryady',name:'Притяжение зарядов',why:'Сила зависит от зарядов и расстояния между ними.',src:'field'};

export const svyaz:Thing={
  id:'svyaz',name:'Ионная связь',kind:'На примере поваренной соли',
  must:{
    figures:[
      {value:'Na⁺',unit:'заряд +1',means:'Атом натрия отдал электрон',src:'bond'},
      {value:'Cl⁻',unit:'заряд −1',means:'Атом хлора принял электрон',src:'bond'},
      {value:'102',unit:'пм',means:'Радиус Na⁺ в кристалле',src:'radii'},
      {value:'181',unit:'пм',means:'Радиус Cl⁻ в кристалле',src:'radii'}
    ],
    formula:{text:'2Na + Cl₂ = 2NaCl',means:'Ионы разных знаков притягиваются.',src:'bond'},
    lines:[
      {what:'Na⁺',is:'меньше атома натрия',src:'radii'},
      {what:'Cl⁻',is:'больше атома хлора',src:'radii'},
      {what:'Внутри соли',is:'по 6 соседей иного знака',src:'rock'}
    ]
  },
  more:[
    {title:'Почему отдаёт натрий?',text:'У натрия на внешнем слое один электрон. Внутренние электроны ослабляют притяжение ядра. Оторвать внешний электрон у атома натрия легче, чем у атома хлора.',src:['energy','bond'],to:sodium},
    {title:'Что держит кристалл?',text:'На отрыв электрона нужна энергия. Когда ионы разных знаков сближаются и образуют решётку, выделяется больше энергии, чем затрачено в этой реакции.',src:['bond','energy']},
    {title:'Что изменилось в размере?',text:'У Na⁺ исчез внешний электронный слой. У Cl⁻ на внешнем слое стало больше электронов, и их взаимное отталкивание усилилось. В таблице радиусы даны в пикометрах для окружения из шести соседей.',src:['radii','rock'],to:chlorine},
    {title:'Почему кубик?',text:'В настоящем кристалле участвует сразу огромное число атомов. Внутри решётки у каждого иона шесть ближайших соседей другого знака. Вдоль трёх взаимно перпендикулярных осей повторяется один и тот же порядок. У соли часто вырастают кубические кристаллы.',src:['rock','cube'],to:salt},
    {title:'Что показывает модель?',text:'Цвета, размеры атомов, круги электронных слоёв и скорость условны. В кристалле каждый ион взаимодействует со многими другими. Одноимённые заряды отталкиваются, разноимённые притягиваются.',src:['field','rock'],to:physics}
  ],
  near:[sodium,chlorine,salt,physics],
  sources:{
    bond:{name:'Chemguide, ионная связь и энергия',url:'https://www.chemguide.co.uk/atoms/bonding/ionic.html'},
    energy:{name:'Chemguide, энергия ионизации',url:'https://www.chemguide.co.uk/atoms/properties/ies.html'},
    rock:{name:'Chemguide, решётка NaCl',url:'https://www.chemguide.co.uk/atoms/structures/ionicstruct.html'},
    radii:{name:'Chemguide, радиусы ионов',url:'https://www.chemguide.co.uk/atoms/properties/atradius.html'},
    cube:{name:'Т. Зайльнахт, кристаллы NaCl',url:'https://www.seilnacht.com/Chemie/ch_nacl.htm'},
    field:{name:'The Physics Classroom, закон Кулона',url:'https://www.physicsclassroom.com/class/estatics/Lesson-3/Coulomb-s-Law'}
  }
};
