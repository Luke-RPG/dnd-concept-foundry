import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { SheetState, resourceMeter, choosePortrait } from '../.local-tests/compiled/applications/sheet-state.js';
import { demoData } from './fixtures/actor.mjs';
import { deriveActor } from '../.local-tests/compiled/engine/stats.js';

globalThis.game = { items: [], i18n: { localize: key => key, format: key => key } };

// DOM mínimo para testar estado efêmero; a prévia em navegador cobre CSS/DOM real.
function surface(values = { name: 'demo', 'system.hp.current': '-2' }) {
  const controls = Object.entries(values).map(([name, value]) => ({ name, value }));
  const events = {};
  const toggle = { textContent: '', attributes: {}, setAttribute(key, value) { this.attributes[key] = value; } };
  const status = { textContent: '' };
  const shell = {
    dataset: {}, querySelectorAll: selector => selector === '[name]' ? controls : [],
    querySelector: selector => selector.includes('toggleEdit') ? toggle : selector === '[data-save-status]' ? status : null,
    addEventListener: (name, fn) => { events[name] = fn; }
  };
  return { element: { querySelector: () => shell }, shell, controls, toggle, status,
    input(name, value) { const target = controls.find(control => control.name === name); target.value = value; events.input({ target }); } };
}

test('modo de jogo inicial e alternância local preservam rascunhos e recursos negativos', () => {
  const state = new SheetState(); const ui = surface(); state.bind(ui.element, true);
  assert.equal(ui.shell.dataset.mode, 'play');
  ui.input('system.hp.current', '-9');
  state.toggle(ui.element, true); state.toggle(ui.element, true);
  assert.equal(ui.controls[1].value, '-9'); assert.equal(state.dirty, true);
  assert.match(ui.status.textContent, /UnsavedChanges/);
  assert.equal(ui.toggle.attributes['aria-pressed'], 'false');
});

test('rerender conserva entradas pendentes e limpar rascunho só após salvamento', () => {
  const state = new SheetState(); const first = surface(); state.bind(first.element, true);
  first.input('name', 'Nome editado');
  const next = surface(); state.bind(next.element, true);
  assert.equal(next.controls[0].value, 'Nome editado');
  next.input('name', 'demo'); assert.equal(state.dirty, false);
  next.input('name', 'Outra entrada'); state.clear();
  assert.equal(state.dirty, false);
});

test('Observer não entra em edição nem registra mutações', () => {
  const state = new SheetState(); const ui = surface(); state.bind(ui.element, false);
  state.toggle(ui.element, false); ui.input('name', 'tentativa');
  assert.equal(ui.shell.dataset.mode, 'play'); assert.equal(state.dirty, false);
});

test('barras visuais não limitam os valores reais nem inventam máximos', () => {
  for (const [current, maximum, percent, known] of [[-8,40,0,true],[80,40,100,true],[20,40,50,true],[2,0,0,false],[2,-5,0,false],[null,40,0,false],[2,null,0,false]]) {
    assert.deepEqual(resourceMeter(current,maximum), { percent, known });
  }
});

test('seletor nativo seleciona rascunho e revalida permissão no retorno', async () => {
  let configuration, events = 0, permission = true;
  globalThis.foundry = { applications: { apps: { FilePicker: { implementation: class {
    constructor(options) { configuration = options; } async browse() {}
  } } } } };
  const input = { value: 'old.svg', isConnected: true, dispatchEvent() { events++; } };
  const portrait = { src: 'old.svg' }; const document = { isOwner: true, toObject:()=>({img:'old.svg'}) };
  const element = { querySelector: () => input, querySelectorAll: () => [portrait] };
  await choosePortrait(element, document, () => permission);
  assert.equal(configuration.type, 'image'); assert.equal(configuration.document, document);
  configuration.callback('new.svg'); assert.equal(input.value,'new.svg'); assert.equal(portrait.src,'new.svg'); assert.equal(events,1);
  permission = false; configuration.callback('blocked.svg'); assert.equal(input.value,'new.svg');
  permission = true; input.isConnected = false; configuration.callback('stale.svg'); assert.equal(input.value,'new.svg');
});

test('CSS de botões/fonte não alcança os controles nativos da janela', () => {
  const css = readFileSync('styles/dnd-concept.css','utf8');
  assert(!css.includes('.dnd-concept button {'));
  assert(!css.includes('.header-control'));
  assert(css.includes('.dnd-concept .concept-shell button {'));
});

test('fichas reais preparam templates completos, preservam contratos e bloqueiam conflitos', async t => {
  const config = '.local/test-environment.json';
  const app = process.env.FOUNDRY_APP_PATH ?? (existsSync(config) ? JSON.parse(readFileSync(config)).foundryApp : null);
  if (!app) { t.skip('Configure FOUNDRY_APP_PATH para conferir Handlebars e helpers reais V14.371.'); return; }
  const utils = await import(pathToFileURL(resolve(app,'common/utils/helpers.mjs')).href);
  const lang = JSON.parse(readFileSync('lang/pt-BR.json','utf8'));
  const localize = key => { const value = utils.getProperty(lang,key); assert.equal(typeof value,'string',key); return value; };
  globalThis.game = { items: [], i18n: { localize, format: key => key } };
  globalThis.CONST = { DOCUMENT_OWNERSHIP_LEVELS: { OBSERVER: 2 } };
  let writes = 0;
  class Base {
    constructor(document) { this.actor = this.item = document; this.isEditable = true; }
    async _prepareContext() { return { rootId: 'test-sheet', editable: this.isEditable,
      tabs: Object.fromEntries((this.constructor.TABS?.primary.tabs ?? []).map(tab=>[tab.id,{...tab,active:tab.id==='general',cssClass:tab.id==='general'?'active':''}])) }; }
    async _processSubmitData(_event,_form,data) { writes++; return data; }
    async render() {}
    async _onRender() {}
  }
  globalThis.foundry = { utils, applications: { ux: { TextEditor: { implementation: { enrichHTML: async html => html } } }, api: { HandlebarsApplicationMixin: base=>base }, sheets: { ActorSheetV2: Base, ItemSheetV2: Base } } };
  const { ConceptActorSheet } = await import('../.local-tests/compiled/applications/actor-sheet.js');
  const { ConceptItemSheet } = await import('../.local-tests/compiled/applications/item-sheet.js');
  const data = demoData(); data.skills = [{id:'s1',name:'Perícia demo',ability:'dex',ranks:3,base:1,notes:'manual'}];
  data.resources = [{id:'r1',name:'Recurso demo',current:-3,max:8}];
  data.hpGrants = [{id:'g1',source:'demo',origin:'special',level:2,count:1,faces:8,results:[5],policy:'explicit'}];
  const source = {name:'demo',img:'demo.svg',system:data};
  const document = { type:'creature', system:{ ...data, derived:deriveActor(data) }, items:{contents:[]}, effects:{contents:[]}, toObject:()=>structuredClone(source) };
  const sheet = new ConceptActorSheet(document);
  const context = await sheet._prepareContext({});
  assert.equal(context.creature,true); assert.equal(context.saves.length,3); assert.equal(context.defenses.length,2);
  assert.equal(context.abilities[0].modifier,'+3'); assert.equal(context.hpMeter.percent,0);
  const hbs = createRequire(resolve(app,'package.json'))('handlebars').create(); hbs.registerHelper('localize',localize);
  const html = hbs.compile(readFileSync('templates/ui/actor.hbs','utf8'))(context);
  const names = [...html.matchAll(/ name="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(new Set(names).size,names.length,'Cada campo deve aparecer uma única vez.');
  for (const name of ['name','img','system.hp.current','system.stamina.current','system.resources.0.current','system.resources.0.max','system.hpGrants.0.resultsText','system.skills.0.base','system.biography','system.bbaMode']) assert(names.includes(name),name);
  assert(!html.includes('name="system.derived')); assert.equal([...html.matchAll(/role="tab"/g)].length,8);
  assert(html.includes('data-action="rollInitiative"')); assert(html.includes('aria-orientation="vertical"'));
  assert(html.includes('value="-3"'));
  const before = JSON.stringify(source);
  const ui = surface();
  sheet.element = { querySelector: selector=>selector==='.concept-shell'?ui.shell:null, querySelectorAll:()=>[] };
  await sheet._onRender({},{});
  ui.input('name','rascunho');
  sheet._onClickAction({preventDefault(){},detail:1},{dataset:{action:'toggleEdit'}});
  assert.equal(ui.shell.dataset.mode,'edit'); assert.equal(writes,0); assert.equal(JSON.stringify(source),before);
  source.name = 'edição concorrente';
  const pendingContext = await sheet._prepareContext({});
  assert.equal(pendingContext.actor.name,'edição concorrente');
  assert.equal(pendingContext.formActor.name,'demo','Base do rascunho conserva a origem do conflito.');
  await assert.rejects(sheet._processSubmitData({},null,{name:'rascunho'}),/mesmos campos/);
  assert.equal(writes,0);
  source.system.resources[0].id = 'linha-concorrente';
  const formData = sheet._processFormData(null,{querySelectorAll:()=>[]},{object:{'system.resources.0.current':-4}});
  assert.equal(formData.system.resources[0].id,'r1','Reconstrução deve usar o ID da linha exibida.');
  await assert.rejects(sheet._processSubmitData({},null,formData),/mesmos campos/);
  source.system.resources[0].id = 'r1';
  sheet.isEditable = false;
  await assert.rejects(sheet._processSubmitData({},null,{name:'rascunho'}),/permissão/);
  sheet.isEditable = true; source.name = 'demo';
  const saving = sheet._processSubmitData({},null,{name:'rascunho'});
  await assert.rejects(sheet._processSubmitData({},null,{name:'rascunho'}),/Aguarde o salvamento/);
  await saving; assert.equal(writes,1);
  const item = new ConceptItemSheet({toObject:()=>({name:'Item demo',img:'demo.svg',system:{category:'equipment',quantity:2,tags:'demo',description:'Texto',notes:'Observação',weapon: { enabled: false, count: 0, sides: 0, damageType: '', damageCategory: 'physical', flat: 0, attackAbility: 'str', attackBonus: 0, critMin: 0, critMultiplier: 0 }}})});
  const itemContext = await item._prepareContext({});
  const itemHtml = hbs.compile(readFileSync('templates/ui/item.hbs','utf8'))(itemContext);
  assert(itemHtml.includes('name="system.description"')); assert(itemHtml.includes('Texto')); assert(itemHtml.includes('data-action="toggleEdit"'));
});
