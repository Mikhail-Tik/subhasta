/* A comparative drawing, not a reproduction or a hanging plan.
 * Geometry is in centimetres throughout, including the 170 cm reference.
 * No external images, fonts, IDs or layout measurements. */
const NS='http://www.w3.org/2000/svg';
function draw(parent,tag,attrs,text){
  const el=parent.ownerDocument.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  if(text)el.textContent=text;
  parent.append(el);
  return el;
}

// A standing figure, turned slightly towards the work. Crown y=0, soles y=170.
function figure(svg,x,y) {
  const g=draw(svg,'g',{transform:`translate(${x-24} ${y-170})`});
  draw(g,'path',{'data-height':170,fill:'#a8d4cf',d:`
    M24 0 C30 0 33 4 33 10 Q33 15 29 19 L30 24
    C33 27 41 27 43 32 Q45 36 44 44 L46 60 Q48 66 45 77
    L43 87 Q44 94 39 98 L37 95 L38 88 L39 66 L36 50
    Q34 61 37 77 L39 86 L38 90 Q39 105 36 119 L37 126
    Q39 139 35 158 L36 161 L34 163 L35 169 L33 170 L17 170 L17 167
    Q25 165 27 162 L25 161 Q24 143 25 128 L24 120 L21 100
    L17 122 Q18 134 12 159 L13 161 L11 162 L12 168 L10 169 L-6 169 L-6 166
    Q-1 165 3 161 L2 158 L5 129 L7 122 L7 117 L9 92 L8 85
    L12 65 L12 54 L9 66 L10 87 L12 94 L10 98 Q5 96 5 89
    L2 68 Q1 64 3 58 L6 37 Q6 30 12 28 L19 24 L19 21
    Q14 22 15 17 L13 15 L16 10 C15 4 18 0 24 0 Z`});
  draw(g,'path',{fill:'#639696',d:`
    M16 9 Q15 0 24 0 C33 0 36 11 29 19 L26 15 Q27 10 23 12 L21 8 Z
    M19 22 L24 25 L21 40 L17 29 Z M26 24 L24 42 L32 31 Z
    M11 70 L22 75 L18 77 L10 75 Z M35 54 L37 77 L30 80 L30 78 L35 75 Z
    M9 85 L22 88 L24 83 L27 87 L38 84 L38 91 L23 94 L14 123 L10 160 L4 160
    Q11 140 10 125 L12 90 L9 89 Z
    M24 95 Q29 116 27 132 L28 158 L26 157 L25 128 L23 97 Z
    M0 165 L11 162 L11 167 L-5 168 Z M19 167 L34 163 L34 169 L17 169 Z`});
  draw(g,'path',{fill:'none',stroke:'#d3ebe6','stroke-width':1.2,d:'M20 26 L13 31 Q9 32 9 43 M30 26 L39 31 L42 42 M36 88 Q36 103 33 116'});
}

// Only compare documented dimensions. Missing axes, even on a famous work,
// are not inferred from its title, a photograph or a related study.
export function hasScale(record) {
  const {height,width,depth}=record.dimensionsCm??{};
  return !!record.catalog && [height,width,...(depth==null?[]:[depth])].every(n=>Number.isFinite(n)&&n>0);
}

export function objectScale(parent,record,lang,other=null){
  if(!hasScale(record))return;
  const {height:h,width:w,depth:d}=record.dimensionsCm;
  const t=(ru,en)=>lang==='ru'?ru:en;
  const cm=t(' см',' cm'), number=v=>lang==='ru'?String(v).replace('.',','):String(v);
  const peer=other&&hasScale(other)?other:null;
  const specs=(item,key)=>{
    const {height,width,depth}=item.dimensionsCm;
    const dimensions=[height,width,...(depth?[depth]:[])].map(number).join(' × ')+cm;
    const axes=t('Высота × ширина','Height × width')+(depth?t(' × глубина',' × depth'):'');
    const name=peer?key+' · '+item.title[lang]+' · ':'';
    return {name,dimensions,axes,material:item.material?.[lang]??item.credit?.[lang]};
  };
  const a=specs(record,'A'),b=peer?specs(peer,'B'):null;
  const title=peer?t('Сравнение габаритов · U','Scale comparison · U'):t('Схема габаритов · U','Scale diagram · U');
  const person=t('Условная фигура ростом 170 см','Reference figure, 170 cm tall');
  const el=parent.ownerDocument.createElement('figure');
  el.className='object-scale';
  const label=(box,cls,text)=>{
    const span=el.ownerDocument.createElement('span');
    span.className=cls;span.textContent=text;box.append(span);return span;
  };
  label(el,'scale-title',title);
  const cap=el.ownerDocument.createElement('figcaption');
  for(const entry of [a,b].filter(Boolean)){
    const cls=entry===a?'':' second';
    label(label(cap,'dimensions'+cls,entry.name),'measures',entry.dimensions);
    label(cap,'axes'+cls,entry.axes+t(' по каталогу',' as catalogued'));
    if(entry.material)label(cap,'material'+cls,entry.material);
  }

  // Reserve room for small works and their labels without enlarging the object.
  const secondWidth=peer?.dimensionsCm.width??d??0;
  const secondHeight=peer?.dimensionsCm.height??h;
  const tall=Math.max(h,secondHeight,170);
  const f=Math.max((w+secondWidth+100)/15.5,tall/16);
  const field=Math.max(w,(peer?2.5:5.5)*f);
  const side=secondWidth?Math.max(secondWidth,(peer?2.5:4.5)*f)+f:0;
  const human=Math.max(62,4.6*f);
  const start=(peer ? .7 : 3.3)*f, centre=start+field/2, ref=start+field+side+1.2*f+human/2;
  const ruler=ref+human/2+.7*f, end=ruler+2.15*f;
  const base=tall+2.65*f;
  const description=[title,...[a,b].filter(Boolean).flatMap(spec=>[spec.name+spec.dimensions,spec.axes]),person];
  const svg=draw(el,'svg',{role:'img','aria-label':description.join('. '),
    viewBox:`0 0 ${end} ${base+f}`,preserveAspectRatio:'xMidYMid meet','font-size':f});
  const line=(x1,y1,x2,y2,stroke,attrs={})=>draw(svg,'line',
    {x1,y1,x2,y2,stroke,'vector-effect':'non-scaling-stroke',...attrs});
  const text=(x,y,value,color,rotate=false)=>draw(svg,'text',{
    x,y,fill:color,'text-anchor':'middle',...(rotate?{transform:`rotate(-90 ${x} ${y})`}:{})
  },value);
  const sand='#f2ca87',sea='#a8d4cf';
  const pitch=Math.max(50,Math.ceil(tall/500)*50);
  for(let y=base-pitch;y>=f;y-=pitch)line(.6*f,y,ruler,y,'#96c4cf35',{'stroke-dasharray':'2 4'});
  line(.6*f,base,ruler,base,'#88abaa99');
  function extent(axis,c,size,height,ink,key){
    const left=c-size/2,right=c+size/2,top=base-height;
    draw(svg,'rect',{'data-axis':axis,x:left,y:top,width:size,height,
      stroke:ink,fill:ink,'fill-opacity':.13,'vector-effect':'non-scaling-stroke'});
    // Diagonal drafting lines make even a small rectangular envelope legible.
    let hatch='';
    for(let a=f*.65;a<size+height;a+=f*.65){
      hatch+=`M${left+Math.max(0,a-height)} ${base-Math.min(height,a)} L${left+Math.min(size,a)} ${base-Math.max(0,a-size)} `;
    }
    draw(svg,'path',{d:hatch,stroke:ink,'stroke-opacity':.14,'vector-effect':'non-scaling-stroke'});
    const y=top-.55*f;
    line(left,y,right,y,ink);
    for(const x of [left,right])line(x,y-.22*f,x,y+.22*f,ink);
    text(c,y-.5*f,peer?key:number(size)+cm,ink);
  }
  extent('width',centre,w,h,sand,'A');
  if(secondWidth)extent(peer?'comparison':'depth',start+field+(side+f)/2,secondWidth,secondHeight,sea,'B');
  if(!peer){
    const x=centre-w/2-.55*f;
    line(x,base-h,x,base,sand);
    for(const y of [base-h,base])line(x-.22*f,y,x+.22*f,y,sand);
    text(x-.9*f,base-Math.max(h/2,f*2.2),number(h)+cm,sand,true);
  }
  figure(svg,ref,base);
  text(ref,base-170-f*.7,'170'+cm,sea);
  line(ruler,base,ruler,base-100,sea,{'data-cm':100});
  for(let i=0;i<=10;i++)line(ruler,base-i*10,ruler+f*(i%5 ? .2 : .45),base-i*10,sea);
  text(ruler+1.55*f,base-50,t('1 м','1 m'),sea,true);
  el.append(cap);
  const legend=peer?t('Сравниваются высота и ширина.','Comparing height and width.'):
    d?t('Слева ширина, справа глубина.','Width on the left, depth on the right.'):
    t('Показаны только размеры предмета.','Only the dimensions of the object are shown.');
  label(cap,'scale-key',person+'. '+legend);
  parent.append(el);
}
