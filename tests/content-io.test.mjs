import assert from 'node:assert/strict';import {test} from 'node:test';
import {exportItem,parseItemFile,parseWeaponTable,weaponTemplateCsv,splitCsv,emptySystem} from '../.local-tests/compiled/engine/content/item-io.js';
const sys=()=>{const s=emptySystem();s.weapon={enabled:true,count:1,sides:8,damageType:'cortante',damageCategory:'physical',flat:0,attackAbility:'str',damageAbility:'str',attackBonus:1,critMin:19,critMultiplier:2};
  s.rules.r1={...s.rules.r1,kind:'damageDice',count:1,sides:6,requireTag:'morto-vivo',onlyAction:'attack'};s.passive.active='on';s.passive.p1={stat:'ac',bonusType:'deflection',value:1};return s;};
test('F4-04-01 exportar e importar de volta devolve o mesmo item (sem ids)',()=>{
  const json=exportItem('Espada do Teste',sys());assert.ok(!/"_id"|"id"/.test(json));
  const r=parseItemFile(json);assert.deepEqual(r.errors,[]);assert.equal(r.items.length,1);assert.equal(r.items[0].name,'Espada do Teste');
  assert.deepEqual(r.items[0].system.weapon,sys().weapon);assert.equal(r.items[0].system.rules.r1.requireTag,'morto-vivo');assert.deepEqual(r.items[0].system.passive.p1,{stat:'ac',bonusType:'deflection',value:1});});
test('F4-04-02 JSON inválido ou de outro formato é recusado com mensagem; nada é importado',()=>{
  assert.match(parseItemFile('{').errors[0],/não é um JSON válido/);assert.match(parseItemFile('{"format":"outro"}').errors[0],/não é uma exportação de item/);
  assert.match(parseItemFile('{"format":"dnd-concept-item","formatVersion":9,"items":[]}').errors[0],/Versão do arquivo/);
  assert.match(parseItemFile('{"format":"dnd-concept-item","formatVersion":1,"items":[]}').errors[0],/não tem itens/);});
test('F4-04-03 campos desconhecidos, tipos errados e regras inválidas são recusados (as mesmas regras da tela)',()=>{
  const mk=(system,name='X')=>JSON.stringify({format:'dnd-concept-item',formatVersion:1,items:[{name,system}]});
  assert.match(parseItemFile(mk({category:'equipment',script:'alert(1)'})).errors[0],/campo desconhecido "script"/);
  assert.match(parseItemFile(mk({category:'arma'})).errors[0],/valor inválido/);
  assert.match(parseItemFile(mk({weapon:{count:1.5}})).errors[0],/número inteiro/);
  assert.match(parseItemFile(mk({rules:{r1:{kind:'attackBonus',value:0}}})).errors[0],/o valor está em 0/);
  assert.match(parseItemFile(mk({passive:{p1:{stat:'ac',bonusType:'luck',value:0}}})).errors[0],/maior que zero/);
  assert.match(parseItemFile(mk({}, '')).errors[0],/o nome é obrigatório/);
  const many=JSON.stringify({format:'dnd-concept-item',formatVersion:1,items:[{name:'A',system:{}},{name:'B',system:{category:'x'}}]});assert.equal(parseItemFile(many).items.length,0);});
test('F4-04-04 modelo CSV: títulos, comentários e leitura de volta',()=>{
  const t=weaponTemplateCsv();assert.ok(t.startsWith('\uFEFF#'));assert.ok(t.includes('Nome;Dado de dano;Tipo de dano;Ameaça mínima;Multiplicador de crítico'));
  assert.match(parseWeaponTable(t).errors[0],/pelo menos uma arma/);});
test('F4-04-05 tabela de armas: 3 armas preenchidas viram 3 itens de arma prontos para o combate',()=>{
  const csv=weaponTemplateCsv()+'Arma A;1d8;Cortante;19;2;físico;força;força;;1;"Descrição ""A"""\r\nArma B;2d4;perfurante;20;3;;destreza;nenhum;2;;\r\nArma C;1d12;Contundente;20;3;;;força 1,5;;;\r\n';
  const r=parseWeaponTable(csv);assert.deepEqual(r.errors,[]);assert.equal(r.items.length,3);
  const [a,b,c]=r.items.map(i=>i.system.weapon);
  assert.deepEqual(a,{enabled:true,count:1,sides:8,damageType:'cortante',damageCategory:'physical',flat:0,attackAbility:'str',damageAbility:'str',attackBonus:1,critMin:19,critMultiplier:2});
  assert.deepEqual([b.count,b.sides,b.attackAbility,b.damageAbility,b.flat,b.critMultiplier],[2,4,'dex','none',2,3]);assert.equal(c.damageAbility,'str15');
  assert.equal(r.items[0].system.description,'Descrição "A"');assert.match(r.items[0].system.notes,/confira os valores/);});
test('F4-04-06 tabela de armas: erro diz linha e coluna; uma linha ruim cancela tudo',()=>{
  const h='Nome;Dado de dano;Tipo de dano;Ameaça mínima;Multiplicador de crítico\n';
  const r=parseWeaponTable(h+'Boa;1d8;cortante;19;2\nRuim;oito;;25;1\n');assert.equal(r.items.length,0);
  assert.ok(r.errors.some(e=>/Linha 3, coluna "Dado de dano": use o formato 1d8/.test(e)));assert.ok(r.errors.some(e=>/Linha 3, coluna "Tipo de dano"/.test(e)));
  assert.ok(r.errors.some(e=>/Linha 3, coluna "Ameaça mínima": o valor deve estar entre 2 e 20/.test(e)));assert.ok(r.errors.some(e=>/Linha 3, coluna "Multiplicador de crítico"/.test(e)));
  assert.match(parseWeaponTable('Nome;Dado de dano\nA;1d6\n').errors[0],/Falta a coluna obrigatória/);
  assert.ok(parseWeaponTable(h+'A;1d6;cortante;19;2\n').errors.length===0);});
test('F4-04-07 separadores , ; e tab, aspas e BOM',()=>{
  assert.deepEqual(splitCsv('\uFEFFa,b\n"x,y",2\n'),[['a','b'],['x,y','2']]);assert.deepEqual(splitCsv('a\tb\n1\t2'),[['a','b'],['1','2']]);
  const r=parseWeaponTable('Nome,Dado,Tipo,Ameaça,Multiplicador\nA,1d6,cortante,19,2\n');assert.deepEqual(r.errors,[]);assert.equal(r.items[0].system.weapon.critMin,19);});
import {validateItemChanges,applyFlatChanges} from '../.local-tests/compiled/engine/content/item-validate.js';
test('F4-03-08 validateItemChanges: mudanças achatadas do formulário (system.rules.r3.kind) são validadas antes de salvar',()=>{
  const system=emptySystem();
  assert.deepEqual(validateItemChanges(system,{}),[]);
  assert.match(validateItemChanges(system,{'system.rules.r3.kind':'attackBonus','system.rules.r3.value':0})[0],/Regra 3 do item: o valor está em 0/);
  assert.deepEqual(validateItemChanges(system,{'system.rules.r3.kind':'attackBonus','system.rules.r3.value':2}),[]);
  assert.match(validateItemChanges(system,{'system.passive.p2.stat':'ac','system.passive.p2.value':0})[0],/Bônus 2: o valor precisa ser um inteiro maior que zero/);
  assert.match(validateItemChanges(system,{'system.rules.r4.count':5})[0],/Regra 4 do item: há campos preenchidos/);
  assert.equal(system.rules.r3.kind,'none','não altera o original');
  assert.deepEqual(applyFlatChanges({a:{b:1}},{'__proto__.x':1,'a.c':2}),{a:{b:1,c:2}});});
