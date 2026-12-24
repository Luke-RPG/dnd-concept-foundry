import assert from 'node:assert/strict';import {test} from 'node:test';
import {buildAttacker,buildTarget,parseIdList,parseResistList,combatRevision,hpOf} from '../.local-tests/compiled/engine/combat/sheet-data.js';
import {runAttackPipeline} from '../.local-tests/compiled/engine/combat/pipeline.js';
import {CombatExecutor} from '../.local-tests/compiled/services/combat/executor.js';
const combat=(o={})=>({dead:false,critImmune:false,temp:[],rdAmount:0,rdExcept:'',immune:'',vulnerable:'',resist:'',extraAttacks:0,twoWeapon:'off',...o});
const view=(o={})=>({actorId:'a1',name:'Aldo',size:'medium',hpCurrent:30,hpMax:30,staminaMax:5,bba:5,ac:15,touchAC:12,fortitude:4,conScore:14,strMod:3,dexMod:1,combat:combat(),...o});
const weapon=(o={})=>({enabled:true,count:1,sides:8,damageType:'slashing',damageCategory:'physical',flat:3,attackAbility:'str',attackBonus:1,critMin:19,critMultiplier:2,...o});
test('F3-06-01 bônus de ataque = BBA + mod do atributo da arma + bônus da arma',()=>{const r=buildAttacker(view(),weapon(),'Espada','attack');assert.equal(r.status,'ok');assert.deepEqual(r.value.attacker.attackBonuses,[9]);const d=buildAttacker(view(),weapon({attackAbility:'dex'}),'Adaga','attack');assert.deepEqual(d.value.attacker.attackBonuses,[7]);});
test('F3-06-02 ataque total aplica Ataque Extra; investida vira 1 ataque com flag',()=>{const f=buildAttacker(view({combat:combat({extraAttacks:2})}),weapon(),'E','full-attack');assert.equal(f.value.attacker.attackBonuses.length,3);assert.equal(f.value.plan.acPenalty,-3);const c=buildAttacker(view(),weapon(),'E','charge');assert.equal(c.value.attacker.charge,true);assert.equal(c.value.attacker.attackBonuses.length,1);const simple=buildAttacker(view({combat:combat({extraAttacks:2,twoWeapon:'two-weapon'})}),weapon(),'E','attack');assert.equal(simple.status,'ok');assert.equal(simple.value.attacker.attackBonuses.length,1,'ataque simples ignora Ataque Extra e duas armas');assert.equal(buildAttacker(view({combat:combat({extraAttacks:2})}),weapon(),'E','charge').value.attacker.attackBonuses.length,1);});
test('F3-06-03 dado ausente: erro acionável, nada inventado',()=>{for(const w of [weapon({sides:0}),weapon({critMin:0}),weapon({critMultiplier:0}),weapon({enabled:false})]){const r=buildAttacker(view(),w,'E','attack');assert.equal(r.status,'invalid');assert.ok(r.message.length>10);}assert.equal(buildAttacker(view({bba:null}),weapon(),'E','attack').code,'pending-data');assert.equal(buildAttacker(view({combat:combat({dead:true})}),weapon(),'E','attack').code,'attacker-dead');});
test('F3-06-04 alvo exige CA, tamanho, PV, CON, Estamina e Fortitude; morto é recusado',()=>{const ctx={ref:{kind:'actor',actorId:'a1'},tokenId:'t1',mutable:true};assert.equal(buildTarget(view(),ctx).status,'ok');for(const o of [{ac:null},{size:''},{hpMax:null},{conScore:null},{staminaMax:null},{fortitude:null},{hpCurrent:null}])assert.equal(buildTarget(view(o),ctx).code,'pending-data');assert.equal(buildTarget(view({combat:combat({dead:true})}),ctx).code,'target-dead');});
test('F3-06-05 listas de defesa: validação sem eval; formatos ruins são erro',()=>{assert.deepEqual(parseIdList('fogo, frio;acido',''),['fogo','frio','acido']);assert.deepEqual(parseResistList('fogo:5, frio : 10',''),[{type:'fogo',amount:5},{type:'frio',amount:10}]);for(const t of ['fogo','fogo:-1','fogo:5:6','a b:3','fogo:1.5'])assert.throws(()=>parseResistList(t,'$'));assert.throws(()=>parseIdList('ok, <script>',''));const ctx={ref:{kind:'actor',actorId:'a1'},tokenId:'t1',mutable:true};assert.equal(buildTarget(view({combat:combat({resist:'fogo'})}),ctx).status,'invalid');});
test('F3-06-06 revisão muda com PV/defesas e ignora ordem de PV temporário',()=>{const a=combatRevision(view());assert.equal(a,combatRevision(view()));assert.notEqual(a,combatRevision(view({hpCurrent:29})));assert.notEqual(a,combatRevision(view({combat:combat({rdAmount:1})})));const t1=combatRevision(view({combat:combat({temp:[{sourceId:'a',amount:1},{sourceId:'b',amount:2}]})}));const t2=combatRevision(view({combat:combat({temp:[{sourceId:'b',amount:2},{sourceId:'a',amount:1}]})}));assert.equal(t1,t2);});
test('F3-06-07 ponta a ponta: ficha → pipeline → executor aplica o PV uma vez',async()=>{
  const atk=buildAttacker(view(),weapon(),'Espada','attack').value;const tv=view({actorId:'t1',name:'Orc',hpCurrent:30});const tgt=buildTarget(tv,{ref:{kind:'actor',actorId:'t1'},tokenId:'k1',mutable:true}).value;
  const rolls={'t0.a0.attack':[15],'t0.a0.dmg.c1:weapon':[6]};const r=await runAttackPipeline('op.e2e',atk.attacker,[tgt],async q=>rolls[q.key]);assert.equal(r.status,'ok');
  const doc={hp:hpOf(tv),maxHp:30,revision:combatRevision(tv),ledger:[]};let writes=0;
  const port={context:async()=>({localUserId:'gm',localIsGM:true,activeGMUserId:'gm'}),readTarget:async()=>structuredClone(doc),persistRecord:async()=>true,write:async w=>{writes++;doc.hp=w.hp;doc.ledger=w.ledger;doc.revision='nova';return {status:'confirmed',revision:'nova'};}};
  const step=r.targets[0].step;assert.ok(step);const rec={operationId:'op.e2e',requesterId:'p1',kind:'attack',fingerprint:'f',steps:[step],compensates:null};
  const ex=new CombatExecutor();const receipt=await ex.commit(rec,port);assert.equal(receipt.status,'committed');assert.equal(doc.hp.current,30-(6+3));assert.equal((await ex.commit(rec,port)).status,'committed');assert.equal(writes,1);});

test('F3-07-16 dano soma Força (ou Força ×1,5, arredondando para baixo) só quando o campo pede; padrão não muda nada',()=>{
  const flatOf=r=>r.value.attacker.components[0].flat;
  assert.equal(flatOf(buildAttacker(view(),weapon(),'E','attack')),3);
  assert.equal(flatOf(buildAttacker(view(),weapon({damageAbility:'none'}),'E','attack')),3);
  const v=view();const s=v.strMod;assert.equal(flatOf(buildAttacker(v,weapon({damageAbility:'str'}),'E','attack')),3+s);
  assert.equal(flatOf(buildAttacker(v,weapon({damageAbility:'str15'}),'E','attack')),3+Math.floor(s*1.5));
  const r=buildAttacker({...v,strMod:null},weapon({damageAbility:'str'}),'E','attack');assert.equal(r.status,'invalid');});

import {normalizeTag,parseTags,evaluateRules,emptyRule} from '../.local-tests/compiled/engine/combat/item-rules.js';
const rules=(o={})=>({r1:emptyRule(),r2:emptyRule(),r3:emptyRule(),r4:emptyRule(),...o});
test('F4-01-01 tags: normaliza acento, caixa e espaços; lista sem repetição',()=>{
  assert.equal(normalizeTag(' Morto Vivo '),'morto-vivo');assert.equal(normalizeTag('Não-Mortô'),'nao-morto');assert.equal(normalizeTag('***'),'');
  assert.deepEqual(parseTags('Morto-vivo, humanóide; morto vivo ,'),['morto-vivo','humanoide']);});
test('F4-01-02 regras: soma simples, condição por tag do alvo, sem alvo pula as condicionais',()=>{
  const r=rules({r1:{...emptyRule(),kind:'attackBonus',value:2},r2:{...emptyRule(),kind:'damageFlat',value:1},
    r3:{...emptyRule(),kind:'damageDice',count:1,sides:6,requireTag:'Morto Vivo'},r4:{...emptyRule(),kind:'damageDice',count:2,sides:4,damageType:'Fogo',damageCategory:'elemental',forbidTag:'imune-fogo'}});
  const a=evaluateRules(r,['morto-vivo']);assert.equal(a.attackBonus,2);assert.equal(a.flat,1);assert.deepEqual(a.dice.map(d=>[d.slot,d.count,d.sides,d.type]),[['r3',1,6,null],['r4',2,4,'fogo']]);
  const b=evaluateRules(r,['humanoide','imune-fogo']);assert.deepEqual(b.dice,[]);assert.deepEqual(b.skipped.map(s=>[s.slot,s.reason]),[['r3','tag-missing'],['r4','tag-forbidden']]);
  const c=evaluateRules(r,null);assert.equal(c.attackBonus,2);assert.deepEqual(c.skipped.map(s=>s.reason),['no-target','no-target']);
  assert.deepEqual(evaluateRules(undefined,[]),{attackBonus:0,flat:0,dice:[],typedFlat:[],confirm:0,critFlat:0,brutalFlat:0,critShift:0,critMultAdd:0,dieStep:0,applied:[],skipped:[]});});
test('F4-01-03 regra inválida dá erro acionável (dados, tag vazia, valor fracionário)',()=>{
  const bad=o=>()=>evaluateRules(rules({r2:{...emptyRule(),...o}}),[]);
  assert.throws(bad({kind:'damageDice',count:0,sides:6}),/1 a 20 dados/);assert.throws(bad({kind:'damageDice',count:1,sides:1}),/2 a 100 faces/);
  assert.throws(bad({kind:'attackBonus',value:1.5}),/inteiro/);assert.throws(bad({kind:'attackBonus',value:1,requireTag:'###'}),/tag da condição/);
  assert.throws(bad({kind:'damageDice',count:1,sides:6,damageType:'***'}),/tipo de dano/);});
test('F4-01-04 buildAttacker aplica regras: bônus entra no ataque e na etiqueta, dado extra no componente certo, não dobra no crítico',()=>{
  const r=rules({r1:{...emptyRule(),kind:'attackBonus',value:2},r2:{...emptyRule(),kind:'damageFlat',value:1},
    r3:{...emptyRule(),kind:'damageDice',count:1,sides:6,requireTag:'morto-vivo'},r4:{...emptyRule(),kind:'damageDice',count:2,sides:4,damageType:'Fogo',damageCategory:'elemental'}});
  const w=weapon({damageType:'cortante'});
  const plain=buildAttacker(view(),w,'E','attack',{rules:r,targetTags:['humanoide']}).value, undead=buildAttacker(view(),w,'E','attack',{rules:r,targetTags:['morto-vivo']}).value;
  assert.equal(plain.baseBonus,5+3+1+2);assert.deepEqual(plain.parts.at(-1),{key:'rules',value:2});assert.equal(plain.attacker.attackBonuses[0],11);
  const cp=plain.attacker.components,cu=undead.attacker.components;
  assert.equal(cp.length,2);assert.equal(cp[0].extra.length,0);assert.equal(cp[0].flat,3+1);assert.deepEqual(cp[1],{id:'r4',type:'fogo',category:'elemental',weapon:null,extra:[{count:2,sides:4}],flat:0,critFlat:0,brutalFlat:0});
  assert.deepEqual(cu[0].extra,[{count:1,sides:6}]);
  assert.equal(buildAttacker(view(),weapon(),'E','attack').value.parts.length,3,'sem regras, sem etiqueta nova');});
test('F4-01-05 dano extra de dados não é multiplicado pelo crítico (decisão de Lucas)',async()=>{
  const {rollDamageStage,makeRollFn}=await import('../.local-tests/compiled/engine/combat/pipeline.js');
  const r=rules({r1:{...emptyRule(),kind:'damageDice',count:1,sides:6}});const b=buildAttacker(view(),weapon(),'E','attack',{rules:r,targetTags:[]}).value;
  const t=buildTarget(view({actorId:'t',name:'Alvo'}),{ref:{kind:'actor',actorId:'t'},tokenId:'tk',mutable:true}).value;const asked=[];
  const roller=async q=>{asked.push([q.key,q.count,q.sides]);return Array.from({length:q.count},()=>1);};
  await rollDamageStage(b.attacker,t,{attack:{status:'ok',hit:true,natural:20,total:30,threat:true,needsConfirmation:true,brutal:false,brutalRange:null,mode:'normal'},confirmation:{status:'ok',confirmed:true,natural:20,total:30,mode:'normal'},charge:false},makeRollFn(roller,[]),'d');
  assert.deepEqual(asked.filter(a=>/weapon|extra/.test(a[0])).map(a=>[a[0].split(':')[1],a[1],a[2]]),[['weapon',2,8],['extra0',1,6]]);});
test('F4-03-07 buildAttacker usa tags do atacante, a ação e o tipo de dano da arma',()=>{
  const r=rules({r1:{...emptyRule(),kind:'attackBonus',value:1,selfRequireTag:'paladino'},r2:{...emptyRule(),kind:'damageFlat',value:4,onlyAction:'charge'},r3:{...emptyRule(),kind:'damageFlat',value:2,weaponDamageType:'cortante'}});
  const w=weapon({damageType:'cortante'});
  const a=buildAttacker(view({tags:['paladino']}),w,'E','charge',{rules:r}).value, b=buildAttacker(view({tags:[]}),w,'E','attack',{rules:r}).value;
  assert.equal(a.baseBonus-b.baseBonus,1);assert.equal(a.attacker.components[0].flat-b.attacker.components[0].flat,4);
  assert.equal(b.attacker.components[0].flat,3+2,'a regra do tipo de dano vale sem alvo');
  assert.equal(buildAttacker(view(),weapon({damageType:'perfurante'}),'E','attack',{rules:r}).value.attacker.components[0].flat,3);});
test('BAT-B4 tipo de dano duplo do livro («perfurante/cortante») usa o primeiro tipo como id válido',()=>{const r=buildAttacker(view(),weapon({damageType:'perfurante/cortante'}),'Adaga','attack');assert.equal(r.status,'ok');assert.equal(r.value.attacker.components[0].type,'perfurante');});
test('BAT-B8 arma sem tipo de dano causa dano concussivo (decisão de Lucas, 21/12/2026)',()=>{const r=buildAttacker(view(),weapon({damageType:''}),'Garras','attack');assert.equal(r.status,'ok');assert.equal(r.value.attacker.components[0].type,'concussivo');});
