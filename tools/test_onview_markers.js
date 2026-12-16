'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const site=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){}}});
for(const key of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
  'onview_calendar','onview','onview_globe']){
  const file=path.join(__dirname,'../src',key+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),site,{filename:file});
}
const {ovAll,OV_EVENTS,ovGlobeCounts,ovOrigin,ovDestination,ovRouteStart,ON_VIEW_PLACES}=
  vm.runInContext('({ovAll,OV_EVENTS,ovGlobeCounts,ovOrigin,ovDestination,ovRouteStart,ON_VIEW_PLACES})',site);
test('Each record counts once in each of its cities and only at the display when requested',()=>{
  for(const rows of [ovAll,ovAll.filter(w=>w.image),ovAll.filter(w=>w.pilot),OV_EVENTS,[]]){
    for(const displaysOnly of [false,true]){
      const counts=ovGlobeCounts(rows,displaysOnly);
      const keys=Object.keys(ON_VIEW_PLACES);
      for(const name of keys){
        const from=w=>!displaysOnly&&(ovOrigin(w)===name||ovRouteStart(w)===name);
        const to=w=>ovDestination(w)===name;
        const visits=rows.filter(w=>from(w)||to(w));
        const expected=visits.length?{count:visits.length,sale:visits.some(from),display:visits.some(to)}:undefined;
        assert.deepEqual(structuredClone(counts.get(name)),expected,name);
      }
      for(const key of counts.keys())assert(keys.includes(key),key);
    }
  }
});
test('Equal pin totals can switch between origin, display and both roles',()=>{
  for(const [origin,destination,sale,display] of [
    ['Moscow','Paris',true,false],['Paris','Moscow',false,true],['Moscow','Moscow',true,true]
  ]){
    const count=ovGlobeCounts([{origin,destination}]);
    assert.deepEqual({...count.get('Moscow')},{count:1,sale,display});
  }
});
