import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { demoData } from '../fixtures/actor.mjs';
import { deriveActor } from '../../.local-tests/compiled/engine/stats.js';

// Sem mundo/banco: Documents/ApplicationV2 simulados; helpers oficiais V14.371.
export async function sheetFixture() {
  const app = process.env.FOUNDRY_APP_PATH ?? JSON.parse(readFileSync('.local/test-environment.json')).foundryApp;
  const utils = await import(pathToFileURL(resolve(app,'common/utils/helpers.mjs')).href);
  const lang = JSON.parse(readFileSync('lang/pt-BR.json','utf8'));
  const loc = key => utils.getProperty(lang,key) ?? key;
  const log = { errors:[], warnings:[], dialogs:[], choice:'continue', onDialog:null, picker:null };
  globalThis.game = { items: [], i18n:{localize:loc,format:(key,args)=>Object.entries(args).reduce((s,[k,v])=>s.replaceAll('{'+k+'}',String(v)),loc(key))} };
  globalThis.ui = {notifications:{error:value=>log.errors.push(value),warn:value=>log.warnings.push(value)}};
  globalThis.CONST = {DOCUMENT_OWNERSHIP_LEVELS:{OBSERVER:2}};
  let nextId = 0;
  class Base {
    constructor(document,fields=['name','img','system.identity.race','system.abilities.str.base']) { this.document=this.actor=this.item=document;this.fields=fields;this.closed=false;this.closeCalls=0;this.element=element(this); }
    get isEditable() { return this.document.isOwner; }
    async _prepareContext() { return {editable:this.isEditable,rootId:'regression',tabs:{}}; }
    async _onRender() {}
    async render() {
      this.context=await this._prepareContext({});
      const edit={...(this.context.formActor??this.context.formItem),system:this.context.system};
      this.controls?.forEach(control=>control.isConnected=false);
      this.controls=this.fields.map(name=>control(name,utils.getProperty(edit,name),this));
      this.portrait={src:this.document.toObject().img,toggleAttribute(){}};
      this.shell=shell(this);
      this.closed=false;await this._onRender({},{});return this;
    }
    async submit() {
      const flat=Object.fromEntries(this.controls.map(control=>[control.name,control.value]));
      return this._processSubmitData({},this.element,this._processFormData(null,this.element,{object:flat}));
    }
    async _processSubmitData(_event,_form,changes) { return this.document.update(changes); }
    async close() { this.closeCalls++;this.closed=true;this.controls.forEach(control=>control.isConnected=false);return this; }
  }
  globalThis.foundry={utils:{...utils,randomID:()=>`row${++nextId}`},applications:{ux:{TextEditor:{implementation:{enrichHTML:async h=>h}}},
    api:{HandlebarsApplicationMixin:b=>b,DialogV2:{
      async wait(config){log.dialogs.push(config);await log.onDialog?.();return log.choice;},
      async confirm(config){log.dialogs.push(config);await log.onDialog?.();return log.choice==='discard';}
    }}, sheets:{ActorSheetV2:Base,ItemSheetV2:Base},apps:{FilePicker:{implementation:class{constructor(config){log.picker=config;}async browse(){}}}}
  }};
  const {ConceptActorSheet}=await import('../../.local-tests/compiled/applications/actor-sheet.js');
  const {ConceptItemSheet}=await import('../../.local-tests/compiled/applications/item-sheet.js');
  function document(kind='actor',initial) {
    const source={name:'demo',img:'old.svg',system:initial??(kind==='actor'?demoData():{schemaVersion:1,category:'equipment',quantity:2,description:'Texto',notes:'Notas',tags:'demo',weapon: { enabled: false, count: 0, sides: 0, damageType: '', damageCategory: 'physical', flat: 0, attackAbility: 'str', attackBonus: 0, critMin: 0, critMultiplier: 0 }})};
    const state={source,owner:true,attempts:[],writes:[],beforeUpdate:null,afterUpdate:null};
    const doc={type:kind==='actor'?'character':'basic',get name(){return source.name;},get img(){return source.img;},get isOwner(){return state.owner;},
      get system(){const data=structuredClone(source.system);return {...data,toObject:()=>data,...(kind==='actor'?{derived:deriveActor(data)}:{})};},
      items:{contents:[],get:()=>undefined},effects:{contents:[]},toObject:()=>structuredClone(source),
      async update(changes){state.attempts.push(structuredClone(changes));await state.beforeUpdate?.();if(!state.owner)throw new Error('DNDCONCEPT.ErrorPermission');
        for(const [path,value]of Object.entries(utils.flattenObject(changes)))utils.setProperty(source,path,structuredClone(value));
        state.writes.push(structuredClone(changes));await state.afterUpdate?.();return {};}
    };
    return {state,doc,newSheet:fields=>kind==='actor'?new ConceptActorSheet(doc,fields):new ConceptItemSheet(doc,fields),
      external(changes){for(const [path,value]of Object.entries(changes))utils.setProperty(source,path,structuredClone(value));}};
  }
  return {document,log,utils,async action(sheet,action,data={}){
    sheet._onClickAction({preventDefault(){},detail:1},{dataset:{action,...data}});
    for(let i=0;i<15;i++)await new Promise(resolve=>setImmediate(resolve));
  }};
}

function control(name,value,app) {
  const numeric=typeof value==='number'||value===null;
  return {name,type:numeric?'number':'text',value:value==null?'':String(value),disabled:false,isConnected:true,validity:{badInput:false},attributes:{},
    toggleAttribute(key,enabled){if(enabled)this.attributes[key]='';else delete this.attributes[key];},
    setAttribute(key,value){this.attributes[key]=value;},removeAttribute(key){delete this.attributes[key];},
    dispatchEvent(event){app.shell.events[event.type]?.forEach(fn=>fn({target:this}));},
    edit(value){this.value=String(value);this.dispatchEvent({type:'input'});}};
}
function shell(app){
  const status={textContent:''};const toggle={setAttribute(){},textContent:''};const discard={toggleAttribute(){}};const portraitState={textContent:''};
  return {dataset:{},events:{},status,querySelectorAll:selector=>selector==='[name]'?app.controls:[],
    querySelector:selector=>selector.includes('toggleEdit')?toggle:selector==='[data-save-status]'?status:selector==='[data-portrait-state]'?portraitState:selector.includes('discardChanges')?discard:null,
    addEventListener(name,fn){(this.events[name]??=[]).push(fn);}};
}
function element(app){return {querySelector:selector=>{
  if(selector==='.concept-shell')return app.shell;
  const name=selector.match(/^\[name="(.*)"\]$/)?.[1];return name?app.controls?.find(control=>control.name===name):null;
},querySelectorAll:selector=>selector==='[data-portrait]'?[app.portrait]:selector.includes('.concept-shell input')?app.controls??[]:selector.includes('input[type="number"]')?app.controls.filter(control=>control.type==='number'):[]};}
