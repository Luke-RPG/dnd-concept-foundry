import test from 'node:test';
import assert from 'node:assert/strict';
import { containerCapacity, contentsKg, fits } from '../.local-tests/compiled/engine/inventory/container.js';
const it = (name, tags = '') => ({ name, system: { tags } });
test('capacidade da Mochila Extra-planar pelo tipo e por etiqueta', () => {
  assert.equal(containerCapacity(it('Mochila Extra-planar (tipo I)')), 125);
  assert.equal(containerCapacity(it('Mochila Extra-planar - Tipo II')), 250);
  assert.equal(containerCapacity(it('Mochila Extraplanar tipo III')), 500);
  assert.equal(containerCapacity(it('Mochila Extra-planar Tipo IV')), 750);
  assert.equal(containerCapacity(it('Mochila Extra-planar')), null);
  assert.equal(containerCapacity(it('Bolsa Qualquer', 'mágico, recipiente:40')), 40);
  assert.equal(containerCapacity(it('Corda', 'recipiente:0')), null);
  assert.equal(containerCapacity(it('Mochila comum')), null);
});
test('peso do conteúdo e limite', () => {
  assert.equal(contentsKg([{ quantity: 2, weight: 1.5 }, { quantity: null, weight: 4 }, { quantity: 3, weight: null }]), 7);
  assert.ok(fits(125, 120, 5)); assert.ok(!fits(125, 120, 5.001));
});
