const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./parts-D12ytYcl.css","./atlasView-BQWaDERy.css","./room-DJ6H6zpf.css","./pictures-DGWCiRjE.css","./europe-BEYJGXf2.css","./pilot-MXtZB9BC.css","./lesson-CDpmn-XO.css","./bench-DKtgyPg_.css"])))=>i.map(i=>d[i]);
var e=[`января`,`февраля`,`марта`,`апреля`,`мая`,`июня`,`июля`,`августа`,`сентября`,`октября`,`ноября`,`декабря`],t=[`январь`,`февраль`,`март`,`апрель`,`май`,`июнь`,`июль`,`август`,`сентябрь`,`октябрь`,`ноябрь`,`декабрь`],n=Math.floor;function r(e){let t=/^(-?\d{1,4})-(\d{2})-(\d{2})$/.exec(e);if(!t)throw Error(`not a date: ${e}`);return{y:+t[1],m:+t[2],d:+t[3]}}var i=(e,t=2)=>String(e).padStart(t,`0`),a=e=>`${i(e.y,4)}-${i(e.m)}-${i(e.d)}`;function o(e){let t=n((14-e.m)/12),r=e.y+4800-t,i=e.m+12*t-3;return e.d+n((153*i+2)/5)+365*r+n(r/4)-n(r/100)+n(r/400)-32045}function s(e){let t=e+32044,r=n((4*t+3)/146097),i=t-n(146097*r/4),a=n((4*i+3)/1461),o=i-n(1461*a/4),s=n((5*o+2)/153);return{d:o-n((153*s+2)/5)+1,m:s+3-12*n(s/10),y:100*r+a-4800+n(s/10)}}function c(e){let t=e+32082,r=n((4*t+3)/1461),i=t-n(1461*r/4),a=n((5*i+2)/153);return{d:i-n((153*a+2)/5)+1,m:a+3-12*n(a/10),y:r-4800+n(a/10)}}var l=e=>o(r(e)),u=e=>a(s(e)),d=e=>c(l(e));function f(e){let t=r(e);return l(e)-o({y:t.y,m:1,d:1})+1}function p(e){if(!e)return null;let t=/^(\d{1,2}):(\d{2})$/.exec(e);if(!t)throw Error(`not a time: ${e}`);return+t[1]+t[2]/60}var m=e=>{let t=Math.round(e*60);return`${i(n(t/60)%24)}:${i(t%60)}`};function h(t,n=` г.`,i=!0){let a=r(t),o=d(t);return!i||t>=`1918-02-14`?`${a.d} ${e[a.m-1]} ${a.y}${n}`:o.y===a.y?o.m===a.m?`${o.d} (${a.d}) ${e[o.m-1]} ${a.y}${n}`:`${o.d} ${e[o.m-1]} (${a.d} ${e[a.m-1]}) ${a.y}${n}`:`${o.d} ${e[o.m-1]} ${o.y}${n} (${a.d} ${e[a.m-1]} ${a.y}${n})`}var g=(t,n)=>t.m===n.m?`${t.d}–${n.d} ${e[t.m-1]}`:`${t.d} ${e[t.m-1]} — ${n.d} ${e[n.m-1]}`;function _(t,n,i=` г.`,a=!0){if(!n||n===t)return h(t,i,a);let o=r(t),s=r(n),c=d(t),l=d(n);if(a&&n>=`1918-02-14`){if(t<`1918-02-14`)return`${h(t,i)} — ${h(n,i)}`;a=!1}return a?c.y!==s.y||c.y!==l.y||o.y!==s.y?`${h(t,i)} — ${h(n,i)}`:c.m===l.m&&o.m===s.m&&c.m===o.m?`${c.d}–${l.d} (${o.d}–${s.d}) ${e[c.m-1]} ${o.y}${i}`:`${g(c,l)} (${g(o,s)}) ${o.y}${i}`:o.y===s.y?`${g(o,s)} ${o.y}${i}`:`${h(t,i,!1)} — ${h(n,i,!1)}`}function v(e,t,n=` г.`,r=!0,i){if(!i||!r||!t||t===e)return _(e,t,n,r&&i?.start!==`gregorian`);let a=i.start===`dual`,o=i.end===`dual`;return a===o?_(e,t,n,a):`${h(e,n,a)} — ${h(t,n,o)}`}function y(e,n,i=` г.`,a=!0){let o=a&&e<`1918-02-14`?d(e):r(e),s=a&&(n??e)<`1918-02-14`?d(n??e):r(n??e);return o.y===s.y?o.m===s.m?`${t[o.m-1]} ${o.y}${i}`:`${t[o.m-1]} — ${t[s.m-1]} ${o.y}${i}`:`${t[o.m-1]} ${o.y}${i} — ${t[s.m-1]} ${s.y}${i}`}var b=e=>!!e&&typeof e==`object`&&(e.kind===`chapter`||e.kind===`event`||e.kind===`node`)&&typeof e.id==`string`,x=e=>!!e&&typeof e==`object`&&typeof e.sourceId==`string`&&typeof e.citationDetail==`string`;function S(e){if(!e||typeof e!=`object`)return null;let t=e,n=(Array.isArray(t.threads)?t.threads:[]).flatMap(e=>{let t=e;return t&&typeof t.id==`string`&&typeof t.title==`string`&&Array.isArray(t.items)?[{id:t.id,title:t.title,items:t.items.filter(b)}]:[]}),r=(Array.isArray(t.causes)?t.causes:[]).flatMap(e=>{let t=e;return t&&typeof t.id==`string`&&b(t.from)&&b(t.to)&&typeof t.text==`string`&&Array.isArray(t.provenance)&&t.provenance.length&&t.provenance.every(x)?[t]:[]});return n.length||r.length?{threads:n,causes:r}:null}function C(e,t){let n=e=>e.kind===t.kind&&e.id===t.id,r=e?.causes??[];return{out:r.filter(e=>n(e.from)),in:r.filter(e=>n(e.to))}}var w=(e,t)=>(e?.threads??[]).filter(e=>e.items.some(e=>e.kind===t.kind&&e.id===t.id)),T=Math.PI/180,E=180/Math.PI,D=6371,O=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),k=(e,t,n)=>e+(t-e)*n,A=(e,t,n)=>{let r=O((n-e)/(t-e));return r*r*(3-2*r)},j=e=>{let t=O(e);return t*t*t*(t*(6*t-15)+10)},ee=(e,t,n)=>e+(((t-e)%360+540)%360-180)*n;function M(e,t){let n=e*T,r=t*T,i=Math.cos(n);return[i*Math.cos(r),Math.sin(n),-i*Math.sin(r)]}function N(e){let t=Math.hypot(e[0],e[1],e[2])||1;return{lat:Math.asin(O(e[1]/t,-1,1))*E,lng:Math.atan2(-e[2],e[0])*E}}var te=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],P=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function ne(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var re=(e,t)=>Math.atan2(Math.hypot(...P(e,t)),te(e,t));function ie(e,t,n){let r=re(e,t);if(r<1e-9)return[e[0],e[1],e[2]];let i=Math.sin(r),a=Math.sin((1-n)*r)/i,o=Math.sin(n*r)/i;return ne([e[0]*a+t[0]*o,e[1]*a+t[1]*o,e[2]*a+t[2]*o])}var ae=(e,t)=>re(M(e.lat,e.lng),M(t.lat,t.lng))*D;function oe(e){let t=e.replace(`#`,``),n=parseInt(t.length===3?t.split(``).map(e=>e+e).join(``):t,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}var se=(e,t,n)=>[k(e[0],t[0],n),k(e[1],t[1],n),k(e[2],t[2],n)],ce={synchrony:[`synchrony`,`artworks`],people:[`people`,`chronicle`],battles:[`battles`,`fieldThings`],army:[`forces`,`arms`,`equipment`,`uniforms`],lessons:[`lessons`,`fires`,`archive`],story:[]};({synchrony:[`provenance`],story:[`caption`]}).synchrony;var F=(e,t)=>{let n={...e};for(let t of Object.keys(e))delete e[t];for(let r of t.order){let i=r in t.fields?t.fields[r]:n[r];i!==void 0&&(e[r]=i)}for(let t of Object.keys(n))t in e||(e[t]=n[t])},le=Object.keys(ce);function ue(e){return Array.isArray(e)?e:(e.ids?e.ids.split(`
`):[]).map((t,n)=>[t,e.at[n]===`-`?``:le[Number(e.at[n])]])}function de(e){let t=e.people.map(({stops:e,...t})=>e?{...t,stops:e.map(([e,t,n,r,i])=>({from:e,...t?{to:t}:{},place:{name:n,coord:{lat:r,lng:i}}}))}:t),n=e.events.map(([e,t,n,r,i,a,o,s])=>({id:e,kind:t,date:n,title:r,...i?{battleId:i}:{},...a===void 0?{}:{place:{name:a,coord:{lat:o,lng:s}}}})),{grid:r,...i}=e,a=Object.entries(r).flatMap(([e,t])=>Object.entries(t).flatMap(([t,n])=>Array.from({length:n},()=>({chapterId:e,regionId:t}))));return{...i,people:t,events:n,nodes:a}}var fe=(e,t)=>{let n={};for(let r of t)e[r]!==void 0&&(n[r]=e[r]);return n},pe=e=>({name:e.name,coord:e.coord});function me(e){let t=e.realm?.title;return(e.posts??[]).filter(e=>!!t&&e.post===t&&(e.from||e.to)).map(e=>({...e.from?{from:e.from}:{},...e.to?{to:e.to}:{}}))}function he(e,t,n){return e.realm?(e.reign??[]).some(e=>(!e.from||n(e.from)<=t)&&(!e.to||t<=n(e.to))):!1}function ge(e){return{people:(e.people??[]).map(e=>({...fe(e,[`id`,`short`,`side`,`rank`]),...e.realm?{realm:fe(e.realm,[`title`,`realm`,`seat`]),reign:me(e),...e.figure?{figure:fe(e.figure,[`drawing`,`over`,`hair`,`stars`])}:{}}:{},...e.stops?.length?{stops:e.stops.map(e=>({...fe(e,[`from`,`to`]),place:pe(e.place)}))}:{}})),events:(e.chronicle??[]).map(e=>({...fe(e,[`id`,`kind`,`date`,`title`,`battleId`]),...e.place?{place:pe(e.place)}:{}})),nodes:(e.synchrony??[]).map(e=>fe(e,[`chapterId`,`regionId`])),battles:(e.battles??[]).map(e=>({...fe(e,[`id`,`name`,`chapterId`,`date`,`centre`,`extentKm`]),sides:[...new Set(e.units.map(e=>e.side))],phases:e.phases.length}))}}function _e(e,t){for(let n of e){let e=t[String(n.battleId)];if(e)for(let[t,r]of Object.entries(e))(t===`source`||t===`heights`)&&n[t]&&typeof n[t]==`object`?Object.assign(n[t],r):n[t]=r}}function ve(e,t,n){for(let[n,r]of Object.entries(t))n!==`sources`&&n!==`chapterParts`&&n!==`epoch`&&n!==`groundParts`&&(e[n]=r);let r=t.chapterParts;if(r)for(let t of e.chapters??[]){let e=r[String(t.id)];if(!e)continue;Object.keys(e.fields).length&&F(t,e);let n=t.narrativeBeats;e.beats?.forEach((e,t)=>{e&&n?.[t]&&F(n[t],e)})}let i=new Map((e.sources??[]).map(e=>[e.id,e]));for(let e of t.sources??[])i.has(e.id)||i.set(e.id,e);e.sources=[...i.values()].sort((e,t)=>(n.get(e.id)??1/0)-(n.get(t.id)??1/0))}var ye=.46,be=e=>ye+.15999999999999998*O((e-1500)/1e3),xe=.0012,I=14,L=e=>5+e/1e3*.15,Se={"solid-advance":9,"flank-maneuver":8,"retreat-dashed":8,"partisan-raid":4,"supply-train":4,journey:4,"character-path":4,expedition:5,diffusion:6,provenance:4},Ce=e=>l(e.start)+(p(e.time)??12)/24;function we(e){let t=[];e.forEach((e,n)=>{let r=e.timelineEnd-e.timelineStart,i=e.camera;e.narrativeBeats.forEach((a,o)=>{i=a.camera??(o===0?e.camera:i);let s=a.date??e.date;t.push({index:t.length,t:e.timelineStart+a.timeOffset*r,chapterIndex:n,beatInChapter:o,chapter:e,beat:a,camera:i,day:Ce(s),hour:p(s.time)??12,precision:s.precision,seconds:a.durationSec??I,what:a.what??e.title,where:a.where??e.place,moodId:e.mood,travel:ye})})});for(let e=0;e<t.length-1;e++){let n=t[e].camera.target,r=t[e+1].camera.target;t[e].travel=be(ae({lat:n.lat,lng:n.lng},{lat:r.lat,lng:r.lng}))}return t}function R(e){return t=>{let n=0;for(;n<e.length-1&&e[n+1].t<=t;)n++;let r=e[n],i=e[n+1];if(!i)return r.day;let a=i.t-(i.t-r.t)*r.travel;return t<a?r.day:k(r.day,i.day,O((t-a)/(i.t-a)))}}function Te(e){return t=>{if(!e.length)return 0;if(t<=e[0].day)return e[0].t;for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(t<=i.day){let e=i.t-(i.t-r.t)*r.travel;return i.day===r.day?e:k(e,i.t,O((t-r.day)/(i.day-r.day)))}}return e[e.length-1].t}}var z=(e,t,n,r)=>[e[0]*n+t[0]*r,e[1]*n+t[1]*r,e[2]*n+t[2]*r],B=(e,t)=>Math.sqrt(Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]));function Ee(e){let t=e.path.map(e=>M(e.lat,e.lng)),n=[0];for(let e=1;e<t.length;e++)n.push(n[e-1]+re(t[e-1],t[e]));let r=n.map(e=>e/(n[n.length-1]||1)),i=[],a=[];for(let e=0;e<t.length-1;e++){a.push(i.length);let n=t[e],r=t[e+1],o=re(n,r);if(o<1e-9)continue;let s=t[e-1],c=t[e+2];(!s||re(s,n)<1e-9)&&(s=z(n,r,2,-1)),(!c||re(c,r)<1e-9)&&(c=z(r,n,2,-1));let l=B(s,n),u=l+B(n,r),d=u+B(r,c),f=Math.max(1,Math.ceil(o/xe));for(let e=0;e<f;e++){let t=l+(u-l)*(e/f),a=z(s,n,(l-t)/l,t/l),o=z(n,r,(u-t)/(u-l),(t-l)/(u-l)),p=z(r,c,(d-t)/(d-u),(t-u)/(d-u)),m=z(a,o,(u-t)/u,t/u),h=z(o,p,(d-t)/(d-l),(t-l)/(d-l));i.push(ne(z(m,h,(u-t)/(u-l),(t-l)/(u-l))))}}a.push(i.length),i.push(t[t.length-1]);let o=[0];for(let e=1;e<i.length;e++)o.push(o[e-1]+re(i[e-1],i[e]));let s=o[o.length-1]||1,c=o.map(e=>e/s);return{points:i,along:c,lengthKm:s*D,atWaypoint:a.map(e=>c[e]),byLegs:r}}function De(e,t){if(t<=e[0].along)return e[0].men;for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(t<=i.along)return i.along===r.along?i.men:k(r.men,i.men,(t-r.along)/(i.along-r.along))}return e[e.length-1].men}function Oe(e,t,n){let{points:r,along:i,lengthKm:a,atWaypoint:o,byLegs:s}=Ee(e),c=e=>{let t=s.findIndex(t=>Math.abs(t-e)<1e-5);if(t>=0)return o[t];for(let t=0;t<s.length-1;t++)if(e<=s[t+1])return k(o[t],o[t+1],(e-s[t])/(s[t+1]-s[t]||1));return 1},u=`faction`in e?t.factions.find(t=>t.id===e.faction)??null:null,d=`faction`in e?u?.color??`parchment`:e.color??`parchment`,f=`strength`in e&&e.strength?.length?e.strength.map(e=>({along:c(e.along),men:e.men})):null,p=e.path.length-1,m=[];return e.path.forEach((t,r)=>{let i=t.date?l(t.date):t.at===void 0?r===0?n(e.progressStart):r===p?n(e.progressEnd):null:n(t.at);i!==null&&m.push({day:i,along:o[r]})}),{id:e.id,label:e.label,style:e.style,color:d,faction:u,points:r,along:i,lengthKm:a,widthKm:f?i.map(e=>L(De(f,e))):null,strength:f,keys:m,next:null,operational:`scale`in e&&e.scale===`operational`,unitId:`unitId`in e?e.unitId??null:null}}function V(e,t){let n=e.keys;if(!n.length||t<n[0].day)return-1;for(let e=0;e<n.length-1;e++){let r=n[e],i=n[e+1];if(t<=i.day)return i.day===r.day?i.along:k(r.along,i.along,(t-r.day)/(i.day-r.day))}return n[n.length-1].along}function ke(e,t){let n=V(e,t);if(n<0)return null;let r=e.along,i=0,a=r.length-1;for(;a-i>1;){let e=i+a>>1;r[e]<=n?i=e:a=e}let o=r[a]>r[i]?O((n-r[i])/(r[a]-r[i])):0,s=ie(e.points[i],e.points[a],o),c=e.points[Math.min(e.points.length-1,a+3)];return{at:N(s),ahead:N(c)}}function Ae(e,t){if(!e.strength)return 0;let n=e.strength[0].men;for(let r of e.strength)if(r.along<=t+1e-6)n=r.men;else break;return n}var je=e=>Se[e],Me=(e,t)=>Number(e.later??!1)-Number(t.later??!1)||l(e.date.start)-l(t.date.start)||e.id.localeCompare(t.id),Ne=4e3;function Pe(e,t,n){let r=[...e.chapters].sort((e,t)=>e.order-t.order),i=we(r),a=Te(i),o=R(i),s=[...e.vectors??[],...r.flatMap(e=>e.vectors)].map(t=>Oe(t,e,o));for(let e of s){if(!e.strength||!e.keys.length)continue;let t=e.points[e.points.length-1],n=e.keys[e.keys.length-1].day;e.next=s.find(r=>r!==e&&r.strength&&r.faction===e.faction&&r.keys.length>0&&r.keys[0].day>=n&&re(t,r.points[0])*6371<60)??null}let c=new Map,u=[];r.forEach((e,t)=>{for(let n of e.places??[])c.has(n.id)||(c.set(n.id,t),u.push(n))});let d=new Map((e.moods??[]).map(e=>[e.id,e])),f=new Map,p=new Map,m=[],h=(t,n)=>{let i=e.regions.find(e=>e.id===t),a=r[n]?.id;return i?i.stands?.find(e=>e.chapterId===a)?.place??i.place:null},g=e=>{let t=f.get(e.sourceId);return{source_type:t?.sourceType??`academic_monograph`,author_or_institution:t?.authorOrInstitution??``,title:t?.title??e.sourceId,citation_detail:e.citationDetail,certainty:e.certainty,...t?.url?{url:t.url}:{}}},_=t?de(t.core.inventory):ge(e),v=(e,t)=>l(e.date.start)-l(t.date.start)||e.id.localeCompare(t.id),y=new Map(_.people.map(e=>[e.id,e])),b=[..._.events].sort(v),x=new Map(_.battles.map(e=>[e.id,e])),C=r.map(e=>_.nodes.filter(t=>t.chapterId===e.id)),w=new Map,T=new Map,E=new Map,D=new Map,k=new Map,A=new Map,j=[],ee=new Map,te=new Map,P=new Set(t?[]:le),ne=(e,t)=>{e.clear();for(let[n,r]of t)e.set(n,r)},ae=()=>{ne(f,e.sources.map(e=>[e.id,e])),ne(p,e.synchrony.map(e=>[e.id,e])),m=r.map(t=>e.synchrony.filter(e=>e.chapterId===t.id).sort(Me)),ne(w,(e.people??[]).map(e=>[e.id,e])),ne(T,(e.forces??[]).map(e=>[e.id,e])),ne(E,(e.equipment??[]).map(e=>[e.id,e])),ne(D,(e.uniforms??[]).map(e=>[e.id,e])),ne(k,(e.battles??[]).map(e=>[e.id,e])),A.clear();for(let t of e.forces??[])if(t.parentId){let e=A.get(t.parentId)??[];e.push(t),A.set(t.parentId,e)}j.length=0,j.push(...[...e.chronicle??[]].sort(v));let t=P.has(`people`)?e.people??[]:_.people;te=new Map(t.map(e=>[e.id,(e.stops??[]).map(e=>({s:e,a:l(e.from),b:l(e.to??e.from)+1}))])),ee.clear();for(let t of e.synchrony)for(let e of t.people??[]){let n=ee.get(e)??[];n.push(t),ee.set(e,n)}};ae();let oe=S(n??t?.core.epoch),se=new Map((t?.core.library??e.sources.map(e=>[e.id,``])).map(([e],t)=>[e,t])),ce=new Map(t?.core.library??[]),F=new Set,ue=new Map,fe=new Map,pe=new Set,me=n=>{let r=fe.get(n);return r||(r=t.read(n).then(r=>{if(P.has(n))return;ve(e,r,se),r.epoch!==void 0&&(oe=S(r.epoch));let i=t.core.grounds?.grounds;r.groundParts&&Array.isArray(i)&&_e(i,r.groundParts),P.add(n),ae();for(let e of pe)e(n)}),fe.set(n,r),r.catch(()=>fe.delete(n))),r};return{pkg:e,get epoch(){return oe},chapters:r,beats:i,tracks:s,places:u,placeChapter:c,seconds:i.reduce((e,t)=>e+t.seconds,0),moods:d,tOfDay:a,dayOfT:o,dual:e.calendar===`julian-gregorian`,regions:e.regions,nodes:p,nodesOf:e=>m[e]??[],regionPlace:h,source:e=>f.get(e),provenance:g,people:w,forces:T,equipment:E,uniforms:D,battles:k,chronicle:j,childrenOf:e=>A.get(e)??[],personAt:(e,t)=>{let n=te.get(e);if(!n||!n.length||t<n[0].a)return null;for(let e=0;e<n.length;e++){let r=n[e],i=n[e+1];if(t<r.b)return{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:i?.s??null,moving:!1};if(i&&t<i.a){if(i.a-r.b>8)return t<r.b+3?{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:i.s,moving:!1}:null;let e=O((t-r.b)/Math.max(.5,i.a-r.b));return{at:N(ie(M(r.s.place.coord.lat,r.s.place.coord.lng),M(i.s.place.coord.lat,i.s.place.coord.lng),e)),stop:r.s,next:i.s,moving:!0}}}let r=n[n.length-1];return t<r.b+3?{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:null,moving:!1}:null},nodesOfPerson:e=>ee.get(e)??[],roster:y,events:b,fields:x,gridOf:e=>C[e]??[],has:(...e)=>e.every(e=>P.has(e)),need:(...e)=>t?Promise.all(e.filter(e=>!P.has(e)).map(me)).then(()=>void 0):Promise.resolve(),shelvesOf:e=>{let t=new Set;for(let n of e){let e=ce.get(n);e&&!P.has(e)&&t.add(e)}return[...t]},soon:(...e)=>{if(t)for(let t of e)P.has(t)||fe.has(t)||F.has(t)||Date.now()-(ue.get(t)??-1/0)<Ne||(F.add(t),setTimeout(()=>{F.delete(t),me(t).catch(()=>{ue.set(t,Date.now())})},0))},onShelf:e=>(pe.add(e),()=>pe.delete(e))}}function Fe(e,t){let n=e.pkg.strengthCounter?.factionId,r=n?e.tracks.filter(e=>e.strength&&e.faction?.id===n&&e.keys.length):[];if(!r.length)return null;let i=new Set(r.map(e=>e.next).filter(Boolean)),a=e.dayOfT(t),o=Math.min(...r.map(e=>e.keys[0].day)),s=Math.max(...r.map(e=>e.keys[e.keys.length-1].day)),c=0;for(;c<e.beats.length-1&&e.beats[c+1].t<=t;)c++;let l=e.beats.find(t=>t.chapterIndex===e.beats[c]?.chapterIndex)?.day??a;if(a<o||l>s)return null;let u=0,d=0,f=-1;for(let e of r){if(i.has(e))continue;let t=e;for(;t.next&&a>=t.next.keys[0].day;)t=t.next;let n=Ae(t,Math.max(0,V(t,a)));u+=n;let r=e.strength[0].men;r>f&&(f=r,d=n)}return{total:u,main:d}}var Ie=[[1,49],[25,47],[51,47],[69,50],[84,53.5],[100,58],[121,65],[140,70],[161,76],[196,88],[244,82],[263,74],[283,68],[298,63],[314,58],[329,54],[344,51.5]],Le={by:14,lng:-8,width:24},Re=[[45.3,6.9,.9,.9,36],[46.5,9.4,.6,1.8,36],[47,12.6,.55,1.8,34],[42.7,.6,.35,1.3,30],[43.3,42.2,.5,1.3,36],[42.5,45.2,.5,1.3,36],[39.8,42.8,1.2,2.4,18],[49.2,20,.35,.9,20],[48.4,23.7,.4,.9,13],[47.4,25,.6,.55,14],[46.4,26,.6,.4,12],[45.5,25.2,.28,.8,18],[45.4,23.4,.3,.8,19],[42.7,24.7,.22,1.3,15],[42,23.6,.35,.5,19],[44.3,16.7,.45,.8,13],[42.9,19.2,.5,.8,17],[61.3,8.2,1.2,1.3,18],[67,16,1.8,2.2,14],[61,59.2,4,1.2,6]],ze=3.5,Be=.8;function Ve(e){let t=((e-1)%365+365)%365+1,n=Ie.length-1;for(;n>0&&Ie[n][0]>t;)n--;let r=Ie[n],i=Ie[(n+1)%Ie.length],a=i[0]>r[0]?i[0]:i[0]+365;return k(r[1],i[1],A(0,1,(t-r[0])/(a-r[0])))}function He(e,t){let n=e-Le.by*Math.exp(-(((t-Le.lng)/Le.width)**2));for(let[r,i,a,o,s]of Re)n+=s*Math.exp(-(((e-r)/a)**2)-((t-i)/o)**2);return n}var Ue=(e,t,n)=>A(n-ze,n+ze,He(e,t)),We=(e,t,n)=>Ue(t,n,Ve(e))>.5;function Ge(e,t,n,r){let i=Ve(e),a=He(t,n),o=Ue(t,n,i),s=O(r/Be)*(1-A(6,11,i-a));if(s<=o)return{line:i,cover:o};let c=.5-Math.sin(Math.asin(1-2*s)/3);return{line:a+ze-2*ze*c,cover:s}}var Ke=e=>Number.isInteger(e)?`${e}.`:`${e}`,qe=`
float snowCover(float lat, float lng, float line, float torn, float rough){
 vec2 e = vec2((lng - ${Ke(Le.lng)}) / ${Ke(Le.width)}, 0.);
 float c = lat - ${Ke(Le.by)} * exp(-e.x * e.x), m = 0.;
${Re.map(([e,t,n,r,i])=>`  e = vec2((lat - ${Ke(e)}) / ${Ke(n)}, (lng - ${Ke(t)}) / ${Ke(r)}); m += ${Ke(i)} * exp(-dot(e, e));`).join(`
`)}
  return smoothstep(line - ${Ke(ze)}, line + ${Ke(ze)}, c + m + torn + rough * min(m * .1, 1.));
}`,Je=[[1,.9],[95,.8],[128,.12],[160,0],[186,.12],[222,.45],[257,.62],[288,.8],[320,.92]];function Ye(e){let t=((e-1)%365+365)%365+1,n=Je.length-1;for(;n>0&&Je[n][0]>t;)n--;let r=Je[n],i=Je[(n+1)%Je.length],a=i[0]>r[0]?i[0]:i[0]+365;return k(r[1],i[1],A(0,1,(t-r[0])/(a-r[0])))}var Xe=35,Ze={haze:[.72,.62,.5],rim:[1,.8,.55],exposure:1,tint:[.56,.52,.42],snow:0,snowLine:90,saturation:1,embers:0},Qe={haze:[.62,.72,.84],rim:[.62,.78,1],exposure:1,tint:[.65,.7,.76],snow:0,snowLine:90,saturation:.65,embers:0};function $e(e){let t=e.camera;return{lat:t.target.lat,lng:t.target.lng,distance:t.distance,pitch:t.pitch,bearing:t.bearing,fov:t.fov??Xe}}function et(e,t){let n=A(0,1,t);return{...e,distance:e.distance*(1-.045*n),bearing:e.bearing+2.4*n}}function tt(e,t,n){let r=M(e.lat,e.lng),i=M(t.lat,t.lng),a=re(r,i)*D,o=Math.sin(Math.PI*n),s=Math.min(2600,a*.42+Math.abs(e.distance-t.distance)*.12),c=N(ie(r,i,n));return{lat:c.lat,lng:c.lng,distance:k(e.distance,t.distance,n)+s*o,pitch:k(e.pitch,t.pitch,n)-Math.min(14,a/90)*o,bearing:ee(e.bearing,t.bearing,n),fov:k(e.fov,t.fov,n)}}function nt(e,t){let n=e.moods.get(t);return n?{haze:oe(n.air.haze),rim:oe(n.air.rim),exposure:n.air.exposure,tint:oe(n.ground.tint),snow:n.ground.snow,snowLine:90,saturation:n.ground.saturation,embers:n.particles.embers}:Ze}var rt=(e,t,n)=>({haze:se(e.haze,t.haze,n),rim:se(e.rim,t.rim,n),exposure:k(e.exposure,t.exposure,n),tint:se(e.tint,t.tint,n),snow:k(e.snow,t.snow,n),snowLine:k(e.snowLine,t.snowLine,n),saturation:k(e.saturation,t.saturation,n),embers:k(e.embers,t.embers,n)});function it(e,t){let n=nt(e,t.moodId),{target:r}=t.camera,{line:i,cover:a}=Ge(f(u(Math.floor(t.day))),r.lat,r.lng,n.snow),o=O(n.snow/Be);return{...n.snow>=.3?rt(Ze,n,O(a/o)):rt(n,Qe,.75*O(a-o)),embers:n.embers,snow:Be*a,snowLine:i}}var at=new WeakMap;function ot(e,t){let n=at.get(e);return n||at.set(e,n=e.beats.map(t=>it(e,t))),n[t]}function st(e,t,n,r){let i=u(Math.floor(e));return n&&(t.precision===`month`||t.precision===`season`||t.precision===`year`)?y(i,void 0,``,r):h(i,``,r)}function ct(e,t){let n=e.beats,r=0;for(;r<n.length-1&&n[r+1].t<=t;)r++;return r}function lt(e,t){let n=O(t),r=ct(e,n),i=e.beats[r],a=e.beats[r+1]??null,o=a?a.t:1,s=a?o-(o-i.t)*i.travel:o,c=n<s||!a,l=s>i.t?O((n-i.t)/(s-i.t)):1,d=a&&!c?O((n-s)/(o-s)):0,p=j(d),h=et($e(i),l),g=a&&!c?tt(h,$e(a),p):h,_=e.dayOfT(n),v=a?k(i.hour,a.hour,p):i.hour,y=a&&p>=.5?a:i,b=c?1:p<.5?1-A(.02,.3,p):A(.7,.98,p),x=a!==null&&Math.floor(i.day)===Math.floor(a.day),S=c||p>.92,C=a?rt(ot(e,r),ot(e,r+1),p):ot(e,r),w=y.where.coord,T=b>=1?{lat:w.lat,lng:w.lng}:N(ie(M(g.lat,g.lng),M(w.lat,w.lng),b));return{t:n,key:y,chapterIndex:y.chapterIndex,flight:d,held:l,titles:b,quote:y.beat.pullQuoteNodeId?e.nodes.get(y.beat.pullQuoteNodeId)??null:null,chapterTitles:a&&!c&&i.chapterIndex!==a.chapterIndex?b:1,pose:g,day:_,when:st(c?i.day:_,y,S,e.dual),hour:c&&i.precision===`hour`||x&&i.precision===`hour`&&a.precision===`hour`?m(v):null,what:y.what,where:y.where,at:T,caption:y.beat.caption,sun:{dayOfYear:f(u(Math.floor(_))),hour:v,lng:g.lng},air:C,lines:e.tracks.map(e=>({id:e.id,progress:V(e,_)})),strength:Fe(e,n)}}var ut=2,dt=class{ix;t=0;playing=!1;target=0;flight=null;glide=null;settle=null;last;constructor(e,t=0){this.ix=e,this.t=this.target=O(t),this.last=lt(e,this.t),this.last.caption===void 0&&!e.has(`story`)&&e.need(`story`).catch(()=>{})}get frame(){return this.last}get busy(){return this.playing||this.flight!==null||this.glide!==null||this.settle!==null||Math.abs(this.target-this.t)>1e-6}get aim(){return this.target}play(){this.t>=1&&(this.t=this.target=0),this.flight=null,this.glide=null,this.playing=!0}pause(){this.playing=!1}toggle(){this.playing?this.pause():this.play()}scrubTo(e){this.flight&&=(this.settle={from:this.last.pose,w:0},null),this.playing=!1,this.glide=null,this.target=O(e)}glideTo(e){let t=O(e);if(this.playing=!1,this.flight=null,Math.abs(t-this.t)<1e-6){this.glide=null,this.target=t;return}let n=O(Math.abs(t-this.t)*this.pace((t+this.t)/2)*.32,.35,1.5);this.glide={t0:this.t,t1:t,elapsed:0,seconds:n},this.target=t}flyTo(e){let t=O(e);Math.abs(t-this.t)<1e-6||(this.playing=!1,this.settle=null,this.glide=null,this.flight={t0:this.t,t1:t,from:this.last.pose,elapsed:0,seconds:O(1.1+5.2*Math.abs(t-this.t),1.1,3.6)},this.target=t)}step(e){let t=this.ix.beats,n=ct(this.ix,this.target+1e-9),r=t[n].t;if(e>0&&n>=t.length-1){this.flyTo(1);return}let i=e>0?n+1:(this.target-r)*this.pace(r)>ut?n:Math.max(0,n-1);this.flyTo(t[i].t)}pace(e){let t=this.ix.beats,n=ct(this.ix,e),r=t[n],i=t[n+1]?.t??1;return r.seconds/Math.max(1e-6,i-r.t)}update(e){this.ix.has(`story`)||this.ix.soon(`story`);let t=Math.min(.1,Math.max(0,e));if(this.flight){let e=this.flight;e.elapsed+=t;let n=j(e.elapsed/e.seconds);this.t=k(e.t0,e.t1,n);let r=lt(this.ix,this.t);return this.last={...r,pose:tt(e.from,lt(this.ix,e.t1).pose,n)},e.elapsed>=e.seconds&&(this.t=e.t1,this.flight=null,this.last=lt(this.ix,this.t)),this.last}if(this.glide){let e=this.glide;e.elapsed+=t,this.t=k(e.t0,e.t1,j(e.elapsed/e.seconds)),e.elapsed>=e.seconds&&(this.t=e.t1,this.glide=null)}else this.playing?(this.target=O(this.target+t/this.pace(this.target)),this.t=this.target,this.t>=1&&(this.playing=!1)):(this.t+=(this.target-this.t)*(1-Math.exp(-t/.085)),Math.abs(this.target-this.t)<2e-5&&(this.t=this.target));let n=lt(this.ix,this.t);return this.settle&&(this.settle.w+=t/.45,this.settle.w>=1?this.settle=null:n={...n,pose:tt(this.settle.from,n.pose,j(this.settle.w))}),this.last=n}},ft=new Set([`2.0`,`2.1`,`2.2`,`2.3`,`2.4`,`2.5`,`2.6`,`2.7`,`2.8`]);function pt(e){let t=e;if(!t||!ft.has(t.schemaVersion)||!Array.isArray(t.chapters)||!t.chapters.length||!Array.isArray(t.sources))throw Error(`Картридж не прочитан: ожидается схема 2.0–2.8 с главами и библиотекой источников.`);return t}function mt(e,t){return Pe(pt(e),void 0,t)}function ht(e,t){if(!e||typeof e!=`object`||!e.cartridge||!e.inventory||!e.library)throw Error(`Ядро картриджа не прочитано.`);e.library=ue(e.library);let n=pt(e.cartridge);return n.synchrony??=[],n.artworks??=[],Pe(n,{core:e,read:t})}var gt={"war-1812":`field/1812-finds.json`};function _t(e,t,n){let r=(Math.floor(t)%1440+1440)%1440,i=u(l(e.date.start)+Math.floor(t/1440)),a=String(Math.floor(r/60)).padStart(2,`0`)+String(r%60).padStart(2,`0`);return`#ground-${e.id}-d${i}-${a}${n?`-`+n:``}`}function vt(e,t){let n=/^#ground-([a-z0-9-]+)-d(\d{4}-\d{2}-\d{2})-([01]\d|2[0-3])([0-5]\d)(?:-([a-z0-9-]+))?$/.exec(e);if(!n)return;let r=n[1],i=n[2],a=t.get(r);if(a&&u(l(i))===i)return{id:r,minutes:(l(i)-l(a.date.start))*1440+Number(n[3])*60+Number(n[4]),eyes:n[5]??``}}var yt=`[a-z][a-z0-9]*(?:-18(?:12|25))?`;function bt(e){let t=/^#(read|film)-([a-z][a-z0-9-]*)$/.exec(e);return t?{kind:`place`,how:t[1]===`film`?`film`:`read`,id:t[2]}:null}function xt(e){let t=/^#links-([a-z]+)-([a-z0-9-]+)$/.exec(e);if(t)return{kind:`links`,ref:{kind:t[1],id:t[2]}};let n=/^#film(?:-([a-z][a-z0-9]*))?$/.exec(e);if(n)return n[1]?{kind:`film`,battle:n[1]}:{kind:`film`};let r=RegExp(`^#ground(?:-(${yt}))?(?:-(\\d{4}))?(?:-([a-z]+))?$`).exec(e);if(r){let e={kind:`ground`,eyes:r[3]??``};return r[1]&&(e.battle=r[1]),r[2]&&(e.time=r[2]),e}let i=RegExp(`^#plan-(${yt})(?:-(\\d{4}))?$`).exec(e);if(i)return i[2]?{kind:`plan`,battle:i[1],time:i[2]}:{kind:`plan`,battle:i[1]};let a=/^#scene-([a-z0-9-]+)$/.exec(e);return a?{kind:`scene`,id:a[1]}:null}var St=`1812-09-07`,Ct=e=>600+Math.round(4*e.centre.lng),wt={smolensk:[`dnieper-gate`,`smolensk-wall`,`smolensk-bridge`],moscow:[`kremlin`,`kitay-gorod`,`trading-rows`,`moskvoretsky-bridge`],petersburg:[`admiralty`,`senate`,`winter-palace`,`peter-paul-cathedral`,`peter-paul-fortress`]};function Tt(e){if(e.date.start===`1812-09-07`)return e;let t=wt[e.id];if(!t)return e;let n=e.features.filter(e=>t.includes(e.id)),r=`Общий момент выбран редакцией. Часы приближённо показывают местное среднее солнечное время. Ориентиры взяты с планов разных лет. Вид города на этот день условен (U).`;return{id:e.id,centre:e.centre,extentKm:e.extentKm,name:`7 сентября · `+e.name.split(/[.:·]/)[0],chapterId:`borodino`,date:{start:St,precision:`day`},features:n,units:[],hq:[],strengths:[],losses:[],method:r,provenance:n.map(e=>e.provenance),phases:n.map((e,t)=>({time:[`08:00`,`14:00`,`17:00`,`18:00`,`19:00`][t],timeLabel:`Условный час осмотра`,title:e.name,text:r,provenance:e.provenance,evidence:`reconstruction`}))}}var Et=e=>[`borodino`,`smolensk`,`austerlitz`].includes(e),Dt=[[/папирос|самокрут|сигар|papiros/i,`cigarette`],[/трубк/i,`pipe`],[/стакан|самовар|samovar/i,`glass`],[/чашк/i,`cup`],[/поднос/i,`tray`],[/хлеб|chai|obed|булк/i,`bread`],[/перо|pero|ручк|карандаш/i,`pen`],[/гармон/i,`accordion`],[/винтовк|ружь/i,`rifle`],[/метл/i,`broom`],[/кочерг/i,`poker`],[/трубка телефон/i,`receiver`],[/pyaltsy|пяльц|иголк|шить/i,`needle`],[/marka|деньг|монет|рубл/i,`coins`],[/башмак|сапог/i,`hammer`],[/шапк|фуражк/i,`cap`],[/книг|knigi|evangelie/i,`book`],[/газет|extrablatt/i,`newspaper`],[/листок|listok|бумаг|записк|zapiska|zayavlenie|protokol|\bakt\b/i,`paper`],[/икон|ikona/i,`icon`],[/флаг|flag/i,`flag`],[/хоругв|khorugv/i,`horugv`]],Ot=new Set([`hold`,`carry`,`carry-two`]),kt=new Set([`talk`,`shout`,`argue`,`read-aloud`,`sell`,`sing`]);function At(e){if(e.holds)return Dt.find(([t])=>t.test(e.holds))?.[1]}function jt(e,t){if(!t?.length||!e.people)return e;let n=new Map,r=new Map(e.people.map(e=>[e.id,e])),i=new Set(e.sources.map(e=>e.id));for(let e of t)if(i.has(e.source.sourceId))for(let t of e.who){let i=r.get(t);if(!i||i.does)continue;let a=(e.with??[]).map(e=>r.get(e)).find(e=>!!e&&e.id!==t&&e.space===i.space),o=At(e),s=e.says&&(kt.has(e.act)||!a)&&e.who.length===1?e.says:void 0,c=Ot.has(e.act)&&!o?`wait`:e.act;n.set(t,[...n.get(t)??[],{act:c,note:{text:e.what.endsWith(`.`)?e.what:e.what+`.`,provenance:[e.source],evidence:e.ours?`reconstruction`:`mentioned`,...e.why?{basis:e.why}:{}},...a?{with:a.id}:{},...o?{holds:o}:{},...e.goal?{goal:e.goal}:{},...e.mind?{mind:e.mind}:{},...s?{says:s}:{}}])}return n.size?{...e,people:e.people.map(e=>n.has(e.id)?{...e,does:n.get(e.id)}:e)}:e}var Mt=(function(){let e=typeof document<`u`&&document.createElement(`link`).relList;return e&&e.supports&&e.supports(`modulepreload`)?`modulepreload`:`preload`})(),Nt=function(e,t){return new URL(e,t).href},Pt={},Ft=function(e){return e.pathname.endsWith(`.css`)},It=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},H=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Nt(t,n);let r=s(t),i=Ft(r);return It(Pt,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:Mt,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{let i=a=>{t.removeEventListener(`load`,i),t.removeEventListener(`error`,i),a.type===`error`?n(Error(`Unable to preload CSS for ${r}`)):e(a)};t.addEventListener(`load`,i),t.addEventListener(`error`,i)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Lt=Object.fromEntries(Object.entries({"lomonosov-lab-1752":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.c).then(e=>e.lomonosov1752),[],import.meta.url),"erebuni-782bc":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.u).then(e=>e.erebuni782),[],import.meta.url),"rome-forum":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.r).then(e=>e.romeForum),[],import.meta.url),"moscow-university-1755":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.o).then(e=>e.moscow1755),[],import.meta.url),"marx-london":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.s).then(e=>e.marxLondon),[],import.meta.url),"mendeleev-1869":()=>H(()=>import(`./timescenes-1905-DS9Yand1.js`).then(e=>e.i).then(e=>e.mendeleev1869),[],import.meta.url),"tauride-duma-1906":()=>H(()=>import(`./timescenes-1905-DS9Yand1.js`).then(e=>e.n).then(e=>e.taurideDuma1906),[],import.meta.url),"winter-palace-1914":()=>H(()=>import(`./timescenes-1905-DS9Yand1.js`).then(e=>e.t).then(e=>e.winterPalace1914),[],import.meta.url),"petrograd-1917":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.c).then(e=>e.petrograd1917),[],import.meta.url),"bloody-sunday-1905":()=>H(()=>import(`./timescenes-1905-DS9Yand1.js`).then(e=>e.o).then(e=>e.bloodySunday1905),[],import.meta.url),"portsmouth-1905":()=>H(()=>import(`./timescenes-1905-DS9Yand1.js`).then(e=>e.r).then(e=>e.portsmouth1905),[],import.meta.url),"zurich-1917":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.t).then(e=>e.zurich1917),[],import.meta.url),"sealed-train-1917":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.o).then(e=>e.sealedTrain1917),[],import.meta.url),"pskov-1917":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.s).then(e=>e.pskov1917),[],import.meta.url),"finland-station-1917":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.u).then(e=>e.finlandStation1917),[],import.meta.url),"khodynka-1896":()=>H(()=>import(`./timescenes-1905-DS9Yand1.js`).then(e=>e.a).then(e=>e.khodynka1896),[],import.meta.url),"vyborg-bread-1917":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.r).then(e=>e.vyborgBread1917),[],import.meta.url),"tauride-february-1917":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.i).then(e=>e.tauride1917),[],import.meta.url),"winter-palace-1917":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.n).then(e=>e.winterPalace1917),[],import.meta.url),"constituent-1918":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.d).then(e=>e.constituent1918),[],import.meta.url),"brest-1918":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.f).then(e=>e.brest1918),[],import.meta.url),"ipatiev-1918":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.l).then(e=>e.ipatiev1918),[],import.meta.url),"sukharevka-1922":()=>H(()=>import(`./timescenes-1917-C2vC35RS.js`).then(e=>e.a).then(e=>e.sukharevka1922),[],import.meta.url),"dostoevsky-1866":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.d).then(e=>e.dostoevsky1866),[],import.meta.url),"novgorod-1270":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.a).then(e=>e.novgorod),[],import.meta.url),"kyiv-988":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.l).then(e=>e.kyiv988),[],import.meta.url),"pushkin-mikhailovskoe-1825":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.i).then(e=>e.pushkin1825),[],import.meta.url),"yasnaya-polyana-1873":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.t).then(e=>e.yasnayaPolyana),[],import.meta.url),"kronstadt-1803":()=>H(()=>import(`./timescenes-1812-7ZbSZbjE.js`).then(e=>e.a).then(e=>e.kronstadt1803),[],import.meta.url),"vienna-belvedere-1759":()=>H(()=>import(`./timescenes-BPAczqbV.js`).then(e=>e.n).then(e=>e.viennaBelvedere1759),[],import.meta.url),"fili-1812":()=>H(()=>import(`./timescenes-1812-7ZbSZbjE.js`).then(e=>e.o).then(e=>e.fili1812),[],import.meta.url),"poklonnaya-1812":()=>H(()=>import(`./timescenes-1812-7ZbSZbjE.js`).then(e=>e.n).then(e=>e.poklonnaya1812),[],import.meta.url),"petrovsky-1812":()=>H(()=>import(`./timescenes-1812-7ZbSZbjE.js`).then(e=>e.r).then(e=>e.petrovsky1812),[],import.meta.url),"tarutino-1812":()=>H(()=>import(`./timescenes-1812-7ZbSZbjE.js`).then(e=>e.t).then(e=>e.tarutino1812),[],import.meta.url),"maloyaroslavets-1812":()=>H(()=>import(`./timescenes-1812-7ZbSZbjE.js`).then(e=>e.i).then(e=>e.maloyaroslavets1812),[],import.meta.url)}).map(([e,t])=>[e,async()=>{let[n,r]=await Promise.all([t(),H(()=>import(`./people.generated-BDQBa4KP.js`),[],import.meta.url)]);return zt(e,n,r.default[e])}])),Rt=new Map;function zt(e,t,n){let r=Rt.get(e);if(r)return r;let i=jt(t,n);return Rt.set(e,i),i}function Bt(e){return/^(Петроград|Ленинград)$/.test(e)?`Петербург`:e}function Vt(e,t){let n=e.find(e=>e.id===t)?.place;if(!n)return[];let r=new Set,i=Bt(n);return e.filter(e=>e.place&&Bt(e.place)===i).sort((e,n)=>e.year-n.year||Number(n.id===t)-Number(e.id===t)||Number(!!e.secondary)-Number(!!n.secondary)).filter(e=>!r.has(e.year)&&(r.add(e.year),!0))}var Ht=e=>e<0?`${-e} до н. э.`:String(e);function Ut(e,t,n,r){let i=document.createElement(`div`);i.className=`cg-switch`,i.setAttribute(`role`,`group`),i.setAttribute(`aria-label`,`Земля 1:1 · города и годы`);let a=(e,t,n,r)=>{let i=document.createElement(`button`);return i.type=`button`,i.textContent=t,i.title=n,i.setAttribute(`aria-label`,n),i.onclick=r,e.append(i),i},o=e=>{i.classList.toggle(`expanded`,e),s.setAttribute(`aria-expanded`,String(e))},s=a(i,`1:1   ▾`,`Города и годы · земля 1:1`,()=>o(!i.classList.contains(`expanded`)));s.className=`cg-switch-toggle`;let c=document.createElement(`div`);c.className=`cg-switch-links`;let l=a(c,``,`К глобусу`,()=>{o(!1),r()});l.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6q7 4 14 0M5 18q7-4 14 0"/></svg>`,l.dataset.globe=``;let u=document.createElement(`div`);u.className=`cg-switch-others`,u.setAttribute(`role`,`group`),u.setAttribute(`aria-label`,`Исторические подборки`);let d=a(u,`К глобусу`,`К глобусу`,()=>{o(!1),r()});d.className=`cg-switch-home`;let f=[],p=(e,t)=>{let n=a(e,t.title,t.title+` · `+Ht(t.year),()=>{o(!1),r(t)}),i=document.createElement(`small`);return i.textContent=Ht(t.year),n.append(i),n.dataset.ground=t.id,f.push(n),n};for(let e of t)e.secondary||p(c,e);let m=(e,t)=>{if(!t.length)return;let n=document.createElement(`section`),r=document.createElement(`h3`);r.textContent=e;let i=document.createElement(`div`);t.sort((e,t)=>e.year-t.year).forEach(e=>p(i,e)),n.append(r,i),u.append(n)},h=new Set;for(let e of n){let n=e.routes.map(e=>t.find(t=>t.id===e)).filter(e=>!!e&&!h.has(e.id));n.forEach(e=>h.add(e.id)),m(e.title,n)}if(m(`Другие места`,t.filter(e=>!h.has(e.id))),s.setAttribute(`aria-expanded`,`false`),u.querySelector(`section`)){let e=a(c,`•••`,`Исторические подборки`,()=>o(!i.classList.contains(`expanded`)));e.className=`cg-switch-more`}i.append(c,u);let g=document.createElement(`div`);g.className=`cg-switch-epochs`,g.setAttribute(`role`,`group`),g.hidden=!0,i.append(g),i.hidden=!f.length,e.append(i),document.addEventListener(`pointerdown`,e=>{i.contains(e.target)||o(!1)}),i.addEventListener(`keydown`,e=>{e.key===`Escape`&&(o(!1),s.focus())});function _(n){i.dataset.mode=t.find(e=>e.id===n)?.engine??(n?`field`:`globe`);for(let e of f)e.setAttribute(`aria-pressed`,String(e.dataset.ground===n));let c=f.find(e=>e.dataset.ground===n);s.textContent=c&&e.classList.contains(`eu-city`)?c.title:c?`1:1 · `+c.title+`  ▾`:`1:1 · Города  ▾`;let l=Vt(t,n);if(g.replaceChildren(),g.hidden=l.length<2,l.length>=2){let e=[...new Set(l.map(e=>e.place))].join(` · `);g.setAttribute(`aria-label`,`${e}: эпохи`);let t=document.createElement(`span`);t.textContent=e,g.append(t);for(let e of l){let t=a(g,Ht(e.year),`${e.place} · ${Ht(e.year)} · ${e.title}`,()=>{o(!1),r(e)});t.setAttribute(`aria-pressed`,String(e.id===n)),t.dataset.ground=e.id}requestAnimationFrame(()=>{let e=g.querySelector(`[aria-pressed=true]`),n=t.offsetWidth;e&&g.scrollWidth>g.clientWidth&&(g.scrollLeft=e.offsetLeft-n-(g.clientWidth-n-e.offsetWidth)/2)})}}return _(``),{rail:i,active:_}}var Wt=class{n=0;ask(){return++this.n}holds(e){return e===this.n}cancel(){this.n++}};function Gt(e,t,n,r=60){let[i,a,o,s]=t.bounds,c=[];for(let l of e){if(l.engine!==`room`||!l.at||l.year!==n)continue;let{x:e,z:u}=t.toLocal(l.at[0],l.at[1]);e<i+r||e>o-r||u<a+r||u>s-r||c.push({id:l.id,title:l.title,x:e,z:u})}return c}function Kt(e,t,n){let r=t,i=n,a=r[0]*e.x+r[4]*e.y+r[8]*e.z+r[12],o=r[1]*e.x+r[5]*e.y+r[9]*e.z+r[13],s=r[2]*e.x+r[6]*e.y+r[10]*e.z+r[14],c=r[3]*e.x+r[7]*e.y+r[11]*e.z+r[15],l=i[3]*a+i[7]*o+i[11]*s+i[15]*c;return l>1e-6?{x:(i[0]*a+i[4]*o+i[8]*s+i[12]*c)/l,y:(i[1]*a+i[5]*o+i[9]*s+i[13]*c)/l,z:(i[2]*a+i[6]*o+i[10]*s+i[14]*c)/l}:{x:0,y:0,z:2}}function qt(e,t,n,r){if(!(Math.abs(e.z)<=1)||!Number.isFinite(e.x)||!Number.isFinite(e.y))return null;let i=(e.x+1)*t/2,a=(1-e.y)*n/2;return i<r.left||i>t-r.right||a<r.top||a>n-r.bottom?null:{x:Math.round(i),y:Math.round(a)}}function Jt(e){return e>=30?e<995?`${Math.round(e/10)*10}\u00a0м`:e>=9950?`${Math.round(e/1e3)}\u00a0км`:`${(Math.round(e/100)/10).toFixed(1).replace(`.`,`,`)}\u00a0км`:``}var Yt=Math.PI/180;function Xt(e,t){let n=e[0]*Yt,r=t[0]*Yt,i=(t[1]-e[1])*Yt,a=Math.sin((r-n)/2)**2+Math.cos(n)*Math.cos(r)*Math.sin(i/2)**2,o=Math.atan2(Math.sin(i)*Math.cos(r),Math.cos(n)*Math.sin(r)-Math.sin(n)*Math.cos(r)*Math.cos(i))/Yt;return{km:12742.0176*Math.asin(Math.min(1,Math.sqrt(a))),bearing:(o+360)%360}}function Zt(e,t,n,r=30,i=5,a=2){let o=n(e);if(!o)return[];let s=[];for(let r of t){if(r.id===e.id||r.year!==e.year)continue;let t=n(r);if(!t)continue;let{km:i,bearing:a}=Xt(o,t);s.push({id:r.id,title:r.title,kind:r.engine===`room`?`scene`:`ground`,km:i,bearing:a})}s.sort((e,t)=>e.km-t.km);let c=s.filter(e=>e.km<=r);return c.length?c.slice(0,i):s.slice(0,a).map(e=>({...e,far:!0}))}var Qt=[`к северу`,`к северо-востоку`,`к востоку`,`к юго-востоку`,`к югу`,`к юго-западу`,`к западу`,`к северо-западу`],$t=e=>Qt[Math.round((e%360+360)%360/45)%8],en=e=>`${e.title} · ${Jt(e.km*1e3)||`рядом`} ${$t(e.bearing)}`,tn={default:`war-1812`,routes:{"war-1812":[{id:`vienna-belvedere-1759`,title:`Вена`,year:1759,engine:`room`,place:`Вена`,at:[48.1915,16.3809]},{id:`bastille-1789`,title:`Париж`,year:1789,engine:`paris`,place:`Париж`,aliases:[`notre-dame-1789`]},{id:`borodino`,title:`Бородино`,year:1812,engine:`field`,place:`Бородино`,arrival:{date:`1812-09-07`,time:`0600`},eye:{x:951,z:1594,bearing:205,tilt:2}},{id:`smolensk`,title:`Смоленск`,year:1812,engine:`field`,place:`Смоленск`,arrival:{date:`1812-08-16`,time:`0930`},eye:{x:23,z:-965,bearing:184,tilt:6}},{id:`moscow`,title:`Москва`,year:1812,engine:`field`,place:`Москва`,arrival:{date:`1812-09-16`,time:`1200`},eye:{x:177,z:-242,bearing:166,tilt:11}},{id:`petersburg`,title:`Петербург`,year:1812,engine:`field`,place:`Петербург`,arrival:{date:`1812-08-01`,time:`1100`},eye:{x:52,z:110,bearing:351,tilt:14},views:[{title:`Нева`,x:-327,z:29,bearing:11,tilt:-4,fov:45},{title:`Собор`,x:111,z:-342,bearing:20,tilt:1,fov:28}]},{id:`paris-1812`,title:`Париж`,year:1812,engine:`field`,place:`Париж`,arrival:{date:`1812-09-07`,time:`1200`},eye:{x:580,z:-174,bearing:109,tilt:6}},{id:`austerlitz`,title:`Аустерлиц`,year:1805,engine:`field`,secondary:!0,place:`Аустерлиц`,arrival:{date:`1805-12-02`,time:`0900`},eye:{x:-873,z:-667,bearing:245,tilt:2}},{id:`senate-1825`,title:`Сенатская площадь`,year:1825,engine:`field`,secondary:!0,place:`Петербург`,arrival:{date:`1825-12-26`,time:`1300`},eye:{x:-334,z:76,bearing:78,tilt:8},views:[{title:`Сенат`,x:-343,z:42,bearing:226,tilt:5,fov:42},{title:`Нева`,x:-327,z:29,bearing:24,tilt:2,fov:50}]},{id:`lomonosov-lab-1752`,title:`Лаборатория Ломоносова`,year:1752,engine:`room`,secondary:!0,place:`Петербург`,at:[59.941,30.281]},{id:`erebuni-782bc`,title:`Эребуни`,year:-782,engine:`room`,secondary:!0,place:`Ереван`,at:[40.14,44.536]},{id:`rome-forum`,title:`Римский форум`,year:90,engine:`room`,secondary:!0,place:`Рим`,at:[41.8916,12.4866]},{id:`moscow-university-1755`,title:`Главная аптека`,year:1755,engine:`room`,secondary:!0,place:`Москва`,at:[55.7553,37.6178]},{id:`marx-london`,title:`Читальный зал`,year:1867,engine:`room`,secondary:!0,place:`Лондон`,at:[51.5194,-.1269]},{id:`mendeleev-1869`,title:`Кабинет Менделеева`,year:1869,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9415,30.2995]},{id:`tauride-duma-1906`,title:`Первая Дума`,year:1906,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9458,30.378]},{id:`winter-palace-1914`,title:`Манифест о войне`,year:1914,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9399,30.3146]},{id:`khodynka-1896`,title:`Ходынское поле`,year:1896,engine:`room`,secondary:!0,place:`Москва`,at:[55.7895,37.534]},{id:`petrograd-1917`,title:`Петроград`,year:1917,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9464,30.3964]},{id:`bloody-sunday-1905`,title:`Кровавое воскресенье`,year:1905,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9008,30.2747]},{id:`portsmouth-1905`,title:`Портсмут: мир с Японией`,year:1905,engine:`room`,secondary:!0,place:`Портсмут`,at:[43.0806,-70.7441]},{id:`zurich-1917`,title:`Цюрих: весть о революции`,year:1917,engine:`room`,secondary:!0,place:`Цюрих`,at:[47.3722,8.5442]},{id:`pskov-1917`,title:`Отречение во Пскове`,year:1917,engine:`room`,secondary:!0,place:`Псков`,at:[57.8128,28.3498]},{id:`sealed-train-1917`,title:`Пломбированный вагон`,year:1917,engine:`room`,secondary:!0,place:`Германия`,at:[52.525,13.369]},{id:`finland-station-1917`,title:`Финляндский вокзал`,year:1917,engine:`room`,secondary:!0,place:`Петроград`,at:[59.9556,30.356]},{id:`vyborg-bread-1917`,title:`Хлебный хвост`,year:1917,engine:`room`,secondary:!0,place:`Петроград`,at:[59.959,30.349]},{id:`tauride-february-1917`,title:`Таврический: два правительства`,year:1917,engine:`room`,secondary:!0,place:`Петроград`,at:[59.9458,30.378]},{id:`winter-palace-1917`,title:`Зимний дворец`,year:1917,engine:`room`,secondary:!0,place:`Петроград`,at:[59.9405,30.3135]},{id:`constituent-1918`,title:`Учредительное собрание`,year:1918,engine:`room`,secondary:!0,place:`Петроград`,at:[59.9458,30.378]},{id:`brest-1918`,title:`Брест-Литовск: ни мира, ни войны`,year:1918,engine:`room`,secondary:!0,place:`Брест-Литовск`,at:[52.0833,23.654]},{id:`ipatiev-1918`,title:`Дом особого назначения`,year:1918,engine:`room`,secondary:!0,place:`Екатеринбург`,at:[56.8445,60.609]},{id:`sukharevka-1922`,title:`Сухаревка: рынок нэпа`,year:1922,engine:`room`,secondary:!0,place:`Москва`,at:[55.772,37.6328]},{id:`dostoevsky-1866`,title:`Петербург Достоевского`,year:1866,engine:`room`,secondary:!0,place:`Петербург`,at:[59.92691,30.31821]},{id:`novgorod-1270`,title:`Новгород`,year:1270,engine:`room`,secondary:!0,place:`Великий Новгород`,at:[58.51841,31.284312]},{id:`kyiv-988`,title:`Крещение Руси`,year:988,engine:`room`,secondary:!0,place:`Киев`,at:[50.4592,30.5253]},{id:`pushkin-mikhailovskoe-1825`,title:`Пушкин в Михайловском`,year:1825,engine:`room`,secondary:!0,place:`Михайловское`,at:[57.0603,28.9207]},{id:`yasnaya-polyana-1873`,title:`Ясная Поляна`,year:1873,engine:`room`,secondary:!0,place:`Ясная Поляна`,at:[54.072993,37.530206]},{id:`fili-1812`,title:`Совет в Филях`,year:1812,engine:`room`,secondary:!0,place:`Фили`,at:[55.7395,37.5137]},{id:`poklonnaya-1812`,title:`Поклонная гора`,year:1812,engine:`room`,secondary:!0,place:`Москва`,at:[55.7317,37.5067]},{id:`petrovsky-1812`,title:`Петровский дворец`,year:1812,engine:`room`,secondary:!0,place:`Москва`,at:[55.7943,37.5441]},{id:`tarutino-1812`,title:`Тарутинский лагерь`,year:1812,engine:`room`,secondary:!0,place:`Тарутино`,at:[55.1636,36.9686]},{id:`maloyaroslavets-1812`,title:`Малоярославец`,year:1812,engine:`room`,secondary:!0,place:`Малоярославец`,at:[55.006,36.455]},{id:`kronstadt-1803`,title:`Кронштадт: вокруг света`,year:1803,engine:`room`,secondary:!0,place:`Кронштадт`,at:[59.98529,29.77091]},{id:`bastille`,title:`Бастилия · план`,year:1789,engine:`field`,secondary:!0,eye:{x:3014,z:785,bearing:62,tilt:10}},{id:`paris`,title:`Париж`,year:1814,engine:`field`,secondary:!0,place:`Париж`,eye:{x:580,z:-174,bearing:109,tilt:6}}],"revolution-1917":[{id:`dostoevsky-1866`,title:`Петербург Достоевского`,year:1866,engine:`room`,secondary:!0,place:`Петербург`,at:[59.92691,30.31821]},{id:`marx-london`,title:`Читальный зал`,year:1867,engine:`room`,place:`Лондон`,at:[51.5194,-.1269]},{id:`mendeleev-1869`,title:`Кабинет Менделеева`,year:1869,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9415,30.2995]},{id:`yasnaya-polyana-1873`,title:`Ясная Поляна`,year:1873,engine:`room`,secondary:!0,place:`Ясная Поляна`,at:[54.072993,37.530206]},{id:`tauride-duma-1906`,title:`Первая Дума`,year:1906,engine:`room`,place:`Петербург`,at:[59.9458,30.378]},{id:`khodynka-1896`,title:`Ходынское поле`,year:1896,engine:`room`,place:`Москва`,at:[55.7895,37.534]},{id:`bloody-sunday-1905`,title:`Кровавое воскресенье`,year:1905,engine:`room`,place:`Петербург`,at:[59.9008,30.2747]},{id:`portsmouth-1905`,title:`Портсмут: мир с Японией`,year:1905,engine:`room`,place:`Портсмут`,at:[43.0806,-70.7441]},{id:`winter-palace-1914`,title:`Манифест о войне`,year:1914,engine:`room`,place:`Петербург`,at:[59.9399,30.3146]},{id:`vyborg-bread-1917`,title:`Хлебный хвост`,year:1917,engine:`room`,place:`Петроград`,at:[59.959,30.349]},{id:`tauride-february-1917`,title:`Таврический: два правительства`,year:1917,engine:`room`,place:`Петроград`,at:[59.9458,30.378]},{id:`zurich-1917`,title:`Цюрих: весть о революции`,year:1917,engine:`room`,place:`Цюрих`,at:[47.3722,8.5442]},{id:`pskov-1917`,title:`Отречение во Пскове`,year:1917,engine:`room`,place:`Псков`,at:[57.8128,28.3498]},{id:`sealed-train-1917`,title:`Пломбированный вагон`,year:1917,engine:`room`,place:`Германия`,at:[52.525,13.369]},{id:`finland-station-1917`,title:`Финляндский вокзал`,year:1917,engine:`room`,place:`Петроград`,at:[59.9556,30.356]},{id:`petrograd-1917`,title:`Смольный`,year:1917,engine:`room`,place:`Петроград`,at:[59.9464,30.3964]},{id:`winter-palace-1917`,title:`Зимний дворец`,year:1917,engine:`room`,place:`Петроград`,at:[59.9405,30.3135]},{id:`constituent-1918`,title:`Учредительное собрание`,year:1918,engine:`room`,place:`Петроград`,at:[59.9458,30.378]},{id:`brest-1918`,title:`Брест-Литовск: ни мира, ни войны`,year:1918,engine:`room`,place:`Брест-Литовск`,at:[52.0833,23.654]},{id:`ipatiev-1918`,title:`Дом особого назначения`,year:1918,engine:`room`,place:`Екатеринбург`,at:[56.8445,60.609]},{id:`sukharevka-1922`,title:`Сухаревка: рынок нэпа`,year:1922,engine:`room`,place:`Москва`,at:[55.772,37.6328]}]},bundles:{"war-1812":[{id:`war-1812`,title:`Отечественная война 1812 года`,routes:[`austerlitz`,`smolensk`,`borodino`,`fili-1812`,`poklonnaya-1812`,`petrovsky-1812`,`moscow`,`tarutino-1812`,`maloyaroslavets-1812`,`petersburg`,`paris-1812`,`paris`]},{id:`old-rus`,title:`Крещение Руси и Древняя Русь`,routes:[`kyiv-988`,`novgorod-1270`]},{id:`antiquity`,title:`Античный мир`,routes:[`erebuni-782bc`,`rome-forum`]},{id:`science`,title:`Рождение русской науки`,routes:[`lomonosov-lab-1752`,`moscow-university-1755`,`vienna-belvedere-1759`,`mendeleev-1869`]},{id:`literature`,title:`Золотой век русской литературы`,routes:[`pushkin-mikhailovskoe-1825`,`dostoevsky-1866`,`yasnaya-polyana-1873`]},{id:`revolutions`,title:`Век революций и экспедиций`,routes:[`bastille-1789`,`bastille`,`kronstadt-1803`,`senate-1825`,`marx-london`,`petrograd-1917`]}],"revolution-1917":[{id:`road-to-revolution`,title:`Путь к революции`,routes:[`dostoevsky-1866`,`marx-london`,`mendeleev-1869`,`yasnaya-polyana-1873`,`khodynka-1896`,`bloody-sunday-1905`,`portsmouth-1905`,`tauride-duma-1906`,`winter-palace-1914`,`vyborg-bread-1917`,`tauride-february-1917`,`zurich-1917`,`pskov-1917`,`sealed-train-1917`,`finland-station-1917`,`petrograd-1917`,`winter-palace-1917`,`constituent-1918`,`brest-1918`,`ipatiev-1918`,`sukharevka-1922`]}]},eras:{"war-1812":{core:`era/war-1812/core.3a5b1979ec.json`,shelves:{synchrony:`era/war-1812/synchrony.13f44eb923.json`,people:`era/war-1812/people.21fc4f9078.json`,battles:`era/war-1812/battles.42d2906296.json`,army:`era/war-1812/army.fe1f68e4e5.json`,lessons:`era/war-1812/lessons.a793227a37.json`,story:`era/war-1812/story.5704381d68.json`}},"revolution-1917":{core:`era/revolution-1917/core.0b1878fb69.json`,shelves:{synchrony:`era/revolution-1917/synchrony.03c0b231bb.json`,people:`era/revolution-1917/people.8528313c5f.json`,battles:`era/revolution-1917/battles.79b1575804.json`,army:`era/revolution-1917/army.55f1f6d427.json`,lessons:`era/revolution-1917/lessons.f030fd035e.json`,story:`era/revolution-1917/story.f8cac902d1.json`}}},world:{rivers:`world/rivers.bd073757cd.json`}},nn=6371;function rn(e,t){let n=Math.PI/180,r=(t.lat-e.lat)*n,i=(t.lng-e.lng)*n,a=Math.sin(r/2)**2+Math.cos(e.lat*n)*Math.cos(t.lat*n)*Math.sin(i/2)**2;return 2*nn*Math.asin(Math.min(1,Math.sqrt(a)))}function an(e,t){if(e.precision!==`day`&&e.precision!==`hour`)return!1;let n=l(e.start),r=e.end?l(e.end):n;return t>=n&&t<=r}function on(e){if(e.precision!==`month`){let t=l(e.start);return[t,e.end?l(e.end):t]}let t=l(e.start.slice(0,8)+`01`),n=e.end??e.start;return[t,l(Number(n.slice(5,7))===12?`${Number(n.slice(0,4))+1}-01-01`:`${n.slice(0,5)}${String(Number(n.slice(5,7))+1).padStart(2,`0`)}-01`)-1]}function sn(e,t){if(e.precision===`year`||e.precision===`season`)return 1/0;let[n,r]=on(e);return t<n?n-t:t>r?t-r:0}function cn(e,t,n){return(e.precision===`month`?y(e.start,e.end,` г.`,t):_(e.start,e.end,` г.`,t)).replace(RegExp(`\\s*${n}\\s*г\\.$`),``)}var ln=e=>e.split(/[,(]/)[0].trim();function un(e,t){if(!t||!e.startsWith(t))return e;let n=/^[^:«]{0,40}:\s*/.exec(e),r=n?e.slice(n[0].length):``;return r?r[0].toUpperCase()+r.slice(1):e}function dn(e,t,n,r,i=3){let a=Math.floor(t),o=[],s=new Set,c=u(a).slice(0,4),d=e=>!!e&&(!n||rn(e,n)>60),f=e=>{o.length>=i||s.has(e.place)||!d(e.at)||(s.add(e.place),o.push(e))},p=e.chapters.map((e,t)=>t).sort((e,t)=>e===r?-1:t===r?1:e-t),m=e.has(`synchrony`)?p.flatMap(t=>e.nodesOf(t)):[],h=e=>{let[t,n]=on(e);return a<t?t:a>n?n:a},g=(t,n)=>{let i=e.regions.find(e=>e.id===t.regionId),a=t.place?.coord??e.regionPlace(t.regionId,r)?.coord??null,o=ln(t.place?.name??i?.name??``);return{key:`n:${t.id}`,place:o,text:un(t.headline,o),at:a,day:h(t.date),open:{kind:`doc`,id:t.id},...n?{when:n}:{}}};for(let e of m)an(e.date,a)&&f(g(e));for(let t of e.events)t.place&&an(t.date,a)&&f({key:`e:${t.id}`,place:ln(t.place.name),text:t.title,at:t.place.coord,day:a,open:{kind:`event`,id:t.id}});let _=m.map((e,t)=>({n:e,i:t,k:sn(e.date,a)})).filter(e=>e.k<=21&&!an(e.n.date,a)).sort((e,t)=>e.k-t.k||e.i-t.i),v=0,y=t=>{let i=t.place?.coord??e.regionPlace(t.regionId,r)?.coord;return!!n&&!!i&&rn(i,n)>1500},b=_.filter(({n:e})=>y(e)&&!s.has(ln(e.place?.name??``)));for(let{n:t}of _){let r=t.date.precision!==`day`&&t.date.precision!==`hour`;if(r&&v>=1||n&&!y(t)&&o.length===i-1&&b.length&&!o.some(e=>!!e.at&&rn(e.at,n)>1500))continue;let a=o.length;f(g(t,cn(t.date,e.dual,c))),r&&o.length>a&&v++}let x=m.filter(e=>sn(e.date,a)<=21).map(t=>t.place?.coord??e.regionPlace(t.regionId,r)?.coord).filter(e=>!!e),S=e=>x.some(t=>rn(t,e)<=60),C=[...e.roster.values()].filter(e=>he(e,a,l));for(let t=0;t<C.length&&o.length<i;t++){let n=C[(a+t)%C.length],r=n.realm,i=e.personAt(n.id,a),o={kind:`person`,id:n.id};i&&!i.moving?f({key:`p:${n.id}`,place:ln(i.stop.place.name),text:i.stop.what?`${n.short}: ${i.stop.what}`:`${n.short}, ${r.title}`,at:i.at,day:a,open:o,person:n}):S(r.seat.coord)||f({key:`p:${n.id}`,place:ln(r.seat.name),text:`${r.realm}: ${n.short}`,at:r.seat.coord,day:a,open:o,person:n})}return o}var fn=e=>typeof e==`number`&&Number.isFinite(e),pn=e=>typeof e==`string`&&e.length>0;function mn(e){let t=e?.grounds;return Array.isArray(t)?t.filter(e=>{let t=e,n=!!t&&pn(t.battleId)&&!!t.files&&pn(t.files.ground)&&pn(t.files.streams)&&!!t.grid&&fn(t.grid.cols)&&fn(t.grid.rows)&&fn(t.grid.north)&&fn(t.grid.west)&&fn(t.grid.stepLat)&&fn(t.grid.stepLng)&&!!t.origin&&fn(t.origin.lat)&&fn(t.origin.lng)&&!!t.heights&&fn(t.heights.base)&&fn(t.heights.unit)&&!!t.source&&pn(t.source.notice)&&pn(t.source.url);return n||console.warn(`ground manifest skipped`,t?.battleId),n}):[]}var hn={on:!1,focus:-1},gn=1e3,_n=1001,vn=1002,yn=1003,bn=1004,xn=1005,Sn=1006,Cn=1007,wn=1008,Tn=1009,En=1010,Dn=1011,On=1012,kn=1013,An=1014,jn=1015,Mn=1016,Nn=1017,Pn=1018,Fn=1020,In=35902,Ln=35899,Rn=1021,zn=1022,Bn=1023,Vn=1026,Hn=1027,Un=1028,Wn=1029,Gn=1030,Kn=1031,qn=1033,Jn=33776,Yn=33777,Xn=33778,Zn=33779,Qn=35840,$n=35841,er=35842,tr=35843,nr=36196,rr=37492,ir=37496,ar=37488,or=37489,sr=37490,cr=37491,lr=37808,ur=37809,dr=37810,fr=37811,pr=37812,mr=37813,hr=37814,gr=37815,_r=37816,vr=37817,yr=37818,br=37819,xr=37820,Sr=37821,Cr=36492,wr=36494,Tr=36495,Er=36283,Dr=36284,Or=36285,kr=36286,Ar=2300,jr=2301,Mr=2302,Nr=2303,Pr=2400,Fr=2401,Ir=2402,Lr=3200,Rr=`srgb`,zr=`srgb-linear`,Br=`linear`,Vr=`srgb`,Hr=7680,Ur=35044,Wr=35048,Gr=2e3;function Kr(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function qr(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Jr(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Yr(){let e=Jr(`canvas`);return e.style.display=`block`,e}var Xr={};function Zr(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Qr(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function U(...e){e=Qr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function W(...e){e=Qr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function $r(...e){let t=e.join(` `);t in Xr||(Xr[t]=!0,U(...e))}function ei(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var ti={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},ni=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},ri=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ii=1234567,ai=Math.PI/180,oi=180/Math.PI;function si(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(ri[e&255]+ri[e>>8&255]+ri[e>>16&255]+ri[e>>24&255]+`-`+ri[t&255]+ri[t>>8&255]+`-`+ri[t>>16&15|64]+ri[t>>24&255]+`-`+ri[n&63|128]+ri[n>>8&255]+`-`+ri[n>>16&255]+ri[n>>24&255]+ri[r&255]+ri[r>>8&255]+ri[r>>16&255]+ri[r>>24&255]).toLowerCase()}function G(e,t,n){return Math.max(t,Math.min(n,e))}function ci(e,t){return(e%t+t)%t}function li(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function ui(e,t,n){return e===t?0:(n-e)/(t-e)}function di(e,t,n){return(1-n)*e+n*t}function fi(e,t,n,r){return di(e,t,1-Math.exp(-n*r))}function pi(e,t=1){return t-Math.abs(ci(e,t*2)-t)}function mi(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function hi(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function gi(e,t){return e+Math.floor(Math.random()*(t-e+1))}function _i(e,t){return e+Math.random()*(t-e)}function vi(e){return e*(.5-Math.random())}function yi(e){e!==void 0&&(ii=e);let t=ii+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function bi(e){return e*ai}function xi(e){return e*oi}function Si(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Ci(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function wi(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Ti(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:U(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Ei(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Di(e,t){if(t.constructor===Float32Array)return e;let n=Ei(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Oi(e,t){if(t.constructor===Float32Array)return e;let n=Ei(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var ki={DEG2RAD:ai,RAD2DEG:oi,generateUUID:si,clamp:G,euclideanModulo:ci,mapLinear:li,inverseLerp:ui,lerp:di,damp:fi,pingpong:pi,smoothstep:mi,smootherstep:hi,randInt:gi,randFloat:_i,randFloatSpread:vi,seededRandom:yi,degToRad:bi,radToDeg:xi,isPowerOfTwo:Si,ceilPowerOfTwo:Ci,floorPowerOfTwo:wi,setQuaternionFromProperEuler:Ti,normalize:Oi,denormalize:Di},K=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=G(this.x,e.x,t.x),this.y=G(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=G(this.x,e,t),this.y=G(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(G(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(G(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ai=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:U(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(G(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},q=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Mi.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Mi.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=G(this.x,e.x,t.x),this.y=G(this.y,e.y,t.y),this.z=G(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=G(this.x,e,t),this.y=G(this.y,e,t),this.z=G(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(G(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ji.copy(this).projectOnVector(e),this.sub(ji)}reflect(e){return this.sub(ji.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(G(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ji=new q,Mi=new Ai,J=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return $r(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Ni.makeScale(e,t)),this}rotate(e){return $r(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Ni.makeRotation(-e)),this}translate(e,t){return $r(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Ni.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ni=new J,Pi=new J().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Fi=new J().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ii(){let e={enabled:!0,workingColorSpace:zr,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Ri(e.r),e.g=Ri(e.g),e.b=Ri(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=zi(e.r),e.g=zi(e.g),e.b=zi(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Br:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[zr]:{primaries:t,whitePoint:r,transfer:Br,toXYZ:Pi,fromXYZ:Fi,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Rr},outputColorSpaceConfig:{drawingBufferColorSpace:Rr}},[Rr]:{primaries:t,whitePoint:r,transfer:Vr,toXYZ:Pi,fromXYZ:Fi,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Rr}}}),e}var Li=Ii();function Ri(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function zi(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Bi,Vi=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Bi===void 0&&(Bi=Jr(`canvas`)),Bi.width=e.width,Bi.height=e.height;let t=Bi.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Bi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Jr(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Ri(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Ri(t[e]/255)*255):t[e]=Ri(t[e]);return{data:t,width:e.width,height:e.height}}return U(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Hi=0,Ui=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Hi++}),this.uuid=si(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Wi(r[t].image)):e.push(Wi(r[t]))}else e=Wi(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Wi(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Vi.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(U(`Texture: Unable to serialize Texture.`),{})}var Gi=0,Ki=new q,qi=class e extends ni{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=_n,i=_n,a=Sn,o=wn,s=Bn,c=Tn,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gi++}),this.uuid=si(),this.name=``,this.source=new Ui(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new K(0,0),this.repeat=new K(1,1),this.center=new K(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new J,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ki).x}get height(){return this.source.getSize(Ki).y}get depth(){return this.source.getSize(Ki).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){U(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?U(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case gn:e.x-=Math.floor(e.x);break;case _n:e.x=e.x<0?0:1;break;case vn:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case gn:e.y-=Math.floor(e.y);break;case _n:e.y=e.y<0?0:1;break;case vn:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};qi.DEFAULT_IMAGE=null,qi.DEFAULT_MAPPING=300,qi.DEFAULT_ANISOTROPY=1;var Ji=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=G(this.x,e.x,t.x),this.y=G(this.y,e.y,t.y),this.z=G(this.z,e.z,t.z),this.w=G(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=G(this.x,e,t),this.y=G(this.y,e,t),this.z=G(this.z,e,t),this.w=G(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(G(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Yi=class extends ni{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Sn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Ji(0,0,e,t),this.scissorTest=!1,this.viewport=new Ji(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new qi({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Sn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Ui(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Xi=class extends Yi{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Zi=class extends qi{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=yn,this.minFilter=yn,this.wrapR=_n,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Qi=class extends qi{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=yn,this.minFilter=yn,this.wrapR=_n,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},$i=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ea.setFromMatrixColumn(e,0).length(),i=1/ea.setFromMatrixColumn(e,1).length(),a=1/ea.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(na,e,ra)}lookAt(e,t,n){let r=this.elements;return oa.subVectors(e,t),oa.lengthSq()===0&&(oa.z=1),oa.normalize(),ia.crossVectors(n,oa),ia.lengthSq()===0&&(Math.abs(n.z)===1?oa.x+=1e-4:oa.z+=1e-4,oa.normalize(),ia.crossVectors(n,oa)),ia.normalize(),aa.crossVectors(oa,ia),r[0]=ia.x,r[4]=aa.x,r[8]=oa.x,r[1]=ia.y,r[5]=aa.y,r[9]=oa.y,r[2]=ia.z,r[6]=aa.z,r[10]=oa.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],N=r[7],te=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*ee+c*P,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*ee+f*P,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*ee+g*P,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*ee+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ea.set(r[0],r[1],r[2]).length(),o=ea.set(r[4],r[5],r[6]).length(),s=ea.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ta.copy(this);let c=1/a,l=1/o,u=1/s;return ta.elements[0]*=c,ta.elements[1]*=c,ta.elements[2]*=c,ta.elements[4]*=l,ta.elements[5]*=l,ta.elements[6]*=l,ta.elements[8]*=u,ta.elements[9]*=u,ta.elements[10]*=u,t.setFromRotationMatrix(ta),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Gr,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Gr,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ea=new q,ta=new $i,na=new q(0,0,0),ra=new q(1,1,1),ia=new q,aa=new q,oa=new q,sa=new $i,ca=new Ai,la=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(G(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-G(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(G(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-G(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(G(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-G(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:U(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return sa.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sa,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ca.setFromEuler(this),this.setFromQuaternion(ca,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};la.DEFAULT_ORDER=`XYZ`;var ua=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},da=0,fa=new q,pa=new Ai,ma=new $i,ha=new q,ga=new q,_a=new q,va=new Ai,ya=new q(1,0,0),ba=new q(0,1,0),xa=new q(0,0,1),Sa={type:`added`},Ca={type:`removed`},wa={type:`childadded`,child:null},Ta={type:`childremoved`,child:null},Ea=class e extends ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:da++}),this.uuid=si(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new q,n=new la,r=new Ai,i=new q(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new $i},normalMatrix:{value:new J}}),this.matrix=new $i,this.matrixWorld=new $i,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ua,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pa.setFromAxisAngle(e,t),this.quaternion.multiply(pa),this}rotateOnWorldAxis(e,t){return pa.setFromAxisAngle(e,t),this.quaternion.premultiply(pa),this}rotateX(e){return this.rotateOnAxis(ya,e)}rotateY(e){return this.rotateOnAxis(ba,e)}rotateZ(e){return this.rotateOnAxis(xa,e)}translateOnAxis(e,t){return fa.copy(e).applyQuaternion(this.quaternion),this.position.add(fa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ya,e)}translateY(e){return this.translateOnAxis(ba,e)}translateZ(e){return this.translateOnAxis(xa,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ma.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ha.copy(e):ha.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ga.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ma.lookAt(ga,ha,this.up):ma.lookAt(ha,ga,this.up),this.quaternion.setFromRotationMatrix(ma),r&&(ma.extractRotation(r.matrixWorld),pa.setFromRotationMatrix(ma),this.quaternion.premultiply(pa.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(W(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Sa),wa.child=e,this.dispatchEvent(wa),wa.child=null):W(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ca),Ta.child=e,this.dispatchEvent(Ta),Ta.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ma.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ma.multiply(e.parent.matrixWorld)),e.applyMatrix4(ma),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Sa),wa.child=e,this.dispatchEvent(wa),wa.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ga,e,_a),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ga,va,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Ea.DEFAULT_UP=new q(0,1,0),Ea.DEFAULT_MATRIX_AUTO_UPDATE=!0,Ea.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Da=class extends Ea{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Oa={type:`move`},ka=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Da,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Da,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Da,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new q,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Oa)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Da;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Aa={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ja={h:0,s:0,l:0},Ma={h:0,s:0,l:0};function Na(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Y=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Rr){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Li.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Li.workingColorSpace){return this.r=e,this.g=t,this.b=n,Li.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Li.workingColorSpace){if(e=ci(e,1),t=G(t,0,1),n=G(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Na(i,r,e+1/3),this.g=Na(i,r,e),this.b=Na(i,r,e-1/3)}return Li.colorSpaceToWorking(this,r),this}setStyle(e,t=Rr){function n(t){t!==void 0&&parseFloat(t)<1&&U(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:U(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);U(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Rr){let n=Aa[e.toLowerCase()];return n===void 0?U(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ri(e.r),this.g=Ri(e.g),this.b=Ri(e.b),this}copyLinearToSRGB(e){return this.r=zi(e.r),this.g=zi(e.g),this.b=zi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Rr){return Li.workingToColorSpace(Pa.copy(this),e),Math.round(G(Pa.r*255,0,255))*65536+Math.round(G(Pa.g*255,0,255))*256+Math.round(G(Pa.b*255,0,255))}getHexString(e=Rr){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Li.workingColorSpace){Li.workingToColorSpace(Pa.copy(this),t);let n=Pa.r,r=Pa.g,i=Pa.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Li.workingColorSpace){return Li.workingToColorSpace(Pa.copy(this),t),e.r=Pa.r,e.g=Pa.g,e.b=Pa.b,e}getStyle(e=Rr){Li.workingToColorSpace(Pa.copy(this),e);let t=Pa.r,n=Pa.g,r=Pa.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ja),this.setHSL(ja.h+e,ja.s+t,ja.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ja),e.getHSL(Ma);let n=di(ja.h,Ma.h,t),r=di(ja.s,Ma.s,t),i=di(ja.l,Ma.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Pa=new Y;Y.NAMES=Aa;var Fa=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new Y(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Ia=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new Y(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},La=class extends Ea{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new la,this.environmentIntensity=1,this.environmentRotation=new la,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ra=new q,za=new q,Ba=new q,Va=new q,Ha=new q,Ua=new q,Wa=new q,Ga=new q,Ka=new q,qa=new q,Ja=new Ji,Ya=new Ji,Xa=new Ji,Za=class e{constructor(e=new q,t=new q,n=new q){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Ra.subVectors(e,t),r.cross(Ra);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Ra.subVectors(r,t),za.subVectors(n,t),Ba.subVectors(e,t);let a=Ra.dot(Ra),o=Ra.dot(za),s=Ra.dot(Ba),c=za.dot(za),l=za.dot(Ba),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Va)!==null&&Va.x>=0&&Va.y>=0&&Va.x+Va.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Va)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Va.x),s.addScaledVector(a,Va.y),s.addScaledVector(o,Va.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Ja.setScalar(0),Ya.setScalar(0),Xa.setScalar(0),Ja.fromBufferAttribute(e,t),Ya.fromBufferAttribute(e,n),Xa.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Ja,i.x),a.addScaledVector(Ya,i.y),a.addScaledVector(Xa,i.z),a}static isFrontFacing(e,t,n,r){return Ra.subVectors(n,t),za.subVectors(e,t),Ra.cross(za).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ra.subVectors(this.c,this.b),za.subVectors(this.a,this.b),Ra.cross(za).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Ha.subVectors(r,n),Ua.subVectors(i,n),Ga.subVectors(e,n);let s=Ha.dot(Ga),c=Ua.dot(Ga);if(s<=0&&c<=0)return t.copy(n);Ka.subVectors(e,r);let l=Ha.dot(Ka),u=Ua.dot(Ka);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Ha,a);qa.subVectors(e,i);let f=Ha.dot(qa),p=Ua.dot(qa);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Ua,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Wa.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Wa,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Ha,a).addScaledVector(Ua,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Qa=class{constructor(e=new q(1/0,1/0,1/0),t=new q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(eo.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(eo.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=eo.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,eo):eo.fromBufferAttribute(r,t),eo.applyMatrix4(e.matrixWorld),this.expandByPoint(eo);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),to.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),to.copy(e.boundingBox)),to.applyMatrix4(e.matrixWorld),this.union(to)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,eo),eo.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(co),lo.subVectors(this.max,co),no.subVectors(e.a,co),ro.subVectors(e.b,co),io.subVectors(e.c,co),ao.subVectors(ro,no),oo.subVectors(io,ro),so.subVectors(no,io);let t=[0,-ao.z,ao.y,0,-oo.z,oo.y,0,-so.z,so.y,ao.z,0,-ao.x,oo.z,0,-oo.x,so.z,0,-so.x,-ao.y,ao.x,0,-oo.y,oo.x,0,-so.y,so.x,0];return!po(t,no,ro,io,lo)||(t=[1,0,0,0,1,0,0,0,1],!po(t,no,ro,io,lo))?!1:(uo.crossVectors(ao,oo),t=[uo.x,uo.y,uo.z],po(t,no,ro,io,lo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,eo).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(eo).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||($a[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$a[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$a[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$a[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$a[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$a[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$a[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$a[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($a)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},$a=[new q,new q,new q,new q,new q,new q,new q,new q],eo=new q,to=new Qa,no=new q,ro=new q,io=new q,ao=new q,oo=new q,so=new q,co=new q,lo=new q,uo=new q,fo=new q;function po(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){fo.fromArray(e,a);let o=i.x*Math.abs(fo.x)+i.y*Math.abs(fo.y)+i.z*Math.abs(fo.z),s=t.dot(fo),c=n.dot(fo),l=r.dot(fo);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var mo=ho();function ho(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=new Uint32Array(512),i=new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=new Uint32Array(2048),o=new Uint32Array(64),s=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=1199570944,o[32]=2147483648;for(let e=33;e<63;++e)o[e]=2147483648+(e-32<<23);o[63]=3347054592;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}function go(e){Math.abs(e)>65504&&U(`DataUtils.toHalfFloat(): Value out of range.`),e=G(e,-65504,65504),mo.floatView[0]=e;let t=mo.uint32View[0],n=t>>23&511;return mo.baseTable[n]+((t&8388607)>>mo.shiftTable[n])}function _o(e){let t=e>>10;return mo.uint32View[0]=mo.mantissaTable[mo.offsetTable[t]+(e&1023)]+mo.exponentTable[t],mo.floatView[0]}var vo=class{static toHalfFloat(e){return go(e)}static fromHalfFloat(e){return _o(e)}},yo=new q,bo=new K,xo=0,So=class extends ni{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:xo++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ur,this.updateRanges=[],this.gpuType=jn,this.version=0,this._normalizationScale=e===void 0?void 0:Ei(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)bo.fromBufferAttribute(this,t),bo.applyMatrix3(e),this.setXY(t,bo.x,bo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)yo.fromBufferAttribute(this,t),yo.applyMatrix3(e),this.setXYZ(t,yo.x,yo.y,yo.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)yo.fromBufferAttribute(this,t),yo.applyMatrix4(e),this.setXYZ(t,yo.x,yo.y,yo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)yo.fromBufferAttribute(this,t),yo.applyNormalMatrix(e),this.setXYZ(t,yo.x,yo.y,yo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)yo.fromBufferAttribute(this,t),yo.transformDirection(e),this.setXYZ(t,yo.x,yo.y,yo.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?Di(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Oi(e,this.array):Math.round(e*t)}},Co=class extends So{constructor(e,t,n){super(new Uint16Array(e),t,n)}},wo=class extends So{constructor(e,t,n){super(new Uint32Array(e),t,n)}},X=class extends So{constructor(e,t,n){super(new Float32Array(e),t,n)}},To=new Qa,Eo=new q,Do=new q,Oo=class{constructor(e=new q,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?To.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Eo.subVectors(e,this.center);let t=Eo.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Eo,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Do.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Eo.copy(e.center).add(Do)),this.expandByPoint(Eo.copy(e.center).sub(Do))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ko=0,Ao=new $i,jo=new Ea,Mo=new q,No=new Qa,Po=new Qa,Fo=new q,Io=class e extends ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ko++}),this.uuid=si(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Kr(e)?wo:Co)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new J().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ao.makeRotationFromQuaternion(e),this.applyMatrix4(Ao),this}rotateX(e){return Ao.makeRotationX(e),this.applyMatrix4(Ao),this}rotateY(e){return Ao.makeRotationY(e),this.applyMatrix4(Ao),this}rotateZ(e){return Ao.makeRotationZ(e),this.applyMatrix4(Ao),this}translate(e,t,n){return Ao.makeTranslation(e,t,n),this.applyMatrix4(Ao),this}scale(e,t,n){return Ao.makeScale(e,t,n),this.applyMatrix4(Ao),this}lookAt(e){return jo.lookAt(e),jo.updateMatrix(),this.applyMatrix4(jo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Mo).negate(),this.translate(Mo.x,Mo.y,Mo.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new X(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&U(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qa);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)W(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new q(-1/0,-1/0,-1/0),new q(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];No.setFromBufferAttribute(n),this.morphTargetsRelative?(Fo.addVectors(this.boundingBox.min,No.min),this.boundingBox.expandByPoint(Fo),Fo.addVectors(this.boundingBox.max,No.max),this.boundingBox.expandByPoint(Fo)):(this.boundingBox.expandByPoint(No.min),this.boundingBox.expandByPoint(No.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&W(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)W(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new q,1/0);else if(e){let n=this.boundingSphere.center;if(No.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Po.setFromBufferAttribute(n),this.morphTargetsRelative?(Fo.addVectors(No.min,Po.min),No.expandByPoint(Fo),Fo.addVectors(No.max,Po.max),No.expandByPoint(Fo)):(No.expandByPoint(Po.min),No.expandByPoint(Po.max))}No.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Fo.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Fo));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Fo.fromBufferAttribute(a,t),o&&(Mo.fromBufferAttribute(e,t),Fo.add(Mo)),r=Math.max(r,n.distanceToSquared(Fo))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&W(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){W(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new So(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new q,s[e]=new q;let l=new q,u=new q,d=new q,f=new K,p=new K,m=new K,h=new q,g=new q;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new q,b=new q,x=new q,S=new q;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new So(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new q,i=new q,a=new q,o=new q,s=new q,c=new q,l=new q,u=new q;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Fo.fromBufferAttribute(e,t),Fo.normalize(),e.setXYZ(t,Fo.x,Fo.y,Fo.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new So(a,r,i)}if(this.index===null)return U(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Lo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=Ur,this.updateRanges=[],this.version=0,this.uuid=si()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Ro(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Ro(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Ro(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=si()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var zo=new q,Bo=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:Ei(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.applyMatrix4(e),this.setXYZ(t,zo.x,zo.y,zo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.applyNormalMatrix(e),this.setXYZ(t,zo.x,zo.y,zo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.transformDirection(e),this.setXYZ(t,zo.x,zo.y,zo.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Zr(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new So(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Zr(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?Di(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Oi(e,this.data.array):Math.round(e*t)}},Vo=new q,Ho=new q,Uo=new J,Wo=class{constructor(e=new q(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Vo.subVectors(n,t).cross(Ho.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Vo),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Uo.getNormalMatrix(e),r=this.coplanarPoint(Vo).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Go=0,Ko=class extends ni{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Go++}),this.uuid=si(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Y(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Hr,this.stencilZFail=Hr,this.stencilZPass=Hr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){U(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?U(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Y().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Wo().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new K().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new K().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},qo=class extends Ko{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new Y(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Jo,Yo=new q,Xo=new q,Zo=new q,Qo=new K,$o=new K,es=new $i,ts=new q,ns=new q,rs=new q,is=new K,as=new K,os=new K,ss=class extends Ea{constructor(e=new qo){if(super(),this.isSprite=!0,this.type=`Sprite`,Jo===void 0){Jo=new Io;let e=new Lo(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Jo.setIndex([0,1,2,0,2,3]),Jo.setAttribute(`position`,new Bo(e,3,0,!1)),Jo.setAttribute(`uv`,new Bo(e,2,3,!1))}this.geometry=Jo,this.material=e,this.center=new K(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&W(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Xo.setFromMatrixScale(this.matrixWorld),es.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Zo.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Xo.multiplyScalar(-Zo.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;cs(ts.set(-.5,-.5,0),Zo,a,Xo,r,i),cs(ns.set(.5,-.5,0),Zo,a,Xo,r,i),cs(rs.set(.5,.5,0),Zo,a,Xo,r,i),is.set(0,0),as.set(1,0),os.set(1,1);let o=e.ray.intersectTriangle(ts,ns,rs,!1,Yo);if(o===null&&(cs(ns.set(-.5,.5,0),Zo,a,Xo,r,i),as.set(0,1),o=e.ray.intersectTriangle(ts,rs,ns,!1,Yo),o===null))return;let s=e.ray.origin.distanceTo(Yo);s<e.near||s>e.far||t.push({distance:s,point:Yo.clone(),uv:Za.getInterpolation(Yo,ts,ns,rs,is,as,os,new K),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function cs(e,t,n,r,i,a){Qo.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?$o.copy(Qo):($o.x=a*Qo.x-i*Qo.y,$o.y=i*Qo.x+a*Qo.y),e.copy(t),e.x+=$o.x,e.y+=$o.y,e.applyMatrix4(es)}var ls=new q,us=new q,ds=new q,fs=new q,ps=class{constructor(e=new q,t=new q(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ls)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ls.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ls.copy(this.origin).addScaledVector(this.direction,t),ls.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){us.copy(e).add(t).multiplyScalar(.5),ds.copy(t).sub(e).normalize(),fs.copy(this.origin).sub(us);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ds),o=fs.dot(this.direction),s=-fs.dot(ds),c=fs.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(us).addScaledVector(ds,d),f}intersectSphere(e,t){if(e.radius<0)return null;ls.subVectors(e.center,this.origin);let n=ls.dot(this.direction),r=ls.dot(ls)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ls)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let N=S/w,te=C/w,P=1/w,ne=T-N*D,re=E-te*D,ie=O-N*A,ae=k-te*A,oe=j-N*M,se=ee-te*M,ce=oe*ae-se*ie,F=ne*se-re*oe,le=ie*re-ae*ne;if(r){if(ce<0||F<0||le<0)return null}else if((ce<0||F<0||le<0)&&(ce>0||F>0||le>0))return null;let ue=ce+F+le;if(ue===0)return null;let de=P*(ce*D+F*A+le*M);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ms=class extends Ko{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Y(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new la,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},hs=new $i,gs=new ps,_s=new Oo,vs=new q,ys=new q,bs=new q,xs=new q,Ss=new q,Cs=new q,ws=new q,Ts=new q,Es=class extends Ea{constructor(e=new Io,t=new ms){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Cs.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ss.fromBufferAttribute(s,e),a?Cs.addScaledVector(Ss,r):Cs.addScaledVector(Ss.sub(t),r))}t.add(Cs)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),_s.copy(n.boundingSphere),_s.applyMatrix4(i),gs.copy(e.ray).recast(e.near),_s.containsPoint(gs.origin)===!1&&(gs.intersectSphere(_s,vs)===null||gs.origin.distanceToSquared(vs)>(e.far-e.near)**2)||(hs.copy(i).invert(),gs.copy(e.ray).applyMatrix4(hs),(n.boundingBox===null||gs.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,gs)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Os(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Os(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Os(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Os(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Ds(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Ts.copy(s),Ts.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Ts);return l<n.near||l>n.far?null:{distance:l,point:Ts.clone(),object:e}}function Os(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,ys),e.getVertexPosition(c,bs),e.getVertexPosition(l,xs);let u=Ds(e,t,n,r,ys,bs,xs,ws);if(u){let e=new q;Za.getBarycoord(ws,ys,bs,xs,e),i&&(u.uv=Za.getInterpolatedAttribute(i,s,c,l,e,new K)),a&&(u.uv1=Za.getInterpolatedAttribute(a,s,c,l,e,new K)),o&&(u.normal=Za.getInterpolatedAttribute(o,s,c,l,e,new q),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new q,materialIndex:0};Za.getNormal(ys,bs,xs,t.normal),u.face=t,u.barycoord=e}return u}var ks=class extends qi{constructor(e=null,t=1,n=1,r,i,a,o,s,c=yn,l=yn,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},As=class extends So{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},js=new $i,Ms=new $i,Ns=[],Ps=new Qa,Fs=new $i,Is=new Es,Ls=new Oo,Rs=class extends Es{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new As(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Fs)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Qa),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,js),Ps.copy(e.boundingBox).applyMatrix4(js),this.boundingBox.union(Ps)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Oo),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,js),Ls.copy(e.boundingSphere).applyMatrix4(js),this.boundingSphere.union(Ls)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Is.geometry=this.geometry,Is.material=this.material,Is.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ls.copy(this.boundingSphere),Ls.applyMatrix4(n),e.ray.intersectsSphere(Ls)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,js),Ms.multiplyMatrices(n,js),Is.matrixWorld=Ms,Is.raycast(e,Ns);for(let e=0,n=Ns.length;e<n;e++){let n=Ns[e];n.instanceId=i,n.object=this,t.push(n)}Ns.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new As(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new ks(new Float32Array(r*this.count),r,this.count,Un,jn));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},zs=new Oo,Bs=new K(.5,.5),Vs=new q,Hs=class{constructor(e=new Wo,t=new Wo,n=new Wo,r=new Wo,i=new Wo,a=new Wo){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Gr,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),zs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),zs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(zs)}intersectsSprite(e){return zs.center.set(0,0,0),zs.radius=.7071067811865476+Bs.distanceTo(e.center),zs.applyMatrix4(e.matrixWorld),this.intersectsSphere(zs)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Vs.x=r.normal.x>0?e.max.x:e.min.x,Vs.y=r.normal.y>0?e.max.y:e.min.y,Vs.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Vs)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Us=new $i,Ws=class e{constructor(){this.coordinateSystem=Gr,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Us.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Hs),n[e].setFromProjectionMatrix(Us,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Hs),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}};function Gs(e,t){return e-t}function Ks(e,t){return e.z-t.z}function qs(e,t){return t.z-e.z}var Js=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,n,r){let i=this.pool,a=this.list;this.index>=i.length&&i.push({start:-1,count:-1,z:-1,index:-1});let o=i[this.index];a.push(o),this.index++,o.start=e,o.count=t,o.z=n,o.index=r}reset(){this.list.length=0,this.index=0}},Ys=new $i,Xs=new Y(1,1,1),Zs=new Hs,Qs=new Ws,$s=new Qa,ec=new Oo,tc=new q,nc=new q,rc=new q,ic=new q,ac=new Js,oc=new Es,sc=[];function cc(e,t,n=0){let r=t.itemSize;if(e.isInterleavedBufferAttribute||e.array.constructor!==t.array.constructor){let i=e.count;for(let a=0;a<i;a++)for(let i=0;i<r;i++)t.setComponent(a+n,i,e.getComponent(a,i))}else t.array.set(e.array,n*r);t.needsUpdate=!0}function lc(e,t){if(e.constructor!==t.constructor){let n=Math.min(e.length,t.length);for(let r=0;r<n;r++)t[r]=e[r]}else{let n=Math.min(e.length,t.length);t.set(new e.constructor(e.buffer,0,n))}}var uc=class extends Es{constructor(e,t,n=t*2,r){super(new Io,r),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._mergedDrawCounts=new Int32Array(e),this._mergedDrawStarts=new Int32Array(e),this._mergedDrawInstanceCounts=new Int32Array(e),this._mergedDrawCount=0,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._previousMatricesTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new ks(new Float32Array(e*e*4),e,e,Bn,jn);this._matricesTexture=t}_initIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new ks(new Uint32Array(e*e),e,e,Wn,An);this._indirectTexture=t}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new ks(new Float32Array(e*e*4).fill(1),e,e,Bn,jn);t.colorSpace=Li.workingColorSpace,this._colorsTexture=t}_initializeGeometry(e){let t=this.geometry,n=this._maxVertexCount,r=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in e.attributes){let{array:i,itemSize:a,normalized:o}=e.getAttribute(r),s=new So(new i.constructor(n*a),a,o);t.setAttribute(r,s)}if(e.getIndex()!==null){let e=n>65535?new Uint32Array(r):new Uint16Array(r);t.setIndex(new So(e,1))}this._geometryInitialized=!0}}_validateGeometry(e){let t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw Error(`THREE.BatchedMesh: All geometries must consistently have "index".`);for(let n in t.attributes){if(!e.hasAttribute(n))throw Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let r=e.getAttribute(n),i=t.getAttribute(n);if(r.itemSize!==i.itemSize||r.normalized!==i.normalized)throw Error(`THREE.BatchedMesh: Added geometry attribute "${n}" has an inconsistent itemSize or normalized value.`)}}validateInstanceId(e){let t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){let t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qa);let e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let n=0,r=t.length;n<r;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,Ys),this.getBoundingBoxAt(r,$s).applyMatrix4(Ys),e.union($s)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oo);let e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let n=0,r=t.length;n<r;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,Ys),this.getBoundingSphereAt(r,ec).applyMatrix4(Ys),e.union(ec)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw Error(`THREE.BatchedMesh: Maximum item count reached.`);let t={visible:!0,active:!0,geometryIndex:e},n=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(Gs),n=this._availableInstanceIds.shift(),this._instanceInfo[n]=t):(n=this._instanceInfo.length,this._instanceInfo.push(t));let r=this._matricesTexture;Ys.identity().toArray(r.image.data,n*16),r.needsUpdate=!0;let i=this._colorsTexture;return i&&(Xs.toArray(i.image.data,n*4),i.needsUpdate=!0),this._visibilityChanged=!0,n}addGeometry(e,t=-1,n=-1){this._initializeGeometry(e),this._validateGeometry(e);let r={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},i=this._geometryInfo;r.vertexStart=this._nextVertexStart,r.reservedVertexCount=t===-1?e.getAttribute(`position`).count:t;let a=e.getIndex();if(a!==null&&(r.indexStart=this._nextIndexStart,r.reservedIndexCount=n===-1?a.count:n),r.indexStart!==-1&&r.indexStart+r.reservedIndexCount>this._maxIndexCount||r.vertexStart+r.reservedVertexCount>this._maxVertexCount)throw Error(`THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.`);let o;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(Gs),o=this._availableGeometryIds.shift(),i[o]=r):(o=this._geometryCount,this._geometryCount++,i.push(r)),this.setGeometryAt(o,e),this._nextIndexStart=r.indexStart+r.reservedIndexCount,this._nextVertexStart=r.vertexStart+r.reservedVertexCount,o}setGeometryAt(e,t){if(e>=this._geometryCount)throw Error(`THREE.BatchedMesh: Maximum geometry count reached.`);this._validateGeometry(t);let n=this.geometry,r=n.getIndex()!==null,i=n.getIndex(),a=t.getIndex(),o=this._geometryInfo[e];if(r&&a.count>o.reservedIndexCount||t.attributes.position.count>o.reservedVertexCount)throw Error(`THREE.BatchedMesh: Reserved space not large enough for provided geometry.`);let s=o.vertexStart,c=o.reservedVertexCount;o.vertexCount=t.getAttribute(`position`).count;for(let e in n.attributes){let r=t.getAttribute(e),i=n.getAttribute(e);cc(r,i,s);let a=r.itemSize;for(let e=r.count,t=c;e<t;e++){let t=s+e;for(let e=0;e<a;e++)i.setComponent(t,e,0)}i.needsUpdate=!0,i.addUpdateRange(s*a,c*a)}if(r){let e=o.indexStart,n=o.reservedIndexCount;o.indexCount=t.getIndex().count;for(let t=0;t<a.count;t++)i.setX(e+t,s+a.getX(t));for(let t=a.count,r=n;t<r;t++)i.setX(e+t,s);i.needsUpdate=!0,i.addUpdateRange(e,o.reservedIndexCount)}return o.start=r?o.indexStart:o.vertexStart,o.count=r?o.indexCount:o.vertexCount,o.boundingBox=null,t.boundingBox!==null&&(o.boundingBox=t.boundingBox.clone()),o.boundingSphere=null,t.boundingSphere!==null&&(o.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){let t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;let n=this._instanceInfo;for(let t=0,r=n.length;t<r;t++)n[t].active&&n[t].geometryIndex===e&&this.deleteInstance(t);return t[e].active=!1,this._availableGeometryIds.push(e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,this._availableInstanceIds.push(e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0,n=this._geometryInfo,r=n.map((e,t)=>t).sort((e,t)=>n[e].vertexStart-n[t].vertexStart),i=this.geometry;for(let a=0,o=n.length;a<o;a++){let o=n[r[a]];if(o.active!==!1){if(i.index!==null){if(o.indexStart!==t){let{indexStart:n,vertexStart:r,reservedIndexCount:a}=o,s=i.index,c=s.array,l=e-r;for(let e=n;e<n+a;e++)c[e]=c[e]+l;s.array.copyWithin(t,n,n+a),s.addUpdateRange(t,a),s.needsUpdate=!0,o.indexStart=t}t+=o.reservedIndexCount}if(o.vertexStart!==e){let{vertexStart:t,reservedVertexCount:n}=o,r=i.attributes;for(let i in r){let a=r[i],{array:o,itemSize:s}=a;o.copyWithin(e*s,t*s,(t+n)*s),a.addUpdateRange(e*s,n*s),a.needsUpdate=!0}o.vertexStart=e}e+=o.reservedVertexCount,o.start=i.index?o.indexStart:o.vertexStart}}return this._nextIndexStart=t,this._nextVertexStart=e,this._visibilityChanged=!0,this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,r=this._geometryInfo[e];if(r.boundingBox===null){let e=new Qa,t=n.index,i=n.attributes.position;for(let n=r.start,a=r.start+r.count;n<a;n++){let r=n;t&&(r=t.getX(r)),e.expandByPoint(tc.fromBufferAttribute(i,r))}r.boundingBox=e}return t.copy(r.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,r=this._geometryInfo[e];if(r.boundingSphere===null){let t=new Oo;this.getBoundingBoxAt(e,$s),$s.getCenter(t.center);let i=n.index,a=n.attributes.position,o=0;for(let e=r.start,n=r.start+r.count;e<n;e++){let n=e;i&&(n=i.getX(n)),tc.fromBufferAttribute(a,n),o=Math.max(o,t.center.distanceToSquared(tc))}t.radius=Math.sqrt(o),r.boundingSphere=t}return t.copy(r.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);let n=this._matricesTexture,r=this._matricesTexture.image.data;return t.toArray(r,e*16),n.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null?t.isVector4?t.set(1,1,1,1):t.setRGB(1,1,1):t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t||(this._instanceInfo[e].visible=t,this._visibilityChanged=!0),this}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this._visibilityChanged=!0,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);let n=this._geometryInfo[e];return t.vertexStart=n.vertexStart,t.vertexCount=n.vertexCount,t.reservedVertexCount=n.reservedVertexCount,t.indexStart=n.indexStart,t.indexCount=n.indexCount,t.reservedIndexCount=n.reservedIndexCount,t.start=n.start,t.count=n.count,t}setInstanceCount(e){let t=this._availableInstanceIds,n=this._instanceInfo;for(t.sort(Gs);t[t.length-1]===n.length-1;)n.pop(),t.pop();if(e<n.length)throw Error(`THREE.BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);let r=new Int32Array(e),i=new Int32Array(e);lc(this._multiDrawCounts,r),lc(this._multiDrawStarts,i),this._multiDrawCounts=r,this._multiDrawStarts=i;let a=new Int32Array(e),o=new Int32Array(e),s=new Int32Array(e);lc(this._mergedDrawCounts,a),lc(this._mergedDrawStarts,o),lc(this._mergedDrawInstanceCounts,s),this._mergedDrawCounts=a,this._mergedDrawStarts=o,this._mergedDrawInstanceCounts=s,this._maxInstanceCount=e;let c=this._indirectTexture,l=this._matricesTexture,u=this._colorsTexture;c.dispose(),this._initIndirectTexture(),lc(c.image.data,this._indirectTexture.image.data),l.dispose(),this._initMatricesTexture(),lc(l.image.data,this._matricesTexture.image.data),u&&(u.dispose(),this._initColorsTexture(),lc(u.image.data,this._colorsTexture.image.data)),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}setGeometrySize(e,t){let n=[...this._geometryInfo].filter(e=>e.active);if(Math.max(...n.map(e=>e.vertexStart+e.reservedVertexCount))>e)throw Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(e=>e.indexStart+e.reservedIndexCount))>t)throw Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new Io,this._initializeGeometry(r));let i=this.geometry;r.index&&lc(r.index.array,i.index.array);for(let e in r.attributes)lc(r.attributes[e].array,i.attributes[e].array);this._visibilityChanged=!0}raycast(e,t){let n=this._instanceInfo,r=this._geometryInfo,i=this.matrixWorld,a=this.geometry;oc.material=this.material,oc.geometry.index=a.index,oc.geometry.attributes=a.attributes,oc.geometry.boundingBox===null&&(oc.geometry.boundingBox=new Qa),oc.geometry.boundingSphere===null&&(oc.geometry.boundingSphere=new Oo);for(let a=0,o=n.length;a<o;a++){if(!n[a].visible||!n[a].active)continue;let o=n[a].geometryIndex,s=r[o];oc.geometry.setDrawRange(s.start,s.count),this.getMatrixAt(a,oc.matrixWorld).premultiply(i),this.getBoundingBoxAt(o,oc.geometry.boundingBox),this.getBoundingSphereAt(o,oc.geometry.boundingSphere),oc.raycast(e,sc);for(let e=0,n=sc.length;e<n;e++){let n=sc[e];n.object=this,n.batchId=a,t.push(n)}sc.length=0}oc.material=null,oc.geometry.index=null,oc.geometry.attributes={},oc.geometry.setDrawRange(0,1/0)}copy(e){return super.copy(e),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this._geometryInfo=e._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox===null?null:e.boundingBox.clone(),boundingSphere:e.boundingSphere===null?null:e.boundingSphere.clone()})),this._instanceInfo=e._instanceInfo.map(e=>({...e})),this._availableInstanceIds=e._availableInstanceIds.slice(),this._availableGeometryIds=e._availableGeometryIds.slice(),this._nextIndexStart=e._nextIndexStart,this._nextVertexStart=e._nextVertexStart,this._geometryCount=e._geometryCount,this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._multiDrawBytesPerElement=e._multiDrawBytesPerElement,this._mergedDrawCounts=e._mergedDrawCounts.slice(),this._mergedDrawStarts=e._mergedDrawStarts.slice(),this._mergedDrawInstanceCounts=e._mergedDrawInstanceCounts.slice(),this._indirectTexture=e._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),e._colorsTexture===null?this._colorsTexture=null:(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}_updateDrawParameters(e,t,n,r=`multiDraw`){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let i=t.getIndex(),a=i===null?1:i.array.BYTES_PER_ELEMENT,o=1;n.wireframe&&(o=2,a=t.attributes.position.count>65535?4:2);let s=this._instanceInfo,c=this._multiDrawStarts,l=this._multiDrawCounts,u=this._mergedDrawStarts,d=this._mergedDrawCounts,f=this._mergedDrawInstanceCounts,p=this._geometryInfo,m=this.perObjectFrustumCulled,h=this._indirectTexture,g=h.image.data,_=e.isArrayCamera?Qs:Zs;m&&(e.isArrayCamera?_.setFromArrayCamera(e):(Ys.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse).multiply(this.matrixWorld),_.setFromProjectionMatrix(Ys,e.coordinateSystem,e.reversedDepth)));let v=0,y=0;if(this.sortObjects){Ys.copy(this.matrixWorld).invert(),nc.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ys),rc.set(0,0,-1).transformDirection(e.matrixWorld).transformDirection(Ys);for(let e=0,t=s.length;e<t;e++)if(s[e].visible&&s[e].active){let t=s[e].geometryIndex;this.getMatrixAt(e,Ys),this.getBoundingSphereAt(t,ec).applyMatrix4(Ys);let n=!1;if(m&&(n=!_.intersectsSphere(ec)),!n){let n=p[t],r=ic.subVectors(ec.center,nc).dot(rc);ac.push(n.start,n.count,r,e)}}let t=ac.list,i=this.customSort;i===null?t.sort(n.transparent?qs:Ks):i.call(this,t,e);for(let e=0,n=t.length;e<n;e++){let n=t[e],i=n.start*a*o,s=n.count*o;r===`merged`?y>0&&u[y-1]===i&&d[y-1]===s?f[y-1]++:(u[y]=i,d[y]=s,f[y]=1,y++):(c[v]=i,l[v]=s),g[v]=n.index,v++}ac.reset()}else for(let e=0,t=s.length;e<t;e++)if(s[e].visible&&s[e].active){let t=s[e].geometryIndex,n=!1;if(m&&(this.getMatrixAt(e,Ys),this.getBoundingSphereAt(t,ec).applyMatrix4(Ys),n=!_.intersectsSphere(ec)),!n){let n=p[t],i=n.start*a*o,s=n.count*o;r===`merged`?y>0&&u[y-1]===i&&d[y-1]===s?f[y-1]++:(u[y]=i,d[y]=s,f[y]=1,y++):(c[v]=i,l[v]=s),g[v]=e,v++}}h.needsUpdate=!0,this._multiDrawCount=v,this._mergedDrawCount=y,this._multiDrawBytesPerElement=a,this._visibilityChanged=!1}onBeforeRender(e,t,n,r,i){e.isWebGPURenderer===!0?(this._visibilityChanged||this.perObjectFrustumCulled||this.sortObjects)&&(this._indirectTexture.needsUpdate=!0):this._updateDrawParameters(n,r,i)}onBeforeShadow(e,t,n,r,i,a){e.isWebGPURenderer!==!0&&this._updateDrawParameters(r,i,a)}},dc=class extends Ko{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new Y(16777215),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},fc=new q,pc=new q,mc=new $i,hc=new ps,gc=new Oo,_c=new q,vc=new q,yc=class extends Ea{constructor(e=new Io,t=new dc){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)fc.fromBufferAttribute(t,e-1),pc.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=fc.distanceTo(pc);e.setAttribute(`lineDistance`,new X(n,1))}else U(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),gc.copy(n.boundingSphere),gc.applyMatrix4(r),gc.radius+=i,e.ray.intersectsSphere(gc)===!1)return;mc.copy(r).invert(),hc.copy(e.ray).applyMatrix4(mc);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=bc(this,e,hc,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=bc(this,e,hc,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=bc(this,e,hc,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=bc(this,e,hc,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function bc(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(fc.fromBufferAttribute(s,i),pc.fromBufferAttribute(s,a),n.distanceSqToSegment(fc,pc,_c,vc)>r)return;_c.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(_c);if(!(c<t.near||c>t.far))return{distance:c,point:vc.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var xc=new q,Sc=new q,Cc=class extends yc{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)xc.fromBufferAttribute(t,e),Sc.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+xc.distanceTo(Sc);e.setAttribute(`lineDistance`,new X(n,1))}else U(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},wc=class extends Ko{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new Y(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Tc=new $i,Ec=new ps,Dc=new Oo,Oc=new q,kc=class extends Ea{constructor(e=new Io,t=new wc){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Dc.copy(n.boundingSphere),Dc.applyMatrix4(r),Dc.radius+=i,e.ray.intersectsSphere(Dc)===!1)return;Tc.copy(r).invert(),Ec.copy(e.ray).applyMatrix4(Tc);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Oc.fromBufferAttribute(l,n),Ac(Oc,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Oc.fromBufferAttribute(l,a),Ac(Oc,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Ac(e,t,n,r,i,a,o){let s=Ec.distanceSqToPoint(e);if(s<n){let n=new q;Ec.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var jc=class extends qi{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Mc=class extends qi{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Nc=class extends qi{constructor(e,t,n=An,r,i,a,o=yn,s=yn,c,l=Vn,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ui(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Pc=class extends Nc{constructor(e,t=An,n=301,r,i,a=yn,o=yn,s,c=Vn){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Fc=class extends qi{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ic=class e extends Io{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new X(c,3)),this.setAttribute(`normal`,new X(l,3)),this.setAttribute(`uv`,new X(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new q;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Lc=class e extends Io{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new q,g=new q;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=.5/r:_===p&&(C=-.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new X(o,3)),this.setAttribute(`normal`,new X(s,3)),this.setAttribute(`uv`,new X(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Rc=class e extends Io{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new q,l=new K;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new X(a,3)),this.setAttribute(`normal`,new X(o,3)),this.setAttribute(`uv`,new X(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},zc=class e extends Io{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new X(u,3)),this.setAttribute(`normal`,new X(d,3)),this.setAttribute(`uv`,new X(f,2));function _(){let a=new q,_=new q,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new K,m=new q,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Bc=class e extends zc{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Vc=class e extends Io{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new X(i,3)),this.setAttribute(`normal`,new X(i.slice(),3)),this.setAttribute(`uv`,new X(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new q,r=new q,i=new q;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new q;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new q;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new q,t=new q,n=new q,r=new q,o=new K,s=new K,c=new K;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Hc=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){U(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new K:new q);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new q,r=[],i=[],a=[],o=new q,s=new $i;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new q)}i[0]=new q,a[0]=new q;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(G(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(G(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Uc=class extends Hc{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new K){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Wc=class extends Uc{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Gc(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Kc=new q,qc=new q,Jc=new Gc,Yc=new Gc,Xc=new Gc,Zc=class extends Hc{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new q){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(qc.subVectors(r[0],r[1]).add(r[0]),c=qc);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Kc.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Kc),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Jc.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Yc.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Xc.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Jc.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Yc.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Xc.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Jc.calc(s),Yc.calc(s),Xc.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new q().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Qc(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function $c(e,t){let n=1-e;return n*n*t}function el(e,t){return 2*(1-e)*e*t}function tl(e,t){return e*e*t}function nl(e,t,n,r){return $c(e,t)+el(e,n)+tl(e,r)}function rl(e,t){let n=1-e;return n*n*n*t}function il(e,t){let n=1-e;return 3*n*n*e*t}function al(e,t){return 3*(1-e)*e*e*t}function ol(e,t){return e*e*e*t}function sl(e,t,n,r,i){return rl(e,t)+il(e,n)+al(e,r)+ol(e,i)}var cl=class extends Hc{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(sl(e,r.x,i.x,a.x,o.x),sl(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ll=class extends Hc{constructor(e=new q,t=new q,n=new q,r=new q){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new q){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(sl(e,r.x,i.x,a.x,o.x),sl(e,r.y,i.y,a.y,o.y),sl(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ul=class extends Hc{constructor(e=new K,t=new K){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new K){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},dl=class extends Hc{constructor(e=new q,t=new q){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new q){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new q){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},fl=class extends Hc{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(nl(e,r.x,i.x,a.x),nl(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},pl=class extends Hc{constructor(e=new q,t=new q,n=new q){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new q){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(nl(e,r.x,i.x,a.x),nl(e,r.y,i.y,a.y),nl(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ml=class extends Hc{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new K){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Qc(o,s.x,c.x,l.x,u.x),Qc(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this}},hl=Object.freeze({__proto__:null,ArcCurve:Wc,CatmullRomCurve3:Zc,CubicBezierCurve:cl,CubicBezierCurve3:ll,EllipseCurve:Uc,LineCurve:ul,LineCurve3:dl,QuadraticBezierCurve:fl,QuadraticBezierCurve3:pl,SplineCurve:ml}),gl=class extends Hc{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new hl[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new hl[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},_l=class extends gl{constructor(e){super(),this.type=`Path`,this.currentPoint=new K,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ul(this.currentPoint.clone(),new K(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new fl(this.currentPoint.clone(),new K(e,t),new K(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new cl(this.currentPoint.clone(),new K(e,t),new K(n,r),new K(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new ml([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Uc(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},vl=class extends _l{constructor(e){super(e),this.uuid=si(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new _l().fromJSON(n))}return this}};function yl(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=bl(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=Dl(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return Sl(a,o,n,s,c,l,0),o}function bl(e,t,n,r,i){let a;if(i===Zl(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Jl(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Jl(i/r|0,e[i],e[i+1],a);return a&&Bl(a,a.next)&&(Yl(a),a=a.next),a}function xl(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Bl(n,n.next)||zl(n.prev,n,n.next)===0)){if(Yl(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function Sl(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Ml(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?wl(e,r,i,a):Cl(e))t.push(c.i,e.i,l.i),Yl(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=Tl(xl(e),t),Sl(e,t,n,r,i,a,2)):o===2&&El(e,t,n,r,i,a):Sl(xl(e),t,n,r,i,a,1);break}}}function Cl(e){let t=e.prev,n=e,r=e.next;if(zl(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&Ll(i,s,a,c,o,l,m.x,m.y)&&zl(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function wl(e,t,n,r){let i=e.prev,a=e,o=e.next;if(zl(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=Pl(p,m,t,n,r),v=Pl(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Ll(s,u,c,d,l,f,y.x,y.y)&&zl(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Ll(s,u,c,d,l,f,b.x,b.y)&&zl(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Ll(s,u,c,d,l,f,y.x,y.y)&&zl(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Ll(s,u,c,d,l,f,b.x,b.y)&&zl(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Tl(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Bl(r,i)&&Vl(r,n,n.next,i)&&Gl(r,i)&&Gl(i,r)&&(t.push(r.i,n.i,i.i),Yl(n),Yl(n.next),n=e=i),n=n.next}while(n!==e);return xl(n)}function El(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&Rl(o,e)){let s=ql(o,e);o=xl(o,o.next),s=xl(s,s.next),Sl(o,t,n,r,i,a,0),Sl(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function Dl(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=bl(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(Fl(o))}i.sort(Ol);for(let e=0;e<i.length;e++)n=kl(i[e],n);return n}function Ol(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function kl(e,t){let n=Al(e,t);if(!n)return t;let r=ql(n,e);return xl(r,r.next),xl(n,n.next)}function Al(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Bl(e,n))return n;do{if(Bl(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&Il(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);Gl(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&jl(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function jl(e,t){return zl(e.prev,e,t.prev)<0&&zl(t.next,e,e.next)<0}function Ml(e,t,n,r){let i=e;do i.z===0&&(i.z=Pl(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Nl(i)}function Nl(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function Pl(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function Fl(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Il(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Ll(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&Il(e,t,n,r,i,a,o,s)}function Rl(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!Wl(e,t)&&(Gl(e,t)&&Gl(t,e)&&Kl(e,t)&&(zl(e.prev,e,t.prev)||zl(e,t.prev,t))||Bl(e,t)&&zl(e.prev,e,e.next)>0&&zl(t.prev,t,t.next)>0)}function zl(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Bl(e,t){return e.x===t.x&&e.y===t.y}function Vl(e,t,n,r){let i=Ul(zl(e,t,n)),a=Ul(zl(e,t,r)),o=Ul(zl(n,r,e)),s=Ul(zl(n,r,t));return!!(i!==a&&o!==s||i===0&&Hl(e,n,t)||a===0&&Hl(e,r,t)||o===0&&Hl(n,e,r)||s===0&&Hl(n,t,r))}function Hl(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Ul(e){return e>0?1:e<0?-1:0}function Wl(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Vl(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function Gl(e,t){return zl(e.prev,e,e.next)<0?zl(e,t,e.next)>=0&&zl(e,e.prev,t)>=0:zl(e,t,e.prev)<0||zl(e,e.next,t)<0}function Kl(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function ql(e,t){let n=Xl(e.i,e.x,e.y),r=Xl(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Jl(e,t,n,r){let i=Xl(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function Yl(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Xl(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Zl(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var Ql=class{static triangulate(e,t,n=2){return yl(e,t,n)}},$l=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];eu(e),tu(n,e);let a=e.length;t.forEach(eu);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,tu(n,t[e]);let o=Ql.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function eu(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function tu(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var nu=class e extends Io{constructor(e=new vl([new K(.5,.5),new K(-.5,.5),new K(-.5,-.5),new K(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++){let n=e[t];a(n)}this.setAttribute(`position`,new X(r,3)),this.setAttribute(`uv`,new X(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?ru:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new q,b=new q,x=new q}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!$l.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];$l.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||W(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new K(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new K(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let ee=[],M,N=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);ee.push(M),N=N.concat(M)}let te;if(p===0)te=$l.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);oe(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];M=ee[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],M[e],a);oe(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}te=$l.triangulateShape(e,t)}let P=te.length,ne=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],N[e],ne):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),oe(x.x,x.y,x.z)):oe(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],N[t],ne):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),oe(x.x,x.y,x.z)):oe(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);oe(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=ee[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],M[e],r);_?oe(i.x,i.y+g[s-1].y,g[s-1].x+n):oe(i.x,i.y,c+n)}}}re(),ie();function re(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<P;e++){let n=te[e];se(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<P;e++){let n=te[e];se(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<P;e++){let t=te[e];se(t[2],t[1],t[0])}for(let e=0;e<P;e++){let t=te[e];se(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function ie(){let e=r.length/3,t=0;ae(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ae(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function ae(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);ce(t+r+n,t+i+n,t+i+a,t+r+a)}}}function oe(e,t,n){a.push(e),a.push(t),a.push(n)}function se(e,t,i){F(e),F(t),F(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);le(o[0]),le(o[1]),le(o[2])}function ce(e,t,i,a){F(e),F(t),F(a),F(t),F(i),F(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);le(s[0]),le(s[1]),le(s[3]),le(s[1]),le(s[2]),le(s[3])}function F(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function le(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return iu(t,n,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new hl[i.type]().fromJSON(i)),new e(r,t.options)}},ru={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new K(a,o),new K(s,c),new K(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new K(o,1-c),new K(l,1-d),new K(f,1-m),new K(h,1-_)]:[new K(s,1-c),new K(u,1-d),new K(p,1-m),new K(g,1-_)]}};function iu(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var au=class e extends Vc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},ou=class e extends Io{constructor(e=[new K(0,-.5),new K(.5,0),new K(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=G(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new q,d=new K,f=new q,p=new q,m=new q,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=g*1,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=g*1,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new X(a,3)),this.setAttribute(`uv`,new X(o,2)),this.setAttribute(`normal`,new X(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},su=class e extends Io{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new X(p,3)),this.setAttribute(`normal`,new X(m,3)),this.setAttribute(`uv`,new X(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},cu=class e extends Io{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new q,p=new K;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new X(s,3)),this.setAttribute(`normal`,new X(c,3)),this.setAttribute(`uv`,new X(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},lu=class e extends Io{constructor(e=new vl([new K(0,.5),new K(-.5,-.5),new K(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new X(r,3)),this.setAttribute(`normal`,new X(i,3)),this.setAttribute(`uv`,new X(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;$l.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];$l.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=$l.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return uu(t,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function uu(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var du=class e extends Io{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new q,d=new q,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new X(p,3)),this.setAttribute(`normal`,new X(m,3)),this.setAttribute(`uv`,new X(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},fu=class e extends Io{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new q,f=new q,p=new q;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new X(c,3)),this.setAttribute(`normal`,new X(l,3)),this.setAttribute(`uv`,new X(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},pu=class e extends Io{constructor(e=new pl(new q(-1,-1,0),new q(-1,1,0),new q(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new q,s=new q,c=new K,l=new q,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute(`position`,new X(u,3)),this.setAttribute(`normal`,new X(d,3)),this.setAttribute(`uv`,new X(f,2));function m(){for(let e=0;e<t;e++)h(e);h(i===!1?t:0),_(),g()}function h(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function g(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}function _(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new hl[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},mu=class extends Io{constructor(e=null){if(super(),this.type=`WireframeGeometry`,this.parameters={geometry:e},e!==null){let t=[],n=new Set,r=new q,i=new q;if(e.index!==null){let a=e.attributes.position,o=e.index,s=e.groups;s.length===0&&(s=[{start:0,count:o.count,materialIndex:0}]);for(let e=0,c=s.length;e<c;++e){let c=s[e],l=c.start,u=c.count;for(let e=l,s=l+u;e<s;e+=3)for(let s=0;s<3;s++){let c=o.getX(e+s),l=o.getX(e+(s+1)%3);r.fromBufferAttribute(a,c),i.fromBufferAttribute(a,l),hu(r,i,n)===!0&&(t.push(r.x,r.y,r.z),t.push(i.x,i.y,i.z))}}}else{let a=e.attributes.position;for(let e=0,o=a.count/3;e<o;e++)for(let o=0;o<3;o++){let s=3*e+o,c=3*e+(o+1)%3;r.fromBufferAttribute(a,s),i.fromBufferAttribute(a,c),hu(r,i,n)===!0&&(t.push(r.x,r.y,r.z),t.push(i.x,i.y,i.z))}}this.setAttribute(`position`,new X(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function hu(e,t,n){let r=`${e.x},${e.y},${e.z}-${t.x},${t.y},${t.z}`,i=`${t.x},${t.y},${t.z}-${e.x},${e.y},${e.z}`;return n.has(r)===!0||n.has(i)===!0?!1:(n.add(r),n.add(i),!0)}function gu(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(vu(i))i.isRenderTargetTexture?(U(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(vu(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function _u(e){let t={};for(let n=0;n<e.length;n++){let r=gu(e[n]);for(let e in r)t[e]=r[e]}return t}function vu(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function yu(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function bu(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Li.workingColorSpace}var xu={clone:gu,merge:_u},Su=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,wu=class extends Ko{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Su,this.fragmentShader=Cu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=gu(e.uniforms),this.uniformsGroups=yu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Y().setHex(r.value);break;case`v2`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new q().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Ji().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new J().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new $i().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Tu=class extends wu{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Eu=class extends Ko{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new Y(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Y(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new K(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new la,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Du=class extends Ko{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new Y(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Y(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new K(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new la,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ou=class extends Ko{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Lr,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ku=class extends Ko{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Au=class extends dc{constructor(e){super(),this.isLineDashedMaterial=!0,this.type=`LineDashedMaterial`,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function ju(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Mu(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Nu=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Pu=class extends Nu{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Pr,endingEnd:Pr}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Fr:i=e,o=2*t-n;break;case Ir:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Fr:a=e,s=2*n-t;break;case Ir:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Fu=class extends Nu{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Iu=class extends Nu{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Lu=class extends Nu{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Bu(n,t,g,y,r);i[p]=Ru(x,o,_,b,m)}return i}};function Ru(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function zu(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Bu(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Ru(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=zu(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Vu=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=ju(t,this.TimeBufferType),this.values=ju(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ju(e.times,Array),values:ju(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Mu(e.settings)&&(n.settings={inTangents:ju(e.settings.inTangents,Array),outTangents:ju(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Iu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Fu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Pu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Lu(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Ar:t=this.InterpolantFactoryMethodDiscrete;break;case jr:t=this.InterpolantFactoryMethodLinear;break;case Mr:t=this.InterpolantFactoryMethodSmooth;break;case Nr:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return U(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ar;case this.InterpolantFactoryMethodLinear:return jr;case this.InterpolantFactoryMethodSmooth:return Mr;case this.InterpolantFactoryMethodBezier:return Nr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Mu(this.settings)&&(Hu(this.settings.inTangents,e),Hu(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Mu(this.settings)&&(Uu(this.settings.inTangents,e),Uu(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(W(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(W(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){W(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){W(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&qr(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){W(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Mr,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,Mu(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function Hu(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Uu(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Vu.prototype.ValueTypeName=``,Vu.prototype.TimeBufferType=Float32Array,Vu.prototype.ValueBufferType=Float32Array,Vu.prototype.DefaultInterpolation=jr;var Wu=class extends Vu{constructor(e,t,n){super(e,t,n)}};Wu.prototype.ValueTypeName=`bool`,Wu.prototype.ValueBufferType=Array,Wu.prototype.DefaultInterpolation=Ar,Wu.prototype.InterpolantFactoryMethodLinear=void 0,Wu.prototype.InterpolantFactoryMethodSmooth=void 0;var Gu=class extends Vu{constructor(e,t,n,r){super(e,t,n,r)}};Gu.prototype.ValueTypeName=`color`;var Ku=class extends Vu{constructor(e,t,n,r){super(e,t,n,r)}};Ku.prototype.ValueTypeName=`number`;var qu=class extends Nu{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Ai.slerpFlat(i,0,a,c-o,a,c,s);return i}},Ju=class extends Vu{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new qu(this.times,this.values,this.getValueSize(),e)}};Ju.prototype.ValueTypeName=`quaternion`,Ju.prototype.InterpolantFactoryMethodSmooth=void 0;var Yu=class extends Vu{constructor(e,t,n){super(e,t,n)}};Yu.prototype.ValueTypeName=`string`,Yu.prototype.ValueBufferType=Array,Yu.prototype.DefaultInterpolation=Ar,Yu.prototype.InterpolantFactoryMethodLinear=void 0,Yu.prototype.InterpolantFactoryMethodSmooth=void 0;var Xu=class extends Vu{constructor(e,t,n,r){super(e,t,n,r)}};Xu.prototype.ValueTypeName=`vector`;var Zu={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(Qu(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!Qu(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function Qu(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var $u=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},ed=class{constructor(e){this.manager=e===void 0?$u:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ed.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var td=new WeakMap,nd=class extends ed{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=Zu.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=td.get(a);e===void 0&&(e=[],td.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=Jr(`img`);function s(){l(),t&&t(this);let n=td.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}td.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),Zu.remove(`image:${e}`);let n=td.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}td.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Zu.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},rd=class extends ed{constructor(e){super(e)}load(e,t,n,r){let i=new qi,a=new nd(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},id=class extends Ea{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Y(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ad=class extends id{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Ea.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Y(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},od=new $i,sd=new q,cd=new q,ld=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new K(512,512),this.mapType=Tn,this.map=null,this.mapPass=null,this.matrix=new $i,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Hs,this._frameExtents=new K(1,1),this._viewportCount=1,this._viewports=[new Ji(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;sd.setFromMatrixPosition(e.matrixWorld),t.position.copy(sd),cd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(cd),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){od.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(od,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(od)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ud=new q,dd=new Ai,fd=new q,pd=class extends Ea{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new $i,this.projectionMatrix=new $i,this.projectionMatrixInverse=new $i,this.coordinateSystem=Gr,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ud,dd,fd),fd.x===1&&fd.y===1&&fd.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ud,dd,fd.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ud,dd,fd),fd.x===1&&fd.y===1&&fd.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ud,dd,fd.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},md=new q,hd=new K,gd=new K,_d=class extends pd{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=oi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ai*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return oi*2*Math.atan(Math.tan(ai*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){md.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(md.x,md.y).multiplyScalar(-e/md.z),md.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(md.x,md.y).multiplyScalar(-e/md.z)}getViewSize(e,t){return this.getViewBounds(e,hd,gd),t.subVectors(gd,hd)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ai*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},vd=class extends ld{constructor(){super(new _d(90,1,.5,500)),this.isPointLightShadow=!0}},yd=class extends id{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new vd}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},bd=class extends pd{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},xd=class extends ld{constructor(){super(new bd(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Sd=class extends id{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Ea.DEFAULT_UP),this.updateMatrix(),this.target=new Ea,this.shadow=new xd}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Cd=class extends Io{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},wd=-90,Td=1,Ed=class extends Ea{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new _d(wd,Td,e,t);r.layers=this.layers,this.add(r);let i=new _d(wd,Td,e,t);i.layers=this.layers,this.add(i);let a=new _d(wd,Td,e,t);a.layers=this.layers,this.add(a);let o=new _d(wd,Td,e,t);o.layers=this.layers,this.add(o);let s=new _d(wd,Td,e,t);s.layers=this.layers,this.add(s);let c=new _d(wd,Td,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Dd=class extends _d{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Od=`\\[\\]\\.:\\/`,kd=RegExp(`[\\[\\]\\.:\\/]`,`g`),Ad=`[^\\[\\]\\.:\\/]`,jd=`[^`+Od.replace(`\\.`,``)+`]`,Md=`((?:WC+[\\/:])*)`.replace(`WC`,Ad),Nd=`(WCOD+)?`.replace(`WCOD`,jd),Pd=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Ad),Fd=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Ad),Id=RegExp(`^`+Md+Nd+Pd+Fd+`$`),Ld=[`material`,`materials`,`bones`,`map`],Rd=class{constructor(e,t,n){let r=n||zd.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},zd=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(kd,``)}static parseTrackName(e){let t=Id.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Ld.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){U(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){W(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){W(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){W(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){W(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){W(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){W(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){W(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;W(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){W(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){W(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};zd.Composite=Rd,zd.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},zd.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},zd.prototype.GetterByBindingType=[zd.prototype._getValue_direct,zd.prototype._getValue_array,zd.prototype._getValue_arrayElement,zd.prototype._getValue_toArray],zd.prototype.SetterByBindingTypeAndVersioning=[[zd.prototype._setValue_direct,zd.prototype._setValue_direct_setNeedsUpdate,zd.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[zd.prototype._setValue_array,zd.prototype._setValue_array_setNeedsUpdate,zd.prototype._setValue_array_setMatrixWorldNeedsUpdate],[zd.prototype._setValue_arrayElement,zd.prototype._setValue_arrayElement_setNeedsUpdate,zd.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[zd.prototype._setValue_fromArray,zd.prototype._setValue_fromArray_setNeedsUpdate,zd.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Bd=class extends Lo{constructor(e,t,n=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}},Vd=new $i,Hd=class{constructor(e,t,n=0,r=1/0){this.ray=new ps(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new ua,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):W(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return Vd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Vd),this}intersectObject(e,t=!0,n=[]){return Wd(e,this,n,t),n.sort(Ud),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)Wd(e[r],this,n,t);return n.sort(Ud),n}};function Ud(e,t){return e.distance-t.distance}function Wd(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)Wd(r[e],t,n,!0)}}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var Gd=new K,Kd=class{constructor(e=new K(1/0,1/0),t=new K(-1/0,-1/0)){this.isBox2=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Gd.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(e){return this.isEmpty()?e.set(0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Gd).distanceTo(e)}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},qd=new q,Jd=new q,Yd=new q,Xd=new q,Zd=new q,Qd=new q,$d=new q,ef=class{constructor(e=new q,t=new q){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){qd.subVectors(e,this.start),Jd.subVectors(this.end,this.start);let n=Jd.dot(Jd);if(n===0)return 0;let r=Jd.dot(qd)/n;return t&&(r=G(r,0,1)),r}closestPointToPoint(e,t,n){let r=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(r).add(this.start)}distanceSqToLine3(e,t=Qd,n=$d){let r=1e-8*1e-8,i,a,o=this.start,s=e.start,c=this.end,l=e.end;Yd.subVectors(c,o),Xd.subVectors(l,s),Zd.subVectors(o,s);let u=Yd.dot(Yd),d=Xd.dot(Xd),f=Xd.dot(Zd);if(u<=r&&d<=r)return t.copy(o),n.copy(s),t.distanceToSquared(n);if(u<=r)i=0,a=f/d,a=G(a,0,1);else{let e=Yd.dot(Zd);if(d<=r)a=0,i=G(-e/u,0,1);else{let t=Yd.dot(Xd),n=u*d-t*t;i=n===0?0:G((t*f-e*d)/n,0,1),a=(t*i+f)/d,a<0?(a=0,i=G(-e/u,0,1)):a>1&&(a=1,i=G((t-e)/u,0,1))}}return t.copy(o).addScaledVector(Yd,i),n.copy(s).addScaledVector(Xd,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function tf(e,t,n,r){let i=nf(r);switch(n){case Rn:return e*t;case Un:return e*t/i.components*i.byteLength;case Wn:return e*t/i.components*i.byteLength;case Gn:return e*t*2/i.components*i.byteLength;case Kn:return e*t*2/i.components*i.byteLength;case zn:return e*t*3/i.components*i.byteLength;case Bn:return e*t*4/i.components*i.byteLength;case qn:return e*t*4/i.components*i.byteLength;case Jn:case Yn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Xn:case Zn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case $n:case tr:return Math.max(e,16)*Math.max(t,8)/4;case Qn:case er:return Math.max(e,8)*Math.max(t,8)/2;case nr:case rr:case ar:case or:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ir:case sr:case cr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case lr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ur:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case dr:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case fr:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case pr:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case mr:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case hr:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case gr:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case _r:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case vr:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case yr:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case br:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case xr:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Sr:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Cr:case wr:case Tr:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Er:case Dr:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Or:case kr:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function nf(e){switch(e){case Tn:case En:return{byteLength:1,components:1};case On:case Dn:case Mn:return{byteLength:2,components:1};case Nn:case Pn:return{byteLength:2,components:4};case An:case kn:case jn:return{byteLength:4,components:1};case In:case Ln:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?U(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function rf(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function af(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Z={alphahash_fragment:`#ifdef USE_ALPHAHASH
if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
const float ALPHA_HASH_SCALE = 0.05;
float hash2D( vec2 value ) {
return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
}
float hash3D( vec3 value ) {
return hash2D( vec2( hash2D( value.xy ), value.z ) );
}
float getAlphaHashThreshold( vec3 position ) {
float maxDeriv = max(
length( dFdx( position.xyz ) ),
length( dFdy( position.xyz ) )
);
float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
vec2 pixScales = vec2(
exp2( floor( log2( pixScale ) ) ),
exp2( ceil( log2( pixScale ) ) )
);
vec2 alpha = vec2(
hash3D( floor( pixScales.x * position.xyz ) ),
hash3D( floor( pixScales.y * position.xyz ) )
);
float lerpFactor = fract( log2( pixScale ) );
float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
float a = min( lerpFactor, 1.0 - lerpFactor );
vec3 cases = vec3(
x * x / ( 2.0 * a * ( 1.0 - a ) ),
( x - 0.5 * a ) / ( 1.0 - a ),
1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
);
float threshold = ( x < ( 1.0 - a ) )
? ( ( x < a ) ? cases.x : cases.y )
: cases.z;
return clamp( threshold , 1.0e-6, 1.0 );
}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
#ifdef ALPHA_TO_COVERAGE
diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
if ( diffuseColor.a == 0.0 ) discard;
#else
if ( diffuseColor.a < alphaTest ) discard;
#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
reflectedLight.indirectDiffuse *= ambientOcclusion;
#if defined( USE_CLEARCOAT ) 
clearcoatSpecularIndirect *= ambientOcclusion;
#endif
#if defined( USE_SHEEN ) 
sheenSpecularIndirect *= ambientOcclusion;
#endif
#if defined( USE_ENVMAP ) && defined( STANDARD )
float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
uniform sampler2D aoMap;
uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
#if ! defined( GL_ANGLE_multi_draw )
#define gl_DrawID _gl_DrawID
uniform int _gl_DrawID;
#endif
uniform highp sampler2D batchingTexture;
uniform highp usampler2D batchingIdTexture;
mat4 getBatchingMatrix( const in float i ) {
int size = textureSize( batchingTexture, 0 ).x;
int j = int( i ) * 4;
int x = j % size;
int y = j / size;
vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
return mat4( v1, v2, v3, v4 );
}
float getIndirectIndex( const in int i ) {
int size = textureSize( batchingIdTexture, 0 ).x;
int x = i % size;
int y = i / size;
return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
}
#endif
#ifdef USE_BATCHING_COLOR
uniform sampler2D batchingColorTexture;
vec4 getBatchingColor( const in float i ) {
int size = textureSize( batchingColorTexture, 0 ).x;
int j = int( i );
int x = j % size;
int y = j / size;
return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
}
#endif`,batching_vertex:`#ifdef USE_BATCHING
mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
vec3 halfDir = normalize( lightDir + viewDir );
float dotNH = saturate( dot( normal, halfDir ) );
float dotVH = saturate( dot( viewDir, halfDir ) );
vec3 F = F_Schlick( specularColor, 1.0, dotVH );
float G = G_BlinnPhong_Implicit( );
float D = D_BlinnPhong( shininess, dotNH );
return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
const mat3 XYZ_TO_REC709 = mat3(
3.2404542, -0.9692660,  0.0556434,
-1.5371385,  1.8760108, -0.2040259,
-0.4985314,  0.0415560,  1.0572252
);
vec3 Fresnel0ToIor( vec3 fresnel0 ) {
vec3 sqrtF0 = sqrt( fresnel0 );
return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
}
vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
}
float IorToFresnel0( float transmittedIor, float incidentIor ) {
return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
}
vec3 evalSensitivity( float OPD, vec3 shift ) {
float phase = 2.0 * PI * OPD * 1.0e-9;
vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
xyz /= 1.0685e-7;
vec3 rgb = XYZ_TO_REC709 * xyz;
return rgb;
}
vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
vec3 I;
float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
float cosTheta2Sq = 1.0 - sinTheta2Sq;
if ( cosTheta2Sq < 0.0 ) {
return vec3( 1.0 );
}
float cosTheta2 = sqrt( cosTheta2Sq );
float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
float R12 = F_Schlick( R0, 1.0, cosTheta1 );
float T121 = 1.0 - R12;
float phi12 = 0.0;
if ( iridescenceIOR < outsideIOR ) phi12 = PI;
float phi21 = PI - phi12;
vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
vec3 phi23 = vec3( 0.0 );
if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
vec3 phi = vec3( phi21 ) + phi23;
vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
vec3 r123 = sqrt( R123 );
vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
vec3 C0 = R12 + Rs;
I = C0;
vec3 Cm = Rs - T121;
for ( int m = 1; m <= 2; ++ m ) {
Cm *= r123;
vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
I += Cm * Sm;
}
return max( I, vec3( 0.0 ) );
}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
uniform sampler2D bumpMap;
uniform float bumpScale;
vec2 dHdxy_fwd() {
vec2 dSTdx = dFdx( vBumpMapUv );
vec2 dSTdy = dFdy( vBumpMapUv );
float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
return vec2( dBx, dBy );
}
vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
vec3 vN = surf_norm;
vec3 R1 = cross( vSigmaY, vN );
vec3 R2 = cross( vN, vSigmaX );
float fDet = dot( vSigmaX, R1 ) * faceDirection;
vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
return normalize( abs( fDet ) * surf_norm - vGrad );
}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
vec4 plane;
#ifdef ALPHA_TO_COVERAGE
float distanceToPlane, distanceGradient;
float clipOpacity = 1.0;
#pragma unroll_loop_start
for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
plane = clippingPlanes[ i ];
distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
distanceGradient = fwidth( distanceToPlane ) / 2.0;
clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
if ( clipOpacity == 0.0 ) discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
float unionClipOpacity = 1.0;
#pragma unroll_loop_start
for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
plane = clippingPlanes[ i ];
distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
distanceGradient = fwidth( distanceToPlane ) / 2.0;
unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
}
#pragma unroll_loop_end
clipOpacity *= 1.0 - unionClipOpacity;
#endif
diffuseColor.a *= clipOpacity;
if ( diffuseColor.a == 0.0 ) discard;
#else
#pragma unroll_loop_start
for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
plane = clippingPlanes[ i ];
if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
bool clipped = true;
#pragma unroll_loop_start
for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
plane = clippingPlanes[ i ];
clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
}
#pragma unroll_loop_end
if ( clipped ) discard;
#endif
#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
vColor *= color;
#elif defined( USE_COLOR )
vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
const highp float a = 12.9898, b = 78.233, c = 43758.5453;
highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
float precisionSafeLength( vec3 v ) { return length( v ); }
#else
float precisionSafeLength( vec3 v ) {
float maxComponent = max3( abs( v ) );
return length( v / maxComponent ) * maxComponent;
}
#endif
struct IncidentLight {
vec3 color;
vec3 direction;
bool visible;
};
struct ReflectedLight {
vec3 directDiffuse;
vec3 directSpecular;
vec3 indirectDiffuse;
vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
mat3 bm = mat3( batchingMatrix );
transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
transformedNormal = bm * transformedNormal;
#ifdef USE_TANGENT
transformedTangent = bm * transformedTangent;
#endif
#endif
#ifdef USE_INSTANCING
mat3 im = mat3( instanceMatrix );
transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
transformedNormal = im * transformedNormal;
#ifdef USE_TANGENT
transformedTangent = im * transformedTangent;
#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
uniform sampler2D displacementMap;
uniform float displacementScale;
uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
emissiveColor = sRGBTransferEOTF( emissiveColor );
#endif
totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vec3 cameraToFrag;
if ( isOrthographic ) {
cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
} else {
cameraToFrag = normalize( vWorldPosition - cameraPosition );
}
vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
#ifdef ENVMAP_MODE_REFLECTION
vec3 reflectVec = reflect( cameraToFrag, worldNormal );
#else
vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
#endif
#else
vec3 reflectVec = vReflect;
#endif
#ifdef ENVMAP_TYPE_CUBE
vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
#ifdef ENVMAP_BLENDING_MULTIPLY
outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
#elif defined( ENVMAP_BLENDING_MIX )
outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
#elif defined( ENVMAP_BLENDING_ADD )
outgoingLight += envColor.xyz * specularStrength * reflectivity;
#endif
#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
uniform float envMapIntensity;
uniform mat3 envMapRotation;
uniform samplerCube envMap;
#ifdef ENVMAP_TYPE_PMREM
float roughnessToMip( const in float roughness ) {
float r = clamp( roughness, 0.0, 1.0 );
return ENVMAP_MAX_LOD * r * ( 2.0 - r );
}
#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
uniform float reflectivity;
#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS
varying vec3 vWorldPosition;
uniform float refractionRatio;
#else
varying vec3 vReflect;
#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS
varying vec3 vWorldPosition;
#else
varying vec3 vReflect;
uniform float refractionRatio;
#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
vec3 getIBLIrradiance( const in vec3 normal ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
return PI * envMapColor.rgb * envMapIntensity;
#else
return vec3( 0.0 );
#endif
}
vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 reflectVec = reflect( - viewDir, normal );
reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
return envMapColor.rgb * envMapIntensity;
#else
return vec3( 0.0 );
#endif
}
#ifdef USE_RETROREFLECTION
vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
return envMapColor.rgb * envMapIntensity;
#else
return vec3( 0.0 );
#endif
}
#endif
#ifdef USE_ANISOTROPY
vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 bentNormal = cross( bitangent, viewDir );
bentNormal = normalize( cross( bentNormal, bitangent ) );
bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
return getIBLRadiance( viewDir, bentNormal, roughness );
#else
return vec3( 0.0 );
#endif
}
#ifdef USE_RETROREFLECTION
vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 bentNormal = cross( bitangent, viewDir );
bentNormal = normalize( cross( bentNormal, bitangent ) );
bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
return getIBLRetroRadiance( viewDir, bentNormal, roughness );
#else
return vec3( 0.0 );
#endif
}
#endif
#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vWorldPosition = worldPosition.xyz;
#else
vec3 cameraToVertex;
if ( isOrthographic ) {
cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
} else {
cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
}
vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
#ifdef ENVMAP_MODE_REFLECTION
vReflect = reflect( cameraToVertex, worldNormal );
#else
vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
#endif
#endif
#endif`,fog_vertex:`#ifdef USE_FOG
vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
#else
float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
#endif
gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
uniform vec3 fogColor;
varying float vFogDepth;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;
uniform float fogFar;
#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
float dotNL = dot( normal, lightDirection );
vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
#ifdef USE_GRADIENTMAP
return vec3( texture2D( gradientMap, coord ).r );
#else
vec2 fw = fwidth( coord ) * 0.5;
return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
uniform sampler2D lightMap;
uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
vec3 diffuseColor;
float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
float x = normal.x, y = normal.y, z = normal.z;
vec3 result = shCoefficients[ 0 ] * 0.886227;
result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
vec3 irradiance = ambientLightColor;
return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
if ( cutoffDistance > 0.0 ) {
distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
}
return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
struct SunLight {
vec3 direction;
vec3 color;
};
uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
light.color = sunLight.color;
light.direction = sunLight.direction;
light.visible = true;
}
#endif
#if NUM_DIR_LIGHTS > 0
struct DirectionalLight {
vec3 direction;
vec3 color;
};
uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
light.color = directionalLight.color;
light.direction = directionalLight.direction;
light.visible = true;
}
#endif
#if NUM_POINT_LIGHTS > 0
struct PointLight {
vec3 position;
vec3 color;
float distance;
float decay;
};
uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
vec3 lVector = pointLight.position - geometryPosition;
light.direction = normalize( lVector );
float lightDistance = length( lVector );
light.color = pointLight.color;
light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
light.visible = ( light.color != vec3( 0.0 ) );
}
#endif
#if NUM_SPOT_LIGHTS > 0
struct SpotLight {
vec3 position;
vec3 direction;
vec3 color;
float distance;
float decay;
float coneCos;
float penumbraCos;
};
uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
vec3 lVector = spotLight.position - geometryPosition;
light.direction = normalize( lVector );
float angleCos = dot( light.direction, spotLight.direction );
float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
if ( spotAttenuation > 0.0 ) {
float lightDistance = length( lVector );
light.color = spotLight.color * spotAttenuation;
light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
light.visible = ( light.color != vec3( 0.0 ) );
} else {
light.color = vec3( 0.0 );
light.visible = false;
}
}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
struct RectAreaLight {
vec3 color;
vec3 position;
vec3 halfWidth;
vec3 halfHeight;
};
uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
struct HemisphereLight {
vec3 direction;
vec3 skyColor;
vec3 groundColor;
};
uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
float dotNL = dot( normal, hemiLight.direction );
float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
return irradiance;
}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
vec3 diffuseColor;
vec3 specularColor;
float specularShininess;
float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
float diffuseRoughnessFactor = diffuseRoughness;
#ifdef USE_DIFFUSE_ROUGHNESSMAP
diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
#endif
material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
material.ior = ior;
#ifdef USE_SPECULAR
float specularIntensityFactor = specularIntensity;
vec3 specularColorFactor = specularColor;
#ifdef USE_SPECULAR_COLORMAP
specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
#endif
material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
#else
float specularIntensityFactor = 1.0;
vec3 specularColorFactor = vec3( 1.0 );
material.specularF90 = 1.0;
#endif
material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
material.specularColor = vec3( 0.04 );
material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
material.clearcoat = clearcoat;
material.clearcoatRoughness = clearcoatRoughness;
material.clearcoatF0 = vec3( 0.04 );
material.clearcoatF90 = 1.0;
#ifdef USE_CLEARCOATMAP
material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
#endif
material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
material.clearcoatRoughness += geometryRoughness;
material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
material.iridescence = iridescence;
material.iridescenceIOR = iridescenceIOR;
#ifdef USE_IRIDESCENCEMAP
material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
#else
material.iridescenceThickness = iridescenceThicknessMaximum;
#endif
#endif
#ifdef USE_SHEEN
material.sheenColor = sheenColor;
#ifdef USE_SHEEN_COLORMAP
material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
#endif
material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
#ifdef USE_SHEEN_ROUGHNESSMAP
material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
#endif
#endif
#ifdef USE_ANISOTROPY
#ifdef USE_ANISOTROPYMAP
mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
#else
vec2 anisotropyV = anisotropyVector;
#endif
material.anisotropy = length( anisotropyV );
if( material.anisotropy == 0.0 ) {
anisotropyV = vec2( 1.0, 0.0 );
} else {
anisotropyV /= material.anisotropy;
material.anisotropy = saturate( material.anisotropy );
}
material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
vec3 diffuseColor;
vec3 diffuseContribution;
vec3 specularColor;
vec3 specularColorBlended;
float roughness;
float metalness;
float specularF90;
float dispersion;
vec2 dfg;
vec3 multiScatteringCompensation;
#ifdef USE_DIFFUSE_ROUGHNESS
float diffuseRoughness;
#endif
#ifdef USE_RETROREFLECTION
float retroreflectivity;
#endif
#ifdef USE_CLEARCOAT
float clearcoat;
float clearcoatRoughness;
vec3 clearcoatF0;
float clearcoatF90;
#endif
#ifdef USE_IRIDESCENCE
float iridescence;
float iridescenceIOR;
float iridescenceThickness;
vec3 iridescenceFresnel;
vec3 iridescenceF0Dielectric;
vec3 iridescenceF0Metallic;
#endif
#ifdef USE_SHEEN
vec3 sheenColor;
float sheenRoughness;
#endif
#ifdef IOR
float ior;
#endif
#ifdef USE_TRANSMISSION
float transmission;
float transmissionAlpha;
float thickness;
float attenuationDistance;
vec3 attenuationColor;
#endif
#ifdef USE_ANISOTROPY
float anisotropy;
float alphaT;
vec3 anisotropyT;
vec3 anisotropyB;
#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
float x2 = x * x;
float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
const float EON_EPSILON = 1e-7;
float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
float muComp = 1.0 - mu;
float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
return A * ( 1.0 + roughness * gOverPi );
}
vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
vec3 rho = saturate( diffuseColor );
if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate( dot( normal, viewDir ) );
float s = dot( lightDir, viewDir ) - dotNL * dotNV;
float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
* max( EON_EPSILON, 1.0 - albedoV )
* max( EON_EPSILON, 1.0 - albedoL )
/ max( EON_EPSILON, 1.0 - averageAlbedo );
return singleScatter + multiScatter;
}
vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
vec3 rho = saturate( diffuseColor );
if ( roughness <= EON_EPSILON ) return rho;
float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
float a2 = pow2( alpha );
float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
float a2 = pow2( alpha );
float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
float a2 = alphaT * alphaB;
highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
highp float v2 = dot( v, v );
float w2 = a2 / v2;
return RECIPROCAL_PI * a2 * pow2 ( w2 );
}
#endif
#ifdef USE_CLEARCOAT
vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
vec3 f0 = material.clearcoatF0;
float f90 = material.clearcoatF90;
float roughness = max( material.clearcoatRoughness, 0.045 );
float alpha = pow2( roughness );
vec3 halfDir = normalize( lightDir + viewDir );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate( dot( normal, viewDir ) );
float dotNH = saturate( dot( normal, halfDir ) );
float dotVH = saturate( dot( viewDir, halfDir ) );
vec3 F = F_Schlick( f0, f90, dotVH );
float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
float D = D_GGX( alpha, dotNH );
return F * ( V * D );
}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
vec3 f0 = material.specularColorBlended;
float f90 = material.specularF90;
float roughness = max( material.roughness, 0.045 );
float alpha = pow2( roughness );
vec3 halfDir = normalize( lightDir + viewDir );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate( dot( normal, viewDir ) );
float dotNH = saturate( dot( normal, halfDir ) );
float dotVH = saturate( dot( viewDir, halfDir ) );
vec3 F = F_Schlick( f0, f90, dotVH );
#ifdef USE_IRIDESCENCE
F = mix( F, material.iridescenceFresnel, material.iridescence );
#endif
#ifdef USE_ANISOTROPY
float dotTL = dot( material.anisotropyT, lightDir );
float dotTV = dot( material.anisotropyT, viewDir );
float dotTH = dot( material.anisotropyT, halfDir );
float dotBL = dot( material.anisotropyB, lightDir );
float dotBV = dot( material.anisotropyB, viewDir );
float dotBH = dot( material.anisotropyB, halfDir );
float alphaT = max( material.alphaT, alpha );
float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
#else
float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
float D = D_GGX( alpha, dotNH );
#endif
return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
const float LUT_SIZE = 64.0;
const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
const float LUT_BIAS = 0.5 / LUT_SIZE;
float dotNV = saturate( dot( N, V ) );
vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
uv = uv * LUT_SCALE + LUT_BIAS;
return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
float l = length( f );
return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
float x = dot( v1, v2 );
float y = abs( x );
float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
float b = 3.4175940 + ( 4.1616724 + y ) * y;
float v = a / b;
float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
vec3 lightNormal = cross( v1, v2 );
if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
vec3 T1, T2;
T1 = normalize( V - N * dot( V, N ) );
T2 = - cross( N, T1 );
mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
vec3 coords[ 4 ];
coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
coords[ 0 ] = normalize( coords[ 0 ] );
coords[ 1 ] = normalize( coords[ 1 ] );
coords[ 2 ] = normalize( coords[ 2 ] );
coords[ 3 ] = normalize( coords[ 3 ] );
vec3 vectorFormFactor = vec3( 0.0 );
vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
float alpha = pow2( roughness );
float invAlpha = 1.0 / alpha;
float cos2h = dotNH * dotNH;
float sin2h = max( 1.0 - cos2h, 0.0078125 );
return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
vec3 halfDir = normalize( lightDir + viewDir );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate( dot( normal, viewDir ) );
float dotNH = saturate( dot( normal, halfDir ) );
float D = D_Charlie( sheenRoughness, dotNH );
float V = V_Neubelt( dotNV, dotNL );
return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
float dotNV = saturate( dot( normal, viewDir ) );
float r2 = roughness * roughness;
float rInv = 1.0 / ( roughness + 0.1 );
float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
float DG = exp( a * dotNV + b );
return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
float dotNV = saturate( dot( normal, viewDir ) );
vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
#ifdef USE_IRIDESCENCE
vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
#else
vec3 Fr = specularColor;
#endif
vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
float Ess = fab.x + fab.y;
float Ems = 1.0 - Ess;
vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
singleScatter += FssEss;
multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
vec3 normal = geometryNormal;
vec3 viewDir = geometryViewDir;
vec3 position = geometryPosition;
vec3 lightPos = rectAreaLight.position;
vec3 halfWidth = rectAreaLight.halfWidth;
vec3 halfHeight = rectAreaLight.halfHeight;
vec3 lightColor = rectAreaLight.color;
float roughness = material.roughness;
vec3 rectCoords[ 4 ];
rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
vec2 uv = LTC_Uv( normal, viewDir, roughness );
vec4 t1 = texture2D( ltc_1, uv );
vec4 t2 = texture2D( ltc_2, uv );
mat3 mInv = mat3(
vec3( t1.x, 0, t1.y ),
vec3(    0, 1,    0 ),
vec3( t1.z, 0, t1.w )
);
vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
#ifdef USE_CLEARCOAT
vec3 Ncc = geometryClearcoatNormal;
vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
mat3 mInvClearcoat = mat3(
vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
vec3(             0, 1,             0 ),
vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
);
vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
#endif
}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
#ifdef USE_CLEARCOAT
float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
vec3 ccIrradiance = dotNLcc * directLight.color;
clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
#endif
#ifdef USE_SHEEN
sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
irradiance *= sheenEnergyComp;
#endif
vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
#ifdef USE_RETROREFLECTION
vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
#endif
reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
vec3 halfDir = normalize( directLight.direction + geometryViewDir );
float dotVH = saturate( dot( geometryViewDir, halfDir ) );
vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
#ifdef USE_RETROREFLECTION
vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
F = mix( F, retroF, saturate( material.retroreflectivity ) );
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
#else
vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
#endif
reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
vec3 singleScattering = vec3( 0.0 );
vec3 multiScattering = vec3( 0.0 );
#ifdef USE_IRIDESCENCE
computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
#else
computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
#else
vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
#endif
#ifdef USE_SHEEN
float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
diffuse *= sheenEnergyComp;
#endif
reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
#endif
#ifdef USE_SHEEN
sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
#endif
vec3 singleScatteringDielectric = vec3( 0.0 );
vec3 multiScatteringDielectric = vec3( 0.0 );
vec3 singleScatteringMetallic = vec3( 0.0 );
vec3 multiScatteringMetallic = vec3( 0.0 );
#ifdef USE_IRIDESCENCE
computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
#else
computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
#endif
vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
#ifdef USE_DIFFUSE_ROUGHNESS
float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
#else
vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
#endif
vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
vec3 indirectSpecular = radiance * singleScattering;
indirectSpecular += multiScattering * cosineWeightedIrradiance;
vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
#ifdef USE_SHEEN
float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
indirectSpecular *= sheenEnergyComp;
indirectDiffuse *= sheenEnergyComp;
#endif
reflectedLight.indirectSpecular += indirectSpecular;
reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
float dotNVi = saturate( dot( normal, geometryViewDir ) );
if ( material.iridescenceThickness == 0.0 ) {
material.iridescence = 0.0;
} else {
material.iridescence = saturate( material.iridescence );
}
if ( material.iridescence > 0.0 ) {
vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
}
#endif
#ifdef STANDARD
float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
float EssMs = material.dfg.x + material.dfg.y;
material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
PointLight pointLight;
#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
PointLightShadow pointLightShadow;
#endif
#pragma unroll_loop_start
for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
pointLight = pointLights[ i ];
getPointLightInfo( pointLight, geometryPosition, directLight );
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
pointLightShadow = pointLightShadows[ i ];
directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
SpotLight spotLight;
vec4 spotColor;
vec3 spotLightCoord;
bool inSpotLightMap;
#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
SpotLightShadow spotLightShadow;
#endif
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
spotLight = spotLights[ i ];
getSpotLightInfo( spotLight, geometryPosition, directLight );
#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
#else
#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
#endif
#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
#endif
#undef SPOT_LIGHT_MAP_INDEX
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
spotLightShadow = spotLightShadows[ i ];
directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
SunLight sunLight;
#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
SunLightShadow sunLightShadow;
#endif
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
sunLight = sunLights[ i ];
getSunLightInfo( sunLight, directLight );
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
sunLightShadow = sunLightShadows[ i ];
directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
DirectionalLight directionalLight;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLightShadow;
#endif
#pragma unroll_loop_start
for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
directionalLight = directionalLights[ i ];
getDirectionalLightInfo( directionalLight, directLight );
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
directionalLightShadow = directionalLightShadows[ i ];
directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
RectAreaLight rectAreaLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
rectAreaLight = rectAreaLights[ i ];
RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
vec3 iblIrradiance = vec3( 0.0 );
vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
#if defined( USE_LIGHT_PROBES )
irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
#endif
#if ( NUM_HEMI_LIGHTS > 0 )
#pragma unroll_loop_start
for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
}
#pragma unroll_loop_end
#endif
#if NUM_LIGHT_PROBE_GRIDS > 0
vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
int probeGrid = - 1;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
}
#pragma unroll_loop_end
#pragma unroll_loop_start
for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
}
#pragma unroll_loop_end
#endif
#endif
#if defined( RE_IndirectSpecular )
vec3 radiance = vec3( 0.0 );
vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
#ifdef USE_LIGHTMAP
vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
irradiance += lightMapIrradiance;
#endif
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
iblIrradiance += getIBLIrradiance( geometryNormal );
#endif
#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
#ifdef USE_ANISOTROPY
vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
#else
vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
#endif
#ifdef USE_RETROREFLECTION
#ifdef USE_ANISOTROPY
vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
#else
vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
#endif
iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
#endif
radiance += iblRadiance;
#ifdef USE_CLEARCOAT
clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
#if defined( LAMBERT ) || defined( PHONG )
irradiance += iblIrradiance;
#endif
RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
vec3 spacing = ( probesMax - probesMin ) / probesResolution;
vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
vec3 margin = spacing * 0.01;
return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
vec3 res = probesResolution;
vec3 gridRange = probesMax - probesMin;
vec3 probeSpacing = gridRange / res;
vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
float nz          = res.z;
float paddedSlices = nz + 2.0;
float atlasDepth  = 7.0 * paddedSlices;
float uvZBase     = uvw.z * nz + 1.0;
vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
vec3 c0 = s0.xyz;
vec3 c1 = vec3( s0.w, s1.xy );
vec3 c2 = vec3( s1.zw, s2.x );
vec3 c3 = s2.yzw;
vec3 c4 = s3.xyz;
vec3 c5 = vec3( s3.w, s4.xy );
vec3 c6 = vec3( s4.zw, s5.x );
vec3 c7 = s5.yzw;
vec3 c8 = s6.xyz;
float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
vec3 result = c0 * 0.886227;
result += c1 * 2.0 * 0.511664 * y;
result += c2 * 2.0 * 0.511664 * z;
result += c3 * 2.0 * 0.511664 * x;
result += c4 * 2.0 * 0.429043 * x * y;
result += c5 * 2.0 * 0.429043 * y * z;
result += c6 * ( 0.743125 * z * z - 0.247708 );
result += c7 * 2.0 * 0.429043 * x * z;
result += c8 * 0.429043 * ( x * x - y * y );
return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
uniform float logDepthBufFC;
varying float vFragDepth;
varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
varying float vFragDepth;
varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
vFragDepth = 1.0 + gl_Position.w;
vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
vec4 sampledDiffuseColor = texture2D( map, vMapUv );
#ifdef DECODE_VIDEO_TEXTURE
sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
#endif
diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
#if defined( USE_POINTS_UV )
vec2 uv = vUv;
#else
vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
#endif
#endif
#ifdef USE_MAP
diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
varying vec2 vUv;
#else
#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
uniform mat3 uvTransform;
#endif
#endif
#ifdef USE_MAP
uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
float morphTargetInfluences[ MORPHTARGETS_COUNT ];
float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
#if defined( USE_COLOR_ALPHA )
vColor *= morphTargetBaseInfluence;
#elif defined( USE_COLOR )
vColor.rgb *= morphTargetBaseInfluence;
#endif
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
#if defined( USE_COLOR_ALPHA )
if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
#elif defined( USE_COLOR )
if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
#endif
}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
objectNormal *= morphTargetBaseInfluence;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
#ifndef USE_INSTANCING_MORPH
uniform float morphTargetBaseInfluence;
uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
#endif
uniform sampler2DArray morphTargetsTexture;
uniform ivec2 morphTargetsTextureSize;
vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
int y = texelIndex / morphTargetsTextureSize.x;
int x = texelIndex - y * morphTargetsTextureSize.x;
ivec3 morphUV = ivec3( x, y, morphTargetIndex );
return texelFetch( morphTargetsTexture, morphUV, 0 );
}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
transformed *= morphTargetBaseInfluence;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
vec3 fdx = dFdx( vViewPosition );
vec3 fdy = dFdy( vViewPosition );
vec3 normal = normalize( cross( fdx, fdy ) );
#else
vec3 normal = normalize( vNormal );
#ifdef DOUBLE_SIDED
normal *= faceDirection;
#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
#ifdef USE_TANGENT
mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
#else
mat3 tbn = getTangentFrame( - vViewPosition, normal,
#if defined( USE_NORMALMAP )
vNormalMapUv
#elif defined( USE_CLEARCOAT_NORMALMAP )
vClearcoatNormalMapUv
#else
vUv
#endif
);
#endif
#ifdef DOUBLE_SIDED
tbn[0] *= faceDirection;
tbn[1] *= faceDirection;
#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
#ifdef USE_TANGENT
mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
#else
mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
#endif
#ifdef DOUBLE_SIDED
tbn2[0] *= faceDirection;
tbn2[1] *= faceDirection;
#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
#ifdef FLIP_SIDED
normal = - normal;
#endif
#ifdef DOUBLE_SIDED
normal = normal * faceDirection;
#endif
normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
#if defined( USE_PACKED_NORMALMAP )
mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
#endif
mapN.xy *= normalScale;
normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
vNormal = normalize( transformedNormal );
#ifdef USE_TANGENT
vTangent = normalize( transformedTangent );
vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
#ifdef FLIP_SIDED
vBitangent = - vBitangent;
#endif
#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
uniform sampler2D normalMap;
uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
vec3 q0 = dFdx( eye_pos.xyz );
vec3 q1 = dFdy( eye_pos.xyz );
vec2 st0 = dFdx( uv.st );
vec2 st1 = dFdy( uv.st );
vec3 N = surf_norm;
vec3 q1perp = cross( q1, N );
vec3 q0perp = cross( N, q0 );
vec3 T = q1perp * st0.x + q0perp * st1.x;
vec3 B = q1perp * st0.y + q0perp * st1.y;
float det = max( dot( T, T ), dot( B, B ) );
float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
return mat3( T * scale, B * scale, N );
}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
clearcoatMapN.xy *= clearcoatNormalScale;
clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform sampler2D clearcoatNormalMap;
uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
if( v <= 0.0 )
return vec4( 0., 0., 0., 0. );
if( v >= 1.0 )
return vec4( 1., 1., 1., 1. );
float vuf;
float af = modf( v * PackFactors.a, vuf );
float bf = modf( vuf * ShiftRight8, vuf );
float gf = modf( vuf * ShiftRight8, vuf );
return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
if( v <= 0.0 )
return vec3( 0., 0., 0. );
if( v >= 1.0 )
return vec3( 1., 1., 1. );
float vuf;
float bf = modf( v * PackFactors.b, vuf );
float gf = modf( vuf * ShiftRight8, vuf );
return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
if( v <= 0.0 )
return vec2( 0., 0. );
if( v >= 1.0 )
return vec2( 1., 1. );
float vuf;
float gf = modf( v * 256., vuf );
return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
#ifdef USE_REVERSED_DEPTH_BUFFER
return depth * ( far - near ) - far;
#else
return depth * ( near - far ) - near;
#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
#ifdef USE_REVERSED_DEPTH_BUFFER
return ( near * far ) / ( ( near - far ) * depth - near );
#else
return ( near * far ) / ( ( far - near ) * depth - far );
#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
vec3 dithering( vec3 color ) {
float grid_position = rand( gl_FragCoord.xy );
vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
return color + dither_shift_RGB;
}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
#define SUN_LIGHT_CASCADES 2
#if defined( SHADOWMAP_TYPE_PCF )
uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
#else
uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
#endif
uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
varying vec4 vSunShadowWorldPosition;
varying vec3 vSunShadowWorldNormal;
struct SunLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
#else
uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
#endif
varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
#else
uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
struct SpotLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
#elif defined( SHADOWMAP_TYPE_BASIC )
uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
#endif
varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
struct PointLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
float shadowCameraNear;
float shadowCameraFar;
};
uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
#endif
#if defined( SHADOWMAP_TYPE_PCF )
float interleavedGradientNoise( vec2 position ) {
return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
}
vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
const float goldenAngle = 2.399963229728653;
float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
float theta = float( sampleIndex ) * goldenAngle + phi;
return vec2( cos( theta ), sin( theta ) ) * r;
}
#endif
#if defined( SHADOWMAP_TYPE_PCF )
float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if ( frustumTest ) {
vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
vec2 radius = shadowRadius * texelSize;
float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
shadow = (
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
) * 0.2;
}
return mix( 1.0, shadow, shadowIntensity );
}
#elif defined( SHADOWMAP_TYPE_VSM )
float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if ( frustumTest ) {
vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
float mean = distribution.x;
float variance = distribution.y * distribution.y;
#ifdef USE_REVERSED_DEPTH_BUFFER
float hard_shadow = step( mean, shadowCoord.z );
#else
float hard_shadow = step( shadowCoord.z, mean );
#endif
if ( hard_shadow == 1.0 ) {
shadow = 1.0;
} else {
variance = max( variance, 0.0000001 );
float d = shadowCoord.z - mean;
float p_max = variance / ( variance + d * d );
p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
shadow = max( hard_shadow, p_max );
}
}
return mix( 1.0, shadow, shadowIntensity );
}
#else
float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if ( frustumTest ) {
float depth = texture2D( shadowMap, shadowCoord.xy ).r;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadow = step( depth, shadowCoord.z );
#else
shadow = step( shadowCoord.z, depth );
#endif
}
return mix( 1.0, shadow, shadowIntensity );
}
#endif
#if NUM_SUN_LIGHT_SHADOWS > 0
float getSunShadow(
#if defined( SHADOWMAP_TYPE_PCF )
sampler2DShadow shadowMap,
#else
sampler2D shadowMap,
#endif
SunLightShadow sunLightShadow,
int shadowIndex
) {
vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
float viewDepth = vSunShadowWorldPosition.w;
int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
float shadow = 1.0;
for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
float cascadeShadow = getShadow(
shadowMap,
sunLightShadow.shadowMapSize,
sunLightShadow.shadowIntensity,
sunLightShadow.shadowBias,
sunLightShadow.shadowRadius,
sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
);
shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
}
}
return shadow;
}
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
float shadow = 1.0;
vec3 lightToPosition = shadowCoord.xyz;
vec3 bd3D = normalize( lightToPosition );
vec3 absVec = abs( lightToPosition );
float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
float lightDistance = length( lightToPosition );
float depthRange = shadowCameraFar - shadowCameraNear;
#ifdef USE_REVERSED_DEPTH_BUFFER
float depthA = - shadowCameraNear / depthRange - shadowBias;
float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
#else
float depthA = shadowCameraFar / depthRange + shadowBias;
float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
#endif
float texelSize = shadowRadius / shadowMapSize.x;
vec3 absDir = abs( bd3D );
vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
tangent = normalize( cross( bd3D, tangent ) );
vec3 bitangent = cross( bd3D, tangent );
float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
shadow = 0.0;
for ( int i = 0; i < 5; i ++ ) {
vec2 offset = vogelDiskSample( i, 5, phi );
vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
vec3 absDirection = abs( direction );
float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
shadow += texture( shadowMap, vec4( direction, dp ) );
}
shadow *= 0.2;
}
return mix( 1.0, shadow, shadowIntensity );
}
#elif defined( SHADOWMAP_TYPE_BASIC )
float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
float shadow = 1.0;
vec3 lightToPosition = shadowCoord.xyz;
vec3 absVec = abs( lightToPosition );
float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
dp += shadowBias;
vec3 bd3D = normalize( lightToPosition );
float depth = textureCube( shadowMap, bd3D ).r;
#ifdef USE_REVERSED_DEPTH_BUFFER
depth = 1.0 - depth;
#endif
shadow = step( dp, depth );
}
return mix( 1.0, shadow, shadowIntensity );
}
#endif
#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
varying vec4 vSunShadowWorldPosition;
varying vec3 vSunShadowWorldNormal;
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
struct SpotLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
struct PointLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
float shadowCameraNear;
float shadowCameraFar;
};
uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
#ifdef HAS_NORMAL
vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
#else
vec3 shadowWorldNormal = vec3( 0.0 );
#endif
vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
#if NUM_SUN_LIGHT_SHADOWS > 0
vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
vSunShadowWorldNormal = shadowWorldNormal;
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
#pragma unroll_loop_start
for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#pragma unroll_loop_start
for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
shadowWorldPosition = worldPosition;
#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
#endif
vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
float shadow = 1.0;
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
SunLightShadow sunLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
sunLight = sunLightShadows[ i ];
shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
directionalLight = directionalLightShadows[ i ];
shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
SpotLightShadow spotLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
spotLight = spotLightShadows[ i ];
shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
PointLightShadow pointLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
pointLight = pointLightShadows[ i ];
shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
}
#pragma unroll_loop_end
#endif
#endif
return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
mat4 boneMatX = getBoneMatrix( skinIndex.x );
mat4 boneMatY = getBoneMatrix( skinIndex.y );
mat4 boneMatZ = getBoneMatrix( skinIndex.z );
mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
uniform mat4 bindMatrix;
uniform mat4 bindMatrixInverse;
uniform highp sampler2D boneTexture;
mat4 getBoneMatrix( const in float i ) {
int size = textureSize( boneTexture, 0 ).x;
int j = int( i ) * 4;
int x = j % size;
int y = j / size;
vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
return mat4( v1, v2, v3, v4 );
}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
vec4 skinned = vec4( 0.0 );
skinned += boneMatX * skinVertex * skinWeight.x;
skinned += boneMatY * skinVertex * skinWeight.y;
skinned += boneMatZ * skinVertex * skinWeight.z;
skinned += boneMatW * skinVertex * skinWeight.w;
transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
mat4 skinMatrix = mat4( 0.0 );
skinMatrix += skinWeight.x * boneMatX;
skinMatrix += skinWeight.y * boneMatY;
skinMatrix += skinWeight.z * boneMatZ;
skinMatrix += skinWeight.w * boneMatW;
skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
#ifdef USE_TANGENT
objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
specularStrength = texelSpecular.r;
#else
specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
color *= toneMappingExposure;
return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
color *= toneMappingExposure;
color = max( vec3( 0.0 ), color - 0.004 );
return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
const mat3 ACESInputMat = mat3(
vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
vec3( 0.04823, 0.01566, 0.83777 )
);
const mat3 ACESOutputMat = mat3(
vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
vec3( -0.07367, -0.00605,  1.07602 )
);
color *= toneMappingExposure / 0.6;
color = ACESInputMat * color;
color = RRTAndODTFit( color );
color = ACESOutputMat * color;
return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
vec3( 1.6605, - 0.1246, - 0.0182 ),
vec3( - 0.5876, 1.1329, - 0.1006 ),
vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
vec3( 0.6274, 0.0691, 0.0164 ),
vec3( 0.3293, 0.9195, 0.0880 ),
vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
vec3 x2 = x * x;
vec3 x4 = x2 * x2;
return + 15.5 * x4 * x2
- 40.14 * x4 * x
+ 31.96 * x4
- 6.868 * x2 * x
+ 0.4298 * x2
+ 0.1191 * x
- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
const mat3 AgXInsetMatrix = mat3(
vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
);
const mat3 AgXOutsetMatrix = mat3(
vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
);
const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
color *= toneMappingExposure;
color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
color = AgXInsetMatrix * color;
color = max( color, 1e-10 );	color = log2( color );
color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
color = clamp( color, 0.0, 1.0 );
color = agxDefaultContrastApprox( color );
color = AgXOutsetMatrix * color;
color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
color = clamp( color, 0.0, 1.0 );
return color;
}
vec3 NeutralToneMapping( vec3 color ) {
const float StartCompression = 0.8 - 0.04;
const float Desaturation = 0.15;
color *= toneMappingExposure;
float x = min( color.r, min( color.g, color.b ) );
float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
color -= offset;
float peak = max( color.r, max( color.g, color.b ) );
if ( peak < StartCompression ) return color;
float d = 1. - StartCompression;
float newPeak = 1. - d * d / ( peak + d - StartCompression );
color *= newPeak / peak;
float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
material.transmission = transmission;
material.transmissionAlpha = 1.0;
material.thickness = thickness;
material.attenuationDistance = attenuationDistance;
material.attenuationColor = attenuationColor;
#ifdef USE_TRANSMISSIONMAP
material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
#endif
#ifdef USE_THICKNESSMAP
material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
#endif
vec3 pos = vWorldPosition;
vec3 v = normalize( cameraPosition - pos );
vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
vec4 transmitted = getIBLVolumeRefraction(
n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
material.attenuationColor, material.attenuationDistance );
material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
uniform float transmission;
uniform float thickness;
uniform float attenuationDistance;
uniform vec3 attenuationColor;
#ifdef USE_TRANSMISSIONMAP
uniform sampler2D transmissionMap;
#endif
#ifdef USE_THICKNESSMAP
uniform sampler2D thicknessMap;
#endif
uniform vec2 transmissionSamplerSize;
uniform sampler2D transmissionSamplerMap;
uniform mat4 modelMatrix;
uniform mat4 projectionMatrix;
varying vec3 vWorldPosition;
float w0( float a ) {
return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
}
float w1( float a ) {
return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
}
float w2( float a ){
return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
}
float w3( float a ) {
return ( 1.0 / 6.0 ) * ( a * a * a );
}
float g0( float a ) {
return w0( a ) + w1( a );
}
float g1( float a ) {
return w2( a ) + w3( a );
}
float h0( float a ) {
return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
}
float h1( float a ) {
return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
}
vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
uv = uv * texelSize.zw + 0.5;
vec2 iuv = floor( uv );
vec2 fuv = fract( uv );
float g0x = g0( fuv.x );
float g1x = g1( fuv.x );
float h0x = h0( fuv.x );
float h1x = h1( fuv.x );
float h0y = h0( fuv.y );
float h1y = h1( fuv.y );
vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
}
vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
vec2 fLodSizeInv = 1.0 / fLodSize;
vec2 cLodSizeInv = 1.0 / cLodSize;
vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
return mix( fSample, cSample, fract( lod ) );
}
vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
vec3 modelScale;
modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
return normalize( refractionVector ) * thickness * modelScale;
}
float applyIorToRoughness( const in float roughness, const in float ior ) {
return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
}
vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
}
vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
if ( isinf( attenuationDistance ) ) {
return vec3( 1.0 );
} else {
vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
}
}
vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
const in vec3 attenuationColor, const in float attenuationDistance ) {
vec4 transmittedLight;
vec3 transmittance;
#ifdef USE_DISPERSION
float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
for ( int i = 0; i < 3; i ++ ) {
vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
vec3 refractedRayExit = position + transmissionRay;
vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
vec2 refractionCoords = ndcPos.xy / ndcPos.w;
refractionCoords += 1.0;
refractionCoords /= 2.0;
vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
transmittedLight[ i ] = transmissionSample[ i ];
transmittedLight.a += transmissionSample.a;
transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
}
transmittedLight.a /= 3.0;
#else
vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
vec3 refractedRayExit = position + transmissionRay;
vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
vec2 refractionCoords = ndcPos.xy / ndcPos.w;
refractionCoords += 1.0;
refractionCoords /= 2.0;
transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
#endif
vec3 attenuatedColor = transmittance * transmittedLight.rgb;
vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
varying vec2 vUv;
#endif
#ifdef USE_MAP
varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
uniform mat3 transmissionMapTransform;
varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
uniform mat3 thicknessMapTransform;
varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
varying vec2 vUv;
#endif
#ifdef USE_MAP
uniform mat3 mapTransform;
varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
uniform mat3 alphaMapTransform;
varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
uniform mat3 lightMapTransform;
varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
uniform mat3 aoMapTransform;
varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
uniform mat3 bumpMapTransform;
varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
uniform mat3 normalMapTransform;
varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
uniform mat3 displacementMapTransform;
varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
uniform mat3 emissiveMapTransform;
varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
uniform mat3 metalnessMapTransform;
varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
uniform mat3 roughnessMapTransform;
varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
uniform mat3 diffuseRoughnessMapTransform;
varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
uniform mat3 anisotropyMapTransform;
varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
uniform mat3 clearcoatMapTransform;
varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform mat3 clearcoatNormalMapTransform;
varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform mat3 clearcoatRoughnessMapTransform;
varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
uniform mat3 sheenColorMapTransform;
varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
uniform mat3 sheenRoughnessMapTransform;
varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
uniform mat3 iridescenceMapTransform;
varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform mat3 iridescenceThicknessMapTransform;
varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
uniform mat3 specularMapTransform;
varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
uniform mat3 specularColorMapTransform;
varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
uniform mat3 specularIntensityMapTransform;
varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
uniform mat3 transmissionMapTransform;
varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
uniform mat3 thicknessMapTransform;
varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
vec4 texColor = texture2D( t2D, vUv );
#ifdef DECODE_VIDEO_TEXTURE
texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
#endif
texColor.rgb *= backgroundIntensity;
gl_FragColor = texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
#ifdef ENVMAP_TYPE_PMREM
vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
#else
vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
#endif
texColor.rgb *= backgroundIntensity;
gl_FragColor = texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
gl_FragColor = texColor;
gl_FragColor.a *= opacity;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <skinbase_vertex>
#include <morphinstance_vertex>
#ifdef USE_DISPLACEMENTMAP
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
vec4 diffuseColor = vec4( 1.0 );
#include <clipping_planes_fragment>
#if DEPTH_PACKING == 3200
diffuseColor.a = opacity;
#endif
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <logdepthbuf_fragment>
#ifdef USE_REVERSED_DEPTH_BUFFER
float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
#else
float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
#endif
#if DEPTH_PACKING == 3200
gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
#elif DEPTH_PACKING == 3201
gl_FragColor = packDepthToRGBA( fragCoordZ );
#elif DEPTH_PACKING == 3202
gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
#elif DEPTH_PACKING == 3203
gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <skinbase_vertex>
#include <morphinstance_vertex>
#ifdef USE_DISPLACEMENTMAP
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <clipping_planes_vertex>
vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( 1.0 );
#include <clipping_planes_fragment>
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
float dist = length( vWorldPosition - referencePosition );
dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
dist = saturate( dist );
gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
vec3 direction = normalize( vWorldDirection );
vec2 sampleUV = equirectUv( direction );
gl_FragColor = texture2D( tEquirect, sampleUV );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
vLineDistance = scale * lineDistance;
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
if ( mod( vLineDistance, totalSize ) > dashSize ) {
discard;
}
vec3 outgoingLight = vec3( 0.0 );
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <worldpos_vertex>
#include <envmap_vertex>
#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
#ifdef USE_LIGHTMAP
vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
#else
reflectedLight.indirectDiffuse += vec3( 1.0 );
#endif
#include <aomap_fragment>
reflectedLight.indirectDiffuse *= diffuseColor.rgb;
vec3 outgoingLight = reflectedLight.indirectDiffuse;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <envmap_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_lambert_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
vec3 viewDir = normalize( vViewPosition );
vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
vec3 y = cross( viewDir, x );
vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
#ifdef USE_MATCAP
vec4 matcapColor = texture2D( matcap, uv );
#else
vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
#endif
vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
#ifdef OPAQUE
gl_FragColor.a = 1.0;
#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <envmap_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_phong_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
#ifdef USE_TRANSMISSION
vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
#define IOR
#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
uniform float ior;
#endif
#ifdef USE_SPECULAR
uniform float specularIntensity;
uniform vec3 specularColor;
#ifdef USE_SPECULAR_COLORMAP
uniform sampler2D specularColorMap;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
uniform sampler2D specularIntensityMap;
#endif
#endif
#ifdef USE_CLEARCOAT
uniform float clearcoat;
uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
uniform float diffuseRoughness;
#ifdef USE_DIFFUSE_ROUGHNESSMAP
uniform sampler2D diffuseRoughnessMap;
#endif
#endif
#ifdef USE_DISPERSION
uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
uniform float iridescence;
uniform float iridescenceIOR;
uniform float iridescenceThicknessMinimum;
uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
uniform vec3 sheenColor;
uniform float sheenRoughness;
#ifdef USE_SHEEN_COLORMAP
uniform sampler2D sheenColorMap;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
uniform sampler2D sheenRoughnessMap;
#endif
#endif
#ifdef USE_ANISOTROPY
uniform vec2 anisotropyVector;
#ifdef USE_ANISOTROPYMAP
uniform sampler2D anisotropyMap;
#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <roughnessmap_fragment>
#include <metalnessmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <clearcoat_normal_fragment_begin>
#include <clearcoat_normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_physical_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
#include <transmission_fragment>
vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
#ifdef USE_SHEEN
outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
#endif
#ifdef USE_CLEARCOAT
float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
#endif
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_toon_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
varying vec2 vUv;
uniform mat3 uvTransform;
#endif
void main() {
#ifdef USE_POINTS_UV
vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
#endif
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <project_vertex>
gl_PointSize = size;
#ifdef USE_SIZEATTENUATION
bool isPerspective = isPerspectiveMatrix( projectionMatrix );
if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
#endif
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <worldpos_vertex>
#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
vec3 outgoingLight = vec3( 0.0 );
#include <logdepthbuf_fragment>
#include <map_particle_fragment>
#include <color_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
#include <logdepthbuf_fragment>
gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
vec4 mvPosition = modelViewMatrix[ 3 ];
vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
#ifndef USE_SIZEATTENUATION
bool isPerspective = isPerspectiveMatrix( projectionMatrix );
if ( isPerspective ) scale *= - mvPosition.z;
#endif
vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
vec2 rotatedPosition;
rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
mvPosition.xy += rotatedPosition;
gl_Position = projectionMatrix * mvPosition;
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
vec3 outgoingLight = vec3( 0.0 );
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`},Q={common:{diffuse:{value:new Y(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new J},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new J}},envmap:{envMap:{value:null},envMapRotation:{value:new J},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new J}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new J}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new J},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new J},normalScale:{value:new K(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new J},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new J}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new J}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new J}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Y(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Y(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0},uvTransform:{value:new J}},sprite:{diffuse:{value:new Y(16777215)},opacity:{value:1},center:{value:new K(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new J},alphaMap:{value:null},alphaMapTransform:{value:new J},alphaTest:{value:0}}},of={basic:{uniforms:_u([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:Z.meshbasic_vert,fragmentShader:Z.meshbasic_frag},lambert:{uniforms:_u([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new Y(0)},envMapIntensity:{value:1}}]),vertexShader:Z.meshlambert_vert,fragmentShader:Z.meshlambert_frag},phong:{uniforms:_u([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new Y(0)},specular:{value:new Y(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Z.meshphong_vert,fragmentShader:Z.meshphong_frag},standard:{uniforms:_u([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new Y(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag},toon:{uniforms:_u([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new Y(0)}}]),vertexShader:Z.meshtoon_vert,fragmentShader:Z.meshtoon_frag},matcap:{uniforms:_u([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:Z.meshmatcap_vert,fragmentShader:Z.meshmatcap_frag},points:{uniforms:_u([Q.points,Q.fog]),vertexShader:Z.points_vert,fragmentShader:Z.points_frag},dashed:{uniforms:_u([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Z.linedashed_vert,fragmentShader:Z.linedashed_frag},depth:{uniforms:_u([Q.common,Q.displacementmap]),vertexShader:Z.depth_vert,fragmentShader:Z.depth_frag},normal:{uniforms:_u([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:Z.meshnormal_vert,fragmentShader:Z.meshnormal_frag},sprite:{uniforms:_u([Q.sprite,Q.fog]),vertexShader:Z.sprite_vert,fragmentShader:Z.sprite_frag},background:{uniforms:{uvTransform:{value:new J},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Z.background_vert,fragmentShader:Z.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new J}},vertexShader:Z.backgroundCube_vert,fragmentShader:Z.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Z.cube_vert,fragmentShader:Z.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Z.equirect_vert,fragmentShader:Z.equirect_frag},distance:{uniforms:_u([Q.common,Q.displacementmap,{referencePosition:{value:new q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Z.distance_vert,fragmentShader:Z.distance_frag},shadow:{uniforms:_u([Q.lights,Q.fog,{color:{value:new Y(0)},opacity:{value:1}}]),vertexShader:Z.shadow_vert,fragmentShader:Z.shadow_frag}};of.physical={uniforms:_u([of.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new J},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new J},clearcoatNormalScale:{value:new K(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new J},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new J},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new J},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new J},sheen:{value:0},sheenColor:{value:new Y(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new J},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new J},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new J},transmissionSamplerSize:{value:new K},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new J},attenuationDistance:{value:0},attenuationColor:{value:new Y(0)},specularColor:{value:new Y(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new J},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new J},anisotropyVector:{value:new K},anisotropyMap:{value:null},anisotropyMapTransform:{value:new J}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag};var sf={r:0,b:0,g:0},cf=new $i,lf=new J;lf.set(-1,0,0,0,1,0,0,0,1);function uf(e,t,n,r,i,a){let o=new Y(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Es(new Ic(1,1,1),new wu({name:`BackgroundCubeMaterial`,uniforms:gu(of.backgroundCube.uniforms),vertexShader:of.backgroundCube.vertexShader,fragmentShader:of.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(cf.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(lf),l.material.toneMapped=Li.getTransfer(i.colorSpace)!==Vr,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Es(new su(2,2),new wu({name:`BackgroundMaterial`,uniforms:gu(of.background.uniforms),vertexShader:of.background.vertexShader,fragmentShader:of.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Li.getTransfer(i.colorSpace)!==Vr,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(sf,bu(e)),n.buffers.color.setClear(sf.r,sf.g,sf.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function df(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function ff(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function pf(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(U(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&U(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&U(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function mf(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Wo,s=new J,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var hf=class extends Xi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new jc(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ic(5,5,5),i=new wu({name:`CubemapFromEquirect`,uniforms:gu(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Es(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Sn),new Ed(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},gf=256,_f=3,vf=20,yf=256,bf=16,xf=3,Sf=new q,Cf=new Y,wf=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Ed(1,10,null),this._boxMesh=new Es(new Ic(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Sf}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Cf));let h=new Ed(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=jf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Af(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(gf,wi(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?gf:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Tf(e,!1,!1),n=Math.log2(e)-_f;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Tf(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=jf()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Af()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Df(),this._integrationMaterial=Of());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/bf);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-xf)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(yf*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=kf());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Tf(e,t,n){return new hf(e,{minFilter:wn,generateMipmaps:t,type:Mn,colorSpace:zr,depthBuffer:n})}function Ef(e,t,n){return new wu({name:e,uniforms:t,vertexShader:Z.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Df(){return Ef(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${yf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Of(){return Ef(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:bf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function kf(){return Ef(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${vf}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Af(){return Ef(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function jf(){return Ef(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Mf(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new hf(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new wf(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new wf(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Nf(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&$r(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Pf(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?wo:Co)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Ff(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function If(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:W(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Lf(e,t,n){let r=new WeakMap,i=new Ji;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Zi(h,p,m,u);g.type=jn,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new K(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Rf(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var zf={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Bf(e,t,n,r,i,a){let o=new Xi(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Io;u.setAttribute(`position`,new X([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new X([0,2,0,0,2,0],2));let d=new Tu({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Es(u,d),p=new bd(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Xi(t,n,{type:Mn,depthBuffer:!1,stencilBuffer:!1}),c=new Xi(t,n,{type:Mn,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Nc(t,n),a===!0&&(l.format=Hn,l.type=Fn)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Li.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=zf[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Vf=new qi,Hf=new Nc(1,1),Uf=new Pc(1),Wf=new Zi,Gf=new Qi,Kf=new jc,qf=[],Jf=[],Yf=new Float32Array(16),Xf=new Float32Array(9),Zf=new Float32Array(4);function Qf(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=qf[i];if(a===void 0&&(a=new Float32Array(i),qf[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function $f(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ep(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function tp(e,t){let n=Jf[t];n===void 0&&(n=new Int32Array(t),Jf[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function np(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function rp(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if($f(n,t))return;e.uniform2fv(this.addr,t),ep(n,t)}}function ip(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if($f(n,t))return;e.uniform3fv(this.addr,t),ep(n,t)}}function ap(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if($f(n,t))return;e.uniform4fv(this.addr,t),ep(n,t)}}function op(e,t){let n=this.cache,r=t.elements;if(r===void 0){if($f(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ep(n,t)}else{if($f(n,r))return;Zf.set(r),e.uniformMatrix2fv(this.addr,!1,Zf),ep(n,r)}}function sp(e,t){let n=this.cache,r=t.elements;if(r===void 0){if($f(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ep(n,t)}else{if($f(n,r))return;Xf.set(r),e.uniformMatrix3fv(this.addr,!1,Xf),ep(n,r)}}function cp(e,t){let n=this.cache,r=t.elements;if(r===void 0){if($f(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ep(n,t)}else{if($f(n,r))return;Yf.set(r),e.uniformMatrix4fv(this.addr,!1,Yf),ep(n,r)}}function lp(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function up(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if($f(n,t))return;e.uniform2iv(this.addr,t),ep(n,t)}}function dp(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if($f(n,t))return;e.uniform3iv(this.addr,t),ep(n,t)}}function fp(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if($f(n,t))return;e.uniform4iv(this.addr,t),ep(n,t)}}function pp(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function mp(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if($f(n,t))return;e.uniform2uiv(this.addr,t),ep(n,t)}}function hp(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if($f(n,t))return;e.uniform3uiv(this.addr,t),ep(n,t)}}function gp(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if($f(n,t))return;e.uniform4uiv(this.addr,t),ep(n,t)}}function _p(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function vp(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?_p(Hf):Vf,n.setTexture2D(t||a,i)}function yp(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Gf,i)}function bp(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?_p(Uf):Kf,n.setTextureCube(t||a,i)}function xp(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Wf,i)}function Sp(e){switch(e){case 5126:return np;case 35664:return rp;case 35665:return ip;case 35666:return ap;case 35674:return op;case 35675:return sp;case 35676:return cp;case 5124:case 35670:return lp;case 35667:case 35671:return up;case 35668:case 35672:return dp;case 35669:case 35673:return fp;case 5125:return pp;case 36294:return mp;case 36295:return hp;case 36296:return gp;case 35678:case 36198:case 36298:case 36306:case 35682:return vp;case 35679:case 36299:case 36307:return yp;case 35680:case 36300:case 36308:case 36293:return bp;case 36289:case 36303:case 36311:case 36292:return xp}}function Cp(e,t){e.uniform1fv(this.addr,t)}function wp(e,t){let n=Qf(t,this.size,2);e.uniform2fv(this.addr,n)}function Tp(e,t){let n=Qf(t,this.size,3);e.uniform3fv(this.addr,n)}function Ep(e,t){let n=Qf(t,this.size,4);e.uniform4fv(this.addr,n)}function Dp(e,t){let n=Qf(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Op(e,t){let n=Qf(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function kp(e,t){let n=Qf(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Ap(e,t){e.uniform1iv(this.addr,t)}function jp(e,t){e.uniform2iv(this.addr,t)}function Mp(e,t){e.uniform3iv(this.addr,t)}function Np(e,t){e.uniform4iv(this.addr,t)}function Pp(e,t){e.uniform1uiv(this.addr,t)}function Fp(e,t){e.uniform2uiv(this.addr,t)}function Ip(e,t){e.uniform3uiv(this.addr,t)}function Lp(e,t){e.uniform4uiv(this.addr,t)}function Rp(e,t,n){let r=this.cache,i=t.length,a=tp(n,i);$f(r,a)||(e.uniform1iv(this.addr,a),ep(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?_p(Hf):Vf;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function zp(e,t,n){let r=this.cache,i=t.length,a=tp(n,i);$f(r,a)||(e.uniform1iv(this.addr,a),ep(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Gf,a[e])}function Bp(e,t,n){let r=this.cache,i=t.length,a=tp(n,i);$f(r,a)||(e.uniform1iv(this.addr,a),ep(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?_p(Uf):Kf;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Vp(e,t,n){let r=this.cache,i=t.length,a=tp(n,i);$f(r,a)||(e.uniform1iv(this.addr,a),ep(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Wf,a[e])}function Hp(e){switch(e){case 5126:return Cp;case 35664:return wp;case 35665:return Tp;case 35666:return Ep;case 35674:return Dp;case 35675:return Op;case 35676:return kp;case 5124:case 35670:return Ap;case 35667:case 35671:return jp;case 35668:case 35672:return Mp;case 35669:case 35673:return Np;case 5125:return Pp;case 36294:return Fp;case 36295:return Ip;case 36296:return Lp;case 35678:case 36198:case 36298:case 36306:case 35682:return Rp;case 35679:case 36299:case 36307:return zp;case 35680:case 36300:case 36308:case 36293:return Bp;case 36289:case 36303:case 36311:case 36292:return Vp}}var Up=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Sp(t.type)}},Wp=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Hp(t.type)}},Gp=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Kp=/(\w+)(\])?(\[|\.)?/g;function qp(e,t){e.seq.push(t),e.map[t.id]=t}function Jp(e,t,n){let r=e.name,i=r.length;for(Kp.lastIndex=0;;){let a=Kp.exec(r),o=Kp.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){qp(n,l===void 0?new Up(s,e,t):new Wp(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Gp(s),qp(n,e)),n=e}}}var Yp=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Jp(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Xp(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Zp=37297,Qp=0;function $p(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var em=new J;function tm(e){Li._getMatrix(em,Li.workingColorSpace,e);let t=`mat3( ${em.elements.map(e=>e.toFixed(4))} )`;switch(Li.getTransfer(e)){case Br:return[t,`LinearTransferOETF`];case Vr:return[t,`sRGBTransferOETF`];default:return U(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function nm(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`
`+i+`
`+$p(e.getShaderSource(t),r)}return i}function rm(e,t){let n=tm(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var im={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function am(e,t){let n=im[t];return n===void 0?(U(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var om=new q;function sm(){return Li.getLuminanceCoefficients(om),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${om.x.toFixed(4)}, ${om.y.toFixed(4)}, ${om.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function cm(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(dm).join(`
`)}function lm(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function um(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function dm(e){return e!==``}function fm(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function pm(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var mm=/^[ \t]*#include +<([\w\d./]+)>/gm;function hm(e){return e.replace(mm,gm)}function gm(e,t){let n=Z[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return hm(n)}var _m=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vm(e){return e.replace(_m,ym)}function ym(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function bm(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var xm={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Sm(e){return xm[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Cm={302:`ENVMAP_MODE_REFRACTION`};function wm(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Cm[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Tm={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Em(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Tm[e.combine]||`ENVMAP_BLENDING_NONE`}function Dm(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Sm(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=wm(n),d=Em(n),f=cm(n),p=lm(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(dm).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(dm).join(`
`),g.length>0&&(g+=`
`)):(h=[bm(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(dm).join(`
`),g=[bm(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Z.tonemapping_pars_fragment,n.toneMapping===0?``:am(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Z.colorspace_pars_fragment,rm(`linearToOutputTexel`,n.outputColorSpace),sm(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(dm).join(`
`)),o=hm(o),o=fm(o,n),o=pm(o,n),s=hm(s),s=fm(s,n),s=pm(s,n),o=vm(o),s=vm(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Xp(i,i.VERTEX_SHADER,v),x=Xp(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=nm(i,b,`vertex`),n=nm(i,x,`fragment`);W(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`
Material Name: `+t.name+`
Material Type: `+t.type+`
Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):U(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Yp(i,m),w=um(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Zp)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Qp++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Om=0,km=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Am(e),t.set(e,n)),n}},Am=class{constructor(e){this.id=Om++,this.code=e,this.usedTimes=0}};function jm(e){return e===1030||e===37490||e===36285}function Mm(e,t,n,r,i,a){let o=new ua,s=new km,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&U(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=of[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),ee=m.isInstancedMesh===!0,M=m.isBatchedMesh===!0,N=!!i.map,te=!!i.matcap,P=!!b,ne=P&&b.isPMREMTexture===!0,re=!!i.aoMap,ie=!!i.lightMap,ae=!!i.bumpMap&&i.wireframe===!1,oe=!!i.normalMap,se=!!i.displacementMap,ce=!!i.emissiveMap,F=!!i.metalnessMap,le=!!i.roughnessMap,ue=i.anisotropy>0,de=i.clearcoat>0,fe=i.diffuseRoughness>0,pe=i.dispersion>0,me=i.retroreflectivity>0,he=i.iridescence>0,ge=i.sheen>0,_e=i.transmission>0,ve=ue&&!!i.anisotropyMap,ye=de&&!!i.clearcoatMap,be=de&&!!i.clearcoatNormalMap,xe=de&&!!i.clearcoatRoughnessMap,I=fe&&!!i.diffuseRoughnessMap,L=he&&!!i.iridescenceMap,Se=he&&!!i.iridescenceThicknessMap,Ce=ge&&!!i.sheenColorMap,we=ge&&!!i.sheenRoughnessMap,R=!!i.specularMap,Te=!!i.specularColorMap,z=!!i.specularIntensityMap,B=_e&&!!i.transmissionMap,Ee=_e&&!!i.thicknessMap,De=!!i.gradientMap,Oe=!!i.alphaMap,V=i.alphaTest>0,ke=!!i.alphaHash,Ae=!!i.extensions,je=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(je=e.toneMapping);let Me=ne?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ne={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:M,batchingColor:M&&m._colorsTexture!==null,instancing:ee,instancingColor:ee&&m.instanceColor!==null,instancingMorph:ee&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Li.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:N,matcap:te,envMap:P,envMapMode:P&&b.mapping,envMapPMREM:ne,envMapMaxLod:ne?Me.length-1:null,envMapSize:ne?Me[0].width:null,aoMap:re,lightMap:ie,bumpMap:ae,normalMap:oe,displacementMap:se,emissiveMap:ce,normalMapObjectSpace:oe&&i.normalMapType===1,normalMapTangentSpace:oe&&i.normalMapType===0,packedNormalMap:oe&&i.normalMapType===0&&jm(i.normalMap.format),metalnessMap:F,roughnessMap:le,anisotropy:ue,anisotropyMap:ve,clearcoat:de,clearcoatMap:ye,clearcoatNormalMap:be,clearcoatRoughnessMap:xe,diffuseRoughness:fe,diffuseRoughnessMap:I,dispersion:pe,retroreflection:me,iridescence:he,iridescenceMap:L,iridescenceThicknessMap:Se,sheen:ge,sheenColorMap:Ce,sheenRoughnessMap:we,specularMap:R,specularColorMap:Te,specularIntensityMap:z,transmission:_e,transmissionMap:B,thicknessMap:Ee,gradientMap:De,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Oe,alphaTest:V,alphaHash:ke,combine:i.combine,mapUv:N&&p(i.map.channel),aoMapUv:re&&p(i.aoMap.channel),lightMapUv:ie&&p(i.lightMap.channel),bumpMapUv:ae&&p(i.bumpMap.channel),normalMapUv:oe&&p(i.normalMap.channel),displacementMapUv:se&&p(i.displacementMap.channel),emissiveMapUv:ce&&p(i.emissiveMap.channel),metalnessMapUv:F&&p(i.metalnessMap.channel),roughnessMapUv:le&&p(i.roughnessMap.channel),anisotropyMapUv:ve&&p(i.anisotropyMap.channel),clearcoatMapUv:ye&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:be&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:xe&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:I&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:L&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Se&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ce&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:we&&p(i.sheenRoughnessMap.channel),specularMapUv:R&&p(i.specularMap.channel),specularColorMapUv:Te&&p(i.specularColorMap.channel),specularIntensityMapUv:z&&p(i.specularIntensityMap.channel),transmissionMapUv:B&&p(i.transmissionMap.channel),thicknessMapUv:Ee&&p(i.thicknessMap.channel),alphaMapUv:Oe&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(oe||ue),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(N||Oe),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&oe===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:je,decodeVideoTexture:N&&i.map.isVideoTexture===!0&&Li.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&i.emissiveMap.isVideoTexture===!0&&Li.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ae&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ae&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ne.vertexUv1s=c.has(1),Ne.vertexUv2s=c.has(2),Ne.vertexUv3s=c.has(3),c.clear(),Ne}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=of[t];n=xu.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Dm(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Nm(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Pm(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Fm(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Im(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Pm),r.length>1&&r.sort(t||Fm),i.length>1&&i.sort(t||Fm)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Lm(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Im,e.set(t,[i])):n>=r.length?(i=new Im,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Rm(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new q,color:new Y};break;case`SpotLight`:n={position:new q,direction:new q,color:new Y,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new q,color:new Y,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new q,skyColor:new Y,groundColor:new Y};break;case`RectAreaLight`:n={color:new Y,position:new q,halfWidth:new q,halfHeight:new q}}return e[t.id]=n,n}}}function zm(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Bm=0;function Vm(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Hm(e){let t=new Rm,n=zm(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new q);let i=new q,a=new $i,o=new $i;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Vm);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Bm++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Um(e){let t=new Hm(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Wm(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Um(e),t.set(n,[a])):r>=i.length?(a=new Um(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Gm=`void main() {
gl_Position = vec4( position, 1.0 );
}`,Km=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
const float samples = float( VSM_SAMPLES );
float mean = 0.0;
float squared_mean = 0.0;
float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
for ( float i = 0.0; i < samples; i ++ ) {
float uvOffset = uvStart + i * uvStride;
#ifdef HORIZONTAL_PASS
vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
mean += distribution.x;
squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
#else
float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
mean += depth;
squared_mean += depth * depth;
#endif
}
mean = mean / samples;
squared_mean = squared_mean / samples;
float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,qm=[new q(1,0,0),new q(-1,0,0),new q(0,1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1)],Jm=[new q(0,-1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1),new q(0,-1,0),new q(0,-1,0)],Ym=new $i,Xm=new q,Zm=new q;function Qm(e,t,n){let r=new Hs,i=new K,a=new K,o=new Ji,s=new Ou,c=new ku,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new wu({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new K},radius:{value:4}},vertexShader:Gm,fragmentShader:Km}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Io;m.setAttribute(`position`,new So(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Es(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(U(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){U(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){U(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Xi(i.x,i.y,{format:Gn,type:Mn,minFilter:Sn,magFilter:Sn,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Nc(i.x,i.y,jn),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Vn,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=yn,d.map.depthTexture.magFilter=yn}else l.isPointLight?(d.map=new hf(i.x),d.map.depthTexture=new Pc(i.x,An)):(d.map=new Xi(i.x,i.y),d.map.depthTexture=new Nc(i.x,i.y,An)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Vn,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=Sn,d.map.depthTexture.magFilter=Sn):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=yn,d.map.depthTexture.magFilter=yn);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&4294967294?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Xm.setFromMatrixPosition(l.matrixWorld),e.position.copy(Xm),Zm.copy(e.position),Zm.add(qm[t]),e.up.copy(Jm[t]),e.lookAt(Zm),e.updateMatrixWorld(),n.makeTranslation(-Xm.x,-Xm.y,-Xm.z),Ym.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Ym,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Xi(i.x,i.y,{format:Gn,type:Mn}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function $m(e,t){function n(){let t=!1,n=new Ji,r=null,i=new Ji(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?F(e.DEPTH_TEST):le(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ti[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?F(e.STENCIL_TEST):le(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Y(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),M=!1,N=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),M=N>=2):(N=parseFloat(/^WebGL (\d)/.exec(te)[1]),M=N>=1);let P=null,ne={},re=e.getParameter(e.SCISSOR_BOX),ie=e.getParameter(e.VIEWPORT),ae=new Ji().fromArray(re),oe=new Ji().fromArray(ie);function se(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ce={};ce[e.TEXTURE_2D]=se(e.TEXTURE_2D,e.TEXTURE_2D,1),ce[e.TEXTURE_CUBE_MAP]=se(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ce[e.TEXTURE_2D_ARRAY]=se(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ce[e.TEXTURE_3D]=se(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),F(e.DEPTH_TEST),o.setFunc(3),_e(!1),ve(1),F(e.CULL_FACE),he(0);function F(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function le(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ue(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function de(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function fe(t){return h!==t&&(e.useProgram(t),h=t,!0)}let pe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};pe[103]=e.MIN,pe[104]=e.MAX;let me={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function he(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(le(e.BLEND),g=!1);else if(g===!1&&(F(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:W(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:W(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:W(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:W(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(pe[n],pe[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(me[r],me[i],me[o],me[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ge(t,n){t.side===2?le(e.CULL_FACE):F(e.CULL_FACE);let r=t.side===1;n&&(r=!r),_e(r),t.blending===1&&t.transparent===!1?he(0):he(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),be(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?F(e.SAMPLE_ALPHA_TO_COVERAGE):le(e.SAMPLE_ALPHA_TO_COVERAGE)}function _e(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ve(t){t===0?le(e.CULL_FACE):(F(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function ye(t){t!==k&&(M&&e.lineWidth(t),k=t)}function be(t,n,r){t?(F(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):le(e.POLYGON_OFFSET_FILL)}function xe(t){t?F(e.SCISSOR_TEST):le(e.SCISSOR_TEST)}function I(t){t===void 0&&(t=e.TEXTURE0+ee-1),P!==t&&(e.activeTexture(t),P=t)}function L(t,n,r){r===void 0&&(r=P===null?e.TEXTURE0+ee-1:P);let i=ne[r];i===void 0&&(i={type:void 0,texture:void 0},ne[r]=i),(i.type!==t||i.texture!==n)&&(P!==r&&(e.activeTexture(r),P=r),e.bindTexture(t,n||ce[t]),i.type=t,i.texture=n)}function Se(){let t=ne[P];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ce(){try{e.compressedTexImage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function we(){try{e.compressedTexImage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function R(){try{e.texSubImage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function Te(){try{e.texSubImage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function z(){try{e.compressedTexSubImage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function B(){try{e.compressedTexSubImage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function Ee(){try{e.texStorage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function De(){try{e.texStorage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function Oe(){try{e.texImage2D(...arguments)}catch(e){W(`WebGLState:`,e)}}function V(){try{e.texImage3D(...arguments)}catch(e){W(`WebGLState:`,e)}}function ke(t){return d[t]===void 0?e.getParameter(t):d[t]}function Ae(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function je(t){ae.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ae.copy(t))}function Me(t){oe.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),oe.copy(t))}function Ne(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Pe(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Fe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},P=null,ne={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Y(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ae.set(0,0,e.canvas.width,e.canvas.height),oe.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:F,disable:le,bindFramebuffer:ue,drawBuffers:de,useProgram:fe,setBlending:he,setMaterial:ge,setFlipSided:_e,setCullFace:ve,setLineWidth:ye,setPolygonOffset:be,setScissorTest:xe,activeTexture:I,bindTexture:L,unbindTexture:Se,compressedTexImage2D:Ce,compressedTexImage3D:we,texImage2D:Oe,texImage3D:V,pixelStorei:Ae,getParameter:ke,updateUBOMapping:Ne,uniformBlockBinding:Pe,texStorage2D:Ee,texStorage3D:De,texSubImage2D:R,texSubImage3D:Te,compressedTexSubImage2D:z,compressedTexSubImage3D:B,scissor:je,viewport:Me,reset:Fe}}function eh(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new K,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):Jr(`canvas`)}function v(e,t,n){let r=1,i=Ee(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),U(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&U(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];U(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||U(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Br:Li.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,U(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),ee(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}function ee(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let te=0;function P(){te=0}function ne(){return te}function re(e){te=e}function ie(){let e=te;return e>=i.maxTextures&&U(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),te+=1,e}function ae(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function oe(t,i){let a=r.get(t);if(t.isVideoTexture&&z(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)U(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)U(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ge(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function se(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function ce(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function F(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?_e(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let le={[gn]:e.REPEAT,[_n]:e.CLAMP_TO_EDGE,[vn]:e.MIRRORED_REPEAT},ue={[yn]:e.NEAREST,[bn]:e.NEAREST_MIPMAP_NEAREST,[xn]:e.NEAREST_MIPMAP_LINEAR,[Sn]:e.LINEAR,[Cn]:e.LINEAR_MIPMAP_NEAREST,[wn]:e.LINEAR_MIPMAP_LINEAR},de={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function fe(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&U(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,le[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,le[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,le[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ue[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ue[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,de[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function pe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=ae(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function me(e,t,n){return Math.floor(Math.floor(e/n)/t)}function he(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=me(n.start,r.width,4),c=me(t.start,r.width,4);n.start<=i+1&&a===c&&me(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ge(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=pe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Li.getPrimaries(Li.workingColorSpace),r=o.colorSpace===``?null:Li.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=B(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);fe(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===Hn,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&he(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=tf(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else U(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?U(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=tf(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=Ee(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=Ee(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function _e(t,o,s){if(o.image.length!==6)return;let c=pe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Li.getPrimaries(Li.workingColorSpace),r=o.colorSpace===``?null:Li.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=B(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);fe(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===Hn,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?U(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=Ee(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ve(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Te(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,R(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ye(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Te(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,R(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,R(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);Te(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,R(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,R(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function be(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?F(i.depthTexture,0):oe(i.depthTexture,0);let u=c.__webglTexture,d=R(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Te(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Te(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function xe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)be(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?be(i.__webglFramebuffer[0],t,0):be(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ye(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ye(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function I(t,n,i){let a=r.get(t);n!==void 0&&ve(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&xe(t)}function L(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Te(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=R(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ye(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),fe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ve(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ve(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),fe(c,a),ve(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),fe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ve(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ve(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&xe(t)}function Se(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}}let Ce=[];function we(t){if(t.samples>0){if(Te(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(Ce.length=0,Ce.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Ce.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ce))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function R(e){return Math.min(i.maxSamples,e.samples)}function Te(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function z(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function B(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Li.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&U(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):W(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ee(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=ie,this.resetTextureUnits=P,this.getTextureUnits=ne,this.setTextureUnits=re,this.setTexture2D=oe,this.setTexture2DArray=se,this.setTexture3D=ce,this.setTextureCube=F,this.rebindTextures=I,this.setupRenderTarget=L,this.updateRenderTargetMipmap=Se,this.updateMultisampleRenderTarget=we,this.setupDepthRenderbuffer=xe,this.setupFrameBufferTexture=ve,this.useMultisampledRTT=Te,this.dispose=j}function th(e,t){function n(n,r=``){let i,a=Li.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var nh=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,rh=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ih=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Fc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new wu({vertexShader:nh,fragmentShader:rh,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Es(new su(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ah=class extends ni{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new ih,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new K,C=null,w=null,T=new _d;T.viewport=new Ji;let E=new _d;E.viewport=new Ji;let D=[T,E],O=new Dd,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new ka,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new ka,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new ka,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&U(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&U(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,M),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?Hn:Vn,a=_.stencil?Fn:An);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Xi(d.textureWidth,d.textureHeight,{format:Bn,type:Tn,depthTexture:new Nc(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Xi(f.framebufferWidth,f.framebufferHeight,{format:Bn,type:Tn,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function N(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;N(O,i);for(let e=0;e<a.length;e++)N(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),te(e,O,i)};function te(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=oi*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let P=null;function ne(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new _d,o.layers.enable(n),o.viewport=new Ji,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Fc,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}P&&P(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let re=new rf;re.setAnimationLoop(ne),this.setAnimationLoop=function(e){P=e},this.dispose=function(){}}},oh=new $i,sh=new J;sh.set(-1,0,0,0,1,0,0,0,1);function ch(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,bu(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(oh.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(sh),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function lh(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?U(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):U(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var uh=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),dh=null;function fh(){return dh===null&&(dh=new ks(uh,16,16,Gn,Mn),dh.name=`DFG_LUT`,dh.minFilter=Sn,dh.magFilter=Sn,dh.wrapS=_n,dh.wrapT=_n,dh.generateMipmaps=!1,dh.needsUpdate=!0),dh}var ph=class{constructor(e={}){let{canvas:t=Yr(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Tn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([qn,Kn,Wn]),g=new Set([Tn,An,On,Fn,Nn,Pn]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=Rr;let j=0,ee=0,M=null,N=-1,te=null,P=new Ji,ne=new Ji,re=null,ie=new Y(0),ae=0,oe=t.width,se=t.height,ce=1,F=null,le=null,ue=new Ji(0,0,oe,se),de=new Ji(0,0,oe,se),fe=!1,pe=new Hs,me=new Ws,he=!1,ge=!1,_e=new $i,ve=new q,ye=new Ji,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},xe=!1;function I(){return M===null?ce:1}let L=n;function Se(e,n){return t.getContext(e,n)}let Ce,we,R,Te,z,B,Ee,De,Oe,V,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,We,!1),t.addEventListener(`webglcontextrestored`,Ge,!1),t.addEventListener(`webglcontextcreationerror`,Ke,!1),L===null){let t=`webgl2`;if(L=Se(t,e),L===null)throw Se(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}He()}catch(e){throw t.removeEventListener(`webglcontextlost`,We,!1),t.removeEventListener(`webglcontextrestored`,Ge,!1),t.removeEventListener(`webglcontextcreationerror`,Ke,!1),W(`WebGLRenderer: `+e.message),e}function He(){Ce=new Nf(L),Ce.init(),ze=new th(L,Ce),we=new pf(L,Ce,e,ze),R=new $m(L,Ce),we.reversedDepthBuffer&&d&&R.buffers.depth.setReversed(!0),O=L.createFramebuffer(),k=L.createFramebuffer(),A=L.createFramebuffer(),Te=new If(L),z=new Nm,B=new eh(L,Ce,R,z,we,ze,Te),Ee=new Mf(T),De=new af(L),Be=new df(L,De),Oe=new Pf(L,De,Te,Be),V=new Rf(L,Oe,De,Be,Te),Ie=new Lf(L,we,B),Ne=new mf(z),ke=new Mm(T,Ee,Ce,we,Be,Ne),Ae=new ch(T,z),je=new Lm,Me=new Wm(Ce),Fe=new uf(T,Ee,R,V,p,s),Pe=new Qm(T,V,we),Ve=new lh(L,Te,we,R),Le=new ff(L,Ce,Te),Re=new Ff(L,Ce,Te),Te.programs=ke.programs,T.capabilities=we,T.extensions=Ce,T.properties=z,T.renderLists=je,T.shadowMap=Pe,T.state=R,T.info=Te}m!==1009&&(w=new Bf(m,t.width,t.height,o,r,i));let Ue=new ah(T,L);this.xr=Ue,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=Ce.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ce.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ce},this.setPixelRatio=function(e){e!==void 0&&(ce=e,this.setSize(oe,se,!1))},this.getSize=function(e){return e.set(oe,se)},this.setSize=function(e,n,r=!0){Ue.isPresenting?U(`WebGLRenderer: Can't change size while VR device is presenting.`):(oe=e,se=n,t.width=Math.floor(e*ce),t.height=Math.floor(n*ce),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(oe*ce,se*ce).floor()},this.setDrawingBufferSize=function(e,n,r){oe=e,se=n,ce=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)W(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){U(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(P)},this.getViewport=function(e){return e.copy(ue)},this.setViewport=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),R.viewport(P.copy(ue).multiplyScalar(I()).round())},this.getScissor=function(e){return e.copy(de)},this.setScissor=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),R.scissor(ne.copy(de).multiplyScalar(I()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){R.setScissorTest(fe=e)},this.setOpaqueSort=function(e){F=e},this.setTransparentSort=function(e){le=e},this.getClearColor=function(e){return e.copy(Fe.getClearColor())},this.setClearColor=function(){Fe.setClearColor(...arguments)},this.getClearAlpha=function(){return Fe.getClearAlpha()},this.setClearAlpha=function(){Fe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=Fe.getClearColor(),r=Fe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,L.clearBufferuiv(L.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,L.clearBufferiv(L.COLOR,0,v))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,We,!1),t.removeEventListener(`webglcontextrestored`,Ge,!1),t.removeEventListener(`webglcontextcreationerror`,Ke,!1),Fe.dispose(),je.dispose(),Me.dispose(),B.dispose(),z.dispose(),Ee.dispose(),V.dispose(),Oe.dispose(),Be.dispose(),Ve.dispose(),ke.dispose(),Ue.dispose(),Ue.removeEventListener(`sessionstart`,$e),Ue.removeEventListener(`sessionend`,et),tt.stop()};function We(e){e.preventDefault(),Zr(`WebGLRenderer: Context Lost.`),E=!0}function Ge(){Zr(`WebGLRenderer: Context Restored.`),E=!1;let e=Te.autoReset,t=Pe.enabled,n=Pe.autoUpdate,r=Pe.needsUpdate,i=Pe.type;He(),Te.autoReset=e,Pe.enabled=t,Pe.autoUpdate=n,Pe.needsUpdate=r,Pe.type=i}function Ke(e){W(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function qe(e){let t=e.target;t.removeEventListener(`dispose`,qe),Je(t)}function Je(e){Ye(e),z.remove(e)}function Ye(e){let t=z.get(e).programs;t!==void 0&&(t.forEach(function(e){ke.releaseProgram(e)}),e.isShaderMaterial&&ke.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=be);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=ft(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Oe.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Be.setup(i,r,s,n,c);let h,g=Le;if(c!==null&&(h=De.get(c),g=Re,g.setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*I()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*I()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(Ce.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?De.get(c).bytesPerElement:1,o=z.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Xe(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),he===!0&&Ne.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,ct(e,t,r),e.side=0,e.needsUpdate=!0,ct(e,t,r),e.side=2):ct(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Me.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ge=this.localClippingEnabled,he=Ne.init(this.clippingPlanes,ge),he===!0&&Ne.setGlobalState(this.clippingPlanes,t),D!==null&&Pe.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Xe(o,n,t,e),r.add(o)}else Xe(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=z.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ce.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Ze=null;function Qe(e){Ze&&Ze(e)}function $e(){tt.stop()}function et(){tt.start()}let tt=new rf;tt.setAnimationLoop(Qe),typeof self<`u`&&tt.setContext(self),this.setAnimationLoop=function(e){Ze=e,Ue.setAnimationLoop(e),e===null?tt.stop():tt.start()},Ue.addEventListener(`sessionstart`,$e),Ue.addEventListener(`sessionend`,et),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){W(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Ue.enabled===!0&&Ue.isPresenting===!0,r=w!==null&&(M===null||n)&&w.begin(T,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ue.enabled===!0&&Ue.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Ue.cameraAutoUpdate===!0&&Ue.updateCamera(t),t=Ue.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,M),x=Me.get(e,C.length),x.init(t),x.state.textureUnits=B.getTextureUnits(),C.push(x),_e.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?me.setFromArrayCamera(t):pe.setFromProjectionMatrix(_e,Gr,t.reversedDepth),ge=this.localClippingEnabled,he=Ne.init(this.clippingPlanes,ge),b=je.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Ue.enabled===!0&&Ue.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&nt(e,t,-1/0,T.sortObjects)}nt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(F,le),xe=Ue.enabled===!1||Ue.isPresenting===!1||Ue.hasDepthSensing()===!1,xe&&Fe.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),he===!0&&Ne.beginShadows();let i=x.state.shadowsArray;if(Pe.render(i,e,t),he===!0&&Ne.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];it(n,r,e,a)}xe&&Fe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];rt(b,e,n,n.viewport)}}else r.length>0&&it(n,r,e,t),xe&&Fe.render(e),rt(b,e,t)}M!==null&&ee===0&&(B.updateMultisampleRenderTarget(M),B.updateRenderTargetMipmap(M)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Be.resetDefaultState(),N=-1,te=null,C.pop(),C.length>0?(x=C[C.length-1],B.setTextureUnits(x.state.textureUnits),he===!0&&Ne.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function nt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ye.setFromMatrixPosition(e.matrixWorld).applyMatrix4(_e);let i=V.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ye.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=V.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ye.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ye.copy(e.boundingSphere.center)),ye.applyMatrix4(e.matrixWorld).applyMatrix4(_e)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ye.z,s,t)}}else a.visible&&b.push(e,i,a,n,ye.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)nt(i[e],t,n,r)}function rt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),he===!0&&Ne.setGlobalState(T.clippingPlanes,n),r&&R.viewport(P.copy(r)),i.length>0&&at(i,t,n),a.length>0&&at(a,t,n),o.length>0&&at(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function it(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Ce.has(`EXT_color_buffer_half_float`)||Ce.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new Xi(1,1,{generateMipmaps:!0,type:e?Mn:Tn,minFilter:wn,samples:Math.max(4,we.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Li.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||P;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ie),ae=T.getClearAlpha(),ae<1&&T.setClearColor(16777215,.5),T.clear(),xe&&Fe.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),he===!0&&Ne.setGlobalState(T.clippingPlanes,r),at(e,n,r),B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a),Ce.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,ot(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ie,ae),d!==void 0&&(r.viewport=d),T.toneMapping=u}function at(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&ot(o,t,n,s,l,c)}}function ot(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function st(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function ct(e,t,n){t.isScene!==!0&&(t=be);let r=z.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=ke.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=ke.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ee.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,qe),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return dt(e,s),d}else s.uniforms=ke.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=ke.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ne.uniform),dt(e,s),r.needsLights=mt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=st(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function lt(e,t,n,r,i){let a=z.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=ct(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function ut(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Yp.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function dt(e,t){let n=z.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ft(e,t,n,r,i){t.isScene!==!0&&(t=be),B.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?T.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:Li.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ee.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=z.get(r),b=x.state.lights;if(he===!0&&(ge===!0||e!==te)){let t=e===te&&r.id===N;Ne.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ne.numPlanes||v.numIntersection!==Ne.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===st(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?lt(r,t,i,s,h):ct(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(R.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==N&&(N=r.id,O=!0),E||te!==e){R.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(L,`projectionMatrix`,e.projectionMatrix),A.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(L,ve.setFromMatrixPosition(e.matrixWorld)),we.logarithmicDepthBuffer&&A.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),te!==e&&(te=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(L,`sunShadowMap`,b.state.sunShadowMap,B),b.state.directionalShadowMap.length>0&&A.setValue(L,`directionalShadowMap`,b.state.directionalShadowMap,B),b.state.spotShadowMap.length>0&&A.setValue(L,`spotShadowMap`,b.state.spotShadowMap,B),b.state.pointShadowMap.length>0&&A.setValue(L,`pointShadowMap`,b.state.pointShadowMap,B)),i.isSkinnedMesh){A.setOptional(L,i,`bindMatrix`),A.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(L,`boneTexture`,e.boneTexture,B))}i.isBatchedMesh&&(A.setOptional(L,i,`batchingTexture`),A.setValue(L,`batchingTexture`,i._matricesTexture,B),A.setOptional(L,i,`batchingIdTexture`),A.setValue(L,`batchingIdTexture`,i._indirectTexture,B),A.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(L,`batchingColorTexture`,i._colorsTexture,B));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&Ie.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(L,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=fh()),O){if(A.setValue(L,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&pt(j,k),a&&r.fog===!0&&Ae.refreshFogUniforms(j,a),Ae.refreshMaterialUniforms(j,r,ce,se,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}Yp.upload(L,ut(v),j,B)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Yp.upload(L,ut(v),j,B),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(L,`center`,i.center),A.setValue(L,`modelViewMatrix`,i.modelViewMatrix),A.setValue(L,`normalMatrix`,i.normalMatrix),A.setValue(L,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Ve.update(n,w),Ve.bind(n,w)}}return w}function pt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function mt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return ee},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=z.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),z.get(e.texture).__webglTexture=t,z.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=z.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,j=t,ee=n;let r=null,i=!1,a=!1;if(e){let o=z.get(e);if(o.__useDefaultFramebuffer!==void 0){R.bindFramebuffer(L.FRAMEBUFFER,o.__webglFramebuffer),P.copy(e.viewport),ne.copy(e.scissor),re=e.scissorTest,R.viewport(P),R.scissor(ne),R.setScissorTest(re),N=-1;return}if(o.__webglFramebuffer===void 0)B.setupRenderTarget(e);else if(o.__hasExternalTextures)B.rebindTextures(e,z.get(e.texture).__webglTexture,z.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&z.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);B.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=z.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&B.useMultisampledRTT(e)===!1?z.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,P.copy(e.viewport),ne.copy(e.scissor),re=e.scissorTest}else P.copy(ue).multiplyScalar(ce).floor(),ne.copy(de).multiplyScalar(ce).floor(),re=fe;if(n!==0&&(r=O),R.bindFramebuffer(L.FRAMEBUFFER,r)&&R.drawBuffers(e,r),R.viewport(P),R.scissor(ne),R.setScissorTest(re),i){let r=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=z.get(e.textures[t]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,t.__webglTexture,n)}N=-1};function ht(e){let t=z.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=we.textureFormatReadable(e.format),t.__typeReadable=we.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){W(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){R.bindFramebuffer(L.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let u=ht(o);if(u.__formatReadable===!1){W(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){W(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,ze.convert(c),ze.convert(l),a)}finally{let e=M===null?null:z.get(M).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){R.bindFramebuffer(L.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let d=ht(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,ze.convert(l),ze.convert(u),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null);let p=M===null?null:z.get(M).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,p);let m=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await ei(L,m,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(f),L.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;B.setTexture2D(e,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=ze.convert(t.format),_=ze.convert(t.type),v;t.isData3DTexture?(B.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(B.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(B.setTexture2D(t,0),v=L.TEXTURE_2D),R.activeTexture(L.TEXTURE0),R.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),R.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),R.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=R.getParameter(L.UNPACK_ROW_LENGTH),b=R.getParameter(L.UNPACK_IMAGE_HEIGHT),x=R.getParameter(L.UNPACK_SKIP_PIXELS),S=R.getParameter(L.UNPACK_SKIP_ROWS),C=R.getParameter(L.UNPACK_SKIP_IMAGES);R.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),R.pixelStorei(L.UNPACK_SKIP_PIXELS,l),R.pixelStorei(L.UNPACK_SKIP_ROWS,u),R.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=z.get(e),r=z.get(t),h=z.get(n.__renderTarget),g=z.get(r.__renderTarget);R.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.DEPTH_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||z.has(e)){let n=z.get(e),r=z.get(t);R.bindFramebuffer(L.READ_FRAMEBUFFER,k),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,L.COLOR_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);R.pixelStorei(L.UNPACK_ROW_LENGTH,y),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),R.pixelStorei(L.UNPACK_SKIP_PIXELS,x),R.pixelStorei(L.UNPACK_SKIP_ROWS,S),R.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&L.generateMipmap(v),R.unbindTexture()},this.initRenderTarget=function(e){z.get(e).__webglFramebuffer===void 0&&B.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?B.setTextureCube(e,0):e.isData3DTexture?B.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?B.setTexture2DArray(e,0):B.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){j=0,ee=0,M=null,R.reset(),Be.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Gr}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Li._getDrawingBufferColorSpace(e),t.unpackColorSpace=Li._getUnpackColorSpace()}};Q.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new K},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},of.line={uniforms:xu.merge([Q.common,Q.fog,Q.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var mh=class extends wu{constructor(e){super({type:`LineMaterial`,uniforms:xu.clone(of.line.uniforms),vertexShader:of.line.vertexShader,fragmentShader:of.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},hh=new Qa,gh=new q,_h=class extends Cd{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new X([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new X([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new Bd(t,6,1);return this.setAttribute(`instanceStart`,new Bo(n,3,0)),this.setAttribute(`instanceEnd`,new Bo(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new Bd(t,6,1);return this.setAttribute(`instanceColorStart`,new Bo(n,3,0)),this.setAttribute(`instanceColorEnd`,new Bo(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new mu(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qa);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),hh.setFromBufferAttribute(t),this.boundingBox.union(hh))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oo),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)gh.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(gh)),gh.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(gh));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}},vh=new Ji,yh=new q,bh=new q,xh=new Ji,Sh=new Ji,Ch=new Ji,wh=new q,Th=new $i,Eh=new ef,Dh=new q,Oh=new Qa,kh=new Oo,Ah=new Ji,jh,Mh;function Nh(e,t,n){return Ah.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),Ah.multiplyScalar(1/Ah.w),Ah.x=Mh/n.width,Ah.y=Mh/n.height,Ah.applyMatrix4(e.projectionMatrixInverse),Ah.multiplyScalar(1/Ah.w),Math.abs(Math.max(Ah.x,Ah.y))}function Ph(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){Eh.start.fromBufferAttribute(i,r),Eh.end.fromBufferAttribute(a,r),Eh.applyMatrix4(n);let o=new q,s=new q;jh.distanceSqToSegment(Eh.start,Eh.end,s,o),s.distanceTo(o)<Mh*.5&&t.push({point:s,pointOnLine:o,distance:jh.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}function Fh(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),u=-t.near;jh.at(1,Ch),Ch.w=1,Ch.applyMatrix4(t.matrixWorldInverse),Ch.applyMatrix4(r),Ch.multiplyScalar(1/Ch.w),Ch.x*=i.x/2,Ch.y*=i.y/2,Ch.z=0,wh.copy(Ch),Th.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(xh.fromBufferAttribute(s,t),Sh.fromBufferAttribute(c,t),xh.w=1,Sh.w=1,xh.applyMatrix4(Th),Sh.applyMatrix4(Th),xh.z>u&&Sh.z>u)continue;if(xh.z>u){let e=xh.z-Sh.z,t=(xh.z-u)/e;xh.lerp(Sh,t)}else if(Sh.z>u){let e=Sh.z-xh.z,t=(Sh.z-u)/e;Sh.lerp(xh,t)}xh.applyMatrix4(r),Sh.applyMatrix4(r),xh.multiplyScalar(1/xh.w),Sh.multiplyScalar(1/Sh.w),xh.x*=i.x/2,xh.y*=i.y/2,Sh.x*=i.x/2,Sh.y*=i.y/2,Eh.start.copy(xh),Eh.start.z=0,Eh.end.copy(Sh),Eh.end.z=0;let o=Eh.closestPointToPointParameter(wh,!0);Eh.at(o,Dh);let l=ki.lerp(xh.z,Sh.z,o),d=l>=-1&&l<=1,f=wh.distanceTo(Dh)<Mh*.5;if(d&&f){Eh.start.fromBufferAttribute(s,t),Eh.end.fromBufferAttribute(c,t),Eh.start.applyMatrix4(a),Eh.end.applyMatrix4(a);let r=new q,i=new q;jh.distanceSqToSegment(Eh.start,Eh.end,i,r),n.push({point:i,pointOnLine:r,distance:jh.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}var Ih=class extends Es{constructor(e=new _h,t=new mh({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)yh.fromBufferAttribute(t,e),bh.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+yh.distanceTo(bh);let i=new Bd(r,2,1);return e.setAttribute(`instanceDistanceStart`,new Bo(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new Bo(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;jh=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;Mh=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),kh.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?Mh*.5:Nh(r,Math.max(r.near,kh.distanceToPoint(jh.origin)),s.resolution),kh.radius+=c,jh.intersectsSphere(kh)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),Oh.copy(o.boundingBox).applyMatrix4(a);let l;l=n?Mh*.5:Nh(r,Math.max(r.near,Oh.distanceToPoint(jh.origin)),s.resolution),Oh.expandByScalar(l),jh.intersectsBox(Oh)!==!1&&(n?Ph(this,t):Fh(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(vh),this.material.uniforms.resolution.value.set(vh.z,vh.w))}},Lh={obsidian:461069,parchment:15920353,gold:13938487,vermilion:13123115,lazurite:8365769},Rh=6371,zh=1.0022,Bh=class{group=new Da;lines=null;ends=null;constructor(){this.group.renderOrder=9}set(e,t){this.clear();let n=e?t.slice(0,8):[];if(!e||!n.length)return;let r=M(e.lat,e.lng),i=[],a=[],o=[],s=[],c=new Y;for(let e of n){let t=M(e.lat,e.lng),n=re(r,t);if(n<1e-6)continue;c.setHex(Lh[e.color??`parchment`]);let l=Math.max(12,Math.min(96,Math.ceil(n/.0015))),u=Math.min(.14,Math.max(6e-4,n*.16)),d=null;for(let e=0;e<=l;e++){let n=e/l,o=ie(r,t,n),s=zh+u*Math.sin(Math.PI*n),f=[o[0]*s,o[1]*s,o[2]*s],p=.35+.65*n;if(d){i.push(...d,...f);let t=.35+.65*((e-1)/l);a.push(c.r*t,c.g*t,c.b*t,c.r*p,c.g*p,c.b*p)}d=f}o.push(t[0]*zh,t[1]*zh,t[2]*zh),s.push(c.r,c.g,c.b)}if(!i.length)return;let l=new _h;l.setPositions(i),l.setColors(a),this.lines=new Ih(l,new mh({linewidth:1,vertexColors:!0,transparent:!0,opacity:.9,depthWrite:!1})),this.lines.frustumCulled=!1,this.lines.renderOrder=9;let u=new Io;u.setAttribute(`position`,new X(o,3)),u.setAttribute(`color`,new X(s,3)),this.ends=new kc(u,new wc({size:5,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.95,depthWrite:!1})),this.ends.frustumCulled=!1,this.ends.renderOrder=9,this.group.add(this.lines,this.ends)}get count(){return this.ends?this.ends.geometry.getAttribute(`position`).count:0}clear(){this.lines&&=(this.group.remove(this.lines),this.lines.geometry.dispose(),this.lines.material.dispose(),null),this.ends&&=(this.group.remove(this.ends),this.ends.geometry.dispose(),this.ends.material.dispose(),null)}dispose(){this.clear()}};function Vh(e,t,n,r){let i=t.getBoundingClientRect();if(!i.width||!i.height)return null;let a=e.getWorldPosition(new q),o=new q((n-i.left)/i.width*2-1,-((r-i.top)/i.height*2-1),.5).unproject(e).sub(a).normalize(),s=a.dot(o),c=a.lengthSq()-1,l=s*s-c;if(l<0)return null;let u=-s-Math.sqrt(l);return u<=0?null:N([a.x+o.x*u,a.y+o.y*u,a.z+o.z*u])}var Hh={name:``,shown:!1,box:null,year:NaN},Uh=(e,t)=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y,Wh=class{items=[];p=new q;toCam=new q;keyId=``;order=[];north=document.createElement(`div`);needle=document.createElement(`i`);ray=new Hd;sphere=new Oo(new q,1);at=new q;up=new q;turn=NaN;constructor(e,t,n){this.north.className=`cg-north`,this.north.setAttribute(`role`,`img`);let r=document.createElement(`b`);r.textContent=`С`,this.needle.append(r),this.north.append(this.needle),(e.parentElement??e).append(this.north);for(let r of t){let t=document.createElement(`div`);t.className=`cg-lab cg-lab-${r.kind===`river`?`river`:`place`}`;let i=document.createElement(`span`);if(i.className=`cg-lab-name`,i.textContent=r.name,t.append(i),r.modernName){let e=document.createElement(`small`);e.textContent=`ныне ${r.modernName}`,t.append(e)}e.append(t);let a=M(r.coord.lat,r.coord.lng);this.items.push({place:r,el:t,v:new q(a[0],a[1],a[2]).multiplyScalar(1.002),w:0,h:0,shown:!1,left:!1,since:n.get(r.id)??0})}this.rank()}rank(){let e=e=>(e.place.id===this.keyId?0:e.place.rank*100)+(e.place.kind===`city`?0:e.place.kind===`river`?30:10);this.order=this.items.map((e,t)=>({it:e,n:t})).sort((t,n)=>e(t.it)-e(n.it)||t.n-n.n).map(e=>e.it)}measure(){for(let e of this.items){let t=e.el.getBoundingClientRect();e.w=t.width,e.h=t.height}}update(e,t,n,r,i,a,o,s=1/0){a!==this.keyId&&(this.keyId=a,this.measure(),this.rank());let c=o.slice(),l=0;this.pointNorth(e,t,n);let u=Hh.shown?Hh.name:``;for(let e of this.items)e.el.classList.toggle(`cg-lab-key`,!u&&e.place.id===a);for(let o of this.order){let d=!u&&o.place.id===a;if(u&&o.place.name===u){o.shown&&(o.shown=!1,o.el.classList.remove(`cg-lab-on`));continue}let f=o.since<=i||o.place.rank===1&&o.place.kind===`city`,p=l<s&&f&&(d||o.place.rank===1||o.place.emphasis===!0||o.place.rank===2&&r<2500||o.place.rank===3&&r<1050),m=0,h=0;if(p&&=(this.toCam.copy(e.position).sub(o.v).normalize(),this.toCam.dot(this.p.copy(o.v).normalize())>.12),p&&=(this.p.copy(o.v).project(e),m=(this.p.x+1)/2*t,h=(1-this.p.y)/2*n,this.p.z<1&&m>-20&&m<t+20&&h>-20&&h<n+20),p){let e=o.place.kind===`river`,r=e?{x:m-o.w/2,y:h-o.h/2,w:o.w,h:o.h}:{x:m-6,y:h-o.h/2-3,w:o.w+6,h:o.h+6},i={x:m-o.w+6,y:h-o.h/2-3,w:o.w,h:o.h+6},a=e=>e.x>=16&&e.x+e.w<=t-16&&e.y>=8&&e.y+e.h<=n-8&&!c.some(t=>Uh(e,t)),s=a(r)?r:!e&&a(i)?i:null;s?(o.left=s===i,c.push(s),o.el.classList.toggle(`cg-lab-left`,o.left),o.el.style.transform=`translate3d(${m.toFixed(1)}px, ${h.toFixed(1)}px, 0)`,l++):p=!1}p!==o.shown&&(o.shown=p,o.el.classList.toggle(`cg-lab-on`,p))}}pointNorth(e,t,n){this.ray.setFromCamera(new K(0,0),e),this.ray.ray.intersectSphere(this.sphere,this.at)||this.ray.ray.closestPointToPoint(this.sphere.center,this.at),this.at.normalize();let r=M(90,0);if(this.up.set(r[0],r[1],r[2]),this.up.addScaledVector(this.at,-this.up.dot(this.at)),this.up.lengthSq()<1e-6){this.north.classList.remove(`cg-north-on`);return}this.up.normalize().multiplyScalar(.01).add(this.at);let i=this.at.clone().project(e),a=this.up.project(e),o=(a.x-i.x)*t,s=(a.y-i.y)*n;if(Math.hypot(o,s)<1e-6)return;let c=Math.round(Math.atan2(o,s)*180/Math.PI);this.north.classList.add(`cg-north-on`),c!==this.turn&&(this.turn=c,this.needle.style.transform=`rotate(${c}deg)`,this.needle.firstElementChild.setAttribute(`style`,`transform:rotate(${-c}deg)`),this.north.setAttribute(`aria-label`,`Север: ${c===0?`вверху`:`повёрнут на ${Math.abs(c)}° ${c>0?`вправо`:`влево`}`}`))}dispose(){for(let e of this.items)e.el.remove();this.items.length=0,this.north.remove()}},Gh=e=>e>=500||e===429||e===408;async function Kh(e,t={}){let n=t.tries??4,r=t.pause??1e3,i=t.wait??(e=>new Promise(t=>setTimeout(t,e))),a=null;for(let o=0;o<n;o++){o&&await i(r*2**(o-1));try{let r=await fetch(e,t.init);if(!Gh(r.status)||o===n-1)return r;a=Error(`HTTP ${r.status}: ${e}`)}catch(e){a=e}}throw a instanceof Error?a:Error(`no answer: ${e}`)}var qh=class{first;most;fails=0;at=0;constructor(e=2e3,t=6e4){this.first=e,this.most=t}ready(e){return e>=this.at}failed(e){this.at=e+Math.min(this.most,this.first*2**this.fails++)}done(){this.fails=0,this.at=0}get tries(){return this.fails}},Jh={follows:`Как в документах`,differs:`Расходится`,artist:`Только у художника`,ours:`Наше допущение`},Yh=null,Xh=``,Zh=()=>void 0,Qh=new Promise(e=>{Zh=e});function $h(e,t){if(Yh&&Xh===t)return Yh;Xh=t;let n=Kh(`${e}field/scenes-${t}.json`).then(e=>e.ok?e.json():null).catch(()=>(Yh===n&&(Yh=null),null));return Yh=n,n.then(e=>Zh({eraId:t,file:e})),n}function eg(e){return Qh.then(t=>t.eraId===e?t.file:null)}function tg(e,t){return(e?.scenes??[]).flatMap(e=>e.people.filter(e=>e.id===t).map(t=>({scene:e,role:t.role})))}var ng=`cg-source`,rg={memoir:`Воспоминания и письма`,archival_doc:`Документ эпохи`,academic_monograph:`Исследование, справочник`,encyclopedia:`Энциклопедия`,web_page:`Страница музея или портала`,fipi_codifier:`ФИПИ`,museum_catalog:`Музей`,literary_work:`Академическое издание`,state_standard:`Программа и стандарт`,map_dataset:`Карта и данные`},ig={V:`сверено по изданию первоисточника`,S:`сверено по надёжной вторичной литературе`,U:`ещё не сверено (в выпуск такие строки не попадают)`},ag={documented:`подтверждено`,mentioned:`упоминается`,reconstruction:`реконструкция`},og={documented:`документ эпохи, два независимых очевидца или вещественное свидетельство`,mentioned:`один очевидец, поздний пересказ или художественный текст`,reconstruction:`допущение редакции с основанием`},sg=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r};function cg(e){return e.split(` — `)[0].split(/\.\s+(?=[А-ЯЁA-Z0-9])/)[0].replace(/\s*[(;].*$/,``).replace(/[.,]$/,``).replace(/^[«"„]+|[»"“]+$/g,``).trim()}function lg(e,t){let n=e.provenance(t);return[n.author_or_institution,cg(n.title)].filter(Boolean).join(` · `)}function ug(e){let t=/\s*\((?:перевод|пер\.) редакции\)/g;return t.test(e)?{text:e.replace(t,``).replace(/\s+([.,;:!?])/g,`$1`).trim(),translated:!0}:{text:e,translated:!1}}var dg=`.cg-sheet, .cg-g-inspect, .cg-person-card`;function fg(e,t,n=`Источник`){let r=sg(`button`,`cg-src-btn`,n);r.type=`button`,r.title=`Издание, страница, отметка сверки и метка достоверности`,r.setAttribute(`aria-expanded`,`false`),r.addEventListener(`click`,n=>{if(n.stopPropagation(),!r.closest(dg)){r.dispatchEvent(new CustomEvent(ng,{bubbles:!0,detail:t}));return}let i=r.parentElement??r,a=i.nextElementSibling;if(a?.classList.contains(`cg-src-inline`)){a.remove(),r.setAttribute(`aria-expanded`,`false`);return}let o=sg(`div`,`cg-src cg-src-inline`);o.append(...pg(e,t,!1)),i.after(o),r.setAttribute(`aria-expanded`,`true`)});for(let e of[`pointerdown`,`wheel`,`dblclick`])r.addEventListener(e,e=>e.stopPropagation());return r}function pg(e,t,n){let r=[],i=(e,t)=>{let n=sg(`p`,`cg-src-row`);return n.append(sg(`b`,``,`${e}: `),t),n};n&&t.about&&r.push(sg(`h3`,`cg-src-about`,t.about));for(let n of t.provenance){let t=e.provenance(n),a=sg(`div`,`cg-src-rec`);a.append(sg(`p`,`cg-src-kind`,rg[t.source_type]??``)),t.author_or_institution&&a.append(sg(`p`,`cg-src-who`,t.author_or_institution)),a.append(sg(`p`,`cg-src-title`,t.title)),t.citation_detail&&a.append(i(`Место в издании`,t.citation_detail));let o=i(`Сверка`,`${t.certainty} — ${ig[t.certainty]}`);if(o.classList.add(`cg-src-mark-${t.certainty}`),a.append(o),t.url){let e=sg(`a`,`cg-src-url`,`Где прочитано`);e.href=t.url,e.target=`_blank`,e.rel=`noopener`,a.append(e)}r.push(a)}return t.evidence&&(r.push(i(`Достоверность`,`${ag[t.evidence]} — ${og[t.evidence]}`)),t.evidence!==`documented`&&t.only?.length&&r.push(i(`Подтверждений нет, кроме`,t.only.join(`; `)))),t.timing&&r.push(i(`Час по источнику`,t.timing)),t.translated&&r.push(i(`Перевод`,`перевод редакции; оригинал — в издании`)),t.note&&r.push(sg(`p`,`cg-src-note`,t.note)),r}var mg=class{ix;element=sg(`section`,`cg-src`);constructor(e){this.ix=e,this.element.setAttribute(`aria-label`,`Источник`)}show(e){this.element.replaceChildren(...pg(this.ix,e,!0))}},hg={documented:`подтверждено`,mentioned:`упоминается`,reconstruction:`реконструкция`},gg=new Set([`battle`,`combat`,`siege`,`diplomacy`,`decision`]),_g=`A-Za-zА-Яа-яЁё`;function vg(e,t){let n=e=>(e.split(` `).filter(e=>!e.endsWith(`.`)).find(e=>/^[А-ЯЁA-Z]/.test(e))??e).split(`-`)[0],r=/\s[IVX]+$/.test(e),i=!r&&[...t].filter(t=>n(t.short)===n(e)).length>1,a=r||i?e:n(e);return RegExp(`(?<![${_g}])${a.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`)}(?![${_g}])`,`u`)}var yg={coat:`Мундир`,waistcoat:`Жилет и штаны`,trousers:`Панталоны`,headgear:`Головной убор`,overcoat:`Верхнее платье`,sash:`Шарф`,orders:`Ордена`,hair:`Волосы`,build:`Рост и сложение`,horse:`Конь`,face:`Лицо`,other:`При нём`},bg=(e,t=``,n=``)=>{let r=document.createElement(e);return t&&(r.className=t),n&&(r.textContent=n),r},xg=e=>!e||e===`unknown`?null:e.split(`/`)[0]??null;function Sg(e,t){let n=e.figure,r=n?.drawing,i=`url(#h-${t})`,a=xg(n?.over?.colour)??xg(r?.coat)??i,o=xg(r?.headgearColour)??i,s=xg(r?.collar??r?.facing),c=r?.headgear??`none`,l=c===`bicorne`?`<path d="M5 15.5c4-6.5 9-9 15-9s11 2.5 15 9c-5-2-10-3-15-3s-10 1-15 3z" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`:c===`forage-cap`?`<path d="M11.5 14.5c0-2 .5-3.6 1-4.6-1.2-1.2 2-3.4 7.5-3.4s8.700 2.200 7.500 3.400c.5 1 1 2.600 1 4.600z" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`:c===`none`?``:`<rect x="12.500" y="5" width="15" height="10" rx="2" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`,u=xg(n?.hair?.colour)&&c===`none`?`<path d="M12.600 17c0-6 3.200-9 7.400-9s7.400 3 7.400 9c-2-3-4.400-4.200-7.400-4.200S14.600 14 12.600 17z" fill="${xg(n?.hair?.colour)}"/>`:``;return`<svg viewBox="0 0 40 40" aria-hidden="true"><defs><pattern id="h-${t}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="3" height="3" fill="#b9b3a6"/><rect width="1" height="3" fill="#6f6a60"/></pattern><clipPath id="c-${t}"><circle cx="20" cy="20" r="18.500"/></clipPath></defs><circle cx="20" cy="20" r="18.500" fill="#10141b"/><g clip-path="url(#c-${t})"><path d="M4 41c0-9 6-13.500 16-13.500S36 32 36 41z" fill="${a}" stroke="#0b0d11" stroke-width=".6"/>`+(s?`<path d="M15 28.500c1.500 1.600 3.200 2.300 5 2.300s3.500-.7 5-2.300l-.6-2.700h-8.800z" fill="${s}"/>`:``)+(n?.stars?`<circle cx="13.500" cy="34" r="1.700" fill="#d9d9d2"/>`:``)+`<ellipse cx="20" cy="19.500" rx="6.600" ry="8.200" fill="#c79f82"/>${u}${l}</g></svg>`}var Cg=class{ix;page;scene;moment;el=bg(`section`,`cg-person-card`);id=``;dayKey=-1;waiting=``;lastDay=0;scenes=null;constructor(e,t,n,r=()=>void 0,i=()=>void 0){this.ix=t,this.page=n,this.scene=r,this.moment=i,eg(t.pkg.eraId).then(e=>{this.scenes=e,e?.scenes.length&&!this.el.hidden&&(this.dayKey=-1,this.fill(this.lastDay))}),this.el.hidden=!0,this.el.setAttribute(`role`,`dialog`),this.el.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.el.addEventListener(`click`,e=>e.stopPropagation()),this.el.addEventListener(`wheel`,e=>e.stopPropagation()),e.append(this.el)}get open(){return this.el.hidden?``:this.id}show(e,t,n,r,i,a){this.id=e,this.dayKey=-1,this.el.hidden=!1,this.fill(t);let o=Math.min(380,i-24),s=Math.min(this.el.offsetHeight||420,a-24),c=n+24+o>i?Math.max(12,n-24-o):n+24,l=Math.max(12,Math.min(a-s-12,r-60));this.el.style.transform=`translate3d(${c.toFixed(0)}px, ${l.toFixed(0)}px, 0)`}hide(){this.el.hidden=!0}fill(e){if(this.el.hidden)return;this.lastDay=e;let t=Math.floor(e+.5);if(t===this.dayKey)return;this.dayKey=t;let n=this.ix.people.get(this.id);if(!n){let t=this.ix.roster.get(this.id),n=this.id;if(!t){this.hide();return}if(this.dayKey=-1,this.waiting===n)return;this.waiting=n,this.el.replaceChildren(bg(`p`,`cg-pc-wait`,`${t.short} — запись загружается…`)),this.ix.need(`people`,`battles`).then(()=>{this.waiting===n&&(this.waiting=``,this.fill(e))}).catch(()=>{this.waiting===n&&(this.waiting=``,this.el.replaceChildren(bg(`p`,`cg-pc-wait`,`Запись не загрузилась: проверьте соединение и откройте карточку снова.`)))});return}let r=this.ix,i=u(t),a=r.dual,o=(e,t,n,i)=>{let a=bg(`p`,`cg-pc-line`);return a.append(bg(`b`,``,`${e} `),t),n?(a.append(` `),a.append(fg(r,{provenance:[n],...i?{evidence:i}:{}}))):i===`reconstruction`&&a.append(bg(`i`,`cg-ev cg-ev-${i}`,hg[i])),a},s=bg(`button`,`cg-pc-x`,`×`);s.type=`button`,s.setAttribute(`aria-label`,`Закрыть`),s.addEventListener(`click`,()=>this.hide());let c=bg(`header`,`cg-pc-head`),d=bg(`span`,`cg-pc-medal`);d.innerHTML=Sg(n,`card-${n.id}`);let f=bg(`div`);f.append(bg(`h3`,``,n.name),bg(`p`,`cg-pc-rank`,[n.realm?`${n.realm.title} · ${n.realm.realm}`:n.rank,n.nameOriginal].filter(Boolean).join(` · `))),c.append(d,f,s);let p=bg(`div`,`cg-pc-body`),m=r.personAt(n.id,e),g=bg(`section`,`cg-pc-today`);g.append(bg(`p`,`cg-pc-kick`,`Сегодня · ${h(i,` г.`,a)}`)),m?g.append(o(m.moving?`В пути:`:`${m.stop.place.name}.`,m.moving?`${m.stop.place.name} → ${m.next?.place.name??`…`}`:m.stop.what??``,m.stop.provenance)):n.realm?g.append(o(`${n.realm.seat.name}.`,`Столица двора. Где был он сам в этот день, записи пакета не говорят.`,void 0,`reconstruction`)):g.append(o(``,`На этот день записи пакета о нём молчат.`));for(let e of r.chronicle){if(!(e.personIds??[]).includes(n.id))continue;let r=l(e.date.start),i=l(e.date.end??e.date.start);t>=r&&t<=i&&g.append(o(`${e.title}.`,e.text,e.provenance))}for(let e of r.battles.values()){let r=l(e.date.start),i=l(e.date.end??e.date.start);if(!(t<r||t>i))for(let t of e.hq)t.personId===n.id&&g.append(o(`${e.name}, ${t.timeLabel??t.time}.`,t.place,t.provenance,t.evidence))}p.append(g,o(`Роль.`,n.role,n.roleProvenance));let _=tg(this.scenes,n.id),v=vg(n.short,r.roster.values()),y=r.chronicle.filter(e=>gg.has(e.kind)&&((e.personIds??[]).includes(n.id)||(e.sides??[]).some(e=>(e.commanders??[]).some(e=>v.test(e)))));if(_.length||y.length){let e=bg(`section`,`cg-pc-scenes`);e.append(bg(`p`,`cg-pc-kick`,`Главные сцены`));for(let{scene:t,role:n}of _){let r=bg(`button`,`cg-pc-scene`);r.type=`button`,r.append(bg(`b`,``,t.title),bg(`span`,``,`по картине · ${h(t.date,` г.`,a)} · ${n}`)),r.addEventListener(`click`,()=>this.scene(t.id)),e.append(r)}if(y.length){let n=bg(`ol`,`cg-pc-moments`);if(y.forEach((e,r)=>{let i=l(e.date.start),o=l(e.date.end??e.date.start),s=bg(`li`,t>=i&&t<=o?`cg-pc-now`:``),c=bg(`button`,`cg-pc-moment`);c.type=`button`,c.append(bg(`span`,``,e.date.start.slice(0,4)),bg(`b`,``,e.title),bg(`small`,``,e.place?.name??``)),c.title=`${h(e.date.start,` г.`,a)}${e.place?` · ${e.place.name}`:``}`,c.addEventListener(`click`,()=>this.moment(e.id)),r>=8&&(s.hidden=!0),s.append(c),n.append(s)}),e.append(bg(`p`,`cg-pc-sub`,`В фильме`),n),y.length>8){let t=bg(`button`,`cg-pc-all`,`Ещё ${y.length-8}`);t.type=`button`,t.addEventListener(`click`,()=>{for(let e of n.children)e.hidden=!1;t.remove()}),e.append(t)}}p.append(e)}let b=n.figure;if(b){let e=bg(`section`,`cg-pc-look`);e.append(bg(`p`,`cg-pc-kick`,`Облик по источникам`));for(let t of b.parts)e.append(o(`${yg[t.part]??`Деталь`}.`,t.text,t.provenance,t.evidence));p.append(e)}else p.append(o(`Облик.`,`Описания с изданием и страницей в пакете нет: знак не раскрашен.`,void 0,`reconstruction`));n.portrait&&p.append(o(`Портрет (запись музея).`,`${n.portrait.maker}. ${n.portrait.title}${n.portrait.date?`, ${n.portrait.date}`:``}. ${n.portrait.collection}${n.portrait.inventory?`, ${n.portrait.inventory}`:``}.`,n.portrait.provenance));let x=bg(`button`,`cg-pc-more`,`Вся страница: путь, должности, документы`);x.type=`button`,x.addEventListener(`click`,()=>{this.hide(),this.page(n.id)}),this.el.replaceChildren(c,p,x),this.el.setAttribute(`aria-label`,n.name)}dispose(){this.el.remove()}},wg=new Set([`napoleon`,`alexander-i`,`kutuzov`]);function Tg(e){let t=e.trim().split(/\s+/),n=t[t.length-1]??e;return t.length<2||/^[IVXLC]+$/.test(n)||/(?:ович|евич|ьич|ич|овна|евна|ична|инична)$/u.test(n)?e.trim():n}var Eg=class{root;ix;pick;marks=new Map;v=new q;toCam=new q;lines;card;scenes=null;day=0;size={w:0,h:0};constructor(e,t,n){this.root=e,this.ix=t,this.pick=n,this.lines=t.tracks.filter(e=>e.operational),this.card=new Cg(e,t,e=>this.pick({kind:`person`,id:e}),e=>{this.card.hide(),this.pick({kind:`scene`,id:e})},e=>this.pick({kind:`moment`,id:e})),eg(t.pkg.eraId).then(e=>{this.scenes=e}),addEventListener(`keydown`,this.onKey)}onKey=e=>{e.key===`Escape`&&this.card.hide()};mark(e,t,n,r,i,a){let o=this.marks.get(e);if(!o){let s=document.createElement(`button`);s.type=`button`,s.className=`cg-fig ${n}`;let c=document.createElement(`i`),l=document.createElement(`span`);l.textContent=r,a?s.insertAdjacentHTML(`afterbegin`,a):s.append(c),s.append(l),s.setAttribute(`aria-label`,r),s.addEventListener(`click`,n=>{n.stopPropagation();let r=this.marks.get(e);t.id&&(t.kind===`person`&&r?this.card.open===t.id?this.card.hide():this.card.show(t.id,this.day,r.x,r.y,this.size.w,this.size.h):this.pick(t))}),s.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.root.append(s);let u=s.getBoundingClientRect();o={key:e,pick:t,el:s,rank:i,w:u.width||80,h:u.height||20,shown:!1,x:0,y:0,scale:1},this.marks.set(e,o)}return o}update(e,t,n,r,i,a,o,c=1/0){let u=[];this.day=e.day,this.size={w:n,h:r},this.card.fill(e.day),o&&this.card.hide();let d=i<1600,f=i<700;if(!o){let t=1+.75*Math.min(1,Math.max(0,(4200-i)/3400));for(let n of this.ix.roster.values()){let r=he(n,Math.floor(e.day),l);if(!d&&!wg.has(n.id)&&!r)continue;let i=this.ix.personAt(n.id,e.day);if(!i&&!r)continue;let a=this.ix.pkg.factions.find(e=>e.id===n.side),o=this.mark(`p:${n.id}`,{kind:`person`,id:n.id},`cg-fig-person cg-fig-${a?.color??`parchment`}${r?` cg-fig-medal`:``}`,r?n.short:Tg(n.short),wg.has(n.id)?0:r?1:2,r?Sg(n,n.id):void 0);r&&(o.el.classList.toggle(`cg-fig-seat`,!i),o.scale!==t&&(o.scale=t,o.el.style.setProperty(`--m`,t.toFixed(2))));let s=i?i.at:n.realm.seat.coord;u.push({m:o,lat:s.lat,lng:s.lng})}if(d)for(let t of this.lines){let n=ke(t,e.day);if(!n||!t.unitId)continue;let r=t.keys[t.keys.length-1];if(r&&e.day>r.day+2)continue;let i=this.mark(`u:${t.id}`,{kind:`unit`,id:t.unitId},`cg-fig-unit cg-fig-${t.color}`,t.label,3);u.push({m:i,lat:n.at.lat,lng:n.at.lng})}let n=Math.floor(e.day+.5);for(let e of this.scenes?.scenes??[]){let t=Math.max(l(e.date),Math.floor(this.ix.dayOfT(0)+.5));if(n<t||n>t+1)continue;let r=this.mark(`s:${e.id}`,{kind:`scene`,id:e.id},`cg-fig-scene`,e.title,1);u.push({m:r,lat:e.place.lat,lng:e.place.lng,dy:24})}for(let e of this.ix.events){if(!e.place||e.kind!==`battle`&&e.kind!==`combat`&&e.kind!==`siege`)continue;let t=l(e.date.start),r=l(e.date.end??e.date.start);if(n<t||!f&&!(n<=r+2))continue;let i=this.mark(`e:${e.id}`,{kind:`event`,id:e.id},`cg-fig-event${n<=r?` cg-fig-live`:``}`,e.place.name.replace(/\s*\((?:ныне|сейчас)[^)]*(?:\)|$)/,``),n<=r?1:4);i.el.classList.toggle(`cg-fig-live`,n<=r),i.rank=n<=r?1:4,u.push({m:i,lat:e.place.coord.lat,lng:e.place.coord.lng})}}Hh.name=``,Hh.shown=!1,Hh.box=null,Hh.year=s(Math.floor(e.day+.5)).y;let p=``;if(!o&&e.titles>.3&&e.where?.name){let t=e.where.name.replace(/\s*\((?:ныне|сейчас)[^)]*(?:\)|$)/,``),n=u.find(e=>e.m.pick.kind===`event`&&e.m.el.textContent===t);if(n)n.m.rank=-1,p=n.m.key;else{let n=this.mark(`w:${t}`,{kind:`here`,id:t},`cg-fig-where`,t,-1);n.rank=-1,p=n.key,u.push({m:n,lat:e.where.coord.lat,lng:e.where.coord.lng})}Hh.name=t}for(let e of this.marks.values())e.el.classList.toggle(`cg-fig-here`,e.key===p);u.sort((e,t)=>e.m.rank-t.m.rank);let m=[],h=new Set;for(let{m:e,lat:i,lng:o,dy:s}of u){if(h.size>=c)break;if(c<1/0&&e.rank>0)continue;let l=M(i,o);if(this.v.set(l[0],l[1],l[2]).multiplyScalar(1.0015),this.toCam.copy(t.position).sub(this.v).normalize(),this.toCam.dot(this.v.clone().normalize())<.1)continue;let u=this.v.clone().project(t),d=(u.x+1)/2*n,f=(1-u.y)/2*r+(s??0);if(u.z>1||d<8||d>n-8||f<8||f>r-8)continue;let g=e.scale,_={x:d-6,y:f-e.h*g/2,w:e.w+10+(g-1)*26,h:e.h*g};e.key===p&&(Hh.box={x:_.x-6,y:_.y-6,w:_.w+12,h:_.h+12});let v=e=>_.x<e.x+e.w&&_.x+_.w>e.x&&_.y<e.y+e.h&&_.y+_.h>e.y;_.x<16||_.x+_.w>n-16||a.some(v)||m.some(v)||(m.push(_),h.add(e.key),e.x=d,e.y=f,e.key===p&&(Hh.shown=!0),e.el.style.transform=`translate3d(${d.toFixed(1)}px, ${f.toFixed(1)}px, 0)`)}for(let e of this.marks.values()){let t=h.has(e.key);t!==e.shown&&(e.shown=t,e.el.classList.toggle(`cg-fig-on`,t))}return m}measure(){for(let e of this.marks.values()){let t=e.el.getBoundingClientRect();t.width&&(e.w=t.width,e.h=t.height)}}dispose(){for(let e of this.marks.values())e.el.remove();this.marks.clear(),this.card.dispose(),removeEventListener(`keydown`,this.onKey)}},Dg=e=>23.44*Math.sin(2*Math.PI*(284+e)/365);function Og(e,t,n){return M(Dg(e),n-15*(t-12))}function kg(e,t,n,r){return Math.asin(O(te(M(n,r),Og(e,t,r)),-1,1))*E}function Ag(e,t){let n=O(-Math.tan(t*T)*Math.tan(Dg(e)*T),-1,1),r=Math.acos(n)*E/15;return{rise:12-r,set:12+r}}var jg=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,Mg=`
precision highp float;
uniform sampler2D map, shade;
uniform vec2 texel; 
uniform float spread; 
uniform vec4 rect; 
uniform vec4 mapRect, shadeWorld, shadeTex;
uniform vec2 shadeStep; 
varying vec2 vUv;
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float wm(vec3 c){ return smoothstep(.012, .075, c.b - max(c.r, c.g)); }
float th(vec3 q, vec3 avg){ return smoothstep(.03, .11, avg.r - q.r) * smoothstep(0.0, .05, (q.b - q.r) - (avg.b - avg.r)); }
void main(){
 vec2 mu = mix(mapRect.xy, mapRect.zw, vUv);
 vec3 c = texture2D(map, mu).rgb;
 vec2 su = mix(rect.xy, rect.zw, vUv);
 vec2 sk = (shadeTex.zw - shadeTex.xy) / (shadeWorld.zw - shadeWorld.xy);
 vec2 sp = shadeTex.xy + (su - shadeWorld.xy) * sk;
 float sr = 0.0;
 for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) sr += texture2D(shade, sp + vec2(float(i), float(j)) * shadeStep * 1.3 * sk).r;
 sr /= 9.0;
 float relief = 0.0;
 if (shadeStep.x < 1. / 9000.) {
 float soft = 0.0, m = 0.0, m2 = 0.0;
 vec2 st = shadeStep * sk;
 for (int k = 0; k < 4; k++) soft += .25 * texture2D(shade, sp + st * (k == 0 ? vec2(1.5, .5) : k == 1 ? vec2(-.5, 1.5) : k == 2 ? vec2(-1.5, -.5) : vec2(.5, -1.5))).r;
 for (int k = 0; k < 12; k++) {
 float a = 1.0472 * float(k) + (k < 6 ? 0.0 : .5236);
 float q = texture2D(shade, sp + st * vec2(cos(a), sin(a)) * (k < 6 ? 5.5 : 11.5)).r;
 m += q; m2 += q * q;
 }
 m /= 12.0; m2 /= 12.0;
 float dev = sqrt(max(m2 - m * m, 0.0));
 relief = clamp((mix(soft, sr, .25) - m) / (dev * .8 + .003), -2.2, 2.2) * smoothstep(.075, .02, dev)
 * clamp(.35 - .325 * log2(shadeStep.x * 16384.), .35, 1.);
 }
 float wa = 0.0;
 vec3 avg = vec3(0.0), near[25]; 
 for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
 vec3 q = texture2D(map, mu + vec2(float(i), float(j)) * texel * spread).rgb;
 near[(i + 2) * 5 + j + 2] = q; wa += wm(q); avg += q;
 }
 wa /= 25.0; avg /= 25.0;
 vec3 la = vec3(0.0); float ls = 0.0;
 for (int k = 0; k < 25; k++) {
 vec3 q = near[k];
 float w = step(avg.r - .03, q.r);
 la += q * w; ls += w;
 }
 float thread = th(c, avg);
 for (int k = 0; k < 4; k++) {
 vec2 d = k == 0 ? vec2(1., 0.) : k == 1 ? vec2(-1., 0.) : k == 2 ? vec2(0., 1.) : vec2(0., -1.);
 thread = max(thread, .85 * th(texture2D(map, mu + d * texel).rgb, avg) * step(.015, avg.r - c.r));
 }
 thread *= 1.0 - smoothstep(.22, .42, wa);
 c = mix(c, ls > .5 ? la / ls : avg, thread);
 float l = lum(c);
 float water = smoothstep(.34, .66, wa);
 vec3 land = mix(vec3(.034, .044, .060), vec3(.56, .52, .42), pow(l, 1.5));
 land += (c - l) * .34;
 land *= mix(.56, 1.28, smoothstep(.25, .95, sr)) * (1.0 + .13 * relief);
 vec3 sea = mix(vec3(.012, .022, .040), vec3(.03, .05, .085), sr);
 vec3 col = mix(land, sea, water);
 float coast = smoothstep(.36, .5, wa) * (1.0 - smoothstep(.5, .78, wa));
 col += vec3(.10, .14, .19) * coast;
 gl_FragColor = vec4(col, water);
}`,Ng=`
precision highp float;
void main(){ gl_FragColor = vec4(0.0); }`,Pg=`
varying vec2 vUv; varying vec3 vP;
void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,Fg=`
precision highp float;
uniform sampler2D baked, bakedHigh, fadeHigh, fineAtlas;
#define FINE_SLOTS 32
uniform vec4 fineRect[FINE_SLOTS]; 
uniform vec4 fineAt[FINE_SLOTS]; 
uniform float fineFade[FINE_SLOTS];
uniform vec4 fineEdge[FINE_SLOTS]; 
uniform float fineOn, highOn;
uniform vec3 sun, camP, haze, tint;
uniform float snowLine, saturation, exposure;
varying vec2 vUv; varying vec3 vP;
${qe}
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float seaHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float seaNoise(vec3 x) {
 vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
 return mix(mix(mix(seaHash(i), seaHash(i + vec3(1., 0., 0.)), f.x), mix(seaHash(i + vec3(0., 1., 0.)), seaHash(i + vec3(1., 1., 0.)), f.x), f.y),
 mix(mix(seaHash(i + vec3(0., 0., 1.)), seaHash(i + vec3(1., 0., 1.)), f.x), mix(seaHash(i + vec3(0., 1., 1.)), seaHash(i + vec3(1., 1., 1.)), f.x), f.y), f.z);
}
void main(){
 vec3 n = normalize(vP);
 vec4 b = texture2D(baked, vUv);
 b = mix(b, texture2D(bakedHigh, vUv), highOn * texture2D(fadeHigh, vUv).r);
 if (fineOn > .5) for (int i = 0; i < FINE_SLOTS; i++) {
 float f = fineFade[i];
 if (f <= 0.) continue;
 vec4 r = fineRect[i];
 vec2 p = (vUv - r.xy) / (r.zw - r.xy);
 if (p.x < -.001 || p.x > 1.001 || p.y < -.001 || p.y > 1.001) continue;
 vec4 a = fineAt[i];
 vec2 q = a.xy + clamp(p, vec2(.5 / 512.), vec2(1. - .5 / 512.)) * a.zw;
 vec4 eg = fineEdge[i];
 float e = mix(1., smoothstep(0., .08, p.x), eg.x) * mix(1., smoothstep(0., .08, p.y), eg.y)
 * mix(1., smoothstep(1., .92, p.x), eg.z) * mix(1., smoothstep(1., .92, p.y), eg.w);
 b = mix(b, texture2D(fineAtlas, q), f * e);
 }
 float water = b.a;
 float l = lum(b.rgb);
 vec3 land = mix(vec3(l), b.rgb, saturation) * mix(vec3(1.0), tint / vec3(.56, .52, .42), .5);
 float snow = 0.;
 if (snowLine < 86.) {
 float broad = seaNoise(n * 70.), near = seaNoise(n * 260.);
 snow = ${Be} * snowCover(vUv.y * 180. - 90., vUv.x * 360. - 180., snowLine, (broad - .5) * 4. + (near - .5) * 2.6, (l - .2) * 60.);
 vec3 snowc = mix(vec3(.2, .25, .335), vec3(.8, .86, .94), smoothstep(.03, .42, l)) * (.8 + .2 * broad + .2 * near);
 land = mix(land, snowc, snow);
 }
 vec3 col = mix(land, b.rgb, water);
 float nd = dot(n, sun);
 float day = smoothstep(-.22, .42, nd);
 vec3 warm = mix(vec3(1., .66, .42), vec3(1., .96, .9), smoothstep(-.05, .55, nd));
 col = col * (.3 + 1.1 * day * warm) + col * vec3(.08, .11, .19) * (1. - day);
 vec3 v = normalize(camP - vP);
 if (water > .01) {
 float broad = seaNoise(n * 23.), swell = .6 * seaNoise(n * 140.) + .4 * seaNoise(n * 420.);
 float nh = max(dot(n, normalize(v + sun)), 0.), up = smoothstep(-.03, .3, nd);
 float sheen = .1 * pow(nh, 22.) + .26 * pow(nh, 130.) * (.5 + swell) + .3 * pow(nh, 900.) * (.4 + 1.2 * swell);
 vec3 sea = vec3(.016, .037, .062) * (.4 + .95 * day) * (.72 + .56 * broad);
 sea += mix(vec3(1., .66, .4), vec3(1., .93, .82), smoothstep(.0, .5, nd)) * sheen * up;
 col += sea * water * (1. - snow * .5);
 }
 float fr = pow(1. - max(dot(n, v), 0.), 3.6);
 vec3 hz = haze * (.25 + .85 * smoothstep(-.35, .5, nd));
 col = mix(col, hz, clamp(fr * .95, 0., .82));
 gl_FragColor = vec4(col * exposure, 1.0);
}`,Ig=`
varying vec3 vP;
void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,Lg=`
precision highp float;
uniform vec3 sun, camP, rim;
uniform float shell;
varying vec3 vP;
void main(){
 vec3 n = normalize(vP);
 vec3 v = normalize(vP - camP);
 float d = length(cross(camP, v));
 float a = pow(clamp((shell - d) / (shell - 1.0), 0., 1.), 2.3);
 float s = smoothstep(-.5, .6, dot(n, sun));
 vec3 c = mix(vec3(.1, .17, .3), rim * .9, s);
 gl_FragColor = vec4(c * a * (.2 + .82 * s), 1.0);
}`,Rg=`
attribute vec3 side;
attribute float halfW, along, edge;
uniform float uScale, uWiden, uPad, uRadius;
varying float vAlong, vEdge, vHalf;
void main(){
 float w = halfW * uScale * uWiden + uPad;
 vec3 p = normalize(position + side * edge * w) * uRadius;
 vAlong = along; vEdge = edge; vHalf = w * 6371.0;
 gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,zg=`
precision highp float;
uniform vec3 uColor;
uniform float uProgress, uOpacity, uSoft, uDash, uLengthKm, uHead;
varying float vAlong, vEdge, vHalf;
void main(){
 if (vAlong > uProgress) discard;
 float behind = (uProgress - vAlong) * uLengthKm;
 float cap = max(0.0, 1.0 - min(behind, vAlong * uLengthKm) / max(vHalf, 1e-3));
 float rad = cap > 0.0 ? sqrt(cap * cap + vEdge * vEdge) : abs(vEdge);
 if (rad > 1.0) discard;
 float e = 1.0 - smoothstep(uSoft, 1.0, rad);
 float rel = vAlong / max(uProgress, 1e-4);
 float lit = mix(.42, 1.0, pow(rel, 1.6));
 float head = exp(-behind / (vHalf * 2.4 + 3.0)) * uHead;
 float dash = 1.0;
 if (uDash > 0.0) { float d = fract(vAlong * uLengthKm / uDash); dash = smoothstep(0.0, .07, d) * (1.0 - smoothstep(.58, .66, d)); }
 float rimLine = smoothstep(.55, .9, rad) * (1.0 - smoothstep(.9, 1.0, rad));
 vec3 c = uColor * lit * 1.12 + uColor * rimLine * .55 + vec3(1., .9, .75) * head * .9;
 gl_FragColor = vec4(c, e * uOpacity * mix(.62, .96, lit) * dash);
}`,Bg=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,Vg=`
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main(){
 float r = length(vUv);
 if (r > 1.0) discard;
 float a = exp(-r * r * 3.4) * (1.0 - smoothstep(.8, 1.0, r));
 gl_FragColor = vec4(mix(uColor, vec3(1., .9, .75), a * a * .55), a * uOpacity);
}`,Hg=1.028,Ug=class{group=new Da;halo;stars;starDot;constructor(){this.halo=new Es(new du(Hg,128,64),new wu({vertexShader:Ig,fragmentShader:Lg,side:1,transparent:!0,depthWrite:!1,blending:2,uniforms:{sun:{value:new q(1,0,0)},camP:{value:new q},rim:{value:new q(1,.8,.55)},shell:{value:Hg}}}));let e=20261130,t=()=>(e=e*16807%2147483647)/2147483647,n=2200,r=new Float32Array(n*3);for(let e=0;e<n;e++){let n=t()*2-1,i=t()*Math.PI*2,a=Math.sqrt(1-n*n);r.set([a*Math.cos(i)*90,n*90,a*Math.sin(i)*90],e*3)}let i=new Io;i.setAttribute(`position`,new So(r,3));let a=document.createElement(`canvas`);a.width=a.height=32;let o=a.getContext(`2d`),s=o.createRadialGradient(16,16,0,16,16,16);s.addColorStop(0,`rgba(255,255,255,1)`),s.addColorStop(.35,`rgba(255,255,255,.7)`),s.addColorStop(1,`rgba(255,255,255,0)`),o.fillStyle=s,o.fillRect(0,0,32,32),this.starDot=new Mc(a),this.stars=new kc(i,new wc({color:13620966,map:this.starDot,size:2.4,sizeAttenuation:!1,transparent:!0,opacity:.62,depthWrite:!1})),this.group.add(this.stars,this.halo)}get uniforms(){return this.halo.material.uniforms}dispose(){this.halo.geometry.dispose(),this.halo.material.dispose(),this.stars.geometry.dispose(),this.stars.material.dispose(),this.starDot.dispose()}},Wg={cols:8,rows:4,px:512},Gg=16,Kg=.45,qg={high:2e4},Jg={px:512,levels:[2,3,4,5,6],slots:{cols:8,rows:4},lightSlots:{cols:4,rows:2}},Yg=e=>(e===1?45:45/2**e)/Jg.px*111.32;function Xg(e){for(let t of[1,...Jg.levels])if(Yg(t)<=e*1.5)return t;return Jg.levels[Jg.levels.length-1]}function Zg(e,t,n){let r=45/2**e,i=Math.round(360/r),a=Math.round(180/r);return{c:Math.min(i-1,Math.max(0,Math.floor((n+180)/r))),r:Math.min(a-1,Math.max(0,Math.floor((90-t)/r)))}}var Qg=typeof createImageBitmap==`function`;function $g(e){let t=e=>(e.colorSpace=Rr,e.anisotropy=4,e),n=()=>new rd().loadAsync(e).then(t);return Qg?Kh(e).then(t=>{if(!t.ok)throw Error(`${t.status} ${e}`);return t.blob()}).then(e=>createImageBitmap(e,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}).then(e=>{let n=new qi(e);return n.flipY=!1,n.needsUpdate=!0,t(n)},()=>(Qg=!1,n()))):n()}function e_(e){e.dispose();let t=e.image;t&&typeof t.close==`function`&&t.close()}var t_=class{mesh;material;bakeMat;clearMat;quad;quadScene=new La;targets=[];renderer=null;base=``;high=null;fine=null;fineGrid=Jg.slots;slots=[];fineList=null;fineAsked=!1;looks=0;listLater=new qh;open(e){return!e.failed||!!e.later?.ready(performance.now())}fadeHigh=new ks(new Uint8Array(Wg.cols*Wg.rows*4),Wg.cols,Wg.rows);buffer=new K;tiles=new Map;last=0;changed=!1;v=new q;d=new q;constructor(){let e=new ks(new Uint8Array(4),1,1);e.needsUpdate=!0;for(let e of[this.fadeHigh])e.magFilter=yn,e.minFilter=yn,e.needsUpdate=!0;this.material=new wu({vertexShader:Pg,fragmentShader:Fg,uniforms:{baked:{value:null},bakedHigh:{value:e},fadeHigh:{value:this.fadeHigh},highOn:{value:0},fineAtlas:{value:e},fineOn:{value:0},fineRect:{value:Array.from({length:32},()=>new Ji(0,0,0,0))},fineAt:{value:Array.from({length:32},()=>new Ji(0,0,0,0))},fineFade:{value:Array(32).fill(0)},fineEdge:{value:Array.from({length:32},()=>new Ji(0,0,0,0))},sun:{value:new q(1,0,0)},camP:{value:new q},haze:{value:new q(.7,.6,.5)},tint:{value:new q(.56,.52,.42)},snowLine:{value:90},saturation:{value:1},exposure:{value:1}}}),this.mesh=new Es(new du(1,256,128),this.material);let t=()=>({value:new Ji(0,0,1,1)});this.bakeMat=new wu({vertexShader:jg,fragmentShader:Mg,depthTest:!1,depthWrite:!1,uniforms:{map:{value:null},shade:{value:null},texel:{value:new K},spread:{value:2.2},rect:t(),mapRect:t(),shadeWorld:t(),shadeTex:t(),shadeStep:{value:new K(1/4096,1/2048)}}}),this.clearMat=new wu({vertexShader:jg,fragmentShader:Ng,depthTest:!1,depthWrite:!1}),this.quad=new Es(new su(2,2),this.bakeMat),this.quad.frustumCulled=!1,this.quadScene.add(this.quad)}get uniforms(){return this.material.uniforms}get pending(){for(let e of this.tiles.values())if(e.want&&!e.baked&&!e.failed&&(e.level===1?e.px.w>0:e.slot!==void 0))return!0;return!!this.fine&&this.fineAsked&&!this.fineList}get fading(){for(let e of this.tiles.values())if(e.level===1){if(e.px.w&&(e.fade!==(e.want&&e.baked?1:0)||e.fade===0&&e.baked&&!e.want))return!0}else if(e.slot!==void 0&&e.fade!==(e.want&&e.baked?1:0))return!0;return!1}get refining(){return this.changed||this.fading}async build(e,t,n,r,i){this.renderer=e,this.base=t;let a=await $g(`${t}globe/0.jpg`);i(.7);let o=this.target(2048,1024,!0);this.bake(o,{x:0,y:0,w:2048,h:1024},a,a,[0,1/3,1,1],[0,0,1,1],[0,0,1,1],[0,0,.5,1/3],[1/2048,1/1536],1.1),e_(a),this.material.uniforms.baked.value=o.texture;let s=e.capabilities.maxTextureSize;if(!r&&s>=4096){this.high=this.target(4096,2048,!0),this.material.uniforms.bakedHigh.value=this.high.texture,this.material.uniforms.highOn.value=1;for(let e=0;e<Wg.cols;e++)for(let t=0;t<Wg.rows;t++)this.tiles.set(`1:${e}_${t}`,{key:`1:${e}_${t}`,level:1,c:e,r:t,world:[e/8,1-(t+1)/4,(e+1)/8,1-t/4],px:{x:e*Wg.px,y:(Wg.rows-1-t)*Wg.px,w:Wg.px,h:Wg.px},src:null,reading:!1,failed:!1,baked:!1,want:!1,fade:0})}s>=2048&&(this.fineGrid=!r&&s>=4096?Jg.slots:Jg.lightSlots,this.fine=this.target(this.fineGrid.cols*Jg.px,this.fineGrid.rows*Jg.px,!1,!1),this.slots=Array(this.fineGrid.cols*this.fineGrid.rows).fill(null),this.material.uniforms.fineAtlas.value=this.fine.texture,this.material.uniforms.fineOn.value=1),this.last=performance.now()/1e3,i(1)}update(e,t){let n=performance.now()/1e3,r=Math.min(.1,Math.max(0,n-this.last));if(this.last=n,this.changed=!1,!this.tiles.size&&!this.fine)return;let{seen:i,fine:a}=this.inView(e,t),o=!1,s=!1;for(let e of this.tiles.values()){if(e.level!==1||e.px.w===0)continue;e.want=i.has(e.key)&&t<qg.high,e.want&&!e.baked&&this.open(e)&&this.read(e);let n=e.want&&e.baked?1:0;e.fade===n?n===0&&e.baked&&!e.want&&this.clear(e):(e.fade=n>e.fade?Math.min(n,e.fade+r/Kg):Math.max(n,e.fade-r/Kg),o=!0)}this.fine&&(s=this.updateFine(a,r)),o&&this.writeFades(),s&&this.writeSlots()}updateFine(e,t){let n=!1;for(let t of this.tiles.values())t.level>=2&&(t.want=e.has(t.key),t.weight=e.get(t.key)??0);for(let[t,n]of e){if(this.tiles.has(t))continue;let[e,r]=t.split(`:`),[i,a]=r.split(`_`).map(Number),o=Number(e),s=45/2**o,c=i*s/360,l=(i+1)*s/360,u=1-a*s/180,d=1-(a+1)*s/180;this.tiles.set(t,{key:t,level:o,c:i,r:a,world:[c,d,l,u],px:{x:0,y:0,w:Jg.px,h:Jg.px},src:null,reading:!1,failed:!1,baked:!1,want:!0,fade:0,weight:n})}let r=[...this.tiles.values()].filter(e=>e.level>=2&&e.want&&this.open(e)).sort((e,t)=>(t.weight??0)-(e.weight??0)||e.level-t.level);for(let e of r.slice(0,this.slots.length)){if(e.slot!==void 0)continue;let t=this.slots.findIndex(e=>e===null);if(t<0&&(t=this.slots.findIndex(e=>!!e&&!e.want&&e.fade===0)),t<0)break;let r=this.slots[t];r&&(r.slot=void 0,r.baked=!1,this.drop(r)),this.slots[t]=e,e.slot=t;let i=t%this.fineGrid.cols,a=Math.floor(t/this.fineGrid.cols);e.px={x:i*Jg.px,y:a*Jg.px,w:Jg.px,h:Jg.px},n=!0}for(let e of this.slots){if(!e)continue;e.want&&!e.baked&&this.open(e)&&this.read(e);let r=e.want&&e.baked?1:0;e.fade!==r&&(e.fade=r>e.fade?Math.min(r,e.fade+t/Kg):Math.max(r,e.fade-t/Kg),n=!0)}for(let e of[...this.tiles.values()])e.level>=2&&!e.want&&e.slot===void 0&&!e.reading&&(this.drop(e),this.tiles.delete(e.key));return n}drop(e){e.src&&e_(e.src),e.src=null}writeSlots(){let e=this.material.uniforms,t=e.fineRect.value,n=e.fineAt.value,r=e.fineFade.value,i=e.fineEdge.value,a=this.slots.filter(e=>!!e&&e.baked).sort((e,t)=>e.level-t.level||e.r-t.r||e.c-t.c),o=this.fineGrid.cols*Jg.px,s=this.fineGrid.rows*Jg.px,c=new Set(a.filter(e=>e.fade>0).map(e=>e.key)),l=(e,t,n)=>{let r=Math.round(360/(45/2**e.level));return+!c.has(`${e.level}:${(e.c+t+r)%r}_${e.r+n}`)};for(let e=0;e<32;e++){let c=a[e];c?(t[e].set(...c.world),n[e].set(c.px.x/o,c.px.y/s,Jg.px/o,Jg.px/s),i[e].set(l(c,-1,0),l(c,0,1),l(c,1,0),l(c,0,-1)),r[e]=c.fade):r[e]=0}this.changed=!0}inView(e,t){let n=new Set,r=new Map,i=e.position,a=this.renderer?this.renderer.getDrawingBufferSize(this.buffer).y:1080,o=2*Math.tan(e.fov*Math.PI/360)/Math.max(1,a)/e.zoom,s=this.fineList;this.fine&&!this.fineAsked&&t<9e3&&++this.looks>3&&this.listLater.ready(performance.now())&&this.askList();for(let t=0;t<=16;t++)for(let a=0;a<=10;a++){this.v.set(2*t/16-1,2*a/10-1,.5).unproject(e),this.d.copy(this.v).sub(i).normalize();let c=i.dot(this.d),l=c*c-(i.lengthSq()-1);if(l<0)continue;let u=-c-Math.sqrt(l);if(u<=0)continue;this.v.copy(i).addScaledVector(this.d,u);let d=N([this.v.x,this.v.y,this.v.z]),f=Math.min(Wg.cols-1,Math.max(0,Math.floor((d.lng+180)/45))),p=Math.min(Wg.rows-1,Math.max(0,Math.floor((90-d.lat)/45)));if(n.add(`1:${f}_${p}`),!s)continue;let m=Math.max(.2,-this.d.dot(this.v)),h=u*6371*o/Math.sqrt(m);for(let e=Xg(h);e>=2;e--){let{c:n,r:i}=Zg(e,d.lat,d.lng),o=`${e}:${n}_${i}`;if(!s.has(o))continue;let c=1+2*(1-Math.hypot(2*t/16-1,2*a/10-1)/Math.SQRT2);r.set(o,(r.get(o)??0)+c);break}}for(let t of this.tiles.values()){if(t.level!==1||t.px.w===0||n.has(t.key))continue;let[r,a,o,s]=t.world;for(let c=0;c<=4&&!n.has(t.key);c++)for(let l=0;l<=4;l++){let u=M((a+(s-a)*l/4)*180-90,(r+(o-r)*c/4)*360-180);if(this.v.set(u[0],u[1],u[2]),!(this.v.dot(i)<=1)&&(this.v.project(e),Math.abs(this.v.x)<=1.02&&Math.abs(this.v.y)<=1.02&&this.v.z<1)){n.add(t.key);break}}}return{seen:n,fine:r}}askList(){this.fineAsked=!0,Kh(`${this.base}globe/fine.json`).then(e=>e.ok?e.json():null).then(e=>{let t=new Set;for(let[n,r]of Object.entries(e?.tiles??{}))for(let e of r)t.add(`${n}:${e}`);this.fineList=t,this.changed=!0},()=>{this.fineAsked=!1,this.listLater.failed(performance.now())})}read(e){if(e.src){this.tryBake(e);return}if(e.reading||!this.open(e))return;e.failed=!1,e.reading=!0;let t=e.level===1?`${this.base}globe/1/${e.c}_${e.r}.jpg`:`${this.base}globe/fine/${e.level}/${e.c}_${e.r}.jpg`;Promise.resolve().then(()=>$g(t)).then(t=>{e.reading=!1,e.level>=2&&!this.tiles.has(e.key)?e_(t):(e.src=t,e.want&&!e.baked&&this.tryBake(e),e.baked||this.release(e),this.changed=!0,e.later?.done())},t=>{e.reading=!1,e.failed=!0,(e.later??=new qh).failed(performance.now()),e.later.tries===1&&console.warn(`Плитка рельефа ${e.key} не загрузилась, пробую ещё раз.`,t)})}tryBake(e){let t=e.level===1?this.high:this.fine;if(!this.renderer||!t||!e.src||e.baked||e.px.w===0||e.level>=2&&e.slot===void 0)return;let n=e.level===1?4096:360/(45/2**e.level)*Jg.px,r=n/2,i=e=>[e[0]-Gg/n,e[1]-Gg/r,e[2]+Gg/n,e[3]+Gg/r],a=Jg.px+32,o=2*a,s=Gg/a,c=Gg/o,l=e.level===1?[1/4096,1/2048]:[1/n,1/r];this.bake(t,e.px,e.src,e.src,[s,.5+c,1-s,1-c],e.world,i(e.world),[0,0,1,.5],[1/a,1/o],2.2,l),e.baked=!0,this.release(e),this.changed=!0,e.level>=2&&this.writeSlots()}release(e){e.src&&=(e_(e.src),null)}clear(e){this.high&&this.draw(this.high,e.px,this.clearMat),e.baked=!1,this.changed=!0}writeFades(){let e=this.fadeHigh,t=e.image.data;for(let n of this.tiles.values()){if(n.level!==1||n.px.w===0)continue;let r=((Wg.rows-1-n.r)*e.image.width+n.c)*4;t[r]=t[r+1]=t[r+2]=t[r+3]=Math.round(n.fade*255)}e.needsUpdate=!0}target(e,t,n,r=!0){let i=new Xi(e,t,{minFilter:r?wn:Sn,magFilter:Sn,generateMipmaps:r,depthBuffer:!1,wrapS:n?gn:_n,wrapT:_n});return i.texture.anisotropy=Math.min(8,this.renderer?.capabilities.getMaxAnisotropy()??1),this.targets.push(i),i}bake(e,t,n,r,i,a,o,s,c,l=2.2,u=[1/4096,1/2048]){let d=this.bakeMat.uniforms;d.shadeStep.value.set(u[0],u[1]),d.map.value=n,d.shade.value=r,d.texel.value.set(c[0],c[1]),d.spread.value=l,d.mapRect.value.set(...i),d.rect.value.set(...a),d.shadeWorld.value.set(...o),d.shadeTex.value.set(...s),this.draw(e,t,this.bakeMat),d.map.value=null,d.shade.value=null}draw(e,t,n){let r=this.renderer;this.quad.material=n,e.viewport.set(t.x,t.y,t.w,t.h),e.scissor.set(t.x,t.y,t.w,t.h),e.scissorTest=!0;let i=r.getRenderTarget(),a=r.autoClear;r.autoClear=!1,r.setRenderTarget(e),r.render(this.quadScene,new pd),r.setRenderTarget(i),r.autoClear=a,e.scissorTest=!1,e.viewport.set(0,0,e.width,e.height),e.scissor.set(0,0,e.width,e.height)}dispose(){for(let e of this.targets)e.dispose();this.targets=[];for(let e of this.tiles.values())e.src?.dispose();this.tiles.clear(),this.fadeHigh.dispose(),this.slots=[],this.bakeMat.dispose(),this.clearMat.dispose(),this.quad.geometry.dispose(),this.mesh.geometry.dispose(),this.material.dispose()}},n_=class{sprite;texture;constructor(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`),n=t.createRadialGradient(64,64,0,64,64,64);n.addColorStop(0,`rgba(255,156,84,.62)`),n.addColorStop(.22,`rgba(226,96,52,.34)`),n.addColorStop(.55,`rgba(200,62,43,.12)`),n.addColorStop(1,`rgba(200,62,43,0)`),t.fillStyle=n,t.fillRect(0,0,128,128),this.texture=new Mc(e),this.sprite=new ss(new qo({map:this.texture,blending:2,transparent:!0,depthWrite:!1,depthTest:!1,opacity:0})),this.sprite.renderOrder=2,this.sprite.visible=!1}update(e,t){let{lat:n,lng:r}=e.where.coord,i=1-A(-8,6,kg(e.sun.dayOfYear,e.sun.hour,n,r)),a=e.air.embers*e.titles*i;if(this.sprite.visible=a>.01,!this.sprite.visible)return;let o=M(n,r);this.sprite.position.set(o[0]*1.003,o[1]*1.003,o[2]*1.003);let s=t/6371*.26;this.sprite.scale.set(s,s,1),this.sprite.material.opacity=Math.min(1,a)}dispose(){this.texture.dispose(),this.sprite.material.dispose()}},r_=new Y(8826578),i_=new Y(11126498);function a_(e){if(e.length<3)return e;let t=[e[0]];for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];t.push([r[0]*.75+i[0]*.25,r[1]*.75+i[1]*.25],[r[0]*.25+i[0]*.75,r[1]*.25+i[1]*.75])}return t.push(e[e.length-1]),t}var o_=class{group=new Da;major;minor;constructor(e,t){let n=[],r=[],i=1.0006;for(let a of e.rivers){let o=a.c,s=o[0]*e.unit,c=o[1]*e.unit,l=t!==null&&s>t.west-12&&s<t.east+12&&c>t.south-8&&c<t.north+8;if(a.r>5&&!l)continue;let u=a.r<=5?n:r,d=[[s,c]];for(let t=2;t<o.length;t+=2)s+=o[t]*e.unit,c+=o[t+1]*e.unit,d.push([s,c]);let f=a_(a_(d)),p=M(f[0][1],f[0][0]);for(let e=1;e<f.length;e++){let t=M(f[e][1],f[e][0]);u.push(p[0]*i,p[1]*i,p[2]*i,t[0]*i,t[1]*i,t[2]*i),p=t}}let a=e=>{let t=new _h;t.setPositions(e.length?e:[0,0,0,0,0,0]);let n=new Ih(t,new mh({color:r_.getHex(),linewidth:1,transparent:!0,opacity:.6,depthWrite:!1}));return n.frustumCulled=!1,n};this.major=a(n),this.minor=a(r),this.group.add(this.minor,this.major)}update(e,t){let n=this.major.material,r=this.minor.material;n.linewidth=1.1,r.linewidth=.8;let i=1-A(600,4e3,e);n.opacity=.34+.22*i+.12*t,r.opacity=(.26+.2*i+.1*t)*(1-A(1300,2700,e)),this.minor.visible=r.opacity>.02,n.color.copy(r_).lerp(i_,O(t)),r.color.copy(n.color)}dispose(){for(let e of[this.major,this.minor])e.geometry.dispose(),e.material.dispose()}},s_=class{root;pick;pins=[];p=new q;toCam=new q;key=``;constructor(e,t){this.root=e,this.pick=t}set(e,t){let n=e.map(e=>`${e.id}:${e.badge??e.count}:${e.lat.toFixed(3)}:${e.lng.toFixed(3)}`).join(`|`);if(n!==this.key){this.key=n;for(let e of this.pins)e.el.remove();this.pins=e.map(e=>{let t=document.createElement(`button`);t.type=`button`,t.className=e.kind===`time`?`cg-pin cg-pin-time`:`cg-pin`,t.setAttribute(`aria-label`,e.kind===`time`?`Машина времени: ${e.name}, ${e.badge}`:`${e.name}: в это же время, записей — ${e.count}`);let n=document.createElement(`span`);n.textContent=e.name;let r=document.createElement(`b`);r.textContent=e.badge??String(e.count),t.append(document.createElement(`i`),n,r),t.addEventListener(`click`,t=>{t.stopPropagation(),this.pick(e.id)}),t.addEventListener(`pointerdown`,e=>e.stopPropagation());let i=M(e.lat,e.lng);return{spec:e,el:t,v:new q(i[0],i[1],i[2]).multiplyScalar(1.002),w:0,h:0,shown:!1,lift:-1}}),this.root.append(...this.pins.map(e=>e.el));for(let e of this.pins){let t=e.el.getBoundingClientRect();e.w=t.width,e.h=t.height}}for(let e of this.pins)e.el.classList.toggle(`cg-pin-active`,e.spec.id===t)}update(e,t,n,r,i){let a=[],o=Hh.box,s=Hh.year,c=e=>e.spec.kind===`time`&&Number.isFinite(s)&&Math.abs(Number.parseInt(e.spec.badge??``,10)-s)>5,l=e=>e.spec.kind===`time`?c(e)?2:0:1,u=[...this.pins].sort((e,t)=>l(e)-l(t));for(let s of u){let l=c(s);s.el.classList.toggle(`cg-pin-quiet`,l),this.toCam.copy(e.position).sub(s.v).normalize();let u=r>.02&&this.toCam.dot(this.p.copy(s.v).normalize())>.12,d=0,f=0;if(u&&=(this.p.copy(s.v).project(e),d=(this.p.x+1)/2*t,f=(1-this.p.y)/2*n,this.p.z<1&&d>8&&d<t-8&&f>8&&f<n-8),u){let e=s.w/2,n=Math.min(t-4-e,Math.max(4+e,d)),r={x:n-e,y:f-s.h-14,w:s.w,h:s.h+6},c=e=>r.x<e.x+e.w&&r.x+r.w>e.x&&r.y<e.y+e.h&&r.y+r.h>e.y,p=0,m=l?0:2,h=()=>a.some(c)||!!o&&c(o);for(;p<m&&h();)p++,r.y-=s.h+5;h()||i.some(c)?u=!1:(a.push(r),s.el.style.transform=`translate3d(${n.toFixed(1)}px, ${f.toFixed(1)}px, 0)`,s.el.style.setProperty(`--staff`,`${(e+d-n).toFixed(1)}px`),p!==s.lift&&(s.lift=p,s.el.style.setProperty(`--lift`,`${(p*(s.h+5)).toFixed(0)}px`),s.el.style.zIndex=String(3-p)))}s.el.style.opacity=u?r.toFixed(3):`0`,u!==s.shown&&(s.shown=u,s.el.classList.toggle(`cg-pin-on`,u))}return a}measure(){for(let e of this.pins){let t=e.el.getBoundingClientRect();t.width&&(e.w=t.width,e.h=t.height)}}dispose(){for(let e of this.pins)e.el.remove();this.pins=[]}},c_=1/Rh;function l_(e){return e>0?k(1,.28,A(2,30,e))*k(1,.36,A(60,400,e)):1}var u_=new Y(16773328),d_=class{group=new Da;lines=[];tmp=new Y;columns;constructor(e){for(let t of e.tracks)this.lines.push(this.build(t,e.tracks));this.columns=e.tracks.some(e=>e.operational)}build(e,t){let n=e.points.length,r=new Float32Array(n*6),i=new Float32Array(n*6),a=new Float32Array(n*2),o=new Float32Array(n*2),s=new Float32Array(n*2),c=[],l=je(e.style);for(let t=0;t<n;t++){let u=e.points[t],d=e.points[Math.max(0,t-1)],f=e.points[Math.min(n-1,t+1)],p=ne(P(u,ne([f[0]-d[0],f[1]-d[1],f[2]-d[2]]))),m=(e.widthKm?e.widthKm[t]:l)/2*c_;for(let n=0;n<2;n++)r.set(u,(t*2+n)*3),i.set(p,(t*2+n)*3),a[t*2+n]=m,o[t*2+n]=e.along[t],s[t*2+n]=n?-1:1;if(t<n-1){let e=t*2;c.push(e,e+1,e+2,e+1,e+3,e+2)}}let u=new Io;u.setAttribute(`position`,new So(r,3)),u.setAttribute(`side`,new So(i,3)),u.setAttribute(`halfW`,new So(a,1)),u.setAttribute(`along`,new So(o,1)),u.setAttribute(`edge`,new So(s,1)),u.setIndex(c);let d=new Y(Lh[e.color]),f=!e.strength&&(e.style===`retreat-dashed`||e.style===`flank-maneuver`||e.style===`partisan-raid`||e.style===`character-path`),p=t=>new wu({vertexShader:Rg,fragmentShader:zg,transparent:!0,depthWrite:!1,side:2,blending:t?2:1,uniforms:{uColor:{value:d.clone()},uProgress:{value:0},uScale:{value:1},uLengthKm:{value:e.lengthKm},uOpacity:{value:t?.14:.95},uSoft:{value:t?0:e.strength?.62:.5},uHead:{value:+!t},uDash:{value:!t&&f?34:0},uWiden:{value:t?2.7:1},uPad:{value:t?13*c_:0},uRadius:{value:t?1.0012:e.strength?1.0016:1.002}}}),m=new Es(u,p(!1)),h=new Es(u,p(!0));m.frustumCulled=h.frustumCulled=!1,h.renderOrder=1,m.renderOrder=e.strength?3:4;let g=new Io;g.setAttribute(`position`,new So(new Float32Array(9),3));let _=new Es(g,new ms({color:d.clone().lerp(u_,.28),transparent:!0,opacity:.96,side:2,depthWrite:!1}));_.frustumCulled=!1,_.renderOrder=6,this.group.add(h,m,_);let v=null;if(e.strength){let e=new Io;e.setAttribute(`position`,new So(new Float32Array(12),3)),e.setAttribute(`uv`,new So(new Float32Array([-1,-1,1,-1,1,1,-1,1]),2)),e.setIndex([0,1,2,0,2,3]),v=new Es(e,new wu({vertexShader:Bg,fragmentShader:Vg,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uColor:{value:d.clone()},uOpacity:{value:.8}}})),v.frustumCulled=!1,v.renderOrder=5,this.group.add(v)}let y=e.points[n-1],b=e.keys.length?e.keys[e.keys.length-1].day:1/0,x=!t.some(t=>t!==e&&t.faction===e.faction&&t.keys.length>0&&t.keys[0].day>=b-1e-6&&re(y,t.points[0])*6371<60);return{track:e,body:m,glow:h,head:_,ember:v,color:d,cools:e.faction?.frostColor&&e.style===`retreat-dashed`?new Y(Lh[e.faction.frostColor]):null,terminal:x,dashKm:f?46:0}}update(e,t){let n=O(t/1500,.006,1.4),r=1-.95*A(700,120,t),i=O(t/1500,4e-4,1.4)*r,a=t/6371*91e-5*.8,o=O((1800-t)/900);this.lines.forEach((t,s)=>{let c=e.lines[s]?.progress??-1,l=t.track.operational,u=c>=.9995&&!t.terminal,d=l?u?0:o:this.columns?1-.6*o:1,f=c>=0&&d>.02;t.body.visible=f,t.glow.visible=f&&!l;let p=t.track.keys[t.track.keys.length-1],m=l_(p&&c>=.9995?e.day-p.day:0),h=f&&(c<.9995||t.terminal);if(t.head.visible=h&&!t.track.strength&&c*t.track.lengthKm>10,t.ember&&(t.ember.visible=h),!f)return;let g=t.cools?this.tmp.copy(t.color).lerp(t.cools,O(e.air.snow*1.05)):t.color;for(let e of[t.body,t.glow]){let t=e.material.uniforms;t.uProgress.value=c,t.uScale.value=i,t.uColor.value.copy(g)}t.dashKm&&(t.body.material.uniforms.uDash.value=t.dashKm*n),t.body.material.uniforms.uPad.value=r<.999?a:0,t.glow.material.uniforms.uPad.value=16*c_*i;let _=c>=.9995&&!t.terminal;t.body.material.uniforms.uOpacity.value=(_?.5:.95)*d*m,t.glow.material.uniforms.uOpacity.value=(_?.05:.14)*d*m,t.head.material.opacity=.96*m,t.ember&&(t.ember.material.uniforms.uOpacity.value=.8*m),t.head.visible&&this.placeHead(t,c,i,g),t.ember?.visible&&this.placeEmber(t,c,i,g)})}widthAt(e,t){if(!e.widthKm)return je(e.style);let{i:n,f:r}=this.locate(e,t);return k(e.widthKm[n],e.widthKm[Math.min(e.widthKm.length-1,n+1)],r)}locate(e,t){let n=e.along,r=0,i=n.length-1;for(;i-r>1;){let e=r+i>>1;n[e]<=t?r=e:i=e}let a=n[i]-n[r];return{i:r,f:a>0?O((t-n[r])/a):0}}headAt(e,t){let{i:n,f:r}=this.locate(e,t),i=e.points[n],a=e.points[Math.min(e.points.length-1,n+1)],o=ne([k(i[0],a[0],r),k(i[1],a[1],r),k(i[2],a[2],r)]),s=e.points[Math.max(0,n-2)],c=n+1<e.points.length?a:i,l=ne([c[0]-s[0],c[1]-s[1],c[2]-s[2]]);return{p:o,t:l,s:ne(P(o,l))}}placeEmber(e,t,n,r){let{p:i,t:a,s:o}=this.headAt(e.track,t),s=this.widthAt(e.track,t)/2*c_*n*1.9+7*c_*n,c=1.0026,l=e.ember.geometry.getAttribute(`position`);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([e,t],n)=>{let r=ne([i[0]+(a[0]*e+o[0]*t)*s,i[1]+(a[1]*e+o[1]*t)*s,i[2]+(a[2]*e+o[2]*t)*s]);l.setXYZ(n,r[0]*c,r[1]*c,r[2]*c)}),l.needsUpdate=!0,e.ember.material.uniforms.uColor.value.copy(r)}placeHead(e,t,n,r){let{track:i}=e,{p:a,t:o,s}=this.headAt(i,t),c=this.widthAt(i,t)/2*c_*n,l=c*1.2+4.5*c_*n,u=c*1.6+17*c_*n,d=1.0024,f=e.head.geometry.getAttribute(`position`),p=(e,t)=>{let n=ne(t);f.setXYZ(e,n[0]*d,n[1]*d,n[2]*d)};p(0,[a[0]+s[0]*l,a[1]+s[1]*l,a[2]+s[2]*l]),p(1,[a[0]-s[0]*l,a[1]-s[1]*l,a[2]-s[2]*l]),p(2,[a[0]+o[0]*u,a[1]+o[1]*u,a[2]+o[2]*u]),f.needsUpdate=!0,e.head.material.color.copy(r).lerp(u_,.28)}dispose(){for(let e of this.lines)e.body.geometry.dispose(),e.body.material.dispose(),e.glow.material.dispose(),e.head.geometry.dispose(),e.head.material.dispose(),e.ember?.geometry.dispose(),e.ember?.material.dispose();this.lines.length=0}};function f_(e){let t=[],n=new Set;e.chapters.forEach((r,i)=>{let a={lat:r.place.coord.lat,lng:r.place.coord.lng},o=[...e.fields.values()].filter(e=>!n.has(e.id)&&e.chapterId===r.id&&ae(a,e.centre)<25).sort((e,t)=>ae(a,e.centre)-ae(a,t.centre))[0];o&&n.add(o.id),t.push({id:`c-${r.id}`,name:r.title,lat:o?o.centre.lat:a.lat,lng:o?o.centre.lng:a.lng,chapter:i,...o?{battleId:o.id}:{}})});for(let r of e.fields.values())n.has(r.id)||t.push({id:`b-${r.id}`,name:r.name,lat:r.centre.lat,lng:r.centre.lng,battleId:r.id});return t}var p_=class{marks;p=new q;toCam=new q;active=null;constructor(e,t,n){this.marks=t.map(t=>{let r=document.createElement(`button`);r.type=`button`,r.className=`cg-spot`,r.setAttribute(`aria-label`,`${t.name}: что здесь есть`);let i=document.createElement(`span`);i.textContent=t.name,r.append(document.createElement(`i`),i),r.addEventListener(`click`,e=>{e.stopPropagation(),n(t)}),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),e.append(r);let a=M(t.lat,t.lng);return{spot:t,el:r,v:new q(a[0],a[1],a[2]).multiplyScalar(1.001),w:0,h:0,shown:!1,x:0,y:0}})}get list(){return this.marks.map(e=>e.spot)}update(e,t,n,r,i=[]){let a=[];for(let o of this.marks){let s=r;if(s&&=(this.toCam.copy(e.position).sub(o.v).normalize(),this.toCam.dot(this.p.copy(o.v).normalize())>.05),s&&=(this.p.copy(o.v).project(e),o.x=(this.p.x+1)/2*t,o.y=(1-this.p.y)/2*n,this.p.z<1&&o.x>-20&&o.x<t+20&&o.y>-20&&o.y<n+20),s){if(!o.w){let e=o.el.getBoundingClientRect();o.w=e.width,o.h=e.height}let e={x:o.x-10,y:o.y-o.h/2-4,w:o.w+14,h:o.h+8},t=t=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y;(i.some(t)||a.some(t))&&(s=o.spot.id===this.active),s&&(o.el.style.transform=`translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0)`,a.push(e))}s!==o.shown&&(o.shown=s,o.el.classList.toggle(`cg-spot-on`,s)),o.el.classList.toggle(`cg-spot-active`,o.spot.id===this.active)}return a}anchor(e){let t=this.marks.find(t=>t.spot.id===e);return t&&t.shown?{x:t.x,y:t.y}:null}measure(){for(let e of this.marks)e.w=0}dispose(){for(let e of this.marks)e.el.remove()}},m_={at:8,run:3.4,next:2.4},h_=m_.at+m_.run+m_.next*1,g_=72,__=1.0022;function v_(e,t,n=1/0){let r=m_.at+m_.next*t,i=Number.isFinite(n)?A(r,r+m_.run,n):1,a=e.flight>=.5,o=e.flight===0,s=a?A(.2*t,.8+.2*t,e.titles):1,c=(e.held-.14-.12*t)/.42;return{grow:Math.min(i,s),light:a||o?1:O(e.titles),spark:o&&i===1&&c>0&&c<1?c*c*(3-2*c):-1}}var y_=`
attribute vec3 ahead;
attribute float side, along, line;
uniform vec2 uRes;
uniform vec3 uGrow[2];
varying float vAlong, vSide;
varying vec3 vState;
void main(){
 vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0), b = projectionMatrix * modelViewMatrix * vec4(position + ahead * .004, 1.0);
 vec2 d = (b.xy / max(b.w, 1e-4) - a.xy / max(a.w, 1e-4)) * uRes;
 d = length(d) > 1e-6 ? normalize(d) : vec2(1., 0.);
 a.xy += vec2(-d.y, d.x) * side * 5. / uRes * a.w; 
 vAlong = along; vSide = side; vState = line < .5 ? uGrow[0] : uGrow[1];
 gl_Position = a;
}`,b_=`
precision highp float;
uniform vec3 uColor;
varying float vAlong, vSide;
varying vec3 vState;
void main(){
 float grow = vState.x, light = vState.y, spark = vState.z;
 if (grow <= 0. || vAlong > grow) discard;
 float r = abs(vSide) * 2.5, hair = 1. - smoothstep(.45, 1.15, r), halo = exp(-r * r * .7);
 float head = grow < 1. ? exp(-(grow - vAlong) * 26.) : 0.;
 float run = spark >= 0. ? exp(-pow((vAlong - spark) * 24., 2.)) * smoothstep(0., .08, spark) * (1. - smoothstep(.9, 1., spark)) : 0.;
 float ends = smoothstep(0., .06, vAlong); 
 float a = (hair * (.5 + .34 * vAlong) + halo * .13) * ends + (head + run) * (hair * .7 + halo * .55);
 gl_FragColor = vec4(mix(uColor, vec3(1., .93, .74), clamp(head + run, 0., 1.)), clamp(a, 0., 1.) * light);
}`,x_=(e,t)=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y,S_=class{ix;mesh;scene=``;lines=[];states=[];names=[];p=new q;toCam=new q;constructor(e,t){this.ix=t,this.mesh=new Es(new Io,new wu({vertexShader:y_,fragmentShader:b_,transparent:!0,depthWrite:!1,side:2,uniforms:{uRes:{value:new K(1,1)},uColor:{value:new Y(Lh.parchment)},uGrow:{value:Array.from({length:2},()=>new q(0,0,-1))}}})),this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.mesh.renderOrder=7;for(let t=0;t<2;t++){let t=document.createElement(`div`),n=document.createElement(`span`);t.className=`cg-lab cg-lab-place`,t.setAttribute(`aria-hidden`,`true`),n.className=`cg-lab-name`,t.append(n),e.append(t),this.names.push({el:t,text:n,v:new q,w:0,h:0,on:!1})}}get places(){return this.lines.map(e=>e.place)}update(e,t,n,r,i=1/0){let a=`${e.key.index}|${+!!this.ix.has(`synchrony`)}`;if(a!==this.scene&&(this.scene=a,this.take(e)),this.mesh.visible=!r&&this.lines.length>0,!this.mesh.visible)return;let o=this.mesh.material.uniforms,s=o.uGrow.value;o.uRes.value.set(t,n);for(let t=0;t<2;t++){let n=this.states[t]=v_(e,t,i);s[t].set(t<this.lines.length?n.grow:0,n.light,n.spark)}this.mesh.visible=s.some(e=>e.x>0&&e.y>.004)}label(e,t,n,r){let i=[];return this.names.forEach((a,o)=>{let s=this.states[o],c=this.mesh.visible&&o<this.lines.length&&!!s&&s.grow>.97&&s.light>.5;if(c&&=this.toCam.copy(e.position).sub(a.v).normalize().dot(this.p.copy(a.v).normalize())>.12,c){this.p.copy(a.v).project(e);let o=(this.p.x+1)/2*t,s=(1-this.p.y)/2*n,l=e=>({x:e?o-a.w+6:o-6,y:s-a.h/2-3,w:a.w,h:a.h+6}),u=e=>e.x>=16&&e.x+e.w<=t-16&&e.y>=8&&e.y+e.h<=n-8&&!r.some(t=>x_(e,t))&&!i.some(t=>x_(e,t)),d=!u(l(!1));c=this.p.z<1&&(!d||u(l(!0))),c&&(i.push(l(d)),a.el.classList.toggle(`cg-lab-left`,d),a.el.style.transform=`translate3d(${o.toFixed(1)}px, ${s.toFixed(1)}px, 0)`)}c!==a.on&&(a.on=c,a.el.classList.toggle(`cg-lab-on`,c))}),i}take(e){let t=e.where.coord??e.at;this.lines=dn(this.ix,e.key.day,t,e.key.chapterIndex,2).filter(e=>e.at);let n=[],r=[],i=[],a=[],o=[],s=[],c=M(t.lat,t.lng);this.lines.forEach((e,t)=>{let l=M(e.at.lat,e.at.lng),u=re(c,l),d=Math.min(.17,Math.max(.0012,u*.17)),f=n.length/3,p=e=>{let t=ie(c,l,e);return new q(t[0],t[1],t[2]).multiplyScalar(__+d*Math.sin(Math.PI*e))};for(let e=0;e<=g_;e++){let c=e/g_,l=p(c),u=e<g_?p(c+1/g_).sub(l):l.clone().sub(p(c-1/g_));u.normalize();for(let e of[-1,1])n.push(l.x,l.y,l.z),r.push(u.x,u.y,u.z),i.push(e),a.push(c),o.push(t);if(e<g_){let t=f+e*2;s.push(t,t+1,t+2,t+1,t+3,t+2)}}let m=this.names[t];m.v.set(l[0],l[1],l[2]).multiplyScalar(1.002),m.text.textContent!==e.place&&(m.text.textContent=e.place,m.w=0),m.w||(m.w=m.el.offsetWidth,m.h=m.el.offsetHeight)});let l=new Io;l.setAttribute(`position`,new X(n,3)),l.setAttribute(`ahead`,new X(r,3)),l.setAttribute(`side`,new X(i,1)),l.setAttribute(`along`,new X(a,1)),l.setAttribute(`line`,new X(o,1)),l.setIndex(s),this.mesh.geometry.dispose(),this.mesh.geometry=l}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose();for(let e of this.names)e.el.remove()}},C_={high:{label:`High`,ratio:1.5,pixels:21e5,shadow:1536,terrain:1},mid:{label:`Balanced`,ratio:1.2,pixels:135e4,shadow:1024,terrain:.65},low:{label:`Lite`,ratio:1,pixels:8e5,shadow:512,terrain:.45}};function w_(){try{let e=localStorage.getItem(`cg-ground-quality`);if(e===`high`||e===`mid`||e===`low`)return e}catch{}return`auto`}function T_(e){try{localStorage.setItem(`cg-ground-quality`,e)}catch{}}var E_=(()=>{try{return localStorage.getItem(`cg-fixed-resolution`)===`1`}catch{return!1}})(),D_={ratio:1.25,pixels:37e5},O_=(e,t)=>!t||e-t>=9.11111111111111,k_=class{rule;scale=1;interval=1e3/60;recent=[];slow=0;fast=0;probe=null;constructor(e={floor:.6,step:.1,up:.05,slowRun:4,fastRun:120}){this.rule=e}sample(e){if(!(e>0)||e>250)return!1;let t=this.rule,n=this.recent;if(n.push(e),n.length>90&&n.shift(),n.length>=30){let e=A_(n,.15);e<this.interval*.85&&A_(n,.5)<this.interval*.9&&(this.interval=e)}let r=this.scale;if(this.probe&&++this.probe.frames>=12){let e=A_(n.slice(-12),.5),i=this.probe;return e<=i.before*.85?this.probe=null:this.scale>t.floor?(this.scale=Math.max(t.floor,this.scale-t.step),i.frames=0):(this.interval=Math.max(this.interval,e),this.scale=i.start,this.probe=null,this.slow=0,this.fast=0),this.scale!==r}if(this.probe)return!1;let i=e>this.interval*1.45,a=e<=this.interval*1.2;return this.slow=i?this.slow+1:Math.max(0,this.slow-1),this.fast=a?this.fast+1:0,this.slow>=t.slowRun&&this.scale>t.floor?(this.probe={start:this.scale,before:A_(n.slice(-Math.max(4,Math.min(12,t.slowRun))),.5),frames:0},this.scale=Math.max(t.floor,this.scale-t.step),this.slow=0):this.fast>=t.fastRun&&this.scale<1&&(this.scale=Math.min(1,this.scale+t.up),this.fast=0),this.scale!==r}},A_=(e,t)=>{let n=[...e].sort((e,t)=>e-t);return n[Math.min(n.length-1,Math.floor(t*n.length))]},j_=class{tier;cpu;sharp;scale=1;constructor(e,t,n){this.cpu=e===`auto`&&t,this.sharp=e===`auto`&&!t&&!n,this.tier=e===`auto`?t||n?`low`:`mid`:e}ratio(e,t,n){let r=this.sharp?D_:C_[this.tier],i=this.cpu?22e4:r.pixels;return Math.min(n,r.ratio,Math.sqrt(i/(e*t)))}sample(e){return E_||!this.pace.sample(e)?!1:(this.scale=this.pace.scale,!0)}pace=new k_},M_=class{due=!1;ask(){this.due=!0}take(){let e=this.due;return this.due=!1,e}};function N_(e,t,n,r={...e}){let i=j(n),a=M(e.lat,e.lng),o=M(t.lat,t.lng),s=re(a,o)*D,c=N(ie(a,o,i)),l=Math.max(e.distance,t.distance),u=Math.max(0,Math.log((s*.7+l)/l));return r.lat=c.lat,r.lng=c.lng,r.distance=Math.exp(k(Math.log(e.distance),Math.log(t.distance),j(Math.min(1,n*1.08)))+u*Math.sin(Math.PI*Math.min(1,n*1.15))**1.5),r.pitch=k(e.pitch,t.pitch,j((n-.35)/.65)),r.bearing=ee(e.bearing,t.bearing,i),r.fov=e.fov,r}function P_(e,t,n,r){let i=M(e.lat,e.lng),a=M(t.lat,t.lng),o=re(i,a)*D,s=N(ie(i,a,n));e.lat=s.lat,e.lng=s.lng;let c=r&&o>5?t.distance+o*.9:t.distance;return e.distance=Math.exp(k(Math.log(e.distance),Math.log(c),n)),e.pitch=k(e.pitch,t.pitch,n),e.bearing=ee(e.bearing,t.bearing,n),e.fov=k(e.fov,t.fov,n),o}function F_(e,t,n,r=1/0){return{lat:e,lng:t,distance:Math.max(3,Math.min(24,r*.3)),pitch:64,bearing:n?.bearing??0,fov:n?.fov??35}}var I_=3,L_=3e4,R_={theatre:{distance:620,pitch:50},ground:{distance:170,pitch:69}},z_=class e{canvas;ix;opts;renderer;camera=new _d(35,1,.004,400);scene=new La;earth=new t_;air;rivers;ribbons;labels;pins;theatre;places;glow;threads;opened=1/0;layers=[];light;width=1;height=1;renderScale=1;owed=!1;hand={bearing:0,pitch:0,zoom:1,held:!1,idle:0};intro={on:!1,t:0,t0:NaN};static INTRO_IN=16;static INTRO_ALL=60;look={lat:0,lng:0,on:!1,w:0};inset={right:0,bottom:0,top:0,toRight:0,toBottom:0,toTop:0};fieldInset={left:0,bottom:0};up=new q;north=new q;east=new q;target=new q;head=new q;level=`globe`;followed=null;field=null;fieldAsk=null;fieldSlot;figures;route=null;cam=null;free=null;diving=null;lastRaw=null;probe=new _d(35,1,.004,400);ray=new Hd;q=new Ai;grab=null;spin=!1;spots;onFree=()=>{};battleMinutes=0;lesson=!1;fieldOpacity=0;fit=1;settled=!1;distanceKm=0;ready=!1;frameInfo={calls:0,triangles:0};constructor(e,t,n){this.canvas=e,this.ix=t,this.opts=n,this.light=matchMedia(`(pointer: coarse)`).matches||(navigator.deviceMemory??8)<=4,this.renderer=new ph({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.renderer.setClearColor(Lh.obsidian),this.theatre=B_(t),this.air=new Ug,this.rivers=new o_(n.rivers,this.theatre),this.ribbons=new d_(t),this.labels=new Wh(n.labels,t.places,t.placeChapter),this.pins=new s_(n.labels,n.pick),this.places=new Map(t.places.map(e=>[e.name,e.id])),this.glow=new n_,this.fieldSlot=n.labels.appendChild(document.createComment(`the plan of a battlefield`)),this.figures=new Eg(n.labels,t,n.pickFigure),this.spots=new p_(n.labels,f_(t),e=>n.spot?.(e)),this.threads=new S_(n.labels,t),this.scene.add(this.earth.mesh,this.air.group,this.rivers.group,this.glow.sprite,this.ribbons.group,this.threads.mesh),this.resize(),this.bindHand();{let e=/[?&]intro\b/.test(location.search),t=typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches;this.intro.on=(e||!location.hash&&!navigator.webdriver)&&!t,this.intro.on&&(this.opened=0)}}get currentLevel(){return this.level}get following(){return this.followed}get battle(){return this.field?.battle??null}get fieldIn(){return this.field!==null}readyField(){return this.fieldAsk??=H(async()=>{let{Field:e}=await import(`./parts-Co5H0iQ1.js`).then(e=>e.s);return{Field:e}},__vite__mapDeps([0]),import.meta.url).then(({Field:e})=>{this.field??=new e(this.fieldSlot,this.ix,this.opts.pickBattleUnit)},e=>{throw this.fieldAsk=null,e})}setLevel(e){this.leaveFree(),this.level=e,e===`globe`&&(this.followed=null),this.hand.idle=9}follow(e){this.leaveFree(),this.followed=e,e&&this.level===`globe`&&(this.level=`ground`),this.hand.idle=9}setBattle(e,t){if(e&&this.leaveFree(),e&&!this.field)throw Error(`the plan is not in yet: readyField() first`);this.field?.set(e),e&&(this.battleMinutes=t??0),this.hand.idle=9}addLayer(e){this.scene.add(e),this.layers.push(e)}setRoute(e){if(this.route&&=(this.scene.remove(this.route),this.route.geometry.dispose(),this.route.material.dispose(),null),!e||e.length<2)return;let t=[];for(let n=0;n<e.length-1;n++){let r=M(e[n].lat,e[n].lng),i=M(e[n+1].lat,e[n+1].lng),a=Math.max(1,Math.ceil(re(r,i)/.004));for(let e=0;e<a;e++){let n=ie(r,i,e/a);t.push(new q(n[0],n[1],n[2]).multiplyScalar(1.0019))}}let n=M(e[e.length-1].lat,e[e.length-1].lng);t.push(new q(n[0],n[1],n[2]).multiplyScalar(1.0019));let r=new Io().setFromPoints(t);this.route=new yc(r,new Au({color:Lh.gold,dashSize:.0035,gapSize:.0022,transparent:!0,opacity:.95,depthWrite:!1})),this.route.computeLineDistances(),this.route.renderOrder=8,this.route.frustumCulled=!1,this.scene.add(this.route)}followedAt(e){let t=this.followed;if(!t)return null;if(t.kind===`person`){let n=this.ix.personAt(t.id,e),r=this.ix.personAt(t.id,e+2);return n?{at:n.at,ahead:r&&Math.abs(r.at.lat-n.at.lat)+Math.abs(r.at.lng-n.at.lng)>.01?r.at:null}:null}let n=this.ix.tracks.find(e=>e.id===t.id),r=n?ke(n,e):null;return r?{at:r.at,ahead:r.ahead}:null}director(e){let t=e.pose,n=this.battle;if(n)return{lat:n.centre.lat-n.extentKm*6e-4,lng:n.centre.lng,distance:n.extentKm*2.15,pitch:22,bearing:0,fov:35};if(this.level===`globe`&&!this.followed)return null;let r=this.followedAt(e.day),i=r?.at??{lat:t.lat,lng:t.lng},a=this.level===`globe`?null:R_[this.level],o=t.bearing;if(r?.ahead&&a){let e=i.lat*T,t=r.ahead.lat*T,n=(r.ahead.lng-i.lng)*T;o=Math.atan2(Math.sin(n)*Math.cos(t),Math.cos(e)*Math.sin(t)-Math.sin(e)*Math.cos(t)*Math.cos(n))*E}else this.cam&&(o=this.cam.bearing);return{lat:i.lat,lng:i.lng,distance:a?.distance??Math.min(t.distance,1500),pitch:a?.pitch??t.pitch,bearing:o,fov:t.fov}}steer(e,t){let n=this.director(e),r=n??e.pose;if(!this.cam){if(!n)return e.pose;this.cam={...e.pose}}let i=this.cam,a=P_(i,r,1-Math.exp(-Math.min(.1,t)/.55),!0);return!n&&a<.5&&Math.abs(Math.log(i.distance/r.distance))<.01&&Math.abs(i.pitch-r.pitch)<.3?(this.cam=null,e.pose):(this.settled=!!n&&a<.01&&Math.abs(Math.log(i.distance/r.distance))<.001&&Math.abs(i.pitch-r.pitch)<.02&&Math.abs((i.bearing-r.bearing+540)%360-180)<.02&&Math.abs(i.fov-r.fov)<.02,{...i})}get steering(){return this.cam!==null&&!this.settled}get refining(){return this.earth.refining}get tilesPending(){return this.earth.pending}async load(e){await this.earth.build(this.renderer,this.opts.textures,this.theatre,this.light,e),this.ready=!0}measureLabels(){this.labels.measure(),this.pins.measure(),this.figures.measure(),this.spots.measure()}setPins(e,t){this.pins.set(e,t)}glance(e,t){this.free?this.flyFree(e,t):(this.look.lat=e,this.look.lng=t,this.look.on=!0)}setInset(e,t,n=0){this.inset.toRight=e,this.inset.toBottom=t,this.inset.toTop=n}setFieldInset(e,t){this.fieldInset.left=e,this.fieldInset.bottom=t}zoomBy(e,t,n){this.battle?(this.hand.zoom=O(this.hand.zoom*Math.exp(e*.0022),.45,2.2),this.hand.idle=0):this.zoomAt(t??this.width/2,n??this.height/2,Math.exp(e*.0022),!1)}get freeFlight(){return this.free!==null}enterFree(){if(this.free||this.battle)return;let e=this.lastRaw?{...this.lastRaw}:{lat:54.5,lng:33,distance:6e3,pitch:20,bearing:0,fov:35};this.free={want:{...e},now:{...e},tau:.12,rise:!1},Object.assign(this.hand,{bearing:0,pitch:0,zoom:1,idle:0}),this.look.on=!1,this.look.w=0,this.level=`globe`,this.followed=null,this.cam=null,this.onFree(!0)}leaveFree(){if(this.free){if(this.diving){let e=this.diving;this.diving=null,e.done()}this.cam={...this.free.now},this.free=null,this.grab=null,this.hand.idle=9,this.onFree(!1)}}get freeSight(){let e=this.free?.want;if(!e)return null;let t=(e,t)=>Number(e.toFixed(t));return{lat:t(e.lat,4),lng:t(e.lng,4),distance:t(e.distance,e.distance<100?2:0),pitch:t(e.pitch,1),bearing:t((e.bearing%360+360)%360,1),fov:t(e.fov,1)}}flyFree(e,t,n,r,i){this.enterFree();let a=this.free;a&&(i!==void 0&&Number.isFinite(i)&&(a.want.bearing=i),Object.assign(a.want,{lat:e,lng:t,distance:O(n??a.want.distance,I_,L_),pitch:r??a.want.pitch}),a.want.pitch=Math.min(a.want.pitch,this.maxPitch(a.want.distance)),a.tau=.55,a.rise=!0)}dive(e,t,n=2800){if(this.battle)return Promise.resolve();let r=this.diving?this.diving.film:!this.free;this.enterFree();let i=this.free;if(!i)return Promise.resolve();let a={...i.now},o={lat:e,lng:t,distance:I_,pitch:64,bearing:a.bearing,fov:a.fov};return this.diving?.done(),Object.assign(i.want,o),new Promise(e=>{this.diving={from:a,to:o,t:0,span:n,film:r,done:e}})}undive(){let e=this.diving,t=this.free;e&&t&&(this.diving=null,e.done(),e.film?this.leaveFree():(Object.assign(t.want,e.from),t.tau=.55,t.rise=!0))}riseFrom(e,t,n=900,r=30){let i=this.battle,a=i?null:this.free,o=O(n,I_,L_),s=F_(e,t,this.lastRaw,i?i.extentKm*2.15:a?o:1/0);if(this.diving){let e=this.diving;this.diving=null,e.done()}a?(Object.assign(a.now,s),Object.assign(a.want,s,{distance:o,pitch:Math.min(r,this.maxPitch(o))}),a.tau=.55,a.rise=!1):this.cam=s,Object.assign(this.hand,{bearing:0,pitch:0,zoom:1,idle:9}),this.look.on=!1,this.look.w=0,this.settled=!1}get diveProgress(){return this.diving?O(this.diving.t/this.diving.span):1}zoomAt(e,t,n,r=!0){this.enterFree();let i=this.free;if(!i)return;let a=this.hitAt(e,t,i.want);if(i.want.distance=O(i.want.distance*n,I_,L_),i.want.pitch=Math.min(i.want.pitch,this.maxPitch(i.want.distance)),a){let n=this.hitAt(e,t,i.want);n&&this.turnPose(i.want,n,a)}i.rise=!1,i.tau=.12,r&&Object.assign(i.now,i.want)}freePose(){return this.free?.want??null}maxPitch(e){return e<1500?80:e<5e3?66:52}stepFree(e){let t=this.free,n=t.now,r=t.want,i=this.diving;if(i){i.t+=Math.min(.1,e)*1e3;let t=O(i.t/i.span);return N_(i.from,i.to,t,n),t>=1&&(Object.assign(n,i.to),Object.assign(r,i.to),this.diving=null,i.done()),n}return this.freeMoving?(P_(n,r,1-Math.exp(-Math.min(.1,e)/t.tau),t.rise)<.002&&Math.abs(Math.log(n.distance/r.distance))<5e-4&&(t.rise=!1),n):(t.rise=!1,n)}get freeMoving(){let e=this.free;if(!e)return!1;if(this.diving)return!0;let t=e.now,n=e.want;return re(M(t.lat,t.lng),M(n.lat,n.lng))*6371>.001||Math.abs(Math.log(t.distance/n.distance))>5e-4||Math.abs(t.pitch-n.pitch)>.01||Math.abs((t.bearing-n.bearing+540)%360-180)>.01}turnPose(e,t,n){this.q.setFromUnitVectors(t,n);let r=new q(...M(e.lat,e.lng)),i=new q(0,1,0).addScaledVector(r,-r.y).normalize(),a=new q().crossVectors(i,r).normalize(),o=e.bearing*T,s=i.clone().multiplyScalar(Math.cos(o)).addScaledVector(a,Math.sin(o));r.applyQuaternion(this.q),s.applyQuaternion(this.q);let c=N([r.x,r.y,r.z]);e.lat=c.lat,e.lng=c.lng,i.set(0,1,0).addScaledVector(r,-r.y).normalize(),a.crossVectors(i,r).normalize(),e.bearing=Math.atan2(s.dot(a),s.dot(i))*E}hitAt(e,t,n){let r=this.canvas.getBoundingClientRect(),i=n?this.aim(this.probe,n).camera:this.camera;this.ray.setFromCamera(new K((e-r.left)/this.width*2-1,-((t-r.top)/this.height)*2+1),i);let a=this.ray.ray.origin,o=this.ray.ray.direction,s=a.dot(o),c=s*s-(a.lengthSq()-1);if(c<0)return null;let l=-s-Math.sqrt(c);return l>0?a.clone().addScaledVector(o,l).normalize():null}resize(){let e=Math.max(1,this.canvas.clientWidth),t=Math.max(1,this.canvas.clientHeight);this.width=e,this.height=t;let n=Math.min(window.devicePixelRatio,1.5)*Math.min(1,this.renderScale);this.renderer.getPixelRatio()!==n&&this.renderer.setPixelRatio(n),this.renderer.setSize(e,t,!1)}get handActive(){let e=this.hand,t=this.inset;return e.held||Math.abs(e.bearing)>.02||Math.abs(e.pitch)>.02||Math.abs(e.zoom-1)>.002||this.look.on!==this.look.w>.999||this.look.w>.001&&this.look.w<.999||Math.abs(t.right-t.toRight)>.5||Math.abs(t.bottom-t.toBottom)>.5||this.freeMoving||this.owed||this.intro.on}draw(e,t,n){this.sizeLater.take()&&this.resize(),this.owed=!1,this.easeHand(t),this.stepIntro(e,t);let r=this.place(this.free&&!this.battle?this.stepFree(t):this.steer(e,t));this.distanceKm=r.distance,this.earth.update(this.camera,r.distance);let i=this.battle;this.fieldOpacity=i?A(i.extentKm*9,i.extentKm*4.2,r.distance/this.fit):0;let a=this.fieldOpacity>.5;this.rivers.group.visible=!a,this.ribbons.group.visible=!a,this.route&&(this.route.visible=!a);let o=Og(e.sun.dayOfYear,e.sun.hour,e.sun.lng),s=this.earth.uniforms,c=this.air.uniforms;if(s.sun.value.set(o[0],o[1],o[2]),c.sun.value.set(o[0],o[1],o[2]),s.camP.value.copy(this.camera.position),c.camP.value.copy(this.camera.position),s.haze.value.set(...e.air.haze),s.tint.value.set(...e.air.tint),c.rim.value.set(...e.air.rim),s.snowLine.value=e.air.snowLine,s.saturation.value=e.air.saturation,s.exposure.value=e.air.exposure*(1+1.05*A(900,60,r.distance)),this.rivers.update(r.distance,e.air.snow),this.ribbons.update(e,r.distance),this.route){let e=O(r.distance/1500,.06,1.4);this.route.material.dashSize=.0035*e,this.route.material.gapSize=.0022*e}this.glow.update(e,r.distance),this.opened<h_&&(this.opened=this.intro.on?this.intro.t:this.opened+Math.min(t,.1)*6,this.owed=!0),this.threads.update(e,this.width,this.height,a||this.lesson||this.layers.some(e=>e.children.length>0),this.opened<h_?this.opened:1/0),this.renderer.render(this.scene,this.camera),this.field?.draw(this.camera,this.width,this.height,this.battleMinutes,this.fieldOpacity);let l=(this.places.get(e.where.name)??``)||(e.key.chapter.places?.find(e=>e.emphasis)?.id??``),u=a?[{x:0,y:0,w:this.width,h:this.height}]:n,d=this.spots.update(this.camera,this.width,this.height,!!this.free&&!a,n),f=this.pins.update(this.camera,this.width,this.height,a||this.lesson?0:e.titles,n.concat(d)),p=this.figures.update(e,this.camera,this.width,this.height,r.distance,n.concat(f,d),a,this.lesson?2:1/0),m=this.threads.label(this.camera,this.width,this.height,n.concat(f,p,d));this.labels.update(this.camera,this.width,this.height,r.distance,e.chapterIndex,l,u.concat(f,p,d,m),this.lesson?Math.max(1,5-p.length):1/0),this.frameInfo.calls=this.renderer.info.render.calls,this.frameInfo.triangles=this.renderer.info.render.triangles,this.pace(t)}place(e){let t;if(this.free&&!this.battle)t=e;else{let n=this.hand,r=e.lat,i=e.lng,a=1;if(this.look.w>.001){let t=M(e.lat,e.lng),n=M(this.look.lat,this.look.lng),o=j(this.look.w),s=N(ie(t,n,o));r=s.lat,i=s.lng,a=1+.75*o*O(re(t,n)*D/Math.max(300,e.distance*1.6))}let o=this.cam!==null||this.battle!==null,s=this.introOffset();t={lat:r,lng:i,fov:e.fov,distance:e.distance*n.zoom*a*s.zoom,pitch:O(e.pitch+n.pitch+s.pitch,4,o?80:76),bearing:e.bearing+n.bearing+s.bearing}}return this.lastRaw=t,this.aim(this.camera,t).pose}aim(e,t){let n=this.width/this.height,r=O((1.3-n)/(1.3-.45)),i=this.height-this.inset.bottom-this.inset.top,a=this.fit=this.battle&&this.inset.bottom>1?O(this.height/Math.max(120,i),1,2.4):1,o={...t,fov:t.fov+15*r,distance:t.distance*(1+.85*r*(this.battle?.12:1))*a},s=o.lat*T,c=o.lng*T,l=Math.cos(s);this.target.set(l*Math.cos(c),Math.sin(s),-l*Math.sin(c)),this.up.copy(this.target),this.north.set(0,1,0).addScaledVector(this.up,-this.up.y).normalize(),this.east.crossVectors(this.north,this.up).normalize();let u=o.bearing*T,d=o.pitch*T,f=o.distance/Rh;this.head.copy(this.north).multiplyScalar(Math.cos(u)).addScaledVector(this.east,Math.sin(u)),e.position.copy(this.target).addScaledVector(this.up,f*Math.cos(d)).addScaledVector(this.head,-f*Math.sin(d)),e.up.copy(this.up),e.lookAt(this.target),e.fov=o.fov,e.aspect=n,e.near=O(f*.2,4e-5,.004);let p=this.battle?this.fieldInset:{left:0,bottom:0},m=(this.inset.right-p.left)/2,h=Math.max(this.height*.07*r,(this.inset.bottom-this.inset.top)/2,p.bottom/2);return Math.abs(m)>.5||Math.abs(h)>.5?e.setViewOffset(this.width,this.height,m,h,this.width,this.height):e.clearViewOffset(),e.updateProjectionMatrix(),e.updateMatrixWorld(),{camera:e,pose:o}}bindHand(){let e=this.canvas,t=new Map,n=0,r=0,i={x:0,y:0},a=`none`,o={x:0,y:0},s=0,c=0,l=0,u=0,d=0,f={t:-1e9,x:0,y:0},p=()=>[...t.values()];e.addEventListener(`pointerdown`,f=>{if(!e.closest(`.pg,.rm-host`)){if(t.set(f.pointerId,{x:f.clientX,y:f.clientY}),e.setPointerCapture(f.pointerId),this.hand.held=!0,n=0,t.size===1)a=this.free||f.pointerType!==`touch`?`turn`:`none`,o={x:0,y:0},s=0,c=f.timeStamp,l=0,u=f.timeStamp,d=0,this.spin=f.button===2||f.shiftKey||f.ctrlKey,this.grab=this.free&&!this.spin?this.hitAt(f.clientX,f.clientY,this.free.want):null;else{let[e,t]=p();n=Math.hypot(e.x-t.x,e.y-t.y),r=Math.atan2(t.y-e.y,t.x-e.x),i={x:(e.x+t.x)/2,y:(e.y+t.y)/2},this.grab=null,d+=10}}}),e.addEventListener(`pointermove`,e=>{let u=t.get(e.pointerId);if(!u)return;let f={x:e.clientX,y:e.clientY};if(t.set(e.pointerId,f),d+=Math.abs(f.x-u.x)+Math.abs(f.y-u.y),t.size===1){if(this.free){this.dragFree(u,f);return}if(a===`none`){if(o.x+=f.x-u.x,o.y+=f.y-u.y,Math.hypot(o.x,o.y)<9)return;a=Math.abs(o.y)>Math.abs(o.x)*1.15?`film`:`turn`}if(a===`film`){let t=Math.max(1,e.timeStamp-c);c=e.timeStamp,s=k(s,(f.y-u.y)/t,.5),this.opts.swipe(f.y-u.y);return}if(l+=Math.hypot(f.x-u.x,f.y-u.y),!this.battle&&(l>Math.min(this.width,this.height)*.45||Math.abs(this.hand.bearing)>=69.5)){this.enterFree();let e=this.freePose();this.grab=e&&!this.spin?this.hitAt(f.x,f.y,e):null;return}this.hand.bearing=O(this.hand.bearing-(f.x-u.x)*.22,-70,70),this.hand.pitch=O(this.hand.pitch-(f.y-u.y)*.14,-24,18)}else if(t.size===2){a=`turn`;let[e,t]=p(),o=Math.hypot(e.x-t.x,e.y-t.y),s=Math.atan2(t.y-e.y,t.x-e.x),c={x:(e.x+t.x)/2,y:(e.y+t.y)/2};if(this.battle)n&&(this.hand.zoom=O(this.hand.zoom*(n/o),.45,2.2));else if(n){this.zoomAt(c.x,c.y,n/Math.max(1,o));let e=this.free;e&&(e.want.bearing-=((s-r)*E+540)%360-180,e.want.pitch=O(e.want.pitch-(c.y-i.y)*.25,0,this.maxPitch(e.want.distance)),Object.assign(e.now,e.want))}n=o,r=s,i=c}});let m=e=>{let r=t.size===1&&d<8&&e.timeStamp-u<450&&e.type===`pointerup`;if(t.delete(e.pointerId),n=0,!t.size&&(this.hand.held=!1,this.hand.idle=0,this.grab=null,a===`film`&&this.opts.swipeEnd(e.timeStamp-c<90?s:0),a=`none`,r&&!this.battle)){if(e.timeStamp-f.t<320&&Math.hypot(e.clientX-f.x,e.clientY-f.y)<30){f={t:-1e9,x:0,y:0};let t=this.hitAt(e.clientX,e.clientY);if(t){let e=N([t.x,t.y,t.z]);this.flyFree(e.lat,e.lng,(this.free?.want.distance??this.lastRaw?.distance??3e3)*.4)}}else f={t:e.timeStamp,x:e.clientX,y:e.clientY},this.opts.tap?.()}};e.addEventListener(`pointerup`,m),e.addEventListener(`pointercancel`,m),e.addEventListener(`contextmenu`,e=>{this.free&&e.preventDefault()})}dragFree(e,t){let n=this.free;if(n.rise=!1,this.grab&&!this.spin){let e=this.hitAt(t.x,t.y,n.want);if(e){this.turnPose(n.want,e,this.grab),Object.assign(n.now,n.want);return}}n.want.bearing-=(t.x-e.x)*.25,n.want.pitch=O(n.want.pitch-(t.y-e.y)*.2,0,this.maxPitch(n.want.distance)),Object.assign(n.now,n.want)}introOffset(){if(!this.intro.on)return{zoom:1,bearing:0,pitch:0};let t=this.intro.t,n=j(O(t/e.INTRO_IN)),r=t>e.INTRO_IN?2.4*Math.sin((t-e.INTRO_IN)*2*Math.PI/38)*A(e.INTRO_IN,e.INTRO_IN+6,t)*(1-A(e.INTRO_ALL-8,e.INTRO_ALL,t)):0;return{zoom:k(2.4,1,n),bearing:k(-24,0,n)+r,pitch:k(-10,0,n)}}stepIntro(t,n){let r=this.intro;if(r.on){if(Number.isNaN(r.t0)&&(r.t0=t.t),t.t!==r.t0||this.free!==null||this.battle!==null||this.cam!==null||this.hand.held||this.look.on||r.t>=e.INTRO_ALL){let e=this.introOffset();r.on=!1,Object.assign(this.hand,{zoom:this.hand.zoom*e.zoom,bearing:this.hand.bearing+e.bearing,pitch:this.hand.pitch+e.pitch,idle:Math.max(this.hand.idle,1.6)})}else r.t+=Math.min(n,.1)}}release(){this.hand.idle=9,this.look.on=!1}easeHand(e){let t=this.hand,n=1-Math.exp(-e/.16);if(this.look.w=O(this.look.w+(this.look.on?1:-1)*e/.9),this.inset.right=k(this.inset.right,this.inset.toRight,n),this.inset.bottom=k(this.inset.bottom,this.inset.toBottom,n),this.inset.top=k(this.inset.top,this.inset.toTop,n),t.held||(t.idle+=e,t.idle<1.6))return;let r=1-Math.exp(-e/.55);t.bearing=k(t.bearing,0,r),t.pitch=k(t.pitch,0,r),t.zoom=k(t.zoom,1,r)}holdScale(e){this.held=e;let t=e??this.pacer.scale;t!==this.renderScale&&(this.renderScale=t,this.sizeLater.ask(),this.owed=!0)}held=null;sizeLater=new M_;pacer=new k_({floor:.55,step:.12,up:.06,slowRun:24,fastRun:420});pace(e){this.held===null&&this.pacer.sample(e*1e3)&&(this.renderScale=this.pacer.scale,this.sizeLater.ask(),this.owed=!0)}get stats(){return{scale:this.renderScale,...this.frameInfo}}dispose(){this.earth.dispose(),this.air.dispose(),this.rivers.dispose(),this.ribbons.dispose(),this.labels.dispose(),this.pins.dispose(),this.glow.dispose(),this.threads.dispose(),this.field?.dispose(),this.fieldSlot.remove(),this.figures.dispose(),this.spots.dispose(),this.setRoute(null),this.renderer.dispose()}};function B_(e){let t=e.beats.map(e=>e.camera.target);if(!t.length)return null;let n=t.map(e=>e.lng),r=t.map(e=>e.lat);return{west:Math.min(...n)-6,east:Math.max(...n)+6,south:Math.min(...r)-6,north:Math.max(...r)+6}}function V_(e){let t=e;if(t&&typeof t.unit==`number`&&Array.isArray(t.rivers))return t;if(!t||typeof t.unit!=`number`||typeof t.data!=`string`)throw Error(`rivers: no data`);let n=atob(t.data),r=[],i=0,a=()=>{let e=0,t=1,r=0;do r=n.charCodeAt(i++),e+=(r&127)*t,t*=128;while(r&128);return e%2?-(e+1)/2:e/2};for(;i<n.length;){let e=a(),t=a(),n=Array(t);for(let e=0;e<t;e++)n[e]=a();r.push({r:e,c:n})}return{unit:t.unit,rivers:r}}var H_=e=>`cg-fold-${e}`,U_=(e,t=!1)=>{try{let n=localStorage.getItem(H_(e));return n===null?t:n===`1`}catch{return t}},W_=(e,t)=>{try{localStorage.setItem(H_(e),t?`1`:`0`)}catch{}};function G_(e,t){let n=document.createElement(`button`);n.type=`button`,n.className=`cg-x`,n.textContent=`×`,n.setAttribute(`aria-label`,`Убрать панель «${t.label}»`),n.title=`Убрать панель`;let r=document.createElement(`button`);r.type=`button`,r.className=`cg-chip cg-chip-${t.edge}${t.chipClass?` ${t.chipClass}`:``}`,r.textContent=t.label,r.setAttribute(`aria-label`,`Вернуть панель «${t.label}»`),r.hidden=!0,e.classList.add(`cg-foldable`),e.append(n),t.host.append(r);let i=!1,a=n=>{n!==i&&(i=n,e.classList.toggle(`cg-folded-away`,n),r.hidden=!n,W_(t.key,n),t.onChange?.(n))};return n.addEventListener(`click`,e=>{e.stopPropagation(),a(!0),r.focus({preventScroll:!0})}),r.addEventListener(`click`,e=>{e.stopPropagation(),a(!1),n.focus({preventScroll:!0})}),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),U_(t.key,!!t.startFolded)&&(i=!0,e.classList.add(`cg-folded-away`),r.hidden=!1),{get folded(){return i},set:a,chip:r}}var K_=[[`globe`,`Глобус`],[`theatre`,`Театр войны`],[`ground`,`Земля`]],q_=class{act;element=document.createElement(`div`);buttons=new Map;km=document.createElement(`p`);select=document.createElement(`select`);shownKm=-1;constructor(e,t,n){this.act=n,this.element.className=`cg-alt`,this.element.setAttribute(`role`,`group`),this.element.setAttribute(`aria-label`,`Высота камеры`);let r=document.createElement(`div`);r.className=`cg-alt-scale`;for(let[e,t]of K_){let n=document.createElement(`button`);n.type=`button`,n.className=`cg-alt-step`;let i=document.createElement(`i`),a=document.createElement(`span`);a.textContent=t,n.append(i,a),n.addEventListener(`click`,()=>{this.act.level(e),this.act.touched()}),this.buttons.set(e,n),r.append(n)}this.km.className=`cg-alt-km`;let i=document.createElement(`p`);i.className=`cg-alt-tip`,i.textContent=matchMedia(`(pointer: coarse)`).matches?`облёт: пальцем вбок, щипок`:`облёт: тяните глобус · Ctrl + колесо`;let a=document.createElement(`label`);a.className=`cg-alt-follow`;let o=document.createElement(`span`);o.textContent=`Следовать`,this.select.setAttribute(`aria-label`,`Следовать за`);let s=new Option(`камера свободна`,``);this.select.append(s);let c=[...t.roster.values()].filter(e=>e.stops&&e.stops.length>1);if(c.length){let e=document.createElement(`optgroup`);e.label=`Люди`;for(let t of c)e.append(new Option(t.short,`person:${t.id}`));this.select.append(e)}let l=t.tracks.filter(e=>e.strength||e.operational);if(l.length){let e=document.createElement(`optgroup`);e.label=`Колонны`;for(let t of l)e.append(new Option(t.label,`line:${t.id}`));this.select.append(e)}this.select.addEventListener(`change`,()=>{let e=this.select.value,[t,n]=e.split(`:`);this.act.follow(e?{kind:t,id:n}:null),this.act.touched()}),a.append(o,this.select);let u=document.createElement(`a`);u.className=`cg-alt-bench`,u.href=`#ground`,u.textContent=`Поле боя 1:1 — рельеф`,u.hidden=!n.ground,u.addEventListener(`click`,e=>{e.preventDefault(),n.ground?.()}),this.element.append(r,this.km,i,a,u),e.append(this.element),G_(this.element,{key:`alt`,label:`Камера`,host:e,edge:`right`,chipClass:`cg-chip-alt`,startFolded:!0,onChange:()=>n.touched()}),this.set(`globe`,null)}set(e,t){for(let[t,n]of this.buttons)n.setAttribute(`aria-pressed`,String(t===e));let n=t?`${t.kind}:${t.id}`:``;this.select.value!==n&&[...this.select.options].some(e=>e.value===n)&&(this.select.value=n)}height(e){let t=e>2e3?Math.round(e/100)*100:e>200?Math.round(e/10)*10:Math.round(e);t!==this.shownKm&&(this.shownKm=t,this.km.textContent=`${t.toLocaleString(`ru-RU`)} км`)}},J_=new Map;function Y_(e,t){let n=J_.get(t);if(!n){let r=Kh(`${e}field/pictures-${t}.json`).then(e=>e.ok?e.json():null).then(X_).catch(()=>(J_.get(t)===r&&J_.delete(t),null));n=r,J_.set(t,n)}return n}function X_(e){if(!e||typeof e!=`object`)return null;let t=e,n=e=>{let t=e;return!!t&&typeof t.key==`string`&&typeof t.src==`string`&&/^https:\/\//.test(t.page??``)&&typeof t.lic==`string`&&t.lic.length>0&&!/^(?:[a-z]+:|\/\/)/i.test(t.src)&&(t.u===void 0||/^https:\/\//.test(t.u))},r=e=>{let t={};if(!e||typeof e!=`object`)return t;for(let[r,i]of Object.entries(e)){let e=Array.isArray(i)?i.filter(n):[];e.length&&(t[r]=e)}return t},i={chapters:r(t.chapters),beats:r(t.beats)};return Object.keys(i.chapters).length||Object.keys(i.beats).length?i:null}function Z_(e,t,n=[]){if(!e)return[];let r=new Set,i=[];for(let a of[...e.chapters[t]??[],...n.flatMap(t=>e.beats[t]??[])])r.has(a.key)||(r.add(a.key),i.push(a));return i}var Q_=e=>(e.cap?.ru||e.title||e.cap?.en||``).replace(/\s*(?:…|\.\.\.)$/,``),$_=/^(?:artist|painter|draughtsman|drawer|caricaturist|engraver|lithographer|etcher|printmaker|prentmaker|tekenaar|schilder|creator|cartographer|photographer|sculptor|medallist|author)$/i,ev=/^(?:publisher|uitgever|printer|drukker|vendor|verkoper|opgedragen aan|opgedragen door|dedicated to|dedicated by)$/i;function tv(e){let t=e.replace(/<[^>]*>/g,``).replace(/\s+/g,` `).trim(),n=``,r=/^([a-zà-ÿ ]+):\s*/i.exec(t);r&&(n=r[1].trim(),t=t.slice(r[0].length)),t=t.replace(/\s*\((?:vermeld op object|mentioned on object)\)/gi,``);let i=/\s*\(([A-Za-z ]+)\)\s*$/.exec(t);i&&($_.test(i[1].trim())||ev.test(i[1].trim()))&&(n||=i[1].trim(),t=t.slice(0,i.index));let a=/[,.]?\s+(Artist|Author)\.?$|,\s*(creator|cartographer|photographer|engraver|publisher)$/i.exec(t);a&&(n||=a[1]||a[2],t=t.slice(0,a.index)),t=t.replace(/\s*,\s*(?:Parijs|Paris|London|Amsterdam|Turnhout|Harlingen|Engeland|Nederland|Russia)$/i,``),t=t.replace(/^(\S+) \(([^()]*\1[^()]*)\)$/,`$2`).replace(/^Francisco de Goya y Lucientes$/,`Francisco de Goya`),t=t.replace(/\s*\((?:[A-Z][a-z]+)\)\s*(?=,)/,``).replace(/\s+,/g,`,`),t=t.replace(/\s*\(b\. (\d{4})\)$/,`, b. $1`).replace(/^(.+), (Jr|Sr)\.$/,`$1 $2.`);let o=/^([^,()]+),\s*([^,()0-9]+?)(?:,\s*(Sir))?(?:\s*,\s*((?:active |act\.\s?c?\.?\s?|b\. )?\d{3,4}[^,]*))?$/.exec(t);if(o&&!/\d/.test(o[2])){let e=o[2].trim(),n=o[1].trim();t=`${o[3]?o[3]+` `:``}${e} ${n}${o[4]?`, `+o[4].trim():``}`}return t=t.replace(/(\d{4})\s*-\s*(\d{4}|after)/g,`$1–$2`).replace(/, active /,`, работал `).replace(/, b\. (\d{4})$/,`, р. $1`).replace(/ and /,` и `),t=t.replace(/\s*\((?:[A-Za-z]+,\s*)?(\d{4})[–-](\d{4})\)$/,`, $1–$2`).replace(/\s+\(I\)$/,``),{name:t.trim(),role:n.toLowerCase()}}var nv=e=>{let t=(e.author??``).split(`;`).map(tv).filter(e=>e.name&&!/^(?:anoniem|anonymous|onbekend|unknown|russian)$/i.test(e.name.split(`,`)[0])),n=t.find(e=>!ev.test(e.role)),r=t.find(e=>/^(?:publisher|uitgever|printer|drukker)$/i.test(e.role));return[n?.name??(r?`изд. ${r.name}`:``),e.date||(e.year?String(e.year):``)].filter(Boolean).join(` · `)},rv=e=>e.inst.ru||e.inst.en||``;function iv(e,t){return t?`${e}@${t.start}${t.time?`T${t.time}`:``}`:null}function av(e,t){return t?e.findIndex(e=>e.beat===t):-1}var ov=6371;function sv(e,t){let n=Math.PI/180,r=(t.lat-e.lat)*n,i=(t.lng-e.lng)*n,a=Math.sin(r/2)**2+Math.cos(e.lat*n)*Math.cos(t.lat*n)*Math.sin(i/2)**2;return 2*ov*Math.asin(Math.min(1,Math.sqrt(a)))}function cv(e,t,n,r=25,i=5){if(!t||!Number.isFinite(n))return null;let a=null,o=1/0,s=1/0;for(let c of e){if(!c.at||c.engine!==`room`&&c.engine!==`field`)continue;let e=Math.abs(c.year-n);if(e>i)continue;let l=sv(t,{lat:c.at[0],lng:c.at[1]});l>r||(l<o-.5||Math.abs(l-o)<=.5&&e<s)&&(a=c,o=l,s=e)}return a}function lv(e){return e?`Войти: ${e.title}, ${e.year} — на земле 1:1`:`Документы этого дня`}var uv=[{id:`war-1812`,title:`Отечественная война 1812 года`,years:`1789–1815`},{id:`revolution-1917`,title:`Путь к революции и Великая российская революция`,years:`1867–1924`}];function dv(e,t){return uv.filter(n=>n.id!==e&&t.includes(n.id))}function fv(e,t,n){let r=new URLSearchParams(n);e===t?r.delete(`era`):r.set(`era`,e);let i=r.toString();return i?`?${i}`:`?`}var pv={sheet:.1,alive:.32,hold:.42,seconds:11},mv=e=>e<0?0:e>1?1:e,hv=e=>{let t=mv(e);return t*t*t*(t*(t*6-15)+10)},gv=(e,t,n)=>e+(t-e)*n;function _v(e){return 1-hv((e-pv.sheet)/(pv.alive-pv.sheet))}function vv(e,t,n){let r=hv((e-pv.hold)/(1-pv.hold));if(r<=0)return{...t};if(r>=1)return{...n};let i=n.x-t.x,a=n.y-t.y,o=n.z-t.z,s=Math.max(6,Math.hypot(i,a,o)*.35),c=[t.x+i*.15,Math.max(t.y,n.y)+s,t.z+o*.15],l=[n.x-i*.25,n.y+s*.45,n.z-o*.25],u=(e,t,n,i)=>{let a=1-r;return a*a*a*e+3*a*a*r*t+3*a*r*r*n+r*r*r*i},d=hv((r-.08)/.84);return{x:u(t.x,c[0],l[0],n.x),y:u(t.y,c[1],l[1],n.y),z:u(t.z,c[2],l[2],n.z),lx:gv(t.lx,n.lx,d),ly:gv(t.ly,n.ly,d),lz:gv(t.lz,n.lz,d),fov:gv(t.fov,n.fov,r)}}function yv(e,t,n){if(n>=t)return e;let r=Math.tan(e*Math.PI/360)*(t/n);return Math.atan(r)*360/Math.PI}function bv(e,t,n){let r=t/n>=e?n*e:t,i=r/e;return{x:(t-r)/2,y:(n-i)/2,w:r,h:i}}function xv(e,t,n,r,i,a,o){let s=i*Math.PI/180,c=a*Math.PI/180,l=t+r;return{x:e,y:l,z:n,lx:e+Math.sin(s)*Math.cos(c)*60,ly:l+Math.sin(c)*60,lz:n-Math.cos(s)*Math.cos(c)*60,fov:o}}function Sv(e,t,n,r,i,a,o=45){let s=a*Math.PI/180,c=i*Math.PI/180;return{x:e-Math.sin(s)*r*Math.cos(c),y:t+r*Math.sin(c),z:n+Math.cos(s)*r*Math.cos(c),lx:e,ly:t,lz:n,fov:o}}var Cv=`.cg-g-inspect, .cg-person-card:not(.cg-sheet .cg-person-card)`,wv=`.cg-x:not(.cg-outside-x), .cg-g-x, .cg-pc-x, [data-close]`,Tv=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r},Ev=class{root;path;tabs;frame=Tv(`section`,`cg-sheet cg-panel`);body=Tv(`div`,`cg-sheet-body`);name=Tv(`p`,`cg-sheet-name`);x=Tv(`button`,`cg-sheet-x`,`×`);grip=Tv(`div`,`cg-sheet-grip`);sheets=new Map;cur=null;moreList=Tv(`nav`,`cg-more`);extras=()=>[];quiet=!1;narrow=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`);onLayout=()=>{};constructor(e,t,n){this.root=e,this.path=t,this.tabs=n,this.frame.id=`cg-sheet`,this.frame.setAttribute(`role`,`region`),this.frame.classList.add(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`true`),this.x.type=`button`,this.x.setAttribute(`aria-label`,`Закрыть лист (Esc)`),this.x.title=`Закрыть (Esc)`,this.x.addEventListener(`click`,()=>this.close()),this.grip.setAttribute(`aria-hidden`,`true`),this.grip.append(Tv(`i`));let r=Tv(`header`,`cg-sheet-head`);r.append(this.name,this.x),this.frame.append(this.grip,r,this.body),e.append(this.frame),this.tabs.setAttribute(`role`,`group`),this.tabs.setAttribute(`aria-label`,`Вкладки`),this.pull(),this.moreList.setAttribute(`aria-label`,`Ещё`),this.add({id:`more`,label:`Ещё`,order:95,panel:this.moreList,hint:`Остальные вкладки и переключатели`,shown:()=>this.narrow.matches&&this.moreItems().length>0,open:()=>this.drawMore()}),addEventListener(`keydown`,e=>{if(e.key!==`Escape`||e.metaKey||e.ctrlKey||e.altKey)return;let t=this.outsideShown();(t.length||this.cur)&&(e.preventDefault(),e.stopImmediatePropagation(),t.length?this.closeOutside(t[t.length-1]):this.close())},!0),new MutationObserver(e=>{for(let t of e){let e=t.target;if(t.type===`attributes`?e.matches?.(Cv):!e.closest?.(`.cg-g-marks`)&&(e.closest?.(Cv)||[...t.addedNodes,...t.removedNodes].some(e=>e instanceof Element&&(e.matches(Cv)||!!e.querySelector(Cv))))){this.outsideChanged();return}}}).observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:[`hidden`,`class`]}),addEventListener(`resize`,()=>this.layout()),this.narrow.addEventListener?.(`change`,()=>{this.refresh(),this.layout()})}get current(){return this.cur}get rect(){return this.cur?this.frame.getBoundingClientRect():null}get size(){let e=this.cur?this.frame:this.outsideShown()[0];return e?{w:e.offsetWidth,h:e.offsetHeight,side:!this.narrow.matches}:null}button(e){return this.sheets.get(e)?.tab??null}add(e){this.remove(e.id);let t=Tv(`button`,`cg-dt${e.transient?` cg-dt-transient`:``}`);t.type=`button`,t.dataset.sheet=e.id,t.dataset.order=String(e.order??100),t.append(Tv(`span`,`cg-dt-l`,e.label),Tv(`span`,`cg-dt-s`,e.short??e.label)),e.hint&&(t.title=e.hint),t.setAttribute(`aria-controls`,`cg-sheet`),t.setAttribute(`aria-expanded`,`false`),t.addEventListener(`click`,()=>{this.cur===e.id?this.close():this.open(e.id)});let n=[...this.tabs.children].find(t=>Number(t.dataset.order??100)>(e.order??100));this.tabs.insertBefore(t,n??null),this.sheets.set(e.id,{s:e,tab:t}),this.refresh()}remove(e){let t=this.sheets.get(e);if(!t)return;this.cur===e&&this.close(),t.tab?.remove();let n=typeof t.s.panel==`function`?null:t.s.panel;n&&![...this.sheets.values()].some(e=>e!==t&&e.s.panel===n)&&n.remove(),this.sheets.delete(e)}open(e){let t=this.sheets.get(e);if(!t)return;if(this.cur===e){this.calm(()=>t.s.open?.());return}let n=this.panelOf(t.s);if(!n)return;let r=this.cur?this.sheets.get(this.cur):null;for(let e of this.outsideShown())this.closeOutside(e);this.calm(()=>{r&&this.panelOf(r.s)!==n&&r.s.close?.(),this.cur=e,this.show(n,t.s),t.s.open?.()}),this.after(),this.frame.contains(document.activeElement)||this.x.focus({preventScroll:!0})}close(){let e=this.cur;if(!e)return;let t=this.sheets.get(e),n=this.frame.contains(document.activeElement);this.cur=null,this.calm(()=>t?.s.close?.()),this.hide(),this.after(),n&&t?.tab&&!t.tab.hidden&&t.tab.focus({preventScroll:!0})}toggle(e){this.cur===e?this.close():this.open(e)}renew(e){let t=this.sheets.get(e),n=t?this.panelOf(t.s):null;t&&n&&this.cur===e&&(this.show(n,t.s),this.after())}mark(e){if(this.quiet)return;if(e===null){(this.cur?this.sheets.get(this.cur):null)?.s.room&&(this.cur=null,this.hide(),this.after());return}if(this.cur===e)return;let t=this.sheets.get(e),n=t?this.panelOf(t.s):null;if(!t||!n)return;let r=this.cur?this.sheets.get(this.cur):null;this.calm(()=>{r&&this.panelOf(r.s)!==n&&r.s.close?.()}),this.cur=e,this.show(n,t.s),this.after()}refresh(){for(let[e,{s:t,tab:n}]of this.sheets){if(e===`more`)continue;let r=t.transient?this.cur===e:t.shown?.()??!0;n&&(n.hidden=!r,n.dataset.more=t.more?.()?`1`:``),!r&&this.cur===e&&!t.transient&&this.close()}let e=this.sheets.get(`more`);if(e?.tab){let t=e.s.shown?.()??!1;e.tab.hidden=!t,!t&&this.cur===`more`&&this.close()}this.cur===`more`&&this.drawMore(),this.sync()}moreItems(){let e=[];for(let[t,{s:n}]of this.sheets)t!==`more`&&!n.transient&&(n.shown?.()??!0)&&n.more?.()&&e.push({label:n.title??n.label,run:()=>this.open(t),on:this.cur===t});for(let t of this.extras())e.push({label:t.label,run:()=>{this.close(),t.run()},on:!!t.pressed,...t.href?{href:t.href}:{}});return e}drawMore(){this.moreList.replaceChildren();for(let e of this.moreItems()){let t=e.href?Tv(`a`,`cg-more-it`,e.label):Tv(`button`,`cg-more-it`,e.label);t instanceof HTMLAnchorElement?t.href=e.href:(t.type=`button`,t.addEventListener(`click`,()=>e.run())),e.on&&t.setAttribute(`aria-pressed`,`true`),this.moreList.append(t)}}setPath(e,t){this.path.replaceChildren(),t&&(t.classList.add(`cg-keep`),this.path.append(t));let n=null;for(let t of e)if(t.pressed!==void 0){n||(n=Tv(`span`,`cg-crumb-switch cg-keep`),n.setAttribute(`role`,`group`),n.setAttribute(`aria-label`,`Вид поля`),this.path.childElementCount&&this.path.append(Tv(`i`,`cg-crumb-sep`,`›`)),this.path.append(n));let e=Tv(`button`,`cg-crumb${t.wip?` cg-crumb-wip`:``}`,t.label);e.type=`button`,e.setAttribute(`aria-pressed`,String(t.pressed)),t.wip?(e.disabled=!0,e.title=t.wip,e.append(Tv(`small`,``,` — в работе`))):t.go&&!t.pressed&&e.addEventListener(`click`,()=>t.go()),n.append(e)}else if(n=null,this.path.childElementCount&&this.path.append(Tv(`i`,`cg-crumb-sep${t.keep?` cg-keep`:``}`,`›`)),t.go){let e=Tv(`button`,`cg-crumb${t.keep?` cg-keep`:``}`,t.label);e.type=`button`,e.title=`Назад: ${t.label}`,e.addEventListener(`click`,()=>t.go()),this.path.append(e)}else this.path.append(Tv(`span`,`cg-crumb cg-crumb-here${t.keep?` cg-keep`:``}`,t.label));this.path.hidden=!this.path.childElementCount}panelOf(e){return(typeof e.panel==`function`?e.panel():e.panel)??null}calm(e){let t=this.quiet;this.quiet=!0;try{e()}finally{this.quiet=t}}show(e,t){e.parentElement!==this.body&&this.body.append(e);for(let t of this.body.children)t.classList.toggle(`cg-sheet-on`,t===e);this.frame.classList.toggle(`cg-sheet-room`,!!t.room),this.frame.classList.remove(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`false`),this.frame.setAttribute(`aria-label`,t.title??t.label),this.name.textContent=t.title??t.label,t.room||(this.body.scrollTop=0)}hide(){this.frame.classList.add(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`true`),this.frame.style.removeProperty(`transform`)}after(){this.refresh(),this.layout()}sync(){let e=!!this.cur&&this.cur!==`more`&&!!this.sheets.get(this.cur)?.s.more?.();for(let[t,{tab:n}]of this.sheets){if(!n)continue;let r=this.cur===t||t===`more`&&e&&this.narrow.matches;n.setAttribute(`aria-expanded`,String(this.cur===t)),n.classList.toggle(`cg-dt-on`,r)}}layout(){let e=this.root,t=this.cur?this.frame:this.outsideShown()[0],n=this.narrow.matches;e.classList.toggle(`cg-open-panel`,!!t&&!n),e.classList.toggle(`cg-open-sheet`,!!t&&n),t?(e.style.setProperty(`--panel`,n?`0px`:`${t.offsetWidth}px`),e.style.setProperty(`--sheet-h`,n?`${t.offsetHeight}px`:`0px`),this.onLayout()):(e.style.removeProperty(`--panel`),e.style.removeProperty(`--sheet-h`),this.onLayout())}outsideShown(){return[...this.root.querySelectorAll(Cv)].filter(e=>!e.hidden&&!e.closest(`[hidden]`)&&getComputedStyle(e).display!==`none`)}outsideChanged(){let e=this.outsideShown();for(let t of e){if(t.querySelector(`.cg-sheet-x, ${wv}`))continue;let e=Tv(`button`,`cg-sheet-x cg-outside-x`,`×`);e.type=`button`,e.setAttribute(`aria-label`,`Закрыть (Esc)`),e.title=`Закрыть (Esc)`,e.addEventListener(`click`,()=>this.closeOutside(t)),t.prepend(e)}e.length&&this.cur&&this.close(),this.layout()}closeOutside(e){let t=e.querySelector(wv);t&&t.click(),this.outsideShown().includes(e)&&(e.hidden=!0),e.dispatchEvent(new CustomEvent(`cg-close`,{bubbles:!0})),this.layout()}pull(){let e=null,t=0;this.grip.addEventListener(`pointerdown`,n=>{this.narrow.matches&&this.cur&&(e={y:n.clientY,t:n.timeStamp,id:n.pointerId},t=0,this.grip.setPointerCapture(n.pointerId),this.frame.classList.add(`cg-sheet-drag`))}),this.grip.addEventListener(`pointermove`,n=>{e&&n.pointerId===e.id&&(t=Math.max(0,n.clientY-e.y),this.frame.style.transform=`translateY(${t}px)`)});let n=n=>{if(!e||n.pointerId!==e.id)return;let r=t/Math.max(1,n.timeStamp-e.t)>.6,i=this.frame.getBoundingClientRect().height;e=null,this.frame.classList.remove(`cg-sheet-drag`),t>i*.25||r&&t>24?this.close():this.frame.style.removeProperty(`transform`)};this.grip.addEventListener(`pointerup`,n),this.grip.addEventListener(`pointercancel`,n)}},Dv=(e,t,n,r)=>{let i=e%10,a=e%100;return i===1&&a!==11?t:i>=2&&i<=4&&(a<12||a>14)?n:r},Ov=class{host;ix;grounds;element=document.createElement(`aside`);kick=document.createElement(`p`);go=document.createElement(`button`);label=document.createElement(`span`);how=document.createElement(`p`);mode=``;battle=``;top=-1;constructor(e,t,n,r){this.host=e,this.ix=t,this.grounds=n;let i=this.element;i.className=`cg-entry`,i.setAttribute(`aria-label`,`Фильм`),this.kick.className=`cg-entry-kick`,this.go.type=`button`,this.go.className=`cg-entry-go`;let a=document.createElement(`i`);a.setAttribute(`aria-hidden`,`true`),this.go.append(a,this.label),this.how.className=`cg-entry-how`,this.go.addEventListener(`click`,()=>{this.mode===`watch`?r.watch():this.mode===`ground`&&r.ground(this.battle)}),i.append(this.kick,this.go,this.how),i.hidden=!0,e.append(i),addEventListener(`resize`,()=>{this.top=-1})}update(e,t){let n=this.ix,r=n.chapters[e.chapterIndex],i=n.beats[1]?.t??.05,a=[...n.fields.values()].find(e=>e.chapterId===r.id&&this.grounds.has(e.id)),o=!t&&(e.t<i||e.t>=.999)?`watch`:a?`ground`:``;if(o!==this.mode||a&&a.id!==this.battle){if(this.mode=o,this.battle=a?.id??``,o===`watch`){let t=n.chapters.length,r=Math.max(1,Math.round(n.seconds/60));this.kick.textContent=`Фильм · ${t} ${Dv(t,`глава`,`главы`,`глав`)} · ${r} мин`,this.label.textContent=e.t>=.999?`Смотреть фильм сначала`:`Смотреть фильм`,this.how.textContent=`Пробел — пауза, колесо — от сцены к сцене`,this.go.title=`Главы войны одна за другой: карта, люди, слова очевидцев`}else if(o===`ground`&&a){let e=a.phases;this.kick.textContent=`${a.name}\u00a0· ${e}\u00a0${Dv(e,`фаза`,`фазы`,`фаз`)}\u00a0по\u00a0источникам`,this.label.textContent=`На землю 1:1 — фильм боя`,this.how.textContent=`Общий план, глазами частей, за колонной, со ставки`,this.go.title=`Рельеф поля в натуральную величину; бой идёт по часам источников`}this.element.hidden=!o,this.top=-1}o&&this.top<0&&this.place()}place(){let e=this.host.querySelector(`.cg-title`);if(!e)return;let t=e.getBoundingClientRect(),n=this.host.getBoundingClientRect();t.height&&(this.top=Math.round(t.bottom-n.top),this.element.style.top=`calc(${this.top}px + 1.6rem)`)}},kv=/(дн[яеь]|день|дат[ауы])[^;]*\sне\s+(назван|называ|указ|совпа)|день и час не назван|по второму прочтению|в прочтениях не совпал/,Av=/час\S*\s+не\s+(назван|указан)|^\s*(весь\s+)?день(?![а-яё])|день склонялся|^\s*(утро|вечер|ночь)(?![а-яё])/;function jv(e){let t=(e.timeLabel??``).toLowerCase().trim();return t?kv.test(t)?`month`:Av.test(t)&&!/\d{1,2}[:.]\d{2}|\d{1,2}\s*час/.test(t)?`day`:`hour`:`hour`}function Mv(e,t){let n=(e.timeLabel??``).split(/[;,(]/)[0].trim();return/\d{4}\s*г\./.test(n)?n:t}var Nv=e=>{let t=(e%1440+1440)%1440;return`${String(Math.floor(t/60)).padStart(2,`0`)}:${String(Math.round(t%60)).padStart(2,`0`)}`},Pv=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r},Fv=class{dual;act;element=Pv(`section`,`cg-fb`);strip=Pv(`section`,`cg-ts`);slot=Pv(`div`,`cg-ts-slot`);seconds=Pv(`small`,`cg-ts-sec`);title=Pv(`h2`);date=Pv(`p`);phase=Pv(`p`,`cg-fb-phase`);list=Pv(`ol`,`cg-fb-list`);play=Pv(`button`,`cg-play cg-ts-play`);time=Pv(`button`,`cg-ts-time`);day=Pv(`span`,`cg-ts-day`);hhmm=Pv(`b`);range=Pv(`input`,`cg-fb-range`);ticks=Pv(`div`,`cg-fb-ticks`);battle=null;stamps=[];timer=0;live=null;value=0;constructor(e,t,n,r){this.dual=t,this.act=r;let i=this.strip;i.hidden=!0,i.setAttribute(`role`,`group`),i.setAttribute(`aria-label`,`Время сражения`),this.play.type=`button`,this.play.setAttribute(`aria-label`,`Пустить часы сражения (пробел)`),this.play.title=`Пуск и пауза (пробел)`,this.play.append(Pv(`i`)),this.play.addEventListener(`click`,()=>{this.toggle(),this.act.touched()});let a=e=>{let t=Pv(`button`,`cg-ts-step`,e>0?`›`:`‹`);return t.type=`button`,t.setAttribute(`aria-label`,e>0?`Следующая фаза (PageDown)`:`Предыдущая фаза (PageUp)`),t.title=t.getAttribute(`aria-label`),t.addEventListener(`click`,()=>{this.step(e),this.act.touched()}),t};this.time.type=`button`,this.time.title=`Ход сражения: все фазы по часам`,this.time.append(this.day,this.hhmm,this.seconds),this.time.addEventListener(`click`,()=>{this.act.phases?.(),this.act.touched()}),this.range.type=`range`,this.range.step=`5`,this.range.setAttribute(`aria-label`,`Час сражения`),this.range.addEventListener(`input`,()=>{this.stop(),this.setMinutes(Number(this.range.value)),this.act.touched()});let o=Pv(`div`,`cg-fb-track cg-ts-track`);o.append(this.range,this.ticks),this.ticks.className=`cg-fb-ticks`,i.append(this.play,a(-1),this.time,a(1),o,this.slot),e.append(i);let s=this.element;s.hidden=!0,s.setAttribute(`aria-label`,`Часы сражения`);let c=Pv(`header`);c.append(Pv(`p`,`cg-fb-kick`,`Поле боя · схема по описаниям источников`),this.title,this.date);let l=Pv(`div`,`cg-fb-key`);for(let e of n){let t=Pv(`span`),n=Pv(`i`);n.style.background=e.colour,t.append(n,e.name),l.append(t)}let u=(e,t,n=!1)=>{let r=Pv(`span`);r.innerHTML=`<svg viewBox="0 0 22 13" aria-hidden="true"><rect x=".5" y=".5" width="21" height="12" fill="none" stroke="currentColor"/>${e?`<path d="${e}" stroke="currentColor" fill="none"/>`:``}${n?`<circle cx="11" cy="6.5" r="2.4" fill="currentColor"/>`:``}</svg>`,r.append(t),l.append(r)};u(`M.5 .5L21.5 12.5M21.5 .5L.5 12.5`,`пехота`),u(`M.5 12.5L21.5 .5`,`конница`),u(``,`артиллерия`,!0);let d=Pv(`p`,`cg-fb-note`,`Схема по описаниям источников, а не съёмка местности: места частей и укреплений приблизительны. Пунктир — путь части, стрелка — её следующее движение.`),f=Pv(`button`,`cg-link`,`Части, ставки, потери`);f.type=`button`,f.addEventListener(`click`,()=>{this.battle&&this.act.details(this.battle.id)});let p=Pv(`div`,`cg-fb-links`);p.append(f);let m=Pv(`h3`,`cg-fb-h`,`Ход сражения по часам`);s.append(c,this.phase,m,this.list,l,d,p)}get active(){return!this.strip.hidden}get phaseMinutes(){return this.stamps.map(e=>e.m)}phaseAt(e){let t=null;for(let n of this.stamps)n.m<=e&&(t=n);return t}toggle(){this.live?this.live.toggle():this.timer?this.stop():this.start()}setLive(e){this.stop(),this.live=e,this.seconds.textContent=``,this.strip.classList.toggle(`cg-ts-live`,!!e)}showPlaying(e){this.play.classList.toggle(`cg-playing`,e),this.play.setAttribute(`aria-label`,e?`Пауза (пробел)`:`Пустить часы сражения (пробел)`)}reveal(){let e=this.list.querySelector(`.cg-fb-now`),t=this.element.closest(`.cg-sheet-body`);e&&t&&(t.scrollTop=Math.max(0,e.offsetTop-t.offsetTop-t.clientHeight/2+e.offsetHeight/2))}step(e){let t=this.value,n=this.phaseMinutes,r=e>0?n.find(e=>e>t):[...n].reverse().find(e=>e<t);r!==void 0&&(this.stop(),this.setMinutes(r))}show(e,t){this.battle=e;let n=l(e.date.start),r=(e,t)=>(t?l(t)-n:0)*1440+Number(e.slice(0,2))*60+Number(e.slice(3,5)),i=[...e.phases.map(e=>r(e.time,e.date)),...e.units.flatMap(e=>e.positions.map(e=>r(e.time,e.date)))],a=Math.min(...i),o=Math.max(...i);this.range.min=String(a),this.range.max=String(o);let s=[`январь`,`февраль`,`март`,`апрель`,`май`,`июнь`,`июль`,`август`,`сентябрь`,`октябрь`,`ноябрь`,`декабрь`];this.stamps=e.phases.map(e=>{let t=r(e.time,e.date),i=u(n+Math.floor(t/1440));return{m:t,label:e.timeLabel??e.time,title:e.title,text:e.text,day:Math.floor(t/1440),known:jv(e),month:Mv(e,`${s[Number(i.slice(5,7))-1]} ${i.slice(0,4)} г.`)}}).sort((e,t)=>e.m-t.m),this.title.textContent=e.name,this.date.textContent=_(e.date.start,e.date.end,` г.`,this.dual),this.ticks.replaceChildren(),this.list.replaceChildren();let c=new Set(this.stamps.map(e=>e.day)),d=null;for(let e of this.stamps){let t=Pv(`button`,`cg-fb-tick`);t.type=`button`,t.style.left=`${((e.m-a)/Math.max(1,o-a)*100).toFixed(2)}%`,t.title=`${e.label} — ${e.title}`,t.setAttribute(`aria-label`,t.title),t.addEventListener(`click`,()=>{this.stop(),this.setMinutes(e.m),this.act.touched()}),this.ticks.append(t),c.size>1&&e.day!==d&&(d=e.day,this.list.append(Pv(`li`,`cg-fb-day`,_(u(n+e.day),void 0,` г.`,this.dual))));let r=Pv(`li`),i=Pv(`button`,`cg-fb-stop`);i.type=`button`,i.append(Pv(`span`,`cg-fb-at`,e.label),Pv(`span`,`cg-fb-what`,e.title)),i.addEventListener(`click`,()=>{this.stop(),this.setMinutes(e.m),this.act.touched()}),r.append(i),this.list.append(r)}this.element.hidden=!1,this.strip.hidden=!1;let f=t??this.stamps.find(e=>e.m>=0)?.m??this.stamps[0]?.m??a;return this.setMinutes(f),f}hide(){this.stop(),this.element.hidden=!0,this.strip.hidden=!0,this.battle=null}setMinutes(e){let t=Number(this.range.min),n=Number(this.range.max);this.value=Math.min(n,Math.max(t,e)),this.range.value=String(this.value);let r=this.battle,i=null;for(let e of this.stamps)e.m<=this.value&&(i=e);let a=i?.known??`hour`,o=r?u(l(r.date.start)+Math.floor(this.value/1440)):null,s=a!==`hour`||!!(o&&r&&o!==r.date.start);if(this.day.textContent=a===`month`?i.month:s&&o?_(o,void 0,``,this.dual):``,this.day.hidden=!s,this.hhmm.textContent=a===`hour`?Nv(this.value):``,this.hhmm.hidden=a!==`hour`,this.time.classList.toggle(`cg-ts-noclock`,a!==`hour`),this.phase.replaceChildren(),i){let e=Pv(`b`,``,`${i.label} · ${i.title}. `);this.phase.append(e,document.createTextNode(i.text))}this.time.setAttribute(`aria-label`,`${[s?this.day.textContent:``,a===`hour`?Nv(this.value):``].filter(Boolean).join(`, `)}${i?` — ${i.title}`:``}. Все фазы по часам`);for(let[e,t]of[...this.ticks.children].entries())t.classList.toggle(`cg-fb-tick-on`,this.stamps[e]===i);let c=0;for(let e of this.list.children){if(e.classList.contains(`cg-fb-day`))continue;let t=this.stamps[c++]===i;e.classList.toggle(`cg-fb-now`,t),t?e.setAttribute(`aria-current`,`step`):e.removeAttribute(`aria-current`)}this.act.minutes(this.value)}start(){this.play.classList.add(`cg-playing`),Number(this.range.value)>=Number(this.range.max)&&this.setMinutes(Number(this.range.min)),this.timer=window.setInterval(()=>{let e=this.value+5;e>Number(this.range.max)?this.stop():this.setMinutes(e)},180)}stop(){this.timer&&=(clearInterval(this.timer),0),this.live||this.play.classList.remove(`cg-playing`)}},Iv=`\xA0`,Lv=` `,Rv=e=>String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g,Lv);function zv(e,t){let n=e=>Math.abs(e).toFixed(2).replace(`.`,`,`);return`${n(e)}°${Iv}${e>=0?`с.`:`ю.`}${Iv}ш. ${n(t)}°${Iv}${t>=0?`в.`:`з.`}${Iv}д.`}var Bv=[``,`I`,`II`,`III`,`IV`,`V`,`VI`,`VII`,`VIII`,`IX`,`X`,`XI`,`XII`,`XIII`,`XIV`,`XV`,`XVI`,`XVII`,`XVIII`,`XIX`,`XX`],Vv=e=>Bv[e]??String(e),Hv=e=>e.replace(/ ([—–])/g,`${Iv}$1`).replace(/(?<=^|[\s(«„"])([вВкКсСуУоОиИаАяЯ]) /g,`$1${Iv}`).replace(/(?<=(?:^|[\s(«„"])[А-ЯЁA-Z]\.) (?=[А-ЯЁA-Z])/g,Iv).replace(/(?<=(?:^|[\s(«„"])до) (?=н\.)/g,Iv).replace(/(?<=(?:^|[\s(«„"\u00a0])н\.) (?=э\.)/g,Iv).replace(/(?<=\d) (?=(?:гг?|см|мм|м|км|кг|т|л)\.?(?![А-Яа-яЁё]))/g,Iv).replace(/(?<=(?:^|[\s(«„"\u00a0–—-])[IVXL]+) (?=вв?\.)/g,Iv).replace(/([№§]) (?=\d)/g,`$1${Iv}`),Uv=[`home`,`people`,`forces`,`weapons`,`uniforms`,`docs`,`battles`,`chronicle`,`sources`,`textbook`,`articles`,`archive`,`lessons`,`epoch`];function Wv(e){switch(e.kind){case`day`:return`v`;case`exam`:return`x`;case`doc`:return`n-${e.id}`;case`person`:return`p-${e.id}`;case`unit`:return`u-${e.id}`;case`weapon`:return`w-${e.id}${e.with?`--${e.with}`:``}`;case`uniform`:return`f-${e.id}${e.with?`--${e.with}`:``}`;case`battle`:return`b-${e.id}`;case`event`:return`e-${e.id}`;case`index`:return`i-${e.what}`}}function Gv(e){let t=e.replace(/^#/,``);if(t===`v`)return{kind:`day`};if(t===`x`)return{kind:`exam`};let n=/^([nupwfbei])-(.+)$/.exec(t);if(!n)return null;let r=n[2];try{r=decodeURIComponent(r)}catch{return null}let i=e=>{let[t,n]=r.split(`--`);return n?{kind:e,id:t,with:n}:{kind:e,id:r}};switch(n[1]){case`n`:return{kind:`doc`,id:r};case`p`:return{kind:`person`,id:r};case`u`:return{kind:`unit`,id:r};case`w`:return i(`weapon`);case`f`:return i(`uniform`);case`b`:return{kind:`battle`,id:r};case`e`:return{kind:`event`,id:r};case`i`:return Uv.includes(r)?{kind:`index`,what:r}:{kind:`index`,what:`home`}}return null}function Kv(e,t){let n=new Map;for(let r of e.gridOf(t))n.set(r.regionId,(n.get(r.regionId)??0)+1);let r=[];for(let i of e.regions){let a=n.get(i.id),o=e.regionPlace(i.id,t);a&&o&&r.push({id:i.id,name:i.name,count:a,lat:o.coord.lat,lng:o.coord.lng})}return r}var qv=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r},Jv=class{act;element=qv(`aside`,`cg-st`);list=qv(`ul`,`cg-st-list`);all=qv(`button`,`cg-st-all`,`Весь день`);key=``;lines=[];constructor(e,t){this.act=t;let n=this.element;n.classList.add(`cg-st-${e}`),n.setAttribute(`aria-label`,`В это же время`),n.hidden=!0;let r=qv(`p`,`cg-st-kick`);r.append(qv(`span`,``,`В это же время`),this.all),this.all.type=`button`,this.all.hidden=!0,this.all.title=`Что ещё происходило в этот день: документы, свидетели, отклики со всех мест`,this.all.addEventListener(`click`,e=>{e.stopPropagation(),this.act.all()}),n.append(r,this.list);for(let e of[`pointerdown`,`wheel`,`dblclick`])n.addEventListener(e,e=>e.stopPropagation())}set(e,t){if(t!==this.key){this.key=t,this.lines=e,this.list.replaceChildren();for(let t of e){let e=qv(`li`),n=qv(`button`,`cg-st-line`);if(n.type=`button`,t.person?.figure){let e=qv(`span`,`cg-st-medal`);e.innerHTML=Sg(t.person,`st-${t.person.id}`),n.append(e)}let r=qv(`span`,`cg-st-words`);r.append(qv(`b`,``,t.place)),t.when&&r.append(qv(`i`,`cg-st-when`,t.when)),r.append(qv(`span`,``,t.text)),n.append(r),n.title=`${t.place}${t.when?`, ${t.when}`:``}: ${t.text}`,n.addEventListener(`click`,e=>{e.stopPropagation(),this.act.go(t)}),e.append(n),this.list.append(e)}this.element.hidden=!e.length,this.element.classList.remove(`cg-st-on`),this.element.offsetWidth,this.element.classList.add(`cg-st-on`)}}paused(e){this.all.hidden=!e||!this.lines.length}get shown(){return!this.element.hidden&&this.lines.length>0}clear(){this.key=``,this.lines=[],this.list.replaceChildren(),this.element.hidden=!0,this.all.hidden=!0}},Yv=.16,Xv=(e,t)=>{let n=e.beats[t].t,r=e.beats[t+1]?.t??1;return r-(r-n)*e.beats[t].travel};function Zv(e,t){let n=e.beats.length;if(n<2)return e.beats[0]?.t??0;let r=O(t,0,n-1),i=Math.min(n-2,Math.floor(r)),a=r-i,o=e.beats[i].t,s=e.beats[i+1].t,c=Xv(e,i);return a<.16?k(o,c,a/Yv):k(c,s,(a-Yv)/.84)}function Qv(e,t){let n=e.beats.length;if(n<2)return 0;let r=0;for(;r<n-2&&e.beats[r+1].t<=t;)r++;let i=e.beats[r].t,a=e.beats[r+1].t,o=Xv(e,r);return t>=a?r+1:t<o?r+Yv*O((t-i)/(o-i)):r+Yv+.84*O((t-o)/(a-o))}function $v(e,t,n){let r=e.beats.length,i=Math.floor(O(t,0,r-1)),a=t-i;return O((n>0?a>.2:n<0?a>.8:a>=.5)?i+1:i,0,r-1)}var ey=360,ty=240,ny=class{ix;clock;act;u=0;live=!1;direction=0;timer=0;constructor(e,t,n,r){this.ix=t,this.clock=n,this.act=r,e.addEventListener(`wheel`,e=>{if(e.target?.closest(`.cg-panel,.cg-top,.cg-ts,.cg-g-inspect,.cg-person-card,.cg-spotcard`))return;if(e.preventDefault(),e.ctrlKey||r.field?.()){let t=e.deltaMode===1?32:e.deltaMode===2?innerHeight:1;r.zoom(e.deltaY*t,e.clientX,e.clientY);return}let t=e.deltaMode===1?e.deltaY*32:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;this.push(t/ey)},{passive:!1})}drag(e){this.push(-e/(innerHeight*.55))}dragEnd(e){if(this.live){if(Math.abs(e)>.45&&(this.direction=e<0?1:-1),Math.abs(e)>.45){let e=Math.floor(this.u);this.u=this.direction>0?Math.max(this.u,e+.21):Math.min(this.u,e+.79)}this.rest()}}push(e){e&&(this.live||=(this.u=Qv(this.ix,this.clock.t),!0),this.direction=Math.sign(e),this.u=O(this.u+O(e,-.6,.6),0,this.ix.beats.length-1),this.act.release(),this.act.touched(),this.clock.scrubTo(Zv(this.ix,this.u)),clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.rest(),ty))}rest(){clearTimeout(this.timer),this.live&&(this.live=!1,this.clock.glideTo(this.ix.beats[$v(this.ix,this.u,this.direction)].t),this.act.touched())}},ry=`ChronoGlobe`,iy=`(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)`,ay=`\\d{1,2}(?:–\\d{1,2})?`,oy=RegExp(`^((?:${ay} )?(?:${iy} )?(?:\\(${ay}(?: ${iy})?\\) )?(?:${iy} )?\\d{4} года?)(?:, ([^.«»]{2,60}?))?\\. (?=[А-ЯЁ«])`);function sy(e){let t=oy.exec(e);if(!t)return{stamp:``,text:e};let n=t[1],r=t[2]?.trim();return{stamp:r?`${r[0].toUpperCase()}${r.slice(1)} · ${n}`:n,text:e.slice(t[0].length)}}var $=(e,t,n)=>{let r=document.createElement(e);return r.className=t,n!==void 0&&(r.textContent=n),r},cy=class{ix;canvas=$(`canvas`,`cg-gl`);labels=$(`div`,`cg-labels`);timeline=$(`footer`,`cg-tl`);top=$(`nav`,`cg-top`);path=$(`div`,`cg-path`);tabs=$(`div`,`cg-dtabs`);tools=$(`div`,`cg-tools`);home;lessonButton=$(`button`,`cg-tool cg-link-lesson`,`Проектор`);lessonExit=$(`button`,`cg-lesson-exit`,`Проектор · H — выйти`);onSources=()=>{};onSceneArt=()=>{};art=$(`button`,`cg-depth-btn cg-depth-art`);onQuote=()=>{};extraKeep=()=>[];root;title=$(`header`,`cg-title`);kick=$(`div`,`cg-kick`);h1=$(`h1`,`cg-h1`);sub=$(`p`,`cg-sub`);film=$(`section`,`cg-film`);cap=$(`p`,`cg-cap`);air=$(`p`,`cg-air`);what=$(`dd`,``);whereName=$(`span`,`cg-where-name`);whereAt=$(`em`,``);when=$(`span`,``);hour=$(`em`,``);army=$(`dd`,``);armyCell=$(`div`,`cg-cell cg-army`);loader=$(`div`,`cg-load`);bar=$(`i`,``);loadNote=$(`p`,``,`Загрузка рельефа`);waitLine=$(`p`,`cg-wait`);hint=$(`p`,`cg-hint`);quote=$(`button`,`cg-quote`);quoteText=$(`span`,`cg-quote-text`);quoteBy=$(`span`,`cg-quote-by`);words=[];shownWords=-1;quoteNode=null;shownKey=-1;shownChapter=-1;narrow=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`);cache=new Map;rects=[];rectsStale=!0;constructor(e,t){this.ix=t,this.root=$(`div`,`cg`),this.canvas.setAttribute(`aria-label`,`Глобус: ход кампании на карте`),this.title.append(this.kick,this.h1,this.sub);let n=this.top;if(n.setAttribute(`aria-label`,`Главное окно`),/\/chrono\/(?:index\.html)?$/.test(location.pathname)){let e=$(`a`,`cg-crumb cg-home`,`Subhasta`);e.href=`../`,e.title=`Терминал и атлас Subhasta`,this.home=e}else this.home=null;this.tools.append(this.lessonButton),n.append(this.path,this.tabs,this.tools),this.lessonButton.type=`button`,this.lessonButton.title=`Проектор: крупно и без вкладок — только картина, время и одна строка (клавиша H)`,this.lessonButton.setAttribute(`aria-pressed`,`false`),this.lessonExit.type=`button`,this.quote.type=`button`,this.quote.hidden=!0,this.quote.append(this.quoteText,this.quoteBy),this.quote.addEventListener(`click`,()=>{this.quoteNode&&this.onQuote(this.quoteNode.id)});let r=$(`dl`,`cg-triad`),i=(e,t,n=`cg-cell`)=>{let r=$(`div`,n);return r.append($(`dt`,``,e),t),r},a=$(`dd`,``);a.append(this.whereName,this.whereAt);let o=$(`dd`,``);o.append(this.when,this.hour),this.armyCell.append($(`dt`,``),this.army),r.append(i(`Что`,this.what),i(`Где`,a),i(`Когда`,o),this.armyCell);let s=$(`div`,`cg-depth`),c=$(`button`,`cg-depth-btn`,`Подробнее`),l=$(`button`,`cg-depth-btn`,`Источники`);c.type=`button`,l.type=`button`,c.setAttribute(`aria-expanded`,`false`),c.addEventListener(`click`,()=>{let e=this.root.classList.toggle(`cg-brief`);c.textContent=e?`Подробнее`:`Кратко`,c.setAttribute(`aria-expanded`,String(!e)),this.rectsStale=!0,this.touched()}),l.addEventListener(`click`,()=>this.onSources()),this.art.type=`button`,this.art.hidden=!0,this.art.addEventListener(`click`,e=>{e.stopPropagation(),this.onSceneArt(),this.touched()}),s.append(c,l,this.art),this.root.classList.add(`cg-brief`),this.film.append(this.cap,s,this.air,r);let u=$(`div`,`cg-load-in`),d=$(`div`,`cg-load-bar`);d.append(this.bar),u.append($(`div`,`cg-kick`,ry),$(`div`,`cg-load-name`,t.pkg.title),d,this.loadNote),this.loader.append(u),setTimeout(()=>this.touched(),15e3),this.hint.textContent=matchMedia(`(pointer: coarse)`).matches?`Вбок — облёт · вверх — по фильму`:`Тяните глобус — облёт · колесо — по фильму · пробел — пуск`,this.waitLine.hidden=!0,this.waitLine.setAttribute(`role`,`status`),this.root.append(this.canvas,$(`div`,`cg-grade`),$(`div`,`cg-grain`),this.labels,this.title,n,this.quote,this.film,this.hint,this.timeline,this.lessonExit,this.waitLine,this.loader),e.append(this.root),addEventListener(`resize`,()=>{this.rectsStale=!0})}get element(){return this.root}stale(){this.rectsStale=!0}progress(e){this.bar.style.transform=`scaleX(${Math.min(1,Math.max(.04,e)).toFixed(3)})`}ready(){this.root.classList.add(`cg-ready`),setTimeout(()=>this.loader.remove(),900),this.rectsStale=!0}fail(e,t=!1){let n=this.loadNote,r=this.loader;if((!this.loader.isConnected||this.root.classList.contains(`cg-ready`))&&(r=document.querySelector(`.cg-fatal`)??$(`div`,`cg-load cg-fatal`),n=r.querySelector(`p`)??r.appendChild($(`p`,``)),r.isConnected||document.body.append(r)),r.classList.add(`cg-failed`),n.textContent=e,t&&!r.querySelector(`.cg-reload`)){let e=$(`button`,`cg-reload`,`Обновить страницу`);e.type=`button`,e.addEventListener(`click`,()=>location.reload()),n.after(e)}}recovered(){this.loader.classList.remove(`cg-failed`),this.loadNote.textContent=`Загрузка рельефа`,document.querySelector(`.cg-fatal`)?.remove()}wait(e){this.waitLine.textContent=e??``,this.waitLine.hidden=!e}sceneArt(e){let t=e?e.thumb:``;if(this.art.dataset.key===t)return;if(this.art.dataset.key=t,this.art.hidden=!e,!e){this.art.replaceChildren();return}let n=document.createElement(`img`);n.src=e.thumb,n.alt=``,n.decoding=`async`,n.loading=`lazy`,this.art.replaceChildren(n,document.createTextNode(`Картина к сцене`)),this.art.title=`${e.title} — открыть крупно`,this.art.setAttribute(`aria-label`,`Картина к сцене: ${e.title}`),this.rectsStale=!0}touched(){this.hint.classList.add(`cg-off`)}caption(e){if(this.cache.get(this.cap)===e)return;this.cache.set(this.cap,e);let{stamp:t,text:n}=sy(e);if(!t){this.cap.textContent=Hv(e);return}let r=$(`span`,`cg-stamp`,Hv(t));this.cap.replaceChildren(r,document.createTextNode(Hv(n)))}set(e,t){this.cache.get(e)!==t&&(this.cache.set(e,t),e.textContent=Hv(t))}update(e){let t=e.key,n=t.chapter;if(e.chapterIndex!==this.shownChapter){this.shownChapter=e.chapterIndex,this.set(this.kick,`Глава ${Vv(n.order)} из ${Vv(this.ix.chapters.length)} · ${n.subtitle}`),this.set(this.h1,n.title),this.h1.style.setProperty(`--h1-len`,String(Math.max(...n.title.split(/\s+/).map(e=>e.length)))),this.set(this.sub,n.dateDisplay);let t=n.sensorySummary.weather;if(this.air.replaceChildren(),t){let e=document.createElement(`b`);e.textContent=`Погода`,this.air.append(e,t)}this.rectsStale=!0}t.index!==this.shownKey&&(this.shownKey=t.index,this.air.hidden=!n.sensorySummary.weather||e.where.name!==n.place.name,this.caption(e.caption),this.set(this.what,e.what),this.set(this.whereName,e.where.modernName?`${e.where.name} · ныне ${e.where.modernName}`:e.where.name),this.setQuote(e.quote),this.rectsStale=!0),this.revealQuote(e);let r=e=>(e*e*(3-2*e)).toFixed(3);this.title.style.opacity=r(e.chapterTitles),this.title.style.setProperty(`--cg-in`,r(e.chapterTitles)),this.cap.style.opacity=this.what.style.opacity=this.whereName.style.opacity=r(e.titles),this.cap.style.setProperty(`--cg-in`,r(e.titles)),this.air.style.opacity=r(e.titles),this.set(this.whereAt,zv(e.at.lat,e.at.lng)),this.set(this.when,e.when),this.set(this.hour,e.hour??``),this.hour.hidden=!e.hour;let i=e.strength;if(this.armyCell.hidden=!i,i){let e=this.armyCell.firstElementChild,t=this.ix.pkg.strengthCounter;this.set(e,t?.label??``);let n=Rv(i.total),r=`${n}|${i.main}`;if(this.cache.get(this.army)!==r){this.cache.set(this.army,r);let e=document.createElement(`small`);e.textContent=`${t?.mainLabel??``} ${Rv(i.main)}`,this.army.replaceChildren(n,e)}}}setQuote(e){if(this.quoteNode=e?.excerpt?e:null,this.quote.hidden=!this.quoteNode,this.hint.classList.toggle(`cg-yield`,!!this.quoteNode),this.words=[],this.shownWords=-1,!this.quoteNode)return;let t=this.quoteNode.excerpt,n=this.quoteNode.date;this.quoteText.replaceChildren(),this.quoteText.lang=t.translation?`ru`:t.lang,(t.translation?.text??t.text).split(`
`).forEach((e,t)=>{t&&this.quoteText.append(document.createElement(`br`));for(let t of e.split(/\s+/).filter(Boolean)){let e=document.createElement(`span`);e.textContent=t,this.words.push(e),this.quoteText.append(e,` `)}});let r=n.precision===`year`?`${n.start.slice(0,4)} г.`:n.precision===`day`||n.precision===`hour`?_(n.start,n.end,` г.`,this.ix.dual):y(n.start,n.end,` г.`,this.ix.dual),i=this.ix.provenance(this.quoteNode.provenance),a=i.source_type===`memoir`||i.source_type===`literary_work`?cg(i.title):``;this.quoteBy.textContent=[[t.speaker,t.addressee].filter(Boolean).join(` — `),a?`«${a}»`:``,r].filter(Boolean).join(` · `),this.quote.setAttribute(`aria-label`,`${t.translation?.text??t.text} — ${this.quoteBy.textContent}. Открыть источник`)}revealQuote(e){if(!this.quoteNode)return;this.quote.style.opacity=e.titles.toFixed(3);let t=this.words.length,n=e.flight>0?t:Math.round(O((e.held-.06)/.5)*t);n!==this.shownWords&&(this.shownWords=n,this.words.forEach((e,t)=>e.classList.toggle(`cg-up`,t<n)),this.quoteBy.classList.toggle(`cg-up`,n>=t))}keep(){if(!this.rectsStale)return this.rects;this.rectsStale=!1,this.quote.style.top=this.narrow.matches?`${Math.round(this.title.getBoundingClientRect().bottom+12)}px`:``;let e=[];for(let t of[this.kick,this.h1,this.sub,this.cap,this.air,this.film.lastElementChild,this.timeline,this.top,this.quote,this.lessonExit]){if(!t||t.hidden||getComputedStyle(t).visibility===`hidden`)continue;let n=t.getBoundingClientRect();n.width&&n.height&&e.push({x:n.left-8,y:n.top-6,w:n.width+16,h:n.height+12})}if(getComputedStyle(this.top).visibility!==`hidden`){let t=this.top.getBoundingClientRect();t.height&&e.push({x:0,y:0,w:innerWidth,h:t.bottom+8})}if(getComputedStyle(this.timeline).visibility!==`hidden`){let t=this.timeline.getBoundingClientRect();e.push({x:0,y:t.top-10,w:innerWidth,h:innerHeight-t.top+10})}let t=document.querySelector(`.cg-switch[data-mode=globe] .cg-switch-toggle`);if(t&&getComputedStyle(t).display!==`none`){let n=t.getBoundingClientRect();n.width&&n.height&&e.push({x:n.left-8,y:n.top-6,w:n.width+16,h:n.height+12})}return e.push(...this.extraKeep()),this.rects=e}},ly=class{ix;act;track=document.createElement(`div`);done=document.createElement(`i`);head=document.createElement(`i`);play=document.createElement(`button`);now=document.createElement(`div`);spans=[];chapter=-1;playing=null;lastT=-1;names=null;labels=[];fitW=-1;fitCh=-2;oneYear=!1;widths=new Map;fontKey=``;constructor(e,t,n){this.ix=t,this.act=n,globalThis.document?.fonts?.addEventListener?.(`loadingdone`,()=>{this.widths.clear(),this.fitW=-1}),this.play.type=`button`,this.play.className=`cg-play`,this.play.append(document.createElement(`i`)),this.play.addEventListener(`click`,()=>{n.touched(),n.toggle()}),this.track.className=`cg-track`,this.track.tabIndex=0,this.track.setAttribute(`role`,`slider`),this.track.setAttribute(`aria-label`,`Линия времени`),this.track.setAttribute(`aria-valuemin`,`0`),this.track.setAttribute(`aria-valuemax`,`100`);let r=document.createElement(`div`);r.className=`cg-line`,this.done.className=`cg-done`,this.head.className=`cg-head`,r.append(this.done);for(let e of t.beats){let t=document.createElement(`i`);t.className=e.beatInChapter?`cg-tick`:`cg-tick cg-tick-ch`,t.style.left=`${(e.t*100).toFixed(3)}%`,r.append(t)}let i=document.createElement(`i`);i.className=`cg-tick cg-tick-ch`,i.style.left=`100%`,r.append(i),r.append(this.head);let a=document.createElement(`div`);a.className=`cg-marks`,n.scene&&eg(t.pkg.eraId).then(e=>{for(let r of e?.scenes??[]){let e=l(r.date)+.5,i=t.dayOfT(0),o=t.dayOfT(1),s=e<i?0:e>o?1:null,c=document.createElement(`button`);c.type=`button`,c.className=s===null?`cg-scene-tick`:`cg-scene-tick cg-scene-tick-out`,c.style.left=`${((s??t.tOfDay(e))*100).toFixed(3)}%`,c.title=`Сцена по картине: ${r.title}${s===null?``:` — ${h(r.date,` г.`,t.dual)}, ${s===0?`до начала`:`после конца`} фильма`}`,c.setAttribute(`aria-label`,c.title),c.addEventListener(`pointerdown`,e=>e.stopPropagation()),c.addEventListener(`click`,()=>{n.touched(),n.scene?.(r.id)}),a.append(c)}});let o=document.createElement(`div`);o.className=`cg-spans`;let s=t.chapters.map(e=>[e.date.start.slice(0,4),(e.date.end??e.date.start).slice(0,4)]),c=new Set(s.flat()).size===1;this.oneYear=c,t.chapters.forEach((e,t)=>{let r=document.createElement(`button`);r.type=`button`,r.className=e.timelineStart>.78?`cg-span cg-span-end`:`cg-span`,r.style.left=`${(e.timelineStart*100).toFixed(3)}%`,r.style.width=`${((e.timelineEnd-e.timelineStart)*100).toFixed(3)}%`;let i=document.createElement(`b`);i.textContent=e.title;let a=e.dateDisplay.replace(/\s*\d{4}\s*г\.$/,``),l=!c&&(t===0||s[t-1][0]!==s[t][0]),u=document.createElement(`small`),d=c||a===e.dateDisplay?a:`${s[t][0]} · ${a}`;u.textContent=d;let f=document.createElement(`span`);f.className=`cg-span-card`;let p=document.createElement(`em`);p.textContent=`${Vv(e.order)} · ${e.title}`;let m=document.createElement(`span`);m.textContent=e.dateDisplay,f.append(p,m),r.append(i,u,f),r.setAttribute(`aria-label`,`Глава ${e.order}. ${e.title}. ${e.dateDisplay}`),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),r.addEventListener(`click`,()=>{n.touched(),n.fly(e.timelineStart)}),o.append(r),this.spans.push(r),this.labels.push({full:e.title,short:e.title.split(/[.:]/)[0].trim(),long:d,year:l?s[t][0]:``})}),this.names=o;let u=0;new ResizeObserver(()=>{this.fit(),clearTimeout(u),u=window.setTimeout(()=>this.fit(),650)}).observe(o),e.addEventListener(`transitionend`,t=>{t.target===e&&this.fit()}),this.track.append(r);let d=document.createElement(`div`);d.className=`cg-tl-main`,d.append(this.track,a,o),this.now.className=`cg-now`,e.append(this.play,d,this.now),this.bind(r)}bind(e){let t=t=>{let n=e.getBoundingClientRect();return Math.min(1,Math.max(0,(t.clientX-n.left)/n.width))},n=null;this.track.addEventListener(`pointerdown`,e=>{e.button||(this.track.setPointerCapture(e.pointerId),n={x:e.clientX,time:performance.now(),moved:!1},this.track.classList.add(`cg-held`),this.act.touched())}),this.track.addEventListener(`pointermove`,e=>{n&&(Math.abs(e.clientX-n.x)>3&&(n.moved=!0),n.moved&&this.act.scrub(t(e)))}),this.track.addEventListener(`pointerup`,e=>{if(!n)return;let r=!n.moved&&performance.now()-n.time<400;n=null,this.track.classList.remove(`cg-held`),r&&this.act.fly(t(e))}),this.track.addEventListener(`pointercancel`,()=>{n=null,this.track.classList.remove(`cg-held`)}),addEventListener(`keydown`,e=>{let t=e.target?.tagName;if(!(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)&&(t!==`BUTTON`||e.key!==` `&&e.key!==`Enter`)){if(e.key===`ArrowRight`||e.key===`ArrowDown`||e.key===`PageDown`)this.act.step(1);else if(e.key===`ArrowLeft`||e.key===`ArrowUp`||e.key===`PageUp`)this.act.step(-1);else if(e.key===`Home`)this.act.fly(0);else if(e.key===`End`)this.act.fly(1);else if(e.key===` `||e.key===`k`||e.key===`л`)this.act.toggle();else return;e.preventDefault(),this.act.touched()}})}fit(){let e=this.names;if(!e)return;let t=e.clientWidth;if(t<=0||t===this.fitW&&this.chapter===this.fitCh)return;this.fitW=t,this.fitCh=this.chapter;let n=document.createElement(`b`);n.className=`cg-span-probe`,e.append(n);let r=document.createElement(`small`);r.className=`cg-span-probe`,e.append(r);let i=`${getComputedStyle(n).font}|${getComputedStyle(r).font}`;i!==this.fontKey&&(this.widths.clear(),this.fontKey=i);let a=(e,t,n)=>{let r=t+n,i=this.widths.get(r);if(i!==void 0)return i;e.textContent=n;let a=e.getBoundingClientRect().width;return this.widths.set(r,a),a},o=e=>a(n,`b|`,e),s=e=>a(r,`s|`,e),c=this.spans.length,l=this.ix.chapters.map(e=>e.timelineStart*t),u=Array(c).fill(null),d=[],f=(e,n)=>d.every(([t,r])=>n+14<=t||e>=r+14)&&n<=t+2,p=[...Array(c).keys()];this.chapter>=0&&(p.splice(p.indexOf(this.chapter),1),p.unshift(this.chapter));let m=(e,n)=>{let r=o(n),i=Math.min(l[e],t-r);return[i,i+r]},h=Array(c).fill(null);for(let e of p){let t=this.labels[e],n=e===this.chapter?t.full:t.short,[r,i]=m(e,n);(e===this.chapter||f(r,i))&&(u[e]=n,h[e]=[r,i],d.push([r,i]))}for(let e of p){let t=this.labels[e];if(!u[e]||u[e]===t.full)continue;let n=d.indexOf(h[e]);d.splice(n,1);let[r,i]=m(e,t.full);f(r,i)&&(u[e]=t.full,h[e]=[r,i]),d.push(h[e])}let g=u.map((e,n)=>e?Math.min(l[n],t-o(e)):null);this.spans.forEach((e,n)=>{let r=this.labels[n],i=e.firstElementChild,a=i.nextElementSibling;e.classList.toggle(`cg-mute`,!u[n]),u[n]&&(i.textContent=u[n]);let o=g[n]??l[n];i.style.translate=u[n]&&o<l[n]?`${(o-l[n]).toFixed(1)}px 0`:``;let d=t;for(let e=n+1;e<c;e++)if(g[e]!==null){d=g[e];break}let f=d-l[n]-14;a.textContent=u[n]?this.oneYear?s(r.long)<=f?r.long:``:r.year&&s(r.year)<=f?r.year:``:``,a.style.translate=i.style.translate}),n.remove(),r.remove()}update(e,t){if(this.names&&this.names.clientWidth!==this.fitW&&this.fit(),e.t!==this.lastT){this.lastT=e.t;let t=`${(e.t*100).toFixed(3)}%`;this.done.style.width=t,this.head.style.left=t,this.track.setAttribute(`aria-valuenow`,(e.t*100).toFixed(1))}if(e.chapterIndex!==this.chapter){this.chapter=e.chapterIndex,this.spans.forEach((e,t)=>{e.classList.toggle(`cg-past`,t<this.chapter),e.classList.toggle(`cg-here`,t===this.chapter)});let t=this.ix.chapters[this.chapter];this.now.textContent=`${Vv(t.order)} · ${t.title}`,this.track.setAttribute(`aria-valuetext`,`Глава ${t.order}. ${t.title}. ${t.dateDisplay}`),this.fit()}t!==this.playing&&(this.playing=t,this.play.classList.toggle(`cg-playing`,t),this.play.setAttribute(`aria-label`,t?`Пауза`:`Пуск`))}},uy=`cg-lesson-now-v1`;function dy(e){if(e.startsWith(`#lesson-`))return!0;try{return!!sessionStorage.getItem(uy)}catch{return!1}}var fy=e=>Number(e.slice(0,2))*60+Number(e.slice(-2)),py=[`battles`,`people`],my=[`battles`,`people`,`army`,`lessons`],hy=[`people`,`synchrony`,`lessons`];function gy(e,t,n,r){let i=document.getElementById(`chrono`);if(!i)return;let a=mn(t.grounds),o=new cy(i,e),c=new Ev(o.element,o.path,o.tabs),u=e.chapters.find(e=>`#${e.id}`===location.hash),d=location.hash,f=Gv(d),p=new dt(e,u?u.timelineStart:0),m,h=null,g=null,v=!0,y=()=>{o.touched(),v=!0};try{m=new z_(o.canvas,e,{textures:window.__CHRONO_TEX??`tex/`,rivers:r,labels:o.labels,pick:e=>e.startsWith(`tm:`)?void(location.hash=`#ground-`+e.slice(3)):Rt(t=>t.openAt(e)),swipe:e=>g?.drag(e),swipeEnd:e=>g?.dragEnd(e),pickFigure:t=>{if(t.kind===`here`)sn();else if(t.kind===`scene`)De(t.id);else if(t.kind===`moment`){let n=e.chronicle.find(e=>e.id===t.id);n&&He(Ce(n.date))}else Rt(e=>e.go(t.kind===`person`?{kind:`person`,id:t.id}:t.kind===`unit`?{kind:`unit`,id:t.id}:{kind:`event`,id:t.id}))},pickBattleUnit:(t,n)=>{e.need(`army`).then(()=>Rt(r=>r.go(t.unitId&&e.forces.has(t.unitId)?{kind:`unit`,id:t.unitId}:{kind:`battle`,id:n.id})),()=>{})},spot:e=>yn(e),tap:()=>vn()})}catch(e){console.error(e),o.fail(`Браузер не дал трёхмерную графику (WebGL). Откройте страницу в другом браузере или включите аппаратное ускорение.`);return}let b=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`),x=new Set([...e.fields.values()].flatMap(e=>e.sides)),S=e.pkg.factions.filter(e=>x.has(e.id)).map(e=>({name:e.label,colour:`#${Lh[e.color].toString(16).padStart(6,`0`)}`})),C=null,w=null,T=``,E=!1,D=e=>a.some(t=>t.battleId===e),O=``,k=``,A=e=>{if(location.hash!==e)try{history.replaceState(null,``,e)}catch{}},j=0,ee=0,M=()=>{let e=m.battle;if(!C||!e||hr.reading||E)return;if(k===e.id){A(`#day-`+e.id);return}let t=performance.now();if(t-j<500){ee||=window.setTimeout(()=>{ee=0,M()},520-(t-j));return}j=t;let n=Nn.find(t=>t.id===e.id)?.arrival;n&&Math.floor(V.value/1440)===l(n.date)-l(e.date.start)&&Math.floor(V.value)%1440===fy(n.time)&&!O?A(`#ground-${e.id}`):A(_t(e,V.value,O))},N={left:0,right:0,bottom:0},te=()=>{let e=c.size,t=V.strip.getBoundingClientRect(),n=t.height?Math.max(0,innerHeight-t.top):0;N=e?e.side?{left:0,right:e.w,bottom:n}:{left:0,right:0,bottom:Math.max(n,e.h)}:{left:0,right:0,bottom:n},m.setFieldInset(0,n);let r=e&&!e.side?Math.max(0,o.top.getBoundingClientRect().bottom):0;m.setInset(e?.side?e.w:0,e&&!e.side?Math.max(n,e.h):0,r),o.stale(),v=!0},P=()=>{requestAnimationFrame(te)};c.onLayout=P;let ne=()=>{let e=m.battle,t=[];e&&(t.push({label:`Глобус`,go:()=>Sr(),keep:!0},{label:e.name}),D(e.id)?t.push({label:`План`,pressed:!C,go:()=>{C&&Zn(()=>{Oe(),y()})}},{label:`Земля 1:1`,pressed:!!C,go:()=>{C||Zn(()=>{ve(),y()},!0,{title:e.name,note:e.date.start.slice(0,4)})}}):t.push({label:`План`,pressed:!0},{label:`Земля 1:1`,pressed:!1,wip:`Земля 1:1 для этого сражения — в работе: пока есть план по часам`})),c.setPath(t,o.home??void 0)},re=()=>{ne(),c.refresh(),P()},ie=NaN,ae=e=>{let t=m.battle;return t?l(t.date.start)+Math.floor(e/1440)+(e%1440+1440)%1440/1440:NaN},oe=t=>{let n=ae(t);if(Number.isNaN(n)||Math.floor(n)===Math.floor(ie))return;ie=n;let r=e.tOfDay(n);p.scrubTo(r),Pt(lt(e,r))},se=e=>{ie=NaN,oe(e),c.open(`sync`)},ce=new Jv(`globe`,{go:e=>{He(e.day),e.at?(m.glance(e.at.lat,e.at.lng),y()):Rt(t=>t.go(e.open))},all:()=>c.open(`sync`)});o.element.append(ce.element);let F=new Jv(`film`,{go:e=>Rt(t=>t.go(e.open)),all:()=>se(V.value)}),ue=``,de=t=>{let n=`${Math.floor(t.day)}|${t.key.index}|${+!!e.has(`synchrony`)}`;n!==ue&&(ue=n,o.stale(),ce.set(dn(e,t.day,t.where.coord??t.at,t.chapterIndex,2),n));let r=Math.max(0,Math.min(1,(t.titles-.55)/.45)),i=(r*r*(3-2*r)).toFixed(3);ce.element.style.opacity!==i&&(ce.element.style.opacity=i,ce.element.classList.toggle(`cg-st-quiet`,r<.5)),ce.paused(!p.playing)},fe=()=>{let e=ce.element;if(!b.matches){e.style.removeProperty(`bottom`);return}let t=innerHeight;for(let e of[`.cg-film`,`.cg-chip-alt`]){let n=o.element.querySelector(e);if(!n||n.hidden||getComputedStyle(n).display===`none`)continue;let r=n.getBoundingClientRect();r.height&&r.top<t&&(t=r.top)}e.style.bottom=`${Math.round(innerHeight-t+10)}px`},pe=t=>{if(!t){F.element.remove(),F.clear();return}let n=C?.filmSlot;n&&(n.append(F.element),me(V.value)),e.need(`synchrony`).catch(()=>{})},me=t=>{let n=m.battle,r=ae(t);n&&!Number.isNaN(r)&&F.set(dn(e,r,n.centre,lt(e,e.tOfDay(r)).chapterIndex),`${Math.floor(r)}|${n.id}|${+!!e.has(`synchrony`)}`)};e.onShelf(e=>{e===`synchrony`&&(ue=``,E&&me(V.value))});let he=null,ge=0,_e=null,ve=(t=!1)=>{let n=m.battle,r=n?a.find(e=>e.battleId===n.id):void 0;if(!n||!r||C){qn();return}if(!_e||!e.has(...my)){let r=++ge;o.wait(`Поднимается земля 1:1…`),Promise.all([e.need(...my),H(()=>import(`./atlasView-C-lHTPCf.js`).then(e=>{_e=e}),__vite__mapDeps([0,1]),import.meta.url)]).then(()=>{r===ge&&m.battle===n&&(o.wait(null),ve(t))},e=>{console.error(e),r===ge&&(qn(260),o.wait(`Земля не загрузилась: проверьте соединение`))});return}c.close(),V.setLive({toggle:()=>C?.toggleLive()}),_r(n.id,!t&&!O&&!be),C=new _e.FieldView({onFrame:e=>vr(n.id,e),study:k===n.id&&[`moscow`,`smolensk`,`petersburg`].includes(n.id),eye:O?void 0:Nn.find(e=>e.id===n.id)?.eye,arrival:Fn===n.id?Nn.find(e=>e.id===n.id)?.view:void 0,descent:!t&&!be&&!Gn(),renderer:m.renderer,host:o.element,ix:e,battle:n,ground:r,textures:window.__CHRONO_TEX??`tex/`,minutes:V.value,onMinute:e=>V.setMinutes(e),audio:window.__CHRONO_AUDIO??`audio/`,lesson:e=>Vt(e),phase:e=>Me(e),perspective:O||void 0,onPerspective:e=>{O=e,M()},sameTime:e=>se(e),inset:()=>N,strip:V.slot,seconds:V.seconds,tools:o.tools,playing:e=>{V.showPlaying(e),F.paused(!e)},sheet:e=>{e?c.open(`pick`):c.current===`pick`&&c.close()},onClean:e=>{e&&c.close(),P()},onFilm:e=>{E=e,Ye?.filming(e),pe(e),re()}}),o.element.classList.add(`cg-on-ground`),C.setLesson(Bt),he&&=(C.showThing({id:he,hand:!1,used:!1}),null),re();let i=C;i.load().then(()=>{if(C===i&&(Xe(),Ye?.ground(i.world)),C!==i)return;let e=i.panels;c.add({id:`view`,label:`Вид и слои`,short:`Вид`,order:40,panel:e.card,shown:()=>!!C&&!E,hint:`Куда смотреть, слои, мерка, качество картинки, воздух этого часа`}),c.add({id:`pick`,label:`Запись`,order:70,panel:e.pick,transient:!0,close:()=>C?.unpick()}),e.lesson&&c.add({id:`ground-lesson`,label:`Урок`,order:20,panel:e.lesson,shown:()=>!!C,hint:`Урок на земле: чьими глазами, что видно отсюда, что скрыто, что знали только из донесений`}),re(),M(),ke?.open?i.setTactics(!0):t&&Et(n.id)?ur():t&&i.setFilm(!0,`start`),be&&be.ground===m.battle?.id&&B()}).catch(e=>{i===C&&(console.error(e),xr(),Oe(),be=null,o.stale(),qn(260),o.wait(`Земля 1:1 не загрузилась: проверьте соединение`))})},ye=window.__CHRONO_TEX??`tex/`,be=null,xe=null,I=null,L=e=>{if(!I||!C)return;I.u=Math.max(0,Math.min(1,e)),I.u>=1&&I.target>=1?C.shoot(I.free,!0):C.shoot(vv(I.u,I.artist(),I.free));let t=_v(I.u),n=I.sheet;if(n){let e=m.renderer.domElement.getBoundingClientRect(),r=bv(I.aspect,e.width,e.height);Object.assign(n.style,{left:`${e.left+r.x}px`,top:`${e.top+r.y}px`,width:`${r.w}px`,height:`${r.h}px`,opacity:t.toFixed(3)}),n.hidden=t<=.001,n.classList.toggle(`cg-sc-sheet-full`,t>.98)}xe?.panel.sheetShown(t>.5)},Se=e=>{if(!I)return;let t=e/pv.seconds;I.u===I.target?I.target<1&&L(I.u):L(I.u<I.target?Math.min(I.target,I.u+t):Math.max(I.target,I.u-t))},we=e=>{I&&C&&(I.u>=1&&e<1&&(I.free=C.pose),I.target=e,I.u>=1&&e<1&&L(1-1e-6))},R=()=>{xe&&(I&&=(C?.shoot(null),I.sheet?.remove(),null),xe.stage?.dispose(),xe.panel.dispose(),xe.stage&&C?.lens(45),xe=null,v=!0)},Te=e=>{Rt(t=>t.go({kind:`person`,id:e}))},z=new Wt,B=()=>{let t=be,n=C;if(!t||!n)return;be=null;let r=z.ask();t.minute!==void 0&&V.setMinutes(t.minute),n.hold(),Promise.all([H(()=>import(`./scene-BICvksQD.js`),[],import.meta.url),H(()=>import(`./parts-Co5H0iQ1.js`).then(e=>e.n),__vite__mapDeps([0]),import.meta.url)]).then(([{SceneStage:i},{ScenePanel:a}])=>{let s=n.world;if(!z.holds(r)||C!==n||!s.relief||!s.shared)return;R();let c=s.relief,l=new Map((e.pkg.uniforms??[]).map(e=>[e.id,e.drawing])),u=new i({scene:s.scene,relief:c,shared:s.shared,street:s.street,solid:s.solid},t,l),d=u.eye,f=t.frame,p=()=>xv(d.x,c.heightAt(d.x,d.z),d.z,d.eye,d.bearing,d.tilt,f?yv(d.fov,f.aspect,n.aspect):d.fov),m=Sv(u.focus.x,c.heightAt(u.focus.x,u.focus.z),u.focus.z,t.orbit?.dist??50,t.orbit?.pitch??18,t.orbit?.bearing??(d.bearing+35)%360),h=null;if(f){h=document.createElement(`div`),h.className=`cg-sc-sheet`,h.setAttribute(`aria-hidden`,`true`);let e=document.createElement(`img`);e.src=ye+t.painting.file,e.alt=``,e.decoding=`async`,h.append(e),o.element.append(h)}I={u:0,target:1,artist:p,free:m,sheet:h,aspect:f?.aspect??1.5};let g={artist:()=>{we(pv.hold),y()},orbit:()=>{we(1),y()},sheet:()=>(f&&we(0),y(),!!f),close:R,person:Te};xe={rec:t,stage:u,panel:new a(o.element,t,ye,e.dual,g,{onGround:!0,notes:u.notes,live:!!f})},u.at(V.value),f?L(0):(n.lookFrom(d.x,d.z,d.bearing,d.tilt,d.eye,d.fov),I=null)},e=>{console.error(e)})},Ee=0,De=t=>{let n=++Ee;$h(ye,e.pkg.eraId).then(r=>{if(n!==Ee)return;let i=r?.scenes.find(e=>e.id===t);if(!i){o.wait(r?null:`Сцена не загрузилась: проверьте соединение`);return}R();try{history.replaceState(null,``,`#scene-${t}`)}catch{}if(i.ground&&a.some(e=>e.battleId===i.ground)&&e.fields.has(i.ground)){be=i,C&&m.battle?.id===i.ground?B():Fe(i.ground,void 0,{ground:!0});return}Re();let s=l(i.date)+.5;s>=e.dayOfT(0)&&s<=e.dayOfT(1)&&Math.floor(s)!==Math.floor(p.frame.day)&&(m.release(),p.flyTo(e.tOfDay(s))),m.flyFree(i.place.lat,i.place.lng,900,35),H(async()=>{let{ScenePanel:e}=await import(`./parts-Co5H0iQ1.js`).then(e=>e.n);return{ScenePanel:e}},__vite__mapDeps([0]),import.meta.url).then(({ScenePanel:t})=>{n!==Ee||C||w||(xe={rec:i,stage:null,panel:new t(o.element,i,ye,e.dual,{artist:()=>void 0,orbit:()=>void 0,sheet:()=>!1,close:R,person:Te},{onGround:!1,notes:[],live:!1})},xe.panel.showPainting(),v=!0)},e=>{console.error(e),n===Ee&&o.wait(`Сцена не загрузилась: проверьте соединение`)})})},Oe=()=>{if(ge++,o.wait(null),R(),!C)return;for(let e of[`view`,`pick`,`ground-lesson`])c.remove(e);V.setLive(null),Ye?.ground(null),ir(),C.dispose();let e=m.battle?.centre;e&&!Gn()&&m.riseFrom(e.lat,e.lng),_r(``),C=null,E=!1,Ye?.filming(!1),o.element.classList.remove(`cg-on-ground`),m.battle&&A(`#plan-${m.battle.id}`),m.resize(),re(),v=!0},V=new Fv(o.element,e.dual,S,{minutes:e=>{m.battleMinutes=e,C?.setMinutes(e),xe?.stage?.at(e),ke?.update(e),M(),oe(e),Xe(),E&&me(e),v=!0},details:e=>Rt(t=>t.go({kind:`battle`,id:e})),touched:y,phases:()=>c.open(`hours`)}),ke=null,Ae=null,je=()=>Ae??=H(async()=>{let{mountTactics:e}=await import(`./parts-Co5H0iQ1.js`).then(e=>e.t);return{mountTactics:e}},__vite__mapDeps([0]),import.meta.url).then(({mountTactics:t})=>{let n=t(o.element,e,{layer:e=>{hn.on=e,C?.setTactics(e),y()},focus:e=>{hn.focus=e,y()},seek:e=>{V.setMinutes(e),y()}});return c.add({...n.sheet(),order:45,more:()=>!0}),ke=n},e=>{throw Ae=null,e}),Me=e=>{V.step(e),y()},Ne=0,Pe=!1,Fe=(t,n,r)=>{let i=!!(r?.ground||r?.film),a=()=>{Ie(t,n,r?.minute),r?.eyes!==void 0&&(O=r.eyes),i&&m.battle?.id===t?ve(!!r?.film):i&&qn()},s=++Ne,c=i&&!r?.arrived&&D(t)?e.fields.get(t):void 0,l=c?$n([c.centre.lat,c.centre.lng],{title:c.name,note:c.date.start.slice(0,4)}):null,u=!!ke&&m.fieldIn&&e.has(...py),d=Vn;if(!l&&u){a();return}u||o.wait(`Загружается план сражения…`),Pe=!0;let f=()=>{l&&d===Vn&&(qn(260),c&&!w&&!C&&!m.battle&&m.freeFlight&&m.distanceKm<60&&m.flyFree(c.centre.lat,c.centre.lng,900,30))};Promise.all([e.need(...py),je(),m.readyField(),l]).then(()=>{s===Ne?(Pe=!1,o.wait(null),a()):f()},e=>{console.error(e),s===Ne?(Pe=!1,qn(260),o.wait(`План не загрузился: проверьте соединение`)):f()})},Ie=(t,n,r)=>{let i=e.battles.get(t);if(!i)return;Fn!==t&&(k=``);let a=k===t?Tt(i):i;m.release(),p.scrubTo(e.tOfDay(l(a.date.start)+.5)),Oe(),c.close();let s=Fn===t?Nn.find(e=>e.id===t)?.arrival:void 0,u=r===void 0?k===t?Ct(a):s?(l(s.date)-l(a.date.start))*1440+fy(s.time):n?fy(n):void 0:r;m.battle?.id===a.id&&m.battle!==a&&(m.setBattle(null),ke?.set(null)),m.setBattle(a,V.show(a,u)),Xe(),nt?.hide(),Be.set(null,[]),ie=NaN,oe(V.value),ke?.set(a),ke?.update(V.value),o.element.classList.add(`cg-in-field`),ze.set(m.currentLevel,m.following),A(`#plan-${a.id}`),re(),v=!0},Le=()=>{Ne++,Pe=!1,o.wait(null),be=null,k=``,ke?.set(null),ie=NaN;let t=C&&!Gn()?m.battle?.centre:void 0;Oe(),m.setBattle(null),V.hide(),o.element.classList.remove(`cg-in-field`),t&&m.riseFrom(t.lat,t.lng);let n=e.chapters[p.frame.chapterIndex];n&&A(`#${n.id}`),Ue?.current&&Ue.show(Ue.current,!0),re(),v=!0},Re=()=>{m.battle?Le():Pe&&(Ne++,Pe=!1,o.wait(null))},ze=new q_(o.element,e,{level:e=>{Re(),m.setLevel(e),ze.set(e,m.following),v=!0},follow:e=>{Re(),m.follow(e),ze.set(m.currentLevel,m.following),v=!0},touched:y,...a.length?{ground:()=>Fe(a[0].battleId,void 0,{ground:!0})}:{}}),Be=new Bh;m.addLayer(Be.group);let Ve=t=>e.pkg.factions.find(e=>e.id===t)?.color??`parchment`,He=t=>{t!==void 0&&Number.isFinite(t)&&Math.floor(t)!==Math.floor(p.frame.day)&&(Re(),m.release(),p.flyTo(e.tOfDay(Math.floor(t)+.5)),v=!0)},Ue=null,We=null,Ge=document.createElement(`p`);Ge.className=`cg-sheet-wait`,Ge.textContent=`Загружается…`;let Ke=()=>We??=Promise.all([e.need(...le),H(()=>import(`./parts-Co5H0iQ1.js`).then(e=>e.i),__vite__mapDeps([0]),import.meta.url)]).then(([,{mountLinks:t}])=>{let n=t(o.element,e,{go:(t,n,r)=>{let i=n.basis.from!==void 0&&Number.isFinite(n.basis.from)?n.basis.from:r.from;switch(t.kind){case`chapter`:{let n=e.chapters.find(e=>e.id===t.id);return n&&(Re(),m.release(),p.flyTo(n.timelineStart),v=!0),!0}case`battle`:return m.battle?.id!==t.id&&Fe(t.id),!0;case`line`:{let t=n.relation===`line-of`?e.battles.get(n.basis.record.split(`/`)[1]??``):void 0;return t&&(m.battle?.id===t.id?V.setMinutes(Number(n.basis.note.slice(0,2))*60+Number(n.basis.note.slice(3,5))):Fe(t.id,n.basis.note?.slice(0,5))),!0}case`lesson`:{let n=e.pkg.lessons?.find(e=>e.id===t.id);return n?.kind===`ground`&&n.battleId&&a.some(e=>e.battleId===n.battleId)&&(m.battle?.id===n.battleId?ve():Fe(n.battleId,n.minute,{ground:!0})),!0}case`person`:{He(i);let n=e.personAt(t.id,i??p.frame.day)?.at;return n&&m.glance(n.lat,n.lng),v=!0,!0}case`place`:case`node`:case`event`:case`fire`:case`region`:return He(i),r.at&&m.glance(r.at.lat,r.at.lng),v=!0,!0;default:return!0}},arcs:(e,t)=>{Be.set(m.battle?null:e,t.map(e=>({lat:e.at.lat,lng:e.at.lng,color:e.relation===`led-to`?`gold`:e.to.kind===`person`||e.to.kind===`unit`?Ve(e.side):e.to.kind===`place`?`gold`:`parchment`}))),v=!0},read:e=>{let t=e.kind===`node`?{kind:`doc`,id:e.id}:e.kind===`person`||e.kind===`unit`||e.kind===`battle`||e.kind===`event`?{kind:e.kind,id:e.id}:null;t&&Rt(e=>e.go(t))},touched:y},{subject:()=>{if(m.battle)return{kind:`battle`,id:m.battle.id};let t=p.frame,n=Math.floor(t.day);if(m.following?.kind===`person`)return{kind:`person`,id:m.following.id};let r=[...e.fields.values()].find(e=>l(e.date.start)<=n&&n<=l(e.date.end??e.date.start));if(r)return{kind:`battle`,id:r.id};let i=e.chronicle.find(e=>e.title===t.key.what&&e.date.start===t.key.beat.date?.start);return i?{kind:`event`,id:i.id}:{kind:`chapter`,id:t.key.chapter.id}},launcher:!1});return n.element.querySelector(`.cg-links-close`)?.addEventListener(`click`,()=>{c.current===`links`&&c.close()}),Ue=n,c.renew(`links`),n},e=>{throw We=null,e}),qe=(e,t)=>{C&&m.battle?.id===e?C.showThing({id:t,hand:!1,used:!1}):(he=t,m.battle?.id===e?ve():Fe(e,void 0,{ground:!0}))},Je=e=>{Ke().then(t=>{t.show(e),t.current&&c.open(`links`)},()=>{})},Ye=null,Xe=()=>Ye?.moment({chapterId:p.frame.key.chapter.id,battleId:m.battle?.id??null,minute:m.battle?V.value:0}),Ze=()=>{gt[n]&&Promise.all([Kh((window.__CHRONO_TEX??`tex/`)+gt[n]).then(e=>e.ok?e.json():null),H(()=>import(`./parts-Co5H0iQ1.js`).then(e=>e.x),__vite__mapDeps([0]),import.meta.url),H(()=>import(`./parts-Co5H0iQ1.js`).then(e=>e.a),__vite__mapDeps([0]),import.meta.url)]).then(([t,{readFinds:n},{mountFinds:r}])=>{let i=n(t);i.length&&(Ye=r(o.element,e,i,{camera:m.camera,canvas:o.canvas,heightKm:()=>m.battle?0:m.distanceKm,next:e=>Je(e),dirty:()=>{v=!0},busy:()=>!!Qe||!!nt?.open,toThing:(e,t)=>qe(e,t)}),Xe(),Ye.filming(E),C&&Ye.ground(C.world))}).catch(()=>{})},Qe=null;o.element.addEventListener(`click`,e=>{if(!Qe||e.target?.closest(`button,a,input,select,textarea,aside,section,nav,header,footer`))return;let t=C?C.world.touch(e.clientX,e.clientY):Vh(m.camera,o.canvas,e.clientX,e.clientY);t&&Qe(t)},!0);let $e=null,et=()=>{let e=C?.world.relief;if(!e||!$e)return null;let{sight:t,where:n}=$e;return(r,i)=>{let a=e.toLocal(r.lat,r.lng),o=e.toLocal(i.lat,i.lng);if(!e.contains(a.x,a.z)||!e.contains(o.x,o.z))return null;let s=t(e,null,a.x,a.z,r.above,o.x,o.z,i.above);return{visible:s.visible,blocker:s.blocker,where:n(s),hiddenAt:s.at>=1e3?`${(s.at/1e3).toFixed(1).replace(`.`,`,`)} км`:`${Math.round(s.at/10)*10} м`}}},tt=()=>{Promise.all([it(),e.need(`lessons`),C?H(()=>import(`./parts-Co5H0iQ1.js`).then(e=>e.d).then(e=>{$e=e}),__vite__mapDeps([0]),import.meta.url):null]).then(([t])=>{let n=m.battle,r=new Map((e.pkg.lessons??[]).filter(e=>e.battleId===n?.id).flatMap(e=>(e.perspectives??[]).filter(e=>e.who).map(e=>[e.who,e.eye])));t.next({t:p.t,battleId:n?.id??null,see:et(),eyeAbove:e=>r.get(e.who)??1.7}),y()},()=>{})},nt=null,rt=null,it=()=>rt??=Promise.all([e.need(...hy),H(()=>import(`./parts-Co5H0iQ1.js`).then(e=>e.r),__vite__mapDeps([0]),import.meta.url)]).then(([,{mountPauses:t}])=>nt=t(o.element,e,{pause:()=>{p.pause(),v=!0},play:()=>{p.play(),v=!0},pickOnGlobe:e=>{Qe=e,o.element.classList.toggle(`cg-pause-pick`,!!e)},glance:(e,t)=>{m.glance(e,t),v=!0},mark:(e,t)=>{Be.set(e??t,t?[{lat:t.lat,lng:t.lng,color:`gold`}]:[]),v=!0},links:e=>Je(e),lesson:()=>Bt,touched:y}),e=>{throw rt=null,e}),at=()=>{let e=document.createElement(`p`);return e.className=`cg-sheet-wait`,e.textContent=`Загружается…`,e},ot=null,st=null,ct=at(),ut=e=>{e.render({chapter:p.frame.chapterIndex,battle:m.battle?.id??null,ground:!!C,following:m.following?.kind===`person`?m.following.id:null}),Ye&&e.element.append(Ye.counter)},ft=()=>st??=H(async()=>{let{Contents:e}=await import(`./parts-Co5H0iQ1.js`).then(e=>e.o);return{Contents:e}},__vite__mapDeps([0]),import.meta.url).then(({Contents:t})=>ot=new t(e,a.map(e=>({battleId:e.battleId,name:e.name})),{chapter:t=>{c.close(),Re(),m.release(),p.flyTo(e.chapters[t].timelineStart),y()},plan:e=>{Fe(e),y()},ground:(e,t,n)=>{Fe(e,n,{ground:!0,eyes:t??``}),y()},lessons:()=>c.open(`lessons`),follow:e=>{Re(),b.matches&&c.close(),m.follow({kind:`person`,id:e}),ze.set(m.currentLevel,m.following),y()},person:e=>Rt(t=>t.go({kind:`person`,id:e})),place:(e,t)=>{Re(),b.matches&&c.close(),m.flyFree(e,t,220,38),y()},scene:e=>{c.close(),De(e),y()}},dv(n,Object.keys(tn.eras)).map(e=>({title:e.title,years:e.years,href:fv(e.id,tn.default,location.search)}))),e=>{throw st=null,e});c.add({id:`contents`,label:`Что посмотреть`,short:`Обзор`,order:10,more:()=>!!m.battle,panel:()=>ot?.element??ct,hint:`Главы фильма, поля по часам, земля 1:1, уроки — и как управлять камерой`,open:()=>{ot?ut(ot):ft().then(e=>{ut(e),c.current===`contents`&&c.renew(`contents`)},()=>{ct.textContent=`Не загрузилось: проверьте соединение`})}}),c.add({id:`links`,label:`Связи`,order:47,more:()=>!0,panel:()=>Ue?.element??Ge,hint:`С чем связано то, что на экране: люди, места, документы, сражения`,open:()=>{Ke().then(e=>{c.current===`links`&&!e.current&&e.toggle()},()=>{Ge.textContent=`Связи не загрузились: проверьте соединение`})},close:()=>Ue?.hide()});let pt=new mg(e);c.add({id:`source`,label:`Источник`,order:97,transient:!0,panel:pt.element}),document.addEventListener(ng,e=>{pt.show(e.detail),c.open(`source`)});let mt=at(),ht=null,yt=null;c.add({id:`about`,label:`О проекте`,title:`О проекте и источниках`,order:99,more:()=>!0,panel:()=>ht?.element??mt,hint:`Как читать источники, как сделан фильм, откуда карта и рельеф, лицензии`,open:()=>{ht?ht.draw():yt??=H(async()=>{let{About:e}=await import(`./about-24rRkT-Y.js`);return{About:e}},[],import.meta.url).then(({About:t})=>{ht=new t(e,a),c.renew(`about`),ht.draw()},e=>{yt=null,console.error(e),mt.textContent=`«О проекте» не загрузилось: проверьте соединение`})}});let St=at(),wt=(e,t)=>()=>Rt(n=>{c.current===e&&(c.renew(e),n.toggle(!0,c.button(e)??void 0,t))}),Dt=null,Ot=null,kt=at();c.add({id:`lessons`,label:`Урок`,order:20,panel:()=>Dt?.panel??kt,shown:()=>{let e=!!C?.panels.lesson,t=c.button(`lessons`)?.querySelector(`.cg-dt-l`);return t&&(t.textContent=e?`Маршрут`:`Урок`),!e||!!Dt?.editing},hint:`Маршруты урока: остановки, пауза мира, указка и прожектор, свой маршрут ссылкой; уроки за три минуты`,open:()=>{Dt||Nr().then(()=>c.renew(`lessons`),()=>{kt.textContent=`Не загрузилось: проверьте соединение`})}}),c.add({id:`hours`,label:`Часы боя`,short:`Часы`,order:30,panel:V.element,shown:()=>V.active&&!E,hint:`Фаза этого часа, все фазы по часам, ключ плана`,open:()=>requestAnimationFrame(()=>V.reveal())}),c.add({id:`sync`,shown:()=>![`bastille`,`senate-1825`].includes(m.battle?.id??``),label:`В это же время`,short:`Сейчас`,order:50,more:()=>!!m.battle,panel:()=>h?.element??St,room:!0,hint:`Что ещё происходило в этот момент: документы, свидетели, отклики со всех мест (на глобусе — клавиша S)`,open:wt(`sync`,{kind:`day`}),close:()=>h?.toggle(!1)}),c.add({id:`library`,label:`Библиотека`,order:60,more:()=>!0,panel:()=>h?.element??St,room:!0,hint:`Читальный зал: учебник, статьи, архив, атлас эпохи`,open:wt(`library`,{kind:`index`,what:`textbook`}),close:()=>h?.toggle(!1)});let At=document.createElement(`b`);c.button(`sync`)?.append(At);let jt=-1,Mt=null;function Nt(t=p.frame.chapterIndex){let r=e.chapters[t],i=r?s(Math.floor(e.dayOfT(r.timelineStart))).y-60:-1/0,a=r?s(Math.floor(e.dayOfT(r.timelineEnd))).y+60:1/0;return(tn.routes[n]??[]).filter(e=>e.engine===`room`&&e.at&&Lt[e.id]&&e.year>=i&&e.year<=a).map(e=>({id:`tm:`+e.id,name:e.title,count:0,lat:e.at[0],lng:e.at[1],kind:`time`,badge:e.year<0?`${-e.year} до н. э.`:String(e.year)}))}function Pt(t){if(h){h.update(t);return}if(t.chapterIndex===jt)return;jt=t.chapterIndex;let n=e.gridOf(jt).length;At.textContent=n?String(n):``,c.button(`sync`)?.classList.toggle(`cg-dt-empty`,n===0),m.setPins([...Kv(e,jt),...Nt(jt)],null),m.measureLabels()}function Ft(){return Mt??=H(async()=>{let{Room:e}=await import(`./room-ezd4Mn5_.js`);return{Room:e}},__vite__mapDeps([2]),import.meta.url).then(({Room:e})=>(At.remove(),zt(e)),e=>{throw Mt=null,e})}let It=()=>{(e=>window.requestIdleCallback?window.requestIdleCallback(e,{timeout:3e3}):window.setTimeout(e,1500))(()=>{H(()=>import(`./parts-Co5H0iQ1.js`).then(e=>e.o),__vite__mapDeps([0]),import.meta.url).catch(()=>{}),H(()=>import(`./room-ezd4Mn5_.js`),__vite__mapDeps([2]),import.meta.url).catch(()=>{}),e.need(`synchrony`).catch(()=>{}),$h(ye,e.pkg.eraId).then(()=>{v=!0}),un(),mr().catch(()=>{})})};function Rt(e){h?e(h):Ft().then(e,e=>{console.error(e),St.textContent=`Читальный зал не загрузился: проверьте соединение`})}addEventListener(`keydown`,e=>{w||h||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target instanceof HTMLInputElement||(e.key===`s`||e.key===`S`||e.key===`ы`||e.key===`Ы`)&&(c.open(`sync`),e.preventDefault())});let zt=t=>{let n=new t(o.element,c.button(`sync`),e,{glance:(e,t)=>m.glance(e,t),inset:()=>P(),pins:(e,t)=>{m.setPins([...e,...Nt()],t),m.measureLabels()},touched:y,seekDay:t=>{Re(),m.release(),p.flyTo(e.tOfDay(t)),v=!0},follow:e=>{Re(),m.follow(e),ze.set(m.currentLevel,m.following),b.matches&&c.close(),v=!0},route:e=>{m.setRoute(e),v=!0},battle:(e,t)=>Fe(e,t),ground:(e,t,n)=>{c.close(),Fe(e,t,{ground:!0,eyes:n})},textures:window.__CHRONO_TEX??`tex/`});return n.onState=(e,t)=>c.mark(e?t.kind===`day`?`sync`:`library`:null),h=n,n.update(p.frame),n},Bt=!1;function Vt(e=!Bt){Bt=e,o.element.classList.toggle(`cg-lesson`,e),o.lessonButton.setAttribute(`aria-pressed`,String(e)),m.lesson=e,m.measureLabels(),e&&c.close(),C?.setLesson(e),P(),o.stale(),y()}o.lessonButton.addEventListener(`click`,()=>Vt()),c.extras=()=>{let e=[],t=o.tools.querySelector(`.cg-g-clean`);return t&&e.push({label:`Только поле`,run:()=>t.click()}),e.push({label:`Проектор (крупно, для класса)`,run:()=>Vt(!0)}),o.home&&e.push({label:`← Subhasta`,run:()=>{},href:o.home.href}),e};let Ht=matchMedia(`(pointer: coarse)`).matches,Yt=document.createElement(`button`);Yt.type=`button`,Yt.className=`cg-tool cg-free-btn`;let Xt=e=>{Yt.textContent=e?`↺ К фильму`:`Облёт`,Yt.setAttribute(`aria-pressed`,String(e)),Yt.title=e?`Вернуть камеру фильма (Esc)`:`Свободная камера: тяните Землю, колесом или щипком — ближе, двойным касанием — перелёт; камера остаётся там, где её оставили`};Xt(!1),Yt.addEventListener(`click`,()=>{m.freeFlight?m.leaveFree():m.enterFree(),y()}),o.tools.prepend(Yt);let Qt=null,$t=()=>{if(!Qt)return;let t=e.chapters[p.frame.chapterIndex];Y_(ye,e.pkg.eraId).then(e=>{Qt?.set(t?Z_(e,t.id):[]),en=`-`,nn(p.frame.key)})},en=``,nn=e=>{let t=iv(e.chapter.id,e.beat.date)??``;if(t===en||!Qt)return;en=t;let n=Qt.pictures,r=n[av(n,t)];o.sceneArt(r?{thumb:ye+(r.th??r.src),title:Q_(r)}:null)},rn=null,an=()=>rn??=Nn.map(t=>{let n=t.at?null:e.fields.get(t.id)?.centre;return n?{...t,at:[n.lat,n.lng]}:t}),on=()=>{let e=p.frame;return cv(an(),e.where?.coord,s(Math.floor(e.day+.5)).y)};function sn(){let e=on();e?location.hash=`#ground-`+e.id:o.onSources()}let cn=``,ln=()=>{let e=document.querySelectorAll(`.cg-fig-where`),t=`${p.frame.where?.name??``}|${Math.floor(p.frame.day)}|${e.length}`;if(t===cn)return;cn=t;let n=lv(on());for(let t of e)t.title=n,t.setAttribute(`aria-label`,`${t.textContent??``}: ${n}`)};o.onSceneArt=()=>{let e=Qt?av(Qt.pictures,en):-1;e>=0&&Qt.open(e)};let un=()=>{Y_(ye,e.pkg.eraId).then(t=>{if(t&&!Qt)return H(async()=>{let{PictureViewer:e}=await import(`./pictures-BlBMqLnQ.js`);return{PictureViewer:e}},__vite__mapDeps([3]),import.meta.url).then(({PictureViewer:t})=>{Qt=new t(o.element,ye,()=>e.chapters[p.frame.chapterIndex]?.title??``),o.tools.prepend(Qt.button),$t()})}).catch(()=>{})},fn=document.createElement(`p`);fn.className=`cg-free-hint`,fn.setAttribute(`aria-live`,`polite`),fn.textContent=Ht?`Облёт: ведите — вращать Землю · щипок — ближе · двумя пальцами — повернуть и наклонить · двойное касание — перелёт`:`Облёт: тяните — вращать Землю · колесо — ближе · правой кнопкой — повернуть и наклонить · двойной щелчок — перелёт · Esc — к фильму`,o.element.append(fn);let pn=0,gn=document.createElement(`section`);gn.className=`cg-spotcard`,gn.hidden=!0,gn.setAttribute(`role`,`dialog`),o.element.append(gn);let _n=null;function vn(){_n&&(_n=null,m.spots.active=null,gn.hidden=!0,v=!0)}function yn(t){_n=t,m.spots.active=t.id;let n=t.battleId?e.fields.get(t.battleId):void 0,r=t.chapter===void 0?void 0:e.chapters[t.chapter];m.flyFree(t.lat,t.lng,n?Math.max(60,n.extentKm*12):180,40);let i=n?.name??r?.title??t.name,a=document.createElement(`p`);a.className=`cg-spotcard-kick`,a.textContent=[r?`Глава ${Vv(r.order)} «${r.title}»`:``,n?_(n.date.start,n.date.end,` г.`,e.dual):r?.dateDisplay??``].filter(Boolean).join(` · `);let o=document.createElement(`h3`);o.textContent=i;let s=document.createElement(`button`);s.type=`button`,s.className=`cg-spotcard-x`,s.textContent=`×`,s.setAttribute(`aria-label`,`Закрыть карточку`),s.addEventListener(`click`,()=>vn());let u=document.createElement(`div`);u.className=`cg-spotcard-acts`;let d=(e,t,n=!1)=>{let r=document.createElement(`button`);r.type=`button`,r.textContent=e,n&&(r.className=`cg-spotcard-go`),r.addEventListener(`click`,()=>{t(),y()}),u.append(r)};n&&D(n.id)&&d(`Земля 1:1`,()=>{vn(),Fe(n.id,void 0,{ground:!0})},!0),n&&d(`План по часам`,()=>{vn(),Fe(n.id)}),d(`В это же время`,()=>{m.release(),p.flyTo(n?e.tOfDay(l(n.date.start)+.5):r.timelineStart),c.open(`sync`)}),r&&d(`Глава фильма`,()=>{vn(),m.leaveFree(),p.flyTo(r.timelineStart)});let f=document.createElement(`p`);f.className=`cg-spotcard-note`,f.textContent=n&&!D(n.id)?`Земля 1:1 — в работе.`:``,f.hidden=!f.textContent,gn.replaceChildren(s,a,o,u,f),gn.setAttribute(`aria-label`,i),gn.hidden=!1,gn.style.visibility=`hidden`,v=!0}let bn=()=>{if(!_n)return;let e=m.spots.anchor(_n.id);if(!e){gn.style.visibility=`hidden`;return}let t=gn.offsetWidth,n=gn.offsetHeight,r=o.top.getBoundingClientRect().bottom+10,i=Math.min(innerWidth-t-10,Math.max(10,e.x-t/2)),a=e.y-n-26;a<r&&(a=e.y+26),gn.style.transform=`translate3d(${Math.round(i)}px, ${Math.round(a)}px, 0)`,gn.style.visibility=`visible`};m.onFree=e=>{o.element.classList.toggle(`cg-free`,e),Xt(e),e&&!zn?(fn.classList.add(`cg-on`),clearTimeout(pn),pn=window.setTimeout(()=>fn.classList.remove(`cg-on`),7e3)):(vn(),fn.classList.remove(`cg-on`)),ze.set(m.currentLevel,m.following),o.stale(),v=!0},o.lessonExit.addEventListener(`click`,()=>Vt(!1)),addEventListener(`keydown`,e=>{if(w||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target?.closest?.(`input,textarea,select`))return;let t=e.key.toLowerCase();t===`h`||t===`р`?(Vt(),e.preventDefault()):(t===`l`||t===`д`)&&!C?(Ke().then(e=>e.toggle(),()=>{}),e.preventDefault()):e.key===`?`||e.key===`,`?(nt?.open?nt.hide():tt(),e.preventDefault()):t===`escape`&&Bt?(Vt(!1),e.preventDefault()):t===`escape`&&m.freeFlight?(_n?vn():m.leaveFree(),e.preventDefault(),y()):(t===`pagedown`||t===`pageup`)&&m.battle&&!C&&(Me(t===`pagedown`?1:-1),e.preventDefault())}),o.onQuote=e=>Rt(t=>t.openNode(e)),o.onSources=()=>c.open(`sync`);let xn=document.createElement(`button`);xn.type=`button`,xn.className=`cg-tool cg-follow-chip`,xn.hidden=!0,xn.addEventListener(`click`,()=>{m.setLevel(`globe`),ze.set(m.currentLevel,m.following),y()}),o.tools.prepend(xn);let Sn=``,Cn=()=>{let t=m.following,n=t?`${t.kind}:${t.id}`:``;if(n===Sn)return;Sn=n;let r=t?t.kind===`person`?e.roster.get(t.id)?.short??``:e.tracks.find(e=>e.id===t.id)?.label??``:``;xn.hidden=!r;let i=document.createElement(`span`);i.className=`cg-long`,i.textContent=`Следую: `,xn.replaceChildren(i,`${r} ×`),xn.title=`Камера ведёт его по дням фильма, по записям пакета. Нажмите — отпустить камеру`,o.element.classList.toggle(`cg-following`,!!r),c.current===`contents`&&c.open(`contents`)};o.extraKeep=()=>{fe();let e=[],t=c.rect;t&&e.push({x:t.left,y:t.top,w:t.width,h:t.height});let n=o.element.querySelector(`.cg-entry`),r=o.element.querySelector(`.cg-chip-alt`);for(let t of[ze.element,V.strip,Ue?.element,nt?.element,ce.shown?ce.element:null,n,r]){if(!t||t.hidden)continue;let n=t.getBoundingClientRect();n.width&&e.push({x:n.left-8,y:n.top-6,w:n.width+16,h:n.height+12})}return e},g=new ny(o.element,e,p,{touched:y,release:()=>m.release(),zoom:(e,t,n)=>{m.zoomBy(e,t,n),v=!0},field:()=>!!m.battle||m.freeFlight});let wn=new ly(o.timeline,e,{scrub:e=>{m.release(),p.scrubTo(e)},fly:e=>{m.release(),p.flyTo(e)},step:e=>{m.release(),p.step(e)},toggle:()=>{m.release(),p.toggle()},touched:y,scene:e=>De(e)}),Tn=!1,En=new Ov(o.element,e,new Set(a.filter(e=>e.door!==!1).map(e=>e.battleId)),{watch:()=>{Re(),h?.toggle(!1),m.release(),Tn=!0,p.flyTo(0),y()},ground:e=>{p.pause(),h?.toggle(!1),Fe(e,void 0,{film:!0}),y()}});o.canvas.addEventListener(`pointerdown`,y),addEventListener(`resize`,()=>{w||(m.resize(),P(),v=!0)}),o.canvas.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),o.fail(`Графика была сброшена системой. Обновите страницу.`,!0)}),o.canvas.addEventListener(`webglcontextrestored`,()=>location.reload());let Dn=-1,On=performance.now(),kn=0,An=!1,jn=0,Mn=t=>{if(requestAnimationFrame(Mn),!O_(t,jn))return;jn=t;let n=Math.min(.1,(t-On)/1e3);On=t;let r=hr.reading&&!Fn&&!!cr.dataset.ready;if(w){w.draw(t,r);return}if(C){r||Se(n),C.frame(t,r),hr.project(C.projection,E||!!ke?.open||!!Fn||!!c.current),or(E||!!ke?.open||!!Fn||!!c.current||Bt||!!k||r);return}if(Fn&&!zn)return;if(!m.ready){Tr||Dr();return}if(Tn&&!p.busy&&(Tn=!1,p.play(),v=!0),An&&(v=!0),!v&&!p.busy&&!m.handActive&&!m.steering&&!m.refining)return;v=!1,An=!0;let i=p.update(n);if(o.update(i),de(i),En.update(i,p.playing||Tn),Pt(i),Ue?.update(i.day),nt?.update(i,p.playing),Xe(),!rt&&p.playing&&it().catch(()=>{}),wn.update(i,p.playing),m.draw(i,n,o.keep()),zn&&Bn&&!Un){let e=m.diveProgress;Bn.style.opacity=(e<=.5?0:e>=.97?1:(e=>e*e*(3-2*e))((e-.5)/.47)).toFixed(3)}kn||(kn=Date.now(),Ze(),It()),Cn(),bn(),ze.height(m.distanceKm),Ye?.frame(),nn(i.key),ln(),i.chapterIndex!==Dn&&(Dn=i.chapterIndex,$t(),h?.open||m.battle||Pe||hr.reading||A(`#${e.chapters[Dn].id}`)),An=!1},Nn=(tn.routes[n]??[]).filter(t=>t.engine!==`field`||D(t.id)&&e.fields.has(t.id)),Pn=e=>Nn.find(t=>[t.id,...t.aliases??[]].some(t=>e.split(`~`)[0]===`#ground-`+t)),Fn=``,In=0,Ln=0,Rn=0,zn=!1,Bn=null,Vn=0,Hn=0,Un=!1,Wn=0,Gn=()=>document.hidden||matchMedia(`(prefers-reduced-motion: reduce)`).matches,Kn=e=>e<0?`${-e} до н. э.`:String(e),qn=(e=520)=>{clearTimeout(Hn),++Vn;let t=Bn;if(Bn=null,!t)return;let n=getComputedStyle(t).opacity;t.getAnimations().forEach(e=>e.cancel()),t.animate([{opacity:n},{opacity:0}],{duration:e,easing:`ease-out`,fill:`forwards`}).finished.then(()=>t.remove(),()=>t.remove())};function Jn(e){clearTimeout(Hn),++Vn;let t=Bn;if(t||(t=Bn=document.createElement(`div`),t.className=`cg-cloud`,t.setAttribute(`aria-hidden`,`true`),t.style.cssText=`position:fixed;inset:0;z-index:60;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 46%,#f3f5f6 0%,#dfe5ea 46%,#b9c4cd 100%)`,document.body.append(t)),t.replaceChildren(),e){let n=document.createElement(`p`),r=document.createElement(`span`),i=document.createElement(`span`),a=document.createElement(`span`);n.style.cssText=`position:absolute;left:50%;top:46%;translate:-50% -50%;margin:0;display:grid;justify-items:center;gap:.9rem;width:max-content;max-width:88vw;text-align:center;text-wrap:balance;color:rgba(7,9,13,.8);opacity:0;transition:opacity .7s ease .45s`,r.textContent=e.title,r.style.cssText=`font:500 clamp(1.7rem,3.4vw,3.2rem)/1.05 var(--serif);letter-spacing:.03em`,i.style.cssText=`width:3.2rem;height:1px;background:rgba(7,9,13,.34)`,a.textContent=e.note,a.style.cssText=`font:500 max(.68rem,10px)/1 var(--mono);letter-spacing:.26em;color:rgba(7,9,13,.58)`,n.append(r,i,a),t.append(n)}return t}let Yn=e=>{e.getAnimations().forEach(e=>e.cancel()),e.style.opacity=`1`;let t=e.firstElementChild;t&&(t.style.opacity=`1`),clearTimeout(Hn),Hn=window.setTimeout(()=>qn(),2e4)};function Xn(e=340,t){let n=Jn(t),r=Vn,i=Number(getComputedStyle(n).opacity);return n.getAnimations().forEach(e=>e.cancel()),i<1&&n.animate([{opacity:i},{opacity:1}],{duration:e,easing:`ease-in-out`,fill:`forwards`}),new Promise(t=>window.setTimeout(()=>{let e=Bn===n&&r===Vn;e&&Yn(n),t(e)},i<1?e:0))}function Zn(e,t=!1,n){if(Gn()){e();return}let r=Rn;Xn(340,n).then(n=>{r===Rn?(e(),n&&!t&&qn(760)):n&&qn(260)})}let Qn=t=>{if(!t)return;if(t.at)return t.at;let n=(e.fields.get(t.id)??e.fields.get(t.id.replace(/-\d+$/,``)))?.centre;return n?[n.lat,n.lng]:void 0};function $n(e,t){if(Gn())return Promise.resolve();if(w||C||m.battle)return Xn(340,t).then(()=>{});if(!e||!m.ready||!kn)return Promise.resolve();let n=++Wn;zn=!0,v=!0;let r=Jn(t);return Un=Number(getComputedStyle(r).opacity)>.5,Un&&Yn(r),m.dive(e[0],e[1],2800).finally(()=>{n===Wn&&(zn=!1,Bn===r&&Yn(r))})}function er(e){return w&&(e.engine===`paris`?w.kind!==`room`:e.engine===`room`&&T===e.id)?Promise.resolve():$n(Qn(e),{title:e.title,note:Kn(e.year)})}let tr=document.createElement(`div`);tr.className=`cg-doors`,tr.style.cssText=`position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden`,tr.hidden=!0,o.element.append(tr);let nr=null,rr=[];function ir(){tr.replaceChildren(),tr.hidden=!0,rr=[],nr=null}let ar=(e,t)=>e<720?{top:Math.min(138,t*.15),right:96,bottom:Math.min(95,t*.1),left:10}:{top:138,right:140,bottom:95,left:34};function or(e){let t=C,n=t?.projection.relief;if(!t||!n)return;if(nr!==t){ir(),nr=t;let e=Number(m.battle?.date.start.slice(0,4));for(let t of Gt(Nn,n,e)){let e=Nn.find(e=>e.id===t.id),n=document.createElement(`button`),r=document.createElement(`span`),i=document.createElement(`em`);n.type=`button`,n.className=`cg-spot`,n.title=`Войти в сцену 1:1`,n.setAttribute(`aria-label`,`${t.title}: войти в сцену 1:1`),n.dataset.door=t.id,r.textContent=t.title,i.style.cssText=`font:500 max(.6rem,9px)/1 var(--mono);font-style:normal;letter-spacing:.14em;color:rgba(242,236,225,.72)`,n.append(document.createElement(`i`),r,i),n.addEventListener(`pointerdown`,e=>e.stopPropagation()),n.addEventListener(`click`,t=>{t.stopPropagation(),wr(e)}),tr.append(n),rr.push({door:t,el:n,far:i,on:!1,said:``,at:``})}}let r=e||!rr.length||o.element.classList.contains(`cg-clean`);if(tr.hidden!==r&&(tr.hidden=r),r)return;let i=t.projection.camera,a=tr.clientWidth,s=tr.clientHeight;for(let e of rr){let t=qt(Kt({x:e.door.x,y:n.heightAt(e.door.x,e.door.z)+14,z:e.door.z},i.matrixWorldInverse.elements,i.projectionMatrix.elements),a,s,ar(a,s));if(!!t!==e.on&&(e.on=!!t,e.el.classList.toggle(`cg-spot-on`,e.on)),!t)continue;let r=`translate3d(${t.x}px,${t.y}px,0)`,o=Jt(Math.hypot(i.position.x-e.door.x,i.position.z-e.door.z));r!==e.at&&(e.at=r,e.el.style.transform=r),o!==e.said&&(e.said=o,e.far.textContent=o)}}let sr=Ut(i,Nn,tn.bundles?.[n]??[],e=>{e?wr(e,void 0,k&&e.year===1812?`day`:void 0):Sr()}),cr=sr.rail;function lr(e){c.close(),C?.setFilm(!1),C?.returnToStreet(e),M()}function ur(){c.close(),C?.setFilm(!0),E&&m.battle&&A(`#film-`+m.battle.id)}let dr=null,fr=null,pr=null,mr=()=>fr??=H(async()=>{let{europe:e}=await import(`./europe-9v_X2zUj.js`);return{europe:e}},__vite__mapDeps([4]),import.meta.url).then(({europe:t})=>(dr=t(i,e,Nn,gr),pr&&=(dr.select(...pr),null),dr),e=>{throw fr=null,e}),hr={get reading(){return dr?.reading??!1},project:(...e)=>{dr?.project(...e)},select:(...e)=>{dr?dr.select(...e):(pr=e,e[0]&&mr().catch(e=>console.error(e)))},open:(...e)=>mr().then(t=>t.open(...e)),close:()=>{dr?.close()}},gr={visit:(e,t)=>void wr(e,void 0,t),sound:e=>C?.sound(e),walk:lr,film:ur,clear:()=>c.close(),layout:P,address:t=>{t?A(t):C?E&&m.battle?A(`#film-`+m.battle.id):M():w?.address?A(w.address()):w?A(`#ground-`+([`street`,`bread`,`moat`,`square`,`bridge`].includes(m.renderer.domElement.dataset.view??``)?`bastille-1789`:`notre-dame-1789`)):!Fn&&!m.battle&&A(`#`+e.chapters[p.frame.chapterIndex].id)},above:()=>{ke?.open?c.close():ke?.available?c.open(`tactics`):c.open(`hours`)},seek:e=>{C?.setFilm(!1),V.setMinutes(e),y()}};function _r(e,t=!0){hr.select(e,!!e&&k===e,t),sr.active(e),Ln=0,cr.dataset.active=e,cr.dataset.maxCalls=`0`,delete cr.dataset.ready,delete cr.dataset.ms}function vr(e,t){cr.dataset.active!==e||Fn&&Fn!==e||(t>Ln&&(Ln=t,cr.dataset.maxCalls=String(Ln)),cr.dataset.ready!==e&&(Fn===e&&(cr.dataset.ms=String(Math.round(performance.now()-In))),Fn=``,cr.setAttribute(`aria-busy`,`false`),cr.dataset.ready=e,zn||qn()))}function yr(){w&&(w.dispose(),w=null,T=``,m.resize(),P(),_r(``))}function br(e){C&&(C.switching=e),w?.wait(e)}function xr(){br(!1),++Rn,Fn=``,cr.setAttribute(`aria-busy`,`false`),qn(260)}function Sr(){let t=!w&&!C&&!m.battle?Qn(Nn.find(e=>e.id===Fn)):void 0;xr(),t&&zn?m.undive():t&&m.freeFlight&&m.distanceKm<60&&m.flyFree(t[0],t[1],900,30),o.wait(null),k=``;let n=()=>{let t=w?Qn(Nn.find(e=>e.id===T)):void 0;yr(),t&&!Gn()&&m.riseFrom(t[0],t[1]),m.battle?Le():(R(),A(`#`+e.chapters[p.frame.chapterIndex].id)),_r(``),v=!0,Dr()};w||C?Zn(n):n()}let Cr;async function wr(t,n=`#ground-`+t.id,r,i){let{id:a}=t,s=++Rn;if(!i&&a===cr.dataset.active&&cr.dataset.ready===a&&k===a==(r===`day`))xr(),r===`film`&&Et(a)?ur():r&&r!==`day`?hr.open(a,r):(hr.close(),w?(A(n),w.route()):lr());else{br(!0),Fn=a,In=performance.now(),cr.setAttribute(`aria-busy`,`true`),++Ne,++ge,Pe=!1,o.wait(null),be=null,p.pause(),Tn=!1;try{if(t.engine===`room`){let e=Lt[a](),[[{mountRoom:r},i]]=await Promise.all([Promise.all([H(()=>import(`./timemachine-Cx_jIcJT.js`).then(e=>e.t),[],import.meta.url),e]),er(t)]);if(s!==Rn)return;if(k=``,Re(),R(),vn(),c.close(),w&&T!==a&&yr(),m.release(),A(n),_r(a),w)w.wait(!1),w.route();else{let e=Nn.filter(e=>e.engine===`room`).map(e=>({id:e.id,title:e.title,year:e.year,place:e.place??``}));w=r(cr.parentElement,m.renderer,i,e=>vr(a,e),e,Zt(t,Nn,Qn)),T=a}qn()}else if(t.engine===`paris`){let[e]=await Promise.all([H(()=>import(`./pilot-BymEjz8l.js`).then(async e=>(Cr??=await e.loadParisPlan(),e)),__vite__mapDeps([5]),import.meta.url),er(t)]);if(s!==Rn)return;w?.kind===`room`&&yr(),k=``,Re(),R(),vn(),c.close(),m.release(),A(n),_r(a),w?(w.wait(!1),w.route()):(w=e.mountParis(cr.parentElement,m.renderer,Cr,e=>vr(a,e)),T=`bastille-1789`)}else{if(await Promise.all([e.need(...my),je(),m.readyField(),H(()=>import(`./atlasView-C-lHTPCf.js`).then(e=>{_e=e}),__vite__mapDeps([0,1]),import.meta.url),er(t)]),s!==Rn)return;yr(),k=r===`day`?a:``,Fe(a,void 0,{ground:!0,film:r===`film`&&Et(a),eyes:i?.eyes??``,minute:i?.minutes,arrived:!0})}r&&r!==`day`&&!(r===`film`&&Et(a))&&(hr.open(a,r),A(`#`+r+`-`+a))}catch(e){if(s!==Rn)return;console.error(e);let n=e?.name===`PlaceBuildError`;n&&!w?Sr():xr();let r=Qn(t);zn?m.undive():r&&!w&&!C&&!m.battle&&m.freeFlight&&m.distanceKm<60&&m.flyFree(r[0],r[1],900,30),o.wait(n?`Это место не открылось. Глобус на месте — выберите другое.`:`Земля не загрузилась. Проверьте соединение.`)}}}let Tr,Er=0;function Dr(){return Tr??=m.load(e=>o.progress(e)).then(()=>{Er&&o.recovered(),Er=0,!w&&!C&&(o.update(p.frame),Pt(p.frame),wn.update(p.frame,!1),En.update(p.frame,!1)),o.ready(),v=!0}).catch(e=>{console.error(e);let t=Math.min(30,2**++Er);o.fail(`Рельеф не загрузился. Проверьте соединение — новая попытка через ${t} с.`,!0),setTimeout(()=>{Tr=void 0,v=!0},t*1e3)})}ne();function Or(){let t=vt(location.hash,e.fields),n=t&&Nn.find(e=>e.id===t.id);if(n){m.ready||o.ready(),wr(n,location.hash,void 0,t);return}let r=Nn.find(e=>e.year===1812&&location.hash===`#day-`+e.id);if(r){m.ready||o.ready(),wr(r,void 0,`day`);return}let i=bt(location.hash);if(i){let{id:e,how:t}=i,n=Nn.find(t=>t.id===e);if(n){m.ready||o.ready(),wr(n,void 0,t);return}if([`tilsit`,`vienna`,`emancipation`,`sevastopol`].includes(e)){!C&&!w&&Dr(),hr.open(e,t);return}}let s=Pn(location.hash);if(s){m.ready||o.ready(),wr(s,location.hash);return}let c=location.hash,l=++Rn;yr(),Dr().then(()=>{if(l!==Rn)return;f&&c===d&&Rt(e=>e.go(f));let t=xt(c);if(t?.kind===`links`)Je(t.ref);else if(t?.kind===`film`){let e=a.find(e=>!t.battle||e.battleId===t.battle);e&&Fe(e.battleId,void 0,{film:!0})}else if(t?.kind===`ground`){let e=a.find(e=>!t.battle||e.battleId===t.battle);e&&Fe(e.battleId,t.time,{ground:!0,eyes:t.eyes})}else t?.kind===`scene`?De(t.id):t?.kind===`plan`&&e.fields.has(t.battle)&&Fe(t.battle,t.time);v=!0})}window.addEventListener(`hashchange`,()=>{Pn(location.hash)||/^#(ground|scene|plan|film|read|day)-/.test(location.hash)?(xr(),Or()):(w||Fn)&&Sr()}),Or();let kr=e=>`${String(Math.floor(e/60)%24).padStart(2,`0`)}${String(Math.floor(e)%60).padStart(2,`0`)}`,Ar=()=>{c.close(),vn(),w||C||m.battle||Fn?Sr():R()},jr=()=>{Bt&&Vt(!1)},Mr={era:n,ix:e,routes:Nn,film:e=>{Ar(),m.leaveFree(),m.release(),Tn=!1,p.flyTo(e),v=!0},overGlobe:(e,t,n,r,i)=>{Ar(),m.release(),Tn=!1,i!==void 0&&p.flyTo(i),m.flyFree(e,t,n,r),v=!0},open:e=>{c.close(),vn();let t=Gv(e);t?(jr(),Rt(e=>e.go(t))):(A(e),xr(),Or())},address:()=>location.hash,eyes:(e,t,n)=>!C||m.battle?.id!==e||Fn?!1:(V.setMinutes(t),n&&C.eyesOf(n),y(),!0),page:e=>{jr(),Rt(t=>t.go(e))},glance:(e,t)=>{C||w||(m.glance(e,t),Be.set({lat:e,lng:t},[{lat:e,lng:t,color:`gold`}]),v=!0)},follow:e=>{C||w||(Re(),m.follow({kind:`person`,id:e}),ze.set(m.currentLevel,m.following),v=!0)},take:e=>w?.kind===`room`?(w.take(e),w.hand(),!0):C&&!Fn?C.showThing({id:e,hand:!0,used:!1}):!1,minutes:e=>m.battle?(V.setMinutes(e),y(),!0):!1,sheet:e=>{if(e===`pictures`){let e=Qt?av(Qt.pictures,en):-1;Qt?.open(Math.max(0,e))}else jr(),c.open(e)},hold:e=>{Fn||(w?w.kind===`room`&&w.hold(e):C?e?C.hold():C.running||C.toggleLive():m.battle||(e?(Tn=!1,p.pause()):Tn=!0,v=!0))},held:()=>Fn?null:w?w.kind===`room`?w.held:null:C?!C.running:m.battle?null:!(p.playing||Tn),placeKey:()=>Fn?``:w?`scene:${T}`:C?`ground:${m.battle?.id??``}`:m.battle?`plan:${m.battle.id}`:`globe`,here:()=>{if(w)return{hash:w.address?.()??location.hash,beat:null,title:Nn.find(e=>e.id===T)?.title??``};let e=m.battle;if(e&&C)return{hash:E?`#film-${e.id}`:_t(e,V.value,O),beat:null,title:`${e.name}, ${kr(V.value).replace(/(\d\d)(\d\d)/,`$1:$2`)}`};if(e)return{hash:`#plan-${e.id}-${kr(V.value)}`,beat:null,title:`${e.name}: план`};if(xe)return{hash:`#scene-${xe.rec.id}`,beat:null,title:xe.rec.title};let t=p.frame.key;return{hash:`#${t.chapter.id}`,beat:t,title:t.what||t.chapter.title}},projector:e=>(e!==void 0&&e!==Bt&&Vt(e),Bt),closeSheet:()=>c.close(),openSheet:()=>{jr(),c.refresh(),c.open(`lessons`)},shortLessons:()=>{jr(),Rt(e=>e.go({kind:`index`,what:`lessons`}))},view:()=>{if(Fn)return null;if(w)return w.kind===`room`?{on:`room`,view:w.sight}:{on:`pilot`,view:w.sight};if(C)return E?null:{on:`ground`,view:C.sight};if(m.battle)return null;let e=m.freeSight;return e?{on:`globe`,view:{lat:e.lat,lng:e.lng,km:e.distance,pitch:e.pitch,bearing:e.bearing}}:null},hand:()=>C&&!Fn&&!E?C.thing:null,showHand:e=>C&&!Fn&&!E?C.showThing(e):!1,see:e=>{if(Fn)return!1;switch(e.on){case`room`:return w?.kind===`room`&&w.see(e.view);case`pilot`:return w&&w.kind!==`room`?w.see(e.view):!1;case`ground`:return!C||E?!1:(C.see(e.view),y(),!0);case`globe`:return C||w||m.battle?!1:(m.flyFree(e.view.lat,e.view.lng,e.view.km,e.view.pitch,e.view.bearing),v=!0,!0)}}};function Nr(){return Ot??=H(async()=>{let{mountLessons:e}=await import(`./lesson-HbjDmZ1k.js`);return{mountLessons:e}},__vite__mapDeps([6]),import.meta.url).then(({mountLessons:e})=>Dt=e(Mr),e=>{throw Ot=null,e})}dy(d)&&Nr().then(e=>e.fromAddress(d).then(t=>{t||e.resume()}),e=>console.error(e)),addEventListener(`hashchange`,()=>{!Dt&&location.hash.startsWith(`#lesson-`)&&Nr().then(e=>e.fromAddress(location.hash),()=>{})}),document.fonts.ready.then(()=>{m.measureLabels(),P(),v=!0}),requestAnimationFrame(Mn),window.__chrono={ix:e,clock:p,stage:m,get room(){return h},get standalone(){return w},readyRoom:Ft,dock:c,openSpot:yn,closeSpot:vn,seek:e=>{p.scrubTo(e);for(let e=0;e<200;e++)p.update(.05);v=!0},field:Fe,leaveField:Le,get links(){return Ue},get pauses(){return nt},get tactics(){return ke},get firstFrame(){return kn},readyLinks:Ke,readyPauses:it,need:e.need,arcs:Be,finds:()=>Ye,ask:tt,sameTime:se,ground:()=>C,openGround:ve,closeGround:Oe,minutes:e=>V.setMinutes(e),openScene:De,get scene(){return xe},sceneAt:e=>{I&&(I.target=e,L(e))},get shot(){return I?{u:I.u,target:I.target}:null}}}var _y=document.getElementById(`chrono`);if(_y){let e=window.__CHRONO_ERA&&tn.eras[window.__CHRONO_ERA]?window.__CHRONO_ERA:tn.default,t=tn.eras[e],n=e=>Kh(e).then(t=>{if(!t.ok)throw Error(e);return t.json()});Promise.all([n(t.core),n(tn.world.rivers)]).then(([r,i])=>{let a=ht(r,e=>{let r=t.shelves[e];return r?n(r):Promise.resolve({})});if(location.hash===`#bench`)return Promise.all([a.need(...le),H(()=>import(`./bench-BJ8uYlBB.js`),__vite__mapDeps([7]),import.meta.url)]).then(([,{startBench:e}])=>e(_y,a.pkg));gy(a,r,e,V_(i))}).catch(e=>{console.error(e),_y.textContent=`Данные эпохи не загрузились. Проверьте соединение и обновите страницу.`})}export{Ia as $,wo as $t,uc as A,l as An,su as At,Y as B,cu as Bt,fg as C,C as Cn,Eu as Ct,wf as D,y as Dn,_l as Dt,Lh as E,h as En,bd as Et,Io as F,Bn as Ft,vo as G,lu as Gt,zc as H,La as Ht,Mc as I,Gn as It,Wr as J,du as Jt,Nc as K,$l as Kt,Lc as L,Hd as Lt,Qa as M,kc as Mt,Ic as N,wc as Nt,Q as O,v as On,_d as Ot,So as P,Ai as Pt,jn as Q,Co as Qt,Zc as R,Un as Rt,lg as S,A as Sn,Du as St,$h as T,_ as Tn,Ea as Tt,Qi as U,wu as Ut,Bc as V,Rr as Vt,ks as W,vl as Wt,nu as X,fu as Xt,la as Y,rd as Yt,X as Z,pu as Zt,C_ as _,T as _n,J as _t,Gv as a,Ji as an,au as at,Ag as b,ae as bn,ms as bt,Hv as c,Jt as cn,Rs as ct,rv as d,H as dn,Cc as dt,xu as en,Fa as et,nv as f,Et as fn,Sn as ft,T_ as g,le as gn,ki as gt,w_ as h,We as hn,Ko as ht,Kv as i,q as in,ad as it,Kd as j,u as jn,yd as jt,ph as k,o as kn,Wo as kt,jv as l,en as ln,ou as lt,j_ as m,Ye as mn,zr as mt,ry as n,An as nn,Da as nt,Rv as o,Xi as on,As as ot,Q_ as p,mt as pn,wn as pt,Sd as q,Oo as qt,Wv as r,K as rn,Mn as rt,Vv as s,hn as sn,Cd as st,uy as t,Tn as tn,Hs as tt,Mv as u,Lt as un,dc as ut,Dg as v,E as vn,$i as vt,Jh as w,w as wn,yn as wt,ug as x,M as xn,Ou as xt,Og as y,O as yn,Es as yt,Rc as z,gn as zt};