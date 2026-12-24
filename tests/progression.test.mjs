import assert from 'node:assert/strict';import {test} from 'node:test';import fs from 'node:fs';
import {parseItemFile} from '../.local-tests/compiled/engine/content/item-io.js';
import {validateClassData,validateRace,rowAt,featuresUpTo,classSkillKeys,skillKey,levelGrant,grantTotals,levelUpPlan,emptyClassData} from '../.local-tests/compiled/engine/progression/class-table.js';
import {applyProgression} from '../.local-tests/compiled/engine/progression/derive.js';
import {auditSkills,maxRank,trainingPicks,TRAINING_LEVELS,skillGroupOf,catalogSkill,SKILL_CATALOG,forcePenaltyForSkill,forcePenaltyForSave,addForceFailure,emptyForce,ineptPenaltyFor} from '../.local-tests/compiled/engine/progression/skills.js';
import {deriveActor} from '../.local-tests/compiled/engine/stats.js';
import {coreData} from './fixtures/core.mjs';
const sample=()=>{const r=parseItemFile(fs.readFileSync('content/samples/amostras-f5.json','utf8'));assert.deepEqual(r.errors,[]);return Object.fromEntries(r.items.map(i=>[i.name.replace(/ \(R95[^)]*\)$/,''),i.system]));};
test('F5-01-01 amostras (Guerreiro, Ladino, Mago, 3 subtipos) passam na validação de importação e conferem com o livro',()=>{
  const s=sample();assert.equal(Object.keys(s).length,6);
  const g=s['Guerreiro'].classData;assert.deepEqual(validateClassData(g),{errors:[],warnings:[]});
  assert.deepEqual([1,4,7,10,13,16,19,20].map(n=>rowAt(g,n).bba),[1,2,3,4,5,6,8,8]);assert.deepEqual([rowAt(g,1).fortitude,rowAt(g,1).reflex,rowAt(g,1).will,rowAt(g,20).fortitude,rowAt(g,20).reflex,rowAt(g,20).will],[1,0,0,8,6,6]);
  assert.equal(g.skillPointsBase,4);assert.deepEqual(classSkillKeys(g),['adestrar-animai','atletismo','cavalgar','intimidar'].map(x=>skillKey(x.replace('animai','animais'))));
  const l=s['Ladino'].classData;assert.deepEqual(validateClassData(l),{errors:[],warnings:[]});assert.equal(l.skillPointsBase,10);assert.deepEqual([rowAt(l,1).reflex,rowAt(l,19).reflex,rowAt(l,10).will],[1,8,3]);assert.equal(classSkillKeys(l).length,17);assert.equal(classSkillKeys(s['Mago'].classData).length,10);
  const m=s['Mago'].classData;assert.deepEqual(validateClassData(m),{errors:[],warnings:[]});assert.equal(m.skillPointsBase,5);assert.deepEqual([rowAt(m,1).will,rowAt(m,1).fortitude,rowAt(m,20).will],[1,0,8]);
  assert.deepEqual(['Humanoide (humano)','Humanoide (anão)','Humanoide (alto elfo)'].map(k=>validateRace(s[k].raceData).length),[0,0,0]);assert.equal(s['Humanoide (humano)'].raceData.talentBonus,1);assert.deepEqual([s['Humanoide (anão)'].raceData.con,s['Humanoide (anão)'].raceData.cha,s['Humanoide (alto elfo)'].raceData.con,s['Humanoide (alto elfo)'].raceData.int],[2,-2,-2,2]);});
test('F5-01-02 validação da classe: erros PT-BR e avisos de tabela decrescente',()=>{
  const c=emptyClassData();assert.match(validateClassData(c).warnings[0],/toda zerada/);
  const bad=structuredClone(c);bad.skillPointsBase=99;bad.levels.l3.bba=1.5;bad.levels.l5.features='x'.repeat(401);
  const e=validateClassData(bad).errors;assert.ok(e.some(x=>/pontos de perícia por nível/.test(x))&&e.some(x=>/Nível 3: BBA/.test(x))&&e.some(x=>/Nível 5: o texto/.test(x)));
  const dec=structuredClone(c);dec.levels.l1.bba=2;dec.levels.l2.bba=1;assert.match(validateClassData(dec).warnings[0],/Nível 2: BBA \(1\) é menor/);});
test('F5-01-03 classe substitui bases digitadas; raça soma atributo, BBA e resistência; subtipo digitado deixa de contar',()=>{
  const s=sample();const d=coreData();d.identity.level=4;d.bbaMode='auto';d.bases.bba=9;d.bases.fortitude=9;d.direct.bbaSubtype=3;Object.assign(d.abilities.con,{base:14});
  const none=applyProgression(d,null,null);assert.equal(none.data,d);
  const r=applyProgression(d,{name:'Guerreiro',data:s['Guerreiro'].classData},{name:'Anão',data:s['Humanoide (anão)'].raceData});
  assert.equal(r.data.bbaMode,'base');assert.deepEqual([r.data.bases.bba,r.data.bases.fortitude,r.data.bases.reflex,r.data.bases.will],[2,2,1,1]);
  assert.equal(r.data.abilities.con.base,16);assert.equal(r.data.abilities.cha.base,d.abilities.cha.base===null?null:d.abilities.cha.base-2);assert.equal(r.data.direct.bbaSubtype,0);assert.equal(d.bases.bba,9,'não altera o original');
  assert.ok(r.info.replaced.some(x=>/BBA base digitado \(9\)/.test(x))&&r.info.replaced.some(x=>/BBA de subtipo digitado \(3\)/.test(x)));
  const bba=deriveActor(r.data).bba.value, base=deriveActor({...r.data,direct:{...r.data.direct,bbaSubtype:0},bases:{...r.data.bases}}).bba.value;assert.equal(bba,base);
  const nolevel=structuredClone(d);nolevel.identity.level=null;assert.match(applyProgression(nolevel,{name:'G',data:s['Guerreiro'].classData},null).info.warnings[0],/Defina o nível/);});
test('F5-01-04 tabela geral por nível (R95 p.15) e plano de subida de nível',()=>{
  assert.deepEqual([3,6,9,12,15,18].every(n=>levelGrant(n).talent),true);assert.deepEqual([4,8,12,16,20].every(n=>levelGrant(n).attributeOrTalent),true);
  assert.deepEqual([5,14,20].map(n=>levelGrant(n).extraAttack),[1,2,3]);assert.equal(levelGrant(21),null);
  const t=grantTotals(20,{talentBonus:1});assert.deepEqual([t.talents,t.trainings,t.attributePoints,t.extraAttack],[1+6+1,9,5,3]);
  const g=sample()['Guerreiro'].classData;const p=levelUpPlan(g,3);assert.deepEqual([p.to,p.delta.bba,p.delta.fortitude,p.delta.reflex,p.features],[4,1,1,1,'Talento']);assert.equal(p.grant.attributeOrTalent,true);
  assert.equal(levelUpPlan(g,20),null);assert.deepEqual(featuresUpTo(g,3).map(f=>f.level),[1,2,3]);assert.equal(featuresUpTo(g,8).some(f=>f.level===8),false,'"----" não conta');});
test('F5-02-01 perícias: graduação máxima = nível + 3; treinamento nos níveis das tabelas; catálogo e grupos',()=>{
  assert.deepEqual([1,2,10,20].map(maxRank),[4,5,13,23]);assert.equal(maxRank(0),null);assert.deepEqual(TRAINING_LEVELS,[2,5,7,9,10,13,14,17,19]);assert.deepEqual([1,2,4,5,9,19,20].map(trainingPicks),[0,1,1,2,4,9,9]);
  assert.equal(skillGroupOf('Furtividade'),'physical');assert.equal(skillGroupOf('Artes Mágicas'),'mental');assert.equal(skillGroupOf('Percepção'),'social');assert.equal(skillGroupOf('Conhecimento (Arcano)'),'mental');assert.equal(skillGroupOf('Inventada'),null);
  assert.equal(new Set(SKILL_CATALOG.map(s=>s.id)).size,SKILL_CATALOG.length);assert.equal(catalogSkill('Atletismo').ability,'str');});
test('F5-02-02 auditoria de perícias: orçamento, limite por nível, treinadas e ineptas',()=>{
  const g=sample()['Guerreiro'].classData;const sk=(id,name,ranks,trained)=>({id,name,ranks,trained});
  const a=auditSkills({level:3,abilityMod:2,classData:g,skills:[sk('a','Atletismo',6),sk('b','Furtividade',7),sk('c','Percepção',0),sk('d','Blefar',0,true),sk('e','Cavalgar',null)]});
  assert.equal(a.maxRank,6);assert.equal(a.spent,13);assert.equal(a.budget,(4+2)*3);assert.equal(a.remaining,5);assert.deepEqual(a.overRank,['b']);
  assert.deepEqual(a.classTrained,['a','e']);assert.deepEqual(a.pickedTrained,['d']);assert.equal(a.picksAllowed,1);assert.equal(a.picksOver,0);assert.deepEqual(a.inept,['c','d','e']);
  const over=auditSkills({level:1,abilityMod:0,classData:g,skills:[sk('x','Blefar',0,true)]});assert.equal(over.picksOver,1);
  const noClass=auditSkills({level:5,skills:[sk('a','X',3)]});assert.equal(noClass.budget,null);assert.equal(noClass.remaining,null);
  assert.ok(auditSkills({level:1,abilityMod:-9,classData:g,skills:[]}).pending[0].includes('negativos'));});
test('F5-02-03 Forçar: falhas acumulam −2 por grupo e valem para o teste de resistência ligado',()=>{
  let f=emptyForce();assert.equal(forcePenaltyForSkill(f,'physical'),0);
  f=addForceFailure(f,'physical');f=addForceFailure(f,'physical');f=addForceFailure(f,'mental');
  assert.equal(forcePenaltyForSkill(f,'physical'),-4);assert.equal(forcePenaltyForSkill(f,'mental'),-2);assert.equal(forcePenaltyForSkill(f,'social'),0);assert.equal(forcePenaltyForSkill(f,null),0);
  assert.deepEqual(['fortitude','reflex','will'].map(s=>forcePenaltyForSave(f,s)),[-4,-2,0]);assert.equal(forcePenaltyForSave(undefined,'will'),0);assert.deepEqual(emptyForce(),{physical:0,mental:0,social:0});});
test('F5-02-04 catálogo confere com a ficha de exemplo e o livro (grupos, 10 Conhecimentos, Linguística e Profissão)',()=>{
  const by=g=>SKILL_CATALOG.filter(s=>s.group===g).map(s=>s.name);
  assert.deepEqual(by('physical'),['Acrobacia','Arte da Fuga','Atletismo','Cavalgar','Concentração','Furtividade','Furto','Ofícios','Operar Mecanismos']);
  assert.equal(by('mental').length,2+10+5);assert.equal(by('mental').filter(n=>n.startsWith('Conhecimento (')).length,10);
  assert.deepEqual(by('social'),['Adestrar Animais','Atuação','Blefar','Diplomacia','Disfarces','Intimidar','Linguística','Manipulação','Obter Informação','Percepção','Profissão','Sentir Motivação','Sobrevivência']);
  assert.equal(SKILL_CATALOG.length,9+17+13);assert.match(catalogSkill('Linguística').note,/Inteligência ou Carisma/);assert.equal(catalogSkill('Concentração').ability,'con');
  assert.notEqual(skillKey('Conhecimento (Arcano)'),skillKey('Conhecimento (História)'));assert.equal(skillKey('Ofícios (Forjaria)'),skillKey('Ofícios'));assert.equal(skillKey('Conhecimento (Religião)'),skillKey('conhecimento (religiao)'));
  const m=sample()['Mago'].classData;const a=auditSkills({level:1,abilityMod:0,classData:m,skills:[{id:'x',name:'Conhecimento (Arcano)',ranks:1},{id:'y',name:'Conhecimento (Nobreza)',ranks:1},{id:'z',name:'Ofícios',ranks:1}]});
  assert.deepEqual(a.classTrained,['x','z']);});
test('F5-02-05 Inepto: penalidade do grupo só para perícia com graduação 0; 0 = não aplica; sinal digitado não importa',()=>{
  const v={physical:-1,mental:-3,social:-1};
  assert.equal(ineptPenaltyFor(v,'mental',0),-3);assert.equal(ineptPenaltyFor(v,'physical',0),-1);assert.equal(ineptPenaltyFor(v,'mental',1),0);assert.equal(ineptPenaltyFor(v,'mental',null),-3,'sem ao menos 1 graduação (inclusive em branco) é Inepto — Lucas, 19/12/2026');
  assert.equal(ineptPenaltyFor({mental:3},'mental',0),-3);assert.equal(ineptPenaltyFor({physical:0},'physical',0),0);assert.equal(ineptPenaltyFor(v,null,0),0);assert.equal(ineptPenaltyFor(undefined,'social',0),0);});
test('F5-01-05 talento do subtipo humano vale já no 1º nível (decisão de Lucas)',()=>{
  assert.equal(grantTotals(1,{talentBonus:1}).talents,2);assert.equal(grantTotals(1,{talentBonus:0}).talents,1);});
