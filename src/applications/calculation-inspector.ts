import { ExplanationSession } from "../services/explanation-session.js";
import { renderInspector } from "./inspector-view.js";
import { STAT_SELECTORS } from "../engine/modifiers/catalog.js";
import type { StatSelector } from "../engine/stats.js";
import type { ViewerGrant } from "../engine/explanations/projection.js";
export interface InspectorProvider {load(selector:StatSelector):Promise<{explanation:unknown;policy:unknown}>;authorize():ViewerGrant;readonly subjectId:string}
export class CalculationInspector extends foundry.applications.api.ApplicationV2 {
 static override DEFAULT_OPTIONS={classes:["dnd-concept","concept-inspector"],position:{width:600,height:760},window:{resizable:true}};
 readonly #provider:InspectorProvider;readonly #session:ExplanationSession;readonly #hooks:{event:string;id:number}[]=[];
 #selector:StatSelector;#page=0;
 constructor(provider:InspectorProvider,selector:StatSelector="ac"){
  super();this.#provider=provider;this.#selector=selector;
  this.#session=new ExplanationSession(()=>this.#clear());
  for(const event of ["updateActor","deleteActor","updateUser"])this.#hooks.push({event,id:Hooks.on(event,(document:unknown)=>{
   if(event==="updateUser"||document&&typeof document==="object"&&"id" in document&&document.id===provider.subjectId)this.#session.revoke();
  })});
 }
 override get title():string{return game.i18n.localize("DNDCONCEPT.Inspector.Title");}
 #clear():void {const content=this.element?.querySelector(".window-content");if(content){const notice=document.createElement("p");notice.textContent=game.i18n.localize("DNDCONCEPT.Inspector.Stale");const refresh=document.createElement("button");refresh.type="button";refresh.textContent=game.i18n.localize("DNDCONCEPT.Inspector.Refresh");refresh.addEventListener("click",()=>void this.render({force:true}));content.replaceChildren(notice,refresh);}}
 protected override async _prepareContext(_options:Record<string,unknown>):Promise<Record<string,unknown>>{await this.#session.open(()=>this.#provider.load(this.#selector),()=>this.#provider.authorize());return {};}
 protected override async _renderHTML(_context:Record<string,unknown>,_options:Record<string,unknown>):Promise<HTMLElement>{
  const projection=this.#session.current(()=>this.#provider.authorize());
  if(projection.status!=="allowed"){const p=document.createElement("p");p.textContent=game.i18n.localize("DNDCONCEPT.Inspector.Unavailable");return p;}
  return renderInspector(projection.view,key=>game.i18n.localize("DNDCONCEPT.Inspector."+key),this.#page);
 }
 protected override _replaceHTML(result:HTMLElement,content:HTMLElement,_options:Record<string,unknown>):void{content.replaceChildren(result);}
 protected override async _onRender(context:Record<string,unknown>,options:Record<string,unknown>):Promise<void>{
  await super._onRender(context,options);
  const view=this.#session.current(()=>this.#provider.authorize());
  if(view.status!=="allowed")return;
  this.element.querySelector<HTMLButtonElement>("[data-inspector-refresh]")?.addEventListener("click",()=>void this.render({force:true}));
  this.element.querySelector<HTMLSelectElement>("[data-inspector-selector]")?.addEventListener("change",event=>{const value=(event.target as HTMLSelectElement).value;if(STAT_SELECTORS.includes(value as StatSelector)){this.#selector=value as StatSelector;this.#page=0;void this.render({force:true});}});
  this.element.querySelectorAll<HTMLButtonElement>("[data-inspector-page]").forEach(button=>button.addEventListener("click",()=>{this.#page=Number(button.dataset.inspectorPage);void this.render({force:true});}));
 }
 override async close(options:Record<string,unknown>={}):Promise<this>{this.#session.revoke();for(const hook of this.#hooks)Hooks.off(hook.event,hook.id);return super.close(options);}
}
