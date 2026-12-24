import test from 'node:test';import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
import {createPilotFixture} from '../.local-tests/compiled/engine/persistence/contracts.js';
import {pilotActorData} from '../.local-tests/compiled/engine/persistence/snapshot.js';
import {canonicalData} from '../.local-tests/compiled/engine/persistence/data.js';
import {planPilotOperation} from '../.local-tests/compiled/engine/persistence/planner.js';
import {pilotUpdatePayload,PILOT_UPDATE_OPTIONS} from '../.local-tests/compiled/services/pilot-authority.js';
const config=resolve('.local/test-environment.json'),app=process.env.FOUNDRY_APP_PATH??(existsSync(config)?JSON.parse(readFileSync(config)).foundryApp:null);
if(!app)test('P-E semântica DataModel14.371 em fixture', {skip:'Foundry local não configurado'},()=>{});
else {
 const base=pathToFileURL(resolve(app,'common')+'/').href;await import(base+'primitives/_module.mjs');
 const fields=await import(base+'data/fields.mjs'),{default:DataModel}=await import(base+'abstract/data.mjs');
 const {default:TypeDataModel}=await import(base+'abstract/type-data.mjs');
 globalThis.foundry={abstract:{DataModel,TypeDataModel},data:{fields},utils:await import(base+'utils/helpers.mjs')};globalThis._loc=v=>v;globalThis.game={i18n:{localize:v=>v}};
 const {ConceptActorModel}=await import('../.local-tests/compiled/models/actor.js');
 class ActorFixture extends DataModel {static defineSchema(){return {system:new fields.ObjectField(),flags:new fields.ObjectField()};}}
 test('P-E01 DataModel público: campo pontuado preserva outras flags/F1 e substitui arrays',()=>{
  const pilot=createPilotFixture(),model=new ActorFixture({system:{abilities:{str:{base:16}},hp:{current:17}},flags:{another:{keep:'yes'},'dnd-concept':{unrelated:{keep:2},corePilot:pilot}}});
  const before=model.toObject(),next={...pilot,effects:[]};model.updateSource(pilotUpdatePayload(next,'demo.actor'),{...PILOT_UPDATE_OPTIONS});
  const after=model.toObject();assert.deepEqual(after.system,before.system);assert.deepEqual(after.flags.another,before.flags.another);assert.deepEqual(after.flags['dnd-concept'].unrelated,before.flags['dnd-concept'].unrelated);assert.deepEqual(after.flags['dnd-concept'].corePilot.effects,[]);
 });
 test('P-E02 DataModel público: ausência, inicialização explícita e refresh sem resíduo',()=>{
  const model=new ActorFixture({system:{keep:1},flags:{another:{keep:2}}});assert.equal(model.toObject().flags['dnd-concept'],undefined);
  const p=createPilotFixture();model.updateSource(pilotUpdatePayload(p,'demo.actor'),{...PILOT_UPDATE_OPTIONS});
  const e=p.effects.find(e=>e.intensity===4);const q=planPilotOperation(p,'demo.actor',{action:'refresh',effectId:e.effectId,expectedEffectRevision:e.revision,anchor:7},{operationId:'demo.refresh.op',revision:'demo.refresh.aggregate',instanceRevision:'demo.refreshed'}).pilot;model.updateSource(pilotUpdatePayload(q,'demo.actor'),{...PILOT_UPDATE_OPTIONS});
  assert.deepEqual(model.toObject().flags['dnd-concept'].corePilot,q);assert.deepEqual(model.toObject().system,{keep:1});assert.deepEqual(model.toObject().flags.another,{keep:2});
 });
 test('P-E03 dados piloto sobrevivem ao schema F1 nativo sem alterações ou derivados',()=>{const data=pilotActorData(),model=new ConceptActorModel(data);assert.equal(canonicalData(model.toObject()),canonicalData(data));assert.equal(Object.hasOwn(model.toObject(),'derived'),false);});
}
