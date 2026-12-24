import assert from 'node:assert/strict';import {test} from 'node:test';
import {ConceptCore as C} from '../.local-tests/compiled/concept-core.js';import {effect,clockEvent} from './fixtures/effects.mjs';
const timed=(id='a',start=0)=>effect(id,2,{kind:'worldTime',clockId:'demo.clock',start,seconds:5,deadline:start+5});
const proof=(revision='expired',expectedRevision='demo.rev',effectId='a')=>({revisions:[{effectId,expectedRevision,revision}]});
const remove=expectedRevision=>({effectId:'a',kind:'remove',expectedRevision,revision:'removed',eventId:'remove'});
test('AUD-F2-05: refresh efetivo exige revisão esperada e nova revisão',()=>{
 const old=timed(),next=timed('b',2),before=structuredClone([old,next]);
 assert.equal(C.planEffectApplication([old],next).status,'pending');assert.equal(C.planEffectApplication([old],next,{expectedRevision:old.revision}).status,'invalid');
 next.revision='new';assert.equal(C.planEffectApplication([old],next,{expectedRevision:'stale'}).status,'pending');assert.deepEqual(old,before[0]);
});
test('AUD-F2-05: refresh legítimo preserva identidade/valor e invalida remoção anterior e replay',()=>{
 const old=timed(),next=timed('b',2);next.revision='new';const r=C.planEffectApplication([old],next,{expectedRevision:old.revision});
 assert.equal(r.status,'ready');assert.equal(r.projection,'planned');assert.equal(r.effects[0].effectId,'a');assert.equal(r.effects[0].duration.deadline,7);assert.equal(r.effects[0].revision,'new');assert.equal(r.effects[0].contributions[0].value,2);
 assert.equal(r.steps[0].expectedRevision,old.revision);assert.equal(r.steps[0].revision,'new');assert.equal(C.planEffectTransition(r.effects,remove(old.revision)).status,'pending');
 assert.equal(C.planEffectApplication(r.effects,next,{expectedRevision:old.revision}).status,'pending');assert.equal(C.planEffectTransition(r.effects,remove('new')).status,'ready');
});
test('AUD-F2-05: expiração sem prova não altera estado; expiração válida avança revisão',()=>{
 const old=timed(),before=structuredClone(old);const missing=C.planExpirations([old],clockEvent(5));assert.equal(missing.status,'pending');assert.equal(missing.effects[0].state,'active');assert.equal(missing.steps.length,0);
 const r=C.planExpirations([old],clockEvent(5),proof());assert.equal(r.status,'ready');assert.equal(r.projection,'planned');assert.equal(r.effects[0].state,'expired');assert.equal(r.effects[0].revision,'expired');assert.equal(r.steps[0].expectedRevision,'demo.rev');assert.equal(r.steps[0].revision,'expired');
 assert.equal(C.planEffectTransition(r.effects,remove('demo.rev')).status,'pending');assert.deepEqual(old,before);
});
test('AUD-F2-05: expiração obsoleta após refresh/replay não produz etapa',()=>{
 const old=timed(),next=timed('b',2);next.revision='refreshed';const r=C.planEffectApplication([old],next,{expectedRevision:old.revision});
 const stale=C.planExpirations(r.effects,clockEvent(7),proof());assert.equal(stale.status,'pending');assert.equal(stale.steps.length,0);assert.equal(stale.effects[0].state,'active');
 const expired=C.planExpirations(r.effects,clockEvent(7),proof('expired','refreshed'));assert.equal(expired.effects[0].revision,'expired');assert.equal(C.planExpirations(expired.effects,clockEvent(7),proof('other','refreshed')).status,'pending');
});
test('AUD-F2-05: no-op não avança revisão, nem exige prova inexistente para expirar',()=>{
 const old=timed(),next=timed('b');next.revision='unused';const r=C.planEffectApplication([old],next,{expectedRevision:old.revision});assert.equal(r.action,'none');assert.equal(r.steps.length,0);assert.equal(r.effects[0].revision,old.revision);
 assert.equal(C.planExpirations([old],clockEvent(4)).status,'ready');const expired=C.planExpirations([old],clockEvent(5),proof());const again=C.planExpirations(expired.effects,clockEvent(5));assert.equal(again.status,'ready');assert.equal(again.steps.length,0);assert.equal(again.effects[0].revision,'expired');
 const disabled={...old,state:'disabled'};const transition=C.planEffectTransition([disabled],{effectId:'a',kind:'disable',expectedRevision:old.revision,revision:'unused',eventId:'disable'});assert.equal(transition.steps.length,0);assert.equal(transition.effects[0].revision,old.revision);
});
test('AUD-F2-05: prova parcial preserva efeito independente e getters não executam',()=>{
 const a=timed('a'),b=timed('b'),r=C.planExpirations([a,b],clockEvent(5),proof());assert.equal(r.status,'pending');assert.equal(r.effects.find(e=>e.effectId==='a').revision,'expired');assert.equal(r.effects.find(e=>e.effectId==='b').state,'active');
 let calls=0;const bad={get expectedRevision(){calls++;return 'demo.rev';}};assert.equal(C.planEffectApplication([a],timed('new',2),bad).status,'invalid');assert.equal(calls,0);
 assert.equal(C.planExpirations([a],clockEvent(5),{revisions:[{effectId:'a',expectedRevision:'demo.rev',revision:'demo.rev'}]}).status,'invalid');
});
