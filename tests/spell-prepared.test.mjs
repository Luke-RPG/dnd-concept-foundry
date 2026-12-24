import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePrepared,normalizeUsedIds,prune,applyPicks,emptyCount} from '../.local-tests/compiled/engine/spells/prepared.js';
const known=[{itemId:'a',circle:1},{itemId:'b',circle:2}];
test('ADR-065 magias preparadas: normalização e poda',()=>{
  assert.deepEqual(normalizePrepared([{id:'1',itemId:'a',circle:1},{id:'1',itemId:'a',circle:1},{id:'2',itemId:'a',circle:11},{x:1}]),[{id:'1',itemId:'a',circle:1}]);
  assert.deepEqual(normalizeUsedIds(['x','x',3]),['x']);
  const e=[{id:'1',itemId:'a',circle:1},{id:'2',itemId:'a',circle:1},{id:'3',itemId:'a',circle:1},{id:'4',itemId:'zz',circle:1},{id:'5',itemId:'b',circle:1}];
  assert.deepEqual(prune(e,known,[0,2,1]).map(x=>x.id),['1','2']);});
test('ADR-065 mesma magia várias vezes, círculo maior e espaços vazios',()=>{
  let n=0;const id=()=>'n'+(++n);
  const r=applyPicks([],[[], ['a','a',''],['a','b']],known,[0,3,2],id);
  assert.deepEqual(r.errors,[]);assert.equal(r.entries.length,4);assert.deepEqual(r.entries.map(x=>[x.itemId,x.circle]),[['a',1],['a',1],['a',2],['b',2]]);
  assert.equal(emptyCount(r.entries,[0,3,2],1),1);assert.equal(emptyCount(r.entries,[0,3,2],2),0);
  const again=applyPicks(r.entries,[[],['a','a',''],['a','b']],known,[0,3,2],id);assert.deepEqual(again.entries.map(x=>x.id),r.entries.map(x=>x.id));
  assert.ok(applyPicks([],[[],['b']],known,[0,3],id).errors.length===1);assert.ok(applyPicks([],[[],['a','a','a','a']],known,[0,3],id).errors.length===1);});
