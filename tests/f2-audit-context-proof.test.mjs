import assert from 'node:assert/strict';import {test} from 'node:test';
import {ConceptCore as C} from '../.local-tests/compiled/concept-core.js';
import {coreData,coreEntry as entry,coreOptions as options} from './fixtures/core.mjs';
const query={selector:'ac',phase:'stat',subjectId:'demo.actor',snapshotRevision:'new',operationId:'op'};
const level={op:'gte',fact:'source.level',value:5},equipped={op:'eq',fact:'item.equipped',value:true};
const constant=value=>({op:'const',value}),logic=(op,...args)=>({op,args});
function conditional(id='a',value=2){const e=entry('ac',value,'luck',id);return {contribution:e.contribution,predicate:level,context:{...e.context,snapshotRevision:'new',operationId:'op',facts:{'source.level':{state:'known',value:5}}}};}
test('AUD-F2-09: consulta sem prova não soma fatos old/op1 com new/op2',()=>{
 const a=conditional('a',2),b=conditional('b',4);a.context.snapshotRevision='old';a.context.operationId='op1';b.context.operationId='op2';
 const r=C.resolveConditionalModifiers({selector:'ac',phase:'stat'},[a,b]);assert.equal(r.status,'pending');assert.equal(r.value,null);assert(r.predicates.every(p=>p.truth==='pending'));
 assert.equal(C.resolveConditionalModifiers(query,[a,b]).status,'invalid');
 a.context.snapshotRevision=b.context.snapshotRevision='new';a.context.operationId=b.context.operationId='op';assert.equal(C.resolveConditionalModifiers(query,[a,b]).value,6);
});
test('AUD-F2-09: sujeito/revisão/operação/instância explicitamente divergentes são rejeitados',()=>{
 for(const change of [{subjectId:'other'},{snapshotRevision:'old'},{operationId:'other'},{instanceId:'other'}]){const e=conditional();Object.assign(e.context,change);const r=C.resolveConditionalModifiers(query,[e]);assert.equal(r.status,'invalid');assert.equal(r.value,null);assert(r.diagnostics.some(d=>d.code==='context-mismatch'));}
 const e=conditional();assert.equal(C.resolveConditionalModifiers({...query,instanceId:'other'},[e]).status,'invalid');
});
test('AUD-F2-09: fatos exigem âncora de sujeito/revisão/operação declarada; ausência é pending',()=>{
 for(const field of ['subjectId','snapshotRevision','operationId']){const e=conditional(),q={...query};delete q[field];assert.equal(C.resolveConditionalModifiers(q,[e]).status,'pending');}
 for(const field of ['snapshotRevision','operationId']){const e=conditional();delete e.context[field];assert.equal(C.resolveConditionalModifiers(query,[e]).status,'pending');}
});
test('AUD-F2-09: equipamento exige a instância própria; prova atual mantém comportamento legítimo',()=>{
 const e=conditional();e.predicate=equipped;e.context.facts={'item.equipped':{state:'known',value:true}};
 assert.equal(C.resolveConditionalModifiers(query,[e]).status,'pending');e.context.instanceId='other';assert.equal(C.resolveConditionalModifiers(query,[e]).status,'invalid');
 e.context.instanceId=e.contribution.instanceId;assert.equal(C.resolveConditionalModifiers(query,[e]).value,2);
});
test('AUD-F2-09: vazio/constantes e A/B continuam válidos sem contexto artificial',()=>{
 assert.equal(C.resolveConditionalModifiers({selector:'ac',phase:'stat'},[]).value,0);const e=conditional();e.predicate=constant(true);e.context.facts={};delete e.context.operationId;delete e.context.snapshotRevision;
 assert.equal(C.resolveConditionalModifiers({selector:'ac',phase:'stat'},[e]).value,2);assert.equal(C.resolveModifiers({selector:'ac',phase:'stat'},[e.contribution]).value,2);
});
test('AUD-F2-09: fatos de check exigem operação, mesmo ausente dos dois lados',()=>{
 const e=conditional();Object.assign(e.contribution,{selector:'check.ability',phase:'check'});Object.assign(e.context,{selector:'check.ability',phase:'check',facts:{'check.kind':{state:'known',value:'demo.check'}}});e.predicate={op:'eq',fact:'check.kind',value:'demo.check'};
 const q={...query,selector:'check.ability',phase:'check'};delete q.operationId;delete e.context.operationId;assert.equal(C.resolveConditionalModifiers(q,[e]).status,'pending');
 q.operationId='op';e.context.operationId='op';assert.equal(C.resolveConditionalModifiers(q,[e]).value,2);
});
test('AUD-F2-09: getters, campos extras e ramo inválido não são ocultados por constantes',()=>{
 let calls=0;const q={...query,get subjectId(){calls++;return 'demo.actor';}};assert.equal(C.resolveConditionalModifiers(q,[conditional()]).status,'invalid');assert.equal(calls,0);
 assert.equal(C.resolveConditionalModifiers({...query,extra:true},[]).status,'invalid');const e=conditional();delete e.context.snapshotRevision;e.predicate=logic('any',constant(true),{op:'unknown'});assert.equal(C.resolveConditionalModifiers(query,[e]).status,'invalid');
});
test('AUD-F2-10 ponte condicional: falso não comprovado é unknown antes da ativação',()=>{
 const e=conditional();e.context.facts['source.level'].value=3;delete e.context.snapshotRevision;
 const r=C.resolveConditionalModifiers(query,[e]);assert.equal(r.status,'pending');assert.equal(r.value,null);assert.equal(r.predicates[0].truth,'pending');assert.equal(r.decisions[0].state,'pending');
 e.predicate=logic('all',constant(false),level);assert.equal(C.resolveConditionalModifiers(query,[e]).value,0);
 e.predicate=logic('any',constant(true),level);assert.equal(C.resolveConditionalModifiers(query,[e]).value,2);
 e.predicate=level;e.contribution.activation={state:'inactive',reason:'Manual'};assert.equal(C.resolveConditionalModifiers(query,[e]).decisions[0].state,'inactive');
});
function integrated(bridge,e){const opt={...options(e),snapshotRevision:'new',operationId:'op'};if(bridge==='formulas'){e.formula={op:'literal',value:2};e.contribution.value=null;return C.deriveActorWithFormulas(coreData(),opt);}return {derived:C.deriveActorWithModifiers(coreData(),opt)};}
for(const bridge of ['D','formulas']){
 test('AUD-F2-10 '+bridge+': nível sem prova não pode ativar ou desativar',()=>{
  for(const n of [3,5]){const e=conditional();e.partition='separate';e.context.facts['source.level'].value=n;delete e.context.snapshotRevision;const r=integrated(bridge,e);
   assert.equal(r.derived.ac.value,null);assert.equal(r.derived.ac.modifierResolution.decisions[0].state,'pending');assert.equal(r.derived.ac.predicateResults.a.truth,'pending');assert.equal(r.derived.hpMax.value,40);if(bridge==='formulas')assert.equal(r.status,'pending');}
 });
 test('AUD-F2-10 '+bridge+': prova atual diferencia false, true e fato ausente',()=>{
  for(const [n,want,state]of [[3,12,'inactive'],[5,14,'applied'],[null,null,'pending']]){const e=conditional();e.partition='separate';e.context.facts=n===null?{}:{'source.level':{state:'known',value:n}};const r=integrated(bridge,e);assert.equal(r.derived.ac.value,want);assert.equal(r.derived.ac.modifierResolution.decisions[0].state,state);}
 });
 test('AUD-F2-10 '+bridge+': lógica decisiva sobre unknown preservada; incompatibilidade não se esconde',()=>{
  for(const [predicate,want]of [[logic('all',constant(false),level),12],[logic('any',constant(true),level),14],[logic('all',constant(true),level),null],[logic('any',constant(false),level),null],[{op:'not',arg:level},null]]){const e=conditional();e.partition='separate';e.predicate=predicate;delete e.context.snapshotRevision;assert.equal(integrated(bridge,e).derived.ac.value,want);}
  const e=conditional();e.partition='separate';e.predicate=logic('any',constant(true),level);e.context.snapshotRevision='old';assert.throws(()=>integrated(bridge,e));
 });
 test('AUD-F2-10 '+bridge+': inativo externo não reativa e fatos sem uso não exigem instância',()=>{
  for(const n of [3,5]){const e=conditional();e.partition='separate';e.contribution.activation={state:'inactive',reason:'Manual'};e.context.facts['source.level'].value=n;delete e.context.snapshotRevision;const r=integrated(bridge,e);assert.equal(r.derived.ac.value,12);assert.equal(r.derived.ac.modifierResolution.decisions[0].state,'inactive');}
  const e=conditional();e.partition='separate';e.context.facts['item.equipped']={state:'known',value:false};assert.equal(integrated(bridge,e).derived.ac.value,14);
  e.predicate=logic('all',level,equipped);assert.equal(integrated(bridge,e).derived.ac.value,null);e.predicate=logic('any',level,equipped);assert.equal(integrated(bridge,e).derived.ac.value,14);
 });
}
const event={eventId:'event',operationId:'op',kind:'effect.requested',occurrence:1,sourceRef:{kind:'actor',actorId:'demo.actor'},contextRevision:'new',payload:{definitionId:'definition',instanceId:'demo.effect',groupKey:'group',durationId:'duration',policy:'refresh'}};
const rule=(id='dependent',predicate=equipped)=>({id,event:'effect.requested',action:'notify',subject:'source',precedence:'independent',reference:{kind:'demo',contentId:'demo.rule'},...(predicate===undefined?{}:{predicate})});
const row=()=>({eventId:'event',predicateContext:{subjectId:'demo.actor',selector:'ac',phase:'stat',snapshotRevision:'new',operationId:'op',instanceId:'demo.item',facts:{'item.equipped':{state:'known',value:true},'source.level':{state:'known',value:5}}}});
test('AUD-F2-11: ID de efeito não comprova origem do equipamento',()=>{
 const r=row();r.predicateContext.instanceId=event.payload.instanceId;for(const value of [false,true]){r.predicateContext.facts['item.equipped'].value=value;const p=C.dispatchEvents([event],[rule()],[r]);assert.equal(p.status,'pending');assert.equal(p.intents.length,0);}
});
test('AUD-F2-11: vínculo explícito do host usa ID próprio, distinto do efeito',()=>{
 const r={...row(),sourceItemInstanceId:'demo.item'};assert.notEqual(r.sourceItemInstanceId,event.payload.instanceId);
 assert.equal(C.dispatchEvents([event],[rule()],[r]).intents.length,1);r.predicateContext.facts['item.equipped'].value=false;const p=C.dispatchEvents([event],[rule()],[r]);assert.equal(p.status,'ready');assert.equal(p.intents.length,0);
});
test('AUD-F2-11: instância ausente ou incompatível bloqueia só a intenção dependente',()=>{
 for(const instanceId of [undefined,'other.item']){const r={...row(),sourceItemInstanceId:'demo.item'};if(instanceId===undefined)delete r.predicateContext.instanceId;else r.predicateContext.instanceId=instanceId;
  const independent={...rule('independent'),predicate:constant(true)};delete independent.predicate;const p=C.dispatchEvents([event],[rule(),independent],[r]);assert.equal(p.status,'pending');assert.deepEqual(p.intents.map(i=>i.ruleId),['independent']);}
});
test('AUD-F2-11: predicado sem item e constantes decisivas não ganham exigência artificial',()=>{
 assert.equal(C.dispatchEvents([event],[rule('level',level)],[row()]).status,'ready');
 for(const [predicate,want]of [[logic('any',constant(true),equipped),1],[logic('all',constant(false),equipped),0]]){const p=C.dispatchEvents([event],[rule('logic',predicate)],[row()]);assert.equal(p.status,'ready');assert.equal(p.intents.length,want);}
});
test('AUD-F2-11: binding não autoriza Actor alvo diferente nem sintético como base',()=>{
 const target={...event,targetRef:{kind:'actor',actorId:'target'}};const r={...row(),sourceItemInstanceId:'demo.item'};r.predicateContext.subjectId='target';assert.equal(C.dispatchEvents([target],[{...rule(),subject:'target'}],[r]).status,'pending');
 const synthetic={...event,sourceRef:{kind:'synthetic',actorId:'demo.actor',sceneId:'scene',tokenId:'token'}};assert.equal(C.dispatchEvents([synthetic],[rule()],[{...row(),sourceItemInstanceId:'demo.item'}]).intents.length,0);
});
test('AUD-F2-11: vínculos são dados validados, sem getters ou mutação',()=>{
 let calls=0;const bad={...row(),get sourceItemInstanceId(){calls++;return 'demo.item';}};assert.equal(C.dispatchEvents([event],[rule()],[bad]).status,'invalid');assert.equal(calls,0);
 const r={...row(),sourceItemInstanceId:'demo.item'},before=structuredClone(r);const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}};freeze(r);const a=C.dispatchEvents([event],[rule()],[r]);assert.equal(a.status,'ready');assert.deepEqual(r,before);
});
