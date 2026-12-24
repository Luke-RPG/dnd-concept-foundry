import { projectExplanation,viewerGrant,type Projection } from "../engine/explanations/projection.js";
export class ExplanationSession {
 #generation=0;#view:Projection={status:"denied"};#authorization="";readonly #onRevoke:()=>void;
 constructor(onRevoke:()=>void=()=>{}){this.#onRevoke=onRevoke;}
 get view():Projection{return structuredClone(this.#view);}
 revoke():void{this.#generation++;this.#view={status:"denied"};this.#authorization="";this.#onRevoke();}
 current(authorize:()=>unknown):Projection{try{if(JSON.stringify(viewerGrant(authorize()))!==this.#authorization){this.revoke();return this.view;}return this.view;}catch{this.revoke();return this.view;}}
 async open(load:()=>Promise<{explanation:unknown;policy:unknown}>,authorize:()=>unknown):Promise<Projection>{
  const generation=++this.#generation;
  try{
   const before=viewerGrant(authorize());if(!before.canRead||before.role==="none"){this.revoke();return this.view;}
   const loaded=await load();const after=viewerGrant(authorize());
   if(generation!==this.#generation||JSON.stringify(before)!==JSON.stringify(after)){if(generation===this.#generation)this.revoke();return {status:"denied"};}
   const result=projectExplanation(loaded.explanation,loaded.policy,after);
   if(result.status==="denied"){this.revoke();return this.view;}
   this.#view=result;this.#authorization=JSON.stringify(after);return this.view;
  }catch{if(generation===this.#generation)this.revoke();return {status:"denied"};}
 }
}
