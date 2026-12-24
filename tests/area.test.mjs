import assert from 'node:assert/strict';import {test} from 'node:test';
import {areaSquares,snapDirection,footprint,touches,withinHeight,toSquares} from '../.local-tests/compiled/engine/area/squares.js';
const widths=(set)=>{const rows=new Map();for(const k of set){const [c,r]=k.split(',').map(Number);rows.set(r,(rows.get(r)??0)+1)}return [...rows.keys()].sort((a,b)=>a-b).map(r=>rows.get(r))};
test('AUT-7 explosão de 6 m confere com a figura da p.385 (5-7-9-9-9-9-9-7-5 = 69)',()=>{
  const s=areaSquares('burst',6,{col:10,row:10});assert.deepEqual(widths(s),[5,7,9,9,9,9,9,7,5]);assert.equal(s.size,69);assert.equal(s.has('10,10'),true);});
test('AUT-7 explosão de 12 m: linha de cima com 7 quadrados, simétrica',()=>{
  const s=areaSquares('burst',12,{col:0,row:0});const w=widths(s);assert.equal(w[0],7);assert.equal(w.length,17);assert.deepEqual(w,[...w].reverse());assert.equal(toSquares(12),8);});
test('AUT-7 cone de 6 m: diagonal (10) e reta (12) como na figura; nunca inclui a origem',()=>{
  const d=areaSquares('cone',6,{col:0,row:0},{dx:1,dy:1});assert.equal(d.size,10);assert.equal(d.has('1,1'),true);assert.equal(d.has('4,1'),true);assert.equal(d.has('0,0'),false);assert.equal(d.has('5,1'),false);
  const r=areaSquares('cone',6,{col:0,row:0},{dx:1,dy:0});assert.equal(r.size,12);assert.equal(r.has('4,2'),true);assert.equal(r.has('4,-2'),true);assert.equal(r.has('4,3'),false);assert.equal(r.has('1,1'),false);assert.equal(r.has('0,0'),false);
  const up=areaSquares('cone',6,{col:0,row:0},{dx:0,dy:-1});assert.equal(up.size,12);assert.equal(up.has('2,-4'),true);});
test('AUT-7 linha, direção em 8 sentidos, token grande e altura',()=>{
  assert.equal(areaSquares('line',18,{col:0,row:0},{dx:0,dy:1}).size,12);
  assert.deepEqual(snapDirection(10,1),{dx:1,dy:0});assert.deepEqual(snapDirection(-3,-3),{dx:-1,dy:-1});assert.deepEqual(snapDirection(0,0),{dx:1,dy:0});
  const area=areaSquares('burst',6,{col:0,row:0});assert.equal(touches(area,footprint(4,0,2,2)),true);assert.equal(touches(area,footprint(5,0,2,2)),false);
  assert.equal(withinHeight(6,4.5),true);assert.equal(withinHeight(6,7.5),false);assert.equal(areaSquares('burst',0,{col:0,row:0}).size,0);});
import {toRectangles,sqKey} from '../.local-tests/compiled/engine/area/squares.js';
test('AUT-7 obstáculos: explosão não faz curvas (linha de efeito), dispersão contorna, cone nunca contorna',()=>{
  // parede vertical entre as colunas 2 e 3, nas linhas -1..1 (bloqueia qualquer passagem por ela)
  const wallBetween=(a,b)=>{const lo=Math.min(a.col,b.col),hi=Math.max(a.col,b.col);return lo<=2&&hi>=3&&Math.max(a.row,b.row)>=-1&&Math.min(a.row,b.row)<=1;};
  const clear=(o,s)=>{ // raio centro-a-centro amostrado
    for(let t=0;t<=1;t+=0.02){const x=o.col+(s.col-o.col)*t,y=o.row+(s.row-o.row)*t;if(x>2&&x<3&&y>=-1.5&&y<=1.5)return false}return true};
  const free=areaSquares('burst',6,{col:0,row:0});
  const b=areaSquares('burst',6,{col:0,row:0},{dx:1,dy:0},{clear});
  assert.equal(b.has('4,0'),false);assert.equal(b.has('2,0'),true);assert.equal(b.has('0,0'),true);assert.equal(b.has('3,3'),true); // por cima da parede, linha livre
  assert(b.size<free.size);
  const passable=(a,c)=>!wallBetween(a,c);
  const s=areaSquares('spread',6,{col:0,row:0},{dx:1,dy:0},{passable});
  assert.equal(s.has('4,0'),true);assert.equal(s.has('3,0'),true);   // contornou pela linha 2 (acima da parede)
  assert.equal(areaSquares('spread',6,{col:0,row:0}).size,69);
  const c=areaSquares('cone',6,{col:0,row:0},{dx:1,dy:0},{clear});assert.equal(c.has('4,0'),false);
  assert.equal(areaSquares('line',12,{col:0,row:0},{dx:1,dy:0},{clear}).has('5,0'),false);});
test('AUT-7 retângulos cobrem exatamente a área',()=>{
  const a=areaSquares('burst',6,{col:5,row:5});const rects=toRectangles(a);const cov=new Set();
  for(const r of rects)for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){const k=sqKey({col:r.col+x,row:r.row+y});assert.equal(cov.has(k),false);cov.add(k)}
  assert.equal(cov.size,a.size);for(const k of a)assert.equal(cov.has(k),true);assert(rects.length<a.size/3);});
