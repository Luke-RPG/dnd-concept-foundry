import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as rules from './rules.mjs';
const vectors=JSON.parse(readFileSync(new URL('../tests/rule-vectors.json',import.meta.url),'utf8'));
for (const vector of vectors.executable) {
  test(`${vector.id}: ${vector.function}`,()=>{
    assert.ok(Object.hasOwn(rules,vector.function));
    assert.deepEqual(rules[vector.function](vector.input),vector.expected);
  });
}
test('tamanho ainda não auditado deve falhar',()=>{
  assert.throws(()=>rules.stamina({size:'tiny',con:1,fortBase:0,willBase:0,bba:0,abilityMods:[0,0,1,0,0,0]}),RangeError);
});
test('CON inconsistente deve falhar',()=>{
  assert.throws(()=>rules.stamina({size:'medium',con:1,fortBase:0,willBase:0,bba:0,abilityMods:[0,0,2,0,0,0]}),RangeError);
});
