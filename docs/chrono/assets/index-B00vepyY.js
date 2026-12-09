const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./view-2-lXtOdS.css","./tactics-C5atTH_e.css","./links-BwscFNqt.css","./finds-OeOt5qAl.css","./bench-DKtgyPg_.css"])))=>i.map(i=>d[i]);
var e=[`января`,`февраля`,`марта`,`апреля`,`мая`,`июня`,`июля`,`августа`,`сентября`,`октября`,`ноября`,`декабря`],t=[`январь`,`февраль`,`март`,`апрель`,`май`,`июнь`,`июль`,`август`,`сентябрь`,`октябрь`,`ноябрь`,`декабрь`],n=Math.floor;function r(e){let t=/^(-?\d{1,4})-(\d{2})-(\d{2})$/.exec(e);if(!t)throw Error(`not a date: ${e}`);return{y:+t[1],m:+t[2],d:+t[3]}}var i=(e,t=2)=>String(e).padStart(t,`0`),a=e=>`${i(e.y,4)}-${i(e.m)}-${i(e.d)}`;function o(e){let t=n((14-e.m)/12),r=e.y+4800-t,i=e.m+12*t-3;return e.d+n((153*i+2)/5)+365*r+n(r/4)-n(r/100)+n(r/400)-32045}function s(e){let t=e+32044,r=n((4*t+3)/146097),i=t-n(146097*r/4),a=n((4*i+3)/1461),o=i-n(1461*a/4),s=n((5*o+2)/153);return{d:o-n((153*s+2)/5)+1,m:s+3-12*n(s/10),y:100*r+a-4800+n(s/10)}}function c(e){let t=e+32082,r=n((4*t+3)/1461),i=t-n(1461*r/4),a=n((5*i+2)/153);return{d:i-n((153*a+2)/5)+1,m:a+3-12*n(a/10),y:r-4800+n(a/10)}}var l=e=>o(r(e)),u=e=>a(s(e)),d=e=>c(l(e));function f(e){let t=r(e);return l(e)-o({y:t.y,m:1,d:1})+1}function p(e){if(!e)return null;let t=/^(\d{1,2}):(\d{2})$/.exec(e);if(!t)throw Error(`not a time: ${e}`);return+t[1]+t[2]/60}var m=e=>{let t=Math.round(e*60);return`${i(n(t/60)%24)}:${i(t%60)}`};function h(t,n=` г.`,i=!0){let a=r(t),o=d(t);return i?o.y===a.y?o.m===a.m?`${o.d} (${a.d}) ${e[o.m-1]} ${a.y}${n}`:`${o.d} ${e[o.m-1]} (${a.d} ${e[a.m-1]}) ${a.y}${n}`:`${o.d} ${e[o.m-1]} ${o.y}${n} (${a.d} ${e[a.m-1]} ${a.y}${n})`:`${a.d} ${e[a.m-1]} ${a.y}${n}`}var g=(t,n)=>t.m===n.m?`${t.d}–${n.d} ${e[t.m-1]}`:`${t.d} ${e[t.m-1]} — ${n.d} ${e[n.m-1]}`;function _(t,n,i=` г.`,a=!0){if(!n||n===t)return h(t,i,a);let o=r(t),s=r(n),c=d(t),l=d(n);return a?c.y!==s.y||c.y!==l.y||o.y!==s.y?`${h(t,i)} — ${h(n,i)}`:c.m===l.m&&o.m===s.m&&c.m===o.m?`${c.d}–${l.d} (${o.d}–${s.d}) ${e[c.m-1]} ${o.y}${i}`:`${g(c,l)} (${g(o,s)}) ${o.y}${i}`:o.y===s.y?`${g(o,s)} ${o.y}${i}`:`${h(t,i,!1)} — ${h(n,i,!1)}`}function v(e,n,i=` г.`,a=!0){let o=a?d(e):r(e),s=a?d(n??e):r(n??e);return o.y===s.y?o.m===s.m?`${t[o.m-1]} ${o.y}${i}`:`${t[o.m-1]} — ${t[s.m-1]} ${o.y}${i}`:`${t[o.m-1]} ${o.y}${i} — ${t[s.m-1]} ${s.y}${i}`}var y=Math.PI/180,b=180/Math.PI,x=6371,S=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),C=(e,t,n)=>e+(t-e)*n,w=(e,t,n)=>{let r=S((n-e)/(t-e));return r*r*(3-2*r)},T=e=>{let t=S(e);return t*t*t*(t*(6*t-15)+10)},E=(e,t,n)=>e+(((t-e)%360+540)%360-180)*n;function D(e,t){let n=e*y,r=t*y,i=Math.cos(n);return[i*Math.cos(r),Math.sin(n),-i*Math.sin(r)]}function O(e){let t=Math.hypot(e[0],e[1],e[2])||1;return{lat:Math.asin(S(e[1]/t,-1,1))*b,lng:Math.atan2(-e[2],e[0])*b}}var k=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],A=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function j(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}var M=(e,t)=>Math.atan2(Math.hypot(...A(e,t)),k(e,t));function N(e,t,n){let r=M(e,t);if(r<1e-9)return[e[0],e[1],e[2]];let i=Math.sin(r),a=Math.sin((1-n)*r)/i,o=Math.sin(n*r)/i;return j([e[0]*a+t[0]*o,e[1]*a+t[1]*o,e[2]*a+t[2]*o])}var ee=(e,t)=>M(D(e.lat,e.lng),D(t.lat,t.lng))*x;function te(e){let t=e.replace(`#`,``),n=parseInt(t.length===3?t.split(``).map(e=>e+e).join(``):t,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}var P=(e,t,n)=>[C(e[0],t[0],n),C(e[1],t[1],n),C(e[2],t[2],n)],ne=Object.keys({synchrony:[`synchrony`,`artworks`],people:[`people`,`chronicle`],battles:[`battles`],army:[`forces`,`arms`,`equipment`,`uniforms`],lessons:[`lessons`,`fires`,`archive`]}),re=(e,t)=>{let n={};for(let r of t)e[r]!==void 0&&(n[r]=e[r]);return n},ie=e=>({name:e.name,coord:e.coord});function ae(e){return{people:(e.people??[]).map(e=>({...re(e,[`id`,`short`,`side`,`rank`]),...e.realm?{realm:re(e.realm,[`title`,`realm`,`seat`]),...e.figure?{figure:re(e.figure,[`drawing`,`over`,`hair`,`stars`])}:{}}:{},...e.stops?.length?{stops:e.stops.map(e=>({...re(e,[`from`,`to`]),place:ie(e.place)}))}:{}})),events:(e.chronicle??[]).map(e=>({...re(e,[`id`,`kind`,`date`,`title`,`battleId`]),...e.place?{place:ie(e.place)}:{}})),nodes:(e.synchrony??[]).map(e=>re(e,[`id`,`chapterId`,`regionId`,`date`,`later`])),battles:(e.battles??[]).map(e=>({...re(e,[`id`,`name`,`chapterId`,`date`,`centre`,`extentKm`]),sides:[...new Set(e.units.map(e=>e.side))],phases:e.phases.length}))}}function oe(e,t,n){for(let[n,r]of Object.entries(t))n!==`sources`&&(e[n]=r);let r=new Map((e.sources??[]).map(e=>[e.id,e]));for(let e of t.sources??[])r.has(e.id)||r.set(e.id,e);e.sources=[...r.values()].sort((e,t)=>(n.get(e.id)??1/0)-(n.get(t.id)??1/0))}var F=.46,se=.0012,ce=14,le=e=>5+e/1e3*.15,ue={"solid-advance":9,"flank-maneuver":8,"retreat-dashed":8,"partisan-raid":4,"supply-train":4,journey:4,"character-path":4,expedition:5,diffusion:6,provenance:4},de=e=>l(e.start)+(p(e.time)??12)/24;function fe(e){let t=[];return e.forEach((e,n)=>{let r=e.timelineEnd-e.timelineStart,i=e.camera;e.narrativeBeats.forEach((a,o)=>{i=a.camera??(o===0?e.camera:i);let s=a.date??e.date;t.push({index:t.length,t:e.timelineStart+a.timeOffset*r,chapterIndex:n,beatInChapter:o,chapter:e,beat:a,camera:i,day:de(s),hour:p(s.time)??12,precision:s.precision,seconds:a.durationSec??ce,what:a.what??e.title,where:a.where??e.place,moodId:e.mood})})}),t}function pe(e){return t=>{let n=0;for(;n<e.length-1&&e[n+1].t<=t;)n++;let r=e[n],i=e[n+1];if(!i)return r.day;let a=i.t-(i.t-r.t)*F;return t<a?r.day:C(r.day,i.day,S((t-a)/(i.t-a)))}}function me(e){return t=>{if(!e.length)return 0;if(t<=e[0].day)return e[0].t;for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(t<=i.day){let e=i.t-(i.t-r.t)*F;return i.day===r.day?e:C(e,i.t,S((t-r.day)/(i.day-r.day)))}}return e[e.length-1].t}}var he=(e,t,n,r)=>[e[0]*n+t[0]*r,e[1]*n+t[1]*r,e[2]*n+t[2]*r],ge=(e,t)=>Math.sqrt(Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]));function _e(e){let t=e.path.map(e=>D(e.lat,e.lng)),n=[0];for(let e=1;e<t.length;e++)n.push(n[e-1]+M(t[e-1],t[e]));let r=n.map(e=>e/(n[n.length-1]||1)),i=[],a=[];for(let e=0;e<t.length-1;e++){a.push(i.length);let n=t[e],r=t[e+1],o=M(n,r);if(o<1e-9)continue;let s=t[e-1],c=t[e+2];(!s||M(s,n)<1e-9)&&(s=he(n,r,2,-1)),(!c||M(c,r)<1e-9)&&(c=he(r,n,2,-1));let l=ge(s,n),u=l+ge(n,r),d=u+ge(r,c),f=Math.max(1,Math.ceil(o/se));for(let e=0;e<f;e++){let t=l+(u-l)*(e/f),a=he(s,n,(l-t)/l,t/l),o=he(n,r,(u-t)/(u-l),(t-l)/(u-l)),p=he(r,c,(d-t)/(d-u),(t-u)/(d-u)),m=he(a,o,(u-t)/u,t/u),h=he(o,p,(d-t)/(d-l),(t-l)/(d-l));i.push(j(he(m,h,(u-t)/(u-l),(t-l)/(u-l))))}}a.push(i.length),i.push(t[t.length-1]);let o=[0];for(let e=1;e<i.length;e++)o.push(o[e-1]+M(i[e-1],i[e]));let s=o[o.length-1]||1,c=o.map(e=>e/s);return{points:i,along:c,lengthKm:s*x,atWaypoint:a.map(e=>c[e]),byLegs:r}}function ve(e,t){if(t<=e[0].along)return e[0].men;for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(t<=i.along)return i.along===r.along?i.men:C(r.men,i.men,(t-r.along)/(i.along-r.along))}return e[e.length-1].men}function ye(e,t,n){let{points:r,along:i,lengthKm:a,atWaypoint:o,byLegs:s}=_e(e),c=e=>{let t=s.findIndex(t=>Math.abs(t-e)<1e-5);if(t>=0)return o[t];for(let t=0;t<s.length-1;t++)if(e<=s[t+1])return C(o[t],o[t+1],(e-s[t])/(s[t+1]-s[t]||1));return 1},u=`faction`in e?t.factions.find(t=>t.id===e.faction)??null:null,d=`faction`in e?u?.color??`parchment`:e.color??`parchment`,f=`strength`in e&&e.strength?.length?e.strength.map(e=>({along:c(e.along),men:e.men})):null,p=e.path.length-1,m=[];return e.path.forEach((t,r)=>{let i=t.date?l(t.date):t.at===void 0?r===0?n(e.progressStart):r===p?n(e.progressEnd):null:n(t.at);i!==null&&m.push({day:i,along:o[r]})}),{id:e.id,label:e.label,style:e.style,color:d,faction:u,points:r,along:i,lengthKm:a,widthKm:f?i.map(e=>le(ve(f,e))):null,strength:f,keys:m,next:null,operational:`scale`in e&&e.scale===`operational`,unitId:`unitId`in e?e.unitId??null:null}}function be(e,t){let n=e.keys;if(!n.length||t<n[0].day)return-1;for(let e=0;e<n.length-1;e++){let r=n[e],i=n[e+1];if(t<=i.day)return i.day===r.day?i.along:C(r.along,i.along,(t-r.day)/(i.day-r.day))}return n[n.length-1].along}function xe(e,t){let n=be(e,t);if(n<0)return null;let r=e.along,i=0,a=r.length-1;for(;a-i>1;){let e=i+a>>1;r[e]<=n?i=e:a=e}let o=r[a]>r[i]?S((n-r[i])/(r[a]-r[i])):0,s=N(e.points[i],e.points[a],o),c=e.points[Math.min(e.points.length-1,a+3)];return{at:O(s),ahead:O(c)}}function Se(e,t){if(!e.strength)return 0;let n=e.strength[0].men;for(let r of e.strength)if(r.along<=t+1e-6)n=r.men;else break;return n}var I=e=>ue[e],Ce=(e,t)=>Number(e.later??!1)-Number(t.later??!1)||l(e.date.start)-l(t.date.start)||e.id.localeCompare(t.id);function we(e,t){let n=[...e.chapters].sort((e,t)=>e.order-t.order),r=fe(n),i=me(r),a=pe(r),o=[...e.vectors??[],...n.flatMap(e=>e.vectors)].map(t=>ye(t,e,a));for(let e of o){if(!e.strength||!e.keys.length)continue;let t=e.points[e.points.length-1],n=e.keys[e.keys.length-1].day;e.next=o.find(r=>r!==e&&r.strength&&r.faction===e.faction&&r.keys.length>0&&r.keys[0].day>=n&&M(t,r.points[0])*6371<60)??null}let s=new Map,c=[];n.forEach((e,t)=>{for(let n of e.places??[])s.has(n.id)||(s.set(n.id,t),c.push(n))});let u=new Map((e.moods??[]).map(e=>[e.id,e])),d=new Map,f=new Map,p=[],m=(t,r)=>{let i=e.regions.find(e=>e.id===t),a=n[r]?.id;return i?i.stands?.find(e=>e.chapterId===a)?.place??i.place:null},h=e=>{let t=d.get(e.sourceId);return{source_type:t?.sourceType??`academic_monograph`,author_or_institution:t?.authorOrInstitution??``,title:t?.title??e.sourceId,citation_detail:e.citationDetail,certainty:e.certainty,...t?.url?{url:t.url}:{}}},g=t?.core.inventory??ae(e),_=(e,t)=>l(e.date.start)-l(t.date.start)||e.id.localeCompare(t.id),v=new Map(g.people.map(e=>[e.id,e])),y=[...g.events].sort(_),b=new Map(g.battles.map(e=>[e.id,e])),x=n.map(e=>g.nodes.filter(t=>t.chapterId===e.id).sort(Ce)),C=new Map,w=new Map,T=new Map,E=new Map,k=new Map,A=new Map,j=[],ee=new Map,te=new Map,P=new Set(t?[]:ne),re=(e,t)=>{e.clear();for(let[n,r]of t)e.set(n,r)},ie=()=>{re(d,e.sources.map(e=>[e.id,e])),re(f,e.synchrony.map(e=>[e.id,e])),p=n.map(t=>e.synchrony.filter(e=>e.chapterId===t.id).sort(Ce)),re(C,(e.people??[]).map(e=>[e.id,e])),re(w,(e.forces??[]).map(e=>[e.id,e])),re(T,(e.equipment??[]).map(e=>[e.id,e])),re(E,(e.uniforms??[]).map(e=>[e.id,e])),re(k,(e.battles??[]).map(e=>[e.id,e])),A.clear();for(let t of e.forces??[])if(t.parentId){let e=A.get(t.parentId)??[];e.push(t),A.set(t.parentId,e)}j.length=0,j.push(...[...e.chronicle??[]].sort(_));let t=P.has(`people`)?e.people??[]:g.people;te=new Map(t.map(e=>[e.id,(e.stops??[]).map(e=>({s:e,a:l(e.from),b:l(e.to??e.from)+1}))])),ee.clear();for(let t of e.synchrony)for(let e of t.people??[]){let n=ee.get(e)??[];n.push(t),ee.set(e,n)}};ie();let F=new Map((t?.core.library??e.sources.map(e=>[e.id,``])).map(([e],t)=>[e,t])),se=new Map(t?.core.library??[]),ce=new Map,le=new Set,ue=n=>{let r=ce.get(n);return r||(r=t.read(n).then(t=>{if(!P.has(n)){oe(e,t,F),P.add(n),ie();for(let e of le)e(n)}}),ce.set(n,r),r.catch(()=>ce.delete(n))),r};return{pkg:e,chapters:n,beats:r,tracks:o,places:c,placeChapter:s,seconds:r.reduce((e,t)=>e+t.seconds,0),moods:u,tOfDay:i,dayOfT:a,dual:e.calendar===`julian-gregorian`,regions:e.regions,nodes:f,nodesOf:e=>p[e]??[],regionPlace:m,source:e=>d.get(e),provenance:h,people:C,forces:w,equipment:T,uniforms:E,battles:k,chronicle:j,childrenOf:e=>A.get(e)??[],personAt:(e,t)=>{let n=te.get(e);if(!n||!n.length||t<n[0].a)return null;for(let e=0;e<n.length;e++){let r=n[e],i=n[e+1];if(t<r.b)return{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:i?.s??null,moving:!1};if(i&&t<i.a){if(i.a-r.b>8)return t<r.b+3?{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:i.s,moving:!1}:null;let e=S((t-r.b)/Math.max(.5,i.a-r.b));return{at:O(N(D(r.s.place.coord.lat,r.s.place.coord.lng),D(i.s.place.coord.lat,i.s.place.coord.lng),e)),stop:r.s,next:i.s,moving:!0}}}let r=n[n.length-1];return t<r.b+3?{at:{lat:r.s.place.coord.lat,lng:r.s.place.coord.lng},stop:r.s,next:null,moving:!1}:null},nodesOfPerson:e=>ee.get(e)??[],roster:v,events:y,fields:b,gridOf:e=>x[e]??[],has:(...e)=>e.every(e=>P.has(e)),need:(...e)=>t?Promise.all(e.filter(e=>!P.has(e)).map(ue)).then(()=>void 0):Promise.resolve(),shelvesOf:e=>{let t=new Set;for(let n of e){let e=se.get(n);e&&!P.has(e)&&t.add(e)}return[...t]},onShelf:e=>(le.add(e),()=>le.delete(e))}}function Te(e,t){let n=e.pkg.strengthCounter?.factionId,r=n?e.tracks.filter(e=>e.strength&&e.faction?.id===n&&e.keys.length):[];if(!r.length)return null;let i=new Set(r.map(e=>e.next).filter(Boolean)),a=e.dayOfT(t),o=Math.min(...r.map(e=>e.keys[0].day)),s=Math.max(...r.map(e=>e.keys[e.keys.length-1].day)),c=0;for(;c<e.beats.length-1&&e.beats[c+1].t<=t;)c++;let l=e.beats.find(t=>t.chapterIndex===e.beats[c]?.chapterIndex)?.day??a;if(a<o||l>s)return null;let u=0,d=0,f=-1;for(let e of r){if(i.has(e))continue;let t=e;for(;t.next&&a>=t.next.keys[0].day;)t=t.next;let n=Se(t,Math.max(0,be(t,a)));u+=n;let r=e.strength[0].men;r>f&&(f=r,d=n)}return{total:u,main:d}}var L=35,Ee={haze:[.72,.62,.5],rim:[1,.8,.55],exposure:1,tint:[.56,.52,.42],snow:0,saturation:1,embers:0};function R(e){let t=e.camera;return{lat:t.target.lat,lng:t.target.lng,distance:t.distance,pitch:t.pitch,bearing:t.bearing,fov:t.fov??L}}function z(e,t){let n=w(0,1,t);return{...e,distance:e.distance*(1-.045*n),bearing:e.bearing+2.4*n}}function De(e,t,n){let r=D(e.lat,e.lng),i=D(t.lat,t.lng),a=M(r,i)*x,o=Math.sin(Math.PI*n),s=Math.min(2600,a*.42+Math.abs(e.distance-t.distance)*.12),c=O(N(r,i,n));return{lat:c.lat,lng:c.lng,distance:C(e.distance,t.distance,n)+s*o,pitch:C(e.pitch,t.pitch,n)-Math.min(14,a/90)*o,bearing:E(e.bearing,t.bearing,n),fov:C(e.fov,t.fov,n)}}function Oe(e,t){let n=e.moods.get(t);return n?{haze:te(n.air.haze),rim:te(n.air.rim),exposure:n.air.exposure,tint:te(n.ground.tint),snow:n.ground.snow,saturation:n.ground.saturation,embers:n.particles.embers}:Ee}var ke=(e,t,n)=>({haze:P(e.haze,t.haze,n),rim:P(e.rim,t.rim,n),exposure:C(e.exposure,t.exposure,n),tint:P(e.tint,t.tint,n),snow:C(e.snow,t.snow,n),saturation:C(e.saturation,t.saturation,n),embers:C(e.embers,t.embers,n)});function Ae(e,t,n,r){let i=u(Math.floor(e));return n&&(t.precision===`month`||t.precision===`season`||t.precision===`year`)?v(i,void 0,``,r):h(i,``,r)}function je(e,t){let n=e.beats,r=0;for(;r<n.length-1&&n[r+1].t<=t;)r++;return r}function Me(e,t){let n=S(t),r=je(e,n),i=e.beats[r],a=e.beats[r+1]??null,o=a?a.t:1,s=a?o-(o-i.t)*F:o,c=n<s||!a,l=s>i.t?S((n-i.t)/(s-i.t)):1,d=a&&!c?S((n-s)/(o-s)):0,p=T(d),h=z(R(i),l),g=a&&!c?De(h,R(a),p):h,_=e.dayOfT(n),v=a?C(i.hour,a.hour,p):i.hour,y=a&&p>=.5?a:i,b=c?1:p<.5?1-w(.02,.3,p):w(.7,.98,p),x=a!==null&&Math.floor(i.day)===Math.floor(a.day),E=c||p>.92,k=a&&i.moodId!==a.moodId?ke(Oe(e,i.moodId),Oe(e,a.moodId),p):Oe(e,i.moodId),A=y.where.coord,j=b>=1?{lat:A.lat,lng:A.lng}:O(N(D(g.lat,g.lng),D(A.lat,A.lng),b));return{t:n,key:y,chapterIndex:y.chapterIndex,flight:d,held:l,titles:b,quote:y.beat.pullQuoteNodeId?e.nodes.get(y.beat.pullQuoteNodeId)??null:null,chapterTitles:a&&!c&&i.chapterIndex!==a.chapterIndex?b:1,pose:g,day:_,when:Ae(c?i.day:_,y,E,e.dual),hour:c&&i.precision===`hour`||x&&i.precision===`hour`&&a.precision===`hour`?m(v):null,what:y.what,where:y.where,at:j,caption:y.beat.caption,sun:{dayOfYear:f(u(Math.floor(_))),hour:v,lng:g.lng},air:k,lines:e.tracks.map(e=>({id:e.id,progress:be(e,_)})),strength:Te(e,n)}}var Ne=class{ix;t=0;playing=!1;target=0;flight=null;glide=null;settle=null;last;constructor(e,t=0){this.ix=e,this.t=this.target=S(t),this.last=Me(e,this.t)}get frame(){return this.last}get busy(){return this.playing||this.flight!==null||this.glide!==null||this.settle!==null||Math.abs(this.target-this.t)>1e-6}get aim(){return this.target}play(){this.t>=1&&(this.t=this.target=0),this.flight=null,this.glide=null,this.playing=!0}pause(){this.playing=!1}toggle(){this.playing?this.pause():this.play()}scrubTo(e){this.flight&&=(this.settle={from:this.last.pose,w:0},null),this.playing=!1,this.glide=null,this.target=S(e)}glideTo(e){let t=S(e);if(this.playing=!1,this.flight=null,Math.abs(t-this.t)<1e-6){this.glide=null,this.target=t;return}let n=S(Math.abs(t-this.t)*this.pace((t+this.t)/2)*.32,.35,1.5);this.glide={t0:this.t,t1:t,elapsed:0,seconds:n},this.target=t}flyTo(e){let t=S(e);Math.abs(t-this.t)<1e-6||(this.playing=!1,this.settle=null,this.glide=null,this.flight={t0:this.t,t1:t,from:this.last.pose,elapsed:0,seconds:S(1.1+5.2*Math.abs(t-this.t),1.1,3.6)},this.target=t)}step(e){let t=this.ix.beats,n=je(this.ix,this.target+1e-9),r=t[n].t,i=e>0?Math.min(t.length-1,n+1):this.target-r>.004?n:Math.max(0,n-1);this.flyTo(t[i].t)}pace(e){let t=this.ix.beats,n=je(this.ix,e),r=t[n],i=t[n+1]?.t??1;return r.seconds/Math.max(1e-6,i-r.t)}update(e){let t=Math.min(.1,Math.max(0,e));if(this.flight){let e=this.flight;e.elapsed+=t;let n=T(e.elapsed/e.seconds);this.t=C(e.t0,e.t1,n);let r=Me(this.ix,this.t);return this.last={...r,pose:De(e.from,Me(this.ix,e.t1).pose,n)},e.elapsed>=e.seconds&&(this.t=e.t1,this.flight=null,this.last=Me(this.ix,this.t)),this.last}if(this.glide){let e=this.glide;e.elapsed+=t,this.t=C(e.t0,e.t1,T(e.elapsed/e.seconds)),e.elapsed>=e.seconds&&(this.t=e.t1,this.glide=null)}else this.playing?(this.target=S(this.target+t/this.pace(this.target)),this.t=this.target,this.t>=1&&(this.playing=!1)):(this.t+=(this.target-this.t)*(1-Math.exp(-t/.085)),Math.abs(this.target-this.t)<2e-5&&(this.t=this.target));let n=Me(this.ix,this.t);return this.settle&&(this.settle.w+=t/.45,this.settle.w>=1?this.settle=null:n={...n,pose:De(this.settle.from,n.pose,T(this.settle.w))}),this.last=n}},Pe=new Set([`2.0`,`2.1`,`2.2`,`2.3`,`2.4`]);function Fe(e){let t=e;if(!t||!Pe.has(t.schemaVersion)||!Array.isArray(t.chapters)||!t.chapters.length||!Array.isArray(t.sources))throw Error(`Картридж не прочитан: ожидается схема 2.0–2.4 с главами и библиотекой источников.`);return t}function Ie(e){return we(Fe(e))}function Le(e,t){if(!e||typeof e!=`object`||!e.cartridge||!e.inventory||!Array.isArray(e.library))throw Error(`Ядро картриджа не прочитано.`);let n=Fe(e.cartridge);return n.synchrony??=[],n.artworks??=[],we(n,{core:e,read:t})}var Re={"war-1812":`field/1812-finds.json`},ze={default:`war-1812`,eras:{"war-1812":{core:`era/war-1812/core.acf073f907.json`,shelves:{synchrony:`era/war-1812/synchrony.8a91da7231.json`,people:`era/war-1812/people.8a6a755bc2.json`,battles:`era/war-1812/battles.4977a84b43.json`,army:`era/war-1812/army.71a610a7af.json`,lessons:`era/war-1812/lessons.96beded4dc.json`}}},world:{rivers:`world/rivers.bd073757cd.json`}},Be=e=>typeof e==`number`&&Number.isFinite(e),Ve=e=>typeof e==`string`&&e.length>0;function He(e){let t=e?.grounds;return Array.isArray(t)?t.filter(e=>{let t=e,n=!!t&&Ve(t.battleId)&&!!t.files&&Ve(t.files.ground)&&Ve(t.files.streams)&&!!t.grid&&Be(t.grid.cols)&&Be(t.grid.rows)&&Be(t.grid.north)&&Be(t.grid.west)&&Be(t.grid.stepLat)&&Be(t.grid.stepLng)&&!!t.origin&&Be(t.origin.lat)&&Be(t.origin.lng)&&!!t.heights&&Be(t.heights.base)&&Be(t.heights.unit)&&!!t.source&&Ve(t.source.notice)&&Ve(t.source.url);return n||console.warn(`ground manifest skipped`,t?.battleId),n}):[]}var Ue=1e3,We=1001,Ge=1002,Ke=1003,qe=1004,Je=1005,Ye=1006,Xe=1007,Ze=1008,Qe=1009,$e=1010,et=1011,tt=1012,nt=1013,rt=1014,it=1015,at=1016,ot=1017,st=1018,ct=1020,lt=35902,ut=35899,dt=1021,ft=1022,pt=1023,mt=1026,ht=1027,gt=1028,_t=1029,vt=1030,yt=1031,bt=1033,xt=33776,St=33777,Ct=33778,wt=33779,Tt=35840,Et=35841,Dt=35842,Ot=35843,kt=36196,At=37492,jt=37496,Mt=37488,Nt=37489,Pt=37490,Ft=37491,It=37808,Lt=37809,Rt=37810,zt=37811,Bt=37812,Vt=37813,Ht=37814,Ut=37815,Wt=37816,Gt=37817,Kt=37818,qt=37819,Jt=37820,Yt=37821,Xt=36492,Zt=36494,Qt=36495,$t=36283,en=36284,tn=36285,nn=36286,rn=2300,an=2301,on=2302,sn=2303,cn=2400,ln=2401,un=2402,dn=3200,fn=`srgb`,pn=`srgb-linear`,mn=`linear`,hn=`srgb`,gn=7680,_n=35044,vn=35048,yn=2e3;function bn(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function xn(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Sn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Cn(){let e=Sn(`canvas`);return e.style.display=`block`,e}var wn={};function Tn(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function En(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=En(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function V(...e){e=En(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Dn(...e){let t=e.join(` `);t in wn||(wn[t]=!0,B(...e))}function On(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var kn={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},An=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},jn=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),Mn=1234567,Nn=Math.PI/180,Pn=180/Math.PI;function Fn(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(jn[e&255]+jn[e>>8&255]+jn[e>>16&255]+jn[e>>24&255]+`-`+jn[t&255]+jn[t>>8&255]+`-`+jn[t>>16&15|64]+jn[t>>24&255]+`-`+jn[n&63|128]+jn[n>>8&255]+`-`+jn[n>>16&255]+jn[n>>24&255]+jn[r&255]+jn[r>>8&255]+jn[r>>16&255]+jn[r>>24&255]).toLowerCase()}function H(e,t,n){return Math.max(t,Math.min(n,e))}function In(e,t){return(e%t+t)%t}function Ln(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function Rn(e,t,n){return e===t?0:(n-e)/(t-e)}function zn(e,t,n){return(1-n)*e+n*t}function Bn(e,t,n,r){return zn(e,t,1-Math.exp(-n*r))}function Vn(e,t=1){return t-Math.abs(In(e,t*2)-t)}function Hn(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function Un(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function Wn(e,t){return e+Math.floor(Math.random()*(t-e+1))}function Gn(e,t){return e+Math.random()*(t-e)}function Kn(e){return e*(.5-Math.random())}function qn(e){e!==void 0&&(Mn=e);let t=Mn+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Jn(e){return e*Nn}function Yn(e){return e*Pn}function Xn(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Zn(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Qn(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function $n(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:B(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function er(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function tr(e,t){if(t.constructor===Float32Array)return e;let n=er(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function nr(e,t){if(t.constructor===Float32Array)return e;let n=er(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var rr={DEG2RAD:Nn,RAD2DEG:Pn,generateUUID:Fn,clamp:H,euclideanModulo:In,mapLinear:Ln,inverseLerp:Rn,lerp:zn,damp:Bn,pingpong:Vn,smoothstep:Hn,smootherstep:Un,randInt:Wn,randFloat:Gn,randFloatSpread:Kn,seededRandom:qn,degToRad:Jn,radToDeg:Yn,isPowerOfTwo:Xn,ceilPowerOfTwo:Zn,floorPowerOfTwo:Qn,setQuaternionFromProperEuler:$n,normalize:nr,denormalize:tr},U=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ir=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(H(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},W=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(or.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(or.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ar.copy(this).projectOnVector(e),this.sub(ar)}reflect(e){return this.sub(ar.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ar=new W,or=new ir,G=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Dn(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(sr.makeScale(e,t)),this}rotate(e){return Dn(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(sr.makeRotation(-e)),this}translate(e,t){return Dn(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(sr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},sr=new G,cr=new G().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),lr=new G().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ur(){let e={enabled:!0,workingColorSpace:pn,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=fr(e.r),e.g=fr(e.g),e.b=fr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=pr(e.r),e.g=pr(e.g),e.b=pr(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?mn:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[pn]:{primaries:t,whitePoint:r,transfer:mn,toXYZ:cr,fromXYZ:lr,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:fn},outputColorSpaceConfig:{drawingBufferColorSpace:fn}},[fn]:{primaries:t,whitePoint:r,transfer:hn,toXYZ:cr,fromXYZ:lr,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:fn}}}),e}var dr=ur();function fr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function pr(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var mr,hr=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{mr===void 0&&(mr=Sn(`canvas`)),mr.width=e.width,mr.height=e.height;let t=mr.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=mr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Sn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=fr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(fr(t[e]/255)*255):t[e]=fr(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},gr=0,_r=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:gr++}),this.uuid=Fn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(vr(r[t].image)):e.push(vr(r[t]))}else e=vr(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function vr(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?hr.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var yr=0,br=new W,xr=class e extends An{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=We,i=We,a=Ye,o=Ze,s=pt,c=Qe,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:yr++}),this.uuid=Fn(),this.name=``,this.source=new _r(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new G,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(br).x}get height(){return this.source.getSize(br).y}get depth(){return this.source.getSize(br).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ue:e.x-=Math.floor(e.x);break;case We:e.x=e.x<0?0:1;break;case Ge:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Ue:e.y-=Math.floor(e.y);break;case We:e.y=e.y<0?0:1;break;case Ge:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};xr.DEFAULT_IMAGE=null,xr.DEFAULT_MAPPING=300,xr.DEFAULT_ANISOTROPY=1;var Sr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this.w=H(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this.w=H(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Cr=class extends An{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ye,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Sr(0,0,e,t),this.scissorTest=!1,this.viewport=new Sr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new xr({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ye,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new _r(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},wr=class extends Cr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Tr=class extends xr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ke,this.minFilter=Ke,this.wrapR=We,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Er=class extends xr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ke,this.minFilter=Ke,this.wrapR=We,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Dr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Or.setFromMatrixColumn(e,0).length(),i=1/Or.setFromMatrixColumn(e,1).length(),a=1/Or.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ar,e,jr)}lookAt(e,t,n){let r=this.elements;return Pr.subVectors(e,t),Pr.lengthSq()===0&&(Pr.z=1),Pr.normalize(),Mr.crossVectors(n,Pr),Mr.lengthSq()===0&&(Math.abs(n.z)===1?Pr.x+=1e-4:Pr.z+=1e-4,Pr.normalize(),Mr.crossVectors(n,Pr)),Mr.normalize(),Nr.crossVectors(Pr,Mr),r[0]=Mr.x,r[4]=Nr.x,r[8]=Pr.x,r[1]=Mr.y,r[5]=Nr.y,r[9]=Pr.y,r[2]=Mr.z,r[6]=Nr.z,r[10]=Pr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],te=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*M+c*P,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*M+f*P,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*M+g*P,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*M+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Or.set(r[0],r[1],r[2]).length(),o=Or.set(r[4],r[5],r[6]).length(),s=Or.set(r[8],r[9],r[10]).length();i<0&&(a=-a),kr.copy(this);let c=1/a,l=1/o,u=1/s;return kr.elements[0]*=c,kr.elements[1]*=c,kr.elements[2]*=c,kr.elements[4]*=l,kr.elements[5]*=l,kr.elements[6]*=l,kr.elements[8]*=u,kr.elements[9]*=u,kr.elements[10]*=u,t.setFromRotationMatrix(kr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=yn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=yn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Or=new W,kr=new Dr,Ar=new W(0,0,0),jr=new W(1,1,1),Mr=new W,Nr=new W,Pr=new W,Fr=new Dr,Ir=new ir,Lr=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(H(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-H(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(H(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(H(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Fr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Fr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ir.setFromEuler(this),this.setFromQuaternion(Ir,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Lr.DEFAULT_ORDER=`XYZ`;var Rr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},zr=0,Br=new W,Vr=new ir,Hr=new Dr,Ur=new W,Wr=new W,Gr=new W,Kr=new ir,qr=new W(1,0,0),Jr=new W(0,1,0),Yr=new W(0,0,1),Xr={type:`added`},Zr={type:`removed`},Qr={type:`childadded`,child:null},$r={type:`childremoved`,child:null},ei=class e extends An{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zr++}),this.uuid=Fn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new W,n=new Lr,r=new ir,i=new W(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Dr},normalMatrix:{value:new G}}),this.matrix=new Dr,this.matrixWorld=new Dr,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Rr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.multiply(Vr),this}rotateOnWorldAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.premultiply(Vr),this}rotateX(e){return this.rotateOnAxis(qr,e)}rotateY(e){return this.rotateOnAxis(Jr,e)}rotateZ(e){return this.rotateOnAxis(Yr,e)}translateOnAxis(e,t){return Br.copy(e).applyQuaternion(this.quaternion),this.position.add(Br.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(qr,e)}translateY(e){return this.translateOnAxis(Jr,e)}translateZ(e){return this.translateOnAxis(Yr,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ur.copy(e):Ur.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Wr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hr.lookAt(Wr,Ur,this.up):Hr.lookAt(Ur,Wr,this.up),this.quaternion.setFromRotationMatrix(Hr),r&&(Hr.extractRotation(r.matrixWorld),Vr.setFromRotationMatrix(Hr),this.quaternion.premultiply(Vr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(V(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Xr),Qr.child=e,this.dispatchEvent(Qr),Qr.child=null):V(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Zr),$r.child=e,this.dispatchEvent($r),$r.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hr.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Xr),Qr.child=e,this.dispatchEvent(Qr),Qr.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wr,e,Gr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wr,Kr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};ei.DEFAULT_UP=new W(0,1,0),ei.DEFAULT_MATRIX_AUTO_UPDATE=!0,ei.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ti=class extends ei{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ni={type:`move`},ri=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ti,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ti,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ti,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ni)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ti;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ii={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ai={h:0,s:0,l:0},oi={h:0,s:0,l:0};function si(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=fn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,dr.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=dr.workingColorSpace){return this.r=e,this.g=t,this.b=n,dr.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=dr.workingColorSpace){if(e=In(e,1),t=H(t,0,1),n=H(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=si(i,r,e+1/3),this.g=si(i,r,e),this.b=si(i,r,e-1/3)}return dr.colorSpaceToWorking(this,r),this}setStyle(e,t=fn){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=fn){let n=ii[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fr(e.r),this.g=fr(e.g),this.b=fr(e.b),this}copyLinearToSRGB(e){return this.r=pr(e.r),this.g=pr(e.g),this.b=pr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=fn){return dr.workingToColorSpace(ci.copy(this),e),Math.round(H(ci.r*255,0,255))*65536+Math.round(H(ci.g*255,0,255))*256+Math.round(H(ci.b*255,0,255))}getHexString(e=fn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=dr.workingColorSpace){dr.workingToColorSpace(ci.copy(this),t);let n=ci.r,r=ci.g,i=ci.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=dr.workingColorSpace){return dr.workingToColorSpace(ci.copy(this),t),e.r=ci.r,e.g=ci.g,e.b=ci.b,e}getStyle(e=fn){dr.workingToColorSpace(ci.copy(this),e);let t=ci.r,n=ci.g,r=ci.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ai),this.setHSL(ai.h+e,ai.s+t,ai.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ai),e.getHSL(oi);let n=zn(ai.h,oi.h,t),r=zn(ai.s,oi.s,t),i=zn(ai.l,oi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ci=new K;K.NAMES=ii;var li=class extends ei{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Lr,this.environmentIntensity=1,this.environmentRotation=new Lr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ui=new W,di=new W,fi=new W,pi=new W,mi=new W,hi=new W,gi=new W,_i=new W,vi=new W,yi=new W,bi=new Sr,xi=new Sr,Si=new Sr,Ci=class e{constructor(e=new W,t=new W,n=new W){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ui.subVectors(e,t),r.cross(ui);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){ui.subVectors(r,t),di.subVectors(n,t),fi.subVectors(e,t);let a=ui.dot(ui),o=ui.dot(di),s=ui.dot(fi),c=di.dot(di),l=di.dot(fi),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,pi)!==null&&pi.x>=0&&pi.y>=0&&pi.x+pi.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,pi)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,pi.x),s.addScaledVector(a,pi.y),s.addScaledVector(o,pi.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return bi.setScalar(0),xi.setScalar(0),Si.setScalar(0),bi.fromBufferAttribute(e,t),xi.fromBufferAttribute(e,n),Si.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(bi,i.x),a.addScaledVector(xi,i.y),a.addScaledVector(Si,i.z),a}static isFrontFacing(e,t,n,r){return ui.subVectors(n,t),di.subVectors(e,t),ui.cross(di).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ui.subVectors(this.c,this.b),di.subVectors(this.a,this.b),ui.cross(di).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;mi.subVectors(r,n),hi.subVectors(i,n),_i.subVectors(e,n);let s=mi.dot(_i),c=hi.dot(_i);if(s<=0&&c<=0)return t.copy(n);vi.subVectors(e,r);let l=mi.dot(vi),u=hi.dot(vi);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(mi,a);yi.subVectors(e,i);let f=mi.dot(yi),p=hi.dot(yi);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(hi,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return gi.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(gi,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(mi,a).addScaledVector(hi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},wi=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ei.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ei.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ei.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Ei):Ei.fromBufferAttribute(r,t),Ei.applyMatrix4(e.matrixWorld),this.expandByPoint(Ei);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Di.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Di.copy(e.boundingBox)),Di.applyMatrix4(e.matrixWorld),this.union(Di)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ei),Ei.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Pi),Fi.subVectors(this.max,Pi),Oi.subVectors(e.a,Pi),ki.subVectors(e.b,Pi),Ai.subVectors(e.c,Pi),ji.subVectors(ki,Oi),Mi.subVectors(Ai,ki),Ni.subVectors(Oi,Ai);let t=[0,-ji.z,ji.y,0,-Mi.z,Mi.y,0,-Ni.z,Ni.y,ji.z,0,-ji.x,Mi.z,0,-Mi.x,Ni.z,0,-Ni.x,-ji.y,ji.x,0,-Mi.y,Mi.x,0,-Ni.y,Ni.x,0];return!Ri(t,Oi,ki,Ai,Fi)||(t=[1,0,0,0,1,0,0,0,1],!Ri(t,Oi,ki,Ai,Fi))?!1:(Ii.crossVectors(ji,Mi),t=[Ii.x,Ii.y,Ii.z],Ri(t,Oi,ki,Ai,Fi))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ei).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ei).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ti)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ti=[new W,new W,new W,new W,new W,new W,new W,new W],Ei=new W,Di=new wi,Oi=new W,ki=new W,Ai=new W,ji=new W,Mi=new W,Ni=new W,Pi=new W,Fi=new W,Ii=new W,Li=new W;function Ri(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Li.fromArray(e,a);let o=i.x*Math.abs(Li.x)+i.y*Math.abs(Li.y)+i.z*Math.abs(Li.z),s=t.dot(Li),c=n.dot(Li),l=r.dot(Li);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var zi=Bi();function Bi(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=new Uint32Array(512),i=new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=new Uint32Array(2048),o=new Uint32Array(64),s=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=1199570944,o[32]=2147483648;for(let e=33;e<63;++e)o[e]=2147483648+(e-32<<23);o[63]=3347054592;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}function Vi(e){Math.abs(e)>65504&&B(`DataUtils.toHalfFloat(): Value out of range.`),e=H(e,-65504,65504),zi.floatView[0]=e;let t=zi.uint32View[0],n=t>>23&511;return zi.baseTable[n]+((t&8388607)>>zi.shiftTable[n])}function Hi(e){let t=e>>10;return zi.uint32View[0]=zi.mantissaTable[zi.offsetTable[t]+(e&1023)]+zi.exponentTable[t],zi.floatView[0]}var Ui=class{static toHalfFloat(e){return Vi(e)}static fromHalfFloat(e){return Hi(e)}},Wi=new W,Gi=new U,Ki=0,qi=class extends An{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ki++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=_n,this.updateRanges=[],this.gpuType=it,this.version=0,this._normalizationScale=e===void 0?void 0:er(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Gi.fromBufferAttribute(this,t),Gi.applyMatrix3(e),this.setXY(t,Gi.x,Gi.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Wi.fromBufferAttribute(this,t),Wi.applyMatrix3(e),this.setXYZ(t,Wi.x,Wi.y,Wi.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Wi.fromBufferAttribute(this,t),Wi.applyMatrix4(e),this.setXYZ(t,Wi.x,Wi.y,Wi.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Wi.fromBufferAttribute(this,t),Wi.applyNormalMatrix(e),this.setXYZ(t,Wi.x,Wi.y,Wi.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Wi.fromBufferAttribute(this,t),Wi.transformDirection(e),this.setXYZ(t,Wi.x,Wi.y,Wi.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?tr(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?nr(e,this.array):Math.round(e*t)}},Ji=class extends qi{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Yi=class extends qi{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Xi=class extends qi{constructor(e,t,n){super(new Float32Array(e),t,n)}},Zi=new wi,Qi=new W,$i=new W,ea=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Zi.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Qi.subVectors(e,this.center);let t=Qi.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Qi,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):($i.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Qi.copy(e.center).add($i)),this.expandByPoint(Qi.copy(e.center).sub($i))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ta=0,na=new Dr,ra=new ei,ia=new W,aa=new wi,oa=new wi,sa=new W,ca=class e extends An{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ta++}),this.uuid=Fn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(bn(e)?Yi:Ji)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new G().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return na.makeRotationFromQuaternion(e),this.applyMatrix4(na),this}rotateX(e){return na.makeRotationX(e),this.applyMatrix4(na),this}rotateY(e){return na.makeRotationY(e),this.applyMatrix4(na),this}rotateZ(e){return na.makeRotationZ(e),this.applyMatrix4(na),this}translate(e,t,n){return na.makeTranslation(e,t,n),this.applyMatrix4(na),this}scale(e,t,n){return na.makeScale(e,t,n),this.applyMatrix4(na),this}lookAt(e){return ra.lookAt(e),ra.updateMatrix(),this.applyMatrix4(ra.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ia).negate(),this.translate(ia.x,ia.y,ia.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Xi(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];aa.setFromBufferAttribute(n),this.morphTargetsRelative?(sa.addVectors(this.boundingBox.min,aa.min),this.boundingBox.expandByPoint(sa),sa.addVectors(this.boundingBox.max,aa.max),this.boundingBox.expandByPoint(sa)):(this.boundingBox.expandByPoint(aa.min),this.boundingBox.expandByPoint(aa.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&V(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ea);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new W,1/0);else if(e){let n=this.boundingSphere.center;if(aa.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];oa.setFromBufferAttribute(n),this.morphTargetsRelative?(sa.addVectors(aa.min,oa.min),aa.expandByPoint(sa),sa.addVectors(aa.max,oa.max),aa.expandByPoint(sa)):(aa.expandByPoint(oa.min),aa.expandByPoint(oa.max))}aa.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)sa.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(sa));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)sa.fromBufferAttribute(a,t),o&&(ia.fromBufferAttribute(e,t),sa.add(ia)),r=Math.max(r,n.distanceToSquared(sa))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&V(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){V(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new qi(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new W,s[e]=new W;let l=new W,u=new W,d=new W,f=new U,p=new U,m=new U,h=new W,g=new W;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new W,b=new W,x=new W,S=new W;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new qi(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new W,i=new W,a=new W,o=new W,s=new W,c=new W,l=new W,u=new W;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)sa.fromBufferAttribute(e,t),sa.normalize(),e.setXYZ(t,sa.x,sa.y,sa.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new qi(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},la=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=_n,this.updateRanges=[],this.version=0,this.uuid=Fn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ua(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ua(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function ua(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=Fn()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var da=new W,fa=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:er(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)da.fromBufferAttribute(this,t),da.applyMatrix4(e),this.setXYZ(t,da.x,da.y,da.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)da.fromBufferAttribute(this,t),da.applyNormalMatrix(e),this.setXYZ(t,da.x,da.y,da.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)da.fromBufferAttribute(this,t),da.transformDirection(e),this.setXYZ(t,da.x,da.y,da.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Tn(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new qi(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Tn(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?tr(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?nr(e,this.data.array):Math.round(e*t)}},pa=new W,ma=new W,ha=new G,ga=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=pa.subVectors(n,t).cross(ma.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(pa),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||ha.getNormalMatrix(e),r=this.coplanarPoint(pa).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},_a=0,va=class extends An{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_a++}),this.uuid=Fn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gn,this.stencilZFail=gn,this.stencilZPass=gn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new K().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new ga().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new U().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new U().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},ya=class extends va{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new K(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ba,xa=new W,Sa=new W,Ca=new W,wa=new U,Ta=new U,Ea=new Dr,Da=new W,Oa=new W,ka=new W,Aa=new U,ja=new U,Ma=new U,Na=class extends ei{constructor(e=new ya){if(super(),this.isSprite=!0,this.type=`Sprite`,ba===void 0){ba=new ca;let e=new la(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);ba.setIndex([0,1,2,0,2,3]),ba.setAttribute(`position`,new fa(e,3,0,!1)),ba.setAttribute(`uv`,new fa(e,2,3,!1))}this.geometry=ba,this.material=e,this.center=new U(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&V(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Sa.setFromMatrixScale(this.matrixWorld),Ea.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ca.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Sa.multiplyScalar(-Ca.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;Pa(Da.set(-.5,-.5,0),Ca,a,Sa,r,i),Pa(Oa.set(.5,-.5,0),Ca,a,Sa,r,i),Pa(ka.set(.5,.5,0),Ca,a,Sa,r,i),Aa.set(0,0),ja.set(1,0),Ma.set(1,1);let o=e.ray.intersectTriangle(Da,Oa,ka,!1,xa);if(o===null&&(Pa(Oa.set(-.5,.5,0),Ca,a,Sa,r,i),ja.set(0,1),o=e.ray.intersectTriangle(Da,ka,Oa,!1,xa),o===null))return;let s=e.ray.origin.distanceTo(xa);s<e.near||s>e.far||t.push({distance:s,point:xa.clone(),uv:Ci.getInterpolation(xa,Da,Oa,ka,Aa,ja,Ma,new U),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function Pa(e,t,n,r,i,a){wa.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?Ta.copy(wa):(Ta.x=a*wa.x-i*wa.y,Ta.y=i*wa.x+a*wa.y),e.copy(t),e.x+=Ta.x,e.y+=Ta.y,e.applyMatrix4(Ea)}var Fa=new W,Ia=new W,La=new W,Ra=new W,za=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Fa)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Fa.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Fa.copy(this.origin).addScaledVector(this.direction,t),Fa.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Ia.copy(e).add(t).multiplyScalar(.5),La.copy(t).sub(e).normalize(),Ra.copy(this.origin).sub(Ia);let i=e.distanceTo(t)*.5,a=-this.direction.dot(La),o=Ra.dot(this.direction),s=-Ra.dot(La),c=Ra.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Ia).addScaledVector(La,d),f}intersectSphere(e,t){if(e.radius<0)return null;Fa.subVectors(e.center,this.origin);let n=Fa.dot(this.direction),r=Fa.dot(Fa)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Fa)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let ee=S/w,te=C/w,P=1/w,ne=T-ee*D,re=E-te*D,ie=O-ee*A,ae=k-te*A,oe=j-ee*N,F=M-te*N,se=oe*ae-F*ie,ce=ne*F-re*oe,le=ie*re-ae*ne;if(r){if(se<0||ce<0||le<0)return null}else if((se<0||ce<0||le<0)&&(se>0||ce>0||le>0))return null;let ue=se+ce+le;if(ue===0)return null;let de=P*(se*D+ce*A+le*N);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ba=class extends va{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Lr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Va=new Dr,Ha=new za,Ua=new ea,Wa=new W,Ga=new W,Ka=new W,qa=new W,Ja=new W,Ya=new W,Xa=new W,Za=new W,Qa=class extends ei{constructor(e=new ca,t=new Ba){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Ya.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ja.fromBufferAttribute(s,e),a?Ya.addScaledVector(Ja,r):Ya.addScaledVector(Ja.sub(t),r))}t.add(Ya)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ua.copy(n.boundingSphere),Ua.applyMatrix4(i),Ha.copy(e.ray).recast(e.near),Ua.containsPoint(Ha.origin)===!1&&(Ha.intersectSphere(Ua,Wa)===null||Ha.origin.distanceToSquared(Wa)>(e.far-e.near)**2)||(Va.copy(i).invert(),Ha.copy(e.ray).applyMatrix4(Va),(n.boundingBox===null||Ha.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Ha)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=eo(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=eo(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=eo(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=eo(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function $a(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Za.copy(s),Za.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Za);return l<n.near||l>n.far?null:{distance:l,point:Za.clone(),object:e}}function eo(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Ga),e.getVertexPosition(c,Ka),e.getVertexPosition(l,qa);let u=$a(e,t,n,r,Ga,Ka,qa,Xa);if(u){let e=new W;Ci.getBarycoord(Xa,Ga,Ka,qa,e),i&&(u.uv=Ci.getInterpolatedAttribute(i,s,c,l,e,new U)),a&&(u.uv1=Ci.getInterpolatedAttribute(a,s,c,l,e,new U)),o&&(u.normal=Ci.getInterpolatedAttribute(o,s,c,l,e,new W),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new W,materialIndex:0};Ci.getNormal(Ga,Ka,qa,t.normal),u.face=t,u.barycoord=e}return u}var to=class extends xr{constructor(e=null,t=1,n=1,r,i,a,o,s,c=Ke,l=Ke,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},no=class extends qi{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ro=new ea,io=new U(.5,.5),ao=new W,oo=class{constructor(e=new ga,t=new ga,n=new ga,r=new ga,i=new ga,a=new ga){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ro.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ro.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ro)}intersectsSprite(e){return ro.center.set(0,0,0),ro.radius=.7071067811865476+io.distanceTo(e.center),ro.applyMatrix4(e.matrixWorld),this.intersectsSphere(ro)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(ao.x=r.normal.x>0?e.max.x:e.min.x,ao.y=r.normal.y>0?e.max.y:e.min.y,ao.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ao)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},so=new Dr,co=class e{constructor(){this.coordinateSystem=yn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];so.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new oo),n[e].setFromProjectionMatrix(so,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new oo),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},lo=class extends va{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new K(16777215),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},uo=new W,fo=new W,po=new Dr,mo=new za,ho=new ea,go=new W,_o=new W,vo=class extends ei{constructor(e=new ca,t=new lo){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)uo.fromBufferAttribute(t,e-1),fo.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=uo.distanceTo(fo);e.setAttribute(`lineDistance`,new Xi(n,1))}else B(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ho.copy(n.boundingSphere),ho.applyMatrix4(r),ho.radius+=i,e.ray.intersectsSphere(ho)===!1)return;po.copy(r).invert(),mo.copy(e.ray).applyMatrix4(po);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=yo(this,e,mo,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=yo(this,e,mo,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=yo(this,e,mo,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=yo(this,e,mo,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function yo(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(uo.fromBufferAttribute(s,i),fo.fromBufferAttribute(s,a),n.distanceSqToSegment(uo,fo,go,_o)>r)return;go.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(go);if(!(c<t.near||c>t.far))return{distance:c,point:_o.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var bo=new W,xo=new W,So=class extends vo{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)bo.fromBufferAttribute(t,e),xo.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+bo.distanceTo(xo);e.setAttribute(`lineDistance`,new Xi(n,1))}else B(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Co=class extends va{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new K(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},wo=new Dr,To=new za,Eo=new ea,Do=new W,Oo=class extends ei{constructor(e=new ca,t=new Co){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Eo.copy(n.boundingSphere),Eo.applyMatrix4(r),Eo.radius+=i,e.ray.intersectsSphere(Eo)===!1)return;wo.copy(r).invert(),To.copy(e.ray).applyMatrix4(wo);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Do.fromBufferAttribute(l,n),ko(Do,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Do.fromBufferAttribute(l,a),ko(Do,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function ko(e,t,n,r,i,a,o){let s=To.distanceSqToPoint(e);if(s<n){let n=new W;To.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Ao=class extends xr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},jo=class extends xr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Mo=class extends xr{constructor(e,t,n=rt,r,i,a,o=Ke,s=Ke,c,l=mt,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _r(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},No=class extends Mo{constructor(e,t=rt,n=301,r,i,a=Ke,o=Ke,s,c=mt){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Po=class extends xr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Fo=class e extends ca{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Xi(c,3)),this.setAttribute(`normal`,new Xi(l,3)),this.setAttribute(`uv`,new Xi(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new W;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Io=class e extends ca{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Xi(p,3)),this.setAttribute(`normal`,new Xi(m,3)),this.setAttribute(`uv`,new Xi(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Lo=class e extends ca{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new W,d=new W,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Xi(p,3)),this.setAttribute(`normal`,new Xi(m,3)),this.setAttribute(`uv`,new Xi(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Ro=class extends ca{constructor(e=null){if(super(),this.type=`WireframeGeometry`,this.parameters={geometry:e},e!==null){let t=[],n=new Set,r=new W,i=new W;if(e.index!==null){let a=e.attributes.position,o=e.index,s=e.groups;s.length===0&&(s=[{start:0,count:o.count,materialIndex:0}]);for(let e=0,c=s.length;e<c;++e){let c=s[e],l=c.start,u=c.count;for(let e=l,s=l+u;e<s;e+=3)for(let s=0;s<3;s++){let c=o.getX(e+s),l=o.getX(e+(s+1)%3);r.fromBufferAttribute(a,c),i.fromBufferAttribute(a,l),zo(r,i,n)===!0&&(t.push(r.x,r.y,r.z),t.push(i.x,i.y,i.z))}}}else{let a=e.attributes.position;for(let e=0,o=a.count/3;e<o;e++)for(let o=0;o<3;o++){let s=3*e+o,c=3*e+(o+1)%3;r.fromBufferAttribute(a,s),i.fromBufferAttribute(a,c),zo(r,i,n)===!0&&(t.push(r.x,r.y,r.z),t.push(i.x,i.y,i.z))}}this.setAttribute(`position`,new Xi(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function zo(e,t,n){let r=`${e.x},${e.y},${e.z}-${t.x},${t.y},${t.z}`,i=`${t.x},${t.y},${t.z}-${e.x},${e.y},${e.z}`;return n.has(r)===!0||n.has(i)===!0?!1:(n.add(r),n.add(i),!0)}function Bo(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Ho(i))i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Ho(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Vo(e){let t={};for(let n=0;n<e.length;n++){let r=Bo(e[n]);for(let e in r)t[e]=r[e]}return t}function Ho(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Uo(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Wo(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:dr.workingColorSpace}var Go={clone:Bo,merge:Vo},Ko=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,qo=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Jo=class extends va{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ko,this.fragmentShader=qo,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Bo(e.uniforms),this.uniformsGroups=Uo(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new K().setHex(r.value);break;case`v2`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Sr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new G().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Dr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Yo=class extends Jo{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Xo=class extends va{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=dn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Zo=class extends va{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Qo=class extends lo{constructor(e){super(),this.isLineDashedMaterial=!0,this.type=`LineDashedMaterial`,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function $o(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function es(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var ts=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ns=class extends ts{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:cn,endingEnd:cn}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ln:i=e,o=2*t-n;break;case un:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ln:a=e,s=2*n-t;break;case un:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},rs=class extends ts{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},is=class extends ts{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},as=class extends ts{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=cs(n,t,g,y,r);i[p]=os(x,o,_,b,m)}return i}};function os(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function ss(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function cs(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=os(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=ss(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var ls=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=$o(t,this.TimeBufferType),this.values=$o(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:$o(e.times,Array),values:$o(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),es(e.settings)&&(n.settings={inTangents:$o(e.settings.inTangents,Array),outTangents:$o(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new is(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new rs(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ns(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new as(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case rn:t=this.InterpolantFactoryMethodDiscrete;break;case an:t=this.InterpolantFactoryMethodLinear;break;case on:t=this.InterpolantFactoryMethodSmooth;break;case sn:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return rn;case this.InterpolantFactoryMethodLinear:return an;case this.InterpolantFactoryMethodSmooth:return on;case this.InterpolantFactoryMethodBezier:return sn}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;es(this.settings)&&(us(this.settings.inTangents,e),us(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;es(this.settings)&&(ds(this.settings.inTangents,e),ds(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(V(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(V(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){V(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){V(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&xn(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){V(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===on,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,es(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function us(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function ds(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}ls.prototype.ValueTypeName=``,ls.prototype.TimeBufferType=Float32Array,ls.prototype.ValueBufferType=Float32Array,ls.prototype.DefaultInterpolation=an;var fs=class extends ls{constructor(e,t,n){super(e,t,n)}};fs.prototype.ValueTypeName=`bool`,fs.prototype.ValueBufferType=Array,fs.prototype.DefaultInterpolation=rn,fs.prototype.InterpolantFactoryMethodLinear=void 0,fs.prototype.InterpolantFactoryMethodSmooth=void 0;var ps=class extends ls{constructor(e,t,n,r){super(e,t,n,r)}};ps.prototype.ValueTypeName=`color`;var ms=class extends ls{constructor(e,t,n,r){super(e,t,n,r)}};ms.prototype.ValueTypeName=`number`;var hs=class extends ts{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)ir.slerpFlat(i,0,a,c-o,a,c,s);return i}},gs=class extends ls{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new hs(this.times,this.values,this.getValueSize(),e)}};gs.prototype.ValueTypeName=`quaternion`,gs.prototype.InterpolantFactoryMethodSmooth=void 0;var _s=class extends ls{constructor(e,t,n){super(e,t,n)}};_s.prototype.ValueTypeName=`string`,_s.prototype.ValueBufferType=Array,_s.prototype.DefaultInterpolation=rn,_s.prototype.InterpolantFactoryMethodLinear=void 0,_s.prototype.InterpolantFactoryMethodSmooth=void 0;var vs=class extends ls{constructor(e,t,n,r){super(e,t,n,r)}};vs.prototype.ValueTypeName=`vector`;var ys={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(bs(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!bs(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function bs(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var xs=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},Ss=class{constructor(e){this.manager=e===void 0?xs:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Ss.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var Cs=new WeakMap,ws=class extends Ss{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=ys.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=Cs.get(a);e===void 0&&(e=[],Cs.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=Sn(`img`);function s(){l(),t&&t(this);let n=Cs.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}Cs.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),ys.remove(`image:${e}`);let n=Cs.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}Cs.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ys.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},Ts=class extends Ss{constructor(e){super(e)}load(e,t,n,r){let i=new xr,a=new ws(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},Es=new W,Ds=new ir,Os=new W,ks=class extends ei{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Dr,this.projectionMatrix=new Dr,this.projectionMatrixInverse=new Dr,this.coordinateSystem=yn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Es,Ds,Os),Os.x===1&&Os.y===1&&Os.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Es,Ds,Os.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Es,Ds,Os),Os.x===1&&Os.y===1&&Os.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Es,Ds,Os.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},As=new W,js=new U,Ms=new U,Ns=class extends ks{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Pn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Nn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Pn*2*Math.atan(Math.tan(Nn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){As.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(As.x,As.y).multiplyScalar(-e/As.z),As.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(As.x,As.y).multiplyScalar(-e/As.z)}getViewSize(e,t){return this.getViewBounds(e,js,Ms),t.subVectors(Ms,js)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Nn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ps=class extends ks{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Fs=class extends ca{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},Is=-90,Ls=1,Rs=class extends ei{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ns(Is,Ls,e,t);r.layers=this.layers,this.add(r);let i=new Ns(Is,Ls,e,t);i.layers=this.layers,this.add(i);let a=new Ns(Is,Ls,e,t);a.layers=this.layers,this.add(a);let o=new Ns(Is,Ls,e,t);o.layers=this.layers,this.add(o);let s=new Ns(Is,Ls,e,t);s.layers=this.layers,this.add(s);let c=new Ns(Is,Ls,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},zs=class extends Ns{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Bs=`\\[\\]\\.:\\/`,Vs=RegExp(`[\\[\\]\\.:\\/]`,`g`),Hs=`[^\\[\\]\\.:\\/]`,Us=`[^`+Bs.replace(`\\.`,``)+`]`,Ws=`((?:WC+[\\/:])*)`.replace(`WC`,Hs),Gs=`(WCOD+)?`.replace(`WCOD`,Us),Ks=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Hs),qs=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Hs),Js=RegExp(`^`+Ws+Gs+Ks+qs+`$`),Ys=[`material`,`materials`,`bones`,`map`],Xs=class{constructor(e,t,n){let r=n||Zs.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Zs=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Vs,``)}static parseTrackName(e){let t=Js.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Ys.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){V(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){V(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){V(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){V(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){V(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;V(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Zs.Composite=Xs,Zs.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Zs.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Zs.prototype.GetterByBindingType=[Zs.prototype._getValue_direct,Zs.prototype._getValue_array,Zs.prototype._getValue_arrayElement,Zs.prototype._getValue_toArray],Zs.prototype.SetterByBindingTypeAndVersioning=[[Zs.prototype._setValue_direct,Zs.prototype._setValue_direct_setNeedsUpdate,Zs.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Zs.prototype._setValue_array,Zs.prototype._setValue_array_setNeedsUpdate,Zs.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Zs.prototype._setValue_arrayElement,Zs.prototype._setValue_arrayElement_setNeedsUpdate,Zs.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Zs.prototype._setValue_fromArray,Zs.prototype._setValue_fromArray_setNeedsUpdate,Zs.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Qs=class extends la{constructor(e,t,n=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}},$s=new Dr,ec=class{constructor(e,t,n=0,r=1/0){this.ray=new za(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new Rr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):V(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return $s.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4($s),this}intersectObject(e,t=!0,n=[]){return nc(e,this,n,t),n.sort(tc),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)nc(e[r],this,n,t);return n.sort(tc),n}};function tc(e,t){return e.distance-t.distance}function nc(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)nc(r[e],t,n,!0)}}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var rc=new W,ic=new W,ac=new W,oc=new W,sc=new W,cc=new W,lc=new W,uc=class{constructor(e=new W,t=new W){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){rc.subVectors(e,this.start),ic.subVectors(this.end,this.start);let n=ic.dot(ic);if(n===0)return 0;let r=ic.dot(rc)/n;return t&&(r=H(r,0,1)),r}closestPointToPoint(e,t,n){let r=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(r).add(this.start)}distanceSqToLine3(e,t=cc,n=lc){let r=1e-8*1e-8,i,a,o=this.start,s=e.start,c=this.end,l=e.end;ac.subVectors(c,o),oc.subVectors(l,s),sc.subVectors(o,s);let u=ac.dot(ac),d=oc.dot(oc),f=oc.dot(sc);if(u<=r&&d<=r)return t.copy(o),n.copy(s),t.distanceToSquared(n);if(u<=r)i=0,a=f/d,a=H(a,0,1);else{let e=ac.dot(sc);if(d<=r)a=0,i=H(-e/u,0,1);else{let t=ac.dot(oc),n=u*d-t*t;i=n===0?0:H((t*f-e*d)/n,0,1),a=(t*i+f)/d,a<0?(a=0,i=H(-e/u,0,1)):a>1&&(a=1,i=H((t-e)/u,0,1))}}return t.copy(o).addScaledVector(ac,i),n.copy(s).addScaledVector(oc,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function dc(e,t,n,r){let i=fc(r);switch(n){case dt:return e*t;case gt:return e*t/i.components*i.byteLength;case _t:return e*t/i.components*i.byteLength;case vt:return e*t*2/i.components*i.byteLength;case yt:return e*t*2/i.components*i.byteLength;case ft:return e*t*3/i.components*i.byteLength;case pt:return e*t*4/i.components*i.byteLength;case bt:return e*t*4/i.components*i.byteLength;case xt:case St:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Ct:case wt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Et:case Ot:return Math.max(e,16)*Math.max(t,8)/4;case Tt:case Dt:return Math.max(e,8)*Math.max(t,8)/2;case kt:case At:case Mt:case Nt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case jt:case Pt:case Ft:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case It:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Lt:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case Rt:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case zt:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Bt:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Vt:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Ht:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Ut:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Wt:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Gt:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Kt:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case qt:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Jt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Yt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Xt:case Zt:case Qt:return Math.ceil(e/4)*Math.ceil(t/4)*16;case $t:case en:return Math.ceil(e/4)*Math.ceil(t/4)*8;case tn:case nn:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function fc(e){switch(e){case Qe:case $e:return{byteLength:1,components:1};case tt:case et:case at:return{byteLength:2,components:1};case ot:case st:return{byteLength:2,components:4};case rt:case nt:case it:return{byteLength:4,components:1};case lt:case ut:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function pc(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function mc(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var q={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},J={common:{diffuse:{value:new K(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new G}},envmap:{envMap:{value:null},envMapRotation:{value:new G},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new G}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new G}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new G},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new G},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new G},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new G}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new G}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new G}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new K(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0},uvTransform:{value:new G}},sprite:{diffuse:{value:new K(16777215)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}}},hc={basic:{uniforms:Vo([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.fog]),vertexShader:q.meshbasic_vert,fragmentShader:q.meshbasic_frag},lambert:{uniforms:Vo([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:q.meshlambert_vert,fragmentShader:q.meshlambert_frag},phong:{uniforms:Vo([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:q.meshphong_vert,fragmentShader:q.meshphong_frag},standard:{uniforms:Vo([J.common,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.roughnessmap,J.metalnessmap,J.fog,J.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag},toon:{uniforms:Vo([J.common,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.gradientmap,J.fog,J.lights,{emissive:{value:new K(0)}}]),vertexShader:q.meshtoon_vert,fragmentShader:q.meshtoon_frag},matcap:{uniforms:Vo([J.common,J.bumpmap,J.normalmap,J.displacementmap,J.fog,{matcap:{value:null}}]),vertexShader:q.meshmatcap_vert,fragmentShader:q.meshmatcap_frag},points:{uniforms:Vo([J.points,J.fog]),vertexShader:q.points_vert,fragmentShader:q.points_frag},dashed:{uniforms:Vo([J.common,J.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:q.linedashed_vert,fragmentShader:q.linedashed_frag},depth:{uniforms:Vo([J.common,J.displacementmap]),vertexShader:q.depth_vert,fragmentShader:q.depth_frag},normal:{uniforms:Vo([J.common,J.bumpmap,J.normalmap,J.displacementmap,{opacity:{value:1}}]),vertexShader:q.meshnormal_vert,fragmentShader:q.meshnormal_frag},sprite:{uniforms:Vo([J.sprite,J.fog]),vertexShader:q.sprite_vert,fragmentShader:q.sprite_frag},background:{uniforms:{uvTransform:{value:new G},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:q.background_vert,fragmentShader:q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new G}},vertexShader:q.backgroundCube_vert,fragmentShader:q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:q.cube_vert,fragmentShader:q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:q.equirect_vert,fragmentShader:q.equirect_frag},distance:{uniforms:Vo([J.common,J.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:q.distance_vert,fragmentShader:q.distance_frag},shadow:{uniforms:Vo([J.lights,J.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:q.shadow_vert,fragmentShader:q.shadow_frag}};hc.physical={uniforms:Vo([hc.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new G},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new G},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new G},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new G},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new G},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new G},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new G},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new G},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new G},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new G},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new G},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new G},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new G}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag};var gc={r:0,b:0,g:0},_c=new Dr,vc=new G;vc.set(-1,0,0,0,1,0,0,0,1);function yc(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Qa(new Fo(1,1,1),new Jo({name:`BackgroundCubeMaterial`,uniforms:Bo(hc.backgroundCube.uniforms),vertexShader:hc.backgroundCube.vertexShader,fragmentShader:hc.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(_c.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(vc),l.material.toneMapped=dr.getTransfer(i.colorSpace)!==hn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Qa(new Io(2,2),new Jo({name:`BackgroundMaterial`,uniforms:Bo(hc.background.uniforms),vertexShader:hc.background.vertexShader,fragmentShader:hc.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=dr.getTransfer(i.colorSpace)!==hn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(gc,Wo(e)),n.buffers.color.setClear(gc.r,gc.g,gc.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function bc(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function xc(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function Sc(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(B(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Cc(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ga,s=new G,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var wc=class extends wr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ao(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Fo(5,5,5),i=new Jo({name:`CubemapFromEquirect`,uniforms:Bo(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Qa(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Ye),new Rs(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Tc=256,Ec=3,Dc=20,Oc=256,kc=16,Ac=3,jc=new W,Mc=new K,Nc=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Rs(1,10,null),this._boxMesh=new Qa(new Fo(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=jc}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Mc));let h=new Rs(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Bc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=zc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Tc,Qn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Tc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Pc(e,!1,!1),n=Math.log2(e)-Ec;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Pc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Bc()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=zc()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Ic(),this._integrationMaterial=Lc());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/kc);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Ac)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Oc*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Rc());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Pc(e,t,n){return new wc(e,{minFilter:Ze,generateMipmaps:t,type:at,colorSpace:pn,depthBuffer:n})}function Fc(e,t,n){return new Jo({name:e,uniforms:t,vertexShader:q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Ic(){return Fc(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Oc}u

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
	`)}function Lc(){return Fc(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:kc}},`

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
	`)}function Rc(){return Fc(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Dc}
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
	`)}function zc(){return Fc(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function Bc(){return Fc(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Vc(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new wc(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Nc(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Nc(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Hc(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Dn(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Uc(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Yi:Ji)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Wc(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Gc(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:V(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Kc(e,t,n){let r=new WeakMap,i=new Sr;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Tr(h,p,m,u);g.type=it,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new U(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function qc(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Jc={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Yc(e,t,n,r,i,a){let o=new wr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ca;u.setAttribute(`position`,new Xi([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Xi([0,2,0,0,2,0],2));let d=new Yo({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Qa(u,d),p=new Ps(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new wr(t,n,{type:at,depthBuffer:!1,stencilBuffer:!1}),c=new wr(t,n,{type:at,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Mo(t,n),a===!0&&(l.format=ht,l.type=ct)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},dr.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Jc[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Xc=new xr,Zc=new Mo(1,1),Qc=new No(1),$c=new Tr,el=new Er,tl=new Ao,nl=[],rl=[],il=new Float32Array(16),al=new Float32Array(9),ol=new Float32Array(4);function sl(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=nl[i];if(a===void 0&&(a=new Float32Array(i),nl[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function cl(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ll(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ul(e,t){let n=rl[t];n===void 0&&(n=new Int32Array(t),rl[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function dl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function fl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cl(n,t))return;e.uniform2fv(this.addr,t),ll(n,t)}}function pl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(cl(n,t))return;e.uniform3fv(this.addr,t),ll(n,t)}}function ml(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cl(n,t))return;e.uniform4fv(this.addr,t),ll(n,t)}}function hl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cl(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ll(n,t)}else{if(cl(n,r))return;ol.set(r),e.uniformMatrix2fv(this.addr,!1,ol),ll(n,r)}}function gl(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cl(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ll(n,t)}else{if(cl(n,r))return;al.set(r),e.uniformMatrix3fv(this.addr,!1,al),ll(n,r)}}function _l(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cl(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ll(n,t)}else{if(cl(n,r))return;il.set(r),e.uniformMatrix4fv(this.addr,!1,il),ll(n,r)}}function vl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function yl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cl(n,t))return;e.uniform2iv(this.addr,t),ll(n,t)}}function bl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(cl(n,t))return;e.uniform3iv(this.addr,t),ll(n,t)}}function xl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cl(n,t))return;e.uniform4iv(this.addr,t),ll(n,t)}}function Sl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Cl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cl(n,t))return;e.uniform2uiv(this.addr,t),ll(n,t)}}function wl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(cl(n,t))return;e.uniform3uiv(this.addr,t),ll(n,t)}}function Tl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cl(n,t))return;e.uniform4uiv(this.addr,t),ll(n,t)}}function El(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Dl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?El(Zc):Xc,n.setTexture2D(t||a,i)}function Ol(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||el,i)}function kl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?El(Qc):tl,n.setTextureCube(t||a,i)}function Al(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||$c,i)}function jl(e){switch(e){case 5126:return dl;case 35664:return fl;case 35665:return pl;case 35666:return ml;case 35674:return hl;case 35675:return gl;case 35676:return _l;case 5124:case 35670:return vl;case 35667:case 35671:return yl;case 35668:case 35672:return bl;case 35669:case 35673:return xl;case 5125:return Sl;case 36294:return Cl;case 36295:return wl;case 36296:return Tl;case 35678:case 36198:case 36298:case 36306:case 35682:return Dl;case 35679:case 36299:case 36307:return Ol;case 35680:case 36300:case 36308:case 36293:return kl;case 36289:case 36303:case 36311:case 36292:return Al}}function Ml(e,t){e.uniform1fv(this.addr,t)}function Nl(e,t){let n=sl(t,this.size,2);e.uniform2fv(this.addr,n)}function Pl(e,t){let n=sl(t,this.size,3);e.uniform3fv(this.addr,n)}function Fl(e,t){let n=sl(t,this.size,4);e.uniform4fv(this.addr,n)}function Il(e,t){let n=sl(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ll(e,t){let n=sl(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Rl(e,t){let n=sl(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function zl(e,t){e.uniform1iv(this.addr,t)}function Bl(e,t){e.uniform2iv(this.addr,t)}function Vl(e,t){e.uniform3iv(this.addr,t)}function Hl(e,t){e.uniform4iv(this.addr,t)}function Ul(e,t){e.uniform1uiv(this.addr,t)}function Wl(e,t){e.uniform2uiv(this.addr,t)}function Gl(e,t){e.uniform3uiv(this.addr,t)}function Kl(e,t){e.uniform4uiv(this.addr,t)}function ql(e,t,n){let r=this.cache,i=t.length,a=ul(n,i);cl(r,a)||(e.uniform1iv(this.addr,a),ll(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?El(Zc):Xc;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Jl(e,t,n){let r=this.cache,i=t.length,a=ul(n,i);cl(r,a)||(e.uniform1iv(this.addr,a),ll(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||el,a[e])}function Yl(e,t,n){let r=this.cache,i=t.length,a=ul(n,i);cl(r,a)||(e.uniform1iv(this.addr,a),ll(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?El(Qc):tl;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Xl(e,t,n){let r=this.cache,i=t.length,a=ul(n,i);cl(r,a)||(e.uniform1iv(this.addr,a),ll(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||$c,a[e])}function Zl(e){switch(e){case 5126:return Ml;case 35664:return Nl;case 35665:return Pl;case 35666:return Fl;case 35674:return Il;case 35675:return Ll;case 35676:return Rl;case 5124:case 35670:return zl;case 35667:case 35671:return Bl;case 35668:case 35672:return Vl;case 35669:case 35673:return Hl;case 5125:return Ul;case 36294:return Wl;case 36295:return Gl;case 36296:return Kl;case 35678:case 36198:case 36298:case 36306:case 35682:return ql;case 35679:case 36299:case 36307:return Jl;case 35680:case 36300:case 36308:case 36293:return Yl;case 36289:case 36303:case 36311:case 36292:return Xl}}var Ql=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=jl(t.type)}},$l=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Zl(t.type)}},eu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},tu=/(\w+)(\])?(\[|\.)?/g;function nu(e,t){e.seq.push(t),e.map[t.id]=t}function ru(e,t,n){let r=e.name,i=r.length;for(tu.lastIndex=0;;){let a=tu.exec(r),o=tu.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){nu(n,l===void 0?new Ql(s,e,t):new $l(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new eu(s),nu(n,e)),n=e}}}var iu=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);ru(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function au(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ou=37297,su=0;function cu(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var lu=new G;function uu(e){dr._getMatrix(lu,dr.workingColorSpace,e);let t=`mat3( ${lu.elements.map(e=>e.toFixed(4))} )`;switch(dr.getTransfer(e)){case mn:return[t,`LinearTransferOETF`];case hn:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function du(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+cu(e.getShaderSource(t),r)}return i}function fu(e,t){let n=uu(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var pu={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function mu(e,t){let n=pu[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var hu=new W;function gu(){return dr.getLuminanceCoefficients(hu),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${hu.x.toFixed(4)}, ${hu.y.toFixed(4)}, ${hu.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function _u(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(bu).join(`
`)}function vu(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function yu(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function bu(e){return e!==``}function xu(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Su(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Cu=/^[ \t]*#include +<([\w\d./]+)>/gm;function wu(e){return e.replace(Cu,Tu)}function Tu(e,t){let n=q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return wu(n)}var Eu=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Du(e){return e.replace(Eu,Ou)}function Ou(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function ku(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Au={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function ju(e){return Au[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Mu={302:`ENVMAP_MODE_REFRACTION`};function Nu(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Mu[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Pu={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Fu(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Pu[e.combine]||`ENVMAP_BLENDING_NONE`}function Iu(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=ju(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Nu(n),d=Fu(n),f=_u(n),p=vu(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(bu).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(bu).join(`
`),g.length>0&&(g+=`
`)):(h=[ku(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(bu).join(`
`),g=[ku(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:q.tonemapping_pars_fragment,n.toneMapping===0?``:mu(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,q.colorspace_pars_fragment,fu(`linearToOutputTexel`,n.outputColorSpace),gu(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(bu).join(`
`)),o=wu(o),o=xu(o,n),o=Su(o,n),s=wu(s),s=xu(s,n),s=Su(s,n),o=Du(o),s=Du(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=au(i,i.VERTEX_SHADER,v),x=au(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=du(i,b,`vertex`),n=du(i,x,`fragment`);V(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new iu(i,m),w=yu(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,ou)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=su++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Lu=0,Ru=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new zu(e),t.set(e,n)),n}},zu=class{constructor(e){this.id=Lu++,this.code=e,this.usedTimes=0}};function Bu(e){return e===1030||e===37490||e===36285}function Vu(e,t,n,r,i,a){let o=new Rr,s=new Ru,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=hc[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,ee=!!i.map,te=!!i.matcap,P=!!b,ne=P&&b.isPMREMTexture===!0,re=!!i.aoMap,ie=!!i.lightMap,ae=!!i.bumpMap&&i.wireframe===!1,oe=!!i.normalMap,F=!!i.displacementMap,se=!!i.emissiveMap,ce=!!i.metalnessMap,le=!!i.roughnessMap,ue=i.anisotropy>0,de=i.clearcoat>0,fe=i.diffuseRoughness>0,pe=i.dispersion>0,me=i.retroreflectivity>0,he=i.iridescence>0,ge=i.sheen>0,_e=i.transmission>0,ve=ue&&!!i.anisotropyMap,ye=de&&!!i.clearcoatMap,be=de&&!!i.clearcoatNormalMap,xe=de&&!!i.clearcoatRoughnessMap,Se=fe&&!!i.diffuseRoughnessMap,I=he&&!!i.iridescenceMap,Ce=he&&!!i.iridescenceThicknessMap,we=ge&&!!i.sheenColorMap,Te=ge&&!!i.sheenRoughnessMap,L=!!i.specularMap,Ee=!!i.specularColorMap,R=!!i.specularIntensityMap,z=_e&&!!i.transmissionMap,De=_e&&!!i.thicknessMap,Oe=!!i.gradientMap,ke=!!i.alphaMap,Ae=i.alphaTest>0,je=!!i.alphaHash,Me=!!i.extensions,Ne=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ne=e.toneMapping);let Pe=ne?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Fe={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:dr.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ee,matcap:te,envMap:P,envMapMode:P&&b.mapping,envMapPMREM:ne,envMapMaxLod:ne?Pe.length-1:null,envMapSize:ne?Pe[0].width:null,aoMap:re,lightMap:ie,bumpMap:ae,normalMap:oe,displacementMap:F,emissiveMap:se,normalMapObjectSpace:oe&&i.normalMapType===1,normalMapTangentSpace:oe&&i.normalMapType===0,packedNormalMap:oe&&i.normalMapType===0&&Bu(i.normalMap.format),metalnessMap:ce,roughnessMap:le,anisotropy:ue,anisotropyMap:ve,clearcoat:de,clearcoatMap:ye,clearcoatNormalMap:be,clearcoatRoughnessMap:xe,diffuseRoughness:fe,diffuseRoughnessMap:Se,dispersion:pe,retroreflection:me,iridescence:he,iridescenceMap:I,iridescenceThicknessMap:Ce,sheen:ge,sheenColorMap:we,sheenRoughnessMap:Te,specularMap:L,specularColorMap:Ee,specularIntensityMap:R,transmission:_e,transmissionMap:z,thicknessMap:De,gradientMap:Oe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ke,alphaTest:Ae,alphaHash:je,combine:i.combine,mapUv:ee&&p(i.map.channel),aoMapUv:re&&p(i.aoMap.channel),lightMapUv:ie&&p(i.lightMap.channel),bumpMapUv:ae&&p(i.bumpMap.channel),normalMapUv:oe&&p(i.normalMap.channel),displacementMapUv:F&&p(i.displacementMap.channel),emissiveMapUv:se&&p(i.emissiveMap.channel),metalnessMapUv:ce&&p(i.metalnessMap.channel),roughnessMapUv:le&&p(i.roughnessMap.channel),anisotropyMapUv:ve&&p(i.anisotropyMap.channel),clearcoatMapUv:ye&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:be&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:xe&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Se&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:I&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:we&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Te&&p(i.sheenRoughnessMap.channel),specularMapUv:L&&p(i.specularMap.channel),specularColorMapUv:Ee&&p(i.specularColorMap.channel),specularIntensityMapUv:R&&p(i.specularIntensityMap.channel),transmissionMapUv:z&&p(i.transmissionMap.channel),thicknessMapUv:De&&p(i.thicknessMap.channel),alphaMapUv:ke&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(oe||ue),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(ee||ke),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&oe===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ne,decodeVideoTexture:ee&&i.map.isVideoTexture===!0&&dr.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:se&&i.emissiveMap.isVideoTexture===!0&&dr.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Me&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Me&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Fe.vertexUv1s=c.has(1),Fe.vertexUv2s=c.has(2),Fe.vertexUv3s=c.has(3),c.clear(),Fe}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=hc[t];n=Go.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Iu(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Hu(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Uu(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Wu(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Gu(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Uu),r.length>1&&r.sort(t||Wu),i.length>1&&i.sort(t||Wu)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Ku(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Gu,e.set(t,[i])):n>=r.length?(i=new Gu,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function qu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new W,color:new K};break;case`SpotLight`:n={position:new W,direction:new W,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new W,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new W,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new W,halfWidth:new W,halfHeight:new W}}return e[t.id]=n,n}}}function Ju(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Yu=0;function Xu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Zu(e){let t=new qu,n=Ju(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new W);let i=new W,a=new Dr,o=new Dr;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Xu);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=J.LTC_FLOAT_1,r.rectAreaLTC2=J.LTC_FLOAT_2):(r.rectAreaLTC1=J.LTC_HALF_1,r.rectAreaLTC2=J.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Yu++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Qu(e){let t=new Zu(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function $u(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Qu(e),t.set(n,[a])):r>=i.length?(a=new Qu(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var ed=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,td=`uniform sampler2D shadow_pass;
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
}`,nd=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],rd=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],id=new Dr,ad=new W,od=new W;function sd(e,t,n){let r=new oo,i=new U,a=new U,o=new Sr,s=new Xo,c=new Zo,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Jo({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:ed,fragmentShader:td}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ca;m.setAttribute(`position`,new qi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Qa(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){B(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new wr(i.x,i.y,{format:vt,type:at,minFilter:Ye,magFilter:Ye,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Mo(i.x,i.y,it),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=mt,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ke,d.map.depthTexture.magFilter=Ke}else l.isPointLight?(d.map=new wc(i.x),d.map.depthTexture=new No(i.x,rt)):(d.map=new wr(i.x,i.y),d.map.depthTexture=new Mo(i.x,i.y,rt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=mt,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=Ye,d.map.depthTexture.magFilter=Ye):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ke,d.map.depthTexture.magFilter=Ke);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&4294967294?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),ad.setFromMatrixPosition(l.matrixWorld),e.position.copy(ad),od.copy(e.position),od.add(nd[t]),e.up.copy(rd[t]),e.lookAt(od),e.updateMatrixWorld(),n.makeTranslation(-ad.x,-ad.y,-ad.z),id.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(id,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new wr(i.x,i.y,{format:vt,type:at}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function cd(e,t){function n(){let t=!1,n=new Sr,r=null,i=new Sr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):le(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=kn[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):le(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new K(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,ee=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),N=ee>=2):(ee=parseFloat(/^WebGL (\d)/.exec(te)[1]),N=ee>=1);let P=null,ne={},re=e.getParameter(e.SCISSOR_BOX),ie=e.getParameter(e.VIEWPORT),ae=new Sr().fromArray(re),oe=new Sr().fromArray(ie);function F(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=F(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=F(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=F(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=F(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),ce(e.DEPTH_TEST),o.setFunc(3),_e(!1),ve(1),ce(e.CULL_FACE),he(0);function ce(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function le(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ue(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function de(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function fe(t){return h!==t&&(e.useProgram(t),h=t,!0)}let pe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};pe[103]=e.MIN,pe[104]=e.MAX;let me={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function he(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(le(e.BLEND),g=!1);else if(g===!1&&(ce(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:V(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:V(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:V(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:V(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(pe[n],pe[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(me[r],me[i],me[o],me[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ge(t,n){t.side===2?le(e.CULL_FACE):ce(e.CULL_FACE);let r=t.side===1;n&&(r=!r),_e(r),t.blending===1&&t.transparent===!1?he(0):he(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),be(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):le(e.SAMPLE_ALPHA_TO_COVERAGE)}function _e(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ve(t){t===0?le(e.CULL_FACE):(ce(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function ye(t){t!==k&&(N&&e.lineWidth(t),k=t)}function be(t,n,r){t?(ce(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):le(e.POLYGON_OFFSET_FILL)}function xe(t){t?ce(e.SCISSOR_TEST):le(e.SCISSOR_TEST)}function Se(t){t===void 0&&(t=e.TEXTURE0+M-1),P!==t&&(e.activeTexture(t),P=t)}function I(t,n,r){r===void 0&&(r=P===null?e.TEXTURE0+M-1:P);let i=ne[r];i===void 0&&(i={type:void 0,texture:void 0},ne[r]=i),(i.type!==t||i.texture!==n)&&(P!==r&&(e.activeTexture(r),P=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)}function Ce(){let t=ne[P];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function we(){try{e.compressedTexImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Te(){try{e.compressedTexImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function L(){try{e.texSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ee(){try{e.texSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function R(){try{e.compressedTexSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function z(){try{e.compressedTexSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function De(){try{e.texStorage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Oe(){try{e.texStorage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function ke(){try{e.texImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ae(){try{e.texImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function je(t){return d[t]===void 0?e.getParameter(t):d[t]}function Me(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ne(t){ae.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ae.copy(t))}function Pe(t){oe.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),oe.copy(t))}function Fe(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Ie(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Le(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},P=null,ne={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new K(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ae.set(0,0,e.canvas.width,e.canvas.height),oe.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:ce,disable:le,bindFramebuffer:ue,drawBuffers:de,useProgram:fe,setBlending:he,setMaterial:ge,setFlipSided:_e,setCullFace:ve,setLineWidth:ye,setPolygonOffset:be,setScissorTest:xe,activeTexture:Se,bindTexture:I,unbindTexture:Ce,compressedTexImage2D:we,compressedTexImage3D:Te,texImage2D:ke,texImage3D:Ae,pixelStorei:Me,getParameter:je,updateUBOMapping:Fe,uniformBlockBinding:Ie,texStorage2D:De,texStorage3D:Oe,texSubImage2D:L,texSubImage3D:Ee,compressedTexSubImage2D:R,compressedTexSubImage3D:z,scissor:Ne,viewport:Pe,reset:Le}}function ld(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new U,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):Sn(`canvas`)}function v(e,t,n){let r=1,i=De(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?mn:dr.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),M(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),ee(e)}function j(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&N(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function N(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function ee(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let te=0;function P(){te=0}function ne(){return te}function re(e){te=e}function ie(){let e=te;return e>=i.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),te+=1,e}function ae(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function oe(t,i){let a=r.get(t);if(t.isVideoTexture&&R(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ge(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function F(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function se(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ge(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function ce(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?_e(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let le={[Ue]:e.REPEAT,[We]:e.CLAMP_TO_EDGE,[Ge]:e.MIRRORED_REPEAT},ue={[Ke]:e.NEAREST,[qe]:e.NEAREST_MIPMAP_NEAREST,[Je]:e.NEAREST_MIPMAP_LINEAR,[Ye]:e.LINEAR,[Xe]:e.LINEAR_MIPMAP_NEAREST,[Ze]:e.LINEAR_MIPMAP_LINEAR},de={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function fe(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&B(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,le[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,le[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,le[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ue[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ue[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,de[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function pe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=ae(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function me(e,t,n){return Math.floor(Math.floor(e/n)/t)}function he(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=me(n.start,r.width,4),c=me(t.start,r.width,4);n.start<=i+1&&a===c&&me(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ge(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=pe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=dr.getPrimaries(dr.workingColorSpace),r=o.colorSpace===``?null:dr.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=z(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);fe(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===ht,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&he(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=dc(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=dc(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=De(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=De(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function _e(t,o,s){if(o.image.length!==6)return;let c=pe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=dr.getPrimaries(dr.workingColorSpace),r=o.colorSpace===``?null:dr.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=z(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);fe(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===ht,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=De(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ve(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Ee(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,L(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ye(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Ee(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,L(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,L(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);Ee(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,L(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,L(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function be(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ce(i.depthTexture,0):oe(i.depthTexture,0);let u=c.__webglTexture,d=L(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Ee(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Ee(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function xe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)be(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?be(i.__webglFramebuffer[0],t,0):be(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ye(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ye(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function Se(t,n,i){let a=r.get(t);n!==void 0&&ve(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&xe(t)}function I(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Ee(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=L(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ye(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),fe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ve(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ve(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),fe(c,a),ve(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),fe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ve(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ve(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&xe(t)}function Ce(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}}let we=[];function Te(t){if(t.samples>0){if(Ee(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(we.length=0,we.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&we.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,we))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function L(e){return Math.min(i.maxSamples,e.samples)}function Ee(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function R(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function z(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(dr.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):V(`WebGLTextures: Unsupported texture color space:`,n)),t}function De(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=ie,this.resetTextureUnits=P,this.getTextureUnits=ne,this.setTextureUnits=re,this.setTexture2D=oe,this.setTexture2DArray=F,this.setTexture3D=se,this.setTextureCube=ce,this.rebindTextures=Se,this.setupRenderTarget=I,this.updateRenderTargetMipmap=Ce,this.updateMultisampleRenderTarget=Te,this.setupDepthRenderbuffer=xe,this.setupFrameBufferTexture=ve,this.useMultisampledRTT=Ee,this.dispose=j}function ud(e,t){function n(n,r=``){let i,a=dr.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var dd=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fd=`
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

}`,pd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Po(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Jo({vertexShader:dd,fragmentShader:fd,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Qa(new Io(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},md=class extends An{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new pd,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new U,C=null,w=null,T=new Ns;T.viewport=new Sr;let E=new Ns;E.viewport=new Sr;let D=[T,E],O=new zs,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new ri,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new ri,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new ri,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ht:mt,a=_.stencil?ct:rt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new wr(d.textureWidth,d.textureHeight,{format:pt,type:Qe,depthTexture:new Mo(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new wr(f.framebufferWidth,f.framebufferHeight,{format:pt,type:Qe,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;ee(O,i);for(let e=0;e<a.length;e++)ee(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),te(e,O,i)};function te(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Pn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let P=null;function ne(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new Ns,o.layers.enable(n),o.viewport=new Sr,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Po,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}P&&P(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let re=new pc;re.setAnimationLoop(ne),this.setAnimationLoop=function(e){P=e},this.dispose=function(){}}},hd=new Dr,gd=new G;gd.set(-1,0,0,0,1,0,0,0,1);function _d(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Wo(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(hd.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(gd),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function vd(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var yd=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),bd=null;function xd(){return bd===null&&(bd=new to(yd,16,16,vt,at),bd.name=`DFG_LUT`,bd.minFilter=Ye,bd.magFilter=Ye,bd.wrapS=We,bd.wrapT=We,bd.generateMipmaps=!1,bd.needsUpdate=!0),bd}var Sd=class{constructor(e={}){let{canvas:t=Cn(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Qe}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([bt,yt,_t]),g=new Set([Qe,rt,tt,ct,ot,st]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=fn;let j=0,M=0,N=null,ee=-1,te=null,P=new Sr,ne=new Sr,re=null,ie=new K(0),ae=0,oe=t.width,F=t.height,se=1,ce=null,le=null,ue=new Sr(0,0,oe,F),de=new Sr(0,0,oe,F),fe=!1,pe=new oo,me=new co,he=!1,ge=!1,_e=new Dr,ve=new W,ye=new Sr,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},xe=!1;function Se(){return N===null?se:1}let I=n;function Ce(e,n){return t.getContext(e,n)}let we,Te,L,Ee,R,z,De,Oe,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve,He,Ue;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,Ke,!1),t.addEventListener(`webglcontextrestored`,qe,!1),t.addEventListener(`webglcontextcreationerror`,Je,!1),I===null){let t=`webgl2`;if(I=Ce(t,e),I===null)throw Ce(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}We()}catch(e){throw t.removeEventListener(`webglcontextlost`,Ke,!1),t.removeEventListener(`webglcontextrestored`,qe,!1),t.removeEventListener(`webglcontextcreationerror`,Je,!1),V(`WebGLRenderer: `+e.message),e}function We(){we=new Hc(I),we.init(),Ve=new ud(I,we),Te=new Sc(I,we,e,Ve),L=new cd(I,we),Te.reversedDepthBuffer&&d&&L.buffers.depth.setReversed(!0),O=I.createFramebuffer(),k=I.createFramebuffer(),A=I.createFramebuffer(),Ee=new Gc(I),R=new Hu,z=new ld(I,we,L,R,Te,Ve,Ee),De=new Vc(T),Oe=new mc(I),He=new bc(I,Oe),ke=new Uc(I,Oe,Ee,He),Ae=new qc(I,ke,Oe,He,Ee),Re=new Kc(I,Te,z),Fe=new Cc(R),je=new Vu(T,De,we,Te,He,Fe),Me=new _d(T,R),Ne=new Ku,Pe=new $u(we),Le=new yc(T,De,L,Ae,p,s),Ie=new sd(T,Ae,Te),Ue=new vd(I,Ee,Te,L),ze=new xc(I,we,Ee),Be=new Wc(I,we,Ee),Ee.programs=je.programs,T.capabilities=Te,T.extensions=we,T.properties=R,T.renderLists=Ne,T.shadowMap=Ie,T.state=L,T.info=Ee}m!==1009&&(w=new Yc(m,t.width,t.height,o,r,i));let Ge=new md(T,I);this.xr=Ge,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=we.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=we.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return se},this.setPixelRatio=function(e){e!==void 0&&(se=e,this.setSize(oe,F,!1))},this.getSize=function(e){return e.set(oe,F)},this.setSize=function(e,n,r=!0){Ge.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(oe=e,F=n,t.width=Math.floor(e*se),t.height=Math.floor(n*se),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(oe*se,F*se).floor()},this.setDrawingBufferSize=function(e,n,r){oe=e,F=n,se=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)V(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(P)},this.getViewport=function(e){return e.copy(ue)},this.setViewport=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),L.viewport(P.copy(ue).multiplyScalar(Se()).round())},this.getScissor=function(e){return e.copy(de)},this.setScissor=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),L.scissor(ne.copy(de).multiplyScalar(Se()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){L.setScissorTest(fe=e)},this.setOpaqueSort=function(e){ce=e},this.setTransparentSort=function(e){le=e},this.getClearColor=function(e){return e.copy(Le.getClearColor())},this.setClearColor=function(){Le.setClearColor(...arguments)},this.getClearAlpha=function(){return Le.getClearAlpha()},this.setClearAlpha=function(){Le.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Le.getClearColor(),r=Le.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,I.clearBufferuiv(I.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,I.clearBufferiv(I.COLOR,0,v))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Ke,!1),t.removeEventListener(`webglcontextrestored`,qe,!1),t.removeEventListener(`webglcontextcreationerror`,Je,!1),Le.dispose(),Ne.dispose(),Pe.dispose(),z.dispose(),R.dispose(),De.dispose(),Ae.dispose(),ke.dispose(),He.dispose(),Ue.dispose(),je.dispose(),Ge.dispose(),Ge.removeEventListener(`sessionstart`,lt),Ge.removeEventListener(`sessionend`,ut),dt.stop()};function Ke(e){e.preventDefault(),Tn(`WebGLRenderer: Context Lost.`),E=!0}function qe(){Tn(`WebGLRenderer: Context Restored.`),E=!1;let e=Ee.autoReset,t=Ie.enabled,n=Ie.autoUpdate,r=Ie.needsUpdate,i=Ie.type;We(),Ee.autoReset=e,Ie.enabled=t,Ie.autoUpdate=n,Ie.needsUpdate=r,Ie.type=i}function Je(e){V(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ye(e){let t=e.target;t.removeEventListener(`dispose`,Ye),Xe(t)}function Xe(e){$e(e),R.remove(e)}function $e(e){let t=R.get(e).programs;t!==void 0&&(t.forEach(function(e){je.releaseProgram(e)}),e.isShaderMaterial&&je.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=be);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Tt(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=ke.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;He.setup(i,r,s,n,c);let h,g=ze;if(c!==null&&(h=Oe.get(c),g=Be,g.setIndex(h)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*Se()),g.setMode(I.LINES)):g.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*Se()),i.isLineSegments?g.setMode(I.LINES):i.isLineLoop?g.setMode(I.LINE_LOOP):g.setMode(I.LINE_STRIP)}else i.isPoints?g.setMode(I.POINTS):i.isSprite&&g.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(we.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Oe.get(c).bytesPerElement:1,o=R.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function et(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),he===!0&&Fe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,xt(e,t,r),e.side=0,e.needsUpdate=!0,xt(e,t,r),e.side=2):xt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Pe.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ge=this.localClippingEnabled,he=Fe.init(this.clippingPlanes,ge),he===!0&&Fe.setGlobalState(this.clippingPlanes,t),D!==null&&Ie.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];et(o,n,t,e),r.add(o)}else et(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=R.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}we.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let nt=null;function it(e){nt&&nt(e)}function lt(){dt.stop()}function ut(){dt.start()}let dt=new pc;dt.setAnimationLoop(it),typeof self<`u`&&dt.setContext(self),this.setAnimationLoop=function(e){nt=e,Ge.setAnimationLoop(e),e===null?dt.stop():dt.start()},Ge.addEventListener(`sessionstart`,lt),Ge.addEventListener(`sessionend`,ut),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){V(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Ge.enabled===!0&&Ge.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ge.enabled===!0&&Ge.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Ge.cameraAutoUpdate===!0&&Ge.updateCamera(t),t=Ge.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=Pe.get(e,C.length),x.init(t),x.state.textureUnits=z.getTextureUnits(),C.push(x),_e.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?me.setFromArrayCamera(t):pe.setFromProjectionMatrix(_e,yn,t.reversedDepth),ge=this.localClippingEnabled,he=Fe.init(this.clippingPlanes,ge),b=Ne.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Ge.enabled===!0&&Ge.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&ft(e,t,-1/0,T.sortObjects)}ft(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ce,le),xe=Ge.enabled===!1||Ge.isPresenting===!1||Ge.hasDepthSensing()===!1,xe&&Le.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),he===!0&&Fe.beginShadows();let i=x.state.shadowsArray;if(Ie.render(i,e,t),he===!0&&Fe.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];mt(n,r,e,a)}xe&&Le.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];pt(b,e,n,n.viewport)}}else r.length>0&&mt(n,r,e,t),xe&&Le.render(e),pt(b,e,t)}N!==null&&M===0&&(z.updateMultisampleRenderTarget(N),z.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),He.resetDefaultState(),ee=-1,te=null,C.pop(),C.length>0?(x=C[C.length-1],z.setTextureUnits(x.state.textureUnits),he===!0&&Fe.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function ft(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ye.setFromMatrixPosition(e.matrixWorld).applyMatrix4(_e);let i=Ae.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ye.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ae.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ye.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ye.copy(e.boundingSphere.center)),ye.applyMatrix4(e.matrixWorld).applyMatrix4(_e)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ye.z,s,t)}}else a.visible&&b.push(e,i,a,n,ye.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)ft(i[e],t,n,r)}function pt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),he===!0&&Fe.setGlobalState(T.clippingPlanes,n),r&&L.viewport(P.copy(r)),i.length>0&&ht(i,t,n),a.length>0&&ht(a,t,n),o.length>0&&ht(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function mt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=we.has(`EXT_color_buffer_half_float`)||we.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new wr(1,1,{generateMipmaps:!0,type:e?at:Qe,minFilter:Ze,samples:Math.max(4,Te.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:dr.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||P;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ie),ae=T.getClearAlpha(),ae<1&&T.setClearColor(16777215,.5),T.clear(),xe&&Le.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),he===!0&&Fe.setGlobalState(T.clippingPlanes,r),ht(e,n,r),z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a),we.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,gt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ie,ae),d!==void 0&&(r.viewport=d),T.toneMapping=u}function ht(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&gt(o,t,n,s,l,c)}}function gt(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function vt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function xt(e,t,n){t.isScene!==!0&&(t=be);let r=R.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=je.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=je.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=De.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Ye),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return wt(e,s),d}else s.uniforms=je.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=je.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Fe.uniform),wt(e,s),r.needsLights=Dt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=vt(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function St(e,t,n,r,i){let a=R.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=xt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Ct(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=iu.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function wt(e,t){let n=R.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Tt(e,t,n,r,i){t.isScene!==!0&&(t=be),z.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:dr.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=De.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=R.get(r),b=x.state.lights;if(he===!0&&(ge===!0||e!==te)){let t=e===te&&r.id===ee;Fe.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Fe.numPlanes||v.numIntersection!==Fe.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===vt(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?St(r,t,i,s,h):xt(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(L.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==ee&&(ee=r.id,O=!0),E||te!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(I,`projectionMatrix`,e.projectionMatrix),A.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(I,ve.setFromMatrixPosition(e.matrixWorld)),Te.logarithmicDepthBuffer&&A.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),te!==e&&(te=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(I,`sunShadowMap`,b.state.sunShadowMap,z),b.state.directionalShadowMap.length>0&&A.setValue(I,`directionalShadowMap`,b.state.directionalShadowMap,z),b.state.spotShadowMap.length>0&&A.setValue(I,`spotShadowMap`,b.state.spotShadowMap,z),b.state.pointShadowMap.length>0&&A.setValue(I,`pointShadowMap`,b.state.pointShadowMap,z)),i.isSkinnedMesh){A.setOptional(I,i,`bindMatrix`),A.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(I,`boneTexture`,e.boneTexture,z))}i.isBatchedMesh&&(A.setOptional(I,i,`batchingTexture`),A.setValue(I,`batchingTexture`,i._matricesTexture,z),A.setOptional(I,i,`batchingIdTexture`),A.setValue(I,`batchingIdTexture`,i._indirectTexture,z),A.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(I,`batchingColorTexture`,i._colorsTexture,z));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Re.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=xd()),O){if(A.setValue(I,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&Et(j,k),a&&r.fog===!0&&Me.refreshFogUniforms(j,a),Me.refreshMaterialUniforms(j,r,se,F,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}iu.upload(I,Ct(v),j,z)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(iu.upload(I,Ct(v),j,z),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(I,`center`,i.center),A.setValue(I,`modelViewMatrix`,i.modelViewMatrix),A.setValue(I,`normalMatrix`,i.normalMatrix),A.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Ue.update(n,w),Ue.bind(n,w)}}return w}function Et(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Dt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=R.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),R.get(e.texture).__webglTexture=t,R.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=R.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=R.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),P.copy(e.viewport),ne.copy(e.scissor),re=e.scissorTest,L.viewport(P),L.scissor(ne),L.setScissorTest(re),ee=-1;return}if(o.__webglFramebuffer===void 0)z.setupRenderTarget(e);else if(o.__hasExternalTextures)z.rebindTextures(e,R.get(e.texture).__webglTexture,R.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&R.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);z.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=R.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&z.useMultisampledRTT(e)===!1?R.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,P.copy(e.viewport),ne.copy(e.scissor),re=e.scissorTest}else P.copy(ue).multiplyScalar(se).floor(),ne.copy(de).multiplyScalar(se).floor(),re=fe;if(n!==0&&(r=O),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(P),L.scissor(ne),L.setScissorTest(re),i){let r=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=R.get(e.textures[t]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}ee=-1};function Ot(e){let t=R.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Te.textureFormatReadable(e.format),t.__typeReadable=Te.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){L.bindFramebuffer(I.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=Ot(o);if(u.__formatReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,Ve.convert(c),Ve.convert(l),a)}finally{let e=N===null?null:R.get(N).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){L.bindFramebuffer(I.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let d=Ot(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,Ve.convert(l),Ve.convert(u),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null);let p=N===null?null:R.get(N).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,p);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await On(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(f),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;z.setTexture2D(e,0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ve.convert(t.format),_=Ve.convert(t.type),v;t.isData3DTexture?(z.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(z.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(z.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=R.get(e),r=R.get(t),h=R.get(n.__renderTarget),g=R.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||R.has(e)){let n=R.get(e),r=R.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,k),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){R.get(e).__webglFramebuffer===void 0&&z.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?z.setTextureCube(e,0):e.isData3DTexture?z.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?z.setTexture2DArray(e,0):z.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,L.reset(),He.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return yn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=dr._getDrawingBufferColorSpace(e),t.unpackColorSpace=dr._getUnpackColorSpace()}},Cd={pace:.65,route:87.5,quick:100,ordinary:76,run:3,runLast:120,formAt:600,form:150,walk:1.7,trot:3.41,gallop:5.36,charge:8,trotFrom:600,gallopFrom:209,chargeFrom:64},wd=Cd.pace*Cd.route/60,Td=Cd.pace*Cd.quick/60;function Ed(e){let t=l(e.date.start);return(e,n)=>(n?l(n)-t:0)*1440+Number(e.slice(0,2))*60+Number(e.slice(3,5))}function Dd(e,t,n,r){if(e<1||t<=0)return[{stage:`halt`,t:Math.max(0,t),len:0,v:0}];let i=(e,n)=>{let r=e.reduce((e,t)=>e+t.t,0);return r>t+1e-9?null:n===`wait`?[{stage:`wait`,t:t-r,len:0,v:0},...e]:[...e,{stage:`halt`,t:t-r,len:0,v:0}]},a=(e,t,n,r)=>({stage:e,t:t/n,len:t,v:n,...r?{gait:r}:{}}),o=e=>({stage:e,t:Cd.form,len:0,v:0}),s;if(r){if(n){let t=[],n=[[Cd.trotFrom,Cd.trot,`trot`],[Cd.gallopFrom,Cd.gallop,`gallop`],[Cd.chargeFrom,Cd.charge,`charge`]];e>Cd.trotFrom&&t.push(a(`route`,e-Cd.trotFrom,Cd.walk,`walk`)),n.forEach(([r,i,o],s)=>{let c=n[s+1]?.[0]??0,l=Math.max(0,Math.min(e,r)-c);l>0&&t.push(a(o===`charge`?`run`:`approach`,l,i,o))}),s=[t];let r=i(t,`wait`);if(r)return r}else{let t=i([a(`route`,e,Cd.walk,`walk`)],null);if(t)return t}}else if(n){let t=Math.min(e,Cd.runLast),n=e-t,r=Math.max(0,n-(Cd.formAt-Cd.runLast));r<100&&(r=0);let c=n-r,l=[...r>0?[a(`route`,r,wd)]:[],...c>0?[a(`approach`,c,Td)]:[],a(`run`,t,Cd.run)];s=[r>0?[o(`form`),l[0],o(`regroup`),...l.slice(1)]:[o(`form`),...l],l];for(let e of s){let t=i(e,`wait`);if(t)return t}}else{s=[[o(`form`),a(`route`,e,wd),o(`deploy`)],[a(`route`,e,wd)]];for(let e of s){let t=i(e,null);if(t)return t}}let c=e/t;return[{stage:`even`,t,len:e,v:c,...r?{gait:c>=Cd.gallop?`gallop`:c>=Cd.trot?`trot`:`walk`}:{}}]}function Od(e,t,n,r,i){let a=Dd(e,t,r,i),o=Math.max(0,n),s=0;for(let r=0;r<a.length;r++){let c=a[r];if(o<c.t||r===a.length-1){let r=Math.min(o,c.t),a=e>=1?Math.min(1,(s+r*c.v)/e):+(n>=t),l=c.v>0&&r<c.t&&n>=0,u=c.stage===`run`||c.stage===`even`&&c.v>(i?Cd.walk:wd)*1.6||i&&c.v>=Cd.gallop;return{f:n>=t&&e>=1?1:a,speed:l?c.v:0,pace:l?u?`run`:`march`:`stand`,...l&&c.gait?{gait:c.gait}:{},stage:n>=t&&c.stage!==`halt`?`halt`:c.stage,stageAt:r,stageLength:c.t}}o-=c.t,s+=c.len}return{f:1,speed:0,pace:`stand`,stage:`halt`,stageAt:0,stageLength:0}}var kd=110540,Ad=111320,jd=(e,t)=>Math.hypot((t.lng-e.lng)*Ad*Math.cos(e.lat*Math.PI/180),(t.lat-e.lat)*kd);function Md(e,t){let n=Ed(e),r=[];for(let i of e.units){let e=i.positions.map((e,t)=>({m:n(e.time,e.date),q:e,k:t})).sort((e,t)=>e.m-t.m);if(!e.length||t<e[0].m)continue;let a=0;for(;a<e.length-1&&e[a+1].m<=t;)a++;let o=e[a],s=e[a+1],c=!!s&&t>o.m&&(s.q.state===`attacking`||s.q.state===`withdrawing`||o.q.state===`attacking`),l=i.arm===`cavalry`||i.arm===`cossacks`,u=0,d=0,f=`stand`,p,m=0,h=`halt`,g=(t-o.m)*60,_=1/0;if(s){m=jd(o.q.coord,s.q.coord);let e=Od(m,Math.max(1,s.m-o.m)*60,(t-o.m)*60,s.q.state===`attacking`,l);u=e.f,d=e.speed,f=e.pace,p=e.gait,h=e.stage,g=e.stageAt,_=e.stageLength}let v=s?o.q.coord.lat+(s.q.coord.lat-o.q.coord.lat)*u:o.q.coord.lat,y=s?o.q.coord.lng+(s.q.coord.lng-o.q.coord.lng)*u:o.q.coord.lng;r.push({u:i,lat:v,lng:y,trail:e.slice(0,a+1).map(e=>({lat:e.q.coord.lat,lng:e.q.coord.lng})),next:c&&s?{lat:s.q.coord.lat,lng:s.q.coord.lng}:null,state:o.q.state,record:o.k,moving:c,back:s?.q.state===`withdrawing`,stale:!s&&t-o.m>720,pace:f,speed:d,...p?{gait:p}:{},stage:h,stageAt:g,stageLength:_,from:{lat:o.q.coord.lat,lng:o.q.coord.lng},to:s?{lat:s.q.coord.lat,lng:s.q.coord.lng}:null,legFrom:o.m,legTo:s?s.m:1/0,legLength:m,walked:m*u,toState:s?s.q.state:null})}return r}var Nd=/^Замысел(?![а-яё])/i,Pd=/^Итог(?![а-яё])/i,Fd=e=>Nd.test(e.title),Id=e=>Pd.test(e.title),Ld=`А-Яа-яЁё`,Rd=[{id:`column`,label:`колонны`,kind:`formation`,re:RegExp(`(?<![${Ld}])колонн|colonnes?`,`i`)},{id:`line`,label:`линия`,kind:`formation`,re:/разв[её]рнут[а-яёъ]* (?:фронт|лини|стро)|в (?:одну|две|три|дв[ѣе]) лини|в линию|линиею|en ligne|en bataille/i},{id:`square`,label:`каре`,kind:`formation`,re:RegExp(`(?<![${Ld}])каре(?![${Ld}])|carr[ée]s?(?![a-zé])`,`i`)},{id:`skirmish`,label:`рассыпной строй`,kind:`formation`,re:RegExp(`рассыпн|раз?сыпа[а-яё]* въ? стр[еѣ]лк|застр[еѣ]льщи|цеп[ьи]ю? стрелк|(?<![${Ld}])стрелк(?:и|ов|ами)(?![${Ld}])|tirailleur`,`i`)},{id:`grand-battery`,label:`большая батарея`,kind:`technique`,re:/больш[а-яё]+ батаре|grande batterie|батаре[а-яё]+ (?:из|в) \d+ оруд/i},{id:`mass-charge`,label:`атака конницы массой`,kind:`technique`,re:/масс(?:ой|ою|ами|ы) (?:конниц|кавалер)|(?:конниц|кавалер)[а-яё]* масс|en masse/i},{id:`turning`,label:`обход`,kind:`technique`,re:RegExp(`(?<![${Ld}])обход|(?<![${Ld}])обойти|(?<![${Ld}])обош[её]л`,`i`)},{id:`flank`,label:`удар во фланг`,kind:`technique`,re:RegExp(`во фланг|в тыл(?![${Ld}])`,`i`)},{id:`bayonet`,label:`штыковой удар`,kind:`technique`,re:RegExp(`(?<![${Ld}])штык`,`i`)}];function zd(e){let t=[];for(let n of e.matchAll(/«([^»]+)»|“([^”]+)”|"([^"]+)"/g))t.push(n[1]??n[2]??n[3]);return t}var Bd=(e,t,n)=>{let r=Math.max(0,t-44),i=Math.min(e.length,t+n+44);return`${r>0?`…`:``}${e.slice(r,i).trim()}${i<e.length?`…`:``}`};function Vd(e,t,n){let r=[];for(let i of Rd){let a=i.re.exec(e);a&&r.push({id:i.id,label:i.label,kind:i.kind,words:Bd(e,a.index,a[0].length),source:t,via:n})}return r}var Hd=e=>zd(e.provenance.citationDetail).flatMap(t=>Vd(t,e.provenance,`record`));function Ud(e){let t=e.replace(RegExp(`[^${Ld}-]`,`g`),``).split(`-`)[0]??``;if(t.length<3)return null;if(t.length<=4)return RegExp(`(?<![${Ld}])${t.replace(/й$/,`(?:й|я|ю|е|ем)`)}(?:а|у|ом|е)?(?![${Ld}])`);let n=t.replace(/(?:ий|ый|ой)$/,``).replace(/[аеёиоуыэюяйь]+$/,``);return RegExp(`(?<![${Ld}])${n.length>=4?n:t}[а-яё]{0,3}(?![${Ld}])`)}function Wd(e){let t=[];for(let n of(e.commander??``).split(/[;,—]|\sс\s/)){let e=n.trim().split(/\s+/).filter(e=>RegExp(`^[А-ЯЁ][${Ld}-]{2,}$`).test(e));e.length&&t.push(e[e.length-1])}return t}var Gd=110.57,Kd={army:0,corps:1,division:2,detachment:3,brigade:4,regiment:5,battery:6};function qd(e,t){let n=Ed(e),r=e.phases.map(e=>({phase:e,minute:n(e.time,e.date)})).sort((e,t)=>e.minute-t.minute),i=r.filter(e=>!Fd(e.phase)&&!Id(e.phase)).map(e=>({...e,moves:[]})),a=e.units.map(e=>({u:e,re:Wd(e).map(e=>Ud(e)).filter(e=>!!e)})),o=(e,t)=>a.find(t=>t.u===e).re.some(e=>e.test(t)),s=[],c=[];for(let t of e.units){let e=t.positions.map(e=>({q:e,m:n(e.time,e.date)})).sort((e,t)=>e.m-t.m);e.forEach((n,r)=>{let i=e[r-1],a=n.q,o=Hd(a),l=i?Math.hypot((a.coord.lat-i.q.coord.lat)*Gd,(a.coord.lng-i.q.coord.lng)*Gd*Math.cos(a.coord.lat*Math.PI/180)):0;a.state===`attacking`||a.state===`withdrawing`&&i&&l>.05?s.push({id:`${t.id}#${r}`,unit:t,kind:a.state===`attacking`?`attack`:`withdrawal`,from:i&&l>.05?i.q.coord:null,to:a.coord,start:i&&l>.05?i.m:n.m,end:n.m,record:a,order:0,phase:-1,terms:o}):o.length&&c.push({unit:t,at:a.coord,minute:n.m,terms:o})})}s.sort((e,t)=>e.end-t.end||e.start-t.start||Kd[e.unit.level]-Kd[t.unit.level]||(e.unit.id<t.unit.id?-1:1)),s.forEach((e,t)=>{e.order=t+1;let n=-1;i.forEach((t,r)=>{t.minute>=e.start-15&&t.minute<=e.end+45&&o(e.unit,`${t.phase.title} ${t.phase.text}`)&&(n<0||Math.abs(t.minute-e.end)<Math.abs(i[n].minute-e.end))&&(n=r)});let r=n>=0;if(r||i.forEach((t,r)=>{t.minute<=e.end+5&&(n=r)}),n<0&&i.length&&(n=0),e.phase=n,n>=0&&(i[n].moves.push(e),r)){let t=i[n].phase;for(let n of Vd(`${t.title}. ${t.text}`,t.provenance,`phase`))e.terms.some(e=>e.id===n.id)||e.terms.push(n)}});let l=[...new Set(e.units.map(e=>e.side))],u=t?.pkg.factions??[],d=l.sort((e,t)=>u.findIndex(t=>t.id===e)-u.findIndex(e=>e.id===t)),f=e=>e?t?.people.get(e)?.side:void 0,p=n=>{for(let t of e.hq){let e=f(t.personId),r=Ud(t.who.split(/\s+/).pop()??``);if(e&&r?.test(n))return e}for(let e of a)if(e.re.some(e=>e.test(n)))return e.u.side;for(let e of t?.people.values()??[])if(Ud(e.short.split(/\s+/).filter(e=>!/\.$/.test(e)).pop()??``)?.test(n)&&l.includes(e.side))return e.side;let r=/русск|российск/i.test(n)?`home`:/француз|неприятел|Великой армии/i.test(n)?`enemy`:``;return u.find(e=>e.role===r&&l.includes(e.id))?.id},m=r.filter(e=>Fd(e.phase)).map(e=>({phase:e.phase,side:p(e.phase.title)})),h=d.map(t=>{let n=s.filter(e=>e.unit.side===t),r=[];for(let e of[...n.flatMap(e=>e.terms),...c.filter(e=>e.unit.side===t).flatMap(e=>e.terms)])r.some(t=>t.id===e.id)||r.push(e);let i=[...new Set(e.hq.filter(e=>f(e.personId)===t).map(e=>e.who))],a=Math.min(...e.units.filter(e=>e.side===t).map(e=>Kd[e.level])),o=i.length?i:[...new Set(e.units.filter(e=>e.side===t&&Kd[e.level]===a&&e.commander).map(e=>e.commander))].slice(0,3);return{side:t,label:u.find(e=>e.id===t)?.label??t,chiefs:o,plans:m.filter(e=>e.side===t).map(e=>e.phase),moves:n,terms:r,strengths:e.strengths.filter(e=>e.side===t),losses:e.losses.filter(e=>e.side===t)}}),g=e.units.map(e=>({u:e,pos:e.positions.map(e=>({q:e,m:n(e.time,e.date)})).sort((e,t)=>e.m-t.m)})).filter(e=>e.pos.length),_=g.flatMap(e=>e.pos.map(e=>e.m)),v=_.length?[Math.min(..._),Math.max(..._)]:[0,0],y=s.length?Math.min(...s.map(e=>e.end)):v[0],b=e=>{let t=g.filter(t=>t.u.side===e).map(e=>e.pos[0].q.coord);return t.length?[t.reduce((e,t)=>e+t.lat,0)/t.length,t.reduce((e,t)=>e+t.lng,0)/t.length]:null},x=[];for(let e of d){let t=b(e),n=d.filter(t=>t!==e).map(b).find(e=>!!e);if(!t||!n)continue;let r=Math.cos(t[0]*Math.PI/180),i=(n[1]-t[1])*r,a=n[0]-t[0],o=Math.hypot(i,a)||1,s=e=>((e.lng-t[1])*r*-a+(e.lat-t[0])*i)/o*Gd,c=(t,n)=>{t.sort((e,t)=>s(e)-s(t));let r=[];for(let e of t){let t=r[r.length-1],n=t?.[t.length-1];t&&n&&s(e)-s(n)<=3?t.push(e):r.push([e])}let i=r.filter(e=>e.length>=2);i.length&&x.push({side:e,when:n,runs:i})},l=g.filter(t=>t.u.side===e);c(l.filter(e=>e.pos[0].m<=y+60).map(e=>({...e.pos[0].q.coord,unit:e.u,minute:e.pos[0].m})),`start`),c(l.filter(e=>e.pos.length>1&&e.pos[e.pos.length-1].m>y+60).map(e=>{let t=e.pos[e.pos.length-1];return{...t.q.coord,unit:e.u,minute:t.m}}),`end`)}return{battle:e,moves:s,stands:c,lines:x,sides:h,phases:i,outcome:r.filter(e=>Id(e.phase)).map(e=>e.phase),span:v}}function Jd(e,t){let n=-1;return e.phases.forEach((e,r)=>{e.minute<=t&&(n=r)}),n}var Yd=e=>e.toFixed(1),Xd=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`),Zd=e=>{let t=(Math.round(e)%1440+1440)%1440;return`${String(Math.floor(t/60)).padStart(2,`0`)}:${String(t%60).padStart(2,`0`)}`};function Qd(e,t){let n=[],r=[];for(let r of e.lines){let e=t.colour(r.side);for(let i of r.runs){let a=i.map(e=>t.project(e.lat,e.lng)).filter(e=>!!e);if(a.length<2)continue;let o=a.map((e,t)=>`${t?`L`:`M`}${Yd(e[0])} ${Yd(e[1])}`).join(``);n.push(`<g class="cg-t-line cg-t-${r.when}"><path d="${o}" stroke="${e}"/>${a.map(t=>`<circle cx="${Yd(t[0])}" cy="${Yd(t[1])}" r="2.6" fill="${e}"/>`).join(``)}<text x="${Yd(a[0][0])}" y="${Yd(a[0][1]-9)}" fill="${e}">${r.when===`start`?`начало`:`конец`}</text></g>`)}}let i=new Map;for(let n of e.sides){let r=e.battle.units.filter(e=>e.side===n.side).map(e=>t.project(e.positions[0].coord.lat,e.positions[0].coord.lng)).filter(e=>!!e);r.length&&i.set(n.side,[r.reduce((e,t)=>e+t[0],0)/r.length,r.reduce((e,t)=>e+t[1],0)/r.length])}let a=e=>`cg-t-${e.end<=t.minutes?`done`:e.start<=t.minutes&&e.from?`live`:`ahead`}${t.focus<0?``:e.phase===t.focus?` cg-t-on`:` cg-t-off`}`;for(let o of e.moves){let e=t.project(o.to.lat,o.to.lng);if(!e)continue;let s=t.colour(o.unit.side),c=`<title>${Xd(`${o.order}. ${o.unit.name}${o.unit.commander?` — ${o.unit.commander}`:``}: ${o.kind===`attack`?`атака`:`отход`}, ${o.from?`${Zd(o.start)}–`:``}${Zd(o.end)}`)}</title>`,l,u,d=o.from?t.project(o.from.lat,o.from.lng):null;if(d&&Math.hypot(e[0]-d[0],e[1]-d[1])>10){let t=Math.atan2(e[1]-d[1],e[0]-d[0]),n=Math.hypot(e[0]-d[0],e[1]-d[1]),r=Math.min(15,n*.4),i=e[0]-Math.cos(t)*r*.8,a=e[1]-Math.sin(t)*r*.8,c=n=>`${Yd(e[0]-Math.cos(t+n*.42)*r)} ${Yd(e[1]-Math.sin(t+n*.42)*r)}`;if(u=`<path class="cg-t-shaft" d="M${Yd(d[0])} ${Yd(d[1])}L${Yd(i)} ${Yd(a)}" stroke="${s}"/>`+(o.kind===`attack`?`<path d="M${Yd(e[0])} ${Yd(e[1])}L${c(1)}L${c(-1)}Z" fill="${s}"/>`:`<path class="cg-t-open" d="M${c(1)}L${Yd(e[0])} ${Yd(e[1])}L${c(-1)}" stroke="${s}"/>`),l=[d[0]+(e[0]-d[0])*.34,d[1]+(e[1]-d[1])*.34],o.terms.length){let n=[(d[0]+e[0])/2,(d[1]+e[1])/2],r=t*180/Math.PI;(r>90||r<-90)&&(r+=180),u+=`<text class="cg-t-term" transform="translate(${Yd(n[0])} ${Yd(n[1])}) rotate(${Yd(r)})" y="-7" text-anchor="middle">${Xd(o.terms.map(e=>e.label).join(` · `))}</text>`}}else{let t=i.get(o.unit.side)??e,n=Math.atan2(e[1]-t[1],e[0]-t[0])||0,r=t=>{let r=e[0]-Math.cos(n)*t,i=e[1]-Math.sin(n)*t;return`M${Yd(r-Math.cos(n-.7)*9)} ${Yd(i-Math.sin(n-.7)*9)}L${Yd(r)} ${Yd(i)}L${Yd(r-Math.cos(n+.7)*9)} ${Yd(i-Math.sin(n+.7)*9)}`};u=`<path class="cg-t-open" d="${r(-13)}${r(-6)}" stroke="${s}"/>`,l=[e[0]-Math.cos(n)*9,e[1]-Math.sin(n)*9],o.terms.length&&(u+=`<text class="cg-t-term" x="${Yd(e[0])}" y="${Yd(e[1]+22)}" text-anchor="middle">${Xd(o.terms.map(e=>e.label).join(` · `))}</text>`)}n.push(`<g class="cg-t-move cg-t-${o.kind} ${a(o)}" data-move="${Xd(o.id)}">${c}${u}</g>`),r.push(`<g class="cg-t-badge ${a(o)}"><circle cx="${Yd(l[0])}" cy="${Yd(l[1])}" r="8.5" stroke="${s}"/><text x="${Yd(l[0])}" y="${Yd(l[1])}">${o.order}</text></g>`)}let o=new Set;for(let r of e.stands){let e=t.project(r.at.lat,r.at.lng);if(!e||r.minute>t.minutes+720)continue;let i=`${Math.round(e[0]/40)}:${Math.round(e[1]/16)}:${r.terms.map(e=>e.id).join()}`;o.has(i)||(o.add(i),n.push(`<text class="cg-t-term cg-t-stand" x="${Yd(e[0])}" y="${Yd(e[1]+21)}" text-anchor="middle"><title>${Xd(`${r.unit.name}: ${r.terms.map(e=>`${e.label} — ${t.cite?t.cite(e):e.words}`).join(`; `)}`)}</title>${Xd(r.terms.map(e=>e.label).join(` · `))}</text>`))}return`<g class="cg-t">${n.join(``)}${r.join(``)}</g>`}var $d={obsidian:461069,parchment:15920353,gold:13938487,vermilion:13123115,lazurite:8365769},ef=6371,tf={on:!1,focus:-1},nf=110.57,rf=e=>`#${e.toString(16).padStart(6,`0`)}`,af=`#efe7d6`,of=`#2a241c`,sf=`#3f6f99`,cf=`#8a6a4a`,lf=`#6f8a5a`,uf={army:[.8,.28],corps:[.6,.22],division:[.46,.18],brigade:[.36,.15],regiment:[.28,.12],detachment:[.32,.13],battery:[.24,.11]},df={army:0,corps:1,division:2,detachment:3,brigade:4,regiment:5,battery:6},ff=new Set([`infantry`,`light-infantry`,`grenadiers`,`guard`,`militia`]),pf=new Set([`cavalry`,`heavy-cavalry`,`light-cavalry`,`cossacks`]),mf=new Set([`artillery`,`horse-artillery`]),hf=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`),Y=e=>e.toFixed(1),gf=(e,t)=>e.x<t.x+t.w&&t.x<e.x+e.w&&e.y<t.y+t.h&&t.y<e.y+e.h,_f=class{ix;pick;element=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);battle=null;v=new W;shown=``;tactics=null;facing=[-1,0];faceAngle=Math.PI;constructor(e,t,n){this.ix=t,this.pick=n;let r=this.element;r.setAttribute(`class`,`cg-field`),r.setAttribute(`aria-hidden`,`true`),r.addEventListener(`click`,e=>{let t=e.target.closest(`[data-unit]`),n=this.battle;if(!t||!n)return;let r=n.units.find(e=>e.id===t.getAttribute(`data-unit`));r&&this.pick(r,n)}),e.append(r)}set(e){if(this.battle?.id===e?.id||(this.battle=e,this.tactics=null,this.shown=``,this.element.replaceChildren(),!e))return;let t=t=>{let n=e.units.filter(e=>e.side===t&&e.positions.length).map(e=>this.local(e.positions[0].coord.lat,e.positions[0].coord.lng));return n.length?[n.reduce((e,t)=>e+t[0],0)/n.length,n.reduce((e,t)=>e+t[1],0)/n.length]:null},n=t(`russia`),r=t(`coalition`);if(n&&r){let e=r[0]-n[0],t=r[1]-n[1],i=Math.hypot(e,t)||1;this.facing=[e/i,t/i]}}local(e,t){let n=this.battle,r=Math.cos(n.centre.lat*Math.PI/180);return[(t-n.centre.lng)*nf*r*1.0068,(e-n.centre.lat)*nf]}screen(e,t,n,r,i){let a=this.battle,o=Math.cos(a.centre.lat*Math.PI/180),s=D(a.centre.lat+t/nf,a.centre.lng+e/(nf*o*1.0068));return this.v.set(s[0],s[1],s[2]).project(n),this.v.z>1?null:[(this.v.x+1)/2*r,(1-this.v.y)/2*i]}draw(e,t,n,r,i){let a=this.battle;if(!a||i<.02){this.shown&&=(this.element.replaceChildren(),``),this.element.style.opacity=`0`;return}let o=(r,i)=>this.screen(r,i,e,t,n),s=(e,t)=>{let[n,r]=this.local(e,t);return o(n,r)},c=o(0,0),l=o(1,0),u=o(0,1);if(!c||!l||!u)return;let d=Math.hypot(l[0]-c[0],l[1]-c[1]),f=Math.hypot(u[0]-c[0],u[1]-c[1]),p=o(this.facing[0],this.facing[1]);this.faceAngle=p?Math.atan2(p[1]-c[1],p[0]-c[0]):Math.PI;let m=(d+f)/2,h=a.extentKm/2,g=[],_=e=>e.filter(e=>!!e).map((e,t)=>`${t?`L`:`M`}${Y(e[0])} ${Y(e[1])}`).join(``);g.push(`<path class="cg-f-sheet" d="${_((e=>{let t=[];for(let[n,r,i,a]of[[-h,-h,h,-h],[h,-h,h,h],[h,h,-h,h],[-h,h,-h,-h]])for(let s=0;s<e;s++){let c=s/e,l=o(n+(i-n)*c,r+(a-r)*c);l&&t.push(l)}return t})(6))}Z"/>`);let v=[];for(let e=Math.ceil(-h);e<=Math.floor(h);e++)v.push(_([o(e,-h),o(e,h)]),_([o(-h,e),o(h,e)]));g.push(`<path class="cg-f-grid" d="${v.join(``)}"/>`);let y=[`wood`,`height`,`ravine`,`river`,`stream`,`road`,`bridge`,`village`,`town`,`redoubt`,`fleche`,`battery`],b=[...a.features].sort((e,t)=>y.indexOf(e.kind)-y.indexOf(t.kind)),x=o(-h+.5,h-.8),S=o(-h+1.5,h-.8),C=o(-h+2.5,h-.8),w=o(h-.6,h-1.1),T=o(h-.6,h-.5),E=[];x&&C&&E.push({x:Math.min(x[0],C[0])-6,y:Math.min(x[1],C[1])-20,w:Math.abs(C[0]-x[0])+40,h:26}),w&&E.push({x:w[0]-16,y:w[1]-44,w:32,h:52});let D=[];for(let e of b)g.push(this.feature(e,s,m));for(let e of b){let t=e.point??(e.line?e.line[Math.floor(e.line.length/2)]:void 0),n=t?s(t.lat,t.lng):null;if(!n)continue;let r=e.kind===`river`||e.kind===`stream`,i=e.kind===`redoubt`||e.kind===`fleche`||e.kind===`battery`,a=e.kind===`town`?16:i?10:13.5,o=e.name.length*a*(i?.62:.46),c=i?m*.13+4:m*.2+5,l={x:n[0]+c,y:n[1]-a*.6,w:o,h:a*1.2};E.some(e=>gf(e,l))||(E.push(l),D.push(`<text class="cg-f-name ${r?`cg-f-water`:i?`cg-f-work`:``}" x="${Y(n[0]+c)}" y="${Y(n[1])}" style="font-size:${a}px">${hf(e.name)}</text>`))}let O=Ed(a),k=[];for(let e of Md(a,r)){let t=s(e.lat,e.lng);if(!t)continue;let n=e.trail.map(e=>s(e.lat,e.lng)).filter(e=>!!e);k.push({u:e.u,p:t,trail:n,next:e.next?s(e.next.lat,e.next.lng):null,back:e.back,state:e.state,stale:e.stale})}k.sort((e,t)=>df[e.u.level]-df[t.u.level]);let A=e=>rf($d[this.ix.pkg.factions.find(t=>t.id===e)?.color??`parchment`]);for(let e of k){let t=A(e.u.side);tf.on||(e.trail.length&&g.push(`<path class="cg-f-trail" d="${_([...e.trail,e.p])}" stroke="${t}"/>`),e.next&&Math.hypot(e.next[0]-e.p[0],e.next[1]-e.p[1])>14&&g.push(this.arrow(e.p,e.next,t,e.back)))}let j=k.map(e=>{let[t,n]=uf[e.u.level],r=Math.max(16,Math.min(64,t*m)),i=Math.max(10,Math.min(22,n*m));return{x:e.p[0]-r/2,y:e.p[1]-i/2,w:r,h:i}});for(let e=0;e<24;e++){let e=!1;for(let t=0;t<j.length;t++)for(let n=t+1;n<j.length;n++){let r=j[t],i=j[n],a=Math.min(r.x+r.w,i.x+i.w)-Math.max(r.x,i.x)+2,o=Math.min(r.y+r.h,i.y+i.h)-Math.max(r.y,i.y)+2;if(!(a<=0||o<=0)){if(e=!0,o<a){let e=(r.y+r.h/2<=i.y+i.h/2?-1:1)*o/2;r.y+=e,i.y-=e}else{let e=(r.x+r.w/2<=i.x+i.w/2?-1:1)*a/2;r.x+=e,i.x-=e}}}if(!e)break}let M=[];for(let[e,t]of k.entries()){let n=j[e],r=n.w,i=n.h,a=n.x+r/2,o=n.y+i/2;Math.hypot(a-t.p[0],o-t.p[1])>5&&M.push(`<path class="cg-f-hair" d="M${Y(t.p[0])} ${Y(t.p[1])}L${Y(a)} ${Y(o)}"/><circle class="cg-f-spot" cx="${Y(t.p[0])}" cy="${Y(t.p[1])}" r="1.8"/>`);let s=A(t.u.side),c=t.u.arm,l=[];ff.has(c)&&l.push(`M${Y(n.x)} ${Y(n.y)}L${Y(n.x+r)} ${Y(n.y+i)}M${Y(n.x+r)} ${Y(n.y)}L${Y(n.x)} ${Y(n.y+i)}`),pf.has(c)&&l.push(`M${Y(n.x)} ${Y(n.y+i)}L${Y(n.x+r)} ${Y(n.y)}`);let u=mf.has(c)?`<circle cx="${Y(a)}" cy="${Y(o)}" r="${Y(Math.max(2.2,i*.2))}" fill="${of}"/>`:``,d=c===`guard`?`<rect x="${Y(n.x+2.5)}" y="${Y(n.y+2.5)}" width="${Y(r-5)}" height="${Y(i-5)}" fill="none" stroke="${of}" stroke-width=".9"/>`:``,f=t.u.commander?`${t.u.name} — ${t.u.commander}`:t.u.name;M.push(`<g class="cg-f-unit${t.state===`reserve`?` cg-f-reserve`:``}${t.stale?` cg-f-stale`:``}" data-unit="${hf(t.u.id)}"><title>${hf(f)}</title><rect x="${Y(n.x)}" y="${Y(n.y)}" width="${Y(r)}" height="${Y(i)}" fill="${s}"/>${d}`+(l.length?`<path d="${l.join(``)}" class="cg-f-sign"/>`:``)+`${u}</g>`)}let N=[],ee=[],te=new Map;for(let e of[...a.hq].sort((e,t)=>O(e.time,e.date)-O(t.time,t.date)))O(e.time,e.date)<=r&&te.set(e.who,e);for(let e of te.values()){let t=s(e.coord.lat,e.coord.lng);if(!t)continue;let n=e.personId?this.ix.people.get(e.personId):void 0,r=A(n?.side??`russia`);N.push(`<g class="cg-f-hq"><path d="M${Y(t[0])} ${Y(t[1])}V${Y(t[1]-26)}" stroke="${of}" stroke-width="1.6"/><path d="M${Y(t[0])} ${Y(t[1]-26)}l15 4l-15 5z" fill="${r}" stroke="${of}" stroke-width=".9"/><text class="cg-f-who" x="${Y(t[0]+18)}" y="${Y(t[1]-18)}">${hf(n?.short??e.who)}</text></g>`),ee.push({x:t[0]-2,y:t[1]-30,w:22+(n?.short??e.who).length*7.4,h:32})}let P=[],ne=[...E,...ee,...j];for(let[e,r]of tf.on?[]:k.entries()){let i=j[e],a=r.u.name.length>42?`${r.u.name.slice(0,41)}…`:r.u.name,o=a.length*6.45+6,s=i.y+i.h/2,c=i.x+i.w/2,l=[[i.x+i.w+5,s,`start`],[i.x-5,s,`end`],[c,i.y+i.h+9,`middle`],[c,i.y-8,`middle`]];for(let[e,s,c]of l){let l={x:c===`start`?e:c===`end`?e-o:e-o/2,y:s-13/2,w:o,h:13};if(!(l.x<4||l.x+l.w>t-4||l.y<4||l.y+l.h>n-4)&&!ne.some(e=>e!==i&&gf(e,l))){ne.push(l),P.push(`<text class="cg-f-label${r.stale?` cg-f-stale`:``}" x="${Y(e)}" y="${Y(s)}" text-anchor="${c}">${hf(a)}</text>`);break}}}if(x&&S&&C&&g.push(`<path class="cg-f-scale" d="${_([x,C])}M${Y(x[0])} ${Y(x[1]-5)}V${Y(x[1])}M${Y(S[0])} ${Y(S[1]-5)}V${Y(S[1])}M${Y(C[0])} ${Y(C[1]-5)}V${Y(C[1])}"/><text class="cg-f-km" x="${Y(x[0])}" y="${Y(x[1]-9)}">0</text><text class="cg-f-km" x="${Y(S[0])}" y="${Y(S[1]-9)}">1</text><text class="cg-f-km" x="${Y(C[0])}" y="${Y(C[1]-9)}">2 км</text>`),w&&T){let e=Math.atan2(T[1]-w[1],T[0]-w[0]),t=[w[0]+Math.cos(e)*22,w[1]+Math.sin(e)*22];g.push(`<path class="cg-f-north" d="M${Y(w[0]-Math.sin(e)*5)} ${Y(w[1]+Math.cos(e)*5)}L${Y(t[0])} ${Y(t[1])}L${Y(w[0]+Math.sin(e)*5)} ${Y(w[1]-Math.cos(e)*5)}Z"/><text class="cg-f-km" x="${Y(t[0]+Math.cos(e)*9)}" y="${Y(t[1]+Math.sin(e)*9+4)}" text-anchor="middle">С</text>`)}let re=tf.on?Qd(this.tactics??=qd(a,this.ix),{project:s,colour:A,minutes:r,focus:tf.focus}):``,ie=g.join(``)+M.join(``)+re+D.join(``)+P.join(``)+N.join(``);ie!==this.shown&&(this.element.innerHTML=ie,this.shown=ie),this.element.style.opacity=i.toFixed(3)}feature(e,t,n){let r=e.point?t(e.point.lat,e.point.lng):null,i=e.line?e.line.map(e=>t(e.lat,e.lng)).filter(e=>!!e):[],a=i.map((e,t)=>`${t?`L`:`M`}${Y(e[0])} ${Y(e[1])}`).join(``);switch(e.kind){case`river`:case`stream`:return a?`<path d="${a}" fill="none" stroke="${sf}" stroke-width="${Y(Math.max(1.4,n*(e.kind===`river`?.05:.028)))}" stroke-linecap="round" stroke-linejoin="round"/>`:``;case`road`:return a?`<path d="${a}" fill="none" stroke="${cf}" stroke-width="${Y(Math.max(2.4,n*.035))}" stroke-linecap="round"/><path d="${a}" fill="none" stroke="${af}" stroke-width="${Y(Math.max(1,n*.016))}" stroke-linecap="round"/>`:``;case`ravine`:return a?`<path d="${a}" fill="none" stroke="${of}" stroke-opacity=".55" stroke-width="1.1" stroke-dasharray="5 3"/>`:``;case`wood`:{let e=[];i.length>2&&e.push(`<path d="${a}Z" fill="${lf}" fill-opacity=".22" stroke="${lf}" stroke-opacity=".5"/>`);let t=r??i[0];if(!t)return e.join(``);let o=7,s=()=>(o=o*16807%2147483647)/2147483647;for(let r=0;r<40;r++){let r=s()*Math.PI*2,i=Math.sqrt(s())*n*.5;e.push(`<circle cx="${Y(t[0]+Math.cos(r)*i)}" cy="${Y(t[1]+Math.sin(r)*i*.7)}" r="${Y(Math.max(1.6,n*.032))}" fill="${lf}" fill-opacity=".55"/>`)}return e.join(``)}case`height`:{if(!r)return``;let e=[];for(let t=0;t<24;t++){let i=t/24*Math.PI*2,a=Math.max(6,n*.12),o=Math.max(10,n*.2);e.push(`M${Y(r[0]+Math.cos(i)*a)} ${Y(r[1]+Math.sin(i)*a*.75)}L${Y(r[0]+Math.cos(i)*o)} ${Y(r[1]+Math.sin(i)*o*.75)}`)}return`<path d="${e.join(``)}" stroke="${of}" stroke-opacity=".45" stroke-width="1"/>`}case`village`:case`town`:{if(e.kind===`town`&&i.length>=3){let e=Math.max(2.2,n*.022);return`<path d="${a}" fill="${of}" fill-opacity=".06" stroke="${of}" stroke-width="${Y(e*1.7)}" stroke-linejoin="round"/><path d="${a}" fill="none" stroke="${af}" stroke-width="${Y(e*.6)}" stroke-dasharray="${Y(e*.9)} ${Y(e*.9)}" stroke-linejoin="round"/>`}if(!r)return``;let t=[...e.name].reduce((e,t)=>(e*31+t.charCodeAt(0))%2147483647,11)||3,o=()=>(t=t*16807%2147483647)/2147483647,s=e.kind===`town`?24:9,c=Math.max(2.6,n*.032),l=Math.max(1.8,n*.022),u=Math.max(14,n*.32),d=[];for(let e=0;e<s;e++)d.push(`<rect x="${Y(r[0]+(o()-.5)*u)}" y="${Y(r[1]+(o()-.5)*u*.45)}" width="${Y(c)}" height="${Y(l)}"/>`);return`<g fill="${of}">${d.join(``)}</g>`}case`bridge`:return r?`<path d="M${Y(r[0]-6)} ${Y(r[1]-3)}h12M${Y(r[0]-6)} ${Y(r[1]+3)}h12" stroke="${of}" stroke-width="1.4"/>`:``;case`redoubt`:case`fleche`:case`battery`:{if(!r)return``;let t=Math.max(6,n*(e.kind===`battery`?.09:.07)),i=this.faceAngle,a=(e,t)=>`${Y(r[0]+e*Math.cos(i)-t*Math.sin(i))} ${Y(r[1]+e*Math.sin(i)+t*Math.cos(i))}`;return`<path d="${e.kind===`fleche`?`M${a(-t*.8,-t)}L${a(t,0)}L${a(-t*.8,t)}`:e.kind===`redoubt`?`M${a(-t,-t)}L${a(t,-t)}L${a(t,t)}L${a(-t,t)}Z`:`M${a(-t*.5,-t*1.4)}L${a(t*.6,-t*.9)}L${a(t*.6,t*.9)}L${a(-t*.5,t*1.4)}`}" fill="${of}" fill-opacity=".14" stroke="${of}" stroke-width="2" stroke-linejoin="round"/>`}}return``}arrow(e,t,n,r){let i=Math.atan2(t[1]-e[1],t[0]-e[0]),a=Math.hypot(t[0]-e[0],t[1]-e[1]),o=Math.min(14,a*.35),s=t[0]-Math.cos(i)*o,c=t[1]-Math.sin(i)*o;return`<g class="cg-f-arrow" fill="${n}" stroke="${n}"><path d="M${Y(e[0])} ${Y(e[1])}L${Y(s)} ${Y(c)}" fill="none" stroke-width="3.2"${r?` stroke-dasharray="7 5"`:``}/><path d="M${Y(t[0])} ${Y(t[1])}L${Y(t[0]-Math.cos(i-.45)*o)} ${Y(t[1]-Math.sin(i-.45)*o)}L${Y(t[0]-Math.cos(i+.45)*o)} ${Y(t[1]-Math.sin(i+.45)*o)}Z" stroke="none"/></g>`}dispose(){this.set(null),this.element.remove()}};J.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new U},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},hc.line={uniforms:Go.merge([J.common,J.fog,J.line]),vertexShader:`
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
		`};var vf=class extends Jo{constructor(e){super({type:`LineMaterial`,uniforms:Go.clone(hc.line.uniforms),vertexShader:hc.line.vertexShader,fragmentShader:hc.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},yf=new wi,bf=new W,xf=class extends Fs{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new Xi([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new Xi([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new Qs(t,6,1);return this.setAttribute(`instanceStart`,new fa(n,3,0)),this.setAttribute(`instanceEnd`,new fa(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new Qs(t,6,1);return this.setAttribute(`instanceColorStart`,new fa(n,3,0)),this.setAttribute(`instanceColorEnd`,new fa(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new Ro(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wi);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),yf.setFromBufferAttribute(t),this.boundingBox.union(yf))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ea),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)bf.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(bf)),bf.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(bf));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}},Sf=new Sr,Cf=new W,wf=new W,Tf=new Sr,Ef=new Sr,Df=new Sr,Of=new W,kf=new Dr,Af=new uc,jf=new W,Mf=new wi,Nf=new ea,Pf=new Sr,Ff,If;function Lf(e,t,n){return Pf.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),Pf.multiplyScalar(1/Pf.w),Pf.x=If/n.width,Pf.y=If/n.height,Pf.applyMatrix4(e.projectionMatrixInverse),Pf.multiplyScalar(1/Pf.w),Math.abs(Math.max(Pf.x,Pf.y))}function Rf(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){Af.start.fromBufferAttribute(i,r),Af.end.fromBufferAttribute(a,r),Af.applyMatrix4(n);let o=new W,s=new W;Ff.distanceSqToSegment(Af.start,Af.end,s,o),s.distanceTo(o)<If*.5&&t.push({point:s,pointOnLine:o,distance:Ff.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}function zf(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),u=-t.near;Ff.at(1,Df),Df.w=1,Df.applyMatrix4(t.matrixWorldInverse),Df.applyMatrix4(r),Df.multiplyScalar(1/Df.w),Df.x*=i.x/2,Df.y*=i.y/2,Df.z=0,Of.copy(Df),kf.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(Tf.fromBufferAttribute(s,t),Ef.fromBufferAttribute(c,t),Tf.w=1,Ef.w=1,Tf.applyMatrix4(kf),Ef.applyMatrix4(kf),Tf.z>u&&Ef.z>u)continue;if(Tf.z>u){let e=Tf.z-Ef.z,t=(Tf.z-u)/e;Tf.lerp(Ef,t)}else if(Ef.z>u){let e=Ef.z-Tf.z,t=(Ef.z-u)/e;Ef.lerp(Tf,t)}Tf.applyMatrix4(r),Ef.applyMatrix4(r),Tf.multiplyScalar(1/Tf.w),Ef.multiplyScalar(1/Ef.w),Tf.x*=i.x/2,Tf.y*=i.y/2,Ef.x*=i.x/2,Ef.y*=i.y/2,Af.start.copy(Tf),Af.start.z=0,Af.end.copy(Ef),Af.end.z=0;let o=Af.closestPointToPointParameter(Of,!0);Af.at(o,jf);let l=rr.lerp(Tf.z,Ef.z,o),d=l>=-1&&l<=1,f=Of.distanceTo(jf)<If*.5;if(d&&f){Af.start.fromBufferAttribute(s,t),Af.end.fromBufferAttribute(c,t),Af.start.applyMatrix4(a),Af.end.applyMatrix4(a);let r=new W,i=new W;Ff.distanceSqToSegment(Af.start,Af.end,i,r),n.push({point:i,pointOnLine:r,distance:Ff.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}var Bf=class extends Qa{constructor(e=new xf,t=new vf({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)Cf.fromBufferAttribute(t,e),wf.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+Cf.distanceTo(wf);let i=new Qs(r,2,1);return e.setAttribute(`instanceDistanceStart`,new fa(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new fa(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;Ff=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;If=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),Nf.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?If*.5:Lf(r,Math.max(r.near,Nf.distanceToPoint(Ff.origin)),s.resolution),Nf.radius+=c,Ff.intersectsSphere(Nf)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),Mf.copy(o.boundingBox).applyMatrix4(a);let l;l=n?If*.5:Lf(r,Math.max(r.near,Mf.distanceToPoint(Ff.origin)),s.resolution),Mf.expandByScalar(l),Ff.intersectsBox(Mf)!==!1&&(n?Rf(this,t):zf(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(Sf),this.material.uniforms.resolution.value.set(Sf.z,Sf.w))}},Vf=1.0022,Hf=class{group=new ti;lines=null;ends=null;constructor(){this.group.renderOrder=9}set(e,t){this.clear();let n=e?t.slice(0,8):[];if(!e||!n.length)return;let r=D(e.lat,e.lng),i=[],a=[],o=[],s=[],c=new K;for(let e of n){let t=D(e.lat,e.lng),n=M(r,t);if(n<1e-6)continue;c.setHex($d[e.color??`parchment`]);let l=Math.max(12,Math.min(96,Math.ceil(n/.0015))),u=Math.min(.14,Math.max(6e-4,n*.16)),d=null;for(let e=0;e<=l;e++){let n=e/l,o=N(r,t,n),s=Vf+u*Math.sin(Math.PI*n),f=[o[0]*s,o[1]*s,o[2]*s],p=.35+.65*n;if(d){i.push(...d,...f);let t=.35+.65*((e-1)/l);a.push(c.r*t,c.g*t,c.b*t,c.r*p,c.g*p,c.b*p)}d=f}o.push(t[0]*Vf,t[1]*Vf,t[2]*Vf),s.push(c.r,c.g,c.b)}if(!i.length)return;let l=new xf;l.setPositions(i),l.setColors(a),this.lines=new Bf(l,new vf({linewidth:1,vertexColors:!0,transparent:!0,opacity:.9,depthWrite:!1})),this.lines.frustumCulled=!1,this.lines.renderOrder=9;let u=new ca;u.setAttribute(`position`,new Xi(o,3)),u.setAttribute(`color`,new Xi(s,3)),this.ends=new Oo(u,new Co({size:5,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.95,depthWrite:!1})),this.ends.frustumCulled=!1,this.ends.renderOrder=9,this.group.add(this.lines,this.ends)}get count(){return this.ends?this.ends.geometry.getAttribute(`position`).count:0}clear(){this.lines&&=(this.group.remove(this.lines),this.lines.geometry.dispose(),this.lines.material.dispose(),null),this.ends&&=(this.group.remove(this.ends),this.ends.geometry.dispose(),this.ends.material.dispose(),null)}dispose(){this.clear()}};function Uf(e,t,n,r){let i=t.getBoundingClientRect();if(!i.width||!i.height)return null;let a=e.getWorldPosition(new W),o=new W((n-i.left)/i.width*2-1,-((r-i.top)/i.height*2-1),.5).unproject(e).sub(a).normalize(),s=a.dot(o),c=a.lengthSq()-1,l=s*s-c;if(l<0)return null;let u=-s-Math.sqrt(l);return u<=0?null:O([a.x+o.x*u,a.y+o.y*u,a.z+o.z*u])}var Wf={documented:`подтверждено`,mentioned:`упоминается`,reconstruction:`реконструкция`},Gf={coat:`Мундир`,waistcoat:`Жилет и штаны`,trousers:`Панталоны`,headgear:`Головной убор`,overcoat:`Верхнее платье`,sash:`Шарф`,orders:`Ордена`,hair:`Волосы`,build:`Рост и сложение`,horse:`Конь`,face:`Лицо`,other:`При нём`},Kf=(e,t=``,n=``)=>{let r=document.createElement(e);return t&&(r.className=t),n&&(r.textContent=n),r},qf=e=>!e||e===`unknown`?null:e.split(`/`)[0]??null;function Jf(e,t){let n=e.figure,r=n?.drawing,i=`url(#h-${t})`,a=qf(n?.over?.colour)??qf(r?.coat)??i,o=qf(r?.headgearColour)??i,s=qf(r?.collar??r?.facing),c=r?.headgear??`none`,l=c===`bicorne`?`<path d="M5 15.5c4-6.5 9-9 15-9s11 2.5 15 9c-5-2-10-3-15-3s-10 1-15 3z" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`:c===`forage-cap`?`<path d="M11.5 14.5c0-2 .5-3.6 1-4.6-1.2-1.2 2-3.4 7.5-3.4s8.700 2.200 7.500 3.400c.5 1 1 2.600 1 4.600z" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`:c===`none`?``:`<rect x="12.500" y="5" width="15" height="10" rx="2" fill="${o}" stroke="#0b0d11" stroke-width=".6"/>`,u=qf(n?.hair?.colour)&&c===`none`?`<path d="M12.600 17c0-6 3.200-9 7.400-9s7.400 3 7.400 9c-2-3-4.400-4.200-7.400-4.200S14.600 14 12.600 17z" fill="${qf(n?.hair?.colour)}"/>`:``;return`<svg viewBox="0 0 40 40" aria-hidden="true"><defs><pattern id="h-${t}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="3" height="3" fill="#b9b3a6"/><rect width="1" height="3" fill="#6f6a60"/></pattern><clipPath id="c-${t}"><circle cx="20" cy="20" r="18.500"/></clipPath></defs><circle cx="20" cy="20" r="18.500" fill="#10141b"/><g clip-path="url(#c-${t})"><path d="M4 41c0-9 6-13.500 16-13.500S36 32 36 41z" fill="${a}" stroke="#0b0d11" stroke-width=".6"/>`+(s?`<path d="M15 28.500c1.500 1.600 3.200 2.300 5 2.300s3.500-.7 5-2.300l-.6-2.700h-8.800z" fill="${s}"/>`:``)+(n?.stars?`<circle cx="13.500" cy="34" r="1.700" fill="#d9d9d2"/>`:``)+`<ellipse cx="20" cy="19.500" rx="6.600" ry="8.200" fill="#c79f82"/>${u}${l}</g></svg>`}var Yf=class{ix;page;el=Kf(`section`,`cg-person-card`);id=``;dayKey=-1;waiting=``;constructor(e,t,n){this.ix=t,this.page=n,this.el.hidden=!0,this.el.setAttribute(`role`,`dialog`),this.el.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.el.addEventListener(`click`,e=>e.stopPropagation()),this.el.addEventListener(`wheel`,e=>e.stopPropagation()),e.append(this.el)}get open(){return this.el.hidden?``:this.id}show(e,t,n,r,i,a){this.id=e,this.dayKey=-1,this.el.hidden=!1,this.fill(t);let o=Math.min(380,i-24),s=Math.min(this.el.offsetHeight||420,a-24),c=n+24+o>i?Math.max(12,n-24-o):n+24,l=Math.max(12,Math.min(a-s-12,r-60));this.el.style.transform=`translate3d(${c.toFixed(0)}px, ${l.toFixed(0)}px, 0)`}hide(){this.el.hidden=!0}fill(e){if(this.el.hidden)return;let t=Math.floor(e+.5);if(t===this.dayKey)return;this.dayKey=t;let n=this.ix.people.get(this.id);if(!n){let t=this.ix.roster.get(this.id),n=this.id;if(!t){this.hide();return}if(this.dayKey=-1,this.waiting===n)return;this.waiting=n,this.el.replaceChildren(Kf(`p`,`cg-pc-wait`,`${t.short} — запись загружается…`)),this.ix.need(`people`,`battles`).then(()=>{this.waiting===n&&(this.waiting=``,this.fill(e))}).catch(()=>{this.waiting===n&&(this.waiting=``,this.el.replaceChildren(Kf(`p`,`cg-pc-wait`,`Запись не загрузилась: проверьте соединение и откройте карточку снова.`)))});return}let r=this.ix,i=u(t),a=r.dual,o=e=>{let t=r.provenance(e);return Kf(`small`,`cg-pc-src`,`${t.author_or_institution?`${t.author_or_institution}. `:``}${t.title.split(` — `)[0]}. ${t.citation_detail} · ${t.certainty}`)},s=(e,t,n,r)=>{let i=Kf(`p`,`cg-pc-line`);return i.append(Kf(`b`,``,`${e} `),t),r&&i.append(Kf(`i`,`cg-ev cg-ev-${r}`,Wf[r])),n&&i.append(o(n)),i},c=Kf(`button`,`cg-pc-x`,`×`);c.type=`button`,c.setAttribute(`aria-label`,`Закрыть`),c.addEventListener(`click`,()=>this.hide());let d=Kf(`header`,`cg-pc-head`),f=Kf(`span`,`cg-pc-medal`);f.innerHTML=Jf(n,`card-${n.id}`);let p=Kf(`div`);p.append(Kf(`h3`,``,n.name),Kf(`p`,`cg-pc-rank`,[n.realm?`${n.realm.title} · ${n.realm.realm}`:n.rank,n.nameOriginal].filter(Boolean).join(` · `))),d.append(f,p,c);let m=Kf(`div`,`cg-pc-body`),g=r.personAt(n.id,e),_=Kf(`section`,`cg-pc-today`);_.append(Kf(`p`,`cg-pc-kick`,`Сегодня · ${h(i,` г.`,a)}`)),g?_.append(s(g.moving?`В пути:`:`${g.stop.place.name}.`,g.moving?`${g.stop.place.name} → ${g.next?.place.name??`…`}`:g.stop.what??``,g.stop.provenance)):n.realm?_.append(s(`${n.realm.seat.name}.`,`Столица двора. Где был он сам в этот день, записи пакета не говорят.`,void 0,`reconstruction`)):_.append(s(``,`На этот день записи пакета о нём молчат.`));for(let e of r.chronicle){if(!(e.personIds??[]).includes(n.id))continue;let r=l(e.date.start),i=l(e.date.end??e.date.start);t>=r&&t<=i&&_.append(s(`${e.title}.`,e.text,e.provenance))}for(let e of r.battles.values()){let r=l(e.date.start),i=l(e.date.end??e.date.start);if(!(t<r||t>i))for(let t of e.hq)t.personId===n.id&&_.append(s(`${e.name}, ${t.timeLabel??t.time}.`,t.place,t.provenance,t.evidence))}m.append(_,s(`Роль.`,n.role,n.roleProvenance));let v=n.figure;if(v){let e=Kf(`section`,`cg-pc-look`);e.append(Kf(`p`,`cg-pc-kick`,`Облик по источникам`));for(let t of v.parts)e.append(s(`${Gf[t.part]??`Деталь`}.`,t.text,t.provenance,t.evidence));m.append(e)}else m.append(s(`Облик.`,`Описания с изданием и страницей в пакете нет: знак не раскрашен.`,void 0,`reconstruction`));n.portrait&&m.append(s(`Портрет (запись музея).`,`${n.portrait.maker}. ${n.portrait.title}${n.portrait.date?`, ${n.portrait.date}`:``}. ${n.portrait.collection}${n.portrait.inventory?`, ${n.portrait.inventory}`:``}.`,n.portrait.provenance));let y=Kf(`button`,`cg-pc-more`,`Вся страница: путь, должности, документы`);y.type=`button`,y.addEventListener(`click`,()=>{this.hide(),this.page(n.id)}),this.el.replaceChildren(d,m,y),this.el.setAttribute(`aria-label`,n.name)}dispose(){this.el.remove()}},Xf=new Set([`napoleon`,`alexander-i`,`kutuzov`]),Zf=class{root;ix;pick;marks=new Map;v=new W;toCam=new W;lines;card;day=0;size={w:0,h:0};constructor(e,t,n){this.root=e,this.ix=t,this.pick=n,this.lines=t.tracks.filter(e=>e.operational),this.card=new Yf(e,t,e=>this.pick({kind:`person`,id:e})),addEventListener(`keydown`,this.onKey)}onKey=e=>{e.key===`Escape`&&this.card.hide()};mark(e,t,n,r,i,a){let o=this.marks.get(e);if(!o){let s=document.createElement(`button`);s.type=`button`,s.className=`cg-fig ${n}`;let c=document.createElement(`i`),l=document.createElement(`span`);l.textContent=r,a?s.insertAdjacentHTML(`afterbegin`,a):s.append(c),s.append(l),s.setAttribute(`aria-label`,r),s.addEventListener(`click`,n=>{n.stopPropagation();let r=this.marks.get(e);t.kind===`person`&&r?this.card.open===t.id?this.card.hide():this.card.show(t.id,this.day,r.x,r.y,this.size.w,this.size.h):this.pick(t)}),s.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.root.append(s);let u=s.getBoundingClientRect();o={key:e,pick:t,el:s,rank:i,w:u.width||80,h:u.height||20,shown:!1,x:0,y:0,scale:1},this.marks.set(e,o)}return o}update(e,t,n,r,i,a,o,s=1/0){let c=[];this.day=e.day,this.size={w:n,h:r},this.card.fill(e.day),o&&this.card.hide();let u=i<1600,d=i<700;if(!o){let t=1+.75*Math.min(1,Math.max(0,(4200-i)/3400));for(let n of this.ix.roster.values()){let r=!!n.realm;if(!u&&!Xf.has(n.id)&&!r)continue;let i=this.ix.personAt(n.id,e.day);if(!i&&!r)continue;let a=this.ix.pkg.factions.find(e=>e.id===n.side),o=this.mark(`p:${n.id}`,{kind:`person`,id:n.id},`cg-fig-person cg-fig-${a?.color??`parchment`}${r?` cg-fig-medal`:``}`,r?n.short:n.short.split(` `).pop()??n.short,Xf.has(n.id)?0:r?1:2,r?Jf(n,n.id):void 0);r&&(o.el.classList.toggle(`cg-fig-seat`,!i),o.scale!==t&&(o.scale=t,o.el.style.setProperty(`--m`,t.toFixed(2))));let s=i?i.at:n.realm.seat.coord;c.push({m:o,lat:s.lat,lng:s.lng})}if(u)for(let t of this.lines){let n=xe(t,e.day);if(!n||!t.unitId)continue;let r=t.keys[t.keys.length-1];if(r&&e.day>r.day+2)continue;let i=this.mark(`u:${t.id}`,{kind:`unit`,id:t.unitId},`cg-fig-unit cg-fig-${t.color}`,t.label,3);c.push({m:i,lat:n.at.lat,lng:n.at.lng})}let n=Math.floor(e.day+.5);for(let e of this.ix.events){if(!e.place||e.kind!==`battle`&&e.kind!==`combat`&&e.kind!==`siege`)continue;let t=l(e.date.start),r=l(e.date.end??e.date.start);if(n<t||!d&&!(n<=r+2))continue;let i=this.mark(`e:${e.id}`,{kind:`event`,id:e.id},`cg-fig-event${n<=r?` cg-fig-live`:``}`,e.place.name,n<=r?1:4);i.el.classList.toggle(`cg-fig-live`,n<=r),c.push({m:i,lat:e.place.coord.lat,lng:e.place.coord.lng})}}c.sort((e,t)=>e.m.rank-t.m.rank);let f=[],p=new Set;for(let{m:e,lat:i,lng:o}of c){if(p.size>=s)break;if(s<1/0&&e.rank>0)continue;let c=D(i,o);if(this.v.set(c[0],c[1],c[2]).multiplyScalar(1.0015),this.toCam.copy(t.position).sub(this.v).normalize(),this.toCam.dot(this.v.clone().normalize())<.1)continue;let l=this.v.clone().project(t),u=(l.x+1)/2*n,d=(1-l.y)/2*r;if(l.z>1||u<8||u>n-8||d<8||d>r-8)continue;let m=e.scale,h={x:u-6,y:d-e.h*m/2,w:e.w+10+(m-1)*26,h:e.h*m},g=e=>h.x<e.x+e.w&&h.x+h.w>e.x&&h.y<e.y+e.h&&h.y+h.h>e.y;a.some(g)||f.some(g)||(f.push(h),p.add(e.key),e.x=u,e.y=d,e.el.style.transform=`translate3d(${u.toFixed(1)}px, ${d.toFixed(1)}px, 0)`)}for(let e of this.marks.values()){let t=p.has(e.key);t!==e.shown&&(e.shown=t,e.el.classList.toggle(`cg-fig-on`,t))}return f}measure(){for(let e of this.marks.values()){let t=e.el.getBoundingClientRect();t.width&&(e.w=t.width,e.h=t.height)}}dispose(){for(let e of this.marks.values())e.el.remove();this.marks.clear(),this.card.dispose(),removeEventListener(`keydown`,this.onKey)}},Qf=e=>23.44*Math.sin(2*Math.PI*(284+e)/365);function $f(e,t,n){return D(Qf(e),n-15*(t-12))}function ep(e,t,n,r){return Math.asin(S(k(D(n,r),$f(e,t,r)),-1,1))*b}var tp=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,np=`
precision highp float;
uniform sampler2D map, shade;
uniform vec2 texel; 
uniform float spread; 
uniform vec4 rect; 
uniform vec4 mapRect, shadeWorld, shadeTex;
varying vec2 vUv;
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float wm(vec2 u){ vec3 c = texture2D(map, u).rgb; return smoothstep(.012, .075, c.b - max(c.r, c.g)); }
float th(vec3 q, vec3 avg){ return smoothstep(.03, .11, avg.r - q.r) * smoothstep(0.0, .05, (q.b - q.r) - (avg.b - avg.r)); }
void main(){
 vec2 mu = mix(mapRect.xy, mapRect.zw, vUv);
 vec3 c = texture2D(map, mu).rgb;
 vec2 su = mix(rect.xy, rect.zw, vUv);
 vec2 sk = (shadeTex.zw - shadeTex.xy) / (shadeWorld.zw - shadeWorld.xy);
 vec2 sp = shadeTex.xy + (su - shadeWorld.xy) * sk;
 float sr = 0.0;
 for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) sr += texture2D(shade, sp + vec2(float(i) / 4096.0, float(j) / 2048.0) * 1.3 * sk).r;
 sr /= 9.0;
 float wa = 0.0;
 vec3 avg = vec3(0.0);
 for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
 vec2 u = mu + vec2(float(i), float(j)) * texel * spread;
 wa += wm(u); avg += texture2D(map, u).rgb;
 }
 wa /= 25.0; avg /= 25.0;
 vec3 la = vec3(0.0); float ls = 0.0;
 for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
 vec3 q = texture2D(map, mu + vec2(float(i), float(j)) * texel * spread).rgb;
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
 land *= mix(.56, 1.28, smoothstep(.25, .95, sr));
 vec3 sea = mix(vec3(.012, .022, .040), vec3(.03, .05, .085), sr);
 vec3 col = mix(land, sea, water);
 float coast = smoothstep(.36, .5, wa) * (1.0 - smoothstep(.5, .78, wa));
 col += vec3(.10, .14, .19) * coast;
 gl_FragColor = vec4(col, water);
}`,rp=`
precision highp float;
void main(){ gl_FragColor = vec4(0.0); }`,ip=`
varying vec2 vUv; varying vec3 vP;
void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,ap=`
precision highp float;
uniform sampler2D baked, bakedHigh, fadeHigh, bakedNear, fadeNear;
uniform vec4 nearRect; 
uniform float nearOn, highOn;
uniform vec3 sun, camP, haze, tint;
uniform float snow, saturation, exposure;
varying vec2 vUv; varying vec3 vP;
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
void main(){
 vec3 n = normalize(vP);
 vec4 b = texture2D(baked, vUv);
 b = mix(b, texture2D(bakedHigh, vUv), highOn * texture2D(fadeHigh, vUv).r);
 vec2 p = (vUv - nearRect.xy) / (nearRect.zw - nearRect.xy);
 vec2 pc = clamp(p, 0., 1.);
 float inside = step(0., p.x) * step(p.x, 1.) * step(0., p.y) * step(p.y, 1.);
 float e = smoothstep(0., .04, p.x) * smoothstep(1., .96, p.x) * smoothstep(0., .04, p.y) * smoothstep(1., .96, p.y);
 b = mix(b, texture2D(bakedNear, pc), nearOn * inside * e * texture2D(fadeNear, pc).r);
 float water = b.a;
 float l = lum(b.rgb);
 vec3 land = mix(vec3(l), b.rgb, saturation) * mix(vec3(1.0), tint / vec3(.56, .52, .42), .5);
 vec3 snowc = mix(vec3(.16, .2, .27), vec3(.80, .86, .94), smoothstep(.03, .4, l));
 land = mix(land, snowc, snow);
 vec3 col = mix(land, b.rgb, water);
 float nd = dot(n, sun);
 float day = smoothstep(-.22, .42, nd);
 vec3 warm = mix(vec3(1., .66, .42), vec3(1., .96, .9), smoothstep(-.05, .55, nd));
 col = col * (.3 + 1.1 * day * warm) + col * vec3(.08, .11, .19) * (1. - day);
 vec3 v = normalize(camP - vP);
 float fr = pow(1. - max(dot(n, v), 0.), 3.6);
 vec3 hz = haze * (.25 + .85 * smoothstep(-.35, .5, nd));
 col = mix(col, hz, clamp(fr * .95, 0., .82));
 gl_FragColor = vec4(col * exposure, 1.0);
}`,op=`
varying vec3 vP;
void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,sp=`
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
}`,cp=`
attribute vec3 side;
attribute float halfW, along, edge;
uniform float uScale, uWiden, uPad, uRadius;
varying float vAlong, vEdge, vHalf;
void main(){
 float w = halfW * uScale * uWiden + uPad;
 vec3 p = normalize(position + side * edge * w) * uRadius;
 vAlong = along; vEdge = edge; vHalf = w * 6371.0;
 gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,lp=`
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
}`,up=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,dp=`
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main(){
 float r = length(vUv);
 if (r > 1.0) discard;
 float a = exp(-r * r * 3.4) * (1.0 - smoothstep(.8, 1.0, r));
 gl_FragColor = vec4(mix(uColor, vec3(1., .9, .75), a * a * .55), a * uOpacity);
}`,fp=1.028,pp=class{group=new ti;halo;stars;starDot;constructor(){this.halo=new Qa(new Lo(fp,128,64),new Jo({vertexShader:op,fragmentShader:sp,side:1,transparent:!0,depthWrite:!1,blending:2,uniforms:{sun:{value:new W(1,0,0)},camP:{value:new W},rim:{value:new W(1,.8,.55)},shell:{value:fp}}}));let e=20261130,t=()=>(e=e*16807%2147483647)/2147483647,n=2200,r=new Float32Array(n*3);for(let e=0;e<n;e++){let n=t()*2-1,i=t()*Math.PI*2,a=Math.sqrt(1-n*n);r.set([a*Math.cos(i)*90,n*90,a*Math.sin(i)*90],e*3)}let i=new ca;i.setAttribute(`position`,new qi(r,3));let a=document.createElement(`canvas`);a.width=a.height=32;let o=a.getContext(`2d`),s=o.createRadialGradient(16,16,0,16,16,16);s.addColorStop(0,`rgba(255,255,255,1)`),s.addColorStop(.35,`rgba(255,255,255,.7)`),s.addColorStop(1,`rgba(255,255,255,0)`),o.fillStyle=s,o.fillRect(0,0,32,32),this.starDot=new jo(a),this.stars=new Oo(i,new Co({color:13620966,map:this.starDot,size:2.4,sizeAttenuation:!1,transparent:!0,opacity:.62,depthWrite:!1})),this.group.add(this.stars,this.halo)}get uniforms(){return this.halo.material.uniforms}dispose(){this.halo.geometry.dispose(),this.halo.material.dispose(),this.stars.geometry.dispose(),this.stars.material.dispose(),this.starDot.dispose()}},mp=22.5,hp={cols:8,rows:4,px:512},gp=16,_p=.45,vp={high:2e4,near:7e3};function yp(e,t,n,r,i){if(t-e<=1)return[e,t];let a=e=>{let[t,a]=i(e);return Math.max(0,Math.min(a,r)-Math.max(t,n))},o=e;for(let n=e+1;n<t;n++)a(n)+a(n+1)>a(o)+a(o+1)+1e-9&&(o=n);return[o,o+1]}function bp(e){return new Ts().loadAsync(e).then(e=>(e.colorSpace=fn,e.anisotropy=4,e))}var xp=class{mesh;material;bakeMat;clearMat;quad;quadScene=new li;targets=[];renderer=null;base=``;high=null;near=null;nearBlock={c0:0,r0:0,cols:0,rows:0};fadeHigh=new to(new Uint8Array(hp.cols*hp.rows*4),hp.cols,hp.rows);fadeNear=new to(new Uint8Array(4),1,1);tiles=new Map;last=0;changed=!1;v=new W;d=new W;constructor(){let e=new to(new Uint8Array(4),1,1);e.needsUpdate=!0;for(let e of[this.fadeHigh,this.fadeNear])e.magFilter=Ke,e.minFilter=Ke,e.needsUpdate=!0;this.material=new Jo({vertexShader:ip,fragmentShader:ap,uniforms:{baked:{value:null},bakedHigh:{value:e},fadeHigh:{value:this.fadeHigh},highOn:{value:0},bakedNear:{value:e},fadeNear:{value:this.fadeNear},nearRect:{value:new Sr(0,0,1,1)},nearOn:{value:0},sun:{value:new W(1,0,0)},camP:{value:new W},haze:{value:new W(.7,.6,.5)},tint:{value:new W(.56,.52,.42)},snow:{value:0},saturation:{value:1},exposure:{value:1}}}),this.mesh=new Qa(new Lo(1,256,128),this.material);let t=()=>({value:new Sr(0,0,1,1)});this.bakeMat=new Jo({vertexShader:tp,fragmentShader:np,depthTest:!1,depthWrite:!1,uniforms:{map:{value:null},shade:{value:null},texel:{value:new U},spread:{value:2.2},rect:t(),mapRect:t(),shadeWorld:t(),shadeTex:t()}}),this.clearMat=new Jo({vertexShader:tp,fragmentShader:rp,depthTest:!1,depthWrite:!1}),this.quad=new Qa(new Io(2,2),this.bakeMat),this.quad.frustumCulled=!1,this.quadScene.add(this.quad)}get uniforms(){return this.material.uniforms}get pending(){for(let e of this.tiles.values())if(e.want&&!e.baked&&!e.failed)return!0;return!1}get fading(){for(let e of this.tiles.values())if(e.px.w&&(e.fade!==(e.want&&e.baked?1:0)||e.fade===0&&e.baked&&!e.want))return!0;return!1}get refining(){return this.changed||this.fading}async build(e,t,n,r,i){this.renderer=e,this.base=t;let a=await bp(`${t}globe/0.jpg`);i(.7);let o=this.target(2048,1024,!0);this.bake(o,{x:0,y:0,w:2048,h:1024},a,a,[0,1/3,1,1],[0,0,1,1],[0,0,1,1],[0,0,.5,1/3],[1/2048,1/1536],1.1),a.dispose(),this.material.uniforms.baked.value=o.texture;let s=e.capabilities.maxTextureSize;if(!r&&s>=4096){this.high=this.target(4096,2048,!0),this.material.uniforms.bakedHigh.value=this.high.texture,this.material.uniforms.highOn.value=1;for(let e=0;e<hp.cols;e++)for(let t=0;t<hp.rows;t++)this.tiles.set(`1:${e}_${t}`,{key:`1:${e}_${t}`,level:1,c:e,r:t,world:[e/8,1-(t+1)/4,(e+1)/8,1-t/4],px:{x:e*hp.px,y:(hp.rows-1-t)*hp.px,w:hp.px,h:hp.px},src:null,reading:!1,failed:!1,baked:!1,want:!1,fade:0})}if(n&&s>=2048){let e=e=>Math.min(15,Math.max(0,Math.floor((e+180)/mp))),t=e=>Math.min(7,Math.max(0,Math.floor((90-e)/mp))),[r,i]=yp(e(n.west),e(n.east),n.west,n.east,e=>[e*mp-180,(e+1)*mp-180]),[a,o]=yp(t(n.north),t(n.south),n.south,n.north,e=>[90-(e+1)*mp,90-e*mp]),s=i-r+1,c=o-a+1;this.nearBlock={c0:r,r0:a,cols:s,rows:c},this.near=this.target(s*1024,c*1024,!1),this.fadeNear.dispose(),this.fadeNear=new to(new Uint8Array(s*c*4),s,c),this.fadeNear.magFilter=Ke,this.fadeNear.minFilter=Ke,this.fadeNear.needsUpdate=!0,this.material.uniforms.fadeNear.value=this.fadeNear,this.material.uniforms.bakedNear.value=this.near.texture,this.material.uniforms.nearRect.value.set(r*mp/360,1-(o+1)/8,(i+1)*mp/360,1-a/8),this.material.uniforms.nearOn.value=1;for(let e=r;e<=i;e++)for(let t=a;t<=o;t++)this.tiles.set(`2:${e}_${t}`,{key:`2:${e}_${t}`,level:2,c:e,r:t,world:[e/16,1-(t+1)/8,(e+1)/16,1-t/8],px:{x:(e-r)*1024,y:(o-t)*1024,w:1024,h:1024},src:null,reading:!1,failed:!1,baked:!1,want:!1,fade:0});for(let e of[...this.tiles.values()])e.level===2&&this.parentOf(e)}this.last=performance.now()/1e3,i(1)}update(e,t){let n=performance.now()/1e3,r=Math.min(.1,Math.max(0,n-this.last));if(this.last=n,this.changed=!1,!this.tiles.size)return;let i=this.inView(e),a=!1,o=!1;for(let e of this.tiles.values()){if(e.px.w===0)continue;e.want=i.has(e.key)&&(e.level===1?t<vp.high:t<vp.near),e.want&&!e.baked&&!e.failed&&this.read(e);let n=e.want&&e.baked?1:0;e.fade===n?n===0&&e.baked&&!e.want&&this.clear(e):(e.fade=n>e.fade?Math.min(n,e.fade+r/_p):Math.max(n,e.fade-r/_p),e.level===1?a=!0:o=!0)}a&&this.writeFades(1),o&&this.writeFades(2)}inView(e){let t=new Set,n=(e,n)=>{let r=Math.min(hp.cols-1,Math.max(0,Math.floor((n+180)/45))),i=Math.min(hp.rows-1,Math.max(0,Math.floor((90-e)/45)));t.add(`1:${r}_${i}`);let a=Math.min(15,Math.max(0,Math.floor((n+180)/mp))),o=Math.min(7,Math.max(0,Math.floor((90-e)/mp)));t.add(`2:${a}_${o}`)},r=e.position;for(let t=0;t<=12;t++)for(let i=0;i<=8;i++){this.v.set(t/6-1,i/4-1,.5).unproject(e),this.d.copy(this.v).sub(r).normalize();let a=r.dot(this.d),o=a*a-(r.lengthSq()-1);if(o<0)continue;let s=-a-Math.sqrt(o);if(s<=0)continue;this.v.copy(r).addScaledVector(this.d,s);let c=O([this.v.x,this.v.y,this.v.z]);n(c.lat,c.lng)}for(let n of this.tiles.values()){if(n.px.w===0||t.has(n.key))continue;let[i,a,o,s]=n.world;for(let c=0;c<=4&&!t.has(n.key);c++)for(let l=0;l<=4;l++){let u=D((a+(s-a)*l/4)*180-90,(i+(o-i)*c/4)*360-180);if(this.v.set(u[0],u[1],u[2]),!(this.v.dot(r)<=1)&&(this.v.project(e),Math.abs(this.v.x)<=1.02&&Math.abs(this.v.y)<=1.02&&this.v.z<1)){t.add(n.key);break}}}return t}read(e){let t=e.level===2?this.parentOf(e):null;if(e.src&&(!t||t.src))this.tryBake(e);else for(let n of[e,t])!n||n.src||n.reading||n.failed||(n.reading=!0,Promise.resolve().then(()=>bp(`${this.base}globe/${n.level}/${n.c}_${n.r}.jpg`)).then(e=>{n.reading=!1,n.src=e;for(let e of this.tiles.values())e.want&&!e.baked&&(e===n||e.level===2&&this.parentOf(e)===n)&&this.tryBake(e);n.baked||this.release(n),this.changed=!0},e=>{n.reading=!1,n.failed=!0,console.warn(`Плитка рельефа ${n.key} не загрузилась.`,e)}))}parentOf(e){if(e.level===1)return null;let t=Math.floor(e.c/2),n=Math.floor(e.r/2),r=this.tiles.get(`1:${t}_${n}`)??this.tiles.get(`h:${t}_${n}`);return r||(r={key:`h:${t}_${n}`,level:1,c:t,r:n,world:[t/8,1-(n+1)/4,(t+1)/8,1-n/4],px:{x:0,y:0,w:0,h:0},src:null,reading:!1,failed:!1,baked:!1,want:!1,fade:0},this.tiles.set(r.key,r)),r}keeps(e){if(e.level!==1)return!1;for(let t of this.tiles.values())if(t.level===2&&this.parentOf(t)===e)return!0;return!1}tryBake(e){let t=e.level===1?this.high:this.near;if(!this.renderer||!t||!e.src||e.baked||e.px.w===0)return;let n=e=>[e[0]-gp/4096,e[1]-gp/2048,e[2]+gp/4096,e[3]+gp/2048];if(e.level===1){let r=hp.px+32,i=2*r,a=gp/r,o=gp/i;this.bake(t,e.px,e.src,e.src,[a,.5+o,1-a,1-o],e.world,n(e.world),[0,0,1,.5],[1/r,1/i])}else{let r=this.parentOf(e);if(!r.src)return;let i=1056,a=gp/i;this.bake(t,e.px,e.src,r.src,[a,a,.9848484848484849,.9848484848484849],e.world,n(r.world),[0,0,1,.5],[1/i,1/i])}e.baked=!0,this.release(e),this.changed=!0}release(e){e.src&&!this.keeps(e)&&(e.src.dispose(),e.src=null)}clear(e){let t=e.level===1?this.high:this.near;t&&this.draw(t,e.px,this.clearMat),e.baked=!1,this.changed=!0}writeFades(e){let t=e===1?this.fadeHigh:this.fadeNear,n=t.image.data;for(let r of this.tiles.values()){if(r.level!==e||r.px.w===0)continue;let i=e===1?r.c:r.c-this.nearBlock.c0,a=((e===1?hp.rows-1-r.r:this.nearBlock.rows-1-(r.r-this.nearBlock.r0))*t.image.width+i)*4;n[a]=n[a+1]=n[a+2]=n[a+3]=Math.round(r.fade*255)}t.needsUpdate=!0}target(e,t,n){let r=new wr(e,t,{minFilter:Ze,magFilter:Ye,generateMipmaps:!0,depthBuffer:!1,wrapS:n?Ue:We,wrapT:We});return r.texture.anisotropy=Math.min(8,this.renderer?.capabilities.getMaxAnisotropy()??1),this.targets.push(r),r}bake(e,t,n,r,i,a,o,s,c,l=2.2){let u=this.bakeMat.uniforms;u.map.value=n,u.shade.value=r,u.texel.value.set(c[0],c[1]),u.spread.value=l,u.mapRect.value.set(...i),u.rect.value.set(...a),u.shadeWorld.value.set(...o),u.shadeTex.value.set(...s),this.draw(e,t,this.bakeMat),u.map.value=null,u.shade.value=null}draw(e,t,n){let r=this.renderer;this.quad.material=n,e.viewport.set(t.x,t.y,t.w,t.h),e.scissor.set(t.x,t.y,t.w,t.h),e.scissorTest=!0;let i=r.getRenderTarget(),a=r.autoClear;r.autoClear=!1,r.setRenderTarget(e),r.render(this.quadScene,new ks),r.setRenderTarget(i),r.autoClear=a,e.scissorTest=!1,e.viewport.set(0,0,e.width,e.height),e.scissor.set(0,0,e.width,e.height)}dispose(){for(let e of this.targets)e.dispose();this.targets=[];for(let e of this.tiles.values())e.src?.dispose();this.tiles.clear(),this.fadeHigh.dispose(),this.fadeNear.dispose(),this.bakeMat.dispose(),this.clearMat.dispose(),this.quad.geometry.dispose(),this.mesh.geometry.dispose(),this.material.dispose()}},Sp=class{sprite;texture;constructor(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`),n=t.createRadialGradient(64,64,0,64,64,64);n.addColorStop(0,`rgba(255,156,84,.62)`),n.addColorStop(.22,`rgba(226,96,52,.34)`),n.addColorStop(.55,`rgba(200,62,43,.12)`),n.addColorStop(1,`rgba(200,62,43,0)`),t.fillStyle=n,t.fillRect(0,0,128,128),this.texture=new jo(e),this.sprite=new Na(new ya({map:this.texture,blending:2,transparent:!0,depthWrite:!1,depthTest:!1,opacity:0})),this.sprite.renderOrder=2,this.sprite.visible=!1}update(e,t){let{lat:n,lng:r}=e.where.coord,i=1-w(-8,6,ep(e.sun.dayOfYear,e.sun.hour,n,r)),a=e.air.embers*e.titles*i;if(this.sprite.visible=a>.01,!this.sprite.visible)return;let o=D(n,r);this.sprite.position.set(o[0]*1.003,o[1]*1.003,o[2]*1.003);let s=t/6371*.26;this.sprite.scale.set(s,s,1),this.sprite.material.opacity=Math.min(1,a)}dispose(){this.texture.dispose(),this.sprite.material.dispose()}},Cp=(e,t)=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y,wp=class{items=[];p=new W;toCam=new W;keyId=``;order=[];constructor(e,t,n){for(let r of t){let t=document.createElement(`div`);t.className=`cg-lab cg-lab-${r.kind===`river`?`river`:`place`}`;let i=document.createElement(`span`);if(i.className=`cg-lab-name`,i.textContent=r.name,t.append(i),r.modernName){let e=document.createElement(`small`);e.textContent=`ныне ${r.modernName}`,t.append(e)}e.append(t);let a=D(r.coord.lat,r.coord.lng);this.items.push({place:r,el:t,v:new W(a[0],a[1],a[2]).multiplyScalar(1.002),w:0,h:0,shown:!1,left:!1,since:n.get(r.id)??0})}this.rank()}rank(){let e=e=>(e.place.id===this.keyId?0:e.place.rank*100)+(e.place.kind===`city`?0:e.place.kind===`river`?30:10);this.order=this.items.map((e,t)=>({it:e,n:t})).sort((t,n)=>e(t.it)-e(n.it)||t.n-n.n).map(e=>e.it)}measure(){for(let e of this.items){let t=e.el.getBoundingClientRect();e.w=t.width,e.h=t.height}}update(e,t,n,r,i,a,o,s=1/0){if(a!==this.keyId){this.keyId=a;for(let e of this.items)e.el.classList.toggle(`cg-lab-key`,e.place.id===a);this.measure(),this.rank()}let c=o.slice(),l=0;for(let o of this.order){let u=o.place.id===a,d=o.since<=i||o.place.rank===1&&o.place.kind===`city`,f=l<s&&d&&(u||o.place.rank===1||o.place.emphasis===!0||o.place.rank===2&&r<2500||o.place.rank===3&&r<1050),p=0,m=0;if(f&&=(this.toCam.copy(e.position).sub(o.v).normalize(),this.toCam.dot(this.p.copy(o.v).normalize())>.12),f&&=(this.p.copy(o.v).project(e),p=(this.p.x+1)/2*t,m=(1-this.p.y)/2*n,this.p.z<1&&p>-20&&p<t+20&&m>-20&&m<n+20),f){let e=o.place.kind===`river`,t=e?{x:p-o.w/2,y:m-o.h/2,w:o.w,h:o.h}:{x:p-6,y:m-o.h/2-3,w:o.w+6,h:o.h+6},n={x:p-o.w+6,y:m-o.h/2-3,w:o.w,h:o.h+6},r=e=>!c.some(t=>Cp(e,t)),i=r(t)?t:!e&&r(n)?n:null;i?(o.left=i===n,c.push(i),o.el.classList.toggle(`cg-lab-left`,o.left),o.el.style.transform=`translate3d(${p.toFixed(1)}px, ${m.toFixed(1)}px, 0)`,l++):f=!1}f!==o.shown&&(o.shown=f,o.el.classList.toggle(`cg-lab-on`,f))}}dispose(){for(let e of this.items)e.el.remove();this.items.length=0}},Tp=new K(8826578),Ep=new K(11126498);function Dp(e){if(e.length<3)return e;let t=[e[0]];for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];t.push([r[0]*.75+i[0]*.25,r[1]*.75+i[1]*.25],[r[0]*.25+i[0]*.75,r[1]*.25+i[1]*.75])}return t.push(e[e.length-1]),t}var Op=class{group=new ti;major;minor;constructor(e,t){let n=[],r=[],i=1.0006;for(let a of e.rivers){let o=a.c,s=o[0]*e.unit,c=o[1]*e.unit,l=t!==null&&s>t.west-12&&s<t.east+12&&c>t.south-8&&c<t.north+8;if(a.r>5&&!l)continue;let u=a.r<=5?n:r,d=[[s,c]];for(let t=2;t<o.length;t+=2)s+=o[t]*e.unit,c+=o[t+1]*e.unit,d.push([s,c]);let f=Dp(Dp(d)),p=D(f[0][1],f[0][0]);for(let e=1;e<f.length;e++){let t=D(f[e][1],f[e][0]);u.push(p[0]*i,p[1]*i,p[2]*i,t[0]*i,t[1]*i,t[2]*i),p=t}}let a=e=>{let t=new xf;t.setPositions(e.length?e:[0,0,0,0,0,0]);let n=new Bf(t,new vf({color:Tp.getHex(),linewidth:1,transparent:!0,opacity:.6,depthWrite:!1}));return n.frustumCulled=!1,n};this.major=a(n),this.minor=a(r),this.group.add(this.minor,this.major)}update(e,t){let n=this.major.material,r=this.minor.material;n.linewidth=1.1,r.linewidth=.8;let i=1-w(600,4e3,e);n.opacity=.34+.22*i+.12*t,r.opacity=(.26+.2*i+.1*t)*(1-w(1300,2700,e)),this.minor.visible=r.opacity>.02,n.color.copy(Tp).lerp(Ep,S(t)),r.color.copy(n.color)}dispose(){for(let e of[this.major,this.minor])e.geometry.dispose(),e.material.dispose()}},kp=class{root;pick;pins=[];p=new W;toCam=new W;key=``;constructor(e,t){this.root=e,this.pick=t}set(e,t){let n=e.map(e=>`${e.id}:${e.count}:${e.lat.toFixed(3)}:${e.lng.toFixed(3)}`).join(`|`);if(n!==this.key){this.key=n;for(let e of this.pins)e.el.remove();this.pins=e.map(e=>{let t=document.createElement(`button`);t.type=`button`,t.className=`cg-pin`,t.setAttribute(`aria-label`,`${e.name}: в это же время, записей — ${e.count}`);let n=document.createElement(`span`);n.textContent=e.name;let r=document.createElement(`b`);r.textContent=String(e.count),t.append(document.createElement(`i`),n,r),t.addEventListener(`click`,t=>{t.stopPropagation(),this.pick(e.id)}),t.addEventListener(`pointerdown`,e=>e.stopPropagation()),this.root.append(t);let i=D(e.lat,e.lng),a=t.getBoundingClientRect();return{spec:e,el:t,v:new W(i[0],i[1],i[2]).multiplyScalar(1.002),w:a.width,h:a.height,shown:!1,lift:-1}})}for(let e of this.pins)e.el.classList.toggle(`cg-pin-active`,e.spec.id===t)}update(e,t,n,r,i){let a=[];for(let o of this.pins){this.toCam.copy(e.position).sub(o.v).normalize();let s=r>.02&&this.toCam.dot(this.p.copy(o.v).normalize())>.12,c=0,l=0;if(s&&=(this.p.copy(o.v).project(e),c=(this.p.x+1)/2*t,l=(1-this.p.y)/2*n,this.p.z<1&&c>8&&c<t-8&&l>8&&l<n-8),s){let e={x:c-o.w/2,y:l-o.h-14,w:o.w,h:o.h+6},t=t=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y,n=0;for(;n<3&&a.some(t);)n++,e.y-=o.h+5;a.some(t)||i.some(t)?s=!1:(a.push(e),o.el.style.transform=`translate3d(${c.toFixed(1)}px, ${l.toFixed(1)}px, 0)`,n!==o.lift&&(o.lift=n,o.el.style.setProperty(`--lift`,`${(n*(o.h+5)).toFixed(0)}px`)))}o.el.style.opacity=s?r.toFixed(3):`0`,s!==o.shown&&(o.shown=s,o.el.classList.toggle(`cg-pin-on`,s))}return a}measure(){for(let e of this.pins){let t=e.el.getBoundingClientRect();t.width&&(e.w=t.width,e.h=t.height)}}dispose(){for(let e of this.pins)e.el.remove();this.pins=[]}},Ap=1/ef,jp=new K(16773328),Mp=class{group=new ti;lines=[];tmp=new K;columns;constructor(e){for(let t of e.tracks)this.lines.push(this.build(t,e.tracks));this.columns=e.tracks.some(e=>e.operational)}build(e,t){let n=e.points.length,r=new Float32Array(n*6),i=new Float32Array(n*6),a=new Float32Array(n*2),o=new Float32Array(n*2),s=new Float32Array(n*2),c=[],l=I(e.style);for(let t=0;t<n;t++){let u=e.points[t],d=e.points[Math.max(0,t-1)],f=e.points[Math.min(n-1,t+1)],p=j(A(u,j([f[0]-d[0],f[1]-d[1],f[2]-d[2]]))),m=(e.widthKm?e.widthKm[t]:l)/2*Ap;for(let n=0;n<2;n++)r.set(u,(t*2+n)*3),i.set(p,(t*2+n)*3),a[t*2+n]=m,o[t*2+n]=e.along[t],s[t*2+n]=n?-1:1;if(t<n-1){let e=t*2;c.push(e,e+1,e+2,e+1,e+3,e+2)}}let u=new ca;u.setAttribute(`position`,new qi(r,3)),u.setAttribute(`side`,new qi(i,3)),u.setAttribute(`halfW`,new qi(a,1)),u.setAttribute(`along`,new qi(o,1)),u.setAttribute(`edge`,new qi(s,1)),u.setIndex(c);let d=new K($d[e.color]),f=!e.strength&&(e.style===`retreat-dashed`||e.style===`flank-maneuver`||e.style===`partisan-raid`||e.style===`character-path`),p=t=>new Jo({vertexShader:cp,fragmentShader:lp,transparent:!0,depthWrite:!1,side:2,blending:t?2:1,uniforms:{uColor:{value:d.clone()},uProgress:{value:0},uScale:{value:1},uLengthKm:{value:e.lengthKm},uOpacity:{value:t?.14:.95},uSoft:{value:t?0:e.strength?.62:.5},uHead:{value:+!t},uDash:{value:!t&&f?34:0},uWiden:{value:t?2.7:1},uPad:{value:t?13*Ap:0},uRadius:{value:t?1.0012:e.strength?1.0016:1.002}}}),m=new Qa(u,p(!1)),h=new Qa(u,p(!0));m.frustumCulled=h.frustumCulled=!1,h.renderOrder=1,m.renderOrder=e.strength?3:4;let g=new ca;g.setAttribute(`position`,new qi(new Float32Array(9),3));let _=new Qa(g,new Ba({color:d.clone().lerp(jp,.28),transparent:!0,opacity:.96,side:2,depthWrite:!1}));_.frustumCulled=!1,_.renderOrder=6,this.group.add(h,m,_);let v=null;if(e.strength){let e=new ca;e.setAttribute(`position`,new qi(new Float32Array(12),3)),e.setAttribute(`uv`,new qi(new Float32Array([-1,-1,1,-1,1,1,-1,1]),2)),e.setIndex([0,1,2,0,2,3]),v=new Qa(e,new Jo({vertexShader:up,fragmentShader:dp,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uColor:{value:d.clone()},uOpacity:{value:.8}}})),v.frustumCulled=!1,v.renderOrder=5,this.group.add(v)}let y=e.points[n-1],b=e.keys.length?e.keys[e.keys.length-1].day:1/0,x=!t.some(t=>t!==e&&t.faction===e.faction&&t.keys.length>0&&t.keys[0].day>=b-1e-6&&M(y,t.points[0])*6371<60);return{track:e,body:m,glow:h,head:_,ember:v,color:d,cools:e.faction?.frostColor&&e.style===`retreat-dashed`?new K($d[e.faction.frostColor]):null,terminal:x,dashKm:f?46:0}}update(e,t){let n=S(t/1500,.006,1.4),r=1-.95*w(700,120,t),i=S(t/1500,4e-4,1.4)*r,a=t/6371*91e-5*.8,o=S((1800-t)/900);this.lines.forEach((t,s)=>{let c=e.lines[s]?.progress??-1,l=t.track.operational,u=c>=.9995&&!t.terminal,d=l?u?0:o:this.columns?1-.6*o:1,f=c>=0&&d>.02;t.body.visible=f,t.glow.visible=f&&!l;let p=f&&(c<.9995||t.terminal);if(t.head.visible=p&&!t.track.strength&&c*t.track.lengthKm>10,t.ember&&(t.ember.visible=p),!f)return;let m=t.cools?this.tmp.copy(t.color).lerp(t.cools,S(e.air.snow*1.05)):t.color;for(let e of[t.body,t.glow]){let t=e.material.uniforms;t.uProgress.value=c,t.uScale.value=i,t.uColor.value.copy(m)}t.dashKm&&(t.body.material.uniforms.uDash.value=t.dashKm*n),t.body.material.uniforms.uPad.value=r<.999?a:0,t.glow.material.uniforms.uPad.value=16*Ap*i;let h=c>=.9995&&!t.terminal;t.body.material.uniforms.uOpacity.value=(h?.5:.95)*d,t.glow.material.uniforms.uOpacity.value=(h?.05:.14)*d,t.head.visible&&this.placeHead(t,c,i,m),t.ember?.visible&&this.placeEmber(t,c,i,m)})}widthAt(e,t){if(!e.widthKm)return I(e.style);let{i:n,f:r}=this.locate(e,t);return C(e.widthKm[n],e.widthKm[Math.min(e.widthKm.length-1,n+1)],r)}locate(e,t){let n=e.along,r=0,i=n.length-1;for(;i-r>1;){let e=r+i>>1;n[e]<=t?r=e:i=e}let a=n[i]-n[r];return{i:r,f:a>0?S((t-n[r])/a):0}}headAt(e,t){let{i:n,f:r}=this.locate(e,t),i=e.points[n],a=e.points[Math.min(e.points.length-1,n+1)],o=j([C(i[0],a[0],r),C(i[1],a[1],r),C(i[2],a[2],r)]),s=e.points[Math.max(0,n-2)],c=n+1<e.points.length?a:i,l=j([c[0]-s[0],c[1]-s[1],c[2]-s[2]]);return{p:o,t:l,s:j(A(o,l))}}placeEmber(e,t,n,r){let{p:i,t:a,s:o}=this.headAt(e.track,t),s=this.widthAt(e.track,t)/2*Ap*n*1.9+7*Ap*n,c=1.0026,l=e.ember.geometry.getAttribute(`position`);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([e,t],n)=>{let r=j([i[0]+(a[0]*e+o[0]*t)*s,i[1]+(a[1]*e+o[1]*t)*s,i[2]+(a[2]*e+o[2]*t)*s]);l.setXYZ(n,r[0]*c,r[1]*c,r[2]*c)}),l.needsUpdate=!0,e.ember.material.uniforms.uColor.value.copy(r)}placeHead(e,t,n,r){let{track:i}=e,{p:a,t:o,s}=this.headAt(i,t),c=this.widthAt(i,t)/2*Ap*n,l=c*1.2+4.5*Ap*n,u=c*1.6+17*Ap*n,d=1.0024,f=e.head.geometry.getAttribute(`position`),p=(e,t)=>{let n=j(t);f.setXYZ(e,n[0]*d,n[1]*d,n[2]*d)};p(0,[a[0]+s[0]*l,a[1]+s[1]*l,a[2]+s[2]*l]),p(1,[a[0]-s[0]*l,a[1]-s[1]*l,a[2]-s[2]*l]),p(2,[a[0]+o[0]*u,a[1]+o[1]*u,a[2]+o[2]*u]),f.needsUpdate=!0,e.head.material.color.copy(r).lerp(jp,.28)}dispose(){for(let e of this.lines)e.body.geometry.dispose(),e.body.material.dispose(),e.glow.material.dispose(),e.head.geometry.dispose(),e.head.material.dispose(),e.ember?.geometry.dispose(),e.ember?.material.dispose();this.lines.length=0}};function Np(e){let t=[],n=new Set;e.chapters.forEach((r,i)=>{let a={lat:r.place.coord.lat,lng:r.place.coord.lng},o=[...e.fields.values()].filter(e=>!n.has(e.id)&&e.chapterId===r.id&&ee(a,e.centre)<25).sort((e,t)=>ee(a,e.centre)-ee(a,t.centre))[0];o&&n.add(o.id),t.push({id:`c-${r.id}`,name:r.title,lat:o?o.centre.lat:a.lat,lng:o?o.centre.lng:a.lng,chapter:i,...o?{battleId:o.id}:{}})});for(let r of e.fields.values())n.has(r.id)||t.push({id:`b-${r.id}`,name:r.name,lat:r.centre.lat,lng:r.centre.lng,battleId:r.id});return t}var Pp=class{marks;p=new W;toCam=new W;active=null;constructor(e,t,n){this.marks=t.map(t=>{let r=document.createElement(`button`);r.type=`button`,r.className=`cg-spot`,r.setAttribute(`aria-label`,`${t.name}: что здесь есть`);let i=document.createElement(`span`);i.textContent=t.name,r.append(document.createElement(`i`),i),r.addEventListener(`click`,e=>{e.stopPropagation(),n(t)}),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),e.append(r);let a=D(t.lat,t.lng);return{spot:t,el:r,v:new W(a[0],a[1],a[2]).multiplyScalar(1.001),w:0,h:0,shown:!1,x:0,y:0}})}get list(){return this.marks.map(e=>e.spot)}update(e,t,n,r,i=[]){let a=[];for(let o of this.marks){let s=r;if(s&&=(this.toCam.copy(e.position).sub(o.v).normalize(),this.toCam.dot(this.p.copy(o.v).normalize())>.05),s&&=(this.p.copy(o.v).project(e),o.x=(this.p.x+1)/2*t,o.y=(1-this.p.y)/2*n,this.p.z<1&&o.x>-20&&o.x<t+20&&o.y>-20&&o.y<n+20),s){if(!o.w){let e=o.el.getBoundingClientRect();o.w=e.width,o.h=e.height}let e={x:o.x-10,y:o.y-o.h/2-4,w:o.w+14,h:o.h+8},t=t=>e.x<t.x+t.w&&e.x+e.w>t.x&&e.y<t.y+t.h&&e.y+e.h>t.y;(i.some(t)||a.some(t))&&(s=o.spot.id===this.active),s&&(o.el.style.transform=`translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0)`,a.push(e))}s!==o.shown&&(o.shown=s,o.el.classList.toggle(`cg-spot-on`,s)),o.el.classList.toggle(`cg-spot-active`,o.spot.id===this.active)}return a}anchor(e){let t=this.marks.find(t=>t.spot.id===e);return t&&t.shown?{x:t.x,y:t.y}:null}measure(){for(let e of this.marks)e.w=0}dispose(){for(let e of this.marks)e.el.remove()}},Fp=3,Ip=3e4,Lp={theatre:{distance:620,pitch:50},ground:{distance:170,pitch:69}},Rp=class{canvas;ix;opts;renderer;camera=new Ns(35,1,.004,400);scene=new li;earth=new xp;air;rivers;ribbons;labels;pins;theatre;places;glow;light;width=1;height=1;basePixelRatio=1;renderScale=1;slow=0;fast=0;owed=!1;hand={bearing:0,pitch:0,zoom:1,held:!1,idle:0};look={lat:0,lng:0,on:!1,w:0};inset={right:0,bottom:0,toRight:0,toBottom:0};fieldInset={left:0,bottom:0};up=new W;north=new W;east=new W;target=new W;head=new W;level=`globe`;followed=null;field;figures;route=null;cam=null;free=null;lastRaw=null;probe=new Ns(35,1,.004,400);ray=new ec;q=new ir;grab=null;spin=!1;spots;onFree=()=>{};battleMinutes=0;lesson=!1;fieldOpacity=0;settled=!1;distanceKm=0;ready=!1;frameInfo={calls:0,triangles:0};constructor(e,t,n){this.canvas=e,this.ix=t,this.opts=n,this.light=matchMedia(`(pointer: coarse)`).matches||(navigator.deviceMemory??8)<=4,this.renderer=new Sd({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.renderer.setClearColor($d.obsidian),this.basePixelRatio=Math.min(devicePixelRatio||1,this.light?1.75:2),this.theatre=zp(t),this.air=new pp,this.rivers=new Op(n.rivers,this.theatre),this.ribbons=new Mp(t),this.labels=new wp(n.labels,t.places,t.placeChapter),this.pins=new kp(n.labels,n.pick),this.places=new Map(t.places.map(e=>[e.name,e.id])),this.glow=new Sp,this.field=new _f(n.labels,t,n.pickBattleUnit),this.figures=new Zf(n.labels,t,n.pickFigure),this.spots=new Pp(n.labels,Np(t),e=>n.spot?.(e)),this.scene.add(this.earth.mesh,this.air.group,this.rivers.group,this.glow.sprite,this.ribbons.group),this.resize(),this.bindHand()}get currentLevel(){return this.level}get following(){return this.followed}get battle(){return this.field.battle}setLevel(e){this.leaveFree(),this.level=e,e===`globe`&&(this.followed=null),this.hand.idle=9}follow(e){this.leaveFree(),this.followed=e,e&&this.level===`globe`&&(this.level=`ground`),this.hand.idle=9}setBattle(e,t){e&&this.leaveFree(),this.field.set(e),e&&(this.battleMinutes=t??0),this.hand.idle=9}addLayer(e){this.scene.add(e)}setRoute(e){if(this.route&&=(this.scene.remove(this.route),this.route.geometry.dispose(),this.route.material.dispose(),null),!e||e.length<2)return;let t=[];for(let n=0;n<e.length-1;n++){let r=D(e[n].lat,e[n].lng),i=D(e[n+1].lat,e[n+1].lng),a=Math.max(1,Math.ceil(M(r,i)/.004));for(let e=0;e<a;e++){let n=N(r,i,e/a);t.push(new W(n[0],n[1],n[2]).multiplyScalar(1.0019))}}let n=D(e[e.length-1].lat,e[e.length-1].lng);t.push(new W(n[0],n[1],n[2]).multiplyScalar(1.0019));let r=new ca().setFromPoints(t);this.route=new vo(r,new Qo({color:$d.gold,dashSize:.0035,gapSize:.0022,transparent:!0,opacity:.95,depthWrite:!1})),this.route.computeLineDistances(),this.route.renderOrder=8,this.route.frustumCulled=!1,this.scene.add(this.route)}followedAt(e){let t=this.followed;if(!t)return null;if(t.kind===`person`){let n=this.ix.personAt(t.id,e),r=this.ix.personAt(t.id,e+2);return n?{at:n.at,ahead:r&&Math.abs(r.at.lat-n.at.lat)+Math.abs(r.at.lng-n.at.lng)>.01?r.at:null}:null}let n=this.ix.tracks.find(e=>e.id===t.id),r=n?xe(n,e):null;return r?{at:r.at,ahead:r.ahead}:null}director(e){let t=e.pose,n=this.field.battle;if(n)return{lat:n.centre.lat-n.extentKm*6e-4,lng:n.centre.lng,distance:n.extentKm*2.15,pitch:22,bearing:0,fov:35};if(this.level===`globe`&&!this.followed)return null;let r=this.followedAt(e.day),i=r?.at??{lat:t.lat,lng:t.lng},a=this.level===`globe`?null:Lp[this.level],o=t.bearing;if(r?.ahead&&a){let e=i.lat*y,t=r.ahead.lat*y,n=(r.ahead.lng-i.lng)*y;o=Math.atan2(Math.sin(n)*Math.cos(t),Math.cos(e)*Math.sin(t)-Math.sin(e)*Math.cos(t)*Math.cos(n))*b}else this.cam&&(o=this.cam.bearing);return{lat:i.lat,lng:i.lng,distance:a?.distance??Math.min(t.distance,1500),pitch:a?.pitch??t.pitch,bearing:o,fov:t.fov}}steer(e,t){let n=this.director(e),r=n??e.pose;if(!this.cam){if(!n)return e.pose;this.cam={...e.pose}}let i=this.cam,a=1-Math.exp(-Math.min(.1,t)/.55),o=D(i.lat,i.lng),s=D(r.lat,r.lng),c=M(o,s)*x,l=O(N(o,s,a)),u=r.distance+c*.9;return i.lat=l.lat,i.lng=l.lng,i.distance=Math.exp(C(Math.log(i.distance),Math.log(c>5?Math.max(u,r.distance):r.distance),a)),i.pitch=C(i.pitch,r.pitch,a),i.bearing=E(i.bearing,r.bearing,a),i.fov=C(i.fov,r.fov,a),!n&&c<.5&&Math.abs(Math.log(i.distance/r.distance))<.01&&Math.abs(i.pitch-r.pitch)<.3?(this.cam=null,e.pose):(this.settled=!!n&&c<.01&&Math.abs(Math.log(i.distance/r.distance))<.001&&Math.abs(i.pitch-r.pitch)<.02&&Math.abs((i.bearing-r.bearing+540)%360-180)<.02&&Math.abs(i.fov-r.fov)<.02,{...i})}get steering(){return this.cam!==null&&!this.settled}get refining(){return this.earth.refining}get tilesPending(){return this.earth.pending}async load(e){await this.earth.build(this.renderer,this.opts.textures,this.theatre,this.light,e),this.ready=!0}measureLabels(){this.labels.measure(),this.pins.measure(),this.figures.measure(),this.spots.measure()}setPins(e,t){this.pins.set(e,t)}glance(e,t){this.free?this.flyFree(e,t):(this.look.lat=e,this.look.lng=t,this.look.on=!0)}setInset(e,t){this.inset.toRight=e,this.inset.toBottom=t}setFieldInset(e,t){this.fieldInset.left=e,this.fieldInset.bottom=t}zoomBy(e,t,n){this.field.battle?(this.hand.zoom=S(this.hand.zoom*Math.exp(e*.0022),.45,2.2),this.hand.idle=0):this.zoomAt(t??this.width/2,n??this.height/2,Math.exp(e*.0022),!1)}get freeFlight(){return this.free!==null}enterFree(){if(this.free||this.field.battle)return;let e=this.lastRaw?{...this.lastRaw}:{lat:54.5,lng:33,distance:6e3,pitch:20,bearing:0,fov:35};this.free={want:{...e},now:{...e},tau:.12,rise:!1},Object.assign(this.hand,{bearing:0,pitch:0,zoom:1,idle:0}),this.look.on=!1,this.look.w=0,this.level=`globe`,this.followed=null,this.cam=null,this.onFree(!0)}leaveFree(){this.free&&(this.cam={...this.free.now},this.free=null,this.grab=null,this.hand.idle=9,this.onFree(!1))}flyFree(e,t,n,r){this.enterFree();let i=this.free;i&&(Object.assign(i.want,{lat:e,lng:t,distance:S(n??i.want.distance,Fp,Ip),pitch:r??i.want.pitch}),i.want.pitch=Math.min(i.want.pitch,this.maxPitch(i.want.distance)),i.tau=.55,i.rise=!0)}zoomAt(e,t,n,r=!0){this.enterFree();let i=this.free;if(!i)return;let a=this.hitAt(e,t,i.want);if(i.want.distance=S(i.want.distance*n,Fp,Ip),i.want.pitch=Math.min(i.want.pitch,this.maxPitch(i.want.distance)),a){let n=this.hitAt(e,t,i.want);n&&this.turnPose(i.want,n,a)}i.rise=!1,i.tau=.12,r&&Object.assign(i.now,i.want)}freePose(){return this.free?.want??null}maxPitch(e){return e<1500?80:e<5e3?66:52}stepFree(e){let t=this.free,n=t.now,r=t.want;if(!this.freeMoving)return t.rise=!1,n;let i=1-Math.exp(-Math.min(.1,e)/t.tau),a=D(n.lat,n.lng),o=D(r.lat,r.lng),s=M(a,o)*x,c=O(N(a,o,i));n.lat=c.lat,n.lng=c.lng;let l=t.rise&&s>5?Math.max(r.distance,r.distance+s*.9):r.distance;return n.distance=Math.exp(C(Math.log(n.distance),Math.log(l),i)),n.pitch=C(n.pitch,r.pitch,i),n.bearing=E(n.bearing,r.bearing,i),n.fov=C(n.fov,r.fov,i),s<.002&&Math.abs(Math.log(n.distance/r.distance))<5e-4&&(t.rise=!1),n}get freeMoving(){let e=this.free;if(!e)return!1;let t=e.now,n=e.want;return M(D(t.lat,t.lng),D(n.lat,n.lng))*6371>.001||Math.abs(Math.log(t.distance/n.distance))>5e-4||Math.abs(t.pitch-n.pitch)>.01||Math.abs((t.bearing-n.bearing+540)%360-180)>.01}turnPose(e,t,n){this.q.setFromUnitVectors(t,n);let r=new W(...D(e.lat,e.lng)),i=new W(0,1,0).addScaledVector(r,-r.y).normalize(),a=new W().crossVectors(i,r).normalize(),o=e.bearing*y,s=i.clone().multiplyScalar(Math.cos(o)).addScaledVector(a,Math.sin(o));r.applyQuaternion(this.q),s.applyQuaternion(this.q);let c=O([r.x,r.y,r.z]);e.lat=c.lat,e.lng=c.lng,i.set(0,1,0).addScaledVector(r,-r.y).normalize(),a.crossVectors(i,r).normalize(),e.bearing=Math.atan2(s.dot(a),s.dot(i))*b}hitAt(e,t,n){let r=this.canvas.getBoundingClientRect(),i=n?this.aim(this.probe,n).camera:this.camera;this.ray.setFromCamera(new U((e-r.left)/this.width*2-1,-((t-r.top)/this.height)*2+1),i);let a=this.ray.ray.origin,o=this.ray.ray.direction,s=a.dot(o),c=s*s-(a.lengthSq()-1);if(c<0)return null;let l=-s-Math.sqrt(c);return l>0?a.clone().addScaledVector(o,l).normalize():null}resize(){let e=Math.max(1,this.canvas.clientWidth),t=Math.max(1,this.canvas.clientHeight);this.width=e,this.height=t;let n=this.basePixelRatio*this.renderScale;this.renderer.setPixelRatio(n),this.renderer.setSize(e,t,!1)}get handActive(){let e=this.hand,t=this.inset;return e.held||Math.abs(e.bearing)>.02||Math.abs(e.pitch)>.02||Math.abs(e.zoom-1)>.002||this.look.on!==this.look.w>.999||this.look.w>.001&&this.look.w<.999||Math.abs(t.right-t.toRight)>.5||Math.abs(t.bottom-t.toBottom)>.5||this.freeMoving||this.owed}draw(e,t,n){this.owed=!1,this.easeHand(t);let r=this.place(this.free&&!this.field.battle?this.stepFree(t):this.steer(e,t));this.distanceKm=r.distance,this.earth.update(this.camera,r.distance);let i=this.field.battle;this.fieldOpacity=i?w(i.extentKm*9,i.extentKm*4.2,r.distance):0;let a=this.fieldOpacity>.5;this.rivers.group.visible=!a,this.ribbons.group.visible=!a,this.route&&(this.route.visible=!a);let o=$f(e.sun.dayOfYear,e.sun.hour,e.sun.lng),s=this.earth.uniforms,c=this.air.uniforms;if(s.sun.value.set(o[0],o[1],o[2]),c.sun.value.set(o[0],o[1],o[2]),s.camP.value.copy(this.camera.position),c.camP.value.copy(this.camera.position),s.haze.value.set(...e.air.haze),s.tint.value.set(...e.air.tint),c.rim.value.set(...e.air.rim),s.snow.value=e.air.snow,s.saturation.value=e.air.saturation,s.exposure.value=e.air.exposure*(1+1.05*w(900,60,r.distance)),this.rivers.update(r.distance,e.air.snow),this.ribbons.update(e,r.distance),this.route){let e=S(r.distance/1500,.06,1.4);this.route.material.dashSize=.0035*e,this.route.material.gapSize=.0022*e}this.glow.update(e,r.distance),this.renderer.render(this.scene,this.camera),this.field.draw(this.camera,this.width,this.height,this.battleMinutes,this.fieldOpacity);let l=(this.places.get(e.where.name)??``)||(e.key.chapter.places?.find(e=>e.emphasis)?.id??``),u=a?[{x:0,y:0,w:this.width,h:this.height}]:n,d=this.spots.update(this.camera,this.width,this.height,!!this.free&&!a,n),f=this.pins.update(this.camera,this.width,this.height,a||this.lesson?0:e.titles,n.concat(d)),p=this.figures.update(e,this.camera,this.width,this.height,r.distance,n.concat(f,d),a,this.lesson?2:1/0);this.labels.update(this.camera,this.width,this.height,r.distance,e.chapterIndex,l,u.concat(f,p,d),this.lesson?Math.max(1,5-p.length):1/0),this.frameInfo={calls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles},this.pace(t)}place(e){let t;if(this.free&&!this.field.battle)t=e;else{let n=this.hand,r=e.lat,i=e.lng,a=1;if(this.look.w>.001){let t=D(e.lat,e.lng),n=D(this.look.lat,this.look.lng),o=T(this.look.w),s=O(N(t,n,o));r=s.lat,i=s.lng,a=1+.75*o*S(M(t,n)*x/Math.max(300,e.distance*1.6))}let o=this.cam!==null||this.field.battle!==null;t={lat:r,lng:i,fov:e.fov,distance:e.distance*n.zoom*a,pitch:S(e.pitch+n.pitch,4,o?80:76),bearing:e.bearing+n.bearing}}return this.lastRaw=t,this.aim(this.camera,t).pose}aim(e,t){let n=this.width/this.height,r=S((1.3-n)/(1.3-.45)),i={...t,fov:t.fov+15*r,distance:t.distance*(1+.85*r*(this.field.battle?.12:1))},a=i.lat*y,o=i.lng*y,s=Math.cos(a);this.target.set(s*Math.cos(o),Math.sin(a),-s*Math.sin(o)),this.up.copy(this.target),this.north.set(0,1,0).addScaledVector(this.up,-this.up.y).normalize(),this.east.crossVectors(this.north,this.up).normalize();let c=i.bearing*y,l=i.pitch*y,u=i.distance/ef;this.head.copy(this.north).multiplyScalar(Math.cos(c)).addScaledVector(this.east,Math.sin(c)),e.position.copy(this.target).addScaledVector(this.up,u*Math.cos(l)).addScaledVector(this.head,-u*Math.sin(l)),e.up.copy(this.up),e.lookAt(this.target),e.fov=i.fov,e.aspect=n,e.near=S(u*.2,4e-5,.004);let d=this.field.battle?this.fieldInset:{left:0,bottom:0},f=(this.inset.right-d.left)/2,p=Math.max(this.height*.07*r,this.inset.bottom/2,d.bottom/2);return Math.abs(f)>.5||Math.abs(p)>.5?e.setViewOffset(this.width,this.height,f,p,this.width,this.height):e.clearViewOffset(),e.updateProjectionMatrix(),e.updateMatrixWorld(),{camera:e,pose:i}}bindHand(){let e=this.canvas,t=new Map,n=0,r=0,i={x:0,y:0},a=`none`,o={x:0,y:0},s=0,c=0,l=0,u=0,d=0,f={t:-1e9,x:0,y:0},p=()=>[...t.values()];e.addEventListener(`pointerdown`,f=>{if(t.set(f.pointerId,{x:f.clientX,y:f.clientY}),e.setPointerCapture(f.pointerId),this.hand.held=!0,n=0,t.size===1)a=this.free||f.pointerType!==`touch`?`turn`:`none`,o={x:0,y:0},s=0,c=f.timeStamp,l=0,u=f.timeStamp,d=0,this.spin=f.button===2||f.shiftKey||f.ctrlKey,this.grab=this.free&&!this.spin?this.hitAt(f.clientX,f.clientY,this.free.want):null;else{let[e,t]=p();n=Math.hypot(e.x-t.x,e.y-t.y),r=Math.atan2(t.y-e.y,t.x-e.x),i={x:(e.x+t.x)/2,y:(e.y+t.y)/2},this.grab=null,d+=10}}),e.addEventListener(`pointermove`,e=>{let u=t.get(e.pointerId);if(!u)return;let f={x:e.clientX,y:e.clientY};if(t.set(e.pointerId,f),d+=Math.abs(f.x-u.x)+Math.abs(f.y-u.y),t.size===1){if(this.free){this.dragFree(u,f);return}if(a===`none`){if(o.x+=f.x-u.x,o.y+=f.y-u.y,Math.hypot(o.x,o.y)<9)return;a=Math.abs(o.y)>Math.abs(o.x)*1.15?`film`:`turn`}if(a===`film`){let t=Math.max(1,e.timeStamp-c);c=e.timeStamp,s=C(s,(f.y-u.y)/t,.5),this.opts.swipe(f.y-u.y);return}if(l+=Math.hypot(f.x-u.x,f.y-u.y),!this.field.battle&&(l>Math.min(this.width,this.height)*.45||Math.abs(this.hand.bearing)>=69.5)){this.enterFree();let e=this.freePose();this.grab=e&&!this.spin?this.hitAt(f.x,f.y,e):null;return}this.hand.bearing=S(this.hand.bearing-(f.x-u.x)*.22,-70,70),this.hand.pitch=S(this.hand.pitch-(f.y-u.y)*.14,-24,18)}else if(t.size===2){a=`turn`;let[e,t]=p(),o=Math.hypot(e.x-t.x,e.y-t.y),s=Math.atan2(t.y-e.y,t.x-e.x),c={x:(e.x+t.x)/2,y:(e.y+t.y)/2};if(this.field.battle)n&&(this.hand.zoom=S(this.hand.zoom*(n/o),.45,2.2));else if(n){this.zoomAt(c.x,c.y,n/Math.max(1,o));let e=this.free;e&&(e.want.bearing-=((s-r)*b+540)%360-180,e.want.pitch=S(e.want.pitch-(c.y-i.y)*.25,0,this.maxPitch(e.want.distance)),Object.assign(e.now,e.want))}n=o,r=s,i=c}});let m=e=>{let r=t.size===1&&d<8&&e.timeStamp-u<450&&e.type===`pointerup`;if(t.delete(e.pointerId),n=0,!t.size&&(this.hand.held=!1,this.hand.idle=0,this.grab=null,a===`film`&&this.opts.swipeEnd(e.timeStamp-c<90?s:0),a=`none`,r&&!this.field.battle)){if(e.timeStamp-f.t<320&&Math.hypot(e.clientX-f.x,e.clientY-f.y)<30){f={t:-1e9,x:0,y:0};let t=this.hitAt(e.clientX,e.clientY);if(t){let e=O([t.x,t.y,t.z]);this.flyFree(e.lat,e.lng,(this.free?.want.distance??this.lastRaw?.distance??3e3)*.4)}}else f={t:e.timeStamp,x:e.clientX,y:e.clientY},this.opts.tap?.()}};e.addEventListener(`pointerup`,m),e.addEventListener(`pointercancel`,m),e.addEventListener(`contextmenu`,e=>{this.free&&e.preventDefault()})}dragFree(e,t){let n=this.free;if(n.rise=!1,this.grab&&!this.spin){let e=this.hitAt(t.x,t.y,n.want);if(e){this.turnPose(n.want,e,this.grab),Object.assign(n.now,n.want);return}}n.want.bearing-=(t.x-e.x)*.25,n.want.pitch=S(n.want.pitch-(t.y-e.y)*.2,0,this.maxPitch(n.want.distance)),Object.assign(n.now,n.want)}release(){this.hand.idle=9,this.look.on=!1}easeHand(e){let t=this.hand,n=1-Math.exp(-e/.16);if(this.look.w=S(this.look.w+(this.look.on?1:-1)*e/.9),this.inset.right=C(this.inset.right,this.inset.toRight,n),this.inset.bottom=C(this.inset.bottom,this.inset.toBottom,n),t.held||(t.idle+=e,t.idle<1.6))return;let r=1-Math.exp(-e/.55);t.bearing=C(t.bearing,0,r),t.pitch=C(t.pitch,0,r),t.zoom=C(t.zoom,1,r)}holdScale(e){this.held=e,e!==null&&e!==this.renderScale&&(this.renderScale=e,this.resize(),this.owed=!0)}held=null;pace(e){e<=0||e>.25||this.held!==null||(e>1/42?(this.slow++,this.fast=0):e<1/57&&(this.fast++,this.slow=Math.max(0,this.slow-1)),this.slow>24&&this.renderScale>.55?(this.renderScale=Math.max(.55,this.renderScale-.12),this.slow=0,this.resize(),this.owed=!0):this.fast>420&&this.renderScale<1&&(this.renderScale=Math.min(1,this.renderScale+.06),this.fast=0,this.resize(),this.owed=!0))}get stats(){return{scale:this.renderScale,...this.frameInfo}}dispose(){this.earth.dispose(),this.air.dispose(),this.rivers.dispose(),this.ribbons.dispose(),this.labels.dispose(),this.pins.dispose(),this.glow.dispose(),this.field.dispose(),this.figures.dispose(),this.spots.dispose(),this.setRoute(null),this.renderer.dispose()}};function zp(e){let t=e.beats.map(e=>e.camera.target);if(!t.length)return null;let n=t.map(e=>e.lng),r=t.map(e=>e.lat);return{west:Math.min(...n)-6,east:Math.max(...n)+6,south:Math.min(...r)-6,north:Math.max(...r)+6}}function Bp(e){let t=e;if(t&&typeof t.unit==`number`&&Array.isArray(t.rivers))return t;if(!t||typeof t.unit!=`number`||typeof t.data!=`string`)throw Error(`rivers: no data`);let n=atob(t.data),r=[],i=0,a=()=>{let e=0,t=1,r=0;do r=n.charCodeAt(i++),e+=(r&127)*t,t*=128;while(r&128);return e%2?-(e+1)/2:e/2};for(;i<n.length;){let e=a(),t=a(),n=Array(t);for(let e=0;e<t;e++)n[e]=a();r.push({r:e,c:n})}return{unit:t.unit,rivers:r}}var Vp=e=>`cg-fold-${e}`,Hp=(e,t=!1)=>{try{let n=localStorage.getItem(Vp(e));return n===null?t:n===`1`}catch{return t}},Up=(e,t)=>{try{localStorage.setItem(Vp(e),t?`1`:`0`)}catch{}};function Wp(e,t){let n=document.createElement(`button`);n.type=`button`,n.className=`cg-x`,n.textContent=`×`,n.setAttribute(`aria-label`,`Убрать панель «${t.label}»`),n.title=`Убрать панель`;let r=document.createElement(`button`);r.type=`button`,r.className=`cg-chip cg-chip-${t.edge}${t.chipClass?` ${t.chipClass}`:``}`,r.textContent=t.label,r.setAttribute(`aria-label`,`Вернуть панель «${t.label}»`),r.hidden=!0,e.classList.add(`cg-foldable`),e.append(n),t.host.append(r);let i=!1,a=n=>{n!==i&&(i=n,e.classList.toggle(`cg-folded-away`,n),r.hidden=!n,Up(t.key,n),t.onChange?.(n))};return n.addEventListener(`click`,e=>{e.stopPropagation(),a(!0),r.focus({preventScroll:!0})}),r.addEventListener(`click`,e=>{e.stopPropagation(),a(!1),n.focus({preventScroll:!0})}),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),Hp(t.key,!!t.startFolded)&&(i=!0,e.classList.add(`cg-folded-away`),r.hidden=!1),{get folded(){return i},set:a,chip:r}}var Gp=[[`globe`,`Глобус`],[`theatre`,`Театр войны`],[`ground`,`Земля`]],Kp=class{act;element=document.createElement(`div`);buttons=new Map;km=document.createElement(`p`);select=document.createElement(`select`);shownKm=-1;constructor(e,t,n){this.act=n,this.element.className=`cg-alt`,this.element.setAttribute(`role`,`group`),this.element.setAttribute(`aria-label`,`Высота камеры`);let r=document.createElement(`div`);r.className=`cg-alt-scale`;for(let[e,t]of Gp){let n=document.createElement(`button`);n.type=`button`,n.className=`cg-alt-step`;let i=document.createElement(`i`),a=document.createElement(`span`);a.textContent=t,n.append(i,a),n.addEventListener(`click`,()=>{this.act.level(e),this.act.touched()}),this.buttons.set(e,n),r.append(n)}this.km.className=`cg-alt-km`;let i=document.createElement(`p`);i.className=`cg-alt-tip`,i.textContent=matchMedia(`(pointer: coarse)`).matches?`облёт: пальцем вбок, щипок`:`облёт: тяните глобус · Ctrl + колесо`;let a=document.createElement(`label`);a.className=`cg-alt-follow`;let o=document.createElement(`span`);o.textContent=`Следовать`,this.select.setAttribute(`aria-label`,`Следовать за`);let s=new Option(`камера свободна`,``);this.select.append(s);let c=[...t.roster.values()].filter(e=>e.stops&&e.stops.length>1);if(c.length){let e=document.createElement(`optgroup`);e.label=`Люди`;for(let t of c)e.append(new Option(t.short,`person:${t.id}`));this.select.append(e)}let l=t.tracks.filter(e=>e.strength||e.operational);if(l.length){let e=document.createElement(`optgroup`);e.label=`Колонны`;for(let t of l)e.append(new Option(t.label,`line:${t.id}`));this.select.append(e)}this.select.addEventListener(`change`,()=>{let e=this.select.value,[t,n]=e.split(`:`);this.act.follow(e?{kind:t,id:n}:null),this.act.touched()}),a.append(o,this.select);let u=document.createElement(`a`);u.className=`cg-alt-bench`,u.href=`#ground`,u.textContent=`Поле боя 1:1 — рельеф`,u.hidden=!n.ground,u.addEventListener(`click`,e=>{e.preventDefault(),n.ground?.()}),this.element.append(r,this.km,i,a,u),e.append(this.element),Wp(this.element,{key:`alt`,label:`Камера`,host:e,edge:`right`,chipClass:`cg-chip-alt`,startFolded:!0,onChange:()=>n.touched()}),this.set(`globe`,null)}set(e,t){for(let[t,n]of this.buttons)n.setAttribute(`aria-pressed`,String(t===e));let n=t?`${t.kind}:${t.id}`:``;this.select.value!==n&&[...this.select.options].some(e=>e.value===n)&&(this.select.value=n)}height(e){let t=e>2e3?Math.round(e/100)*100:e>200?Math.round(e/10)*10:Math.round(e);t!==this.shownKm&&(this.shownKm=t,this.km.textContent=`${t.toLocaleString(`ru-RU`)} км`)}},qp=`\xA0`,Jp=` `,Yp=e=>String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g,Jp);function Xp(e,t){let n=e=>Math.abs(e).toFixed(2).replace(`.`,`,`);return`${n(e)}°${qp}${e>=0?`с.`:`ю.`}${qp}ш. ${n(t)}°${qp}${t>=0?`в.`:`з.`}${qp}д.`}var Zp=[``,`I`,`II`,`III`,`IV`,`V`,`VI`,`VII`,`VIII`,`IX`,`X`,`XI`,`XII`,`XIII`,`XIV`,`XV`,`XVI`,`XVII`,`XVIII`,`XIX`,`XX`],Qp=e=>Zp[e]??String(e),X=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r},$p=(e,t,n,r)=>{let i=e%100,a=e%10;return`${e} ${i>10&&i<20?r:a===1?t:a>=2&&a<=4?n:r}`},em=class{ix;grounds;act;element=X(`section`,`cg-contents`);constructor(e,t,n){this.ix=e,this.grounds=t,this.act=n,this.element.setAttribute(`aria-label`,`Что посмотреть`)}render(e){let t=this.ix,n=this.element,r=[...t.fields.values()];n.replaceChildren();let i=X(`header`,`cg-c-head`),a=this.grounds.filter(e=>t.fields.has(e.battleId)).map(e=>e.name);i.append(X(`h2`,``,t.pkg.title),X(`p`,`cg-c-sum`,`Фильм на глобусе — ${$p(t.chapters.length,`глава`,`главы`,`глав`)}. Поле по часам — ${$p(r.length,`сражение`,`сражения`,`сражений`)}; ${a.length?`по земле 1:1 можно пройти — ${a.join(`, `)}`:`земли 1:1 пока нет`}${r.length>a.length?`; у остальных земля 1:1 в работе`:``}.`)),n.append(i);let o=X(`nav`,`cg-c-nav`);o.setAttribute(`aria-label`,`Навигатор`);let s=(e,t)=>{let r=this.button(e,()=>{let e=t(),r=n.closest(`.cg-sheet-body`);e&&r&&(r.scrollTop=Math.max(0,e.offsetTop-r.offsetTop-8))});o.append(r)};n.append(o);let c=this.section(`Фильм`,`Главы по порядку: нажмите — фильм перенесёт туда.`);s(`Главы`,()=>c);let l=X(`ol`,`cg-c-list`);if(t.chapters.forEach((t,n)=>{let r=X(`li`),i=X(`button`,`cg-c-row${n===e.chapter&&!e.battle?` cg-c-here`:``}`);i.type=`button`;let a=X(`span`,`cg-c-t`);a.append(X(`b`,``,t.title),X(`small`,``,`${t.dateDisplay} · ${t.subtitle}`)),i.append(X(`span`,`cg-c-n`,Qp(t.order)),a),n===e.chapter&&!e.battle&&(i.append(X(`span`,`cg-c-now`,`сейчас`)),i.setAttribute(`aria-current`,`true`)),i.addEventListener(`click`,()=>this.act.chapter(n)),r.append(i),l.append(r)}),c.append(l),r.length){let n=this.section(`Поле боя`,`План по часам — части там, где их ставят источники; земля 1:1 — измеренный рельеф, по которому можно пройти.`),i=X(`ul`,`cg-c-list`);for(let n of[...r].sort((e,t)=>e.date.start.localeCompare(t.date.start))){let r=X(`li`,`cg-c-battle${n.id===e.battle?` cg-c-here`:``}`),a=X(`span`,`cg-c-t`),o=t.chapters.find(e=>e.id===n.chapterId);a.append(X(`b`,``,n.name),X(`small`,``,`${_(n.date.start,n.date.end,` г.`,t.dual)}${o?` · глава «${o.title}»`:``}`));let s=X(`span`,`cg-c-acts`),c=this.grounds.some(e=>e.battleId===n.id);c&&s.append(this.button(`Земля 1:1`,()=>this.act.ground(n.id),`cg-c-go`)),s.append(this.button(`План по часам`,()=>this.act.plan(n.id))),c||s.append(X(`span`,`cg-c-wip`,`земля 1:1 — в работе`)),r.append(a,s),i.append(r)}n.append(i),s(`Сражения`,()=>n)}let u=[...t.people.values()],d=u.filter(e=>(e.stops?.length??0)>1);if(d.length){let t=this.section(`Люди`,`Следовать: камера ведёт человека по дням фильма — только по записям о том, где он был. Линия времени работает как всегда.`),n=X(`ul`,`cg-c-list`);for(let t of d){let r=X(`li`,`cg-c-battle${e.following===t.id?` cg-c-here`:``}`),i=X(`span`,`cg-c-t`);i.append(X(`b`,``,t.short),X(`small`,``,`${t.rank?`${t.rank} · `:``}записей о пути: ${t.stops.length}`));let a=X(`span`,`cg-c-acts`);a.append(this.button(e.following===t.id?`Следую`:`Следовать`,()=>this.act.follow(t.id),`cg-c-go`),this.button(`Кто это`,()=>this.act.person(t.id))),r.append(i,a),n.append(r)}t.append(n);let r=u.filter(e=>!d.includes(e));if(r.length){let e=X(`p`,`cg-c-chips`);for(let t of r)e.append(this.button(t.short,()=>this.act.person(t.id)));t.append(X(`p`,`cg-c-note`,`Ещё в пакете (страница в библиотеке):`),e)}s(`Люди`,()=>t)}let f=t.places.filter(e=>e.kind!==`river`&&e.kind!==`region`);if(f.length){let e=this.section(`Места`,`Нажмите — камера перелетит туда («Облёт»); время остаётся тем же.`),t=X(`p`,`cg-c-chips`);for(let e of f)t.append(this.button(e.name,()=>this.act.place(e.coord.lat,e.coord.lng),e.emphasis?`cg-c-go`:``));e.append(t),s(`Места`,()=>e)}let p=this.section(`Уроки`,`Урок за три минуты: вид с земли, другой взгляд в тот же час, оригинал, вывод учеников.`);s(`Уроки`,()=>p);let m=()=>{let e=t.pkg.lessons??[];if(!e.length){p.remove();return}let n=X(`ul`,`cg-c-list`);for(let t of e){let e=X(`li`,`cg-c-battle`),r=X(`span`,`cg-c-t`);r.append(X(`b`,``,t.title),X(`small`,``,t.kind===`ground`?`на земле 1:1${t.minute?`, с ${t.minute}`:``} — чьими глазами смотреть:`:`по документам и на глобусе`));let i=X(`span`,`cg-c-acts`);if(t.kind===`ground`&&t.battleId&&this.grounds.some(e=>e.battleId===t.battleId))for(let e of t.perspectives??[])i.append(this.button(e.label,()=>this.act.ground(t.battleId,e.id,t.minute)));else i.append(this.button(`Открыть урок`,()=>this.act.lessons()));e.append(r,i),n.append(e)}p.append(n)};if(t.has(`lessons`))m();else{let e=X(`p`,`cg-c-wait`,`Загружается…`);p.append(e),t.need(`lessons`).then(()=>{e.remove(),m()},()=>{e.textContent=`Уроки не загрузились: проверьте соединение и откройте лист снова.`})}let h=this.section(`Как смотреть`);s(`Как смотреть`,()=>h);let g=matchMedia(`(pointer: coarse)`).matches;h.append(this.keys(`На глобусе`,[[`Осмотреться`,g?`проведите пальцем вбок; отпустите — камера вернётся к фильму`:`тяните глобус; отпустите — камера вернётся к фильму`],[`Ближе, дальше`,g?`щипок двумя пальцами`:`Ctrl + колесо или щипок на трекпаде`],[`По фильму`,g?`проведите пальцем вверх или вниз; линия времени внизу`:`колесо или линия времени внизу; пробел — пуск и пауза`],[`Камера`,`справа: глобус, театр войны или земля; следовать за полководцем или колонной`]]),this.keys(`На земле 1:1`,[[`Осмотреться`,g?`ведите пальцем по картине`:`тяните мышью по картине`],[`Ближе, дальше`,g?`щипок; двумя пальцами сверху — сдвинуть поле`:`колесо; правой кнопкой или с Shift — сдвинуть поле`],[`Встать здесь`,`${g?`двойное касание`:`двойной щелчок`} по земле — встать в эту точку на высоте глаз; кнопка «Встать на землю» внизу; «Подняться» — обратно вверх`],...g?[]:[[`Идти`,`W A S D или стрелки; Q и E — повернуться; Shift — бегом`]],[`Время`,`${g?``:`пробел — пуск и пауза; `}×¼ … ×60 — скорость часов боя; ‹ › — фазы боя${g?``:` (PageUp, PageDown)`}`],[`Экран`,`${g?``:`Esc — закрыть лист; `}«Только поле» — убрать всё, кроме земли${g?``:`; H — проектор: крупно, для класса`}`]]))}section(e,t){let n=X(`section`,`cg-c-sect`);return n.append(X(`h3`,``,e)),t&&n.append(X(`p`,`cg-c-note`,t)),this.element.append(n),n}button(e,t,n=``){let r=X(`button`,`cg-c-btn${n?` ${n}`:``}`,e);return r.type=`button`,r.addEventListener(`click`,t),r}keys(e,t){let n=X(`div`,`cg-c-keys`);n.append(X(`h4`,``,e));let r=X(`dl`);for(let[e,n]of t)r.append(X(`dt`,``,e),X(`dd`,``,n));return n.append(r),n}},tm=`.cg-g-inspect, .cg-person-card:not(.cg-sheet .cg-person-card)`,nm=`.cg-x:not(.cg-outside-x), .cg-g-x, .cg-pc-x, [data-close]`,rm=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r},im=class{root;path;tabs;frame=rm(`section`,`cg-sheet cg-panel`);body=rm(`div`,`cg-sheet-body`);name=rm(`p`,`cg-sheet-name`);x=rm(`button`,`cg-sheet-x`,`×`);grip=rm(`div`,`cg-sheet-grip`);sheets=new Map;cur=null;moreList=rm(`nav`,`cg-more`);extras=()=>[];quiet=!1;narrow=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`);onLayout=()=>{};constructor(e,t,n){this.root=e,this.path=t,this.tabs=n,this.frame.id=`cg-sheet`,this.frame.setAttribute(`role`,`region`),this.frame.classList.add(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`true`),this.x.type=`button`,this.x.setAttribute(`aria-label`,`Закрыть лист (Esc)`),this.x.title=`Закрыть (Esc)`,this.x.addEventListener(`click`,()=>this.close()),this.grip.setAttribute(`aria-hidden`,`true`),this.grip.append(rm(`i`));let r=rm(`header`,`cg-sheet-head`);r.append(this.name,this.x),this.frame.append(this.grip,r,this.body),e.append(this.frame),this.tabs.setAttribute(`role`,`group`),this.tabs.setAttribute(`aria-label`,`Вкладки`),this.pull(),this.moreList.setAttribute(`aria-label`,`Ещё`),this.add({id:`more`,label:`Ещё`,order:95,panel:this.moreList,hint:`Остальные вкладки и переключатели`,shown:()=>this.narrow.matches&&this.moreItems().length>0,open:()=>this.drawMore()}),addEventListener(`keydown`,e=>{if(e.key!==`Escape`||e.metaKey||e.ctrlKey||e.altKey)return;let t=this.outsideShown();(t.length||this.cur)&&(e.preventDefault(),e.stopImmediatePropagation(),t.length?this.closeOutside(t[t.length-1]):this.close())},!0),new MutationObserver(e=>{for(let t of e){let e=t.target;if(t.type===`attributes`?e.matches?.(tm):!e.closest?.(`.cg-g-marks`)&&(e.closest?.(tm)||[...t.addedNodes,...t.removedNodes].some(e=>e instanceof Element&&(e.matches(tm)||!!e.querySelector(tm))))){this.outsideChanged();return}}}).observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:[`hidden`,`class`]}),addEventListener(`resize`,()=>this.layout()),this.narrow.addEventListener?.(`change`,()=>{this.refresh(),this.layout()})}get current(){return this.cur}get rect(){return this.cur?this.frame.getBoundingClientRect():null}get size(){let e=this.cur?this.frame:this.outsideShown()[0];return e?{w:e.offsetWidth,h:e.offsetHeight,side:!this.narrow.matches}:null}button(e){return this.sheets.get(e)?.tab??null}add(e){this.remove(e.id);let t=rm(`button`,`cg-dt${e.transient?` cg-dt-transient`:``}`);t.type=`button`,t.dataset.sheet=e.id,t.dataset.order=String(e.order??100),t.append(rm(`span`,`cg-dt-l`,e.label),rm(`span`,`cg-dt-s`,e.short??e.label)),e.hint&&(t.title=e.hint),t.setAttribute(`aria-controls`,`cg-sheet`),t.setAttribute(`aria-expanded`,`false`),t.addEventListener(`click`,()=>{this.cur===e.id?this.close():this.open(e.id)});let n=[...this.tabs.children].find(t=>Number(t.dataset.order??100)>(e.order??100));this.tabs.insertBefore(t,n??null),this.sheets.set(e.id,{s:e,tab:t}),this.refresh()}remove(e){let t=this.sheets.get(e);if(!t)return;this.cur===e&&this.close(),t.tab?.remove();let n=typeof t.s.panel==`function`?null:t.s.panel;n&&![...this.sheets.values()].some(e=>e!==t&&e.s.panel===n)&&n.remove(),this.sheets.delete(e)}open(e){let t=this.sheets.get(e);if(!t)return;if(this.cur===e){this.calm(()=>t.s.open?.());return}let n=this.panelOf(t.s);if(!n)return;let r=this.cur?this.sheets.get(this.cur):null;for(let e of this.outsideShown())this.closeOutside(e);this.calm(()=>{r&&this.panelOf(r.s)!==n&&r.s.close?.(),this.cur=e,this.show(n,t.s),t.s.open?.()}),this.after(),this.frame.contains(document.activeElement)||this.x.focus({preventScroll:!0})}close(){let e=this.cur;if(!e)return;let t=this.sheets.get(e),n=this.frame.contains(document.activeElement);this.cur=null,this.calm(()=>t?.s.close?.()),this.hide(),this.after(),n&&t?.tab&&!t.tab.hidden&&t.tab.focus({preventScroll:!0})}toggle(e){this.cur===e?this.close():this.open(e)}renew(e){let t=this.sheets.get(e),n=t?this.panelOf(t.s):null;t&&n&&this.cur===e&&(this.show(n,t.s),this.after())}mark(e){if(this.quiet)return;if(e===null){(this.cur?this.sheets.get(this.cur):null)?.s.room&&(this.cur=null,this.hide(),this.after());return}if(this.cur===e)return;let t=this.sheets.get(e),n=t?this.panelOf(t.s):null;if(!t||!n)return;let r=this.cur?this.sheets.get(this.cur):null;this.calm(()=>{r&&this.panelOf(r.s)!==n&&r.s.close?.()}),this.cur=e,this.show(n,t.s),this.after()}refresh(){for(let[e,{s:t,tab:n}]of this.sheets){if(e===`more`)continue;let r=t.transient?this.cur===e:t.shown?.()??!0;n&&(n.hidden=!r,n.dataset.more=t.more?.()?`1`:``),!r&&this.cur===e&&!t.transient&&this.close()}let e=this.sheets.get(`more`);if(e?.tab){let t=e.s.shown?.()??!1;e.tab.hidden=!t,!t&&this.cur===`more`&&this.close()}this.cur===`more`&&this.drawMore(),this.sync()}moreItems(){let e=[];for(let[t,{s:n}]of this.sheets)t!==`more`&&!n.transient&&(n.shown?.()??!0)&&n.more?.()&&e.push({label:n.label,run:()=>this.open(t),on:this.cur===t});for(let t of this.extras())e.push({label:t.label,run:()=>{this.close(),t.run()},on:!!t.pressed,...t.href?{href:t.href}:{}});return e}drawMore(){this.moreList.replaceChildren();for(let e of this.moreItems()){let t=e.href?rm(`a`,`cg-more-it`,e.label):rm(`button`,`cg-more-it`,e.label);t instanceof HTMLAnchorElement?t.href=e.href:(t.type=`button`,t.addEventListener(`click`,()=>e.run())),e.on&&t.setAttribute(`aria-pressed`,`true`),this.moreList.append(t)}}setPath(e,t){this.path.replaceChildren(),t&&(t.classList.add(`cg-keep`),this.path.append(t));let n=null;for(let t of e)if(t.pressed!==void 0){n||(n=rm(`span`,`cg-crumb-switch cg-keep`),n.setAttribute(`role`,`group`),n.setAttribute(`aria-label`,`Вид поля`),this.path.childElementCount&&this.path.append(rm(`i`,`cg-crumb-sep`,`›`)),this.path.append(n));let e=rm(`button`,`cg-crumb${t.wip?` cg-crumb-wip`:``}`,t.label);e.type=`button`,e.setAttribute(`aria-pressed`,String(t.pressed)),t.wip?(e.disabled=!0,e.title=t.wip,e.append(rm(`small`,``,` — в работе`))):t.go&&!t.pressed&&e.addEventListener(`click`,()=>t.go()),n.append(e)}else if(n=null,this.path.childElementCount&&this.path.append(rm(`i`,`cg-crumb-sep${t.keep?` cg-keep`:``}`,`›`)),t.go){let e=rm(`button`,`cg-crumb${t.keep?` cg-keep`:``}`,t.label);e.type=`button`,e.title=`Назад: ${t.label}`,e.addEventListener(`click`,()=>t.go()),this.path.append(e)}else this.path.append(rm(`span`,`cg-crumb cg-crumb-here${t.keep?` cg-keep`:``}`,t.label));this.path.hidden=!this.path.childElementCount}panelOf(e){return(typeof e.panel==`function`?e.panel():e.panel)??null}calm(e){let t=this.quiet;this.quiet=!0;try{e()}finally{this.quiet=t}}show(e,t){e.parentElement!==this.body&&this.body.append(e);for(let t of this.body.children)t.classList.toggle(`cg-sheet-on`,t===e);this.frame.classList.toggle(`cg-sheet-room`,!!t.room),this.frame.classList.remove(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`false`),this.frame.setAttribute(`aria-label`,t.label),this.name.textContent=t.label,t.room||(this.body.scrollTop=0)}hide(){this.frame.classList.add(`cg-sheet-shut`),this.frame.setAttribute(`aria-hidden`,`true`),this.frame.style.removeProperty(`transform`)}after(){this.refresh(),this.layout()}sync(){let e=!!this.cur&&this.cur!==`more`&&!!this.sheets.get(this.cur)?.s.more?.();for(let[t,{tab:n}]of this.sheets){if(!n)continue;let r=this.cur===t||t===`more`&&e&&this.narrow.matches;n.setAttribute(`aria-expanded`,String(this.cur===t)),n.classList.toggle(`cg-dt-on`,r)}}layout(){let e=this.root,t=this.cur?this.frame:this.outsideShown()[0],n=this.narrow.matches;e.classList.toggle(`cg-open-panel`,!!t&&!n),e.classList.toggle(`cg-open-sheet`,!!t&&n),t?(e.style.setProperty(`--panel`,n?`0px`:`${t.offsetWidth}px`),e.style.setProperty(`--sheet-h`,n?`${t.offsetHeight}px`:`0px`),this.onLayout()):(e.style.removeProperty(`--panel`),e.style.removeProperty(`--sheet-h`),this.onLayout())}outsideShown(){return[...this.root.querySelectorAll(tm)].filter(e=>!e.hidden&&!e.closest(`[hidden]`)&&getComputedStyle(e).display!==`none`)}outsideChanged(){let e=this.outsideShown();for(let t of e){if(t.querySelector(`.cg-sheet-x, ${nm}`))continue;let e=rm(`button`,`cg-sheet-x cg-outside-x`,`×`);e.type=`button`,e.setAttribute(`aria-label`,`Закрыть (Esc)`),e.title=`Закрыть (Esc)`,e.addEventListener(`click`,()=>this.closeOutside(t)),t.prepend(e)}e.length&&this.cur&&this.close(),this.layout()}closeOutside(e){let t=e.querySelector(nm);t&&t.click(),this.outsideShown().includes(e)&&(e.hidden=!0),e.dispatchEvent(new CustomEvent(`cg-close`,{bubbles:!0})),this.layout()}pull(){let e=null,t=0;this.grip.addEventListener(`pointerdown`,n=>{this.narrow.matches&&this.cur&&(e={y:n.clientY,t:n.timeStamp,id:n.pointerId},t=0,this.grip.setPointerCapture(n.pointerId),this.frame.classList.add(`cg-sheet-drag`))}),this.grip.addEventListener(`pointermove`,n=>{e&&n.pointerId===e.id&&(t=Math.max(0,n.clientY-e.y),this.frame.style.transform=`translateY(${t}px)`)});let n=n=>{if(!e||n.pointerId!==e.id)return;let r=t/Math.max(1,n.timeStamp-e.t)>.6,i=this.frame.getBoundingClientRect().height;e=null,this.frame.classList.remove(`cg-sheet-drag`),t>i*.25||r&&t>24?this.close():this.frame.style.removeProperty(`transform`)};this.grip.addEventListener(`pointerup`,n),this.grip.addEventListener(`pointercancel`,n)}},am=(e,t,n,r)=>{let i=e%10,a=e%100;return i===1&&a!==11?t:i>=2&&i<=4&&(a<12||a>14)?n:r},om=class{host;ix;grounds;element=document.createElement(`aside`);kick=document.createElement(`p`);go=document.createElement(`button`);label=document.createElement(`span`);how=document.createElement(`p`);mode=``;battle=``;top=-1;constructor(e,t,n,r){this.host=e,this.ix=t,this.grounds=n;let i=this.element;i.className=`cg-entry`,i.setAttribute(`aria-label`,`Фильм`),this.kick.className=`cg-entry-kick`,this.go.type=`button`,this.go.className=`cg-entry-go`;let a=document.createElement(`i`);a.setAttribute(`aria-hidden`,`true`),this.go.append(a,this.label),this.how.className=`cg-entry-how`,this.go.addEventListener(`click`,()=>{this.mode===`watch`?r.watch():this.mode===`ground`&&r.ground(this.battle)}),i.append(this.kick,this.go,this.how),i.hidden=!0,e.append(i),addEventListener(`resize`,()=>{this.top=-1})}update(e,t){let n=this.ix,r=n.chapters[e.chapterIndex],i=n.beats[1]?.t??.05,a=[...n.fields.values()].find(e=>e.chapterId===r.id&&this.grounds.has(e.id)),o=!t&&(e.t<i||e.t>=.999)?`watch`:a?`ground`:``;if(o!==this.mode||a&&a.id!==this.battle){if(this.mode=o,this.battle=a?.id??``,o===`watch`){let t=n.chapters.length,r=Math.max(1,Math.round(n.seconds/60));this.kick.textContent=`Фильм · ${t} ${am(t,`глава`,`главы`,`глав`)} · ${r} мин`,this.label.textContent=e.t>=.999?`Смотреть фильм сначала`:`Смотреть фильм`,this.how.textContent=`Пробел — пауза, колесо — от сцены к сцене`,this.go.title=`Главы войны одна за другой: карта, люди, слова очевидцев`}else if(o===`ground`&&a){let e=a.phases;this.kick.textContent=`${a.name} · ${e} ${am(e,`фаза`,`фазы`,`фаз`)} по источникам`,this.label.textContent=`На землю 1:1 — фильм боя`,this.how.textContent=`Общий план, глазами частей, за колонной, со ставки`,this.go.title=`Рельеф поля в натуральную величину; бой идёт по часам источников`}this.element.hidden=!o,this.top=-1}o&&this.top<0&&this.place()}place(){let e=this.host.querySelector(`.cg-title`);if(!e)return;let t=e.getBoundingClientRect(),n=this.host.getBoundingClientRect();t.height&&(this.top=Math.round(t.bottom-n.top),this.element.style.top=`calc(${this.top}px + 1.6rem)`)}},sm=e=>{let t=(e%1440+1440)%1440;return`${String(Math.floor(t/60)).padStart(2,`0`)}:${String(Math.round(t%60)).padStart(2,`0`)}`},cm=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r},lm=class{dual;act;element=cm(`section`,`cg-fb`);strip=cm(`section`,`cg-ts`);slot=cm(`div`,`cg-ts-slot`);seconds=cm(`small`,`cg-ts-sec`);title=cm(`h2`);date=cm(`p`);phase=cm(`p`,`cg-fb-phase`);list=cm(`ol`,`cg-fb-list`);play=cm(`button`,`cg-play cg-ts-play`);time=cm(`button`,`cg-ts-time`);day=cm(`span`,`cg-ts-day`);hhmm=cm(`b`);range=cm(`input`,`cg-fb-range`);ticks=cm(`div`,`cg-fb-ticks`);battle=null;stamps=[];timer=0;live=null;value=0;constructor(e,t,n,r){this.dual=t,this.act=r;let i=this.strip;i.hidden=!0,i.setAttribute(`role`,`group`),i.setAttribute(`aria-label`,`Время сражения`),this.play.type=`button`,this.play.setAttribute(`aria-label`,`Пустить часы сражения (пробел)`),this.play.title=`Пуск и пауза (пробел)`,this.play.append(cm(`i`)),this.play.addEventListener(`click`,()=>{this.toggle(),this.act.touched()});let a=e=>{let t=cm(`button`,`cg-ts-step`,e>0?`›`:`‹`);return t.type=`button`,t.setAttribute(`aria-label`,e>0?`Следующая фаза (PageDown)`:`Предыдущая фаза (PageUp)`),t.title=t.getAttribute(`aria-label`),t.addEventListener(`click`,()=>{this.step(e),this.act.touched()}),t};this.time.type=`button`,this.time.title=`Ход сражения: все фазы по часам`,this.time.append(this.day,this.hhmm,this.seconds),this.time.addEventListener(`click`,()=>{this.act.phases?.(),this.act.touched()}),this.range.type=`range`,this.range.step=`5`,this.range.setAttribute(`aria-label`,`Час сражения`),this.range.addEventListener(`input`,()=>{this.stop(),this.setMinutes(Number(this.range.value)),this.act.touched()});let o=cm(`div`,`cg-fb-track cg-ts-track`);o.append(this.range,this.ticks),this.ticks.className=`cg-fb-ticks`,i.append(this.play,a(-1),this.time,a(1),o,this.slot),e.append(i);let s=this.element;s.hidden=!0,s.setAttribute(`aria-label`,`Часы сражения`);let c=cm(`header`);c.append(cm(`p`,`cg-fb-kick`,`Поле боя · схема по описаниям источников`),this.title,this.date);let l=cm(`div`,`cg-fb-key`);for(let e of n){let t=cm(`span`),n=cm(`i`);n.style.background=e.colour,t.append(n,e.name),l.append(t)}let u=(e,t,n=!1)=>{let r=cm(`span`);r.innerHTML=`<svg viewBox="0 0 22 13" aria-hidden="true"><rect x=".5" y=".5" width="21" height="12" fill="none" stroke="currentColor"/>${e?`<path d="${e}" stroke="currentColor" fill="none"/>`:``}${n?`<circle cx="11" cy="6.5" r="2.4" fill="currentColor"/>`:``}</svg>`,r.append(t),l.append(r)};u(`M.5 .5L21.5 12.5M21.5 .5L.5 12.5`,`пехота`),u(`M.5 12.5L21.5 .5`,`конница`),u(``,`артиллерия`,!0);let d=cm(`p`,`cg-fb-note`,`Схема по описаниям источников, а не съёмка местности: места частей и укреплений приблизительны. Пунктир — путь части, стрелка — её следующее движение.`),f=cm(`button`,`cg-link`,`Части, ставки, потери`);f.type=`button`,f.addEventListener(`click`,()=>{this.battle&&this.act.details(this.battle.id)});let p=cm(`div`,`cg-fb-links`);p.append(f);let m=cm(`h3`,`cg-fb-h`,`Ход сражения по часам`);s.append(c,this.phase,m,this.list,l,d,p)}get active(){return!this.strip.hidden}get phaseMinutes(){return this.stamps.map(e=>e.m)}phaseAt(e){let t=null;for(let n of this.stamps)n.m<=e&&(t=n);return t}toggle(){this.live?this.live.toggle():this.timer?this.stop():this.start()}setLive(e){this.stop(),this.live=e,this.seconds.textContent=``,this.strip.classList.toggle(`cg-ts-live`,!!e)}showPlaying(e){this.play.classList.toggle(`cg-playing`,e),this.play.setAttribute(`aria-label`,e?`Пауза (пробел)`:`Пустить часы сражения (пробел)`)}reveal(){let e=this.list.querySelector(`.cg-fb-now`),t=this.element.closest(`.cg-sheet-body`);e&&t&&(t.scrollTop=Math.max(0,e.offsetTop-t.offsetTop-t.clientHeight/2+e.offsetHeight/2))}step(e){let t=this.value,n=this.phaseMinutes,r=e>0?n.find(e=>e>t):[...n].reverse().find(e=>e<t);r!==void 0&&(this.stop(),this.setMinutes(r))}show(e,t){this.battle=e;let n=l(e.date.start),r=(e,t)=>(t?l(t)-n:0)*1440+Number(e.slice(0,2))*60+Number(e.slice(3,5)),i=[...e.phases.map(e=>r(e.time,e.date)),...e.units.flatMap(e=>e.positions.map(e=>r(e.time,e.date)))],a=Math.min(...i),o=Math.max(...i);this.range.min=String(a),this.range.max=String(o),this.stamps=e.phases.map(e=>({m:r(e.time,e.date),label:e.timeLabel??e.time,title:e.title,text:e.text,day:Math.floor(r(e.time,e.date)/1440)})).sort((e,t)=>e.m-t.m),this.title.textContent=e.name,this.date.textContent=_(e.date.start,e.date.end,` г.`,this.dual),this.ticks.replaceChildren(),this.list.replaceChildren();let s=new Set(this.stamps.map(e=>e.day)),c=null;for(let e of this.stamps){let t=cm(`button`,`cg-fb-tick`);t.type=`button`,t.style.left=`${((e.m-a)/Math.max(1,o-a)*100).toFixed(2)}%`,t.title=`${e.label} — ${e.title}`,t.setAttribute(`aria-label`,t.title),t.addEventListener(`click`,()=>{this.stop(),this.setMinutes(e.m),this.act.touched()}),this.ticks.append(t),s.size>1&&e.day!==c&&(c=e.day,this.list.append(cm(`li`,`cg-fb-day`,_(u(n+e.day),void 0,` г.`,this.dual))));let r=cm(`li`),i=cm(`button`,`cg-fb-stop`);i.type=`button`,i.append(cm(`span`,`cg-fb-at`,e.label),cm(`span`,`cg-fb-what`,e.title)),i.addEventListener(`click`,()=>{this.stop(),this.setMinutes(e.m),this.act.touched()}),r.append(i),this.list.append(r)}this.element.hidden=!1,this.strip.hidden=!1;let d=t??this.stamps.find(e=>e.m>=0)?.m??this.stamps[0]?.m??a;return this.setMinutes(d),d}hide(){this.stop(),this.element.hidden=!0,this.strip.hidden=!0,this.battle=null}setMinutes(e){let t=Number(this.range.min),n=Number(this.range.max);this.value=Math.min(n,Math.max(t,e)),this.range.value=String(this.value);let r=this.battle,i=r?u(l(r.date.start)+Math.floor(this.value/1440)):null,a=!!(i&&r&&i!==r.date.start);this.day.textContent=a?_(i,void 0,``,this.dual):``,this.day.hidden=!a,this.hhmm.textContent=sm(this.value);let o=null;for(let e of this.stamps)e.m<=this.value&&(o=e);if(this.phase.replaceChildren(),o){let e=cm(`b`,``,`${o.label} · ${o.title}. `);this.phase.append(e,document.createTextNode(o.text))}this.time.setAttribute(`aria-label`,`${a?`${this.day.textContent}, `:``}${sm(this.value)}${o?` — ${o.title}`:``}. Все фазы по часам`);for(let[e,t]of[...this.ticks.children].entries())t.classList.toggle(`cg-fb-tick-on`,this.stamps[e]===o);let s=0;for(let e of this.list.children){if(e.classList.contains(`cg-fb-day`))continue;let t=this.stamps[s++]===o;e.classList.toggle(`cg-fb-now`,t),t?e.setAttribute(`aria-current`,`step`):e.removeAttribute(`aria-current`)}this.act.minutes(this.value)}start(){this.play.classList.add(`cg-playing`),Number(this.range.value)>=Number(this.range.max)&&this.setMinutes(Number(this.range.min)),this.timer=window.setInterval(()=>{let e=this.value+5;e>Number(this.range.max)?this.stop():this.setMinutes(e)},180)}stop(){this.timer&&=(clearInterval(this.timer),0),this.live||this.play.classList.remove(`cg-playing`)}},um=`#2a241c`,dm=`#d8b08c`,fm=`#1b1a18`,pm=`#a9b0b6`,mm=`#c29a3e`,hm=`#7a4b2a`,gm=`#3a2a1e`,_m={gold:`#c9a23f`,silver:`#c9cdd2`},Z=(e=1.1)=>`stroke="${um}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round"`,vm=0;function ym(){let e=`cgu${++vm}`,t=[],n=!1,r=0;return{fill(i,a,o=!1){let s=i??a;if(s===`unknown`)return n=!0,`url(#${e}h)`;let c=s.split(`/`);if(c.length===2){let n=`${e}g${r++}`;return t.push(`<linearGradient id="${n}" x1="0" y1="0" x2="${+!!o}" y2="${+!o}"><stop offset=".5" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/></linearGradient>`),`url(#${n})`}return s},defs(){return n&&t.push(`<pattern id="${e}h" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.4" height="3.4" fill="#d9d1c1"/><line x1="0" y1="0" x2="0" y2="3.4" stroke="${um}" stroke-width=".9" opacity=".62"/></pattern>`),t.length?`<defs>${t.join(``)}</defs>`:``}}}function bm(e,t){let n=ym(),r=n.fill(e.coat,`unknown`),i=n.fill(e.facing,`unknown`),a=n.fill(e.collar,e.facing),o=n.fill(e.cuffs,e.facing),s=n.fill(e.lapels,e.facing),c=_m[e.metal],l=n.fill(e.belts,`#efeae0`),u=n.fill(e.trousers,`unknown`),d=n.fill(e.piping,e.facing),f=e.epaulettesColour?n.fill(e.epaulettesColour,c,!0):c,p={...e,plume:e.plume?n.fill(e.plume,e.plume):void 0,headgearColour:e.headgearColour?n.fill(e.headgearColour,fm):void 0,facing:i,pelisse:e.pelisse?n.fill(e.pelisse,e.pelisse):void 0,frogging:e.frogging&&e.frogging!==`unknown`?e.frogging:void 0},m=e.body===`kaftan`,h=e.body===`dolman`||e.body===`kolet`,g=m?300:h?214:226,_=[];if(_.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 400" role="img" aria-label="${wm(t)}">`),_.push(`<ellipse cx="100" cy="389" rx="58" ry="7" fill="${um}" opacity=".14"/>`),e.weapon===`lance`&&(_.push(`<line x1="152" y1="8" x2="152" y2="386" ${Z(3.2)} stroke="${hm}"/><path d="M152 4 l-4 14 h8 z" fill="${pm}" ${Z(.8)}/>`),_.push(`<path d="M152 22 l-30 7 l30 7 z" fill="${p.plume??i}" ${Z(.8)}/><path d="M152 29 l-30 0 l30 7 z" fill="#efeae0" opacity=".85"/>`)),e.weapon===`musket`||e.weapon===`rifle`){let t=e.weapon===`musket`?26:60;_.push(`<path d="M150 ${t+34} L150 330" ${Z(3.4)} stroke="${pm}"/>`),e.weapon===`musket`&&_.push(`<line x1="150" y1="${t}" x2="150" y2="${t+36}" ${Z(1.4)} stroke="${pm}"/>`),_.push(`<path d="M146 170 L154 170 L157 318 Q150 336 143 318 Z" fill="${hm}" ${Z(.9)}/>`)}let v=`M78 ${g-16} L96 ${g-16} L97 352 L80 352 Z`,y=`M104 ${g-16} L122 ${g-16} L120 352 L103 352 Z`;_.push(`<path d="${v}" fill="${u}" ${Z()}/><path d="${y}" fill="${u}" ${Z()}/>`);let b=e.body===`dolman`||e.body===`kolet`||e.body===`kaftan`||e.headgear===`helmet-crest`?300:330;if(_.push(`<path d="M79 ${b} L97 ${b} L98 380 L74 382 Q72 372 79 368 Z" fill="${fm}" ${Z(.9)}/>`),_.push(`<path d="M103 ${b} L121 ${b} L126 368 Q129 372 127 382 L103 380 Z" fill="${fm}" ${Z(.9)}/>`),!h&&!m&&(_.push(`<path d="M70 196 L66 ${g+18} L80 ${g+22} L84 206 Z" fill="${r}" ${Z()}/><path d="M68 210 L66 ${g+18} L74 ${g+20} Z" fill="${d}" opacity=".95"/>`),_.push(`<path d="M130 196 L134 ${g+18} L120 ${g+22} L116 206 Z" fill="${r}" ${Z()}/><path d="M132 210 L134 ${g+18} L126 ${g+20} Z" fill="${d}" opacity=".95"/>`)),_.push(`<path d="M74 122 Q100 112 126 122 L132 ${g-18} Q100 ${g-4} 68 ${g-18} Z" fill="${r}" ${Z()}/>`),m&&_.push(`<path d="M68 ${g-18} L64 ${g} Q100 ${g+10} 136 ${g} L132 ${g-18}" fill="${r}" ${Z()}/><line x1="100" y1="124" x2="100" y2="${g+6}" ${Z(.8)}/>`),_.push(`<path d="M74 124 L58 140 L54 226 L68 228 L76 152 Z" fill="${r}" ${Z()}/><path d="M126 124 L142 140 L146 226 L132 228 L124 152 Z" fill="${r}" ${Z()}/>`),_.push(`<path d="M54 214 L68 216 L68 229 L54 227 Z" fill="${o}" ${Z(.9)}/><path d="M132 216 L146 214 L146 227 L132 229 Z" fill="${o}" ${Z(.9)}/>`),_.push(`<circle cx="61" cy="236" r="7" fill="${dm}" ${Z(.8)}/><circle cx="139" cy="236" r="7" fill="${dm}" ${Z(.8)}/>`),e.body===`lapelled-coat`){_.push(`<path d="M86 124 L99 124 L99 186 L88 182 Z" fill="${s}" ${Z(.9)}/><path d="M101 124 L114 124 L112 182 L101 186 Z" fill="${s}" ${Z(.9)}/>`);for(let e=0;e<6;e++)_.push(`<circle cx="91" cy="${131+e*9}" r="1.6" fill="${c}"/><circle cx="109" cy="${131+e*9}" r="1.6" fill="${c}"/>`)}else if(e.body===`dolman`){let e=p.frogging??c;for(let t=0;t<9;t++)_.push(`<line x1="84" y1="${132+t*8}" x2="116" y2="${132+t*8}" stroke="${e}" stroke-width="1.8"/><circle cx="100" cy="${132+t*8}" r="1.8" fill="${c}"/>`)}else if(!m){for(let e=0;e<7;e++)_.push(`<circle cx="100" cy="${130+e*10}" r="1.7" fill="${c}"/>`);_.push(`<line x1="100" y1="124" x2="100" y2="${g-8}" stroke="${d}" stroke-width="1" opacity=".8"/>`)}if(e.armour){let t=e.armour===`cuirass-brass`?mm:e.armour===`cuirass-black`?`#2b2b2b`:pm;_.push(`<path d="M76 126 Q100 118 124 126 L126 196 Q100 206 74 196 Z" fill="${t}" ${Z(1.2)}/><path d="M84 132 Q100 126 116 132" fill="none" ${Z(.6)} opacity=".6"/>`);for(let e=0;e<4;e++)_.push(`<circle cx="${80+e*13.3}" cy="${199-Math.abs(1.5-e)*1.5}" r="1.5" fill="${c}"/>`)}if((e.weapon===`musket`||e.weapon===`rifle`)&&!e.armour?(_.push(`<path d="M76 126 L124 200 L118 204 L72 132 Z" fill="${l}" ${Z(.8)}/><path d="M124 126 L76 200 L82 204 L128 132 Z" fill="${l}" ${Z(.8)}/>`),_.push(`<circle cx="100" cy="164" r="3.2" fill="${c}" ${Z(.6)}/>`)):(e.weapon===`sabre`||e.weapon===`sword`||e.weapon===`lance`)&&_.push(`<path d="M124 126 L78 206 L84 209 L129 131 Z" fill="${l}" ${Z(.8)}/>`),_.push(`<path d="M68 ${g-22} Q100 ${g-10} 132 ${g-22} L132 ${g-15} Q100 ${g-3} 68 ${g-15} Z" fill="${e.weapon===`none`?c:l}" ${Z(.8)}/>`),e.weapon===`sabre`||e.weapon===`sword`){let t=e.weapon===`sabre`?`Q46 300 52 352`:`L48 352`;_.push(`<path d="M70 ${g-12} ${t}" fill="none" stroke="${e.weapon===`sword`?pm:fm}" stroke-width="5" stroke-linecap="round"/><path d="M66 ${g-22} q-6 -6 0 -12 q8 2 8 12 z" fill="${c}" ${Z(.7)}/>`)}if(p.pelisse&&_.push(`<path d="M70 120 L48 136 L52 250 L74 246 L80 140 Z" fill="${p.pelisse}" ${Z()}/><path d="M48 136 L52 250 L58 249 L54 136 Z" fill="#5b4632" opacity=".9"/>`),e.epaulettes){let t=e.epaulettesColour?e.epaulettesColour.split(`/`)[0]??c:c;_.push(`<path d="M64 124 Q74 114 84 120 L80 130 Q70 132 64 128 Z" fill="${f}" ${Z(.8)}/><path d="M136 124 Q126 114 116 120 L120 130 Q130 132 136 128 Z" fill="${f}" ${Z(.8)}/>`);for(let e=0;e<6;e++)_.push(`<line x1="${64+e*3}" y1="128" x2="${63+e*3}" y2="136" stroke="${t===`unknown`?um:t}" stroke-width="1.1"/><line x1="${121+e*3}" y1="128" x2="${122+e*3}" y2="136" stroke="${t===`unknown`?um:t}" stroke-width="1.1"/>`)}else _.push(`<path d="M70 123 L84 118 L85 124 L72 129 Z" fill="${d}" ${Z(.7)}/><path d="M130 123 L116 118 L115 124 L128 129 Z" fill="${d}" ${Z(.7)}/>`);return _.push(`<path d="M90 100 L110 100 L111 118 L89 118 Z" fill="${dm}" ${Z(.8)}/>`),_.push(`<path d="M86 108 Q100 102 114 108 L116 124 Q100 128 84 124 Z" fill="${a}" ${Z(.9)}/>`),_.push(`<ellipse cx="100" cy="84" rx="15" ry="19" fill="${dm}" ${Z()}/>`),_.push(xm(p,c)),_.push(`</svg>`),_.splice(1,0,n.defs()),_.join(``)}function xm(e,t){let n=e.headgearColour??fm,r=e.plume;switch(e.headgear){case`shako`:return`<path d="M84 72 L82 30 Q100 26 118 30 L116 72 Z" fill="${n}" ${Z()}/><path d="M80 72 Q100 82 120 72 L118 66 Q100 74 82 66 Z" fill="${fm}" ${Z(.8)}/><path d="M93 44 L107 44 L105 60 L95 60 Z" fill="${t}" ${Z(.6)}/>${r?`<ellipse cx="100" cy="22" rx="5" ry="9" fill="${r}" ${Z(.7)}/>`:``}`;case`kiver`:return`<path d="M85 72 Q83 50 81 32 Q100 36 119 32 Q117 50 115 72 Z" fill="${n}" ${Z()}/><path d="M81 72 Q100 82 119 72 L117 66 Q100 74 83 66 Z" fill="${fm}" ${Z(.8)}/><path d="M100 42 l7 9 l-7 11 l-7 -11 z" fill="${t}" ${Z(.6)}/><circle cx="100" cy="34" r="4" fill="${r??t}" ${Z(.6)}/>${r?`<path d="M100 32 q-5 -16 0 -26 q5 10 0 26" fill="${r}" ${Z(.6)}/>`:``}`;case`bicorne`:return`<path d="M64 70 Q100 32 136 70 Q100 60 64 70 Z" fill="${n}" ${Z()}/><path d="M66 70 Q100 62 134 70" fill="none" stroke="${t}" stroke-width="1.4"/><circle cx="112" cy="58" r="4" fill="${r??`#e8e2d6`}" ${Z(.6)}/>${r?`<path d="M64 70 Q100 50 136 70" fill="none" stroke="${r}" stroke-width="2" opacity=".7"/>`:``}`;case`bearskin`:return`<path d="M80 74 Q74 30 100 16 Q126 30 120 74 Z" fill="${n}" ${Z()}/><path d="M89 52 L111 52 L109 70 L91 70 Z" fill="${t}" ${Z(.6)}/>${r?`<path d="M116 30 q8 -6 6 -18 q-8 6 -6 18" fill="${r}" ${Z(.6)}/>`:``}<path d="M84 34 q6 -8 14 -4" fill="none" stroke="#000" stroke-width=".7" opacity=".5"/>`;case`helmet-crest`:return`<path d="M82 74 Q80 44 100 40 Q120 44 118 74 Z" fill="${n===fm?pm:n}" ${Z()}/><path d="M80 74 Q100 80 120 74 L118 68 Q100 74 82 68 Z" fill="${t}" ${Z(.7)}/><path d="M100 40 Q96 22 112 18 Q126 30 120 72" fill="none" stroke="${um}" stroke-width="1"/><path d="M104 22 Q124 26 126 60 Q130 92 118 110 Q118 70 104 40 Z" fill="${fm}" ${Z(.7)}/>${r?`<path d="M88 38 q-4 -14 2 -22 q4 10 -2 22" fill="${r}" ${Z(.6)}/>`:``}`;case`czapka`:return`<path d="M86 72 L88 50 L112 50 L114 72 Z" fill="${n}" ${Z()}/><path d="M80 50 L100 36 L120 50 L100 58 Z" fill="${n}" ${Z()}/><path d="M84 72 Q100 80 116 72" fill="none" ${Z(1.4)}/><path d="M94 58 L106 58 L104 68 L96 68 Z" fill="${t}" ${Z(.5)}/>${r?`<path d="M100 36 q-4 -14 0 -22 q4 8 0 22" fill="${r}" ${Z(.6)}/>`:``}`;case`busby`:case`colpack`:return`<path d="M82 74 Q78 40 100 36 Q122 40 118 74 Z" fill="${n===fm?`#3b2a1e`:n}" ${Z()}/><path d="M112 40 Q130 46 128 70 Q120 58 112 52 Z" fill="${e.facing}" ${Z(.7)}/>${r?`<path d="M100 36 q-4 -18 0 -26 q4 10 0 26" fill="${r}" ${Z(.6)}/>`:``}`;case`cossack-cap`:return`<path d="M84 74 L84 40 Q100 34 116 40 L116 74 Z" fill="${n}" ${Z()}/><path d="M84 40 Q100 30 116 40 Q100 46 84 40 Z" fill="${e.facing}" ${Z(.7)}/>${r?`<path d="M110 40 q4 -12 -2 -20" fill="none" stroke="${r}" stroke-width="3"/>`:``}`;case`militia-cap`:return`<path d="M84 72 Q82 48 100 44 Q118 48 116 72 Z" fill="${n}" ${Z()}/><path d="M98 50 h4 v6 h6 v4 h-6 v10 h-4 v-10 h-6 v-4 h6 z" fill="${t}" ${Z(.4)}/>`;case`none`:return`<path d="M85 80 Q83 62 100 61 Q117 62 115 80 Q110 69 100 69 Q90 69 85 80 Z" fill="#4a3526" ${Z(.6)}/>`;default:return`<path d="M84 72 Q84 54 100 52 Q116 54 116 72 Z" fill="${n}" ${Z()}/><path d="M84 66 Q100 72 116 66 L116 72 Q100 78 84 72 Z" fill="${e.facing}" ${Z(.6)}/>`}}function Sm(e,t){let n=e.drawing??{},r=e.kind;if(r===`cannon`||r===`unicorn`||r===`howitzer`||r===`mortar`){let i=n.calibreMm??(r===`mortar`?200:r===`howitzer`?150:110),a=i*(n.barrelCalibres??(r===`mortar`?2.5:r===`howitzer`?7:r===`unicorn`?10:17)),o=r===`mortar`?0:1370,s=Math.max(a*1.7,3400),c=t??s/560,l=s/c,u=1900/c,d=u-10,f=2.4*i,p=1.7*i,m=l*.5,h=d-(o?o/c/2+6:60),g=m-a*.44/c,_=m+a*.56/c,v=r===`mortar`?-40:r===`howitzer`?-8:-3,y=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l.toFixed(1)} ${u.toFixed(1)}" role="img" aria-label="${wm(e.name)}">`];if(y.push(`<line x1="0" y1="${d}" x2="${l}" y2="${d}" ${Z(.8)} opacity=".5"/>`),r!==`mortar`){y.push(`<path d="M${m+26} ${h-6} L${m-4} ${h-16} L${(l*.08).toFixed(1)} ${d-4} L${(l*.08+22).toFixed(1)} ${d} L${m+30} ${h+18} Z" fill="${hm}" ${Z(1)}/>`);let e=o/c/2;y.push(`<circle cx="${m}" cy="${d-e}" r="${e.toFixed(1)}" fill="none" stroke="${gm}" stroke-width="${Math.max(3,e*.09).toFixed(1)}"/>`);for(let t=0;t<12;t++){let n=t/12*Math.PI*2;y.push(`<line x1="${m}" y1="${(d-e).toFixed(1)}" x2="${(m+Math.cos(n)*e*.92).toFixed(1)}" y2="${(d-e+Math.sin(n)*e*.92).toFixed(1)}" stroke="${hm}" stroke-width="2"/>`)}y.push(`<circle cx="${m}" cy="${(d-e).toFixed(1)}" r="${(e*.16).toFixed(1)}" fill="${hm}" ${Z(.8)}/>`)}else y.push(`<path d="M${m-70} ${d} L${m+70} ${d} L${m+60} ${d-40} L${m-60} ${d-40} Z" fill="${hm}" ${Z(1)}/>`);let b=f/c/2,x=p/c/2,S=r===`unicorn`||r===`howitzer`?b*.72:b;y.push(`<g transform="rotate(${v} ${m} ${h})">`),y.push(`<path d="M${g} ${h-S} L${g+(_-g)*.18} ${h-b} L${_} ${h-x} L${_} ${h+x} L${g+(_-g)*.18} ${h+b} L${g} ${h+S} Z" fill="${mm}" ${Z(1.1)}/>`);for(let e of[.18,.42,.7]){let t=g+(_-g)*e,n=b+(x-b)*e+2;y.push(`<line x1="${t}" y1="${h-n}" x2="${t}" y2="${h+n}" ${Z(1)}/>`)}return y.push(`<circle cx="${g-6}" cy="${h}" r="5" fill="${mm}" ${Z(.8)}/><circle cx="${m}" cy="${h}" r="${Math.max(3,b*.4).toFixed(1)}" fill="${mm}" ${Z(.8)}/>`),r===`unicorn`&&y.push(`<path d="M${m-18} ${h-b} q8 -14 18 -6 q-6 2 -6 8" fill="none" ${Z(1.3)}/>`),y.push(`</g>`),y.push(Cm(l,u,c)),y.push(`</svg>`),{svg:y.join(``),mmPerPx:c}}let i=n.lengthMm??n.bladeMm??(r===`musket`?1460:r===`rifle`?1200:r===`carbine`?1100:r===`pistol`?420:r===`lance`?2900:r===`bayonet`?450:950),a=Math.max(i*1.08,1500),o=r===`lance`?260:300,s=t??a/560,c=a/s,l=o/s,u=l/2,d=(c-i/s)/2,f=d+i/s,p=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.toFixed(1)} ${l.toFixed(1)}" role="img" aria-label="${wm(e.name)}">`];if(r===`musket`||r===`rifle`||r===`carbine`||r===`pistol`){let e=(f-d)*(r===`pistol`?.36:.26),t=(f-d)*.012+2;p.push(`<path d="M${d} ${u+10} Q${d+e*.4} ${u+14} ${d+e} ${u+3} L${f-(f-d)*.06} ${u+2} L${f-(f-d)*.06} ${u-2} L${d+e*.9} ${u-3} Q${d+e*.4} ${u-2} ${d} ${u-14} Z" fill="${hm}" ${Z(.9)}/>`),p.push(`<rect x="${d+e*.95}" y="${u-t}" width="${f-d-e*.95}" height="${t*1.4}" fill="${pm}" ${Z(.7)}/>`),p.push(`<path d="M${d+e*1.02} ${u-3} q4 -8 10 -6 l2 8 z" fill="${pm}" ${Z(.6)}/>`);for(let e of[.45,.68,.88])p.push(`<line x1="${d+(f-d)*e}" y1="${u-t-1}" x2="${d+(f-d)*e}" y2="${u+t}" stroke="${mm}" stroke-width="2"/>`)}else if(r===`lance`)p.push(`<line x1="${d}" y1="${u}" x2="${f-30}" y2="${u}" stroke="${hm}" stroke-width="3"/><path d="M${f-32} ${u-4} L${f} ${u} L${f-32} ${u+4} Z" fill="${pm}" ${Z(.7)}/>`),p.push(`<path d="M${f-70} ${u} L${f-140} ${u-18} L${f-140} ${u} Z" fill="#b3262a" ${Z(.6)}/><path d="M${f-70} ${u} L${f-140} ${u} L${f-140} ${u+18} Z" fill="#efeae0" ${Z(.6)}/>`);else{let e=n.curve??(r===`sabre`?.06:0),t=Math.min(140,(f-d)*.16),i=(f-d)*e;p.push(`<path d="M${d+t} ${u-4} Q${(d+f)/2} ${u-4+i} ${f} ${u+i*.4-6} Q${(d+f)/2} ${u+6+i} ${d+t} ${u+5} Z" fill="${pm}" ${Z(.8)}/>`),p.push(`<rect x="${d}" y="${u-5}" width="${t}" height="10" rx="4" fill="${gm}" ${Z(.7)}/><path d="M${d+t-4} ${u-16} q10 16 0 32" fill="none" stroke="${mm}" stroke-width="3"/>`)}return p.push(Cm(c,l,s)),p.push(`</svg>`),{svg:p.join(``),mmPerPx:s}}function Cm(e,t,n){let r=e*n>2500?1e3:500,i=r/n,a=e-i-12,o=t-4;return`<g opacity=".7"><line x1="${a}" y1="${o}" x2="${a+i}" y2="${o}" ${Z(1)}/><line x1="${a}" y1="${o-4}" x2="${a}" y2="${o}" ${Z(1)}/><line x1="${a+i}" y1="${o-4}" x2="${a+i}" y2="${o}" ${Z(1)}/><text x="${a+i/2}" y="${o-6}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="10" fill="${um}">${r===1e3?`1 м`:`0,5 м`}</text></g>`}var wm=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/"/g,`&quot;`),Tm=[`geopolitics`,`literature`,`arts`,`everyday`],Em={geopolitics:`Власть и война`,literature:`Слово`,arts:`Образ`,everyday:`Быт`,exam:`Экзамен`},Dm={official:`Документ`,witness:`Свидетель`,reflection:`Отклик`,context:`Справка`},Om={order:`приказ`,report:`донесение`,letter:`письмо`,diary:`дневник`,memoir:`воспоминания`,bulletin:`бюллетень`,manifesto:`манифест`,broadsheet:`афиша`,newspaper:`газета`,record:`запись`,poem:`стихи`,fable:`басня`,song:`песня`,prose:`проза`,print:`гравюра`,painting:`картина`,drawing:`рисунок`,portrait:`портрет`,medal:`медальон`,object:`вещь`,building:`зал`},km={memoir:`Воспоминания и письма`,archival_doc:`Документ эпохи`,academic_monograph:`Исследование, справочник`,fipi_codifier:`ФИПИ`,museum_catalog:`Музей`,literary_work:`Академическое издание`,state_standard:`Программа и стандарт`,map_dataset:`Карта и данные`},Am={V:`сверено по изданию`,S:`по надёжному изданию`,U:`ещё не сверено`},jm={army:`армия`,corps:`корпус`,"cavalry-corps":`кавалерийский корпус`,division:`дивизия`,brigade:`бригада`,regiment:`полк`,guard:`гвардия`,detachment:`отряд`,militia:`ополчение`},Mm={musket:`ружьё`,rifle:`штуцер`,carbine:`карабин`,pistol:`пистолет`,sabre:`сабля`,sword:`палаш`,lance:`пика`,bayonet:`штык`,cannon:`пушка`,unicorn:`единорог`,howitzer:`гаубица`,mortar:`мортира`},Nm=[[`Артиллерия`,[`cannon`,`unicorn`,`howitzer`,`mortar`]],[`Огнестрельное оружие`,[`musket`,`rifle`,`carbine`,`pistol`]],[`Холодное оружие`,[`sabre`,`sword`,`lance`,`bayonet`]]],Pm=[[`Пехота`,[`infantry`,`light-infantry`,`grenadiers`,`guard`]],[`Кавалерия`,[`cavalry`,`heavy-cavalry`,`light-cavalry`]],[`Казаки и ополчение`,[`cossacks`,`militia`]],[`Артиллерия и инженеры`,[`artillery`,`horse-artillery`,`engineers`]],[`Генералы и штаб`,[`staff`]]],Fm={coat:`Мундир`,collar:`Воротник`,cuffs:`Обшлага`,lapels:`Лацканы`,turnbacks:`Отвороты фалд`,piping:`Выпушка`,"shoulder-straps":`Погоны`,epaulettes:`Эполеты`,buttons:`Пуговицы`,waistcoat:`Жилет`,trousers:`Панталоны`,headgear:`Головной убор`,plume:`Султан`,cords:`Шнуры`,plate:`Знак`,belts:`Перевязи`,"cartridge-box":`Сума`,footwear:`Обувь`,"rank-marks":`Знаки различия`,armour:`Кираса`,other:`Прочее`},Im=[[`day`,`Сейчас`],[`lessons`,`Уроки`],[`textbook`,`Учебник`],[`articles`,`Статьи`],[`archive`,`Архив`],[`home`,`Атлас`]],Lm={home:`Атлас`,people:`Люди`,forces:`Войска`,weapons:`Оружие`,uniforms:`Мундиры`,battles:`Сражения`,chronicle:`Хроника`,docs:`Документы`,sources:`Источники`,textbook:`Учебник`,articles:`Статьи`,archive:`Архив`,lessons:`Уроки`},Rm=6,zm=`cg-room-tabs`,Bm=[`воскресенье`,`понедельник`,`вторник`,`среда`,`четверг`,`пятница`,`суббота`],Q=(e,t=``,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.textContent=n),r};function Vm(...e){return e.map(e=>e.trim()).filter(Boolean).map(e=>e.charAt(0).toUpperCase()+e.slice(1)).map(e=>/[.!?…]$/.test(e)?e:`${e}.`).join(` `)}var Hm={point:`точка`,quarter:`квартал`,district:`часть города`,city:`город целиком`,unknown:`неизвестно`},Um=e=>e.toLocaleString(`ru-RU`).replace(/ /g,` `);function Wm(e){switch(e.kind){case`day`:return`v`;case`exam`:return`x`;case`doc`:return`n-${e.id}`;case`person`:return`p-${e.id}`;case`unit`:return`u-${e.id}`;case`weapon`:return`w-${e.id}`;case`uniform`:return`f-${e.id}`;case`battle`:return`b-${e.id}`;case`event`:return`e-${e.id}`;case`index`:return`i-${e.what}`}}function Gm(e){let t=e.replace(/^#/,``);if(t===`v`)return{kind:`day`};if(t===`x`)return{kind:`exam`};let n=/^([nupwfbei])-(.+)$/.exec(t);if(!n)return null;let r=n[2];switch(n[1]){case`n`:return{kind:`doc`,id:r};case`p`:return{kind:`person`,id:r};case`u`:return{kind:`unit`,id:r};case`w`:return{kind:`weapon`,id:r};case`f`:return{kind:`uniform`,id:r};case`b`:return{kind:`battle`,id:r};case`e`:return{kind:`event`,id:r};case`i`:return{kind:`index`,what:r}}return null}var Km=class{button;ix;act;panel=Q(`aside`,`cg-panel cg-room`);nav=Q(`nav`,`cg-r-nav`);backBtn=Q(`button`,`cg-link cg-r-back`,`← Назад`);close=Q(`button`,`cg-link cg-close`,`Закрыть`);body=Q(`div`,`cg-r-body`);count=Q(`b`,``);history=[];route={kind:`day`};tabs=[{kind:`day`}];cur=0;strip=Q(`div`,`cg-r-tabs`);chapter=-1;key=-1;day=0;refs=null;onState=()=>{};constructor(e,t,n,r){this.button=t,this.ix=n,this.act=r,this.panel.hidden=!0,this.panel.setAttribute(`role`,`complementary`),this.panel.setAttribute(`aria-label`,`Читальный зал эпохи`),this.backBtn.type=`button`,this.close.type=`button`;let i=Q(`header`,`cg-r-head`);i.append(this.backBtn,this.nav,this.close),this.strip.setAttribute(`role`,`tablist`),this.strip.setAttribute(`aria-label`,`Открытые страницы`),i.append(this.strip),this.restoreTabs(),this.body.tabIndex=0,this.panel.append(i,this.body),e.append(this.panel),t.append(this.count),this.close.addEventListener(`click`,()=>this.toggle(!1)),this.backBtn.addEventListener(`click`,()=>this.back()),this.panel.addEventListener(`click`,e=>{let t=e.target.closest(`a[data-r]`);if(!t)return;e.preventDefault();let n=Gm(t.getAttribute(`href`)??``);n&&this.go(n)}),addEventListener(`keydown`,e=>{e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target instanceof HTMLInputElement||(e.key===`Escape`&&this.open?(this.toggle(!1),e.preventDefault()):e.key===`Backspace`&&this.open&&this.history.length?(this.back(),e.preventDefault()):(e.key===`s`||e.key===`S`||e.key===`ы`||e.key===`Ы`)&&(this.toggle(void 0,t,{kind:`day`}),e.preventDefault()))})}get open(){return!this.panel.hidden}get element(){return this.panel}get rect(){return this.open?this.panel.getBoundingClientRect():null}toggle(e=!this.open,t,n){e&&n&&(!this.open||Wm(n)!==Wm(this.route))&&(this.history=[],this.place(n)),e===this.open?e&&this.render():(this.panel.hidden=!e,this.act.touched(),e?this.render():(this.history=[],this.act.route(null),this.setHash(null),this.onState(!1,this.route)),this.sendPins())}go(e,t=!0){this.open&&t&&Wm(e)!==Wm(this.route)&&this.history.push(this.route),this.place(e),this.open?this.render():this.toggle(!0)}place(e){let t=Wm(e),n=this.tabs.findIndex(e=>Wm(e)===t);if(n>=0)this.cur=n;else if(e.kind===`day`||e.kind===`index`||e.kind===`exam`||!this.open)this.tabs[this.cur]=e;else for(this.tabs.splice(this.cur+1,0,e),this.cur++;this.tabs.length>Rm;){let e=+(this.cur===0);this.tabs.splice(e,1),e<this.cur&&this.cur--}this.route=this.tabs[this.cur],this.saveTabs()}closeTab(e){this.tabs.splice(e,1),this.tabs.length?((e<this.cur||this.cur>=this.tabs.length)&&(this.cur=Math.max(0,this.cur-1)),this.route=this.tabs[this.cur],this.history=[],this.saveTabs(),this.render()):(this.tabs=[{kind:`day`}],this.cur=0,this.route=this.tabs[0],this.saveTabs(),this.toggle(!1))}saveTabs(){try{localStorage.setItem(zm,JSON.stringify({t:this.tabs.map(Wm),c:this.cur}))}catch{}}restoreTabs(){try{let e=JSON.parse(localStorage.getItem(zm)??`null`),t=(e?.t??[]).map(e=>Gm(`#${e}`)).filter(e=>!!e).slice(0,Rm);t.length&&(this.tabs=t,this.cur=Math.min(Math.max(0,e.c|0),t.length-1),this.route=this.tabs[this.cur])}catch{}}tabName(e){let t=e=>e.length>22?`${e.slice(0,21).trimEnd()}…`:e;switch(e.kind){case`day`:return`Сейчас`;case`exam`:return`Экзамен`;case`index`:return Lm[e.what]??`Атлас`;case`doc`:{let n=this.ix.nodes.get(e.id);return t(n?.excerpt?.speaker??n?.headline??`Документ`)}case`person`:return t(this.ix.people.get(e.id)?.short??`Человек`);case`unit`:return t(this.ix.forces.get(e.id)?.name??`Часть`);case`battle`:return t(this.ix.battles.get(e.id)?.name??`Сражение`);case`event`:return t(this.ix.chronicle.find(t=>t.id===e.id)?.title??`Событие`);case`weapon`:return t(this.ix.equipment.get(e.id)?.name??`Оружие`);case`uniform`:return t(this.ix.uniforms.get(e.id)?.name??`Мундир`)}}drawTabs(){this.strip.replaceChildren(),this.strip.hidden=this.tabs.length<2,this.tabs.forEach((e,t)=>{let n=Q(`span`,`cg-r-tab${t===this.cur?` cg-r-tab-on`:``}`),r=Q(`button`,`cg-r-tab-go`,this.tabName(e));r.type=`button`,r.setAttribute(`role`,`tab`),r.setAttribute(`aria-selected`,String(t===this.cur)),r.addEventListener(`click`,()=>{this.cur=t,this.route=e,this.history=[],this.saveTabs(),this.render()});let i=Q(`button`,`cg-r-tab-x`,`×`);i.type=`button`,i.setAttribute(`aria-label`,`Закрыть вкладку «${this.tabName(e)}»`),i.addEventListener(`click`,e=>{e.stopPropagation(),this.closeTab(t)}),n.append(r,i),this.strip.append(n)})}back(){let e=this.history.pop();if(!e)return;let t=this.tabs.findIndex(t=>Wm(t)===Wm(e));t>=0?this.cur=t:this.tabs[this.cur]=e,this.route=this.tabs[this.cur],this.saveTabs(),this.render()}openAt(e){this.go({kind:`day`,region:e})}openNode(e){this.ix.nodes.has(e)&&this.go({kind:`doc`,id:e})}update(e){let t=Math.floor(e.day)!==Math.floor(this.day);if(this.day=e.day,t&&this.open&&this.route.kind===`day`&&e.chapterIndex===this.chapter&&e.key.index===this.key&&this.render(),e.chapterIndex!==this.chapter){this.chapter=e.chapterIndex,this.key=-1;let t=this.ix.gridOf(this.chapter).length;this.count.textContent=t?String(t):``,this.button.classList.toggle(`cg-dt-empty`,t===0),this.sendPins(),this.open&&this.route.kind===`day`&&this.render()}e.key.index!==this.key&&(this.key=e.key.index,this.open&&this.route.kind===`day`&&this.render())}setHash(e){let t=this.ix.chapters[this.chapter],n=e?`#${Wm(e)}`:t?`#${t.id}`:``;try{history.replaceState(null,``,n||location.pathname)}catch{}}sendPins(){let e=new Map;for(let t of this.ix.gridOf(this.chapter))e.set(t.regionId,(e.get(t.regionId)??0)+1);let t=[];for(let n of this.ix.regions){let r=e.get(n.id),i=this.ix.regionPlace(n.id,this.chapter);r&&i&&t.push({id:n.id,name:n.name,count:r,lat:i.coord.lat,lng:i.coord.lng})}this.act.pins(t,this.open&&this.route.kind===`day`?this.route.region??null:null)}render(){let e=this.route,t=[...new Set([e,...this.tabs].flatMap(qm))];if(!this.ix.has(...t))this.body.replaceChildren(Q(`p`,`cg-r-wait`,`Загружается…`)),this.ix.need(...t).then(()=>{this.route===e&&this.open&&this.render()}).catch(()=>{this.route===e&&this.body.replaceChildren(Q(`p`,`cg-r-wait`,`Страница не загрузилась: проверьте соединение и откройте её снова.`))});else{this.backBtn.hidden=!this.history.length,this.nav.replaceChildren(),this.drawTabs();for(let[t,n]of Im){let r=t===`day`?{kind:`day`}:{kind:`index`,what:t},i=this.link(n,r,`cg-r-sec`);i.dataset.shelf=``,(t===`day`?e.kind===`day`:Jm(e)===t)&&i.setAttribute(`aria-current`,`page`),this.nav.append(i)}switch(this.body.replaceChildren(),this.body.scrollTop=0,this.act.route(null),e.kind){case`day`:this.pageDay(e.region,e.lens??`all`);break;case`doc`:this.pageDoc(e.id);break;case`person`:this.pagePerson(e.id);break;case`unit`:this.pageUnit(e.id);break;case`weapon`:this.pageWeapon(e.id,e.with);break;case`uniform`:this.pageUniform(e.id,e.with);break;case`battle`:this.pageBattle(e.id);break;case`event`:this.pageEvent(e.id);break;case`exam`:this.pageExam();break;case`index`:this.pageIndex(e.what)}this.setHash(e),this.sendPins(),this.onState(!0,e)}}link(e,t,n=`cg-a`){let r=Q(`a`,n,e);return r.href=`#${Wm(t)}`,r.dataset.r=``,r}action(e,t,n=`cg-r-act`){let r=Q(`button`,`cg-link ${n}`,e);return r.type=`button`,r.addEventListener(`click`,()=>{t(),this.act.touched()}),r}head(e,t,n){let r=Q(`header`,`cg-r-title`);r.append(Q(`p`,`cg-r-kick`,e),Q(`h1`,``,t)),n&&r.append(Q(`p`,`cg-r-sub`,n)),this.body.append(r)}section(e,t=``){let n=Q(`section`,`cg-r-sect ${t}`.trim());return n.append(Q(`h2`,``,e)),this.body.append(n),n}mark(e){let t=Q(`i`,`cg-mark cg-mark-${e}`,e);return t.title=Am[e],t.setAttribute(`aria-label`,Am[e]),t}source(e,t=!1){let n=this.ix.provenance(e),r=Q(`p`,`cg-card-src`);if(r.append(Q(`b`,``,km[n.source_type]),document.createTextNode(Vm(n.author_or_institution,n.title,n.citation_detail)),this.mark(n.certainty)),t&&n.url){let e=Q(`a`,`cg-a cg-r-out`,`Где прочитано`);e.href=n.url,e.target=`_blank`,e.rel=`noopener`,r.append(e)}return r}side(e){return this.ix.pkg.factions.find(t=>t.id===e)?.label??(e===`civil`?`Мирные жители`:e)}dateText(e){return e.precision===`year`?`${e.start.slice(0,4)} г.`:e.precision===`month`||e.precision===`season`?v(e.start,e.end,` г.`,this.ix.dual):_(e.start,e.end,` г.`,this.ix.dual)}seekTo(e){this.act.seekDay(l(e)+.5)}pageDay(e,t){let n=this.ix.chapters[this.chapter];if(!n)return;let r=u(Math.floor(this.day)),i=this.ix.beats[Math.max(0,this.key)],a=Bm[new Date(`${r}T12:00:00Z`).getUTCDay()];this.head(`В это же время`,_(r,void 0,` г.`,this.ix.dual),`${i?.what??n.title} · ${a}`);let o=Q(`section`,`cg-r-now`),s=[...this.ix.people.values()].map(e=>({p:e,fix:this.ix.personAt(e.id,this.day)})).filter(e=>e.fix);if(s.length){o.append(Q(`h2`,``,`Кто где`));let e=Q(`ul`,`cg-r-where`);for(let{p:t,fix:n}of s.slice(0,14)){let r=Q(`li`,``);r.append(this.link(t.short,{kind:`person`,id:t.id}),Q(`span`,``,n.moving?`в пути: ${n.stop.place.name} → ${n.next?.place.name??`…`}`:`${n.stop.place.name} · ${n.stop.what}`)),e.append(r)}o.append(e)}let c=Math.floor(this.day),d=this.ix.chronicle.filter(e=>(e.kind===`battle`||e.kind===`combat`||e.kind===`siege`)&&l(e.date.start)<=c&&l(e.date.end??e.date.start)>=c-1);if(d.length){o.append(Q(`h2`,``,`Бои этих дней`));let e=Q(`ul`,`cg-r-where`);for(let t of d){let n=Q(`li`,``);n.append(this.link(t.title,{kind:`event`,id:t.id}),Q(`span`,``,t.place?.name??``)),e.append(n)}o.append(e)}let f=[...this.ix.fields.values()].find(e=>e.chapterId===n.id);f&&o.append(this.action(`Спуститься на поле: ${f.name}`,()=>this.act.battle(f.id),`cg-r-cta`)),o.childElementCount&&this.body.append(o);let p=this.ix.nodesOf(this.chapter),m=Q(`nav`,`cg-r-lenses`),h=(n,r,i)=>{let a=this.action(i?`${r} ${i}`:r,()=>this.go({kind:`day`,...e?{region:e}:{},lens:n},!1),`cg-r-lens`);a.setAttribute(`aria-pressed`,String(t===n)),i||(a.disabled=!0),m.append(a)};h(`all`,`Всё`,p.length);for(let e of Tm)h(e,this.ix.pkg.lensLabels?.[e]??Em[e],p.filter(t=>t.lens===e).length);this.body.append(m);let g=p.filter(e=>t===`all`||e.lens===t),v=null;for(let t of this.ix.regions){let n=g.filter(e=>e.regionId===t.id);if(!n.length)continue;let r=this.ix.regionPlace(t.id,this.chapter),i=this.section(r&&r.name!==t.name?`${t.name} · ${r.name}`:t.name,`cg-r-region`);t.id===e&&(i.classList.add(`cg-r-region-on`),v=i);for(let e of n)i.append(this.item(e))}g.length||this.body.append(Q(`p`,`cg-r-empty`,`Здесь пока ничего нет. В сетку попадает только то, что прочитано дважды по изданию: пустое место честнее пересказа.`));let y=Q(`p`,`cg-r-foot`);y.append(this.link(`Экзамен по главе: даты, имена, понятия`,{kind:`exam`})),this.body.append(y),v&&requestAnimationFrame(()=>v.scrollIntoView({block:`start`}))}item(e){let t=this.link(``,{kind:`doc`,id:e.id},`cg-r-item cg-r-item-${e.kind}`),n=Math.floor(this.day),r=l(e.date.start),i=l(e.date.end??e.date.start);!e.later&&n>=r-1&&n<=i+1&&t.classList.add(`cg-r-now-item`),t.append(Q(`span`,`cg-r-meta`,`${this.whenOf(e)} · ${Dm[e.kind]} · ${Om[e.form]}`),Q(`b`,`cg-r-hl`,e.headline));let a=e.excerpt?e.excerpt.translation?.text??e.excerpt.text:e.context;t.append(Q(`span`,`cg-r-lede`,a.length>150?`${a.slice(0,148).replace(/\s+\S*$/,``)}…`:a));let o=e.excerpt?[e.excerpt.speaker,e.excerpt.addressee].filter(Boolean).join(` → `):``;return o&&t.append(Q(`span`,`cg-r-by`,o)),t}whenOf(e){if(!e.later)return this.dateText(e.date);let t=this.ix.chapters.find(t=>t.id===e.chapterId),n=t?t.date.end??t.date.start:e.date.start;return e.date.start>n?`позже: ${this.dateText(e.date)}`:`${this.dateText(e.date)} · записано позже`}pageDoc(e){let t=this.ix.nodes.get(e);if(!t)return this.missing();let n=this.ix.regions.find(e=>e.id===t.regionId);if(this.head(`${Dm[t.kind]} · ${Om[t.form]}`,t.headline,`${n?.name??``} · ${this.whenOf(t)}`),t.excerpt){let e=Q(`blockquote`,`cg-card-quote cg-r-quote`);if(e.lang=t.excerpt.lang,e.append(Q(`p`,``,t.excerpt.text)),t.excerpt.translation){let n=Q(`p`,`cg-card-tr`,t.excerpt.translation.text);n.lang=`ru`,e.append(n,Q(`small`,``,t.excerpt.translation.translator))}let n=[t.excerpt.speaker,t.excerpt.addressee].filter(Boolean).join(` → `);n&&e.append(Q(`footer`,``,n)),this.body.append(e)}let r=t.artworkId?this.ix.pkg.artworks.find(e=>e.id===t.artworkId):void 0;if(r){let e=r.label,t=Q(`p`,`cg-card-plate`);t.append(Q(`b`,``,e.maker),document.createTextNode(` ${Vm(e.title,e.dateLabel,e.medium,e.dimensions??``,`${e.collection}${e.inventory?`, инв. ${e.inventory}`:``}`)}`)),this.body.append(t)}this.body.append(Q(`p`,`cg-r-text`,t.context)),this.section(`Издание`).append(this.source(t.provenance,!0));let i=this.peopleOf(t);if(i.length){let e=this.section(`Люди`);for(let t of i)e.append(this.personLine(t))}let a=Q(`div`,`cg-r-acts`),o=t.place??this.ix.regionPlace(t.regionId,this.ix.chapters.findIndex(e=>e.id===t.chapterId));o&&a.append(this.action(`Показать на глобусе: ${o.name}`,()=>this.act.glance(o.coord.lat,o.coord.lng))),t.later||a.append(this.action(`Фильм — к этому дню`,()=>this.seekTo(t.date.start))),this.body.append(a);let s=this.ix.pkg.synchrony.filter(e=>e.id!==t.id&&e.provenance.sourceId===t.provenance.sourceId);if(s.length){let e=this.section(`Из того же издания`);for(let t of s.slice(0,12))e.append(this.item(t))}let c=l(t.date.start),u=this.ix.pkg.synchrony.filter(e=>e.id!==t.id&&!e.later&&!t.later&&Math.abs(l(e.date.start)-c)<=2&&e.provenance.sourceId!==t.provenance.sourceId);if(u.length){let e=this.section(`В те же дни`);for(let t of u.slice(0,12))e.append(this.item(t))}}peopleOf(e){let t=new Map;for(let n of e.people??[]){let e=this.ix.people.get(n);e&&t.set(e.id,e)}let n=[e.excerpt?.speaker,e.excerpt?.addressee].filter(Boolean).join(` `);if(n)for(let e of this.ix.people.values()){let r=e.short.split(` `).pop()??``;r.length>3&&n.includes(r)&&t.set(e.id,e)}return[...t.values()]}personLine(e){let t=Q(`p`,`cg-r-row`);return t.append(this.link(e.short,{kind:`person`,id:e.id}),Q(`span`,``,e.rank??this.side(e.side))),t}pagePerson(e){let t=this.ix.people.get(e);if(!t)return this.missing();this.head(this.side(t.side),t.name,[t.nameOriginal,t.rank].filter(Boolean).join(` · `)||void 0);let n=[t.born&&`род. ${t.born}`,t.died&&`ум. ${t.died}`].filter(Boolean).join(` — `);n&&this.body.append(Q(`p`,`cg-r-life`,n));let r=this.ix.personAt(t.id,this.day),i=Q(`div`,`cg-r-acts`);if(r&&this.body.append(Q(`p`,`cg-r-nowline`,`${_(u(Math.floor(this.day)),void 0,``,this.ix.dual)}: ${r.moving?`в пути — ${r.stop.place.name} → ${r.next?.place.name??``}`:`${r.stop.place.name}, ${r.stop.what}`}`)),t.stops?.length&&(i.append(this.action(`Следовать за ним`,()=>this.act.follow({kind:`person`,id:t.id}),`cg-r-cta`)),i.append(this.action(`Весь путь на глобусе`,()=>this.act.route(t.stops.map(e=>e.place.coord))))),i.childElementCount&&this.body.append(i),this.body.append(Q(`p`,`cg-r-text`,t.role),this.source(t.roleProvenance)),t.posts?.length){let e=this.section(`Должности и командование`);for(let n of t.posts){let t=Q(`div`,`cg-r-line`),r=[n.from&&_(n.from,void 0,``,this.ix.dual),n.to&&_(n.to,void 0,``,this.ix.dual)].filter(Boolean).join(` — `);t.append(Q(`span`,`cg-r-date`,r));let i=Q(`span`,``),a=n.unitId?this.ix.forces.get(n.unitId):void 0;a?i.append(document.createTextNode(`${n.post}: `),this.link(a.name,{kind:`unit`,id:a.id})):i.textContent=n.post,t.append(i,this.mark(n.provenance.certainty)),e.append(t)}}if(t.stops?.length){let e=this.section(`Путь`);for(let n of t.stops){let t=Q(`button`,`cg-r-line cg-r-stop`);t.type=`button`,t.append(Q(`span`,`cg-r-date`,n.to&&n.to!==n.from?_(n.from,n.to,``,this.ix.dual):_(n.from,void 0,``,this.ix.dual)),Q(`span`,``,`${n.place.name}${n.place.modernName?` (${n.place.modernName})`:``} — ${n.what}`),this.mark(n.provenance.certainty)),t.addEventListener(`click`,()=>{this.seekTo(n.from),this.act.glance(n.place.coord.lat,n.place.coord.lng),this.act.touched()}),t.title=this.ix.provenance(n.provenance).title,e.append(t)}}let a=this.ix.nodesOfPerson(t.id).concat(this.ix.pkg.synchrony.filter(e=>!(e.people??[]).includes(t.id)&&this.peopleOf(e).some(e=>e.id===t.id)));if(a.length){let e=this.section(`Его слова и слова о нём`);for(let t of a)e.append(this.item(t))}let o=[...this.ix.forces.values()].filter(e=>e.commanders.some(e=>e.personId===t.id));if(o.length){let e=this.section(`Командовал`);for(let t of o)e.append(this.unitLine(t))}let s=[...this.ix.battles.values()].filter(e=>e.hq.some(e=>e.personId===t.id)||e.units.some(e=>e.commanderId===t.id));if(s.length){let e=this.section(`На поле боя`);for(let t of s){let n=Q(`p`,`cg-r-row`);n.append(this.link(t.name,{kind:`battle`,id:t.id}),Q(`span`,``,this.dateText(t.date))),e.append(n)}}if(t.portrait){let e=this.section(`Портрет`),n=t.portrait;if(e.append(Q(`p`,`cg-r-text`,Vm(n.maker,n.title,n.date??``,`${n.collection}${n.inventory?`, инв. ${n.inventory}`:``}`))),n.url){let t=Q(`a`,`cg-a cg-r-out`,`Открыть портрет на сайте музея`);t.href=n.url,t.target=`_blank`,t.rel=`noopener`,e.append(t)}e.append(Q(`p`,`cg-r-note`,`Изображение не копируется: оно принадлежит собранию музея.`),this.source(n.provenance))}let c=this.section(`Источники`);for(let e of t.provenance)c.append(this.source(e,!0))}unitLine(e){let t=Q(`p`,`cg-r-row`),n=e.strength.find(e=>e.men);return t.append(this.link(e.name,{kind:`unit`,id:e.id}),Q(`span`,``,[jm[e.level],e.commanders[0]?.name,n?.men?`${Um(n.men)} чел.`:``].filter(Boolean).join(` · `))),t}pageUnit(e){let t=this.ix.forces.get(e);if(!t)return this.missing();this.head(`${this.side(t.side)} · ${jm[t.level]}`,t.name,t.nameOriginal&&t.nameOriginal!==t.name?t.nameOriginal:void 0);let n=t.parentId?this.ix.forces.get(t.parentId):void 0;if(n){let e=Q(`p`,`cg-r-life`);e.append(document.createTextNode(`В составе: `),this.link(n.name,{kind:`unit`,id:n.id})),this.body.append(e)}let r=[...this.ix.pkg.vectors??[],...this.ix.chapters.flatMap(e=>e.vectors)].find(e=>`unitId`in e&&e.unitId===t.id);if(r){let e=Q(`div`,`cg-r-acts`);e.append(this.action(`Следовать за колонной`,()=>this.act.follow({kind:`line`,id:r.id}),`cg-r-cta`)),this.body.append(e)}if(t.commanders.length){let e=this.section(`Командиры`);for(let n of t.commanders){let t=Q(`div`,`cg-r-line`),r=[n.from&&_(n.from,void 0,``,this.ix.dual),n.to&&_(n.to,void 0,``,this.ix.dual)].filter(Boolean).join(` — `);t.append(Q(`span`,`cg-r-date`,r));let i=n.personId?this.ix.people.get(n.personId):void 0;t.append(i?this.link(n.name,{kind:`person`,id:i.id}):Q(`span`,``,n.name),this.mark(n.provenance.certainty)),e.append(t)}}t.composition&&this.body.append(Q(`p`,`cg-r-text`,`Состав: ${t.composition}`)),t.strength.length&&this.section(`Численность — по каждому источнику`).append(this.figures(t.strength));let i=this.ix.childrenOf(t.id);if(i.length){let e=this.section(`В составе`);for(let t of i)e.append(this.unitLine(t))}let a=(t.uniformIds??[]).map(e=>this.ix.uniforms.get(e)).filter(e=>!!e);a.length&&this.section(`Мундиры`).append(this.gallery(a));let o=[...this.ix.battles.values()].filter(e=>e.units.some(e=>e.unitId===t.id));if(o.length){let e=this.section(`На поле боя`);for(let t of o){let n=Q(`p`,`cg-r-row`);n.append(this.link(t.name,{kind:`battle`,id:t.id}),Q(`span`,``,this.dateText(t.date))),e.append(n)}}this.section(`Источник`).append(this.source(t.provenance,!0))}figures(e){let t=Q(`div`,`cg-r-figs`),n=Math.max(1,...e.map(e=>e.men??0));for(let r of e){let e=Q(`div`,`cg-r-fig`),i=Q(`i`,`cg-r-bar`);i.style.width=`${((r.men??0)/n*100).toFixed(1)}%`;let a=this.ix.provenance(r.provenance);e.append(Q(`span`,`cg-r-figwhat`,[r.side?this.side(r.side):``,r.what,r.date?_(r.date,void 0,``,this.ix.dual):``].filter(Boolean).join(` · `)),Q(`b`,``,[r.men===void 0?``:`${Um(r.men)} чел.`,r.guns===void 0?``:`${Um(r.guns)} ор.`].filter(Boolean).join(`, `)),i,Q(`small`,``,Vm(a.author_or_institution,a.title,a.citation_detail)),this.mark(a.certainty)),t.append(e)}return t}pageWeapon(e,t){let n=this.ix.equipment.get(e);if(!n)return this.missing();let r=t?this.ix.equipment.get(t):void 0;this.head(`${n.sides.map(e=>this.side(e)).join(`, `)} · ${Mm[n.kind]}`,n.name,[n.nameOriginal,n.system,n.year].filter(Boolean).join(` · `)||void 0);let i=Sm(n),a=r?Sm(r):null,o=a?Math.max(i.mmPerPx,a.mmPerPx):i.mmPerPx,s=Q(`figure`,`cg-r-plate cg-r-plate-wide${r?` cg-r-pair`:``}`);for(let e of r?[n,r]:[n]){let t=Q(`div`,`cg-r-draw`);t.innerHTML=Sm(e,o).svg,r&&t.append(Q(`p`,`cg-r-cap`,e.name)),s.append(t)}s.append(Q(`figcaption`,``,`Схема по размерам, записанным в источнике; не изображение подлинного предмета.`)),this.body.append(s),this.body.append(Q(`p`,`cg-r-text`,n.description)),n.usedBy&&this.body.append(Q(`p`,`cg-r-text`,`Кто им воевал: ${n.usedBy}`));let c=this.section(r?`Характеристики рядом`:`Характеристики`),l=Q(`table`,`cg-r-table`),u=[...new Set([...n.specs.map(e=>e.what),...(r?.specs??[]).map(e=>e.what)])];if(r){let e=Q(`tr`,``);e.append(Q(`th`,``,``),Q(`th`,``,n.name),Q(`th`,``,r.name)),l.append(e)}for(let e of u){let t=Q(`tr`,``);t.append(Q(`th`,``,e));for(let i of r?[n,r]:[n]){let n=i.specs.find(t=>t.what===e),r=Q(`td`,``);n?(r.append(document.createTextNode(`${n.value}${n.unit?` ${n.unit}`:``} `),this.mark(n.provenance.certainty)),r.title=this.ix.provenance(n.provenance).title):r.textContent=`—`,t.append(r)}l.append(t)}let d=Q(`div`,`cg-r-scroll`);if(d.append(l),c.append(d),n.museumObject){let e=this.section(`В музее`),t=n.museumObject;if(e.append(Q(`p`,`cg-r-text`,Vm(t.title,t.museum,t.inventory?`инв. ${t.inventory}`:``))),t.url){let n=Q(`a`,`cg-a cg-r-out`,`Открыть на сайте музея`);n.href=t.url,n.target=`_blank`,n.rel=`noopener`,e.append(n)}}let f=[...this.ix.equipment.values()].filter(e=>e.id!==n.id&&Xm(e.kind,n.kind));if(f.length){let e=this.section(`Сравнить с`);for(let t of f){let r=Q(`p`,`cg-r-row`);r.append(this.link(t.name,{kind:`weapon`,id:n.id,with:t.id}),Q(`span`,``,t.sides.map(e=>this.side(e)).join(`, `))),e.append(r)}}this.section(`Источник`).append(this.source(n.provenance,!0))}gallery(e){let t=Q(`div`,`cg-r-gallery`);for(let n of e){let e=this.link(``,{kind:`uniform`,id:n.id},`cg-r-thumb`),r=Q(`span`,`cg-r-fig-svg`);r.innerHTML=bm(n.drawing,n.name),e.append(r,Q(`span`,`cg-r-cap`,n.name),Q(`span`,`cg-r-capsub`,n.army)),t.append(e)}return t}pageUniform(e,t){let n=this.ix.uniforms.get(e);if(!n)return this.missing();let r=t?this.ix.uniforms.get(t):void 0;this.head(`${n.army} · ${n.year}`,n.name,n.rank);let i=Q(`figure`,`cg-r-plate${r?` cg-r-pair`:``}`);for(let e of r?[n,r]:[n]){let t=Q(`div`,`cg-r-draw cg-r-draw-tall`);t.innerHTML=bm(e.drawing,e.name),r&&t.append(Q(`p`,`cg-r-cap`,`${e.name} · ${e.army}`)),i.append(t)}i.append(Q(`figcaption`,``,`Реконструкция по описанию источника, а не изображение подлинника. Раскрашено только то, цвет чего источник называет; штриховка — цвет не назван.`)),this.body.append(i);for(let e of r?[n,r]:[n]){let t=this.section(r?e.name:`Описание`);for(let n of e.parts){let e=Q(`div`,`cg-r-line`);e.append(Q(`span`,`cg-r-date`,Fm[n.part]),Q(`span`,``,n.text),this.mark(n.provenance.certainty)),e.title=this.ix.provenance(n.provenance).title,t.append(e)}t.append(this.source(e.provenance,!0))}let a=[...this.ix.uniforms.values()].filter(e=>e.id!==n.id&&Zm(e.arm)===Zm(n.arm));if(a.length){let e=this.section(`Сравнить с`),t=Q(`div`,`cg-r-gallery cg-r-gallery-small`);for(let e of a){let r=this.link(``,{kind:`uniform`,id:n.id,with:e.id},`cg-r-thumb`),i=Q(`span`,`cg-r-fig-svg`);i.innerHTML=bm(e.drawing,e.name),r.append(i,Q(`span`,`cg-r-cap`,e.name),Q(`span`,`cg-r-capsub`,e.army)),t.append(r)}e.append(t)}let o=[...this.ix.forces.values()].filter(e=>(e.uniformIds??[]).includes(n.id));if(o.length){let e=this.section(`Носили`);for(let t of o)e.append(this.unitLine(t))}}pageBattle(e){let t=this.ix.battles.get(e);if(!t)return this.missing();let n=this.ix.chapters.find(e=>e.id===t.chapterId);this.head(this.dateText(t.date),t.name,n?.title);let r=Q(`div`,`cg-r-acts`);if(r.append(this.action(`Спуститься на поле`,()=>this.act.battle(t.id),`cg-r-cta`)),this.body.append(r),t.strengths.length&&this.section(`Силы — по каждому источнику`).append(this.figures(t.strengths)),t.losses.length&&this.section(`Потери — по каждому источнику`).append(this.figures(t.losses)),t.phases.length){let e=this.section(`Ход сражения`);for(let n of t.phases){let r=Q(`button`,`cg-r-line cg-r-stop`);r.type=`button`;let i=Q(`span`,``);i.append(Q(`b`,``,n.title),document.createTextNode(` ${n.text}`)),r.append(Q(`span`,n.timeLabel?`cg-r-date cg-r-date-words`:`cg-r-date`,n.timeLabel??n.time),i,this.mark(n.provenance.certainty)),r.addEventListener(`click`,()=>{this.act.battle(t.id,n.time),this.act.touched()}),e.append(r)}}for(let e of[...new Set(t.units.map(e=>e.side))]){let n=this.section(`Части: ${this.side(e)}`);for(let r of t.units.filter(t=>t.side===e)){let e=Q(`p`,`cg-r-row`),t=r.unitId?this.ix.forces.get(r.unitId):void 0;e.append(t?this.link(r.name,{kind:`unit`,id:t.id}):Q(`span`,`cg-r-strong`,r.name));let i=r.commanderId?this.ix.people.get(r.commanderId):void 0,a=Q(`span`,``);i?a.append(this.link(i.short,{kind:`person`,id:i.id})):r.commander&&(a.textContent=r.commander),e.append(a),n.append(e)}}if(t.hq.length){let e=this.section(`Ставки`);for(let n of t.hq){let t=Q(`p`,`cg-r-row`),r=n.personId?this.ix.people.get(n.personId):void 0;t.append(r?this.link(n.who,{kind:`person`,id:r.id}):Q(`span`,`cg-r-strong`,n.who),Q(`span`,``,`${n.timeLabel??n.time} · ${n.place}`)),e.append(t)}}this.body.append(Q(`p`,`cg-r-note`,t.method));let i=this.section(`Источники`);for(let e of t.provenance)i.append(this.source(e,!0))}pageEvent(e){let t=this.ix.chronicle.find(t=>t.id===e);if(!t)return this.missing();this.head(this.dateText(t.date),t.title,t.place?.name),this.body.append(Q(`p`,`cg-r-text`,t.text));for(let e of t.sides??[]){let t=this.section(this.side(e.side));e.commanders?.length&&t.append(Q(`p`,`cg-r-text`,`Командовали: ${e.commanders.join(`, `)}`));let n=[...(e.forces??[]).map(e=>({...e,what:`силы: ${e.what}`})),...(e.losses??[]).map(e=>({...e,what:`потери: ${e.what}`}))];n.length&&t.append(this.figures(n))}let n=Q(`div`,`cg-r-acts`);t.place&&n.append(this.action(`Показать на глобусе: ${t.place.name}`,()=>this.act.glance(t.place.coord.lat,t.place.coord.lng))),n.append(this.action(`Фильм — к этому дню`,()=>this.seekTo(t.date.start))),t.battleId&&n.append(this.action(`Спуститься на поле`,()=>this.act.battle(t.battleId),`cg-r-cta`)),this.body.append(n);let r=(t.personIds??[]).map(e=>this.ix.people.get(e)).filter(e=>!!e);if(r.length){let e=this.section(`Люди`);for(let t of r)e.append(this.personLine(t))}let i=(t.unitIds??[]).map(e=>this.ix.forces.get(e)).filter(e=>!!e);if(i.length){let e=this.section(`Войска`);for(let t of i)e.append(this.unitLine(t))}this.section(`Источник`).append(this.source(t.provenance,!0))}pageExam(){let e=this.ix.chapters[this.chapter];if(!e)return;let t=e.fgosMarker;this.head(`Экзамен`,e.title,e.dateDisplay);let n=(e,t)=>{if(!t.length)return;let n=this.section(e),r=Q(`ul`,`cg-r-list`);for(let e of t)r.append(Q(`li`,``,e));n.append(r)};n(`Даты`,t.datesToMemorize),n(`Имена`,t.keyFigures),n(`Понятия`,t.terms);let r=this.section(`Вывод`);r.append(Q(`p`,`cg-r-text`,t.examTakeaway));for(let e of t.provenance??[])r.append(this.source(e));if(t.curriculumRefs?.length){let e=this.section(`В документах экзамена и программы`);for(let n of t.curriculumRefs){let t=[n.exam,n.subject,n.code].filter(Boolean).join(` · `);t&&e.append(Q(`p`,`cg-r-kick`,t)),e.append(Q(`p`,`cg-r-text`,n.wording),this.source(n.provenance))}}let i=this.section(`Учебник`);for(let e of t.textbookRefs){let t=[e.paragraph,e.pages].filter(Boolean).join(`, `);i.append(Q(`p`,`cg-r-text`,`${e.textbook}${t?`. ${t}`:``}.`),Q(`p`,`cg-r-note`,e.verified?`Сверено со страницей учебника.`:`Со страницей учебника ещё не сверено: формулировки учебника здесь не приводятся.`))}}pageIndex(e){let t=this.ix.pkg;switch(e){case`textbook`:{this.head(`Учебник и программа`,`Что из этого проходят в школе`,`Номер класса, учебник из федерального перечня, пункты программы и кодификаторов ФИПИ. Формулировки учебника — только после сверки со страницей.`);let e=new Map;for(let t of this.ix.chapters)for(let n of t.fgosMarker.textbookRefs){let r=e.get(n.textbook)??{grade:n.grade,verified:!0,where:[],chapters:[]};r.verified&&=n.verified;let i=[n.paragraph,n.pages].filter(Boolean).join(`, `);i&&r.where.push(`${t.title}: ${i}`),r.chapters.includes(t.title)||r.chapters.push(t.title),e.set(n.textbook,r)}if(e.size){let t=this.section(`Учебник`);for(let[n,r]of e)t.append(Q(`p`,`cg-r-kick`,`${r.grade} класс`),Q(`p`,`cg-r-text cg-r-book`,n)),r.where.length&&t.append(Q(`p`,`cg-r-note`,r.where.join(` · `))),t.append(Q(`p`,`cg-r-note`,`${r.verified?`Сверено со страницами учебника.`:`Со страницами учебника ещё не сверено: параграфы и формулировки появятся после сверки по законному экземпляру.`} Главы фильма: ${r.chapters.join(`, `)}.`))}let n=this.ix.chapters[this.chapter];if(n){let e=n.fgosMarker,t=this.section(`Эта глава · ${n.title}`),r=(e,n)=>{if(n.length){let r=Q(`p`,`cg-r-text`);r.append(Q(`b`,``,`${e}: `),document.createTextNode(n.join(`; `))),t.append(r)}};r(`Даты`,e.datesToMemorize),r(`Имена`,e.keyFigures),r(`Понятия`,e.terms),e.examTakeaway&&t.append(Q(`p`,`cg-r-text cg-r-take`,e.examTakeaway));let i=Q(`div`,`cg-r-acts`);i.append(this.link(`Экзамен по главе: даты, имена, понятия`,{kind:`exam`},`cg-a cg-r-cta-link`)),t.append(i)}let r=new Set,i=this.ix.chapters.flatMap(e=>e.fgosMarker.curriculumRefs??[]).filter(e=>{let t=`${e.exam??``}|${e.code??``}|${e.wording}`;return!r.has(t)&&(r.add(t),!0)}),a=[[`Федеральная рабочая программа и стандарт`,e=>!e.exam&&e.subject!==`литература`],[`ОГЭ: кодификатор ФИПИ`,e=>e.exam===`ОГЭ`],[`ЕГЭ: кодификатор ФИПИ`,e=>e.exam===`ЕГЭ`],[`Литература в школе`,e=>!e.exam&&e.subject===`литература`]];for(let[e,t]of a){let n=i.filter(t);if(!n.length)continue;let r=this.section(e);for(let e of n)e.code&&r.append(Q(`p`,`cg-r-kick`,`код ${e.code}`)),r.append(Q(`p`,`cg-r-text`,e.wording),this.source(e.provenance))}let o=t.synchrony.filter(e=>e.lens===`literature`).sort((e,t)=>e.date.start.localeCompare(t.date.start));if(o.length){let e=this.section(`Стихи и проза эпохи — к уроку литературы`);for(let t of o)e.append(this.item(t))}return}case`articles`:{this.head(`Статьи и исследования`,`Что пишут учёные и музеи`,`Энциклопедия, исследования, монографии и музейные каталоги, по которым сверено всё на экране. Каждая строка открывает само издание.`);let e=this.references(),n=new Set,r=t.sources.filter(e=>(e.sourceType===`academic_monograph`||e.sourceType===`museum_catalog`)&&!n.has(e.url??e.title)&&!!n.add(e.url??e.title)),i=e=>/bigenc\.ru/.test(e.url??``);[[`Исследования и монографии`,e=>e.sourceType===`academic_monograph`&&!i(e)],[`Большая российская энциклопедия`,i],[`Музеи и их каталоги`,e=>e.sourceType===`museum_catalog`]].forEach(([t,n],i)=>{let a=r.filter(n).sort((t,n)=>(e.get(n.id)??0)-(e.get(t.id)??0)||t.title.localeCompare(n.title,`ru`));if(!a.length)return;let o=Q(`details`,`cg-r-shelf`);o.open=i===0;let s=Q(`summary`,``);s.append(Q(`span`,``,t),Q(`b`,``,String(a.length))),o.append(s);for(let t of a)o.append(this.sourceRow(t,e.get(t.id)??0));this.body.append(o)});return}case`lessons`:this.pageLessons();return;case`archive`:{this.head(`Архив`,`Документы, свидетели, карты, образы`,`Подлинные тексты эпохи — с изданием и страницей; карты и планы, по которым поставлено поле; полотна и гравюры с музейным титром.`),[[`official`,`Документы эпохи: приказы, донесения, манифесты`],[`witness`,`Свидетели: письма, дневники, воспоминания`],[`reflection`,`Отклики: стихи, проза, гравюры`]].forEach(([e,n],r)=>{let i=t.synchrony.filter(t=>t.kind===e).sort((e,t)=>e.date.start.localeCompare(t.date.start));if(!i.length)return;let a=Q(`details`,`cg-r-shelf`);a.open=r===0;let o=Q(`summary`,``);o.append(Q(`span`,``,n),Q(`b`,``,String(i.length))),a.append(o);for(let e of i)a.append(this.item(e));this.body.append(a)});let e=this.references(),n=t.sources.filter(e=>e.sourceType===`map_dataset`||/\bплан\b|карт[аы]|французск\w+ план|plan\b|carte/i.test(e.title));if(n.length){let t=Q(`details`,`cg-r-shelf`),r=Q(`summary`,``);r.append(Q(`span`,``,`Карты и планы`),Q(`b`,``,String(n.length))),t.append(r);for(let r of n)t.append(this.sourceRow(r,e.get(r.id)??0));this.body.append(t)}if(t.artworks.length){let e=Q(`details`,`cg-r-shelf`),n=Q(`summary`,``);n.append(Q(`span`,``,`Полотна, гравюры, скульптура`),Q(`b`,``,String(t.artworks.length))),e.append(n);for(let n of t.artworks){let t=Q(`div`,`cg-r-art`),r=n.label;t.append(Q(`p`,`cg-r-text`,`${r.maker}. «${r.title}». ${r.dateLabel}`),Q(`p`,`cg-r-note`,[r.medium,r.dimensions,r.collection,r.inventory?`инв. ${r.inventory}`:``].filter(Boolean).join(` · `))),t.append(Q(`p`,`cg-r-note`,n.image?`Изображение: ${n.image.credit} (${n.image.licence}).`:`Изображение не показывается: для продукта нужно разрешение музея; титр — по записи собрания.`)),t.append(this.source(n.provenance,!0)),e.append(t)}this.body.append(e)}return}case`home`:{this.head(`Атлас эпохи`,t.title,`Всё, что знает картридж: каждая строка открывается дальше.`);let e=Q(`div`,`cg-r-tiles`),n=(t,n,r,i)=>{if(!n)return;let a=this.link(``,r,`cg-r-tile`);a.append(Q(`b`,``,String(n)),Q(`span`,``,t),Q(`small`,``,i)),e.append(a)};n(`Люди`,this.ix.people.size,{kind:`index`,what:`people`},`кто где был день за днём`),n(`Соединения`,this.ix.forces.size,{kind:`index`,what:`forces`},`состав, командиры, численность`),n(`Оружие`,this.ix.equipment.size,{kind:`index`,what:`weapons`},`чертежи и характеристики`),n(`Мундиры`,this.ix.uniforms.size,{kind:`index`,what:`uniforms`},`кто во что был одет`),n(`Сражения`,this.ix.battles.size,{kind:`index`,what:`battles`},`поле по часам`),n(`Хроника`,this.ix.chronicle.length,{kind:`index`,what:`chronicle`},`день за днём`),n(`Документы`,t.synchrony.length,{kind:`index`,what:`docs`},`дословно, с изданием и страницей`),n(`Источники`,t.sources.length,{kind:`index`,what:`sources`},`по чему всё это сверено`),this.body.append(e);return}case`people`:{this.head(`Атлас эпохи`,`Люди`,`Полководцы, государи, свидетели; у главных — путь по дням.`);let e=[...new Set([...this.ix.people.values()].map(e=>e.side))];for(let t of e){let e=this.section(this.side(t));for(let n of[...this.ix.people.values()].filter(e=>e.side===t)){let t=Q(`p`,`cg-r-row`);t.append(this.link(n.short,{kind:`person`,id:n.id}),Q(`span`,``,[n.rank,n.stops?.length?`путь: ${n.stops.length}`:``].filter(Boolean).join(` · `))),e.append(t)}}return this.emptyIf(this.ix.people.size)}case`forces`:{this.head(`Атлас эпохи`,`Войска`,`Армии, корпуса и дивизии: командиры и численность по каждому источнику.`);let e=[...this.ix.forces.values()].filter(e=>!e.parentId||!this.ix.forces.has(e.parentId));for(let t of[...new Set(e.map(e=>e.side))]){let n=this.section(this.side(t)),r=(e,t)=>{let i=this.unitLine(e);i.style.paddingLeft=`${t*1.1}rem`,n.append(i);for(let n of this.ix.childrenOf(e.id))r(n,t+1)};for(let n of e.filter(e=>e.side===t))r(n,0)}return this.emptyIf(this.ix.forces.size)}case`weapons`:this.head(`Атлас эпохи`,`Оружие`,`Чертёж по размерам источника и характеристики; у каждого — пара для сравнения.`);for(let[e,t]of Nm){let n=[...this.ix.equipment.values()].filter(e=>t.includes(e.kind));if(!n.length)continue;let r=this.section(e);for(let e of n){let t=Q(`p`,`cg-r-row`);t.append(this.link(e.name,{kind:`weapon`,id:e.id}),Q(`span`,``,e.sides.map(e=>this.side(e)).join(`, `))),r.append(t)}}return this.emptyIf(this.ix.equipment.size);case`uniforms`:this.head(`Атлас эпохи`,`Мундиры`,`Рядом — армии, которые встретились в 1812 году. Рисунки — реконструкция по описаниям источников.`);for(let[e,t]of Pm){let n=[...this.ix.uniforms.values()].filter(e=>t.includes(e.arm));n.length&&this.section(e).append(this.gallery(n))}return this.emptyIf(this.ix.uniforms.size);case`battles`:{if(this.head(`Атлас эпохи`,`Сражения`,`Поле по часам — там, где источники позволяют; остальные бои — в хронике.`),this.ix.battles.size){let e=this.section(`Поле крупным планом`);for(let t of this.ix.battles.values()){let n=Q(`p`,`cg-r-row`);n.append(this.link(t.name,{kind:`battle`,id:t.id}),Q(`span`,``,this.dateText(t.date))),e.append(n)}}let e=this.ix.chronicle.filter(e=>e.kind===`battle`||e.kind===`combat`||e.kind===`siege`);if(e.length){let t=this.section(`Все бои кампании`);for(let n of e)t.append(this.eventLine(n))}return this.emptyIf(this.ix.battles.size+e.length)}case`chronicle`:{this.head(`Атлас эпохи`,`Хроника`,`День за днём: бои, решения, люди.`);let e=``,t=null;for(let n of this.ix.chronicle){let r=v(n.date.start,void 0,` г.`,this.ix.dual);r===e&&t||(e=r,t=this.section(r)),t.append(this.eventLine(n))}return this.emptyIf(this.ix.chronicle.length)}case`docs`:this.head(`Атлас эпохи`,`Документы`,`Каждая выдержка прочитана дважды по изданию; глава за главой.`),this.ix.chapters.forEach((e,t)=>{let n=this.ix.nodesOf(t);if(!n.length)return;let r=this.section(`${e.title} · ${e.dateDisplay}`);for(let e of n)r.append(this.item(e))});return;case`sources`:{this.head(`Атлас эпохи`,`Источники`,`Всё на экране ссылается на эти издания — с томом, страницей или инвентарным номером.`);let e=this.references(),n={V:0,S:0,U:0};for(let e of JSON.stringify(t).matchAll(/"certainty":"([VSU])"/g))n[e[1]]++;let r=Q(`p`,`cg-r-life`);r.textContent=`Ссылок на источники: ${Um(n.V+n.S+n.U)} — сверено по изданию ${Um(n.V)}, по надёжному изданию ${Um(n.S)}, ещё не сверено ${Um(n.U)}.`,this.body.append(r);for(let e of t.methodNotes??[])this.body.append(Q(`p`,`cg-r-note`,e));let i=[...new Set(t.sources.map(e=>e.sourceType))];for(let n of i){let r=this.section(km[n]);for(let i of t.sources.filter(e=>e.sourceType===n)){let t=Q(`p`,`cg-card-src`);if(t.append(Q(`b`,``,i.authorOrInstitution),document.createTextNode(` ${Vm(i.title,i.note??``)} Ссылок: ${e.get(i.id)??0}.`)),i.url){let e=Q(`a`,`cg-a cg-r-out`,`Где прочитано`);e.href=i.url,e.target=`_blank`,e.rel=`noopener`,t.append(e)}r.append(t)}}return}}}pageLessons(){let e=this.ix.pkg,t=e.archive??[],n=e.fires??[];this.head(`Уроки`,`Урок за три минуты`,`Вид с земли → другой взгляд в тот же час → оригинал → вывод учеников. Каждая строка — с изданием и страницей.`);for(let r of e.lessons??[]){let i=this.section(r.title,`cg-r-lesson`),a=Q(`div`,`cg-r-lq`);if(a.append(Q(`p`,``,`Средняя школа: ${r.questions.middle}`),Q(`p`,``,`Старшие классы: ${r.questions.senior}`)),r.kind===`ground`&&r.battleId){let e=r.minute??`10:00`;i.append(Q(`p`,`cg-r-sub`,`Бородино, ${e}: встаньте на землю и смените взгляд — час останется тем же.`));let t=Q(`div`,`cg-r-acts`);for(let n of r.perspectives??[])t.append(this.action(n.label,()=>this.act.ground?.(r.battleId,e,n.id)));i.append(t,a)}else{i.append(a);let t=[],o=Q(`ol`,`cg-r-steps`);for(let i of r.steps??[]){let r=Q(`li`),a=i.nodeId?e.synchrony.find(e=>e.id===i.nodeId):void 0,s=i.fireId?n.find(e=>e.id===i.fireId):void 0;if(a){r.append(Q(`span`,`cg-r-meta`,`${this.dateText(a.date)} · ${a.place?.name??``}`),Q(`b`,`cg-r-hl`,i.title)),a.excerpt&&r.append(Q(`q`,`cg-r-lede`,a.excerpt.text));let e=this.ix.provenance(a.provenance);r.append(Q(`span`,`cg-r-by`,`${a.excerpt?.speaker??``} · ${e.title}, ${e.citation_detail} · ${e.certainty}`)),a.place?.coord&&t.push(a.place.coord);let n=this.link(`Открыть запись`,{kind:`doc`,id:a.id});r.append(n)}else if(s){r.append(Q(`span`,`cg-r-meta`,`${s.when.label} · ${s.kind===`observation`?`наблюдение огня`:`итоговый учёт`} · локализация: ${Hm[s.localisation]}`),Q(`b`,`cg-r-hl`,i.title)),r.append(Q(`q`,`cg-r-lede`,s.observed)),s.observer&&(r.append(Q(`span`,`cg-r-by`,`Откуда видел: ${s.observer.name}; ${s.observer.placed}`)),t.push(s.observer.coord)),s.note&&r.append(Q(`span`,`cg-r-by`,s.note));let e=this.ix.provenance(s.provenance);r.append(Q(`span`,`cg-r-by`,`${e.author_or_institution?`${e.author_or_institution}. `:``}${e.title}, ${e.citation_detail} · ${e.certainty}`))}i.note&&r.append(Q(`p`,`cg-r-note`,i.note)),o.append(r)}if(t.length>1&&i.append(this.action(`Показать путь на глобусе`,()=>this.act.route(t))),i.append(o),r.map){let e=Q(`div`,`cg-r-map`);e.append(Q(`h3`,``,`Оригинал: ${r.map.title}`));for(let t of r.map.copies){let n=Q(`a`,`cg-a`,`${t.holder}${t.callNumber?`, шифр ${t.callNumber}`:``}`);n.href=t.url,n.target=`_blank`,n.rel=`noopener`;let r=Q(`p`,``);r.append(n,Q(`span`,`cg-r-by`,` — ${t.note}`)),e.append(r)}r.map.status&&e.append(Q(`p`,`cg-r-note`,r.map.status));let t=Q(`ol`,``);for(let e of r.map.legendTasks)t.append(Q(`li`,``,e));e.append(Q(`p`,`cg-r-meta`,`Чтение легенды`),t),i.append(e)}}for(let e of r.archive??[]){let n=t.find(t=>t.id===e);if(!n)continue;let r=Q(`figure`,`cg-r-sheet`),a=Q(`img`);a.src=`${this.act.textures??`tex/`}${n.file}`,a.alt=`${n.title}, ${n.date}`,a.loading=`lazy`;let o=Q(`figcaption`),s=Q(`a`,`cg-a`,`Карточка предмета`);s.href=n.itemUrl,s.target=`_blank`,s.rel=`noopener`,o.append(Q(`b`,``,n.title),Q(`span`,`cg-r-meta`,n.shot),Q(`span`,`cg-r-by`,`${n.creator}, ${n.date} · ${n.institution} · ${n.callNumber} · ${n.rights}`),s),r.append(a,o),i.append(r)}}}sourceRow(e,t){let n=Q(`p`,`cg-card-src cg-r-srcrow`);if(n.append(Q(`b`,``,e.authorOrInstitution),document.createTextNode(` ${Vm(e.title)}${t?` Ссылок на экране: ${t}.`:``}`)),e.url){let t=Q(`a`,`cg-a cg-r-out`,`Открыть`);t.href=e.url,t.target=`_blank`,t.rel=`noopener`,n.append(t)}return n}eventLine(e){let t=Q(`p`,`cg-r-row`);return t.append(Q(`span`,`cg-r-date`,_(e.date.start,e.date.end,``,this.ix.dual)),this.link(e.title,{kind:`event`,id:e.id})),t}references(){if(this.refs)return this.refs;let e=new Map;for(let t of JSON.stringify(this.ix.pkg).matchAll(/"sourceId":"([^"]+)"/g))e.set(t[1],(e.get(t[1])??0)+1);return this.refs=e}emptyIf(e){e||this.body.append(Q(`p`,`cg-r-empty`,`Раздел ещё пуст: в картридж попадает только сверенное по изданию.`))}missing(){this.body.append(Q(`p`,`cg-r-empty`,`Такой страницы в картридже нет.`))}};function qm(e){return e.kind===`day`||e.kind===`doc`?[`synchrony`,`people`]:ne}function Jm(e){switch(e.kind){case`person`:case`unit`:case`weapon`:case`uniform`:case`battle`:case`event`:return`home`;case`doc`:return`archive`;case`exam`:return`textbook`;case`day`:return`day`;case`index`:return e.what===`docs`?`archive`:e.what===`sources`?`articles`:e.what===`textbook`||e.what===`articles`||e.what===`archive`||e.what===`lessons`?e.what:`home`}}var Ym={cannon:`gun`,unicorn:`gun`,howitzer:`gun`,mortar:`gun`,musket:`fire`,rifle:`fire`,carbine:`fire`,pistol:`pistol`,sabre:`blade`,sword:`blade`,bayonet:`bayonet`,lance:`lance`},Xm=(e,t)=>Ym[e]===Ym[t],Zm=e=>Pm.find(([,t])=>t.includes(e))?.[0]??e,Qm=.16,$m=(e,t)=>{let n=e.beats[t].t,r=e.beats[t+1]?.t??1;return r-(r-n)*F};function eh(e,t){let n=e.beats.length;if(n<2)return e.beats[0]?.t??0;let r=S(t,0,n-1),i=Math.min(n-2,Math.floor(r)),a=r-i,o=e.beats[i].t,s=e.beats[i+1].t,c=$m(e,i);return a<.16?C(o,c,a/Qm):C(c,s,(a-Qm)/.84)}function th(e,t){let n=e.beats.length;if(n<2)return 0;let r=0;for(;r<n-2&&e.beats[r+1].t<=t;)r++;let i=e.beats[r].t,a=e.beats[r+1].t,o=$m(e,r);return t>=a?r+1:t<o?r+Qm*S((t-i)/(o-i)):r+Qm+.84*S((t-o)/(a-o))}function nh(e,t,n){let r=e.beats.length,i=Math.floor(S(t,0,r-1)),a=t-i;return S((n>0?a>.2:n<0?a>.8:a>=.5)?i+1:i,0,r-1)}var rh=360,ih=240,ah=class{ix;clock;act;u=0;live=!1;direction=0;timer=0;constructor(e,t,n,r){this.ix=t,this.clock=n,this.act=r,e.addEventListener(`wheel`,e=>{if(e.target?.closest(`.cg-panel,.cg-top,.cg-ts,.cg-g-inspect,.cg-person-card,.cg-spotcard`))return;if(e.preventDefault(),e.ctrlKey||r.field?.()){let t=e.deltaMode===1?32:e.deltaMode===2?innerHeight:1;r.zoom(e.deltaY*t,e.clientX,e.clientY);return}let t=e.deltaMode===1?e.deltaY*32:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;this.push(t/rh)},{passive:!1})}drag(e){this.push(-e/(innerHeight*.55))}dragEnd(e){if(this.live){if(Math.abs(e)>.45&&(this.direction=e<0?1:-1),Math.abs(e)>.45){let e=Math.floor(this.u);this.u=this.direction>0?Math.max(this.u,e+.21):Math.min(this.u,e+.79)}this.rest()}}push(e){e&&(this.live||=(this.u=th(this.ix,this.clock.t),!0),this.direction=Math.sign(e),this.u=S(this.u+S(e,-.6,.6),0,this.ix.beats.length-1),this.act.release(),this.act.touched(),this.clock.scrubTo(eh(this.ix,this.u)),clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.rest(),ih))}rest(){clearTimeout(this.timer),this.live&&(this.live=!1,this.clock.glideTo(this.ix.beats[nh(this.ix,this.u,this.direction)].t),this.act.touched())}},oh=`ChronoGlobe`,$=(e,t,n)=>{let r=document.createElement(e);return r.className=t,n!==void 0&&(r.textContent=n),r},sh=class{ix;canvas=$(`canvas`,`cg-gl`);labels=$(`div`,`cg-labels`);timeline=$(`footer`,`cg-tl`);top=$(`nav`,`cg-top`);path=$(`div`,`cg-path`);tabs=$(`div`,`cg-dtabs`);tools=$(`div`,`cg-tools`);home;lessonButton=$(`button`,`cg-tool cg-link-lesson`,`Проектор`);lessonExit=$(`button`,`cg-lesson-exit`,`Проектор · H — выйти`);onSources=()=>{};onQuote=()=>{};extraKeep=()=>[];root;title=$(`header`,`cg-title`);kick=$(`div`,`cg-kick`);h1=$(`h1`,`cg-h1`);sub=$(`p`,`cg-sub`);film=$(`section`,`cg-film`);cap=$(`p`,`cg-cap`);air=$(`p`,`cg-air`);what=$(`dd`,``);whereName=$(`span`,`cg-where-name`);whereAt=$(`em`,``);when=$(`span`,``);hour=$(`em`,``);army=$(`dd`,``);armyCell=$(`div`,`cg-cell cg-army`);loader=$(`div`,`cg-load`);bar=$(`i`,``);loadNote=$(`p`,``,`Загрузка рельефа`);waitLine=$(`p`,`cg-wait`);hint=$(`p`,`cg-hint`);quote=$(`button`,`cg-quote`);quoteText=$(`span`,`cg-quote-text`);quoteBy=$(`span`,`cg-quote-by`);words=[];shownWords=-1;quoteNode=null;shownKey=-1;shownChapter=-1;narrow=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`);cache=new Map;rects=[];rectsStale=!0;constructor(e,t){this.ix=t,this.root=$(`div`,`cg`),this.canvas.setAttribute(`aria-label`,`Глобус: ход кампании на карте`),this.title.append(this.kick,this.h1,this.sub);let n=this.top;if(n.setAttribute(`aria-label`,`Главное окно`),/\/chrono\/(?:index\.html)?$/.test(location.pathname)){let e=$(`a`,`cg-crumb cg-home`,`Subhasta`);e.href=`../`,e.title=`Терминал и атлас Subhasta`,this.home=e}else this.home=null;this.tools.append(this.lessonButton),n.append(this.path,this.tabs,this.tools),this.lessonButton.type=`button`,this.lessonButton.title=`Проектор: крупно и без вкладок — только картина, время и одна строка (клавиша H)`,this.lessonButton.setAttribute(`aria-pressed`,`false`),this.lessonExit.type=`button`,this.quote.type=`button`,this.quote.hidden=!0,this.quote.append(this.quoteText,this.quoteBy),this.quote.addEventListener(`click`,()=>{this.quoteNode&&this.onQuote(this.quoteNode.id)});let r=$(`dl`,`cg-triad`),i=(e,t,n=`cg-cell`)=>{let r=$(`div`,n);return r.append($(`dt`,``,e),t),r},a=$(`dd`,``);a.append(this.whereName,this.whereAt);let o=$(`dd`,``);o.append(this.when,this.hour),this.armyCell.append($(`dt`,``),this.army),r.append(i(`Что`,this.what),i(`Где`,a),i(`Когда`,o),this.armyCell);let s=$(`div`,`cg-depth`),c=$(`button`,`cg-depth-btn`,`Подробнее`),l=$(`button`,`cg-depth-btn`,`Источники`);c.type=`button`,l.type=`button`,c.setAttribute(`aria-expanded`,`false`),c.addEventListener(`click`,()=>{let e=this.root.classList.toggle(`cg-brief`);c.textContent=e?`Подробнее`:`Кратко`,c.setAttribute(`aria-expanded`,String(!e)),this.rectsStale=!0,this.touched()}),l.addEventListener(`click`,()=>this.onSources()),s.append(c,l),this.root.classList.add(`cg-brief`),this.film.append(this.cap,s,this.air,r);let u=$(`div`,`cg-load-in`),d=$(`div`,`cg-load-bar`);d.append(this.bar),u.append($(`div`,`cg-kick`,oh),$(`div`,`cg-load-name`,t.pkg.title),d,this.loadNote),this.loader.append(u),this.hint.textContent=matchMedia(`(pointer: coarse)`).matches?`Вбок — облёт · вверх — по фильму`:`Тяните глобус — облёт · колесо — по фильму · пробел — пуск`,this.waitLine.hidden=!0,this.waitLine.setAttribute(`role`,`status`),this.root.append(this.canvas,$(`div`,`cg-grade`),$(`div`,`cg-grain`),this.labels,this.title,n,this.quote,this.film,this.hint,this.timeline,this.lessonExit,this.waitLine,this.loader),e.append(this.root),addEventListener(`resize`,()=>{this.rectsStale=!0})}get element(){return this.root}stale(){this.rectsStale=!0}progress(e){this.bar.style.transform=`scaleX(${Math.min(1,Math.max(.04,e)).toFixed(3)})`}ready(){this.root.classList.add(`cg-ready`),setTimeout(()=>this.loader.remove(),900),this.rectsStale=!0}fail(e){this.loader.classList.add(`cg-failed`),this.loadNote.textContent=e}wait(e){this.waitLine.textContent=e??``,this.waitLine.hidden=!e}touched(){this.hint.classList.add(`cg-off`)}set(e,t){this.cache.get(e)!==t&&(this.cache.set(e,t),e.textContent=t)}update(e){let t=e.key,n=t.chapter;if(e.chapterIndex!==this.shownChapter){this.shownChapter=e.chapterIndex,this.set(this.kick,`Глава ${Qp(n.order)} из ${Qp(this.ix.chapters.length)} · ${n.subtitle}`),this.set(this.h1,n.title),this.set(this.sub,n.dateDisplay);let t=n.sensorySummary.weather;if(this.air.replaceChildren(),t){let e=document.createElement(`b`);e.textContent=`Погода`,this.air.append(e,t)}this.rectsStale=!0}t.index!==this.shownKey&&(this.shownKey=t.index,this.air.hidden=!n.sensorySummary.weather||e.where.name!==n.place.name,this.set(this.cap,e.caption),this.set(this.what,e.what),this.set(this.whereName,e.where.modernName?`${e.where.name} · ныне ${e.where.modernName}`:e.where.name),this.setQuote(e.quote),this.rectsStale=!0),this.revealQuote(e);let r=e=>(e*e*(3-2*e)).toFixed(3);this.title.style.opacity=r(e.chapterTitles),this.title.style.setProperty(`--cg-in`,r(e.chapterTitles)),this.cap.style.opacity=this.what.style.opacity=this.whereName.style.opacity=r(e.titles),this.cap.style.setProperty(`--cg-in`,r(e.titles)),this.air.style.opacity=r(e.titles),this.set(this.whereAt,Xp(e.at.lat,e.at.lng)),this.set(this.when,e.when),this.set(this.hour,e.hour??``),this.hour.hidden=!e.hour;let i=e.strength;if(this.armyCell.hidden=!i,i){let e=this.armyCell.firstElementChild,t=this.ix.pkg.strengthCounter;this.set(e,t?.label??``);let n=Yp(i.total),r=`${n}|${i.main}`;if(this.cache.get(this.army)!==r){this.cache.set(this.army,r);let e=document.createElement(`small`);e.textContent=`${t?.mainLabel??``} ${Yp(i.main)}`,this.army.replaceChildren(n,e)}}}setQuote(e){if(this.quoteNode=e?.excerpt?e:null,this.quote.hidden=!this.quoteNode,this.hint.classList.toggle(`cg-yield`,!!this.quoteNode),this.words=[],this.shownWords=-1,!this.quoteNode)return;let t=this.quoteNode.excerpt,n=this.quoteNode.date;this.quoteText.replaceChildren(),this.quoteText.lang=t.translation?`ru`:t.lang,(t.translation?.text??t.text).split(`
`).forEach((e,t)=>{t&&this.quoteText.append(document.createElement(`br`));for(let t of e.split(/\s+/).filter(Boolean)){let e=document.createElement(`span`);e.textContent=t,this.words.push(e),this.quoteText.append(e,` `)}});let r=n.precision===`year`?`${n.start.slice(0,4)} г.`:n.precision===`day`||n.precision===`hour`?_(n.start,n.end,` г.`,this.ix.dual):v(n.start,n.end,` г.`,this.ix.dual);this.quoteBy.textContent=`${[t.speaker,t.addressee].filter(Boolean).join(` — `)}${t.speaker?` · `:``}${r}`,this.quote.setAttribute(`aria-label`,`${t.translation?.text??t.text} — ${this.quoteBy.textContent}. Открыть источник`)}revealQuote(e){if(!this.quoteNode)return;this.quote.style.opacity=e.titles.toFixed(3);let t=this.words.length,n=e.flight>0?t:Math.round(S((e.held-.06)/.5)*t);n!==this.shownWords&&(this.shownWords=n,this.words.forEach((e,t)=>e.classList.toggle(`cg-up`,t<n)),this.quoteBy.classList.toggle(`cg-up`,n>=t))}keep(){if(!this.rectsStale)return this.rects;this.rectsStale=!1,this.quote.style.top=this.narrow.matches?`${Math.round(this.title.getBoundingClientRect().bottom+12)}px`:``;let e=[];for(let t of[this.kick,this.h1,this.sub,this.cap,this.air,this.film.lastElementChild,this.timeline,this.top,this.quote]){if(!t||t.hidden||getComputedStyle(t).visibility===`hidden`)continue;let n=t.getBoundingClientRect();n.width&&n.height&&e.push({x:n.left-8,y:n.top-6,w:n.width+16,h:n.height+12})}if(getComputedStyle(this.timeline).visibility!==`hidden`){let t=this.timeline.getBoundingClientRect();e.push({x:0,y:t.top-10,w:innerWidth,h:innerHeight-t.top+10})}return e.push(...this.extraKeep()),this.rects=e}},ch=class{ix;act;track=document.createElement(`div`);done=document.createElement(`i`);head=document.createElement(`i`);play=document.createElement(`button`);now=document.createElement(`div`);spans=[];chapter=-1;playing=null;lastT=-1;constructor(e,t,n){this.ix=t,this.act=n,this.play.type=`button`,this.play.className=`cg-play`,this.play.append(document.createElement(`i`)),this.play.addEventListener(`click`,()=>{n.touched(),n.toggle()}),this.track.className=`cg-track`,this.track.tabIndex=0,this.track.setAttribute(`role`,`slider`),this.track.setAttribute(`aria-label`,`Линия времени`),this.track.setAttribute(`aria-valuemin`,`0`),this.track.setAttribute(`aria-valuemax`,`100`);let r=document.createElement(`div`);r.className=`cg-line`,this.done.className=`cg-done`,this.head.className=`cg-head`,r.append(this.done);for(let e of t.beats){let t=document.createElement(`i`);t.className=e.beatInChapter?`cg-tick`:`cg-tick cg-tick-ch`,t.style.left=`${(e.t*100).toFixed(3)}%`,r.append(t)}let i=document.createElement(`i`);i.className=`cg-tick cg-tick-ch`,i.style.left=`100%`,r.append(i),r.append(this.head);let a=document.createElement(`div`);a.className=`cg-spans`;let o=t.chapters.map(e=>[e.date.start.slice(0,4),(e.date.end??e.date.start).slice(0,4)]),s=new Set(o.flat()).size===1;t.chapters.forEach((e,t)=>{let r=document.createElement(`button`);r.type=`button`,r.className=`cg-span`,r.style.flex=`${(e.timelineEnd-e.timelineStart).toFixed(4)} 1 0`;let i=document.createElement(`b`);i.textContent=e.title;let c=document.createElement(`small`),l=e.dateDisplay.replace(/\s*\d{4}\s*г\.$/,``);c.textContent=s||t>0&&o[t-1][1]===o[t][0]||l===e.dateDisplay?l:`${o[t][0]} · ${l}`,r.append(i,c),r.addEventListener(`pointerdown`,e=>e.stopPropagation()),r.addEventListener(`click`,()=>{n.touched(),n.fly(e.timelineStart)}),a.append(r),this.spans.push(r)}),this.track.append(r,a),this.now.className=`cg-now`,e.append(this.play,this.track,this.now),this.bind(r)}bind(e){let t=t=>{let n=e.getBoundingClientRect();return Math.min(1,Math.max(0,(t.clientX-n.left)/n.width))},n=null;this.track.addEventListener(`pointerdown`,e=>{e.button||(this.track.setPointerCapture(e.pointerId),n={x:e.clientX,time:performance.now(),moved:!1},this.track.classList.add(`cg-held`),this.act.touched())}),this.track.addEventListener(`pointermove`,e=>{n&&(Math.abs(e.clientX-n.x)>3&&(n.moved=!0),n.moved&&this.act.scrub(t(e)))}),this.track.addEventListener(`pointerup`,e=>{if(!n)return;let r=!n.moved&&performance.now()-n.time<400;n=null,this.track.classList.remove(`cg-held`),r&&this.act.fly(t(e))}),this.track.addEventListener(`pointercancel`,()=>{n=null,this.track.classList.remove(`cg-held`)}),addEventListener(`keydown`,e=>{let t=e.target?.tagName;if(!(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)&&(t!==`BUTTON`||e.key!==` `&&e.key!==`Enter`)){if(e.key===`ArrowRight`||e.key===`ArrowDown`||e.key===`PageDown`)this.act.step(1);else if(e.key===`ArrowLeft`||e.key===`ArrowUp`||e.key===`PageUp`)this.act.step(-1);else if(e.key===`Home`)this.act.fly(0);else if(e.key===`End`)this.act.fly(1);else if(e.key===` `||e.key===`k`||e.key===`л`)this.act.toggle();else return;e.preventDefault(),this.act.touched()}})}update(e,t){if(e.t!==this.lastT){this.lastT=e.t;let t=`${(e.t*100).toFixed(3)}%`;this.done.style.width=t,this.head.style.left=t,this.track.setAttribute(`aria-valuenow`,(e.t*100).toFixed(1))}if(e.chapterIndex!==this.chapter){this.chapter=e.chapterIndex,this.spans.forEach((e,t)=>{e.classList.toggle(`cg-past`,t<this.chapter),e.classList.toggle(`cg-here`,t===this.chapter)});let t=this.ix.chapters[this.chapter];this.now.textContent=`${Qp(t.order)} · ${t.title}`,this.track.setAttribute(`aria-valuetext`,`Глава ${t.order}. ${t.title}. ${t.dateDisplay}`)}t!==this.playing&&(this.playing=t,this.play.classList.toggle(`cg-playing`,t),this.play.setAttribute(`aria-label`,t?`Пауза`:`Пуск`))}},lh=(function(){let e=typeof document<`u`&&document.createElement(`link`).relList;return e&&e.supports&&e.supports(`modulepreload`)?`modulepreload`:`preload`})(),uh=function(e,t){return new URL(e,t).href},dh={},fh=function(e){return e.pathname.endsWith(`.css`)},ph=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},mh=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=uh(t,n);let r=s(t),i=fh(r);return ph(dh,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:lh,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{let i=a=>{t.removeEventListener(`load`,i),t.removeEventListener(`error`,i),a.type===`error`?n(Error(`Unable to preload CSS for ${r}`)):e(a)};t.addEventListener(`load`,i),t.addEventListener(`error`,i)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},hh=e=>Number(e.slice(0,2))*60+Number(e.slice(-2)),gh=[`battles`,`people`],_h=[`battles`,`people`,`army`,`lessons`],vh=[`people`,`synchrony`];function yh(e,t,n,r){let i=document.getElementById(`chrono`);if(!i)return;let a=He(t.grounds),o=new sh(i,e),s=new im(o.element,o.path,o.tabs),c=e.chapters.find(e=>`#${e.id}`===location.hash),u=Gm(location.hash),d=new Ne(e,c?c.timelineStart:0),f,p=null,m=null,h=!0,g=()=>{o.touched(),h=!0};try{f=new Rp(o.canvas,e,{textures:window.__CHRONO_TEX??`tex/`,rivers:r,labels:o.labels,pick:e=>p?.openAt(e),swipe:e=>m?.drag(e),swipeEnd:e=>m?.dragEnd(e),pickFigure:e=>p?.go(e.kind===`person`?{kind:`person`,id:e.id}:e.kind===`unit`?{kind:`unit`,id:e.id}:{kind:`event`,id:e.id}),pickBattleUnit:(t,n)=>{e.need(`army`).then(()=>p?.go(t.unitId&&e.forces.has(t.unitId)?{kind:`unit`,id:t.unitId}:{kind:`battle`,id:n.id}),()=>{})},spot:e=>qe(e),tap:()=>Ke()})}catch(e){console.error(e),o.fail(`Браузер не дал трёхмерную графику (WebGL). Откройте страницу в другом браузере или включите аппаратное ускорение.`);return}let v=matchMedia(`(max-width:760px),(max-aspect-ratio:4/5)`),y=new Set([...e.fields.values()].flatMap(e=>e.sides)),b=e.pkg.factions.filter(e=>y.has(e.id)).map(e=>({name:e.label,colour:`#${$d[e.color].toString(16).padStart(6,`0`)}`})),x=null,S=e=>a.some(t=>t.battleId===e),C=``,w=e=>{if(location.hash!==e)try{history.replaceState(null,``,e)}catch{}},T=0,E=0,D=()=>{let e=f.battle;if(!x||!e)return;let t=performance.now();if(t-T<500){E||=window.setTimeout(()=>{E=0,D()},520-(t-T));return}T=t;let n=(Math.floor(F.value)%1440+1440)%1440;w(`#ground-${e.id}-${String(Math.floor(n/60)).padStart(2,`0`)}${String(n%60).padStart(2,`0`)}${C?`-${C}`:``}`)},O={left:0,right:0,bottom:0},k=()=>{let e=s.size,t=F.strip.getBoundingClientRect(),n=t.height?Math.max(0,innerHeight-t.top):0;O=e?e.side?{left:0,right:e.w,bottom:n}:{left:0,right:0,bottom:Math.max(n,e.h)}:{left:0,right:0,bottom:n},f.setFieldInset(0,n),f.setInset(e?.side?e.w:0,e&&!e.side?e.h:0),o.stale(),h=!0},A=()=>{requestAnimationFrame(k)};s.onLayout=A;let j=()=>{let e=f.battle,t=[];e&&(t.push({label:`Глобус`,go:()=>he(),keep:!0},{label:e.name}),S(e.id)?t.push({label:`План`,pressed:!x,go:()=>{oe(),g()}},{label:`Земля 1:1`,pressed:!!x,go:()=>{ae(),g()}}):t.push({label:`План`,pressed:!0},{label:`Земля 1:1`,pressed:!1,wip:`Земля 1:1 для этого сражения — в работе: пока есть план по часам`})),s.setPath(t,o.home??void 0)},M=()=>{j(),s.refresh(),A()},N=NaN,ee=e=>{let t=f.battle;return t?l(t.date.start)+Math.floor(e/1440)+(e%1440+1440)%1440/1440:NaN},te=t=>{let n=ee(t);if(Number.isNaN(n)||Math.floor(n)===Math.floor(N))return;N=n;let r=e.tOfDay(n);d.scrubTo(r),p?.update(Me(e,r))},P=e=>{N=NaN,te(e),s.open(`sync`)},re=0,ie=null,ae=(t=!1)=>{let n=f.battle,r=n?a.find(e=>e.battleId===n.id):void 0;if(!n||!r||x)return;if(!ie||!e.has(..._h)){let r=++re;o.wait(`Поднимается земля 1:1…`),Promise.all([e.need(..._h),mh(()=>import(`./view-B0qfD3gv.js`).then(e=>{ie=e}),__vite__mapDeps([0]),import.meta.url)]).then(()=>{r===re&&f.battle===n&&(o.wait(null),ae(t))},e=>{console.error(e),r===re&&o.wait(`Земля не загрузилась: проверьте соединение`)});return}s.close(),F.setLive({toggle:()=>x?.toggleLive()}),x=new ie.FieldView({renderer:f.renderer,host:o.element,ix:e,battle:n,ground:r,textures:window.__CHRONO_TEX??`tex/`,minutes:F.value,onMinute:e=>F.setMinutes(e),audio:window.__CHRONO_AUDIO??`audio/`,lesson:e=>Ie(e),phase:e=>ue(e),perspective:C||void 0,onPerspective:e=>{C=e,D()},sameTime:e=>P(e),inset:()=>O,strip:F.slot,seconds:F.seconds,tools:o.tools,playing:e=>F.showPlaying(e),sheet:e=>{e?s.open(`pick`):s.current===`pick`&&s.close()},onClean:e=>{e&&s.close(),A()}}),o.element.classList.add(`cg-on-ground`),x.setLesson(Fe),M();let i=x;i.load().then(()=>{if(x===i&&(Te(),we?.ground(i.world)),x!==i)return;let e=i.panels;s.add({id:`view`,label:`Вид и слои`,short:`Вид`,order:40,panel:e.card,shown:()=>!!x,hint:`Куда смотреть, слои, мерка, качество картинки, воздух этого часа`}),s.add({id:`pick`,label:`Запись`,order:70,panel:e.pick,transient:!0,close:()=>x?.unpick()}),e.lesson&&s.add({id:`ground-lesson`,label:`Урок`,order:20,panel:e.lesson,shown:()=>!!x,hint:`Урок на земле: чьими глазами, что видно отсюда, что скрыто, что знали только из донесений`}),M(),D(),se?.open?i.setTactics(!0):t&&i.setFilm(!0,`start`)}).catch(e=>{console.error(e),oe(),o.stale()})},oe=()=>{if(re++,o.wait(null),x){for(let e of[`view`,`pick`,`ground-lesson`])s.remove(e);F.setLive(null),we?.ground(null),x.dispose(),x=null,o.element.classList.remove(`cg-on-ground`),f.battle&&w(`#plan-${f.battle.id}`),f.resize(),M(),h=!0}},F=new lm(o.element,e.dual,b,{minutes:e=>{f.battleMinutes=e,x?.setMinutes(e),se?.update(e),D(),te(e),Te(),h=!0},details:e=>p?.go({kind:`battle`,id:e}),touched:g,phases:()=>s.open(`hours`)}),se=null,ce=null,le=()=>ce??=mh(async()=>{let{mountTactics:e}=await import(`./tactics-CkPnUTYs.js`);return{mountTactics:e}},__vite__mapDeps([1]),import.meta.url).then(({mountTactics:t})=>{let n=t(o.element,e,{layer:e=>{tf.on=e,x?.setTactics(e),g()},focus:e=>{tf.focus=e,g()},seek:e=>{F.setMinutes(e),g()}});return s.add({...n.sheet(),order:45,more:()=>!0}),se=n},e=>{throw ce=null,e}),ue=e=>{F.step(e),g()},de=0,fe=!1,pe=(t,n,r)=>{let i=()=>{me(t,n),r?.eyes!==void 0&&(C=r.eyes),(r?.ground||r?.film)&&f.battle?.id===t&&ae(!!r.film)},a=++de;se&&e.has(...gh)?i():(o.wait(`Загружается план сражения…`),fe=!0,Promise.all([e.need(...gh),le()]).then(()=>{a===de&&(fe=!1,o.wait(null),i())},e=>{console.error(e),a===de&&(fe=!1,o.wait(`План не загрузился: проверьте соединение`))}))},me=(t,n)=>{let r=e.battles.get(t);r&&(f.release(),d.scrubTo(e.tOfDay(l(r.date.start)+.5)),oe(),s.close(),f.setBattle(r,F.show(r,n?hh(n):void 0)),Te(),Oe?.hide(),_e.set(null,[]),N=NaN,te(F.value),se?.set(r),se?.update(F.value),o.element.classList.add(`cg-in-field`),ge.set(f.currentLevel,f.following),w(`#plan-${r.id}`),M(),h=!0)},he=()=>{de++,fe=!1,o.wait(null),se?.set(null),N=NaN,oe(),f.setBattle(null),F.hide(),o.element.classList.remove(`cg-in-field`);let t=e.chapters[d.frame.chapterIndex];t&&w(`#${t.id}`),be?.current&&be.show(be.current,!0),M(),h=!0},ge=new Kp(o.element,e,{level:e=>{f.battle&&he(),f.setLevel(e),ge.set(e,f.following),h=!0},follow:e=>{f.battle&&he(),f.follow(e),ge.set(f.currentLevel,f.following),h=!0},touched:g,...a.length?{ground:()=>pe(a[0].battleId,void 0,{ground:!0})}:{}}),_e=new Hf;f.addLayer(_e.group);let ve=t=>e.pkg.factions.find(e=>e.id===t)?.color??`parchment`,ye=t=>{t!==void 0&&Number.isFinite(t)&&Math.floor(t)!==Math.floor(d.frame.day)&&(f.battle&&he(),f.release(),d.flyTo(e.tOfDay(Math.floor(t)+.5)),h=!0)},be=null,xe=null,Se=document.createElement(`p`);Se.className=`cg-sheet-wait`,Se.textContent=`Загружается…`;let I=()=>xe??=Promise.all([e.need(...ne),mh(()=>import(`./links-OYOPpyRj.js`),__vite__mapDeps([2]),import.meta.url)]).then(([,{mountLinks:t}])=>{let n=t(o.element,e,{go:(t,n,r)=>{let i=n.basis.from!==void 0&&Number.isFinite(n.basis.from)?n.basis.from:r.from;switch(t.kind){case`chapter`:{let n=e.chapters.find(e=>e.id===t.id);return n&&(f.battle&&he(),f.release(),d.flyTo(n.timelineStart),h=!0),!0}case`battle`:return f.battle?.id!==t.id&&pe(t.id),!0;case`line`:{let t=n.relation===`line-of`?e.battles.get(n.basis.record.split(`/`)[1]??``):void 0;return t&&(f.battle?.id===t.id?F.setMinutes(Number(n.basis.note.slice(0,2))*60+Number(n.basis.note.slice(3,5))):pe(t.id,n.basis.note?.slice(0,5))),!0}case`lesson`:{let n=e.pkg.lessons?.find(e=>e.id===t.id);return n?.kind===`ground`&&n.battleId&&a.some(e=>e.battleId===n.battleId)&&(f.battle?.id===n.battleId?ae():pe(n.battleId,n.minute,{ground:!0})),!0}case`person`:{ye(i);let n=e.personAt(t.id,i??d.frame.day)?.at;return n&&f.glance(n.lat,n.lng),h=!0,!0}case`place`:case`node`:case`event`:case`fire`:case`region`:return ye(i),r.at&&f.glance(r.at.lat,r.at.lng),h=!0,!0;default:return!0}},arcs:(e,t)=>{_e.set(f.battle?null:e,t.map(e=>({lat:e.at.lat,lng:e.at.lng,color:e.to.kind===`person`||e.to.kind===`unit`?ve(e.side):e.to.kind===`place`?`gold`:`parchment`}))),h=!0},read:e=>{let t=e.kind===`node`?{kind:`doc`,id:e.id}:e.kind===`person`||e.kind===`unit`||e.kind===`battle`||e.kind===`event`?{kind:e.kind,id:e.id}:null;t&&p?.go(t)},touched:g},{subject:()=>{if(f.battle)return{kind:`battle`,id:f.battle.id};let t=d.frame,n=Math.floor(t.day);if(f.following?.kind===`person`)return{kind:`person`,id:f.following.id};let r=[...e.fields.values()].find(e=>l(e.date.start)<=n&&n<=l(e.date.end??e.date.start));return r?{kind:`battle`,id:r.id}:{kind:`chapter`,id:t.key.chapter.id}},launcher:!1});return n.element.querySelector(`.cg-links-close`)?.addEventListener(`click`,()=>{s.current===`links`&&s.close()}),be=n,s.renew(`links`),n},e=>{throw xe=null,e}),Ce=e=>{I().then(t=>{t.show(e),t.current&&s.open(`links`)},()=>{})},we=null,Te=()=>we?.moment({chapterId:d.frame.key.chapter.id,battleId:f.battle?.id??null,minute:f.battle?F.value:0}),L=()=>{Re[n]&&Promise.all([fetch((window.__CHRONO_TEX??`tex/`)+Re[n]).then(e=>e.ok?e.json():null),mh(()=>import(`./finds-DLDAVmJQ.js`),[],import.meta.url),mh(()=>import(`./finds-BbCO49xt.js`),__vite__mapDeps([3]),import.meta.url)]).then(([t,{readFinds:n},{mountFinds:r}])=>{let i=n(t);i.length&&(we=r(o.element,e,i,{camera:f.camera,canvas:o.canvas,heightKm:()=>f.battle?0:f.distanceKm,next:e=>Ce(e),dirty:()=>{h=!0},busy:()=>!!Ee||!!Oe?.open}),Te(),x&&we.ground(x.world))}).catch(()=>{})},Ee=null;o.element.addEventListener(`click`,e=>{if(!Ee||e.target?.closest(`button,a,input,select,textarea,aside,section,nav,header,footer`))return;let t=x?x.world.touch(e.clientX,e.clientY):Uf(f.camera,o.canvas,e.clientX,e.clientY);t&&Ee(t)},!0);let R=null,z=()=>{let e=x?.world.relief;if(!e||!R)return null;let{sight:t,where:n}=R;return(r,i)=>{let a=e.toLocal(r.lat,r.lng),o=e.toLocal(i.lat,i.lng);if(!e.contains(a.x,a.z)||!e.contains(o.x,o.z))return null;let s=t(e,null,a.x,a.z,r.above,o.x,o.z,i.above);return{visible:s.visible,blocker:s.blocker,where:n(s),hiddenAt:s.at>=1e3?`${(s.at/1e3).toFixed(1).replace(`.`,`,`)} км`:`${Math.round(s.at/10)*10} м`}}},De=()=>{Promise.all([Ae(),e.need(`lessons`),x?mh(()=>import(`./sight-FNJSsVIZ.js`).then(e=>{R=e}),[],import.meta.url):null]).then(([t])=>{let n=f.battle,r=new Map((e.pkg.lessons??[]).filter(e=>e.battleId===n?.id).flatMap(e=>(e.perspectives??[]).filter(e=>e.who).map(e=>[e.who,e.eye])));t.next({t:d.t,battleId:n?.id??null,see:z(),eyeAbove:e=>r.get(e.who)??1.7}),g()},()=>{})},Oe=null,ke=null,Ae=()=>ke??=Promise.all([e.need(...vh),mh(()=>import(`./pause-BaaupN3C.js`),__vite__mapDeps([2]),import.meta.url)]).then(([,{mountPauses:t}])=>Oe=t(o.element,e,{pause:()=>{d.pause(),h=!0},play:()=>{d.play(),h=!0},pickOnGlobe:e=>{Ee=e,o.element.classList.toggle(`cg-pause-pick`,!!e)},glance:(e,t)=>{f.glance(e,t),h=!0},mark:(e,t)=>{_e.set(e??t,t?[{lat:t.lat,lng:t.lng,color:`gold`}]:[]),h=!0},links:e=>Ce(e),lesson:()=>Fe,touched:g})),je=new em(e,a.map(e=>({battleId:e.battleId,name:e.name})),{chapter:t=>{s.close(),f.battle&&he(),f.release(),d.flyTo(e.chapters[t].timelineStart),g()},plan:e=>{pe(e),g()},ground:(e,t,n)=>{pe(e,n,{ground:!0,eyes:t??``}),g()},lessons:()=>s.open(`lessons`),follow:e=>{f.battle&&he(),v.matches&&s.close(),f.follow({kind:`person`,id:e}),ge.set(f.currentLevel,f.following),g()},person:e=>p?.go({kind:`person`,id:e}),place:(e,t)=>{f.battle&&he(),v.matches&&s.close(),f.flyFree(e,t,220,38),g()}});s.add({id:`contents`,label:`Что посмотреть`,short:`Обзор`,order:10,more:()=>!!f.battle,panel:je.element,hint:`Главы фильма, поля по часам, земля 1:1, уроки — и как управлять камерой`,open:()=>{je.render({chapter:d.frame.chapterIndex,battle:f.battle?.id??null,ground:!!x,following:f.following?.kind===`person`?f.following.id:null}),we&&je.element.append(we.counter)}}),s.add({id:`links`,label:`Связи`,order:47,more:()=>!0,panel:()=>be?.element??Se,hint:`С чем связано то, что на экране: люди, места, документы, сражения`,open:()=>{I().then(e=>{s.current===`links`&&!e.current&&e.toggle()},()=>{Se.textContent=`Связи не загрузились: проверьте соединение`})},close:()=>be?.hide()});let Pe=(e,t)=>()=>p?.toggle(!0,s.button(e)??void 0,t);s.add({id:`lessons`,label:`Урок`,order:20,panel:()=>p?.element,room:!0,shown:()=>!x?.panels.lesson,hint:`Уроки за три минуты: вид с земли, другой взгляд в тот же час, оригинал, вывод учеников`,open:Pe(`lessons`,{kind:`index`,what:`lessons`}),close:()=>p?.toggle(!1)}),s.add({id:`hours`,label:`Часы боя`,short:`Часы`,order:30,panel:F.element,shown:()=>F.active,hint:`Фаза этого часа, все фазы по часам, ключ плана`,open:()=>requestAnimationFrame(()=>F.reveal())}),s.add({id:`sync`,label:`В это же время`,short:`Сейчас`,order:50,more:()=>!!f.battle,panel:()=>p?.element,room:!0,hint:`Что ещё происходило в этот момент: документы, свидетели, отклики со всех мест (клавиша S)`,open:Pe(`sync`,{kind:`day`}),close:()=>p?.toggle(!1)}),s.add({id:`library`,label:`Библиотека`,order:60,more:()=>!0,panel:()=>p?.element,room:!0,hint:`Читальный зал: учебник, статьи, архив, атлас эпохи`,open:Pe(`library`,{kind:`index`,what:`textbook`}),close:()=>p?.toggle(!1)}),p=new Km(o.element,s.button(`sync`),e,{glance:(e,t)=>f.glance(e,t),inset:()=>A(),pins:(e,t)=>{f.setPins(e,t),f.measureLabels()},touched:g,seekDay:t=>{f.battle&&he(),f.release(),d.flyTo(e.tOfDay(t)),h=!0},follow:e=>{f.battle&&he(),f.follow(e),ge.set(f.currentLevel,f.following),v.matches&&s.close(),h=!0},route:e=>{f.setRoute(e),h=!0},battle:(e,t)=>pe(e,t),ground:(e,t,n)=>{oe(),s.close(),pe(e,t,{ground:!0,eyes:n})},textures:window.__CHRONO_TEX??`tex/`}),p.onState=(e,t)=>s.mark(e?t.kind===`day`?`sync`:t.kind===`index`&&t.what===`lessons`&&!x?.panels.lesson?`lessons`:`library`:null);let Fe=!1;function Ie(e=!Fe){Fe=e,o.element.classList.toggle(`cg-lesson`,e),o.lessonButton.setAttribute(`aria-pressed`,String(e)),f.lesson=e,f.measureLabels(),e&&s.close(),x?.setLesson(e),A(),o.stale(),g()}o.lessonButton.addEventListener(`click`,()=>Ie()),s.extras=()=>{let e=[],t=o.tools.querySelector(`.cg-g-clean`);return t&&e.push({label:`Только поле`,run:()=>t.click()}),e.push({label:`Проектор (крупно, для класса)`,run:()=>Ie(!0)}),o.home&&e.push({label:`← Subhasta`,run:()=>{},href:o.home.href}),e};let Le=matchMedia(`(pointer: coarse)`).matches,ze=document.createElement(`button`);ze.type=`button`,ze.className=`cg-tool cg-free-btn`;let Be=e=>{ze.textContent=e?`↺ К фильму`:`Облёт`,ze.setAttribute(`aria-pressed`,String(e)),ze.title=e?`Вернуть камеру фильма (Esc)`:`Свободная камера: тяните Землю, колесом или щипком — ближе, двойным касанием — перелёт; камера остаётся там, где её оставили`};Be(!1),ze.addEventListener(`click`,()=>{f.freeFlight?f.leaveFree():f.enterFree(),g()}),o.tools.prepend(ze);let Ve=document.createElement(`p`);Ve.className=`cg-free-hint`,Ve.setAttribute(`aria-live`,`polite`),Ve.textContent=Le?`Облёт: ведите — вращать Землю · щипок — ближе · двумя пальцами — повернуть и наклонить · двойное касание — перелёт`:`Облёт: тяните — вращать Землю · колесо — ближе · правой кнопкой — повернуть и наклонить · двойной щелчок — перелёт · Esc — к фильму`,o.element.append(Ve);let Ue=0,We=document.createElement(`section`);We.className=`cg-spotcard`,We.hidden=!0,We.setAttribute(`role`,`dialog`),o.element.append(We);let Ge=null;function Ke(){Ge&&(Ge=null,f.spots.active=null,We.hidden=!0,h=!0)}function qe(t){Ge=t,f.spots.active=t.id;let n=t.battleId?e.fields.get(t.battleId):void 0,r=t.chapter===void 0?void 0:e.chapters[t.chapter];f.flyFree(t.lat,t.lng,n?Math.max(60,n.extentKm*12):180,40);let i=n?.name??r?.title??t.name,a=document.createElement(`p`);a.className=`cg-spotcard-kick`,a.textContent=[r?`Глава ${Qp(r.order)} «${r.title}»`:``,n?_(n.date.start,n.date.end,` г.`,e.dual):r?.dateDisplay??``].filter(Boolean).join(` · `);let o=document.createElement(`h3`);o.textContent=i;let c=document.createElement(`button`);c.type=`button`,c.className=`cg-spotcard-x`,c.textContent=`×`,c.setAttribute(`aria-label`,`Закрыть карточку`),c.addEventListener(`click`,()=>Ke());let u=document.createElement(`div`);u.className=`cg-spotcard-acts`;let p=(e,t,n=!1)=>{let r=document.createElement(`button`);r.type=`button`,r.textContent=e,n&&(r.className=`cg-spotcard-go`),r.addEventListener(`click`,()=>{t(),g()}),u.append(r)};n&&S(n.id)&&p(`Земля 1:1`,()=>{Ke(),pe(n.id,void 0,{ground:!0})},!0),n&&p(`План по часам`,()=>{Ke(),pe(n.id)}),p(`В это же время`,()=>{f.release(),d.flyTo(n?e.tOfDay(l(n.date.start)+.5):r.timelineStart),s.open(`sync`)}),r&&p(`Глава фильма`,()=>{Ke(),f.leaveFree(),d.flyTo(r.timelineStart)});let m=document.createElement(`p`);m.className=`cg-spotcard-note`,m.textContent=n&&!S(n.id)?`Земля 1:1 — в работе.`:``,m.hidden=!m.textContent,We.replaceChildren(c,a,o,u,m),We.setAttribute(`aria-label`,i),We.hidden=!1,We.style.visibility=`hidden`,h=!0}let Je=()=>{if(!Ge)return;let e=f.spots.anchor(Ge.id);if(!e){We.style.visibility=`hidden`;return}let t=We.offsetWidth,n=We.offsetHeight,r=o.top.getBoundingClientRect().bottom+10,i=Math.min(innerWidth-t-10,Math.max(10,e.x-t/2)),a=e.y-n-26;a<r&&(a=e.y+26),We.style.transform=`translate3d(${Math.round(i)}px, ${Math.round(a)}px, 0)`,We.style.visibility=`visible`};f.onFree=e=>{o.element.classList.toggle(`cg-free`,e),Be(e),e?(Ve.classList.add(`cg-on`),clearTimeout(Ue),Ue=window.setTimeout(()=>Ve.classList.remove(`cg-on`),7e3)):(Ke(),Ve.classList.remove(`cg-on`)),ge.set(f.currentLevel,f.following),o.stale(),h=!0},o.lessonExit.addEventListener(`click`,()=>Ie(!1)),addEventListener(`keydown`,e=>{if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target?.closest?.(`input,textarea,select`))return;let t=e.key.toLowerCase();t===`h`||t===`р`?(Ie(),e.preventDefault()):(t===`l`||t===`д`)&&!x?(I().then(e=>e.toggle(),()=>{}),e.preventDefault()):e.key===`?`||e.key===`,`?(Oe?.open?Oe.hide():De(),e.preventDefault()):t===`escape`&&Fe?(Ie(!1),e.preventDefault()):t===`escape`&&f.freeFlight?(Ge?Ke():f.leaveFree(),e.preventDefault(),g()):(t===`pagedown`||t===`pageup`)&&f.battle&&!x&&(ue(t===`pagedown`?1:-1),e.preventDefault())}),o.onQuote=e=>p?.openNode(e),o.onSources=()=>s.open(`sync`);let Ye=document.createElement(`button`);Ye.type=`button`,Ye.className=`cg-tool cg-follow-chip`,Ye.hidden=!0,Ye.addEventListener(`click`,()=>{f.setLevel(`globe`),ge.set(f.currentLevel,f.following),g()}),o.tools.prepend(Ye);let Xe=``,Ze=()=>{let t=f.following,n=t?`${t.kind}:${t.id}`:``;if(n===Xe)return;Xe=n;let r=t?t.kind===`person`?e.roster.get(t.id)?.short??``:e.tracks.find(e=>e.id===t.id)?.label??``:``;Ye.hidden=!r;let i=document.createElement(`span`);i.className=`cg-long`,i.textContent=`Следую: `,Ye.replaceChildren(i,`${r} ×`),Ye.title=`Камера ведёт его по дням фильма, по записям пакета. Нажмите — отпустить камеру`,o.element.classList.toggle(`cg-following`,!!r),s.current===`contents`&&s.open(`contents`)};o.extraKeep=()=>{let e=[],t=s.rect;t&&e.push({x:t.left,y:t.top,w:t.width,h:t.height});for(let t of[ge.element,F.strip,be?.element,Oe?.element]){if(!t||t.hidden)continue;let n=t.getBoundingClientRect();n.width&&e.push({x:n.left-8,y:n.top-6,w:n.width+16,h:n.height+12})}return e},m=new ah(o.element,e,d,{touched:g,release:()=>f.release(),zoom:(e,t,n)=>{f.zoomBy(e,t,n),h=!0},field:()=>!!f.battle||f.freeFlight});let Qe=new ch(o.timeline,e,{scrub:e=>{f.release(),d.scrubTo(e)},fly:e=>{f.release(),d.flyTo(e)},step:e=>{f.release(),d.step(e)},toggle:()=>{f.release(),d.toggle()},touched:g}),$e=!1,et=new om(o.element,e,new Set(a.filter(e=>e.door!==!1).map(e=>e.battleId)),{watch:()=>{f.battle&&he(),p?.toggle(!1),f.release(),$e=!0,d.flyTo(0),g()},ground:e=>{d.pause(),p?.toggle(!1),pe(e,void 0,{film:!0}),g()}});o.canvas.addEventListener(`pointerdown`,g),addEventListener(`resize`,()=>{f.resize(),A(),h=!0}),o.canvas.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),o.fail(`Графика была сброшена системой. Обновите страницу.`)});let tt=-1,nt=performance.now(),rt=0,it=t=>{requestAnimationFrame(it);let n=Math.min(.1,(t-nt)/1e3);if(nt=t,!f.ready||x||($e&&!d.busy&&($e=!1,d.play(),h=!0),!h&&!d.busy&&!f.handActive&&!f.steering&&!f.refining))return;h=!1;let r=d.update(n);o.update(r),et.update(r,d.playing||$e),p?.update(r),be?.update(r.day),Oe?.update(r,d.playing),Te(),!ke&&d.playing&&Ae().catch(()=>{}),Qe.update(r,d.playing),f.draw(r,n,o.keep()),rt||(rt=Date.now(),L()),Ze(),Je(),ge.height(f.distanceKm),we?.frame(),r.chapterIndex!==tt&&(tt=r.chapterIndex,p?.open||f.battle||fe||w(`#${e.chapters[tt].id}`))};j(),f.load(e=>o.progress(e)).then(()=>{o.update(d.frame),p?.update(d.frame),Qe.update(d.frame,!1),et.update(d.frame,!1),o.ready(),u&&p?.go(u);let t=/^#links-([a-z]+)-([a-z0-9-]+)$/.exec(location.hash);t&&Ce({kind:t[1],id:t[2]});let n=/^#film(?:-([a-z][a-z0-9]*))?$/.exec(location.hash),r=n?a.find(e=>!n[1]||e.battleId===n[1]):void 0;r&&pe(r.battleId,void 0,{film:!0});let i=/^#ground(?:-([a-z][a-z0-9]*))?(?:-(\d{4}))?(?:-([a-z]+))?$/.exec(location.hash),s=/^#plan-([a-z][a-z0-9]*)(?:-(\d{4}))?$/.exec(location.hash),c=i?a.find(e=>!i[1]||e.battleId===i[1]):void 0;c?pe(c.battleId,i[2],{ground:!0,eyes:i[3]??``}):s&&e.fields.has(s[1])&&pe(s[1],s[2]),h=!0}).catch(e=>{console.error(e),o.fail(`Рельеф не загрузился. Проверьте соединение и обновите страницу.`)}),document.fonts.ready.then(()=>{f.measureLabels(),A(),h=!0}),requestAnimationFrame(it),window.__chrono={ix:e,clock:d,stage:f,room:p,dock:s,openSpot:qe,closeSpot:Ke,seek:e=>{d.scrubTo(e);for(let e=0;e<200;e++)d.update(.05);h=!0},field:pe,leaveField:he,get links(){return be},get pauses(){return Oe},get tactics(){return se},get firstFrame(){return rt},readyLinks:I,readyPauses:Ae,need:e.need,arcs:_e,finds:()=>we,ask:De,sameTime:P,ground:()=>x,openGround:ae,closeGround:oe,minutes:e=>F.setMinutes(e)}}var bh=document.getElementById(`chrono`);if(bh){let e=window.__CHRONO_ERA&&ze.eras[window.__CHRONO_ERA]?window.__CHRONO_ERA:ze.default,t=ze.eras[e],n=e=>fetch(e).then(t=>{if(!t.ok)throw Error(e);return t.json()});Promise.all([n(t.core),n(ze.world.rivers)]).then(([r,i])=>{let a=Le(r,e=>{let r=t.shelves[e];return r?n(r):Promise.resolve({})});if(location.hash===`#bench`)return Promise.all([a.need(...ne),mh(()=>import(`./bench-U1zhpHlC.js`),__vite__mapDeps([4]),import.meta.url)]).then(([,{startBench:e}])=>e(bh,a.pkg));yh(a,r,e,Bp(i))}).catch(e=>{console.error(e),bh.textContent=`Данные эпохи не загрузились. Проверьте соединение и обновите страницу.`})}export{Qe as $,lo as A,Oo as B,vn as C,at as D,ti as E,Qa as F,gt as G,pt as H,Ke as I,ea as J,li as K,Ps as L,Ye as M,G as N,no as O,Dr as P,Yi as Q,Ns as R,Mo as S,it as T,vt as U,Co as V,ec as W,Ts as X,Lo as Y,Ji as Z,ca as _,Qd as a,Ie as at,to as b,Cd as c,y as ct,jd as d,D as dt,rt as et,Od as f,w as ft,qi as g,u as gt,Fo as h,l as ht,$d as i,wr as it,So as j,Fs as k,Ed as l,S as lt,Sd as m,h as mt,$f as n,W as nt,Jd as o,F as ot,Md as p,_ as pt,Jo as q,tf as r,Sr as rt,qd as s,ne as st,Yp as t,U as tt,Dd as u,ee as ut,jo as v,Xi as w,Ui as x,K as y,Io as z};