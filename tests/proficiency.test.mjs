import assert from 'node:assert/strict';import {test} from 'node:test';
import {parseProfs,checkProficiency,baseSlug,slug} from '../.local-tests/compiled/engine/proficiency/proficiency.js';
const src=(origin,t)=>({origin,tokens:parseProfs(t).tokens});
const adaga={name:'Adaga',kind:'weapon',weaponClass:'simple',handed:'one',armorClass:'',properties:''};
const montante={name:'Montante',kind:'weapon',weaponClass:'martial',handed:'two',armorClass:'',properties:''};
const katana={name:'Katana',kind:'weapon',weaponClass:'exotic',handed:'two',armorClass:'',properties:''};
const adagaMag={name:'Adaga do Assassino',kind:'weapon',weaponClass:'simple',handed:'one',armorClass:'',properties:'arma base: Adaga; necromancia'};
const cota={name:'Cota de Malha',kind:'armor',weaponClass:'',handed:'',armorClass:'heavy',properties:''};
const esc={name:'Escudo Doador de Proteção',kind:'shield',weaponClass:'',handed:'',armorClass:'',properties:'base: Escudo Pesado'};
test('AUT-2a tokens: válidos, "escudo:all", erros ignorados',()=>{
  const r=parseProfs('arma:simple arma:martial:one escudo:all armadura:light xx arma:adaga:one escudo:light:one');
  assert.equal(r.tokens.length,2+4+1);assert.equal(r.errors.length,3);});
test('AUT-2a arma: grupo, uma mão, nome e variante mágica pela base',()=>{
  const c=src('Mago','arma:adaga arma:bordao-cajado'),g=src('Guerreiro','arma:simple arma:martial'),b=src('Arqueiro','arma:martial:one');
  assert.equal(checkProficiency(adaga,[c]).ok,true);assert.equal(checkProficiency(adagaMag,[c]).ok,true);assert.equal(checkProficiency(montante,[c]).ok,false);
  assert.equal(checkProficiency(montante,[g]).ok,true);assert.equal(checkProficiency(montante,[b]).ok,false);assert.equal(checkProficiency(katana,[g]).ok,false);
  assert.equal(checkProficiency(katana,[g,src('Talento','arma:exotic')]).via[0],'Talento');assert.equal(checkProficiency(adaga,[]).ok,false);});
test('AUT-2a armadura e escudo',()=>{
  assert.equal(checkProficiency(cota,[src('Clérigo','armadura:light armadura:medium armadura:heavy')]).ok,true);assert.equal(checkProficiency(cota,[src('Ladino','armadura:light')]).ok,false);
  assert.equal(checkProficiency(esc,[src('Cavaleiro','escudo:all')]).ok,true);assert.equal(checkProficiency(esc,[src('Druida','escudo:light')]).ok,false);assert.equal(checkProficiency(esc,[src('Druida','escudo:light escudo:heavy')]).ok,true);
  assert.equal(checkProficiency({name:'Anel',kind:'accessory',weaponClass:'',handed:'',armorClass:'',properties:''},[]).applies,false);
  assert.equal(baseSlug({name:'X',properties:'base: Escudo Pesado; encantamento'}),'escudo-pesado');assert.equal(slug('Bordão/Cajado'),'bordao-cajado');});
import {gearAcValue,dexCapOf,passiveBatch} from '../.local-tests/compiled/engine/modifiers/from-items.js';
const P={active:'on',p1:{stat:'none',bonusType:'enhancement',value:0},p2:{stat:'none',bonusType:'enhancement',value:0},p3:{stat:'none',bonusType:'enhancement',value:0},p4:{stat:'none',bonusType:'enhancement',value:0}};
test('AUT-2b CA do item: base + refinação; metade para baixo sem proficiência',()=>{
  assert.equal(gearAcValue({armorBonus:5,enhancement:1,proficient:true}),6);assert.equal(gearAcValue({armorBonus:5,enhancement:1,proficient:false}),3);assert.equal(gearAcValue({armorBonus:3,enhancement:0,proficient:false}),1);assert.equal(gearAcValue({armorBonus:1,enhancement:0,proficient:false}),0);assert.equal(gearAcValue({armorBonus:null,enhancement:0,proficient:true}),0);});
test('AUT-2b limite de Destreza: menor entre armaduras ligadas; desligada não conta',()=>{
  const a=(id,maxDex,active)=>({id,name:id,category:'equipment',passive:{...P,active},gear:{kind:'armor',armorBonus:5,enhancement:0,maxDex,proficient:true}});
  assert.equal(dexCapOf([a('a1',2,'on'),a('a2',4,'on')]),2);assert.equal(dexCapOf([a('a1',2,'off')]),null);assert.equal(dexCapOf([]),null);
  const b=passiveBatch('actor',[a('a1',2,'on'),{...a('a2',4,'off')}]);assert.equal(b.sources.filter(s=>s.status==='applied').length,1);assert.equal(b.sources.filter(s=>s.status==='inactive').length,1);
  assert.equal(b.sources[0].bonusType,'armor');});
import {stackModifiers} from '../.local-tests/compiled/engine/rolls/modifiers.js';
import {parseSpeedPenalty,armorEffects} from '../.local-tests/compiled/engine/armor/penalties.js';
import {availableEffects,skillEffects,acEffects,parseSituations} from '../.local-tests/compiled/engine/situations/catalog.js';
const M=(id,value,bonusType,on=true)=>({id,label:id,value,bonusType,on});
test('AUT-3 acúmulo: sorte/circunstância/sem tipo somam; demais, o maior; penalidades somam; desligado ignorado',()=>{
  const r=stackModifiers([M('a',4,'competence'),M('b',2,'competence'),M('c',3,'luck'),M('d',1,'luck'),M('e',-2,''),M('f',-1,'armor'),M('g',5,'morale',false),M('h',2,'')]);
  assert.equal(r.total,4+3+1-2-1+2);assert.equal(r.suppressed.length,1);});
test('AUT-2c armadura: deslocamento, penalidade, Força mínima, falha de magia',()=>{
  assert.deepEqual(parseSpeedPenalty('9m→6m; 6m→4,5m'),[[9,6],[6,4.5]]);assert.deepEqual(parseSpeedPenalty('sem redução'),[]);
  const cota={name:'Cota de Malha',kind:'armor',checkPenalty:-5,speedPenalty:'9m→6m; 6m→4,5m',strengthReq:10,proficient:true};
  const e=armorEffects([cota,{name:'Escudo Pesado',kind:'shield',checkPenalty:-2,speedPenalty:'',strengthReq:null,proficient:false}],12,9);
  assert.equal(e.checkPenalty,-7);assert.equal(e.speedTo,6);assert.deepEqual(e.spellFailure,['Escudo Pesado']);assert.deepEqual(e.weak,[]);
  const f=armorEffects([cota],8,6);assert.equal(f.checkPenalty,-10);assert.equal(f.speedTo,4.5);assert.deepEqual(f.weak,['Cota de Malha']);
  assert.equal(armorEffects([],10,9).speedTo,null);});
test('AUT-3 efeitos do livro por graduação/talento/atributo e situação',()=>{
  const facts=(ranks,feats=[],cha=10)=>({skills:[{name:'Furtividade',ranks},{name:'Acrobacia',ranks},{name:'Percepção',ranks},{name:'Manipulação',ranks}],featNames:feats,abilityScores:{cha}});
  assert.equal(availableEffects(facts(4)).filter(e=>e.skill!==null).length,0);
  const eff=availableEffects(facts(10,['Prontidão'],20));
  const stealth=skillEffects(eff,'furtividade',new Set(['penumbra']));assert.equal(stealth.mods[0].value,4);assert.equal(stealth.mods[0].defaultOn,true);
  assert.equal(skillEffects(eff,'furtividade',new Set()).mods[0].defaultOn,false);
  assert.equal(skillEffects(eff,'percepcao',new Set()).advantage.length,1);assert.equal(skillEffects(eff,'manipulacao',new Set()).advantage.length,1);
  assert.equal(skillEffects(availableEffects(facts(10,[],19)),'manipulacao',new Set()).advantage.length,0);
  assert.equal(skillEffects(availableEffects(facts(10,[])),'percepcao',new Set()).advantage.length,0);
  assert.equal(acEffects(eff,new Set(['defesa-total'])).reduce((n,e)=>n+e.value,0),6);assert.equal(acEffects(eff,new Set(['defensiva'])).reduce((n,e)=>n+e.value,0),1);
  assert.deepEqual(parseSituations('penumbra xx defensiva penumbra'),['penumbra','defensiva']);});
import {situationBatch} from '../.local-tests/compiled/engine/modifiers/from-items.js';
test('AUT-3 situação de sorte entra na CA e na CA de toque; competência só na CA',()=>{
  const b=situationBatch('a',[{id:'x',label:'X',value:4,bonusType:'luck'},{id:'y',label:'Y',value:2,bonusType:'competence'}]);
  assert.equal(b.entries.length,3);assert.equal(b.sources.length,2);});
test('ACH-606 escudo com Des máx. também limita a Destreza (Escudo Grande de Corpo: +2); sem limite não muda nada',()=>{
  const it=(id,kind,maxDex,active='on')=>({id,name:id,category:'equipment',passive:{active},gear:{kind,armorBonus:4,enhancement:0,maxDex,proficient:true}});
  assert.equal(dexCapOf([it('e1','shield',2)]),2);
  assert.equal(dexCapOf([it('a1','armor',4),it('e1','shield',2)]),2);
  assert.equal(dexCapOf([it('e1','shield',null)]),null);
  assert.equal(dexCapOf([it('e1','shield',2,'off')]),null);});
