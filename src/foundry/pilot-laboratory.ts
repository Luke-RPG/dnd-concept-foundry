import { id,integer } from "../engine/data-validation.js";
import { createPilotFixture,validatePilot,type PilotIntent } from "../engine/persistence/contracts.js";
import { canonicalData } from "../engine/persistence/data.js";
import { pilotActorData,collectPilotSnapshot } from "../engine/persistence/snapshot.js";
import { PilotOperations,type PilotRequest } from "../services/pilot-operations.js";
import { type PilotScope } from "../services/pilot-authority.js";
import { createNativePilotPort,LAB_WORLD_ID,type PilotGame,type NativePilotActor,type NativePilotSession } from "./pilot-port.js";
import { openPilotCalculationInspector } from "./pilot-inspector.js";
let active=false;
const text=(key:string)=>game.i18n.localize("DNDCONCEPT.Pilot."+key);
const nativeGame=()=>game as unknown as PilotGame;
function checkHost(userId?:string):PilotGame {
 const g=nativeGame();if(g.world?.id!==LAB_WORLD_ID||!g.user?.isGM||userId!==undefined&&g.user.id!==userId||g.users.contents.filter(u=>u.isGM&&u.active).length!==1)throw Error(text("Denied"));return g;
}
/** Porta nativa separada: nenhum argumento pode conceder autoridade. Sempre requer diálogo do GM. */
export async function openCorePilotLaboratory():Promise<unknown> {
 if(active)throw Error(text("Busy"));const initial=checkHost(),userId=initial.user.id;active=true;
 const session:NativePilotSession={revoked:false,competing:false,permissionRevision:"demo.permission."+crypto.randomUUID()};
 const sessionId="demo.session."+crypto.randomUUID(),channel=new BroadcastChannel("dnd-concept.pilot."+LAB_WORLD_ID);
 let service:PilotOperations|undefined,app:PilotLaboratory|undefined,released=false;
 const hooks:{event:string;id:number}[]=[];
 const revoke=()=>{session.revoked=true;service?.close();void app?.close();};
 const release=()=>{if(released)return;released=true;session.revoked=true;service?.close();for(const h of hooks)Hooks.off(h.event,h.id);channel.close();active=false;};
 try{
  // Somente nega em resposta a outra aba. Não concede autoridade via mensagens.
  channel.onmessage=event=>{if(!session.competing&&event.data?.sessionId!==sessionId){session.competing=true;channel.postMessage({sessionId});revoke();}};
  channel.postMessage({sessionId});await new Promise(resolve=>setTimeout(resolve,300));checkHost(userId);
  if(session.revoked||session.competing)throw Error(text("Concurrent"));
  for(const event of ["updateUser","deleteUser","userConnected"])hooks.push({event,id:Hooks.on(event,revoke)});
  const values=await foundry.applications.api.DialogV2.input({window:{title:text("Title")},modal:true,rejectClose:false,content:`<p>${text("Scope")}</p><p>${LAB_WORLD_ID}</p><label>${text("WorldProof")}<input name="worldId" type="text" autocomplete="off"></label><label>${text("ActorId")}<input name="actorId" type="text" autocomplete="off"></label><p>${text("SingleSession")}</p>`,ok:{label:text("Authorize")}});
  checkHost(userId);if(session.revoked)throw Error(text("Denied"));
  if(!values){release();return {status:"cancelled"};}
  if(values.worldId!==LAB_WORLD_ID)throw Error(text("Denied"));
  const actorId=values.actorId? id(values.actorId,"$.actorId"):foundry.utils.randomID(16),g=checkHost(userId);
  let actor=g.actors.get(actorId),pilotId:string;
  if(values.actorId){
   if(!actor)throw Error(text("Denied"));const raw=actor.toObject(),flag=(raw.flags as Record<string,Record<string,unknown>>|undefined)?.["dnd-concept"]?.corePilot;pilotId=validatePilot(flag,actorId).pilotId;
  }else{
   if(actor)throw Error(text("Denied"));pilotId="demo.pilot."+crypto.randomUUID();
   const allowed=await foundry.applications.api.DialogV2.confirm({window:{title:text("Create")},modal:true,rejectClose:false,content:`<p>${text("CreateConfirm")}</p><p>Actor.${actorId} · ${pilotId}</p>`});
   checkHost(userId);if(session.revoked)throw Error(text("Denied"));if(!allowed){release();return {status:"cancelled"};}
   const actorClass=Actor as {canUserCreate(user:unknown):boolean;create(data:Record<string,unknown>,options:Record<string,unknown>):Promise<NativePilotActor|undefined>};
   if(!actorClass.canUserCreate(nativeGame().user))throw Error(text("Denied"));
   // Única inicialização: novo Actor e flag no MESMO create, nunca conversão de um Actor existente.
   actor=await actorClass.create({_id:actorId,name:"Concept Core — Piloto F2",type:"character",system:pilotActorData(),ownership:{default:0,[userId]:3},flags:{"dnd-concept":{corePilot:createPilotFixture(actorId,pilotId)}}},{keepId:true});
   checkHost(userId);if(session.revoked||!actor||actor.id!==actorId||nativeGame().actors.get(actorId)!==actor)throw Error(text("CreationReview"));
  }
  const scope:PilotScope={worldId:LAB_WORLD_ID,actorId,actorUuid:actor.uuid,pilotId,userId,sessionId};
  const port=createNativePilotPort(nativeGame,scope,session,()=>"demo.token."+crypto.randomUUID());service=new PilotOperations(scope,port);service.read();
  hooks.push({event:"deleteActor",id:Hooks.on("deleteActor",doc=>{if((doc as {id?:string})?.id===actorId)revoke();})});
  hooks.push({event:"updateActor",id:Hooks.on("updateActor",(doc,changes)=>{if((doc as {id?:string})?.id===actorId&&changes&&typeof changes==="object"&&(Object.hasOwn(changes,"ownership")||Object.keys(changes).some(k=>k.startsWith("ownership."))))revoke();})});
  app=new PilotLaboratory(service,scope,release);await app.render({force:true});
  checkHost(userId);if(session.revoked)throw Error(text("Denied"));return app;
 }catch(error){release();throw error;}
}
class PilotLaboratory extends foundry.applications.api.ApplicationV2 {
 static override DEFAULT_OPTIONS={classes:["dnd-concept","concept-inspector"],position:{width:600,height:520},window:{resizable:true}};
 private busy=false;private last:PilotRequest|null=null;private notice="";private ended=false;
 private readonly inspectors=new Set<foundry.applications.api.ApplicationV2>();
 constructor(private readonly service:PilotOperations,private readonly scope:PilotScope,private readonly release:()=>void){super();}
 override get title(){return text("Title");}
 protected override async _renderHTML():Promise<HTMLElement> {
  const pilot=this.service.read(),snapshot=collectPilotSnapshot(pilot,this.scope.actorId),root=document.createElement("section");root.className="concept-inspector-body";root.setAttribute("aria-label",text("Title"));
  const p=(value:string)=>{const node=document.createElement("p");node.textContent=value;root.append(node);};
  p(text("Scope"));p(this.scope.actorUuid+" · "+pilot.pilotId);p(text("Revision")+": "+pilot.revision);
  p("FOR "+snapshot.derived.abilities.str.score+" / "+snapshot.derived.abilities.str.value+" · "+text("Resource")+" "+pilot.demoResource.current+" / 10");
  p(text("F1Preserved"));const status=document.createElement("p");status.setAttribute("role","status");status.textContent=this.notice;root.append(status);
  const button=(key:string,run:()=>Promise<unknown>)=>{const b=document.createElement("button");b.type="button";b.textContent=text(key);b.disabled=this.busy;b.addEventListener("click",()=>{if(this.busy||this.ended)return;this.busy=true;b.disabled=true;void run().catch(error=>{this.notice=error instanceof Error?error.message:text("Denied");}).finally(()=>{this.busy=false;if(!this.ended)void this.render({force:true});});});root.append(b);};
  for(const action of ["spend","recover","disable","enable","refresh","expire"] as const)button(action,()=>this.run(action));
  button("Inspector",async()=>{const inspector=await openPilotCalculationInspector(this.service,this.scope);if(this.ended){await inspector.close();return;}this.inspectors.add(inspector);});
  button("Reconcile",async()=>{
   if(!this.last){
    const values=await foundry.applications.api.DialogV2.input({window:{title:text("Reconcile")},modal:true,rejectClose:false,content:`<label>${text("ReconcileId")}<input name="operationId" type="text"></label>`,ok:{label:text("Reconcile")}});
    const pilot=this.service.read();if(!values)return;const operationId=id(values.operationId,"$.operationId"),receipt=pilot.receipts.find(r=>r.id===operationId);
    if(!receipt){this.notice=text("MissingReceipt");return;}this.last={id:receipt.id,expectedRevision:receipt.previousRevision,intent:JSON.parse(receipt.fingerprint) as PilotIntent};
   }
   const outcome=this.service.reconcile(this.last.id,this.last.intent);this.notice=outcome.status;
  });
  button("Disable",()=>this.close());return root;
 }
 protected override _replaceHTML(result:HTMLElement,content:HTMLElement):void {content.replaceChildren(result);}
 protected override async _onRender(context:Record<string,unknown>,options:Record<string,unknown>):Promise<void>{await super._onRender(context,options);this.service.read();this.element.querySelector<HTMLButtonElement>(".window-content button")?.focus();}
 private async run(action:PilotIntent["action"]){
  const before=this.service.read(),resource=action==="spend"||action==="recover",effect=before.effects.find(e=>e.effectId==="demo.effect4");
  let anchor:number|null=null;
  if(action==="refresh"||action==="expire"){
   const values=await foundry.applications.api.DialogV2.input({window:{title:text(action)},modal:true,rejectClose:false,content:`<label>${text("Anchor")}<input type="number" name="anchor" min="0" step="1"></label>`,ok:{label:text("Plan")}});
   const current=this.service.read();if(!values)return;if(canonicalData(current)!==canonicalData(before))throw Error(text("Changed"));
   anchor=integer(values.anchor,"$.anchor");if(anchor<0)throw Error(text("InvalidAnchor"));
  }
  const intent:PilotIntent={action,effectId:resource?null:effect?.effectId??null,expectedEffectRevision:resource?null:effect?.revision??null,anchor};
  const request=this.service.prepare(intent);this.last=request;
  const outcome=await this.service.execute(request,async preview=>{
   const balance=preview.next.demoResource.current;
   return foundry.applications.api.DialogV2.confirm({window:{title:text("Confirm")},modal:true,rejectClose:false,content:`<p>${text(action)} · ${this.scope.actorUuid}</p><p>${text("Resource")}: ${balance}</p><p>${request.id}</p><p>${text("NoRetry")}</p>`});
  });
  this.notice=request.id+" · "+outcome.status+("diagnostics" in outcome?" · "+outcome.diagnostics.map(d=>d.message).join(" "):"");
 }
 override async close(options:Record<string,unknown>={}):Promise<this>{if(!this.ended){this.ended=true;this.service.close();this.release();for(const inspector of this.inspectors)void inspector.close();this.inspectors.clear();}return super.close(options);}
}
