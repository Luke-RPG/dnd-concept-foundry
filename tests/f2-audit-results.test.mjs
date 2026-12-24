import assert from 'node:assert/strict';import {test} from 'node:test';
import {ConceptCore as C} from '../.local-tests/compiled/concept-core.js';import {coreData,coreEntry as e,coreOptions as o} from './fixtures/core.mjs';
const literal=value=>({op:'literal',value}),options={mode:'normal',situational:0,dc:null};
for(const [name,mutate]of [
 ['valor ausente',x=>x.contribution.value=null],['política ausente',x=>x.contribution.bonusType=null],['partição desconhecida',x=>delete x.partition]
])test('AUD-F2-07: '+name+' produz agregado/componente pendentes, independente resolvido',()=>{
 const x=e('ac',2);mutate(x);const r=C.deriveActorWithFormulas(coreData(),o(x));assert.equal(r.status,'pending');assert.equal(r.components.ac.status,'pending');assert.equal(r.components.ac.value,null);assert.equal(r.derived.ac.value,null);assert.equal(r.components.hpMax.status,'resolved');assert.equal(r.derived.hpMax.value,40);
});
test('AUD-F2-07: fórmula válida não mascara integração pendente',()=>{const x=e('ac',null);x.formula=literal(2);x.partition='unknown';const r=C.deriveActorWithFormulas(coreData(),{...o(x),snapshotRevision:'new'});assert.equal(r.formulas['demo.modifier'].status,'ok');assert.equal(r.status,'pending');assert.equal(r.components.ac.status,'pending');assert.equal(r.components.touchAC.value,12);});
test('AUD-F2-07: inativo não bloqueia, zero resolve, sem F2 preserva derivados',()=>{
 const x=e('ac',null,null);x.partition='unknown';x.contribution.activation={state:'inactive',reason:'Manual'};assert.equal(C.deriveActorWithFormulas(coreData(),o(x)).status,'resolved');
 assert.equal(C.deriveActorWithFormulas(coreData(),o(e('ac',0))).status,'resolved');assert.deepEqual(C.deriveActorWithFormulas(coreData()).derived,C.deriveActorWithModifiers(coreData()));
 const d=coreData();d.abilities.str.base=null;const r=C.deriveActorWithFormulas(d);assert.equal(r.status,'pending');assert.equal(r.components['ability.str.score'].status,'pending');assert.equal(r.components.ac.status,'resolved');
});
test('AUD-F2-07: ciclo/erro não apaga componente independente',()=>{
 const x=e('ability.str.score',null);x.formula={op:'ref',key:'source.ability.str.mod'};const r=C.deriveActorWithFormulas(coreData(),{...o(x),snapshotRevision:'new'});assert.equal(r.status,'invalid');assert.equal(r.components['ability.str.score'].status,'invalid');assert.equal(r.components.fortitude.status,'invalid');assert.equal(r.components.ac.status,'resolved');
});
test('AUD-F2-07: teste contextual pendente tem agregado coerente e componentes permanentes consultáveis',()=>{
 const x=e('check.ability',null,'luck','context',{check:{kind:'ability',ability:'str'}});const r=C.makeCheckWithFormulas(coreData(),{kind:'ability',ability:'str'},options,o(x));assert.equal(r.status,'pending');assert.equal(r.check.status,'pending');assert.equal(r.components['ability.str.score'].status,'resolved');
});
function decisions(calc){return [...(calc.modifierResolution?.decisions??[]),...(calc.steps??[]).flatMap(decisions)];}
const contextual=(kind,id)=>e('check.'+kind,2,'luck','contextual',{check:id});
test('AUD-F2-08: atributo combina +4 permanente/+2 contextual e preserva trilhas separadas',()=>{
 const d=coreData(),before=structuredClone(d),r=C.makeCheckWithModifiers(d,{kind:'ability',ability:'str'},options,o(e('ability.str.score',4,'enhancement','permanent'),contextual('ability',{kind:'ability',ability:'str'})));
 assert.equal(r.spec.base,7);assert.deepEqual(r.spec.calculation.modifierResolution.decisions.map(c=>c.id),['contextual']);assert.deepEqual(decisions(r.spec.calculation).map(c=>c.id).sort(),['contextual','permanent']);assert.equal(r.spec.calculation.steps[0].modifierResolution.decisions[0].references[0].kind,'demo');assert.deepEqual(d,before);
});
test('AUD-F2-08: resistência conserva atributo, ajuste direto, contexto e referência F1',()=>{
 const request={kind:'save',save:'fortitude'},r=C.makeCheckWithModifiers(coreData(),request,{...options,dc:20,mode:'advantage'},o(e('ability.str.score',4,'enhancement','attribute'),e('fortitude',2,'morale','direct'),contextual('save',request)));
 assert.equal(r.spec.base,12);assert.deepEqual(decisions(r.spec.calculation).map(c=>c.id).sort(),['attribute','contextual','direct']);assert.equal(r.spec.reference.id,'F1-R-SAVE');assert.equal(r.spec.dc,20);assert.equal(r.spec.mode,'advantage');
});
test('AUD-F2-08: perícia conserva dependência permanente, ranks e seleção efêmera',()=>{
 const d=coreData(),request={kind:'skill',skillId:'demo.skill',ability:'dex'},r=C.makeCheckWithModifiers(d,request,options,o(e('ability.dex.score',4,'enhancement','permanent'),contextual('skill',request)));
 assert.equal(r.spec.base,9);assert.deepEqual(decisions(r.spec.calculation).map(c=>c.id).sort(),['contextual','permanent']);assert.equal(d.skills[0].ability,'dex');assert.equal(d.skills[0].ranks,3);
});
test('AUD-F2-08: suprimidos/inativos, pendência e consulta sem contexto mantêm a origem',()=>{
 const permanent=e('ability.str.score',4,'enhancement','permanent'),smaller=e('ability.str.score',2,'enhancement','smaller'),inactive=e('ability.str.score',3,'enhancement','inactive');inactive.contribution.activation={state:'inactive',reason:'Manual'};
 const r=C.makeCheckWithModifiers(coreData(),{kind:'ability',ability:'str'},options,o(permanent,smaller,inactive,contextual('ability',{kind:'ability',ability:'str'})));const all=decisions(r.spec.calculation);assert.equal(all.find(c=>c.id==='smaller').state,'suppressed');assert.equal(all.find(c=>c.id==='inactive').state,'inactive');
 const save=C.makeCheckWithModifiers(coreData(),{kind:'save',save:'fortitude'},options,o(permanent));assert(decisions(save.spec.calculation).some(c=>c.id==='permanent'));
 permanent.contribution.value=null;const pending=C.makeCheckWithModifiers(coreData(),{kind:'skill',skillId:'demo.skill',ability:'str'},options,o(permanent,contextual('skill',{kind:'skill',skillId:'demo.skill',ability:'str'})));assert.equal(pending.status,'pending');assert(decisions(pending.calculation).some(c=>c.id==='permanent'));assert(decisions(pending.calculation).some(c=>c.id==='contextual'));
});
test('AUD-F2-08: fonte permanente aninhada exige classificação e bloqueia total inferível',()=>{
 const c=C.makeCheckWithModifiers(coreData(),{kind:'ability',ability:'str'},options,o(e('ability.str.score',4,'enhancement','permanent'),contextual('ability',{kind:'ability',ability:'str'}))).spec.calculation;
 const model=C.explainCalculation({subjectId:'demo.actor',selector:'check.ability',phase:'check',snapshotRevision:'new',resultId:'demo.result',label:'Teste',unit:'modifier'},c);assert.equal(model.status,'ok');
 const x=model.explanation,key=x.requiredClassifications.find(k=>k.endsWith('.contribution.permanent'));assert(key);const policy={subjectId:'demo.actor',snapshotRevision:'new',classifications:x.requiredClassifications.map(id=>({id,visibility:id===key?'gm':'public'}))};
 const grant={userId:'demo.user',subjectId:'demo.actor',snapshotRevision:'new',permissionRevision:'permission',role:'owner',canRead:true};assert.deepEqual(C.projectExplanation(x,policy,grant),{status:'denied'});assert.equal(C.projectExplanation(x,policy,{...grant,role:'gm'}).status,'allowed');
 policy.classifications=policy.classifications.filter(c=>c.id!==key);assert.equal(C.projectExplanation(x,policy,{...grant,role:'gm'}).status,'denied');
});
