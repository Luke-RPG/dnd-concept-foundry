import assert from 'node:assert/strict';import {test} from 'node:test';
import {ConceptCore} from '../.local-tests/compiled/concept-core.js';import {renderInspector} from '../.local-tests/compiled/applications/inspector-view.js';
class Element{constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this._text='';}set textContent(v){this._text=v;}get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}set innerHTML(_value){throw Error('HTML arbitrário proibido');}append(...children){this.children.push(...children);}setAttribute(k,v){this.attrs[k]=v;}replaceChildren(...children){this.children=children;}addEventListener(){}querySelector(){return null;}querySelectorAll(){return [];}}
globalThis.document={createElement:tag=>new Element(tag)};
const demo=ConceptCore.createCoreDemo();const q={subjectId:'demo.actor',selector:'ability.str.score',phase:'stat',snapshotRevision:'demo.rev',resultId:'demo.result',label:'Força demo',unit:'score'};
const explanation=ConceptCore.explainCalculation(q,demo.derived.abilities.str).explanation;
const policy={subjectId:'demo.actor',snapshotRevision:'demo.rev',classifications:explanation.requiredClassifications.map(id=>({id,visibility:'public'}))};
const grant={userId:'demo.user',subjectId:'demo.actor',snapshotRevision:'demo.rev',permissionRevision:'permission',role:'owner',canRead:true};
test('I04-22 nome malicioso vira texto, sem innerHTML',()=>{const x=structuredClone(explanation);x.query.label='<img src=x onerror=alert(1)>';const p=ConceptCore.projectExplanation(x,policy,grant);assert.equal(p.status,'allowed');const root=renderInspector(p.view,k=>k);assert(root.textContent.includes('<img src=x onerror=alert(1)>'));function visit(node){assert.notEqual(node.tagName,'img');node.children.forEach(visit);}visit(root);});
test('I04-24 renderizar explicação não muda entrada, debita ou rerrola',()=>{const view=ConceptCore.projectExplanation(explanation,policy,grant).view,before=structuredClone(view);const a=renderInspector(view,k=>k);assert(a.textContent.includes('20'));renderInspector(view,k=>k);assert.deepEqual(view,before);assert.equal(demo.data.hp.current,17);assert.equal(demo.data.stamina.current,8);assert.equal(demo.contextualCheck.spec.base,7);});
test('ApplicationV2 usa projeção atual e revoga entre preparo/render; close remove hooks',async()=>{
 const hooks=new Map();let next=0;globalThis.Hooks={on:(event,fn)=>{const id=++next;hooks.set(id,{event,fn});return id;},off:(_event,id)=>hooks.delete(id)};
 globalThis.game={i18n:{localize:k=>k},user:{id:'demo.user',isGM:false}};
 class App{element=new Element('app');async _onRender(){}async close(){return this;}}
 globalThis.foundry={applications:{api:{ApplicationV2:App}}};
 const {CalculationInspector}=await import('../.local-tests/compiled/applications/calculation-inspector.js');
 const g={...grant};const app=new CalculationInspector({subjectId:'demo.actor',authorize:()=>g,load:async()=>({explanation,policy})},'ability.str.score');
 await app._prepareContext({});assert((await app._renderHTML({},{})).textContent.includes('20'));
 g.role='observer';g.permissionRevision='changed';assert(!(await app._renderHTML({},{})).textContent.includes('20'));await app.close();assert.equal(hooks.size,0);
});
test('API de build expõe motor puro e mantém porta real bloqueada',()=>{assert(Object.isFrozen(ConceptCore));assert.equal(ConceptCore.executeRealCoreOperation({}).status,'blocked');assert.equal(demo.derived.abilities.str.score,20);assert.equal(demo.derived.fortitude.value,8);assert.equal(demo.derived.staminaMax.value,21);});
