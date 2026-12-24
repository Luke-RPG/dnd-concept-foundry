import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
import {createCoreDemo} from '../.local-tests/compiled/engine/core-demo.js';
import {explainCalculation} from '../.local-tests/compiled/engine/explanations/explain.js';
import {projectExplanation} from '../.local-tests/compiled/engine/explanations/projection.js';
import {makeCheckWithModifiers} from '../.local-tests/compiled/engine/modifiers/integration.js';
import {coreEntry,coreOptions} from './fixtures/core.mjs';
const demo=createCoreDemo(),lang=JSON.parse(readFileSync('lang/pt-BR.json')).DNDCONCEPT.Inspector;
const query={subjectId:'demo.actor',selector:'ability.str.score',phase:'stat',snapshotRevision:'demo.rev',resultId:'demo.result',label:'<img src=x onerror="window.executed=true">',unit:'score'};
const internal=explainCalculation(query,demo.derived.abilities.str).explanation;
const policy={subjectId:'demo.actor',snapshotRevision:'demo.rev',classifications:internal.requiredClassifications.map(id=>({id,visibility:'public'}))};
const projection=projectExplanation(internal,policy,{userId:'demo.user',subjectId:'demo.actor',snapshotRevision:'demo.rev',permissionRevision:'demo.permission',role:'observer',canRead:true});assert.equal(projection.status,'allowed');
const check=makeCheckWithModifiers(demo.data,{kind:'ability',ability:'str'},{mode:'normal',situational:0,dc:null},coreOptions(coreEntry('ability.str.score',4,'enhancement','trace.permanent'),coreEntry('check.ability',2,'luck','trace.context',{check:{kind:'ability',ability:'str'}})));
const trace=explainCalculation({...query,selector:'check.ability',phase:'check',unit:'modifier',label:'Teste demo'},check.spec.calculation).explanation;
const tracePolicy={...policy,classifications:trace.requiredClassifications.map(id=>({id,visibility:'public'}))};
const traceProjection=projectExplanation(trace,tracePolicy,{userId:'demo.user',subjectId:'demo.actor',snapshotRevision:'demo.rev',permissionRevision:'demo.permission',role:'observer',canRead:true});assert.equal(traceProjection.status,'allowed');
const js=JSON.stringify({view:projection.view,traceView:traceProjection.view,lang}).replaceAll('<','\\u003c');
const renderer=pathToFileURL(resolve('.local-tests/compiled/applications/inspector-view.js')).href;
writeFileSync('.local/f2-inspector.html',`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>body{background:#101010;margin:0}.concept-inspector{width:600px;height:760px;box-sizing:border-box}.window-content{height:700px;box-sizing:border-box}</style><style>${readFileSync('styles/dnd-concept.css','utf8')}</style><div class="dnd-concept concept-inspector application"><div class="window-content"></div></div><script type="module">import{renderInspector}from ${JSON.stringify(renderer)};const data=${js};const t=key=>key.split('.').reduce((o,k)=>o?.[k],data.lang)??key;document.querySelector('.window-content').append(renderInspector(data.view,t));window.showTrace=()=>document.querySelector('.window-content').replaceChildren(renderInspector(data.traceView,t));document.documentElement.dataset.ready='true';</script></html>`);
const edge=process.env.BROWSER_PATH??resolve(process.env['PROGRAMFILES(X86)']??'C:/Program Files (x86)','Microsoft/Edge/Application/msedge.exe');
const profile=mkdtempSync(resolve('.local/edge-cdp-f2-'));
const proc=spawn(edge,['--headless=new','--disable-gpu','--no-first-run','--allow-file-access-from-files','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));const start=Date.now();
while(!existsSync(resolve(profile,'DevToolsActivePort'))){if(Date.now()-start>12000){proc.kill();throw Error('Edge indisponível.');}await pause(100);}
const [port,path]=readFileSync(resolve(profile,'DevToolsActivePort'),'utf8').trim().split('\n');
async function connect(url){const ws=new WebSocket(url);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let sequence=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);};return {ws,send:(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));})};}
const browser=await connect('ws://127.0.0.1:'+port+path);const report=[];
try{
 const target=await(await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})).json();const c=await connect(target.webSocketDebuggerUrl);
 await c.send('Emulation.setDeviceMetricsOverride',{width:2600,height:1900,deviceScaleFactor:1,mobile:false});await c.send('Page.navigate',{url:pathToFileURL(resolve('.local/f2-inspector.html')).href});
 const evaluate=async expression=>{const r=await c.send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const then=Date.now();while(!await evaluate('document.documentElement.dataset.ready')){if(Date.now()-then>12000)throw Error('Fixture não carregou');await pause(100);}
 const check=async(id,expression)=>{const ok=await evaluate(expression);report.push({id,passed:ok===true});assert.equal(ok,true,id);};
 await check('I04-22 texto malicioso inerte','!document.querySelector("img,script[src]") && !window.executed && document.querySelector("h1").textContent.includes("<img")');
 await check('I04-24 leitura sem form/ações de mutação','!document.querySelector("form,[data-action],input") && document.querySelectorAll("button").length===1');
 for(const width of [600,940,1200])for(const zoom of [1,2]){
  await evaluate(`document.querySelector('.concept-inspector').style.width='${width}px';document.body.style.zoom='${zoom}';document.querySelectorAll('details').forEach(d=>d.open=true);`);
  await check(`I04-23 largura${width} zoom${zoom}`,`(()=>{const root=document.querySelector('.concept-inspector-body'),content=document.querySelector('.window-content');return root.scrollWidth<=root.clientWidth+2&&getComputedStyle(content).overflowY==='auto'&&content.scrollHeight>=content.clientHeight;})()`);
 }
 await evaluate("document.body.style.zoom='1';document.querySelectorAll('details').forEach(d=>d.open=false);document.querySelector('summary').focus();");
 await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 await check('I04-23 Enter expande detalhe',"document.querySelector('details').open");
 await evaluate("document.querySelector('select').focus()");await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 await check('I04-23 Tab alcança atualizar',"document.activeElement.hasAttribute('data-inspector-refresh')");
 await check('I04-23 foco visível',"getComputedStyle(document.activeElement).outlineStyle==='solid' && parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=2");
 await evaluate('window.showTrace()');
 await check('AUD-F2-08 fonte permanente e contextual no DOM autorizado',"document.querySelector('.concept-inspector-body').textContent.includes('trace.permanent') && document.querySelector('.concept-inspector-body').textContent.includes('trace.context')");
 c.ws.close();await browser.send('Target.closeTarget',{targetId:target.id});
 writeFileSync('.local/f2-inspector-browser-report.json',JSON.stringify(report,null,2)+'\n');console.info('Inspetor: '+report.length+' verificações DOM/teclado/zoom aprovadas em fixture Edge; não é teste Foundry real.');
}finally{try{await browser.send('Browser.close');}catch{}browser.ws.close();proc.kill();}
