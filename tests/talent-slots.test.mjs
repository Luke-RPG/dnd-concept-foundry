import test from 'node:test';
import assert from 'node:assert/strict';
import { talentSlotsUpTo, assignFeats, freeByKind, featKindOfGroup } from '../.local-tests/compiled/engine/progression/talent-slots.js';

test('SLOT-01: cada nível dá um tipo (tabela p.15)', () => {
  const kinds = n => talentSlotsUpTo(n).filter(s => s.level === n).map(s => s.kind);
  assert.deepEqual(kinds(1), ['general']); assert.deepEqual(kinds(2), ['racial']); assert.deepEqual(kinds(4), ['choice']);
  assert.deepEqual(kinds(7), ['class']); assert.deepEqual(kinds(9), ['general']); assert.deepEqual(kinds(11), ['class']); assert.deepEqual(kinds(12), ['general', 'choice']);
  assert.equal(talentSlotsUpTo(20).filter(s => s.kind === 'racial').length, 3); assert.equal(talentSlotsUpTo(20).filter(s => s.kind === 'class').length, 3);
});
test('SLOT-02: bônus de talento da raça vira espaço geral do 1º nível', () => {
  const s = talentSlotsUpTo(1, 2); assert.equal(s.length, 3); assert.equal(s.filter(x => x.fromRace).length, 2);
});
test('SLOT-03: talento ocupa o espaço do seu tipo; comum extra vai em «atributo ou talento»; o resto fica de fora', () => {
  const slots = talentSlotsUpTo(4); // geral(1), racial(2), geral(3), escolha(4)
  const { states, extra } = assignFeats(slots, [{ id: 'a', kind: 'general' }, { id: 'b', kind: 'general' }, { id: 'c', kind: 'general' }, { id: 'd', kind: 'class' }]);
  assert.equal(states.find(s => s.slot.kind === 'choice').featId, 'c'); assert.deepEqual(extra, ['d']);
  const free = freeByKind(states); assert.deepEqual(free, { general: 0, racial: 1, class: 0 });
});
test('SLOT-04: grupo do talento define o tipo', () => {
  assert.equal(featKindOfGroup('racial'), 'racial'); assert.equal(featKindOfGroup('class'), 'class');
  for (const g of ['general', 'combat', 'skill', 'metamagic', 'firstLevel', 'cooperative', '', undefined]) assert.equal(featKindOfGroup(g), 'general');
});
