import assert from 'node:assert/strict';import {test} from 'node:test';
import {parseEffects,effectsFor,statEffects,saveEffects} from '../.local-tests/compiled/engine/effects/item-effects.js';
import {selectorBatch} from '../.local-tests/compiled/engine/modifiers/from-items.js';
test('AUT-5 linguagem de efeitos: alvos, valores, tipos e condição',()=>{
  const r=parseEffects('pericia:furtividade +2 racial\nvontade +5 moral | contra medo\nca +5 armadura-natural\npericia:percepcao vantagem | uma vez por dia\nresistencia +1');
  assert.deepEqual(r.errors,[]);assert.equal(r.effects.length,5);
  assert.equal(r.effects[0].bonusType,'racial');assert.equal(r.effects[1].when,'contra medo');assert.equal(r.effects[2].bonusType,'naturalArmor');
  assert.equal(r.effects[3].advantage,true);assert.equal(r.effects[4].bonusType,'luck');assert.equal(r.effects[4].target.save,'all');});
test('AUT-5 erros em PT-BR e nada aceito pela metade',()=>{
  const r=parseEffects('pericia:nada +2\nca vantagem\nca +0 racial\nca +2 xyz\nca +x\nforca +2');
  assert.equal(r.effects.length,0);assert.equal(r.errors.length,6);});
test('AUT-5 seleção por rolagem e lote do motor',()=>{
  const e=parseEffects('pericia:atletismo +4 racial | ao saltar\npericia:atletismo +1 racial\nreflexo +2 sorte\nca +1 sorte\nvontade -1').effects.map(x=>({...x,source:'S'}));
  assert.equal(effectsFor(e,{skillId:'atletismo'}).length,2);assert.equal(effectsFor(e,{skillId:'furtividade'}).length,0);
  assert.equal(effectsFor(e,{save:'reflex'}).length,1);assert.equal(effectsFor(e,{save:'will'}).length,1);
  assert.equal(statEffects(e).length,1);assert.equal(saveEffects(e).length,2);   // penalidade (vontade -1) agora vale: magias com penalidade no alvo
  const b=selectorBatch('a',[{id:'fx0',label:'S',value:2,bonusType:'luck',selector:'reflex'},{id:'fx1',label:'S',value:1,bonusType:'',selector:'ac'},{id:'fx2',label:'S',value:0,bonusType:'luck',selector:'ac'}]);
  assert.equal(b.entries.length,2);});
import {stackModifiers as stackMods} from '../.local-tests/compiled/engine/rolls/modifiers.js';
test('ADR-063 divino/alimentício/aprimoramento: tipos aceitos; mesmo tipo vale o maior (suprimido o menor)',()=>{
  const r=parseEffects('resistencia +1 divino\nforca +2 aprimoramento\nvontade +4 alimenticio');assert.equal(r.effects.length>=1,true);
  assert.equal(r.effects[0].bonusType,'divine');
  const M=(id,v,t)=>({id,label:id,value:v,bonusType:t,on:true});
  const s=stackMods([M('a',1,'divine'),M('b',2,'divine'),M('c',3,'food'),M('d',1,'food')]);
  assert.equal(s.total,5);assert.equal(s.suppressed.length,2);});
test('sagrado e divino são o mesmo tipo: empilham como um só (vale o maior)',()=>{
  const M=(id,v,t)=>({id,label:id,value:v,bonusType:t,on:true});
  const s=stackMods([M('a',1,'sacred'),M('b',2,'divine')]);assert.equal(s.total,2);assert.equal(s.suppressed.length,1);
  assert.equal(parseEffects('resistencia +1 sagrado').effects[0].bonusType,'divine');});
test('ADR-065 penalidade de efeito entra como circunstância (soma, nunca pendente)',()=>{
  const b=selectorBatch('a',[{id:'p1',label:'P',value:-2,bonusType:'divine',selector:'fortitude'},{id:'p2',label:'Q',value:-1,bonusType:'',selector:'fortitude'}]);
  assert.equal(b.entries.length,2);assert.deepEqual(b.entries.map(e=>e.contribution.bonusType),['divine','circumstance']);});
