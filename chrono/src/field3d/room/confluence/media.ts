// In dev the files are served directly. The build writes their exact
// bytes once and ships the offsets in the chunk next to the payload.
declare const __RIVER_MEDIA__: {name:string;sizes:number[]};
const files=['skin.webp','valley.mp3','hum.mp3','riverbank.mp3','lapped.mp3','shore.mp3'] as const;
export type BankMedia=Record<typeof files[number],string>;
function local(path:string){return new URL(/* @vite-ignore */ path,import.meta.url).href;}

export function bankMedia(){
  const urls={} as BankMedia,allocated:string[]=[];
  let closed=false;
  async function prepare(){
    if(typeof __RIVER_MEDIA__==='undefined'){
      for(const name of files)urls[name]=local(name);
      return;
    }
    const {name,sizes}=__RIVER_MEDIA__;
    const response=await fetch(local(name));
    if(!response.ok)throw Error('River media '+response.status);
    const data=await response.blob();
    if(closed)return;
    if(sizes.reduce((n,k)=>n+k,0)!==data.size)throw Error('Truncated river media');
    let at=0;
    files.forEach((key,i)=>{
      const next=at+sizes[i];
      const url=URL.createObjectURL(data.slice(at,next,i===0?'image/webp':'audio/mpeg'));
      allocated.push(url);
      urls[key]=url+'#'+key;
      at=next;
    });
  }
  return {urls,ready:prepare(),dispose(){
    closed=true;
    for(const src of allocated)URL.revokeObjectURL(src);
    allocated.length=0;
  }};
}
