const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./parts-D12ytYcl.css","./atlasView-CPrzK7vh.css","./lomonosov-SF2y4wso.css","./room-C0hTFZgS.css","./storyfilm-BtJMD9PQ.css","./pictures-DGWCiRjE.css","./subjects-CmxJYB_c.css","./europe-BEYJGXf2.css","./pilot-MXtZB9BC.css","./lesson-MxZGzvH7.css","./bench-DKtgyPg_.css"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";function t(e,t=190){let n=``;for(let r of e.match(/[^.!?…]+[.!?…]+[»"”)]?\s*/g)??[e]){if(n&&n.length+r.length>t)break;n+=r}return(n||e).trim()}var n=[`января`,`февраля`,`марта`,`апреля`,`мая`,`июня`,`июля`,`августа`,`сентября`,`октября`,`ноября`,`декабря`],r=[`январь`,`февраль`,`март`,`апрель`,`май`,`июнь`,`июль`,`август`,`сентябрь`,`октябрь`,`ноябрь`,`декабрь`],i=Math.floor;function a(e){let t=/^(-?\d{1,4})-(\d{2})-(\d{2})$/.exec(e);if(!t)throw Error(`not a date: ${e}`);return{y:+t[1],m:+t[2],d:+t[3]}}var o=(e,t=2)=>String(e).padStart(t,`0`),s=e=>`${o(e.y,4)}-${o(e.m)}-${o(e.d)}`;function c(e){let t=i((14-e.m)/12),n=e.y+4800-t,r=e.m+12*t-3;return e.d+i((153*r+2)/5)+365*n+i(n/4)-i(n/100)+i(n/400)-32045}function l(e){let t=e+32044,n=i((4*t+3)/146097),r=t-i(146097*n/4),a=i((4*r+3)/1461),o=r-i(1461*a/4),s=i((5*o+2)/153);return{d:o-i((153*s+2)/5)+1,m:s+3-12*i(s/10),y:100*n+a-4800+i(s/10)}}function u(e){let t=e+32082,n=i((4*t+3)/1461),r=t-i(1461*n/4),a=i((5*r+2)/153);return{d:r-i((153*a+2)/5)+1,m:a+3-12*i(a/10),y:n-4800+i(a/10)}}var d=e=>c(a(e)),f=e=>s(l(e)),p=e=>u(d(e));function m(e){let t=a(e);return d(e)-c({y:t.y,m:1,d:1})+1}function h(e){if(!e)return null;let t=/^(\d{1,2}):(\d{2})$/.exec(e);if(!t)throw Error(`not a time: ${e}`);return+t[1]+t[2]/60}var g=e=>{let t=Math.round(e*60);return`${o(i(t/60)%24)}:${o(t%60)}`};function _(e,t=` г.`,r=!0){let i=a(e),o=p(e);return!r||e>=`1918-02-14`?`${i.d} ${n[i.m-1]} ${i.y}${t}`:o.y===i.y?o.m===i.m?`${o.d} (${i.d}) ${n[o.m-1]} ${i.y}${t}`:`${o.d} ${n[o.m-1]} (${i.d} ${n[i.m-1]}) ${i.y}${t}`:`${o.d} ${n[o.m-1]} ${o.y}${t} (${i.d} ${n[i.m-1]} ${i.y}${t})`}var v=(e,t)=>e.m===t.m?`${e.d}–${t.d} ${n[e.m-1]}`:`${e.d} ${n[e.m-1]} — ${t.d} ${n[t.m-1]}`;function y(e,t,r=` г.`,i=!0){if(!t||t===e)return _(e,r,i);let o=a(e),s=a(t),c=p(e),l=p(t);if(i&&t>=`1918-02-14`){if(e<`1918-02-14`)return`${_(e,r)} — ${_(t,r)}`;i=!1}return i?c.y!==s.y||c.y!==l.y||o.y!==s.y?`${_(e,r)} — ${_(t,r)}`:c.m===l.m&&o.m===s.m&&c.m===o.m?`${c.d}–${l.d} (${o.d}–${s.d}) ${n[c.m-1]} ${o.y}${r}`:`${v(c,l)} (${v(o,s)}) ${o.y}${r}`:o.y===s.y?`${v(o,s)} ${o.y}${r}`:`${_(e,r,!1)} — ${_(t,r,!1)}`}function b(e,t,n=` г.`,r=!0,i){if(!i||!r||!t||t===e)return y(e,t,n,r&&i?.start!==`gregorian`);let a=i.start===`dual`,o=i.end===`dual`;return a===o?y(e,t,n,a):`${_(e,n,a)} — ${_(t,n,o)}`}function x(e,t,n=` г.`,i=!0){let o=i&&e<`1918-02-14`?p(e):a(e),s=i&&(t??e)<`1918-02-14`?p(t??e):a(t??e);return o.y===s.y?o.m===s.m?`${r[o.m-1]} ${o.y}${n}`:`${r[o.m-1]} — ${r[s.m-1]} ${o.y}${n}`:`${r[o.m-1]} ${o.y}${n} — ${r[s.m-1]} ${s.y}${n}`}var S=e=>!!e&&typeof e==`object`&&(e.kind===`chapter`||e.kind===`event`||e.kind===`node`)&&typeof e.id==`string`,C=e=>!!e&&typeof e==`object`&&typeof e.sourceId==`string`&&typeof e.citationDetail==`string`;function w(e){if(!e||typeof e!=`object`)return null;let t=e,n=(Array.isArray(t.threads)?t.threads:[]).flatMap(e=>{let t=e;return t&&typeof t.id==`string`&&typeof t.title==`string`&&Array.isArray(t.items)?[{id:t.id,title:t.title,items:t.items.filter(S)}]:[]}),r=(Array.isArray(t.causes)?t.causes:[]).flatMap(e=>{let t=e;return t&&typeof t.id==`string`&&S(t.from)&&S(t.to)&&typeof t.text==`string`&&Array.isArray(t.provenance)&&t.provenance.length&&t.provenance.every(C)?[t]:[]});return n.length||r.length?{threads:n,causes:r}:null}function T(e,t){let n=e=>e.kind===t.kind&&e.id===t.id,r=e?.causes??[];return{out:r.filter(e=>n(e.from)),in:r.filter(e=>n(e.to))}}var E=(e,t)=>(e?.threads??[]).filter(e=>e.items.some(e=>e.kind===t.kind&&e.id===t.id)),D=Math.PI/180,O=180/Math.PI,k=6371,A=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),j=(e,t,n)=>e+(t-e)*n,M=(e,t,n)=>{let r=A((n-e)/(t-e));return r*r*(3-2*r)},N=e=>{let t=A(e);return t*t*t*(t*(6*t-15)+10)},ee=(e,t,n)=>e+(((t-e)%360+540)%360-180)*n;function P(e,t){let n=e*D,r=t*D,i=Math.cos(n);return[i*Math.cos(r),Math.sin(n),-i*Math.sin(r)]}function F(e){let t=Math.hypot(e[0],e[1],e[2])||1;return{lat:Math.asin(A(e[1]/t,-1,1))*O,lng:Math.atan2(-e[2],e[0])*O}}var te=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ne=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function re(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var ie=(e,t)=>Math.atan2(Math.hypot(...ne(e,t)),te(e,t));function ae(e,t,n){let r=ie(e,t);if(r<1e-9)return[e[0],e[1],e[2]];let i=Math.sin(r),a=Math.sin((1-n)*r)/i,o=Math.sin(n*r)/i;return re([e[0]*a+t[0]*o,e[1]*a+t[1]*o,e[2]*a+t[2]*o])}var oe=(e,t)=>ie(P(e.lat,e.lng),P(t.lat,t.lng))*k;function se(e){let t=e.replace(`#`,``),n=parseInt(t.length===3?t.split(``).map(e=>e+e).join(``):t,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}var ce=(e,t,n)=>[j(e[0],t[0],n),j(e[1],t[1],n),j(e[2],t[2],n)],le={synchrony:[`synchrony`,`artworks`],people:[`people`,`chronicle`],battles:[`battles`,`fieldThings`],army:[`forces`,`arms`,`equipment`,`uniforms`],lessons:[`lessons`,`fires`,`archive`],story:[]};({synchrony:[`provenance`],story:[`caption`]}).synchrony;var ue=(e,t)=>{let n={...e};for(let t of Object.keys(e))delete e[t];for(let r of t.order){let i=r in t.fields?t.fields[r]:n[r];i!==void 0&&(e[r]=i)}for(let t of Object.keys(n))t in e||(e[t]=n[t])},de=Object.keys(le);function fe(e){if(e.length===1)return e[0];let t={};for(let n of e)for(let[e,r]of Object.entries(n)){let n=t[e];Array.isArray(r)&&Array.isArray(n)?n.push(...r):r&&typeof r==`object`&&!Array.isArray(r)&&n&&typeof n==`object`&&!Array.isArray(n)?Object.assign(n,r):t[e]=Array.isArray(r)?[...r]:r&&typeof r==`object`?{...r}:r}return t}function pe(e){return Array.isArray(e)?e:(e.ids?e.ids.split(`
`):[]).map((t,n)=>[t,e.at[n]===`-`?``:de[Number(e.at[n])]])}function me(e){let t=e.people.map(({stops:e,...t})=>e?{...t,stops:e.map(([e,t,n,r,i])=>({from:e,...t?{to:t}:{},place:{name:n,coord:{lat:r,lng:i}}}))}:t),n=e.events.map(([e,t,n,r,i,a,o,s])=>({id:e,kind:t,date:n,title:r,...i?{battleId:i}:{},...a===void 0?{}:{place:{name:a,coord:{lat:o,lng:s}}}})),{grid:r,...i}=e,a=Object.entries(r).flatMap(([e,t])=>Object.entries(t).flatMap(([t,n])=>Array.from({length:n},()=>({chapterId:e,regionId:t}))));return{...i,people:t,events:n,nodes:a}}var he=(e,t)=>{let n={};for(let r of t)e[r]!==void 0&&(n[r]=e[r]);return n},ge=e=>({name:e.name,coord:e.coord});function _e(e){let t=e.realm?.title;return(e.posts??[]).filter(e=>!!t&&e.post===t&&(e.from||e.to)).map(e=>({...e.from?{from:e.from}:{},...e.to?{to:e.to}:{}}))}function ve(e,t,n){return e.realm?(e.reign??[]).some(e=>(!e.from||n(e.from)<=t)&&(!e.to||t<=n(e.to))):!1}function ye(e){return{people:(e.people??[]).map(e=>({...he(e,[`id`,`short`,`side`,`rank`]),...e.realm?{realm:he(e.realm,[`title`,`realm`,`seat`]),reign:_e(e),...e.figure?{figure:he(e.figure,[`drawing`,`over`,`hair`,`stars`])}:{}}:{},...e.stops?.length?{stops:e.stops.map(e=>({...he(e,[`from`,`to`]),place:ge(e.place)}))}:{}})),events:(e.chronicle??[]).map(e=>({...he(e,[`id`,`kind`,`date`,`title`,`battleId`]),...e.place?{place:ge(e.place)}:{}})),nodes:(e.synchrony??[]).map(e=>he(e,[`chapterId`,`regionId`])),battles:(e.battles??[]).map(e=>({...he(e,[`id`,`name`,`chapterId`,`date`,`centre`,`extentKm`]),sides:[...new Set(e.units.map(e=>e.side))],phases:e.phases.length}))}}function be(e,t){for(let n of e){let e=t[String(n.battleId)];if(e)for(let[t,r]of Object.entries(e))(t===`source`||t===`heights`)&&n[t]&&typeof n[t]==`object`?Object.assign(n[t],r):n[t]=r}}function xe(e,t,n){for(let[n,r]of Object.entries(t))n!==`sources`&&n!==`chapterParts`&&n!==`epoch`&&n!==`groundParts`&&(e[n]=r);let r=t.chapterParts;if(r)for(let t of e.chapters??[]){let e=r[String(t.id)];if(!e)continue;Object.keys(e.fields).length&&ue(t,e);let n=t.narrativeBeats;e.beats?.forEach((e,t)=>{e&&n?.[t]&&ue(n[t],e)})}let i=new Map((e.sources??[]).map(e=>[e.id,e]));for(let e of t.sources??[])i.has(e.id)||i.set(e.id,e);e.sources=[...i.values()].sort((e,t)=>(n.get(e.id)??1/0)-(n.get(t.id)??1/0))}var Se=.46,I=e=>Se+.15999999999999998*A((e-1500)/1e3),Ce=.0012,we=14,Te=e=>5+e/1e3*.15,L={"solid-advance":9,"flank-maneuver":8,"retreat-dashed":8,"partisan-raid":4,"supply-train":4,journey:4,"character-path":4,expedition:5,diffusion:6,provenance:4},Ee=e=>d(e.start)+(h(e.time)??12)/24;function R(e){let t=[];e.forEach((e,n)=>{let r=e.timelineEnd-e.timelineStart,i=e.camera;e.narrativeBeats.forEach((a,o)=>{i=a.camera??(o===0?e.camera:i);let s=a.date??e.date;t.push({index:t.length,t:e.timelineStart+a.timeOffset*r,chapterIndex:n,beatInChapter:o,chapter:e,beat:a,camera:i,day:Ee(s),hour:h(s.time)??12,precision:s.precision,seconds:a.durationSec??we,what:a.what??e.title,where:a.where??e.place,moodId:e.mood,travel:Se})})});for(let e=0;e<t.length-1;e++){let n=t[e].camera.target,r=t[e+1].camera.target;t[e].travel=I(oe({lat:n.lat,lng:n.lng},{lat:r.lat,lng:r.lng}))}return t}function z(e){return t=>{let n=0;for(;n<e.length-1&&e[n+1].t<=t;)n++;let r=e[n],i=e[n+1];if(!i)return r.day;let a=i.t-(i.t-r.t)*r.travel;return t<a?r.day:j(r.day,i.day,A((t-a)/(i.t-a)))}}function De(e){return t=>{if(!e.length)return 0;if(t<=e[0].day)return e[0].t;for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(t<=i.day){let e=i.t-(i.t-r.t)*r.travel;return i.day===r.day?e:j(e,i.t,A((t-r.day)/(i.day-r.day)))}}return e[e.length-1].t}}var Oe=(e,t,n,r)=>[e[0]*n+t[0]*r,e[1]*n+t[1]*r,e[2]*n+t[2]*r],ke=(e,t)=>Math.sqrt(Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]));function Ae(e){let t=e.path.map(e=>P(e.lat,e.lng)),n=[0];for(let e=1;e<t.length;e++)n.push(n[e-1]+ie(t[e-1],t[e]));let r=n.map(e=>e/(n[n.length-1]||1)),i=[],a=[];for(let e=0;e<t.length-1;e++){a.push(i.length);let n=t[e],r=t[e+1],o=ie(n,r);if(o<1e-9)continue;let s=t[e-1],c=t[e+2];(!s||ie(s,n)<1e-9)&&(s=Oe(n,r,2,-1)),(!c||ie(c,r)<1e-9)&&(c=Oe(r,n,2,-1));let l=ke(s,n),u=l+ke(n,r),d=u+ke(r,c),f=Math.max(1,Math.ceil(o/Ce));for(let e=0;e<f;e++){let t=l+(u-l)*(e/f),a=Oe(s,n,(l-t)/l,t/l),o=Oe(n,r,(u-t)/(u-l),(t-l)/(u-l)),p=Oe(r,c,(d-t)/(d-u),(t-u)/(d-u)),m=Oe(a,o,(u-t)/u,t/u),h=Oe(o,p,(d-t)/(d-l),(t-l)/(d-l));i.push(re(Oe(m,h,(u-t)/(u-l),(t-l)/(u-l))))}}a.push(i.length),i.push(t[t.length-1]);let o=[0];for(let e=1;e<i.length;e++)o.push(o[e-1]+ie(i[e-1],i[e]));let s=o[o.length-1]||1,c=o.map(e=>e/s);return{points:i,along:c,lengthKm:s*k,atWaypoint:a.map(e=>c[e]),byLegs:r}}function je(e,t){if(t<=e[0].along)return e[0].men;for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(t<=i.along)return i.along===r.along?i.men:j(r.men,i.men,(t-r.along)/(i.along-r.along))}return e[e.length-1].men}function Me(e,t,n){let{points:r,along:i,lengthKm:a,atWaypoint:o,byLegs:s}=Ae(e),c=e=>{let t=s.findIndex(t=>Math.abs(t-e)<1e-5);if(t>=0)return o[t];for(let t=0;t<s.length-1;t++)if(e<=s[t+1])return j(o[t],o[t+1],(e-s[t])/(s[t+1]-s[t]||1));return 1},l=`faction`in e?t.factions.find(t=>t.id===e.faction)??null:null,u=`faction`in e?l?.color??`parchment`:e.color??`parchment`,f=`strength`in e&&e.strength?.length?e.strength.map(e=>({along:c(e.along),men:e.men})):null,p=e.path.length-1,m=[];return e.path.forEach((t,r)=>{let i=t.date?d(t.date):t.at===void 0?r===0?n(e.progressStart):r===p?n(e.progressEnd):null:n(t.at);i!==null&&m.push({day:i,along:o[r]})}),{id:e.id,label:e.label,style:e.style,color:u,faction:l,points:r,along:i,lengthKm:a,widthKm:f?i.map(e=>Te(je(f,e))):null,strength:f,keys:m,next:null,operational:`scale`in e&&e.scale===`operational`,unitId:`unitId`in e?e.unitId??null:null}}function Ne(e,t){let n=e.keys;if(!n.length||t<n[0].day)return-1;for(let e=0;e<n.length-1;e++){let r=n[e],i=n[e+1];if(t<=i.day)return i.day===r.day?i.along:j(r.along,i.along,(t-r.day)/(i.day-r.day))}return n[n.length-1].along}function B(e,t){let n=Ne(e,t);if(n<0)return null;let r=e.along,i=0,a=r.length-1;for(;a-i>1;){let e=i+a>>1;r[e]<=n?i=e:a=e}let o=r[a]>r[i]?A((n-r[i])/(r[a]-r[i])):0,s=ae(e.points[i],e.points[a],o),c=e.points[Math.min(e.points.length-1,a+3)];return{at:F(s),ahead:F(c)}}function Pe(e,t){if(!e.strength)return 0;let n=e.strength[0].men;for(let r of e.strength)if(r.along<=t+1e-6)n=r.men;else break;return n}var Fe=e=>L[e],Ie=(e,t)=>Number(e.later??!1)-Number(t.later??!1)||d(e.date.start)-d(t.date.start)||e.id.localeCompare(t.id),Le=4e3;function Re(e,t,n){let r=[...e.chapters].sort((e,t)=>e.order-t.order),i=R(r),a=De(i),o=z(i),s=[...e.vectors??[],...r.flatMap(e=>e.vectors)].map(t=>Me(t,e,o));for(let e of s){if(!e.strength||!e.keys.length)continue;let t=e.points[e.points.length-1],n=e.keys[e.keys.length-1].day;e.next=s.find(r=>r!==e&&r.strength&&r.faction===e.faction&&r.keys.length>0&&r.keys[0].day>=n&&ie(t,r.points[0])*6371<60)??null}let c=new Map,l=[];r.forEach((e,t)=>{for(let n of e.places??[])c.has(n.id)||(c.set(n.id,t),l.push(n))});let u=new Map((e.moods??[]).map(e=>[e.id,e])),f=new Map,p=new Map,m=[],h=(t,n)=>{let i=e.regions.find(e=>e.id===t),a=r[n]?.id;return i?i.stands?.find(e=>e.chapterId===a)?.place??i.place:null},g=e=>{let t=f.get(e.sourceId);return{source_type:t?.sourceType??`academic_monograph`,author_or_institution:t?.authorOrInstitution??``,title:t?.title??e.sourceId,citation_detail:e.citationDetail,certainty:e.certainty,...t?.url?{url:t.url}:{}}},_=t?me(t.core.inventory):ye(e),v=(e,t)=>d(e.date.start)-d(t.date.start)||e.id.localeCompare(t.id),y=new Map(_.people.map(e=>[e.id,e])),b=[..._.events].sort(v),x=new Map(_.battles.map(e=>[e.id,e])),S=r.map(e=>_.nodes.filter(t=>t.chapterId===e.id)),C=new Map,T=new Map,E=new Map,D=new Map,O=new Map,k=new Map,j=[],M=new Map,N=new Map,ee=new Set(t?[]:de),te=(e,t)=>{e.clear();for(let[n,r]of t)e.set(n,r)},ne=()=>{te(f,e.sources.map(e=>[e.id,e])),te(p,e.synchrony.map(e=>[e.id,e])),m=r.map(t=>e.synchrony.filter(e=>e.chapterId===t.id).sort(Ie)),te(C,(e.people??[]).map(e=>[e.id,e])),te(T,(e.forces??[]).map(e=>[e.id,e])),te(E,(e.equipment??[]).map(e=>[e.id,e])),te(D,(e.uniforms??[]).map(e=>[e.id,e])),te(O,(e.battles??[]).map(e=>[e.id,e])),k.clear();for(let t of e.forces??[])if(t.parentId){let e=k.get(t.parentId)??[];e.push(t),k.set(t.parentId,e)}j.length=0,j.push(...[...e.chronicle??[]].sort(v));let t=ee.has(`people`)?e.people??[]:_.people;N=new Map(t.map(e=>[e.id,(e.stops??[]).map(e=>({s:e,a:d(e.from),b:d(e.to??e.from)+1}))])),M.clear();for(let t of e.synchrony)for(let e of t.people??[]){let n=M.get(e)??[];n.push(t),M.set(e,n)}};ne();let re=w(n??t?.core.epoch),oe=new Map((t?.core.library??e.sources.map(e=>[e.id,``])).map(([e],t)=>[e,t])),se=new Map(t?.core.library??[]),ce=new Set,le=new Map,ue=new Map,fe=new Set,pe=n=>{let r=ue.get(n);return r||(r=t.read(n).then(r=>{if(ee.has(n))return;xe(e,r,oe),r.epoch!==void 0&&(re=w(r.epoch));let i=t.core.grounds?.grounds;r.groundParts&&Array.isArray(i)&&be(i,r.groundParts),ee.add(n),ne();for(let e of fe)e(n)}),ue.set(n,r),r.catch(()=>ue.delete(n))),r};return{pkg:e,get epoch(){return re},chapters:r,beats:i,tracks:s,places:l,placeChapter:c,seconds:i.reduce((e,t)=>e+t.seconds,0),moods:u,tOfDay:a,dayOfT:o,dual:e.calendar===`julian-gregorian`,regions:e.regions,nodes:p,nodesOf:e=>m[e]??[],regionPlace:h,source:e=>f.get(e),provenance:g,people:C,forces:T,equipment:E,uniforms:D,battles:O,chronicle:j,childrenOf:e=>k.get(e)??[],personAt:(e,t)=>{let n=N.get(e);if(!n||!n.length||t<n[0].a)return null;for(let e=0;e<n.length;e++){let r=n[e],i=n[e+1];if(t<r.b)return{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:i?.s??null,moving:!1};if(i&&t<i.a){if(i.a-r.b>8)return t<r.b+3?{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:i.s,moving:!1}:null;let e=A((t-r.b)/Math.max(.5,i.a-r.b));return{at:F(ae(P(r.s.place.coord.lat,r.s.place.coord.lng),P(i.s.place.coord.lat,i.s.place.coord.lng),e)),stop:r.s,next:i.s,moving:!0}}}let r=n[n.length-1];return t<r.b+3?{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:null,moving:!1}:null},nodesOfPerson:e=>M.get(e)??[],roster:y,events:b,fields:x,gridOf:e=>S[e]??[],has:(...e)=>e.every(e=>ee.has(e)),need:(...e)=>t?Promise.all(e.filter(e=>!ee.has(e)).map(pe)).then(()=>void 0):Promise.resolve(),shelvesOf:e=>{let t=new Set;for(let n of e){let e=se.get(n);e&&!ee.has(e)&&t.add(e)}return[...t]},soon:(...e)=>{if(t)for(let t of e)ee.has(t)||ue.has(t)||ce.has(t)||Date.now()-(le.get(t)??-1/0)<Le||(ce.add(t),setTimeout(()=>{ce.delete(t),pe(t).catch(()=>{le.set(t,Date.now())})},0))},onShelf:e=>(fe.add(e),()=>fe.delete(e))}}function ze(e,t){let n=e.pkg.strengthCounter?.factionId,r=n?e.tracks.filter(e=>e.strength&&e.faction?.id===n&&e.keys.length):[];if(!r.length)return null;let i=new Set(r.map(e=>e.next).filter(Boolean)),a=e.dayOfT(t),o=Math.min(...r.map(e=>e.keys[0].day)),s=Math.max(...r.map(e=>e.keys[e.keys.length-1].day)),c=0;for(;c<e.beats.length-1&&e.beats[c+1].t<=t;)c++;let l=e.beats.find(t=>t.chapterIndex===e.beats[c]?.chapterIndex)?.day??a;if(a<o||l>s)return null;let u=0,d=0,f=-1;for(let e of r){if(i.has(e))continue;let t=e;for(;t.next&&a>=t.next.keys[0].day;)t=t.next;let n=Pe(t,Math.max(0,Ne(t,a)));u+=n;let r=e.strength[0].men;r>f&&(f=r,d=n)}return{total:u,main:d}}var Be=[[1,49],[25,47],[51,47],[69,50],[84,53.5],[100,58],[121,65],[140,70],[161,76],[196,88],[244,82],[263,74],[283,68],[298,63],[314,58],[329,54],[344,51.5]],Ve={by:14,lng:-8,width:24},He=[[45.3,6.9,.9,.9,36],[46.5,9.4,.6,1.8,36],[47,12.6,.55,1.8,34],[42.7,.6,.35,1.3,30],[43.3,42.2,.5,1.3,36],[42.5,45.2,.5,1.3,36],[39.8,42.8,1.2,2.4,18],[49.2,20,.35,.9,20],[48.4,23.7,.4,.9,13],[47.4,25,.6,.55,14],[46.4,26,.6,.4,12],[45.5,25.2,.28,.8,18],[45.4,23.4,.3,.8,19],[42.7,24.7,.22,1.3,15],[42,23.6,.35,.5,19],[44.3,16.7,.45,.8,13],[42.9,19.2,.5,.8,17],[61.3,8.2,1.2,1.3,18],[67,16,1.8,2.2,14],[61,59.2,4,1.2,6]],Ue=3.5,We=.8;function V(e){let t=((e-1)%365+365)%365+1,n=Be.length-1;for(;n>0&&Be[n][0]>t;)n--;let r=Be[n],i=Be[(n+1)%Be.length],a=i[0]>r[0]?i[0]:i[0]+365;return j(r[1],i[1],M(0,1,(t-r[0])/(a-r[0])))}function Ge(e,t){let n=e-Ve.by*Math.exp(-(((t-Ve.lng)/Ve.width)**2));for(let[r,i,a,o,s]of He)n+=s*Math.exp(-(((e-r)/a)**2)-((t-i)/o)**2);return n}var Ke=(e,t,n)=>M(n-Ue,n+Ue,Ge(e,t)),qe=(e,t,n)=>Ke(t,n,V(e))>.5;function Je(e,t,n,r){let i=V(e),a=Ge(t,n),o=Ke(t,n,i),s=A(r/We)*(1-M(6,11,i-a));if(s<=o)return{line:i,cover:o};let c=.5-Math.sin(Math.asin(1-2*s)/3);return{line:a+Ue-2*Ue*c,cover:s}}var Ye=e=>Number.isInteger(e)?`${e}.`:`${e}`,Xe=`
float snowCover(float lat, float lng, float line, float torn, float rough){
 vec2 e = vec2((lng - ${Ye(Ve.lng)}) / ${Ye(Ve.width)}, 0.);
 float c = lat - ${Ye(Ve.by)} * exp(-e.x * e.x), m = 0.;
${He.map(([e,t,n,r,i])=>`  e = vec2((lat - ${Ye(e)}) / ${Ye(n)}, (lng - ${Ye(t)}) / ${Ye(r)}); m += ${Ye(i)} * exp(-dot(e, e));`).join(`
`)}
  return smoothstep(line - ${Ye(Ue)}, line + ${Ye(Ue)}, c + m + torn + rough * min(m * .1, 1.));
}`,Ze=[[1,.9],[95,.8],[128,.12],[160,0],[186,.12],[222,.45],[257,.62],[288,.8],[320,.92]];function Qe(e){let t=((e-1)%365+365)%365+1,n=Ze.length-1;for(;n>0&&Ze[n][0]>t;)n--;let r=Ze[n],i=Ze[(n+1)%Ze.length],a=i[0]>r[0]?i[0]:i[0]+365;return j(r[1],i[1],M(0,1,(t-r[0])/(a-r[0])))}function $e(e,t){let n=t<0?(e+182-1)%365+1:((e-1)%365+365)%365+1,r=Math.min(Math.max(Math.abs(t),35),66),i=296+(57-r)*3.2,a=i-22,o=i-58,s=128+(r-55)*3-18;return n>=i||n<s?{season:`bare`,k:1}:n>=o?{season:`autumn`,k:Math.min(1,(n-o)/(a-o))}:{season:`leaf`,k:0}}var et=35,tt={haze:[.72,.62,.5],rim:[1,.8,.55],exposure:1,tint:[.56,.52,.42],snow:0,snowLine:90,saturation:1,embers:0},nt={haze:[.62,.72,.84],rim:[.62,.78,1],exposure:1,tint:[.65,.7,.76],snow:0,snowLine:90,saturation:.65,embers:0};function rt(e){let t=e.camera;return{lat:t.target.lat,lng:t.target.lng,distance:t.distance,pitch:t.pitch,bearing:t.bearing,fov:t.fov??et}}function H(e,t){let n=M(0,1,t);return{...e,distance:e.distance*(1-.045*n),bearing:e.bearing+2.4*n}}function it(e,t,n){let r=P(e.lat,e.lng),i=P(t.lat,t.lng),a=ie(r,i)*k,o=Math.sin(Math.PI*n),s=Math.min(2600,a*.42+Math.abs(e.distance-t.distance)*.12),c=F(ae(r,i,n));return{lat:c.lat,lng:c.lng,distance:j(e.distance,t.distance,n)+s*o,pitch:j(e.pitch,t.pitch,n)-Math.min(14,a/90)*o,bearing:ee(e.bearing,t.bearing,n),fov:j(e.fov,t.fov,n)}}function at(e,t){let n=e.moods.get(t);return n?{haze:se(n.air.haze),rim:se(n.air.rim),exposure:n.air.exposure,tint:se(n.ground.tint),snow:n.ground.snow,snowLine:90,saturation:n.ground.saturation,embers:n.particles.embers}:tt}var ot=(e,t,n)=>({haze:ce(e.haze,t.haze,n),rim:ce(e.rim,t.rim,n),exposure:j(e.exposure,t.exposure,n),tint:ce(e.tint,t.tint,n),snow:j(e.snow,t.snow,n),snowLine:j(e.snowLine,t.snowLine,n),saturation:j(e.saturation,t.saturation,n),embers:j(e.embers,t.embers,n)});function st(e,t){let n=at(e,t.moodId),{target:r}=t.camera,{line:i,cover:a}=Je(m(f(Math.floor(t.day))),r.lat,r.lng,n.snow),o=A(n.snow/We);return{...n.snow>=.3?ot(tt,n,A(a/o)):ot(n,nt,.75*A(a-o)),embers:n.embers,snow:We*a,snowLine:i}}var ct=new WeakMap;function lt(e,t){let n=ct.get(e);return n||ct.set(e,n=e.beats.map(t=>st(e,t))),n[t]}function ut(e,t,n,r){let i=f(Math.floor(e));return n&&(t.precision===`month`||t.precision===`season`||t.precision===`year`)?x(i,void 0,``,r):_(i,``,r)}function dt(e,t){let n=e.beats,r=0;for(;r<n.length-1&&n[r+1].t<=t;)r++;return r}function ft(e,t){let n=A(t),r=dt(e,n),i=e.beats[r],a=e.beats[r+1]??null,o=a?a.t:1,s=a?o-(o-i.t)*i.travel:o,c=n<s||!a,l=s>i.t?A((n-i.t)/(s-i.t)):1,u=a&&!c?A((n-s)/(o-s)):0,d=N(u),p=H(rt(i),l),h=a&&!c?it(p,rt(a),d):p,_=e.dayOfT(n),v=a?j(i.hour,a.hour,d):i.hour,y=a&&d>=.5?a:i,b=c?1:d<.5?1-M(.02,.3,d):M(.7,.98,d),x=a!==null&&Math.floor(i.day)===Math.floor(a.day),S=c||d>.92,C=a?ot(lt(e,r),lt(e,r+1),d):lt(e,r),w=y.where.coord,T=b>=1?{lat:w.lat,lng:w.lng}:F(ae(P(h.lat,h.lng),P(w.lat,w.lng),b));return{t:n,key:y,chapterIndex:y.chapterIndex,flight:u,held:l,titles:b,quote:y.beat.pullQuoteNodeId?e.nodes.get(y.beat.pullQuoteNodeId)??null:null,chapterTitles:a&&!c&&i.chapterIndex!==a.chapterIndex?b:1,pose:h,day:_,when:ut(c?i.day:_,y,S,e.dual),hour:c&&i.precision===`hour`||x&&i.precision===`hour`&&a.precision===`hour`?g(v):null,what:y.what,where:y.where,at:T,caption:y.beat.caption,sun:{dayOfYear:m(f(Math.floor(_))),hour:v,lng:h.lng},air:C,lines:e.tracks.map(e=>({id:e.id,progress:Ne(e,_)})),strength:ze(e,n)}}var pt=2,mt=class{ix;t=0;playing=!1;target=0;flight=null;glide=null;settle=null;last;constructor(e,t=0){this.ix=e,this.t=this.target=A(t),this.last=ft(e,this.t),this.last.caption===void 0&&!e.has(`story`)&&e.need(`story`).catch(()=>{})}get frame(){return this.last}get busy(){return this.playing||this.flight!==null||this.glide!==null||this.settle!==null||Math.abs(this.target-this.t)>1e-6}get aim(){return this.target}play(){this.t>=1&&(this.t=this.target=0),this.flight=null,this.glide=null,this.playing=!0}pause(){this.playing=!1}toggle(){this.playing?this.pause():this.play()}scrubTo(e){this.flight&&=(this.settle={from:this.last.pose,w:0},null),this.playing=!1,this.glide=null,this.target=A(e)}glideTo(e){let t=A(e);if(this.playing=!1,this.flight=null,Math.abs(t-this.t)<1e-6){this.glide=null,this.target=t;return}let n=A(Math.abs(t-this.t)*this.pace((t+this.t)/2)*.32,.35,1.5);this.glide={t0:this.t,t1:t,elapsed:0,seconds:n},this.target=t}flyTo(e){let t=A(e);Math.abs(t-this.t)<1e-6||(this.playing=!1,this.settle=null,this.glide=null,this.flight={t0:this.t,t1:t,from:this.last.pose,elapsed:0,seconds:A(1.1+5.2*Math.abs(t-this.t),1.1,3.6)},this.target=t)}step(e){let t=this.ix.beats,n=dt(this.ix,this.target+1e-9),r=t[n].t;if(e>0&&n>=t.length-1){this.flyTo(1);return}let i=e>0?n+1:(this.target-r)*this.pace(r)>pt?n:Math.max(0,n-1);this.flyTo(t[i].t)}pace(e){let t=this.ix.beats,n=dt(this.ix,e),r=t[n],i=t[n+1]?.t??1;return r.seconds/Math.max(1e-6,i-r.t)}update(e){this.ix.has(`story`)||this.ix.soon(`story`);let t=Math.min(.1,Math.max(0,e));if(this.flight){let e=this.flight;e.elapsed+=t;let n=N(e.elapsed/e.seconds);this.t=j(e.t0,e.t1,n);let r=ft(this.ix,this.t);return this.last={...r,pose:it(e.from,ft(this.ix,e.t1).pose,n)},e.elapsed>=e.seconds&&(this.t=e.t1,this.flight=null,this.last=ft(this.ix,this.t)),this.last}if(this.glide){let e=this.glide;e.elapsed+=t,this.t=j(e.t0,e.t1,N(e.elapsed/e.seconds)),e.elapsed>=e.seconds&&(this.t=e.t1,this.glide=null)}else this.playing?(this.target=A(this.target+t/this.pace(this.target)),this.t=this.target,this.t>=1&&(this.playing=!1)):(this.t+=(this.target-this.t)*(1-Math.exp(-t/.085)),Math.abs(this.target-this.t)<2e-5&&(this.t=this.target));let n=ft(this.ix,this.t);return this.settle&&(this.settle.w+=t/.45,this.settle.w>=1?this.settle=null:n={...n,pose:it(this.settle.from,n.pose,N(this.settle.w))}),this.last=n}},ht=new Set([`2.0`,`2.1`,`2.2`,`2.3`,`2.4`,`2.5`,`2.6`,`2.7`,`2.8`,`2.9`]);function gt(e){let t=e;if(!t||!ht.has(t.schemaVersion)||!Array.isArray(t.chapters)||!t.chapters.length||!Array.isArray(t.sources))throw Error(`Картридж не прочитан: ожидается схема 2.0–2.9 с главами и библиотекой источников.`);return t}function _t(e,t){return Re(gt(e),void 0,t)}function vt(e,t){if(!e||typeof e!=`object`||!e.cartridge||!e.inventory||!e.library)throw Error(`Ядро картриджа не прочитано.`);e.library=pe(e.library);let n=gt(e.cartridge);return n.synchrony??=[],n.artworks??=[],Re(n,{core:e,read:t})}var yt={"war-1812":`field/1812-finds.json`};function bt(e,t,n){let r=(Math.floor(t)%1440+1440)%1440,i=f(d(e.date.start)+Math.floor(t/1440)),a=String(Math.floor(r/60)).padStart(2,`0`)+String(r%60).padStart(2,`0`);return`#ground-${e.id}-d${i}-${a}${n?`-`+n:``}`}function xt(e,t){let n=/^#ground-([a-z0-9-]+)-d(\d{4}-\d{2}-\d{2})-([01]\d|2[0-3])([0-5]\d)(?:-([a-z0-9-]+))?$/.exec(e);if(!n)return;let r=n[1],i=n[2],a=t.get(r);if(a&&f(d(i))===i)return{id:r,minutes:(d(i)-d(a.date.start))*1440+Number(n[3])*60+Number(n[4]),eyes:n[5]??``}}var St=`[a-z][a-z0-9]*(?:-18(?:12|25))?`;function Ct(e){let t=/^#(read|film)-([a-z][a-z0-9-]*)$/.exec(e);return t?{kind:`place`,how:t[1]===`film`?`film`:`read`,id:t[2]}:null}function wt(e){let t=/^#links-([a-z]+)-([a-z0-9-]+)$/.exec(e);if(t)return{kind:`links`,ref:{kind:t[1],id:t[2]}};let n=/^#film(?:-([a-z][a-z0-9]*))?$/.exec(e);if(n)return n[1]?{kind:`film`,battle:n[1]}:{kind:`film`};let r=RegExp(`^#ground(?:-(${St}))?(?:-(\\d{4}))?(?:-([a-z]+))?$`).exec(e);if(r){let e={kind:`ground`,eyes:r[3]??``};return r[1]&&(e.battle=r[1]),r[2]&&(e.time=r[2]),e}let i=RegExp(`^#plan-(${St})(?:-(\\d{4}))?$`).exec(e);if(i)return i[2]?{kind:`plan`,battle:i[1],time:i[2]}:{kind:`plan`,battle:i[1]};let a=/^#scene-([a-z0-9-]+)$/.exec(e);return a?{kind:`scene`,id:a[1]}:null}var Tt=`1812-09-07`,Et=e=>600+Math.round(4*e.centre.lng),Dt={smolensk:[`dnieper-gate`,`smolensk-wall`,`smolensk-bridge`],moscow:[`kremlin`,`kitay-gorod`,`trading-rows`,`moskvoretsky-bridge`],petersburg:[`admiralty`,`senate`,`winter-palace`,`peter-paul-cathedral`,`peter-paul-fortress`]};function Ot(e){if(e.date.start===`1812-09-07`)return e;let t=Dt[e.id];if(!t)return e;let n=e.features.filter(e=>t.includes(e.id)),r=`Общий момент выбран редакцией. Часы приближённо показывают местное среднее солнечное время. Ориентиры взяты с планов разных лет. Вид города на этот день условен (U).`;return{id:e.id,centre:e.centre,extentKm:e.extentKm,name:`7 сентября · `+e.name.split(/[.:·]/)[0],chapterId:`borodino`,date:{start:Tt,precision:`day`},features:n,units:[],hq:[],strengths:[],losses:[],method:r,provenance:n.map(e=>e.provenance),phases:n.map((e,t)=>({time:[`08:00`,`14:00`,`17:00`,`18:00`,`19:00`][t],timeLabel:`Условный час осмотра`,title:e.name,text:r,provenance:e.provenance,evidence:`reconstruction`}))}}var kt=e=>[`borodino`,`smolensk`,`austerlitz`].includes(e),At=e({towards:()=>Nt,withStories:()=>Mt}),jt=(e,t)=>Math.atan2(-(t[0]-e[0]),-(t[1]-e[1]))*180/Math.PI;function Mt(e,t){if(!t)return e;let n=[...e.people??[],...t.people??[]],r=new Map,i=new Map(n.map(e=>[e.id,e])),a=(t,n,r)=>{let a=i.get(n),o=t.cast[n];if(!a)throw Error(`${e.id}/${t.id}: нет человека ${n}`);let s=o?.at??a.at;for(let e of o?.steps??[])e.t<=r&&(s=e.away??e.by?.[e.by.length-1]??s);return s};for(let n of t.stories)for(let[t,o]of Object.entries(n.cast)){let s=i.get(t);if(!s)throw Error(`${e.id}/${n.id}: нет человека ${t}`);let c=[...s.does??[]],l=o.at??s.at,u=o.steps.map((e,t)=>{let r;typeof e.does==`number`?r=e.does:e.does&&(r=c.findIndex(t=>t===e.does),r<0&&(r=c.push(e.does)-1));let i=o.steps[t+1]?.t??n.round;return{t:e.t,...e.by?{by:e.by}:{},...e.face?{face:typeof e.face==`string`?a(n,e.face,(e.t+i)/2):e.face}:{},...r===void 0?{}:{does:r},...e.low?{low:e.low}:{},...e.bare?{bare:!0}:{},...e.away?{away:e.away}:{}}}),d={story:n.id,tells:n.tells,round:n.round,beats:u},{path:f,...p}=s;r.set(t,{...p,at:l,pose:o.pose??(s.pose===`walk`||s.pose===`carry`?s.pose:`stand`),...o.turn===void 0?{}:{turn:o.turn},does:c,part:d})}let o=t.stories.flatMap(e=>(e.all??[]).map(t=>({...t,round:e.round})));return{...e,people:n.map(e=>r.get(e.id)??e),...o.length?{swells:[...e.swells??[],...o]}:{}}}var Nt=jt,Pt=[[/папирос|самокрут|сигар|papiros/i,`cigarette`],[/трубк/i,`pipe`],[/стакан|самовар|samovar/i,`glass`],[/чашк/i,`cup`],[/поднос/i,`tray`],[/хлеб|chai|obed|булк/i,`bread`],[/перо|pero|ручк|карандаш/i,`pen`],[/гармон/i,`accordion`],[/винтовк|ружь/i,`rifle`],[/метл/i,`broom`],[/кочерг/i,`poker`],[/трубка телефон/i,`receiver`],[/pyaltsy|пяльц|иголк|шить/i,`needle`],[/marka|деньг|монет|рубл/i,`coins`],[/башмак|сапог/i,`hammer`],[/шапк|фуражк/i,`cap`],[/книг|knigi|evangelie/i,`book`],[/газет|extrablatt/i,`newspaper`],[/листок|listok|бумаг|записк|zapiska|zayavlenie|protokol|\bakt\b/i,`paper`],[/икон|ikona/i,`icon`],[/флаг|flag/i,`flag`],[/хоругв|khorugv/i,`horugv`]],Ft=new Set([`none`,`charka`,`cap`,`paper`,`book`,`pipe`,`coins`,`cup`,`spoon`,`poker`,`watch`]),It=new Set([`hold`,`carry`,`carry-two`]),Lt=new Set([`talk`,`shout`,`argue`,`read-aloud`,`sell`,`sing`]);function Rt(e){if(e.holds)return Ft.has(e.holds)?e.holds:Pt.find(([t])=>t.test(e.holds))?.[1]}function zt(e,t){if(!t?.length||!e.people)return e;let n=new Map,r=new Map(e.people.map(e=>[e.id,e])),i=new Set(e.sources.map(e=>e.id));for(let e of t)if(i.has(e.source.sourceId))for(let t of e.who){let i=r.get(t);if(!i||i.does)continue;let a=(e.with??[]).map(e=>r.get(e)).find(e=>!!e&&e.id!==t&&e.space===i.space),o=Rt(e),s=e.says&&(Lt.has(e.act)||!a)&&e.who.length===1?e.says:void 0,c=It.has(e.act)&&!o?`wait`:e.act;n.set(t,[...n.get(t)??[],{act:c,note:{text:e.what.endsWith(`.`)?e.what:e.what+`.`,provenance:[e.source],evidence:e.ours?`reconstruction`:`mentioned`,...e.why?{basis:e.why}:{}},...a?{with:a.id}:{},...o?{holds:o}:{},...e.goal?{goal:e.goal}:{},...e.mind?{mind:e.mind}:{},...s?{says:s}:{}}])}return n.size?{...e,people:e.people.map(e=>n.has(e.id)?{...e,does:n.get(e.id)}:e)}:e}var Bt=(function(){let e=typeof document<`u`&&document.createElement(`link`).relList;return e&&e.supports&&e.supports(`modulepreload`)?`modulepreload`:`preload`})(),Vt=function(e,t){return new URL(e,t).href},Ht={},Ut=function(e){return e.pathname.endsWith(`.css`)},Wt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},U=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Vt(t,n);let r=s(t),i=Ut(r);return Wt(Ht,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:Bt,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{let i=a=>{t.removeEventListener(`load`,i),t.removeEventListener(`error`,i),a.type===`error`?n(Error(`Unable to preload CSS for ${r}`)):e(a)};t.addEventListener(`load`,i),t.addEventListener(`error`,i)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Gt={"lomonosov-lab-1752":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.l).then(e=>e.lomonosov1752),[],import.meta.url),"erebuni-782bc":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.d).then(e=>e.erebuni782),[],import.meta.url),"rome-forum":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.i).then(e=>e.romeForum),[],import.meta.url),"moscow-university-1755":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.s).then(e=>e.moscow1755),[],import.meta.url),"marx-london":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.c).then(e=>e.marxLondon),[],import.meta.url),"mendeleev-1869":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.a).then(e=>e.mendeleev1869),[],import.meta.url),"tauride-duma-1906":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.n).then(e=>e.taurideDuma1906),[],import.meta.url),"winter-palace-1914":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.t).then(e=>e.winterPalace1914),[],import.meta.url),"petrograd-1917":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.l).then(e=>e.petrograd1917),[],import.meta.url),"bloody-sunday-1905":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.A).then(e=>e.bloodySunday1905),[],import.meta.url),"portsmouth-1905":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.r).then(e=>e.portsmouth1905),[],import.meta.url),"zurich-1917":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.t).then(e=>e.zurich1917),[],import.meta.url),"sealed-train-1917":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.o).then(e=>e.sealedTrain1917),[],import.meta.url),"pskov-1917":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.s).then(e=>e.pskov1917),[],import.meta.url),"finland-station-1917":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.d).then(e=>e.finlandStation1917),[],import.meta.url),"khodynka-1896":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.o).then(e=>e.khodynka1896),[],import.meta.url),"vyborg-bread-1917":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.r).then(e=>e.vyborgBread1917),[],import.meta.url),"tauride-february-1917":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.i).then(e=>e.tauride1917),[],import.meta.url),"winter-palace-1917":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.n).then(e=>e.winterPalace1917),[],import.meta.url),"constituent-1918":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.f).then(e=>e.constituent1918),[],import.meta.url),"brest-1918":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.p).then(e=>e.brest1918),[],import.meta.url),"ipatiev-1918":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.u).then(e=>e.ipatiev1918),[],import.meta.url),"sukharevka-1922":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.a).then(e=>e.sukharevka1922),[],import.meta.url),"dostoevsky-1866":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.f).then(e=>e.dostoevsky1866),[],import.meta.url),"novgorod-1270":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.o).then(e=>e.novgorod),[],import.meta.url),"kyiv-988":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.u).then(e=>e.kyiv988),[],import.meta.url),"torzhok-1812":()=>U(()=>import(`./timescenes-1812-CDUnJLPi.js`).then(e=>e.t).then(e=>e.torzhok1812),[],import.meta.url),"pushkin-mikhailovskoe-1825":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.a).then(e=>e.pushkin1825),[],import.meta.url),"yasnaya-polyana-1873":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.t).then(e=>e.yasnayaPolyana),[],import.meta.url),"kronstadt-1803":()=>U(()=>import(`./timescenes-1812-CDUnJLPi.js`).then(e=>e.s).then(e=>e.kronstadt1803),[],import.meta.url),"vienna-belvedere-1759":()=>U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.n).then(e=>e.viennaBelvedere1759),[],import.meta.url),"fili-1812":()=>U(()=>import(`./timescenes-1812-CDUnJLPi.js`).then(e=>e.c).then(e=>e.fili1812),[],import.meta.url),"poklonnaya-1812":()=>U(()=>import(`./timescenes-1812-CDUnJLPi.js`).then(e=>e.r).then(e=>e.poklonnaya1812),[],import.meta.url),"petrovsky-1812":()=>U(()=>import(`./timescenes-1812-CDUnJLPi.js`).then(e=>e.i).then(e=>e.petrovsky1812),[],import.meta.url),"tarutino-1812":()=>U(()=>import(`./timescenes-1812-CDUnJLPi.js`).then(e=>e.n).then(e=>e.tarutino1812),[],import.meta.url),"nikolskoe-1885":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.i).then(e=>e.nikolskoe1885),[],import.meta.url),"nikolskoe-1885-01-11":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.i).then(e=>e.nikolskoe1885strike),[],import.meta.url),"mkht-1902":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.k).then(e=>e.mkht1902),[],import.meta.url),"cherry-orchard-1904":()=>U(()=>import(`./timescenes-1905-BtppVs4B.js`).then(e=>e.O).then(e=>e.cherryOrchard1904),[],import.meta.url),"prechistenka-1919":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.c).then(e=>e.prechistenka1919),[],import.meta.url),"prechistenka-1919-06":()=>U(()=>import(`./timescenes-1917-B_znyXv3.js`).then(e=>e.c).then(e=>e.prechistenka1919june),[],import.meta.url),"maloyaroslavets-1812":()=>U(()=>import(`./timescenes-1812-CDUnJLPi.js`).then(e=>e.a).then(e=>e.maloyaroslavets1812),[],import.meta.url),"berezina-1812":()=>U(()=>import(`./timescenes-1812-CDUnJLPi.js`).then(e=>e.l).then(e=>e.berezina1812),[],import.meta.url)},Kt={...Object.fromEntries([`tarutino-1812`,`fili-1812`,`poklonnaya-1812`,`petrovsky-1812`,`maloyaroslavets-1812`].map(e=>[e,()=>U(()=>import(`./war-1812-aILkGxwX.js`),[],import.meta.url)])),"bloody-sunday-1905":()=>U(()=>import(`./january-1905-tG1U3T6U.js`),[],import.meta.url),"sukharevka-1922":()=>U(()=>import(`./sukharevka-1922-BKhbyEKp.js`),[],import.meta.url),"khodynka-1896":()=>U(()=>import(`./khodynka-1896-DfPvkxEy.js`),[],import.meta.url),"winter-palace-1914":()=>U(()=>import(`./war-1914-CnvoU2AT.js`),[],import.meta.url),"tauride-duma-1906":()=>U(()=>import(`./duma-1906-5CDm39Oz.js`),[],import.meta.url),"petrograd-1917":()=>U(()=>import(`./smolny-1917-CHSivBFn.js`),[],import.meta.url),"cherry-orchard-1904":()=>U(()=>import(`./orchard-1904-B1Nk8KaL.js`),[],import.meta.url),"berezina-1812":()=>U(()=>import(`./berezina-1812-DiBLEJsL.js`),[],import.meta.url),"finland-station-1917":()=>U(()=>import(`./finland-1917-C00ZGKVR.js`),[],import.meta.url),"sealed-train-1917":()=>U(()=>import(`./train-1917-BWgHc9PZ.js`),[],import.meta.url),"vyborg-bread-1917":()=>U(()=>import(`./february-1917-CVfKT8S-.js`),[],import.meta.url),"winter-palace-1917":()=>U(()=>import(`./october-1917-DpWXG9jr.js`),[],import.meta.url),"constituent-1918":()=>U(()=>import(`./october-1917-DpWXG9jr.js`),[],import.meta.url),"dostoevsky-1866":()=>U(()=>import(`./crime-1866-BDyNuyU_.js`),[],import.meta.url),"pushkin-mikhailovskoe-1825":()=>U(()=>import(`./pushkin-1825-yzYWqO1-.js`),[],import.meta.url),"yasnaya-polyana-1873":()=>U(()=>import(`./yasnaya-1873-C45HQohM.js`),[],import.meta.url),"tauride-february-1917":()=>U(()=>import(`./february-1917-CVfKT8S-.js`),[],import.meta.url)},qt=Object.fromEntries(Object.entries(Gt).map(([e,t])=>[e,async()=>{let[n,r,i,{SEES:a}]=await Promise.all([t(),U(()=>import(`./people.generated-CwCJrbnu.js`),[],import.meta.url),Kt[e]?.(),U(()=>import(`./timescenes-CvjkohYV.js`).then(e=>e.r),[],import.meta.url)]);return Yt(e,n,r.default[e],i?.STORIES[e],a[e])}])),Jt=new Map;function Yt(e,t,n,r,i){let a=Jt.get(e);if(a)return a;let o=Mt(zt(t,n),r),s=i?{...o,spaces:o.spaces.map(e=>i[e.id]?{...e,sees:[...new Set([...e.sees??[],...i[e.id]])]}:e)}:o;return Jt.set(e,s),s}function Xt(e){return/^(Петроград|Ленинград)$/.test(e)?`Петербург`:e}function Zt(e,t){let n=e.find(e=>e.id===t)?.place;if(!n)return[];let r=new Set,i=Xt(n);return e.filter(e=>e.place&&Xt(e.place)===i).sort((e,n)=>e.year-n.year||Number(n.id===t)-Number(e.id===t)||Number(!!e.secondary)-Number(!!n.secondary)).filter(e=>!r.has(e.year)&&(r.add(e.year),!0))}var Qt=e=>e<0?`${-e} до н. э.`:String(e);function $t(e,t,n,r,i={list:[],open:()=>{}}){let a=document.createElement(`div`);a.className=`cg-switch`,a.setAttribute(`role`,`group`),a.setAttribute(`aria-label`,`Земля 1:1 · города и годы`);let o=(e,t,n,r)=>{let i=document.createElement(`button`);return i.type=`button`,i.textContent=t,i.title=n,i.setAttribute(`aria-label`,n),i.onclick=r,e.append(i),i},s=e=>{a.classList.toggle(`expanded`,e),c.setAttribute(`aria-expanded`,String(e))},c=o(a,`1:1   ▾`,`Города и годы · земля 1:1`,()=>s(!a.classList.contains(`expanded`)));c.className=`cg-switch-toggle`;let l=document.createElement(`div`);l.className=`cg-switch-links`;let u=o(l,``,`К глобусу`,()=>{s(!1),r()});u.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6q7 4 14 0M5 18q7-4 14 0"/></svg>`,u.dataset.globe=``;let d=document.createElement(`div`);d.className=`cg-switch-others`,d.setAttribute(`role`,`group`),d.setAttribute(`aria-label`,`Исторические подборки`);let f=o(d,`К глобусу`,`К глобусу`,()=>{s(!1),r()});f.className=`cg-switch-home`;let p=[],m=(e,t)=>{let n=o(e,t.title,t.title+` · `+Qt(t.year),()=>{s(!1),r(t)}),i=document.createElement(`small`);return i.textContent=Qt(t.year),n.append(i),n.dataset.ground=t.id,p.push(n),n};for(let e of t)e.secondary||m(l,e);let h=(e,t)=>{if(!t.length)return;let n=document.createElement(`section`),r=document.createElement(`h3`);r.textContent=e;let i=document.createElement(`div`);t.sort((e,t)=>e.year-t.year).forEach(e=>m(i,e)),n.append(r,i),d.append(n)},g=new Set;for(let e of n){let n=e.routes.map(e=>t.find(t=>t.id===e)).filter(e=>!!e&&!g.has(e.id));n.forEach(e=>g.add(e.id)),h(e.title,n)}if(h(`Другие места`,t.filter(e=>!g.has(e.id))),c.setAttribute(`aria-expanded`,`false`),d.querySelector(`section`)){let e=o(l,`•••`,`Исторические подборки`,()=>s(!a.classList.contains(`expanded`)));e.className=`cg-switch-more`}a.append(l,d);let _=document.createElement(`div`);_.className=`cg-switch-subjects`,_.setAttribute(`role`,`group`),_.setAttribute(`aria-label`,`Предметы`),_.dataset.keepout=``;for(let e of i.list){let t=o(_,e.title,`${e.title}: опыты и сцены по времени и по классам`,()=>{s(!1),i.open(e.id)});t.dataset.subject=e.id,t.setAttribute(`aria-pressed`,`false`)}_.hidden=!i.list.length,a.append(_);let v=e=>{for(let t of _.querySelectorAll(`button`))t.setAttribute(`aria-pressed`,String(t.dataset.subject===e))},y=document.createElement(`div`);y.className=`cg-switch-epochs`,y.setAttribute(`role`,`group`),y.hidden=!0,a.append(y),a.hidden=!p.length,e.append(a),document.addEventListener(`pointerdown`,e=>{a.contains(e.target)||s(!1)}),a.addEventListener(`keydown`,e=>{e.key===`Escape`&&(s(!1),c.focus())});function b(n){a.dataset.mode=t.find(e=>e.id===n)?.engine??(n?`field`:`globe`);for(let e of p)e.setAttribute(`aria-pressed`,String(e.dataset.ground===n));let i=p.find(e=>e.dataset.ground===n);c.textContent=i&&e.classList.contains(`eu-city`)?i.title:i?`1:1 · `+i.title+`  ▾`:`1:1 · Города  ▾`;let l=Zt(t,n);if(y.replaceChildren(),y.hidden=l.length<2,l.length>=2){let e=[...new Set(l.map(e=>e.place))].join(` · `);y.setAttribute(`aria-label`,`${e}: эпохи`);let t=document.createElement(`span`);t.textContent=e,y.append(t);for(let e of l){let t=o(y,Qt(e.year),`${e.place} · ${Qt(e.year)} · ${e.title}`,()=>{s(!1),r(e)});t.setAttribute(`aria-pressed`,String(e.id===n)),t.dataset.ground=e.id}requestAnimationFrame(()=>{let e=y.querySelector(`[aria-pressed=true]`),n=t.offsetWidth;e&&y.scrollWidth>y.clientWidth&&(y.scrollLeft=e.offsetLeft-n-(y.clientWidth-n-e.offsetWidth)/2)})}}return b(``),{rail:a,active:b,subject:v}}var en=[{id:`chemistry`,title:`Химия`,sight:[56.4,17.5,2300,30,0],tall:[58,30.3,5200,0,0],stops:[{id:`lomonosov`,years:`1752–1756`,name:`Михаил Ломоносов`,where:`Петербург, лаборатория на Васильевском острове`,at:[59.941,30.281],mark:`Ломоносов`,year:1752,call:`Встать к столу`,desk:`стол Ломоносова`,trials:[{id:`copper`,title:`Медь тяжелеет в огне`,grade:8,picture:`subject-copper`,way:`lab-table`,sheet:`mass-copper`},{id:`vessel`,title:`Запаянный сосуд`,grade:8,picture:`subject-vessel`,way:`lab-table`,sheet:`sealed-vessel`},{id:`glass`,title:`Стекло цвета моря`,grade:9,picture:`subject-glass`,way:`lab-hearth`,sheet:`sea-glass`},{id:`blue-precipitate`,title:`Голубые хлопья`,grade:8,picture:`subject-blue`,way:`lab-free`,sheet:`blue-precipitate`},{id:`copper-nail`,title:`Медный гвоздь`,grade:8,picture:`subject-nail`,way:`lab-free`,sheet:`copper-nail`},{id:`neutral`,title:`Невидимая встреча`,grade:8,picture:`subject-crimson`,way:`lab-free`,sheet:`neutral`}]},{id:`mendeleev`,years:`1869`,name:`Дмитрий Менделеев`,where:`Петербург, университет`,at:[59.9415,30.2995],mark:`Менделеев`,year:1869,trials:[]}]},{id:`literature`,title:`Литература`,sight:[47.2,6.5,2100,30,0],tall:[48.2,16.8,5200,0,0],stops:[{id:`war-and-peace`,years:`1805`,name:`«Война и мир»`,where:`Лев Толстой · 10 класс`,at:[49.128,16.762],mark:`Аустерлиц`,year:1805,call:`Лечь под это небо`,trials:[{id:`austerlitz-sky`,title:`Небо Аустерлица`,grade:10,picture:`subject-sky`,way:`sky`,by:`глазами князя Андрея`,words:`…он видел над собою далекое, высокое и вечное небо.`}]}]}],tn=Object.values(Object.assign({}))[0],nn=e=>e!==`sky`||!!tn,rn=()=>en.map(e=>({...e,stops:e.stops.map(e=>({...e,trials:e.trials.filter(e=>nn(e.way))}))})).filter(e=>e.stops.some(e=>e.trials.length)),an=e=>{let t=e.stops.flatMap(e=>e.trials.map(t=>({trial:t,stop:e})));return[...new Set(t.map(e=>e.trial.grade))].sort((e,t)=>e-t).map(e=>({grade:e,trials:t.filter(t=>t.trial.grade===e)}))};function on(e){let t=/^#(chemistry|literature)(?:-([\w-]+))?$/.exec(e),n=t&&rn().find(e=>e.id===t[1]);if(!t||!n)return null;for(let e of n.stops){let r=e.trials.find(e=>e.id===t[2]);if(r)return{subject:n,trial:r,stop:e}}return{subject:n}}var sn=class{n=0;ask(){return++this.n}holds(e){return e===this.n}cancel(){this.n++}};function cn(e,t,n,r=60){let[i,a,o,s]=t.bounds,c=[];for(let l of e){if(l.engine!==`room`||!l.at||l.year!==n)continue;let{x:e,z:u}=t.toLocal(l.at[0],l.at[1]);e<i+r||e>o-r||u<a+r||u>s-r||c.push({id:l.id,title:l.title,x:e,z:u})}return c}function ln(e,t,n){let r=t,i=n,a=r[0]*e.x+r[4]*e.y+r[8]*e.z+r[12],o=r[1]*e.x+r[5]*e.y+r[9]*e.z+r[13],s=r[2]*e.x+r[6]*e.y+r[10]*e.z+r[14],c=r[3]*e.x+r[7]*e.y+r[11]*e.z+r[15],l=i[3]*a+i[7]*o+i[11]*s+i[15]*c;return l>1e-6?{x:(i[0]*a+i[4]*o+i[8]*s+i[12]*c)/l,y:(i[1]*a+i[5]*o+i[9]*s+i[13]*c)/l,z:(i[2]*a+i[6]*o+i[10]*s+i[14]*c)/l}:{x:0,y:0,z:2}}function un(e,t,n,r){if(!(Math.abs(e.z)<=1)||!Number.isFinite(e.x)||!Number.isFinite(e.y))return null;let i=(e.x+1)*t/2,a=(1-e.y)*n/2;return i<r.left||i>t-r.right||a<r.top||a>n-r.bottom?null:{x:Math.round(i),y:Math.round(a)}}function dn(e){return e>=30?e<995?`${Math.round(e/10)*10}\u00a0м`:e>=9950?`${Math.round(e/1e3)}\u00a0км`:`${(Math.round(e/100)/10).toFixed(1).replace(`.`,`,`)}\u00a0км`:``}var fn=Math.PI/180;function pn(e,t){let n=e[0]*fn,r=t[0]*fn,i=(t[1]-e[1])*fn,a=Math.sin((r-n)/2)**2+Math.cos(n)*Math.cos(r)*Math.sin(i/2)**2,o=Math.atan2(Math.sin(i)*Math.cos(r),Math.cos(n)*Math.sin(r)-Math.sin(n)*Math.cos(r)*Math.cos(i))/fn;return{km:12742.0176*Math.asin(Math.min(1,Math.sqrt(a))),bearing:(o+360)%360}}function mn(e,t,n,r=30,i=5,a=2){let o=n(e);if(!o)return[];let s=[];for(let r of t){if(r.id===e.id||r.year!==e.year)continue;let t=n(r);if(!t)continue;let{km:i,bearing:a}=pn(o,t);s.push({id:r.id,title:r.title,kind:r.engine===`room`?`scene`:`ground`,km:i,bearing:a})}s.sort((e,t)=>e.km-t.km);let c=s.filter(e=>e.km<=r);return c.length?c.slice(0,i):s.slice(0,a).map(e=>({...e,far:!0}))}var hn=[`к северу`,`к северо-востоку`,`к востоку`,`к юго-востоку`,`к югу`,`к юго-западу`,`к западу`,`к северо-западу`],gn=e=>hn[Math.round((e%360+360)%360/45)%8],_n=e=>`${e.title} · ${dn(e.km*1e3)||`рядом`} ${gn(e.bearing)}`,vn={default:`war-1812`,routes:{"war-1812":[{id:`vienna-belvedere-1759`,title:`Вена`,year:1759,engine:`room`,place:`Вена`,at:[48.1915,16.3809]},{id:`bastille-1789`,title:`Париж`,year:1789,engine:`paris`,place:`Париж`,aliases:[`notre-dame-1789`]},{id:`borodino`,title:`Бородино`,year:1812,engine:`field`,place:`Бородино`,arrival:{date:`1812-09-07`,time:`0730`},eye:{x:1143.5,z:-36.5,bearing:230,tilt:-6},views:[{title:`Перед флешами`,x:1e3,z:250,bearing:265,tilt:2,fov:45},{title:`У Утицы`,x:951,z:1594,bearing:205,tilt:2,fov:45}]},{id:`smolensk`,title:`Смоленск`,year:1812,engine:`field`,place:`Смоленск`,arrival:{date:`1812-08-16`,time:`0930`},eye:{x:23,z:-965,bearing:184,tilt:6}},{id:`moscow`,title:`Москва`,year:1812,engine:`field`,place:`Москва`,arrival:{date:`1812-09-16`,time:`1800`},eye:{x:177,z:-242,bearing:166,tilt:11}},{id:`petersburg`,title:`Петербург`,year:1812,engine:`field`,place:`Петербург`,arrival:{date:`1812-08-01`,time:`1100`},eye:{x:52,z:110,bearing:351,tilt:14},views:[{title:`Нева`,x:-327,z:29,bearing:11,tilt:-4,fov:45},{title:`Собор`,x:111,z:-342,bearing:20,tilt:1,fov:28}]},{id:`paris-1812`,title:`Париж`,year:1812,engine:`field`,place:`Париж`,arrival:{date:`1812-09-07`,time:`1200`},eye:{x:826.5,z:119.8,bearing:18.2,tilt:-3},views:[{title:`У лавки`,x:580,z:-174,bearing:109,tilt:6,fov:57}]},{id:`austerlitz`,title:`Аустерлиц`,year:1805,engine:`field`,secondary:!0,place:`Аустерлиц`,arrival:{date:`1805-12-02`,time:`0900`},eye:{x:-873,z:-667,bearing:245,tilt:2}},{id:`senate-1825`,title:`Сенатская площадь`,year:1825,engine:`field`,secondary:!0,place:`Петербург`,arrival:{date:`1825-12-26`,time:`1300`},eye:{x:-334,z:76,bearing:78,tilt:8},views:[{title:`Сенат`,x:-343,z:42,bearing:226,tilt:5,fov:42},{title:`Нева`,x:-327,z:29,bearing:24,tilt:2,fov:50}]},{id:`lomonosov-lab-1752`,title:`Лаборатория Ломоносова`,year:1752,engine:`room`,secondary:!0,place:`Петербург`,at:[59.941,30.281]},{id:`erebuni-782bc`,title:`Эребуни`,year:-782,engine:`room`,secondary:!0,place:`Ереван`,at:[40.14,44.536]},{id:`rome-forum`,title:`Римский форум`,year:90,engine:`room`,secondary:!0,place:`Рим`,at:[41.8916,12.4866]},{id:`moscow-university-1755`,title:`Главная аптека`,year:1755,engine:`room`,secondary:!0,place:`Москва`,at:[55.7553,37.6178]},{id:`marx-london`,title:`Читальный зал`,year:1867,engine:`room`,secondary:!0,place:`Лондон`,at:[51.5194,-.1269]},{id:`mendeleev-1869`,title:`Кабинет Менделеева`,year:1869,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9415,30.2995]},{id:`tauride-duma-1906`,title:`Первая Дума`,year:1906,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9458,30.378]},{id:`winter-palace-1914`,title:`Манифест о войне`,year:1914,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9399,30.3146]},{id:`nikolskoe-1885`,title:`Никольская мануфактура`,year:1885,engine:`room`,secondary:!0,place:`Орехово-Зуево`,at:[55.803,38.97]},{id:`nikolskoe-1885-01-11`,title:`Никольская: пятый день стачки`,year:1885,engine:`room`,secondary:!0,place:`Орехово-Зуево`,at:[55.803,38.97]},{id:`khodynka-1896`,title:`Ходынское поле`,year:1896,engine:`room`,secondary:!0,place:`Москва`,at:[55.7895,37.534]},{id:`mkht-1902`,title:`Художественный театр`,year:1902,engine:`room`,secondary:!0,place:`Москва`,at:[55.7602,37.6129]},{id:`cherry-orchard-1904`,title:`Премьера «Вишнёвого сада»`,year:1904,engine:`room`,secondary:!0,place:`Москва`,at:[55.7602,37.6129]},{id:`petrograd-1917`,title:`Петроград`,year:1917,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9464,30.3964]},{id:`bloody-sunday-1905`,title:`Кровавое воскресенье`,year:1905,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9008,30.2747]},{id:`portsmouth-1905`,title:`Портсмут: мир с Японией`,year:1905,engine:`room`,secondary:!0,place:`Портсмут`,at:[43.0806,-70.7441]},{id:`zurich-1917`,title:`Цюрих: весть о революции`,year:1917,engine:`room`,secondary:!0,place:`Цюрих`,at:[47.3722,8.5442]},{id:`pskov-1917`,title:`Отречение во Пскове`,year:1917,engine:`room`,secondary:!0,place:`Псков`,at:[57.8128,28.3498]},{id:`sealed-train-1917`,title:`Пломбированный вагон`,year:1917,engine:`room`,secondary:!0,place:`Германия`,at:[52.525,13.369]},{id:`finland-station-1917`,title:`Финляндский вокзал`,year:1917,engine:`room`,secondary:!0,place:`Петроград`,at:[59.9556,30.356]},{id:`vyborg-bread-1917`,title:`Хлебный хвост`,year:1917,engine:`room`,secondary:!0,place:`Петроград`,at:[59.959,30.349]},{id:`tauride-february-1917`,title:`Таврический: два правительства`,year:1917,engine:`room`,secondary:!0,place:`Петроград`,at:[59.9458,30.378]},{id:`winter-palace-1917`,title:`Зимний дворец`,year:1917,engine:`room`,secondary:!0,place:`Петроград`,at:[59.9405,30.3135]},{id:`constituent-1918`,title:`Учредительное собрание`,year:1918,engine:`room`,secondary:!0,place:`Петроград`,at:[59.9458,30.378]},{id:`brest-1918`,title:`Брест-Литовск: ни мира, ни войны`,year:1918,engine:`room`,secondary:!0,place:`Брест-Литовск`,at:[52.0833,23.654]},{id:`ipatiev-1918`,title:`Дом особого назначения`,year:1918,engine:`room`,secondary:!0,place:`Екатеринбург`,at:[56.8445,60.609]},{id:`prechistenka-1919`,title:`Дом Ивана Морозова: зима`,year:1919,engine:`room`,secondary:!0,place:`Москва`,at:[55.7431,37.5968]},{id:`prechistenka-1919-06`,title:`Дом Ивана Морозова: июнь`,year:1919,engine:`room`,secondary:!0,place:`Москва`,at:[55.7431,37.5968]},{id:`sukharevka-1922`,title:`Сухаревка: рынок нэпа`,year:1922,engine:`room`,secondary:!0,place:`Москва`,at:[55.772,37.6328]},{id:`dostoevsky-1866`,title:`Петербург Достоевского`,year:1866,engine:`room`,secondary:!0,place:`Петербург`,at:[59.92691,30.31821]},{id:`novgorod-1270`,title:`Новгород`,year:1270,engine:`room`,secondary:!0,place:`Великий Новгород`,at:[58.51841,31.284312]},{id:`kyiv-988`,title:`Крещение Руси`,year:988,engine:`room`,secondary:!0,place:`Киев`,at:[50.4592,30.5253]},{id:`pushkin-mikhailovskoe-1825`,title:`Пушкин в Михайловском`,year:1825,engine:`room`,secondary:!0,place:`Михайловское`,at:[57.0603,28.9207]},{id:`yasnaya-polyana-1873`,title:`Ясная Поляна`,year:1873,engine:`room`,secondary:!0,place:`Ясная Поляна`,at:[54.072993,37.530206]},{id:`fili-1812`,title:`Совет в Филях`,year:1812,engine:`room`,secondary:!0,place:`Фили`,at:[55.7395,37.5137]},{id:`poklonnaya-1812`,title:`Поклонная гора`,year:1812,engine:`room`,secondary:!0,place:`Москва`,at:[55.7317,37.5067]},{id:`petrovsky-1812`,title:`Петровский дворец`,year:1812,engine:`room`,secondary:!0,place:`Москва`,at:[55.7943,37.5441]},{id:`tarutino-1812`,title:`Тарутинский лагерь`,year:1812,engine:`room`,secondary:!0,place:`Тарутино`,at:[55.1636,36.9686]},{id:`maloyaroslavets-1812`,title:`Малоярославец`,year:1812,engine:`room`,secondary:!0,place:`Малоярославец`,at:[55.006,36.455]},{id:`torzhok-1812`,title:`Торжок: гонец на станции`,year:1812,engine:`room`,secondary:!0,place:`Торжок`,at:[57.041,34.96]},{id:`berezina-1812`,title:`Березина`,year:1812,engine:`room`,secondary:!0,place:`Студянка на Березине`,at:[54.33,28.35]},{id:`kronstadt-1803`,title:`Кронштадт: вокруг света`,year:1803,engine:`room`,secondary:!0,place:`Кронштадт`,at:[59.98529,29.77091]},{id:`bastille`,title:`Бастилия · план`,year:1789,engine:`field`,secondary:!0,eye:{x:3014,z:785,bearing:62,tilt:10}},{id:`paris`,title:`Париж`,year:1814,engine:`field`,secondary:!0,place:`Париж`,eye:{x:826.5,z:119.8,bearing:18.2,tilt:-3},views:[{title:`У лавки`,x:580,z:-174,bearing:109,tilt:6,fov:57}]}],"revolution-1917":[{id:`dostoevsky-1866`,title:`Петербург Достоевского`,year:1866,engine:`room`,secondary:!0,place:`Петербург`,at:[59.92691,30.31821]},{id:`marx-london`,title:`Читальный зал`,year:1867,engine:`room`,place:`Лондон`,at:[51.5194,-.1269]},{id:`mendeleev-1869`,title:`Кабинет Менделеева`,year:1869,engine:`room`,secondary:!0,place:`Петербург`,at:[59.9415,30.2995]},{id:`yasnaya-polyana-1873`,title:`Ясная Поляна`,year:1873,engine:`room`,secondary:!0,place:`Ясная Поляна`,at:[54.072993,37.530206]},{id:`tauride-duma-1906`,title:`Первая Дума`,year:1906,engine:`room`,place:`Петербург`,at:[59.9458,30.378]},{id:`nikolskoe-1885`,title:`Никольская мануфактура`,year:1885,engine:`room`,place:`Орехово-Зуево`,at:[55.803,38.97]},{id:`nikolskoe-1885-01-11`,title:`Никольская: пятый день стачки`,year:1885,engine:`room`,place:`Орехово-Зуево`,at:[55.803,38.97]},{id:`khodynka-1896`,title:`Ходынское поле`,year:1896,engine:`room`,place:`Москва`,at:[55.7895,37.534]},{id:`mkht-1902`,title:`Художественный театр`,year:1902,engine:`room`,place:`Москва`,at:[55.7602,37.6129]},{id:`cherry-orchard-1904`,title:`Премьера «Вишнёвого сада»`,year:1904,engine:`room`,place:`Москва`,at:[55.7602,37.6129]},{id:`bloody-sunday-1905`,title:`Кровавое воскресенье`,year:1905,engine:`room`,place:`Петербург`,at:[59.9008,30.2747]},{id:`portsmouth-1905`,title:`Портсмут: мир с Японией`,year:1905,engine:`room`,place:`Портсмут`,at:[43.0806,-70.7441]},{id:`winter-palace-1914`,title:`Манифест о войне`,year:1914,engine:`room`,place:`Петербург`,at:[59.9399,30.3146]},{id:`vyborg-bread-1917`,title:`Хлебный хвост`,year:1917,engine:`room`,place:`Петроград`,at:[59.959,30.349]},{id:`tauride-february-1917`,title:`Таврический: два правительства`,year:1917,engine:`room`,place:`Петроград`,at:[59.9458,30.378]},{id:`zurich-1917`,title:`Цюрих: весть о революции`,year:1917,engine:`room`,place:`Цюрих`,at:[47.3722,8.5442]},{id:`pskov-1917`,title:`Отречение во Пскове`,year:1917,engine:`room`,place:`Псков`,at:[57.8128,28.3498]},{id:`sealed-train-1917`,title:`Пломбированный вагон`,year:1917,engine:`room`,place:`Германия`,at:[52.525,13.369]},{id:`finland-station-1917`,title:`Финляндский вокзал`,year:1917,engine:`room`,place:`Петроград`,at:[59.9556,30.356]},{id:`petrograd-1917`,title:`Смольный`,year:1917,engine:`room`,place:`Петроград`,at:[59.9464,30.3964]},{id:`winter-palace-1917`,title:`Зимний дворец`,year:1917,engine:`room`,place:`Петроград`,at:[59.9405,30.3135]},{id:`constituent-1918`,title:`Учредительное собрание`,year:1918,engine:`room`,place:`Петроград`,at:[59.9458,30.378]},{id:`brest-1918`,title:`Брест-Литовск: ни мира, ни войны`,year:1918,engine:`room`,place:`Брест-Литовск`,at:[52.0833,23.654]},{id:`ipatiev-1918`,title:`Дом особого назначения`,year:1918,engine:`room`,place:`Екатеринбург`,at:[56.8445,60.609]},{id:`prechistenka-1919`,title:`Дом Ивана Морозова: зима`,year:1919,engine:`room`,place:`Москва`,at:[55.7431,37.5968]},{id:`prechistenka-1919-06`,title:`Дом Ивана Морозова: июнь`,year:1919,engine:`room`,place:`Москва`,at:[55.7431,37.5968]},{id:`sukharevka-1922`,title:`Сухаревка: рынок нэпа`,year:1922,engine:`room`,place:`Москва`,at:[55.772,37.6328]}]},bundles:{"war-1812":[{id:`war-1812`,title:`Отечественная война 1812 года`,routes:[`austerlitz`,`smolensk`,`borodino`,`fili-1812`,`poklonnaya-1812`,`petrovsky-1812`,`moscow`,`tarutino-1812`,`maloyaroslavets-1812`,`torzhok-1812`,`berezina-1812`,`petersburg`,`paris-1812`,`paris`]},{id:`old-rus`,title:`Крещение Руси и Древняя Русь`,routes:[`kyiv-988`,`novgorod-1270`]},{id:`antiquity`,title:`Античный мир`,routes:[`erebuni-782bc`,`rome-forum`]},{id:`science`,title:`Рождение русской науки`,routes:[`lomonosov-lab-1752`,`moscow-university-1755`,`vienna-belvedere-1759`,`mendeleev-1869`]},{id:`literature`,title:`Золотой век русской литературы`,routes:[`pushkin-mikhailovskoe-1825`,`dostoevsky-1866`,`yasnaya-polyana-1873`]},{id:`revolutions`,title:`Век революций и экспедиций`,routes:[`bastille-1789`,`bastille`,`kronstadt-1803`,`senate-1825`,`marx-london`,`petrograd-1917`]}],"revolution-1917":[{id:`road-to-revolution`,title:`Путь к революции`,routes:`dostoevsky-1866.marx-london.mendeleev-1869.yasnaya-polyana-1873.nikolskoe-1885.nikolskoe-1885-01-11.khodynka-1896.mkht-1902.cherry-orchard-1904.bloody-sunday-1905.portsmouth-1905.tauride-duma-1906.winter-palace-1914.vyborg-bread-1917.tauride-february-1917.zurich-1917.pskov-1917.sealed-train-1917.finland-station-1917.petrograd-1917.winter-palace-1917.constituent-1918.brest-1918.ipatiev-1918.prechistenka-1919.prechistenka-1919-06.sukharevka-1922`.split(`.`)}]},eras:{"war-1812":{core:`era/war-1812/core.38edac4bc1.json`,shelves:{synchrony:[`era/war-1812/synchrony-1.6f83a71f96.json`,`era/war-1812/synchrony-2.86613ec828.json`],people:`era/war-1812/people.c258f2fded.json`,battles:[`era/war-1812/battles-1.4ead5f8b28.json`,`era/war-1812/battles-2.2b487ac0d0.json`],army:`era/war-1812/army.8009dccf32.json`,lessons:`era/war-1812/lessons.d8a59930e9.json`,story:`era/war-1812/story.a198fcac51.json`}},"revolution-1917":{core:`era/revolution-1917/core.b849c391a8.json`,shelves:{synchrony:`era/revolution-1917/synchrony.acb468928c.json`,people:`era/revolution-1917/people.8528313c5f.json`,battles:`era/revolution-1917/battles.79b1575804.json`,army:`era/revolution-1917/army.55f1f6d427.json`,lessons:`era/revolution-1917/lessons.f030fd035e.json`,story:`era/revolution-1917/story.f8cac902d1.json`}}},world:{rivers:`world/rivers.bd073757cd.json`}},yn=6371;function bn(e,t){let n=Math.PI/180,r=(t.lat-e.lat)*n,i=(t.lng-e.lng)*n,a=Math.sin(r/2)**2+Math.cos(e.lat*n)*Math.cos(t.lat*n)*Math.sin(i/2)**2;return 2*yn*Math.asin(Math.min(1,Math.sqrt(a)))}function xn(e,t){if(e.precision!==`day`&&e.precision!==`hour`)return!1;let n=d(e.start),r=e.end?d(e.end):n;return t>=n&&t<=r}function Sn(e){if(e.precision!==`month`){let t=d(e.start);return[t,e.end?d(e.end):t]}let t=d(e.start.slice(0,8)+`01`),n=e.end??e.start;return[t,d(Number(n.slice(5,7))===12?`${Number(n.slice(0,4))+1}-01-01`:`${n.slice(0,5)}${String(Number(n.slice(5,7))+1).padStart(2,`0`)}-01`)-1]}function Cn(e,t){if(e.precision===`year`||e.precision===`season`)return 1/0;let[n,r]=Sn(e);return t<n?n-t:t>r?t-r:0}function wn(e,t,n){return(e.precision===`month`?x(e.start,e.end,` г.`,t):y(e.start,e.end,` г.`,t)).replace(RegExp(`\\s*${n}\\s*г\\.$`),``)}var Tn=e=>e.split(/[,(]/)[0].trim();function En(e,t){if(!t||!e.startsWith(t))return e;let n=/^[^:«]{0,40}:\s*/.exec(e),r=n?e.slice(n[0].length):``;return r?r[0].toUpperCase()+r.slice(1):e}function Dn(e,t,n,r,i=3){let a=Math.floor(t),o=[],s=new Set,c=f(a).slice(0,4),l=e=>!!e&&(!n||bn(e,n)>60),u=e=>{o.length>=i||s.has(e.place)||!l(e.at)||(s.add(e.place),o.push(e))},p=e.chapters.map((e,t)=>t).sort((e,t)=>e===r?-1:t===r?1:e-t),m=e.has(`synchrony`)?p.flatMap(t=>e.nodesOf(t)):[],h=e=>{let[t,n]=Sn(e);return a<t?t:a>n?n:a},g=(t,n)=>{let i=e.regions.find(e=>e.id===t.regionId),a=t.place?.coord??e.regionPlace(t.regionId,r)?.coord??null,o=Tn(t.place?.name??i?.name??``);return{key:`n:${t.id}`,place:o,text:En(t.headline,o),at:a,day:h(t.date),open:{kind:`doc`,id:t.id},...n?{when:n}:{}}};for(let e of m)xn(e.date,a)&&u(g(e));for(let t of e.events)t.place&&xn(t.date,a)&&u({key:`e:${t.id}`,place:Tn(t.place.name),text:t.title,at:t.place.coord,day:a,open:{kind:`event`,id:t.id}});let _=m.map((e,t)=>({n:e,i:t,k:Cn(e.date,a)})).filter(e=>e.k<=21&&!xn(e.n.date,a)).sort((e,t)=>e.k-t.k||e.i-t.i),v=0,y=t=>{let i=t.place?.coord??e.regionPlace(t.regionId,r)?.coord;return!!n&&!!i&&bn(i,n)>1500},b=_.filter(({n:e})=>y(e)&&!s.has(Tn(e.place?.name??``)));for(let{n:t}of _){let r=t.date.precision!==`day`&&t.date.precision!==`hour`;if(r&&v>=1||n&&!y(t)&&o.length===i-1&&b.length&&!o.some(e=>!!e.at&&bn(e.at,n)>1500))continue;let a=o.length;u(g(t,wn(t.date,e.dual,c))),r&&o.length>a&&v++}let x=m.filter(e=>Cn(e.date,a)<=21).map(t=>t.place?.coord??e.regionPlace(t.regionId,r)?.coord).filter(e=>!!e),S=e=>x.some(t=>bn(t,e)<=60),C=[...e.roster.values()].filter(e=>ve(e,a,d));for(let t=0;t<C.length&&o.length<i;t++){let n=C[(a+t)%C.length],r=n.realm,i=e.personAt(n.id,a),o={kind:`person`,id:n.id};i&&!i.moving?u({key:`p:${n.id}`,place:Tn(i.stop.place.name),text:i.stop.what?`${n.short}: ${i.stop.what}`:`${n.short}, ${r.title}`,at:i.at,day:a,open:o,person:n}):S(r.seat.coord)||u({key:`p:${n.id}`,place:Tn(r.seat.name),text:`${r.realm}: ${n.short}`,at:r.seat.coord,day:a,open:o,person:n})}return o}var On=e=>typeof e==`number`&&Number.isFinite(e),kn=e=>typeof e==`string`&&e.length>0;function An(e){let t=e?.grounds;return Array.isArray(t)?t.filter(e=>{let t=e,n=!!t&&kn(t.battleId)&&!!t.files&&kn(t.files.ground)&&kn(t.files.streams)&&!!t.grid&&On(t.grid.cols)&&On(t.grid.rows)&&On(t.grid.north)&&On(t.grid.west)&&On(t.grid.stepLat)&&On(t.grid.stepLng)&&!!t.origin&&On(t.origin.lat)&&On(t.origin.lng)&&!!t.heights&&On(t.heights.base)&&On(t.heights.unit)&&!!t.source&&kn(t.source.notice)&&kn(t.source.url);return n||console.warn(`ground manifest skipped`,t?.battleId),n}):[]}var jn={on:!1,focus:-1},Mn=`attached`,Nn=`detached`,Pn=1e3,Fn=1001,In=1002,Ln=1003,Rn=1004,zn=1005,Bn=1006,Vn=1007,Hn=1008,Un=1008,Wn=1009,Gn=1010,Kn=1011,qn=1012,Jn=1013,Yn=1014,Xn=1015,Zn=1016,Qn=1017,$n=1018,er=1020,tr=35902,nr=35899,rr=1021,ir=1022,ar=1023,or=1026,sr=1027,cr=1028,lr=1029,ur=1030,dr=1031,fr=1033,pr=33776,mr=33777,hr=33778,gr=33779,_r=35840,vr=35841,yr=35842,br=35843,xr=36196,Sr=37492,Cr=37496,wr=37488,Tr=37489,Er=37490,Dr=37491,Or=37808,kr=37809,Ar=37810,jr=37811,Mr=37812,Nr=37813,Pr=37814,Fr=37815,Ir=37816,Lr=37817,Rr=37818,zr=37819,Br=37820,Vr=37821,Hr=36492,Ur=36494,Wr=36495,Gr=36283,Kr=36284,qr=36285,Jr=36286,Yr=2300,Xr=2301,Zr=2302,Qr=2303,$r=2400,ei=2401,ti=2402,ni=2500,ri=3200,ii=`srgb`,ai=`srgb-linear`,oi=`linear`,si=`srgb`,ci=7680,li=35044,ui=35048,di=35040,fi=2e3,pi=2001;function mi(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function hi(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function gi(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function _i(){let e=gi(`canvas`);return e.style.display=`block`,e}var vi={};function yi(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function bi(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function W(...e){e=bi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function G(...e){e=bi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function xi(...e){let t=e.join(` `);t in vi||(vi[t]=!0,W(...e))}function Si(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var Ci={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},wi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Ti=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),Ei=1234567,Di=Math.PI/180,Oi=180/Math.PI;function ki(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(Ti[e&255]+Ti[e>>8&255]+Ti[e>>16&255]+Ti[e>>24&255]+`-`+Ti[t&255]+Ti[t>>8&255]+`-`+Ti[t>>16&15|64]+Ti[t>>24&255]+`-`+Ti[n&63|128]+Ti[n>>8&255]+`-`+Ti[n>>16&255]+Ti[n>>24&255]+Ti[r&255]+Ti[r>>8&255]+Ti[r>>16&255]+Ti[r>>24&255]).toLowerCase()}function K(e,t,n){return Math.max(t,Math.min(n,e))}function Ai(e,t){return(e%t+t)%t}function ji(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function Mi(e,t,n){return e===t?0:(n-e)/(t-e)}function Ni(e,t,n){return(1-n)*e+n*t}function Pi(e,t,n,r){return Ni(e,t,1-Math.exp(-n*r))}function Fi(e,t=1){return t-Math.abs(Ai(e,t*2)-t)}function Ii(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function Li(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function Ri(e,t){return e+Math.floor(Math.random()*(t-e+1))}function zi(e,t){return e+Math.random()*(t-e)}function Bi(e){return e*(.5-Math.random())}function Vi(e){e!==void 0&&(Ei=e);let t=Ei+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Hi(e){return e*Di}function Ui(e){return e*Oi}function Wi(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Gi(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Ki(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function qi(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:W(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Ji(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Yi(e,t){if(t.constructor===Float32Array)return e;let n=Ji(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Xi(e,t){if(t.constructor===Float32Array)return e;let n=Ji(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Zi={DEG2RAD:Di,RAD2DEG:Oi,generateUUID:ki,clamp:K,euclideanModulo:Ai,mapLinear:ji,inverseLerp:Mi,lerp:Ni,damp:Pi,pingpong:Fi,smoothstep:Ii,smootherstep:Li,randInt:Ri,randFloat:zi,randFloatSpread:Bi,seededRandom:Vi,degToRad:Hi,radToDeg:Ui,isPowerOfTwo:Wi,ceilPowerOfTwo:Gi,floorPowerOfTwo:Ki,setQuaternionFromProperEuler:qi,normalize:Xi,denormalize:Yi},q=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=K(this.x,e.x,t.x),this.y=K(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=K(this.x,e,t),this.y=K(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(K(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(K(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Qi=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:W(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(K(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},J=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ea.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ea.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=K(this.x,e.x,t.x),this.y=K(this.y,e.y,t.y),this.z=K(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=K(this.x,e,t),this.y=K(this.y,e,t),this.z=K(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(K(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return $i.copy(this).projectOnVector(e),this.sub($i)}reflect(e){return this.sub($i.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(K(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},$i=new J,ea=new Qi,Y=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return xi(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(ta.makeScale(e,t)),this}rotate(e){return xi(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(ta.makeRotation(-e)),this}translate(e,t){return xi(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(ta.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ta=new Y,na=new Y().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ra=new Y().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ia(){let e={enabled:!0,workingColorSpace:ai,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=oa(e.r),e.g=oa(e.g),e.b=oa(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=sa(e.r),e.g=sa(e.g),e.b=sa(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?oi:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[ai]:{primaries:t,whitePoint:r,transfer:oi,toXYZ:na,fromXYZ:ra,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ii},outputColorSpaceConfig:{drawingBufferColorSpace:ii}},[ii]:{primaries:t,whitePoint:r,transfer:si,toXYZ:na,fromXYZ:ra,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ii}}}),e}var aa=ia();function oa(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function sa(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ca,la=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ca===void 0&&(ca=gi(`canvas`)),ca.width=e.width,ca.height=e.height;let t=ca.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ca}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=gi(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=oa(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(oa(t[e]/255)*255):t[e]=oa(t[e]);return{data:t,width:e.width,height:e.height}}return W(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ua=0,da=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ua++}),this.uuid=ki(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(fa(r[t].image)):e.push(fa(r[t]))}else e=fa(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function fa(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?la.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(W(`Texture: Unable to serialize Texture.`),{})}var pa=0,ma=new J,ha=class e extends wi{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=Fn,i=Fn,a=Bn,o=Hn,s=ar,c=Wn,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:pa++}),this.uuid=ki(),this.name=``,this.source=new da(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new q(0,0),this.repeat=new q(1,1),this.center=new q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Y,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ma).x}get height(){return this.source.getSize(ma).y}get depth(){return this.source.getSize(ma).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){W(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?W(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Pn:e.x-=Math.floor(e.x);break;case Fn:e.x=e.x<0?0:1;break;case In:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Pn:e.y-=Math.floor(e.y);break;case Fn:e.y=e.y<0?0:1;break;case In:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};ha.DEFAULT_IMAGE=null,ha.DEFAULT_MAPPING=300,ha.DEFAULT_ANISOTROPY=1;var ga=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=K(this.x,e.x,t.x),this.y=K(this.y,e.y,t.y),this.z=K(this.z,e.z,t.z),this.w=K(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=K(this.x,e,t),this.y=K(this.y,e,t),this.z=K(this.z,e,t),this.w=K(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(K(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},_a=class extends wi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Bn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ga(0,0,e,t),this.scissorTest=!1,this.viewport=new ga(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new ha({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Bn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new da(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},va=class extends _a{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ya=class extends ha{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ln,this.minFilter=Ln,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},ba=class extends ha{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ln,this.minFilter=Ln,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},xa=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Sa.setFromMatrixColumn(e,0).length(),i=1/Sa.setFromMatrixColumn(e,1).length(),a=1/Sa.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(wa,e,Ta)}lookAt(e,t,n){let r=this.elements;return Oa.subVectors(e,t),Oa.lengthSq()===0&&(Oa.z=1),Oa.normalize(),Ea.crossVectors(n,Oa),Ea.lengthSq()===0&&(Math.abs(n.z)===1?Oa.x+=1e-4:Oa.z+=1e-4,Oa.normalize(),Ea.crossVectors(n,Oa)),Ea.normalize(),Da.crossVectors(Oa,Ea),r[0]=Ea.x,r[4]=Da.x,r[8]=Oa.x,r[1]=Ea.y,r[5]=Da.y,r[9]=Oa.y,r[2]=Ea.z,r[6]=Da.z,r[10]=Oa.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],P=r[11],F=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*P,i[12]=a*w+o*O+s*M+c*F,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*P,i[13]=l*w+u*O+d*M+f*F,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*P,i[14]=p*w+m*O+h*M+g*F,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*P,i[15]=_*w+v*O+y*M+b*F,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Sa.set(r[0],r[1],r[2]).length(),o=Sa.set(r[4],r[5],r[6]).length(),s=Sa.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Ca.copy(this);let c=1/a,l=1/o,u=1/s;return Ca.elements[0]*=c,Ca.elements[1]*=c,Ca.elements[2]*=c,Ca.elements[4]*=l,Ca.elements[5]*=l,Ca.elements[6]*=l,Ca.elements[8]*=u,Ca.elements[9]*=u,Ca.elements[10]*=u,t.setFromRotationMatrix(Ca),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=fi,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=fi,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Sa=new J,Ca=new xa,wa=new J(0,0,0),Ta=new J(1,1,1),Ea=new J,Da=new J,Oa=new J,ka=new xa,Aa=new Qi,ja=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(K(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-K(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(K(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-K(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(K(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-K(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:W(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ka.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ka,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Aa.setFromEuler(this),this.setFromQuaternion(Aa,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ja.DEFAULT_ORDER=`XYZ`;var Ma=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Na=0,Pa=new J,Fa=new Qi,Ia=new xa,La=new J,Ra=new J,za=new J,Ba=new Qi,Va=new J(1,0,0),Ha=new J(0,1,0),Ua=new J(0,0,1),Wa={type:`added`},Ga={type:`removed`},Ka={type:`childadded`,child:null},qa={type:`childremoved`,child:null},Ja=class e extends wi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Na++}),this.uuid=ki(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new J,n=new ja,r=new Qi,i=new J(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new xa},normalMatrix:{value:new Y}}),this.matrix=new xa,this.matrixWorld=new xa,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ma,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Fa.setFromAxisAngle(e,t),this.quaternion.multiply(Fa),this}rotateOnWorldAxis(e,t){return Fa.setFromAxisAngle(e,t),this.quaternion.premultiply(Fa),this}rotateX(e){return this.rotateOnAxis(Va,e)}rotateY(e){return this.rotateOnAxis(Ha,e)}rotateZ(e){return this.rotateOnAxis(Ua,e)}translateOnAxis(e,t){return Pa.copy(e).applyQuaternion(this.quaternion),this.position.add(Pa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Va,e)}translateY(e){return this.translateOnAxis(Ha,e)}translateZ(e){return this.translateOnAxis(Ua,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ia.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?La.copy(e):La.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Ra.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ia.lookAt(Ra,La,this.up):Ia.lookAt(La,Ra,this.up),this.quaternion.setFromRotationMatrix(Ia),r&&(Ia.extractRotation(r.matrixWorld),Fa.setFromRotationMatrix(Ia),this.quaternion.premultiply(Fa.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(G(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Wa),Ka.child=e,this.dispatchEvent(Ka),Ka.child=null):G(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ga),qa.child=e,this.dispatchEvent(qa),qa.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ia.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ia.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ia),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Wa),Ka.child=e,this.dispatchEvent(Ka),Ka.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ra,e,za),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ra,Ba,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Ja.DEFAULT_UP=new J(0,1,0),Ja.DEFAULT_MATRIX_AUTO_UPDATE=!0,Ja.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ya=class extends Ja{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Xa={type:`move`},Za=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ya,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ya,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new J,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new J),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ya,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new J,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new J,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Xa)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ya;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Qa={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$a={h:0,s:0,l:0},eo={h:0,s:0,l:0};function to(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var X=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ii){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,aa.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=aa.workingColorSpace){return this.r=e,this.g=t,this.b=n,aa.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=aa.workingColorSpace){if(e=Ai(e,1),t=K(t,0,1),n=K(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=to(i,r,e+1/3),this.g=to(i,r,e),this.b=to(i,r,e-1/3)}return aa.colorSpaceToWorking(this,r),this}setStyle(e,t=ii){function n(t){t!==void 0&&parseFloat(t)<1&&W(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:W(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);W(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ii){let n=Qa[e.toLowerCase()];return n===void 0?W(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=oa(e.r),this.g=oa(e.g),this.b=oa(e.b),this}copyLinearToSRGB(e){return this.r=sa(e.r),this.g=sa(e.g),this.b=sa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ii){return aa.workingToColorSpace(no.copy(this),e),Math.round(K(no.r*255,0,255))*65536+Math.round(K(no.g*255,0,255))*256+Math.round(K(no.b*255,0,255))}getHexString(e=ii){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=aa.workingColorSpace){aa.workingToColorSpace(no.copy(this),t);let n=no.r,r=no.g,i=no.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=aa.workingColorSpace){return aa.workingToColorSpace(no.copy(this),t),e.r=no.r,e.g=no.g,e.b=no.b,e}getStyle(e=ii){aa.workingToColorSpace(no.copy(this),e);let t=no.r,n=no.g,r=no.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL($a),this.setHSL($a.h+e,$a.s+t,$a.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL($a),e.getHSL(eo);let n=Ni($a.h,eo.h,t),r=Ni($a.s,eo.s,t),i=Ni($a.l,eo.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},no=new X;X.NAMES=Qa;var ro=class extends Ja{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ja,this.environmentIntensity=1,this.environmentRotation=new ja,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},io=new J,ao=new J,oo=new J,so=new J,co=new J,lo=new J,uo=new J,fo=new J,po=new J,mo=new J,ho=new ga,go=new ga,_o=new ga,vo=class e{constructor(e=new J,t=new J,n=new J){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),io.subVectors(e,t),r.cross(io);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){io.subVectors(r,t),ao.subVectors(n,t),oo.subVectors(e,t);let a=io.dot(io),o=io.dot(ao),s=io.dot(oo),c=ao.dot(ao),l=ao.dot(oo),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,so)!==null&&so.x>=0&&so.y>=0&&so.x+so.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,so)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,so.x),s.addScaledVector(a,so.y),s.addScaledVector(o,so.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ho.setScalar(0),go.setScalar(0),_o.setScalar(0),ho.fromBufferAttribute(e,t),go.fromBufferAttribute(e,n),_o.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ho,i.x),a.addScaledVector(go,i.y),a.addScaledVector(_o,i.z),a}static isFrontFacing(e,t,n,r){return io.subVectors(n,t),ao.subVectors(e,t),io.cross(ao).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return io.subVectors(this.c,this.b),ao.subVectors(this.a,this.b),io.cross(ao).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;co.subVectors(r,n),lo.subVectors(i,n),fo.subVectors(e,n);let s=co.dot(fo),c=lo.dot(fo);if(s<=0&&c<=0)return t.copy(n);po.subVectors(e,r);let l=co.dot(po),u=lo.dot(po);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(co,a);mo.subVectors(e,i);let f=co.dot(mo),p=lo.dot(mo);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(lo,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return uo.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(uo,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(co,a).addScaledVector(lo,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},yo=class{constructor(e=new J(1/0,1/0,1/0),t=new J(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(xo.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(xo.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=xo.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,xo):xo.fromBufferAttribute(r,t),xo.applyMatrix4(e.matrixWorld),this.expandByPoint(xo);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),So.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),So.copy(e.boundingBox)),So.applyMatrix4(e.matrixWorld),this.union(So)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,xo),xo.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ko),Ao.subVectors(this.max,ko),Co.subVectors(e.a,ko),wo.subVectors(e.b,ko),To.subVectors(e.c,ko),Eo.subVectors(wo,Co),Do.subVectors(To,wo),Oo.subVectors(Co,To);let t=[0,-Eo.z,Eo.y,0,-Do.z,Do.y,0,-Oo.z,Oo.y,Eo.z,0,-Eo.x,Do.z,0,-Do.x,Oo.z,0,-Oo.x,-Eo.y,Eo.x,0,-Do.y,Do.x,0,-Oo.y,Oo.x,0];return!No(t,Co,wo,To,Ao)||(t=[1,0,0,0,1,0,0,0,1],!No(t,Co,wo,To,Ao))?!1:(jo.crossVectors(Eo,Do),t=[jo.x,jo.y,jo.z],No(t,Co,wo,To,Ao))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xo).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(xo).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(bo[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bo[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bo[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bo[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bo[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bo[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bo[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bo[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bo)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},bo=[new J,new J,new J,new J,new J,new J,new J,new J],xo=new J,So=new yo,Co=new J,wo=new J,To=new J,Eo=new J,Do=new J,Oo=new J,ko=new J,Ao=new J,jo=new J,Mo=new J;function No(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Mo.fromArray(e,a);let o=i.x*Math.abs(Mo.x)+i.y*Math.abs(Mo.y)+i.z*Math.abs(Mo.z),s=t.dot(Mo),c=n.dot(Mo),l=r.dot(Mo);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Po=Fo();function Fo(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=new Uint32Array(512),i=new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=new Uint32Array(2048),o=new Uint32Array(64),s=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=1199570944,o[32]=2147483648;for(let e=33;e<63;++e)o[e]=2147483648+(e-32<<23);o[63]=3347054592;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}function Io(e){Math.abs(e)>65504&&W(`DataUtils.toHalfFloat(): Value out of range.`),e=K(e,-65504,65504),Po.floatView[0]=e;let t=Po.uint32View[0],n=t>>23&511;return Po.baseTable[n]+((t&8388607)>>Po.shiftTable[n])}function Lo(e){let t=e>>10;return Po.uint32View[0]=Po.mantissaTable[Po.offsetTable[t]+(e&1023)]+Po.exponentTable[t],Po.floatView[0]}var Ro=class{static toHalfFloat(e){return Io(e)}static fromHalfFloat(e){return Lo(e)}},zo=new J,Bo=new q,Vo=0,Ho=class extends wi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Vo++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=li,this.updateRanges=[],this.gpuType=Xn,this.version=0,this._normalizationScale=e===void 0?void 0:Ji(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Bo.fromBufferAttribute(this,t),Bo.applyMatrix3(e),this.setXY(t,Bo.x,Bo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.applyMatrix3(e),this.setXYZ(t,zo.x,zo.y,zo.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.applyMatrix4(e),this.setXYZ(t,zo.x,zo.y,zo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.applyNormalMatrix(e),this.setXYZ(t,zo.x,zo.y,zo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.transformDirection(e),this.setXYZ(t,zo.x,zo.y,zo.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?Yi(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Xi(e,this.array):Math.round(e*t)}},Uo=class extends Ho{constructor(e,t,n){super(new Uint8Array(e),t,n)}},Wo=class extends Ho{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Go=class extends Ho{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Ko=class extends Ho{constructor(e,t,n){super(new Float32Array(e),t,n)}},qo=new yo,Jo=new J,Yo=new J,Xo=class{constructor(e=new J,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?qo.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Jo.subVectors(e,this.center);let t=Jo.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Jo,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Yo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Jo.copy(e.center).add(Yo)),this.expandByPoint(Jo.copy(e.center).sub(Yo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Zo=0,Qo=new xa,$o=new Ja,es=new J,ts=new yo,ns=new yo,rs=new J,is=class e extends wi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Zo++}),this.uuid=ki(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(mi(e)?Go:Wo)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Y().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Qo.makeRotationFromQuaternion(e),this.applyMatrix4(Qo),this}rotateX(e){return Qo.makeRotationX(e),this.applyMatrix4(Qo),this}rotateY(e){return Qo.makeRotationY(e),this.applyMatrix4(Qo),this}rotateZ(e){return Qo.makeRotationZ(e),this.applyMatrix4(Qo),this}translate(e,t,n){return Qo.makeTranslation(e,t,n),this.applyMatrix4(Qo),this}scale(e,t,n){return Qo.makeScale(e,t,n),this.applyMatrix4(Qo),this}lookAt(e){return $o.lookAt(e),$o.updateMatrix(),this.applyMatrix4($o.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(es).negate(),this.translate(es.x,es.y,es.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Ko(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&W(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)G(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new J(-1/0,-1/0,-1/0),new J(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ts.setFromBufferAttribute(n),this.morphTargetsRelative?(rs.addVectors(this.boundingBox.min,ts.min),this.boundingBox.expandByPoint(rs),rs.addVectors(this.boundingBox.max,ts.max),this.boundingBox.expandByPoint(rs)):(this.boundingBox.expandByPoint(ts.min),this.boundingBox.expandByPoint(ts.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&G(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Xo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)G(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new J,1/0);else if(e){let n=this.boundingSphere.center;if(ts.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ns.setFromBufferAttribute(n),this.morphTargetsRelative?(rs.addVectors(ts.min,ns.min),ts.expandByPoint(rs),rs.addVectors(ts.max,ns.max),ts.expandByPoint(rs)):(ts.expandByPoint(ns.min),ts.expandByPoint(ns.max))}ts.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)rs.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(rs));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)rs.fromBufferAttribute(a,t),o&&(es.fromBufferAttribute(e,t),rs.add(es)),r=Math.max(r,n.distanceToSquared(rs))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&G(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){G(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Ho(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new J,s[e]=new J;let l=new J,u=new J,d=new J,f=new q,p=new q,m=new q,h=new J,g=new J;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new J,b=new J,x=new J,S=new J;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Ho(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new J,i=new J,a=new J,o=new J,s=new J,c=new J,l=new J,u=new J;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)rs.fromBufferAttribute(e,t),rs.normalize(),e.setXYZ(t,rs.x,rs.y,rs.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Ho(a,r,i)}if(this.index===null)return W(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},as=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=li,this.updateRanges=[],this.version=0,this.uuid=ki()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=os(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=os(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function os(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=ki()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var ss=new J,cs=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:Ji(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)ss.fromBufferAttribute(this,t),ss.applyMatrix4(e),this.setXYZ(t,ss.x,ss.y,ss.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ss.fromBufferAttribute(this,t),ss.applyNormalMatrix(e),this.setXYZ(t,ss.x,ss.y,ss.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ss.fromBufferAttribute(this,t),ss.transformDirection(e),this.setXYZ(t,ss.x,ss.y,ss.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){yi(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new Ho(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){yi(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?Yi(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Xi(e,this.data.array):Math.round(e*t)}},ls=new J,us=new J,ds=new Y,fs=class{constructor(e=new J(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ls.subVectors(n,t).cross(us.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ls),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||ds.getNormalMatrix(e),r=this.coplanarPoint(ls).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},ps=0,ms=class extends wi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ps++}),this.uuid=ki(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new X(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ci,this.stencilZFail=ci,this.stencilZPass=ci,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){W(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?W(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new X().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new fs().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new q().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new q().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},hs=class extends ms{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new X(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},gs,_s=new J,vs=new J,ys=new J,bs=new q,xs=new q,Ss=new xa,Cs=new J,ws=new J,Ts=new J,Es=new q,Ds=new q,Os=new q,ks=class extends Ja{constructor(e=new hs){if(super(),this.isSprite=!0,this.type=`Sprite`,gs===void 0){gs=new is;let e=new as(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);gs.setIndex([0,1,2,0,2,3]),gs.setAttribute(`position`,new cs(e,3,0,!1)),gs.setAttribute(`uv`,new cs(e,2,3,!1))}this.geometry=gs,this.material=e,this.center=new q(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&G(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),vs.setFromMatrixScale(this.matrixWorld),Ss.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ys.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&vs.multiplyScalar(-ys.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;As(Cs.set(-.5,-.5,0),ys,a,vs,r,i),As(ws.set(.5,-.5,0),ys,a,vs,r,i),As(Ts.set(.5,.5,0),ys,a,vs,r,i),Es.set(0,0),Ds.set(1,0),Os.set(1,1);let o=e.ray.intersectTriangle(Cs,ws,Ts,!1,_s);if(o===null&&(As(ws.set(-.5,.5,0),ys,a,vs,r,i),Ds.set(0,1),o=e.ray.intersectTriangle(Cs,Ts,ws,!1,_s),o===null))return;let s=e.ray.origin.distanceTo(_s);s<e.near||s>e.far||t.push({distance:s,point:_s.clone(),uv:vo.getInterpolation(_s,Cs,ws,Ts,Es,Ds,Os,new q),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function As(e,t,n,r,i,a){bs.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?xs.copy(bs):(xs.x=a*bs.x-i*bs.y,xs.y=i*bs.x+a*bs.y),e.copy(t),e.x+=xs.x,e.y+=xs.y,e.applyMatrix4(Ss)}var js=new J,Ms=new J,Ns=new J,Ps=new J,Fs=class{constructor(e=new J,t=new J(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,js)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=js.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(js.copy(this.origin).addScaledVector(this.direction,t),js.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Ms.copy(e).add(t).multiplyScalar(.5),Ns.copy(t).sub(e).normalize(),Ps.copy(this.origin).sub(Ms);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Ns),o=Ps.dot(this.direction),s=-Ps.dot(Ns),c=Ps.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Ms).addScaledVector(Ns,d),f}intersectSphere(e,t){if(e.radius<0)return null;js.subVectors(e.center,this.origin);let n=js.dot(this.direction),r=js.dot(js)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,js)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let ee=S/w,P=C/w,F=1/w,te=T-ee*D,ne=E-P*D,re=O-ee*A,ie=k-P*A,ae=j-ee*N,oe=M-P*N,se=ae*ie-oe*re,ce=te*oe-ne*ae,le=re*ne-ie*te;if(r){if(se<0||ce<0||le<0)return null}else if((se<0||ce<0||le<0)&&(se>0||ce>0||le>0))return null;let ue=se+ce+le;if(ue===0)return null;let de=F*(se*D+ce*A+le*N);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Is=class extends ms{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new X(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ja,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ls=new xa,Rs=new Fs,zs=new Xo,Bs=new J,Vs=new J,Hs=new J,Us=new J,Ws=new J,Gs=new J,Ks=new J,qs=new J,Js=class extends Ja{constructor(e=new is,t=new Is){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Gs.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ws.fromBufferAttribute(s,e),a?Gs.addScaledVector(Ws,r):Gs.addScaledVector(Ws.sub(t),r))}t.add(Gs)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),zs.copy(n.boundingSphere),zs.applyMatrix4(i),Rs.copy(e.ray).recast(e.near),zs.containsPoint(Rs.origin)===!1&&(Rs.intersectSphere(zs,Bs)===null||Rs.origin.distanceToSquared(Bs)>(e.far-e.near)**2)||(Ls.copy(i).invert(),Rs.copy(e.ray).applyMatrix4(Ls),(n.boundingBox===null||Rs.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Rs)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Xs(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Xs(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Xs(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Xs(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Ys(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;qs.copy(s),qs.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(qs);return l<n.near||l>n.far?null:{distance:l,point:qs.clone(),object:e}}function Xs(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Vs),e.getVertexPosition(c,Hs),e.getVertexPosition(l,Us);let u=Ys(e,t,n,r,Vs,Hs,Us,Ks);if(u){let e=new J;vo.getBarycoord(Ks,Vs,Hs,Us,e),i&&(u.uv=vo.getInterpolatedAttribute(i,s,c,l,e,new q)),a&&(u.uv1=vo.getInterpolatedAttribute(a,s,c,l,e,new q)),o&&(u.normal=vo.getInterpolatedAttribute(o,s,c,l,e,new J),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new J,materialIndex:0};vo.getNormal(Vs,Hs,Us,t.normal),u.face=t,u.barycoord=e}return u}var Zs=class extends ha{constructor(e=null,t=1,n=1,r,i,a,o,s,c=Ln,l=Ln,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Qs=new Xo,$s=new q(.5,.5),ec=new J,tc=class{constructor(e=new fs,t=new fs,n=new fs,r=new fs,i=new fs,a=new fs){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=fi,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Qs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Qs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Qs)}intersectsSprite(e){return Qs.center.set(0,0,0),Qs.radius=.7071067811865476+$s.distanceTo(e.center),Qs.applyMatrix4(e.matrixWorld),this.intersectsSphere(Qs)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(ec.x=r.normal.x>0?e.max.x:e.min.x,ec.y=r.normal.y>0?e.max.y:e.min.y,ec.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ec)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},nc=new xa,rc=class e{constructor(){this.coordinateSystem=fi,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];nc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new tc),n[e].setFromProjectionMatrix(nc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new tc),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},ic=class extends ms{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new X(16777215),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ac=new J,oc=new J,sc=new xa,cc=new Fs,lc=new Xo,uc=new J,dc=new J,fc=class extends Ja{constructor(e=new is,t=new ic){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)ac.fromBufferAttribute(t,e-1),oc.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=ac.distanceTo(oc);e.setAttribute(`lineDistance`,new Ko(n,1))}else W(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),lc.copy(n.boundingSphere),lc.applyMatrix4(r),lc.radius+=i,e.ray.intersectsSphere(lc)===!1)return;sc.copy(r).invert(),cc.copy(e.ray).applyMatrix4(sc);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=pc(this,e,cc,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=pc(this,e,cc,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=pc(this,e,cc,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=pc(this,e,cc,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function pc(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(ac.fromBufferAttribute(s,i),oc.fromBufferAttribute(s,a),n.distanceSqToSegment(ac,oc,uc,dc)>r)return;uc.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(uc);if(!(c<t.near||c>t.far))return{distance:c,point:dc.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var mc=class extends ms{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new X(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},hc=new xa,gc=new Fs,_c=new Xo,vc=new J,yc=class extends Ja{constructor(e=new is,t=new mc){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_c.copy(n.boundingSphere),_c.applyMatrix4(r),_c.radius+=i,e.ray.intersectsSphere(_c)===!1)return;hc.copy(r).invert(),gc.copy(e.ray).applyMatrix4(hc);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);vc.fromBufferAttribute(l,n),bc(vc,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)vc.fromBufferAttribute(l,a),bc(vc,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function bc(e,t,n,r,i,a,o){let s=gc.distanceSqToPoint(e);if(s<n){let n=new J;gc.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var xc=class extends ha{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Sc=class extends ha{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Cc=class extends ha{constructor(e,t,n=Yn,r,i,a,o=Ln,s=Ln,c,l=or,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new da(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},wc=class extends Cc{constructor(e,t=Yn,n=301,r,i,a=Ln,o=Ln,s,c=or){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Tc=class extends ha{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ec=class e extends is{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Ko(c,3)),this.setAttribute(`normal`,new Ko(l,3)),this.setAttribute(`uv`,new Ko(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new J;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Dc=class e extends is{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Ko(p,3)),this.setAttribute(`normal`,new Ko(m,3)),this.setAttribute(`uv`,new Ko(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Oc=class e extends is{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new J,d=new J,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Ko(p,3)),this.setAttribute(`normal`,new Ko(m,3)),this.setAttribute(`uv`,new Ko(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},kc=class extends is{constructor(e=null){if(super(),this.type=`WireframeGeometry`,this.parameters={geometry:e},e!==null){let t=[],n=new Set,r=new J,i=new J;if(e.index!==null){let a=e.attributes.position,o=e.index,s=e.groups;s.length===0&&(s=[{start:0,count:o.count,materialIndex:0}]);for(let e=0,c=s.length;e<c;++e){let c=s[e],l=c.start,u=c.count;for(let e=l,s=l+u;e<s;e+=3)for(let s=0;s<3;s++){let c=o.getX(e+s),l=o.getX(e+(s+1)%3);r.fromBufferAttribute(a,c),i.fromBufferAttribute(a,l),Ac(r,i,n)===!0&&(t.push(r.x,r.y,r.z),t.push(i.x,i.y,i.z))}}}else{let a=e.attributes.position;for(let e=0,o=a.count/3;e<o;e++)for(let o=0;o<3;o++){let s=3*e+o,c=3*e+(o+1)%3;r.fromBufferAttribute(a,s),i.fromBufferAttribute(a,c),Ac(r,i,n)===!0&&(t.push(r.x,r.y,r.z),t.push(i.x,i.y,i.z))}}this.setAttribute(`position`,new Ko(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function Ac(e,t,n){let r=`${e.x},${e.y},${e.z}-${t.x},${t.y},${t.z}`,i=`${t.x},${t.y},${t.z}-${e.x},${e.y},${e.z}`;return n.has(r)===!0||n.has(i)===!0?!1:(n.add(r),n.add(i),!0)}function jc(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Nc(i))i.isRenderTargetTexture?(W(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Nc(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Mc(e){let t={};for(let n=0;n<e.length;n++){let r=jc(e[n]);for(let e in r)t[e]=r[e]}return t}function Nc(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Pc(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Fc(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:aa.workingColorSpace}var Ic={clone:jc,merge:Mc},Lc=`void main() {
gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Rc=`void main() {
gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,zc=class extends ms{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Lc,this.fragmentShader=Rc,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=jc(e.uniforms),this.uniformsGroups=Pc(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new X().setHex(r.value);break;case`v2`:this.uniforms[n].value=new q().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new J().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new ga().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Y().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new xa().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Bc=class extends zc{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Vc=class extends ms{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ri,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Hc=class extends ms{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Uc=class extends ic{constructor(e){super(),this.isLineDashedMaterial=!0,this.type=`LineDashedMaterial`,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}},Wc={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(Gc(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!Gc(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function Gc(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var Kc=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},qc=class{constructor(e){this.manager=e===void 0?Kc:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};qc.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var Jc=new WeakMap,Yc=class extends qc{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=Wc.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=Jc.get(a);e===void 0&&(e=[],Jc.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=gi(`img`);function s(){l(),t&&t(this);let n=Jc.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}Jc.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),Wc.remove(`image:${e}`);let n=Jc.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}Jc.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Wc.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},Xc=class extends qc{constructor(e){super(e)}load(e,t,n,r){let i=new ha,a=new Yc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},Zc=new J,Qc=new Qi,$c=new J,el=class extends Ja{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new xa,this.projectionMatrix=new xa,this.projectionMatrixInverse=new xa,this.coordinateSystem=fi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Zc,Qc,$c),$c.x===1&&$c.y===1&&$c.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zc,Qc,$c.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Zc,Qc,$c),$c.x===1&&$c.y===1&&$c.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zc,Qc,$c.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},tl=new J,nl=new q,rl=new q,il=class extends el{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Oi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Di*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Oi*2*Math.atan(Math.tan(Di*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){tl.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(tl.x,tl.y).multiplyScalar(-e/tl.z),tl.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(tl.x,tl.y).multiplyScalar(-e/tl.z)}getViewSize(e,t){return this.getViewBounds(e,nl,rl),t.subVectors(rl,nl)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Di*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},al=class extends el{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ol=class extends is{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},sl=-90,cl=1,ll=class extends Ja{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new il(sl,cl,e,t);r.layers=this.layers,this.add(r);let i=new il(sl,cl,e,t);i.layers=this.layers,this.add(i);let a=new il(sl,cl,e,t);a.layers=this.layers,this.add(a);let o=new il(sl,cl,e,t);o.layers=this.layers,this.add(o);let s=new il(sl,cl,e,t);s.layers=this.layers,this.add(s);let c=new il(sl,cl,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ul=class extends il{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},dl=class extends as{constructor(e,t,n=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}},fl=new xa,pl=class{constructor(e,t,n=0,r=1/0){this.ray=new Fs(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new Ma,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):G(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return fl.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(fl),this}intersectObject(e,t=!0,n=[]){return hl(e,this,n,t),n.sort(ml),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)hl(e[r],this,n,t);return n.sort(ml),n}};function ml(e,t){return e.distance-t.distance}function hl(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)hl(r[e],t,n,!0)}}var gl=new J,_l=new J,vl=new J,yl=new J,bl=new J,xl=new J,Sl=new J,Cl=class{constructor(e=new J,t=new J){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){gl.subVectors(e,this.start),_l.subVectors(this.end,this.start);let n=_l.dot(_l);if(n===0)return 0;let r=_l.dot(gl)/n;return t&&(r=K(r,0,1)),r}closestPointToPoint(e,t,n){let r=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(r).add(this.start)}distanceSqToLine3(e,t=xl,n=Sl){let r=1e-8*1e-8,i,a,o=this.start,s=e.start,c=this.end,l=e.end;vl.subVectors(c,o),yl.subVectors(l,s),bl.subVectors(o,s);let u=vl.dot(vl),d=yl.dot(yl),f=yl.dot(bl);if(u<=r&&d<=r)return t.copy(o),n.copy(s),t.distanceToSquared(n);if(u<=r)i=0,a=f/d,a=K(a,0,1);else{let e=vl.dot(bl);if(d<=r)a=0,i=K(-e/u,0,1);else{let t=vl.dot(yl),n=u*d-t*t;i=n===0?0:K((t*f-e*d)/n,0,1),a=(t*i+f)/d,a<0?(a=0,i=K(-e/u,0,1)):a>1&&(a=1,i=K((t-e)/u,0,1))}}return t.copy(o).addScaledVector(vl,i),n.copy(s).addScaledVector(yl,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function wl(e,t,n,r){let i=Tl(r);switch(n){case rr:return e*t;case cr:return e*t/i.components*i.byteLength;case lr:return e*t/i.components*i.byteLength;case ur:return e*t*2/i.components*i.byteLength;case dr:return e*t*2/i.components*i.byteLength;case ir:return e*t*3/i.components*i.byteLength;case ar:return e*t*4/i.components*i.byteLength;case fr:return e*t*4/i.components*i.byteLength;case pr:case mr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case hr:case gr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case vr:case br:return Math.max(e,16)*Math.max(t,8)/4;case _r:case yr:return Math.max(e,8)*Math.max(t,8)/2;case xr:case Sr:case wr:case Tr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Cr:case Er:case Dr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Or:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case kr:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case Ar:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case jr:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Mr:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Nr:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Pr:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Fr:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Ir:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Lr:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Rr:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case zr:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Br:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Vr:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Hr:case Ur:case Wr:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Gr:case Kr:return Math.ceil(e/4)*Math.ceil(t/4)*8;case qr:case Jr:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Tl(e){switch(e){case Wn:case Gn:return{byteLength:1,components:1};case qn:case Kn:case Zn:return{byteLength:2,components:1};case Qn:case $n:return{byteLength:2,components:4};case Yn:case Jn:case Xn:return{byteLength:4,components:1};case tr:case nr:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}function El(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Dl(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Z={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},Q={common:{diffuse:{value:new X(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Y},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Y}},envmap:{envMap:{value:null},envMapRotation:{value:new Y},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Y}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Y}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Y},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Y},normalScale:{value:new q(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Y},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Y}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Y}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Y}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new X(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new X(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0},uvTransform:{value:new Y}},sprite:{diffuse:{value:new X(16777215)},opacity:{value:1},center:{value:new q(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Y},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0}}},Ol={basic:{uniforms:Mc([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:Z.meshbasic_vert,fragmentShader:Z.meshbasic_frag},lambert:{uniforms:Mc([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},envMapIntensity:{value:1}}]),vertexShader:Z.meshlambert_vert,fragmentShader:Z.meshlambert_frag},phong:{uniforms:Mc([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},specular:{value:new X(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Z.meshphong_vert,fragmentShader:Z.meshphong_frag},standard:{uniforms:Mc([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new X(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag},toon:{uniforms:Mc([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new X(0)}}]),vertexShader:Z.meshtoon_vert,fragmentShader:Z.meshtoon_frag},matcap:{uniforms:Mc([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:Z.meshmatcap_vert,fragmentShader:Z.meshmatcap_frag},points:{uniforms:Mc([Q.points,Q.fog]),vertexShader:Z.points_vert,fragmentShader:Z.points_frag},dashed:{uniforms:Mc([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Z.linedashed_vert,fragmentShader:Z.linedashed_frag},depth:{uniforms:Mc([Q.common,Q.displacementmap]),vertexShader:Z.depth_vert,fragmentShader:Z.depth_frag},normal:{uniforms:Mc([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:Z.meshnormal_vert,fragmentShader:Z.meshnormal_frag},sprite:{uniforms:Mc([Q.sprite,Q.fog]),vertexShader:Z.sprite_vert,fragmentShader:Z.sprite_frag},background:{uniforms:{uvTransform:{value:new Y},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Z.background_vert,fragmentShader:Z.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Y}},vertexShader:Z.backgroundCube_vert,fragmentShader:Z.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Z.cube_vert,fragmentShader:Z.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Z.equirect_vert,fragmentShader:Z.equirect_frag},distance:{uniforms:Mc([Q.common,Q.displacementmap,{referencePosition:{value:new J},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Z.distance_vert,fragmentShader:Z.distance_frag},shadow:{uniforms:Mc([Q.lights,Q.fog,{color:{value:new X(0)},opacity:{value:1}}]),vertexShader:Z.shadow_vert,fragmentShader:Z.shadow_frag}};Ol.physical={uniforms:Mc([Ol.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Y},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Y},clearcoatNormalScale:{value:new q(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Y},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Y},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Y},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Y},sheen:{value:0},sheenColor:{value:new X(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Y},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Y},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Y},transmissionSamplerSize:{value:new q},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Y},attenuationDistance:{value:0},attenuationColor:{value:new X(0)},specularColor:{value:new X(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Y},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Y},anisotropyVector:{value:new q},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Y}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag};var kl={r:0,b:0,g:0},Al=new xa,jl=new Y;jl.set(-1,0,0,0,1,0,0,0,1);function Ml(e,t,n,r,i,a){let o=new X(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Js(new Ec(1,1,1),new zc({name:`BackgroundCubeMaterial`,uniforms:jc(Ol.backgroundCube.uniforms),vertexShader:Ol.backgroundCube.vertexShader,fragmentShader:Ol.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Al.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(jl),l.material.toneMapped=aa.getTransfer(i.colorSpace)!==si,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Js(new Dc(2,2),new zc({name:`BackgroundMaterial`,uniforms:jc(Ol.background.uniforms),vertexShader:Ol.background.vertexShader,fragmentShader:Ol.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=aa.getTransfer(i.colorSpace)!==si,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(kl,Fc(e)),n.buffers.color.setClear(kl.r,kl.g,kl.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Nl(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Pl(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function Fl(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(W(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&W(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&W(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Il(e){let t=this,n=null,r=0,i=!1,a=!1,o=new fs,s=new Y,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ll=class extends va{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new xc(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Ec(5,5,5),i=new zc({name:`CubemapFromEquirect`,uniforms:jc(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Js(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Bn),new ll(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Rl=256,zl=3,Bl=20,Vl=256,Hl=16,Ul=3,Wl=new J,Gl=new X,Kl=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ll(1,10,null),this._boxMesh=new Js(new Ec(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Wl}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Gl));let h=new ll(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$l(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ql(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Rl,Ki(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Rl:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=ql(e,!1,!1),n=Math.log2(e)-zl;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ql(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=$l()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ql()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Yl(),this._integrationMaterial=Xl());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Hl);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Ul)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Vl*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Zl());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function ql(e,t,n){return new Ll(e,{minFilter:Hn,generateMipmaps:t,type:Zn,colorSpace:ai,depthBuffer:n})}function Jl(e,t,n){return new zc({name:e,uniforms:t,vertexShader:Z.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Yl(){return Jl(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Vl}u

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
	`)}function Xl(){return Jl(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Hl}},`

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
	`)}function Zl(){return Jl(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Bl}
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
	`)}function Ql(){return Jl(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function $l(){return Jl(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function eu(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Ll(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Kl(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Kl(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function tu(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&xi(`WebGLRenderer: `+e+` extension not supported.`),t}}}function nu(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Go:Wo)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function ru(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function iu(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:G(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function au(e,t,n){let r=new WeakMap,i=new ga;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new ya(h,p,m,u);g.type=Xn,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new q(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function ou(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var su={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function cu(e,t,n,r,i,a){let o=new va(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new is;u.setAttribute(`position`,new Ko([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Ko([0,2,0,0,2,0],2));let d=new Bc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Js(u,d),p=new al(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new va(t,n,{type:Zn,depthBuffer:!1,stencilBuffer:!1}),c=new va(t,n,{type:Zn,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Cc(t,n),a===!0&&(l.format=sr,l.type=er)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},aa.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=su[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var lu=new ha,uu=new Cc(1,1),du=new wc(1),fu=new ya,pu=new ba,mu=new xc,hu=[],gu=[],_u=new Float32Array(16),vu=new Float32Array(9),yu=new Float32Array(4);function bu(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=hu[i];if(a===void 0&&(a=new Float32Array(i),hu[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function xu(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Su(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Cu(e,t){let n=gu[t];n===void 0&&(n=new Int32Array(t),gu[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function wu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Tu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xu(n,t))return;e.uniform2fv(this.addr,t),Su(n,t)}}function Eu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(xu(n,t))return;e.uniform3fv(this.addr,t),Su(n,t)}}function Du(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xu(n,t))return;e.uniform4fv(this.addr,t),Su(n,t)}}function Ou(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xu(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Su(n,t)}else{if(xu(n,r))return;yu.set(r),e.uniformMatrix2fv(this.addr,!1,yu),Su(n,r)}}function ku(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xu(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Su(n,t)}else{if(xu(n,r))return;vu.set(r),e.uniformMatrix3fv(this.addr,!1,vu),Su(n,r)}}function Au(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(xu(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Su(n,t)}else{if(xu(n,r))return;_u.set(r),e.uniformMatrix4fv(this.addr,!1,_u),Su(n,r)}}function ju(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Mu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xu(n,t))return;e.uniform2iv(this.addr,t),Su(n,t)}}function Nu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(xu(n,t))return;e.uniform3iv(this.addr,t),Su(n,t)}}function Pu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xu(n,t))return;e.uniform4iv(this.addr,t),Su(n,t)}}function Fu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Iu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xu(n,t))return;e.uniform2uiv(this.addr,t),Su(n,t)}}function Lu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(xu(n,t))return;e.uniform3uiv(this.addr,t),Su(n,t)}}function Ru(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xu(n,t))return;e.uniform4uiv(this.addr,t),Su(n,t)}}function zu(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Bu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?zu(uu):lu,n.setTexture2D(t||a,i)}function Vu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||pu,i)}function Hu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?zu(du):mu,n.setTextureCube(t||a,i)}function Uu(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||fu,i)}function Wu(e){switch(e){case 5126:return wu;case 35664:return Tu;case 35665:return Eu;case 35666:return Du;case 35674:return Ou;case 35675:return ku;case 35676:return Au;case 5124:case 35670:return ju;case 35667:case 35671:return Mu;case 35668:case 35672:return Nu;case 35669:case 35673:return Pu;case 5125:return Fu;case 36294:return Iu;case 36295:return Lu;case 36296:return Ru;case 35678:case 36198:case 36298:case 36306:case 35682:return Bu;case 35679:case 36299:case 36307:return Vu;case 35680:case 36300:case 36308:case 36293:return Hu;case 36289:case 36303:case 36311:case 36292:return Uu}}function Gu(e,t){e.uniform1fv(this.addr,t)}function Ku(e,t){let n=bu(t,this.size,2);e.uniform2fv(this.addr,n)}function qu(e,t){let n=bu(t,this.size,3);e.uniform3fv(this.addr,n)}function Ju(e,t){let n=bu(t,this.size,4);e.uniform4fv(this.addr,n)}function Yu(e,t){let n=bu(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Xu(e,t){let n=bu(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Zu(e,t){let n=bu(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Qu(e,t){e.uniform1iv(this.addr,t)}function $u(e,t){e.uniform2iv(this.addr,t)}function ed(e,t){e.uniform3iv(this.addr,t)}function td(e,t){e.uniform4iv(this.addr,t)}function nd(e,t){e.uniform1uiv(this.addr,t)}function rd(e,t){e.uniform2uiv(this.addr,t)}function id(e,t){e.uniform3uiv(this.addr,t)}function ad(e,t){e.uniform4uiv(this.addr,t)}function od(e,t,n){let r=this.cache,i=t.length,a=Cu(n,i);xu(r,a)||(e.uniform1iv(this.addr,a),Su(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?zu(uu):lu;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function sd(e,t,n){let r=this.cache,i=t.length,a=Cu(n,i);xu(r,a)||(e.uniform1iv(this.addr,a),Su(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||pu,a[e])}function cd(e,t,n){let r=this.cache,i=t.length,a=Cu(n,i);xu(r,a)||(e.uniform1iv(this.addr,a),Su(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?zu(du):mu;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function ld(e,t,n){let r=this.cache,i=t.length,a=Cu(n,i);xu(r,a)||(e.uniform1iv(this.addr,a),Su(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||fu,a[e])}function ud(e){switch(e){case 5126:return Gu;case 35664:return Ku;case 35665:return qu;case 35666:return Ju;case 35674:return Yu;case 35675:return Xu;case 35676:return Zu;case 5124:case 35670:return Qu;case 35667:case 35671:return $u;case 35668:case 35672:return ed;case 35669:case 35673:return td;case 5125:return nd;case 36294:return rd;case 36295:return id;case 36296:return ad;case 35678:case 36198:case 36298:case 36306:case 35682:return od;case 35679:case 36299:case 36307:return sd;case 35680:case 36300:case 36308:case 36293:return cd;case 36289:case 36303:case 36311:case 36292:return ld}}var dd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Wu(t.type)}},fd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ud(t.type)}},pd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},md=/(\w+)(\])?(\[|\.)?/g;function hd(e,t){e.seq.push(t),e.map[t.id]=t}function gd(e,t,n){let r=e.name,i=r.length;for(md.lastIndex=0;;){let a=md.exec(r),o=md.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){hd(n,l===void 0?new dd(s,e,t):new fd(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new pd(s),hd(n,e)),n=e}}}var _d=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);gd(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function vd(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var yd=37297,bd=0;function xd(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Sd=new Y;function Cd(e){aa._getMatrix(Sd,aa.workingColorSpace,e);let t=`mat3( ${Sd.elements.map(e=>e.toFixed(4))} )`;switch(aa.getTransfer(e)){case oi:return[t,`LinearTransferOETF`];case si:return[t,`sRGBTransferOETF`];default:return W(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function wd(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+xd(e.getShaderSource(t),r)}return i}function Td(e,t){let n=Cd(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Ed={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Dd(e,t){let n=Ed[t];return n===void 0?(W(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Od=new J;function kd(){return aa.getLuminanceCoefficients(Od),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Od.x.toFixed(4)}, ${Od.y.toFixed(4)}, ${Od.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Ad(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Nd).join(`
`)}function jd(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Md(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Nd(e){return e!==``}function Pd(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Fd(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Id=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ld(e){return e.replace(Id,Rd)}function Rd(e,t){let n=Z[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Ld(n)}var zd=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Bd(e){return e.replace(zd,Vd)}function Vd(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Hd(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Ud={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Wd(e){return Ud[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Gd={302:`ENVMAP_MODE_REFRACTION`};function Kd(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Gd[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var qd={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Jd(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:qd[e.combine]||`ENVMAP_BLENDING_NONE`}function Yd(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Wd(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Kd(n),d=Jd(n),f=Ad(n),p=jd(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Nd).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Nd).join(`
`),g.length>0&&(g+=`
`)):(h=[Hd(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Nd).join(`
`),g=[Hd(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Z.tonemapping_pars_fragment,n.toneMapping===0?``:Dd(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Z.colorspace_pars_fragment,Td(`linearToOutputTexel`,n.outputColorSpace),kd(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Nd).join(`
`)),o=Ld(o),o=Pd(o,n),o=Fd(o,n),s=Ld(s),s=Pd(s,n),s=Fd(s,n),o=Bd(o),s=Bd(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=vd(i,i.VERTEX_SHADER,v),x=vd(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=wd(i,b,`vertex`),n=wd(i,x,`fragment`);G(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):W(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new _d(i,m),w=Md(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,yd)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=bd++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Xd=0,Zd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Qd(e),t.set(e,n)),n}},Qd=class{constructor(e){this.id=Xd++,this.code=e,this.usedTimes=0}};function $d(e){return e===1030||e===37490||e===36285}function ef(e,t,n,r,i,a){let o=new Ma,s=new Zd,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&W(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Ol[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,ee=!!i.map,P=!!i.matcap,F=!!b,te=F&&b.isPMREMTexture===!0,ne=!!i.aoMap,re=!!i.lightMap,ie=!!i.bumpMap&&i.wireframe===!1,ae=!!i.normalMap,oe=!!i.displacementMap,se=!!i.emissiveMap,ce=!!i.metalnessMap,le=!!i.roughnessMap,ue=i.anisotropy>0,de=i.clearcoat>0,fe=i.diffuseRoughness>0,pe=i.dispersion>0,me=i.retroreflectivity>0,he=i.iridescence>0,ge=i.sheen>0,_e=i.transmission>0,ve=ue&&!!i.anisotropyMap,ye=de&&!!i.clearcoatMap,be=de&&!!i.clearcoatNormalMap,xe=de&&!!i.clearcoatRoughnessMap,Se=fe&&!!i.diffuseRoughnessMap,I=he&&!!i.iridescenceMap,Ce=he&&!!i.iridescenceThicknessMap,we=ge&&!!i.sheenColorMap,Te=ge&&!!i.sheenRoughnessMap,L=!!i.specularMap,Ee=!!i.specularColorMap,R=!!i.specularIntensityMap,z=_e&&!!i.transmissionMap,De=_e&&!!i.thicknessMap,Oe=!!i.gradientMap,ke=!!i.alphaMap,Ae=i.alphaTest>0,je=!!i.alphaHash,Me=!!i.extensions,Ne=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ne=e.toneMapping);let B=te?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Pe={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:aa.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ee,matcap:P,envMap:F,envMapMode:F&&b.mapping,envMapPMREM:te,envMapMaxLod:te?B.length-1:null,envMapSize:te?B[0].width:null,aoMap:ne,lightMap:re,bumpMap:ie,normalMap:ae,displacementMap:oe,emissiveMap:se,normalMapObjectSpace:ae&&i.normalMapType===1,normalMapTangentSpace:ae&&i.normalMapType===0,packedNormalMap:ae&&i.normalMapType===0&&$d(i.normalMap.format),metalnessMap:ce,roughnessMap:le,anisotropy:ue,anisotropyMap:ve,clearcoat:de,clearcoatMap:ye,clearcoatNormalMap:be,clearcoatRoughnessMap:xe,diffuseRoughness:fe,diffuseRoughnessMap:Se,dispersion:pe,retroreflection:me,iridescence:he,iridescenceMap:I,iridescenceThicknessMap:Ce,sheen:ge,sheenColorMap:we,sheenRoughnessMap:Te,specularMap:L,specularColorMap:Ee,specularIntensityMap:R,transmission:_e,transmissionMap:z,thicknessMap:De,gradientMap:Oe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ke,alphaTest:Ae,alphaHash:je,combine:i.combine,mapUv:ee&&p(i.map.channel),aoMapUv:ne&&p(i.aoMap.channel),lightMapUv:re&&p(i.lightMap.channel),bumpMapUv:ie&&p(i.bumpMap.channel),normalMapUv:ae&&p(i.normalMap.channel),displacementMapUv:oe&&p(i.displacementMap.channel),emissiveMapUv:se&&p(i.emissiveMap.channel),metalnessMapUv:ce&&p(i.metalnessMap.channel),roughnessMapUv:le&&p(i.roughnessMap.channel),anisotropyMapUv:ve&&p(i.anisotropyMap.channel),clearcoatMapUv:ye&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:be&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:xe&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Se&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:I&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:we&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Te&&p(i.sheenRoughnessMap.channel),specularMapUv:L&&p(i.specularMap.channel),specularColorMapUv:Ee&&p(i.specularColorMap.channel),specularIntensityMapUv:R&&p(i.specularIntensityMap.channel),transmissionMapUv:z&&p(i.transmissionMap.channel),thicknessMapUv:De&&p(i.thicknessMap.channel),alphaMapUv:ke&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ae||ue),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(ee||ke),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ae===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ne,decodeVideoTexture:ee&&i.map.isVideoTexture===!0&&aa.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:se&&i.emissiveMap.isVideoTexture===!0&&aa.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Me&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Me&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Pe.vertexUv1s=c.has(1),Pe.vertexUv2s=c.has(2),Pe.vertexUv3s=c.has(3),c.clear(),Pe}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Ol[t];n=Ic.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Yd(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function tf(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function nf(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function rf(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function af(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||nf),r.length>1&&r.sort(t||rf),i.length>1&&i.sort(t||rf)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function of(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new af,e.set(t,[i])):n>=r.length?(i=new af,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function sf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new J,color:new X};break;case`SpotLight`:n={position:new J,direction:new J,color:new X,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new J,color:new X,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new J,skyColor:new X,groundColor:new X};break;case`RectAreaLight`:n={color:new X,position:new J,halfWidth:new J,halfHeight:new J}}return e[t.id]=n,n}}}function cf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new q,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var lf=0;function uf(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function df(e){let t=new sf,n=cf(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new J);let i=new J,a=new xa,o=new xa;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(uf);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=lf++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function ff(e){let t=new df(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function pf(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new ff(e),t.set(n,[a])):r>=i.length?(a=new ff(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var mf=`void main() {
gl_Position = vec4( position, 1.0 );
}`,hf=`uniform sampler2D shadow_pass;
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
}`,gf=[new J(1,0,0),new J(-1,0,0),new J(0,1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1)],_f=[new J(0,-1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1),new J(0,-1,0),new J(0,-1,0)],vf=new xa,yf=new J,bf=new J;function xf(e,t,n){let r=new tc,i=new q,a=new q,o=new ga,s=new Vc,c=new Hc,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new zc({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new q},radius:{value:4}},vertexShader:mf,fragmentShader:hf}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new is;m.setAttribute(`position`,new Ho(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Js(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(W(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){W(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){W(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new va(i.x,i.y,{format:ur,type:Zn,minFilter:Bn,magFilter:Bn,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Cc(i.x,i.y,Xn),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=or,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ln,d.map.depthTexture.magFilter=Ln}else l.isPointLight?(d.map=new Ll(i.x),d.map.depthTexture=new wc(i.x,Yn)):(d.map=new va(i.x,i.y),d.map.depthTexture=new Cc(i.x,i.y,Yn)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=or,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=Bn,d.map.depthTexture.magFilter=Bn):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ln,d.map.depthTexture.magFilter=Ln);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&4294967294?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),yf.setFromMatrixPosition(l.matrixWorld),e.position.copy(yf),bf.copy(e.position),bf.add(gf[t]),e.up.copy(_f[t]),e.lookAt(bf),e.updateMatrixWorld(),n.makeTranslation(-yf.x,-yf.y,-yf.z),vf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(vf,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new va(i.x,i.y,{format:ur,type:Zn}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Sf(e,t){function n(){let t=!1,n=new ga,r=null,i=new ga(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):le(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Ci[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):le(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new X(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,ee=0,P=e.getParameter(e.VERSION);P.indexOf(`WebGL`)===-1?P.indexOf(`OpenGL ES`)!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(P)[1]),N=ee>=2):(ee=parseFloat(/^WebGL (\d)/.exec(P)[1]),N=ee>=1);let F=null,te={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new ga().fromArray(ne),ae=new ga().fromArray(re);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),ce(e.DEPTH_TEST),o.setFunc(3),_e(!1),ve(1),ce(e.CULL_FACE),he(0);function ce(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function le(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ue(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function de(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function fe(t){return h!==t&&(e.useProgram(t),h=t,!0)}let pe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};pe[103]=e.MIN,pe[104]=e.MAX;let me={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function he(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(le(e.BLEND),g=!1);else if(g===!1&&(ce(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:G(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:G(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:G(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:G(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(pe[n],pe[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(me[r],me[i],me[o],me[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ge(t,n){t.side===2?le(e.CULL_FACE):ce(e.CULL_FACE);let r=t.side===1;n&&(r=!r),_e(r),t.blending===1&&t.transparent===!1?he(0):he(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),be(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):le(e.SAMPLE_ALPHA_TO_COVERAGE)}function _e(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ve(t){t===0?le(e.CULL_FACE):(ce(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function ye(t){t!==k&&(N&&e.lineWidth(t),k=t)}function be(t,n,r){t?(ce(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):le(e.POLYGON_OFFSET_FILL)}function xe(t){t?ce(e.SCISSOR_TEST):le(e.SCISSOR_TEST)}function Se(t){t===void 0&&(t=e.TEXTURE0+M-1),F!==t&&(e.activeTexture(t),F=t)}function I(t,n,r){r===void 0&&(r=F===null?e.TEXTURE0+M-1:F);let i=te[r];i===void 0&&(i={type:void 0,texture:void 0},te[r]=i),(i.type!==t||i.texture!==n)&&(F!==r&&(e.activeTexture(r),F=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)}function Ce(){let t=te[F];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function we(){try{e.compressedTexImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Te(){try{e.compressedTexImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function L(){try{e.texSubImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Ee(){try{e.texSubImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function R(){try{e.compressedTexSubImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function z(){try{e.compressedTexSubImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function De(){try{e.texStorage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Oe(){try{e.texStorage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function ke(){try{e.texImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Ae(){try{e.texImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function je(t){return d[t]===void 0?e.getParameter(t):d[t]}function Me(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ne(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))}function B(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))}function Pe(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Fe(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Ie(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},F=null,te={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new X(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:ce,disable:le,bindFramebuffer:ue,drawBuffers:de,useProgram:fe,setBlending:he,setMaterial:ge,setFlipSided:_e,setCullFace:ve,setLineWidth:ye,setPolygonOffset:be,setScissorTest:xe,activeTexture:Se,bindTexture:I,unbindTexture:Ce,compressedTexImage2D:we,compressedTexImage3D:Te,texImage2D:ke,texImage3D:Ae,pixelStorei:Me,getParameter:je,updateUBOMapping:Pe,uniformBlockBinding:Fe,texStorage2D:De,texStorage3D:Oe,texSubImage2D:L,texSubImage3D:Ee,compressedTexSubImage2D:R,compressedTexSubImage3D:z,scissor:Ne,viewport:B,reset:Ie}}function Cf(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new q,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):gi(`canvas`)}function v(e,t,n){let r=1,i=De(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),W(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&W(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];W(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||W(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?oi:aa.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,W(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),M(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),ee(e)}function j(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&N(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function N(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function ee(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(){P=0}function te(){return P}function ne(e){P=e}function re(){let e=P;return e>=i.maxTextures&&W(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e}function ie(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ae(t,i){let a=r.get(t);if(t.isVideoTexture&&R(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)W(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)W(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ge(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function oe(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function se(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function ce(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?_e(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let le={[Pn]:e.REPEAT,[Fn]:e.CLAMP_TO_EDGE,[In]:e.MIRRORED_REPEAT},ue={[Ln]:e.NEAREST,[Rn]:e.NEAREST_MIPMAP_NEAREST,[zn]:e.NEAREST_MIPMAP_LINEAR,[Bn]:e.LINEAR,[Vn]:e.LINEAR_MIPMAP_NEAREST,[Hn]:e.LINEAR_MIPMAP_LINEAR},de={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function fe(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&W(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,le[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,le[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,le[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ue[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ue[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,de[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function pe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=ie(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function me(e,t,n){return Math.floor(Math.floor(e/n)/t)}function he(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=me(n.start,r.width,4),c=me(t.start,r.width,4);n.start<=i+1&&a===c&&me(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ge(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=pe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=aa.getPrimaries(aa.workingColorSpace),r=o.colorSpace===``?null:aa.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=z(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);fe(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===sr,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&he(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=wl(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=wl(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=De(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=De(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function _e(t,o,s){if(o.image.length!==6)return;let c=pe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=aa.getPrimaries(aa.workingColorSpace),r=o.colorSpace===``?null:aa.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=z(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);fe(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===sr,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=De(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ve(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Ee(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,L(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ye(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Ee(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,L(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,L(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);Ee(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,L(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,L(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function be(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ce(i.depthTexture,0):ae(i.depthTexture,0);let u=c.__webglTexture,d=L(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Ee(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Ee(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function xe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)be(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?be(i.__webglFramebuffer[0],t,0):be(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ye(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ye(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function Se(t,n,i){let a=r.get(t);n!==void 0&&ve(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&xe(t)}function I(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Ee(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=L(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ye(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),fe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ve(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ve(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),fe(c,a),ve(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),fe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ve(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ve(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&xe(t)}function Ce(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}}let we=[];function Te(t){if(t.samples>0){if(Ee(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(we.length=0,we.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&we.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,we))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function L(e){return Math.min(i.maxSamples,e.samples)}function Ee(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function R(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function z(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(aa.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&W(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):G(`WebGLTextures: Unsupported texture color space:`,n)),t}function De(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=re,this.resetTextureUnits=F,this.getTextureUnits=te,this.setTextureUnits=ne,this.setTexture2D=ae,this.setTexture2DArray=oe,this.setTexture3D=se,this.setTextureCube=ce,this.rebindTextures=Se,this.setupRenderTarget=I,this.updateRenderTargetMipmap=Ce,this.updateMultisampleRenderTarget=Te,this.setupDepthRenderbuffer=xe,this.setupFrameBufferTexture=ve,this.useMultisampledRTT=Ee,this.dispose=j}function wf(e,t){function n(n,r=``){let i,a=aa.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Tf=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ef=`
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

}`,Df=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Tc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new zc({vertexShader:Tf,fragmentShader:Ef,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Js(new Dc(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Of=class extends wi{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Df,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new q,C=null,w=null,T=new il;T.viewport=new ga;let E=new il;E.viewport=new ga;let D=[T,E],O=new ul,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new Za,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new Za,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new Za,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ne.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&W(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&W(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?sr:or,a=_.stencil?er:Yn);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new va(d.textureWidth,d.textureHeight,{format:ar,type:Wn,depthTexture:new Cc(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new va(f.framebufferWidth,f.framebufferHeight,{format:ar,type:Wn,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ne.setContext(r),ne.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;ee(O,i);for(let e=0;e<a.length;e++)ee(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),P(e,O,i)};function P(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Oi*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let F=null;function te(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new il,o.layers.enable(n),o.viewport=new ga,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Tc,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}F&&F(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let ne=new El;ne.setAnimationLoop(te),this.setAnimationLoop=function(e){F=e},this.dispose=function(){}}},kf=new xa,Af=new Y;Af.set(-1,0,0,0,1,0,0,0,1);function jf(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Fc(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(kf.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Af),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Mf(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?W(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):W(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Nf=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Pf=null;function Ff(){return Pf===null&&(Pf=new Zs(Nf,16,16,ur,Zn),Pf.name=`DFG_LUT`,Pf.minFilter=Bn,Pf.magFilter=Bn,Pf.wrapS=Fn,Pf.wrapT=Fn,Pf.generateMipmaps=!1,Pf.needsUpdate=!0),Pf}var If=class{constructor(e={}){let{canvas:t=_i(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Wn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([fr,dr,lr]),g=new Set([Wn,Yn,qn,er,Qn,$n]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=ii;let j=0,M=0,N=null,ee=-1,P=null,F=new ga,te=new ga,ne=null,re=new X(0),ie=0,ae=t.width,oe=t.height,se=1,ce=null,le=null,ue=new ga(0,0,ae,oe),de=new ga(0,0,ae,oe),fe=!1,pe=new tc,me=new rc,he=!1,ge=!1,_e=new xa,ve=new J,ye=new ga,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},xe=!1;function Se(){return N===null?se:1}let I=n;function Ce(e,n){return t.getContext(e,n)}let we,Te,L,Ee,R,z,De,Oe,ke,Ae,je,Me,Ne,B,Pe,Fe,Ie,Le,Re,ze,Be,Ve,He;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,V,!1),t.addEventListener(`webglcontextrestored`,Ge,!1),t.addEventListener(`webglcontextcreationerror`,Ke,!1),I===null){let t=`webgl2`;if(I=Ce(t,e),I===null)throw Ce(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Ue()}catch(e){throw t.removeEventListener(`webglcontextlost`,V,!1),t.removeEventListener(`webglcontextrestored`,Ge,!1),t.removeEventListener(`webglcontextcreationerror`,Ke,!1),G(`WebGLRenderer: `+e.message),e}function Ue(){we=new tu(I),we.init(),Be=new wf(I,we),Te=new Fl(I,we,e,Be),L=new Sf(I,we),Te.reversedDepthBuffer&&d&&L.buffers.depth.setReversed(!0),O=I.createFramebuffer(),k=I.createFramebuffer(),A=I.createFramebuffer(),Ee=new iu(I),R=new tf,z=new Cf(I,we,L,R,Te,Be,Ee),De=new eu(T),Oe=new Dl(I),Ve=new Nl(I,Oe),ke=new nu(I,Oe,Ee,Ve),Ae=new ou(I,ke,Oe,Ve,Ee),Le=new au(I,Te,z),Pe=new Il(R),je=new ef(T,De,we,Te,Ve,Pe),Me=new jf(T,R),Ne=new of,B=new pf(we),Ie=new Ml(T,De,L,Ae,p,s),Fe=new xf(T,Ae,Te),He=new Mf(I,Ee,Te,L),Re=new Pl(I,we,Ee),ze=new ru(I,we,Ee),Ee.programs=je.programs,T.capabilities=Te,T.extensions=we,T.properties=R,T.renderLists=Ne,T.shadowMap=Fe,T.state=L,T.info=Ee}m!==1009&&(w=new cu(m,t.width,t.height,o,r,i));let We=new Of(T,I);this.xr=We,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=we.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=we.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return se},this.setPixelRatio=function(e){e!==void 0&&(se=e,this.setSize(ae,oe,!1))},this.getSize=function(e){return e.set(ae,oe)},this.setSize=function(e,n,r=!0){We.isPresenting?W(`WebGLRenderer: Can't change size while VR device is presenting.`):(ae=e,oe=n,t.width=Math.floor(e*se),t.height=Math.floor(n*se),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ae*se,oe*se).floor()},this.setDrawingBufferSize=function(e,n,r){ae=e,oe=n,se=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)G(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){W(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(F)},this.getViewport=function(e){return e.copy(ue)},this.setViewport=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),L.viewport(F.copy(ue).multiplyScalar(Se()).round())},this.getScissor=function(e){return e.copy(de)},this.setScissor=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),L.scissor(te.copy(de).multiplyScalar(Se()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){L.setScissorTest(fe=e)},this.setOpaqueSort=function(e){ce=e},this.setTransparentSort=function(e){le=e},this.getClearColor=function(e){return e.copy(Ie.getClearColor())},this.setClearColor=function(){Ie.setClearColor(...arguments)},this.getClearAlpha=function(){return Ie.getClearAlpha()},this.setClearAlpha=function(){Ie.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Ie.getClearColor(),r=Ie.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,I.clearBufferuiv(I.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,I.clearBufferiv(I.COLOR,0,v))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,V,!1),t.removeEventListener(`webglcontextrestored`,Ge,!1),t.removeEventListener(`webglcontextcreationerror`,Ke,!1),Ie.dispose(),Ne.dispose(),B.dispose(),z.dispose(),R.dispose(),De.dispose(),Ae.dispose(),ke.dispose(),Ve.dispose(),He.dispose(),je.dispose(),We.dispose(),We.removeEventListener(`sessionstart`,$e),We.removeEventListener(`sessionend`,et),tt.stop()};function V(e){e.preventDefault(),yi(`WebGLRenderer: Context Lost.`),E=!0}function Ge(){yi(`WebGLRenderer: Context Restored.`),E=!1;let e=Ee.autoReset,t=Fe.enabled,n=Fe.autoUpdate,r=Fe.needsUpdate,i=Fe.type;Ue(),Ee.autoReset=e,Fe.enabled=t,Fe.autoUpdate=n,Fe.needsUpdate=r,Fe.type=i}function Ke(e){G(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function qe(e){let t=e.target;t.removeEventListener(`dispose`,qe),Je(t)}function Je(e){Ye(e),R.remove(e)}function Ye(e){let t=R.get(e).programs;t!==void 0&&(t.forEach(function(e){je.releaseProgram(e)}),e.isShaderMaterial&&je.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=be);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=dt(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=ke.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Ve.setup(i,r,s,n,c);let h,g=Re;if(c!==null&&(h=Oe.get(c),g=ze,g.setIndex(h)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*Se()),g.setMode(I.LINES)):g.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*Se()),i.isLineSegments?g.setMode(I.LINES):i.isLineLoop?g.setMode(I.LINE_LOOP):g.setMode(I.LINE_STRIP)}else i.isPoints?g.setMode(I.POINTS):i.isSprite&&g.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(we.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Oe.get(c).bytesPerElement:1,o=R.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Xe(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),he===!0&&Pe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,st(e,t,r),e.side=0,e.needsUpdate=!0,st(e,t,r),e.side=2):st(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=B.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ge=this.localClippingEnabled,he=Pe.init(this.clippingPlanes,ge),he===!0&&Pe.setGlobalState(this.clippingPlanes,t),D!==null&&Fe.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Xe(o,n,t,e),r.add(o)}else Xe(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=R.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}we.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Ze=null;function Qe(e){Ze&&Ze(e)}function $e(){tt.stop()}function et(){tt.start()}let tt=new El;tt.setAnimationLoop(Qe),typeof self<`u`&&tt.setContext(self),this.setAnimationLoop=function(e){Ze=e,We.setAnimationLoop(e),e===null?tt.stop():tt.start()},We.addEventListener(`sessionstart`,$e),We.addEventListener(`sessionend`,et),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){G(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=We.enabled===!0&&We.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),We.enabled===!0&&We.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(We.cameraAutoUpdate===!0&&We.updateCamera(t),t=We.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=B.get(e,C.length),x.init(t),x.state.textureUnits=z.getTextureUnits(),C.push(x),_e.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?me.setFromArrayCamera(t):pe.setFromProjectionMatrix(_e,fi,t.reversedDepth),ge=this.localClippingEnabled,he=Pe.init(this.clippingPlanes,ge),b=Ne.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,We.enabled===!0&&We.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&nt(e,t,-1/0,T.sortObjects)}nt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ce,le),xe=We.enabled===!1||We.isPresenting===!1||We.hasDepthSensing()===!1,xe&&Ie.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),he===!0&&Pe.beginShadows();let i=x.state.shadowsArray;if(Fe.render(i,e,t),he===!0&&Pe.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];H(n,r,e,a)}xe&&Ie.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];rt(b,e,n,n.viewport)}}else r.length>0&&H(n,r,e,t),xe&&Ie.render(e),rt(b,e,t)}N!==null&&M===0&&(z.updateMultisampleRenderTarget(N),z.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Ve.resetDefaultState(),ee=-1,P=null,C.pop(),C.length>0?(x=C[C.length-1],z.setTextureUnits(x.state.textureUnits),he===!0&&Pe.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function nt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ye.setFromMatrixPosition(e.matrixWorld).applyMatrix4(_e);let i=Ae.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ye.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ae.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ye.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ye.copy(e.boundingSphere.center)),ye.applyMatrix4(e.matrixWorld).applyMatrix4(_e)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ye.z,s,t)}}else a.visible&&b.push(e,i,a,n,ye.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)nt(i[e],t,n,r)}function rt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),he===!0&&Pe.setGlobalState(T.clippingPlanes,n),r&&L.viewport(F.copy(r)),i.length>0&&it(i,t,n),a.length>0&&it(a,t,n),o.length>0&&it(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function H(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=we.has(`EXT_color_buffer_half_float`)||we.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new va(1,1,{generateMipmaps:!0,type:e?Zn:Wn,minFilter:Hn,samples:Math.max(4,Te.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:aa.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||F;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(re),ie=T.getClearAlpha(),ie<1&&T.setClearColor(16777215,.5),T.clear(),xe&&Ie.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),he===!0&&Pe.setGlobalState(T.clippingPlanes,r),it(e,n,r),z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a),we.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,at(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(re,ie),d!==void 0&&(r.viewport=d),T.toneMapping=u}function it(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&at(o,t,n,s,l,c)}}function at(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function ot(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function st(e,t,n){t.isScene!==!0&&(t=be);let r=R.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=je.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=je.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=De.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,qe),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return ut(e,s),d}else s.uniforms=je.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=je.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Pe.uniform),ut(e,s),r.needsLights=pt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=ot(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function ct(e,t,n,r,i){let a=R.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=st(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function lt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=_d.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function ut(e,t){let n=R.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function dt(e,t,n,r,i){t.isScene!==!0&&(t=be),z.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:aa.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=De.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=R.get(r),b=x.state.lights;if(he===!0&&(ge===!0||e!==P)){let t=e===P&&r.id===ee;Pe.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Pe.numPlanes||v.numIntersection!==Pe.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===ot(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?ct(r,t,i,s,h):st(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(L.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==ee&&(ee=r.id,O=!0),E||P!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(I,`projectionMatrix`,e.projectionMatrix),A.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(I,ve.setFromMatrixPosition(e.matrixWorld)),Te.logarithmicDepthBuffer&&A.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),P!==e&&(P=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(I,`sunShadowMap`,b.state.sunShadowMap,z),b.state.directionalShadowMap.length>0&&A.setValue(I,`directionalShadowMap`,b.state.directionalShadowMap,z),b.state.spotShadowMap.length>0&&A.setValue(I,`spotShadowMap`,b.state.spotShadowMap,z),b.state.pointShadowMap.length>0&&A.setValue(I,`pointShadowMap`,b.state.pointShadowMap,z)),i.isSkinnedMesh){A.setOptional(I,i,`bindMatrix`),A.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(I,`boneTexture`,e.boneTexture,z))}i.isBatchedMesh&&(A.setOptional(I,i,`batchingTexture`),A.setValue(I,`batchingTexture`,i._matricesTexture,z),A.setOptional(I,i,`batchingIdTexture`),A.setValue(I,`batchingIdTexture`,i._indirectTexture,z),A.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(I,`batchingColorTexture`,i._colorsTexture,z));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Le.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Ff()),O){if(A.setValue(I,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&ft(j,k),a&&r.fog===!0&&Me.refreshFogUniforms(j,a),Me.refreshMaterialUniforms(j,r,se,oe,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}_d.upload(I,lt(v),j,z)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(_d.upload(I,lt(v),j,z),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(I,`center`,i.center),A.setValue(I,`modelViewMatrix`,i.modelViewMatrix),A.setValue(I,`normalMatrix`,i.normalMatrix),A.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];He.update(n,w),He.bind(n,w)}}return w}function ft(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function pt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=R.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),R.get(e.texture).__webglTexture=t,R.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=R.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=R.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),F.copy(e.viewport),te.copy(e.scissor),ne=e.scissorTest,L.viewport(F),L.scissor(te),L.setScissorTest(ne),ee=-1;return}if(o.__webglFramebuffer===void 0)z.setupRenderTarget(e);else if(o.__hasExternalTextures)z.rebindTextures(e,R.get(e.texture).__webglTexture,R.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&R.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);z.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=R.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&z.useMultisampledRTT(e)===!1?R.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,F.copy(e.viewport),te.copy(e.scissor),ne=e.scissorTest}else F.copy(ue).multiplyScalar(se).floor(),te.copy(de).multiplyScalar(se).floor(),ne=fe;if(n!==0&&(r=O),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(F),L.scissor(te),L.setScissorTest(ne),i){let r=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=R.get(e.textures[t]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}ee=-1};function mt(e){let t=R.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Te.textureFormatReadable(e.format),t.__typeReadable=Te.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){L.bindFramebuffer(I.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=mt(o);if(u.__formatReadable===!1){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,Be.convert(c),Be.convert(l),a)}finally{let e=N===null?null:R.get(N).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){L.bindFramebuffer(I.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let d=mt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,Be.convert(l),Be.convert(u),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null);let p=N===null?null:R.get(N).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,p);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Si(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(f),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;z.setTexture2D(e,0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Be.convert(t.format),_=Be.convert(t.type),v;t.isData3DTexture?(z.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(z.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(z.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=R.get(e),r=R.get(t),h=R.get(n.__renderTarget),g=R.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||R.has(e)){let n=R.get(e),r=R.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,k),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){R.get(e).__webglFramebuffer===void 0&&z.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?z.setTextureCube(e,0):e.isData3DTexture?z.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?z.setTexture2DArray(e,0):z.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,L.reset(),Ve.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return fi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=aa._getDrawingBufferColorSpace(e),t.unpackColorSpace=aa._getUnpackColorSpace()}};Q.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new q},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},Ol.line={uniforms:Ic.merge([Q.common,Q.fog,Q.line]),vertexShader:`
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
		`};var Lf=class extends zc{constructor(e){super({type:`LineMaterial`,uniforms:Ic.clone(Ol.line.uniforms),vertexShader:Ol.line.vertexShader,fragmentShader:Ol.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},Rf=new yo,zf=new J,Bf=class extends ol{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new Ko([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new Ko([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new dl(t,6,1);return this.setAttribute(`instanceStart`,new cs(n,3,0)),this.setAttribute(`instanceEnd`,new cs(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new dl(t,6,1);return this.setAttribute(`instanceColorStart`,new cs(n,3,0)),this.setAttribute(`instanceColorEnd`,new cs(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new kc(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yo);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Rf.setFromBufferAttribute(t),this.boundingBox.union(Rf))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Xo),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)zf.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(zf)),zf.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(zf));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}},Vf=new ga,Hf=new J,Uf=new J,Wf=new ga,Gf=new ga,Kf=new ga,qf=new J,Jf=new xa,Yf=new Cl,Xf=new J,Zf=new yo,Qf=new Xo,$f=new ga,ep,tp;function np(e,t,n){return $f.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),$f.multiplyScalar(1/$f.w),$f.x=tp/n.width,$f.y=tp/n.height,$f.applyMatrix4(e.projectionMatrixInverse),$f.multiplyScalar(1/$f.w),Math.abs(Math.max($f.x,$f.y))}function rp(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){Yf.start.fromBufferAttribute(i,r),Yf.end.fromBufferAttribute(a,r),Yf.applyMatrix4(n);let o=new J,s=new J;ep.distanceSqToSegment(Yf.start,Yf.end,s,o),s.distanceTo(o)<tp*.5&&t.push({point:s,pointOnLine:o,distance:ep.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}function ip(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),u=-t.near;ep.at(1,Kf),Kf.w=1,Kf.applyMatrix4(t.matrixWorldInverse),Kf.applyMatrix4(r),Kf.multiplyScalar(1/Kf.w),Kf.x*=i.x/2,Kf.y*=i.y/2,Kf.z=0,qf.copy(Kf),Jf.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(Wf.fromBufferAttribute(s,t),Gf.fromBufferAttribute(c,t),Wf.w=1,Gf.w=1,Wf.applyMatrix4(Jf),Gf.applyMatrix4(Jf),Wf.z>u&&Gf.z>u)continue;if(Wf.z>u){let e=Wf.z-Gf.z,t=(Wf.z-u)/e;Wf.lerp(Gf,t)}else if(Gf.z>u){let e=Gf.z-Wf.z,t=(Gf.z-u)/e;Gf.lerp(Wf,t)}Wf.applyMatrix4(r),Gf.applyMatrix4(r),Wf.multiplyScalar(1/Wf.w),Gf.multiplyScalar(1/Gf.w),Wf.x*=i.x/2,Wf.y*=i.y/2,Gf.x*=i.x/2,Gf.y*=i.y/2,Yf.start.copy(Wf),Yf.start.z=0,Yf.end.copy(Gf),Yf.end.z=0;let o=Yf.closestPointToPointParameter(qf,!0);Yf.at(o,Xf);let l=Zi.lerp(Wf.z,Gf.z,o),d=l>=-1&&l<=1,f=qf.distanceTo(Xf)<tp*.5;if(d&&f){Yf.start.fromBufferAttribute(s,t),Yf.end.fromBufferAttribute(c,t),Yf.start.applyMatrix4(a),Yf.end.applyMatrix4(a);let r=new J,i=new J;ep.distanceSqToSegment(Yf.start,Yf.end,i,r),n.push({point:i,pointOnLine:r,distance:ep.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}var ap=class extends Js{constructor(e=new Bf,t=new Lf({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)Hf.fromBufferAttribute(t,e),Uf.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+Hf.distanceTo(Uf);let i=new dl(r,2,1);return e.setAttribute(`instanceDistanceStart`,new cs(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new cs(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;ep=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;tp=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),Qf.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?tp*.5:np(r,Math.max(r.near,Qf.distanceToPoint(ep.origin)),s.resolution),Qf.radius+=c,ep.intersectsSphere(Qf)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),Zf.copy(o.boundingBox).applyMatrix4(a);let l;l=n?tp*.5:np(r,Math.max(r.near,Zf.distanceToPoint(ep.origin)),s.resolution),Zf.expandByScalar(l),ep.intersectsBox(Zf)!==!1&&(n?rp(this,t):ip(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(Vf),this.material.uniforms.resolution.value.set(Vf.z,Vf.w))}},op={obsidian:461069,parchment:15920353,gold:13938487,vermilion:13123115,lazurite:8365769},sp=6371,cp=1.0022,lp=class{group=new Ya;lines=null;ends=null;constructor(){this.group.renderOrder=9}set(e,t){this.clear();let n=e?t.slice(0,8):[];if(!e||!n.length)return;let r=P(e.lat,e.lng),i=[],a=[],o=[],s=[],c=new X;for(let e of n){let t=P(e.lat,e.lng),n=ie(r,t);if(n<1e-6)continue;c.setHex(op[e.color??`parchment`]);let l=Math.max(12,Math.min(96,Math.ceil(n/.0015))),u=Math.min(.14,Math.max(6e-4,n*.16)),d=null;for(let e=0;e<=l;e++){let n=e/l,o=ae(r,t,n),s=cp+u*Math.sin(Math.PI*n),f=[o[0]*s,o[1]*s,o[2]*s],p=.35+.65*n;if(d){i.push(...d,...f);let t=.35+.65*((e-1)/l);a.push(c.r*t,c.g*t,c.b*t,c.r*p,c.g*p,c.b*p)}d=f}o.push(t[0]*cp,t[1]*cp,t[2]*cp),s.push(c.r,c.g,c.b)}if(!i.length)return;let l=new Bf;l.setPositions(i),l.setColors(a),this.lines=new ap(l,new Lf({linewidth:1,vertexColors:!0,transparent:!0,opacity:.9,depthWrite:!1})),this.lines.frustumCulled=!1,this.lines.renderOrder=9;let u=new is;u.setAttribute(`position`,new Ko(o,3)),u.setAttribute(`color`,new Ko(s,3)),this.ends=new yc(u,new mc({size:5,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.95,depthWrite:!1})),this.ends.frustumCulled=!1,this.ends.renderOrder=9,this.group.add(this.lines,this.ends)}get count(){return this.ends?this.ends.geometry.getAttribute(`position`).count:0}clear(){this.lines&&=(this.group.remove(this.lines),this.lines.geometry.dispose(),this.lines.material.dispose(),null),this.ends&&=(this.group.remove(this.ends),this.ends.geometry.dispose(),this.ends.material.dispose(),null)}dispose(){this.clear()}};function up(e,t,n,r){let i=t.getBoundingClientRect();if(!i.width||!i.height)return null;let a=e.getWorldPosition(new J),o=new J((n-i.left)/i.width*2-1,-((r-i.top)/i.height*2-1),.5).unproject(e).sub(a).normalize(),s=a.dot(o),c=a.lengthSq()-1,l=s*s-c;if(l<0)return null;let u=-s-Math.sqrt(l);return u<=0?null:F([a.x+o.x*u,a.y+o.y*u,a.z+o.z*u])}var dp={name:``,shown:!1,box:null,year:NaN},fp=(e,t)=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y,pp=class{items=[];p=new J;toCam=new J;keyId=``;order=[];north=document.createElement(`div`);needle=document.createElement(`i`);ray=new pl;sphere=new Xo(new J,1);at=new J;up=new J;turn=NaN;constructor(e,t,n){this.north.className=`cg-north`,this.north.setAttribute(`role`,`img`);let r=document.createElement(`b`);r.textContent=`С`,this.needle.append(r),this.north.append(this.needle),(e.parentElement??e).append(this.north);for(let r of t){let t=document.createElement(`div`);t.className=`cg-lab cg-lab-${r.kind===`river`?`river`:`place`}`;let i=document.createElement(`span`);if(i.className=`cg-lab-name`,i.textContent=r.name,t.append(i),r.modernName){let e=document.createElement(`small`);e.textContent=`ныне ${r.modernName}`,t.append(e)}e.append(t);let a=P(r.coord.lat,r.coord.lng);this.items.push({place:r,el:t,v:new J(a[0],a[1],a[2]).multiplyScalar(1.002),w:0,h:0,shown:!1,left:!1,since:n.get(r.id)??0})}this.rank()}rank(){let e=e=>(e.place.id===this.keyId?0:e.place.rank*100)+(e.place.kind===`city`?0:e.place.kind===`river`?30:10);this.order=this.items.map((e,t)=>({it:e,n:t})).sort((t,n)=>e(t.it)-e(n.it)||t.n-n.n).map(e=>e.it)}measure(){for(let e of this.items){let t=e.el.getBoundingClientRect();e.w=t.width,e.h=t.height}}update(e,t,n,r,i,a,o,s=1/0){a!==this.keyId&&(this.keyId=a,this.measure(),this.rank());let c=o.slice(),l=0;this.pointNorth(e,t,n);let u=dp.shown?dp.name:``;for(let e of this.items)e.el.classList.toggle(`cg-lab-key`,!u&&e.place.id===a);for(let o of this.order){let d=!u&&o.place.id===a;if(u&&o.place.name===u){o.shown&&(o.shown=!1,o.el.classList.remove(`cg-lab-on`));continue}let f=o.since<=i||o.place.rank===1&&o.place.kind===`city`,p=l<s&&f&&(d||o.place.rank===1||o.place.emphasis===!0||o.place.rank===2&&r<2500||o.place.rank===3&&r<1050),m=0,h=0;if(p&&=(this.toCam.copy(e.position).sub(o.v).normalize(),this.toCam.dot(this.p.copy(o.v).normalize())>.12),p&&=(this.p.copy(o.v).project(e),m=(this.p.x+1)/2*t,h=(1-this.p.y)/2*n,this.p.z<1&&m>-20&&m<t+20&&h>-20&&h<n+20),p){let e=o.place.kind===`river`,r=e?{x:m-o.w/2,y:h-o.h/2,w:o.w,h:o.h}:{x:m-6,y:h-o.h/2-3,w:o.w+6,h:o.h+6},i={x:m-o.w+6,y:h-o.h/2-3,w:o.w,h:o.h+6},a=e=>e.x>=16&&e.x+e.w<=t-16&&e.y>=8&&e.y+e.h<=n-8&&!c.some(t=>fp(e,t)),s=a(r)?r:!e&&a(i)?i:null;s?(o.left=s===i,c.push(s),o.el.classList.toggle(`cg-lab-left`,o.left),o.el.style.transform=`translate3d(${m.toFixed(1)}px, ${h.toFixed(1)}px, 0)`,l++):p=!1}p!==o.shown&&(o.shown=p,o.el.classList.toggle(`cg-lab-on`,p))}}pointNorth(e,t,n){this.ray.setFromCamera(new q(0,0),e),this.ray.ray.intersectSphere(this.sphere,this.at)||this.ray.ray.closestPointToPoint(this.sphere.center,this.at),this.at.normalize();let r=P(90,0);if(this.up.set(r[0],r[1],r[2]),this.up.addScaledVector(this.at,-this.up.dot(this.at)),this.up.lengthSq()<1e-6){this.north.classList.remove(`cg-north-on`);return}this.up.normalize().multiplyScalar(.01).add(this.at);let i=this.at.clone().project(e),a=this.up.project(e),o=(a.x-i.x)*t,s=(a.y-i.y)*n;if(Math.hypot(o,s)<1e-6)return;let c=Math.round(Math.atan2(o,s)*180/Math.PI);this.north.classList.add(`cg-north-on`),c!==this.turn&&(this.turn=c,this.needle.style.transform=`rotate(${c}deg)`,this.needle.firstElementChild.setAttribute(`style`,`transform:rotate(${-c}deg)`),this.north.setAttribute(`aria-label`,`Север: ${c===0?`вверху`:`повёрнут на ${Math.abs(c)}° ${c>0?`вправо`:`влево`}`}`))}dispose(){for(let e of this.items)e.el.remove();this.items.length=0,this.north.remove()}},mp=e=>e>=500||e===429||e===408;async function hp(e,t={}){let n=t.tries??4,r=t.pause??1e3,i=t.wait??(e=>new Promise(t=>setTimeout(t,e))),a=null;for(let o=0;o<n;o++){o&&await i(r*2**(o-1));try{let r=await fetch(e,t.init);if(!mp(r.status)||o===n-1)return r;a=Error(`HTTP ${r.status}: ${e}`)}catch(e){a=e}}throw a instanceof Error?a:Error(`no answer: ${e}`)}var gp=class{first;most;fails=0;at=0;constructor(e=2e3,t=6e4){this.first=e,this.most=t}ready(e){return e>=this.at}failed(e){this.at=e+Math.min(this.most,this.first*2**this.fails++)}done(){this.fails=0,this.at=0}get tries(){return this.fails}},_p={follows:`Как в документах`,differs:`Расходится`,artist:`Только у художника`,ours:`Наше допущение`},vp=null,yp=``,bp=()=>void 0,xp=new Promise(e=>{bp=e});function Sp(e,t){if(vp&&yp===t)return vp;yp=t;let n=hp(`${e}field/scenes-${t}.json`).then(e=>e.ok?e.json():null).catch(()=>(vp===n&&(vp=null),null));return vp=n,n.then(e=>bp({eraId:t,file:e})),n}function Cp(e){return xp.then(t=>t.eraId===e?t.file:null)}function wp(e,t){return(e?.scenes??[]).flatMap(e=>e.people.filter(e=>e.id===t).map(t=>({scene:e,role:t.role})))}var Tp=`cg-source`,Ep={memoir:`Воспоминания и письма`,archival_doc:`Документ эпохи`,academic_monograph:`Исследование, справочник`,encyclopedia:`Энциклопедия`,web_page:`Страница музея или портала`,fipi_codifier:`ФИПИ`,museum_catalog:`Музей`,literary_work:`Академическое издание`,state_standard:`Программа и стандарт`,map_dataset:`Карта и данные`},Dp={V:`сверено по изданию первоисточника`,S:`сверено по надёжной вторичной литературе`,U:`ещё не сверено (в выпуск такие строки не попадают)`},Op={documented:`подтверждено`,mentioned:`упоминается`,reconstruction:`реконструкция`},kp={documented:`документ эпохи, два независимых очевидца или вещественное свидетельство`,mentioned:`один очевидец, поздний пересказ или художественный текст`,reconstruction:`допущение редакции с основанием`},Ap=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r};function jp(e){return e.split(` — `)[0].split(/\.\s+(?=[А-ЯЁA-Z0-9])/)[0].replace(/\s*[(;].*$/,``).replace(/[.,]$/,``).replace(/^[«"„]+|[»"“]+$/g,``).trim()}function Mp(e,t){let n=e.provenance(t);return[n.author_or_institution,jp(n.title)].filter(Boolean).join(` · `)}function Np(e){let t=/\s*\((?:перевод|пер\.) редакции\)/g;return t.test(e)?{text:e.replace(t,``).replace(/\s+([.,;:!?])/g,`$1`).trim(),translated:!0}:{text:e,translated:!1}}var Pp=`.cg-sheet, .cg-g-inspect, .cg-person-card`;function Fp(e,t,n=`Источник`){let r=Ap(`button`,`cg-src-btn`,n);r.type=`button`,r.title=`Издание, страница, отметка сверки и метка достоверности`,r.setAttribute(`aria-expanded`,`false`),r.addEventListener(`click`,n=>{if(n.stopPropagation(),!r.closest(Pp)){r.dispatchEvent(new CustomEvent(Tp,{bubbles:!0,detail:t}));return}let i=r.parentElement??r,a=i.nextElementSibling;if(a?.classList.contains(`cg-src-inline`)){a.remove(),r.setAttribute(`aria-expanded`,`false`);return}let o=Ap(`div`,`cg-src cg-src-inline`);o.append(...Ip(e,t,!1)),i.after(o),r.setAttribute(`aria-expanded`,`true`)});for(let e of[`pointerdown`,`wheel`,`dblclick`])r.addEventListener(e,e=>e.stopPropagation());return r}function Ip(e,t,n){let r=[],i=(e,t)=>{let n=Ap(`p`,`cg-src-row`);return n.append(Ap(`b`,``,`${e}: `),t),n};n&&t.about&&r.push(Ap(`h3`,`cg-src-about`,t.about));for(let n of t.provenance){let t=e.provenance(n),a=Ap(`div`,`cg-src-rec`);a.append(Ap(`p`,`cg-src-kind`,Ep[t.source_type]??``)),t.author_or_institution&&a.append(Ap(`p`,`cg-src-who`,t.author_or_institution)),a.append(Ap(`p`,`cg-src-title`,t.title)),t.citation_detail&&a.append(i(`Место в издании`,t.citation_detail));let o=i(`Сверка`,`${t.certainty} — ${Dp[t.certainty]}`);if(o.classList.add(`cg-src-mark-${t.certainty}`),a.append(o),t.url){let e=Ap(`a`,`cg-src-url`,`Где прочитано`);e.href=t.url,e.target=`_blank`,e.rel=`noopener`,a.append(e)}r.push(a)}return t.evidence&&(r.push(i(`Достоверность`,`${Op[t.evidence]} — ${kp[t.evidence]}`)),t.evidence!==`documented`&&t.only?.length&&r.push(i(`Подтверждений нет, кроме`,t.only.join(`; `)))),t.timing&&r.push(i(`Час по источнику`,t.timing)),t.translated&&r.push(i(`Перевод`,`перевод редакции; оригинал — в издании`)),t.note&&r.push(Ap(`p`,`cg-src-note`,t.note)),r}var Lp=class{ix;element=Ap(`section`,`cg-src`);constructor(e){this.ix=e,this.element.setAttribute(`aria-label`,`Источник`)}show(e){this.element.replaceChildren(...Ip(this.ix,e,!0))}},Rp={documented:`подтверждено`,mentioned:`упоминается`,reconstruction:`реконструкция`},zp=new Set([`battle`,`combat`,`siege`,`diplomacy`,`decision`]),Bp=`A-Za-zА-Яа-яЁё`;function Vp(e,t){let n=e=>(e.split(` `).filter(e=>!e.endsWith(`.`)).find(e=>/^[А-ЯЁA-Z]/.test(e))??e).split(`-`)[0],r=/\s[IVX]+$/.test(e),i=!r&&[...t].filter(t=>n(t.short)===n(e)).length>1,a=r||i?e:n(e);return RegExp(`(?<![${Bp}])${a.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`)}(?![${Bp}])`,`u`)}var Hp={coat:`Мундир`,waistcoat:`Жилет и штаны`,trousers:`Панталоны`,headgear:`Головной убор`,overcoat:`Верхнее платье`,sash:`Шарф`,orders:`Ордена`,hair:`Волосы`,build:`Рост и сложение`,horse:`Конь`,face:`Лицо`,other:`При нём`},Up=(e,t=``,n=``)=>{let r=document.createElement(e);return t&&(r.className=t),n&&(r.textContent=n),r},Wp=e=>!e||e===`unknown`?null:e.split(`/`)[0]??null;function Gp(e,t){let n=e.figure,r=n?.drawing,i=`url(#h-${t})`,a=Wp(n?.over?.colour)??Wp(r?.coat)??i,o=Wp(r?.headgearColour)??i,s=Wp(r?.collar??r?.facing),c=r?.headgear??`none`,l=c===`bicorne`?`<path d="M5 15.5c4-6.5 9-9 15-9s11 2.5 15 9c-5-2-10-3-15-3s-10 1-15 3z" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`:c===`forage-cap`?`<path d="M11.5 14.5c0-2 .5-3.6 1-4.6-1.2-1.2 2-3.4 7.5-3.4s8.700 2.200 7.500 3.400c.5 1 1 2.600 1 4.600z" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`:c===`none`?``:`<rect x="12.500" y="5" width="15" height="10" rx="2" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`,u=Wp(n?.hair?.colour)&&c===`none`?`<path d="M12.600 17c0-6 3.200-9 7.400-9s7.400 3 7.400 9c-2-3-4.400-4.200-7.400-4.200S14.600 14 12.600 17z" fill="${Wp(n?.hair?.colour)}"/>`:``;return`<svg viewBox="0 0 40 40" aria-hidden="true"><defs><pattern id="h-${t}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="3" height="3" fill="#b9b3a6"/><rect width="1" height="3" fill="#6f6a60"/></pattern><clipPath id="c-${t}"><circle cx="20" cy="20" r="18.500"/></clipPath></defs><circle cx="20" cy="20" r="18.500" fill="#10141b"/><g clip-path="url(#c-${t})"><path d="M4 41c0-9 6-13.500 16-13.500S36 32 36 41z" fill="${a}" stroke="#0b0d11" stroke-width=".6"/>`+(s?`<path d="M15 28.500c1.500 1.600 3.200 2.300 5 2.300s3.500-.7 5-2.300l-.6-2.700h-8.800z" fill="${s}"/>`:``)+(n?.stars?`<circle cx="13.500" cy="34" r="1.700" fill="#d9d9d2"/>`:``)+`<ellipse cx="20" cy="19.500" rx="6.600" ry="8.200" fill="#c79f82"/>${u}${l}</g></svg>`}var Kp=class{ix;page;scene;moment;el=Up(`section`,`cg-person-card`);id=``;dayKey=-1;waiting=``;lastDay=0;scenes=null;constructor(e,t,n,r=()=>void 0,i=()=>void 0){this.ix=t,this.page=n,this.scene=r,this.moment=i,Cp(t.pkg.eraId).then(e=>{this.scenes=e,e?.scenes.length&&!this.el.hidden&&(this.dayKey=-1,this.fill(this.lastDay))}),this.el.hidden=!0,this.el.setAttribute(`role`,`dialog`),this.el.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.el.addEventListener(`click`,e=>e.stopPropagation()),this.el.addEventListener(`wheel`,e=>e.stopPropagation()),e.append(this.el)}get open(){return this.el.hidden?``:this.id}show(e,t,n,r,i,a){this.id=e,this.dayKey=-1,this.el.hidden=!1,this.fill(t);let o=Math.min(380,i-24),s=Math.min(this.el.offsetHeight||420,a-24),c=n+24+o>i?Math.max(12,n-24-o):n+24,l=Math.max(12,Math.min(a-s-12,r-60));this.el.style.transform=`translate3d(${c.toFixed(0)}px, ${l.toFixed(0)}px, 0)`}hide(){this.el.hidden=!0}fill(e){if(this.el.hidden)return;this.lastDay=e;let t=Math.floor(e+.5);if(t===this.dayKey)return;this.dayKey=t;let n=this.ix.people.get(this.id);if(!n){let t=this.ix.roster.get(this.id),n=this.id;if(!t){this.hide();return}if(this.dayKey=-1,this.waiting===n)return;this.waiting=n,this.el.replaceChildren(Up(`p`,`cg-pc-wait`,`${t.short} — запись загружается…`)),this.ix.need(`people`,`battles`).then(()=>{this.waiting===n&&(this.waiting=``,this.fill(e))}).catch(()=>{this.waiting===n&&(this.waiting=``,this.el.replaceChildren(Up(`p`,`cg-pc-wait`,`Запись не загрузилась: проверьте соединение и откройте карточку снова.`)))});return}let r=this.ix,i=f(t),a=r.dual,o=(e,t,n,i)=>{let a=Up(`p`,`cg-pc-line`);return a.append(Up(`b`,``,`${e} `),t),n?(a.append(` `),a.append(Fp(r,{provenance:[n],...i?{evidence:i}:{}}))):i===`reconstruction`&&a.append(Up(`i`,`cg-ev cg-ev-${i}`,Rp[i])),a},s=Up(`button`,`cg-pc-x`,`×`);s.type=`button`,s.setAttribute(`aria-label`,`Закрыть`),s.addEventListener(`click`,()=>this.hide());let c=Up(`header`,`cg-pc-head`),l=Up(`span`,`cg-pc-medal`);l.innerHTML=Gp(n,`card-${n.id}`);let u=Up(`div`);u.append(Up(`h3`,``,n.name),Up(`p`,`cg-pc-rank`,[n.realm?`${n.realm.title} · ${n.realm.realm}`:n.rank,n.nameOriginal].filter(Boolean).join(` · `))),c.append(l,u,s);let p=Up(`div`,`cg-pc-body`),m=r.personAt(n.id,e),h=Up(`section`,`cg-pc-today`);h.append(Up(`p`,`cg-pc-kick`,`Сегодня · ${_(i,` г.`,a)}`)),m?h.append(o(m.moving?`В пути:`:`${m.stop.place.name}.`,m.moving?`${m.stop.place.name} → ${m.next?.place.name??`…`}`:m.stop.what??``,m.stop.provenance)):n.realm?h.append(o(`${n.realm.seat.name}.`,`Столица двора. Где был он сам в этот день, записи пакета не говорят.`,void 0,`reconstruction`)):h.append(o(``,`На этот день записи пакета о нём молчат.`));for(let e of r.chronicle){if(!(e.personIds??[]).includes(n.id))continue;let r=d(e.date.start),i=d(e.date.end??e.date.start);t>=r&&t<=i&&h.append(o(`${e.title}.`,e.text,e.provenance))}for(let e of r.battles.values()){let r=d(e.date.start),i=d(e.date.end??e.date.start);if(!(t<r||t>i))for(let t of e.hq)t.personId===n.id&&h.append(o(`${e.name}, ${t.timeLabel??t.time}.`,t.place,t.provenance,t.evidence))}p.append(h,o(`Роль.`,n.role,n.roleProvenance));let g=wp(this.scenes,n.id),v=Vp(n.short,r.roster.values()),y=r.chronicle.filter(e=>zp.has(e.kind)&&((e.personIds??[]).includes(n.id)||(e.sides??[]).some(e=>(e.commanders??[]).some(e=>v.test(e)))));if(g.length||y.length){let e=Up(`section`,`cg-pc-scenes`);e.append(Up(`p`,`cg-pc-kick`,`Главные сцены`));for(let{scene:t,role:n}of g){let r=Up(`button`,`cg-pc-scene`);r.type=`button`,r.append(Up(`b`,``,t.title),Up(`span`,``,`по картине · ${_(t.date,` г.`,a)} · ${n}`)),r.addEventListener(`click`,()=>this.scene(t.id)),e.append(r)}if(y.length){let n=Up(`ol`,`cg-pc-moments`);if(y.forEach((e,r)=>{let i=d(e.date.start),o=d(e.date.end??e.date.start),s=Up(`li`,t>=i&&t<=o?`cg-pc-now`:``),c=Up(`button`,`cg-pc-moment`);c.type=`button`,c.append(Up(`span`,``,e.date.start.slice(0,4)),Up(`b`,``,e.title),Up(`small`,``,e.place?.name??``)),c.title=`${_(e.date.start,` г.`,a)}${e.place?` · ${e.place.name}`:``}`,c.addEventListener(`click`,()=>this.moment(e.id)),r>=8&&(s.hidden=!0),s.append(c),n.append(s)}),e.append(Up(`p`,`cg-pc-sub`,`В фильме`),n),y.length>8){let t=Up(`button`,`cg-pc-all`,`Ещё ${y.length-8}`);t.type=`button`,t.addEventListener(`click`,()=>{for(let e of n.children)e.hidden=!1;t.remove()}),e.append(t)}}p.append(e)}let b=n.figure;if(b){let e=Up(`section`,`cg-pc-look`);e.append(Up(`p`,`cg-pc-kick`,`Облик по источникам`));for(let t of b.parts)e.append(o(`${Hp[t.part]??`Деталь`}.`,t.text,t.provenance,t.evidence));p.append(e)}else p.append(o(`Облик.`,`Описания с изданием и страницей в пакете нет: знак не раскрашен.`,void 0,`reconstruction`));n.portrait&&p.append(o(`Портрет (запись музея).`,`${n.portrait.maker}. ${n.portrait.title}${n.portrait.date?`, ${n.portrait.date}`:``}. ${n.portrait.collection}${n.portrait.inventory?`, ${n.portrait.inventory}`:``}.`,n.portrait.provenance));let x=Up(`button`,`cg-pc-more`,`Вся страница: путь, должности, документы`);x.type=`button`,x.addEventListener(`click`,()=>{this.hide(),this.page(n.id)}),this.el.replaceChildren(c,p,x),this.el.setAttribute(`aria-label`,n.name)}dispose(){this.el.remove()}},qp=new Set([`napoleon`,`alexander-i`,`kutuzov`]);function Jp(e){let t=e.trim().split(/\s+/),n=t[t.length-1]??e;return t.length<2||/^[IVXLC]+$/.test(n)||/(?:ович|евич|ьич|ич|овна|евна|ична|инична)$/u.test(n)?e.trim():n}var Yp=class{root;ix;pick;marks=new Map;v=new J;toCam=new J;lines;card;scenes=null;day=0;size={w:0,h:0};constructor(e,t,n){this.root=e,this.ix=t,this.pick=n,this.lines=t.tracks.filter(e=>e.operational),this.card=new Kp(e,t,e=>this.pick({kind:`person`,id:e}),e=>{this.card.hide(),this.pick({kind:`scene`,id:e})},e=>this.pick({kind:`moment`,id:e})),Cp(t.pkg.eraId).then(e=>{this.scenes=e}),addEventListener(`keydown`,this.onKey)}onKey=e=>{e.key===`Escape`&&this.card.hide()};mark(e,t,n,r,i,a){let o=this.marks.get(e);if(!o){let s=document.createElement(`button`);s.type=`button`,s.className=`cg-fig ${n}`;let c=document.createElement(`i`),l=document.createElement(`span`);l.textContent=r,a?s.insertAdjacentHTML(`afterbegin`,a):s.append(c),s.append(l),s.setAttribute(`aria-label`,r),s.addEventListener(`click`,n=>{n.stopPropagation();let r=this.marks.get(e);t.id&&(t.kind===`person`&&r?this.card.open===t.id?this.card.hide():this.card.show(t.id,this.day,r.x,r.y,this.size.w,this.size.h):this.pick(t))}),s.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.root.append(s);let u=s.getBoundingClientRect();o={key:e,pick:t,el:s,rank:i,w:u.width||22+r.length*7.4,h:u.height||20,sized:u.width>0,shown:!1,x:0,y:0,scale:1},this.marks.set(e,o)}return o}update(e,t,n,r,i,a,o,s=1/0){let c=[];this.day=e.day,this.size={w:n,h:r},this.card.fill(e.day),o&&this.card.hide();let u=i<1600,f=i<700;if(!o){let t=1+.75*Math.min(1,Math.max(0,(4200-i)/3400));for(let n of this.ix.roster.values()){let r=ve(n,Math.floor(e.day),d);if(!u&&!qp.has(n.id)&&!r)continue;let i=this.ix.personAt(n.id,e.day);if(!i&&!r)continue;let a=this.ix.pkg.factions.find(e=>e.id===n.side),o=this.mark(`p:${n.id}`,{kind:`person`,id:n.id},`cg-fig-person cg-fig-${a?.color??`parchment`}${r?` cg-fig-medal`:``}`,r?n.short:Jp(n.short),qp.has(n.id)?0:r?1:2,r?Gp(n,n.id):void 0);r&&(o.el.classList.toggle(`cg-fig-seat`,!i),o.scale!==t&&(o.scale=t,o.el.style.setProperty(`--m`,t.toFixed(2))));let s=i?i.at:n.realm.seat.coord;c.push({m:o,lat:s.lat,lng:s.lng})}if(u)for(let t of this.lines){let n=B(t,e.day);if(!n||!t.unitId)continue;let r=t.keys[t.keys.length-1];if(r&&e.day>r.day+2)continue;let i=this.mark(`u:${t.id}`,{kind:`unit`,id:t.unitId},`cg-fig-unit cg-fig-${t.color}`,t.label,3);c.push({m:i,lat:n.at.lat,lng:n.at.lng})}let n=Math.floor(e.day+.5);for(let e of this.scenes?.scenes??[]){let t=Math.max(d(e.date),Math.floor(this.ix.dayOfT(0)+.5));if(n<t||n>t+1)continue;let r=this.mark(`s:${e.id}`,{kind:`scene`,id:e.id},`cg-fig-scene`,e.title,1);c.push({m:r,lat:e.place.lat,lng:e.place.lng,dy:24})}for(let e of this.ix.events){if(!e.place||e.kind!==`battle`&&e.kind!==`combat`&&e.kind!==`siege`)continue;let t=d(e.date.start),r=d(e.date.end??e.date.start);if(n<t||!f&&!(n<=r+2))continue;let i=this.mark(`e:${e.id}`,{kind:`event`,id:e.id},`cg-fig-event${n<=r?` cg-fig-live`:``}`,e.place.name.replace(/\s*\((?:ныне|сейчас)[^)]*(?:\)|$)/,``),n<=r?1:4);i.el.classList.toggle(`cg-fig-live`,n<=r),i.rank=n<=r?1:4,c.push({m:i,lat:e.place.coord.lat,lng:e.place.coord.lng})}}dp.name=``,dp.shown=!1,dp.box=null,dp.year=l(Math.floor(e.day+.5)).y;let p=``;if(!o&&e.titles>.3&&e.where?.name){let t=e.where.name.replace(/\s*\((?:ныне|сейчас)[^)]*(?:\)|$)/,``),n=c.find(e=>e.m.pick.kind===`event`&&e.m.el.textContent===t);if(n)n.m.rank=-1,p=n.m.key;else{let n=this.mark(`w:${t}`,{kind:`here`,id:t},`cg-fig-where`,t,-1);n.rank=-1,p=n.key,c.push({m:n,lat:e.where.coord.lat,lng:e.where.coord.lng})}dp.name=t}for(let e of this.marks.values())e.el.classList.toggle(`cg-fig-here`,e.key===p);c.sort((e,t)=>e.m.rank-t.m.rank);let m=[],h=new Set;for(let{m:e,lat:i,lng:o,dy:l}of c){if(h.size>=s)break;if(s<1/0&&e.rank>0)continue;let c=P(i,o);if(this.v.set(c[0],c[1],c[2]).multiplyScalar(1.0015),this.toCam.copy(t.position).sub(this.v).normalize(),this.toCam.dot(this.v.clone().normalize())<.1)continue;let u=this.v.clone().project(t),d=(u.x+1)/2*n,f=(1-u.y)/2*r+(l??0);if(u.z>1||d<8||d>n-8||f<8||f>r-8)continue;if(!e.sized){let t=e.el.getBoundingClientRect();t.width&&(e.w=t.width,e.h=t.height,e.sized=!0)}let g=e.scale,_={x:d-6,y:f-e.h*g/2,w:e.w+10+(g-1)*26,h:e.h*g};e.key===p&&(dp.box={x:_.x-6,y:_.y-6,w:_.w+12,h:_.h+12});let v=e=>_.x<e.x+e.w&&_.x+_.w>e.x&&_.y<e.y+e.h&&_.y+_.h>e.y;_.x<16||_.x+_.w>n-16||a.some(v)||m.some(v)||(m.push(_),h.add(e.key),e.x=d,e.y=f,e.key===p&&(dp.shown=!0),e.el.style.transform=`translate3d(${d.toFixed(1)}px, ${f.toFixed(1)}px, 0)`)}for(let e of this.marks.values()){let t=h.has(e.key);t!==e.shown&&(e.shown=t,e.el.classList.toggle(`cg-fig-on`,t))}return m}measure(){for(let e of this.marks.values()){let t=e.el.getBoundingClientRect();t.width&&(e.w=t.width,e.h=t.height,e.sized=!0)}}dispose(){for(let e of this.marks.values())e.el.remove();this.marks.clear(),this.card.dispose(),removeEventListener(`keydown`,this.onKey)}},Xp=e=>23.44*Math.sin(2*Math.PI*(284+e)/365);function Zp(e,t,n){return P(Xp(e),n-15*(t-12))}function Qp(e,t,n,r){return Math.asin(A(te(P(n,r),Zp(e,t,r)),-1,1))*O}function $p(e,t){let n=A(-Math.tan(t*D)*Math.tan(Xp(e)*D),-1,1),r=Math.acos(n)*O/15;return{rise:12-r,set:12+r}}var em=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,tm=`
precision highp float;
uniform sampler2D map, shade;
uniform vec2 texel; 
uniform float spread; 
uniform float coastK; 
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
 col += vec3(.10, .14, .19) * coast * coastK;
 gl_FragColor = vec4(col, water);
}`,nm=`
precision highp float;
void main(){ gl_FragColor = vec4(0.0); }`,rm=`
varying vec2 vUv; varying vec3 vP;
void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,im=`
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
${Xe}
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
 snow = ${We} * snowCover(vUv.y * 180. - 90., vUv.x * 360. - 180., snowLine, (broad - .5) * 4. + (near - .5) * 2.6, (l - .2) * 60.);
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
}`,am=`
varying vec3 vP;
void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,om=`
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
}`,sm=`
attribute vec3 side;
attribute float halfW, along, edge;
uniform float uScale, uWiden, uPad, uRadius;
varying float vAlong, vEdge, vHalf;
void main(){
 float w = halfW * uScale * uWiden + uPad;
 vec3 p = normalize(position + side * edge * w) * uRadius;
 vAlong = along; vEdge = edge; vHalf = w * 6371.0;
 gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,cm=`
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
}`,lm=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,um=`
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main(){
 float r = length(vUv);
 if (r > 1.0) discard;
 float a = exp(-r * r * 3.4) * (1.0 - smoothstep(.8, 1.0, r));
 gl_FragColor = vec4(mix(uColor, vec3(1., .9, .75), a * a * .55), a * uOpacity);
}`,dm=1.028,fm=class{group=new Ya;halo;stars;starDot;constructor(){this.halo=new Js(new Oc(dm,128,64),new zc({vertexShader:am,fragmentShader:om,side:1,transparent:!0,depthWrite:!1,blending:2,uniforms:{sun:{value:new J(1,0,0)},camP:{value:new J},rim:{value:new J(1,.8,.55)},shell:{value:dm}}}));let e=20261130,t=()=>(e=e*16807%2147483647)/2147483647,n=2200,r=new Float32Array(n*3);for(let e=0;e<n;e++){let n=t()*2-1,i=t()*Math.PI*2,a=Math.sqrt(1-n*n);r.set([a*Math.cos(i)*90,n*90,a*Math.sin(i)*90],e*3)}let i=new is;i.setAttribute(`position`,new Ho(r,3));let a=document.createElement(`canvas`);a.width=a.height=32;let o=a.getContext(`2d`),s=o.createRadialGradient(16,16,0,16,16,16);s.addColorStop(0,`rgba(255,255,255,1)`),s.addColorStop(.35,`rgba(255,255,255,.7)`),s.addColorStop(1,`rgba(255,255,255,0)`),o.fillStyle=s,o.fillRect(0,0,32,32),this.starDot=new Sc(a),this.stars=new yc(i,new mc({color:13620966,map:this.starDot,size:2.4,sizeAttenuation:!1,transparent:!0,opacity:.62,depthWrite:!1})),this.group.add(this.stars,this.halo)}get uniforms(){return this.halo.material.uniforms}dispose(){this.halo.geometry.dispose(),this.halo.material.dispose(),this.stars.geometry.dispose(),this.stars.material.dispose(),this.starDot.dispose()}},pm={cols:8,rows:4,px:512},mm=16,hm=.45,gm=4,_m={high:2e4},vm={px:512,levels:[2,3,4,5,6,7],slots:{cols:8,rows:4},lightSlots:{cols:4,rows:2}},ym=e=>(e===1?45:45/2**e)/vm.px*111.32;function bm(e){for(let t of[1,...vm.levels])if(ym(t)<=e*1.5)return t;return vm.levels[vm.levels.length-1]}function xm(e,t,n){let r=45/2**e,i=Math.round(360/r),a=Math.round(180/r);return{c:Math.min(i-1,Math.max(0,Math.floor((n+180)/r))),r:Math.min(a-1,Math.max(0,Math.floor((90-t)/r)))}}var Sm=typeof createImageBitmap==`function`;function Cm(e){let t=e=>(e.colorSpace=ii,e.anisotropy=4,e),n=()=>new Xc().loadAsync(e).then(t);return Sm?hp(e).then(t=>{if(!t.ok)throw Error(`${t.status} ${e}`);return t.blob()}).then(e=>createImageBitmap(e,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}).then(e=>{let n=new ha(e);return n.flipY=!1,n.needsUpdate=!0,t(n)},()=>(Sm=!1,n()))):n()}function wm(e){e.dispose();let t=e.image;t&&typeof t.close==`function`&&t.close()}var Tm=class{mesh;material;bakeMat;clearMat;quad;quadScene=new ro;targets=[];renderer=null;base=``;high=null;fine=null;fineGrid=vm.slots;slots=[];fineList=null;fineAsked=!1;deep=!1;looks=0;listLater=new gp;open(e){return!e.failed||!!e.later?.ready(performance.now())}fadeHigh=new Zs(new Uint8Array(pm.cols*pm.rows*4),pm.cols,pm.rows);buffer=new q;tiles=new Map;last=0;changed=!1;reading=0;v=new J;d=new J;constructor(){let e=new Zs(new Uint8Array(4),1,1);e.needsUpdate=!0;for(let e of[this.fadeHigh])e.magFilter=Ln,e.minFilter=Ln,e.needsUpdate=!0;this.material=new zc({vertexShader:rm,fragmentShader:im,uniforms:{baked:{value:null},bakedHigh:{value:e},fadeHigh:{value:this.fadeHigh},highOn:{value:0},fineAtlas:{value:e},fineOn:{value:0},fineRect:{value:Array.from({length:32},()=>new ga(0,0,0,0))},fineAt:{value:Array.from({length:32},()=>new ga(0,0,0,0))},fineFade:{value:Array(32).fill(0)},fineEdge:{value:Array.from({length:32},()=>new ga(0,0,0,0))},sun:{value:new J(1,0,0)},camP:{value:new J},haze:{value:new J(.7,.6,.5)},tint:{value:new J(.56,.52,.42)},snowLine:{value:90},saturation:{value:1},exposure:{value:1}}}),this.mesh=new Js(new Oc(1,256,128),this.material);let t=()=>({value:new ga(0,0,1,1)});this.bakeMat=new zc({vertexShader:em,fragmentShader:tm,depthTest:!1,depthWrite:!1,uniforms:{map:{value:null},shade:{value:null},texel:{value:new q},spread:{value:2.2},coastK:{value:1},rect:t(),mapRect:t(),shadeWorld:t(),shadeTex:t(),shadeStep:{value:new q(1/4096,1/2048)}}}),this.clearMat=new zc({vertexShader:em,fragmentShader:nm,depthTest:!1,depthWrite:!1}),this.quad=new Js(new Dc(2,2),this.bakeMat),this.quad.frustumCulled=!1,this.quadScene.add(this.quad)}get uniforms(){return this.material.uniforms}get pending(){for(let e of this.tiles.values())if(e.want&&!e.baked&&!e.failed&&(e.level===1?e.px.w>0:e.slot!==void 0))return!0;return!!this.fine&&this.fineAsked&&!this.fineList}get fading(){for(let e of this.tiles.values())if(e.level===1){if(e.px.w&&(e.fade!==(e.want&&e.baked?1:0)||e.fade===0&&e.baked&&!e.want))return!0}else if(e.slot!==void 0&&e.fade!==(e.want&&e.baked?1:0))return!0;return!1}get refining(){return this.changed||this.fading}async build(e,t,n,r,i){this.renderer=e,this.base=t;let a=await Cm(`${t}globe/0.jpg`);i(.7);let o=this.target(2048,1024,!0);this.bake(o,{x:0,y:0,w:2048,h:1024},a,a,[0,1/3,1,1],[0,0,1,1],[0,0,1,1],[0,0,.5,1/3],[1/2048,1/1536],1.1),wm(a),this.material.uniforms.baked.value=o.texture;let s=e.capabilities.maxTextureSize;if(!r&&s>=4096){this.high=this.target(4096,2048,!0),this.material.uniforms.bakedHigh.value=this.high.texture,this.material.uniforms.highOn.value=1;for(let e=0;e<pm.cols;e++)for(let t=0;t<pm.rows;t++)this.tiles.set(`1:${e}_${t}`,{key:`1:${e}_${t}`,level:1,c:e,r:t,world:[e/8,1-(t+1)/4,(e+1)/8,1-t/4],px:{x:e*pm.px,y:(pm.rows-1-t)*pm.px,w:pm.px,h:pm.px},src:null,reading:!1,failed:!1,baked:!1,want:!1,fade:0})}s>=2048&&(this.fineGrid=!r&&s>=4096?vm.slots:vm.lightSlots,this.fine=this.target(this.fineGrid.cols*vm.px,this.fineGrid.rows*vm.px,!1,!1),this.slots=Array(this.fineGrid.cols*this.fineGrid.rows).fill(null),this.material.uniforms.fineAtlas.value=this.fine.texture,this.material.uniforms.fineOn.value=1),this.last=performance.now()/1e3,i(1)}update(e,t){let n=performance.now()/1e3,r=Math.min(.1,Math.max(0,n-this.last));if(this.last=n,this.changed=!1,!this.tiles.size&&!this.fine)return;let{seen:i,fine:a}=this.inView(e,t),o=!1,s=!1;for(let e of this.tiles.values()){if(e.level!==1||e.px.w===0)continue;e.want=i.has(e.key)&&t<_m.high,!e.want&&e.src&&this.drop(e),e.want&&!e.baked&&this.open(e)&&this.read(e);let n=e.want&&e.baked?1:0;e.fade===n?n===0&&e.baked&&!e.want&&this.clear(e):(e.fade=n>e.fade?Math.min(n,e.fade+r/hm):Math.max(n,e.fade-r/hm),o=!0)}this.fine&&(s=this.updateFine(a,r)),o&&this.writeFades(),s&&this.writeSlots()}updateFine(e,t){let n=!1;for(let t of this.tiles.values())t.level>=2&&(t.want=e.has(t.key),t.weight=e.get(t.key)??0);for(let[t,n]of e){if(this.tiles.has(t))continue;let[e,r]=t.split(`:`),[i,a]=r.split(`_`).map(Number),o=Number(e),s=45/2**o,c=i*s/360,l=(i+1)*s/360,u=1-a*s/180,d=1-(a+1)*s/180;this.tiles.set(t,{key:t,level:o,c:i,r:a,world:[c,d,l,u],px:{x:0,y:0,w:vm.px,h:vm.px},src:null,reading:!1,failed:!1,baked:!1,want:!0,fade:0,weight:n})}let r=[...this.tiles.values()].filter(e=>e.level>=2&&e.want&&this.open(e)).sort((e,t)=>(t.weight??0)-(e.weight??0)||e.level-t.level);for(let e of r.slice(0,this.slots.length)){if(e.slot!==void 0)continue;let t=this.slots.findIndex(e=>e===null);if(t<0&&(t=this.slots.findIndex(e=>!!e&&!e.want&&e.fade===0)),t<0)break;let r=this.slots[t];r&&(r.slot=void 0,r.baked=!1,this.drop(r)),this.slots[t]=e,e.slot=t;let i=t%this.fineGrid.cols,a=Math.floor(t/this.fineGrid.cols);e.px={x:i*vm.px,y:a*vm.px,w:vm.px,h:vm.px},n=!0}for(let e of this.slots){if(!e)continue;!e.want&&e.src&&this.drop(e),e.want&&!e.baked&&this.open(e)&&this.read(e);let r=e.want&&e.baked?1:0;e.fade!==r&&(e.fade=r>e.fade?Math.min(r,e.fade+t/hm):Math.max(r,e.fade-t/hm),n=!0)}for(let e of[...this.tiles.values()])e.level>=2&&!e.want&&e.slot===void 0&&!e.reading&&(this.drop(e),this.tiles.delete(e.key));return n}drop(e){e.src&&wm(e.src),e.src=null}writeSlots(){let e=this.material.uniforms,t=e.fineRect.value,n=e.fineAt.value,r=e.fineFade.value,i=e.fineEdge.value,a=this.slots.filter(e=>!!e&&e.baked).sort((e,t)=>e.level-t.level||e.r-t.r||e.c-t.c),o=this.fineGrid.cols*vm.px,s=this.fineGrid.rows*vm.px,c=new Set(a.filter(e=>e.fade>0).map(e=>e.key)),l=(e,t,n)=>{let r=Math.round(360/(45/2**e.level));return+!c.has(`${e.level}:${(e.c+t+r)%r}_${e.r+n}`)};for(let e=0;e<32;e++){let c=a[e];c?(t[e].set(...c.world),n[e].set(c.px.x/o,c.px.y/s,vm.px/o,vm.px/s),i[e].set(l(c,-1,0),l(c,0,1),l(c,1,0),l(c,0,-1)),r[e]=c.fade):r[e]=0}this.changed=!0}inView(e,t){let n=new Set,r=new Map,i=e.position,a=this.renderer?this.renderer.getDrawingBufferSize(this.buffer).y:1080,o=2*Math.tan(e.fov*Math.PI/360)/Math.max(1,a)/e.zoom,s=this.fineList;this.fine&&!this.fineAsked&&t<9e3&&++this.looks>3&&this.listLater.ready(performance.now())&&this.askList();for(let t=0;t<=16;t++)for(let a=0;a<=10;a++){this.v.set(2*t/16-1,2*a/10-1,.5).unproject(e),this.d.copy(this.v).sub(i).normalize();let c=i.dot(this.d),l=c*c-(i.lengthSq()-1);if(l<0)continue;let u=-c-Math.sqrt(l);if(u<=0)continue;this.v.copy(i).addScaledVector(this.d,u);let d=F([this.v.x,this.v.y,this.v.z]),f=Math.min(pm.cols-1,Math.max(0,Math.floor((d.lng+180)/45))),p=Math.min(pm.rows-1,Math.max(0,Math.floor((90-d.lat)/45)));if(n.add(`1:${f}_${p}`),!s)continue;let m=Math.max(.2,-this.d.dot(this.v)),h=u*6371*o/Math.sqrt(m);for(let e=Math.min(bm(h),this.deep?7:6);e>=2;e--){let{c:n,r:i}=xm(e,d.lat,d.lng),o=`${e}:${n}_${i}`;if(!s.has(o))continue;let c=1+2*(1-Math.hypot(2*t/16-1,2*a/10-1)/Math.SQRT2);r.set(o,(r.get(o)??0)+c);break}}for(let t of this.tiles.values()){if(t.level!==1||t.px.w===0||n.has(t.key))continue;let[r,a,o,s]=t.world;for(let c=0;c<=4&&!n.has(t.key);c++)for(let l=0;l<=4;l++){let u=P((a+(s-a)*l/4)*180-90,(r+(o-r)*c/4)*360-180);if(this.v.set(u[0],u[1],u[2]),!(this.v.dot(i)<=1)&&(this.v.project(e),Math.abs(this.v.x)<=1.02&&Math.abs(this.v.y)<=1.02&&this.v.z<1)){n.add(t.key);break}}}return{seen:n,fine:r}}askList(){this.fineAsked=!0,hp(`${this.base}globe/fine.json`).then(e=>e.ok?e.json():null).then(e=>{let t=new Set;for(let[n,r]of Object.entries(e?.tiles??{}))for(let e of r)t.add(`${n}:${e}`);this.fineList=t,this.changed=!0},()=>{this.fineAsked=!1,this.listLater.failed(performance.now())})}read(e){if(e.src){this.tryBake(e);return}if(e.reading||this.reading>=gm||!this.open(e))return;this.reading++,e.failed=!1,e.reading=!0;let t=e.level===1?`${this.base}globe/1/${e.c}_${e.r}.jpg`:`${this.base}globe/fine/${e.level}/${e.c}_${e.r}.jpg`;Promise.resolve().then(()=>Cm(t)).then(t=>{this.reading--,e.reading=!1,this.tiles.get(e.key)===e?(e.want&&!e.baked?e.src=t:wm(t),this.changed=!0,e.later?.done()):wm(t)},t=>{this.reading--,e.reading=!1,this.tiles.get(e.key)===e&&(this.changed=!0,e.failed=!0,(e.later??=new gp).failed(performance.now()),e.later.tries===1&&console.warn(`Плитка рельефа ${e.key} не загрузилась, пробую ещё раз.`,t))})}tryBake(e){let t=e.level===1?this.high:this.fine;if(!this.renderer||!t||!e.src||e.baked||e.px.w===0||e.level>=2&&e.slot===void 0)return;let n=e.level===1?4096:360/(45/2**e.level)*vm.px,r=n/2,i=e=>[e[0]-mm/n,e[1]-mm/r,e[2]+mm/n,e[3]+mm/r],a=vm.px+32,o=2*a,s=mm/a,c=mm/o,l=e.level===1?[1/4096,1/2048]:[1/n,1/r],u=e.level>=7;this.bakeMat.uniforms.coastK.value=u?.3:1,this.bake(t,e.px,e.src,e.src,[s,.5+c,1-s,1-c],e.world,i(e.world),[0,0,1,.5],[1/a,1/o],u?1.1:2.2,l),this.bakeMat.uniforms.coastK.value=1,e.baked=!0,this.drop(e),this.changed=!0,e.level>=2&&this.writeSlots()}clear(e){this.high&&this.draw(this.high,e.px,this.clearMat),e.baked=!1,this.changed=!0}writeFades(){let e=this.fadeHigh,t=e.image.data;for(let n of this.tiles.values()){if(n.level!==1||n.px.w===0)continue;let r=((pm.rows-1-n.r)*e.image.width+n.c)*4;t[r]=t[r+1]=t[r+2]=t[r+3]=Math.round(n.fade*255)}e.needsUpdate=!0}target(e,t,n,r=!0){let i=new va(e,t,{minFilter:r?Hn:Bn,magFilter:Bn,generateMipmaps:r,depthBuffer:!1,wrapS:n?Pn:Fn,wrapT:Fn});return i.texture.anisotropy=Math.min(8,this.renderer?.capabilities.getMaxAnisotropy()??1),this.targets.push(i),i}bake(e,t,n,r,i,a,o,s,c,l=2.2,u=[1/4096,1/2048]){let d=this.bakeMat.uniforms;d.shadeStep.value.set(u[0],u[1]),d.map.value=n,d.shade.value=r,d.texel.value.set(c[0],c[1]),d.spread.value=l,d.mapRect.value.set(...i),d.rect.value.set(...a),d.shadeWorld.value.set(...o),d.shadeTex.value.set(...s),this.draw(e,t,this.bakeMat),d.map.value=null,d.shade.value=null}draw(e,t,n){let r=this.renderer;this.quad.material=n,e.viewport.set(t.x,t.y,t.w,t.h),e.scissor.set(t.x,t.y,t.w,t.h),e.scissorTest=!0;let i=r.getRenderTarget(),a=r.autoClear;r.autoClear=!1,r.setRenderTarget(e),r.render(this.quadScene,new el),r.setRenderTarget(i),r.autoClear=a,e.scissorTest=!1,e.viewport.set(0,0,e.width,e.height),e.scissor.set(0,0,e.width,e.height)}dispose(){for(let e of this.targets)e.dispose();this.targets=[];for(let e of this.tiles.values())this.drop(e);this.tiles.clear(),this.fadeHigh.dispose(),this.slots=[],this.bakeMat.dispose(),this.clearMat.dispose(),this.quad.geometry.dispose(),this.mesh.geometry.dispose(),this.material.dispose()}},Em=class{sprite;texture;constructor(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`),n=t.createRadialGradient(64,64,0,64,64,64);n.addColorStop(0,`rgba(255,156,84,.62)`),n.addColorStop(.22,`rgba(226,96,52,.34)`),n.addColorStop(.55,`rgba(200,62,43,.12)`),n.addColorStop(1,`rgba(200,62,43,0)`),t.fillStyle=n,t.fillRect(0,0,128,128),this.texture=new Sc(e),this.sprite=new ks(new hs({map:this.texture,blending:2,transparent:!0,depthWrite:!1,depthTest:!1,opacity:0})),this.sprite.renderOrder=2,this.sprite.visible=!1}update(e,t){let{lat:n,lng:r}=e.where.coord,i=1-M(-8,6,Qp(e.sun.dayOfYear,e.sun.hour,n,r)),a=e.air.embers*e.titles*i;if(this.sprite.visible=a>.01,!this.sprite.visible)return;let o=P(n,r);this.sprite.position.set(o[0]*1.003,o[1]*1.003,o[2]*1.003);let s=t/6371*.26;this.sprite.scale.set(s,s,1),this.sprite.material.opacity=Math.min(1,a)}dispose(){this.texture.dispose(),this.sprite.material.dispose()}},Dm=new X(8826578),Om=new X(11126498);function km(e){if(e.length<3)return e;let t=[e[0]];for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];t.push([r[0]*.75+i[0]*.25,r[1]*.75+i[1]*.25],[r[0]*.25+i[0]*.75,r[1]*.25+i[1]*.75])}return t.push(e[e.length-1]),t}var Am=class{group=new Ya;major;minor;constructor(e,t){let n=[],r=[],i=1.0006;for(let a of e.rivers){let o=a.c,s=o[0]*e.unit,c=o[1]*e.unit,l=t!==null&&s>t.west-12&&s<t.east+12&&c>t.south-8&&c<t.north+8;if(a.r>5&&!l)continue;let u=a.r<=5?n:r,d=[[s,c]];for(let t=2;t<o.length;t+=2)s+=o[t]*e.unit,c+=o[t+1]*e.unit,d.push([s,c]);let f=km(km(d)),p=P(f[0][1],f[0][0]);for(let e=1;e<f.length;e++){let t=P(f[e][1],f[e][0]);u.push(p[0]*i,p[1]*i,p[2]*i,t[0]*i,t[1]*i,t[2]*i),p=t}}let a=e=>{let t=new Bf;t.setPositions(e.length?e:[0,0,0,0,0,0]);let n=new ap(t,new Lf({color:Dm.getHex(),linewidth:1,transparent:!0,opacity:.6,depthWrite:!1}));return n.frustumCulled=!1,n};this.major=a(n),this.minor=a(r),this.group.add(this.minor,this.major)}update(e,t){let n=this.major.material,r=this.minor.material;n.linewidth=1.1,r.linewidth=.8;let i=1-M(600,4e3,e);n.opacity=.34+.22*i+.12*t,r.opacity=(.26+.2*i+.1*t)*(1-M(1300,2700,e)),this.minor.visible=r.opacity>.02,n.color.copy(Dm).lerp(Om,A(t)),r.color.copy(n.color)}dispose(){for(let e of[this.major,this.minor])e.geometry.dispose(),e.material.dispose()}},jm={x:120,y:70},Mm=class{root;pick;redraw;pins=[];p=new J;toCam=new J;key=``;groups=new Map;open=``;active=null;constructor(e,t,n=()=>{}){this.root=e,this.pick=t,this.redraw=n}set(e,t){let n=e.map(e=>`${e.id}:${e.badge??e.count}:${e.lat.toFixed(3)}:${e.lng.toFixed(3)}`).join(`|`);if(n!==this.key){this.key=n;for(let e of this.pins)e.el.remove();for(let e of this.groups.values())e.el.remove();this.groups.clear(),this.open=``,this.pins=e.map(e=>{let t=document.createElement(`button`);t.type=`button`,t.className=e.kind===`time`?`cg-pin cg-pin-time`:e.kind?`cg-pin cg-pin-${e.kind}`:`cg-pin`,e.kind===`time`&&e.badge&&t.setAttribute?.(`data-year`,e.badge),t.setAttribute(`aria-label`,e.kind===`time`?`Машина времени: ${e.name}, ${e.badge}`:e.kind===`story`?`Рассказ дня, ${e.badge}: ${e.name}`:e.kind===`path`?e.name:`${e.name}: в это же время, записей — ${e.count}`);let n=document.createElement(`span`);n.textContent=e.name;let r=document.createElement(`b`);r.textContent=e.badge??(e.kind===`path`?``:String(e.count)),t.append(document.createElement(`i`),n,r),t.addEventListener(`click`,t=>{t.stopPropagation(),this.pick(e.id)}),t.addEventListener(`pointerdown`,e=>e.stopPropagation());let i=P(e.lat,e.lng);return{spec:e,el:t,v:new J(i[0],i[1],i[2]).multiplyScalar(1.002),w:0,h:0,shown:!1,lift:-1}}),this.root.append(...this.pins.map(e=>e.el));for(let e of this.pins){let t=e.el.getBoundingClientRect();e.w=t.width,e.h=t.height}}this.active=t;for(let e of this.pins)e.el.classList.toggle(`cg-pin-active`,e.spec.id===t)}update(e,t,n,r,i){let a=[],o=dp.box,s=dp.year,c=e=>e.spec.kind===`time`&&Number.isFinite(s)&&Math.abs(Number.parseInt(e.spec.badge??``,10)-s)>5,l=e=>e.spec.id===this.active?-1:e.spec.kind===`time`?c(e)?2:0:1,u=[...this.pins].sort((e,t)=>l(e)-l(t)),d=new Map;for(let i of u){if(this.toCam.copy(e.position).sub(i.v).normalize(),r<=.02||this.toCam.dot(this.p.copy(i.v).normalize())<=.12)continue;this.p.copy(i.v).project(e);let a=(this.p.x+1)/2*t,o=(1-this.p.y)/2*n;this.p.z<1&&a>8&&a<t-8&&o>8&&o<n-8&&d.set(i,[a,o])}let f=[];for(let e of u){let t=d.get(e);if(!t||e.spec.kind!==`time`||c(e))continue;let n=f.find(e=>{let[n,r]=d.get(e[0]);return Math.abs(n-t[0])<jm.x&&Math.abs(r-t[1])<jm.y});n?n.push(e):f.push([e])}let p=new Map,m=new Set;for(let e of f){if(e.length<3)continue;let n=e.map(e=>e.spec.id).sort().join(`|`);m.add(n);for(let t of e)p.set(t,n);let o=this.group(n,e.length),[s,c]=d.get(e[0]),l=Math.min(t-4-o.w/2,Math.max(4+o.w/2,s)),u={x:l-o.w/2,y:c-o.h-14,w:o.w,h:o.h+6},f=!i.some(e=>u.x<e.x+e.w&&u.x+u.w>e.x&&u.y<e.y+e.h&&u.y+u.h>e.y);f&&(a.push(u),o.el.style.transform=`translate3d(${l.toFixed(1)}px, ${c.toFixed(1)}px, 0)`,o.el.style.setProperty(`--staff`,`${(o.w/2+s-l).toFixed(1)}px`)),o.el.style.opacity=f?r.toFixed(3):`0`,o.el.setAttribute(`aria-expanded`,String(this.open===n)),f!==o.shown&&(o.shown=f,o.el.classList.toggle(`cg-pin-on`,f));let h=(e[0].h||24)+6,g=(t,n)=>{let r=e=>l+70>e.x&&l-70<e.x+e.w&&n>e.y&&t<e.y+e.h,a=i.filter(r).length*100;for(let[t,[n,i]]of d)!e.includes(t)&&r({x:n-t.w/2,y:i-t.h-14,w:t.w,h:t.h+6})&&a++;return a},_=g(c,c+12+e.length*h)<=g(u.y-e.length*h-16,u.y);f&&this.open===n&&e.forEach((e,t)=>{let n=_?c+12+(t+1)*h:u.y-2-t*h;e.el.style.transform=`translate3d(${l.toFixed(1)}px, ${n.toFixed(1)}px, 0)`,e.el.style.setProperty(`--lift`,`0px`),e.lift=0,e.el.classList.add(`cg-pin-listed`),e.el.classList.remove(`cg-pin-quiet`),a.push({x:l-e.w/2,y:n-e.h-14,w:e.w,h:e.h+6}),e.el.style.opacity=r.toFixed(3),e.shown||(e.shown=!0,e.el.classList.add(`cg-pin-on`))})}for(let[e,t]of this.groups)!m.has(e)&&t.shown&&(t.shown=!1,t.el.classList.remove(`cg-pin-on`),t.el.style.opacity=`0`);this.open&&!m.has(this.open)&&(this.open=``);for(let s of u){if(p.has(s)){this.open!==p.get(s)&&(s.el.classList.remove(`cg-pin-listed`),s.el.style.opacity=`0`,s.shown&&(s.shown=!1,s.el.classList.remove(`cg-pin-on`)));continue}s.el.classList.remove(`cg-pin-listed`);let l=c(s);s.el.classList.toggle(`cg-pin-quiet`,l),this.toCam.copy(e.position).sub(s.v).normalize();let u=r>.02&&this.toCam.dot(this.p.copy(s.v).normalize())>.12,d=0,f=0;if(u&&=(this.p.copy(s.v).project(e),d=(this.p.x+1)/2*t,f=(1-this.p.y)/2*n,this.p.z<1&&d>8&&d<t-8&&f>8&&f<n-8),u){let e=s.w/2,n=Math.min(t-4-e,Math.max(4+e,d)),r={x:n-e,y:f-s.h-14,w:s.w,h:s.h+6},c=e=>r.x<e.x+e.w&&r.x+r.w>e.x&&r.y<e.y+e.h&&r.y+r.h>e.y,p=0,m=s.spec.id===this.active,h=m?4:l?0:2,g=()=>a.some(c)||!m&&!!o&&c(o);for(;p<h&&g();)p++,r.y-=s.h+5;g()||i.some(c)?u=!1:(a.push(r),s.el.style.transform=`translate3d(${n.toFixed(1)}px, ${f.toFixed(1)}px, 0)`,s.el.style.setProperty(`--staff`,`${(e+d-n).toFixed(1)}px`),p!==s.lift&&(s.lift=p,s.el.style.setProperty(`--lift`,`${(p*(s.h+5)).toFixed(0)}px`),s.el.style.zIndex=String(3-p)))}s.el.style.opacity=u?r.toFixed(3):`0`,u!==s.shown&&(s.shown=u,s.el.classList.toggle(`cg-pin-on`,u))}return a}group(e,t){let n=this.groups.get(e);if(!n){let t=document.createElement(`button`);t.type=`button`,t.className=`cg-pin cg-pin-time cg-pin-group`;let r=document.createElement(`span`),i=document.createElement(`b`);t.append(document.createElement(`i`),r,i),t.addEventListener(`click`,t=>{t.stopPropagation(),this.open=this.open===e?``:e,this.redraw()}),t.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.root.append(t),n={key:e,el:t,count:i,shown:!1,w:0,h:0},this.groups.set(e,n)}let r=`${t} ${t%10==1&&t%100!=11?`место`:t%10>=2&&t%10<=4&&(t%100<12||t%100>14)?`места`:`мест`} 1:1`,i=n.el.querySelector(`span`);if(i.textContent!==r&&(i.textContent=r,n.count.textContent=`▾`,n.el.setAttribute(`aria-label`,`Машина времени: ${r} рядом — открыть список`),n.w=0),!n.w){let e=n.el.getBoundingClientRect();n.w=e.width||22+r.length*7.4,n.h=e.height||24}return n}measure(){for(let e of this.pins){let t=e.el.getBoundingClientRect();t.width&&(e.w=t.width,e.h=t.height)}for(let e of this.groups.values()){let t=e.el.getBoundingClientRect();t.width&&(e.w=t.width,e.h=t.height)}}dispose(){for(let e of this.pins)e.el.remove();this.pins=[];for(let e of this.groups.values())e.el.remove();this.groups.clear()}},Nm=1/sp;function Pm(e){return e>0?j(1,.28,M(2,30,e))*j(1,.36,M(60,400,e)):1}var Fm=new X(16773328),Im=class{group=new Ya;minard=!1;lines=[];tmp=new X;columns;constructor(e){for(let t of e.tracks)this.lines.push(this.build(t,e.tracks));this.columns=e.tracks.some(e=>e.operational)}build(e,t){let n=e.points.length,r=new Float32Array(n*6),i=new Float32Array(n*6),a=new Float32Array(n*2),o=new Float32Array(n*2),s=new Float32Array(n*2),c=[],l=Fe(e.style);for(let t=0;t<n;t++){let u=e.points[t],d=e.points[Math.max(0,t-1)],f=e.points[Math.min(n-1,t+1)],p=re(ne(u,re([f[0]-d[0],f[1]-d[1],f[2]-d[2]]))),m=(e.widthKm?e.widthKm[t]:l)/2*Nm;for(let n=0;n<2;n++)r.set(u,(t*2+n)*3),i.set(p,(t*2+n)*3),a[t*2+n]=m,o[t*2+n]=e.along[t],s[t*2+n]=n?-1:1;if(t<n-1){let e=t*2;c.push(e,e+1,e+2,e+1,e+3,e+2)}}let u=new is;u.setAttribute(`position`,new Ho(r,3)),u.setAttribute(`side`,new Ho(i,3)),u.setAttribute(`halfW`,new Ho(a,1)),u.setAttribute(`along`,new Ho(o,1)),u.setAttribute(`edge`,new Ho(s,1)),u.setIndex(c);let d=new X(op[e.color]),f=!e.strength&&(e.style===`retreat-dashed`||e.style===`flank-maneuver`||e.style===`partisan-raid`||e.style===`character-path`),p=t=>new zc({vertexShader:sm,fragmentShader:cm,transparent:!0,depthWrite:!1,side:2,blending:t?2:1,uniforms:{uColor:{value:d.clone()},uProgress:{value:0},uScale:{value:1},uLengthKm:{value:e.lengthKm},uOpacity:{value:t?.14:.95},uSoft:{value:t?0:e.strength?.62:.5},uHead:{value:+!t},uDash:{value:!t&&f?34:0},uWiden:{value:t?2.7:1},uPad:{value:t?13*Nm:0},uRadius:{value:t?1.0012:e.strength?1.0016:1.002}}}),m=new Js(u,p(!1)),h=new Js(u,p(!0));m.frustumCulled=h.frustumCulled=!1,h.renderOrder=1,m.renderOrder=e.strength?3:4;let g=new is;g.setAttribute(`position`,new Ho(new Float32Array(9),3));let _=new Js(g,new Is({color:d.clone().lerp(Fm,.28),transparent:!0,opacity:.96,side:2,depthWrite:!1}));_.frustumCulled=!1,_.renderOrder=6,this.group.add(h,m,_);let v=null;if(e.strength){let e=new is;e.setAttribute(`position`,new Ho(new Float32Array(12),3)),e.setAttribute(`uv`,new Ho(new Float32Array([-1,-1,1,-1,1,1,-1,1]),2)),e.setIndex([0,1,2,0,2,3]),v=new Js(e,new zc({vertexShader:lm,fragmentShader:um,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uColor:{value:d.clone()},uOpacity:{value:.8}}})),v.frustumCulled=!1,v.renderOrder=5,this.group.add(v)}let y=e.points[n-1],b=e.keys.length?e.keys[e.keys.length-1].day:1/0,x=!t.some(t=>t!==e&&t.faction===e.faction&&t.keys.length>0&&t.keys[0].day>=b-1e-6&&ie(y,t.points[0])*6371<60);return{track:e,body:m,glow:h,head:_,ember:v,color:d,cools:e.faction?.frostColor&&e.style===`retreat-dashed`?new X(op[e.faction.frostColor]):null,terminal:x,dashKm:f?46:0}}update(e,t){let n=A(t/1500,.006,1.4),r=this.minard?1:1-.95*M(700,120,t),i=A(t/1500,4e-4,1.4)*r,a=t/6371*91e-5*.8,o=this.minard?0:A((1800-t)/900);this.lines.forEach((t,s)=>{let c=e.lines[s]?.progress??-1,l=t.track.operational,u=c>=.9995&&!t.terminal,d=l?u?0:o:this.columns?1-.6*o:1,f=c>=0&&d>.02;t.body.visible=f,t.glow.visible=f&&!l;let p=t.track.keys[t.track.keys.length-1],m=Pm(p&&c>=.9995?e.day-p.day:0),h=f&&(c<.9995||t.terminal);if(t.head.visible=h&&!t.track.strength&&c*t.track.lengthKm>10,t.ember&&(t.ember.visible=h),!f)return;let g=t.cools?this.tmp.copy(t.color).lerp(t.cools,A(e.air.snow*1.05)):t.color;for(let e of[t.body,t.glow]){let t=e.material.uniforms;t.uProgress.value=c,t.uScale.value=i,t.uColor.value.copy(g)}t.dashKm&&(t.body.material.uniforms.uDash.value=t.dashKm*n),t.body.material.uniforms.uPad.value=r<.999?a:0,t.glow.material.uniforms.uPad.value=16*Nm*i;let _=c>=.9995&&!t.terminal;t.body.material.uniforms.uOpacity.value=(_?.5:.95)*d*m,t.glow.material.uniforms.uOpacity.value=(_?.05:.14)*d*m,t.head.material.opacity=.96*m,t.ember&&(t.ember.material.uniforms.uOpacity.value=.8*m),t.head.visible&&this.placeHead(t,c,i,g),t.ember?.visible&&this.placeEmber(t,c,i,g)})}widthAt(e,t){if(!e.widthKm)return Fe(e.style);let{i:n,f:r}=this.locate(e,t);return j(e.widthKm[n],e.widthKm[Math.min(e.widthKm.length-1,n+1)],r)}locate(e,t){let n=e.along,r=0,i=n.length-1;for(;i-r>1;){let e=r+i>>1;n[e]<=t?r=e:i=e}let a=n[i]-n[r];return{i:r,f:a>0?A((t-n[r])/a):0}}headAt(e,t){let{i:n,f:r}=this.locate(e,t),i=e.points[n],a=e.points[Math.min(e.points.length-1,n+1)],o=re([j(i[0],a[0],r),j(i[1],a[1],r),j(i[2],a[2],r)]),s=e.points[Math.max(0,n-2)],c=n+1<e.points.length?a:i,l=re([c[0]-s[0],c[1]-s[1],c[2]-s[2]]);return{p:o,t:l,s:re(ne(o,l))}}placeEmber(e,t,n,r){let{p:i,t:a,s:o}=this.headAt(e.track,t),s=this.widthAt(e.track,t)/2*Nm*n*1.9+7*Nm*n,c=1.0026,l=e.ember.geometry.getAttribute(`position`);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([e,t],n)=>{let r=re([i[0]+(a[0]*e+o[0]*t)*s,i[1]+(a[1]*e+o[1]*t)*s,i[2]+(a[2]*e+o[2]*t)*s]);l.setXYZ(n,r[0]*c,r[1]*c,r[2]*c)}),l.needsUpdate=!0,e.ember.material.uniforms.uColor.value.copy(r)}placeHead(e,t,n,r){let{track:i}=e,{p:a,t:o,s}=this.headAt(i,t),c=this.widthAt(i,t)/2*Nm*n,l=c*1.2+4.5*Nm*n,u=c*1.6+17*Nm*n,d=1.0024,f=e.head.geometry.getAttribute(`position`),p=(e,t)=>{let n=re(t);f.setXYZ(e,n[0]*d,n[1]*d,n[2]*d)};p(0,[a[0]+s[0]*l,a[1]+s[1]*l,a[2]+s[2]*l]),p(1,[a[0]-s[0]*l,a[1]-s[1]*l,a[2]-s[2]*l]),p(2,[a[0]+o[0]*u,a[1]+o[1]*u,a[2]+o[2]*u]),f.needsUpdate=!0,e.head.material.color.copy(r).lerp(Fm,.28)}dispose(){for(let e of this.lines)e.body.geometry.dispose(),e.body.material.dispose(),e.glow.material.dispose(),e.head.geometry.dispose(),e.head.material.dispose(),e.ember?.geometry.dispose(),e.ember?.material.dispose();this.lines.length=0}};function Lm(e){let t=[],n=new Set;e.chapters.forEach((r,i)=>{let a={lat:r.place.coord.lat,lng:r.place.coord.lng},o=[...e.fields.values()].filter(e=>!n.has(e.id)&&e.chapterId===r.id&&oe(a,e.centre)<25).sort((e,t)=>oe(a,e.centre)-oe(a,t.centre))[0];o&&n.add(o.id),t.push({id:`c-${r.id}`,name:r.title,lat:o?o.centre.lat:a.lat,lng:o?o.centre.lng:a.lng,chapter:i,...o?{battleId:o.id}:{}})});for(let r of e.fields.values())n.has(r.id)||t.push({id:`b-${r.id}`,name:r.name,lat:r.centre.lat,lng:r.centre.lng,battleId:r.id});return t}var Rm=class{marks;p=new J;toCam=new J;active=null;constructor(e,t,n){this.marks=t.map(t=>{let r=document.createElement(`button`);r.type=`button`,r.className=`cg-spot`,t.chapter!==void 0&&(r.dataset.chapter=String(t.chapter)),t.battleId&&(r.dataset.battle=t.battleId),r.setAttribute(`aria-label`,`${t.name}: что здесь есть`);let i=document.createElement(`span`);i.textContent=t.name,r.append(document.createElement(`i`),i),r.addEventListener(`click`,e=>{e.stopPropagation(),n(t)}),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),e.append(r);let a=P(t.lat,t.lng);return{spot:t,el:r,v:new J(a[0],a[1],a[2]).multiplyScalar(1.001),w:0,h:0,shown:!1,x:0,y:0}})}get list(){return this.marks.map(e=>e.spot)}update(e,t,n,r,i=[]){let a=[];for(let o of this.marks){let s=r;if(s&&=(this.toCam.copy(e.position).sub(o.v).normalize(),this.toCam.dot(this.p.copy(o.v).normalize())>.05),s&&=(this.p.copy(o.v).project(e),o.x=(this.p.x+1)/2*t,o.y=(1-this.p.y)/2*n,this.p.z<1&&o.x>-20&&o.x<t+20&&o.y>-20&&o.y<n+20),s){if(!o.w){let e=o.el.getBoundingClientRect();o.w=e.width,o.h=e.height}let e={x:o.x-10,y:o.y-o.h/2-4,w:o.w+14,h:o.h+8},t=t=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y;(i.some(t)||a.some(t))&&(s=o.spot.id===this.active),s&&(o.el.style.transform=`translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0)`,a.push(e))}s!==o.shown&&(o.shown=s,o.el.classList.toggle(`cg-spot-on`,s)),o.el.classList.toggle(`cg-spot-active`,o.spot.id===this.active)}return a}anchor(e){let t=this.marks.find(t=>t.spot.id===e);return t&&t.shown?{x:t.x,y:t.y}:null}measure(){for(let e of this.marks)e.w=0}dispose(){for(let e of this.marks)e.el.remove()}},zm={at:8,run:3.4,next:2.4},Bm=zm.at+zm.run+zm.next*1,Vm=72,Hm=1.0022;function Um(e,t,n=1/0){let r=zm.at+zm.next*t,i=Number.isFinite(n)?M(r,r+zm.run,n):1,a=e.flight>=.5,o=e.flight===0,s=a?M(.2*t,.8+.2*t,e.titles):1,c=(e.held-.14-.12*t)/.42;return{grow:Math.min(i,s),light:a||o?1:A(e.titles),spark:o&&i===1&&c>0&&c<1?c*c*(3-2*c):-1}}var Wm=`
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
}`,Gm=`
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
}`,Km=(e,t)=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y,qm=class{ix;mesh;scene=``;lines=[];states=[];names=[];p=new J;toCam=new J;constructor(e,t){this.ix=t,this.mesh=new Js(new is,new zc({vertexShader:Wm,fragmentShader:Gm,transparent:!0,depthWrite:!1,side:2,uniforms:{uRes:{value:new q(1,1)},uColor:{value:new X(op.parchment)},uGrow:{value:Array.from({length:2},()=>new J(0,0,-1))}}})),this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.mesh.renderOrder=7;for(let t=0;t<2;t++){let t=document.createElement(`div`),n=document.createElement(`span`);t.className=`cg-lab cg-lab-place`,t.setAttribute(`aria-hidden`,`true`),n.className=`cg-lab-name`,t.append(n),e.append(t),this.names.push({el:t,text:n,v:new J,w:0,h:0,on:!1})}}get places(){return this.lines.map(e=>e.place)}update(e,t,n,r,i=1/0){let a=`${e.key.index}|${+!!this.ix.has(`synchrony`)}`;if(a!==this.scene&&(this.scene=a,this.take(e)),this.mesh.visible=!r&&this.lines.length>0,!this.mesh.visible)return;let o=this.mesh.material.uniforms,s=o.uGrow.value;o.uRes.value.set(t,n);for(let t=0;t<2;t++){let n=this.states[t]=Um(e,t,i);s[t].set(t<this.lines.length?n.grow:0,n.light,n.spark)}this.mesh.visible=s.some(e=>e.x>0&&e.y>.004)}label(e,t,n,r){let i=[];return this.names.forEach((a,o)=>{let s=this.states[o],c=this.mesh.visible&&o<this.lines.length&&!!s&&s.grow>.97&&s.light>.5;if(c&&=this.toCam.copy(e.position).sub(a.v).normalize().dot(this.p.copy(a.v).normalize())>.12,c){this.p.copy(a.v).project(e);let o=(this.p.x+1)/2*t,s=(1-this.p.y)/2*n,l=e=>({x:e?o-a.w+6:o-6,y:s-a.h/2-3,w:a.w,h:a.h+6}),u=e=>e.x>=16&&e.x+e.w<=t-16&&e.y>=8&&e.y+e.h<=n-8&&!r.some(t=>Km(e,t))&&!i.some(t=>Km(e,t)),d=!u(l(!1));c=this.p.z<1&&(!d||u(l(!0))),c&&(i.push(l(d)),a.el.classList.toggle(`cg-lab-left`,d),a.el.style.transform=`translate3d(${o.toFixed(1)}px, ${s.toFixed(1)}px, 0)`)}c!==a.on&&(a.on=c,a.el.classList.toggle(`cg-lab-on`,c))}),i}take(e){let t=e.where.coord??e.at;this.lines=Dn(this.ix,e.key.day,t,e.key.chapterIndex,2).filter(e=>e.at);let n=[],r=[],i=[],a=[],o=[],s=[],c=P(t.lat,t.lng);this.lines.forEach((e,t)=>{let l=P(e.at.lat,e.at.lng),u=ie(c,l),d=Math.min(.17,Math.max(.0012,u*.17)),f=n.length/3,p=e=>{let t=ae(c,l,e);return new J(t[0],t[1],t[2]).multiplyScalar(Hm+d*Math.sin(Math.PI*e))};for(let e=0;e<=Vm;e++){let c=e/Vm,l=p(c),u=e<Vm?p(c+1/Vm).sub(l):l.clone().sub(p(c-1/Vm));u.normalize();for(let e of[-1,1])n.push(l.x,l.y,l.z),r.push(u.x,u.y,u.z),i.push(e),a.push(c),o.push(t);if(e<Vm){let t=f+e*2;s.push(t,t+1,t+2,t+1,t+3,t+2)}}let m=this.names[t];m.v.set(l[0],l[1],l[2]).multiplyScalar(1.002),m.text.textContent!==e.place&&(m.text.textContent=e.place,m.w=0),m.w||(m.w=m.el.offsetWidth,m.h=m.el.offsetHeight)});let l=new is;l.setAttribute(`position`,new Ko(n,3)),l.setAttribute(`ahead`,new Ko(r,3)),l.setAttribute(`side`,new Ko(i,1)),l.setAttribute(`along`,new Ko(a,1)),l.setAttribute(`line`,new Ko(o,1)),l.setIndex(s),this.mesh.geometry.dispose(),this.mesh.geometry=l}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose();for(let e of this.names)e.el.remove()}},Jm={high:{label:`High`,ratio:1.5,pixels:21e5,shadow:1536,terrain:1},mid:{label:`Balanced`,ratio:1.2,pixels:135e4,shadow:1024,terrain:.65},low:{label:`Lite`,ratio:1,pixels:8e5,shadow:512,terrain:.45}};function Ym(){try{let e=localStorage.getItem(`cg-ground-quality`);if(e===`high`||e===`mid`||e===`low`)return e}catch{}return`auto`}function Xm(e){try{localStorage.setItem(`cg-ground-quality`,e)}catch{}}var Zm=(()=>{try{return localStorage.getItem(`cg-fixed-resolution`)===`1`}catch{return!1}})(),Qm={ratio:1.25,pixels:37e5},$m=(e,t)=>!t||e-t>=9.11111111111111,eh=class{rule;scale=1;interval=1e3/60;recent=[];slow=0;fast=0;probe=null;constructor(e={floor:.6,step:.1,up:.05,slowRun:4,fastRun:120}){this.rule=e}reset(){this.scale=1,this.recent=[],this.slow=0,this.fast=0,this.probe=null}sample(e){if(!(e>0)||e>250)return!1;let t=this.rule,n=this.recent;if(n.push(e),n.length>90&&n.shift(),n.length>=30){let e=th(n,.15);e<this.interval*.85&&th(n,.5)<this.interval*.9&&(this.interval=e)}let r=this.scale;if(this.probe&&++this.probe.frames>=12){let e=th(n.slice(-12),.5),i=this.probe;return e<=i.before*.85?this.probe=null:this.scale>t.floor?(this.scale=Math.max(t.floor,this.scale-t.step),i.frames=0):(this.interval=Math.max(this.interval,e),this.scale=i.start,this.probe=null,this.slow=0,this.fast=0),this.scale!==r}if(this.probe)return!1;let i=e>this.interval*1.45,a=e<=this.interval*1.2;return this.slow=i?this.slow+1:Math.max(0,this.slow-1),this.fast=a?this.fast+1:0,this.slow>=t.slowRun&&this.scale>t.floor?(this.probe={start:this.scale,before:th(n.slice(-Math.max(4,Math.min(12,t.slowRun))),.5),frames:0},this.scale=Math.max(t.floor,this.scale-t.step),this.slow=0):this.fast>=t.fastRun&&this.scale<1&&(this.scale=Math.min(1,this.scale+t.up),this.fast=0),this.scale!==r}},th=(e,t)=>{let n=[...e].sort((e,t)=>e-t);return n[Math.min(n.length-1,Math.floor(t*n.length))]},nh=class{tier;cpu;sharp;scale=1;constructor(e,t,n){this.cpu=e===`auto`&&t,this.sharp=e===`auto`&&!t&&!n,this.tier=e===`auto`?t||n?`low`:`mid`:e}ratio(e,t,n){let r=this.sharp?Qm:Jm[this.tier],i=this.cpu?22e4:r.pixels;return Math.min(n,r.ratio,Math.sqrt(i/(e*t)))}sample(e){return Zm||!this.pace.sample(e)?!1:(this.scale=this.pace.scale,!0)}pace=new eh},rh=class{due=!1;ask(){this.due=!0}take(){let e=this.due;return this.due=!1,e}};function ih(e,t,n,r={...e}){let i=N(n),a=P(e.lat,e.lng),o=P(t.lat,t.lng),s=ie(a,o)*k,c=F(ae(a,o,i)),l=Math.max(e.distance,t.distance),u=Math.max(0,Math.log((s*.7+l)/l));return r.lat=c.lat,r.lng=c.lng,r.distance=Math.exp(j(Math.log(e.distance),Math.log(t.distance),N(Math.min(1,n*1.08)))+u*Math.sin(Math.PI*Math.min(1,n*1.15))**1.5),r.pitch=j(e.pitch,t.pitch,N((n-.35)/.65)),r.bearing=ee(e.bearing,t.bearing,i),r.fov=e.fov,r}function ah(e,t,n,r){let i=P(e.lat,e.lng),a=P(t.lat,t.lng),o=ie(i,a)*k,s=F(ae(i,a,n));e.lat=s.lat,e.lng=s.lng;let c=r&&o>5?t.distance+o*.9:t.distance;return e.distance=Math.exp(j(Math.log(e.distance),Math.log(c),n)),e.pitch=j(e.pitch,t.pitch,n),e.bearing=ee(e.bearing,t.bearing,n),e.fov=j(e.fov,t.fov,n),o}function oh(e,t,n,r=1/0){return{lat:e,lng:t,distance:Math.max(3,Math.min(24,r*.3)),pitch:64,bearing:n?.bearing??0,fov:n?.fov??35}}var sh=.25,ch=1.5;function lh(e,t,n){return n>=3?Math.max(Math.min(.1,e),Math.min(ch,t)):Math.min(.1,e)}var uh=3,dh=3e4,fh={theatre:{distance:620,pitch:50},ground:{distance:170,pitch:69}},ph=class e{canvas;ix;opts;renderer;camera=new il(35,1,.004,400);scene=new ro;earth=new Tm;air;rivers;ribbons;labels;pins;theatre;places;glow;threads;opened=1/0;layers=[];light;width=1;height=1;renderScale=1;owed=!1;hand={bearing:0,pitch:0,zoom:1,held:!1,idle:0};intro={on:!1,t:0,t0:NaN};static INTRO_IN=16;static INTRO_ALL=60;look={lat:0,lng:0,on:!1,w:0};inset={right:0,bottom:0,top:0,toRight:0,toBottom:0,toTop:0};fieldInset={left:0,bottom:0};up=new J;north=new J;east=new J;target=new J;head=new J;level=`globe`;followed=null;field=null;fieldAsk=null;fieldSlot;figures;route=null;cam=null;free=null;diving=null;lastRaw=null;probe=new il(35,1,.004,400);ray=new pl;q=new Qi;grab=null;spin=!1;spots;onFree=()=>{};battleMinutes=0;lesson=!1;fieldOpacity=0;fit=1;settled=!1;distanceKm=0;ready=!1;frameInfo={calls:0,triangles:0};constructor(e,t,n){this.canvas=e,this.ix=t,this.opts=n,this.light=matchMedia(`(pointer: coarse)`).matches||(navigator.deviceMemory??8)<=4,this.renderer=new If({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.renderer.setClearColor(op.obsidian),this.theatre=mh(t),this.air=new fm,this.rivers=new Am(n.rivers,this.theatre),this.ribbons=new Im(t),this.labels=new pp(n.labels,t.places,t.placeChapter),this.pins=new Mm(n.labels,n.pick,()=>n.redraw?.()),this.places=new Map(t.places.map(e=>[e.name,e.id])),this.glow=new Em,this.fieldSlot=n.labels.appendChild(document.createComment(`the plan of a battlefield`)),this.figures=new Yp(n.labels,t,n.pickFigure),this.spots=new Rm(n.labels,Lm(t),e=>n.spot?.(e)),this.threads=new qm(n.labels,t),this.scene.add(this.earth.mesh,this.air.group,this.rivers.group,this.glow.sprite,this.ribbons.group,this.threads.mesh),this.resize(),this.bindHand();{let e=/[?&]intro\b/.test(location.search),t=typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches;this.intro.on=(e||!location.hash&&!navigator.webdriver)&&!t,this.intro.on&&(this.opened=0)}}descent=!1;riversQuiet=!1;set minard(e){this.ribbons.minard=e,this.hand.idle=9}get currentLevel(){return this.level}get following(){return this.followed}get battle(){return this.field?.battle??null}get fieldIn(){return this.field!==null}readyField(){return this.fieldAsk??=U(async()=>{let{Field:e}=await import(`./parts-CnqWEWN1.js`).then(e=>e.s);return{Field:e}},__vite__mapDeps([0]),import.meta.url).then(({Field:e})=>{this.field??=new e(this.fieldSlot,this.ix,this.opts.pickBattleUnit)},e=>{throw this.fieldAsk=null,e})}setLevel(e){this.leaveFree(),this.level=e,e===`globe`&&(this.followed=null),this.hand.idle=9}follow(e){this.leaveFree(),this.followed=e,e&&this.level===`globe`&&(this.level=`ground`),this.hand.idle=9}setBattle(e,t){if(e&&this.leaveFree(),e&&!this.field)throw Error(`the plan is not in yet: readyField() first`);this.field?.set(e),e&&(this.battleMinutes=t??0),this.hand.idle=9}addLayer(e){this.scene.add(e),this.layers.push(e)}setRoute(e){if(this.route&&=(this.scene.remove(this.route),this.route.geometry.dispose(),this.route.material.dispose(),null),!e||e.length<2)return;let t=[];for(let n=0;n<e.length-1;n++){let r=P(e[n].lat,e[n].lng),i=P(e[n+1].lat,e[n+1].lng),a=Math.max(1,Math.ceil(ie(r,i)/.004));for(let e=0;e<a;e++){let n=ae(r,i,e/a);t.push(new J(n[0],n[1],n[2]).multiplyScalar(1.0019))}}let n=P(e[e.length-1].lat,e[e.length-1].lng);t.push(new J(n[0],n[1],n[2]).multiplyScalar(1.0019));let r=new is().setFromPoints(t);this.route=new fc(r,new Uc({color:op.gold,dashSize:.0035,gapSize:.0022,transparent:!0,opacity:.95,depthWrite:!1})),this.route.computeLineDistances(),this.route.renderOrder=8,this.route.frustumCulled=!1,this.scene.add(this.route)}followedAt(e){let t=this.followed;if(!t)return null;if(t.kind===`person`){let n=this.ix.personAt(t.id,e),r=this.ix.personAt(t.id,e+2);return n?{at:n.at,ahead:r&&Math.abs(r.at.lat-n.at.lat)+Math.abs(r.at.lng-n.at.lng)>.01?r.at:null}:null}let n=this.ix.tracks.find(e=>e.id===t.id),r=n?B(n,e):null;return r?{at:r.at,ahead:r.ahead}:null}director(e){let t=e.pose,n=this.battle;if(n)return{lat:n.centre.lat-n.extentKm*5e-4,lng:n.centre.lng,distance:n.extentKm*1.8,pitch:22,bearing:0,fov:35};if(this.level===`globe`&&!this.followed)return null;let r=this.followedAt(e.day),i=r?.at??{lat:t.lat,lng:t.lng},a=this.level===`globe`?null:fh[this.level],o=t.bearing;if(r?.ahead&&a){let e=i.lat*D,t=r.ahead.lat*D,n=(r.ahead.lng-i.lng)*D;o=Math.atan2(Math.sin(n)*Math.cos(t),Math.cos(e)*Math.sin(t)-Math.sin(e)*Math.cos(t)*Math.cos(n))*O}else this.cam&&(o=this.cam.bearing);return{lat:i.lat,lng:i.lng,distance:a?.distance??Math.min(t.distance,1500),pitch:a?.pitch??t.pitch,bearing:o,fov:t.fov}}steer(e,t){let n=this.director(e),r=n??e.pose;if(!this.cam){if(!n)return e.pose;this.cam={...e.pose}}let i=this.cam,a=ah(i,r,1-Math.exp(-Math.min(.1,t)/.55),!0);return!n&&a<.5&&Math.abs(Math.log(i.distance/r.distance))<.01&&Math.abs(i.pitch-r.pitch)<.3?(this.cam=null,e.pose):(this.settled=!!n&&a<.01&&Math.abs(Math.log(i.distance/r.distance))<.001&&Math.abs(i.pitch-r.pitch)<.02&&Math.abs((i.bearing-r.bearing+540)%360-180)<.02&&Math.abs(i.fov-r.fov)<.02,{...i})}get steering(){return this.cam!==null&&!this.settled}get refining(){return this.earth.refining}get tilesPending(){return this.earth.pending}async load(e){await this.earth.build(this.renderer,this.opts.textures,this.theatre,this.light,e),this.ready=!0}measureLabels(){this.labels.measure(),this.pins.measure(),this.figures.measure(),this.spots.measure()}setPins(e,t){this.pins.set(e,t)}glance(e,t){this.free?this.flyFree(e,t):(this.look.lat=e,this.look.lng=t,this.look.on=!0)}setInset(e,t,n=0){this.inset.toRight=e,this.inset.toBottom=t,this.inset.toTop=n}setFieldInset(e,t){this.fieldInset.left=e,this.fieldInset.bottom=t}zoomBy(e,t,n){this.battle?(this.hand.zoom=A(this.hand.zoom*Math.exp(e*.0022),.45,2.2),this.hand.idle=0):this.zoomAt(t??this.width/2,n??this.height/2,Math.exp(e*.0022),!1)}get freeFlight(){return this.free!==null}get freeHeight(){return this.free?this.free.now.distance:null}enterFree(){if(this.free||this.battle)return;let e=this.lastRaw?{...this.lastRaw}:{lat:54.5,lng:33,distance:6e3,pitch:20,bearing:0,fov:35};this.free={want:{...e},now:{...e},tau:.12,rise:!1},Object.assign(this.hand,{bearing:0,pitch:0,zoom:1,idle:0}),this.look.on=!1,this.look.w=0,this.level=`globe`,this.followed=null,this.cam=null,this.onFree(!0)}leaveFree(){if(this.free){if(this.diving){let e=this.diving;this.diving=null,e.done()}this.cam={...this.free.now},this.free=null,this.grab=null,this.hand.idle=9,this.onFree(!1)}}get freeSight(){let e=this.free?.want;if(!e)return null;let t=(e,t)=>Number(e.toFixed(t));return{lat:t(e.lat,4),lng:t(e.lng,4),distance:t(e.distance,e.distance<100?2:0),pitch:t(e.pitch,1),bearing:t((e.bearing%360+360)%360,1),fov:t(e.fov,1)}}flyFree(e,t,n,r,i){this.enterFree();let a=this.free;a&&(i!==void 0&&Number.isFinite(i)&&(a.want.bearing=i),Object.assign(a.want,{lat:e,lng:t,distance:A(n??a.want.distance,uh,dh),pitch:r??a.want.pitch}),a.want.pitch=Math.min(a.want.pitch,this.maxPitch(a.want.distance)),a.tau=.55,a.rise=!0)}dive(e,t,n=2800){if(this.battle)return Promise.resolve();let r=this.diving?this.diving.film:!this.free;this.enterFree();let i=this.free;if(!i)return Promise.resolve();let a={...i.now},o={lat:e,lng:t,distance:uh,pitch:64,bearing:a.bearing,fov:a.fov};return this.diving?.done(),Object.assign(i.want,o),new Promise(e=>{this.diving={from:a,to:o,t:0,last:0,slow:0,span:n,film:r,done:e}})}undive(){let e=this.diving,t=this.free;e&&t&&(this.diving=null,e.done(),e.film?this.leaveFree():(Object.assign(t.want,e.from),t.tau=.55,t.rise=!0))}riseFrom(e,t,n=900,r=30){let i=this.battle,a=i?null:this.free,o=A(n,uh,dh),s=oh(e,t,this.lastRaw,i?i.extentKm*2.15:a?o:1/0);if(this.diving){let e=this.diving;this.diving=null,e.done()}a?(Object.assign(a.now,s),Object.assign(a.want,s,{distance:o,pitch:Math.min(r,this.maxPitch(o))}),a.tau=.55,a.rise=!1):this.cam=s,Object.assign(this.hand,{bearing:0,pitch:0,zoom:1,idle:9}),this.look.on=!1,this.look.w=0,this.settled=!1}get diveProgress(){return this.diving?A(this.diving.t/this.diving.span):1}zoomAt(e,t,n,r=!0){this.enterFree();let i=this.free;if(!i)return;let a=this.hitAt(e,t,i.want);if(i.want.distance=A(i.want.distance*n,uh,dh),i.want.pitch=Math.min(i.want.pitch,this.maxPitch(i.want.distance)),a){let n=this.hitAt(e,t,i.want);n&&this.turnPose(i.want,n,a)}i.rise=!1,i.tau=.12,r&&Object.assign(i.now,i.want)}freePose(){return this.free?.want??null}maxPitch(e){return e<1500?80:e<5e3?66:52}stepFree(e){let t=this.free,n=t.now,r=t.want,i=this.diving;if(i){let t=performance.now(),a=i.last?(t-i.last)/1e3:e;i.last=t,i.slow=a>.25?i.slow+1:0,i.t+=lh(e,a,i.slow)*1e3;let o=A(i.t/i.span);return ih(i.from,i.to,o,n),o>=1&&(Object.assign(n,i.to),Object.assign(r,i.to),this.diving=null,i.done()),n}return this.freeMoving?(ah(n,r,1-Math.exp(-Math.min(.1,e)/t.tau),t.rise)<.002&&Math.abs(Math.log(n.distance/r.distance))<5e-4&&(t.rise=!1),n):(t.rise=!1,n)}get freeMoving(){let e=this.free;if(!e)return!1;if(this.diving)return!0;let t=e.now,n=e.want;return ie(P(t.lat,t.lng),P(n.lat,n.lng))*6371>.001||Math.abs(Math.log(t.distance/n.distance))>5e-4||Math.abs(t.pitch-n.pitch)>.01||Math.abs((t.bearing-n.bearing+540)%360-180)>.01}turnPose(e,t,n){this.q.setFromUnitVectors(t,n);let r=new J(...P(e.lat,e.lng)),i=new J(0,1,0).addScaledVector(r,-r.y).normalize(),a=new J().crossVectors(i,r).normalize(),o=e.bearing*D,s=i.clone().multiplyScalar(Math.cos(o)).addScaledVector(a,Math.sin(o));r.applyQuaternion(this.q),s.applyQuaternion(this.q);let c=F([r.x,r.y,r.z]);e.lat=c.lat,e.lng=c.lng,i.set(0,1,0).addScaledVector(r,-r.y).normalize(),a.crossVectors(i,r).normalize(),e.bearing=Math.atan2(s.dot(a),s.dot(i))*O}hitAt(e,t,n){let r=this.canvas.getBoundingClientRect(),i=n?this.aim(this.probe,n).camera:this.camera;this.ray.setFromCamera(new q((e-r.left)/this.width*2-1,-((t-r.top)/this.height)*2+1),i);let a=this.ray.ray.origin,o=this.ray.ray.direction,s=a.dot(o),c=s*s-(a.lengthSq()-1);if(c<0)return null;let l=-s-Math.sqrt(c);return l>0?a.clone().addScaledVector(o,l).normalize():null}resize(){let e=Math.max(1,this.canvas.clientWidth),t=Math.max(1,this.canvas.clientHeight);this.width=e,this.height=t;let n=Math.min(window.devicePixelRatio,1.5)*Math.min(1,this.renderScale);this.renderer.getPixelRatio()!==n&&this.renderer.setPixelRatio(n),this.renderer.setSize(e,t,!1)}get handActive(){let e=this.hand,t=this.inset;return e.held||Math.abs(e.bearing)>.02||Math.abs(e.pitch)>.02||Math.abs(e.zoom-1)>.002||this.look.on!==this.look.w>.999||this.look.w>.001&&this.look.w<.999||Math.abs(t.right-t.toRight)>.5||Math.abs(t.bottom-t.toBottom)>.5||this.freeMoving||this.owed||this.intro.on}draw(e,t,n){this.sizeLater.take()&&this.resize(),this.owed=!1,this.easeHand(t),this.stepIntro(e,t);let r=this.place(this.free&&!this.battle?this.stepFree(t):this.steer(e,t));this.distanceKm=r.distance,this.earth.update(this.camera,r.distance);let i=this.battle;this.fieldOpacity=i?M(i.extentKm*9,i.extentKm*4.2,r.distance/this.fit):0;let a=this.fieldOpacity>.5;this.rivers.group.visible=!a&&!this.riversQuiet,this.ribbons.group.visible=!a,this.earth.deep=this.riversQuiet,this.route&&(this.route.visible=!a);let o=Zp(e.sun.dayOfYear,e.sun.hour,e.sun.lng),s=this.earth.uniforms,c=this.air.uniforms;if(s.sun.value.set(o[0],o[1],o[2]),c.sun.value.set(o[0],o[1],o[2]),s.camP.value.copy(this.camera.position),c.camP.value.copy(this.camera.position),s.haze.value.set(...e.air.haze),s.tint.value.set(...e.air.tint),c.rim.value.set(...e.air.rim),s.snowLine.value=e.air.snowLine,s.saturation.value=e.air.saturation,s.exposure.value=e.air.exposure*(1+1.05*M(900,60,r.distance)),this.rivers.update(r.distance,e.air.snow),this.ribbons.update(e,r.distance),this.route){let e=A(r.distance/1500,.06,1.4);this.route.material.dashSize=.0035*e,this.route.material.gapSize=.0022*e}this.glow.update(e,r.distance),this.opened<Bm&&(this.opened=this.intro.on?this.intro.t:this.opened+Math.min(t,.1)*6,this.owed=!0),this.threads.update(e,this.width,this.height,a||this.lesson||this.descent||this.layers.some(e=>e.children.length>0),this.opened<Bm?this.opened:1/0),this.renderer.render(this.scene,this.camera),this.field?.draw(this.camera,this.width,this.height,this.battleMinutes,this.fieldOpacity);let l=(this.places.get(e.where.name)??``)||(e.key.chapter.places?.find(e=>e.emphasis)?.id??``),u=a?[{x:0,y:0,w:this.width,h:this.height}]:n,d=this.descent?this.figures.update({...e,titles:0},this.camera,this.width,this.height,r.distance,n,a,1/0):null,f=this.spots.update(this.camera,this.width,this.height,!!this.free&&!a,d?n.concat(d):n),p=this.pins.update(this.camera,this.width,this.height,a||this.lesson?0:e.titles,n.concat(f,d??[])),m=d??this.figures.update(e,this.camera,this.width,this.height,r.distance,n.concat(p,f),a,this.lesson?2:1/0),h=this.threads.label(this.camera,this.width,this.height,n.concat(p,m,f));this.labels.update(this.camera,this.width,this.height,r.distance,e.chapterIndex,l,u.concat(p,m,f,h),this.lesson?Math.max(1,5-m.length):1/0),this.frameInfo.calls=this.renderer.info.render.calls,this.frameInfo.triangles=this.renderer.info.render.triangles,this.pace(t)}place(e){let t;if(this.free&&!this.battle)t=e;else{let n=this.hand,r=e.lat,i=e.lng,a=1;if(this.look.w>.001){let t=P(e.lat,e.lng),n=P(this.look.lat,this.look.lng),o=N(this.look.w),s=F(ae(t,n,o));r=s.lat,i=s.lng,a=1+.75*o*A(ie(t,n)*k/Math.max(300,e.distance*1.6))}let o=this.cam!==null||this.battle!==null,s=this.introOffset();t={lat:r,lng:i,fov:e.fov,distance:e.distance*n.zoom*a*s.zoom,pitch:A(e.pitch+n.pitch+s.pitch,4,o?80:76),bearing:e.bearing+n.bearing+s.bearing}}return this.lastRaw=t,this.aim(this.camera,t).pose}aim(e,t){let n=this.width/this.height,r=A((1.3-n)/(1.3-.45)),i=this.height-this.inset.bottom-this.inset.top,a=this.fit=this.battle&&this.inset.bottom>1?A(this.height/Math.max(120,i),1,2.4):1,o={...t,fov:t.fov+15*r,distance:t.distance*(1+.85*r*(this.battle?.12:1))*a},s=o.lat*D,c=o.lng*D,l=Math.cos(s);this.target.set(l*Math.cos(c),Math.sin(s),-l*Math.sin(c)),this.up.copy(this.target),this.north.set(0,1,0).addScaledVector(this.up,-this.up.y).normalize(),this.east.crossVectors(this.north,this.up).normalize();let u=o.bearing*D,d=o.pitch*D,f=o.distance/sp;this.head.copy(this.north).multiplyScalar(Math.cos(u)).addScaledVector(this.east,Math.sin(u)),e.position.copy(this.target).addScaledVector(this.up,f*Math.cos(d)).addScaledVector(this.head,-f*Math.sin(d)),e.up.copy(this.up),e.lookAt(this.target),e.fov=o.fov,e.aspect=n,e.near=A(f*.2,4e-5,.004);let p=this.battle?this.fieldInset:{left:0,bottom:0},m=(this.inset.right-p.left)/2,h=Math.max(this.height*.07*r,(this.inset.bottom-this.inset.top)/2,p.bottom/2);return Math.abs(m)>.5||Math.abs(h)>.5?e.setViewOffset(this.width,this.height,m,h,this.width,this.height):e.clearViewOffset(),e.updateProjectionMatrix(),e.updateMatrixWorld(),{camera:e,pose:o}}bindHand(){let e=this.canvas,t=new Map,n=0,r=0,i={x:0,y:0},a=`none`,o={x:0,y:0},s=0,c=0,l=0,u=0,d=0,f={t:-1e9,x:0,y:0},p=()=>[...t.values()];e.addEventListener(`pointerdown`,f=>{if(!e.closest(`.pg,.rm-host`)){if(t.set(f.pointerId,{x:f.clientX,y:f.clientY}),e.setPointerCapture(f.pointerId),this.hand.held=!0,n=0,t.size===1)a=this.free||f.pointerType!==`touch`?`turn`:`none`,o={x:0,y:0},s=0,c=f.timeStamp,l=0,u=f.timeStamp,d=0,this.spin=f.button===2||f.shiftKey||f.ctrlKey,this.grab=this.free&&!this.spin?this.hitAt(f.clientX,f.clientY,this.free.want):null;else{let[e,t]=p();n=Math.hypot(e.x-t.x,e.y-t.y),r=Math.atan2(t.y-e.y,t.x-e.x),i={x:(e.x+t.x)/2,y:(e.y+t.y)/2},this.grab=null,d+=10}}}),e.addEventListener(`pointermove`,e=>{let u=t.get(e.pointerId);if(!u)return;let f={x:e.clientX,y:e.clientY};if(t.set(e.pointerId,f),d+=Math.abs(f.x-u.x)+Math.abs(f.y-u.y),t.size===1){if(this.free){this.dragFree(u,f);return}if(a===`none`){if(o.x+=f.x-u.x,o.y+=f.y-u.y,Math.hypot(o.x,o.y)<9)return;a=Math.abs(o.y)>Math.abs(o.x)*1.15?`film`:`turn`}if(a===`film`){let t=Math.max(1,e.timeStamp-c);c=e.timeStamp,s=j(s,(f.y-u.y)/t,.5),this.opts.swipe(f.y-u.y);return}if(l+=Math.hypot(f.x-u.x,f.y-u.y),!this.battle&&(l>Math.min(this.width,this.height)*.45||Math.abs(this.hand.bearing)>=69.5)){this.enterFree();let e=this.freePose();this.grab=e&&!this.spin?this.hitAt(f.x,f.y,e):null;return}this.hand.bearing=A(this.hand.bearing-(f.x-u.x)*.22,-70,70),this.hand.pitch=A(this.hand.pitch-(f.y-u.y)*.14,-24,18)}else if(t.size===2){a=`turn`;let[e,t]=p(),o=Math.hypot(e.x-t.x,e.y-t.y),s=Math.atan2(t.y-e.y,t.x-e.x),c={x:(e.x+t.x)/2,y:(e.y+t.y)/2};if(this.battle)n&&(this.hand.zoom=A(this.hand.zoom*(n/o),.45,2.2));else if(n){this.zoomAt(c.x,c.y,n/Math.max(1,o));let e=this.free;e&&(e.want.bearing-=((s-r)*O+540)%360-180,e.want.pitch=A(e.want.pitch-(c.y-i.y)*.25,0,this.maxPitch(e.want.distance)),Object.assign(e.now,e.want))}n=o,r=s,i=c}});let m=e=>{let r=t.size===1&&d<8&&e.timeStamp-u<450&&e.type===`pointerup`;if(t.delete(e.pointerId),n=0,!t.size&&(this.hand.held=!1,this.hand.idle=0,this.grab=null,a===`film`&&this.opts.swipeEnd(e.timeStamp-c<90?s:0),a=`none`,r&&!this.battle)){if(e.timeStamp-f.t<320&&Math.hypot(e.clientX-f.x,e.clientY-f.y)<30){f={t:-1e9,x:0,y:0};let t=this.hitAt(e.clientX,e.clientY);if(t){let e=F([t.x,t.y,t.z]);this.flyFree(e.lat,e.lng,(this.free?.want.distance??this.lastRaw?.distance??3e3)*.4)}}else f={t:e.timeStamp,x:e.clientX,y:e.clientY},this.opts.tap?.()}};e.addEventListener(`pointerup`,m),e.addEventListener(`pointercancel`,m),e.addEventListener(`contextmenu`,e=>{this.free&&e.preventDefault()})}dragFree(e,t){let n=this.free;if(n.rise=!1,this.grab&&!this.spin){let e=this.hitAt(t.x,t.y,n.want);if(e){this.turnPose(n.want,e,this.grab),Object.assign(n.now,n.want);return}}n.want.bearing-=(t.x-e.x)*.25,n.want.pitch=A(n.want.pitch-(t.y-e.y)*.2,0,this.maxPitch(n.want.distance)),Object.assign(n.now,n.want)}introOffset(){if(!this.intro.on)return{zoom:1,bearing:0,pitch:0};let t=this.intro.t,n=N(A(t/e.INTRO_IN)),r=t>e.INTRO_IN?2.4*Math.sin((t-e.INTRO_IN)*2*Math.PI/38)*M(e.INTRO_IN,e.INTRO_IN+6,t)*(1-M(e.INTRO_ALL-8,e.INTRO_ALL,t)):0;return{zoom:j(2.4,1,n),bearing:j(-24,0,n)+r,pitch:j(-10,0,n)}}stepIntro(t,n){let r=this.intro;if(r.on){if(Number.isNaN(r.t0)&&(r.t0=t.t),t.t!==r.t0||this.free!==null||this.battle!==null||this.cam!==null||this.hand.held||this.look.on||r.t>=e.INTRO_ALL){let e=this.introOffset();r.on=!1,Object.assign(this.hand,{zoom:this.hand.zoom*e.zoom,bearing:this.hand.bearing+e.bearing,pitch:this.hand.pitch+e.pitch,idle:Math.max(this.hand.idle,1.6)})}else r.t+=Math.min(n,.1)}}release(){this.hand.idle=9,this.look.on=!1}easeHand(e){let t=this.hand,n=1-Math.exp(-e/.16);if(this.look.w=A(this.look.w+(this.look.on?1:-1)*e/.9),this.inset.right=j(this.inset.right,this.inset.toRight,n),this.inset.bottom=j(this.inset.bottom,this.inset.toBottom,n),this.inset.top=j(this.inset.top,this.inset.toTop,n),t.held||(t.idle+=e,t.idle<1.6))return;let r=1-Math.exp(-e/.55);t.bearing=j(t.bearing,0,r),t.pitch=j(t.pitch,0,r),t.zoom=j(t.zoom,1,r)}holdScale(e){this.held=e;let t=e??this.pacer.scale;t!==this.renderScale&&(this.renderScale=t,this.sizeLater.ask(),this.owed=!0)}freshPace(){this.held===null&&(this.pacer.reset(),this.renderScale!==1&&(this.renderScale=1,this.sizeLater.ask(),this.owed=!0))}held=null;sizeLater=new rh;pacer=new eh({floor:.55,step:.12,up:.06,slowRun:24,fastRun:420});pace(e){this.held===null&&this.pacer.sample(e*1e3)&&(this.renderScale=this.pacer.scale,this.sizeLater.ask(),this.owed=!0)}get stats(){return{scale:this.renderScale,...this.frameInfo}}dispose(){this.earth.dispose(),this.air.dispose(),this.rivers.dispose(),this.ribbons.dispose(),this.labels.dispose(),this.pins.dispose(),this.glow.dispose(),this.threads.dispose(),this.field?.dispose(),this.fieldSlot.remove(),this.figures.dispose(),this.spots.dispose(),this.setRoute(null),this.renderer.dispose()}};function mh(e){let t=e.beats.map(e=>e.camera.target);if(!t.length)return null;let n=t.map(e=>e.lng),r=t.map(e=>e.lat);return{west:Math.min(...n)-6,east:Math.max(...n)+6,south:Math.min(...r)-6,north:Math.max(...r)+6}}var hh=class{gl;shown;pending=null;calls=0;submitted=0;constructor(e,t){this.gl=e,this.shown=t}ready(){if(this.pending){let e=this.gl.clientWaitSync(this.pending,0,0);if(e===this.gl.TIMEOUT_EXPIRED||(this.dispose(),e!==this.gl.WAIT_FAILED&&this.shown?.(this.calls),performance.now()-this.submitted>80))return!1}return!0}submit(e){this.calls=e,this.submitted=performance.now(),this.pending=this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE,0),this.gl.flush()}dispose(){this.pending&&this.gl.deleteSync(this.pending),this.pending=null}};function gh(e){let t=e.getExtension(`WEBGL_debug_renderer_info`);return!!t&&/SwiftShader|llvmpipe|Software Rasterizer/i.test(e.getParameter(t.UNMASKED_RENDERER_WEBGL))}function _h(e){let t=e;if(t&&typeof t.unit==`number`&&Array.isArray(t.rivers))return t;if(!t||typeof t.unit!=`number`||typeof t.data!=`string`)throw Error(`rivers: no data`);let n=atob(t.data),r=[],i=0,a=()=>{let e=0,t=1,r=0;do r=n.charCodeAt(i++),e+=(r&127)*t,t*=128;while(r&128);return e%2?-(e+1)/2:e/2};for(;i<n.length;){let e=a(),t=a(),n=Array(t);for(let e=0;e<t;e++)n[e]=a();r.push({r:e,c:n})}return{unit:t.unit,rivers:r}}var vh=e=>`cg-fold-${e}`,yh=(e,t=!1)=>{try{let n=localStorage.getItem(vh(e));return n===null?t:n===`1`}catch{return t}},bh=(e,t)=>{try{localStorage.setItem(vh(e),t?`1`:`0`)}catch{}};function xh(e,t){let n=document.createElement(`button`);n.type=`button`,n.className=`cg-x`,n.textContent=`×`,n.setAttribute(`aria-label`,`Убрать панель «${t.label}»`),n.title=`Убрать панель`;let r=document.createElement(`button`);r.type=`button`,r.className=`cg-chip cg-chip-${t.edge}${t.chipClass?` ${t.chipClass}`:``}`,r.textContent=t.label,r.setAttribute(`aria-label`,`Вернуть панель «${t.label}»`),r.hidden=!0,e.classList.add(`cg-foldable`),e.append(n),t.host.append(r);let i=!1,a=n=>{n!==i&&(i=n,e.classList.toggle(`cg-folded-away`,n),r.hidden=!n,bh(t.key,n),t.onChange?.(n))};return n.addEventListener(`click`,e=>{e.stopPropagation(),a(!0),r.focus({preventScroll:!0})}),r.addEventListener(`click`,e=>{e.stopPropagation(),a(!1),n.focus({preventScroll:!0})}),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),yh(t.key,!!t.startFolded)&&(i=!0,e.classList.add(`cg-folded-away`),r.hidden=!1),{get folded(){return i},set:a,chip:r}}var Sh=[[`globe`,`Глобус`],[`theatre`,`Театр войны`],[`ground`,`Земля`]],Ch=class{act;element=document.createElement(`div`);buttons=new Map;km=document.createElement(`p`);select=document.createElement(`select`);shownKm=-1;constructor(e,t,n){this.act=n,this.element.className=`cg-alt`,this.element.setAttribute(`role`,`group`),this.element.setAttribute(`aria-label`,`Высота камеры`);let r=document.createElement(`div`);r.className=`cg-alt-scale`;for(let[e,t]of Sh){let n=document.createElement(`button`);n.type=`button`,n.className=`cg-alt-step`;let i=document.createElement(`i`),a=document.createElement(`span`);a.textContent=t,n.append(i,a),n.addEventListener(`click`,()=>{this.act.level(e),this.act.touched()}),this.buttons.set(e,n),r.append(n)}this.km.className=`cg-alt-km`;let i=document.createElement(`p`);i.className=`cg-alt-tip`,i.textContent=matchMedia(`(pointer: coarse)`).matches?`облёт: пальцем вбок, щипок`:`облёт: тяните глобус · Ctrl + колесо`;let a=document.createElement(`label`);a.className=`cg-alt-follow`;let o=document.createElement(`span`);o.textContent=`Следовать`,this.select.setAttribute(`aria-label`,`Следовать за`);let s=new Option(`камера свободна`,``);this.select.append(s);let c=[...t.roster.values()].filter(e=>e.stops&&e.stops.length>1);if(c.length){let e=document.createElement(`optgroup`);e.label=`Люди`;for(let t of c)e.append(new Option(t.short,`person:${t.id}`));this.select.append(e)}let l=t.tracks.filter(e=>e.strength||e.operational);if(l.length){let e=document.createElement(`optgroup`);e.label=`Колонны`;for(let t of l)e.append(new Option(t.label,`line:${t.id}`));this.select.append(e)}this.select.addEventListener(`change`,()=>{let e=this.select.value,[t,n]=e.split(`:`);this.act.follow(e?{kind:t,id:n}:null),this.act.touched()}),a.append(o,this.select);let u=document.createElement(`a`);u.className=`cg-alt-bench`,u.href=`#ground`,u.textContent=`Поле боя 1:1 — рельеф`,u.hidden=!n.ground,u.addEventListener(`click`,e=>{e.preventDefault(),n.ground?.()}),this.element.append(r,this.km,i,a,u),e.append(this.element),xh(this.element,{key:`alt`,label:`Камера`,host:e,edge:`right`,chipClass:`cg-chip-alt`,startFolded:!0,onChange:()=>n.touched()}),this.set(`globe`,null)}set(e,t){for(let[t,n]of this.buttons)n.setAttribute(`aria-pressed`,String(t===e));let n=t?`${t.kind}:${t.id}`:``;this.select.value!==n&&[...this.select.options].some(e=>e.value===n)&&(this.select.value=n)}height(e){let t=e>2e3?Math.round(e/100)*100:e>200?Math.round(e/10)*10:Math.round(e);t!==this.shownKm&&(this.shownKm=t,this.km.textContent=`${t.toLocaleString(`ru-RU`)} км`)}},wh=[{id:`earth`,name:`Земля`},{id:`country`,name:`Россия`},{id:`field`,name:`Поле`},{id:`person`,name:`Человек`}],Th=(e,t=``,n=``)=>{let r=document.createElement(e);return t&&(r.className=t),n&&(r.textContent=n),r},Eh=class{act;stops;element=Th(`nav`,`cg-ds`);dusk=Th(`div`,`cg-ds-dusk`);marks=new Map;big=Th(`p`,`cg-ds-big`);small=Th(`ul`,`cg-ds-small`);hint=Th(`p`,`cg-ds-hint`);here;busy=!1;constructor(e,t,n=wh){this.act=t,this.stops=n,this.here=n[0].id,this.element.setAttribute(`aria-label`,`Спуск: от Земли к человеку`),this.element.setAttribute(`data-keepout`,``);let r=Th(`ol`,`cg-ds-rail`);for(let e of this.stops){let t=Th(`li`),n=Th(`button`,`cg-ds-stop`);n.type=`button`,n.append(Th(`i`,`cg-ds-dot`),Th(`span`,`cg-ds-name`,e.name)),n.addEventListener(`click`,()=>this.go(e.id)),t.append(n),r.append(t),this.marks.set(e.id,n)}let i=Th(`button`,`cg-ds-out`,`Главы и фильм`);i.type=`button`,i.addEventListener(`click`,()=>this.act.leave());let a=Th(`div`,`cg-ds-words`);a.setAttribute(`aria-live`,`polite`),a.append(this.big,this.small),this.element.append(r,a,this.hint,i),this.dusk.setAttribute(`aria-hidden`,`true`),e.append(this.dusk,this.element),addEventListener(`keydown`,this.keys),addEventListener(`pointermove`,this.edge,{passive:!0}),this.mark()}get stop(){return this.here}get last(){return this.stops[this.stops.length-1].id}step(e){let t=this.stops.findIndex(e=>e.id===this.here)+e,n=this.stops[t];n&&this.go(n.id)}go(e){this.busy&&e===this.here||(this.here=e,this.mark(),this.act.go(e))}at(e){this.here=e,this.mark()}say(e){this.big.textContent=e.big,this.small.replaceChildren(...e.small.map(e=>{let t=Th(`li`,``,e.text);return e.source&&(t.title=e.source,t.append(Th(`small`,`cg-ds-src`,e.source))),t}))}wait(e){this.busy=e,this.element.classList.toggle(`cg-ds-wait`,e)}edge=e=>{let t=e.clientY<120||e.clientY>innerHeight-120;document.documentElement.classList.toggle(`cg-spusk-edge`,t)};dispose(){removeEventListener(`keydown`,this.keys),removeEventListener(`pointermove`,this.edge),document.documentElement.classList.remove(`cg-spusk-edge`),this.dusk.remove(),this.element.remove()}mark(){let e=this.stops.findIndex(e=>e.id===this.here);this.stops.forEach((t,n)=>{let r=this.marks.get(t.id);r.classList.toggle(`cg-ds-on`,n===e),r.classList.toggle(`cg-ds-past`,n<e),r.setAttribute(`aria-current`,n===e?`step`:`false`)});let t=this.stops[e+1],n=this.stops[e-1];this.hint.textContent=[t?`ниже — ${t.name.toLowerCase()} (PgDn)`:``,n?`выше — ${n.name.toLowerCase()} (PgUp)`:``].filter(Boolean).join(` · `)}keys=e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;let t=e.target;t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))||(e.key===`PageDown`?(e.preventDefault(),this.step(1)):e.key===`PageUp`&&(e.preventDefault(),this.step(-1)))}},Dh={"lomonosov-lab-1752":{route:`lomonosov-lab-1752`,earth:[54,26,9800,0,0],country:{name:`Россия`,fly:[59.2,33.5,2300,22,0]},town:{name:`Петербург`,fly:[59.95,30.18,48,36,0],marks:[{name:`Петропавловская крепость`,lat:59.95,lng:30.3167,side:`right`,dy:-26},{name:`Адмиралтейство`,lat:59.9375,lng:30.3086,side:`right`,dy:22}]},quarter:{name:`Васильевский остров`,sight:{space:`yard`,x:-48,y:26,z:17,bearing:65,tilt:-12,lens:55}},last:`Лаборатория`,here:[`лаборатория`],year:1756,lab:{from:{x:2.6,y:3.6,z:1.2,yaw:.94,pitch:-.7},seconds:2.6,words:[{text:`Лаборатория Академии на Васильевском острове, 1756 год. В отчёте за этот год Ломоносов пишет, что нагревал металлы в запаянных сосудах: прибавляется ли вес от одного жара.`,source:`М. В. Ломоносов, Полное собрание сочинений, т. 10, с. 388, 392–393`}]}}},Oh=e=>[{id:`earth`,name:`Земля`,fly:e.earth},{id:`country`,name:e.country.name,fly:e.country.fly},{id:`town`,name:e.town.name,fly:e.town.fly},...e.quarter?[{id:`quarter`,name:e.quarter.name,fly:e.quarter.fly,sight:e.quarter.sight}]:[],{id:`scene`,name:e.last}];function kh(e,t){let n=e.provenance?.[0];if(!n)return;let r=(t.sources??[]).find(e=>e.id===n.sourceId);return r?[String(r.authorOrInstitution??``).split(`;`)[0].trim(),String(r.title??``).split(/[.:]/)[0].trim(),n.citationDetail].filter(Boolean).join(`, `):n.citationDetail||void 0}var Ah=e=>e.charAt(0).toUpperCase()+e.slice(1),jh=[`январь`,`февраль`,`март`,`апрель`,`май`,`июнь`,`июль`,`август`,`сентябрь`,`октябрь`,`ноябрь`,`декабрь`],Mh=[`января`,`февраля`,`марта`,`апреля`,`мая`,`июня`,`июля`,`августа`,`сентября`,`октября`,`ноября`,`декабря`];function Nh(e){let t=/^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(e);if(!t)return e;let n=Mh[Number(t[2])-1]??``;return t[3]?`${Number(t[3])} ${n} ${t[1]}`:`${jh[Number(t[2])-1]??``} ${t[1]}`}function Ph(e,t,n){let r=e=>({text:e.text,source:kh(e,n)}),i=e.town.name,a=e.year?String(e.year):n.date,o=(n.sametime??[]).filter(e=>!a||e.date.slice(0,a.length)<=a),s=t=>e.here.some(e=>t.place?.includes(e)),c=e=>e.place===i||!!e.place?.startsWith(i+`,`),l=o.filter(s),u=o.filter(e=>!s(e)&&c(e)),d=o.filter(e=>!s(e)&&!c(e)),f=e=>({...r(e.line),text:`${e.place}, ${Nh(e.date)}: ${e.line.text}`});switch(t){case`earth`:return{big:String(e.year??n.year),small:[{text:e.year?`${n.place}, ${e.year} год.`:`${Ah(n.dateLine??String(n.year))}. ${n.place}.`}]};case`country`:return{big:e.country.name,small:d.length?d.slice(0,2).map(f):[{text:e.year?`${e.year} год.`:`${Ah(n.dateLine??String(n.year))}.`}]};case`town`:return{big:i,small:u.slice(0,2).map(f)};case`quarter`:return{big:e.quarter?.name??i,small:n.fabric?.measure?[r(n.fabric.measure)]:[]};default:return e.lab?{big:e.last,small:[{text:`${n.person?.name??n.title}${n.person?.life?`, ${n.person.life}`:``}.`},...e.lab.words]}:{big:e.last,small:[{text:`${n.person?.name??n.title}${n.person?.life?`, ${n.person.life}`:``}.`},r(n.lede),...l.slice(0,1).map(f)]}}}var Fh=new Map;function Ih(e,t){let n=Fh.get(t);if(!n){let r=hp(`${e}field/pictures-${t}.json`).then(e=>e.ok?e.json():null).then(Lh).catch(()=>(Fh.get(t)===r&&Fh.delete(t),null));n=r,Fh.set(t,n)}return n}function Lh(e){if(!e||typeof e!=`object`)return null;let t=e,n=e=>{let t=e;return!!t&&typeof t.key==`string`&&typeof t.src==`string`&&/^https:\/\//.test(t.page??``)&&typeof t.lic==`string`&&t.lic.length>0&&!/^(?:[a-z]+:|\/\/)/i.test(t.src)&&(t.u===void 0||/^https:\/\//.test(t.u))},r=e=>{let t={};if(!e||typeof e!=`object`)return t;for(let[r,i]of Object.entries(e)){let e=Array.isArray(i)?i.filter(n):[];e.length&&(t[r]=e)}return t},i={chapters:r(t.chapters),beats:r(t.beats)};return Object.keys(i.chapters).length||Object.keys(i.beats).length?i:null}function Rh(e,t,n=[]){if(!e)return[];let r=new Set,i=[];for(let a of[...e.chapters[t]??[],...n.flatMap(t=>e.beats[t]??[])])r.has(a.key)||(r.add(a.key),i.push(a));return i}var zh=e=>(e.cap?.ru||e.title||e.cap?.en||``).replace(/\s*(?:…|\.\.\.)$/,``),Bh=/^(?:artist|painter|draughtsman|drawer|caricaturist|engraver|lithographer|etcher|printmaker|prentmaker|tekenaar|schilder|creator|cartographer|photographer|sculptor|medallist|author)$/i,Vh=/^(?:publisher|uitgever|printer|drukker|vendor|verkoper|opgedragen aan|opgedragen door|dedicated to|dedicated by)$/i;function Hh(e){let t=e.replace(/<[^>]*>/g,``).replace(/\s+/g,` `).trim(),n=``,r=/^([a-zà-ÿ ]+):\s*/i.exec(t);r&&(n=r[1].trim(),t=t.slice(r[0].length)),t=t.replace(/\s*\((?:vermeld op object|mentioned on object)\)/gi,``);let i=/\s*\(([A-Za-z ]+)\)\s*$/.exec(t);i&&(Bh.test(i[1].trim())||Vh.test(i[1].trim()))&&(n||=i[1].trim(),t=t.slice(0,i.index));let a=/[,.]?\s+(Artist|Author)\.?$|,\s*(creator|cartographer|photographer|engraver|publisher)$/i.exec(t);a&&(n||=a[1]||a[2],t=t.slice(0,a.index)),t=t.replace(/\s*,\s*(?:Parijs|Paris|London|Amsterdam|Turnhout|Harlingen|Engeland|Nederland|Russia)$/i,``),t=t.replace(/^(\S+) \(([^()]*\1[^()]*)\)$/,`$2`).replace(/^Francisco de Goya y Lucientes$/,`Francisco de Goya`),t=t.replace(/\s*\((?:[A-Z][a-z]+)\)\s*(?=,)/,``).replace(/\s+,/g,`,`),t=t.replace(/\s*\(b\. (\d{4})\)$/,`, b. $1`).replace(/^(.+), (Jr|Sr)\.$/,`$1 $2.`);let o=/^([^,()]+),\s*([^,()0-9]+?)(?:,\s*(Sir))?(?:\s*,\s*((?:active |act\.\s?c?\.?\s?|b\. )?\d{3,4}[^,]*))?$/.exec(t);if(o&&!/\d/.test(o[2])){let e=o[2].trim(),n=o[1].trim();t=`${o[3]?o[3]+` `:``}${e} ${n}${o[4]?`, `+o[4].trim():``}`}return t=t.replace(/(\d{4})\s*-\s*(\d{4}|after)/g,`$1–$2`).replace(/, active /,`, работал `).replace(/, b\. (\d{4})$/,`, р. $1`).replace(/ and /,` и `),t=t.replace(/\s*\((?:[A-Za-z]+,\s*)?(\d{4})[–-](\d{4})\)$/,`, $1–$2`).replace(/\s+\(I\)$/,``),{name:t.trim(),role:n.toLowerCase()}}var Uh=e=>{let t=(e.author??``).split(`;`).map(Hh).filter(e=>e.name&&!/^(?:anoniem|anonymous|onbekend|unknown|russian)$/i.test(e.name.split(`,`)[0])),n=t.find(e=>!Vh.test(e.role)),r=t.find(e=>/^(?:publisher|uitgever|printer|drukker)$/i.test(e.role));return[n?.name??(r?`изд. ${r.name}`:``),e.date||(e.year?String(e.year):``)].filter(Boolean).join(` · `)},Wh=e=>e.inst.ru||e.inst.en||``;function Gh(e,t){return t?`${e}@${t.start}${t.time?`T${t.time}`:``}`:null}function Kh(e,t){return t?e.findIndex(e=>e.beat===t):-1}var qh=6371;function Jh(e,t){let n=Math.PI/180,r=(t.lat-e.lat)*n,i=(t.lng-e.lng)*n,a=Math.sin(r/2)**2+Math.cos(e.lat*n)*Math.cos(t.lat*n)*Math.sin(i/2)**2;return 2*qh*Math.asin(Math.min(1,Math.sqrt(a)))}function Yh(e,t,n,r=25,i=5){if(!t||!Number.isFinite(n))return null;let a=null,o=1/0,s=1/0;for(let c of e){if(!c.at||c.engine!==`room`&&c.engine!==`field`)continue;let e=Math.abs(c.year-n);if(e>i)continue;let l=Jh(t,{lat:c.at[0],lng:c.at[1]});l>r||(l<o-.5||Math.abs(l-o)<=.5&&e<s)&&(a=c,o=l,s=e)}return a}function Xh(e){return e?`Войти: ${e.title}, ${e.year} — на земле 1:1`:`Документы этого дня`}var Zh=[{id:`war-1812`,title:`Отечественная война 1812 года`,years:`1789–1815`},{id:`revolution-1917`,title:`Путь к революции и Великая российская революция`,years:`1867–1924`}];function Qh(e,t){return Zh.filter(n=>n.id!==e&&t.includes(n.id))}function $h(e,t,n){let r=new URLSearchParams(n);e===t?r.delete(`era`):r.set(`era`,e);let i=r.toString();return i?`?${i}`:`?`}var eg=`.cg-g-inspect, .cg-person-card:not(.cg-sheet .cg-person-card)`,tg=`.cg-x:not(.cg-outside-x), .cg-g-x, .cg-pc-x, [data-close]`,ng=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r},rg=class{root;path;tabs;frame=ng(`section`,`cg-sheet cg-panel`);body=ng(`div`,`cg-sheet-body`);name=ng(`p`,`cg-sheet-name`);x=ng(`button`,`cg-sheet-x`,`×`);grip=ng(`div`,`cg-sheet-grip`);sheets=new Map;cur=null;moreList=ng(`nav`,`cg-more`);extras=()=>[];quiet=!1;narrow=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`);onLayout=()=>{};constructor(e,t,n){this.root=e,this.path=t,this.tabs=n,this.frame.id=`cg-sheet`,this.frame.setAttribute(`role`,`region`),this.frame.classList.add(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`true`),this.x.type=`button`,this.x.setAttribute(`aria-label`,`Закрыть лист (Esc)`),this.x.title=`Закрыть (Esc)`,this.x.addEventListener(`click`,()=>this.close()),this.grip.setAttribute(`aria-hidden`,`true`),this.grip.append(ng(`i`));let r=ng(`header`,`cg-sheet-head`);r.append(this.name,this.x),this.frame.append(this.grip,r,this.body),e.append(this.frame),this.tabs.setAttribute(`role`,`group`),this.tabs.setAttribute(`aria-label`,`Вкладки`),this.pull(),this.moreList.setAttribute(`aria-label`,`Ещё`),this.add({id:`more`,label:`Ещё`,order:95,panel:this.moreList,hint:`Остальные вкладки и переключатели`,shown:()=>this.narrow.matches&&this.moreItems().length>0,open:()=>this.drawMore()}),addEventListener(`keydown`,e=>{if(e.key!==`Escape`||e.metaKey||e.ctrlKey||e.altKey)return;let t=this.outsideShown();(t.length||this.cur)&&(e.preventDefault(),e.stopImmediatePropagation(),t.length?this.closeOutside(t[t.length-1]):this.close())},!0),new MutationObserver(e=>{for(let t of e){let e=t.target;if(t.type===`attributes`?e.matches?.(eg):!e.closest?.(`.cg-g-marks`)&&(e.closest?.(eg)||[...t.addedNodes,...t.removedNodes].some(e=>e instanceof Element&&(e.matches(eg)||!!e.querySelector(eg))))){this.outsideChanged();return}}}).observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:[`hidden`,`class`]}),addEventListener(`resize`,()=>this.layout()),this.narrow.addEventListener?.(`change`,()=>{this.refresh(),this.layout()})}get current(){return this.cur}get rect(){return this.cur?this.frame.getBoundingClientRect():null}get size(){let e=this.cur?this.frame:this.outsideShown()[0];return e?{w:e.offsetWidth,h:e.offsetHeight,side:!this.narrow.matches}:null}button(e){return this.sheets.get(e)?.tab??null}add(e){this.remove(e.id);let t=ng(`button`,`cg-dt${e.transient?` cg-dt-transient`:``}`);t.type=`button`,t.dataset.sheet=e.id,t.dataset.order=String(e.order??100),t.append(ng(`span`,`cg-dt-l`,e.label),ng(`span`,`cg-dt-s`,e.short??e.label)),e.hint&&(t.title=e.hint),t.setAttribute(`aria-controls`,`cg-sheet`),t.setAttribute(`aria-expanded`,`false`),t.addEventListener(`click`,()=>{this.cur===e.id?this.close():this.open(e.id)});let n=[...this.tabs.children].find(t=>Number(t.dataset.order??100)>(e.order??100));this.tabs.insertBefore(t,n??null),this.sheets.set(e.id,{s:e,tab:t}),this.refresh()}remove(e){let t=this.sheets.get(e);if(!t)return;this.cur===e&&this.close(),t.tab?.remove();let n=typeof t.s.panel==`function`?null:t.s.panel;n&&![...this.sheets.values()].some(e=>e!==t&&e.s.panel===n)&&n.remove(),this.sheets.delete(e)}open(e){let t=this.sheets.get(e);if(!t)return;if(this.cur===e){this.calm(()=>t.s.open?.());return}let n=this.panelOf(t.s);if(!n)return;let r=this.cur?this.sheets.get(this.cur):null;for(let e of this.outsideShown())this.closeOutside(e);this.calm(()=>{r&&this.panelOf(r.s)!==n&&r.s.close?.(),this.cur=e,this.show(n,t.s),t.s.open?.()}),this.after(),this.frame.contains(document.activeElement)||this.x.focus({preventScroll:!0})}close(){let e=this.cur;if(!e)return;let t=this.sheets.get(e),n=this.frame.contains(document.activeElement);this.cur=null,this.calm(()=>t?.s.close?.()),this.hide(),this.after(),n&&t?.tab&&!t.tab.hidden&&t.tab.focus({preventScroll:!0})}toggle(e){this.cur===e?this.close():this.open(e)}renew(e){let t=this.sheets.get(e),n=t?this.panelOf(t.s):null;t&&n&&this.cur===e&&(this.show(n,t.s),this.after())}mark(e){if(this.quiet)return;if(e===null){(this.cur?this.sheets.get(this.cur):null)?.s.room&&(this.cur=null,this.hide(),this.after());return}if(this.cur===e)return;let t=this.sheets.get(e),n=t?this.panelOf(t.s):null;if(!t||!n)return;let r=this.cur?this.sheets.get(this.cur):null;this.calm(()=>{r&&this.panelOf(r.s)!==n&&r.s.close?.()}),this.cur=e,this.show(n,t.s),this.after()}refresh(){for(let[e,{s:t,tab:n}]of this.sheets){if(e===`more`)continue;let r=t.transient?this.cur===e:t.shown?.()??!0;n&&(n.hidden=!r,n.dataset.more=t.more?.()?`1`:``),!r&&this.cur===e&&!t.transient&&this.close()}let e=this.sheets.get(`more`);if(e?.tab){let t=e.s.shown?.()??!1;e.tab.hidden=!t,!t&&this.cur===`more`&&this.close()}this.cur===`more`&&this.drawMore(),this.sync()}moreItems(){let e=[];for(let[t,{s:n}]of this.sheets)t!==`more`&&!n.transient&&(n.shown?.()??!0)&&n.more?.()&&e.push({label:n.title??n.label,run:()=>this.open(t),on:this.cur===t});for(let t of this.extras())e.push({label:t.label,run:()=>{this.close(),t.run()},on:!!t.pressed,...t.href?{href:t.href}:{}});return e}drawMore(){this.moreList.replaceChildren();for(let e of this.moreItems()){let t=e.href?ng(`a`,`cg-more-it`,e.label):ng(`button`,`cg-more-it`,e.label);t instanceof HTMLAnchorElement?t.href=e.href:(t.type=`button`,t.addEventListener(`click`,()=>e.run())),e.on&&t.setAttribute(`aria-pressed`,`true`),this.moreList.append(t)}}setPath(e,t){this.path.replaceChildren(),t&&(t.classList.add(`cg-keep`),this.path.append(t));let n=null;for(let t of e)if(t.pressed!==void 0){n||(n=ng(`span`,`cg-crumb-switch cg-keep`),n.setAttribute(`role`,`group`),n.setAttribute(`aria-label`,`Вид поля`),this.path.childElementCount&&this.path.append(ng(`i`,`cg-crumb-sep`,`›`)),this.path.append(n));let e=ng(`button`,`cg-crumb${t.wip?` cg-crumb-wip`:``}`,t.label);e.type=`button`,e.setAttribute(`aria-pressed`,String(t.pressed)),t.wip?(e.disabled=!0,e.title=t.wip,e.append(ng(`small`,``,` — в работе`))):t.go&&!t.pressed&&e.addEventListener(`click`,()=>t.go()),n.append(e)}else if(n=null,this.path.childElementCount&&this.path.append(ng(`i`,`cg-crumb-sep${t.keep?` cg-keep`:``}`,`›`)),t.go){let e=ng(`button`,`cg-crumb${t.keep?` cg-keep`:``}`,t.label);e.type=`button`,e.title=`Назад: ${t.label}`,e.addEventListener(`click`,()=>t.go()),this.path.append(e)}else this.path.append(ng(`span`,`cg-crumb cg-crumb-here${t.keep?` cg-keep`:``}`,t.label));this.path.hidden=!this.path.childElementCount}panelOf(e){return(typeof e.panel==`function`?e.panel():e.panel)??null}calm(e){let t=this.quiet;this.quiet=!0;try{e()}finally{this.quiet=t}}show(e,t){e.parentElement!==this.body&&this.body.append(e);for(let t of this.body.children)t.classList.toggle(`cg-sheet-on`,t===e);this.frame.classList.toggle(`cg-sheet-room`,!!t.room),this.frame.classList.remove(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`false`),this.frame.setAttribute(`aria-label`,t.title??t.label),this.name.textContent=t.title??t.label,t.room||(this.body.scrollTop=0)}hide(){this.frame.classList.add(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`true`),this.frame.style.removeProperty(`transform`)}after(){this.refresh(),this.layout()}sync(){let e=!!this.cur&&this.cur!==`more`&&!!this.sheets.get(this.cur)?.s.more?.();for(let[t,{tab:n}]of this.sheets){if(!n)continue;let r=this.cur===t||t===`more`&&e&&this.narrow.matches;n.setAttribute(`aria-expanded`,String(this.cur===t)),n.classList.toggle(`cg-dt-on`,r)}}layout(){let e=this.root,t=this.cur?this.frame:this.outsideShown()[0],n=this.narrow.matches;e.classList.toggle(`cg-open-panel`,!!t&&!n),e.classList.toggle(`cg-open-sheet`,!!t&&n),t?(e.style.setProperty(`--panel`,n?`0px`:`${t.offsetWidth}px`),e.style.setProperty(`--sheet-h`,n?`${t.offsetHeight}px`:`0px`),this.onLayout()):(e.style.removeProperty(`--panel`),e.style.removeProperty(`--sheet-h`),this.onLayout())}outsideShown(){return[...this.root.querySelectorAll(eg)].filter(e=>!e.hidden&&!e.closest(`[hidden]`)&&getComputedStyle(e).display!==`none`)}outsideChanged(){let e=this.outsideShown();for(let t of e){if(t.querySelector(`.cg-sheet-x, ${tg}`))continue;let e=ng(`button`,`cg-sheet-x cg-outside-x`,`×`);e.type=`button`,e.setAttribute(`aria-label`,`Закрыть (Esc)`),e.title=`Закрыть (Esc)`,e.addEventListener(`click`,()=>this.closeOutside(t)),t.prepend(e)}e.length&&this.cur&&this.close(),this.layout()}closeOutside(e){let t=e.querySelector(tg);t&&t.click(),this.outsideShown().includes(e)&&(e.hidden=!0),e.dispatchEvent(new CustomEvent(`cg-close`,{bubbles:!0})),this.layout()}pull(){let e=null,t=0;this.grip.addEventListener(`pointerdown`,n=>{this.narrow.matches&&this.cur&&(e={y:n.clientY,t:n.timeStamp,id:n.pointerId},t=0,this.grip.setPointerCapture(n.pointerId),this.frame.classList.add(`cg-sheet-drag`))}),this.grip.addEventListener(`pointermove`,n=>{e&&n.pointerId===e.id&&(t=Math.max(0,n.clientY-e.y),this.frame.style.transform=`translateY(${t}px)`)});let n=n=>{if(!e||n.pointerId!==e.id)return;let r=t/Math.max(1,n.timeStamp-e.t)>.6,i=this.frame.getBoundingClientRect().height;e=null,this.frame.classList.remove(`cg-sheet-drag`),t>i*.25||r&&t>24?this.close():this.frame.style.removeProperty(`transform`)};this.grip.addEventListener(`pointerup`,n),this.grip.addEventListener(`pointercancel`,n)}},ig=(e,t,n,r)=>{let i=e%10,a=e%100;return i===1&&a!==11?t:i>=2&&i<=4&&(a<12||a>14)?n:r},ag=class{host;ix;grounds;element=document.createElement(`aside`);kick=document.createElement(`p`);go=document.createElement(`button`);label=document.createElement(`span`);how=document.createElement(`p`);mode=``;battle=``;top=-1;constructor(e,t,n,r){this.host=e,this.ix=t,this.grounds=n;let i=this.element;i.className=`cg-entry`,i.setAttribute(`aria-label`,`Фильм`),this.kick.className=`cg-entry-kick`,this.go.type=`button`,this.go.className=`cg-entry-go`;let a=document.createElement(`i`);a.setAttribute(`aria-hidden`,`true`),this.go.append(a,this.label),this.how.className=`cg-entry-how`,this.go.addEventListener(`click`,()=>{this.mode===`watch`?r.watch():this.mode===`ground`&&r.ground(this.battle)}),i.append(this.kick,this.go,this.how),i.hidden=!0,e.append(i),addEventListener(`resize`,()=>{this.top=-1})}update(e,t){let n=this.ix,r=n.chapters[e.chapterIndex],i=n.beats[1]?.t??.05,a=[...n.fields.values()].find(e=>e.chapterId===r.id&&this.grounds.has(e.id)),o=!t&&(e.t<i||e.t>=.999)?`watch`:a?`ground`:``;if(o!==this.mode||a&&a.id!==this.battle){if(this.mode=o,this.battle=a?.id??``,o===`watch`){let t=n.chapters.length,r=Math.max(1,Math.round(n.seconds/60));this.kick.textContent=`Фильм · ${t} ${ig(t,`глава`,`главы`,`глав`)} · ${r} мин`,this.label.textContent=e.t>=.999?`Смотреть фильм сначала`:`Смотреть фильм`,this.how.textContent=`Пробел — пауза, колесо — от сцены к сцене`,this.go.title=`Главы войны одна за другой: карта, люди, слова очевидцев`}else if(o===`ground`&&a){let e=a.phases;this.kick.textContent=`${a.name}\u00a0· ${e}\u00a0${ig(e,`фаза`,`фазы`,`фаз`)}\u00a0по\u00a0источникам`,this.label.textContent=`На землю 1:1 — фильм боя`,this.how.textContent=`Общий план, глазами частей, за колонной, со ставки`,this.go.title=`Рельеф поля в натуральную величину; бой идёт по часам источников`}this.element.hidden=!o,this.top=-1}o&&this.top<0&&this.place()}place(){let e=this.host.querySelector(`.cg-title`);if(!e)return;let t=e.getBoundingClientRect(),n=this.host.getBoundingClientRect();t.height&&(this.top=Math.round(t.bottom-n.top),this.element.style.top=`calc(${this.top}px + 1.6rem)`)}},og=/(дн[яеь]|день|дат[ауы])[^;]*\sне\s+(назван|называ|указ|совпа)|день и час не назван|по второму прочтению|в прочтениях не совпал/,sg=/час\S*\s+не\s+(назван|указан)|^\s*(весь\s+)?день(?![а-яё])|день склонялся|^\s*(утро|вечер|ночь)(?![а-яё])/;function cg(e){let t=(e.timeLabel??``).toLowerCase().trim();return t?og.test(t)?`month`:sg.test(t)&&!/\d{1,2}[:.]\d{2}|\d{1,2}\s*час/.test(t)?`day`:`hour`:`hour`}function lg(e,t){let n=(e.timeLabel??``).split(/[;,(]/)[0].trim();return/\d{4}\s*г\./.test(n)?n:t}var ug=e=>{let t=(e%1440+1440)%1440;return`${String(Math.floor(t/60)).padStart(2,`0`)}:${String(Math.round(t%60)).padStart(2,`0`)}`},dg=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r};function fg(e,t,n,r){return r!==`hour`||Math.floor(n/1440)!==0||Math.floor(e/1440)!==Math.floor(t/1440)}var pg=class{dual;act;element=dg(`section`,`cg-fb`);strip=dg(`section`,`cg-ts`);slot=dg(`div`,`cg-ts-slot`);seconds=dg(`small`,`cg-ts-sec`);title=dg(`h2`);date=dg(`p`);phase=dg(`p`,`cg-fb-phase`);list=dg(`ol`,`cg-fb-list`);play=dg(`button`,`cg-play cg-ts-play`);time=dg(`button`,`cg-ts-time`);day=dg(`span`,`cg-ts-day`);hhmm=dg(`b`);range=dg(`input`,`cg-fb-range`);ticks=dg(`div`,`cg-fb-ticks`);battle=null;stamps=[];timer=0;live=null;value=0;constructor(e,t,n,r){this.dual=t,this.act=r;let i=this.strip;i.hidden=!0,i.setAttribute(`role`,`group`),i.setAttribute(`aria-label`,`Время сражения`),this.play.type=`button`,this.play.setAttribute(`aria-label`,`Пустить часы сражения (пробел)`),this.play.title=`Пуск и пауза (пробел)`,this.play.append(dg(`i`)),this.play.addEventListener(`click`,()=>{this.toggle(),this.act.touched()});let a=e=>{let t=dg(`button`,`cg-ts-step`,e>0?`›`:`‹`);return t.type=`button`,t.setAttribute(`aria-label`,e>0?`Следующая фаза (PageDown)`:`Предыдущая фаза (PageUp)`),t.title=t.getAttribute(`aria-label`),t.addEventListener(`click`,()=>{this.step(e),this.act.touched()}),t};this.time.type=`button`,this.time.title=`Ход сражения: все фазы по часам`,this.time.append(this.day,this.hhmm,this.seconds),this.time.addEventListener(`click`,()=>{this.act.phases?.(),this.act.touched()}),this.range.type=`range`,this.range.step=`5`,this.range.setAttribute(`aria-label`,`Час сражения`),this.range.addEventListener(`input`,()=>{this.stop(),this.setMinutes(Number(this.range.value)),this.act.touched()});let o=dg(`div`,`cg-fb-track cg-ts-track`);o.append(this.range,this.ticks),this.ticks.className=`cg-fb-ticks`,i.append(this.play,a(-1),this.time,a(1),o,this.slot),e.append(i);let s=this.element;s.hidden=!0,s.setAttribute(`aria-label`,`Часы сражения`);let c=dg(`header`);c.append(dg(`p`,`cg-fb-kick`,`Поле боя · схема по описаниям источников`),this.title,this.date);let l=dg(`div`,`cg-fb-key`);for(let e of n){let t=dg(`span`),n=dg(`i`);n.style.background=e.colour,t.append(n,e.name),l.append(t)}let u=(e,t,n=!1)=>{let r=dg(`span`);r.innerHTML=`<svg viewBox="0 0 22 13" aria-hidden="true"><rect x=".5" y=".5" width="21" height="12" fill="none" stroke="currentColor"/>${e?`<path d="${e}" stroke="currentColor" fill="none"/>`:``}${n?`<circle cx="11" cy="6.5" r="2.4" fill="currentColor"/>`:``}</svg>`,r.append(t),l.append(r)};u(`M.5 .5L21.5 12.5M21.5 .5L.5 12.5`,`пехота`),u(`M.5 12.5L21.5 .5`,`конница`),u(``,`артиллерия`,!0);let d=dg(`p`,`cg-fb-note`,`Схема по описаниям источников, а не съёмка местности: места частей и укреплений приблизительны. Пунктир — путь части, стрелка — её следующее движение.`),f=dg(`button`,`cg-link`,`Части, ставки, потери`);f.type=`button`,f.addEventListener(`click`,()=>{this.battle&&this.act.details(this.battle.id)});let p=dg(`div`,`cg-fb-links`);p.append(f);let m=dg(`h3`,`cg-fb-h`,`Ход сражения по часам`);s.append(c,this.phase,m,this.list,l,d,p)}get active(){return!this.strip.hidden}get phaseMinutes(){return this.stamps.map(e=>e.m)}phaseAt(e){let t=null;for(let n of this.stamps)n.m<=e&&(t=n);return t}toggle(){this.live?this.live.toggle():this.timer?this.stop():this.start()}setLive(e){this.stop(),this.live=e,this.seconds.textContent=``,this.strip.classList.toggle(`cg-ts-live`,!!e)}showPlaying(e){this.play.classList.toggle(`cg-playing`,e),this.play.setAttribute(`aria-label`,e?`Пауза (пробел)`:`Пустить часы сражения (пробел)`)}reveal(){let e=this.list.querySelector(`.cg-fb-now`),t=this.element.closest(`.cg-sheet-body`);e&&t&&(t.scrollTop=Math.max(0,e.offsetTop-t.offsetTop-t.clientHeight/2+e.offsetHeight/2))}step(e){let t=this.value,n=this.phaseMinutes,r=e>0?n.find(e=>e>t):[...n].reverse().find(e=>e<t);r!==void 0&&(this.stop(),this.setMinutes(r))}show(e,t){this.battle=e;let n=d(e.date.start),r=(e,t)=>(t?d(t)-n:0)*1440+Number(e.slice(0,2))*60+Number(e.slice(3,5)),i=e.phases.map(e=>r(e.time,e.date)),a=e.units.flatMap(e=>e.positions.map(e=>r(e.time,e.date))),o=[...i,...a],s=Math.min(...o),c=Math.max(...o);if(a.length){let e=Math.min(...a);s=Math.min(e,...i.filter(t=>t>=e-720))}this.range.min=String(s),this.range.max=String(c);let l=[`январь`,`февраль`,`март`,`апрель`,`май`,`июнь`,`июль`,`август`,`сентябрь`,`октябрь`,`ноябрь`,`декабрь`];this.stamps=e.phases.map(e=>{let t=r(e.time,e.date),i=Math.max(s,t),a=f(n+Math.floor(t/1440));return{m:i,real:t,label:e.timeLabel??e.time,title:e.title,text:e.text,day:Math.floor(t/1440),known:cg(e),month:lg(e,`${l[Number(a.slice(5,7))-1]} ${a.slice(0,4)} г.`)}}).sort((e,t)=>e.real-t.real),this.title.textContent=e.name,this.date.textContent=y(e.date.start,e.date.end,` г.`,this.dual),this.ticks.replaceChildren(),this.list.replaceChildren();let u=new Set(this.stamps.map(e=>e.day)),p=null;for(let e of this.stamps){let t=dg(`button`,`cg-fb-tick`);t.type=`button`,t.style.left=`${((e.m-s)/Math.max(1,c-s)*100).toFixed(2)}%`,t.title=`${e.label} — ${e.title}`,t.setAttribute(`aria-label`,t.title),t.addEventListener(`click`,()=>{this.stop(),this.setMinutes(e.m),this.act.touched()}),this.ticks.append(t),u.size>1&&e.day!==p&&(p=e.day,this.list.append(dg(`li`,`cg-fb-day`,y(f(n+e.day),void 0,` г.`,this.dual))));let r=dg(`li`),i=dg(`button`,`cg-fb-stop`);i.type=`button`,i.append(dg(`span`,`cg-fb-at`,e.label),dg(`span`,`cg-fb-what`,e.title)),i.addEventListener(`click`,()=>{this.stop(),this.setMinutes(e.m),this.act.touched()}),r.append(i),this.list.append(r)}this.element.hidden=!1,this.strip.hidden=!1;let m=t??this.stamps.find(e=>e.m>=0)?.m??this.stamps[0]?.m??s;return this.setMinutes(m),m}hide(){this.stop(),this.element.hidden=!0,this.strip.hidden=!0,this.battle=null}setMinutes(e){let t=Number(this.range.min),n=Number(this.range.max);this.value=Math.min(n,Math.max(t,e)),this.range.value=String(this.value);let r=this.battle,i=null;for(let e of this.stamps)e.m<=this.value&&(i=e);let a=i?.known??`hour`,o=r?f(d(r.date.start)+Math.floor(this.value/1440)):null,s=fg(t,n,this.value,a);if(this.day.textContent=a===`month`?i.month:s&&o?y(o,void 0,``,this.dual):``,this.day.hidden=!s,this.hhmm.textContent=a===`hour`?ug(this.value):``,this.hhmm.hidden=a!==`hour`,this.time.classList.toggle(`cg-ts-noclock`,a!==`hour`),this.phase.replaceChildren(),i){let e=dg(`b`,``,`${i.label} · ${i.title}. `);this.phase.append(e,document.createTextNode(i.text))}this.time.setAttribute(`aria-label`,`${[s?this.day.textContent:``,a===`hour`?ug(this.value):``].filter(Boolean).join(`, `)}${i?` — ${i.title}`:``}. Все фазы по часам`);for(let[e,t]of[...this.ticks.children].entries())t.classList.toggle(`cg-fb-tick-on`,this.stamps[e]===i);let c=0;for(let e of this.list.children){if(e.classList.contains(`cg-fb-day`))continue;let t=this.stamps[c++]===i;e.classList.toggle(`cg-fb-now`,t),t?e.setAttribute(`aria-current`,`step`):e.removeAttribute(`aria-current`)}this.act.minutes(this.value)}start(){this.play.classList.add(`cg-playing`),Number(this.range.value)>=Number(this.range.max)&&this.setMinutes(Number(this.range.min)),this.timer=window.setInterval(()=>{let e=this.value+5;e>Number(this.range.max)?this.stop():this.setMinutes(e)},180)}stop(){this.timer&&=(clearInterval(this.timer),0),this.live||this.play.classList.remove(`cg-playing`)}},mg=`\xA0`,hg=` `,gg=e=>String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g,hg);function _g(e,t){let n=e=>Math.abs(e).toFixed(2).replace(`.`,`,`);return`${n(e)}°${mg}${e>=0?`с.`:`ю.`}${mg}ш. ${n(t)}°${mg}${t>=0?`в.`:`з.`}${mg}д.`}var vg=[``,`I`,`II`,`III`,`IV`,`V`,`VI`,`VII`,`VIII`,`IX`,`X`,`XI`,`XII`,`XIII`,`XIV`,`XV`,`XVI`,`XVII`,`XVIII`,`XIX`,`XX`],yg=e=>vg[e]??String(e),bg=e=>e.replace(/ ([—–])/g,`${mg}$1`).replace(/(?<=^|[\s(«„"])([вВкКсСуУоОиИаАяЯ]) /g,`$1${mg}`).replace(/(?<=(?:^|[\s(«„"])[А-ЯЁA-Z]\.) (?=[А-ЯЁA-Z])/g,mg).replace(/(?<=(?:^|[\s(«„"])до) (?=н\.)/g,mg).replace(/(?<=(?:^|[\s(«„"\u00a0])н\.) (?=э\.)/g,mg).replace(/(?<=\d) (?=(?:гг?|см|мм|м|км|кг|т|л)\.?(?![А-Яа-яЁё]))/g,mg).replace(/(?<=(?:^|[\s(«„"\u00a0–—-])[IVXL]+) (?=вв?\.)/g,mg).replace(/([№§]) (?=\d)/g,`$1${mg}`),xg=[`home`,`people`,`forces`,`weapons`,`uniforms`,`docs`,`battles`,`chronicle`,`sources`,`textbook`,`articles`,`archive`,`lessons`,`epoch`];function Sg(e){switch(e.kind){case`day`:return`v`;case`exam`:return`x`;case`doc`:return`n-${e.id}`;case`person`:return`p-${e.id}`;case`unit`:return`u-${e.id}`;case`weapon`:return`w-${e.id}${e.with?`--${e.with}`:``}`;case`uniform`:return`f-${e.id}${e.with?`--${e.with}`:``}`;case`battle`:return`b-${e.id}`;case`event`:return`e-${e.id}`;case`index`:return`i-${e.what}`}}function Cg(e){let t=e.replace(/^#/,``);if(t===`v`)return{kind:`day`};if(t===`x`)return{kind:`exam`};let n=/^([nupwfbei])-(.+)$/.exec(t);if(!n)return null;let r=n[2];try{r=decodeURIComponent(r)}catch{return null}let i=e=>{let[t,n]=r.split(`--`);return n?{kind:e,id:t,with:n}:{kind:e,id:r}};switch(n[1]){case`n`:return{kind:`doc`,id:r};case`p`:return{kind:`person`,id:r};case`u`:return{kind:`unit`,id:r};case`w`:return i(`weapon`);case`f`:return i(`uniform`);case`b`:return{kind:`battle`,id:r};case`e`:return{kind:`event`,id:r};case`i`:return xg.includes(r)?{kind:`index`,what:r}:{kind:`index`,what:`home`}}return null}function wg(e,t){let n=new Map;for(let r of e.gridOf(t))n.set(r.regionId,(n.get(r.regionId)??0)+1);let r=[];for(let i of e.regions){let a=n.get(i.id),o=e.regionPlace(i.id,t);a&&o&&r.push({id:i.id,name:i.name,count:a,lat:o.coord.lat,lng:o.coord.lng})}return r}var Tg=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r},Eg=class{act;element=Tg(`aside`,`cg-st`);list=Tg(`ul`,`cg-st-list`);all=Tg(`button`,`cg-st-all`,`Весь день`);tale=Tg(`button`,`cg-st-story`);key=``;lines=[];constructor(e,t){this.act=t;let n=this.element;n.classList.add(`cg-st-${e}`),n.setAttribute(`aria-label`,`В это же время`),n.hidden=!0;let r=Tg(`p`,`cg-st-kick`);r.append(Tg(`span`,``,`В это же время`),this.all),this.all.type=`button`,this.all.hidden=!0,this.all.title=`Что ещё происходило в этот день: документы, свидетели, отклики со всех мест`,this.all.addEventListener(`click`,e=>{e.stopPropagation(),this.act.all()}),this.tale.type=`button`,this.tale.hidden=!0,this.tale.addEventListener(`click`,e=>{e.stopPropagation(),this.act.story?.()}),n.append(r,this.tale,this.list);for(let e of[`pointerdown`,`wheel`,`dblclick`])n.addEventListener(e,e=>e.stopPropagation())}set(e,t){if(t!==this.key){this.key=t,this.lines=e,this.list.replaceChildren();for(let t of e){let e=Tg(`li`),n=Tg(`button`,`cg-st-line`);if(n.type=`button`,t.person?.figure){let e=Tg(`span`,`cg-st-medal`);e.innerHTML=Gp(t.person,`st-${t.person.id}`),n.append(e)}let r=Tg(`span`,`cg-st-words`);r.append(Tg(`b`,``,t.place)),t.when&&r.append(Tg(`i`,`cg-st-when`,t.when)),r.append(Tg(`span`,``,t.text)),n.append(r),n.title=`${t.place}${t.when?`, ${t.when}`:``}: ${t.text}`,n.addEventListener(`click`,e=>{e.stopPropagation(),this.act.go(t)}),e.append(n),this.list.append(e)}this.element.hidden=!e.length&&this.tale.hidden,this.element.classList.remove(`cg-st-on`),this.element.offsetWidth,this.element.classList.add(`cg-st-on`)}}story(e){this.tale.hidden=!e,e&&(this.tale.replaceChildren(Tg(`b`,``,`Рассказ дня · ${e.count} картин ▸`),Tg(`span`,``,e.lede)),this.tale.title=`Пройти этот день по глобусу, от картины к картине`,this.element.hidden=!1)}paused(e){this.all.hidden=!e||!this.lines.length}get shown(){return!this.element.hidden&&this.lines.length>0}clear(){this.key=``,this.lines=[],this.list.replaceChildren(),this.element.hidden=!0,this.all.hidden=!0}},Dg=.16,Og=(e,t)=>{let n=e.beats[t].t,r=e.beats[t+1]?.t??1;return r-(r-n)*e.beats[t].travel};function kg(e,t){let n=e.beats.length;if(n<2)return e.beats[0]?.t??0;let r=A(t,0,n-1),i=Math.min(n-2,Math.floor(r)),a=r-i,o=e.beats[i].t,s=e.beats[i+1].t,c=Og(e,i);return a<.16?j(o,c,a/Dg):j(c,s,(a-Dg)/.84)}function Ag(e,t){let n=e.beats.length;if(n<2)return 0;let r=0;for(;r<n-2&&e.beats[r+1].t<=t;)r++;let i=e.beats[r].t,a=e.beats[r+1].t,o=Og(e,r);return t>=a?r+1:t<o?r+Dg*A((t-i)/(o-i)):r+Dg+.84*A((t-o)/(a-o))}function jg(e,t,n){let r=e.beats.length,i=Math.floor(A(t,0,r-1)),a=t-i;return A((n>0?a>.2:n<0?a>.8:a>=.5)?i+1:i,0,r-1)}var Mg=360,Ng=240,Pg=class{ix;clock;act;u=0;live=!1;direction=0;timer=0;constructor(e,t,n,r){this.ix=t,this.clock=n,this.act=r,e.addEventListener(`wheel`,e=>{if(e.target?.closest(`.cg-panel,.cg-top,.cg-ts,.cg-g-inspect,.cg-person-card,.cg-spotcard`))return;if(e.preventDefault(),e.ctrlKey||r.field?.()){let t=e.deltaMode===1?32:e.deltaMode===2?innerHeight:1;r.zoom(e.deltaY*t,e.clientX,e.clientY);return}let t=e.deltaMode===1?e.deltaY*32:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;this.push(t/Mg)},{passive:!1})}drag(e){this.push(-e/(innerHeight*.55))}dragEnd(e){if(this.live){if(Math.abs(e)>.45&&(this.direction=e<0?1:-1),Math.abs(e)>.45){let e=Math.floor(this.u);this.u=this.direction>0?Math.max(this.u,e+.21):Math.min(this.u,e+.79)}this.rest()}}push(e){e&&(this.live||=(this.u=Ag(this.ix,this.clock.t),!0),this.direction=Math.sign(e),this.u=A(this.u+A(e,-.6,.6),0,this.ix.beats.length-1),this.act.release(),this.act.touched(),this.clock.scrubTo(kg(this.ix,this.u)),clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.rest(),Ng))}rest(){clearTimeout(this.timer),this.live&&(this.live=!1,this.clock.glideTo(this.ix.beats[jg(this.ix,this.u,this.direction)].t),this.act.touched())}},Fg=`ChronoGlobe`,Ig=`(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)`,Lg=`\\d{1,2}(?:–\\d{1,2})?`,Rg=RegExp(`^((?:${Lg} )?(?:${Ig} )?(?:\\(${Lg}(?: ${Ig})?\\) )?(?:${Ig} )?\\d{4} года?)(?:, ([^.«»]{2,60}?))?\\. (?=[А-ЯЁ«])`);function zg(e){let t=Rg.exec(e);if(!t)return{stamp:``,text:e};let n=t[1],r=t[2]?.trim();return{stamp:r?`${r[0].toUpperCase()}${r.slice(1)} · ${n}`:n,text:e.slice(t[0].length)}}var $=(e,t,n)=>{let r=document.createElement(e);return r.className=t,n!==void 0&&(r.textContent=n),r},Bg=class{ix;canvas=$(`canvas`,`cg-gl`);labels=$(`div`,`cg-labels`);timeline=$(`footer`,`cg-tl`);top=$(`nav`,`cg-top`);path=$(`div`,`cg-path`);tabs=$(`div`,`cg-dtabs`);tools=$(`div`,`cg-tools`);home;lessonButton=$(`button`,`cg-tool cg-link-lesson`,`Проектор`);lessonExit=$(`button`,`cg-lesson-exit`,`Проектор · H — выйти`);onSources=()=>{};onSceneArt=()=>{};art=$(`button`,`cg-depth-btn cg-depth-art`);onQuote=()=>{};extraKeep=()=>[];root;title=$(`header`,`cg-title`);kick=$(`div`,`cg-kick`);h1=$(`h1`,`cg-h1`);sub=$(`p`,`cg-sub`);film=$(`section`,`cg-film`);cap=$(`p`,`cg-cap`);air=$(`p`,`cg-air`);what=$(`dd`,``);whereName=$(`span`,`cg-where-name`);whereAt=$(`em`,``);when=$(`span`,``);hour=$(`em`,``);army=$(`dd`,``);armyCell=$(`div`,`cg-cell cg-army`);loader=$(`div`,`cg-load`);bar=$(`i`,``);loadNote=$(`p`,``,`Загрузка рельефа`);waitLine=$(`p`,`cg-wait`);hint=$(`p`,`cg-hint`);quote=$(`button`,`cg-quote`);quoteText=$(`span`,`cg-quote-text`);quoteBy=$(`span`,`cg-quote-by`);words=[];shownWords=-1;quoteNode=null;shownKey=-1;shownChapter=-1;narrow=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`);cache=new Map;rects=[];rectsStale=!0;constructor(e,t){this.ix=t,this.root=$(`div`,`cg`),this.canvas.setAttribute(`aria-label`,`Глобус: ход кампании на карте`),this.title.append(this.kick,this.h1,this.sub);let n=this.top;if(n.setAttribute(`aria-label`,`Главное окно`),/\/chrono\/(?:index\.html)?$/.test(location.pathname)){let e=$(`a`,`cg-crumb cg-home`,`Subhasta`);e.href=`../`,e.title=`Терминал и атлас Subhasta`,this.home=e}else this.home=null;this.tools.append(this.lessonButton),n.append(this.path,this.tabs,this.tools),this.lessonButton.type=`button`,this.lessonButton.title=`Проектор: крупно и без вкладок — только картина, время и одна строка (клавиша H)`,this.lessonButton.setAttribute(`aria-pressed`,`false`),this.lessonExit.type=`button`,this.quote.type=`button`,this.quote.hidden=!0,this.quote.append(this.quoteText,this.quoteBy),this.quote.addEventListener(`click`,()=>{this.quoteNode&&this.onQuote(this.quoteNode.id)});let r=$(`dl`,`cg-triad`),i=(e,t,n=`cg-cell`)=>{let r=$(`div`,n);return r.append($(`dt`,``,e),t),r},a=$(`dd`,``);a.append(this.whereName,this.whereAt);let o=$(`dd`,``);o.append(this.when,this.hour),this.armyCell.append($(`dt`,``),this.army),r.append(i(`Что`,this.what),i(`Где`,a),i(`Когда`,o),this.armyCell);let s=$(`div`,`cg-depth`),c=$(`button`,`cg-depth-btn`,`Подробнее`),l=$(`button`,`cg-depth-btn`,`Источники`);c.type=`button`,l.type=`button`,c.setAttribute(`aria-expanded`,`false`),c.addEventListener(`click`,()=>{let e=this.root.classList.toggle(`cg-brief`);c.textContent=e?`Подробнее`:`Кратко`,c.setAttribute(`aria-expanded`,String(!e)),this.rectsStale=!0,this.touched()}),l.addEventListener(`click`,()=>this.onSources()),this.art.type=`button`,this.art.hidden=!0,this.art.addEventListener(`click`,e=>{e.stopPropagation(),this.onSceneArt(),this.touched()}),s.append(c,l,this.art),this.root.classList.add(`cg-brief`),this.film.append(this.cap,s,this.air,r);let u=$(`div`,`cg-load-in`),d=$(`div`,`cg-load-bar`);d.append(this.bar),u.append($(`div`,`cg-kick`,Fg),$(`div`,`cg-load-name`,t.pkg.title),d,this.loadNote),this.loader.append(u),setTimeout(()=>this.touched(),15e3),this.hint.textContent=matchMedia(`(pointer: coarse)`).matches?`Вбок — облёт · вверх — по фильму`:`Тяните глобус — облёт · колесо — по фильму · пробел — пуск`,this.waitLine.hidden=!0,this.waitLine.setAttribute(`role`,`status`),this.root.append(this.canvas,$(`div`,`cg-grade`),$(`div`,`cg-grain`),this.labels,this.title,n,this.quote,this.film,this.hint,this.timeline,this.lessonExit,this.waitLine,this.loader),e.append(this.root),addEventListener(`resize`,()=>{this.rectsStale=!0})}get element(){return this.root}stale(){this.rectsStale=!0}progress(e){this.bar.style.transform=`scaleX(${Math.min(1,Math.max(.04,e)).toFixed(3)})`}ready(){this.root.classList.add(`cg-ready`),setTimeout(()=>this.loader.remove(),900),this.rectsStale=!0}fail(e,t=!1){let n=this.loadNote,r=this.loader;if((!this.loader.isConnected||this.root.classList.contains(`cg-ready`))&&(r=document.querySelector(`.cg-fatal`)??$(`div`,`cg-load cg-fatal`),n=r.querySelector(`p`)??r.appendChild($(`p`,``)),r.isConnected||document.body.append(r)),r.classList.add(`cg-failed`),n.textContent=e,t&&!r.querySelector(`.cg-reload`)){let e=$(`button`,`cg-reload`,`Обновить страницу`);e.type=`button`,e.addEventListener(`click`,()=>location.reload()),n.after(e)}}recovered(){this.loader.classList.remove(`cg-failed`),this.loadNote.textContent=`Загрузка рельефа`,document.querySelector(`.cg-fatal`)?.remove()}wait(e){this.waitLine.textContent=e??``,this.waitLine.hidden=!e}sceneArt(e){let t=e?e.thumb:``;if(this.art.dataset.key===t)return;if(this.art.dataset.key=t,this.art.hidden=!e,!e){this.art.replaceChildren();return}let n=document.createElement(`img`);n.src=e.thumb,n.alt=``,n.decoding=`async`,n.loading=`lazy`,this.art.replaceChildren(n,document.createTextNode(`Картина к сцене`)),this.art.title=`${e.title} — открыть крупно`,this.art.setAttribute(`aria-label`,`Картина к сцене: ${e.title}`),this.rectsStale=!0}touched(){this.hint.classList.add(`cg-off`)}caption(e){if(this.cache.get(this.cap)===e)return;this.cache.set(this.cap,e);let{stamp:t,text:n}=zg(e);if(!t){this.cap.textContent=bg(e);return}let r=$(`span`,`cg-stamp`,bg(t));this.cap.replaceChildren(r,document.createTextNode(bg(n)))}set(e,t){this.cache.get(e)!==t&&(this.cache.set(e,t),e.textContent=bg(t))}update(e){let t=e.key,n=t.chapter;if(e.chapterIndex!==this.shownChapter){this.shownChapter=e.chapterIndex,this.set(this.kick,`Глава ${yg(n.order)} из ${yg(this.ix.chapters.length)} · ${n.subtitle}`),this.set(this.h1,n.title),this.h1.style.setProperty(`--h1-len`,String(Math.max(...n.title.split(/\s+/).map(e=>e.length)))),this.set(this.sub,n.dateDisplay);let t=n.sensorySummary.weather;if(this.air.replaceChildren(),t){let e=document.createElement(`b`);e.textContent=`Погода`,this.air.append(e,t)}this.rectsStale=!0}t.index!==this.shownKey&&(this.shownKey=t.index,this.air.hidden=!n.sensorySummary.weather||e.where.name!==n.place.name,this.caption(e.caption??``),this.set(this.what,e.what),this.set(this.whereName,e.where.modernName?`${e.where.name} · ныне ${e.where.modernName}`:e.where.name),this.setQuote(e.quote),this.rectsStale=!0),this.revealQuote(e);let r=e=>(e*e*(3-2*e)).toFixed(3);this.title.style.opacity=r(e.chapterTitles),this.title.style.setProperty(`--cg-in`,r(e.chapterTitles)),this.cap.style.opacity=this.what.style.opacity=this.whereName.style.opacity=r(e.titles),this.cap.style.setProperty(`--cg-in`,r(e.titles)),this.air.style.opacity=r(e.titles),this.set(this.whereAt,_g(e.at.lat,e.at.lng)),this.set(this.when,e.when),this.set(this.hour,e.hour??``),this.hour.hidden=!e.hour;let i=e.strength;if(this.armyCell.hidden=!i,i){let e=this.armyCell.firstElementChild,t=this.ix.pkg.strengthCounter;this.set(e,t?.label??``);let n=gg(i.total),r=`${n}|${i.main}`;if(this.cache.get(this.army)!==r){this.cache.set(this.army,r);let e=document.createElement(`small`);e.textContent=`${t?.mainLabel??``} ${gg(i.main)}`,this.army.replaceChildren(n,e)}}}setQuote(e){if(this.quoteNode=e?.excerpt?e:null,this.quote.hidden=!this.quoteNode,this.hint.classList.toggle(`cg-yield`,!!this.quoteNode),this.words=[],this.shownWords=-1,!this.quoteNode)return;let t=this.quoteNode.excerpt,n=this.quoteNode.date;this.quoteText.replaceChildren(),this.quoteText.lang=t.translation?`ru`:t.lang,(t.translation?.text??t.text).split(`
`).forEach((e,t)=>{t&&this.quoteText.append(document.createElement(`br`));for(let t of e.split(/\s+/).filter(Boolean)){let e=document.createElement(`span`);e.textContent=t,this.words.push(e),this.quoteText.append(e,` `)}});let r=n.precision===`year`?`${n.start.slice(0,4)} г.`:n.precision===`day`||n.precision===`hour`?y(n.start,n.end,` г.`,this.ix.dual):x(n.start,n.end,` г.`,this.ix.dual),i=this.ix.provenance(this.quoteNode.provenance),a=i.source_type===`memoir`||i.source_type===`literary_work`?jp(i.title):``;this.quoteBy.textContent=[[t.speaker,t.addressee].filter(Boolean).join(` — `),a?`«${a}»`:``,r].filter(Boolean).join(` · `),this.quote.setAttribute(`aria-label`,`${t.translation?.text??t.text} — ${this.quoteBy.textContent}. Открыть источник`)}revealQuote(e){if(!this.quoteNode)return;this.quote.style.opacity=e.titles.toFixed(3);let t=this.words.length,n=e.flight>0?t:Math.round(A((e.held-.06)/.5)*t);n!==this.shownWords&&(this.shownWords=n,this.words.forEach((e,t)=>e.classList.toggle(`cg-up`,t<n)),this.quoteBy.classList.toggle(`cg-up`,n>=t))}keep(){if(!this.rectsStale)return this.rects;this.rectsStale=!1,this.quote.style.top=this.narrow.matches?`${Math.round(this.title.getBoundingClientRect().bottom+12)}px`:``;let e=[];for(let t of[this.kick,this.h1,this.sub,this.cap,this.air,this.film.lastElementChild,this.timeline,this.top,this.quote,this.lessonExit]){if(!t||t.hidden||getComputedStyle(t).visibility===`hidden`)continue;let n=t.getBoundingClientRect();n.width&&n.height&&e.push({x:n.left-8,y:n.top-6,w:n.width+16,h:n.height+12})}if(getComputedStyle(this.top).visibility!==`hidden`){let t=this.top.getBoundingClientRect();t.height&&e.push({x:0,y:0,w:innerWidth,h:t.bottom+8})}if(getComputedStyle(this.timeline).visibility!==`hidden`){let t=this.timeline.getBoundingClientRect();e.push({x:0,y:t.top-10,w:innerWidth,h:innerHeight-t.top+10})}let t=document.querySelector(`.cg-switch[data-mode=globe] .cg-switch-toggle`);if(t&&getComputedStyle(t).display!==`none`){let n=t.getBoundingClientRect();n.width&&n.height&&e.push({x:n.left-8,y:n.top-6,w:n.width+16,h:n.height+12})}return e.push(...this.extraKeep()),this.rects=e}},Vg=class{ix;act;track=document.createElement(`div`);done=document.createElement(`i`);head=document.createElement(`i`);play=document.createElement(`button`);now=document.createElement(`div`);spans=[];chapter=-1;playing=null;lastT=-1;names=null;labels=[];fitW=-1;fitCh=-2;oneYear=!1;widths=new Map;fontKey=``;constructor(e,t,n){this.ix=t,this.act=n,globalThis.document?.fonts?.addEventListener?.(`loadingdone`,()=>{this.widths.clear(),this.fitW=-1}),this.play.type=`button`,this.play.className=`cg-play`,this.play.append(document.createElement(`i`)),this.play.addEventListener(`click`,()=>{n.touched(),n.toggle()}),this.track.className=`cg-track`,this.track.tabIndex=0,this.track.setAttribute(`role`,`slider`),this.track.setAttribute(`aria-label`,`Линия времени`),this.track.setAttribute(`aria-valuemin`,`0`),this.track.setAttribute(`aria-valuemax`,`100`);let r=document.createElement(`div`);r.className=`cg-line`,this.done.className=`cg-done`,this.head.className=`cg-head`,r.append(this.done);for(let e of t.beats){let t=document.createElement(`i`);t.className=e.beatInChapter?`cg-tick`:`cg-tick cg-tick-ch`,t.style.left=`${(e.t*100).toFixed(3)}%`,r.append(t)}let i=document.createElement(`i`);i.className=`cg-tick cg-tick-ch`,i.style.left=`100%`,r.append(i),r.append(this.head);let a=document.createElement(`div`);a.className=`cg-marks`,n.scene&&Cp(t.pkg.eraId).then(e=>{for(let r of e?.scenes??[]){let e=d(r.date)+.5,i=t.dayOfT(0),o=t.dayOfT(1),s=e<i?0:e>o?1:null,c=document.createElement(`button`);c.type=`button`,c.className=s===null?`cg-scene-tick`:`cg-scene-tick cg-scene-tick-out`,c.style.left=`${((s??t.tOfDay(e))*100).toFixed(3)}%`,c.title=`Сцена по картине: ${r.title}${s===null?``:` — ${_(r.date,` г.`,t.dual)}, ${s===0?`до начала`:`после конца`} фильма`}`,c.setAttribute(`aria-label`,c.title),c.addEventListener(`pointerdown`,e=>e.stopPropagation()),c.addEventListener(`click`,()=>{n.touched(),n.scene?.(r.id)}),a.append(c)}});let o=document.createElement(`div`);o.className=`cg-spans`;let s=t.chapters.map(e=>[e.date.start.slice(0,4),(e.date.end??e.date.start).slice(0,4)]),c=new Set(s.flat()).size===1;this.oneYear=c,t.chapters.forEach((e,t)=>{let r=document.createElement(`button`);r.type=`button`,r.className=e.timelineStart>.78?`cg-span cg-span-end`:`cg-span`,r.style.left=`${(e.timelineStart*100).toFixed(3)}%`,r.style.width=`${((e.timelineEnd-e.timelineStart)*100).toFixed(3)}%`;let i=document.createElement(`b`);i.textContent=e.title;let a=e.dateDisplay.replace(/\s*\d{4}\s*г\.$/,``),l=!c&&(t===0||s[t-1][0]!==s[t][0]),u=document.createElement(`small`),d=c||a===e.dateDisplay?a:`${s[t][0]} · ${a}`;u.textContent=d;let f=document.createElement(`span`);f.className=`cg-span-card`;let p=document.createElement(`em`);p.textContent=`${yg(e.order)} · ${e.title}`;let m=document.createElement(`span`);m.textContent=e.dateDisplay,f.append(p,m),r.append(i,u,f),r.setAttribute(`aria-label`,`Глава ${e.order}. ${e.title}. ${e.dateDisplay}`),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),r.addEventListener(`click`,()=>{n.touched(),n.fly(e.timelineStart)}),o.append(r),this.spans.push(r),this.labels.push({full:e.title,short:e.title.split(/[.:]/)[0].trim(),long:d,year:l?s[t][0]:``})}),this.names=o;let l=0;new ResizeObserver(()=>{this.fit(),clearTimeout(l),l=window.setTimeout(()=>this.fit(),650)}).observe(o),e.addEventListener(`transitionend`,t=>{t.target===e&&this.fit()}),this.track.append(r);let u=document.createElement(`div`);u.className=`cg-tl-main`,u.append(this.track,a,o),this.now.className=`cg-now`,e.append(this.play,u,this.now),this.bind(r)}bind(e){let t=t=>{let n=e.getBoundingClientRect();return Math.min(1,Math.max(0,(t.clientX-n.left)/n.width))},n=null;this.track.addEventListener(`pointerdown`,e=>{e.button||(this.track.setPointerCapture(e.pointerId),n={x:e.clientX,time:performance.now(),moved:!1},this.track.classList.add(`cg-held`),this.act.touched())}),this.track.addEventListener(`pointermove`,e=>{n&&(Math.abs(e.clientX-n.x)>3&&(n.moved=!0),n.moved&&this.act.scrub(t(e)))}),this.track.addEventListener(`pointerup`,e=>{if(!n)return;let r=!n.moved&&performance.now()-n.time<400;n=null,this.track.classList.remove(`cg-held`),r&&this.act.fly(t(e))}),this.track.addEventListener(`pointercancel`,()=>{n=null,this.track.classList.remove(`cg-held`)}),addEventListener(`keydown`,e=>{let t=e.target?.tagName;if(!(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)&&(t!==`BUTTON`||e.key!==` `&&e.key!==`Enter`)){if(e.key===`ArrowRight`||e.key===`ArrowDown`||e.key===`PageDown`)this.act.step(1);else if(e.key===`ArrowLeft`||e.key===`ArrowUp`||e.key===`PageUp`)this.act.step(-1);else if(e.key===`Home`)this.act.fly(0);else if(e.key===`End`)this.act.fly(1);else if(e.key===` `||e.key===`k`||e.key===`л`)this.act.toggle();else return;e.preventDefault(),this.act.touched()}})}fit(){let e=this.names;if(!e)return;let t=e.clientWidth;if(t<=0||t===this.fitW&&this.chapter===this.fitCh)return;this.fitW=t,this.fitCh=this.chapter;let n=document.createElement(`b`);n.className=`cg-span-probe`,e.append(n);let r=document.createElement(`small`);r.className=`cg-span-probe`,e.append(r);let i=`${getComputedStyle(n).font}|${getComputedStyle(r).font}`;i!==this.fontKey&&(this.widths.clear(),this.fontKey=i);let a=(e,t,n)=>{let r=t+n,i=this.widths.get(r);if(i!==void 0)return i;e.textContent=n;let a=e.getBoundingClientRect().width;return this.widths.set(r,a),a},o=e=>a(n,`b|`,e),s=e=>a(r,`s|`,e),c=this.spans.length,l=this.ix.chapters.map(e=>e.timelineStart*t),u=Array(c).fill(null),d=[],f=(e,n)=>d.every(([t,r])=>n+14<=t||e>=r+14)&&n<=t+2,p=[...Array(c).keys()];this.chapter>=0&&(p.splice(p.indexOf(this.chapter),1),p.unshift(this.chapter));let m=(e,n)=>{let r=o(n),i=Math.min(l[e],t-r);return[i,i+r]},h=Array(c).fill(null);for(let e of p){let t=this.labels[e],n=e===this.chapter?t.full:t.short,[r,i]=m(e,n);(e===this.chapter||f(r,i))&&(u[e]=n,h[e]=[r,i],d.push([r,i]))}for(let e of p){let t=this.labels[e];if(!u[e]||u[e]===t.full)continue;let n=d.indexOf(h[e]);d.splice(n,1);let[r,i]=m(e,t.full);f(r,i)&&(u[e]=t.full,h[e]=[r,i]),d.push(h[e])}let g=u.map((e,n)=>e?Math.min(l[n],t-o(e)):null);this.spans.forEach((e,n)=>{let r=this.labels[n],i=e.firstElementChild,a=i.nextElementSibling;e.classList.toggle(`cg-mute`,!u[n]),u[n]&&(i.textContent=u[n]);let o=g[n]??l[n];i.style.translate=u[n]&&o<l[n]?`${(o-l[n]).toFixed(1)}px 0`:``;let d=t;for(let e=n+1;e<c;e++)if(g[e]!==null){d=g[e];break}let f=d-l[n]-14;a.textContent=u[n]?this.oneYear?s(r.long)<=f?r.long:``:r.year&&s(r.year)<=f?r.year:``:``,a.style.translate=i.style.translate}),n.remove(),r.remove()}update(e,t){if(this.names&&this.names.clientWidth!==this.fitW&&this.fit(),e.t!==this.lastT){this.lastT=e.t;let t=`${(e.t*100).toFixed(3)}%`;this.done.style.width=t,this.head.style.left=t,this.track.setAttribute(`aria-valuenow`,(e.t*100).toFixed(1))}if(e.chapterIndex!==this.chapter){this.chapter=e.chapterIndex,this.spans.forEach((e,t)=>{e.classList.toggle(`cg-past`,t<this.chapter),e.classList.toggle(`cg-here`,t===this.chapter)});let t=this.ix.chapters[this.chapter];this.now.textContent=`${yg(t.order)} · ${t.title}`,this.track.setAttribute(`aria-valuetext`,`Глава ${t.order}. ${t.title}. ${t.dateDisplay}`),this.fit()}t!==this.playing&&(this.playing=t,this.play.classList.toggle(`cg-playing`,t),this.play.setAttribute(`aria-label`,t?`Пауза`:`Пуск`))}},Hg=`cg-lesson-now-v1`;function Ug(e){if(e.startsWith(`#lesson-`))return!0;try{return!!sessionStorage.getItem(Hg)}catch{return!1}}var Wg=e=>Number(e.slice(0,2))*60+Number(e.slice(-2)),Gg=[`battles`,`people`],Kg=[`battles`,`people`,`army`,`lessons`],qg=[`people`,`synchrony`,`lessons`];function Jg(e,n,r,i){let a=document.getElementById(`chrono`);if(!a)return;let o=An(n.grounds),s=new Bg(a,e),c=new rg(s.element,s.path,s.tabs),u=e.chapters.find(e=>`#${e.id}`===location.hash),p=location.hash,m=Cg(p),h=new mt(e,u?u.timelineStart:0),g,v=null,b=null,x=!0,S=()=>{s.touched(),x=!0};try{g=new ph(s.canvas,e,{textures:window.__CHRONO_TEX??`tex/`,rivers:i,labels:s.labels,pick:e=>e.startsWith(`tm:`)?void(location.hash=`#ground-`+e.slice(3)):Yn(t=>t.openAt(e)),redraw:()=>{x=!0},swipe:e=>b?.drag(e),swipeEnd:e=>b?.dragEnd(e),pickFigure:t=>{if(t.kind===`here`)fr();else if(t.kind===`scene`)Ue(t.id);else if(t.kind===`moment`){let n=e.chronicle.find(e=>e.id===t.id);n&&Xt(Ee(n.date))}else Yn(e=>e.go(t.kind===`person`?{kind:`person`,id:t.id}:t.kind===`unit`?{kind:`unit`,id:t.id}:{kind:`event`,id:t.id}))},pickBattleUnit:(t,n)=>{e.need(`army`).then(()=>Yn(r=>r.go(t.unitId&&e.forces.has(t.unitId)?{kind:`unit`,id:t.unitId}:{kind:`battle`,id:n.id})),()=>{})},spot:e=>xr(e),tap:()=>br()})}catch(e){console.error(e),s.fail(`Браузер не дал трёхмерную графику (WebGL). Откройте страницу в другом браузере или включите аппаратное ускорение.`);return}let C=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`),w=new Set([...e.fields.values()].flatMap(e=>e.sides)),T=e.pkg.factions.filter(e=>w.has(e.id)).map(e=>({name:e.label,colour:`#${op[e.color].toString(16).padStart(6,`0`)}`})),E=null,D=null,O=``,k=null,A=!1,j=e=>o.some(t=>t.battleId===e),M=``,N=``,ee=null,F=e=>{if(location.hash!==e)try{history.replaceState(null,``,e)}catch{}},te=0,ne=0,re=()=>{let e=g.battle;if(!E||!e||Ti.reading||A)return;if(N===e.id){F(`#day-`+e.id);return}let t=performance.now();if(t-te<500){ne||=window.setTimeout(()=>{ne=0,re()},520-(t-te));return}te=t;let n=Rr.find(t=>t.id===e.id)?.arrival;n&&Math.floor(V.value/1440)===d(n.date)-d(e.date.start)&&Math.floor(V.value)%1440===Wg(n.time)&&!M?F(`#ground-${e.id}`):F(bt(e,V.value,M))},ie={left:0,right:0,bottom:0},ae=()=>{let e=c.size,t=V.strip.getBoundingClientRect(),n=t.height?Math.max(0,innerHeight-t.top):0;ie=e?e.side?{left:0,right:e.w,bottom:n}:{left:0,right:0,bottom:Math.max(n,e.h)}:{left:0,right:0,bottom:n},g.setFieldInset(0,n);let r=e&&!e.side?Math.max(0,s.top.getBoundingClientRect().bottom):0;g.setInset(e?.side?e.w:0,e&&!e.side?Math.max(n,e.h):0,r),s.stale(),x=!0},oe=!1,se=()=>{oe=!1,ae()},ce=typeof ResizeObserver>`u`?null:new ResizeObserver((e,t)=>{t.disconnect(),se()}),le=()=>{oe||(oe=!0,(E||g.battle)&&ce?ce.observe(document.documentElement):requestAnimationFrame(se))};s.element.addEventListener(`transitionend`,e=>{E&&e.target===V.strip&&e.propertyName===`bottom`&&le()}),c.onLayout=le;let ue=()=>{let e=g.battle,t=[];e&&(t.push({label:`Глобус`,go:()=>ji(),keep:!0},{label:e.name}),j(e.id)?t.push({label:`План`,pressed:!E,go:()=>{E&&ni(()=>{We(),S()})}},{label:`Земля 1:1`,pressed:!!E,go:()=>{E||ni(()=>{ke(),S()},!0,{title:e.name,note:e.date.start.slice(0,4)})}}):t.push({label:`План`,pressed:!0},{label:`Земля 1:1`,pressed:!1,wip:`Земля 1:1 для этого сражения — в работе: пока есть план по часам`})),c.setPath(t,s.home??void 0)},fe=()=>{ue(),c.refresh(),le()},pe=NaN,me=e=>{let t=g.battle;return t?d(t.date.start)+Math.floor(e/1440)+(e%1440+1440)%1440/1440:NaN},he=t=>{let n=me(t);if(Number.isNaN(n)||Math.floor(n)===Math.floor(pe))return;pe=n;let r=e.tOfDay(n);h.scrubTo(r),Kn(ft(e,r))},ge=e=>{pe=NaN,he(e),c.open(`sync`)},_e=new Eg(`globe`,{go:e=>{Xt(e.day),e.at?(g.glance(e.at.lat,e.at.lng),S()):Yn(t=>t.go(e.open))},all:()=>c.open(`sync`),story:()=>{ye&&Qn(ye,0)}});s.element.append(_e.element);let ye=null,be=null,xe=null,Se=new Eg(`film`,{go:e=>Yn(t=>t.go(e.open)),all:()=>ge(V.value)}),I=``,Ce=t=>{let n=`${Math.floor(t.day)}|${t.key.index}|${+!!e.has(`synchrony`)}`;n!==I&&(I=n,s.stale(),_e.set(Dn(e,t.day,t.where.coord??t.at,t.chapterIndex,2),n),be?ye=xe?xe.storyOf(e.chapters[t.chapterIndex]?.id??``,f(Math.floor(t.day))):null:(ye=null,be??=U(()=>import(`./daystory-CDNME-cG.js`).then(e=>(xe=e,I=``,x=!0,e)),[],import.meta.url)),_e.story(ye?{lede:ye.lede,count:ye.stops.length}:null));let r=Math.max(0,Math.min(1,(t.titles-.55)/.45)),i=(r*r*(3-2*r)).toFixed(3);_e.element.style.opacity!==i&&(_e.element.style.opacity=i,_e.element.classList.toggle(`cg-st-quiet`,r<.5)),_e.paused(!h.playing)},we=()=>{let e=_e.element;if(!C.matches){e.style.removeProperty(`bottom`);return}let t=innerHeight;for(let e of[`.cg-film`,`.cg-chip-alt`]){let n=s.element.querySelector(e);if(!n||n.hidden||getComputedStyle(n).display===`none`)continue;let r=n.getBoundingClientRect();r.height&&r.top<t&&(t=r.top)}e.style.bottom=`${Math.round(innerHeight-t+10)}px`},Te=t=>{if(!t){Se.element.remove(),Se.clear();return}let n=E?.filmSlot;n&&(n.append(Se.element),L(V.value)),e.need(`synchrony`).catch(()=>{})},L=t=>{let n=g.battle,r=me(t);n&&!Number.isNaN(r)&&Se.set(Dn(e,r,n.centre,ft(e,e.tOfDay(r)).chapterIndex),`${Math.floor(r)}|${n.id}|${+!!e.has(`synchrony`)}`)};e.onShelf(e=>{e===`synchrony`&&(I=``,A&&L(V.value))});let R=null,z=0,De=null,Oe=null,ke=(t=!1)=>{let n=g.battle,r=n?o.find(e=>e.battleId===n.id):void 0;if(!n||!r||E){Qr();return}let i=!t&&!M&&ee?.id===n.id&&V.value===ee.m?Rr.find(e=>e.id===n.id)?.arrival:void 0;if(i&&V.setMinutes((d(i.date)-d(n.date.start))*1440+Wg(i.time)),!De||!e.has(...Kg)){let r=++z;Oe=r,s.wait(`Поднимается земля 1:1…`),Promise.all([e.need(...Kg),U(()=>import(`./atlasView-CWKamzxU.js`).then(e=>{De=e}),__vite__mapDeps([0,1]),import.meta.url)]).then(()=>{Oe===r&&(Oe=null),r===z&&g.battle===n&&(s.wait(null),ke(t))},e=>{Oe===r&&(Oe=null),console.error(e),r===z&&(Qr(260),s.wait(`Земля не загрузилась: проверьте соединение`))});return}c.close(),V.setLive({toggle:()=>E?.toggleLive()}),Di(n.id,!t&&!M&&!je),E=new De.FieldView({onFrame:e=>Oi(n.id,e),study:N===n.id&&[`moscow`,`smolensk`,`petersburg`].includes(n.id),eye:!M&&!H?Rr.find(e=>e.id===n.id)?.eye:void 0,arrival:Br===n.id?Rr.find(e=>e.id===n.id)?.view:void 0,descent:!t&&!je&&!Xr(),renderer:g.renderer,host:s.element,ix:e,battle:n,ground:r,textures:window.__CHRONO_TEX??`tex/`,minutes:V.value,onMinute:e=>V.setMinutes(e),audio:window.__CHRONO_AUDIO??`audio/`,lesson:e=>tr(e),phase:e=>Je(e),perspective:M||void 0,onPerspective:e=>{M=e,re()},sameTime:e=>ge(e),inset:()=>ie,strip:V.slot,seconds:V.seconds,tools:s.tools,playing:e=>{V.showPlaying(e),Se.paused(!e)},sheet:e=>{e?c.open(`pick`):c.current===`pick`&&c.close()},onClean:e=>{e&&c.close(),le()},onFilm:e=>{A=e,fn?.filming(e),Te(e),fe()}}),s.element.classList.add(`cg-on-ground`),E.setLesson(er),R&&=(E.showThing({id:R,hand:!1,used:!1}),null),fe();let a=E;a.load().then(()=>{if(E===a&&(pn(),fn?.ground(a.world)),E!==a)return;let e=a.panels;c.add({id:`view`,label:`Вид и слои`,short:`Вид`,order:40,panel:e.card,shown:()=>!!E&&!A,hint:`Куда смотреть, слои, мерка, качество картинки, воздух этого часа`}),c.add({id:`pick`,label:`Запись`,order:70,panel:e.pick,transient:!0,close:()=>E?.unpick()}),e.lesson&&c.add({id:`ground-lesson`,label:`Урок`,order:20,panel:e.lesson,shown:()=>!!E,hint:`Урок на земле: чьими глазами, что видно отсюда, что скрыто, что знали только из донесений`}),fe(),re(),Ge?.open?a.setTactics(!0):t&&kt(n.id)?G():t&&a.setFilm(!0,`start`),je&&je.ground===g.battle?.id&&Ve()}).catch(e=>{a===E&&(console.error(e),Ai(),We(),je=null,s.stale(),Qr(260),s.wait(`Земля 1:1 не загрузилась: проверьте соединение`))})},Ae=window.__CHRONO_TEX??`tex/`,je=null,Me=null,B=null,Fe=e=>{if(!B||!E)return;B.u=Math.max(0,Math.min(1,e)),B.u>=1&&B.target>=1?E.shoot(B.free,!0):E.shoot(B.camera.poseAt(B.u,B.artist(),B.free));let t=B.camera.sheetAt(B.u),n=B.sheet;if(n){let e=g.renderer.domElement.getBoundingClientRect(),r=B.camera.sheetRect(B.aspect,e.width,e.height);Object.assign(n.style,{left:`${e.left+r.x}px`,top:`${e.top+r.y}px`,width:`${r.w}px`,height:`${r.h}px`,opacity:t.toFixed(3)}),n.hidden=t<=.001,n.classList.toggle(`cg-sc-sheet-full`,t>.98)}Me?.panel.sheetShown(t>.5)},Ie=e=>{if(!B)return;let t=e/B.camera.SHOT.seconds;B.u===B.target?B.target<1&&Fe(B.u):Fe(B.u<B.target?Math.min(B.target,B.u+t):Math.max(B.target,B.u-t))},Le=e=>{B&&E&&(B.u>=1&&e<1&&(B.free=E.pose),B.target=e,B.u>=1&&e<1&&Fe(1-1e-6))},Re=()=>{Me&&(B&&=(E?.shoot(null),B.sheet?.remove(),null),Me.stage?.dispose(),Me.panel.dispose(),Me.stage&&E?.lens(45),Me=null,x=!0)},ze=e=>{Yn(t=>t.go({kind:`person`,id:e}))},Be=new sn,Ve=()=>{let t=je,n=E;if(!t||!n)return;je=null;let r=Be.ask();t.minute!==void 0&&V.setMinutes(t.minute),n.hold(),Promise.all([U(()=>import(`./scene-C-eqPUQZ.js`),[],import.meta.url),U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.n),__vite__mapDeps([0]),import.meta.url),U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.c),__vite__mapDeps([0]),import.meta.url)]).then(([{SceneStage:i},{ScenePanel:a},o])=>{let{SHOT:c,artistPose:l,lensFor:u,orbitPose:d}=o,f=n.world;if(!Be.holds(r)||E!==n||!f.relief||!f.shared)return;Re();let p=f.relief,m=new Map((e.pkg.uniforms??[]).map(e=>[e.id,e.drawing])),h=new i({scene:f.scene,relief:p,shared:f.shared,street:f.street,solid:f.solid},t,m),g=h.eye,_=t.frame,v=()=>l(g.x,p.heightAt(g.x,g.z),g.z,g.eye,g.bearing,g.tilt,_?u(g.fov,_.aspect,n.aspect):g.fov),y=d(h.focus.x,p.heightAt(h.focus.x,h.focus.z),h.focus.z,t.orbit?.dist??50,t.orbit?.pitch??18,t.orbit?.bearing??(g.bearing+35)%360),b=null;if(_){b=document.createElement(`div`),b.className=`cg-sc-sheet`,b.setAttribute(`aria-hidden`,`true`);let e=document.createElement(`img`);e.src=Ae+t.painting.file,e.alt=``,e.decoding=`async`,b.append(e),s.element.append(b)}B={camera:o,u:0,target:1,artist:v,free:y,sheet:b,aspect:_?.aspect??1.5};let x={artist:()=>{Le(c.hold),S()},orbit:()=>{Le(1),S()},sheet:()=>(_&&Le(0),S(),!!_),close:Re,person:ze};Me={rec:t,stage:h,panel:new a(s.element,t,Ae,e.dual,x,{onGround:!0,notes:h.notes,live:!!_})},h.at(V.value),_?Fe(0):(n.lookFrom(g.x,g.z,g.bearing,g.tilt,g.eye,g.fov),B=null)},e=>{console.error(e)})},He=0,Ue=t=>{let n=++He;Sp(Ae,e.pkg.eraId).then(r=>{if(n!==He)return;let i=r?.scenes.find(e=>e.id===t);if(!i){s.wait(r?null:`Сцена не загрузилась: проверьте соединение`);return}Re();try{history.replaceState(null,``,`#scene-${t}`)}catch{}if(i.ground&&o.some(e=>e.battleId===i.ground)&&e.fields.has(i.ground)){je=i,E&&g.battle?.id===i.ground?Ve():Ze(i.ground,void 0,{ground:!0});return}et();let a=d(i.date)+.5;a>=e.dayOfT(0)&&a<=e.dayOfT(1)&&Math.floor(a)!==Math.floor(h.frame.day)&&(g.release(),h.flyTo(e.tOfDay(a))),g.flyFree(i.place.lat,i.place.lng,900,35),U(async()=>{let{ScenePanel:e}=await import(`./parts-CnqWEWN1.js`).then(e=>e.n);return{ScenePanel:e}},__vite__mapDeps([0]),import.meta.url).then(({ScenePanel:t})=>{n!==He||E||D||(Me={rec:i,stage:null,panel:new t(s.element,i,Ae,e.dual,{artist:()=>void 0,orbit:()=>void 0,sheet:()=>!1,close:Re,person:ze},{onGround:!1,notes:[],live:!1})},Me.panel.showPainting(),x=!0)},e=>{console.error(e),n===He&&s.wait(`Сцена не загрузилась: проверьте соединение`)})})},We=()=>{if(z++,s.wait(null),Re(),!E)return;for(let e of[`view`,`pick`,`ground-lesson`])c.remove(e);V.setLive(null),fn?.ground(null),di(),E.dispose();let e=g.battle?.centre;e&&!Xr()&&g.riseFrom(e.lat,e.lng),Di(``),E=null,A=!1,fn?.filming(!1),s.element.classList.remove(`cg-on-ground`),g.battle&&F(`#plan-${g.battle.id}`),g.resize(),fe(),x=!0},V=new pg(s.element,e.dual,T,{minutes:e=>{g.battleMinutes=e,E?.setMinutes(e),Me?.stage?.at(e),Ge?.update(e),re(),he(e),pn(),A&&L(e),x=!0},details:e=>Yn(t=>t.go({kind:`battle`,id:e})),touched:S,phases:()=>c.open(`hours`)}),Ge=null,Ke=null,qe=()=>Ke??=U(async()=>{let{mountTactics:e}=await import(`./parts-CnqWEWN1.js`).then(e=>e.t);return{mountTactics:e}},__vite__mapDeps([0]),import.meta.url).then(({mountTactics:t})=>{let n=t(s.element,e,{layer:e=>{jn.on=e,E?.setTactics(e),S()},focus:e=>{jn.focus=e,S()},seek:e=>{V.setMinutes(e),S()}});return c.add({...n.sheet(),order:45,more:()=>!0}),Ge=n},e=>{throw Ke=null,e}),Je=e=>{V.step(e),S()},Ye=0,Xe=!1,Ze=(t,n,r)=>{let i=!!(r?.ground||r?.film),a=()=>{Qe(t,n,r?.minute),r?.eyes!==void 0&&(M=r.eyes),i&&g.battle?.id===t?ke(!!r?.film):i&&Qr()},o=++Ye,c=i&&!r?.arrived&&j(t)?e.fields.get(t):void 0,l=c?ii([c.centre.lat,c.centre.lng],{title:c.name,note:c.date.start.slice(0,4)}):null,u=!!Ge&&g.fieldIn&&e.has(...Gg),d=Kr;if(!l&&u){a();return}u||s.wait(`Загружается план сражения…`),Xe=!0;let f=()=>{l&&d===Kr&&(Qr(260),c&&!D&&!E&&!g.battle&&g.freeFlight&&g.distanceKm<60&&g.flyFree(c.centre.lat,c.centre.lng,900,30))};Promise.all([e.need(...Gg),qe(),g.readyField(),l]).then(()=>{o===Ye?(Xe=!1,s.wait(null),a()):f()},e=>{console.error(e),o===Ye?(Xe=!1,Qr(260),s.wait(`План не загрузился: проверьте соединение`)):f()})},Qe=(t,n,r)=>{let i=e.battles.get(t);if(!i)return;Br!==t&&(N=``);let a=N===t?Ot(i):i;g.release(),h.scrubTo(e.tOfDay(d(a.date.start)+.5)),We(),c.close();let o=Br===t?Rr.find(e=>e.id===t)?.arrival:void 0,l=r===void 0?N===t?Et(a):o?(d(o.date)-d(a.date.start))*1440+Wg(o.time):n?Wg(n):void 0:r;g.battle?.id===a.id&&g.battle!==a&&(g.setBattle(null),Ge?.set(null));let u=V.show(a,l);ee={id:a.id,m:u},g.setBattle(a,u),pn(),xn?.hide(),Jt.set(null,[]),pe=NaN,he(V.value),Ge?.set(a),Ge?.update(V.value),s.element.classList.add(`cg-in-field`),tt.set(g.currentLevel,g.following),F(`#plan-${a.id}`),fe(),x=!0},$e=()=>{Ye++,Xe=!1,s.wait(null),je=null,N=``,Ge?.set(null),pe=NaN;let t=E&&!Xr()?g.battle?.centre:void 0;We(),g.setBattle(null),V.hide(),s.element.classList.remove(`cg-in-field`),t&&g.riseFrom(t.lat,t.lng);let n=e.chapters[h.frame.chapterIndex];n&&F(`#${n.id}`),Zt?.current&&Zt.show(Zt.current,!0),fe(),x=!0},et=()=>{g.battle?$e():Xe&&(Ye++,Xe=!1,s.wait(null))},tt=new Ch(s.element,e,{level:e=>{et(),g.setLevel(e),tt.set(e,g.following),x=!0},follow:e=>{et(),g.follow(e),tt.set(g.currentLevel,g.following),x=!0},touched:S,...o.length?{ground:()=>Ze(o[0].battleId,void 0,{ground:!0})}:{}}),nt={battle:`borodino`,jdn:2383129,hour:11/24,minute:660,man:{lat:55.50905,lng:35.82985,from:[.6,2.9],bearing:318,tilt:-8}},rt=null,H=null,it=0,at=!1,ot=()=>{Dr=!1,h.pause(),h.scrubTo(e.tOfDay(nt.jdn+nt.hour));for(let e=0;e<200;e++)h.update(.05)},st=()=>!!E&&g.battle?.id===nt.battle&&!!E.ready,ct=t=>{let n=nt.jdn,r=f(n),i={diary:`дневник`,letter:`письмо`,memoir:`воспоминания`,record:`указ`,newspaper:`газета`,bulletin:`бюллетень`,report:`донесение`,print:`гравюра`,broadsheet:`афиша`,order:`приказ`},a=(t,n)=>{let r=t?e.source(t):void 0;if(!r)return n?i[n]:void 0;let a=(r.authorOrInstitution||r.title).split(/[;(]/)[0].trim().slice(0,48);return n&&i[n]?`${a}, ${i[n]}`:a},o=e=>_(e,``).replace(/\s*1812\s*$/,``);if(t===`earth`){let t=[...e.roster.values()].filter(e=>ve(e,n,d)).map(e=>e.short),i=e.pkg.synchrony??[],s=i.find(e=>e.date.start===r&&e.regionId===`moscow`&&(e.form===`diary`||e.form===`letter`)),c=i.filter(e=>![`army`,`moscow`,`province`].includes(e.regionId)&&e.kind===`witness`&&[`letter`,`diary`,`memoir`].includes(e.form??``)&&d(e.date.start)<=n&&d(e.date.start)>=n-10).sort((e,t)=>d(t.date.start)-d(e.date.start)),l=c.filter((e,t)=>c.findIndex(t=>t.regionId===e.regionId)===t).slice(0,2),u=t=>e.pkg.regions.find(e=>e.id===t.regionId)?.name??``;return{big:`1812`,small:[{text:`26 августа (7 сентября). У Бородина идёт сражение.`},...t.length?[{text:`Правят: ${t.slice(0,5).join(`, `)}.`}]:[],...s?[{text:`Москва, в тот же день: ${s.headline}`,source:a(s.provenance?.sourceId,s.form)}]:[],...l.map(e=>({text:`${u(e)}, ${o(e.date.start)}: ${e.headline}`,source:a(e.provenance?.sourceId,e.form)}))]}}if(t===`country`){let t=e.tracks.find(e=>e.id===`grande-armee-1-in`),r=t?Ne(t,n):-1,i=t&&r>=0&&r<=1?Math.round(Pe(t,r)/1e3)*1e3:0,o=t?.strength?.[0]?.men??0,s=e.pkg.forces?.find(e=>e.id===`ru-main`)?.strength?.[0];return{big:`Россия`,small:[{text:`Ширина ленты — число людей.`},...i&&o?[{text:`Армия Наполеона: у Немана ${o.toLocaleString(`ru-RU`)}, у Бородина около ${i.toLocaleString(`ru-RU`)}.`,source:`Ш. Ж. Минар, карта похода, 1869`}]:[],...s?.men?[{text:`У Кутузова — около ${s.men.toLocaleString(`ru-RU`)}.`,source:a(s.provenance.sourceId)}]:[],{text:`Москва впереди: «в ней было триста тысяч населения».`,source:`Л.-Ф.-Ж. де Боссе, префект двора Наполеона; приведено: «История русской архитектуры», т. 14, с. 90`}]}}let s=e.battles.get(nt.battle);return t===`field`?{big:`Бородино`,small:[{text:`${s?.name??`Бородинское сражение`}. Рельеф — по съёмке, войска — по часам боя.`}]}:{big:`Человек`,small:[{text:`Русская батарея около одиннадцати: люди и их слова — из записок артиллериста Николая Любенкова.`}]}},lt=e=>{H?.say(ct(e))},ut=null,dt=null,pt=(e,t,n,r=420)=>{if(Xr())return;dt?.remove();let i=dt=document.createElement(`div`);i.className=`cg-cloud cg-ds-veil`+(e?` cg-cloud-up`:``),i.setAttribute(`aria-hidden`,`true`),i.style.cssText=`position:fixed;inset:0;z-index:60;pointer-events:none;opacity:0`,document.body.append(i),i.animate([{opacity:0},{opacity:1,offset:r/(r+1500)},{opacity:1,offset:(r+800)/(r+1500)},{opacity:.58}],{duration:r+1500,easing:`ease-in-out`,fill:`forwards`});let a=performance.now(),o=()=>{if(dt===i){if(performance.now()-a>700&&(t()||performance.now()-a>n)){dt=null;let e=getComputedStyle(i).opacity;i.getAnimations().forEach(e=>e.cancel()),i.animate([{opacity:e},{opacity:0}],{duration:1300,easing:`ease-out`,fill:`forwards`}).finished.then(()=>{i.remove(),g.freshPace()},()=>i.remove())}else requestAnimationFrame(o)}};requestAnimationFrame(o)},ht=()=>{let e=Gr;if(!(!e||Xr()||e.querySelector(`.cg-ds-flash`)))for(let t=0;t<5;t++){let n=document.createElement(`i`);n.className=`cg-ds-flash`,n.style.cssText=`left:${12+t*37%76}%;top:${30+t*53%50}%;animation-delay:${t*1.37%4.1}s`,e.append(n)}},gt=0,_t=()=>{clearInterval(gt),gt=0},vt=()=>{_t();let e=E,t=e?.world.local(nt.man.lat,nt.man.lng);if(!e||!t||Xr())return;let n=7,r=()=>(n=n*16807%2147483647)/2147483647,i=3*Math.PI/2,a=[-150,-105,-62,58,96,140].map(e=>({dz:e,dx:(r()-.5)*18,next:r()*6})),o=[-420,-180,40,260,470].map(e=>({dz:e,dx:-700-r()*260,next:r()*4})),s=performance.now(),c=40,l=()=>{if(!E||E!==e||H?.stop!==`person`){_t();return}let n=performance.now(),l=Math.min(3,(n-s)/1e3);s=n;let d=[];for(let e of a)(e.next-=l)<=0&&(e.next=9+r()*9,d.push({x:t.x+e.dx-1.2,y:t.y-.2,z:t.z+e.dz,yaw:i,width:.6,count:3,size:2.6,life:34,push:3.5,after:r()*.6}));for(let e of o)(e.next-=l)<=0&&(e.next=5+r()*6,d.push({x:t.x+e.dx,y:t.y,z:t.z+e.dz+(r()-.5)*80,yaw:Math.PI/2,width:40,count:5,size:5.5,life:46,push:4}));(c-=l)<=0&&(c=40,d.push(...u.map(e=>({...e,after:0})))),d.length&&e.smokeNow(d)},u=[[-260,-320],[-120,-200],[30,-380],[170,-240],[320,-300],[-200,-110],[140,-90],[-60,-520],[260,-560],[-340,40],[300,60]].map(([e,n],r)=>({x:t.x+n,y:t.y+r%3*6,z:t.z+e,yaw:Math.PI/2,width:150,count:9,size:13,life:90,push:0,after:-15-r*5}));e.smokeNow(u),l(),gt=window.setInterval(l,1200)},St=new WeakSet,Tt=e=>{let t=E;if(!t||St.has(t))return;St.add(t);let n=(t,n,r,i,a)=>({pts:[{x:e.x+t,z:e.z+n},{x:e.x+r,z:e.z+i}],width:a});t.tread([n(10,.4,-22,1.2,26),n(5,.2,24,1.5,4.5),n(3.6,2.6,0,1.3,2.6),n(-16,-7,6,-12,3.2)],[n(-18,6,-16.6,6.3,1.9),n(-31,-12,-29.5,-11.4,2.1),n(-9,-14,-7.8,-13.8,1.7),n(12,17,13.4,17.5,1.8),n(-46,3,-44.4,3.4,2.2),n(-62,9,-41,9.6,.6),n(-38,-21,-24,-20.2,.55),n(-11.6,-9.9,-8.4,-8.4,3.5),n(-31,-13,-13.5,-10.6,1.2),n(-16,-15.5,-14.7,-14.8,1.7),n(-7.4,-1.1,-3.6,-.1,4)],[n(.4,-.8,5.5,-.85,.32),n(.4,.8,5.5,.85,.32),n(-4,-9,-11,4,.55),n(-2.68,-8.3,-9.68,4.7,.55)])},Dt=t=>{if(!H)return;t!==`person`&&_t(),clearInterval(it),H.wait(!1);let n=ut;if(ut=t,s.element.classList.toggle(`cg-spusk-ground`,t===`field`||t===`person`),document.documentElement.classList.toggle(`cg-spusk-man`,t===`person`),t===`earth`||t===`country`){let n=!!(E||g.battle),r=!1;n&&pt(!0,()=>r&&(g.freeHeight??0)>650,6e3,160);let i=()=>{if(H?.stop!==t)return;n&&($e(),r=!0,at=!1),ot(),g.release(),g.minard=t===`country`,t===`country`&&(e.need(...Kg),U(()=>import(`./atlasView-CWKamzxU.js`).then(e=>{De??=e}),__vite__mapDeps([0,1]),import.meta.url));let i=()=>{t===`earth`?g.flyFree(47,12,9800,0,0):g.flyFree(56.6,31.8,1600,28,0),x=!0};i(),n&&setTimeout(()=>{H?.stop===t&&i()},1400),lt(t),x=!0};lt(t),n?window.setTimeout(i,260):i();return}g.minard=!1;let r=()=>{if(!H||H.stop!==t)return;at||(at=!0,V.setMinutes(nt.minute));let e=E?.world.local(nt.man.lat,nt.man.lng);if(t===`field`)e&&E?.orbitAt(e.x-320,e.z,1200,30,270),n===`person`&&pt(!0,()=>{let e=E?.pose;return!e||e.y-e.ly>250},7e3);else{n===`field`&&pt(!1,()=>!1,1500);let t=nt.man;e?(E?.see({mode:`walk`,x:e.x+t.from[0],z:e.z+t.from[1],bearing:t.bearing,tilt:t.tilt,eye:1.7,lens:50}),Tt(e),vt()):E?.returnToStreet()}lt(t),x=!0,window.setTimeout(()=>{H?.stop===t&&g.freshPace()},2600)};st()?r():(H.wait(!0),lt(t),E&&g.battle?.id===nt.battle||Ze(nt.battle,void 0,{ground:!0,minute:nt.minute}),window.setTimeout(ht,1600),it=window.setInterval(()=>{st()&&(clearInterval(it),H?.wait(!1),r())},400))},At=null,jt=null,Mt=null,Nt=0,Pt=!1,Ft=null,It,Lt=()=>{Nt++,Pt=!1,Mt&&(Mt.leave(),Mt=null,x=!0,window.__chrono=It),Ft?.remove(),Ft=null},Rt=e=>{let t=At;if(!H||!t)return;let n=Oh(t.spec).find(t=>t.id===e)?.name??``;H.say(t.scene?Ph(t.spec,e,t.scene):{big:n,small:[]})},zt=e=>{let t=e.spaces[0],[n,r,i]=t.eye,[a,o,s]=t.aim,c=Math.hypot(a-n,s-i);return{mode:`room`,space:t.id,x:n,y:r,z:i,bearing:Math.atan2(a-n,-(s-i))*180/Math.PI,tilt:Math.atan2(o-r,c)*180/Math.PI,lens:t.fov??60}},Bt=[],Vt=()=>{for(let e of Bt)e.el.remove();Bt=[]},Ht=()=>{Vt();for(let e of At?.spec.town.marks??[]){let t=document.createElement(`div`);t.className=`cg-ds-mark cg-ds-mark-${e.side}`;let n=document.createElement(`span`);n.textContent=e.name,t.append(document.createElement(`i`),n),jt?.append(t);let r=P(e.lat,e.lng);Bt.push({el:t,v:g.camera.position.clone().set(r[0],r[1],r[2]),side:e.side,dy:e.dy})}},Ut=()=>{if(!Bt.length)return;let e=g.camera,t=innerWidth,n=innerHeight,r=e.position.clone(),i=At?.spec.town.fly[2]??0,a=Math.abs((g.distanceKm??0)-i)<i*.1,o=(jt??s.element).querySelector(`.cg-ds-words`)?.getBoundingClientRect();for(let i of Bt){let s=i.v.dot(r.copy(e.position).sub(i.v))>0;r.copy(i.v).project(e);let c=(r.x+1)/2*t,l=(1-r.y)/2*n,u=i.el.lastElementChild?.offsetWidth??200,d=i.side===`right`?c-8:c-u-28,f=i.side===`right`?c+u+28:c+8,p=l+Math.min(0,i.dy)-14,m=l+Math.max(0,i.dy)+14,h=!!o&&d<o.right+12&&f>o.left-12&&p<o.bottom+12&&m>o.top-12,g=a&&!h&&s&&r.z<1&&c>0&&c<t&&l>0&&l<n;i.el.style.opacity=g?`1`:`0`,g&&(i.el.style.transform=`translate3d(${c.toFixed(1)}px, ${l.toFixed(1)}px, 0)`,i.el.style.setProperty(`--dy`,`${i.dy}px`))}},Wt=e=>{let t=At,n=H;if(!n||!t)return;let r=Oh(t.spec).find(t=>t.id===e),i=Rr.find(e=>e.id===t.spec.route);if(!r||!i)return;let a=r.fly,o=!!D&&O===i.id,s=!!Mt,c=o||s;if(jt?.classList.toggle(`cg-ds-in-scene`,!a),r.id===`town`?Ht():Vt(),g.riversQuiet=r.id===`town`,document.documentElement.classList.toggle(`cg-spusk-man`,!a),a){let t=!c;c&&pt(!0,()=>t&&(g.freeHeight??0)>Math.min(600,a[2]*.5),6e3,160);let n=()=>{g.flyFree(a[0],a[1],a[2],a[3],a[4]),x=!0},r=()=>{if(H?.stop===e){if(c){let e=ri(i);Lt(),o&&ki(),e&&!Xr()&&g.riseFrom(e[0],e[1]),t=!0,F(`#spusk-`+i.id)}g.release(),g.minard=!1,n(),c&&setTimeout(()=>{H?.stop===e&&n()},1400),Rt(e)}};Rt(e),c?window.setTimeout(r,260):r();return}if(!r.sight&&t.spec.lab){if(Rt(e),s)return;let r=++Nt,i=document.createElement(`div`);Ft?.remove(),Ft=i,i.className=`cg-lab-host`,document.body.append(i),pt(!1,()=>Pt||r!==Nt,2e4,420),n.wait(!0),window.setTimeout(()=>{r===Nt&&H?.stop===e&&(o&&ki(),It=window.__chrono,U(()=>import(`./lomonosov-vsIJEMUI.js`).then(e=>e.laboratory(i,t.spec.lab)),__vite__mapDeps([2]),import.meta.url).then(t=>{r!==Nt||H?.stop!==e?(t.leave(),window.__chrono=It):(Mt=t,Pt=!0)}).catch(e=>{console.error(e),Pt=!0}).finally(()=>{r===Nt&&H?.wait(!1)}))},260);return}s&&Lt(),Rt(e);let l=()=>{let n=D,i=t.scene;n?.see&&i&&H?.stop===e&&(n.arriving?window.setTimeout(l,400):n.see(r.sight?{mode:`room`,...r.sight}:zt(i)))};o?l():(n.wait(!0),Ni(i,`#spusk-`+i.id+(r.sight&&r.sight.space!==t.scene?.spaces[0]?.id?`~s=`+r.sight.space:``)).finally(()=>{H?.wait(!1),Rt(e),window.setTimeout(()=>g.freshPace(),2600),r.sight&&l()}))},Gt=t=>{let n=t?Dh[t]:void 0;if(H&&(At?.spec.route??``)===(n?.route??``)){(At?Wt:Dt)(H.stop);return}if(H&&Kt(),At=n?{spec:n,scene:null}:null,n?document.documentElement.dataset.ladder=n.route:delete document.documentElement.dataset.ladder,n&&(jt=document.createElement(`div`),jt.className=`cg-spusk cg-ds-float`,s.element.parentElement.append(jt)),H=n?new Eh(jt,{go:Wt,leave:()=>Kt()},Oh(n)):new Eh(s.element,{go:Dt,leave:()=>Kt()}),n){s.element.classList.add(`cg-spusk`),document.documentElement.classList.add(`cg-spusk-on`),g.descent=!0,Jt.set(null,[]);let t=Rr.find(e=>e.id===n.route)?.year??0,r=e=>Number((e??``).slice(0,4)),i=e.chapters.map((e,t)=>({c:e,i:t})).filter(({c:e})=>!(r(e.date.start)<=t&&r(e.date.end??e.date.start)>=t));rt=document.createElement(`style`),rt.textContent=[...i.map(({i:e})=>`.cg-spot[data-chapter="${e}"]`),...[...e.fields.values()].filter(e=>r(e.date.start)!==t).map(e=>`.cg-spot[data-battle="${e.id}"]`),`.cg-pin[data-year]:not([data-year="${t}"])`,`.cg-pin-group`,`.cg-pin:not(.cg-pin-time)`,`.cg-fig-scene`].map(e=>`${e}:is(.cg-spot-on,.cg-pin-on,.cg-fig-on)`).map(e=>`:root.cg-spusk-on ${e}`).join(`,`)+`{opacity:0!important;pointer-events:none!important;transition:opacity .6s}:root.cg-spusk-on .cg-fig{opacity:0!important;pointer-events:none!important}`,document.head.append(rt),Dr=!1,h.pause(),qt[n.route]?.().then(e=>{At?.spec===n&&(At.scene=e,H&&Rt(H.stop))}),Wt(`earth`);return}s.element.classList.add(`cg-spusk`),document.documentElement.classList.add(`cg-spusk-on`),g.descent=!0,Jt.set(null,[]);let r=e=>Number((e??``).slice(0,4)),i=e.chapters.map((e,t)=>({c:e,i:t})).filter(({c:e})=>!(r(e.date.start)<=1812&&r(e.date.end??e.date.start)>=1812&&d(e.date.start)<=nt.jdn)),a=[...e.fields.values()].filter(e=>r(e.date.start)!==1812||d(e.date.start)>nt.jdn);rt=document.createElement(`style`),rt.textContent=[...i.map(({i:e})=>`.cg-spot[data-chapter="${e}"]`),...a.map(e=>`.cg-spot[data-battle="${e.id}"]`),`.cg-pin[data-year]:not([data-year="1812"])`,`.cg-fig-scene`].map(e=>`${e}:is(.cg-spot-on,.cg-pin-on,.cg-fig-on)`).map(e=>`:root.cg-spusk-on ${e}`).join(`,`)+`{opacity:.16!important;transition:opacity .6s}`,document.head.append(rt),e.need(...de).then(()=>{H&&lt(H.stop)}),Dt(`earth`)},Kt=()=>{dt?.remove(),dt=null,_t(),H&&(clearInterval(it),Lt(),Vt(),g.riversQuiet=!1,delete document.documentElement.dataset.ladder,H.dispose(),H=null,At=null,jt?.remove(),jt=null,g.minard=!1,g.descent=!1,s.element.classList.remove(`cg-spusk`,`cg-spusk-ground`),document.documentElement.classList.remove(`cg-spusk-on`,`cg-spusk-man`),rt?.remove(),rt=null,/^#spusk(?:-|$)/.test(location.hash)&&history.replaceState(null,``,location.pathname+location.search),x=!0)},Jt=new lp;g.addLayer(Jt.group);let Yt=t=>e.pkg.factions.find(e=>e.id===t)?.color??`parchment`,Xt=t=>{t!==void 0&&Number.isFinite(t)&&Math.floor(t)!==Math.floor(h.frame.day)&&(et(),g.release(),h.flyTo(e.tOfDay(Math.floor(t)+.5)),x=!0)},Zt=null,Qt=null,en=document.createElement(`p`);en.className=`cg-sheet-wait`,en.textContent=`Загружается…`;let tn=()=>Qt??=Promise.all([e.need(...de),U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.i),__vite__mapDeps([0]),import.meta.url)]).then(([,{mountLinks:t}])=>{let n=t(s.element,e,{go:(t,n,r)=>{let i=n.basis.from!==void 0&&Number.isFinite(n.basis.from)?n.basis.from:r.from;switch(t.kind){case`chapter`:{let n=e.chapters.find(e=>e.id===t.id);return n&&(et(),g.release(),h.flyTo(n.timelineStart),x=!0),!0}case`battle`:return g.battle?.id!==t.id&&Ze(t.id),!0;case`line`:{let t=n.relation===`line-of`?e.battles.get(n.basis.record.split(`/`)[1]??``):void 0;return t&&(g.battle?.id===t.id?V.setMinutes(Number(n.basis.note.slice(0,2))*60+Number(n.basis.note.slice(3,5))):Ze(t.id,n.basis.note?.slice(0,5))),!0}case`lesson`:{let n=e.pkg.lessons?.find(e=>e.id===t.id);return n?.kind===`ground`&&n.battleId&&o.some(e=>e.battleId===n.battleId)&&(g.battle?.id===n.battleId?ke():Ze(n.battleId,n.minute,{ground:!0})),!0}case`person`:{Xt(i);let n=e.personAt(t.id,i??h.frame.day)?.at;return n&&g.glance(n.lat,n.lng),x=!0,!0}case`place`:case`node`:case`event`:case`fire`:case`region`:return Xt(i),r.at&&g.glance(r.at.lat,r.at.lng),x=!0,!0;default:return!0}},arcs:(e,t)=>{Jt.set(g.battle?null:e,t.map(e=>({lat:e.at.lat,lng:e.at.lng,color:e.relation===`led-to`?`gold`:e.to.kind===`person`||e.to.kind===`unit`?Yt(e.side):e.to.kind===`place`?`gold`:`parchment`}))),x=!0},read:e=>{let t=e.kind===`node`?{kind:`doc`,id:e.id}:e.kind===`person`||e.kind===`unit`||e.kind===`battle`||e.kind===`event`?{kind:e.kind,id:e.id}:null;t&&Yn(e=>e.go(t))},touched:S},{subject:()=>{if(g.battle)return{kind:`battle`,id:g.battle.id};let t=h.frame,n=Math.floor(t.day);if(g.following?.kind===`person`)return{kind:`person`,id:g.following.id};let r=[...e.fields.values()].find(e=>d(e.date.start)<=n&&n<=d(e.date.end??e.date.start));if(r)return{kind:`battle`,id:r.id};let i=e.chronicle.find(e=>e.title===t.key.what&&e.date.start===t.key.beat.date?.start);return i?{kind:`event`,id:i.id}:{kind:`chapter`,id:t.key.chapter.id}},launcher:!1});return n.element.querySelector(`.cg-links-close`)?.addEventListener(`click`,()=>{c.current===`links`&&c.close()}),Zt=n,c.renew(`links`),n},e=>{throw Qt=null,e}),nn=(e,t)=>{E&&g.battle?.id===e?E.showThing({id:t,hand:!1,used:!1}):(R=t,g.battle?.id===e?ke():Ze(e,void 0,{ground:!0}))},an=e=>{tn().then(t=>{t.show(e),t.current&&c.open(`links`)},()=>{})},fn=null,pn=()=>fn?.moment({chapterId:h.frame.key.chapter.id,battleId:g.battle?.id??null,minute:g.battle?V.value:0}),hn=()=>{yt[r]&&Promise.all([hp((window.__CHRONO_TEX??`tex/`)+yt[r]).then(e=>e.ok?e.json():null),U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.D),__vite__mapDeps([0]),import.meta.url),U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.a),__vite__mapDeps([0]),import.meta.url)]).then(([t,{readFinds:n},{mountFinds:r}])=>{let i=n(t);i.length&&(fn=r(s.element,e,i,{camera:g.camera,canvas:s.canvas,heightKm:()=>g.battle?0:g.distanceKm,next:e=>an(e),dirty:()=>{x=!0},busy:()=>!!gn||!!xn?.open,toThing:(e,t)=>nn(e,t)}),pn(),fn.filming(A),E&&fn.ground(E.world))}).catch(()=>{})},gn=null;s.element.addEventListener(`click`,e=>{if(!gn||e.target?.closest(`button,a,input,select,textarea,aside,section,nav,header,footer`))return;let t=E?E.world.touch(e.clientX,e.clientY):up(g.camera,s.canvas,e.clientX,e.clientY);t&&gn(t)},!0);let _n=null,yn=()=>{let e=E?.world.relief;if(!e||!_n)return null;let{sight:t,where:n}=_n;return(r,i)=>{let a=e.toLocal(r.lat,r.lng),o=e.toLocal(i.lat,i.lng);if(!e.contains(a.x,a.z)||!e.contains(o.x,o.z))return null;let s=t(e,null,a.x,a.z,r.above,o.x,o.z,i.above);return{visible:s.visible,blocker:s.blocker,where:n(s),hiddenAt:s.at>=1e3?`${(s.at/1e3).toFixed(1).replace(`.`,`,`)} км`:`${Math.round(s.at/10)*10} м`}}},bn=()=>{Promise.all([Cn(),e.need(`lessons`),E?U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.p).then(e=>{_n=e}),__vite__mapDeps([0]),import.meta.url):null]).then(([t])=>{let n=g.battle,r=new Map((e.pkg.lessons??[]).filter(e=>e.battleId===n?.id).flatMap(e=>(e.perspectives??[]).filter(e=>e.who).map(e=>[e.who,e.eye])));t.next({t:h.t,battleId:n?.id??null,see:yn(),eyeAbove:e=>r.get(e.who)??1.7}),S()},()=>{})},xn=null,Sn=null,Cn=()=>Sn??=Promise.all([e.need(...qg),U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.r),__vite__mapDeps([0]),import.meta.url)]).then(([,{mountPauses:t}])=>xn=t(s.element,e,{pause:()=>{h.pause(),x=!0},play:()=>{h.play(),x=!0},pickOnGlobe:e=>{gn=e,s.element.classList.toggle(`cg-pause-pick`,!!e)},glance:(e,t)=>{g.glance(e,t),x=!0},mark:(e,t)=>{Jt.set(e??t,t?[{lat:t.lat,lng:t.lng,color:`gold`}]:[]),x=!0},links:e=>an(e),lesson:()=>er,touched:S}),e=>{throw Sn=null,e}),wn=()=>{let e=document.createElement(`p`);return e.className=`cg-sheet-wait`,e.textContent=`Загружается…`,e},Tn=null,En=null,On=wn(),kn=e=>{e.render({chapter:h.frame.chapterIndex,battle:g.battle?.id??null,ground:!!E,following:g.following?.kind===`person`?g.following.id:null}),fn&&e.element.append(fn.counter)},Mn=()=>En??=U(async()=>{let{Contents:e}=await import(`./parts-CnqWEWN1.js`).then(e=>e.o);return{Contents:e}},__vite__mapDeps([0]),import.meta.url).then(({Contents:t})=>Tn=new t(e,o.map(e=>({battleId:e.battleId,name:e.name})),{chapter:t=>{c.close(),et(),g.release(),h.flyTo(e.chapters[t].timelineStart),S()},plan:e=>{Ze(e),S()},ground:(e,t,n)=>{Ze(e,n,{ground:!0,eyes:t??``}),S()},lessons:()=>c.open(`lessons`),follow:e=>{et(),C.matches&&c.close(),g.follow({kind:`person`,id:e}),tt.set(g.currentLevel,g.following),S()},person:e=>Yn(t=>t.go({kind:`person`,id:e})),place:(e,t)=>{et(),C.matches&&c.close(),g.flyFree(e,t,220,38),S()},scene:e=>{c.close(),Ue(e),S()}},Qh(r,Object.keys(vn.eras)).map(e=>({title:e.title,years:e.years,href:$h(e.id,vn.default,location.search)}))),e=>{throw En=null,e});c.add({id:`contents`,label:`Что посмотреть`,short:`Обзор`,order:10,more:()=>!!g.battle,panel:()=>Tn?.element??On,hint:`Главы фильма, поля по часам, земля 1:1, уроки — и как управлять камерой`,open:()=>{Tn?kn(Tn):Mn().then(e=>{kn(e),c.current===`contents`&&c.renew(`contents`)},()=>{On.textContent=`Не загрузилось: проверьте соединение`})}}),c.add({id:`links`,label:`Связи`,order:47,more:()=>!0,panel:()=>Zt?.element??en,hint:`С чем связано то, что на экране: люди, места, документы, сражения`,open:()=>{tn().then(e=>{c.current===`links`&&!e.current&&e.toggle()},()=>{en.textContent=`Связи не загрузились: проверьте соединение`})},close:()=>Zt?.hide()});let Nn=new Lp(e);c.add({id:`source`,label:`Источник`,order:97,transient:!0,panel:Nn.element}),document.addEventListener(Tp,e=>{Nn.show(e.detail),c.open(`source`)});let Pn=wn(),Fn=null,In=null;c.add({id:`about`,label:`О проекте`,title:`О проекте и источниках`,order:99,more:()=>!0,panel:()=>Fn?.element??Pn,hint:`Как читать источники, как сделан фильм, откуда карта и рельеф, лицензии`,open:()=>{Fn?Fn.draw():In??=U(async()=>{let{About:e}=await import(`./about-Cmk_bjag.js`);return{About:e}},[],import.meta.url).then(({About:t})=>{Fn=new t(e,o),c.renew(`about`),Fn.draw()},e=>{In=null,console.error(e),Pn.textContent=`«О проекте» не загрузилось: проверьте соединение`})}});let Ln=wn(),Rn=(e,t)=>()=>Yn(n=>{c.current===e&&(c.renew(e),n.toggle(!0,c.button(e)??void 0,t))}),zn=null,Bn=null,Vn=wn();c.add({id:`lessons`,label:`Урок`,order:20,panel:()=>zn?.panel??Vn,shown:()=>{let e=!!E?.panels.lesson,t=c.button(`lessons`)?.querySelector(`.cg-dt-l`);return t&&(t.textContent=e?`Маршрут`:`Урок`),!e||!!zn?.editing},hint:`Маршруты урока: остановки, пауза мира, указка и прожектор, свой маршрут ссылкой; уроки за три минуты`,open:()=>{zn||Wi().then(()=>c.renew(`lessons`),()=>{Vn.textContent=`Не загрузилось: проверьте соединение`})}}),c.add({id:`hours`,label:`Часы боя`,short:`Часы`,order:30,panel:V.element,shown:()=>V.active&&!A,hint:`Фаза этого часа, все фазы по часам, ключ плана`,open:()=>requestAnimationFrame(()=>V.reveal())}),c.add({id:`sync`,shown:()=>![`bastille`,`senate-1825`].includes(g.battle?.id??``),label:`В это же время`,short:`Сейчас`,order:50,more:()=>!!g.battle,panel:()=>v?.element??Ln,room:!0,hint:`Что ещё происходило в этот момент: документы, свидетели, отклики со всех мест (на глобусе — клавиша S)`,open:Rn(`sync`,{kind:`day`}),close:()=>v?.toggle(!1)}),c.add({id:`library`,label:`Библиотека`,order:60,more:()=>!0,panel:()=>v?.element??Ln,room:!0,hint:`Читальный зал: учебник, статьи, архив, атлас эпохи`,open:Rn(`library`,{kind:`index`,what:`textbook`}),close:()=>v?.toggle(!1)});let Hn=document.createElement(`b`);c.button(`sync`)?.append(Hn);let Un=-1,Wn=null;function Gn(t=h.frame.chapterIndex){let n=e.chapters[t],i=n?l(Math.floor(e.dayOfT(n.timelineStart))).y-60:-1/0,a=n?l(Math.floor(e.dayOfT(n.timelineEnd))).y+60:1/0;return(vn.routes[r]??[]).filter(e=>e.engine===`room`&&e.at&&qt[e.id]&&e.year>=i&&e.year<=a).map(e=>({id:`tm:`+e.id,name:e.title,count:0,lat:e.at[0],lng:e.at[1],kind:`time`,badge:e.year<0?`${-e.year} до н. э.`:String(e.year)}))}function Kn(t){if(v){v.update(t);return}if(t.chapterIndex===Un)return;Un=t.chapterIndex;let n=e.gridOf(Un).length;Hn.textContent=n?String(n):``,c.button(`sync`)?.classList.toggle(`cg-dt-empty`,n===0),g.setPins([...wg(e,Un),...Gn(Un)],null),g.measureLabels()}function qn(){return Wn??=U(async()=>{let{Room:e}=await import(`./room-BjyP7l5s.js`);return{Room:e}},__vite__mapDeps([3]),import.meta.url).then(({Room:e})=>(Hn.remove(),$n(e)),e=>{throw Wn=null,e})}let Jn=()=>{(e=>window.requestIdleCallback?window.requestIdleCallback(e,{timeout:3e3}):window.setTimeout(e,1500))(()=>{U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.o),__vite__mapDeps([0]),import.meta.url).catch(()=>{}),U(()=>import(`./room-BjyP7l5s.js`),__vite__mapDeps([3]),import.meta.url).catch(()=>{}),e.need(`synchrony`).catch(()=>{}),Sp(Ae,e.pkg.eraId).then(()=>{x=!0}),hr(),wi().catch(()=>{})}),U(()=>import(`./timeskin-DjdrF5XJ.js`).then(e=>e.a).then(e=>e.warmSkin(g.renderer)),[],import.meta.url).catch(()=>{})};function Yn(e){v?e(v):qn().then(e,e=>{console.error(e),Ln.textContent=`Читальный зал не загрузился: проверьте соединение`})}addEventListener(`keydown`,e=>{D||v||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target instanceof HTMLInputElement||(e.key===`s`||e.key===`S`||e.key===`ы`||e.key===`Ы`)&&(c.open(`sync`),e.preventDefault())});let Xn=null,Zn=null;function Qn(t,n){c.close();let r=h.frame.t;if(h.frame.titles<.99){let n=d(t.day),r=-1;e.beats.forEach((e,t)=>{Math.floor(e.day)<=n&&(r=t)}),r>=0&&(h.pause(),h.scrubTo(e.beats[r].t+1e-6),x=!0)}Zn=r,U(async()=>{let{StoryFilm:e}=await import(`./storyfilm-DAo5XUwV.js`);return{StoryFilm:e}},__vite__mapDeps([4]),import.meta.url).then(({StoryFilm:r})=>{Xn??=new r(s.element,{glance:(e,t)=>{g.glance(e,t),x=!0},pins:(t,n)=>{g.setPins([...t??wg(e,h.frame.chapterIndex),...Gn()],t?n:null),g.measureLabels(),x=!0},arcs:(e,t)=>{Jt.set(e,t.map(e=>({...e,color:`gold`}))),x=!0},picture:t=>Ih(Ae,e.pkg.eraId).then(e=>{let n=e?[...Object.values(e.chapters),...Object.values(e.beats)].flat().find(e=>e.key===t):void 0;return n?{pic:n,url:Ae+n.src}:null}),enter:e=>{e.kind===`field`?Ze(e.id,e.time,e.minute===void 0?void 0:{minute:e.minute}):location.hash=`#ground-`+e.id},left:e=>{Zn!==null&&(h.scrubTo(Zn),Zn=null),s.stale(),c.open(`sync`),e&&Yn(t=>t.showStop(e))}}),Xn.start(t,n),s.stale(),x=!0;let i=s.element.querySelector(`.cg-sf`);i&&!i.dataset.watched&&(i.dataset.watched=`1`,new ResizeObserver(()=>{s.stale(),x=!0}).observe(i))})}let $n=t=>{let n=new t(s.element,c.button(`sync`),e,{glance:(e,t)=>g.glance(e,t),inset:()=>le(),pins:(e,t)=>{g.setPins([...e,...Gn()],t),g.measureLabels()},touched:S,seekDay:t=>{et(),g.release(),h.flyTo(e.tOfDay(t)),x=!0},follow:e=>{et(),g.follow(e),tt.set(g.currentLevel,g.following),C.matches&&c.close(),x=!0},route:e=>{g.setRoute(e),x=!0},battle:(e,t)=>Ze(e,t),ground:(e,t,n)=>{c.close(),Ze(e,t,{ground:!0,eyes:n})},textures:window.__CHRONO_TEX??`tex/`,storyFilm:(e,t)=>Qn(e,t)});return n.onState=(e,t)=>c.mark(e?t.kind===`day`?`sync`:`library`:null),v=n,n.update(h.frame),n},er=!1;function tr(e=!er){er=e,s.element.classList.toggle(`cg-lesson`,e),s.lessonButton.setAttribute(`aria-pressed`,String(e)),g.lesson=e,g.measureLabels(),e&&c.close(),E?.setLesson(e),le(),s.stale(),S()}s.lessonButton.addEventListener(`click`,()=>tr()),c.extras=()=>{let e=[],t=s.tools.querySelector(`.cg-g-clean`);return t&&e.push({label:`Только поле`,run:()=>t.click()}),e.push({label:`Проектор (крупно, для класса)`,run:()=>tr(!0)}),s.home&&e.push({label:`← Subhasta`,run:()=>{},href:s.home.href}),e};let nr=matchMedia(`(pointer: coarse)`).matches,rr=document.createElement(`button`);rr.type=`button`,rr.className=`cg-tool cg-free-btn`;let ir=e=>{rr.textContent=e?`↺ К фильму`:`Облёт`,rr.setAttribute(`aria-pressed`,String(e)),rr.title=e?`Вернуть камеру фильма (Esc)`:`Свободная камера: тяните Землю, колесом или щипком — ближе, двойным касанием — перелёт; камера остаётся там, где её оставили`};ir(!1),rr.addEventListener(`click`,()=>{g.freeFlight?g.leaveFree():g.enterFree(),S()}),s.tools.prepend(rr);let ar=null,or=()=>{if(!ar)return;let t=e.chapters[h.frame.chapterIndex];Ih(Ae,e.pkg.eraId).then(e=>{ar?.set(t?Rh(e,t.id):[]),sr=`-`,cr(h.frame.key)})},sr=``,cr=e=>{let t=Gh(e.chapter.id,e.beat.date)??``;if(t===sr||!ar)return;sr=t;let n=ar.pictures,r=n[Kh(n,t)];s.sceneArt(r?{thumb:Ae+(r.th??r.src),title:zh(r)}:null)},lr=null,ur=()=>lr??=Rr.map(t=>{let n=t.at?null:e.fields.get(t.id)?.centre;return n?{...t,at:[n.lat,n.lng]}:t}),dr=()=>{let e=h.frame;return Yh(ur(),e.where?.coord,l(Math.floor(e.day+.5)).y)};function fr(){let e=dr();e?location.hash=`#ground-`+e.id:s.onSources()}let pr=``,mr=()=>{let e=document.querySelectorAll(`.cg-fig-where`),t=`${h.frame.where?.name??``}|${Math.floor(h.frame.day)}|${e.length}`;if(t===pr)return;pr=t;let n=Xh(dr());for(let t of e)t.title=n,t.setAttribute(`aria-label`,`${t.textContent??``}: ${n}`)};s.onSceneArt=()=>{let e=ar?Kh(ar.pictures,sr):-1;e>=0&&ar.open(e)};let hr=()=>{Ih(Ae,e.pkg.eraId).then(t=>{if(t&&!ar)return U(async()=>{let{PictureViewer:e}=await import(`./pictures-Dry0aEqW.js`);return{PictureViewer:e}},__vite__mapDeps([5]),import.meta.url).then(({PictureViewer:t})=>{ar=new t(s.element,Ae,()=>e.chapters[h.frame.chapterIndex]?.title??``),s.tools.prepend(ar.button),or()})}).catch(()=>{})},gr=document.createElement(`p`);gr.className=`cg-free-hint`,gr.setAttribute(`aria-live`,`polite`),gr.textContent=nr?`Облёт: ведите — вращать Землю · щипок — ближе · двумя пальцами — повернуть и наклонить · двойное касание — перелёт`:`Облёт: тяните — вращать Землю · колесо — ближе · правой кнопкой — повернуть и наклонить · двойной щелчок — перелёт · Esc — к фильму`,s.element.append(gr);let _r=0,vr=document.createElement(`section`);vr.className=`cg-spotcard`,vr.hidden=!0,vr.setAttribute(`role`,`dialog`),s.element.append(vr);let yr=null;function br(){yr&&(yr=null,g.spots.active=null,vr.hidden=!0,x=!0)}function xr(t){yr=t,g.spots.active=t.id;let n=t.battleId?e.fields.get(t.battleId):void 0,r=t.chapter===void 0?void 0:e.chapters[t.chapter];g.flyFree(t.lat,t.lng,n?Math.max(60,n.extentKm*12):180,40);let i=n?.name??r?.title??t.name,a=document.createElement(`p`);a.className=`cg-spotcard-kick`,a.textContent=[r?`Глава ${yg(r.order)} «${r.title}»`:``,n?y(n.date.start,n.date.end,` г.`,e.dual):r?.dateDisplay??``].filter(Boolean).join(` · `);let o=document.createElement(`h3`);o.textContent=i;let s=document.createElement(`button`);s.type=`button`,s.className=`cg-spotcard-x`,s.textContent=`×`,s.setAttribute(`aria-label`,`Закрыть карточку`),s.addEventListener(`click`,()=>br());let l=document.createElement(`div`);l.className=`cg-spotcard-acts`;let u=(e,t,n=!1)=>{let r=document.createElement(`button`);r.type=`button`,r.textContent=e,n&&(r.className=`cg-spotcard-go`),r.addEventListener(`click`,()=>{t(),S()}),l.append(r)};n&&j(n.id)&&u(`Земля 1:1`,()=>{br(),Ze(n.id,void 0,{ground:!0})},!0),n&&u(`План по часам`,()=>{br(),Ze(n.id)}),u(`В это же время`,()=>{g.release(),h.flyTo(n?e.tOfDay(d(n.date.start)+.5):r.timelineStart),c.open(`sync`)}),r&&u(`Глава фильма`,()=>{br(),g.leaveFree(),h.flyTo(r.timelineStart)});let f=document.createElement(`p`);f.className=`cg-spotcard-note`,f.textContent=n&&!j(n.id)?`Земля 1:1 — в работе.`:``,f.hidden=!f.textContent,vr.replaceChildren(s,a,o,l,f),vr.setAttribute(`aria-label`,i),vr.hidden=!1,vr.style.visibility=`hidden`,x=!0}let Sr=()=>{if(!yr)return;let e=g.spots.anchor(yr.id);if(!e){vr.style.visibility=`hidden`;return}let t=vr.offsetWidth,n=vr.offsetHeight,r=s.top.getBoundingClientRect().bottom+10,i=Math.min(innerWidth-t-10,Math.max(10,e.x-t/2)),a=e.y-n-26;a<r&&(a=e.y+26),vr.style.transform=`translate3d(${Math.round(i)}px, ${Math.round(a)}px, 0)`,vr.style.visibility=`visible`};g.onFree=e=>{s.element.classList.toggle(`cg-free`,e),ir(e),e&&!Wr?(gr.classList.add(`cg-on`),clearTimeout(_r),_r=window.setTimeout(()=>gr.classList.remove(`cg-on`),7e3)):(br(),gr.classList.remove(`cg-on`)),tt.set(g.currentLevel,g.following),s.stale(),x=!0},s.lessonExit.addEventListener(`click`,()=>tr(!1)),addEventListener(`keydown`,e=>{if(D||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target?.closest?.(`input,textarea,select`))return;let t=e.key.toLowerCase();t===`h`||t===`р`?(tr(),e.preventDefault()):(t===`l`||t===`д`)&&!E?(tn().then(e=>e.toggle(),()=>{}),e.preventDefault()):e.key===`?`||e.key===`,`?(xn?.open?xn.hide():bn(),e.preventDefault()):t===`escape`&&er?(tr(!1),e.preventDefault()):t===`escape`&&g.freeFlight?(yr?br():g.leaveFree(),e.preventDefault(),S()):(t===`pagedown`||t===`pageup`)&&g.battle&&!E&&(Je(t===`pagedown`?1:-1),e.preventDefault())}),s.onQuote=e=>Yn(t=>t.openNode(e)),s.onSources=()=>c.open(`sync`);let Cr=document.createElement(`button`);Cr.type=`button`,Cr.className=`cg-tool cg-follow-chip`,Cr.hidden=!0,Cr.addEventListener(`click`,()=>{g.setLevel(`globe`),tt.set(g.currentLevel,g.following),S()}),s.tools.prepend(Cr);let wr=``,Tr=()=>{let t=g.following,n=t?`${t.kind}:${t.id}`:``;if(n===wr)return;wr=n;let r=t?t.kind===`person`?e.roster.get(t.id)?.short??``:e.tracks.find(e=>e.id===t.id)?.label??``:``;Cr.hidden=!r;let i=document.createElement(`span`);i.className=`cg-long`,i.textContent=`Следую: `,Cr.replaceChildren(i,`${r} ×`),Cr.title=`Камера ведёт его по дням фильма, по записям пакета. Нажмите — отпустить камеру`,s.element.classList.toggle(`cg-following`,!!r),c.current===`contents`&&c.open(`contents`)};s.extraKeep=()=>{we();let e=[],t=c.rect;t&&e.push({x:t.left,y:t.top,w:t.width,h:t.height});let n=s.element.querySelector(`.cg-entry`),r=s.element.querySelector(`.cg-chip-alt`),i=s.element.querySelector(`.cg-story-film .cg-sf`);for(let t of[H?.element??null,i,tt.element,V.strip,Zt?.element,xn?.element,_e.shown?_e.element:null,n,r]){if(!t||t.hidden)continue;let n=t.getBoundingClientRect();n.width&&e.push({x:n.left-8,y:n.top-6,w:n.width+16,h:n.height+12})}return e},b=new Pg(s.element,e,h,{touched:S,release:()=>g.release(),zoom:(e,t,n)=>{g.zoomBy(e,t,n),x=!0},field:()=>!!g.battle||g.freeFlight});let Er=new Vg(s.timeline,e,{scrub:e=>{g.release(),h.scrubTo(e)},fly:e=>{g.release(),h.flyTo(e)},step:e=>{g.release(),h.step(e)},toggle:()=>{g.release(),h.toggle()},touched:S,scene:e=>Ue(e)}),Dr=!1,Or=new ag(s.element,e,new Set(o.filter(e=>e.door!==!1).map(e=>e.battleId)),{watch:()=>{et(),v?.toggle(!1),g.release(),Dr=!0,h.flyTo(0),S()},ground:e=>{h.pause(),v?.toggle(!1),Ze(e,void 0,{film:!0}),S()}}),kr,Ar=!1;s.canvas.addEventListener(`pointerdown`,S),addEventListener(`resize`,()=>{D||(g.resize(),le(),x=!0)}),s.canvas.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),s.fail(`Графика была сброшена системой. Обновите страницу.`,!0)}),s.canvas.addEventListener(`webglcontextrestored`,()=>location.reload());let jr=-1,Mr=performance.now(),Nr=0,Pr=!1,Fr=0,Ir=null,Lr=t=>{requestAnimationFrame(Lr);let n=zn?.playing;if(n?.openingTeacher||!$m(t,Fr))return;if(n?.teacherOpen&&!D&&!E){if(Ir||(Ir=new hh(g.renderer.getContext()),Ir.submit(0)),!Ir.ready())return}else Ir&&=(Ir.dispose(),null);Fr=t;let r=Math.min(.1,(t-Mr)/1e3);if(Mr=t,kr?.active)return;(E||D)&&kr?.place(!1,!1);let i=Ti.reading&&!Br&&!!hi.dataset.ready;if(Mt)return;if(D){D.draw(t,i);return}if(E){i||Ie(r),E.frame(t,i),Ti.project(E.projection,A||!!Ge?.open||!!Br||!!c.current),pi(A||!!Ge?.open||!!Br||!!c.current||er||!!N||i);return}if(!Wr&&(Br||Oe===z))return;if(!g.ready){Pi||Ii();return}if(Dr&&!h.busy&&(Dr=!1,h.play(),x=!0),Pr&&(x=!0),!x&&!h.busy&&!g.handActive&&!g.steering&&!g.refining)return;x=!1,Pr=!0;let a=h.update(r);s.update(a),Ce(a),Or.update(a,h.playing||Dr);let o=(g.battle?.id??a.key.chapter.id)===`borodino`;if(o&&!Ar&&(Ar=!0,U(()=>import(`./parts-CnqWEWN1.js`).then(e=>e.l).then(e=>{kr=e.courierDoor(s.element,Or.element),x=!0},()=>{Ar=!1,s.stale()}),__vite__mapDeps([0]),import.meta.url)),kr?.place(o&&!er&&!c.current&&!i&&!Br&&!Ge?.open,!!g.battle),Kn(a),Zt?.update(a.day),xn?.update(a,h.playing),pn(),!Sn&&h.playing&&Cn().catch(()=>{}),Er.update(a,h.playing),g.draw(At&&H?{...a,air:{...a.air,saturation:a.air.saturation*.74,exposure:a.air.exposure*.88}}:a,r,s.keep()),At&&H&&Ut(),Ir?.submit(0),Wr&&Gr&&!Jr){let e=g.diveProgress;Gr.style.opacity=(e<=.5?0:e>=.97?1:(e=>e*e*(3-2*e))((e-.5)/.47)).toFixed(3)}Nr||(Nr=Date.now(),hn(),Jn()),Tr(),Sr(),tt.height(g.distanceKm),fn?.frame(),cr(a.key),mr(),a.chapterIndex!==jr&&(jr=a.chapterIndex,or(),v?.open||g.battle||Xe||Ti.reading||F(`#${e.chapters[jr].id}`)),Pr=!1},Rr=(vn.routes[r]??[]).filter(t=>t.engine!==`field`||j(t.id)&&e.fields.has(t.id)),zr=e=>Rr.find(t=>[t.id,...t.aliases??[]].some(t=>e.split(`~`)[0]===`#ground-`+t)),Br=``,Vr=0,Hr=0,Ur=0,Wr=!1,Gr=null,Kr=0,qr=0,Jr=!1,Yr=0,Xr=()=>document.hidden||matchMedia(`(prefers-reduced-motion: reduce)`).matches,Zr=e=>e<0?`${-e} до н. э.`:String(e),Qr=(e=520)=>{clearTimeout(qr),++Kr;let t=Gr;if(Gr=null,!t)return;let n=getComputedStyle(t).opacity;t.getAnimations().forEach(e=>e.cancel()),t.animate([{opacity:n},{opacity:0}],{duration:e,easing:`ease-out`,fill:`forwards`}).finished.then(()=>t.remove(),()=>t.remove())};function $r(e){clearTimeout(qr),++Kr;let t=Gr;if(t||(t=Gr=document.createElement(`div`),t.className=`cg-cloud`,t.setAttribute(`aria-hidden`,`true`),t.style.cssText=`position:fixed;inset:0;z-index:60;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 46%,#f3f5f6 0%,#dfe5ea 46%,#b9c4cd 100%)`,document.body.append(t)),t.replaceChildren(),e){let n=document.createElement(`p`),r=document.createElement(`span`),i=document.createElement(`span`),a=document.createElement(`span`);n.style.cssText=`position:absolute;left:50%;top:46%;translate:-50% -50%;margin:0;display:grid;justify-items:center;gap:.9rem;width:max-content;max-width:88vw;text-align:center;text-wrap:balance;color:rgba(7,9,13,.8);opacity:0;transition:opacity .7s ease .45s`,r.textContent=e.title,r.style.cssText=`font:500 clamp(1.7rem,3.4vw,3.2rem)/1.05 var(--serif);letter-spacing:.03em`,i.style.cssText=`width:3.2rem;height:1px;background:rgba(7,9,13,.34)`,a.textContent=e.note,a.style.cssText=`font:500 max(.68rem,10px)/1 var(--mono);letter-spacing:.26em;color:rgba(7,9,13,.58)`,n.append(r,i,a),t.append(n)}return t}let ei=(e,t=2e4)=>{e.getAnimations().forEach(e=>e.cancel()),e.style.opacity=`1`;let n=e.firstElementChild;n&&(n.style.opacity=`1`),clearTimeout(qr),qr=window.setTimeout(()=>Qr(),t)};function ti(e=340,t){let n=$r(t),r=Kr,i=Number(getComputedStyle(n).opacity);return n.getAnimations().forEach(e=>e.cancel()),i<1&&n.animate([{opacity:i},{opacity:1}],{duration:e,easing:`ease-in-out`,fill:`forwards`}),new Promise(t=>window.setTimeout(()=>{let e=Gr===n&&r===Kr;e&&ei(n),t(e)},i<1?e:0))}function ni(e,t=!1,n){if(Xr()){e();return}let r=Ur;ti(340,n).then(n=>{r===Ur?(e(),n&&!t&&Qr(760)):n&&Qr(260)})}let ri=t=>{if(!t)return;if(t.at)return t.at;let n=(e.fields.get(t.id)??e.fields.get(t.id.replace(/-\d+$/,``)))?.centre;return n?[n.lat,n.lng]:void 0};function ii(e,t){if(Xr())return Promise.resolve();if(D||E||g.battle)return ti(340,t).then(()=>{});if(!e||!g.ready||!Nr)return Promise.resolve();let n=++Yr;Wr=!0,x=!0;let r=$r(t);return Jr=Number(getComputedStyle(r).opacity)>.5,Jr&&ei(r),g.dive(e[0],e[1],2800).finally(()=>{n===Yr&&(Wr=!1,Gr===r&&ei(r))})}function ai(e){if(D&&(e.engine===`paris`?D.kind!==`room`:e.engine===`room`&&O===e.id))return Promise.resolve();let t=At&&H?void 0:{title:e.title,note:Zr(e.year)};if(e.engine===`room`&&!(g.ready&&Nr)&&!document.hidden){let e=$r(t),n=e.firstElementChild;return n&&(n.style.transition=`none`),ei(e,6e4),oi()}return ii(ri(e),t)}let oi=()=>new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(e,0))));function si(e){let n=Gr?.firstElementChild;if(!n||n.querySelector(`.cg-cloud-line`))return;let r=document.createElement(`span`);r.className=`cg-cloud-line`,r.textContent=t(e),r.style.cssText=`max-width:min(34rem,84vw);font:400 clamp(1.02rem,1.3vw,1.2rem)/1.5 var(--serif);color:rgba(7,9,13,.76);text-wrap:pretty`,n.append(r),Xr()||n.children[1]?.animate([{transform:`scaleX(.25)`,opacity:.35},{transform:`scaleX(1)`,opacity:1}],{duration:1400,direction:`alternate`,iterations:1/0,easing:`ease-in-out`})}let ci=document.createElement(`div`);ci.className=`cg-doors`,ci.style.cssText=`position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden`,ci.hidden=!0,s.element.append(ci);let li=null,ui=[];function di(){ci.replaceChildren(),ci.hidden=!0,ui=[],li=null}let fi=(e,t)=>e<720?{top:Math.min(138,t*.15),right:96,bottom:Math.min(95,t*.1),left:10}:{top:138,right:140,bottom:95,left:34};function pi(e){let t=E,n=t?.projection.relief;if(!t||!n)return;if(li!==t){di(),li=t;let e=Number(g.battle?.date.start.slice(0,4));for(let t of cn(Rr,n,e)){let e=Rr.find(e=>e.id===t.id),n=document.createElement(`button`),r=document.createElement(`span`),i=document.createElement(`em`);n.type=`button`,n.className=`cg-spot`,n.title=`Войти в сцену 1:1`,n.setAttribute(`aria-label`,`${t.title}: войти в сцену 1:1`),n.dataset.door=t.id,r.textContent=t.title,i.style.cssText=`font:500 max(.6rem,9px)/1 var(--mono);font-style:normal;letter-spacing:.14em;color:rgba(242,236,225,.72)`,n.append(document.createElement(`i`),r,i),n.addEventListener(`pointerdown`,e=>e.stopPropagation()),n.addEventListener(`click`,t=>{t.stopPropagation(),Ni(e)}),ci.append(n),ui.push({door:t,el:n,far:i,on:!1,said:``,at:``,w:0,h:0,lift:0})}}let r=e||!ui.length||s.element.classList.contains(`cg-clean`);if(ci.hidden!==r&&(ci.hidden=r),r)return;let i=t.projection.camera,a=ci.clientWidth,o=ci.clientHeight,c=[],l=[...ui].sort((e,t)=>Math.hypot(i.position.x-e.door.x,i.position.z-e.door.z)-Math.hypot(i.position.x-t.door.x,i.position.z-t.door.z));for(let e of l){let t=un(ln({x:e.door.x,y:n.heightAt(e.door.x,e.door.z)+14,z:e.door.z},i.matrixWorldInverse.elements,i.projectionMatrix.elements),a,o,fi(a,o));if(!!t!==e.on&&(e.on=!!t,e.el.classList.toggle(`cg-spot-on`,e.on)),!t)continue;!e.w&&e.el.offsetWidth&&(e.w=e.el.offsetWidth,e.h=e.el.offsetHeight);let r=e.w||22+e.door.title.length*8,s=e.h||26,l=0,u=()=>({x:t.x-8,y:t.y-s/2-l*(s+4),w:r+8,h:s}),d=e=>{let t=u();return t.x<e.x+e.w&&t.x+t.w>e.x&&t.y<e.y+e.h&&t.y+t.h>e.y};for(;l<3&&c.some(d);)l++;c.push(u()),l!==e.lift&&(e.lift=l,e.el.style.setProperty(`--door-lift`,`${l*(s+4)}px`),e.el.classList.toggle(`cg-spot-lifted`,l>0));let f=`translate3d(${t.x}px,${t.y}px,0)`,p=dn(Math.hypot(i.position.x-e.door.x,i.position.z-e.door.z));f!==e.at&&(e.at=f,e.el.style.transform=f),p!==e.said&&(e.said=p,e.far.textContent=p)}}let mi=$t(a,Rr,vn.bundles?.[r]??[],e=>{gi?.close(),e?Ni(e,void 0,N&&e.year===1812?`day`:void 0):ji()},{list:rn(),open:e=>void yi().then(t=>{vi(e),t.open(e)},e=>console.error(e))}),hi=mi.rail,gi=null,_i=null,vi=e=>{e&&(H&&Kt(),g.descent=!0,Dr=!1,h.pause(),c.close(),br(),Re())},yi=()=>_i??=U(async()=>{let{subjects:e}=await import(`./subjects-BmfcWHCW.js`);return{subjects:e}},__vite__mapDeps([6]),import.meta.url).then(({subjects:t})=>gi=t({host:hi.parentElement,fly:e=>{g.release(),g.flyFree(...e),x=!0},point:(e,t)=>{let n=P(e,t),r=g.camera.position.clone().set(n[0],n[1],n[2]),i=r.dot(g.camera.position.clone().sub(r))>0;return r.project(g.camera),i&&r.z<1?[(r.x+1)/2*innerWidth,(1-r.y)/2*innerHeight]:null},into:(e,t,n)=>ii(e,{title:t,note:n}),mist:()=>Xr()?Promise.resolve():ti(340).then(()=>{}),clear:(e=760)=>Qr(e),depth:()=>g.diveProgress,took:(e,t)=>{It=window.__chrono,Ft=e,Mt=t},gave:Lt,rise:(e,t)=>{Xr()||g.riseFrom(e[0],e[1]),g.flyFree(...t),x=!0},address:F,mark:t=>{mi.subject(t),t||(g.descent=!1,g.leaveFree(),F(`#`+e.chapters[h.frame.chapterIndex].id),x=!0)}}),e=>{throw _i=null,e}),bi=e=>{let t=on(e);return t?(Ii().then(()=>{let e=()=>{Nr?yi().then(e=>{vi(t.subject.id),t.trial?e.enter(t.subject.id,t.trial.id):e.current!==t.subject.id&&e.open(t.subject.id)}):setTimeout(e,300)};e()}),!0):!1};function W(e){c.close(),E?.setFilm(!1),E?.returnToStreet(e),re()}function G(){c.close(),E?.setFilm(!0),A&&g.battle&&F(`#film-`+g.battle.id)}let xi=null,Si=null,Ci=null,wi=()=>Si??=U(async()=>{let{europe:e}=await import(`./europe-DiPj8Xhi.js`);return{europe:e}},__vite__mapDeps([0,7]),import.meta.url).then(({europe:t})=>(xi=t(a,e,Rr,Ei),Ci&&=(xi.select(...Ci),null),xi),e=>{throw Si=null,e}),Ti={get reading(){return xi?.reading??!1},project:(...e)=>{xi?.project(...e)},select:(...e)=>{xi?xi.select(...e):(Ci=e,e[0]&&wi().catch(e=>console.error(e)))},open:(...e)=>wi().then(t=>t.open(...e)),close:()=>{xi?.close()}},Ei={get minute(){return V.value},visit:(e,t)=>void Ni(e,void 0,t),sound:e=>E?.sound(e),walk:W,film:G,clear:()=>c.close(),layout:le,address:t=>{t?F(t):E?A&&g.battle?F(`#film-`+g.battle.id):re():D?.address?F(D.address()):D?F(`#ground-`+([`street`,`bread`,`moat`,`square`,`bridge`].includes(g.renderer.domElement.dataset.view??``)?`bastille-1789`:`notre-dame-1789`)):!Br&&!g.battle&&F(`#`+e.chapters[h.frame.chapterIndex].id)},above:()=>{Ge?.open?c.close():Ge?.available?c.open(`tactics`):c.open(`hours`)},seek:e=>{E?.setFilm(!1),V.setMinutes(e),S()}};function Di(e,t=!0){Ti.select(e,!!e&&N===e,t),mi.active(e),Hr=0,hi.dataset.active=e,hi.dataset.maxCalls=`0`,delete hi.dataset.ready,delete hi.dataset.ms}function Oi(e,t){hi.dataset.active!==e||Br&&Br!==e||(t>Hr&&(Hr=t,hi.dataset.maxCalls=String(Hr)),hi.dataset.ready!==e&&(Br===e&&(hi.dataset.ms=String(Math.round(performance.now()-Vr))),Br=``,hi.setAttribute(`aria-busy`,`false`),hi.dataset.ready=e,Wr||Qr()))}function ki(){D&&(D.dispose(),D=null,k=null,O=``,g.resize(),le(),Di(``))}function K(e){E&&(E.switching=e),D?.wait(e)}function Ai(){K(!1),++Ur,Br=``,hi.setAttribute(`aria-busy`,`false`),Qr(260)}function ji(){let t=!D&&!E&&!g.battle?ri(Rr.find(e=>e.id===Br)):void 0;Ai(),t&&Wr?g.undive():t&&g.freeFlight&&g.distanceKm<60&&g.flyFree(t[0],t[1],900,30),s.wait(null),N=``;let n=()=>{let t=D?ri(Rr.find(e=>e.id===O)):void 0;ki(),t&&!Xr()&&g.riseFrom(t[0],t[1]),g.battle?$e():(Re(),F(`#`+e.chapters[h.frame.chapterIndex].id)),Di(``),x=!0,Ii()};D||E?ni(n):n()}let Mi;async function Ni(t,n=`#ground-`+t.id,r,i){let{id:a}=t,o=++Ur;if(!i&&a===hi.dataset.active&&hi.dataset.ready===a&&N===a==(r===`day`))Ai(),r===`film`&&kt(a)?G():r&&r!==`day`?Ti.open(a,r):(Ti.close(),D?(F(n),D.route()):W());else{K(!0),Br=a,Vr=performance.now(),hi.setAttribute(`aria-busy`,`true`),++Ye,++z,Xe=!1,s.wait(null),je=null,h.pause(),Dr=!1;try{if(t.engine===`room`){let e=ai(t);if(g.ready&&Nr||await e,o!==Ur)return;let r=qt[a](),[[{mountRoom:i},s]]=await Promise.all([Promise.all([U(()=>import(`./timemachine-kqrC1OP5.js`).then(e=>e.t),[],import.meta.url),r]),e]);if(o!==Ur||Gr&&!(D&&O===a)&&!(At&&H)&&(si(s.lede.text),await oi(),o!==Ur))return;if(N=``,et(),Re(),br(),c.close(),D&&O!==a&&ki(),g.release(),F(n),Di(a),D)D.wait(!1),D.route();else{let e=Rr.filter(e=>e.engine===`room`).map(e=>({id:e.id,title:e.title,year:e.year,place:e.place??``})),n=At&&H&&At.spec.route===a?Oh(At.spec).find(e=>e.id===H.stop)?.sight:void 0;D=i(hi.parentElement,g.renderer,s,e=>Oi(a,e),e,mn(t,Rr,ri),n?{mode:`room`,...n}:void 0),O=a,k=s}Qr()}else if(t.engine===`paris`){let[e]=await Promise.all([U(()=>import(`./pilot-BuF8ohEK.js`).then(async e=>(Mi??=await e.loadParisPlan(),e)),__vite__mapDeps([0,8]),import.meta.url),ai(t)]);if(o!==Ur)return;D?.kind===`room`&&ki(),N=``,et(),Re(),br(),c.close(),g.release(),F(n),Di(a),D?(D.wait(!1),D.route()):(D=e.mountParis(hi.parentElement,g.renderer,Mi,e=>Oi(a,e)),O=`bastille-1789`)}else{if(await Promise.all([e.need(...Kg),qe(),g.readyField(),U(()=>import(`./atlasView-CWKamzxU.js`).then(e=>{De=e}),__vite__mapDeps([0,1]),import.meta.url),ai(t)]),o!==Ur)return;ki(),N=r===`day`?a:``,Ze(a,void 0,{ground:!0,film:r===`film`&&kt(a),eyes:i?.eyes??``,minute:i?.minutes,arrived:!0})}r&&r!==`day`&&!(r===`film`&&kt(a))&&(Ti.open(a,r),F(`#`+r+`-`+a))}catch(e){if(o!==Ur)return;console.error(e);let n=e?.name===`PlaceBuildError`;n&&!D?ji():Ai();let r=ri(t);Wr?g.undive():r&&!D&&!E&&!g.battle&&g.freeFlight&&g.distanceKm<60&&g.flyFree(r[0],r[1],900,30),s.wait(n?`Это место не открылось. Глобус на месте — выберите другое.`:`Земля не загрузилась. Проверьте соединение.`)}}}let Pi,Fi=0;function Ii(){return Pi??=g.load(e=>s.progress(e)).then(()=>{Fi&&s.recovered(),Fi=0,!D&&!E&&(s.update(h.frame),Kn(h.frame),Er.update(h.frame,!1),Or.update(h.frame,!1)),s.ready(),x=!0}).catch(e=>{console.error(e);let t=Math.min(30,2**++Fi);s.fail(`Рельеф не загрузился. Проверьте соединение — новая попытка через ${t} с.`,!0),setTimeout(()=>{Pi=void 0,x=!0},t*1e3)})}ue();function Li(){let t=xt(location.hash,e.fields),n=t&&Rr.find(e=>e.id===t.id);if(n){g.ready||s.ready(),Ni(n,location.hash,void 0,t);return}let r=Rr.find(e=>e.year===1812&&location.hash===`#day-`+e.id);if(r){g.ready||s.ready(),Ni(r,void 0,`day`);return}let i=Ct(location.hash);if(i){let{id:e,how:t}=i,n=Rr.find(t=>t.id===e);if(n){g.ready||s.ready(),Ni(n,void 0,t);return}if([`tilsit`,`vienna`,`emancipation`,`sevastopol`].includes(e)){!E&&!D&&Ii(),Ti.open(e,t);return}}let a=zr(location.hash);if(a){g.ready||s.ready(),Ni(a,location.hash);return}let c=location.hash,l=++Ur;ki(),Ii().then(()=>{if(l!==Ur)return;m&&c===p&&Yn(e=>e.go(m));let t=wt(c);if(t?.kind===`links`)an(t.ref);else if(t?.kind===`film`){let e=o.find(e=>!t.battle||e.battleId===t.battle);e&&Ze(e.battleId,void 0,{film:!0})}else if(t?.kind===`ground`){let e=o.find(e=>!t.battle||e.battleId===t.battle);e&&Ze(e.battleId,t.time,{ground:!0,eyes:t.eyes})}else t?.kind===`scene`?Ue(t.id):t?.kind===`plan`&&e.fields.has(t.battle)&&Ze(t.battle,t.time);x=!0})}window.addEventListener(`hashchange`,e=>{if(!kr?.restored(e)){{let e=/^#spusk(?:-([\w-]+?))?(?:~.*)?$/.exec(location.hash);if(e){gi?.close(),Ii().then(()=>Gt(e[1]));return}}bi(location.hash)||(gi?.close(),zr(location.hash)||/^#(ground|scene|plan|film|read|day)-/.test(location.hash)?(Ai(),Li()):(D||Br)&&ji())}});let Ri=/^#spusk(?:-([\w-]+?))?(?:~.*)?$/.exec(location.hash);Ri?Ii().then(()=>{let e=()=>{Nr?Gt(Ri[1]):setTimeout(e,300)};e()}):bi(location.hash)||Li();let zi=e=>`${String(Math.floor(e/60)%24).padStart(2,`0`)}${String(Math.floor(e)%60).padStart(2,`0`)}`,Bi=()=>{c.close(),br(),D||E||g.battle||Br?ji():Re()},Vi=()=>{er&&tr(!1)};function Hi(){if(Br||D?.kind!==`room`||!k)return null;let e=D.sight,t=k.spaces.find(t=>t.id===e.space);if(!t)return null;let n=null;for(let r of t.doors){let t=Math.hypot(r.at[0]-e.x,r.at[1]-e.z);(!n||t<n.far)&&(n={door:r,far:t})}return n?{here:t,door:n.door,far:Math.round(n.far*10)/10,next:k.spaces.find(e=>e.id===n.door.to)}:null}let Ui={era:r,ix:e,routes:Rr,film:e=>{Bi(),g.leaveFree(),g.release(),Dr=!1,h.flyTo(e),x=!0},overGlobe:(e,t,n,r,i)=>{Bi(),g.release(),Dr=!1,i!==void 0&&h.flyTo(i),g.flyFree(e,t,n,r),x=!0},open:e=>{c.close(),br();let t=Cg(e);t?(Vi(),Yn(e=>e.go(t))):(F(e),Ai(),Li())},address:()=>location.hash,eyes:(e,t,n)=>!E||g.battle?.id!==e||Br?!1:(V.setMinutes(t),n&&E.eyesOf(n),S(),!0),page:e=>{Vi(),Yn(t=>t.go(e))},glance:(e,t)=>{E||D||(g.glance(e,t),Jt.set({lat:e,lng:t},[{lat:e,lng:t,color:`gold`}]),x=!0)},follow:e=>{E||D||(et(),g.follow({kind:`person`,id:e}),tt.set(g.currentLevel,g.following),x=!0)},take:e=>D?.kind===`room`?(D.take(e),D.hand(),!0):E&&!Br?E.showThing({id:e,hand:!0,used:!1}):!1,minutes:e=>g.battle?(V.setMinutes(e),S(),!0):!1,sheet:e=>{if(e===`pictures`){let e=ar?Kh(ar.pictures,sr):-1;ar?.open(Math.max(0,e))}else Vi(),c.open(e)},hold:e=>{Br||(D?D.kind===`room`&&D.hold(e):E?e?E.hold():E.running||E.toggleLive():g.battle||(e?(Dr=!1,h.pause()):Dr=!0,x=!0))},held:()=>Br?null:D?D.kind===`room`?D.held:null:E?!E.running:g.battle?null:!(h.playing||Dr),placeKey:()=>Br?``:D?`scene:${O}`:E?`ground:${g.battle?.id??``}`:g.battle?`plan:${g.battle.id}`:`globe`,here:()=>{if(D)return{hash:D.address?.()??location.hash,beat:null,title:Rr.find(e=>e.id===O)?.title??``};let e=g.battle;if(e&&E)return{hash:A?`#film-${e.id}`:bt(e,V.value,M),beat:null,title:`${e.name}, ${zi(V.value).replace(/(\d\d)(\d\d)/,`$1:$2`)}`};if(e)return{hash:`#plan-${e.id}-${zi(V.value)}`,beat:null,title:`${e.name}: план`};if(Me)return{hash:`#scene-${Me.rec.id}`,beat:null,title:Me.rec.title};let t=h.frame.key;return{hash:`#${t.chapter.id}`,beat:t,title:t.what||t.chapter.title}},projector:e=>(e!==void 0&&e!==er&&tr(e),er),closeSheet:()=>c.close(),openSheet:()=>{Vi(),c.refresh(),c.open(`lessons`)},shortLessons:()=>{Vi(),Yn(e=>e.go({kind:`index`,what:`lessons`}))},view:()=>{if(Br)return null;if(D)return D.kind===`room`?{on:`room`,view:D.sight}:{on:`pilot`,view:D.sight};if(E)return A?null:{on:`ground`,view:E.sight};if(g.battle)return null;let e=g.freeSight;return e?{on:`globe`,view:{lat:e.lat,lng:e.lng,km:e.distance,pitch:e.pitch,bearing:e.bearing}}:null},hand:()=>E&&!Br&&!A?E.thing:null,showHand:e=>E&&!Br&&!A?E.showThing(e):!1,arriving:()=>!Br&&D?.kind===`room`&&D.arriving,prepare:t=>{let n=Rr.find(e=>e.id===t.id);(e=>{window.requestIdleCallback?window.requestIdleCallback(e,{timeout:4e3}):window.setTimeout(e,1500)})(()=>{t.what===`scene`&&n?.engine===`room`&&qt[t.id]?(U(()=>import(`./timemachine-kqrC1OP5.js`).then(e=>e.t),[],import.meta.url).catch(()=>{}),qt[t.id]().catch(()=>{})):t.what===`scene`&&n?.engine===`paris`?U(()=>import(`./pilot-BuF8ohEK.js`),__vite__mapDeps([0,8]),import.meta.url).catch(()=>{}):(t.what===`field`||t.what===`plan`||t.what===`film`)&&(U(()=>import(`./atlasView-CWKamzxU.js`),__vite__mapDeps([0,1]),import.meta.url).catch(()=>{}),e.need(...Kg).catch(()=>{}))})},door:()=>{let e=Hi();return e?{label:e.door.label,far:e.far,into:e.next?.name??``,inside:e.next?.kind===`interior`&&e.here.kind!==`interior`}:null},enter:()=>{let e=Hi();return!e||D?.kind!==`room`?!1:(D.walk(e.door.at[0],e.door.at[1]),!0)},see:e=>{if(Br)return!1;switch(e.on){case`room`:return D?.kind===`room`&&D.see(e.view);case`pilot`:return D&&D.kind!==`room`?D.see(e.view):!1;case`ground`:return!E||A?!1:(E.see(e.view),S(),!0);case`globe`:return E||D||g.battle?!1:(g.flyFree(e.view.lat,e.view.lng,e.view.km,e.view.pitch,e.view.bearing),x=!0,!0)}}};function Wi(){return Bn??=U(async()=>{let{mountLessons:e}=await import(`./lesson-BWgIF2rC.js`);return{mountLessons:e}},__vite__mapDeps([9]),import.meta.url).then(({mountLessons:e})=>zn=e(Ui),e=>{throw Bn=null,e})}Ug(p)&&Wi().then(e=>e.fromAddress(p).then(t=>{t||e.resume()}),e=>console.error(e)),addEventListener(`hashchange`,e=>{let t=(()=>{try{return new URL(e.newURL).hash}catch{return location.hash}})();!zn&&t.startsWith(`#lesson-`)&&Wi().then(e=>e.fromAddress(t),()=>{})}),document.fonts.ready.then(()=>{g.measureLabels(),le(),x=!0}),requestAnimationFrame(Lr),window.__chrono={ix:e,clock:h,stage:g,lesson:Ui,get room(){return v},get standalone(){return D},readyRoom:qn,dock:c,openSpot:xr,closeSpot:br,seek:e=>{h.scrubTo(e);for(let e=0;e<200;e++)h.update(.05);x=!0},field:Ze,leaveField:$e,get links(){return Zt},get pauses(){return xn},get tactics(){return Ge},get firstFrame(){return Nr},readyLinks:tn,readyPauses:Cn,need:e.need,arcs:Jt,finds:()=>fn,ask:bn,sameTime:ge,ground:()=>E,openGround:ke,closeGround:We,minutes:e=>V.setMinutes(e),openScene:Ue,get scene(){return Me},sceneAt:e=>{B&&(B.target=e,Fe(e))},get shot(){return B?{u:B.u,target:B.target}:null}}}var Yg=document.getElementById(`chrono`);if(Yg&&/^#gagarin(-1961)?$/.test(location.hash))U(async()=>{let{cabin:e}=await import(`./gagarin-1961-CMJI1KFj.js`);return{cabin:e}},[],import.meta.url).then(({cabin:e})=>e(Yg)).catch(e=>{console.error(e),Yg.textContent=`Кабина не загрузилась. Обновите страницу.`});else if(Yg&&/^#(lomonosov(-1752)?|stol-himika(\/[\w-]+)?)$/.test(location.hash))U(()=>import(`./lomonosov-vsIJEMUI.js`).then(e=>e.laboratory(Yg,{hearth:location.hash===`#lomonosov-1752`,free:location.hash.startsWith(`#stol-himika`),sheet:location.hash.split(`/`)[1]})),__vite__mapDeps([2]),import.meta.url).catch(e=>{console.error(e),Yg.textContent=`Лаборатория не открылась. Обновите страницу.`});else if(Yg){let e=window.__CHRONO_ERA&&vn.eras[window.__CHRONO_ERA]?window.__CHRONO_ERA:vn.default,t=vn.eras[e],n=e=>hp(e).then(t=>{if(!t.ok)throw Error(e);return t.json()});(location.hash===`#courier`?U(()=>import(`./courier-C_I96yZI.js`).then(e=>e.startCourier(Yg)),[],import.meta.url):Promise.all([n(t.core),n(vn.world.rivers)]).then(([r,i])=>{let a=vt(r,e=>{let r=t.shelves[e];return r?typeof r==`string`?n(r):Promise.all(r.map(e=>n(e))).then(e=>fe(e)):Promise.resolve({})});if(location.hash===`#bench`)return Promise.all([a.need(...de),U(()=>import(`./bench-DGV3nCDv.js`),__vite__mapDeps([0,10]),import.meta.url)]).then(([,{startBench:e}])=>e(Yg,a.pkg));Jg(a,r,e,_h(i))})).catch(e=>{console.error(e),window.frameElement?.dispatchEvent(new Event(`failed`)),Yg.textContent=`Данные эпохи не загрузились. Проверьте соединение и обновите страницу.`})}export{yc as $,_ as $n,Qr as $t,_p as A,rn as An,ba as At,il as B,V as Bn,Oi as Bt,em as C,ti as Cn,yo as Ct,Np as D,dn as Dn,Ja as Dt,$p as E,jn as En,Ya as Et,Q as F,kt as Fn,Y as Ft,Vc as G,A as Gn,W as Gt,Xc as H,D as Hn,ki as Ht,pl as I,_t as In,J as It,Oc as J,M as Jn,Fn as Jt,zc as K,oe as Kn,xi as Kt,dl as L,Qe as Ln,Qi as Lt,op as M,qt as Mn,ga as Mt,If as N,U as Nn,ha as Nt,Mp as O,_n as On,ja as Ot,Kl as P,At as Pn,aa as Pt,Sc as Q,y as Qn,Zn as Qt,ol as R,$e as Rn,q as Rt,Tm as S,pi as Sn,Ro as St,Zp as T,ei as Tn,X as Tt,qc as U,k as Un,G as Ut,el as V,de as Vn,K as Vt,Wc as W,O as Wn,hi as Wt,Ec as X,E as Xn,ui as Xt,Dc as Y,T as Yn,Nn as Yt,Cc as Z,m as Zn,Xn as Zt,lh as _,Pn as _n,Ho as _t,Cg as a,Hn as an,t as ar,Zs as at,Xm as b,Wn as bn,Go as bt,bg as c,In as cn,Fs as ct,Wh as d,Rn as dn,ms as dt,Yr as en,x as er,mc as et,Uh as f,ni as fn,fs as ft,sh as g,lr as gn,Xo as gt,gh as h,cr as hn,is as ht,wg as i,Un as in,f as ir,tc as it,Sp as j,tn as jn,va as jt,Fp as k,an as kn,xa as kt,cg as l,Ln as ln,ks as lt,hh as m,ur as mn,as as mt,Fg as n,Zr as nn,c as nr,ic as nt,gg as o,Vn as on,Js as ot,zh as p,ar as pn,cs as pt,Ic as q,P as qn,Mn as qt,Sg as r,Bn as rn,d as rr,rc as rt,yg as s,ai as sn,Is as st,Hg as t,Xr as tn,b as tr,fc as tt,lg as u,zn as un,hs as ut,nh as v,ii as vn,Ko as vt,Xp as w,$r as wn,ro as wt,Jm as x,Yn as xn,Uo as xt,Ym as y,di as yn,Wo as yt,al as z,qe as zn,Zi as zt};