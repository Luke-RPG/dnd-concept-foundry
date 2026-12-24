import assert from 'node:assert/strict';import {test} from 'node:test';
import {parseGrants,formatGrants,grantsUpTo,grantsToRemove,featureKey,isFeatureKey} from '../.local-tests/compiled/engine/progression/grants.js';
const A='aaaaaaaaaaaaaaaa',B='bbbbbbbbbbbbbbbb',C='cccccccccccccccc';
test('ADR-054 lê id@nível, ignora repetidos e acusa formato errado',()=>{
  const r=parseGrants(`${A}@1 ${B}@5\n${A}@1 xx@2 ${C}@21 ${C}@0`);assert.deepEqual(r.grants,[{id:A,level:1},{id:B,level:5}]);assert.equal(r.errors.length,3);
  assert.equal(formatGrants(r.grants),`${A}@1 ${B}@5`);});
test('ADR-054 só vale até o nível atual; nível vazio conta como 1; mesma ficha não repete',()=>{
  const g=parseGrants(`${A}@1 ${B}@5 ${A}@7 ${C}@20`).grants;
  assert.deepEqual(grantsUpTo(g,1).map(x=>x.id),[A]);assert.deepEqual(grantsUpTo(g,null).map(x=>x.id),[A]);
  assert.deepEqual(grantsUpTo(g,5).map(x=>x.id),[A,B]);assert.deepEqual(grantsUpTo(g,20).map(x=>x.id),[A,B,C]);assert.equal(grantsUpTo(g,20).find(x=>x.id===A).level,1);});

test('ADR-054 chave estável: aceita chave no lugar do id e a monta sem acento',()=>{
  const k=featureKey('raca','Alto Elfo','Visão na Penumbra');assert.equal(k,'raca.alto-elfo.visao-na-penumbra');assert.ok(isFeatureKey(k));
  const r=parseGrants(k+'@1 classe.barbaro.furia@3');assert.deepEqual(r.grants,[{id:k,level:1},{id:'classe.barbaro.furia',level:3}]);assert.equal(r.errors.length,0);});
test('ADR-054 nível que baixa tira só o que deixou de valer',()=>{
  const g=parseGrants('a.aaa@1 b.bbb@5 c.ccc@10').grants;
  assert.deepEqual(grantsToRemove(g,3,['a.aaa','b.bbb','c.ccc']),['b.bbb','c.ccc']);assert.deepEqual(grantsToRemove(g,10,['a.aaa','b.bbb']),[]);assert.deepEqual(grantsToRemove(g,null,['b.bbb']),['b.bbb']);});
