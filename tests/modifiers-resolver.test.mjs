import assert from 'node:assert/strict';
import {test} from 'node:test';
import {resolveModifiers as resolve} from '../.local-tests/compiled/engine/modifiers/resolver.js';

// Casos de capacidade demo; políticas explícitas não são regras universais do Concept.
const query={selector:'ac',phase:'stat'};
const ref=()=>({kind:'demo',contentId:'demo.rule'});
const explicit=(mode='sum',scope={definitionId:'demo.definition',instanceId:'demo.instance',ruleId:'demo.rule'},groupId='demo.group')=>({mode,scope,groupId,reference:ref()});
const c=(id,value,bonusType='morale',extra={})=>({id,definitionId:'demo.definition',instanceId:'demo.instance',ruleId:'demo.rule',label:'Demo',
  selector:'ac',phase:'stat',value,bonusType,activation:{state:'active'},policy:{mode:'default'},reference:ref(),...extra});
const inactive={state:'inactive',reason:'Desativado manualmente'};
const decision=(result,id)=>result.decisions.find(d=>d.id===id);
function resolved(inputs,value,requested=query){const result=resolve(requested,inputs);assert.equal(result.status,'resolved');assert.equal(result.value,value);assert(!result.diagnostics.some(d=>d.severity==='error'));return result;}
function pending(inputs,code,requested=query){const result=resolve(requested,inputs);assert.equal(result.status,'pending');assert.equal(result.value,null);if(code)assert(result.diagnostics.some(d=>d.code===code),JSON.stringify(result.diagnostics));return result;}
function permutations(items){if(!items.length)return [[]];return items.flatMap((item,index)=>permutations(items.filter((_,i)=>i!==index)).map(rest=>[item,...rest]));}
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}

test('M01: moral +2/+4 escolhe +4 e conserva a fonte suprimida',()=>{
  const r=resolved([c('small',2),c('large',4)],4);assert.equal(decision(r,'small').state,'suppressed');assert.equal(decision(r,'large').state,'applied');assert.deepEqual(decision(r,'small').relatedIds,['large']);
});
test('M02: tipos diferentes somam fora da CA',()=>{
  const target={selector:'check.ability',phase:'check'};resolved([c('a',2,'morale',target),c('b',3,'enhancement',target)],5,target);
});
test('M03: sorte soma entre fontes distintas',()=>{resolved([c('a',1,'luck'),c('b',2,'luck',{definitionId:'other.definition'})],3);});
test('M04: circunstância acumula na CA com decisão F2-Q-02',()=>{
  const r=resolved([c('a',2,'circumstance'),c('b',3,'circumstance')],5);assert(decision(r,'a').references.some(r=>r.kind==='book'&&r.decision==='F2-Q-02'));
});
test('M05: armadura usa o maior',()=>{resolved([c('a',4,'armor'),c('b',6,'armor')],6);});
test('M06: armadura e escudo somam',()=>{resolved([c('a',4,'armor'),c('b',2,'shield')],6);});
test('M07: circunstância soma sinais no teste',()=>{
  const scope={selector:'check.skill',phase:'check'};resolved([c('a',2,'circumstance',scope),c('b',-1,'circumstance',scope)],1,scope);
});
test('M08: penalidade tipada vale a pior do tipo; sem tipo fica pendente',()=>{resolved([c('a',-2,'morale'),c('b',-3,'morale')],-3);resolved([c('a',-2,'morale'),c('b',-3,'divine'),c('d',1,'morale')],-4);pending([c('a',-2,null),c('b',-3,null)],'policy-pending');});
test('M09: política demo sum explícita soma penalidades',()=>{resolved([c('a',-2,null,{policy:explicit()}),c('b',-3,null,{policy:explicit()})],-5);});
test('M10: lowest explícito escolhe a penalidade mais negativa',()=>{
  const r=resolved([c('a',-2,null,{policy:explicit('lowest')}),c('b',-3,null,{policy:explicit('lowest')})],-3);assert.equal(decision(r,'a').state,'suppressed');assert.equal(decision(r,'b').reason,'lowest');
});
test('M11: sem tipo e sem política não produz total',()=>{pending([c('a',2,null),c('b',2,null)],'policy-pending');});
test('M12: sem tipo, grupo sum explícito soma',()=>{resolved([c('a',2,null,{policy:explicit()}),c('b',2,null,{policy:explicit()})],4);});
test('M13: sem tipo, highest explícito seleciona positivo maior',()=>{resolved([c('a',2,null,{policy:explicit('highest')}),c('b',4,null,{policy:explicit('highest')})],4);});
test('M14: inativo não afeta resultado',()=>{
  const r=resolved([c('a',4,'morale',{activation:inactive}),c('b',2)],2);assert.equal(decision(r,'a').state,'inactive');assert.equal(decision(r,'a').contribution.activation.reason,inactive.reason);
});
test('M15: desativar maior reativa o anteriormente suprimido sem apagar fontes',()=>{
  const inputs=[c('a',4),c('b',2)];const first=resolved(inputs,4);const next=resolved([c('a',4,'morale',{activation:inactive}),inputs[1]],2);
  assert.equal(first.decisions.length,2);assert.equal(next.decisions.length,2);assert.equal(decision(first,'b').state,'suppressed');assert.equal(decision(next,'b').state,'applied');
});
test('M16: empate usa ID só para representação estável, sem consumo ou duração',()=>{
  const r=resolved([c('b',3),c('a',3)],3);assert.equal(decision(r,'a').state,'applied');assert.equal(decision(r,'b').state,'suppressed');assert(!Object.hasOwn(r,'duration'));assert(!Object.hasOwn(r,'consumed'));
});
test('M17: seletor/fase e pendência de outra consulta não interferem',()=>{
  const r=resolved([c('a',2),c('b',null,'morale',{selector:'fortitude'}),c('c',8,'morale',{selector:'check.save',phase:'check',activation:{state:'pending',reason:'Manual'}})],2);
  assert.equal(decision(r,'b').reason,'other-query');assert.equal(decision(r,'c').state,'inactive');assert.equal(r.diagnostics.length,0);
});
test('M18: IDs duplicados invalidam o lote',()=>{
  const r=resolve(query,[c('same',2),c('same',4)]);assert.equal(r.status,'invalid');assert.equal(r.value,null);assert.equal(r.decisions.length,0);assert(r.diagnostics.some(d=>d.code==='duplicate-id'));
});
test('M19: tipo desconhecido inválido; ativação pending/null ativo geram pendência',()=>{
  const invalid=resolve(query,[c('a',2,'unknown')]);assert.equal(invalid.status,'invalid');assert.equal(invalid.value,null);
  pending([c('a',2,'morale',{activation:{state:'pending',reason:'Informação necessária'}})],'activation-pending');pending([c('a',null)],'value-pending');
});
test('M20: políticas incompatíveis no mesmo grupo não escolhem precedência',()=>{
  const r=pending([c('a',2,null,{policy:explicit('sum')}),c('b',4,null,{policy:explicit('highest')})],'policy-conflict');assert(r.decisions.every(d=>d.state==='pending'));
});
test('M21: conjunto vazio é contribuição zero',()=>{assert.deepEqual(resolved([],0).decisions,[]);});
test('M22: bônus e penalidade do mesmo tipo valem cada um por si (ADR-065)',()=>{resolved([c('a',3),c('b',-2)],1);});
test('M23: permutações preservam resultado completo e decisões por ID',()=>{
  for(const inputs of [[c('a',2),c('b',4),c('c',1,'luck'),c('d',-1,'circumstance')],
    [c('a',null),c('b',2),c('c',4,'luck',{activation:inactive})],
    [c('a',2,null,{policy:explicit('sum')}),c('b',4,null,{policy:explicit('highest')})]]){
    const expected=resolve(query,inputs);for(const permutation of permutations(inputs))assert.deepEqual(resolve(query,permutation),expected);
  }
});
test('M24: overflow é erro explícito e não número arredondado',()=>{
  const r=resolve(query,[c('a',Number.MAX_SAFE_INTEGER,'luck'),c('b',1,'luck')]);assert.equal(r.status,'invalid');assert.equal(r.value,null);assert(r.diagnostics.some(d=>d.code==='unsafe-total'));
});

test('zero é neutro e permanece distinto de null, inclusive em highest/lowest',()=>{
  for(const policy of [{mode:'default'},explicit('highest'),explicit('lowest'),explicit('sum')]){const r=resolved([c('zero',0,'morale',{policy})],0);assert.equal(r.decisions[0].reason,'zero');}
  resolved([c('a',0),c('b',3)],3);pending([c('a',0),c('b',null)],'value-pending');
});
test('inativo com valor/política pendentes não bloqueia a consulta',()=>{
  const r=resolved([c('a',null,null,{activation:inactive}),c('b',2)],2);assert.equal(decision(r,'a').state,'inactive');assert.deepEqual(r.diagnostics,[]);
});
test('grupo incompleto não declara vencedor; outro tipo pode ser explicado sem subtotal oficial',()=>{
  const r=pending([c('a',null),c('b',4),c('c',2,'luck')]);assert.equal(decision(r,'a').state,'pending');assert.equal(decision(r,'b').state,'pending');assert.equal(decision(r,'c').state,'applied');assert.equal(r.value,null);
});
test('highest negativo, lowest positivo e grupo misto nessas políticas não são reinterpretados',()=>{
  pending([c('a',-2,null,{policy:explicit('highest')})],'policy-sign');pending([c('a',2,null,{policy:explicit('lowest')})],'policy-sign');
  pending([c('a',-2,null,{policy:explicit('highest')}),c('b',3,null,{policy:explicit('highest')})],'policy-sign');
  resolved([c('a',-2,null,{policy:explicit()}),c('b',3,null,{policy:explicit()})],1);
});
test('mesmo grupo com proveniência diferente fica pendente; formato de página e notas não inventam conflito',()=>{
  const other=explicit();other.reference={kind:'homebrew',contentId:'other.rule'};
  pending([c('a',2,null,{policy:explicit()}),c('b',3,null,{policy:other})],'policy-conflict');
  const a=explicit();a.reference={kind:'book',bookId:'player',revision:'R95',printedPage:11};
  const b=explicit();b.reference={kind:'book',bookId:'player',revision:'R95',printedPages:[11]};
  resolved([c('a',2,null,{policy:a}),c('b',3,null,{policy:b})],5);
});
test('escopos sobrepostos ficam pendentes, sem ordem implícita de precedência',()=>{
  const broad=explicit('sum',{definitionId:'demo.definition',instanceId:null,ruleId:null},'broad');
  const inputs=[c('a',2,'morale',{policy:broad}),c('b',3,'enhancement',{policy:explicit()})];
  pending(inputs,'scope-overlap');assert.deepEqual(resolve(query,inputs),resolve(query,[...inputs].reverse()));
});
test('grupos de fontes distintas não colidem pelo groupId, mas tipo compartilhado exige interação auditada',()=>{
  const scope={definitionId:'other.definition',instanceId:'other.instance',ruleId:'other.rule'};
  const other={...scope,policy:explicit('sum',scope)};
  resolved([c('a',2,'morale',{policy:explicit()}),c('b',3,'enhancement',other)],5);
  pending([c('a',2,'morale',{policy:explicit()}),c('b',3,'morale',other)],'group-interaction');
  pending([c('a',2,null,{policy:explicit()}),c('b',3,null,other)],'group-interaction');
});
test('exceção local não altera implicitamente outros grupos do mesmo tipo, inclusive sorte',()=>{
  pending([c('a',2,'luck',{policy:explicit('highest')}),c('b',1,'luck',{definitionId:'other'})],'group-interaction');
});
test('inteiros negativos, cancelamento exato e subfluxo independem da ordem',()=>{
  const safe=[c('a',Number.MAX_SAFE_INTEGER,'circumstance'),c('b',1,'circumstance'),c('c',-1,'circumstance')];
  for(const inputs of permutations(safe))resolved(inputs,Number.MAX_SAFE_INTEGER);
  const under=resolve(query,[c('a',Number.MIN_SAFE_INTEGER,'circumstance'),c('b',-1,'circumstance')]);assert.equal(under.status,'invalid');assert(under.diagnostics.some(d=>d.code==='unsafe-total'));
});
test('validação A continua integral: inválidos e limites não são filtrados antes de validar',()=>{
  for(const value of [NaN,0.5,'2',Infinity])assert.equal(resolve(query,[c('a',value)]).status,'invalid');
  assert.equal(resolve(query,[c('a',2),c('b',2,'unknown',{selector:'fortitude'})]).status,'invalid');
  const many=Array.from({length:256},(_,i)=>c(`id.${i}`,1,'luck'));resolved(many,256);assert.equal(resolve(query,[...many,c('extra',1)]).status,'invalid');
  assert.equal(resolve(query,{not:'array'}).status,'invalid');
});
test('consulta é fechada, não executa acessores nem aceita fase/seletor incompatível',()=>{
  for(const requested of [null,{},[],{selector:'speed',phase:'stat'},{selector:'ac',phase:'check'},{...query,extra:true}])assert.equal(resolve(requested,[]).status,'invalid');
  let called=0;const requested={phase:'stat',get selector(){called++;return 'ac';}};assert.equal(resolve(requested,[]).status,'invalid');assert.equal(called,0);
});
test('entrada congelada é preservada; decisões/referências não compartilham objetos da entrada',()=>{
  const inputs=[c('a',2),c('b',4),c('c',-1,'circumstance')];const before=structuredClone(inputs);freeze(inputs);freeze(query);
  const result=resolve(query,inputs);assert.deepEqual(inputs,before);decision(result,'a').contribution.reference.contentId='changed';assert.equal(inputs[0].reference.contentId,'demo.rule');
  for(const input of [[c('a',null)],[c('a',2,null)],[c('a',NaN)]]){const copy=structuredClone(input);freeze(input);resolve(query,input);assert.deepEqual(input,copy);}
});
test('alterar referências devolvidas não contamina o catálogo de regras ou resoluções futuras',()=>{
  const inputs=[c('a',2),c('b',3,'enhancement')];const expected=resolve(query,inputs);const changed=resolve(query,inputs);
  changed.decisions[0].references.forEach(reference=>{if(reference.kind==='book')reference.printedPage=999;else reference.contentId='changed';});
  assert.deepEqual(resolve(query,inputs),expected);
});
