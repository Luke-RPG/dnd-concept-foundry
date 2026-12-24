// PNG → WebP q95 no tamanho da pasta (uso do mantenedor). Usa o Edge instalado (canvas).
//   node scripts/icones/png-para-webp.mjs <jobs.json>      jobs = [{ "src": "C:/.../x.png", "dst": "referencias/fome-sede.webp" (relativo a assets/icones), "size": 128, "reenquadrar": 0.12?, "gama": 0.8? }]
//   reenquadrar: recorta ao objeto (fundo preto/transparente), centraliza com margem igual (fração) e reescala; gama < 1 clareia.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn, spawnSync } from "node:child_process";
const RAIZ = path.resolve(import.meta.dirname, "../.."); const BASE = path.join(RAIZ, "assets/icones");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const [jobsFile, bakDir] = process.argv.slice(2); const jobs = JSON.parse(fs.readFileSync(jobsFile, "utf8"));
const PAGINA = `<!doctype html><meta charset=utf-8><body><script>
const JOBS = __JOBS__;
(async()=>{const rel=[];for(let n=0;n<JOBS.length;n++){const j=JOBS[n];try{
 const img=new Image();img.src='/src/'+n;await img.decode();const W=img.naturalWidth,H=img.naturalHeight;
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
 let d=g.getImageData(0,0,W,H);const a=d.data;let alfa=false;for(let i=3;i<a.length;i+=4)if(a[i]<200){alfa=true;break;}
 if(j.tirarFundo){const lim=j.tirarFundo,N=W*H,out=new Uint8Array(N),fila=new Int32Array(N);let h=0,tl=0;const lum=p=>0.299*a[p*4]+0.587*a[p*4+1]+0.114*a[p*4+2];
  const push=p=>{if(!out[p]&&lum(p)<lim){out[p]=1;fila[tl++]=p;}};
  for(let x=0;x<W;x++){push(x);push((H-1)*W+x);}for(let y=0;y<H;y++){push(y*W);push(y*W+W-1);}
  while(h<tl){const p=fila[h++],x=p%W,y=(p/W)|0;if(x>0)push(p-1);if(x<W-1)push(p+1);if(y>0)push(p-W);if(y<H-1)push(p+W);}
  const ring=new Uint8Array(N);for(let r=0;r<2;r++){for(let p=0;p<N;p++){if(out[p]||ring[p])continue;const x=p%W,y=(p/W)|0;if((x>0&&(out[p-1]||ring[p-1]))||(x<W-1&&(out[p+1]||ring[p+1]))||(y>0&&(out[p-W]||ring[p-W]))||(y<H-1&&(out[p+W]||ring[p+W])))ring[p]=r+1;}}
  for(let p=0;p<N;p++){if(out[p])a[p*4+3]=0;else if(ring[p]){const v=Math.max(0,Math.min(1,(lum(p)-lim*0.4)/(lim*2.2)));a[p*4+3]=Math.round(255*v);}}
  g.putImageData(d,0,0);alfa=true;}
 if(j.gama){const lut=new Uint8Array(256);for(let v=0;v<256;v++)lut[v]=Math.round(255*Math.pow(v/255,j.gama));for(let i=0;i<a.length;i+=4){a[i]=lut[a[i]];a[i+1]=lut[a[i+1]];a[i+2]=lut[a[i+2]];}g.putImageData(d,0,0);}
 let sx=0,sy=0,sw=W,sh=H;
 if(j.reenquadrar!=null){let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const l=0.299*a[i]+0.587*a[i+1]+0.114*a[i+2];const fg=alfa?a[i+3]>40:l>(j.limiar??28);if(fg){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
  if(x1>=0){const m=j.reenquadrar;const lado=Math.max(x1-x0+1,y1-y0+1)/(1-2*m);const cx=(x0+x1+1)/2,cy=(y0+y1+1)/2;sx=cx-lado/2;sy=cy-lado/2;sw=sh=lado;}}
 else if(W!==H){const l=Math.min(W,H);sx=(W-l)/2;sy=(H-l)/2;sw=sh=l;}
 const o=document.createElement('canvas');o.width=o.height=j.size;const og=o.getContext('2d');if(!alfa||j.reenquadrar!=null&&!alfa){og.fillStyle='#000';og.fillRect(0,0,j.size,j.size);}
 og.imageSmoothingQuality='high';
 // reducao em passos para nao serrilhar
 let cur=c,cw=W,ch=H,rx=sx,ry=sy,rw=sw,rh=sh;
 while(rw/2>j.size){const t=document.createElement('canvas');t.width=Math.max(1,Math.round(rw/2));t.height=Math.max(1,Math.round(rh/2));const tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(cur,rx,ry,rw,rh,0,0,t.width,t.height);cur=t;rx=0;ry=0;rw=t.width;rh=t.height;}
 og.drawImage(cur,rx,ry,rw,rh,0,0,j.size,j.size);
 const blob=await new Promise(r=>o.toBlob(r,'image/webp',0.95));
 await fetch('/out/'+n,{method:'PUT',body:blob});rel.push({dst:j.dst,ok:true,bytes:blob.size,alfa});
}catch(e){rel.push({dst:j.dst,erro:String(e)});}}
await fetch('/fim',{method:'POST',body:JSON.stringify(rel)});})();
</script>`;
let fim; const espera = new Promise((ok) => (fim = ok));
const srv = http.createServer((q, s) => {
  const u = new URL(q.url, "http://x");
  if (u.pathname === "/") { s.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return s.end(PAGINA.replace("__JOBS__", () => JSON.stringify(jobs.map((j) => ({ ...j, src: undefined }))))); }
  if (u.pathname.startsWith("/src/")) { const j = jobs[+u.pathname.slice(5)]; s.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "no-store" }); return fs.createReadStream(j.src).pipe(s); }
  if (q.method === "PUT" && u.pathname.startsWith("/out/")) { const c = []; q.on("data", (d) => c.push(d)); q.on("end", () => { const j = jobs[+u.pathname.slice(5)]; const f = path.join(BASE, j.dst); if (!f.startsWith(BASE)) { s.writeHead(400); return s.end(); } if (bakDir && fs.existsSync(f)) { const b = path.join(bakDir, j.dst); fs.mkdirSync(path.dirname(b), { recursive: true }); if (!fs.existsSync(b)) fs.copyFileSync(f, b); } fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.concat(c)); s.end("ok"); }); return; }
  if (u.pathname === "/fim") { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => { s.end("ok"); fim(b); }); return; }
  s.writeHead(404); s.end();
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const tmp = fs.mkdtempSync(path.join(process.env.TEMP ?? ".", "p2w-"));
const filho = spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${tmp}`, `http://127.0.0.1:${srv.address().port}/`], { stdio: "ignore" });
const t = setTimeout(() => { console.error("sem resposta"); spawnSync("taskkill", ["/PID", String(filho.pid), "/T", "/F"], { stdio: "ignore" }); process.exit(2); }, 300000);
const r = JSON.parse(await espera); clearTimeout(t); spawnSync("taskkill", ["/PID", String(filho.pid), "/T", "/F"], { stdio: "ignore" });
for (const x of r) console.log(x.erro ? "ERRO " + x.dst + " " + x.erro : "ok " + x.dst + " " + x.bytes + " B" + (x.alfa ? " (alfa)" : ""));
process.exit(r.some((x) => x.erro) ? 1 : 0);
