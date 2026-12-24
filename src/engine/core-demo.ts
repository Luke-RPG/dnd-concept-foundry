import type { ActorData } from "../data/contracts.js";
import type { ModifierContribution } from "./modifiers/contracts.js";
import { deriveActorWithFormulas } from "./formulas/integration.js";
import { makeCheckWithModifiers } from "./modifiers/integration.js";
/** Dados fictícios explícitos. Nunca cria Actor, Item, efeito ou recurso persistido. */
export function createCoreDemo(){
 const data:ActorData={schemaVersion:1,bbaMode:"auto",hpMode:"manual",hpGrants:[],direct:{bbaSubtype:0,bbaOther:0,fortitude:0,reflex:0,will:0,hpOther:0,hpOtherSource:"",hpConApplications:0,hpConSource:""},identity:{race:"Demo",subtype:"",className:"Demo",level:5,size:"medium",alignment:"",background:"",vision:"",tags:"",height:"",bodyWeight:""},
 abilities:{str:{base:16},dex:{base:14},con:{base:18},int:{base:10},wis:{base:12},cha:{base:8}},bases:{bba:null,fortitude:3,reflex:1,will:2,armor:0,shield:0,naturalArmor:0,deflection:0,luck:0,hp:20,hitDice:5,hitDie:"d8",speed:null},hp:{current:17},stamina:{current:8},inept:{physical:0,mental:0,social:0},skills:[{id:"demo.skill",name:"Perícia demo",ability:"dex",trained:false,ranks:3,base:0,notes:"Demo"}],resources:[],biography:"Fixture fictícia do Concept Core.",combat:{dead:false,critImmune:false,temp:[],rdAmount:0,rdExcept:"",immune:"",vulnerable:"",resist:"",extraAttacks:0,twoWeapon:"off"}};
 function entry(id:string,value:number,selector:ModifierContribution["selector"]="ability.str.score"){
  const phase=selector.startsWith("check.")?"check" as const:"stat" as const;
  const contribution:ModifierContribution={id,definitionId:"demo.definition",instanceId:"demo.instance",ruleId:"demo.rule",label:"Bônus demonstrativo "+value,selector,phase,value,bonusType:selector.startsWith("check.")?"luck":"enhancement",activation:{state:"active"},policy:{mode:"default"},reference:{kind:"demo",contentId:"demo.rule"}};
  return {contribution,context:{subjectId:"demo.actor",selector,phase,facts:{}},partition:"separate" as const};
 }
 const entries=[entry("demo.str4",4),entry("demo.str2",2)];const integration={subjectId:"demo.actor",entries};
 const result=deriveActorWithFormulas(data,integration);
 const check=makeCheckWithModifiers(data,{kind:"skill",skillId:"demo.skill"},{mode:"normal",situational:0,dc:null},{subjectId:"demo.actor",entries:[{...entry("demo.context",2,"check.skill"),check:{kind:"skill",skillId:"demo.skill",ability:"dex"}}]});
 return {kind:"demo" as const,data,fixtureIntegration:integration,...result,contextualCheck:check};
}
