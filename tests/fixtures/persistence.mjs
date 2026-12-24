import {createPilotFixture} from '../../.local-tests/compiled/engine/persistence/contracts.js';
import {canonicalData} from '../../.local-tests/compiled/engine/persistence/data.js';
export const scope=()=>({worldId:'demo.world',actorId:'demo.actor',actorUuid:'Actor.demo.actor',pilotId:'demo.pilot',userId:'demo.gm',sessionId:'demo.session'});
export function pilotPort(){let n=0;const state={aggregate:createPilotFixture(),authority:{...scope(),actorType:'character',registered:true,isToken:false,isGM:true,canModify:true,otherOwners:0,activeGMs:1,competingSession:false,permissionRevision:'demo.permission'},writes:0,mode:'ok',preserved:'F1-and-other-flags',payloads:[]};
 const port={inspect(){return {authority:structuredClone(state.authority),aggregate:structuredClone(state.aggregate),preserved:state.preserved};},nextId(){return 'demo.token.'+(++n);},async write(payload,options){state.writes++;state.payloads.push(structuredClone({payload,options}));if(state.mode==='throwBefore')throw Error('write uncertain');state.aggregate=structuredClone(payload['flags.dnd-concept.corePilot']);if(state.mode==='throwAfter')throw Error('ack lost');if(state.mode==='undefined')return undefined;if(state.mode==='divergent')return createPilotFixture();return structuredClone(state.aggregate);}};
 return {state,port,serialized:()=>canonicalData(state.aggregate)};
}
export const resourceIntent=action=>({action,effectId:null,expectedEffectRevision:null,anchor:null});
export const effectIntent=(pilot,action,effectId='demo.effect4',anchor=null)=>({action,effectId,expectedEffectRevision:pilot.effects.find(e=>e.effectId===effectId).revision,anchor});
