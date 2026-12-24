import test from 'node:test';import assert from 'node:assert/strict';
import {useOf,wornFxOf,conditionOf,conditionList,automationCounts} from '../.local-tests/compiled/engine/items/automation.js';
import {parseEffects,effectSelector,statEffects} from '../.local-tests/compiled/engine/effects/item-effects.js';
test('ITM-01: tabelas respondem por nome normalizado e ignoram desconhecidos',()=>{assert.equal(useOf('Poção de Cura II').heal,'2d6+2');assert.equal(useOf('poçao de cura ii').heal,'2d6+2');assert.equal(useOf('constructor'),null);assert.equal(wornFxOf('xyz'),null);assert.ok(automationCounts().use>=25);});
test('ITM-02: toda condição e todo uso têm linhas válidas na linguagem de efeitos',()=>{
  for(const c of conditionList()){const r=parseEffects(c.fx.lines);assert.deepEqual(r.errors,[],c.name);}
  for(const n of ['Antídoto','Cápsula para Batalha','Óleo de Vistalonga','Fedegato']){const u=useOf(n);assert.deepEqual(parseEffects(u.fx.lines).errors,[],n);}
});
test('ITM-03: grupos de perícia e atributos entram na linguagem',()=>{
  const r=parseEffects('pericias:mentais -2\natributo:for +4 moral\npv-max +5\nestamina-max +2');assert.deepEqual(r.errors,[]);
  assert.equal(r.effects.filter(e=>e.target.kind==='skill').length,17);
  assert.equal(effectSelector(r.effects.find(e=>e.target.kind==='ability')),'ability.str.score');assert.equal(effectSelector(r.effects.find(e=>e.target.kind==='stat'&&e.target.stat==='hpMax')),'hpMax');
  assert.equal(statEffects(r.effects).length,3);
});
test('ITM-04: condição Cego e Medo IV',()=>{assert.equal(conditionOf('Cego').lines,'ataque -12');const m=parseEffects(conditionOf('Medo IV (Amedrontado)').lines);assert.ok(m.effects.some(e=>e.target.kind==='stat'&&e.target.stat==='ac'&&e.value===-3));});
import {ITEM_FX_RAW,USE_FX_RAW} from '../.local-tests/compiled/data/item-automation.js';
test('ITM-05: todas as linhas de itens vestidos são válidas (variantes incluídas)',()=>{
  for(const [n,l] of Object.entries(ITEM_FX_RAW)){const r=parseEffects(l.replace(/\{v\}/g,'3'));assert.deepEqual(r.errors,[],n);assert.ok(r.effects.length>0,n);}
  assert.equal(wornFxOf('Capa da Sabedoria +4'),'atributo:sab +4 aprimoramento');assert.equal(wornFxOf('Anel de Proteção +2'),'ca +2 deflexao');assert.equal(wornFxOf('Capa da Sabedoria').includes('{v}'),true);
});
test('ITM-06: usos têm só campos conhecidos e efeitos válidos',()=>{for(const [n,u] of Object.entries(USE_FX_RAW)){for(const k of Object.keys(u))assert.ok(['heal','stamina','slot','slotUpTo','temp','cure','fx','note'].includes(k),n+k);if(u.heal)assert.match(u.heal,/^\d+d\d+(\+\d+)?$/,n);}});
