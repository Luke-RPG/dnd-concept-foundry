import assert from 'node:assert/strict';
import { test } from 'node:test';
import { autoOf, billable, describeRule, coalesceRules, propPricePo, refinementPrice, composeName, formatPo, parsePo, priceOf, rarityFor, splitMaterial } from '../.local-tests/compiled/engine/items/upgrades.js';
import { itemAuto, mergeRules } from '../.local-tests/compiled/engine/items/automation.js';

const names = new Map([["fortificacao", "Fortificação"], ["flamejante", "Flamejante"], ["afiada", "Afiada"], ["impactante-menor", "Impactante Menor"], ["impactante-maior", "Impactante Maior"], ["resistencia-a-energia", "Resistência a Energia"]]);
const base = { target: "weapon", baseName: "Espada Longa", enhancement: 0, material: "", properties: [], propNames: names };

test('nome composto segue o padrão do livro e mostra só o degrau mais alto', () => {
  assert.equal(composeName(base), "Espada Longa");
  assert.equal(composeName({ ...base, enhancement: 2, properties: ["impactante-menor", "impactante-maior", "afiada"] }), "Espada Longa Afiada Impactante Maior +2");
  assert.equal(composeName({ ...base, material: "Mithril (armas)", properties: ["flamejante"], enhancement: 1 }), "Espada Longa de Mithril Flamejante +1");
  assert.equal(composeName({ ...base, target: "armor", baseName: "Brunea", properties: ["resistencia-a-energia:fogo:20"] }), "Brunea Resistência a Energia Maior (Fogo)");
});
test('Fortificação no nome: só o grau, sem a porcentagem', () => {
  assert.equal(composeName({ ...base, target: "armor", baseName: "Brunea", properties: ["fortificacao:25"] }), "Brunea Fortificação Leve");
  assert.equal(composeName({ ...base, target: "armor", baseName: "Brunea", properties: ["fortificacao:90"], enhancement: 3 }), "Brunea Fortificação Pesada +3");
});
test('valor: PO com milhar e raridade pelas faixas do livro', () => {
  assert.equal(parsePo("15.000 PO"), 15000); assert.equal(parsePo("250 PO"), 250); assert.equal(parsePo("8 PP"), null); assert.equal(formatPo(1234567), "1.234.567 PO");
  assert.deepEqual([100, 101, 5000, 5001, 20000, 20001, 60000, 60001].map(n => rarityFor(n, true)), ["uncommon", "uncommon", "uncommon", "rare", "rare", "veryRare", "veryRare", "legendary"]);
  assert.equal(rarityFor(9000, false), ""); assert.equal(rarityFor(null, true), "uncommon");
});
test('tabelas de preço do livro: refinação, propriedades, graus e só o degrau mais alto cobra', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(n => refinementPrice("weapon", n)), [1000, 4000, 9000, 16000, 25000]); assert.equal(refinementPrice("armor", 0), 0);
  assert.equal(propPricePo("weapon", "vorpal"), 90000); assert.equal(propPricePo("weapon", "ruina:morto-vivo"), 2000);
  assert.equal(propPricePo("armor", "resistencia-a-energia:fogo:30"), 64000); assert.equal(propPricePo("armor", "resistencia-a-magia:19"), 32000); assert.equal(propPricePo("armor", "fortificacao:90"), 5800);
  assert.equal(propPricePo("weapon", "inexistente"), null);
  assert.deepEqual(billable(["flamejante", "impactante-menor", "impactante-maior"]), ["flamejante", "impactante-maior"]);
  const r = priceOf({ basePo: 15, baseEnhancement: 0, baseMaterial: "", target: "weapon", enhancement: 2, material: "Mithril", mineralPo: () => 4000, properties: [{ entry: "Flamejante", po: 3000 }] });
  assert.equal(r.totalPo, 11015); assert.deepEqual(r.pending, []); assert.equal(rarityFor(r.totalPo, true), "rare");
});
test('preço parte do valor base e é idempotente; o que o livro não traz fica pendente', () => {
  const mineralPo = n => (n === "Mithril" ? 4000 : null);
  const p = { basePo: 15, baseEnhancement: 0, baseMaterial: "", target: "weapon", enhancement: 0, material: "Mithril", mineralPo, properties: [] };
  assert.equal(priceOf(p).totalPo, 4015); assert.equal(priceOf(p).totalPo, 4015);
  const r = priceOf({ ...p, properties: [{ entry: "flamejante", po: null }] });
  assert.deepEqual([...r.pending], ["flamejante"]); assert.equal(r.totalPo, 4015);
  assert.equal(priceOf({ ...p, baseMaterial: "Mithril", material: "" }).totalPo, 15 - 4000);
});
test('automação: refinação, elementos, Afiada, Sagrada, Impactante, Ruína, defesas', () => {
  const a = autoOf({ target: "weapon", enhancement: 2, properties: ["flamejante", "afiada", "impactante-menor", "impactante-maior"] });
  assert.deepEqual(a.rules, ["ataque +2", "dano +2", "dados 1d6 fogo", "margem 1"]); assert.equal(a.extraDice, 2); assert.deepEqual(a.manual, []);
  assert.deepEqual(autoOf({ target: "weapon", enhancement: 0, properties: ["sagrada"] }).rules, ["dados 1d6 radiante", "ataque +2 alvo=mal", "dano +2 alvo=mal"]);
  assert.deepEqual(autoOf({ target: "weapon", enhancement: 0, properties: ["ruina:Morto-vivo"], weaponType: "cortante/perfurante" }).rules, ["dados 2d6 cortante alvo=morto-vivo", "ataque +2 alvo=morto-vivo", "dano +2 alvo=morto-vivo"]);
  assert.equal(autoOf({ target: "weapon", enhancement: 3, properties: ["comandante"] }).rules.at(-1), "dados 3d4");
  const d = autoOf({ target: "armor", enhancement: 1, properties: ["resistencia-a-energia:fogo:20", "resistencia-a-magia:19", "celere", "vorpal-inexistente"] });
  assert.deepEqual(d.effects, ["resistencia-dano fogo 20", "rm +19", "reflexo +3 sorte", "ca +1 sorte"]); assert.deepEqual(d.manual, ["vorpal-inexistente"]); assert.deepEqual(d.rules, []);
});
test('regras iguais somam para caber nos 4 espaços', () => {
  assert.deepEqual(coalesceRules(["dano +1", "dados 1d6 fogo", "dano +2", "dados 1d6 fogo", "margem 1"]), ["dano +3", "dados 2d6 fogo", "margem 1"]);
  assert.deepEqual(coalesceRules(["ataque +2", "ataque -2"]), []);
});
test('itemAuto junta refinação e propriedades da arma e avisa as manuais', () => {
  const item = { name: "Adaga", system: { category: "equipment", autoId: "", auto: "", gear: { kind: "weapon", material: "", enhancement: 2 }, upgrades: { properties: ["flamejante", "agravante"] } }, flags: {} };
  const a = itemAuto(item);
  assert.ok(a); assert.match(a.rules, /ataque \+2/); assert.match(a.rules, /dados 1d6 fogo/); assert.match(a.note, /agravante/);
  assert.equal(itemAuto({ ...item, system: { ...item.system, gear: { kind: "weapon", enhancement: 0 }, upgrades: { properties: [] } } }), null);
  assert.equal(typeof mergeRules, "function");
});

test('descrição em português mostra o tipo do dano', () => {
  assert.equal(describeRule("dados 1d6 fogo"), "+1d6 de dano (fogo)"); assert.equal(describeRule("dados 1d6 eletrico"), "+1d6 de dano (elétrico)");
  assert.equal(describeRule("dados 2d10 frio critico"), "+2d10 de dano (frio) no acerto crítico"); assert.equal(describeRule("ataque +2 alvo=mal"), "+2 no ataque contra mal");
  assert.equal(describeRule("margem 1"), "margem de crítico reduzida em 1 categoria"); assert.equal(describeRule("coisa estranha"), "coisa estranha");
});

test("1.1.0: obra-prima separada do minério — nome, preço e item antigo", () => {
  assert.deepEqual(splitMaterial("Obra-prima (armas)", false), { masterwork: true, mineral: "" });
  assert.deepEqual(splitMaterial("Aço Rubi (armas)", true), { masterwork: true, mineral: "Aço Rubi (armas)" });
  assert.equal(composeName({ target: "weapon", baseName: "Espada Longa", enhancement: 0, material: "Aço Rubi (armas)", masterwork: true, properties: [], propNames: new Map() }), "Espada Longa Obra-prima de Aço Rubi");
  assert.equal(composeName({ target: "weapon", baseName: "Espada Longa", enhancement: 0, material: "Obra-prima (armas)", properties: [], propNames: new Map() }), "Espada Longa Obra-prima");
  const po = n => ({ "Obra-prima": 250, "Aço Rubi": 9000 })[n] ?? null;
  const r = priceOf({ basePo: 15, baseEnhancement: 0, baseMaterial: "", baseMasterwork: false, target: "weapon", enhancement: 0, material: "Aço Rubi", masterwork: true, mineralPo: po, properties: [] });
  assert.equal(r.totalPo, 15 + 250 + 9000);
  const tirar = priceOf({ basePo: 15 + 250 + 9000, baseEnhancement: 0, baseMaterial: "Aço Rubi", baseMasterwork: true, target: "weapon", enhancement: 0, material: "Aço Rubi", masterwork: false, mineralPo: po, properties: [] });
  assert.equal(tirar.totalPo, 15 + 9000);
});
