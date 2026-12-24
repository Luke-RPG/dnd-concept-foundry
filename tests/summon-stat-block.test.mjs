import test from 'node:test';
import assert from 'node:assert/strict';
import {parseBlock,parseAll,findBlocks,parseAttacks,creatureData,weaponFor} from '../.local-tests/compiled/engine/summons/stat-block.js';
// Fichas fictícias no formato do livro (não são texto do livro).
const A='Texto da magia. Fera Teste (animal - médio N/N) – 2º nível Pontos de vida: 3d8+4 (21) Deslocamento: 9m CA: 13 (+2 des/+1 armadura natural) toque: 12 BBA: +2 Ataque: x1 mordida +6 (1d6+3) Ataques Especiais: Qualidades Especiais: faro, RD: 3/mágica Fort: +5, Ref: +3, Von: +3 For: 16 (+3); Des: 14 (+2); Con: 14 (+2); Int: 9 (-1); Sab: 12 (+1); Car: 11 (+0) Talentos: foco em arma (mordida)';
test('AUT-8 parser: ficha completa lida sem problemas',()=>{
  const b=parseBlock(A);assert.equal(b.name,'Fera Teste');assert.equal(b.size,'medium');assert.equal(b.level,2);assert.equal(b.hp,21);assert.equal(b.hpDice,'3d8+4');
  assert.equal(b.speed,9);assert.equal(b.ac,13);assert.equal(b.touchAc,12);assert.equal(b.bba,2);assert.equal(b.rdAmount,3);assert.equal(b.rdExcept,'mágica');
  assert.deepEqual(b.saves,{fort:5,ref:3,will:3});assert.equal(b.abilities.str.score,16);assert.equal(b.abilities.wis.mod,1);
  assert.equal(b.attacks.length,1);assert.deepEqual(b.attacks[0].dice,{count:1,sides:6});assert.equal(b.attacks[0].flat,3);assert.equal(b.attacks[0].bonuses[0],6);
  assert.deepEqual(b.problems,[]);});
test('AUT-8 dados da criatura: CA do livro vira armadura natural; resistências sem o maior atributo; PV sem Con×nível',()=>{
  const b=parseBlock(A),c=creatureData(b);
  assert.equal(c.bases.naturalArmor,1);assert.equal(c.bases.fortitude,2);assert.equal(c.bases.reflex,1);assert.equal(c.bases.will,2);assert.equal(c.bases.bba,2);assert.equal(c.bases.hp,17);assert.deepEqual(c.notes,[]);
  const w=weaponFor(b.attacks[0],b);assert.equal(w.flat,0);assert.equal(w.attackBonus,1);assert.equal(w.count,1);});  // +6 = BBA 2 + For 3 + 1 (Foco em Arma)
test('AUT-8 vários blocos na mesma magia + cabeçalho sem hífen e bônus duplo/nota',()=>{
  const T=A+' Outra Fera (extra-planar grande L/N) – 7º nível Pontos de vida: 8d6+24+8 (71) Deslocamento: 9m CA: 17 (+3 destreza, +4 deflexão) toque: 17 BBA: +4/ Agarrar: +7 Ataque: mordida +8/+8 (1d8+3+1d6 por energia) – precisa acertar toque Ataques Especiais: ataque extra (1) Qualidades Especiais: faro, RD 20/mágico Fort: +9, Ref: +9, Von: +7 For: 17 (+3); Des: 16 (+3); Con: 16 (+3); Int: 12 (+1); Sab: 12 (+1); Car: 12 (+1) Talentos: x';
  assert.equal(findBlocks(T).length,2);const all=parseAll(T);assert.equal(all[1].name,'Outra Fera');assert.equal(all[1].size,'large');assert.equal(all[1].grapple,7);
  assert.deepEqual(all[1].attacks[0].bonuses,[8,8]);assert.equal(all[1].attacks[0].dice.sides,8);assert.equal(all[1].attacks[0].flat,3);assert.match(all[1].attacks[0].note,/1d6 por energia/);
  assert.equal(all[1].rdAmount,20);assert.equal(creatureData(all[1]).bases.deflection,4);});
test('AUT-8 estrito: campo estranho vira problema, nada é inventado',()=>{
  const bad=A.replace('Deslocamento: 9m','Deslocamento: voa').replace('Fort: +5, ','').replace('Des: 14 (+2)','Des: 14 (+9)');
  const b=parseBlock(bad);assert.ok(b.problems.some(p=>/Deslocamento/.test(p)));assert.ok(b.problems.some(p=>/resist/.test(p)));assert.ok(b.problems.some(p=>/atributo des/.test(p)));
  assert.equal(parseBlock('texto sem ficha'),null);assert.equal(parseAttacks('').ok,true);});
test('AUT-8 variações do livro: cabeçalho sem "nível", alinhamento depois, PV com milhar, ataque com (obra-prima)/[+n]/crítico, ataque extra, sem toque',()=>{
  const T='Outra Fera (elemental grande) – 5º nível C/N Pontos de vida: 12d10+48 (1.132) Deslocamento: 12m (voo 21m) CA: 18 (+5 destreza/+4 armadura natural/-1 tamanho) BBA: +7/ Agarrar: +13 Ataque: garras (obra-prima) [+1] +14/+14 (1d10+6 e “carbonizar”) – 19-20/x3 Ataques Especiais: poros, ata. extra (1) Qualidades Especiais: RD 10/mágico Fort: +9, Ref: +9, Von: +7 For: 20 (+5); Des: 20 (+5); Con: 16 (+3); Int: 12 (+1); Sab: 12 (+1); Car: 12 (+1) Talentos: x';
  const b=parseBlock(T);assert.deepEqual(b.problems,[]);assert.equal(b.alignment,'C/N');assert.equal(b.size,'large');assert.equal(b.hp,1132);assert.equal(b.touchAc,null);assert.equal(b.extraAttacks,1);
  assert.equal(b.attacks[0].name,'garras');assert.equal(b.attacks[0].critMin,19);assert.equal(b.attacks[0].critMult,3);assert.match(b.attacks[0].note,/carbonizar/);
  const c=creatureData(b);assert.equal(c.bases.naturalArmor,4);assert.equal(c.extraAttacks,1);   // 18 = 10 + 5 des + 4 natural − 1 tamanho
  const x=parseBlock('Fera (animal - pequeno) – 2º nível Pontos de vida: 3d6+3 (19) Deslocamento: 9m CA: 13 (+2 des/+1 tamanho) BBA: +2 Ataque: x1 bicada +5 (1d4-1) Ataques Especiais: Qualidades Especiais: Fort: +2, Ref: +3, Von: +3 For: 9 (-1); Des: 16 (+3); Con: 12 (+1); Int: 9 (-1); Sab: 12 (+1); Car: 16 (+3)');
  assert.deepEqual(x.problems,[]);assert.equal(x.attacks[0].flat,-1);const cx=creatureData(x);assert.equal(cx.bases.naturalArmor,-1);assert.ok(cx.notes.some(n=>/Destreza/.test(n)));});   // livro inconsistente (+2 des × Des 16): CA total mantida, aviso
test('AUT-8 criatura grande: ajustes de tamanho do motor são desfeitos para o total bater com o livro',()=>{
  const b=parseBlock('Fera (elemental grande) – 5º nível L/N Pontos de vida: 12d8+36 (102) Deslocamento: 12m CA: 11 (+1 destreza/+1 armadura natural/-1 tamanho) BBA: +7/ Agarrar: +11 Ataque: garras +12/+12 (2d6+4) Ataques Especiais: ataque extra (1) Qualidades Especiais: RD 10/mágico Fort: +13, Ref: +5, Von: +9 For: 20 (+5); Des: 12 (+1); Con: 16 (+3); Int: 8 (-1); Sab: 12 (+1); Car: 10 (+0) Talentos: x');
  const c=creatureData(b);assert.equal(c.abilities.str,16);assert.equal(c.abilities.dex,14);assert.equal(c.abilities.con,14);   // −4, +2, −2 (grande)
  assert.equal(c.bases.fortitude,13-5-2);assert.equal(c.bases.reflex,5-1+2);assert.equal(c.bases.naturalArmor,1);assert.equal(c.bases.hp,102-5*3);});
