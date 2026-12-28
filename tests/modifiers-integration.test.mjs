import assert from 'node:assert/strict';import {test} from 'node:test';
import {deriveActorWithModifiers as derive,makeCheckWithModifiers as check} from '../.local-tests/compiled/engine/modifiers/integration.js';
import {deriveActor} from '../.local-tests/compiled/engine/stats.js';import {makeCheck,resolveCheck} from '../.local-tests/compiled/engine/checks.js';
import {coreData,coreEntry as entry,coreOptions as option} from './fixtures/core.mjs';
const opts={mode:'normal',situational:0,dc:null};const skill={kind:'skill',skillId:'demo.skill'};
const run=(selector,value,type='enhancement',d=coreData(),extra={})=>derive(d,option(entry(selector,value,type,'demo.modifier',extra)));
test('D01 sem opção equivale estruturalmente a F1',()=>assert.deepEqual(derive(coreData()),deriveActor(coreData())));
test('D02 lote vazio equivale estruturalmente a F1',()=>assert.deepEqual(derive(coreData(),option()),deriveActor(coreData())));
for(const [id,ability,value,expected] of [
 ['D03','str',4,{score:20,mod:5,fortitude:8,staminaMax:20,hpMax:40}],
 ['D04','con',4,{score:22,mod:6,fortitude:9,hpMax:40,staminaMax:20}],
 ['D05','dex',4,{score:18,mod:4,ac:14,touchAC:14,reflex:5,initiative:4}],
 ['D06','int',8,{score:18,mod:4,reflex:5,ac:12}],
 ['D07','wis',6,{score:18,mod:4,will:6,staminaMax:20}],
 ['D08','cha',10,{score:18,mod:4,will:6}]
])test(id+' pontuação antes dos dependentes',()=>{const d=coreData(),r=run(`ability.${ability}.score`,value,'enhancement',d);assert.equal(r.abilities[ability].score,expected.score);assert.equal(r.abilities[ability].value,expected.mod);for(const [key,n] of Object.entries(expected))if(!['score','mod'].includes(key))assert.equal(r[key].value,n,key);assert.equal(d.hp.current,17);assert.equal(d.stamina.current,8);});
test('D09 bônus temporário de BBA NÃO muda a Estamina (23/12/2026)',()=>{const r=run('bba',2,'morale');assert.equal(r.bba.value,4);assert.equal(r.staminaMax.value,20);});
test('D10 BBA base manual sem tabela',()=>{const d=coreData();d.bbaMode='base';d.bases.bba=10;d.identity.size='large';assert.equal(run('bba',2,'morale',d).bba.value,14);});
test('D11 BBA total exclui nova contribuição direta',()=>{const d=coreData();d.bbaMode='total';d.bases.bba=10;d.identity.size='large';const r=run('bba',2,'morale',d);assert.equal(r.bba.value,10);assert.equal(r.bba.integrationIssues[0].code,'consolidated-bba');});
test('D12 tamanho F1 preservado',()=>{const d=coreData();d.identity.size='large';const r=derive(d);assert.equal(r.abilities.str.score,20);assert.equal(r.abilities.dex.score,12);assert.equal(r.abilities.con.score,20);assert.equal(r.hpMax.value,45);assert.equal(r.staminaMax.value,26);assert(r.hpMax.warnings.length);});
test('D13 tamanho externo bloqueado',()=>{const r=run('ability.str.score',4,'size');assert.equal(r.abilities.str.score,null);assert.equal(r.abilities.str.integrationIssues[0].code,'external-size');});
test('D14 Fort final não alimenta Estamina',()=>{const r=run('fortitude',2,'morale');assert.equal(r.fortitude.value,9);assert.equal(r.staminaMax.value,20);});
test('D15 Vont final não alimenta Estamina',()=>{const r=run('will',2,'morale');assert.equal(r.will.value,5);assert.equal(r.staminaMax.value,20);});
test('D16 circunstância na CA separada do toque',()=>{const r=derive(coreData(),option(entry('ac',2,'circumstance','a'),entry('ac',3,'circumstance','b')));assert.equal(r.ac.value,17);assert.equal(r.touchAC.value,12);});
test('D17 deflexão elegível em duas consultas explícitas',()=>{const r=derive(coreData(),option(entry('ac',1,'deflection','a'),entry('touchAC',1,'deflection','b')));assert.equal(r.ac.value,13);assert.equal(r.touchAC.value,13);});
test('D18 armadura incompatível no toque',()=>{const r=run('touchAC',4,'armor');assert.equal(r.touchAC.value,null);assert.equal(r.ac.value,12);});
test('D19 agregado armor impede dupla aplicação',()=>{const d=coreData();d.bases.armor=4;const r=run('ac',6,'armor',d);assert.equal(r.ac.value,null);assert.equal(r.touchAC.value,12);});
test('D20 tipos manuais distintos auditados coexistem',()=>{const d=coreData();d.bases.armor=4;const r=run('ac',1,'luck',d);assert.equal(r.ac.value,17);assert.equal(r.touchAC.value,12);});
test('D21 PV direto preserva DV e atuais',()=>{const d=coreData(),before=structuredClone(d),r=run('hpMax',5,'morale',d);assert.equal(r.hpMax.value,45);assert.deepEqual(d,before);assert.equal(r.hitDice.value,5);});
test('D22 Estamina direta preserva atual',()=>{const d=coreData();assert.equal(run('staminaMax',3,'morale',d).staminaMax.value,23);assert.equal(d.stamina.current,8);});
const contextual=(kind='skill',value=2)=>entry('check.'+kind,value,'luck','demo.context',{check:{kind:'skill',skillId:'demo.skill',ability:'dex'}});
test('D23 perícia contextual soma uma vez',()=>{const r=check(coreData(),skill,opts,option(contextual()));assert.equal(r.status,'resolved');assert.equal(r.spec.base,7);assert.equal(r.spec.situational,0);assert.equal(resolveCheck(r.spec,[10]).total,17);});
test('D24 atributo alternativo não recebe contexto de DES',()=>{const d=coreData(),r=check(d,{...skill,ability:'str'},opts,option(contextual()));assert.equal(r.spec.base,6);assert.equal(d.skills[0].ability,'dex');});
test('D25 apenas skillId indicado',()=>{const d=coreData();d.skills.push({...d.skills[0],id:'other'});const r=check(d,{kind:'skill',skillId:'other'},opts,option(contextual()));assert.equal(r.spec.base,5);assert.equal(derive(d,option(contextual())).abilities.dex.value,2);});
test('D26 base manual não é reclassificada',()=>{const d=coreData();d.skills[0].base=1;assert.equal(check(d,skill,opts,option(contextual())).status,'pending');assert.equal(makeCheck(d,skill,opts).base,6);});
test('D27 situacional sem política impede contexto; d20 preservado',()=>{assert.equal(check(coreData(),skill,{...opts,situational:1},option(contextual())).status,'pending');assert.deepEqual(check(coreData(),{kind:'d20'},{...opts,situational:1},option(contextual())).spec,makeCheck(coreData(),{kind:'d20'},{...opts,situational:1}));});
test('D28 inativo não aplica bônus',()=>{const e=entry('ability.str.score',4);e.contribution.activation={state:'inactive',reason:'Manual'};const d=coreData(),r=derive(d,option(e));assert.equal(r.abilities.str.score,16);for(const key of ['fortitude','staminaMax','hpMax'])assert.equal(r[key].value,deriveActor(d)[key].value);});
test('D29 CON pendente bloqueia somente dependentes',()=>{const r=run('ability.con.score',null);assert.equal(r.fortitude.value,null);assert.equal(r.staminaMax.value,20);assert.equal(r.hpMax.value,40);   // 1.1.0: PV e estamina só pelo valor base
assert.equal(r.ac.value,12);assert.equal(r.bba.value,2);});
test('D30 CA pendente não bloqueia toque/PV',()=>{const r=run('ac',null);assert.equal(r.ac.value,null);assert.equal(r.touchAC.value,12);assert.equal(r.hpMax.value,40);});
test('D31 null base não recebe zero fictício',()=>{const d=coreData();d.abilities.str.base=null;assert.equal(run('ability.str.score',4,'enhancement',d).abilities.str.score,null);});
test('D32 determinismo e entrada congelada',()=>{const d=coreData(),e=[entry('ac',2,'morale','a'),entry('ac',4,'morale','b')],before=structuredClone({d,e});const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}};freeze(d);freeze(e);assert.deepEqual(derive(d,option(...e)),derive(d,option(...[...e].reverse())));assert.deepEqual({d,e},before);});
test('D33 sem prova de partição fica pendente',()=>{const e=entry('ac',2);delete e.partition;const r=derive(coreData(),option(e));assert.equal(r.ac.value,null);assert.equal(r.ac.integrationIssues[0].code,'unproven-partition');});
test('D34 soma nova insegura produz erro explícito',()=>assert.throws(()=>run('ac',Number.MAX_SAFE_INTEGER,'luck'),/seguros/));
test('D35 naturais e vantagem preservados',()=>{const e=entry('check.save',2,'luck','ctx',{check:{kind:'save',save:'fortitude'}});const r=check(coreData(),{kind:'save',save:'fortitude'},{...opts,dc:999,mode:'advantage'},option(e));assert.equal(resolveCheck(r.spec,[1,20]).automatic,true);assert.equal(resolveCheck(r.spec,[1,20]).outcome,'success');assert.equal(resolveCheck({...r.spec,mode:'normal'},[1]).outcome,'failure');});
test('D36 contexto inativo e outro descritor não alteram consulta',()=>{const e=contextual();e.contribution.activation={state:'inactive',reason:'Manual'};e.partition='unknown';const d=coreData();d.skills[0].base=1;assert.equal(check(d,skill,{...opts,situational:1},option(e)).spec.base,6);assert.equal(check(d,{kind:'ability',ability:'str'},opts,option(contextual())).spec.base,3);});
test('D37 grants e CON por nível uma vez',()=>{const d=coreData();d.hpMode='grants';d.hpGrants=[{id:'demo.grant',source:'Demo',origin:'level',level:5,count:5,faces:8,results:[8,4,4,4,4],policy:'explicit'}];const before=structuredClone(d);const r=run('ability.con.score',4,'enhancement',d);assert.equal(r.hpMax.value,44);assert.equal(r.hpCon.value,20);assert.deepEqual(d,before);});
test('D38 BBA agregado bloqueia Estamina e preserva independentes',()=>{const d=coreData();d.direct.bbaOther=1;const r=run('bba',2,'morale',d);assert.equal(r.bba.value,null);assert.equal(r.staminaMax.value,null);assert.equal(r.ac.value,12);assert.equal(r.hpMax.value,40);});
test('sujeito/contexto, duplicatas e predicado inválido rejeitados antes do filtro',()=>{for(const mutate of [e=>e.context.subjectId='other',e=>e.context.selector='fortitude',e=>e.predicate={op:'bad'}]){const e=entry('ac',2);mutate(e);assert.throws(()=>derive(coreData(),option(e)));}assert.throws(()=>derive(coreData(),option(entry('ac',2),entry('ac',3))));});
