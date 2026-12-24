import {performance} from 'node:perf_hooks';import {writeFileSync} from 'node:fs';import {cpus} from 'node:os';
import {createPilotFixture,validatePilot} from '../.local-tests/compiled/engine/persistence/contracts.js';
import {canonicalData} from '../.local-tests/compiled/engine/persistence/data.js';
import {demoEffect} from '../.local-tests/compiled/engine/persistence/catalog.js';
import {planPilotOperation} from '../.local-tests/compiled/engine/persistence/planner.js';
const spend={action:'spend',effectId:null,expectedEffectRevision:null,anchor:null};
const effects=createPilotFixture();effects.effects=Array.from({length:256},(_,i)=>demoEffect(effects.subjectRef,'demo.e'+i,2));
let ledger=createPilotFixture();for(let i=0;i<256;i++)ledger=planPilotOperation(ledger,'demo.actor',{...spend,action:i%2?'recover':'spend'},{operationId:'demo.op.'+i,revision:'demo.aggregate.'+i,instanceRevision:'demo.instance.'+i}).pilot;
function measure(run){for(let i=0;i<5;i++)run();const samples=Array.from({length:20},()=>{const t=performance.now();run();return performance.now()-t;}).sort((a,b)=>a-b);return {medianMs:samples[10],p95Ms:samples[18]};}
const evidence={node:process.version,platform:process.platform,cpu:cpus()[0]?.model,warmups:5,samples:20,ceilingBytes:262144,effects256Bytes:Buffer.byteLength(canonicalData(effects)),receipts256Bytes:Buffer.byteLength(canonicalData(ledger)),validation256Effects:measure(()=>validatePilot(effects,'demo.actor')),validation256Receipts:measure(()=>validatePilot(ledger,'demo.actor')),planning256Effects:measure(()=>planPilotOperation(effects,'demo.actor',spend,{operationId:'demo.benchmark',revision:'demo.new.aggregate',instanceRevision:'demo.new.instance'})),note:'Tetos simultâneos também sujeitos a bytes/nós. Apenas memória; sem meta de latência aprovada ou prova nativa.'};
writeFileSync('tests/F2-PERSISTENCE-PERFORMANCE.json',JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify(evidence));
