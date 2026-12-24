// PNG -> WebP para os assets da ficha (uso do mantenedor). Usa o Edge instalado (canvas), sem dependências.
//   node scripts/ficha/png-para-webp.mjs <jobs.json>
// jobs = [{ "src": "C:/.../x.png", "dst": "cab-vitral.webp" (relativo a assets/ficha), "w": 1400 (largura final), "q": 0.82, "aparar": 0.06? (recorta a margem preta; limiar de luminância 0-1), "margem": 4 (px) }]
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn, spawnSync } from "node:child_process";
const RAIZ = path.resolve(import.meta.dirname, "../.."); const BASE = path.join(RAIZ, "assets/ficha");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const jobs = JSON.parse(fs.readFileSync(process.argv[2], "utf8")); fs.mkdirSync(BASE, { recursive: true });
const PAGINA = `<!doctype html><meta charset=utf-8><body><script>
const JOBS = __JOBS__;
(async()=>{const rel=[];for(let n=0;n<JOBS.length;n++){const j=JOBS[n];try{
 const img=new Image();img.src='/src/'+n;await img.decode();const W=img.naturalWidth,H=img.naturalHeight;
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
 if(j.fundoTransparente!=null){const im=g.getImageData(0,0,W,H),d=im.data,lim=j.fundoTransparente*255,vis=new Uint8Array(W*H),pil=[];const lum=i=>0.299*d[i*4]+0.587*d[i*4+1]+0.114*d[i*4+2];
  const sem=[[0,0],[W-1,0],[0,H-1],[W-1,H-1],...(j.sementes||[]).map(([fx,fy])=>[Math.round(fx*W),Math.round(fy*H)])];
  for(const [x,y] of sem){const i=y*W+x;if(!vis[i]&&lum(i)<=lim){vis[i]=1;pil.push(i);}}
  while(pil.length){const i=pil.pop(),x=i%W,y=(i-x)/W;d[i*4+3]=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const k=ny*W+nx;if(!vis[k]&&lum(k)<=lim){vis[k]=1;pil.push(k);}}}
  g.putImageData(im,0,0);}
 let sx=0,sy=0,sw=W,sh=H;
 if(j.aparar!=null){const a=g.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;const lim=j.aparar*255;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const l=(j.fundoTransparente!=null&&a[i+3]===0)?0:0.299*a[i]+0.587*a[i+1]+0.114*a[i+2];if(l>lim){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
  const m=j.margem??4;if(x1>=0){sx=Math.max(0,x0-m);sy=Math.max(0,y0-m);sw=Math.min(W,x1+m+1)-sx;sh=Math.min(H,y1+m+1)-sy;}}
 const ow=j.w,oh=Math.round(sh*ow/sw);let cur=c,rx=sx,ry=sy,rw=sw,rh=sh;
 while(rw/2>ow){const t=document.createElement('canvas');t.width=Math.round(rw/2);t.height=Math.round(rh/2);const tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(cur,rx,ry,rw,rh,0,0,t.width,t.height);cur=t;rx=0;ry=0;rw=t.width;rh=t.height;}
 const o=document.createElement('canvas');o.width=ow;o.height=oh;const og=o.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(cur,rx,ry,rw,rh,0,0,ow,oh);
 const blob=await new Promise(r=>o.toBlob(r,'image/webp',j.q??0.82));
 await fetch('/out/'+n,{method:'PUT',body:blob});rel.push({dst:j.dst,ok:true,bytes:blob.size,dim:ow+'x'+oh});
}catch(e){rel.push({dst:j.dst,erro:String(e)});}}
await fetch('/fim',{method:'POST',body:JSON.stringify(rel)});})();
</script>`;
let fim; const espera = new Promise((ok) => (fim = ok));
const srv = http.createServer((q, s) => {
  const u = new URL(q.url, "http://x");
  if (u.pathname === "/") { s.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return s.end(PAGINA.replace("__JOBS__", () => JSON.stringify(jobs.map((j) => ({ ...j, src: undefined }))))); }
  if (u.pathname.startsWith("/src/")) { const j = jobs[+u.pathname.slice(5)]; s.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "no-store" }); return fs.createReadStream(j.src).pipe(s); }
  if (q.method === "PUT" && u.pathname.startsWith("/out/")) { const c = []; q.on("data", (d) => c.push(d)); q.on("end", () => { const j = jobs[+u.pathname.slice(5)]; const f = path.join(BASE, j.dst); if (!f.startsWith(BASE)) { s.writeHead(400); return s.end(); } fs.writeFileSync(f, Buffer.concat(c)); s.end("ok"); }); return; }
  if (u.pathname === "/fim") { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => { s.end("ok"); fim(b); }); return; }
  s.writeHead(404); s.end();
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const tmp = fs.mkdtempSync(path.join(process.env.TEMP ?? ".", "fw-"));
const filho = spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${tmp}`, `http://127.0.0.1:${srv.address().port}/`], { stdio: "ignore" });
const t = setTimeout(() => { console.error("sem resposta"); spawnSync("taskkill", ["/PID", String(filho.pid), "/T", "/F"], { stdio: "ignore" }); process.exit(2); }, 300000);
const r = JSON.parse(await espera); clearTimeout(t); spawnSync("taskkill", ["/PID", String(filho.pid), "/T", "/F"], { stdio: "ignore" });
for (const x of r) console.log(x.erro ? "ERRO " + x.dst + " " + x.erro : "ok " + x.dst + " " + x.bytes + " B " + x.dim);
process.exit(r.some((x) => x.erro) ? 1 : 0);
