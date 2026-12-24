import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';import {cpus,platform,release} from 'node:os';import {readFileSync,writeFileSync,existsSync} from 'node:fs';import assert from 'node:assert/strict';
import {ConceptCore as core} from '../.local-tests/compiled/concept-core.js';import {deriveActor} from '../.local-tests/compiled/engine/stats.js';import {coreData,coreEntry,coreOptions} from '../tests/fixtures/core.mjs';
const baselinePath=new URL('../.local/f2-baseline/compiled/engine/stats.js',import.meta.url);
if(!existsSync(baselinePath))throw Error('Compile a cópia local somente leitura do commit 4320f64 conforme docs/TESTING.md.');
const {deriveActor:legacy}=await import(baselinePath.href);const data=coreData();assert.deepEqual(deriveActor(data),legacy(data));
const measured=[];
function bench(name,run,details={}){for(let i=0;i<20;i++)run();const times=[];for(let i=0;i<100;i++){const start=performance.now();run();times.push(performance.now()-start);}times.sort((a,b)=>a-b);measured.push({name,medianMs:Number(times[50].toFixed(4)),p95Ms:Number(times[94].toFixed(4)),samples:100,warmup:20,...details});}
bench('F1 0.1.2 / commit4320f64',()=>legacy(data));bench('F1 atual sem opt-in',()=>deriveActor(data));
for(const count of [1,10,100,256]){const entries=Array.from({length:count},(_,i)=>coreEntry('ac',1,'luck','m'+i));bench('Resolver '+count,()=>{assert.equal(core.resolveModifiers({selector:'ac',phase:'stat'},entries.map(e=>e.contribution)).value,count);},{contributions:count});bench('Integração D '+count,()=>{assert.equal(core.deriveActorWithModifiers(data,coreOptions(...entries)).ac.value,12+count);},{contributions:count});}
const predicate={op:'all',args:Array.from({length:32},(_,i)=>({op:'all',args:Array.from({length:i===31?2:3},()=>({op:'const',value:true}))}))};
const context={subjectId:'demo.actor',phase:'stat',selector:'ac',facts:{}};
bench('Predicados 256 x 128 nós',()=>{const r=core.evaluatePredicateBatch(Array.from({length:256},()=>({predicate,context})));assert(r.every(p=>p.truth==='true'));},{astNodes:32768});
const formula={op:'add',args:Array.from({length:32},(_,i)=>({op:'add',args:Array.from({length:i===31?2:3},()=>({op:'literal',value:0}))}))};
bench('Fórmula 128 nós',()=>{assert.equal(core.evaluateFormula(formula,{subjectId:'demo.actor',phase:'stat',values:{}}).value,0);},{astNodes:128});
const nodes=Array.from({length:256},(_,i)=>({id:'n'+String(i).padStart(3,'0'),subjectId:'demo.actor',phase:'stat',selector:'source.ac',discriminant:'n'+i,dependsOn:i<128?[]:Array.from({length:8},(_,j)=>'n'+String(j).padStart(3,'0'))}));
bench('Grafo 256 nós / 1024 arestas',()=>assert.equal(core.orderDependencies(nodes).status,'ok'),{graphNodes:256,edges:1024});
const entries=Array.from({length:20},(_,i)=>({...coreEntry('ac',null,'luck','formula'+i),formula:{op:'ref',key:'source.ability.con.mod'}}));
bench('Grafo + D / 20 fórmulas',()=>assert.equal(core.deriveActorWithFormulas(data,{...coreOptions(...entries),snapshotRevision:'demo.rev'}).derived.ac.value,92),{formulas:20,graphNodes:48});
const result={sourceCommit:execFileSync('git',['rev-parse','--short','HEAD'],{encoding:'utf8'}).trim(),environment:{node:process.version,platform:platform(),release:release(),cpu:cpus()[0]?.model,typescript:JSON.parse(readFileSync('node_modules/typescript/package.json')).version,vite:JSON.parse(readFileSync('node_modules/vite/package.json')).version},method:'20 warmups + 100 amostras independentes por cenário; mediana/p95 locais, sem meta temporal contratada. Valores incluem validação e assert; nenhuma escrita/rolagem/API Foundry no loop.',baselineCommit:'4320f64',measurements:measured};
writeFileSync('.local/f2-performance.json',JSON.stringify(result,null,2)+'\n');console.info(JSON.stringify(result,null,2));
