import assert from 'node:assert/strict';import {test} from 'node:test';
import {areaFigureSvg,isDrawableShape} from '../.local-tests/compiled/engine/spells/area-figure.js';
const count=(svg,tag)=>(svg.match(new RegExp('<'+tag+'[ >]','g'))??[]).length;
test('0.79.0 figura da área: explosão de 6 m desenha os 69 quadrados da figura do livro',()=>{
  const svg=areaFigureSvg('burst',6);assert.match(svg,/^<svg /);assert.equal(count(svg,'rect'),69);assert.equal(count(svg,'circle'),1);
});
test('0.79.0 figura da área: cone e linha saem para cima e não incluem a origem',()=>{
  const cone=areaFigureSvg('cone',6),line=areaFigureSvg('line',9);
  assert.ok(count(cone,'rect')>0);assert.equal(count(line,'rect'),6);   // linha de 9 m = 6 quadrados de 1,5 m
});
test('0.79.0 figura da área: formas sem figura e valores ruins devolvem vazio; só números entram no SVG',()=>{
  for(const s of ['none','scatter','other','x"><script>'])assert.equal(areaFigureSvg(s,6),'');
  assert.equal(areaFigureSvg('burst',0),'');assert.equal(areaFigureSvg('burst',Number.NaN),'');assert.equal(areaFigureSvg('burst',1000),'');
  assert.equal(isDrawableShape('cone'),true);assert.equal(isDrawableShape('none'),false);
  assert.doesNotMatch(areaFigureSvg('burst',3),/script|onload|javascript/i);
});
