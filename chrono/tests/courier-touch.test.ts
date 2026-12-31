import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { inflate, unfold } from '../src/field3d/courier/cavalry';
import { course } from '../src/field3d/courier/course';
import { Guide } from '../src/field3d/courier/guide';
import { Journey } from '../src/field3d/courier/journey';
import { record } from '../src/field3d/courier/konec';
import { farewell, textAt } from '../src/field3d/courier/message';
import { roadOffset, town } from '../src/field3d/courier/way';

const file=(name:string)=>new Uint8Array(readFileSync('src/field3d/courier/'+name));
function saddle(){
  const g=new Guide(new Journey(course()));
  g.touched(false);g.advance(2.4);
  return g;
}

describe('«Гонец» пальцем',()=>{
  it('one stroke is one gait, it stays after the finger is lifted, and one more stroke starts a halted horse',()=>{
    const g=saddle(),r=g.journey.ride;
    g.rein(0);g.urge(1);g.loose();
    g.advance(8);
    expect(r.gait).toBe(3);
    expect(g.pace).toBe(3);
    for(const pace of [2,1,0]){g.urge(-1);expect(g.pace).toBe(pace)}
    g.advance(3);
    expect(r.speed).toBe(0);
    g.urge(1);g.advance(2);
    expect(r.speed).toBeGreaterThan(3);
  });
  it('turns both ways from the first stride and never snatches at the bit',()=>{
    const drift=(steer:number)=>{
      const g=saddle(),r=g.journey.ride;
      g.advance(24);
      const from=roadOffset(r.x,r.z);
      g.rein(steer);
      let last=r.yaw,rate=0,jerk=0;
      for(let i=0;i<72;i++){
        g.advance(1/60);
        const now=(r.yaw-last)*60;last=r.yaw;
        if(i)jerk=Math.max(jerk,Math.abs(now-rate)*60);
        rate=now;
      }
      expect(jerk).toBeLessThan(15);
      return roadOffset(r.x,r.z)-from;
    };
    expect(drift(-1)).toBeGreaterThan(1.5);
    // To the left the column marches: that side is short by nature.
    expect(drift(1)).toBeLessThan(-.3);
    const camp=(steer:number)=>{const g=saddle();g.rein(steer);g.advance(1.6);return g.journey.ride.yaw};
    expect(camp(1)-camp(-1)).toBeGreaterThan(.2);
  });
  it('reaches the town whatever the finger does: nobody is wedged for a second',()=>{
    for(const seed of [1,2,3,5,8,13]){
      let s=seed*7919;
      const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
      const g=saddle(),r=g.journey.ride;
      let stuck=0,worst=0,halt=0;
      for(let i=0;i<30*600&&!g.ended;i++){
        if(i%15===0){
          const k=rnd();
          if(k<.36)g.rein(2*rnd()-1);else if(k<.5)g.loose();else if(k<.63)g.urge(1);else if(k<.66)g.urge(-1);
          if(g.stopped&&rnd()<.5)g.urge(1);
        }
        const v=r.speed;
        g.advance(1/30);
        // From a gallop he slows down, he never stops dead at a cart.
        if(v>3)halt=Math.max(halt,(v-r.speed)*30);
        stuck=r.blocked?stuck+1:0;worst=Math.max(worst,stuck);
      }
      expect(halt,'seed '+seed).toBeLessThan(12);
      expect(worst,'seed '+seed).toBeLessThan(45);
      expect(r.x,'seed '+seed).toBeGreaterThan(town-.05);
      expect(g.ended).toBe(true);
    }
  },60000);
  it('lets a rider in a hurry pass the well, and says so at the end',()=>{
    const g=saddle(),r=g.journey.ride;
    g.urge(1);
    while(!g.atWater&&g.elapsed<200)g.advance(.1);
    g.urge(1);
    while(!g.ended&&g.elapsed<300)g.advance(.1);
    expect(r.water.served).toBe(false);
    expect(g.elapsed).toBeLessThan(240);
    expect(record(g,true)).toEqual({v:1,id:'gonets',done:true,sec:Math.round(g.elapsed),data:{put_min:4320,poil:false,zagnal:g.overran}});
    expect(farewell(g)).toContain('30 августа');
    expect(farewell(g)).toMatch(/не напоил|без воды/);
  });
  it('gallops the whole way with a drink in three to four minutes and explains a spent horse',()=>{
    const g=saddle(),r=g.journey.ride,said=new Set<string>();
    g.urge(1);
    while(!g.ended&&g.elapsed<300){g.advance(.1);said.add(textAt(g,g.journey.watch.line(r)).words)}
    expect(r.water.served).toBe(true);
    expect(g.elapsed).toBeGreaterThan(180);
    expect(g.elapsed).toBeLessThan(240);
    expect(g.overran).toBe(true);
    expect([...said].join()).toContain('Конь выбился из сил');
  });
  it('lets him down by a touch on the saddle and up again by a touch anywhere',()=>{
    const g=saddle(),j=g.journey;
    g.advance(20);
    for(let i=0;i<3;i++)g.urge(-1);
    g.advance(3);
    g.touched(true);g.advance(3);
    if(j.noRoom)return;
    expect(j.standing).toBe(true);
    g.touched(false);g.advance(4);
    expect(j.inSaddle).toBe(true);
  });
});

// The compact pack against its three sources, vertex by vertex.
describe('быстрый первый кадр',()=>{
  type Gltf={accessors:{count:number;type:string;componentType:number;bufferView:number;byteOffset?:number}[];bufferViews:{byteOffset?:number;byteLength:number}[]; images?:{name:string;bufferView:number}[];
    meshes:{name:string;primitives:{attributes:Record<string,number>;indices:number}[]}[]};
  const width:Record<string,number>={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
  const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>{
    if(a.length!==b.length)return false;
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;
    return true;
  };
  function open(b:Uint8Array){
    const copy=b.slice(),v=new DataView(copy.buffer),size=v.getUint32(12,true);
    const gltf=JSON.parse(new TextDecoder().decode(copy.subarray(20,20+size))) as Gltf;
    return {gltf,bytes(i:number){const at=28+size+(gltf.bufferViews[i].byteOffset??0);return copy.subarray(at,at+gltf.bufferViews[i].byteLength)},read(i:number){
      const a=gltf.accessors[i],at=28+size+(gltf.bufferViews[a.bufferView].byteOffset??0)+(a.byteOffset??0),n=a.count*width[a.type];
      const T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]!;
      return new T(copy.buffer.slice(at,at+n*T.BYTES_PER_ELEMENT));
    }};
  }
  it('keeps every vertex within a tenth of a millimetre, every face and every bone, in under a third of the bytes',async()=>{
    const bytes=file('riders.gz');
    expect(bytes.length).toBeLessThan(file('cavalry.gz').length/3);
    const pack=unfold(await inflate(bytes.slice().buffer));
    const names=['bay.glb','camp.glb','march.glb'];
    pack.models.forEach((model,m)=>{
      const old=open(file(names[m])),now=open(new Uint8Array(model));
      old.gltf.meshes.forEach((mesh,k)=>{
        const a=mesh.primitives[0],b=now.gltf.meshes[k].primitives[0];
        expect(now.gltf.meshes[k].name).toBe(mesh.name);
        const faces=old.read(a.indices),again=now.read(b.indices);
        expect(same(again,faces),mesh.name).toBe(true);
        for(const [key,limit] of [['POSITION',5e-5],['NORMAL',.004],['TEXCOORD_0',7e-5],['WEIGHTS_0',.0021],['COLOR_0',130],['JOINTS_0',0]] as const){
          if(a.attributes[key]===undefined)continue;
          const p=old.read(a.attributes[key]),q=now.read(b.attributes[key]);
          let worst=0;
          for(let i=0;i<p.length;i++)worst=Math.max(worst,Math.abs(p[i]-q[i]));
          expect(worst,mesh.name+' '+key).toBeLessThanOrEqual(limit);
        }
        const light=pack.light[m].get(mesh.name);
        if(light){
          expect(light.length).toBeLessThan(faces.length*.35);
          expect(light.reduce((x,i)=>Math.max(x,i),0)).toBeLessThan(old.gltf.accessors[a.attributes.POSITION].count);
        }
      });
    });
    expect(pack.maps).toHaveLength(20);
  },30000);
  it('has the full fabrics byte for byte',async()=>{
    const {maps}=unfold(await inflate(file('maps.gz').slice().buffer)), {gltf,bytes}=open(file('camp.glb'));
    expect(maps).toHaveLength(20);
    for(const [i,m] of maps.entries()){
      const image=gltf.images![i];
      expect(image.name).toBe(m.name);
      expect(same(m.bytes,bytes(image.bufferView)),m.name).toBe(true);
    }
  });
});
