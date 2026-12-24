// Serve o harness (GET /) e arquivos de .local/bateria (GET /nome.json); recebe exportações (POST /nome.json). Porta 30556.
const http=require("http"),fs=require("fs");
http.createServer((q,s)=>{s.setHeader("Access-Control-Allow-Origin","*");
 const nome=(q.url.slice(1).split("?")[0].replace(/[^a-z0-9.-]/gi,""));
 if(q.method==="POST"){let b="";q.on("data",d=>b+=d);q.on("end",()=>{fs.writeFileSync(".local/bateria/"+(nome||"post.json"),b);s.end("ok")});return}
 if(nome&&fs.existsSync(".local/bateria/"+nome)){s.setHeader("Content-Type","application/json");s.end(fs.readFileSync(".local/bateria/"+nome));return}
 s.setHeader("Content-Type","text/javascript");s.end(fs.readFileSync("scripts/bateria-harness.js"))}).listen(30556);
