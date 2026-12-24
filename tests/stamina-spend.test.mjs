import test from 'node:test';
import assert from 'node:assert/strict';
import { SPEND_OPTIONS, spendOption, validSpend, planSpend, longRestStamina } from '../.local-tests/compiled/engine/combat/stamina-spend.js';
import { parseDefenseFx } from '../.local-tests/compiled/engine/spells/spell-rules.js';
import { parseEffects } from '../.local-tests/compiled/engine/effects/item-effects.js';
test('todas as opções do livro p.13 existem, com faixas conferidas', () => {
  const r = Object.fromEntries(SPEND_OPTIONS.map(o => [o.id, [o.min, o.max, o.step]]));
  assert.deepEqual(r, { ca: [1, 3, 1], save: [1, 3, 1], move: [1, 3, 1], skill: [1, 3, 1], critAvoid: [3, 3, 1], critDamage: [1, 9, 1], dr: [1, 3, 1], maneuver: [1, 3, 1], initiative: [1, 5, 1], hit: [1, 5, 1], offensive: [1, 3, 1], twoHanded: [2, 6, 2], magicDamage: [2, 8, 2], critSave: [2, 6, 2] });
});
test('validação: faixa, passo e saldo', () => {
  const o = spendOption('twoHanded');
  assert.equal(validSpend(o, 3, 10), 'faixa'); assert.equal(validSpend(o, 4, 10), null); assert.equal(validSpend(o, 6, 5), 'saldo'); assert.equal(validSpend(o, 8, 10), 'faixa');
  assert.equal(validSpend(spendOption('ca'), 0, 10), 'faixa'); assert.equal(validSpend(spendOption('ca'), 1.5, 10), 'pontos'); assert.equal(validSpend(spendOption('ca'), 1, null), 'saldo');
  assert.equal(validSpend(spendOption('critAvoid'), 3, 3), null); assert.equal(validSpend(spendOption('critAvoid'), 2, 3), 'faixa');
});
test('gastar desconta a estamina e gera linhas de efeito que o sistema entende', () => {
  for (const o of SPEND_OPTIONS) for (const c of (o.choices ?? [{ id: '' }])) {
    const p = planSpend(o, o.max, c.id, 20);
    assert.equal(p.remaining, 20 - o.max);
    if (!p.lines) { assert.ok(['critAvoid', 'critSave'].includes(o.id)); continue; }
    if (o.id === 'dr') { assert.equal(parseDefenseFx(p.lines).rd.amount, o.max); continue; }
    const r = parseEffects(p.lines); assert.deepEqual(r.errors, [], `${o.id}/${c.id}: ${p.lines}`); assert.ok(r.effects.length >= 1);
  }
  assert.equal(planSpend(spendOption('ca'), 2, '', 10).lines, 'ca +2 sorte');
  assert.equal(planSpend(spendOption('move'), 3, '', 10).lines, 'deslocamento +4.5');
  assert.equal(planSpend(spendOption('skill'), 2, 'mentais', 10).lines, 'pericias:mentais +2 sorte');
  assert.equal(planSpend(spendOption('dr'), 3, '', 10).lines, 'rd 3');
  assert.match(planSpend(spendOption('critSave'), 4, '', 10).effect, /\+10%/);
});
test('descanso longo recupera a estamina inteira', () => { assert.equal(longRestStamina(0, 24), 24); assert.equal(longRestStamina(3, 8), 8); });
