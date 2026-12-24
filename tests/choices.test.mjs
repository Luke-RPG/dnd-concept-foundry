import assert from 'node:assert/strict';import {test} from 'node:test';
import {parseChoices,optionId,choiceName,baseName,needsChoice,findOption} from '../.local-tests/compiled/engine/choices/choices.js';
test('AUT-4 opções: pergunta, ids estáveis, repetidas e vazias',()=>{
  const c=parseChoices('? Qual a cor?\nPreto (necrótico)\nAzul\n\nAzul\n!!!\nVerde');
  assert.equal(c.prompt,'Qual a cor?');assert.deepEqual(c.options.map(o=>o.id),['preto-necrotico','azul','verde']);assert.equal(c.errors.length,2);
  assert.equal(optionId('Ancestral Preto'),'ancestral-preto');assert.equal(optionId('Ação Rápida'),'acao-rapida');
  assert.equal(needsChoice(''),false);assert.equal(needsChoice('? só pergunta'),false);assert.equal(needsChoice('A'),true);
  assert.equal(findOption('A\nB','b')?.label,'B');assert.equal(findOption('A\nB','c'),undefined);});
test('AUT-4 limite de opções',()=>{const t=Array.from({length:110},(_,i)=>'Op '+i).join('\n');const c=parseChoices(t);assert.equal(c.options.length,100);assert.equal(c.errors.length,1);});
test('AUT-4 nome com a escolha e volta ao nome base',()=>{
  assert.equal(choiceName('Poder de Linhagem','Preto'),'Poder de Linhagem (Preto)');
  assert.equal(baseName('Poder de Linhagem (Preto)','Preto'),'Poder de Linhagem');assert.equal(baseName('Poder de Linhagem',null),'Poder de Linhagem');
  assert.equal(baseName('Renomeado à mão','Preto'),'Renomeado à mão');});
test('ENG-04 escolha múltipla: grupos, quantidades e id composto', async () => {
  const { joinPicks, splitPicks } = await import('../.local-tests/compiled/engine/choices/choices.js');
  const c = parseChoices('?[2,1] Quais?\n--- Físicas\nAcrobacia\nAtletismo\nArte da Fuga\n--- Sociais\nBlefar\nDiplomacia');
  assert.deepEqual(c.picks, [2, 1]); assert.equal(c.options.length, 5); assert.equal(c.options[3].group, 1); assert.equal(c.groupTitles[1], 'Sociais'); assert.equal(c.errors.length, 0);
  assert.equal(joinPicks([['acrobacia', 'atletismo'], ['blefar']]), 'acrobacia+atletismo/blefar'); assert.deepEqual(splitPicks('acrobacia+atletismo/blefar'), [['acrobacia', 'atletismo'], ['blefar']]);
  assert.deepEqual(parseChoices('A\nB').picks, [1]);
});
test('BAT-B6 a mesma opção pode aparecer em grupos diferentes (Raciocínio Apurado)',()=>{const s=parseChoices('?[2,1] Quais?\n--- A\nX\nY\n--- B\nX\nY');assert.equal(s.errors.length,0);assert.equal(s.options.filter(o=>o.group===1).length,2);assert.equal(s.options.length,4);const r=parseChoices('A\nA');assert.equal(r.errors.length,1);});
