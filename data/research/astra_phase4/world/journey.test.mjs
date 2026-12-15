import test from 'node:test';
import assert from 'node:assert/strict';
import {JOURNEY_LIMIT,JOURNEY_PREFIX,createJourney,datePair,validate,walkable} from './journey.mjs';

function mockStorage(){
  const data=new Map();
  return {
    data,writes:0,
    get length(){return data.size;},
    key:i=>[...data.keys()][i]??null,
    getItem:key=>data.get(key)??null,
    setItem(key,value){this.writes++;data.set(key,value);},
    removeItem(key){this.writes++;data.delete(key);}
  };
}

test('all 276 summer days use civil dates and Julian labels without a device time zone',()=>{
  let count=0;
  for(const year of [1866,1876,1896]){
    for(let month=6;month<=8;month++){
      for(let day=1;day<=(month===6?30:31);day++){
        const iso=d=>d.toISOString().slice(0,10);
        const date=iso(new Date(Date.UTC(year,month-1,day)));
        const old=iso(new Date(Date.UTC(year,month-1,day-12)));
        assert.equal(datePair(date,'en'),old+' OS / '+date+' NS');
        count++;
      }
    }
  }
  assert.equal(count,276);
  assert.equal(datePair('1866-06-01'),'20.05.1866 ст. ст. / 01.06.1866 н. ст.');
  assert.equal(datePair('1876-07-15'),'03.07.1876 ст. ст. / 15.07.1876 н. ст.');
  assert.equal(datePair('1896-08-31','en'),'1896-08-19 OS / 1896-08-31 NS');
  for(const invalid of [undefined,null,1876,'1876-07-15Z','1876-06-31','1876-6-3','1876-08-32',
    '1876-07-00','1876-05-31','1876-09-01','1900-07-03'])assert.throws(()=>datePair(invalid),RangeError);
});

test('the street and bridge connect continuously without letting a walker enter the canal',()=>{
  assert.ok(walkable('moscow',-7.2,-64));
  assert.ok(walkable('spb',7.2,27));
  for(const z of [2.3,3.99,5.7,-42,-40.26,-38.5]){
    assert.ok(!walkable('spb',7.15,z));
    assert.ok(walkable('spb',6.8,z));
    assert.ok(walkable('moscow',7.2,z));
  }
  for(let x=-31.5;x<=-5.5;x+=.25){
    const centre=-17+(x+6)*.80978;
    assert.ok(walkable('spb',x,centre));
    assert.ok(walkable('spb',x,centre+9.49));
    assert.ok(!walkable('spb',x,centre-9.51));
  }
  for(const [city,x,z] of [['spb',-6,-7.5],['spb',-6,-26.5],['spb',-31.6,-37.7],
    ['spb',-6,16],['spb',-5,27.01],['moscow',-7.21,20],['moscow',7.21,-15],
    ['rome',0,0],['spb',NaN,0],['spb',0,Infinity],['spb','0',3]])assert.equal(walkable(city,x,z),false);
});

test('switching region preserves civil day and time, switching year preserves camera',()=>{
  const storage=mockStorage(),j=createJourney({storage});
  const start=j.get();
  assert.deepEqual(start,{city:'spb',date:'1876-07-15',minutes:1020,x:0,y:1.7,z:16,yaw:0,pitch:0});
  const bridge=j.set({x:-26,z:-33,minutes:1439,pitch:-1.3,yaw:3*Math.PI});
  assert.equal(bridge.yaw,-Math.PI);
  assert.deepEqual(j.set({date:'1896-06-01'}),{...bridge,date:'1896-06-01'});
  assert.deepEqual(j.set({city:'moscow'}),{...start,city:'moscow',date:'1896-06-01',minutes:1439});
  const back=j.set({city:'spb',x:5.84,yaw:-4.75,z:-61,minutes:0});
  assert.equal(back.x,5.84);
  assert.equal(back.z,-61);
  assert.equal(back.minutes,0);
  assert.ok(back.yaw>=-Math.PI && back.yaw<Math.PI);
  assert.deepEqual(j.set({city:'spb'}),back);
  assert.equal(storage.writes,0);
});

test('invalid state is rejected atomically and getters cannot alter the current visit',()=>{
  const j=createJourney({storage:null}),start=j.get();
  assert.throws(()=>{start.y=18;},TypeError);
  for(const patch of [{city:'paris'},{x:-17},{z:Infinity},{pitch:-1.31},{pitch:NaN},
    {yaw:'0'},{y:1.65},{date:'1876-06-31'},{minutes:1.2},{minutes:-1},{minutes:1440}]){
    assert.throws(()=>j.set(patch),RangeError);
    assert.equal(j.get(),start);
  }
  assert.throws(()=>validate(null),RangeError);
  assert.throws(()=>j.set(null),TypeError);
  assert.equal(j.restore('missing'),null);
  assert.equal(j.get(),start);
});

test('two open tabs retain one another’s precise saved views and honour explicit removal',()=>{
  const storage=mockStorage();
  const first=createJourney({storage,lang:'ru'}),second=createJourney({storage,lang:'en'});
  const bridge=first.set({x:-16.79272,z:-25.1234,yaw:3.089767834,pitch:1.12,minutes:9});
  const saved=first.save('  На мосту\n  у канала  ');
  assert.equal(saved.label,'На мосту у канала');
  assert.equal(second.list()[0].id,saved.id);
  const moscow=second.set({city:'moscow',date:'1866-08-31',minutes:55});
  const other=second.save();
  assert.equal(other.label,'Moscow · 1866-08-31 · 00:55');
  assert.ok(first.persisted() && second.persisted());
  assert.deepEqual(first.list(),[other,saved]);
  assert.deepEqual(first.restore(other.id),moscow);
  const fresh=createJourney({storage});
  assert.deepEqual(fresh.restore(saved.id),bridge);
  assert.throws(()=>{fresh.list()[0].x=999;},TypeError);
  fresh.list().pop();
  assert.equal(storage.writes,2);
  assert.equal(first.remove(saved.id),true);
  assert.equal(second.restore(saved.id),null);
  assert.deepEqual(fresh.list(),[other]);
  assert.equal(first.remove(saved.id),false);
  assert.deepEqual(second.get(),moscow);
});

test('corrupt, future and unrelated entries are neither loaded nor overwritten',()=>{
  const storage=mockStorage(),j=createJourney({storage});
  const pose=j.get();
  for(const [id,payload] of [
    ['a','{bad json'],['b',JSON.stringify({version:2,created:1,label:'future',pose})],
    ['c',JSON.stringify({version:1,created:1,label:'water',pose:{...pose,x:-29}})],
    ['d',JSON.stringify({version:1,created:1,label:'wrong era',pose:{...pose,date:'1976-06-01'}})],
    ['e','x'.repeat(2500)]
  ])storage.data.set(JOURNEY_PREFIX+id.repeat(14),payload);
  storage.data.set('other-atlas','private');
  const expected=new Map(storage.data);
  assert.deepEqual(j.list(),[]);
  assert.equal(j.remove('a'.repeat(14)),false);
  assert.equal(j.remove('other-atlas'),false);
  const record=j.save('Вечер');
  assert.deepEqual(createJourney({storage}).list(),[record]);
  assert.equal(j.remove(record.id),true);
  assert.deepEqual(storage.data,expected);
});

test('quota or security failure retains a session-only bookmark without implying persistence',()=>{
  for(const storage of [null,{get length(){throw new Error('denied');}},
    {...mockStorage(),setItem(){throw new Error('quota');}},
    {...mockStorage(),setItem(){}}]){
    const j=createJourney({storage});
    const saved=j.save();
    j.set({city:'moscow'});
    assert.ok(!j.persisted());
    assert.equal(j.list().length,1);
    assert.equal(j.restore(saved.id).city,'spb');
    assert.equal(createJourney({storage}).list().length,0);
    assert.equal(j.remove(saved.id),true);
    assert.deepEqual(j.list(),[]);
  }
  const storage=mockStorage(),j=createJourney({storage}),saved=j.save();
  storage.removeItem=()=>{throw new Error('read-only');};
  assert.equal(j.remove(saved.id),false);
  assert.equal(j.persisted(),false);
  assert.equal(j.restore(saved.id).city,'spb');
});

test('storage access lost just after writing recovers without a duplicate or a ghost visit',()=>{
  const storage=mockStorage(),read=storage.getItem;
  let fail=false;
  storage.getItem=key=>{
    if(fail&&storage.data.has(key))throw new Error('read-back blocked');
    return read(key);
  };
  const j=createJourney({storage});
  fail=true;
  const saved=j.save('На мосту');
  assert.equal(j.persisted(),false);
  assert.deepEqual(j.list(),[saved]);
  fail=false;
  assert.deepEqual(j.list(),[saved]);
  assert.equal(j.persisted(),true);
  assert.equal(j.remove(saved.id),true);
  assert.deepEqual(createJourney({storage}).list(),[]);
});

test('the cap never evicts an earlier visit, and long Unicode names are bounded',()=>{
  const storage=mockStorage();
  const j=createJourney({storage}),first=j.save('🌿'.repeat(80));
  assert.equal(Array.from(first.label).length,72);
  for(let i=1;i<JOURNEY_LIMIT;i++)assert.ok(j.save('Visit '+i));
  assert.equal(j.save('extra'),null);
  assert.ok(j.restore(first.id));
  assert.equal(storage.writes,JOURNEY_LIMIT);
  assert.ok(j.remove(first.id));
  assert.ok(j.save('fresh'));
  assert.equal(createJourney({storage}).list().length,JOURNEY_LIMIT);
});

import {crossing} from './journey.mjs';
test('solar synchrony round-trips midnight and respects the summer boundary',()=>{
  const at={city:'spb',date:'1876-07-31',minutes:1435};
  assert.deepEqual(crossing(at,'moscow'),{city:'moscow'});
  const east=crossing(at,'moscow',true);
  assert.deepEqual(east,{city:'moscow',date:'1876-08-01',minutes:24});
  assert.deepEqual(crossing(east,'spb',true),at);
  assert.equal(crossing({...at,date:'1896-08-31'},'moscow',true),null);
  assert.equal(crossing({...east,date:'1866-06-01'},'spb',true),null);
});
