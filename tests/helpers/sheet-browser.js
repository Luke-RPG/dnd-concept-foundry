// Fixture gerada por scripts/preview-sheets.mjs; dados e base de ApplicationV2 simulados.
// Exercita as aplicações Concept com DOM/CSS reais, sem acesso a mundo ou sessão Foundry.
const loc = key=>key.split('.').reduce((o,k)=>o?.[k],translations)??key;
globalThis.game={items:[],i18n:{localize:loc,format:loc}};
const notices=[];
globalThis.ui={notifications:{error:message=>notices.push(message),warn:message=>notices.push(message)}};
globalThis.CONST={DOCUMENT_OWNERSHIP_LEVELS:{OBSERVER:2}};
let submissions=0;
class Base {
  constructor(document){this.actor=this.item=document;this.isEditable=true;this.element=documentRoot;}
  async _onRender(){}
  async _prepareContext(){return {tabs:{}};}
  async render(){}
  async submit(){submissions++;}
  changeTab(tab){for(const button of this.element.querySelectorAll('[role="tab"]'))button.classList.toggle('active',button.dataset.tab===tab);for(const panel of this.element.querySelectorAll('[role="tabpanel"]'))panel.classList.toggle('active',panel.dataset.tab===tab);}
}
const documentRoot=document.querySelector('form');
globalThis.foundry={applications:{ux:{TextEditor:{implementation:{enrichHTML:async h=>h}}},api:{HandlebarsApplicationMixin:b=>b},sheets:{ActorSheetV2:Base,ItemSheetV2:Base}}};
let closeConfig;
foundry.applications.api.DialogV2={wait:options=>{
  closeConfig=options;
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');dialog.className='fixture-dialog';
    const title=document.createElement('h2');title.textContent=options.window.title;dialog.append(title);
    const help=document.createElement('p');help.textContent=options.content;dialog.append(help);
    for(const button of options.buttons){const control=document.createElement('button');control.type='button';control.textContent=button.label;control.dataset.choice=button.action;control.onclick=()=>{dialog.close();dialog.remove();resolve(button.action);};dialog.append(control);}
    dialog.addEventListener('cancel',event=>{event.preventDefault();dialog.close();dialog.remove();resolve(null);});
    document.body.append(dialog);dialog.showModal();dialog.querySelector('[data-choice="continue"]').focus();
  });
}};
globalThis.showClosePreview=()=>foundry.applications.api.DialogV2.wait(closeConfig);
const results=[];
const check=(name,condition)=>{results.push({name,pass:!!condition});if(!condition)throw new Error(name);};
try{
  await document.fonts.ready;
  const {ConceptActorSheet}=await import('../.local-tests/compiled/applications/actor-sheet.js');
  const {ConceptItemSheet}=await import('../.local-tests/compiled/applications/item-sheet.js');
  const actor={type:'character',system:{...original.system,derived},items:{contents},effects:{contents:[]},toObject:()=>structuredClone(original)};
  const item={toObject:()=>structuredClone(original)};
  const sheet=kind==='actor'?new ConceptActorSheet(actor):new ConceptItemSheet(item);
  await sheet._prepareContext({});
  documentRoot.addEventListener('click',event=>{const target=event.target.closest('[data-action]');if(!target)return;if(target.dataset.action==='tab'){sheet.changeTab(target.dataset.tab,'primary');return;}sheet._onClickAction(event,target);});
  documentRoot.addEventListener('submit',event=>{event.preventDefault();});
  await sheet._onRender({},{});
  const shell=documentRoot.querySelector('.concept-shell');
  const toggle=documentRoot.querySelector('[data-action="toggleEdit"]');
  check('Jogo inicial',shell.dataset.mode==='play');
  toggle.click();await Promise.resolve();
  check('Modo edição',shell.dataset.mode==='edit');
  const input=documentRoot.querySelector('[name="name"]');input.value='Nome editado demo';input.dispatchEvent(new Event('input',{bubbles:true}));
  toggle.click();await Promise.resolve();toggle.click();await Promise.resolve();
  check('Alternar preserva rascunho sem submit',input.value==='Nome editado demo'&&submissions===0);
  const dirtyFooter=documentRoot.querySelector('.concept-footer');
  check('Indicador pendente',documentRoot.querySelector('[data-save-status]').textContent.includes('não salvas')&&dirtyFooter.scrollWidth<=dirtyFooter.clientWidth+2);
  input.value=original.name;input.dispatchEvent(new Event('input',{bubbles:true}));
  if(kind==='actor'){
    const hp=documentRoot.querySelector('[name="system.hp.current"]');hp.value='-9';hp.dispatchEvent(new Event('input',{bubbles:true}));
    toggle.click();await Promise.resolve();
    check('PV negativo válido',hp.value==='-9'&&hp.validity.valid);
    check('Barra não limita PV negativo',documentRoot.querySelector('.concept-hp .concept-meter span').style.width==='0%');
    hp.value=String(original.system.hp.current);hp.dispatchEvent(new Event('input',{bubbles:true}));
    for(const tab of documentRoot.querySelectorAll('[role="tab"]')){tab.click();check('Aba '+tab.dataset.tab,tab.getAttribute('aria-selected')==='true'&&documentRoot.querySelector('.concept-sidebar').getBoundingClientRect().height>0);}
    const tabs=[...documentRoot.querySelectorAll('[role="tab"]')];tabs[0].focus();tabs[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));
    check('Teclado vertical',document.activeElement===tabs[1]&&tabs[1].getAttribute('aria-selected')==='true');
    tabs[1].dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true,cancelable:true}));check('End',document.activeElement===tabs.at(-1));
    tabs[0].click();
    const skillText=documentRoot.querySelector('section[data-tab="skills"] .concept-skill-table').textContent;
    check('Lista mostra bônus preparado +6',skillText.includes('+6'));
    check('Graduação em branco vale 0 (Inepto), sem pendência de graduações',!skillText.includes('Informe as graduações'));
    check('Null antigo mantém motivo específico',skillText.includes('Informe os ajustes manuais'));
  }else {toggle.click();await Promise.resolve();}
  const overflow=[...documentRoot.querySelectorAll('.concept-header,.concept-workspace,.concept-main,.concept-sidebar,.concept-content,.concept-item-body,.concept-footer')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className);
  check('Sem overflow horizontal',overflow.length===0);
  const native=documentRoot.querySelector('.header-control');check('Fonte nativa preservada',getComputedStyle(native).fontFamily.includes('Awesome'));
  sheet.isEditable=false;await sheet._onRender({},{});
  check('Observer navega sem editar',documentRoot.querySelector('[name="name"]').disabled&&(!documentRoot.querySelector('[role="tab"]')||!documentRoot.querySelector('[role="tab"]').disabled));
  sheet.isEditable=true;documentRoot.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=false);await sheet._onRender({},{});
  const {SheetState,confirmSheetClose}=await import('../.local-tests/compiled/applications/sheet-state.js');
  const sample=()=>{const el=document.createElement('div');el.hidden=true;el.innerHTML='<div class="concept-shell"><input name="name" value="demo"><input name="img" value="old.svg"><img data-portrait src="old.svg"><span data-save-status></span><small data-portrait-state></small></div>';document.body.append(el);return el;};
  let probe=sample();const draft=new SheetState();draft.sync({name:'demo',img:'old.svg'},true);draft.bind(probe,true);
  let picture=probe.querySelector('[name="img"]');picture.value='draft.svg';picture.dispatchEvent(new Event('input',{bubbles:true}));probe.remove();probe=sample();draft.sync({name:'demo',img:'old.svg'},true);draft.bind(probe,true);
  check('Retrato reaplicado ao caminho e prévia',probe.querySelector('[name="img"]').value==='draft.svg'&&probe.querySelector('img').getAttribute('src')==='draft.svg');
  draft.sync({name:'Atual',img:'current.svg'},false);probe.remove();probe=sample();probe.querySelector('[name="img"]').value='current.svg';draft.bind(probe,false);
  check('Revogação limpa rascunho e retrato',!draft.dirty&&probe.querySelector('[name="img"]').value==='current.svg'&&probe.querySelector('img').getAttribute('src')==='current.svg');
  draft.bind(probe,true);check('Retorno da permissão não restaura seleção antiga',!draft.dirty&&probe.querySelector('[name="img"]').value==='current.svg');probe.remove();
  for(const decision of ['continue','cancel','failure','save','discard']){
    probe=sample();const state=new SheetState();state.bind(probe,true);const name=probe.querySelector('[name="name"]');name.value='pendente';name.dispatchEvent(new Event('input',{bubbles:true}));let saves=0;
    const closing=confirmSheetClose(state,()=>true,async()=>{saves++;if(decision==='failure')throw new Error('Falha simulada');state.clear();},async()=>{});
    const dialog=document.querySelector('dialog');check('Confirmação '+decision,dialog.querySelectorAll('button').length===3&&document.activeElement.dataset.choice==='continue');
    if(decision==='cancel')dialog.dispatchEvent(new Event('cancel',{cancelable:true}));else dialog.querySelector('[data-choice="'+(decision==='failure'?'save':decision)+'"]').click();
    const accepted=await closing;
    check('Resultado de fechamento '+decision,decision==='save'?accepted&&!state.dirty&&saves===1:decision==='discard'?accepted&&!state.dirty&&saves===0:!accepted&&state.dirty&&(decision==='failure'?saves===1:saves===0));
    probe.remove();
  }
  document.activeElement?.blur();
}catch(error){results.push({error:error.stack});}
document.getElementById('preview-result').textContent=JSON.stringify(results);
document.documentElement.dataset.tests=results.every(row=>row.pass)?'passed':'failed';
