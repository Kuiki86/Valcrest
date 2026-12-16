import {createBookCatalog} from './book-catalog.mjs';
const fixture={
  "titles": [
    {
      "id": "f_lucis",
      "name": "Liber Lucis",
      "pages": [
        {
          "id": "p1",
          "text": "Grundtext"
        }
      ],
      "secrets": [
        {
          "id": "lucis:shared",
          "pageId": "p1",
          "text": "Gemeinsames Geheimnis",
          "reward": {
            "kind": "hint",
            "id": "hint-1"
          }
        }
      ]
    },
    {
      "id": "f_herbar",
      "name": "Herbarium",
      "pages": [
        {
          "id": "p1",
          "text": "Pflanzen"
        }
      ],
      "secrets": []
    }
  ],
  "editions": [
    {
      "id": "lucis:exemplar-a",
      "titleId": "f_lucis",
      "name": "Sonderausgabe",
      "pages": [
        {
          "id": "p2",
          "text": "Notizen"
        }
      ],
      "secrets": [
        {
          "id": "lucis:unique",
          "pageId": "p2",
          "text": "Besonderes Geheimnis",
          "reward": {
            "kind": "echo",
            "id": "echo-1"
          }
        }
      ]
    }
  ]
};
function runTests(create,fixture){
 const assert=(cond,msg)=>{if(!cond)throw Error(msg);};
 const c=create(fixture),a={uid:"a",def:"f_lucis"},b={uid:"b",def:"f_lucis"},e={uid:"e",def:"f_lucis",editionId:"lucis:exemplar-a"};let n=0;
 const test=(cond,msg)=>{assert(cond,msg);n++;};
 test(c.project(a).pages[0].annotations.length===0,"hidden by default");
 test(!JSON.stringify(c.project(e)).includes("lucis:unique"),"no hidden identifier");
 test(!JSON.stringify(c.project(e)).includes("echo-1"),"no hidden reward");
 test(c.project(a,["lucis:shared"]).pages[0].annotations[0].text==="Gemeinsames Geheimnis","known shared");
 test(c.project(b,["lucis:shared"]).pages[0].annotations.length===1,"shared across copies");
 test(c.project(e,["lucis:shared"]).pages[0].annotations.length===1,"shared in edition");
 test(c.project(e,["lucis:unique"]).pages[1].annotations.length===1,"known edition");
 test(c.lookupPrivate(a,"lucis:unique")===null,"ordinary copy cannot resolve edition secret");
 test(c.lookupPrivate(e,"lucis:unique").scope==="edition","edition resolution");
 test(c.project({...e,def:"f_herbar"})===null,"wrong edition binding");
 test(c.project({...e,editionId:"missing"})===null,"unknown edition");
 test(c.project({...a,uid:""})===null,"invalid uid");
 test(c.project(a,["lucis:shared","lucis:shared"]).pages[0].annotations.length===1,"duplicate evidence projects once");
 test(c.project(a,["unknown"]).pages[0].annotations.length===0,"unknown evidence ignored");
 test(c.project(a,{} )===null,"invalid evidence");
 const copy=c.lookupPrivate(e,"lucis:unique");copy.reward.id="changed";
 test(c.lookupPrivate(e,"lucis:unique").reward.id==="echo-1","no mutable catalog exposure");
 const f=JSON.parse(JSON.stringify(fixture));f.editions[0].secrets[0].id="lucis:shared";let rejected=false;try{create(f)}catch{rejected=true}
 test(rejected,"duplicate IDs rejected");
 const g=JSON.parse(JSON.stringify(fixture));g.titles[0].secrets[0].pageId="missing";rejected=false;try{create(g)}catch{rejected=true}
 test(rejected,"unknown page rejected");
 return n;
}
console.log(`${runTests(createBookCatalog,fixture)} book projection tests passed`);
