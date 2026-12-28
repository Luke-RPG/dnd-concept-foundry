import assert from 'node:assert/strict';import {test} from 'node:test';
import {auraRadiusOf,radiusPixels,auraAreaOf,areaSpec,parseAreaSpec,previewSquares} from '../.local-tests/compiled/engine/effects/aura-preview.js';
import {buildAttacker} from '../.local-tests/compiled/engine/combat/sheet-data.js';
test('AURA-01 magia de emanação usa a área; outras áreas não são aura do personagem',()=>{
  assert.equal(auraRadiusOf({id:'a',system:{spellData:{areaShape:'emanation',areaMeters:6}}},[]),6);
  assert.equal(auraRadiusOf({id:'a',system:{spellData:{areaShape:'burst',areaMeters:9}}},[]),0);
  assert.equal(auraRadiusOf({id:'a',system:{}},[]),0);});
test('AURA-02 efeitos auraN: do item dão o raio; pega o maior e só do próprio item',()=>{
  const src=[{itemId:'a',aura:{radius:3}},{itemId:'a',aura:{radius:9}},{itemId:'b',aura:{radius:30}},{itemId:'a'}];
  assert.equal(auraRadiusOf({id:'a',system:{}},src),9);assert.equal(auraRadiusOf({id:'z',system:{}},src),0);
  assert.equal(auraRadiusOf({id:'a',system:{spellData:{areaShape:'emanation',areaMeters:12}}},src),12);});
test('AURA-03 raio em pixels segue a grade da cena',()=>{assert.equal(radiusPixels(6,1.5,100),400);assert.equal(radiusPixels(6,0,100),0);});
test('AURA-04 penalidade de arma grande aparece à parte («Arma grande −8»), sem mexer em «Arma»',()=>{
  const combat={dead:false,critImmune:false,temp:[],rdAmount:0,rdExcept:'',immune:'',vulnerable:'',resist:'',extraAttacks:0,twoWeapon:'off'};
  const view={actorId:'a1',name:'A',size:'medium',hpCurrent:30,hpMax:30,staminaMax:5,bba:4,ac:15,touchAC:12,fortitude:4,conScore:14,strMod:1,dexMod:1,combat};
  const w={enabled:true,count:1,sides:6,damageType:'cortante',damageCategory:'physical',flat:0,attackAbility:'str',damageAbility:'str',attackBonus:0,critMin:19,critMultiplier:2,size:'large'};
  const r=buildAttacker(view,w,'Espada Curta','attack',{gear:{handed:'one'}});
  assert.deepEqual(r.value.parts.map(p=>[p.key,p.value]),[['bba',4],['str',1],['weapon',0],['size',-8]]);});
test('AURA-05: cone e linha saem do personagem (alcance); explosão e dispersão não',()=>{
  const sp=(shape,m)=>({id:'a',system:{spellData:{areaShape:shape,areaMeters:m}}});
  assert.equal(auraRadiusOf(sp('cone',9),[]),9);assert.equal(auraRadiusOf(sp('line',18),[]),18);
  assert.equal(auraRadiusOf(sp('burst',6),[]),0);assert.equal(auraRadiusOf(sp('scatter',6),[]),0);assert.equal(auraRadiusOf(sp('none',0),[]),0);
});
test('AURA-06: forma do livro — emanação de 6 m = 69 casas (figura 5-7-9-9-9-9-9-7-5); cone sai para a direção; token grande soma as casas',()=>{
  const em=previewSquares({shape:'emanation',meters:6},[{col:10,row:10}],1.5,{dx:0,dy:-1});assert.equal(em.size,69);assert.ok(em.has('10,10'));assert.ok(!em.has('14,14'));assert.ok(em.has('14,10'));
  const cone=previewSquares({shape:'cone',meters:4.5},[{col:0,row:0}],1.5,{dx:0,dy:-1});assert.ok(cone.has('0,-1')&&cone.has('0,-3')&&!cone.has('0,1')&&!cone.has('0,0'));
  assert.equal(previewSquares({shape:'emanation',meters:3},[{col:0,row:0}],1.5,{dx:1,dy:0}).size,previewSquares({shape:'emanation',meters:2},[{col:0,row:0}],1,{dx:1,dy:0}).size*1);
  assert.ok(previewSquares({shape:'emanation',meters:3},[{col:0,row:0},{col:1,row:0}],1.5,{dx:1,dy:0}).size>previewSquares({shape:'emanation',meters:3},[{col:0,row:0}],1.5,{dx:1,dy:0}).size);
});
test('AURA-07: área do item guarda a forma; texto «forma:metros» vai e volta; número antigo vira emanação',()=>{
  assert.deepEqual(auraAreaOf({id:'a',system:{spellData:{areaShape:'cone',areaMeters:9}}},[]),{shape:'cone',meters:9});
  assert.deepEqual(auraAreaOf({id:'a',system:{}},[{itemId:'a',aura:{radius:3}}]),{shape:'emanation',meters:3});assert.equal(auraAreaOf({id:'a',system:{}},[]),null);
  assert.equal(areaSpec({shape:'line',meters:12}),'line:12');assert.deepEqual(parseAreaSpec('line:12'),{shape:'line',meters:12});assert.deepEqual(parseAreaSpec(6),{shape:'emanation',meters:6});assert.equal(parseAreaSpec('x:1'),null);
});
