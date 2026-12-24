import { fail, integer, list } from "../data-validation.js";
export const PILOT_LIMITS=Object.freeze({bytes:262144,effects:256,receipts:256,contributions:256,nodes:24000,depth:16});
/** Dados locais simples, nunca proxies de código não confiável. Inspeciona antes de copiar/serializar. */
export function canonicalData(input:unknown):string {
 let nodes=0,bytes=0;const active=new Set<object>(),encoder=new TextEncoder();
 const charge=(s:string)=>{bytes+=encoder.encode(s).length;if(bytes>PILOT_LIMITS.bytes)fail("pilot-bytes","$","Agregado excede 256 KiB UTF-8; não truncar.");};
 function visit(v:unknown,depth:number):void {
  if(++nodes>PILOT_LIMITS.nodes||depth>PILOT_LIMITS.depth)fail("pilot-complexity","$","Orçamento estrutural excedido.");
  if(v===null||typeof v==="boolean"){charge(String(v));return;}
  if(typeof v==="number"){charge(String(integer(v,"$")));return;}
  if(typeof v==="string"){if(v.length>1024)fail("pilot-text","$","Texto excessivo.");charge(JSON.stringify(v));return;}
  if(!v||typeof v!=="object"||active.has(v))fail("pilot-data","$","Dado não serializável ou cíclico.");
  active.add(v);
  if(Array.isArray(v)){const a=list(v,"$",256);charge("[]"+",".repeat(Math.max(0,a.length-1)));for(const x of a)visit(x,depth+1);}
  else {
   if(![Object.prototype,null].includes(Object.getPrototypeOf(v)))fail("pilot-data","$","Objeto não simples.");
   const keys=Reflect.ownKeys(v);if(keys.length>32)fail("pilot-complexity","$","Campos excessivos.");
   charge("{}"+",".repeat(Math.max(0,keys.length-1)));
   for(const key of keys){if(typeof key!=="string"||key.length>128||["__proto__","constructor","prototype"].includes(key))fail("pilot-data","$","Campo perigoso.");
    const d=Object.getOwnPropertyDescriptor(v,key)!;if(!Object.hasOwn(d,"value")||!d.enumerable)fail("pilot-accessor","$","Acessores/campos ocultos proibidos.");
    charge(JSON.stringify(key)+":");visit(d.value,depth+1);
   }
  }
  active.delete(v);
 }
 visit(input,0);
 function sorted(v:unknown):unknown {if(Array.isArray(v))return v.map(sorted);if(v&&typeof v==="object")return Object.fromEntries(Object.keys(v).sort().map(k=>[k,sorted((v as Record<string,unknown>)[k])]));return v;}
 return JSON.stringify(sorted(input));
}
