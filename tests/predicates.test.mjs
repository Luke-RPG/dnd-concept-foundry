import assert from 'node:assert/strict';
import {test} from 'node:test';
import {evaluatePredicate as evaluate,evaluatePredicateBatch,combineActivation,resolveConditionalModifiers} from '../.local-tests/compiled/engine/predicates/evaluator.js';
const ctx=(facts={},phase='stat')=>({phase,selector:phase==='stat'?'ac':'check.skill',subjectId:'demo.actor',facts});
const known=value=>({state:'known',value});
const con=value=>({op:'const',value});
const eq=(value=true)=>({op:'eq',fact:'item.equipped',value});
const has={op:'has',fact:'source.specializations',value:'demo.transmutation'};
const missing={op:'gte',fact:'source.level',value:5};
const logic=(op,...args)=>({op,args});
function truth(p,c=ctx()){const r=evaluate(p,c);assert.equal(r.status,'valid',JSON.stringify(r));return r.truth;}
function invalid(p,c=ctx()){assert.equal(evaluate(p,c).status,'invalid');}
function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
test('P01 const',()=>{assert.equal(truth(con(true)),'true');assert.equal(truth(con(false)),'false');});
test('P02 all true,true',()=>assert.equal(truth(logic('all',con(true),con(true))),'true'));
test('P03 all false,pending',()=>assert.equal(truth(logic('all',con(false),missing)),'false'));
test('P04 all true,pending',()=>assert.equal(truth(logic('all',con(true),missing)),'pending'));
test('P05 any false,false',()=>assert.equal(truth(logic('any',con(false),con(false))),'false'));
test('P06 any true,pending',()=>assert.equal(truth(logic('any',con(true),missing)),'true'));
test('P07 any false,pending',()=>assert.equal(truth(logic('any',con(false),missing)),'pending'));
test('P08 not trivalente',()=>{for(const [p,want] of [[con(true),'false'],[con(false),'true'],[missing,'pending']])assert.equal(truth({op:'not',arg:p}),want);});
test('P09 false conhecido é valor',()=>assert.equal(truth(eq(false),ctx({'item.equipped':known(false)})),'true'));
test('P10 zero conhecido é valor',()=>assert.equal(truth({op:'eq',fact:'source.level',value:0},ctx({'source.level':known(0)})),'true'));
test('P11 coleção vazia conhecida',()=>assert.equal(truth(has,ctx({'source.specializations':known([])})),'false'));
test('P12 has ID',()=>assert.equal(truth(has,ctx({'source.specializations':known(['demo.transmutation'])})),'true'));
test('P13 ausência/unknown',()=>{assert.equal(truth(has),'pending');assert.equal(truth(has,ctx({'source.specializations':{state:'unknown',reason:'Não coletado'}})),'pending');});
test('P14 tipos sem coerção',()=>{invalid(eq('true'));invalid(missing,ctx({'source.level':known('5')}));invalid(has,ctx({'source.specializations':known(null)}));});
test('P15 limites de gte/lte',()=>{for(const n of [4,5,6]){assert.equal(truth(missing,ctx({'source.level':known(n)})),n>=5?'true':'false');assert.equal(truth({...missing,op:'lte'},ctx({'source.level':known(n)})),n<=5?'true':'false');}});
test('P16 equipamento falso decisivo',()=>assert.equal(truth(logic('all',eq(),missing),ctx({'item.equipped':known(false)})),'false'));
test('P17 equipamento verdadeiro com nível ausente',()=>assert.equal(truth(logic('all',eq(),missing),ctx({'item.equipped':known(true)})),'pending'));
const contribution=(id,value)=>({id,definitionId:'demo.rule',instanceId:'demo.instance',ruleId:'demo.rule',label:'Demo',selector:'ac',phase:'stat',value,bonusType:'luck',activation:{state:'active'},policy:{mode:'default'},reference:{kind:'demo',contentId:'demo.rule'}});
test('P18 condições complementares usam A/B sem +3',()=>{
  for(const [facts,want] of [[{'source.specializations':known(['demo.transmutation'])},2],[{'source.specializations':known([])},1],[{},null]]){
    const current=()=>({...ctx(facts),snapshotRevision:'demo.current',operationId:'demo.operation'});
    const entries=[{contribution:contribution('a',1),predicate:{op:'not',arg:has},context:current()},{contribution:contribution('b',2),predicate:has,context:current()}];
    assert.equal(resolveConditionalModifiers({selector:'ac',phase:'stat',subjectId:'demo.actor',snapshotRevision:'demo.current',operationId:'demo.operation'},entries).value,want);
  }
});
test('P19 fase incompatível',()=>invalid({op:'has',fact:'target.tags',value:'demo.target'}));
test('P20 validar ramo dispensável integralmente',()=>{for(const bad of [{op:'script'},{op:'eq',fact:'unknown',value:1},{...con(true),extra:1}])invalid(logic('all',con(false),bad));});
test('P21 aridades fechadas',()=>{invalid(logic('all'));invalid(logic('any'));invalid({op:'not'});invalid({...con(true),arg:con(false)});});
function depth(n){let p=con(true);while(--n)p={op:'not',arg:p};return p;}
const exactTree=logic('all',...Array.from({length:32},(_,i)=>logic('all',...Array.from({length:i===31?2:3},()=>con(true)))));
test('P22 limites exatos árvore/lote/coleção/ID',()=>{
  assert.equal(truth(depth(16)),'false');invalid(depth(17));assert.equal(evaluate(exactTree,ctx()).nodes.length,128);
  invalid({...exactTree,args:exactTree.args.map((p,i)=>i===31?logic('all',con(true),con(true),con(true)):p)});
  invalid(logic('all',...Array.from({length:33},()=>con(true))));
  const ids=Array.from({length:256},(_,i)=>'demo.'+i);assert.equal(truth(has,ctx({'source.specializations':known(ids)})),'false');invalid(has,ctx({'source.specializations':known([...ids,'extra'])}));
  assert.equal(truth({...has,value:'a'.repeat(128)}),'pending');invalid({...has,value:'a'.repeat(129)});
  assert(evaluatePredicateBatch(Array.from({length:256},()=>({predicate:exactTree,context:ctx()}))).every(r=>r.status==='valid'));
  assert.equal(evaluatePredicateBatch(Array.from({length:257},()=>({predicate:con(true),context:ctx()})))[0].status,'invalid');
  invalid(con(true),ctx(Object.fromEntries(Array.from({length:257},(_,i)=>['extra'+i,known(0)]))));
});
test('P23 ciclos/getters/propriedades perigosas',()=>{
  const cycle={op:'not'};cycle.arg=cycle;invalid(cycle);let called=0;invalid({op:'const',get value(){called++;return true;}});assert.equal(called,0);
  invalid(new Date());invalid(JSON.parse('{"op":"const","value":true,"__proto__":{}}'));invalid(con(true),ctx({'item.equipped':{state:'known',get value(){called++;return true;}}}));assert.equal(called,0);
});
test('P24 permutações preservam lógica e caminhos declarados',()=>{
  for(const op of ['all','any'])assert.equal(truth(logic(op,con(true),missing)),truth(logic(op,missing,con(true))));
  assert(evaluate(logic('any',con(true),missing),ctx()).nodes.some(n=>n.path==='$.args[1]'&&n.truth==='pending'));
});
test('P25 entrada congelada e repetição',()=>{const p=freeze(logic('all',eq(),missing)),c=freeze(ctx({'item.equipped':known(true)}));const snapshot=structuredClone({p,c});assert.deepEqual(evaluate(p,c),evaluate(p,c));assert.deepEqual({p,c},snapshot);});
test('P26 inativo externo nunca reativado',()=>{for(const p of [con(true),missing])assert.equal(combineActivation({state:'inactive',reason:'Manual'},evaluate(p,ctx())).state,'inactive');});
test('P27 pending externo e predicado decisivo',()=>{assert.equal(combineActivation({state:'pending',reason:'Manual'},evaluate(con(false),ctx())).state,'inactive');assert.equal(combineActivation({state:'pending',reason:'Manual'},evaluate(con(true),ctx())).state,'pending');});
test('P28 fato oculto ausente não produz snapshot ou valor secreto',()=>{const r=evaluate(has,ctx());assert.equal(r.truth,'pending');assert(!JSON.stringify(r).includes('demo.actor'));assert(!Object.hasOwn(r,'facts'));});
test('P29 diagnósticos não bloqueadores separados de fatos decisivos',()=>{const r=evaluate(logic('any',con(true),missing),ctx());assert.equal(r.truth,'true');assert.deepEqual(r.missingFacts,[]);assert.equal(r.diagnostics.length,1);const p=evaluate(logic('all',con(true),missing),ctx());assert.deepEqual(p.missingFacts,['source.level']);});
test('P30 false com valor null não bloqueia B',()=>{const r=resolveConditionalModifiers({selector:'ac',phase:'stat'},[{contribution:contribution('a',null),predicate:con(false),context:ctx()}]);assert.equal(r.status,'resolved');assert.equal(r.value,0);assert.equal(r.decisions[0].state,'inactive');});
test('tabela trivalente completa e contexto inválido não ignorado por const',()=>{
  const states=[con(true),con(false),missing];const wants={all:[['true','false','pending'],['false','false','false'],['pending','false','pending']],any:[['true','true','true'],['true','false','pending'],['true','pending','pending']]};
  for(const op of ['all','any'])for(let i=0;i<3;i++)for(let j=0;j<3;j++)assert.equal(truth(logic(op,states[i],states[j])),wants[op][i][j]);
  invalid(con(true),ctx({'source.level':known('bad')}));invalid(con(true),{...ctx(),extra:true});
  assert.equal(combineActivation({state:'inactive',reason:'Manual'},evaluate({op:'bad'},ctx())),null);
});
