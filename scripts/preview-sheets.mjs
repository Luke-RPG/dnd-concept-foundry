import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { demoData } from '../tests/fixtures/actor.mjs';
import { deriveActor } from '../.local-tests/compiled/engine/stats.js';
const app=process.env.FOUNDRY_APP_PATH ?? JSON.parse(readFileSync('.local/test-environment.json')).foundryApp;
const lang=JSON.parse(readFileSync('lang/pt-BR.json'));
const loc=key=>key.split('.').reduce((o,k)=>o?.[k],lang)??key;
globalThis.game={items:[],i18n:{localize:loc,format:loc}};
globalThis.CONST={DOCUMENT_OWNERSHIP_LEVELS:{OBSERVER:2}};
class Base {
  constructor(document) { this.actor=this.item=document; this.isEditable=true; }
  async _prepareContext() {return {editable:this.isEditable,rootId:'demo',tabs:Object.fromEntries((this.constructor.TABS?.primary.tabs??[]).map((t,i)=>[t.id,{...t,active:i===0,cssClass:i===0?'active':''}]))};}
}
globalThis.foundry={applications:{ux:{TextEditor:{implementation:{enrichHTML:async h=>h}}},api:{HandlebarsApplicationMixin:b=>b},sheets:{ActorSheetV2:Base,ItemSheetV2:Base}}};
const {ConceptActorSheet}=await import('../.local-tests/compiled/applications/actor-sheet.js');
const {ConceptItemSheet}=await import('../.local-tests/compiled/applications/item-sheet.js');
const data=demoData(); data.identity={...data.identity,race:'Humano (demo)',className:'Guerreiro (demo)',level:5,subtype:'Humanoide',background:'Guardião das estradas',alignment:'Anotação demonstrativa',tags:'demo, avaliação visual'};
data.abilities.con.base=18;data.bbaMode='auto';data.bases.hp=20;data.bases.hitDice=5;data.hp.current=23;
for(const id of ['armor','shield','naturalArmor','deflection','luck'])data.bases[id]=0;
data.combat={dead:false,critImmune:false,temp:[],rdAmount:0,rdExcept:"",immune:"",vulnerable:"",resist:"",extraAttacks:0,twoWeapon:"off"};
data.biography='Aldric guarda as passagens do norte.\n\nPersonagem demonstrativo para avaliar a organização da ficha. Sem conteúdo oficial.';
data.skills=[{id:'s1',name:'Perícia demonstrativa',ability:'dex',trained:false,ranks:3,base:1,notes:'Cadastro manual — demo'}];
data.skills.push({id:'s2',name:'Perícia sem graduações (demo)',ability:'str',ranks:null,base:0,notes:'Amostra de pendência'},
  {id:'s3',name:'Perícia com ajuste legado (demo)',ability:'str',ranks:2,base:null,notes:'Null anterior preservado'});
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#49473e"/><stop offset="1" stop-color="#171614"/></linearGradient></defs><rect width="160" height="160" fill="url(#g)"/><circle cx="125" cy="28" r="35" fill="#d5b681" opacity=".08"/><path d="M0 120 35 65 65 95 115 40 160 85V160H0" fill="#161817"/><path d="m80 24 35 15-6 63-29 28-29-28-6-63z" fill="#29231c" stroke="#716047" stroke-width="2"/><path d="m80 31 28 12-5 55-23 24-23-24-5-55z" fill="none" stroke="#716047"/><path d="M78 48h4v36h14v5H64v-5h14zm-3 44h10l-5 16z" fill="#d5b681"/><text x="80" y="148" text-anchor="middle" font-family="Georgia" font-size="10" letter-spacing="3" fill="#d5b681">CONCEPT</text></svg>';
const portrait='data:image/svg+xml,'+encodeURIComponent(svg);
const actorSource={name:'Aldric Valen · demo',img:portrait,system:data};
const derived=deriveActor(data);
const actor={type:'character',system:{...data,derived},items:{contents:[{id:'i1',name:'Equipamento de avaliação (demo)',img:portrait,system:{category:'equipment',quantity:2,weapon:{enabled:false,count:0,sides:0,damageType:"",damageCategory:"physical",flat:0,attackAbility:"str",attackBonus:0,critMin:0,critMultiplier:0}}}]},effects:{contents:[]},toObject:()=>structuredClone(actorSource)};
const itemSource={name:'Objeto de avaliação · demo',img:portrait,system:{category:'equipment',quantity:2,weapon:{enabled:false,count:0,sides:0,damageType:"",damageCategory:"physical",flat:0,attackAbility:"str",attackBonus:0,critMin:0,critMultiplier:0},tags:'demo',description:'Objeto de demonstração para leitura e edição da ficha.\n\nDescrição em texto simples, sem automação.',notes:'As informações são demonstrativas.'}};
const item={toObject:()=>structuredClone(itemSource)};
const hbs=createRequire(resolve(app,'package.json'))('handlebars').create();hbs.registerHelper('localize',loc);
const version=JSON.parse(readFileSync("package.json")).version;
const css=readFileSync('styles/dnd-concept.css','utf8');
const stateScript=readFileSync('.local-tests/compiled/applications/sheet-state.js','utf8').replaceAll('export ','');
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c');
for(const width of [600,940,1200])for(const kind of ['actor','item']) {
  if(kind==='item'&&width!==600)continue;
  const sheet=kind==='actor'?new ConceptActorSheet(actor):new ConceptItemSheet(item);
  const ctx=await sheet._prepareContext({});
  const html=hbs.compile(readFileSync('templates/ui/'+kind+'.hbs','utf8'))(ctx);
  const aw=pathToFileURL(resolve(app,'public/fonts/fontawesome/css/all.min.css')).href;
  const testScript=readFileSync('tests/helpers/sheet-browser.js','utf8');
  const script=`const translations=${json(lang)}; const kind=${json(kind)}; const original=${json(kind==='actor'?actorSource:itemSource)}; const derived=${json(derived)}; const contents=${json(actor.items.contents)};`+testScript;
  writeFileSync('.local/f1r-'+kind+'-'+width+'.html',`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Prévia F1-R — demo</title><link rel="stylesheet" href="${aw}"><style>body{margin:0;background:#101010}*{box-sizing:border-box}form.dnd-concept{width:${width}px;height:850px;margin:12px}.window-content{height:calc(100% - 28px)}.window-header{height:28px;background:#252525;color:#ddd;display:flex;align-items:center;justify-content:space-between;font:12px sans-serif;padding:4px 10px}.header-control{font-weight:900;color:#ddd;background:none;border:0}.fixture-dialog{max-width:440px;background:#29231c;color:#e9ddc6;border:1px solid #716047;padding:20px;font:14px Segoe UI,sans-serif}.fixture-dialog button{margin:4px;padding:8px;background:#171614;color:#d5b681;border:1px solid #716047}.fixture-dialog h2{font:22px Georgia,serif}.fixture-dialog::backdrop{background:#0009}#preview-result{font:11px monospace;color:#ddd;max-width:${width}px;white-space:pre-wrap}</style><style>${css}</style><form class="dnd-concept concept-${kind}"><div class="window-header"><span>Prévia estática · F1-R-FIX · ${version}</span><div><button type="button" class="header-control fa-solid fa-ellipsis-vertical" aria-label="Controles"></button> <button type="button" class="header-control fa-solid fa-xmark" aria-label="Fechar"></button></div></div><div class="window-content">${html}</div></form><pre id="preview-result"></pre><script>${stateScript}</script><script type="module">${script}</script></html>`);
}
