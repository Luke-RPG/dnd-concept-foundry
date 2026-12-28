import assert from 'node:assert/strict';import {test} from 'node:test';
import {createFoundryCombatPort,ledgerOf} from '../.local-tests/compiled/foundry/combat-port.js';
import {renderAttackCard,esc} from '../.local-tests/compiled/foundry/combat-card.js';
import {rollStrikes,strikeAction,strikeFlagOf,startWeaponAttack,activateCombat,undoDamage,resumeOperation,panelRows} from '../.local-tests/compiled/foundry/combat-runtime.js';
const calc=(value,extra={})=>({value,...extra});
const GM={id:'gm',name:'Mestre',isGM:true,active:true},P1={id:'p1',name:'Ana',isGM:false,active:true},P2={id:'p2',name:'Bia',isGM:false,active:true};
const SWORD={enabled:true,count:1,sides:8,damageType:'slashing',damageCategory:'physical',flat:3,attackAbility:'str',attackBonus:1,critMin:19,critMultiplier:2};
function actor(id,name,o={}){const a={id,name,img:'icons/x.svg',get isOwner(){return globalThis.game.user.isGM||this.owners.has(globalThis.game.user.id);},flags:{},items:{get:k=>a._items[k]},_items:{},system:{identity:{size:'medium',level:[1,5,14,20][o.extra??0]},hp:{current:o.hp??30},
  combat:{dead:false,critImmune:o.critImmune??false,temp:[],rdAmount:0,rdExcept:'',immune:'',vulnerable:'',resist:'',extraAttacks:o.extra??0,twoWeapon:'off',...(o.combat??{})},
  derived:{bba:calc(5),ac:calc(o.ac??15),touchAC:calc(12),fortitude:calc(4),hpMax:calc(30),staminaMax:calc(5),abilities:{str:calc(3),dex:calc(1),con:calc(2,{score:14})}}},
  owners:new Set(o.owners??[]),testUserPermission:(u)=>u.isGM||a.owners.has(u.id),getActiveTokens:()=>[],
  async update(d){this.updates=(this.updates??0)+1;if(this.failNext){this.failNext=false;throw new Error('rede');}
   for(const [k,v] of Object.entries(d)){const p=k.split('.');let t=this;for(const s of p.slice(0,-1)){t=t[s]??=(Object.create(null));}t[p.at(-1)]=v;}}};return a;}
function world(){
  const att=actor('att','Aldo',{owners:['p1'],extra:1}),orc=actor('orc','Orc',{hp:30}),golem=actor('golem','Golem',{hp:60,critImmune:true}),pc2=actor('pc2','Ben',{hp:30,owners:['p1']});
  att._items.w1={id:'w1',name:'Espada',system:{weapon:SWORD}};
  const actors=new Map([['att',att],['orc',orc],['golem',golem],['pc2',pc2]]);
  const tk=(id,name,a,link=true,act=a)=>({id,name,actorLink:link,actorId:a.id,actor:act,parent:{id:'s1'}});
  const tokens={tA:tk('tA','Aldo',att),tO:tk('tO','Orc',orc),tG:tk('tG','Golem',golem),tB:tk('tB','Ben',pc2),tS:tk('tS','Sint',orc,false,actor('orc','Sint'))};
  const notes=[],settings={},journal=[],messages=[],dialogs=[];let dice=[],n=0,activeGM=GM;const hooks={};const me={u:GM};
  const newMsg=d=>{const m={id:'m'+(++n),flags:structuredClone(d.flags??{}),content:d.content,whisper:d.whisper,rolls:d.rolls,author:me.u,
    update:async u=>{for(const [k,v] of Object.entries(u)){if(k==='content'){m.content=v;continue;}const p=k.split('.');let t=m;for(const s of p.slice(0,-1))t=t[s]??={};t[p.at(-1)]=structuredClone(v);}}};messages.push(m);return m;};
  globalThis.foundry={utils:{randomID:()=>'rid',escapeHTML:s=>String(s)},applications:{api:{DialogV2:{confirm:async()=>dialogs.shift()??true,wait:async()=>dialogs.shift()??'attack'}}},documents:{ChatMessage:{getSpeaker:()=>({})}},dice:{Roll:class{constructor(f){const m=/^(\d+)d(\d+)$/.exec(f);this.n=+m[1];this.s=+m[2];}async evaluate(){const v=dice.shift();assert.ok(v,'sem dado enfileirado para d'+this.s);assert.equal(v.length,this.n);this.dice=[{results:v.map(r=>({result:r,active:true}))}];return this;}}}};
  globalThis.game={journal:{contents:journal},get user(){return me.u;},users:{contents:[GM,P1,P2],get:id=>[GM,P1,P2].find(u=>u.id===id),get activeGM(){return activeGM;}},actors:{get:id=>actors.get(id)},scenes:{get:id=>id==='s1'?{tokens:{get:k=>tokens[k]}}:undefined},messages:{contents:messages,get:id=>messages.find(m=>m.id===id)},
   settings:{get:(n,k)=>settings[k],register(){}},i18n:{localize:k=>k,format:(k,d)=>k+JSON.stringify(d)}};
  globalThis.CONFIG={ChatMessage:{documentClass:{create:async d=>newMsg(d)}},JournalEntry:{documentClass:{create:async d=>{const e={...structuredClone(d),update:async u=>{for(const [k,v] of Object.entries(u)){const p=k.split('.');e.flags[p[1]][p[2]]=v;}}};journal.push(e);}}}};
  globalThis.ui={notifications:{info:m=>notes.push(['info',m]),warn:m=>notes.push(['warn',m]),error:m=>notes.push(['error',m])}};
  globalThis.Hooks={on(ev,fn){hooks[ev]=fn;}};
  const kind=k=>messages.filter(m=>strikeFlagOf(m)?.kind===k);
  return {att,orc,golem,pc2,tokens,notes,me,journal,messages,hooks,actors,dialogs,kind,setDice:d=>{dice=d;},noGM:()=>{activeGM=null;},
    attacks:()=>kind('attack'),damages:()=>kind('damage'),data:m=>strikeFlagOf(m).data};
}
const intent=(o={})=>({action:'attack',weaponId:'w1',attacker:{sceneId:'s1',tokenId:'tA'},targets:[{sceneId:'s1',tokenId:'tO'}],...o});

test('F3-06-08 porta lê PV/ledger/revisão e escreve PV+ledger atomicamente',async()=>{const w=world();const port=createFoundryCombatPort({userId:'gm',isGM:true,activeGMUserId:'gm',actor:id=>w.actors.get(id)},{save:async()=>true});
  const r=await port.readTarget({kind:'actor',actorId:'orc'});assert.equal(r.hp.current,30);assert.deepEqual(r.ledger,[]);
  const out=await port.write({subject:{kind:'actor',actorId:'orc'},expectedRevision:r.revision,hp:{current:20,temp:[],dead:false},ledger:[]});assert.equal(out.status,'confirmed');assert.equal(w.orc.system.hp.current,20);
  assert.equal((await port.write({subject:{kind:'actor',actorId:'orc'},expectedRevision:r.revision,hp:{current:10,temp:[],dead:false},ledger:[]})).status,'failedNoWrite');w.orc.failNext=true;const r2=await port.readTarget({kind:'actor',actorId:'orc'});assert.equal((await port.write({subject:{kind:'actor',actorId:'orc'},expectedRevision:r2.revision,hp:{current:5,temp:[],dead:false},ledger:[]})).status,'uncertain');
  await assert.rejects(port.readTarget({kind:'synthetic',actorId:'orc',sceneId:'s1',tokenId:'tS'}));});
test('F3-06-09 ledger corrompido no Actor falha com segurança',()=>{const a=actor('x','X');a.flags={'dnd-concept':{combatLedger:[{lixo:1}]}};assert.throws(()=>ledgerOf(a));});
test('F3-07-01 cartão escapa HTML, nunca contém CA/PV/CD; sem alvo mostra aviso e botão de crítico manual',()=>{assert.equal(esc('<img onerror=x>"\''),'&lt;img onerror=x&gt;&quot;&#39;');
  const attack={status:'ok',mode:'normal',natural:19,rolls:[19],total:24,defense:{kind:'normal',value:13},hit:true,naturalOne:false,naturalTwenty:false,fumble:false,threat:true,needsConfirmation:true,brutal:false,brutalRange:null};
  const base={strikeId:'s<1>',attackerActorId:'a',attackerName:'<b>X</b>',attackerImg:'i.svg',weaponName:'W',actionLabel:'A',position:'',targetName:'Alvo',attack,confirmation:null,tags:[{label:'BBA',value:2}],state:'attacked'};
  const html=renderAttackCard(base,k=>k);assert.ok(!html.includes('<b>X')&&!html.includes('s<1>'));assert.ok(!/\b13\b/.test(html));assert.ok(html.includes('data-gm-defense></span>')&&html.includes('data-combat-action="confirm"'));
  const nt=renderAttackCard({...base,noTarget:true},k=>k);assert.ok(nt.includes('NoTargetName')&&nt.includes('data-combat-action="damage-crit"')&&!nt.includes('data-combat-action="confirm"')&&nt.includes('ThreatNoTarget'));});
test('F3-07-02 jogador rola sozinho (sem Mestre): cartão do jogador, PV intacto, sem diálogo de aprovação',async()=>{const w=world();w.noGM();w.me.u=P1;w.setDice([[15]]);await rollStrikes(intent(),'b1');
  assert.equal(w.orc.system.hp.current,30);assert.equal(w.attacks().length,1);const m=w.attacks()[0];assert.equal(m.author.id,'p1');assert.equal(w.data(m).state,'attacked');assert.equal(w.data(m).defense,15);
  assert.ok(!/\b15\b/.test(m.content.replace(/ data-d20="[^"]*" data-natural="[^"]*"/,'').replace('1d20 + 6','')),'cartão sem CA');assert.equal(w.notes.length,0);});
test('F3-07-03 jogador sem posse do alvo e sem Mestre: dano fica pendente; Mestre aplica depois com as mesmas rolagens',async()=>{const w=world();w.noGM();w.me.u=P1;w.setDice([[15]]);await rollStrikes(intent(),'b1');
  w.setDice([[6]]);await strikeAction(w.attacks()[0],'damage');assert.equal(w.orc.system.hp.current,30,'nada aplicado ainda');assert.equal(w.data(w.attacks()[0]).state,'pending');
  const dm=w.damages()[0];assert.equal(strikeFlagOf(dm).status,'pending');assert.ok(dm.content.includes('data-combat-action="apply"')&&dm.content.includes('PendingApply'));assert.ok(w.notes.some(n=>n[0]==='info'));
  await strikeAction(dm,'apply');assert.equal(w.orc.system.hp.current,30,'jogador não aplica');assert.ok(w.notes.some(n=>n[1].includes('GmOnly')));
  w.me.u=GM;await strikeAction(dm,'apply');assert.equal(w.orc.system.hp.current,21);assert.equal(strikeFlagOf(dm).status,'applied');assert.equal(w.data(w.attacks()[0]).state,'damaged');assert.ok(!dm.content.includes('data-combat-action="apply"'));assert.equal(w.orc.flags['dnd-concept'].combatLedger.length,1);
  const before=w.orc.updates;await strikeAction(dm,'apply');assert.equal(w.orc.updates,before,'segunda aplicação é recusada');});
test('F3-07-04 jogador dono do alvo aplica sozinho, sem Mestre',async()=>{const w=world();w.noGM();w.me.u=P1;w.setDice([[15]]);await rollStrikes(intent({targets:[{sceneId:'s1',tokenId:'tB'}]}),'b4');
  w.setDice([[6]]);await strikeAction(w.attacks()[0],'damage');assert.equal(w.pc2.system.hp.current,21);assert.equal(w.data(w.attacks()[0]).state,'damaged');assert.equal(strikeFlagOf(w.damages()[0]).status,'applied');assert.equal(w.journal.length,0,'jogador não grava registro');});
test('F3-07-05 Mestre rola e aplica de uma vez; clique duplo não duplica; Desfazer devolve o PV',async()=>{const w=world();w.setDice([[15]]);await rollStrikes(intent(),'b5');const m=w.attacks()[0];
  w.setDice([[6]]);await Promise.all([strikeAction(m,'damage'),strikeAction(m,'damage')]);assert.equal(w.orc.system.hp.current,21);assert.equal(w.damages().length,1);assert.equal(w.orc.updates,1);
  const f=strikeFlagOf(w.damages()[0]);assert.equal(f.status,'applied');await undoDamage(f.opId,f.step);assert.equal(w.orc.system.hp.current,30);assert.equal(w.orc.flags['dnd-concept'].combatLedger[0].status,'compensated');
  const b=w.orc.updates;await undoDamage(f.opId,f.step);assert.equal(w.orc.updates,b);});
test('F3-07-06 crítico: ameaça → Confirmar (nova jogada) → dano dobrado; falha vira dano simples',async()=>{const w=world();
  w.setDice([[19]]);await rollStrikes(intent(),'c1');const m=w.attacks()[0];assert.ok(m.content.includes('data-combat-action="confirm"'));
  w.setDice([[15]]);await strikeAction(m,'confirm');assert.equal(w.data(m).confirmation.confirmed,true);assert.ok(m.content.includes('DamageCrit')&&!m.content.includes('data-combat-action="confirm"'));
  await strikeAction(m,'confirm');assert.ok(w.notes.some(n=>n[0]==='warn'),'não confirma duas vezes');
  w.setDice([[4,6]]);await strikeAction(m,'damage');assert.equal(w.orc.system.hp.current,30-13);
  w.setDice([[19]]);await rollStrikes(intent(),'c2');const m2=w.attacks()[1];w.setDice([[2]]);await strikeAction(m2,'confirm');assert.equal(w.data(m2).confirmation.confirmed,false);
  w.setDice([[5]]);await strikeAction(m2,'damage');assert.equal(w.orc.system.hp.current,30-13-8);});
test('F3-07-07 alvo imune a crítico: sem botão de confirmar; confirmar é recusado',async()=>{const w=world();w.setDice([[19]]);await rollStrikes(intent({targets:[{sceneId:'s1',tokenId:'tG'}]}),'g1');const m=w.attacks()[0];
  assert.ok(!m.content.includes('data-combat-action="confirm"')&&m.content.includes('data-combat-action="damage"')&&!m.content.includes('ThreatPending'));await strikeAction(m,'confirm');assert.equal(w.data(m).confirmation,null);});
test('F3-07-08 ataque total: um cartão por golpe; golpes que erram não têm botão; investida +2 e brutal',async()=>{const w=world();w.setDice([[15],[2]]);await rollStrikes(intent({action:'full-attack'}),'f1');
  assert.equal(w.attacks().length,2);assert.ok(w.attacks()[0].content.includes('data-combat-action="damage"'));assert.ok(!w.attacks()[1].content.includes('data-combat-action'));assert.equal(w.data(w.attacks()[1]).attack.hit,false);
  w.setDice([[10]]);await rollStrikes(intent({action:'charge'}),'h1');const s=w.data(w.attacks()[2]);assert.equal(s.attack.total-s.attack.natural,11);assert.ok(s.tags.some(x=>x.key==='charge'&&x.value===2));
  w.setDice([[3,5]]);await strikeAction(w.attacks()[2],'damage');assert.equal(w.orc.system.hp.current,30-11);});
test('F3-07-09 SEM ALVO: rola acerto e dano, nada é aplicado; crítico manual dobra o dado',async()=>{const w=world();w.setDice([[17]]);await rollStrikes(intent({targets:[]}),'n1');const m=w.attacks()[0],s=w.data(m);
  assert.equal(s.noTarget,true);assert.ok(m.content.includes('NoTargetName')&&m.content.includes('data-combat-action="damage"')&&!m.content.includes('data-combat-action="confirm"'));
  w.setDice([[4]]);await strikeAction(m,'damage');assert.equal(w.orc.updates??0,0);assert.equal(w.data(m).state,'damaged');assert.ok(w.damages()[0].content.includes('NothingApplied')&&w.damages()[0].content.includes('>7<'));assert.equal(strikeFlagOf(w.damages()[0]).status,'unapplied');
  w.setDice([[19]]);await rollStrikes(intent({targets:[]}),'n2');const m2=w.attacks()[1];assert.ok(m2.content.includes('data-combat-action="damage-crit"'));w.setDice([[4,6]]);await strikeAction(m2,'damage-crit');assert.ok(w.damages()[1].content.includes('>13<'));});
test('F3-07-10 lembrete sem alvo: cancelar não rola; "rolar sem alvo" segue',async()=>{const w=world();w.att.getActiveTokens=()=>[{document:w.tokens.tA}];w.me.u=P1;P1.targets=new Set();
  w.dialogs.push('cancel');await startWeaponAttack(w.att,'w1');assert.equal(w.messages.length,0);
  w.dialogs.push('go','attack');w.setDice([[12]]);await startWeaponAttack(w.att,'w1');assert.equal(w.attacks().length,1);assert.equal(w.data(w.attacks()[0]).noTarget,true);
  P1.targets=new Set([{document:w.tokens.tO}]);w.dialogs.push('attack');w.setDice([[12]]);await startWeaponAttack(w.att,'w1');assert.equal(w.attacks().length,2);assert.equal(w.data(w.attacks()[1]).noTarget,false);});
test('F3-07-11 segurança: quem não possui o atacante não rola; só autor ou Mestre clica; alvo/arma inválidos recusam',async()=>{const w=world();w.me.u=P2;await rollStrikes(intent(),'x1');assert.equal(w.messages.length,0);assert.ok(w.notes.some(n=>n[0]==='error'));
  w.me.u=P1;w.setDice([[15]]);await rollStrikes(intent(),'x2');const m=w.attacks()[0];w.me.u=P2;w.setDice([[6]]);await strikeAction(m,'damage');assert.equal(w.data(m).state,'attacked');assert.equal(w.orc.updates??0,0);
  w.me.u=GM;await rollStrikes(intent({weaponId:'nope'}),'x3');await rollStrikes(intent({targets:[{sceneId:'s1',tokenId:'zz'}]}),'x4');assert.equal(w.attacks().length,1);});
test('F3-07-12 token não vinculado (ADR-066): o dano vai para o Actor sintético do token e o Actor base não muda',async()=>{const w=world();w.setDice([[15]]);await rollStrikes(intent({targets:[{sceneId:'s1',tokenId:'tS'}]}),'u1');w.setDice([[6]]);await strikeAction(w.attacks()[0],'damage');
  assert.equal(w.orc.updates??0,0);assert.equal(w.tokens.tS.actor.system.hp.current,21);});
test('F3-07-13 escrita que falha: golpe em revisão; retomar pelo registro do Mestre conclui sem rerrolar',async()=>{const w=world();w.setDice([[15]]);await rollStrikes(intent(),'r1');const m=w.attacks()[0];w.setDice([[6]]);w.orc.failNext=true;await strikeAction(m,'damage');
  assert.equal(w.data(m).state,'review');assert.equal(w.orc.system.hp.current,30);const op=panelRows().ops[0];assert.equal(op.status,'needsReview');await resumeOperation(op.id);assert.equal(w.orc.system.hp.current,21);});
test('F3-07-14 chat: botões somem para quem não pode; Aplicar só para o Mestre; CA e PV só injetados no Mestre',async()=>{const w=world();activateCombat();w.me.u=P1;w.setDice([[15]]);await rollStrikes(intent(),'d1');const m=w.attacks()[0];w.setDice([[6]]);await strikeAction(m,'damage');const dm=w.damages()[0];
  const el=()=>({textContent:'',append(){}});const mk=btns=>{const nodes={'[data-gm-defense]':el(),'[data-gm-note]':el(),'[data-gm-hp]':el()};return {nodes,ownerDocument:{createElement:()=>({addEventListener(){}})},querySelectorAll:()=>btns,querySelector:s=>nodes[s]??null};};
  const btn=a=>({dataset:{combatAction:a},removed:false,remove(){this.removed=true;},addEventListener(){}});
  w.me.u=P2;const b2=btn('damage');w.hooks.renderChatMessageHTML(m,mk([b2]));assert.equal(b2.removed,true);
  w.me.u=P1;const b1=btn('damage'),ba=btn('apply');const h1=mk([b1,ba]);w.hooks.renderChatMessageHTML(dm,h1);assert.equal(b1.removed,false);assert.equal(ba.removed,true,'jogador não vê Aplicar');w.hooks.renderChatMessageHTML(m,h1);assert.equal(h1.nodes['[data-gm-defense]'].textContent,'');
  w.me.u=GM;const bg=btn('apply');w.hooks.renderChatMessageHTML(dm,mk([bg]));assert.equal(bg.removed,false);const hm=mk([]);w.hooks.renderChatMessageHTML(m,hm);assert.ok(hm.nodes['[data-gm-defense]'].textContent.includes('"ac":15'));
  await strikeAction(dm,'apply');const hd=mk([]);w.hooks.renderChatMessageHTML(dm,hd);assert.ok(hd.nodes['[data-gm-hp]'].textContent.length>0&&!hd.nodes['[data-gm-hp]'].textContent.includes('before')&&!hd.nodes['[data-gm-hp]'].textContent.includes('"after"'),'0.87.9: a mensagem não mostra PV antes/depois');});
test('F3-07-15 nenhuma mensagem pública carrega CA ou PV no conteúdo',async()=>{const w=world();w.me.u=P1;w.setDice([[15]]);await rollStrikes(intent(),'p1');w.setDice([[6]]);await strikeAction(w.attacks()[0],'damage');w.me.u=GM;await strikeAction(w.damages()[0],'apply');
  for(const m of w.messages)assert.ok(!/CA \d|PV \d/.test(m.content),m.content.slice(0,80));});

test('F3-07-17 o hook do chat é registrado no init (o chat é desenhado antes do ready; mensagens antigas precisam dos botões)',async()=>{
  const {readFileSync}=await import('node:fs');const src=readFileSync(new URL('../src/dnd-concept.ts',import.meta.url),'utf8');
  const init=src.slice(src.indexOf('Hooks.once("init"'),src.indexOf('Hooks.once("ready"')),ready=src.slice(src.indexOf('Hooks.once("ready"'));
  assert.match(init,/activateCombat\(\)/);assert.doesNotMatch(ready,/activateCombat\(\)/);});

test('F4-01-06 combate real: regras do item leem as TAGs do alvo (morto-vivo leva +1d6; sem tag, não); sem alvo não vale a condicional',async()=>{
  const rule=(o)=>({kind:'none',value:0,count:0,sides:0,damageType:'',damageCategory:'physical',requireTag:'',forbidTag:'',...o});
  const w=world();w.att._items.w1.system.rules={r1:rule({kind:'attackBonus',value:2}),r2:rule({kind:'damageDice',count:1,sides:6,requireTag:'morto-vivo'}),r3:rule(),r4:rule()};
  w.orc.system.identity.tags='Morto-Vivo, Humanóide';
  w.setDice([[15]]);await rollStrikes(intent(),'t1');assert.ok(w.attacks()[0].content.includes('Tag.rules'),'etiqueta de regras no cartão');
  w.setDice([[4],[5]]);await strikeAction(w.attacks()[0],'damage');assert.equal(w.orc.system.hp.current,30-(4+5+3),'1d8=4 + 1d6=5 + fixo 3');
  const w2=world();w2.att._items.w1.system.rules={r1:rule({kind:'damageDice',count:1,sides:6,requireTag:'morto-vivo'}),r2:rule(),r3:rule(),r4:rule()};
  w2.setDice([[15]]);await rollStrikes(intent(),'t2');w2.setDice([[4]]);await strikeAction(w2.attacks()[0],'damage');assert.equal(w2.orc.system.hp.current,30-(4+3),'orc sem a tag: sem dado extra');
  const w3=world();w3.att._items.w1.system.rules={r1:rule({kind:'damageDice',count:1,sides:6,requireTag:'morto-vivo'}),r2:rule(),r3:rule(),r4:rule()};
  w3.setDice([[15]]);await rollStrikes(intent({targets:[]}),'t3');w3.setDice([[4]]);await strikeAction(w3.attacks()[0],'damage');assert.equal(w3.notes.filter(n=>n[0]==='error').length,0);});
test('F4-05-01 ameaça de crítico com alvo: só "Confirmar crítico" (sem Dano) até confirmar; sem ameaça: só Dano',()=>{
  const attack={status:'ok',mode:'normal',natural:19,rolls:[19],total:24,defense:{kind:'normal',value:13},hit:true,naturalOne:false,naturalTwenty:false,fumble:false,threat:true,needsConfirmation:true,brutal:false,brutalRange:null};
  const base={strikeId:'s1',attackerActorId:'a',attackerName:'X',attackerImg:'i.svg',weaponName:'W',actionLabel:'A',position:'',targetName:'Alvo',attack,confirmation:null,tags:[],state:'attacked'};
  const threat=renderAttackCard(base,k=>k);assert.ok(threat.includes('data-combat-action="confirm"')&&!threat.includes('data-combat-action="damage"'));
  const failed=renderAttackCard({...base,confirmation:{status:'ok',confirmed:false,natural:3,total:8,mode:'normal'}},k=>k);assert.ok(failed.includes('data-combat-action="damage"')&&!failed.includes('data-combat-action="confirm"'));
  const crit=renderAttackCard({...base,confirmation:{status:'ok',confirmed:true,natural:15,total:20,mode:'normal'}},k=>k);assert.ok(crit.includes('data-combat-action="damage"'));
  const plain=renderAttackCard({...base,attack:{...attack,threat:false,needsConfirmation:false,natural:12,total:17}},k=>k);assert.ok(plain.includes('data-combat-action="damage"')&&!plain.includes('data-combat-action="confirm"'));});
