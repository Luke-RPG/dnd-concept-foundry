import assert from 'node:assert/strict';import {test} from 'node:test';
import {ConceptCore as C} from '../.local-tests/compiled/concept-core.js';
import {coreData,coreEntry as entry,coreOptions as options} from './fixtures/core.mjs';import {effect} from './fixtures/effects.mjs';import {resource} from './fixtures/resources.mjs';
const query={selector:'ac',phase:'stat'},literal=value=>({op:'literal',value});
const conditional=e=>({contribution:e.contribution,context:e.context});
test('AUD-F2-01: lote homogêneo resolve; sujeitos distintos rejeitados antes de somar',()=>{
 const a=conditional(entry('ac',2,'luck','a')),b=conditional(entry('ac',4,'luck','b'));
 assert.equal(C.resolveConditionalModifiers(query,[a,b]).value,6);b.context.subjectId='other.actor';
 const result=C.resolveConditionalModifiers(query,[a,b]);assert.equal(result.status,'invalid');assert.equal(result.value,null);assert(result.diagnostics.some(d=>d.code==='context-subject'));
});
test('AUD-F2-01: vazio legítimo, inativo estrangeiro não se oculta e A/B permanece sem sujeito',()=>{
 assert.equal(C.resolveConditionalModifiers(query,[]).value,0);const a=conditional(entry('ac',2)),b=conditional(entry('fortitude',4,'luck','b'));b.context.subjectId='other';b.contribution.activation={state:'inactive',reason:'Manual'};
 assert.equal(C.resolveConditionalModifiers(query,[a,b]).status,'invalid');assert.equal(C.resolveModifiers(query,[a.contribution]).value,2);
});
test('AUD-F2-02: alvos distintos rejeitados e origem não é confundida com alvo',()=>{
 const a=effect('a'),b=effect('b',4);b.target.actorId='other';assert.throws(()=>C.effectContributions([a,b]),/único alvo/);
 b.target.actorId='demo.actor';b.origin.actorId='other';assert.equal(C.effectContributions([a,b]).length,2);assert.equal(C.effectContributions([]).length,0);
});
test('AUD-F2-02: identidade sintética completa e entradas imutáveis',()=>{
 const a=effect('a'),b=effect('b');a.target={kind:'synthetic',actorId:'base',sceneId:'scene',tokenId:'token'};b.target={...a.target};
 const before=structuredClone([a,b]);assert.equal(C.effectContributions([a,b]).length,2);assert.deepEqual([a,b],before);
 for(const change of [{tokenId:'other'},{sceneId:'other'},{actorId:'other'}]){b.target={...a.target,...change};assert.throws(()=>C.effectContributions([a,b]));}
 b.target={kind:'actor',actorId:'base'};assert.throws(()=>C.effectContributions([a,b]));
});
const event={eventId:'e',operationId:'op',kind:'rest.completed',occurrence:1,sourceRef:{kind:'actor',actorId:'demo.actor'},contextRevision:'new',payload:{restId:'rest',confirmed:true}};
const rule=(extra={})=>({id:'dependent',event:'rest.completed',action:'notify',subject:'source',precedence:'independent',reference:{kind:'demo',contentId:'demo.rule'},...extra});
const pctx=(extra={})=>({subjectId:'demo.actor',selector:'ac',phase:'stat',snapshotRevision:'new',operationId:'op',facts:{'source.level':{state:'known',value:5}},...extra});
const nctx=(extra={})=>({subjectId:'demo.actor',phase:'stat',snapshotRevision:'new',operationId:'op',values:{'source.level':{state:'known',value:5,origin:'demo.level'}},...extra});
const predicate={op:'gte',fact:'source.level',value:5};
for(const [kind,contextKey,expression]of [['predicado','predicateContext',{predicate}],['fórmula','numericContext',{formula:{op:'ref',key:'source.level'}}]])test('AUD-F2-03: '+kind+' correlaciona sujeito/operação/revisão e preserva independente',()=>{
 const context=contextKey==='predicateContext'?pctx():nctx();
 assert.equal(C.dispatchEvents([event],[rule(expression)],[{eventId:'e',[contextKey]:context}]).status,'ready');
 for(const change of [{subjectId:'other'},{snapshotRevision:'old'},{operationId:'other'}]){
  const result=C.dispatchEvents([event],[rule(expression),rule({id:'independent'})],[{eventId:'e',[contextKey]:{...context,...change}}]);
  assert.notEqual(result.status,'ready');assert.deepEqual(result.intents.map(i=>i.ruleId),['independent']);assert(result.diagnostics.some(d=>d.code==='context-mismatch'));
 }
});
test('AUD-F2-03: prova ausente fica pendente; constantes sem contexto são legítimas',()=>{
 for(const context of [undefined,{eventId:'e',predicateContext:{subjectId:'demo.actor',phase:'stat',selector:'ac',facts:{'source.level':{state:'known',value:5}}}}]){
  const r=C.dispatchEvents([event],[rule({predicate})],context?[context]:[]);assert.equal(r.status,'pending');assert.equal(r.intents.length,0);
 }
 assert.equal(C.dispatchEvents([event],[rule({predicate:{op:'const',value:true},formula:literal(2)})]).intents[0].value,2);
});
for(const bridge of ['D','fórmulas'])test('AUD-F2-04: ponte '+bridge+' rejeita metadados explicitamente incompatíveis',()=>{
 for(const change of [{snapshotRevision:'old'},{operationId:'other'},{instanceId:'other'}]){
  const e=entry('ac',bridge==='D'?2:null);Object.assign(e.context,{snapshotRevision:'new',operationId:'op',...change});if(bridge!=='D')e.formula=literal(2);
  const opt={...options(e),snapshotRevision:'new',operationId:'op'};
  assert.throws(()=>bridge==='D'?C.deriveActorWithModifiers(coreData(),opt):C.deriveActorWithFormulas(coreData(),opt));
 }
});
test('AUD-F2-04: predicado atual funciona; fatos sem revisão não viram prova',()=>{
 const e=entry('ac',2);e.predicate=predicate;e.context=pctx();const opt={...options(e),snapshotRevision:'new',operationId:'op'};
 assert.equal(C.deriveActorWithModifiers(coreData(),opt).ac.value,14);
 delete e.context.snapshotRevision;const r=C.deriveActorWithModifiers(coreData(),opt);assert.equal(r.ac.value,null);assert.equal(r.hpMax.value,40);
});
test('AUD-F2-04: equipar exige instância pertinente; contexto numérico antigo/outra operação rejeitado',()=>{
 const e=entry('ac',2);e.predicate={op:'eq',fact:'item.equipped',value:true};e.context=pctx({facts:{'item.equipped':{state:'known',value:true}}});
 const opt={...options(e),snapshotRevision:'new',operationId:'op'};assert.equal(C.deriveActorWithModifiers(coreData(),opt).ac.value,null);
 e.context.instanceId=e.contribution.instanceId;assert.equal(C.deriveActorWithModifiers(coreData(),opt).ac.value,14);
 const f=entry('ac',null);f.formula=literal(2);f.context=pctx();for(const change of [{snapshotRevision:'old'},{operationId:'other'},{instanceId:'other'}]){f.numericContext=nctx(change);assert.throws(()=>C.deriveActorWithFormulas(coreData(),{...options(f),snapshotRevision:'new',operationId:'op'}));}
});
test('AUD-F2-04: nível de classe sem prova de revisão não habilita fórmula',()=>{
 const e=entry('ac',null);e.formula={op:'ref',key:'source.classLevel'};e.numericContext=nctx({snapshotRevision:undefined,classId:'demo.class',values:{'source.classLevel':{state:'known',value:2,origin:'demo.class'}}});delete e.numericContext.snapshotRevision;
 const r=C.deriveActorWithFormulas(coreData(),{...options(e),snapshotRevision:'new',operationId:'op'});assert.equal(r.derived.ac.value,null);assert.equal(r.formulas['demo.modifier'].status,'pending');
});
const intent={operationId:'op',stepId:'step',resourceId:'demo.resource',kind:'spend'};
const resourceContext=(extra={})=>nctx({snapshotRevision:'demo.rev',...extra});
test('AUD-F2-06: intenção desconhecida/getters rejeitados antes de acesso ou spread',()=>{
 for(const key of ['kind','operationId']){let calls=0;const input={...intent};Object.defineProperty(input,key,{enumerable:true,get(){calls++;return intent[key];}});assert.equal(C.planResourceFormula(resource(),input,literal(2),resourceContext()).status,'invalid');assert.equal(calls,0);}
 assert.equal(C.planResourceFormula(resource(),{...intent,quantity:0},literal(2),resourceContext()).status,'invalid');
});
test('AUD-F2-06: identidade/revisão/operação/fase incorretas não geram plano',()=>{
 for(const change of [{subjectId:'other'},{snapshotRevision:'old'},{operationId:'other'},{phase:'check'}]){const r=C.planResourceFormula(resource(),intent,literal(2),resourceContext(change));assert.equal(r.status,'invalid');assert.equal(r.step,null);}
 const r=resource();r.subject={kind:'synthetic',actorId:'demo.actor',sceneId:'scene',tokenId:'token'};assert.equal(C.planResourceFormula(r,intent,literal(2),resourceContext()).status,'invalid');
});
test('AUD-F2-06: legítimo, pendente, inválido e ausência de mutação',()=>{
 const r=resource(),before=structuredClone(r),ctx=resourceContext();assert.equal(C.planResourceFormula(r,intent,literal(2),ctx).step.after,6);
 assert.equal(C.planResourceFormula(r,intent,{op:'ref',key:'source.classLevel'},ctx).status,'pending');
 assert.equal(C.planResourceFormula(r,intent,{op:'bad'},ctx).status,'invalid');delete ctx.snapshotRevision;assert.equal(C.planResourceFormula(r,intent,literal(2),ctx).status,'pending');assert.deepEqual(r,before);
});
