import test from 'node:test';import assert from 'node:assert/strict';
import {DISPEL_RULES,dispelKey,dispelDc,dispelMaxTargets,isSuppressed} from '../.local-tests/compiled/engine/spells/dispel.js';
import {normalizeFx} from '../.local-tests/compiled/engine/spells/spell-fx.js';
test('DIS-01: CD = base + nível do alvo; especialista usa 10',()=>{const r=DISPEL_RULES['dissipar-magia'];assert.equal(dispelDc(r,5,false),20);assert.equal(dispelDc(r,5,true),15);assert.equal(dispelDc(DISPEL_RULES['dissipar-magia-maior'],5,false),15);});
test('DIS-02: alvos: 1, ou 6 para especialista na Maior',()=>{assert.equal(dispelMaxTargets(DISPEL_RULES['dissipar-magia-maior'],true),6);assert.equal(dispelMaxTargets(DISPEL_RULES['dissipar-magia-maior'],false),1);assert.equal(dispelMaxTargets(DISPEL_RULES['dissipar-magia'],true),1);});
test('DIS-03: só as duas magias têm regra',()=>{assert.equal(dispelKey('bola de fogo'),null);assert.equal(dispelKey('constructor'),null);assert.equal(dispelKey('dissipar-magia'),'dissipar-magia');});
test('DIS-04: suprimido até o instante; fx aceita suppressedUntil',()=>{assert.equal(isSuppressed({suppressedUntil:100},50),true);assert.equal(isSuppressed({suppressedUntil:100},100),false);assert.equal(isSuppressed({},0),false);
 const f={id:'a',spell:'x',lines:'',endsAt:null,casterName:'c',suppressedUntil:10};assert.equal(normalizeFx([f]).length,1);assert.equal(normalizeFx([{...f,suppressedUntil:'x'}]).length,0);});
