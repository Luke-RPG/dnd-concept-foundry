import test from 'node:test';import assert from 'node:assert/strict';
import {parseUses,usesMax,usesState} from '../.local-tests/compiled/engine/items/uses.js';
import {parseTable,rulesFromText,parseAutoSpec} from '../.local-tests/compiled/engine/items/spec.js';
import {itemAuto,autoToWrite,weaponRulesOf,tableCount} from '../.local-tests/compiled/engine/items/automation.js';
import {ITEM_TABLE_TEXT} from '../.local-tests/compiled/data/item-table.js';
import {parseEffects} from '../.local-tests/compiled/engine/effects/item-effects.js';
const item=(name,system={})=>({name,system:{autoId:'',auto:'',effects:'',...system}});
test('TBL-01: a tabela curada inteira é válida e grande',()=>{const r=parseTable(ITEM_TABLE_TEXT);assert.deepEqual(r.errors,[]);assert.ok(r.rows.length>500);assert.ok(tableCount()>500)});
test('TBL-02: usos por atributo, nível e teto',()=>{
  const d=parseUses('1+mod:des~max4/dia');assert.equal(d.per,'dia');
  assert.equal(usesMax(d.formula,{mods:{dex:6},level:3}),4);
  assert.equal(usesMax('mod:sab',{mods:{wis:null},level:1}),null);
  assert.equal(usesState(parseUses('3/dia'),1,{mods:{},level:1}).left,2);
});
test('TBL-03: regras de arma em texto viram os espaços r1..r4',()=>{
  const r=rulesFromText('dados 3d4 alvo=animal ; ataque +2');assert.equal(r.r1.kind,'damageDice');assert.equal(r.r1.count,3);assert.equal(r.r1.requireTag,'animal');assert.equal(r.r2.kind,'attackBonus');assert.equal(r.r3.kind,'none');
  assert.equal(rulesFromText('dados 3x4'),null);assert.equal(rulesFromText('veneno +1'),null);
});
test('TBL-04: arma mágica da tabela entrega regras; regras da ficha vencem',()=>{
  const w=item('Espada Longa Feral');assert.equal(weaponRulesOf(w).r1.requireTag,'animal');
  assert.equal(itemAuto(w).id,'espada-longa-feral');
  const own={r1:{kind:'damageFlat',value:1},r2:{kind:'none'},r3:{kind:'none'},r4:{kind:'none'}};assert.equal(weaponRulesOf({...w,system:{...w.system,rules:own}}),own);
});
test('TBL-05: gravar automação no item (autoId + auto) e sobreviver a renomeação',()=>{
  const w=autoToWrite(item('Escudo Sentinela'));assert.ok(w);assert.equal(w.autoId,'escudo-sentinela');
  assert.ok(parseAutoSpec(w.auto));
  const renamed=item('Meu escudo',{autoId:w.autoId,auto:w.auto});assert.deepEqual(parseEffects(itemAuto(renamed).effects).errors,[]);assert.match(itemAuto(renamed).effects,/iniciativa/);
  assert.equal(autoToWrite(renamed),null);assert.equal(autoToWrite(item('Nome Inventado Qualquer')),null);
});
test('TBL-06: efeito escrito à mão vence a automação; usos de habilidade viram contador',()=>{
  assert.equal(itemAuto(item('Escudo Sentinela',{effects:'ca +1'})).effects,'ca +1');
  assert.ok(itemAuto(item('Absorver Vida')).uses);
});
test('TBL-07: bombas e curativos têm uso próprio',()=>{assert.equal(itemAuto(item('Bomba flamejante')).use.dmg,'1d8 fogo');assert.equal(itemAuto(item('Bala curativa')).use.heal,'1d8+1')});
test('TBL-08: cura recebida entra na linguagem de efeitos',()=>{const r=parseEffects('cura-recebida +1d4 | descritor:cura');assert.deepEqual(r.errors,[]);assert.equal(r.effects[0].target.other,'healTaken')});
test('TBL-09: item que conjura aponta a magia pelo nome; armas de investida e dano fixo viram regras',()=>{
  assert.equal(itemAuto(item('Manto Vivo')).use.cast,'Dissipar Magia Maior');assert.equal(itemAuto(item('Manto Vivo')).uses.per,'dia');
  assert.equal(weaponRulesOf(item('Lança')).r1.onlyAction,'charge');assert.equal(weaponRulesOf(item('Soqueira Extrema')).r1.value,2);
});
import {mergeRules} from '../.local-tests/compiled/engine/items/automation.js';
test('TBL-10: munição arma regras de arma; regras somam nos espaços livres e o excedente é contado',()=>{
  const a=itemAuto(item('Flecha de prata'));assert.equal(a.use.arm.ammo,true);
  const extra=rulesFromText(a.use.arm.rules);const base=rulesFromText('dados 1d6 fogo ; dano +1');
  const m=mergeRules(base,[extra]);assert.equal(m.dropped,1);assert.equal(m.rules.r3.requireTag,'vampiro');assert.equal(m.rules.r4.requireTag,'fada');
  assert.equal(mergeRules(undefined,[]).dropped,0);
});
test('TBL-11: cobertura por tempo, atributo de conjuração e ferramentas condicionais',()=>{
  assert.equal(itemAuto(item('Recobrir com Ácido')).use.arm.seconds,60);
  assert.equal(parseAutoSpec('{"use":{"cast":"Sono","castAbility":"car"}}').use.castAbility,'car');assert.equal(parseAutoSpec('{"use":{"castAbility":"for"}}'),null);
  assert.equal(parseAutoSpec('{"use":{"arm":{"rules":"veneno +1"}}}'),null);
  const k=itemAuto(item('Kit de Disfarce'));assert.match(k.effects,/disfarces/);assert.equal(k.uses.per,'carga');
});

import { whenMatches, spellFxFor, sumSpellFx } from "../.local-tests/compiled/engine/items/spell-fx.js";
import { rulesFromText as rft } from "../.local-tests/compiled/engine/items/spec.js";
import { itemAuto as ia } from "../.local-tests/compiled/engine/items/automation.js";
test("TBL-12 condicao de magia: tradicao, escola, circulo, E/OU e desconhecido", () => {
  const s = { circle: 3, school: "evocation", tradition: "arcane", descriptors: "fogo", damage: { count: 1, flat: 0, type: "fogo" } };
  assert.equal(whenMatches("tradicao:arcana+escola:evocacao", s), true);
  assert.equal(whenMatches("tradicao:divina", s), false);
  assert.equal(whenMatches("tradicao:divina,descritor:fogo", s), true);
  assert.equal(whenMatches("circulo:<=2", s), false);
  assert.equal(whenMatches("alvo-unico", s), null);
});
test("TBL-13 regras de arma novas: critico, brutal, confirma e tipado", () => {
  const r = rft("dano +5 critico ; dano +4 brutal ; confirma +7 ; dano +3 frio");
  assert.ok(r); assert.equal(r.r1.critOnly, true); assert.equal(r.r2.brutalOnly, true); assert.equal(r.r3.kind, "confirmBonus"); assert.equal(r.r4.damageType, "frio");
});
test("TBL-14 material especial entra na automacao da arma e da armadura", () => {
  const w = ia({ name: "Espada", system: { gear: { kind: "weapon", material: "Ferro Frio" } } });
  assert.match(w.rules, /dano \+3 frio/);
  const a = ia({ name: "Cota", system: { gear: { kind: "armor", material: "Ferro Infernal" } } });
  assert.match(a.effects, /resistencia-dano fogo 5/);
});

test("TBL-15 alvos novos: penetracao de RM, ataque extra e reducao por fonte", () => {
  const r = parseEffects("penetracao-rm +2 inerente\nataque-extra +1\ndeslocamento +1,5");
  assert.deepEqual(r.errors, []); assert.equal(r.effects.length, 3); assert.equal(r.effects[2].value, 1.5);
  const a = itemAuto(item("Escudo de Absorção Mágica")); assert.match(a.effects, /resistencia-dano magia 21/);
});
test("TBL-16 talentos curados entram pela tabela", () => {
  assert.match(itemAuto(item("Vitalidade")).effects, /pv-max \+3/);
  assert.match(itemAuto(item("Elusivo")).effects, /ca \+5 sorte/);
});

import { weaponFx as wfx } from "../.local-tests/compiled/engine/items/weapon-fx.js";
test("TBL-17 escolha: sem escolha some a linha, com escolha vira id; escolhas gravadas", () => {
  const w = { name: "Foco em Perícia", system: { autoId: "", auto: "", effects: "" } };
  assert.equal(itemAuto(w).effects, "");
  const w2 = { ...w, flags: { "dnd-concept": { choice: { id: "acrobacia" } } } };
  assert.match(itemAuto(w2).effects, /pericia:acrobacia \+3 inerente/);
  const st = autoToWrite({ name: "Foco em Magia", system: { autoId: "", auto: "", choices: "" } });
  assert.match(st.choices, /Evocação/);
});
test("TBL-18 usos extras, escala e novos alvos", () => {
  const r = parseEffects("usos:adrenalina-pura +3\ncura +2xcirculo | descritor:cura\nignora-rd 5\ncorrida 3\nvoo 12\nrm +1xnivel");
  assert.deepEqual(r.errors, []); assert.equal(r.effects[0].target.key, "adrenalina-pura"); assert.equal(r.effects[1].scale, "circle"); assert.equal(r.effects[5].scale, "level");
});
test("TBL-19 talento de arma escolhida vale so com a arma escolhida", () => {
  const e = parseEffects("ataque +1 sorte | arma:espada-longa").effects.map(x => ({ ...x, source: "Foco" }));
  assert.equal(wfx(e, "Espada Longa").auto.length, 1); assert.equal(wfx(e, "Adaga").auto.length, 0);
});

import { classUsesAt, classRadiusAt, usesExpr } from "../.local-tests/compiled/engine/items/class-uses.js";
import { auraFor } from "../.local-tests/compiled/engine/effects/aura.js";
test("TBL-20 usos e alcance vindos da tabela da classe", () => {
  const lv = { l1: { features: "Julgamento 1/dia, Olhar Austero" }, l3: { features: "Julgamento 2/dia, [Fúria: 2+mod cons.]" }, l4: { features: "Aura Ofensiva (6m), Maldição da Lâmina (1/dia)" } };
  assert.equal(classUsesAt(lv, 2).get("julgamento").formula, "1");
  assert.equal(classUsesAt(lv, 3).get("julgamento").formula, "2");
  assert.equal(classUsesAt(lv, 3).get("furia").formula, "2+mod:con");
  assert.equal(classUsesAt(lv, 4).get("maldicao-da-lamina").formula, "1");
  assert.equal(classRadiusAt(lv, 4).get("aura-ofensiva"), 6); assert.equal(classRadiusAt(lv, 3).get("aura-ofensiva"), undefined);
  assert.equal(usesExpr("1d6"), null);
});
test("TBL-21 aura: aliados no raio, inimigos, companheiros; dono nao recebe a propria aura de aliados", () => {
  const e = (line) => parseEffects(line).effects.map(x => ({ ...x, source: "Aura" }));
  const P = (key, disposition, x, extra = {}) => ({ key, disposition, x, y: 0, ...extra });
  const d = (a, b) => Math.abs(a.x - b.x);
  const boss = { ...P("dono", 1, 0), effects: [...e("aliados3:ataque +1 moral"), ...e("inimigos6:ataque -1 inerente"), ...e("companheiros:dano +2 moral")] };
  const got = auraFor([P("dono", 1, 0), P("amigo", 1, 2), P("longe", 1, 5), P("inimigo", -1, 5), P("lobo", 1, 50, { owner: "dono" })], [boss], d);
  assert.equal(got.get("amigo").length, 1); assert.equal(got.get("longe"), undefined); assert.equal(got.get("dono"), undefined);
  assert.equal(got.get("inimigo")[0].value, -1); assert.equal(got.get("lobo").length, 1); assert.equal(got.get("lobo")[0].aura, undefined);
});
test("TBL-22 escala por talentos, modificador e parser de aura/raio", () => {
  const r = parseEffects("ataque +1xtalentos-combate/4 moral\nresistencia +1xmeio-mod-car inerente\naura3@aura-ofensiva:dano +1 inerente\nraio:aura-de-protecao +3\naliados3:pericias:todas +1 sorte");
  assert.deepEqual(r.errors, []);
  assert.equal(r.effects[0].scale, "feat:combat"); assert.equal(r.effects[0].cap, 4); assert.equal(r.effects[1].scale, "halfmod:cha");
  assert.equal(r.effects[2].aura.from, "aura-ofensiva"); assert.equal(r.effects[3].target.key, "aura-de-protecao");
  assert.ok(r.effects.slice(4).every(x => x.aura.mode === "allies" && x.target.kind === "skill")); assert.equal(parseEffects("aura:dano +1 inerente").errors.length, 1);
});

import { splitShares, damageHp } from "../.local-tests/compiled/engine/combat/split.js";
import { resolveFormula, formulaNumber, isFormula } from "../.local-tests/compiled/engine/items/formula.js";
import { classDiceAt } from "../.local-tests/compiled/engine/items/class-uses.js";
import { cleanUse } from "../.local-tests/compiled/engine/items/spec.js";
test("TBL-23 dano dividido: partes e aplicacao em PV/temporarios", () => {
  assert.deepEqual(splitShares(9), { mine: 5, partner: 4 }); assert.deepEqual(splitShares(0), { mine: 0, partner: 0 });
  const r = damageHp({ current: 10, temp: [{ sourceId: "a", amount: 3 }], dead: false }, 5, 4);
  assert.equal(r.current, 8); assert.equal(r.temp.length, 0);
  assert.equal(damageHp({ current: 1, temp: [], dead: false }, 20, 4).dead, true);
});
test("TBL-24 formulas de habilidade, dado da classe e usos novos", () => {
  const ctx = { mods: { con: 3, cha: -1, wis: 2 }, level: 5 };
  assert.equal(formulaNumber("4+mod:con", ctx), 7); assert.equal(formulaNumber("9+nivel+mod:car", ctx), 13); assert.equal(formulaNumber("1d8+mod:car", ctx), null);
  assert.equal(resolveFormula("1d8+mod:car", ctx), "1d8-1"); assert.equal(isFormula("eval(1)"), false); assert.equal(resolveFormula("mod:int", ctx), null);
  assert.equal(classDiceAt({ l1: { features: "Canção de Inspiração (1d4)" }, l6: { features: "Canção de Inspiração (1d6)" } }, 7).get("cancao-de-inspiracao"), "1d6");
  assert.ok(cleanUse({ all: true, spends: "repertorio", tempF: "10+mod:con", fx: { lines: "ataque +{dado} competencia", seconds: null, rounds: "4+mod:car" } }));
  assert.ok(cleanUse({ tempF: "1d6+1d10+mod:car" })); assert.equal(cleanUse({ tempF: "1d6+x" }), null); assert.equal(cleanUse({ spends: "Maiusculo" }), null);
});

import { parseAll } from "../.local-tests/compiled/engine/summons/stat-block.js";
test("TBL-25 fichas dos livros em formatos alternativos (companheiro, guia, golem, elemental)", () => {
  const lobo = "Lobo – 1 º nível animal (médio) Dados de Vida: 2 d 8 +4 (19) Deslocamento: 9 m (6 quadrados) CA: 13 (+3 destreza) BBA: +2/Agarrar: +4 Ataque: x 1 mordida +5 (1 d 6 +2) 20 /x 2 Ataques Especiais: - Qualidades Especiais: faro. Fortitude: +4, Reflexos: +5, Vontade: +3 FOR: 14 (+2), DES: 16 (+3), CON: 14 (+2), INT: 4 (-3) SAB: 12 (+1) CAR: 10 (+0) Talentos: acuidade com arma (mordida)";
  const [b] = parseAll(lobo); assert.deepEqual(b.problems, []); assert.equal(b.hp, 19); assert.equal(b.name, "Lobo"); assert.equal(b.size, "medium"); assert.equal(b.attacks[0].dice.sides, 6); assert.equal(b.saves.ref, 5);
  const golem = "Golem de Pedra [Constructo grande] - neutro/leal Dado de Vida: 21d8+168 (292) Deslocamento: 12m CA: 22 (-1 tamanho, +1 destreza, +13 armadura natural) - toque 10 BBA: +8 Ataque: x3 pancadas +17/+17/+17 (2d8+8 concussivo) Ataque Especial: lentidão Qualidades Especiais: RD 15/adamante Fortitude: +20, Reflexos: +8, Vontade: +7 Força 26(+8), Destreza 13(+1), Constituição 22(+6), Inteligência 1(-5), Sabedoria 10(+0), Carisma 1(-5) Talentos: vitalidade";
  const [g] = parseAll(golem); assert.deepEqual(g.problems, []); assert.equal(g.size, "large"); assert.equal(g.touchAc, 10); assert.equal(g.level, 21);
});

test("TBL-26 motor de talentos que melhoram habilidades e padrões de tipo", () => {
  const r = parseEffects("rodadas:furia +3\nbonus:brado-de-guerra +1\nusos:chi +4\nca +1\ndano +1d6 fogo\ndano +2");
  assert.deepEqual(r.errors, []); assert.equal(r.effects[0].target.other, "abilityRounds"); assert.equal(r.effects[0].target.key, "furia"); assert.equal(r.effects[1].target.other, "abilityBonus");
  assert.equal(r.effects[3].bonusType, "luck"); assert.equal(r.effects[4].damageType, "fogo"); assert.equal(r.effects[5].damageType, "concussivo");
  assert.equal(parseEffects("ca +1 sem-tipo").effects[0].bonusType, "");
});
test('TBL-U1: habilidade sem «N/dia» no livro é ilimitada (Sacrifício do Mártir, Leal Além da Morte, Astúcia Diabólica, Ritual Macabro)',()=>{
  for(const n of ['Sacrifício do Mártir','Leal Além da Morte','Astúcia Diabólica','Ritual Macabro']){const a=itemAuto(item(n));assert.ok(a,n);assert.equal(a.uses??null,null,n+' não pode ter usos por dia inventados')}
  assert.ok(itemAuto(item('Invocar Elemental Maior')).uses, 'o livro diz 2x por dia (Geomante)');
});
