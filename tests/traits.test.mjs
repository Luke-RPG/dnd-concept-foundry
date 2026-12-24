import assert from 'node:assert/strict';import {test} from 'node:test';
import {parseSenses,formatSenses,mergeSenses,mergeSpeeds,parseLanguages,mergeLanguages,spellResistance} from '../.local-tests/compiled/engine/traits/traits.js';
const race={kind:'race',name:'Anão'},spell={kind:'spell',name:'Visão no Escuro'},manual={kind:'manual',name:'Ficha'};
test('AUT-1 sentidos: lê, formata e rejeita o desconhecido sem derrubar',()=>{
  const r=parseSenses('penumbra escuro:18 faro:3 xyz sismico:12,5');assert.deepEqual(r.senses.map(s=>s.sense+':'+s.distance),['penumbra:null','escuro:18','sismico:12.5']);assert.equal(r.errors.length,2);
  assert.equal(formatSenses(r.senses),'penumbra escuro:18 sismico:12.5');});
test('AUT-1 visão: raça e magia convivem; tirar a raça deixa só a magia; melhor distância vale',()=>{
  const a=parseSenses('escuro').senses,b=parseSenses('escuro:18').senses;
  const both=mergeSenses([{value:a,origin:race},{value:b,origin:spell}]);assert.equal(both.length,1);assert.equal(both[0].distance,null);assert.equal(both[0].origins.length,2);
  const onlySpell=mergeSenses([{value:b,origin:spell}]);assert.equal(onlySpell[0].distance,18);assert.deepEqual(onlySpell[0].origins,[spell]);
  assert.equal(mergeSenses([]).length,0);assert.equal(mergeSenses([{value:parseSenses('escuro:9').senses,origin:race},{value:b,origin:spell}])[0].distance,18);});
test('AUT-1 deslocamento: maior por tipo; ignora inválido',()=>{
  assert.deepEqual(mergeSpeeds([{value:{land:6,swim:12},origin:race},{value:{land:9,fly:-1},origin:spell}]),{land:9,swim:12});});
test('AUT-1 idiomas: separa por vírgula/"e"; união mantém origens',()=>{
  assert.deepEqual(parseLanguages('rukul e rinokhar.'),['rukul','rinokhar']);assert.deepEqual(parseLanguages('Comum, Élfico; comum'),['Comum','Élfico']);
  const m=mergeLanguages([{value:['Comum','Anão'],origin:race},{value:['comum'],origin:manual}]);assert.equal(m.length,2);assert.equal(m[0].origins.length,2);});
test('AUT-1 RM: 8 + metade do nível (para baixo); sem dados = 0',()=>{
  assert.equal(spellResistance(8,true,1),8);assert.equal(spellResistance(8,true,2),9);assert.equal(spellResistance(8,true,9),12);assert.equal(spellResistance(8,true,null),8);assert.equal(spellResistance(0,false,5),0);assert.equal(spellResistance(11,true,20),21);});
import {collectTraits} from '../.local-tests/compiled/engine/traits/collect.js';
test('AUT-1 coleta: raça + ficha; sem raça só resta o manual',()=>{
  const ae={origin:{kind:'race',name:'Alto Elfo'},profile:{senses:'penumbra',languages:'comum e élfico',moveLand:9,moveFly:null,moveSwim:null,moveClimb:null,rmBase:8,rmHalfLevel:true}};
  const t=collectTraits([ae],{senses:'escuro:18',languages:'anão',rm:0},5);
  assert.deepEqual(t.senses.map(s=>s.sense.id+':'+s.distance),['penumbra:null','escuro:18']);assert.equal(t.speeds.land,9);assert.equal(t.rm,10);assert.equal(t.languages.length,3);
  const sem=collectTraits([],{senses:'escuro:18',languages:'anão',rm:2},5);assert.deepEqual(sem.senses.map(s=>s.sense.id),['escuro']);assert.equal(sem.rm,2);assert.equal(sem.languages.length,1);assert.equal(sem.speeds.land,undefined);
  assert.equal(collectTraits([],{senses:'lixo',languages:'',rm:0},1).errors.length,1);});
test('AUT-1 idiomas: ponto entre idiomas e "escolher" ignorado',()=>{
  assert.deepEqual(parseLanguages('khardûm, kazad. uldraz'),['khardûm','kazad','uldraz']);assert.deepEqual(parseLanguages('escolher um regional'),[]);assert.deepEqual(parseLanguages('tu’zhari, vlaakyr'),['tu’zhari','vlaakyr']);});
test('AUT-1 RM com atributo (Pixie): 15 + modificador de Carisma',()=>{
  assert.equal(spellResistance(15,false,5,3),18);assert.equal(spellResistance(15,false,5,-1),14);assert.equal(spellResistance(15,false,5,null),15);
  const pixie={origin:{kind:'race',name:'Pixie'},profile:{senses:'',languages:'',moveLand:6,moveFly:12,moveSwim:null,moveClimb:null,rmBase:15,rmHalfLevel:false,rmAbility:'cha'}};
  assert.equal(collectTraits([pixie],{senses:'',languages:'',rm:0},5,{cha:2}).rm,17);assert.equal(collectTraits([pixie],{senses:'',languages:'',rm:0},5,{cha:null}).rm,15);});

test('0.63 distância escrita à mão vale por cima da raça sem distância', () => {
  const r = mergeSenses([{ value: parseSenses('escuro').senses, origin: race }, { value: parseSenses('escuro:18').senses, origin: manual }]);
  assert.equal(r[0].distance, 18); assert.equal(r[0].origins.length, 2);
  assert.equal(mergeSenses([{ value: parseSenses('escuro').senses, origin: race }, { value: parseSenses('escuro').senses, origin: manual }])[0].distance, null);
  assert.equal(mergeSenses([{ value: parseSenses('escuro:9').senses, origin: race }, { value: parseSenses('escuro:6').senses, origin: manual }])[0].distance, 6);
});
