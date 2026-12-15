// Local civil time belongs to the reconstruction. Saving never advances the
// scene clock or derives historical times from the device's time zone.
export const JOURNEY_LIMIT = 32;
export const JOURNEY_PREFIX = 'subhasta:journey:v1:';
const START = Object.freeze({x:0,y:1.7,z:16,yaw:0,pitch:0});
const DEFAULT = Object.freeze({...START,city:'spb',date:'1876-07-15',minutes:1020});
const SUMMER = /^(?:1866|1876|1896)-0(?:6-(?:0[1-9]|[12]\d|30)|[78]-(?:0[1-9]|[12]\d|3[01]))$/;
const validDate = date => typeof date==='string' && date.length===10 && SUMMER.test(date);
const two = n => String(n).padStart(2,'0');
const dmy = date => date.split('-').reverse().join('.');

export function datePair(date,lang='ru'){
  if(!validDate(date))throw new RangeError('Unsupported scene date');
  // Only the three XIX-century summers above are supported. For those dates
  // the Julian calendar is twelve days behind the Gregorian calendar.
  const old = new Date(Date.parse(date+'T00:00:00Z')-12*86400000).toISOString().slice(0,10);
  return lang==='en' ? old+' OS / '+date+' NS' : dmy(old)+' ст. ст. / '+dmy(date)+' н. ст.';
}

export function walkable(city,x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||z< -64||z>27||x>7.2)return false;
  if(city==='moscow')return x>=-7.2;
  if(city!=='spb')return false;
  // The two market counters in canal.mjs jut out from the near-bank shops.
  if(x>6.8&&((z>=2.3&&z<=5.7)||(z>=-42&&z<=-38.5)))return false;
  // Oblique deck at the canal. Water and the far bank are outside the visit.
  return x>=-5.3 || (x>=-31.5 && Math.abs(z+17-(x+6)*0.80978)<9.5);
}

export function validate(entry){
  const {city,date,minutes,x,y=1.7,z,yaw,pitch}=entry??{};
  if(!validDate(date)||!Number.isInteger(minutes)||minutes<0||minutes>=1440)
    throw new RangeError('Invalid scene date or local minute');
  if(!walkable(city,x,z)||y!==1.7||!Number.isFinite(yaw)||!Number.isFinite(pitch)||Math.abs(pitch)>1.3)
    throw new RangeError('Invalid viewpoint');
  // Preserve already-normalised angles bit for bit when round-tripping.
  let heading=yaw%(2*Math.PI);
  if(heading>=Math.PI)heading-=2*Math.PI;
  if(heading< -Math.PI)heading+=2*Math.PI;
  return Object.freeze({city,date,minutes:minutes||0,x:x||0,y,z:z||0,yaw:heading||0,pitch:pitch||0});
}

function caption(value){
  if(typeof value!=='string')return '';
  return Array.from(value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ')
    .replace(/\s+/gu,' ').trim()).slice(0,72).join('').trimEnd();
}

function identifier(){
  const words=new Uint32Array(2);
  if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(words);
  else for(let i=0;i<words.length;i++)words[i]=Math.random()*2**32;
  return [...words].map(n=>n.toString(36).padStart(7,'0')).join('');
}

// The key holds the opaque ID. Validate each payload in isolation. Never
// delete unknown versions, damaged bookmarks or other applications' data.
function decode(id,raw){
  if(!/^[a-z0-9]{14}$/.test(id)||typeof raw!=='string'||raw.length>2048)return null;
  try{
    const {version,created,label,pose}=JSON.parse(raw);
    if(version!==1||!Number.isSafeInteger(created)||created<0||created>8640000000000000||!caption(label))return null;
    return {created,record:Object.freeze({id,label:caption(label),...validate(pose)})};
  }catch{return null;}
}

export function createJourney(options={}){
  const en=options.lang==='en';
  let storage;
  try{storage=options.storage===undefined?globalThis.localStorage:options.storage;}catch{storage=null;}
  let pose=validate({...DEFAULT,...options.initial});
  // Keep unsaved entries separate so that refreshing from another tab cannot
  // evict them, or promote them to persistent entries without a user action.
  const session=new Map();
  let disk=new Map(),readable=false,writeFailed=false;
  function refresh(){
    if(!storage)return;
    try{
      const live=new Map();
      const length=storage.length;
      if(!Number.isSafeInteger(length)||length<0)throw new Error('Storage unavailable');
      for(let i=0;i<length;i++){
        const key=storage.key(i);
        if(!key?.startsWith(JOURNEY_PREFIX))continue;
        const id=key.slice(JOURNEY_PREFIX.length);
        const value=decode(id,storage.getItem(key));
        if(value)live.set(id,value);
      }
      disk=live;
      // setItem may have succeeded even if the immediate read-back failed.
      // Reconcile only identical records once a full scan completes.
      for(const [id,saved] of session){
        const current=live.get(id);
        if(current&&saved.created===current.created&&
           JSON.stringify(saved.record)===JSON.stringify(current.record))session.delete(id);
      }
      readable=true;
    }catch{readable=false;}
  }
  refresh();
  function set(patch){
    if(!patch||typeof patch!=='object'||Array.isArray(patch))throw new TypeError('Expected a scene patch');
    const reset=Object.hasOwn(patch,'city')&&patch.city!==pose.city;
    pose=validate({...pose,...(reset?START:null),...patch});
    return pose;
  }
  function list(){
    refresh();
    return [...disk.values(),...session.values()]
      .sort((a,b)=>b.created-a.created||b.record.id.localeCompare(a.record.id))
      .map(v=>v.record);
  }
  function save(label){
    const previous=list();
    if(previous.length>=JOURNEY_LIMIT)return null;
    const title=en?(pose.city==='spb'?'St Petersburg':'Moscow'):(pose.city==='spb'?'Петербург':'Москва');
    const clock=two(Math.floor(pose.minutes/60))+':'+two(pose.minutes%60);
    const name=caption(label)||[title,en?pose.date:dmy(pose.date),clock].join(' · ');
    const latest=previous[0]?.id;
    const last=(session.get(latest)??disk.get(latest))?.created??0;
    const created=Math.min(8640000000000000,Math.max(Date.now(),last+1));
    // A separate key per save avoids overwriting another tab's array.
    for(let attempt=0;attempt<4;attempt++){
      const id=identifier(),key=JOURNEY_PREFIX+id;
      if(disk.has(id)||session.has(id))continue;
      const record=Object.freeze({id,label:name,...pose});
      const item={created,record};
      if(readable){
        try{
          if(storage.getItem(key)!==null)continue;
          const raw=JSON.stringify({version:1,created,label:name,pose});
          storage.setItem(key,raw);
          if(storage.getItem(key)===raw){
            disk.set(id,item);
            writeFailed=false;
            return record;
          }
        }catch{ /* Keep the visit available in this session. */ }
      }
      session.set(id,item);
      return record;
    }
    return null;
  }
  function restore(id){
    refresh();
    const item=session.get(id)??disk.get(id);
    if(!item)return null;
    pose=validate(item.record);
    return pose;
  }
  function remove(id){
    refresh();
    if(session.delete(id))return true;
    if(!readable||!disk.has(id))return false;
    const key=JOURNEY_PREFIX+id;
    try{
      storage.removeItem(key);
      writeFailed=storage.getItem(key)!==null;
      if(writeFailed)return false;
      disk.delete(id);
      return true;
    }catch{writeFailed=true;return false;}
  }
  return Object.freeze({get:()=>pose,set,save,list,restore,remove,
    persisted:()=>readable&&!writeFailed&&session.size===0});
}

// The optional simultaneous mode preserves approximate solar time on one
// meridian (4 minutes per degree). Longitudes come from the two atlas pins.
// It does not imply an official 19th-century time zone or train timetable.
export function crossing(pose,city,simultaneous=false){
  if(!simultaneous||city===pose.city)return {city};
  const delta=Math.round((37.6203-30.3154)*4)*(city==='moscow'?1:-1);
  const d=new Date(pose.date+'T00:00:00Z');
  d.setUTCMinutes(pose.minutes+delta);
  const date=d.toISOString().slice(0,10);
  if(!validDate(date))return null;
  return {city,date,minutes:d.getUTCHours()*60+d.getUTCMinutes()};
}
