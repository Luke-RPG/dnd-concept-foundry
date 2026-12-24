import { spawn } from 'node:child_process';
import { readFileSync, existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
// Navegador dedicado a fixtures locais, em perfil isolado; nunca conecta à sessão do usuário.
const edge=process.env.BROWSER_PATH ?? resolve(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)','Microsoft/Edge/Application/msedge.exe');
const profile=mkdtempSync(resolve('.local/edge-cdp-f1r-'));
const proc=spawn(edge,['--headless=new','--disable-gpu','--no-first-run','--allow-file-access-from-files','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const start=Date.now(); const portFile=resolve(profile,'DevToolsActivePort');
while(!existsSync(portFile)){if(Date.now()-start>12000){proc.kill();throw new Error('Edge não iniciou. Confira BROWSER_PATH.');}await pause(100);}
const [port,browserPath]=readFileSync(portFile,'utf8').trim().split('\n');
async function connection(url){const ws=new WebSocket(url);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let id=0;const pending=new Map();ws.onmessage=e=>{const msg=JSON.parse(e.data);if(!msg.id)return;const p=pending.get(msg.id);if(!p)return;pending.delete(msg.id);if(msg.error)p.reject(new Error(JSON.stringify(msg.error)));else p.resolve(msg.result);};return {ws,send:(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));})};}
const browser=await connection('ws://127.0.0.1:'+port+browserPath);
const report=[];
try{
for(const [kind,width]of [['actor',600],['actor',940],['actor',1200],['item',600]]){
  const target=await(await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})).json();
  const c=await connection(target.webSocketDebuggerUrl);
  await c.send('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
  await c.send('Page.navigate',{url:pathToFileURL(resolve('.local/f1r-'+kind+'-'+width+'.html')).href});
  let result;const then=Date.now();
  do{await pause(100);result=await c.send('Runtime.evaluate',{expression:'document.documentElement.dataset.tests',returnByValue:true});if(Date.now()-then>12000)throw new Error('Timeout '+kind+width);}while(!result.result.value);
  const payload=await c.send('Runtime.evaluate',{expression:'document.getElementById("preview-result").textContent',returnByValue:true});
  report.push({kind,width,state:result.result.value,checks:JSON.parse(payload.result.value)});
  const shot=await c.send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:width+24,height:866,scale:1}});
  writeFileSync('.local/f1r-'+kind+'-'+width+'.png',Buffer.from(shot.data,'base64'));
  // Confira todas as abas de configuração na largura real da ficha.
  const extra=await c.send('Runtime.evaluate',{expression:`(()=>{if(document.querySelector('.concept-shell').dataset.mode==='play')document.querySelector('[data-action="toggleEdit"]').click();const panels=[...document.querySelectorAll('[role="tabpanel"]')];const failures=[];for(const panel of panels){panels.forEach(p=>p.classList.toggle('active',p===panel));for(const el of document.querySelectorAll('.concept-content,.concept-main,.concept-footer'))if(el.scrollWidth>el.clientWidth+2)failures.push(panel.dataset.tab+':'+el.className);}return failures;})()`,returnByValue:true});
  report.at(-1).editOverflow=extra.result.value;
  if (kind==='actor' && width===600) {
    await c.send('Runtime.evaluate',{expression:'if(document.querySelector(".concept-shell").dataset.mode==="edit")document.querySelector("[data-action=toggleEdit]").click();document.querySelector(".concept-tabs [data-tab=skills]").click()'});
    const skills=await c.send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:width+24,height:866,scale:1}});
    writeFileSync('.local/f1fix-skills-600.png',Buffer.from(skills.data,'base64'));
    await c.send('Runtime.evaluate',{expression:'showClosePreview(); undefined'});
    const dialog=await c.send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1600,height:1000,scale:1}});
    writeFileSync('.local/f1fix-close-dialog.png',Buffer.from(dialog.data,'base64'));
    await c.send('Runtime.evaluate',{expression:'document.querySelector("dialog [data-choice=continue]").click()'});
  }
  if(kind==='actor'&&width===600){await c.send('Runtime.evaluate',{expression:`if(document.querySelector('.concept-shell').dataset.mode==='play')document.querySelector('[data-action="toggleEdit"]').click();document.querySelectorAll('[role="tabpanel"]').forEach(p=>p.classList.toggle('active',p.dataset.tab==='combat'))`});const edit=await c.send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:width+24,height:866,scale:1}});writeFileSync('.local/f1r-edit-600.png',Buffer.from(edit.data,'base64'));}
  c.ws.close();await browser.send('Target.closeTarget',{targetId:target.id});
}
writeFileSync('.local/f1r-browser-report.json',JSON.stringify(report,null,2)+'\n');
for(const row of report)console.log(row.kind,row.width,row.state,row.checks.length+' verificações','overflow edição:',row.editOverflow.length);
if(report.some(r=>r.state!=='passed'||r.editOverflow.length))process.exitCode=1;
}finally{await browser.send('Browser.close').catch(()=>{});browser.ws.close();}
