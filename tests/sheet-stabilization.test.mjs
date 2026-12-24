import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { sheetFixture } from './helpers/sheet-fixture.mjs';
import { demoData } from './fixtures/actor.mjs';
import { deriveActor } from '../.local-tests/compiled/engine/stats.js';
import { skillCalculation,makeCheck } from '../.local-tests/compiled/engine/checks.js';

if (!process.env.FOUNDRY_APP_PATH && !existsSync('.local/test-environment.json')) {
  test('regressões de fichas com helpers V14.371', {skip:'Configure FOUNDRY_APP_PATH ou .local/test-environment.json.'},()=>{});
} else {
const harness=await sheetFixture();
const field=(sheet,name)=>sheet.controls.find(control=>control.name===name);
for(const kind of ['actor','item']){
  test(`AUD-01/02 ${kind}: leitura atual, base original, rascunho e derivados separados`,async()=>{
    const pair=harness.document(kind);const sheet=pair.newSheet(['name','img']);await sheet.render();field(sheet,'name').edit('Meu rascunho');
    pair.external({name:'Nome externo',...(kind==='actor'?{'system.abilities.str.base':20}:{'system.description':'Descrição externa'})});await sheet.render();
    assert.equal(field(sheet,'name').value,'Meu rascunho');assert.equal(sheet.context[kind].name,'Nome externo');
    assert.equal((sheet.context.formActor??sheet.context.formItem).name,'demo');
    if(kind==='actor'){assert.equal(sheet.context.saved.abilities.str.base,20);assert.equal(sheet.context.abilities[0].savedBase,20);assert.equal(sheet.context.abilities[0].effective,'20');}
    else assert.equal(sheet.context.saved.description,'Descrição externa');
    assert.match(sheet.shell.status.textContent,/externos atualizados/);
    await assert.rejects(sheet.submit(),/mesmos campos/);assert.equal(field(sheet,'name').value,'Meu rascunho');assert.equal(pair.state.writes.length,0);
  });
  test(`AUD-01 ${kind}: continuar, cancelar, descartar e reabrir`,async()=>{
    const pair=harness.document(kind);const sheet=pair.newSheet(['name','img']);await sheet.render();field(sheet,'name').edit('pendente');
    for(const choice of ['continue',null]){harness.log.choice=choice;await sheet.close();assert.equal(sheet.closed,false);assert.equal(field(sheet,'name').value,'pendente');}
    harness.log.choice='discard';await sheet.close();assert.equal(sheet.closed,true);assert.equal(pair.state.writes.length,0);
    await sheet.render();assert.equal(field(sheet,'name').value,'demo');assert.equal(sheet.shell.dataset.mode,'play');assert.match(sheet.shell.status.textContent,/Sem alterações/);
  });
  test(`AUD-01 ${kind}: salvar e fechar só após sucesso; falha mantém janela e rascunho`,async()=>{
    const pair=harness.document(kind);const sheet=pair.newSheet(['name','img']);await sheet.render();field(sheet,'name').edit('Nome salvo');harness.log.choice='save';
    pair.state.beforeUpdate=()=>{throw new Error('Falha simulada de validação');};await sheet.close();assert.equal(sheet.closed,false);assert.equal(field(sheet,'name').value,'Nome salvo');
    pair.state.beforeUpdate=null;await sheet.close();assert.equal(sheet.closed,true);assert.equal(pair.state.source.name,'Nome salvo');assert.equal(pair.state.writes.length,1);
  });
  test(`AUD-02 ${kind}: revogar descarta rascunho e não reaplica ao recuperar edição`,async()=>{
    const pair=harness.document(kind);const sheet=pair.newSheet(['name','img']);await sheet.render();field(sheet,'name').edit('Antigo');field(sheet,'img').edit('draft.svg');
    pair.state.owner=false;pair.external({name:'Atual',img:'current.svg'});await sheet.render();
    assert.equal(field(sheet,'name').value,'Atual');assert.equal(field(sheet,'name').disabled,true);assert.equal(sheet.portrait.src,'current.svg');assert.equal(sheet.shell.dataset.mode,'play');
    await assert.rejects(sheet.submit(),/permissão/);pair.state.owner=true;await sheet.render();assert.equal(field(sheet,'name').value,'Atual');assert.equal(field(sheet,'img').value,'current.svg');assert.match(sheet.shell.status.textContent,/Sem alterações/);
  });
  test(`AUD-02 ${kind}: resposta antiga de fechamento não age após revogar e recuperar`,async()=>{
    const pair=harness.document(kind);const sheet=pair.newSheet(['name','img']);await sheet.render();field(sheet,'name').edit('pendente');harness.log.choice='save';
    harness.log.onDialog=async()=>{pair.state.owner=false;await sheet.render();pair.state.owner=true;await sheet.render();};
    try{await sheet.close();assert.equal(sheet.closed,false);assert.equal(pair.state.writes.length,0);assert.equal(field(sheet,'name').value,'demo');}finally{harness.log.onDialog=null;}
  });
  test(`AUD-02 ${kind}: permissão durante salvamento é revalidada`,async()=>{
    const pair=harness.document(kind);const sheet=pair.newSheet(['name','img']);await sheet.render();field(sheet,'name').edit('pendente');
    pair.state.beforeUpdate=async()=>{pair.state.owner=false;await sheet.render();};await assert.rejects(sheet.submit(),/permissão|ErrorPermission/);
    assert.equal(pair.state.writes.length,0);assert.equal(field(sheet,'name').value,'demo');assert.equal(field(sheet,'name').disabled,true);
  });
  test(`AUD-04 ${kind}: selecionar/cancelar, rerender, descartar e persistir retrato`,async()=>{
    const pair=harness.document(kind);const sheet=pair.newSheet(['name','img']);await sheet.render();await harness.action(sheet,'choosePortrait');
    // Cancelar é não invocar callback: nenhum valor muda.
    assert.equal(field(sheet,'img').value,'old.svg');assert.equal(pair.state.writes.length,0);
    harness.log.picker.callback('draft.svg');await sheet.render();assert.equal(field(sheet,'img').value,'draft.svg');assert.equal(sheet.portrait.src,'draft.svg');assert.equal(pair.state.source.img,'old.svg');
    harness.log.choice='discard';await harness.action(sheet,'discardChanges');assert.equal(field(sheet,'img').value,'old.svg');assert.equal(sheet.portrait.src,'old.svg');
    await harness.action(sheet,'choosePortrait');harness.log.picker.callback('saved.svg');await sheet.submit();await sheet.render();assert.equal(pair.state.source.img,'saved.svg');assert.equal(sheet.portrait.src,'saved.svg');
  });
  test(`AUD-04 ${kind}: seletor rejeita imagem externa concorrente e permissão antiga`,async()=>{
    const pair=harness.document(kind);const sheet=pair.newSheet(['name','img']);await sheet.render();await harness.action(sheet,'choosePortrait');const first=harness.log.picker;
    pair.external({img:'external.svg'});await sheet.render();first.callback('blocked.svg');assert.equal(field(sheet,'img').value,'external.svg');
    await harness.action(sheet,'choosePortrait');const second=harness.log.picker;pair.state.owner=false;await sheet.render();pair.state.owner=true;await sheet.render();second.callback('stale.svg');assert.equal(field(sheet,'img').value,'external.svg');
    // Nova seleção depois de um rerender sem mudança de imagem continua válida.
    await harness.action(sheet,'choosePortrait');const third=harness.log.picker;await sheet.render();third.callback('fresh.svg');assert.equal(field(sheet,'img').value,'fresh.svg');
  });
}

test('AUD-03: nova perícia começa com ajuste 0 e graduação 0; não migra null antigo',async()=>{
  const data=demoData();data.skills=[{id:'old',name:'Antiga',ability:'str',ranks:2,base:null,notes:''}];const pair=harness.document('actor',data);const sheet=pair.newSheet(['name','img']);await sheet.render();
  await harness.action(sheet,'addSkill');const created=pair.state.source.system.skills.at(-1);assert.equal(created.base,0);assert.equal(created.ranks,0);assert.equal(pair.state.source.system.skills[0].base,null);
  await sheet.render();assert.match(sheet.context.preparedSkills[0].pendingReasons.join(' '),/ajustes manuais/);assert.equal(sheet.context.preparedSkills[1].pendingReasons.length,0);
});
test('AUD-03: totais +5/+6, situacional +8 e pendências reaproveitam o motor',()=>{
  const data=demoData();data.skills=[{id:'s1',name:'demo',ability:'str',ranks:2,base:0,notes:''}];
  const skill=data.skills[0];assert.equal(skillCalculation(skill,deriveActor(data).abilities.str).value,5);
  Object.assign(skill,{ability:'dex',ranks:3,base:1});assert.equal(skillCalculation(skill,deriveActor(data).abilities.dex).value,6);
  const spec=makeCheck(data,{kind:'skill',skillId:'s1'},{mode:'normal',dc:null,situational:2});assert.equal(spec.base+spec.situational,8);
  skill.ranks=null;assert.deepEqual(skillCalculation(skill,deriveActor(data).abilities.dex).pending,[],'graduação em branco vale 0 (Inepto), não pendência — Lucas, 19/12/2026');skill.ranks=3;skill.base=null;
  assert.deepEqual(skillCalculation(skill,deriveActor(data).abilities.dex).pending,['adjustments']);
});
test('AUD-03: base física e tamanho ausentes aparecem como causas específicas',async()=>{
  const data=demoData();data.abilities.str.base=null;data.identity.size='';data.skills=[{id:'s1',name:'demo',ability:'str',ranks:2,base:0,notes:''}];
  const pair=harness.document('actor',data);const sheet=pair.newSheet(['name','img']);await sheet.render();
  assert.match(sheet.context.preparedSkills[0].pendingReasons.join(' '),/Força/);assert.match(sheet.context.preparedSkills[0].pendingReasons.join(' '),/tamanho/);
});
test('AUD-05: duas sessões em campos diferentes mantêm ambas as alterações',async()=>{
  const pair=harness.document();const a=pair.newSheet();const b=pair.newSheet();await a.render();await b.render();field(a,'name').edit('Sessão A');field(b,'system.identity.race').edit('Sessão B');
  await a.submit();await b.render();assert.equal(field(b,'name').value,'Sessão A');await b.submit();assert.equal(pair.state.source.name,'Sessão A');assert.equal(pair.state.source.system.identity.race,'Sessão B');
});
test('AUD-05: mesmo campo conflita sem sobrescrever; descarte permite recuperação',async()=>{
  const pair=harness.document();const a=pair.newSheet();const b=pair.newSheet();await a.render();await b.render();field(a,'name').edit('A');field(b,'name').edit('B');await a.submit();await b.render();
  await assert.rejects(b.submit(),/mesmos campos/);assert.equal(pair.state.source.name,'A');assert.equal(field(b,'name').value,'B');harness.log.choice='discard';await harness.action(b,'discardChanges');
  assert.equal(field(b,'name').value,'A');field(b,'name').edit('Revisado');await b.submit();assert.equal(pair.state.source.name,'Revisado');
});
test('AUD-05: conflito durante confirmação de salvar e fechar mantém a ficha aberta',async()=>{
  const pair=harness.document();const sheet=pair.newSheet(['name','img']);await sheet.render();field(sheet,'name').edit('Local');harness.log.choice='save';
  harness.log.onDialog=async()=>{pair.external({name:'Externo'});await sheet.render();};
  try{await sheet.close();assert.equal(sheet.closed,false);assert.equal(field(sheet,'name').value,'Local');assert.equal(pair.state.source.name,'Externo');assert.equal(pair.state.writes.length,0);}finally{harness.log.onDialog=null;}
});
test('AUD-05: remover linha revalida alvo e conserva outra linha adicionada durante diálogo',async()=>{
  for(const changedTarget of [true,false]){
    const data=demoData();data.resources=[{id:'r1',name:'demo',current:2,max:4}];const pair=harness.document('actor',data);const sheet=pair.newSheet(['name','img']);await sheet.render();harness.log.choice='discard';
    harness.log.onDialog=async()=>{pair.external({'system.resources':changedTarget?[{...data.resources[0],current:3}]:[...data.resources,{id:'new',name:'nova',current:1,max:2}]});await sheet.render();};
    try{await harness.action(sheet,'removeResource',{rowId:'r1'});assert.deepEqual(pair.state.source.system.resources.map(row=>row.id),changedTarget?['r1']:['new']);}finally{harness.log.onDialog=null;}
  }
});
test('AUD-02/05: revogação e retorno durante remoção invalidam confirmação antiga',async()=>{
  const data=demoData();data.resources=[{id:'r1',name:'demo',current:2,max:4}];const pair=harness.document('actor',data);const sheet=pair.newSheet(['name','img']);await sheet.render();harness.log.choice='discard';
  harness.log.onDialog=async()=>{pair.state.owner=false;await sheet.render();pair.state.owner=true;await sheet.render();};
  try{await harness.action(sheet,'removeResource',{rowId:'r1'});assert.equal(pair.state.source.system.resources[0].id,'r1');}finally{harness.log.onDialog=null;}
});
for(const key of ['skills','resources','hpGrants'])test(`AUD-05: adição/remoção concorrente de ${key} preserva IDs e bloqueia array antigo`,async()=>{
  const data=demoData();const row=key==='skills'?{id:'r1',name:'demo',ability:'str',ranks:2,base:0,notes:''}:key==='resources'?{id:'r1',name:'demo',current:2,max:4}:{id:'r1',source:'demo',origin:'special',level:2,count:1,faces:8,results:[5],policy:'explicit'};
  data[key]=[row];const path=`system.${key}.0.${key==='resources'?'current':key==='hpGrants'?'source':'name'}`;
  for(const external of [[{...row,id:'new'},row],[]]){
    const pair=harness.document('actor',structuredClone(data));const sheet=pair.newSheet(['name','img',path]);await sheet.render();field(sheet,path).edit(key==='resources'?'3':'rascunho');pair.external({[`system.${key}`]:external});await sheet.render();
    const form=sheet._processFormData(null,sheet.element,{object:{[path]:key==='resources'?3:'rascunho'}});assert.equal(form.system[key][0].id,'r1');
    await assert.rejects(sheet.submit(),/mesmos campos/);assert.deepEqual(pair.state.source.system[key],external);assert.equal(pair.state.writes.length,0);
  }
});
}
