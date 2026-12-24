import test from 'node:test';
import assert from 'node:assert/strict';
import {raceFaces,overrideFaces,pendingLevels,dieValue,levelGrant,dropAbove} from '../.local-tests/compiled/engine/progression/hit-dice.js';
const G=(level,results)=>({id:'g'+level,source:'x',origin:'level',level,count:1,faces:8,results,policy:level===1?'first':'subsequent'});
test('ADR-065 dado de vida: faces da raça e troca por habilidade',()=>{
  assert.equal(raceFaces('<table><tr><td>Dado de vida</td></tr></table> Dado de vida | d10 | | Idade | x'),10);assert.equal(raceFaces('sem tabela'),null);
  assert.equal(overrideFaces(['ca +1 sorte\ndado-de-vida d12','dado-de-vida d10']),12);assert.equal(overrideFaces(['ca +1']),null);});
test('ADR-065 níveis pendentes, valor do dado e perda ao diminuir o nível',()=>{
  assert.deepEqual(pendingLevels(3,[G(1,[]),G(2,[5])]),[3]);assert.deepEqual(pendingLevels(1,[]),[1]);assert.deepEqual(pendingLevels(null,[]),[]);
  assert.equal(dieValue(1,8,2),8);assert.equal(dieValue(2,8,2),4);assert.equal(dieValue(2,8,6),6);
  assert.equal(levelGrant('a',1,8,null,'s').policy,'first');assert.deepEqual(levelGrant('a',2,8,5,'s').results,[5]);assert.throws(()=>levelGrant('a',2,8,9,'s'));assert.throws(()=>levelGrant('a',2,8,null,'s'));
  assert.deepEqual(dropAbove([G(1,[]),G(2,[5]),G(3,[7])],2).map(g=>g.level),[1,2]);
  assert.equal(dropAbove([{...G(3,[7]),origin:'special',level:3,policy:'explicit'}],1).length,1);});
