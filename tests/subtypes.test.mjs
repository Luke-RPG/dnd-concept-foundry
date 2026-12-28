import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBTYPE_TABLE, effectiveBonuses, addBonuses, benefitsText, subtypeTags, isUndead, diceCountOf } from '../.local-tests/compiled/engine/progression/subtypes.js';
import { pendingLevels, levelGrant, levelValue } from '../.local-tests/compiled/engine/progression/hit-dice.js';
import { BACKGROUND_TABLE, backgroundEffects, backgroundSkills, languageAllowance, regionalPicksOf, validBackgroundSkills } from '../.local-tests/compiled/engine/progression/library.js';
import { SKILL_CATALOG } from '../.local-tests/compiled/engine/progression/skills.js';
import { derivedTargetTags } from '../.local-tests/compiled/engine/combat/target-tags.js';

const sub = n => SUBTYPE_TABLE.find(r => r.name === n);
test('ADR-076 tabela de subtipos (p.16): 60 linhas, conferidas', () => {
  assert.equal(SUBTYPE_TABLE.length, 60);
  assert.equal(new Set(SUBTYPE_TABLE.map(r => r.name)).size, 60);
  const d = sub('Dragão'); assert.deepEqual([d.dvBonus, d.str, d.con, d.talentBonus, d.bbaBonus, d.fortitude], [6, 6, 8, 4, 5, 4]);
  const l = sub('Humanoide (leonino)'); assert.deepEqual([l.str, l.int, l.wis, l.cha], [1, -1, -3, 3]);
  assert.equal(sub('Humanoide (humano)').talentBonus, 1);
  assert.equal(sub('Limo').will, -8); assert.equal(sub('Humanoide (thrall)').reflex, 1); assert.equal(sub('Humanoide (meio-gigante)').bbaBonus, 1);
});
test('ADR-076 bônus de vários subtipos se somam; o subtipo da raça não conta duas vezes', () => {
  const total = addBonuses([sub('Humanoide (leonino)'), sub('Aberração')]);
  assert.equal(total.str, 5); assert.equal(total.cha, -5); assert.equal(total.dvBonus, 3); assert.equal(diceCountOf(total), 4);   // leonino + aberração = 4d8 por nível
  const race = (rd) => ({ name: 'Leonino', system: { category: 'race', raceData: rd, profile: { subtype: 'Humanoide (leonino)' } } });
  const item = s => ({ name: s.name, system: { category: 'subtype', raceData: s } });
  const zero = { dvBonus: 0, str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0, talentBonus: 0, bbaBonus: 0, fortitude: 0, reflex: 0, will: 0 };
  // raça nova (zerada) + subtipo concedido: soma uma vez
  assert.equal(effectiveBonuses([race(zero), item(sub('Humanoide (leonino)'))]).total.cha, 3);
  // ficha antiga: raça ainda com os números + mesmo subtipo na ficha: não duplica
  assert.equal(effectiveBonuses([race({ ...zero, cha: 3, str: 1 }), item(sub('Humanoide (leonino)'))]).total.cha, 3);
  // ficha antiga + subtipo extra: o extra soma
  assert.equal(effectiveBonuses([race({ ...zero, cha: 3 }), item(sub('Humanoide (leonino)')), item(sub('Aberração'))]).total.cha, -5);
  assert.equal(effectiveBonuses([item(sub('Elemental'))]).total.str, 4);
});
test('ADR-076 etiquetas de subtipo (morto-vivo) e texto dos ganhos', () => {
  assert.ok(isUndead(['Corruptor Morto-Vivo'])); assert.ok(isUndead(['Corruptor Morto-Vivo (incorpóreo)', 'Aberração'])); assert.ok(!isUndead(['Humanoide (anão)']));
  assert.ok(subtypeTags(['Humanoide (anão)']).includes('humanoide')); assert.ok(subtypeTags(['Humanoide (anão)']).includes('anao'));
  assert.deepEqual(derivedTargetTags([{ name: 'Corruptor Morto-Vivo', system: { category: 'subtype' } }]).includes('morto-vivo'), true);
  assert.match(benefitsText(sub('Dragão')), /\+6 dados de vida/); assert.match(benefitsText(sub('Humanoide (humano)')), /\+1 talento/);
});
test('ADR-076 dados de vida por nível com vários dados (1 + dx)', () => {
  const g1 = levelGrant('a', 1, 8, null, 's', 4); assert.equal(g1.count, 4); assert.equal(levelValue(1, 8, [], 4), 32);
  const g2 = levelGrant('b', 2, 8, [1, 8, 3, 5], 's', 4); assert.equal(levelValue(2, 8, g2.results), 4 + 8 + 4 + 5);   // abaixo da metade conta como metade
  assert.throws(() => levelGrant('c', 2, 8, [1, 2], 's', 4));
  assert.deepEqual(pendingLevels(2, [g1, g2], 4), []);
  assert.deepEqual(pendingLevels(2, [g1, g2], 1), [1, 2]);   // mudou a quantidade de dados: precisa rolar de novo
  assert.deepEqual(pendingLevels(2, [g1], 4), [2]);
});
test('ADR-076 antecedentes e idiomas', () => {
  const ids = new Set(SKILL_CATALOG.map(s => s.id));
  assert.equal(BACKGROUND_TABLE.length, 23);
  for (const b of BACKGROUND_TABLE) { assert.ok(ids.has(b.skills[0]) && ids.has(b.skills[1]), b.name); assert.notEqual(b.skills[0], b.skills[1]); }
  assert.equal(backgroundEffects(['oficios', 'concentracao']), 'pericia:oficios +1 sorte\npericia:concentracao +1 sorte');
  assert.deepEqual(backgroundSkills('pericia:oficios +1 sorte\npericia:concentracao +1 sorte'), ['oficios', 'concentracao']);
  assert.equal(validBackgroundSkills('oficios', 'oficios') !== null, true); assert.equal(validBackgroundSkills('oficios', 'furto'), null);
  assert.equal(languageAllowance(9, 0), 0); assert.equal(languageAllowance(10, 0), 1); assert.equal(languageAllowance(23, 1), 3); assert.equal(languageAllowance(null, 0), 0);
  assert.equal(regionalPicksOf('escolher um regional'), 1); assert.equal(regionalPicksOf('grull, eldarin'), 0);
});

import { LANGUAGE_TABLE, REGIONAL_LANGUAGES, LANGUAGE_NAMES, languageDescription, ALIGNMENTS } from '../.local-tests/compiled/engine/progression/library.js';
import { normalizeTag } from '../.local-tests/compiled/engine/combat/item-rules.js';
test('idiomas da p.33: 56 raciais com grupo + 15 regionais; tendências', () => {
  assert.equal(LANGUAGE_TABLE.length, 56); assert.equal(REGIONAL_LANGUAGES.length, 15);
  assert.equal(new Set(LANGUAGE_NAMES.map(normalizeTag)).size, LANGUAGE_NAMES.length);
  assert.match(languageDescription('Eldarin'), /alto elfos, elfos, drows/);
  assert.match(languageDescription('tu’zhari'), /githyankis/);   // apóstrofo tipográfico dos itens já cadastrados
  assert.match(languageDescription('Djeshar'), /Essos/);
  assert.equal(languageDescription('inventado'), 'Grupo: —');
  assert.equal(ALIGNMENTS.length, 9); assert.match(ALIGNMENTS[0].label, /Leal e Bom \(LB\)/);
});

import { languageParts } from '../.local-tests/compiled/engine/progression/library.js';
test('idioma: significado e grupo separados', () => {
  assert.deepEqual(languageParts('Eldarin'), { meaning: 'Élfico antigo', group: 'alto elfos, elfos, drows' });
  assert.deepEqual(languageParts('Djeshar'), { meaning: 'Idioma muito antigo e preservado, utilizado pelos sacerdotes e xamãs', group: 'Essos' });
  assert.deepEqual(languageParts('inventado'), { meaning: '', group: '' });
});
import { subtypeBonusesOf } from '../.local-tests/compiled/engine/progression/subtypes.js';
test('28/12 Draconato: o +1 de Fortitude do subtipo é o racial do Parentesco Dracônico; não entra também na base', () => {
  const draco = SUBTYPE_TABLE.find(r => r.name === 'Humanoide (draconato)');
  assert.deepEqual([draco.str, draco.cha, draco.fortitude], [2, 1, 0]);
  const copiaAntiga = { ...draco, fortitude: 1 };   // subtipo já copiado numa ficha antes da correção
  assert.equal(subtypeBonusesOf('Humanoide (draconato)', copiaAntiga).fortitude, 0);
  assert.equal(subtypeBonusesOf('Humanoide (draconato)', copiaAntiga).str, 2);
  const eff = effectiveBonuses([{ name: 'Draconato', system: { category: 'race', raceData: addBonuses([]) } }, { name: 'Humanoide (draconato)', system: { category: 'subtype', raceData: copiaAntiga } }]);
  assert.equal(eff.total.fortitude, 0);
  assert.equal(subtypeBonusesOf('Dragão', SUBTYPE_TABLE.find(r => r.name === 'Dragão')).fortitude, 4);   // outros subtipos não mudam
});
