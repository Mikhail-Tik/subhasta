'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');

function createSite(){
  const writes=[],reads=[],localStorage={
    getItem(key){reads.push(key);return JSON.stringify(['2']);},
    setItem(key){writes.push(key);}
  };
  const site=vm.createContext({
    L10N:{lang:'ru'},NOW:'2026-12-15',location:new URL('https://example.org/'),TextEncoder,localStorage,
    window:{addEventListener(){}},document:{addEventListener(){}},esc:String
  });
  for(const name of ['data_onview','data_onview_museums','data_onview_foot','data_onview_walks',
    'onview_calendar','onview','onview_walks','onview_lens']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8'),site);
  }
  return {...vm.runInContext('({ovRoundFor,ovPlayWrite,ovPlayRead,ovMark,ovObservations,ovDecode,ovEncode,ovInviteText,ovQuizGuide,ovReplyText})',site),writes,reads};
}
const code='kzn-hermitage.kzn-annunciation~history~4~2026-12-26T12:00~kzn-nicholas~p1:kzn-meeting-place';

test('a fresh round does not read, copy or write personal answers, roles or invitation fields',()=>{
  const s=createSite(),p=s.ovDecode(code);
  const invitation=s.ovInviteText(p),reply=s.ovReplyText(p);
  assert.equal(s.ovRoundFor(p,true),undefined);
  const round=s.ovRoundFor(p,true,true);
  assert.equal(round.size,0);
  const values=['1','0','2'];
  for(const key of ['quiz.kzn-symbols','listing.kzn-meeting-place']){
    assert.deepEqual([...s.ovPlayRead(key,round)],[]);
    assert(s.ovPlayWrite(key,values,round));
    const detached=s.ovPlayRead(key,round);detached.pop();
    assert.deepEqual([...s.ovPlayRead(key,round)],values);
  }
  assert(s.ovMark('observations','0',true,round));
  assert.deepEqual([...s.ovObservations('observations',round)],['0']);
  assert.deepEqual(s.reads,[]);assert.deepEqual(s.writes,[]);
  assert.equal(s.ovRoundFor(s.ovDecode(code),true),round);
  assert.deepEqual(s.ovInviteText(p),invitation);assert.equal(s.ovReplyText(p),reply);
  assert.equal(s.ovEncode(p),code);
  assert.equal(s.ovRoundFor(p,true,true).size,0);
  assert.deepEqual([...s.ovPlayRead('quiz.kzn-symbols')],['2']);
});

test('a different plan starts empty even with identical canonical question keys',()=>{
  const s=createSite(),p=s.ovDecode(code);
  const reverse=s.ovDecode('kzn-annunciation.kzn-hermitage~history~4~2026-12-26T12:00~kzn-meeting-place~p1:kzn-nicholas');
  assert.equal(s.ovQuizGuide(reverse.stops).source.routeId,s.ovQuizGuide(p.stops).source.routeId);
  for(const [other,guest] of [
    [reverse,true],[p,false],[{...p,when:'2026-12-27T12:00'},true],[{...p,lensId:'art'},true],
    [{...p,capacity:8},true],[{...p,subject:'kzn-imperial-ball'},true],[{...p,programmes:[]},true],
    [{...p,copyId:'0123456789abcdef'},false]
  ]){
    const a=s.ovRoundFor(p,true,true);
    s.ovPlayWrite('quiz.kzn-symbols',['1'],a);
    const b=s.ovRoundFor(other,guest);
    assert.notEqual(a,b);assert.equal(b.size,0);
    s.ovPlayWrite('quiz.kzn-symbols',['0'],b);
    assert.equal(s.ovRoundFor(p,true).size,0);
  }
  assert.deepEqual(s.reads,[]);assert.deepEqual(s.writes,[]);
});
