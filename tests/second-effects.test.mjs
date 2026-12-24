import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSecondOption, parseSecondOptions, describeSecond, pickSecond } from '../.local-tests/compiled/engine/spells/second-effects.js';
import { ruleOf, healFormula } from '../.local-tests/compiled/engine/spells/spell-rules.js';
import { normalizeTag } from '../.local-tests/compiled/engine/combat/item-rules.js';

test('efeito sorteado: condições, rodadas e dano fixo', () => {
  assert.deepEqual(parseSecondOption('Atordoado:2'), [{ kind: 'cond', name: 'Atordoado', rounds: 2 }]);
  assert.deepEqual(parseSecondOption('Exausto I'), [{ kind: 'cond', name: 'Exausto I', rounds: null }]);
  const mix = parseSecondOption('dano:30:energia+Atordoado:2');
  assert.equal(mix.length, 2);
  assert.deepEqual(mix[0], { kind: 'damage', amount: 30, type: 'energia', specialist: 0 });
  assert.equal(parseSecondOption('dano:15:energia:9')[0].specialist, 9);
  assert.equal(describeSecond(mix), '30 de dano (energia) + Atordoado (2 rodadas)');
});
test('sorteio 1dN escolhe a alternativa certa', () => {
  const o = parseSecondOptions('Surdo:1|Atordoado:1|Exausto I|Cego:1');
  assert.equal(o.length, 4);
  assert.equal(pickSecond(o, 0)[0].name, 'Surdo');
  assert.equal(pickSecond(o, 0.99)[0].name, 'Cego');
  assert.equal(parseSecondOptions('').length, 0);
});
test('regras de magia com subtipo, metal e magia conjunta', () => {
  const e = ruleOf(normalizeTag('Espiral de Gelo e Morte'));
  assert.equal(e.exclude, 'morto-vivo'); assert.equal(e.wisMax, 14); assert.match(e.effects, /pv-max -29/);
  assert.equal(ruleOf(normalizeTag('Purgar')).exclude, 'morto-vivo');
  assert.equal(ruleOf(normalizeTag('Atração Chocante')).attackVsTag.bonus, 3);
  assert.equal(ruleOf(normalizeTag('Toque Chocante')).attackVsTag.bonus, 4);
  const v = ruleOf(normalizeTag('Vida Procurando Passagem'));
  assert.deepEqual([v.healByTag.with, v.healByTag.without], [1, 9]);
  const m = ruleOf(normalizeTag('Magma Opus'));
  assert.deepEqual(m.endCost, { slots: 3, damage: 66, type: 'energia' });
  const o = ruleOf(normalizeTag('Oratório Santificado'));
  assert.equal(o.heal.pair, true); assert.equal(healFormula(o.heal, 11, 4), '4d10+4');
  assert.deepEqual(ruleOf(normalizeTag('Magma Opus: Raio de Fogo')).maxTargets, [4, 4]);
});
