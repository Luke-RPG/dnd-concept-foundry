import assert from 'node:assert/strict';import {test} from 'node:test';
import {passiveBatch,isPassiveActive,emptyPassive,replacedBases,replacedDirect} from '../.local-tests/compiled/engine/modifiers/from-items.js';
import {deriveActorWithModifiers as derive} from '../.local-tests/compiled/engine/modifiers/integration.js';
import {deriveActor} from '../.local-tests/compiled/engine/stats.js';
import {coreData} from './fixtures/core.mjs';
const item=(id,category,active,slots,name='Item '+id)=>{const p=emptyPassive();p.active=active;Object.entries(slots).forEach(([k,v])=>{p[k]={stat:'none',bonusType:'enhancement',value:0,...v};});return {id,name,category,passive:p};};
const run=(items,d=coreData())=>{const b=passiveBatch('actor1',items);return {b,r:b.entries.length?derive(d,{subjectId:'actor1',entries:b.entries}):deriveActor(d)};};
test('F4-02-01 automático: talento/característica ligam, equipamento fica desligado; Ligado/Desligado mandam',()=>{
  assert.equal(isPassiveActive({category:'feat',passive:{active:'auto'}}),true);assert.equal(isPassiveActive({category:'feature',passive:{active:'auto'}}),true);
  assert.equal(isPassiveActive({category:'equipment',passive:{active:'auto'}}),false);assert.equal(isPassiveActive({category:'equipment',passive:{active:'on'}}),true);assert.equal(isPassiveActive({category:'feat',passive:{active:'off'}}),false);
  assert.equal(isPassiveActive({category:'equipment'}),false);});
test('F4-02-02 item ligado sobe a CA; desligado não muda nada (e aparece como "item desligado")',()=>{
  const base=deriveActor(coreData()).ac.value;
  const on=run([item('a1','equipment','on',{p1:{stat:'ac',bonusType:'deflection',value:1}})]);assert.equal(on.r.ac.value,base+1);assert.equal(on.b.sources[0].status,'applied');
  const off=run([item('a1','equipment','auto',{p1:{stat:'ac',bonusType:'deflection',value:1}})]);assert.equal(off.r.ac.value,base);assert.deepEqual([off.b.sources[0].status,off.b.sources[0].reason],['inactive','item-off']);});
test('F4-02-03 mesmo tipo: vale o maior; tipos diferentes somam; circunstância acumula',()=>{
  const base=deriveActor(coreData()).ac.value;
  const same=run([item('a1','equipment','on',{p1:{stat:'ac',bonusType:'deflection',value:1}}),item('a2','equipment','on',{p1:{stat:'ac',bonusType:'deflection',value:3}})]);assert.equal(same.r.ac.value,base+3);
  const diff=run([item('a1','equipment','on',{p1:{stat:'ac',bonusType:'deflection',value:1}}),item('a2','equipment','on',{p1:{stat:'ac',bonusType:'luck',value:2}})]);assert.equal(diff.r.ac.value,base+3);
  const circ=run([item('a1','feat','on',{p1:{stat:'ac',bonusType:'circumstance',value:2}}),item('a2','feat','on',{p1:{stat:'ac',bonusType:'circumstance',value:1}})]);assert.equal(circ.r.ac.value,base+3);});
test('F4-02-04 resistências, ataque e iniciativa; o que não foi pedido não muda',()=>{
  const d=coreData(),b0=deriveActor(d);
  const r=run([item('s1','feature','auto',{p1:{stat:'fortitude',bonusType:'enhancement',value:2},p2:{stat:'bba',bonusType:'morale',value:1},p3:{stat:'initiative',bonusType:'insight',value:3}})],d).r;
  assert.equal(r.fortitude.value,b0.fortitude.value+2);assert.equal(r.bba.value,b0.bba.value+1);assert.equal(r.initiative.value,b0.initiative.value+3);
  assert.equal(r.reflex.value,b0.reflex.value);assert.equal(r.will.value,b0.will.value);assert.equal(r.ac.value,b0.ac.value);});
test('F4-02-05 CA de toque: deflexão vale, armadura é recusada com aviso',()=>{
  const d=coreData(),b0=deriveActor(d);
  assert.equal(run([item('a1','equipment','on',{p1:{stat:'touchAC',bonusType:'deflection',value:2}})],d).r.touchAC.value,b0.touchAC.value+2);
  const bad=run([item('a1','equipment','on',{p1:{stat:'touchAC',bonusType:'armor',value:2}})],d).r;assert.equal(bad.touchAC.value,null);assert.equal(bad.touchAC.integrationIssues[0].code,'touch-type');});
test('F4-02-06 valor digitado à mão do mesmo tipo bloqueia e avisa (proteção da F2); outro tipo coexiste',()=>{
  const d=coreData();d.bases.armor=4;
  const blocked=run([item('a1','equipment','on',{p1:{stat:'ac',bonusType:'armor',value:2}})],d).r;assert.equal(blocked.ac.value,null);assert.equal(blocked.ac.integrationIssues[0].code,'manual-aggregate');
  const ok=run([item('a1','equipment','on',{p1:{stat:'ac',bonusType:'luck',value:1}})],d).r;assert.equal(ok.ac.value,deriveActor(d).ac.value+1);});
test('F4-02-07 slot inválido é ignorado e listado; nunca derruba o cálculo',()=>{
  const r=run([item('a1','feat','on',{p1:{stat:'ac',bonusType:'deflection',value:0},p2:{stat:'ac',bonusType:'inventado',value:2},p3:{stat:'ac',bonusType:'luck',value:-1},p4:{stat:'none',value:5}})]);
  assert.equal(r.b.entries.length,0);assert.deepEqual(r.b.sources.map(s=>[s.slot,s.status,s.reason]),[['p1','ignored','bad-value'],['p2','ignored','bad-type'],['p3','ignored','bad-value']]);
  assert.equal(r.r.ac.value,deriveActor(coreData()).ac.value);});
test('F4-02-08 id fora do padrão e item sem passivo são ignorados; ids de contribuição são estáveis',()=>{
  const b=passiveBatch('actor1',[{id:'x y',name:'Ruim',category:'feat',passive:item('z','feat','on',{p1:{stat:'ac',bonusType:'luck',value:1}}).passive},{id:'ok',name:'Sem',category:'feat'},item('Abc123','feat','on',{p2:{stat:'will',bonusType:'sacred',value:1}})]);
  assert.equal(b.entries.length,1);assert.equal(b.entries[0].contribution.id,'Abc123.p2');assert.equal(b.entries[0].contribution.ruleId,'p2');});
// ---- F4-03: condições do atacante/ação/arma e validação para a tela ----
import {emptyRule,evaluateRules,validateRules,RULE_SLOTS} from '../.local-tests/compiled/engine/combat/item-rules.js';
import {validatePassive} from '../.local-tests/compiled/engine/modifiers/from-items.js';
const rules=(o)=>Object.fromEntries(RULE_SLOTS.map(s=>[s,{...emptyRule(),...(o[s]||{})}]));
test('F4-03-01 tag do atacante: exigida e proibida',()=>{
  const r=rules({r1:{kind:'attackBonus',value:2,selfRequireTag:'Paladino'},r2:{kind:'damageFlat',value:1,selfForbidTag:'cansado'}});
  assert.deepEqual(evaluateRules(r,[],{selfTags:['paladino']}).applied,['r1','r2']);
  const none=evaluateRules(r,[],{selfTags:['cansado']});assert.deepEqual(none.applied,[]);assert.deepEqual(none.skipped.map(s=>s.reason),['self-tag-missing','self-tag-forbidden']);});
test('F4-03-02 só em uma ação: ataque simples, total ou investida',()=>{
  const r=rules({r1:{kind:'damageFlat',value:2,onlyAction:'charge'}});
  assert.deepEqual(evaluateRules(r,null,{action:'charge'}).applied,['r1']);assert.equal(evaluateRules(r,null,{action:'attack'}).skipped[0].reason,'wrong-action');
  assert.deepEqual(evaluateRules(rules({r1:{kind:'damageFlat',value:2}}),null,{action:'attack'}).applied,['r1']);});
test('F4-03-03 tipo de dano da arma (normalizado)',()=>{
  const r=rules({r1:{kind:'attackBonus',value:1,weaponDamageType:'Cortante'}});
  assert.deepEqual(evaluateRules(r,null,{weaponDamageType:'cortante'}).applied,['r1']);assert.equal(evaluateRules(r,null,{weaponDamageType:'perfurante'}).skipped[0].reason,'wrong-weapon-type');});
test('F4-03-04 condições do atacante valem SEM alvo; as do alvo continuam exigindo alvo',()=>{
  const r=rules({r1:{kind:'attackBonus',value:1,selfRequireTag:'x'},r2:{kind:'attackBonus',value:1,requireTag:'y'}});
  const e=evaluateRules(r,null,{selfTags:['x']});assert.deepEqual(e.applied,['r1']);assert.equal(e.skipped[0].reason,'no-target');});
test('F4-03-05 validateRules: mensagens em PT-BR dizem o que corrigir',()=>{
  assert.deepEqual(validateRules(rules({})),[]);
  const msg=(o)=>validateRules(rules(o)).map(i=>i.message);
  assert.match(msg({r1:{kind:'attackBonus',value:0}})[0],/Regra 1 do item: o valor está em 0/);
  assert.match(msg({r2:{kind:'damageDice',count:0,sides:6}})[0],/Regra 2 do item: informe de 1 a 20 dados/);
  assert.match(msg({r3:{kind:'damageDice',count:1,sides:1}})[0],/2 a 100 faces/);
  assert.match(msg({r4:{kind:'none',value:3}})[0],/Regra 4 do item: há campos preenchidos mas o tipo da regra é "Nenhuma"/);
  assert.match(msg({r1:{kind:'damageFlat',value:1,requireTag:'!!!'}})[0],/tag exigida do alvo inválido/);
  assert.match(msg({r1:{kind:'damageFlat',value:1,requireTag:'Orc',forbidTag:'orc'}})[0],/exigida e como proibida/);
  assert.match(msg({r1:{kind:'damageFlat',value:1,onlyAction:'charge',selfRequireTag:'a',selfForbidTag:'A'}})[0],/tag do atacante/);
  assert.deepEqual(msg({r1:{kind:'damageDice',count:1,sides:6,damageType:'fogo',requireTag:'morto-vivo',onlyAction:'attack'}}),[]);});
test('F4-03-06 validatePassive: valor sem estatística e valor inválido são recusados com mensagem',()=>{
  const p=emptyPassive();assert.deepEqual(validatePassive(p),[]);
  p.p1={stat:'none',bonusType:'enhancement',value:2};p.p2={stat:'ac',bonusType:'luck',value:0};p.p3={stat:'ac',bonusType:'inventado',value:1};
  const m=validatePassive(p).map(i=>i.message);assert.equal(m.length,3);assert.match(m[0],/Bônus 1: há um valor mas nenhuma estatística/);assert.match(m[1],/Bônus 2: o valor precisa ser um inteiro maior que zero/);assert.match(m[2],/Bônus 3: tipo de bônus desconhecido/);});
import {selectorBatch,situationBatch} from '../.local-tests/compiled/engine/modifiers/from-items.js';
test('28/12 CA de toque: bônus de sorte e de deflexão de itens/habilidades valem também no toque; armadura não',()=>{
  const d=coreData();
  const base=deriveActor(d);
  const sel=(type)=>derive(d,{subjectId:'actor1',entries:selectorBatch('actor1',[{id:'fx0',label:'Item',value:2,bonusType:type,selector:'ac'}]).entries});
  assert.equal(sel('luck').touchAC.value,base.touchAC.value+2);assert.equal(sel('luck').ac.value,base.ac.value+2);
  assert.equal(sel('deflection').touchAC.value,base.touchAC.value+2);
  assert.equal(sel('armor').touchAC.value,base.touchAC.value);assert.equal(sel('armor').ac.value,base.ac.value+2);
  const slot=(stat,t,v)=>{const p=emptyPassive();p.active='on';p.p1={stat,bonusType:t,value:v};return {id:'i1',name:'Amuleto',category:'equipment',passive:p};};
  const viaSlot=derive(d,{subjectId:'actor1',entries:passiveBatch('actor1',[slot('ac','luck',3)]).entries});
  assert.equal(viaSlot.touchAC.value,base.touchAC.value+3);
  const sit=derive(d,{subjectId:'actor1',entries:situationBatch('actor1',[{id:'s',label:'Defesa',value:1,bonusType:'deflection'}]).entries});
  assert.equal(sit.touchAC.value,base.touchAC.value+1);
  // item que já tem o próprio bônus na CA de toque do mesmo tipo e valor não conta em dobro
  const p=emptyPassive();p.active='on';p.p1={stat:'ac',bonusType:'luck',value:2};p.p2={stat:'touchAC',bonusType:'luck',value:2};
  const both=derive(d,{subjectId:'actor1',entries:passiveBatch('actor1',[{id:'i2',name:'Duplo',category:'equipment',passive:p}]).entries});
  assert.equal(both.touchAC.value,base.touchAC.value+2);
});
