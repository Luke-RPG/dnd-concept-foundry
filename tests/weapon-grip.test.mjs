import assert from 'node:assert/strict';import {test} from 'node:test';
import {buildAttacker} from '../.local-tests/compiled/engine/combat/sheet-data.js';
import {effectiveHands,gripDamageAbility,largeWeaponPenalty,parseDice} from '../.local-tests/compiled/engine/combat/weapon-grip.js';
const combat=(o={})=>({dead:false,critImmune:false,temp:[],rdAmount:0,rdExcept:'',immune:'',vulnerable:'',resist:'',extraAttacks:0,twoWeapon:'off',...o});
const view=(o={})=>({actorId:'a1',name:'Aldo',size:'medium',hpCurrent:30,hpMax:30,staminaMax:5,bba:5,ac:15,touchAC:12,fortitude:4,conScore:14,strMod:4,dexMod:1,combat:combat(),...o});
const weapon=(o={})=>({enabled:true,count:1,sides:8,damageType:'cortante',damageCategory:'physical',flat:0,attackAbility:'str',damageAbility:'str',attackBonus:0,critMin:19,critMultiplier:2,...o});
const flat=r=>r.value.attacker.components[0].flat;
test('GRIP-01 mãos efetivas: escolha da ficha vence; auto usa o livro',()=>{assert.equal(effectiveHands('auto','two'),'two');assert.equal(effectiveHands('auto','one'),'one');assert.equal(effectiveHands('auto',''),'one');assert.equal(effectiveHands('one','two'),'one');assert.equal(effectiveHands('two','one'),'two');});
test('GRIP-02 Força ×1,5 só com 2 mãos; «auto» segue a arma do livro; sem «Soma ao dano» nada muda',()=>{
  assert.equal(gripDamageAbility('str','auto','one'),'str');assert.equal(gripDamageAbility('str','auto','two'),'str15');
  assert.equal(gripDamageAbility('str','two','one'),'str15');assert.equal(gripDamageAbility('str15','one','two'),'str');assert.equal(gripDamageAbility('none','two','two'),'none');});
test('GRIP-03 espada longa de 1 mão = +4; mesma arma a 2 mãos = ×1,5 (+6)',()=>{
  const g={handed:'one'};
  assert.equal(flat(buildAttacker(view(),weapon({grip:'one'}),'Espada Longa','attack',{gear:g})),4);
  assert.equal(flat(buildAttacker(view(),weapon({grip:'two'}),'Espada Longa','attack',{gear:g})),6);
  assert.equal(flat(buildAttacker(view(),weapon(),'Espada Longa','attack',{gear:g})),4);   // auto + livro 1 mão
  assert.equal(flat(buildAttacker(view(),weapon(),'Montante','attack',{gear:{handed:'two'}})),6);});
test('GRIP-04 arma grande: dado «Dano (G)» da tabela; −8 no ataque e desvantagem sem Empunhadura Primata',()=>{
  const m=buildAttacker(view(),weapon(),'Espada Longa','attack',{gear:{handed:'one'}}), g=buildAttacker(view(),weapon({size:'large'}),'Espada Longa','attack',{gear:{handed:'one'}});
  const w=r=>r.value.attacker.components[0].weapon;
  assert.deepEqual([w(m).count,w(m).sides],[1,8]);assert.deepEqual([w(g).count,w(g).sides],[2,6]);
  assert.equal(g.value.attacker.attackBonuses[0],m.value.attacker.attackBonuses[0]-8);assert.equal(g.value.disadvantage,true);assert.equal(m.value.disadvantage,undefined);
  const p=buildAttacker(view({primalGrip:true}),weapon({size:'large'}),'Espada Longa','attack',{gear:{handed:'one'}});assert.equal(p.value.attacker.attackBonuses[0],m.value.attacker.attackBonuses[0]);assert.equal(p.value.disadvantage,undefined);
  const big=buildAttacker(view({size:'large'}),weapon({size:'large'}),'Espada Longa','attack',{gear:{handed:'one'}});assert.equal(big.value.attacker.attackBonuses[0],m.value.attacker.attackBonuses[0]);});
test('GRIP-05 arma fora da tabela: usa «Dano (G)» da ficha da arma; sem ele, mantém o dado',()=>{
  const w=r=>r.value.attacker.components[0].weapon;
  const a=buildAttacker(view(),weapon({size:'large'}),'Arma Caseira','attack',{gear:{damageLarge:'2d10'}});assert.deepEqual([w(a).count,w(a).sides],[2,10]);
  const b=buildAttacker(view(),weapon({size:'large'}),'Arma Caseira','attack',{gear:{}});assert.deepEqual([w(b).count,w(b).sides],[1,8]);
  assert.deepEqual(parseDice(' 3d8 '),{count:3,sides:8});assert.equal(parseDice('abc'),null);});
test('GRIP-06 penalidade só para arma grande nas mãos de quem não é Grande',()=>{assert.deepEqual(largeWeaponPenalty('medium','medium',false),{attack:0,disadvantage:false});assert.deepEqual(largeWeaponPenalty('large','small',false),{attack:-8,disadvantage:true});assert.deepEqual(largeWeaponPenalty('large','huge',false),{attack:0,disadvantage:false});});
