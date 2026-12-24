import test from 'node:test';
import assert from 'node:assert/strict';
import { SPELL_FX_TABLE } from '../.local-tests/compiled/data/spell-fx-table.js';
import { SPELL_RULES, ruleOf, buildSpellFx, parseDefenseFx } from '../.local-tests/compiled/engine/spells/spell-rules.js';
import { parseEffects } from '../.local-tests/compiled/engine/effects/item-effects.js';
import { tempFormulaOf } from '../.local-tests/compiled/engine/spells/spell-fx.js';
import { normalizeTag } from '../.local-tests/compiled/engine/combat/item-rules.js';

test('SPFX-01: toda magia da tabela vira regra e todas as linhas são válidas em qualquer nível', () => {
  for (const [name, fx] of Object.entries(SPELL_FX_TABLE)) {
    assert.ok(ruleOf(normalizeTag(name))?.effects, name);
    for (const lvl of [1, 5, 7, 20]) for (const sp of [false, true]) assert.deepEqual(parseEffects(buildSpellFx({ effects: fx }, 'fogo', sp, lvl)).errors, [], `${name} nv${lvl}`);
  }
});
test('SPFX-02: Pele de Camaleão = +1 moral em Furtividade (efeito mecânico, texto interpretativo ignorado)', () => {
  const r = parseEffects(buildSpellFx(ruleOf(normalizeTag('Pele de Camaleão')), 'fogo', false, 1)).effects;
  assert.equal(r.length, 1); assert.equal(r[0].target.skillId, 'furtividade'); assert.equal(r[0].value, 1); assert.equal(r[0].bonusType, 'morale');
});
test('SPFX-03: marcadores por nível do conjurador e especialista', () => {
  const rule = { effects: 'ca +{nc:2+1/6:5} deflexao\nataque {ncs:-1,5:-3,7:-4}\nca +{4|5} escudo' };
  assert.equal(buildSpellFx(rule, 'x', false, 1), 'ca +2 deflexao\nataque -1\nca +4 escudo');
  assert.equal(buildSpellFx(rule, 'x', true, 12), 'ca +4 deflexao\nataque -4\nca +5 escudo');
  assert.equal(buildSpellFx(rule, 'x', false, 40), 'ca +5 deflexao\nataque -4\nca +4 escudo');
  assert.equal(buildSpellFx(rule, 'x', false, 5).split('\n')[1], 'ataque -3');
});
test('SPFX-04: pv-temp, regeneração e defesas', () => {
  assert.equal(tempFormulaOf('ca +1\npv-temp 16'), '16'); assert.equal(tempFormulaOf('pv-temp 1d8+1'), '1d8+1'); assert.equal(tempFormulaOf('pv-temp 0'), null); assert.equal(tempFormulaOf('ca +1'), null);
  const e = parseEffects('regeneracao 4\nca +1\npv-temp 9').effects; assert.equal(e.length, 2); assert.equal(e[0].target.other, 'regen'); assert.equal(e[0].value, 4);
  const d = parseDefenseFx(buildSpellFx(ruleOf(normalizeTag('Armadura Óssea')), 'fogo', false, 1)); assert.equal(d.rd.amount, 3); assert.equal(d.rd.except, 'concussivo'); assert.equal(d.resist[0].type, 'necrotico');
});
test('SPFX-05: regras antigas continuam valendo (Benevolência) e as manuais não ganham efeitos da tabela', () => {
  assert.equal(ruleOf(normalizeTag('Benevolência')).effects, 'resistencia +2 sorte');
  assert.ok(ruleOf(normalizeTag('Portal')).manual); assert.equal(ruleOf(normalizeTag('Portal')).effects, undefined);
  assert.ok(Object.keys(SPELL_RULES).length > 200);
});
