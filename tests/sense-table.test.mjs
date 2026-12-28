import assert from 'node:assert/strict';import {test} from 'node:test';
import {sensesOf,goliasSeismic,SENSE_SPELL_FX,SENSE_TABLE_TEXT} from '../.local-tests/compiled/data/sense-table.js';
import {collectTraits} from '../.local-tests/compiled/engine/traits/collect.js';
import {SPELL_RULES} from '../.local-tests/compiled/engine/spells/spell-rules.js';
import {parseSenses,SENSES} from '../.local-tests/compiled/engine/traits/traits.js';
const prof=s=>({senses:s,languages:'',moveLand:null,moveFly:null,moveSwim:null,moveClimb:null,rmBase:null,rmHalfLevel:false});
test('SENSE-01 Draconato enxerga no escuro (Visão Dracônica) e acentos/maiúsculas não importam',()=>{
  assert.equal(sensesOf('Draconato'),'escuro');assert.equal(sensesOf('visao draconica'),'escuro');assert.equal(sensesOf('SÉLVIO'),'escuro');assert.equal(sensesOf('Humano'),'');});
test('SENSE-02 todo sentido da tabela é um sentido válido, sem erros de leitura',()=>{
  const ids=new Set(SENSES.map(s=>s.id));let n=0;
  for(const l of SENSE_TABLE_TEXT.split('\n')){if(!l.trim()||l.startsWith('#'))continue;const [name,s]=l.split(' :: ');const r=parseSenses(s);assert.deepEqual(r.errors,[],name);assert.ok(r.senses.length,name);for(const x of r.senses)assert.ok(ids.has(x.sense),name);n++;}
  assert.ok(n>=50);});
test('SENSE-03 raça + talento + magia somam; o maior alcance vale; origens ficam travadas (não manuais)',()=>{
  const t=collectTraits([{origin:{kind:'race',name:'Draconato'},profile:prof(sensesOf('Draconato'))},{origin:{kind:'feat',name:'Olhos e Faro de Troll'},profile:prof(sensesOf('Olhos e Faro de Troll'))},{origin:{kind:'spell',name:'Visão no Escuro'},profile:prof('escuro:18')}],{senses:'',languages:'',rm:0},1);
  const e=t.senses.find(s=>s.sense.id==='escuro');assert.equal(e.distance,null);assert.ok(e.origins.every(o=>o.kind!=='manual'));assert.ok(t.senses.some(s=>s.sense.id==='faro'));});
test('SENSE-04 Sentido Sísmico Golias: 9 m + 1,5 m por ponto de modificador natural de Sabedoria',()=>{
  assert.equal(goliasSeismic(2),'sismico:12');assert.equal(goliasSeismic(0),'sismico:9');assert.equal(goliasSeismic(null),'sismico:9');assert.equal(goliasSeismic(-8),'sismico:0');
  assert.equal(parseSenses(goliasSeismic(2)).senses[0].distance,12);});
test('SENSE-05 magias de sentido têm efeito marcador (para existir como efeito ativo) sem apagar efeitos já existentes',()=>{
  for(const n of Object.keys(SENSE_SPELL_FX)){const key=n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const r=Object.entries(SPELL_RULES).find(([k])=>k.replace(/[^a-z0-9]/g,'')===key.replace(/[^a-z0-9]/g,''));assert.ok(r,n);assert.match(r[1].effects,/estado /,n);}
  const vv=Object.values(SPELL_RULES).filter(r=>/visao-verdadeira/.test(r.effects??''));assert.ok(vv.length>=1);});
