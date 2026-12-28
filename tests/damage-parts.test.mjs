import assert from 'node:assert/strict';import {test} from 'node:test';
import {damageParts} from '../.local-tests/compiled/engine/combat/damage-parts.js';
const labels={weapon:'Dado da arma',flat:'Arma (fixo)',manual:'Ajuste manual',extraDice:'Dados extras',other:'Outros',crit:'Crítico e outros'};
const base={weapon:{count:1,sides:8},weaponRolled:null,weaponFlat:0,strLabel:'Força',strValue:1,lines:[],manual:0,extraRolled:null,critical:false,brutal:false,caused:null,labels};
const lines=[{label:'Sacrifício de Marte',flat:15,dice:[],critFlat:0,brutalFlat:0},{label:'Veneno',flat:0,dice:[{count:1,sides:6}],critFlat:0,brutalFlat:0}];
test('PARTS-01 prévia: dado, força e cada habilidade com o seu nome',()=>{
  const p=damageParts({...base,lines});assert.deepEqual(p.map(x=>[x.label,x.text]),[['Dado da arma','1d8'],['Força','+1'],['Sacrifício de Marte','+15'],['Veneno','+1d6']]);});
test('PARTS-02 depois de rolar: a conta fecha com o dano causado (resto vira «Outros»)',()=>{
  const p=damageParts({...base,lines,weaponRolled:[2],extraRolled:4,caused:25});
  const sum=p.reduce((a,x)=>a+(x.value??0),0);assert.equal(sum,25);assert.equal(p.find(x=>x.label==='Dado da arma').text,'1d8 → 2 = 2');
  const q=damageParts({...base,lines:[],weaponRolled:[2],caused:3});assert.equal(q.some(x=>x.label==='Outros'),false);
  const r=damageParts({...base,lines:[],weaponRolled:[2],caused:9});assert.equal(r.at(-1).text,'+6');});
test('PARTS-03 ajuste manual e penalidade aparecem com sinal; crítico usa o rótulo certo; zeros somem',()=>{
  const p=damageParts({...base,strValue:0,manual:-2,weaponRolled:[3],critical:true,caused:10});
  assert.deepEqual(p.map(x=>[x.label,x.text]),[['Dado da arma','1d8 → 3 = 3'],['Ajuste manual','−2'],['Crítico e outros','+9']]);});
