const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const logic = require("../dist/logic.js");
const editorial = require("../dist/editorial.js");
const root = path.resolve(__dirname,"..");
const read = p => JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const frameworks = read("content/frameworks.json");
const dir = "content/entries";
const entries = Object.fromEntries(fs.readdirSync(path.join(root,dir)).map(file => {
  const e=read(dir+"/"+file);return [e.id,e];
}));
function claim(entry, ref) {
  const [owner, id]=ref.includes("/")?ref.split("/"):[entry.id,ref];
  return entries[owner].claims.find(c=>c.id===id);
}
for(const entry of Object.values(entries)) {
  for(const route of entry.routes||[]) {
    test(entry.id+" / "+route.id+" follows and each displayed premise has a countermodel when dropped",()=>{
      const premises=route.premises.map(id=>claim(entry,id).formula);
      const target=claim(entry,route.target).formula;
      const framework=frameworks[entry.framework];
      assert.equal(logic.consequence(framework,premises,target).kind,"follows");
      for(let i=0;i<premises.length;i++){
        const rest=premises.filter((_,j)=>j!==i);
        const result=logic.consequence(framework,rest,target);
        assert.equal(result.kind,"countermodel");
        assert.ok(rest.every(f=>logic.holds(f,result.witness)));
        assert.equal(logic.holds(target,result.witness),false);
      }
    });
  }
}
test("one irreducible conflict is distinct from vacuous entailment",()=>{
  const fw=frameworks["action-case-v1"];
  const choices=["R",["not","A"],["implies","R","A"],"D"].map(formula=>({formula}));
  assert.deepEqual(logic.conflictCore(fw,choices),choices.slice(0,3));
  assert.equal(logic.consequence(fw,choices.map(c=>c.formula),"R").kind,"conflict");
  assert.ok(logic.models(fw,["R",["not","A"],["implies","E",["not","R"]]]).length);
  assert.throws(()=>logic.holds("not-a-variable",{}));
});
test("finite action reading requires the cross-paper bridge",()=>{
  const fw=frameworks["action-case-v1"];
  const selected=["R","D",["implies","D",["not","F"]],["implies","R","A"]];
  assert.ok(logic.models(fw,selected).length);
  assert.equal(logic.models(fw,[...selected,["implies","A","F"]]).length,0);
});
test("public contribution survives GitHub formatting and its replies stay attached",async t=>{
  const key="alternate-possibilities@v1/claim/blocked";
  const u=new URL(editorial.draftURL(key,"Correction","A claim","My alternative\nreading","§IV"));
  const body=u.searchParams.get("body");
  assert.equal(editorial.targetOf(body.replaceAll("\n","\r\n")),key);
  assert.equal(editorial.targetOf("unrelated issue"),null);
  assert.equal(editorial.targetOf("Atlas target: ../../other"),null);
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>String(url).includes("/comments")?
    [{id:5,user:{login:"reader2"},body:"An opposing view"}]:[
      {number:12,title:"Alternate reading",body,user:{login:"reader"},comments:1,state:"open"},
      {number:13,title:"ordinary",body:"not an atlas record"}, {pull_request:{},body}
    ]}));
  const items=await editorial.load("open");
  assert.equal(items.length,1);
  const packet=await editorial.packet(items);
  assert.match(packet,/## alternate-possibilities@v1\/claim\/blocked/);
  assert.match(packet,/> My alternative\n> reading/);
  assert.match(packet,/> An opposing view/);
});
