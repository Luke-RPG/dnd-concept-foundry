import test from 'node:test';
import assert from 'node:assert/strict';
import { abilityBonusSlots, cannotCast } from '../.local-tests/compiled/engine/spells/ability-slots.js';
// linhas da tabela da p.5 (modificador → círculos 1 a 9), transcritas do livro
const TABLE = { 0:[0,0,0,0,0,0,0,0,0], 1:[1,0,0,0,0,0,0,0,0], 2:[1,1,0,0,0,0,0,0,0], 3:[1,1,1,0,0,0,0,0,0], 4:[1,1,1,1,0,0,0,0,0], 5:[2,1,1,1,1,0,0,0,0], 6:[2,2,1,1,1,1,0,0,0],
  7:[2,2,2,1,1,1,1,0,0], 8:[2,2,2,2,1,1,1,1,0], 9:[3,2,2,2,2,1,1,1,1], 10:[3,3,2,2,2,2,1,1,1], 11:[3,3,3,2,2,2,2,1,1], 12:[3,3,3,3,2,2,2,2,1],
  13:[4,3,3,3,3,2,2,2,2], 14:[4,4,3,3,3,3,2,2,2], 15:[4,4,4,3,3,3,3,2,2], 16:[4,4,4,4,3,3,3,3,2], 17:[5,4,4,4,4,3,3,3,3], 18:[5,5,4,4,4,4,3,3,3],
  19:[5,5,5,4,4,4,4,3,3], 20:[5,5,5,5,4,4,4,4,3], 21:[6,5,5,5,5,4,4,4,4], 22:[6,6,5,5,5,5,4,4,4], 23:[6,6,6,5,5,5,5,4,4], 24:[6,6,6,6,5,5,5,5,4] };
test('espaços adicionais reproduzem a tabela da p.5 (modificador 0 a +24)', () => {
  for (const [m, row] of Object.entries(TABLE)) assert.deepEqual(abilityBonusSlots(Number(m)).slice(1), row, `mod +${m}`);
  assert.equal(abilityBonusSlots(24)[0], 0); assert.deepEqual(abilityBonusSlots(-3), new Array(10).fill(0));
});
test('atributo incapaz de conjurar (9 ou menos)', () => {
  assert.ok(cannotCast(9)); assert.ok(!cannotCast(10));
});
