import assert from 'node:assert/strict';import {test} from 'node:test';
import {suggestSpell} from '../.local-tests/compiled/engine/spells/extract.js';
import {emptySpell} from '../.local-tests/compiled/engine/spells/spell-data.js';
const base=(o={})=>({...emptySpell(),...o});
test('AUT-6 Raio de Gelo: ataque à distância e 1d4 de gelo',()=>{
  const r=suggestSpell('O conjurador estende a ponta de seu dedo e dispara um fino raio em direção ao alvo escolhido dentro do alcance. Ele precisa rolar um ataque de magia para tentar acertar o alvo, causando 1d4 de dano por gelo. Se o conjurador for especialista em evocação, o dano aumenta para 1d8.',base({range:'meters'}));
  assert.equal(r.patch.attack,'rangedTouch');assert.deepEqual(r.patch.damage,{count:1,sides:4,perLevel:0,fromLevel:0,cap:0,flat:0,type:'gelo',category:'elemental'});assert.equal(r.patch.save,undefined);});
test('AUT-6 Bola de Fogo: explosão, 6d6 + 1d6 por nível (máx 10d6), Reflexo metade, CD +2',()=>{
  const r=suggestSpell('lança uma pequena faísca incandescente, ela explode numa explosão de 6m a partir do quadrado escolhido. A magia causa 6d6 de dano por fogo mais 1d6 a cada nível (máximo de 10d6). Os alvos que estiverem na área de efeito precisam obter sucesso num teste de reflexo para receber metade do dano. Se o conjurador for especialista em evocação, a CD do teste de reflexo aumenta em +2.',base({range:'meters'}));
  assert.equal(r.patch.areaShape,'burst');assert.equal(r.patch.areaMeters,6);assert.equal(r.patch.save,'reflex');assert.equal(r.patch.saveEffect,'half');assert.equal(r.patch.specialistDc,2);
  assert.deepEqual(r.patch.damage,{count:6,sides:6,perLevel:1,fromLevel:0,cap:10,flat:0,type:'fogo',category:'elemental'});assert.equal(r.patch.attack,undefined);});
test('AUT-6 Resistência (buff) e Mísseis (bônus fixo)',()=>{
  assert.deepEqual(suggestSpell('A criatura recebe +1 de bônus divino em todos os seus testes de resistência.',base({range:'touch'})).patch,{});
  const m=suggestSpell('Todos os mísseis causam 1d4+1 de dano por energia sem direito a testes.',base());assert.equal(m.patch.damage.flat,1);assert.equal(m.patch.damage.type,'energia');});
test('AUT-6 não sobrescreve, e dúvida vira nota',()=>{
  const full=base({damage:{count:2,sides:6,perLevel:0,fromLevel:0,cap:0,flat:0,type:'fogo',category:'elemental'},save:'will',saveEffect:'negates',attack:'touch'});
  assert.deepEqual(suggestSpell('causa 3d8 de dano por gelo. teste de reflexo. ataque de magia',full).patch,{});
  const dup=suggestSpell('causa 2d6 de dano por fogo e 3d6 de dano por gelo.',base());assert.equal(dup.patch.damage,undefined);assert.equal(dup.notes.length,1);
  const frac=suggestSpell('um cone de 4,7m de largura.',base());assert.equal(frac.patch.areaShape,undefined);assert.equal(frac.notes.length,1);
  const two=suggestSpell('teste de fortitude ou teste de vontade',base());assert.equal(two.patch.save,undefined);});
import {normalizeFx,addFx,removeFx,splitExpiredFx} from '../.local-tests/compiled/engine/spells/spell-fx.js';
test('AUT-6 efeitos de magia no alvo: normaliza, não duplica, substitui, expira',()=>{
  const a={id:'c1',spell:'Resistência',lines:'resistencia +1 sagrado',endsAt:100,casterName:'X'};
  assert.deepEqual(normalizeFx([a,{id:1},null,'x']),[a]);
  assert.equal(addFx([a],a).length,1);assert.equal(addFx([a],{...a,id:'c2',endsAt:200})[0].id,'c2');assert.equal(addFx([a],{...a,id:'c3',spell:'Outra'}).length,2);
  assert.equal(removeFx([a],'c1').length,0);
  const s=splitExpiredFx([a,{...a,id:'c2',spell:'B',endsAt:null}],100);assert.equal(s.expired.length,1);assert.equal(s.keep.length,1);});
import {damageDiceAt} from '../.local-tests/compiled/engine/spells/cast.js';
test('AUT-6 Cone de Frio: 1d6 por nível (máx 18d6) e área escrita como "Alcance: cone 18m"',()=>{
  const r=suggestSpell('**Alcance:** cone 18m O conjurador estende suas mãos e dispara um cone de frio extremo. Todas as criaturas dentro do alcance devem obter sucesso num teste de reflexo ou receberão 1d6 de dano por frio por nível de conjurador. (máximo de 18d6) Se o conjurador for especialista em evocação, o máximo de dano passa para 20d6.',base());
  assert.equal(r.patch.areaShape,'cone');assert.equal(r.patch.areaMeters,18);assert.equal(r.patch.save,'reflex');
  assert.deepEqual(r.patch.damage,{count:1,sides:6,perLevel:1,fromLevel:1,cap:18,flat:0,type:'frio',category:'elemental'});
  assert.equal(damageDiceAt(r.patch.damage,9,5).count,9);assert.equal(damageDiceAt(r.patch.damage,30,5).count,18);});
import {complexitySigns,automationLevel} from '../.local-tests/compiled/engine/spells/automation-level.js';
test('AUT-9 triagem: sinais de complexidade e nível de automação',()=>{
  assert.deepEqual(complexitySigns('O alvo é transformado numa criatura; assume a forma de um lobo.'),['shapechange']);
  assert.ok(complexitySigns('Cria uma parede de fogo e o conjurador pode escolher entre duas cores.').includes('terrain'));
  assert.ok(complexitySigns('Cria uma parede de fogo e o conjurador pode escolher entre duas cores.').includes('choice'));
  const F=(o)=>({damage:false,save:false,attack:false,area:false,effects:false,summon:false,...o});
  assert.equal(automationLevel(F({damage:true,save:true}),[]),'automatic');assert.equal(automationLevel(F({damage:true}),['chain']),'partial');
  assert.equal(automationLevel(F(),['illusion']),'complex');assert.equal(automationLevel(F(),[]),'text');});
test('BAT área de 4,5 m (múltiplo de 1,5 m) é aceita',()=>{const r=suggestSpell('um cone de 4,5m de largura.',base());assert.equal(r.patch.areaShape,'cone');assert.equal(r.patch.areaMeters,4.5);});
