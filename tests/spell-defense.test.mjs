import test from 'node:test';import assert from 'node:assert/strict';
import {viewOf} from '../.local-tests/compiled/foundry/combat-port.js';
import {buildTarget} from '../.local-tests/compiled/engine/combat/sheet-data.js';
const calc=v=>({value:v});
const mk=(flags,resist='',immune='')=>({id:'a',name:'A',flags,system:{identity:{size:'medium',level:3,tags:''},hp:{current:20},combat:{dead:false,critImmune:false,temp:[],rdAmount:0,rdExcept:'',immune,vulnerable:'',resist,extraAttacks:0,twoWeapon:'off'},derived:{bba:calc(1),ac:calc(10),touchAC:calc(10),fortitude:calc(2),hpMax:calc(20),staminaMax:calc(5),abilities:{str:calc(0),dex:calc(0),con:{value:1,score:12}}}}});
const fx=(lines,extra={})=>({'dnd-concept':{spellFx:[{id:'1',spell:'Resistir Elemento',lines,endsAt:null,casterName:'x',...extra}]}});
test('DEF-01: efeito de magia soma resistência e imunidade às da ficha',()=>{
  globalThis.game={time:{worldTime:0}};
  const v=viewOf(mk(fx('resistencia-dano fogo 10\nimunidade-dano frio'),'acido:2'));
  assert.equal(v.combat.resist,'acido:2, fogo:10');assert.equal(v.combat.immune,'frio');
  const b=buildTarget(v,{ref:{kind:'actor',actorId:'a'},tokenId:'t',mutable:true});assert.equal(b.status,'ok');assert.deepEqual(b.value.defenses.resist.find(r=>r.type==='fogo'),{type:'fogo',amount:10});assert.deepEqual([...b.value.defenses.immune],['frio']);
});
test('DEF-02: efeito suprimido não vale; sem efeito nada muda',()=>{
  globalThis.game={time:{worldTime:50}};
  assert.equal(viewOf(mk(fx('resistencia-dano fogo 10',{suppressedUntil:100}))).combat.resist,'');
  globalThis.game={time:{worldTime:150}};assert.equal(viewOf(mk(fx('resistencia-dano fogo 10',{suppressedUntil:100}))).combat.resist,'fogo:10');
  assert.equal(viewOf(mk({})).combat.resist,'');
});
