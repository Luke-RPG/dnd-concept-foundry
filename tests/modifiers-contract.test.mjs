import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BONUS_TYPES, BONUS_TYPE_IDS, MODIFIER_CATALOG_VERSION, MODIFIER_LIMITS,
  STAT_SELECTORS, CHECK_SELECTORS, MODIFIER_PHASES, isBonusTypeId, selectorPhase } from '../.local-tests/compiled/engine/modifiers/catalog.js';
import { validateModifierContribution as validate, validateModifierBatch as batch } from '../.local-tests/compiled/engine/modifiers/contracts.js';

// Fixtures de contrato demo: não representam conteúdo oficial ou políticas de jogo.
const reference = () => ({kind:'demo',contentId:'demo.reference'});
function explicit(mode='sum') { return {mode,groupId:'demo.group',scope:{definitionId:'demo.definition',instanceId:'demo.instance',ruleId:'demo.rule'},reference:reference()}; }
function contribution(overrides={}) { return {id:'demo.contribution',definitionId:'demo.definition',instanceId:'demo.instance',ruleId:'demo.rule',
  label:'Contribuição demonstrativa',selector:'ac',phase:'stat',value:2,bonusType:'morale',activation:{state:'active'},policy:{mode:'default'},reference:reference(),...overrides}; }
const has = (result,code)=>result.diagnostics.some(d=>d.code===code);
function invalid(input,code) { const result=validate(input);assert.equal(result.status,'invalid');assert.equal(result.contribution,null);assert(has(result,code),JSON.stringify(result.diagnostics));return result; }
function freeze(value) { if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value; }

test('catálogo v2 tem os 16 tipos da p.5 dos Itens + divino e alimentício (ADR-063), IDs únicos e proveniência',()=>{
  const expected=['alchemical','armor','naturalArmor','circumstance','competence','deflection','racial','shield','luck','inherent','insight','enhancement','morale','size','sacred','profane','divine','food'];
  assert.equal(MODIFIER_CATALOG_VERSION,2);assert.deepEqual([...BONUS_TYPE_IDS],expected);assert.equal(BONUS_TYPES.length,18);
  assert.equal(new Set(BONUS_TYPES.map(type=>type.id)).size,18);
  for(const type of BONUS_TYPES){assert(type.label);assert.deepEqual(type.reference,['divine','food'].includes(type.id)?{kind:'book',bookId:'magic-items',revision:'R09',printedPage:5,decision:'ADR-063'}:{kind:'book',bookId:'magic-items',revision:'R09',printedPage:5});assert(Object.isFrozen(type));}
  assert(Object.isFrozen(BONUS_TYPES));assert(Object.isFrozen(BONUS_TYPE_IDS));assert(!isBonusTypeId('unknown'));
});
for(const bonusType of BONUS_TYPE_IDS)test('tipo auditado aceito: '+bonusType,()=>{
  const result=validate(contribution({bonusType}));assert.equal(result.status,'valid');assert.equal(result.contribution.bonusType,bonusType);
});
test('catálogo de seletores e fases corresponde exatamente ao corte autorizado',()=>{
  assert.deepEqual([...STAT_SELECTORS],['ability.str.score','ability.dex.score','ability.con.score','ability.int.score','ability.wis.score','ability.cha.score',
    'ac','touchAC','bba','fortitude','reflex','will','staminaMax','hpMax','initiative']);
  assert.deepEqual([...CHECK_SELECTORS],['check.ability','check.save','check.skill','check.initiative']);
  assert.deepEqual([...MODIFIER_PHASES],['stat','check']);
});
for(const selector of [...STAT_SELECTORS,...CHECK_SELECTORS])test('seletor/fase autorizados: '+selector,()=>{
  const phase=selectorPhase(selector);assert.equal(validate(contribution({selector,phase})).status,'valid');
  invalid(contribution({selector,phase:phase==='stat'?'check':'stat'}),'incompatible-phase');
});
test('allowlist não abre velocidade, modificador de atributo, ataque ou fase extra',()=>{
  for(const selector of ['speed','ability.str.modifier','check.attack','ac.any','__proto__',''])invalid(contribution({selector}),'unknown-selector');
  for(const phase of ['damage','prepare','',null])invalid(contribution({phase}),'unknown-phase');
  assert.throws(()=>selectorPhase('speed'),/allowlist/);
});
for(const value of [0,-1,1,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER])test('inteiro seguro conservado sem acúmulo: '+value,()=>{
  const result=validate(contribution({value,policy:explicit()}));assert.equal(result.status,'valid');assert.equal(result.contribution.value,value);
});
test('null é válido e pendente; zero não é ausência e não gera pendência',()=>{
  const result=validate(contribution({value:null}));assert.equal(result.status,'pending');assert.equal(result.contribution.value,null);assert(has(result,'value-pending'));
  assert.equal(validate(contribution({value:0})).status,'valid');
  const missing=contribution();delete missing.value;invalid(missing,'required-field');
});
for(const value of [NaN,Infinity,-Infinity,Number.MAX_SAFE_INTEGER+1,Number.MIN_SAFE_INTEGER-1,0.5,-2.5,'0','2','-3',undefined,true,2n,{},()=>2])test('valor inválido sem coerção: '+String(value),()=>{
  invalid(contribution({value}),'invalid-value');
});
test('ausência explícita de tipo é distinta de tipo desconhecido ou campo ausente',()=>{
  const result=validate(contribution({bonusType:null}));assert.equal(result.status,'pending');assert(has(result,'policy-pending'));assert.equal(result.contribution.bonusType,null);
  assert.equal(validate(contribution({bonusType:null,policy:explicit()})).status,'valid');
  for(const bonusType of ['','untyped','unknown','luck ',undefined,0])invalid(contribution({bonusType}),'unknown-bonus-type');
  const missing=contribution();delete missing.bonusType;invalid(missing,'required-field');
});
test('penalidade sem política específica é pendência, sem inferir regra universal',()=>{
  const result=validate(contribution({value:-2,bonusType:null}));assert.equal(result.status,'pending');assert(has(result,'policy-pending'));assert.equal(validate(contribution({value:-2})).status,'valid');
  assert.equal(validate(contribution({value:-2,bonusType:'circumstance'})).status,'valid');
  assert.equal(validate(contribution({value:-2,policy:explicit('lowest')})).status,'valid');
});
test('active/inactive/pending são estados explícitos; motivo exigido onde aplicável',()=>{
  assert.equal(validate(contribution({activation:{state:'inactive',reason:'Desativado manualmente'}})).status,'valid');
  const result=validate(contribution({activation:{state:'pending',reason:'Elegibilidade ainda não informada'}}));assert.equal(result.status,'pending');assert(has(result,'activation-pending'));
  invalid(contribution({activation:{state:'inactive'}}),'required-field');invalid(contribution({activation:{state:'pending',reason:''}}),'invalid-text');
  invalid(contribution({activation:{state:'other'}}),'invalid-activation');invalid(contribution({activation:true}),'invalid-object');
  // Pendência de metadado não é decisão sobre uma consulta: A não resolve nem descarta inativos.
  assert(has(validate(contribution({value:null,activation:{state:'inactive',reason:'Manual'}})),'value-pending'));
});
test('políticas explícitas exigem grupo, escopo completo e referência',()=>{
  for(const mode of ['sum','highest','lowest']){
    assert.equal(validate(contribution({policy:explicit(mode)})).status,'valid');
    for(const key of ['groupId','scope','reference']){const policy=explicit(mode);delete policy[key];invalid(contribution({policy}),'required-field');}
  }
  invalid(contribution({policy:{mode:'maximum'}}),'invalid-policy');
  invalid(contribution({policy:{...explicit(),groupId:''}}),'invalid-id');
  invalid(contribution({policy:{mode:'default',groupId:'override'}}),'unknown-field');
});
test('política não pode escolher escopo global ou alterar fontes alheias',()=>{
  const policy=explicit();policy.scope={definitionId:'demo.definition',instanceId:null,ruleId:null};assert.equal(validate(contribution({policy})).status,'valid');
  for(const key of ['definitionId','instanceId','ruleId']){
    const policy=explicit();policy.scope[key]='other.source';invalid(contribution({policy}),'invalid-scope');
    const absent=explicit();delete absent.scope[key];invalid(contribution({policy:absent}),'required-field');
  }
  invalid(contribution({policy:{...explicit(),scope:'global'}}),'invalid-object');
  invalid(contribution({policy:{...explicit(),scope:{...explicit().scope,allSources:true}}}),'unknown-field');
});
test('referências de livro, decisão, demo e homebrew preservadas em contrato próprio',()=>{
  for(const source of [{kind:'book',bookId:'magic-items',revision:'R09',printedPage:5},
    {kind:'book',bookId:'player',revision:'R95',printedPages:[11,276],decision:'F2-Q-02'},
    {kind:'homebrew',contentId:'homebrew.feature',note:'Regra local identificada'},reference()]){
    const result=validate(contribution({reference:source}));assert.equal(result.status,'valid');assert.deepEqual(result.contribution.reference,source);
  }
});
test('referências inválidas não recebem fonte ou página inventadas',()=>{
  for(const reference of [null,{},'player',[],{kind:'official'},
    {kind:'demo',contentId:''},{kind:'demo'},
    {kind:'book',bookId:'player',revision:'R95'},
    {kind:'book',bookId:'player',revision:'',printedPage:11},
    {kind:'book',bookId:'player',revision:'R95',printedPage:11,printedPages:[11]},
    {kind:'book',bookId:'player',revision:'R95',printedPages:[]},
    ...[0,-1,0.5,'11',NaN,Infinity,Number.MAX_SAFE_INTEGER+1].map(printedPage=>({kind:'book',bookId:'player',revision:'R95',printedPage}))]){
    const result=validate(contribution({reference}));assert.equal(result.status,'invalid');assert.equal(result.contribution,null);
  }
  invalid(contribution({policy:{...explicit(),reference:{kind:'demo'}}}),'required-field');
});
test('limites 128/512 incluem exatamente o limite, sem truncamento ou trim',()=>{
  const input=contribution({id:'i'.repeat(128),definitionId:'d'.repeat(128),instanceId:'i'.repeat(128),ruleId:'r'.repeat(128),label:'A'.repeat(512),sourceUuid:'U'.repeat(128)});
  assert.equal(validate(input).status,'valid');
  for(const key of ['id','definitionId','instanceId','ruleId','sourceUuid'])invalid(contribution({[key]:'x'.repeat(129)}),'invalid-id');
  for(const id of ['',' a','a ','a\n','a\tb','á','__proto__','a/b'])invalid(contribution({id}),'invalid-id');
  invalid(contribution({label:'a'.repeat(513)}),'invalid-text');invalid(contribution({label:'  '}),'invalid-text');
  const spaced=contribution({label:'  Nome de apresentação  '});assert.equal(validate(spaced).contribution.label,spaced.label);
  invalid(contribution({activation:{state:'pending',reason:'x'.repeat(513)}}),'invalid-text');
  invalid(contribution({reference:{kind:'homebrew',contentId:'demo',note:'x'.repeat(513)}}),'invalid-text');
});
test('referências multipágina têm limite operacional explícito e rejeitam listas esparsas',()=>{
  const book=printedPages=>({kind:'book',bookId:'demo.book',revision:'R1',printedPages});
  assert.equal(validate(contribution({reference:book(Array(256).fill(1))})).status,'valid');
  invalid(contribution({reference:book(Array(257).fill(1))}),'limit-exceeded');
  invalid(contribution({reference:book(Array(2))}),'invalid-array');
});
test('lotes vazios/256 aceitos, 257 rejeitado antes de produzir saída parcial',()=>{
  assert.equal(MODIFIER_LIMITS.contributions,256);assert.deepEqual(batch([]),{status:'valid',contributions:[],diagnostics:[]});
  const inputs=Array.from({length:256},(_,index)=>contribution({id:`demo.${index}`}));assert.equal(batch(inputs).status,'valid');
  const result=batch([...inputs,contribution({id:'too-many'})]);assert.equal(result.status,'invalid');assert.equal(result.contributions,null);assert(has(result,'limit-exceeded'));
  assert.equal(batch(contribution()).status,'invalid');assert.equal(batch(Array(2)).status,'invalid');
});
test('unicidade é por ID de contribuição, não label, definição, instância ou regra',()=>{
  const original=contribution();assert.equal(batch([original,{...original,id:'second'}]).status,'valid');
  const duplicate=batch([original,{...original,label:'Outro nome'}]);assert.equal(duplicate.status,'invalid');assert(has(duplicate,'duplicate-id'));assert.equal(duplicate.contributions,null);
});
test('lote diferencia pendência de erro; não retorna subtotal/resolução ou entradas parcialmente válidas',()=>{
  const result=batch([contribution(),contribution({id:'second',value:null})]);assert.equal(result.status,'pending');assert.equal(result.contributions.length,2);
  const invalidResult=batch([contribution(),contribution({id:'second',bonusType:'typo'})]);assert.equal(invalidResult.status,'invalid');assert.equal(invalidResult.contributions,null);
  assert.equal(Object.hasOwn(result,'total'),false);assert.equal(Object.hasOwn(result,'applied'),false);
  assert.equal(batch([contribution({value:Number.MAX_SAFE_INTEGER}),contribution({id:'second',value:Number.MAX_SAFE_INTEGER})]).status,'valid');
});
test('campos desconhecidos, herança, funções e propriedades executáveis não são aceitos',()=>{
  invalid(contribution({formula:'1d20'}),'unknown-field');invalid(contribution({predicate:()=>true}),'unknown-field');
  invalid(Object.create(contribution()),'invalid-object');
  for(const input of [null,[],new Date(),()=>({}),true])invalid(input,'invalid-object');
  let called=0;const input=contribution();Object.defineProperty(input,'label',{get(){called++;return 'não executar';},enumerable:true});
  invalid(input,'invalid-object');assert.equal(called,0);
  const list=[contribution()];Object.defineProperty(list,'0',{get(){called++;return contribution();}});assert.equal(batch(list).status,'invalid');assert.equal(called,0);
  const symbol=contribution();symbol[Symbol('unknown')]=true;invalid(symbol,'unknown-field');
});
test('validação não muta entrada válida, inválida ou pendente; saída não compartilha referências',()=>{
  for(const input of [contribution({reference:{kind:'book',bookId:'player',revision:'R95',printedPages:[11,276]},policy:explicit()}),
    contribution({value:null,activation:{state:'pending',reason:'Aguardando dados'}}),contribution({value:NaN})]){
    const before=structuredClone(input);freeze(input);validate(input);batch([input]);assert.deepEqual(input,before);
  }
  const input=contribution({policy:explicit()});const result=validate(input);result.contribution.policy.scope.definitionId='modified';
  assert.equal(input.policy.scope.definitionId,'demo.definition');
});
