import assert from 'node:assert/strict';import {test} from 'node:test';
import {sealHash,damageFingerprint,checkSeal,trimSeals} from '../.local-tests/compiled/engine/combat/seal.js';
const rolls=[{key:'dmg.dmg.c1:weapon',sides:8,results:[2]}];
test('S-01 mesma rolagem dá a mesma impressão; trocar o dado muda',()=>{
  assert.equal(damageFingerprint(rolls,'abc'),damageFingerprint(structuredClone(rolls),'abc'));
  assert.notEqual(damageFingerprint(rolls,'abc'),damageFingerprint([{...rolls[0],results:[8]}],'abc'));
  assert.notEqual(damageFingerprint(rolls,'abc'),damageFingerprint(rolls,'outro'));});
test('S-01 selo conferido: ok, alterado, já aplicado, sem selo',()=>{
  const fp=damageFingerprint(rolls,'abc');
  assert.equal(checkSeal({d:fp},fp),'ok');
  assert.equal(checkSeal({d:fp},damageFingerprint([{...rolls[0],results:[8]}],'abc')),'altered');
  assert.equal(checkSeal({done:true},fp),'already-applied');
  assert.equal(checkSeal(undefined,fp),'unsealed');
  assert.equal(checkSeal({},fp),'unsealed');});
test('S-01 voltar o status não reabre: «done» vale mesmo com impressão igual',()=>{
  const fp=damageFingerprint(rolls,'abc');assert.equal(checkSeal({done:true},fp),'already-applied');});
test('S-01 lista de selos guarda só os mais novos',()=>{
  const m={};for(let i=0;i<350;i++)m['k'+i]={d:String(i)};const t=trimSeals(m,300);
  assert.equal(Object.keys(t).length,300);assert.ok(!('k49' in t));assert.ok('k50' in t&&'k349' in t);
  const small={a:{d:'1'}};assert.equal(trimSeals(small,300),small);});
test('S-01 impressão é estável para valores nulos',()=>{assert.equal(sealHash(undefined),sealHash(undefined));assert.match(sealHash(null),/^[0-9a-f]{8}$/);});
