import assert from 'node:assert/strict';import {test} from 'node:test';
import {unarmedFrom,isRangedOnly,threatOf} from '../.local-tests/compiled/engine/combat/unarmed.js';
test('golpe desarmado: 1d6 concussivo; soqueira soma dano fixo e tipo',()=>{assert.deepEqual(unarmedFrom([]),{count:1,sides:6,flat:0,damageType:'concussivo'});assert.deepEqual(unarmedFrom([{flat:1,damageType:'perfurante'},{flat:2,damageType:''}]),{count:1,sides:6,flat:2,damageType:'concussivo'});});
test('arma de disparo não ameaça; cabo longo ameaça',()=>{assert.equal(isRangedOnly({name:'Arco Curto',rangeText:'18m'}),true);assert.equal(isRangedOnly({name:'Lança',rangeText:'3,0m'}),false);assert.equal(isRangedOnly({name:'Pau de Ferro',rangeText:'30m'}),true);assert.equal(isRangedOnly({name:'Adaga',rangeText:''}),false);});
test('ameaça: mago sem arma e arqueiro não; com adaga sim; golpe desarmado só com talento/monge',()=>{
 assert.equal(threatOf({weapons:[],unarmedThreatens:false}).threatens,false);
 assert.equal(threatOf({weapons:[{name:'Golpe Desarmado',rangeText:'',unarmed:true}],unarmedThreatens:false}).reason,'unarmed-only');
 assert.equal(threatOf({weapons:[{name:'Arco Longo',rangeText:'30m'}],unarmedThreatens:false}).reason,'ranged-only');
 assert.equal(threatOf({weapons:[{name:'Arco Longo',rangeText:'30m'},{name:'Adaga',rangeText:''}],unarmedThreatens:false}).threatens,true);
 assert.equal(threatOf({weapons:[{name:'Golpe Desarmado',rangeText:'',unarmed:true}],unarmedThreatens:true}).reason,'unarmed-talent');
 assert.equal(threatOf({weapons:[{name:'Garras',rangeText:'',natural:true}],unarmedThreatens:false}).reason,'natural');});
