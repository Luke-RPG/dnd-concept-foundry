// Retoque de WebP sem IA (uso do mantenedor, não entra no pacote). Usa o Edge instalado (decodifica e recodifica WebP q95 por canvas).
//   node scripts/icones/retocar-webp.mjs <ops.json>
// ops.json = lista de operações; cada uma: { "arq": "armas/azagaia.webp", ...ops }  (caminho relativo a assets/icones; sobrescreve o arquivo; faz cópia do original em <pasta-bak> se "bak" for passado na linha de comando como 2º argumento)
// Operações (aplicadas nesta ordem):
//   "apagarRetangulos": [[x0,y0,x1,y1], ...]   frações 0..1 da imagem: apaga (alfa 0, ou preto se a imagem for opaca) o retângulo
//   "manterRetangulo": [x0,y0,x1,y1]            frações: apaga tudo FORA do retângulo (recorta pedaço solto da borda)
//   "removerPedacos": true                      mantém só o maior objeto conectado (alfa>40 ou luminância>28 em imagem opaca) mais os que tocam >=5% da área dele; apaga o resto
//   "reenquadrar": { "margem": 0.08 }           recorta ao objeto (bbox do desenho), centraliza com margem igual (fração) e reescala ao tamanho original (quadrado)
//   "contraste": 1.15, "saturacao": 1.2         ajuste simples (multiplicadores; 1 = nada)
//   "gama": 0.8                               < 1 clareia os tons escuros (só RGB; alfa intacto)
//   "transformar": { "escala": 0.94, "dx": -0.02, "dy": -0.04 }   reduz/aumenta o desenho em torno do centro e desloca (frações da imagem; dy negativo = para cima); roda por último
//   "limparHalo": true                          zera alfa < 24 e escurece a franja (alfa 24..80 → alfa*0.6)
// Escreve também <saida>/antes-depois-NN.png? não: use `ampliar` do revisao-pranchas.mjs para ver o resultado.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn, spawnSync } from "node:child_process";
const RAIZ = path.resolve(import.meta.dirname, "../.."); const BASE = path.join(RAIZ, "assets/icones");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const [opsFile, bakDir] = process.argv.slice(2);
if (!opsFile || !EDGE) { console.error("uso: node retocar-webp.mjs <ops.json> [pasta-bak]"); process.exit(1); }
const ops = JSON.parse(fs.readFileSync(opsFile, "utf8"));
const PAGINA = `<!doctype html><meta charset=utf-8><body><script>
const OPS = __OPS__;
function px(img){const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);return {c,g,W:c.width,H:c.height,d:g.getImageData(0,0,c.width,c.height)};}
(async()=>{const rel=[];for(const op of OPS){try{
 const img=new Image();img.src='/img/'+op.arq+'?'+Math.random();await img.decode();
 let {c,g,W,H,d}=px(img);let data=d.data;let alfa=false;for(let i=3;i<data.length;i+=4)if(data[i]<200){alfa=true;break;}
 const limpa=(x0,y0,x1,y1)=>{for(let y=Math.max(0,y0|0);y<Math.min(H,y1|0);y++)for(let x=Math.max(0,x0|0);x<Math.min(W,x1|0);x++){const i=(y*W+x)*4;data[i]=data[i+1]=data[i+2]=0;data[i+3]=alfa?0:255;}};
 const fgf=(i)=>alfa?data[i+3]>40:(0.299*data[i]+0.587*data[i+1]+0.114*data[i+2])>28;
 for(const r of op.apagarRetangulos||[])limpa(r[0]*W,r[1]*H,r[2]*W,r[3]*H);
 if(op.manterRetangulo){const r=op.manterRetangulo;limpa(0,0,W,r[1]*H);limpa(0,r[3]*H,W,H);limpa(0,0,r[0]*W,H);limpa(r[2]*W,0,W,H);}
 if(op.limparHalo){for(let i=0;i<data.length;i+=4){const a=data[i+3];if(a<24)data[i+3]=0;else if(a<80)data[i+3]=Math.round(a*0.6);}}
 if(op.removerPedacos){const lab=new Int32Array(W*H);const comps=[];const st=[];for(let s=0;s<W*H;s++){if(lab[s]||!fgf(s*4))continue;const id=comps.length+1;let area=0;st.push(s);lab[s]=id;while(st.length){const p=st.pop();area++;const x=p%W;for(const q of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){if(q<0||q>=W*H||lab[q]||!fgf(q*4))continue;lab[q]=id;st.push(q);}}comps.push(area);}
  if(comps.length){const mx=Math.max(...comps);for(let p=0;p<W*H;p++){const id=lab[p];if(id&&comps[id-1]<mx*0.05){const i=p*4;data[i]=data[i+1]=data[i+2]=0;data[i+3]=alfa?0:255;}}}}
 if(op.gama){const lut=new Uint8Array(256);for(let v=0;v<256;v++)lut[v]=Math.round(255*Math.pow(v/255,op.gama));for(let i=0;i<data.length;i+=4){data[i]=lut[data[i]];data[i+1]=lut[data[i+1]];data[i+2]=lut[data[i+2]];}}
 if(op.contraste||op.saturacao){const k=op.contraste||1,s=op.saturacao||1;for(let i=0;i<data.length;i+=4){let r=data[i],gg=data[i+1],b=data[i+2];const l=0.299*r+0.587*gg+0.114*b;r=l+(r-l)*s;gg=l+(gg-l)*s;b=l+(b-l)*s;data[i]=Math.max(0,Math.min(255,(r-128)*k+128));data[i+1]=Math.max(0,Math.min(255,(gg-128)*k+128));data[i+2]=Math.max(0,Math.min(255,(b-128)*k+128));}}
 g.putImageData(d,0,0);
 let out=c;
 if(op.reenquadrar){let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(fgf((y*W+x)*4)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1>=0){const m=op.reenquadrar.margem??0.08;const bw=x1-x0+1,bh=y1-y0+1,lado=Math.max(bw,bh)/(1-2*m);const o=document.createElement('canvas');o.width=W;o.height=H;const og=o.getContext('2d');if(!alfa){og.fillStyle='#000';og.fillRect(0,0,W,H);}const esc=W/lado;og.imageSmoothingQuality='high';og.drawImage(c,x0,y0,bw,bh,(W-bw*esc)/2,(H-bh*esc)/2,bw*esc,bh*esc);out=o;}}
 if(op.transformar){const t=op.transformar,e=t.escala??1;const o=document.createElement('canvas');o.width=W;o.height=H;const og=o.getContext('2d');if(!alfa){og.fillStyle='#000';og.fillRect(0,0,W,H);}og.imageSmoothingQuality='high';og.drawImage(out,0,0,W,H,(W-W*e)/2+(t.dx??0)*W,(H-H*e)/2+(t.dy??0)*H,W*e,H*e);out=o;}
 const blob=await new Promise(r=>out.toBlob(r,'image/webp',0.95));
 await fetch('/out/'+op.arq,{method:'PUT',body:blob});rel.push({arq:op.arq,ok:true,bytes:blob.size});
}catch(e){rel.push({arq:op.arq,erro:String(e)});}}
await fetch('/fim',{method:'POST',body:JSON.stringify(rel)});})();
</script>`;
let fim; const espera = new Promise((ok) => (fim = ok));
const srv = http.createServer((q, s) => {
  const u = new URL(q.url, "http://x");
  if (u.pathname === "/") { s.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return s.end(PAGINA.replace("__OPS__", () => JSON.stringify(ops))); }
  if (u.pathname.startsWith("/img/")) { const f = path.join(BASE, decodeURIComponent(u.pathname.slice(5))); if (!f.startsWith(BASE) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "Content-Type": "image/webp", "Cache-Control": "no-store" }); return fs.createReadStream(f).pipe(s); }
  if (q.method === "PUT" && u.pathname.startsWith("/out/")) { const c = []; q.on("data", (d) => c.push(d)); q.on("end", () => { const rel = decodeURIComponent(u.pathname.slice(5)); const f = path.join(BASE, rel); if (!f.startsWith(BASE) || !fs.existsSync(f)) { s.writeHead(400); return s.end(); } if (bakDir) { const b = path.join(bakDir, rel); fs.mkdirSync(path.dirname(b), { recursive: true }); if (!fs.existsSync(b)) fs.copyFileSync(f, b); } fs.writeFileSync(f, Buffer.concat(c)); s.end("ok"); }); return; }
  if (u.pathname === "/fim") { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => { s.end("ok"); fim(b); }); return; }
  s.writeHead(404); s.end();
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const tmp = fs.mkdtempSync(path.join(process.env.TEMP ?? ".", "retoque-"));
const filho = spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${tmp}`, `http://127.0.0.1:${srv.address().port}/`], { stdio: "ignore" });
const t = setTimeout(() => { console.error("sem resposta em 5 min"); spawnSync("taskkill", ["/PID", String(filho.pid), "/T", "/F"], { stdio: "ignore" }); process.exit(2); }, 300000);
const r = JSON.parse(await espera); clearTimeout(t);
spawnSync("taskkill", ["/PID", String(filho.pid), "/T", "/F"], { stdio: "ignore" });
for (const x of r) console.log(x.erro ? "ERRO " + x.arq + " " + x.erro : "ok " + x.arq + " " + x.bytes + " B");
process.exit(r.some((x) => x.erro) ? 1 : 0);
