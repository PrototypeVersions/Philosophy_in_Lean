/* Private data never enters a URL or contribution request. */
const AtlasWorkspace = (() => {
  const {h,p,link,button,heading,sectionTitle,fullKey,entryUrl} = Atlas;
  const key = "philosophy-atlas.workspace.v1";
  const blank = () => ({version:1, choices:{}, maps:[]});
  const catalog = new Map();
  for (const entry of Object.values(ATLAS.entries)) {
    for (const claim of entry.claims) catalog.set(fullKey(entry,claim), {entry,claim});
  }
  let fallback = blank(), volatile = false, selectedMap = "", statusText="";
  const roles = ["Premise","Conclusion","Objection","Reply","Interpretive assumption"];
  const attitudes = ["accept","deny","suspend"];
  const validKey = /^[a-z0-9-]+@v[1-9][0-9]*\/claim\/[a-z0-9-]+$/;
  const validId = x => typeof x==="string" && /^[a-zA-Z0-9-]{1,80}$/.test(x);
  const short = (x,n) => typeof x==="string" && x.length<=n;
  const freshId = () => typeof crypto.randomUUID==="function" ? crypto.randomUUID() : Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
  function validate(db) {
    if(db?.version!==1 || !db.choices || typeof db.choices!=="object" || Array.isArray(db.choices) || !Array.isArray(db.maps))throw Error("Unknown workspace format.");
    for(const [k,v] of Object.entries(db.choices))if(!validKey.test(k)||!attitudes.includes(v))throw Error("Invalid commitment in backup.");
    const mapIds=new Set();
    for(const m of db.maps){
      if(!m || !validId(m.id)||mapIds.has(m.id)||!short(m.title,200)||!m.title.trim()||!short(m.source,1600)||!Array.isArray(m.nodes))throw Error("Invalid draft map.");
      mapIds.add(m.id);
      const nodeIds=new Set();
      for(const n of m.nodes){
        if(!n || !validId(n.id)||nodeIds.has(n.id)||!short(n.text,4000)||!n.text.trim()||!roles.includes(n.role)||!short(n.locator,600)||!Array.isArray(n.from)||!n.from.every(i=>nodeIds.has(i)))throw Error("Invalid statement or dependency in draft.");
        nodeIds.add(n.id);
      }
    }
    return db;
  }
  function read() {
    if(volatile)return fallback;
    let raw;
    try{raw=localStorage.getItem(key)}catch{volatile=true;return fallback}
    if(!raw)return fallback;
    try{fallback=validate(JSON.parse(raw));return fallback}
    catch{volatile=true;statusText="The saved workspace could not be read. This session is separate; the stored copy is preserved.";return fallback}
  }
  function update(change) {
    const db=structuredClone(read());change(db);validate(db);fallback=db;
    if(!volatile){try{localStorage.setItem(key,JSON.stringify(db))}catch{volatile=true}}
    return db;
  }
  function attitude(k, callback) {
    const labels={accept:"Accept",deny:"Deny",suspend:"Suspend judgment"};
    const el=h("select",{"aria-label":"My position on "+(catalog.get(k)?.claim.title || k)},h("option",{value:""},"Unrecorded"),
      attitudes.map(v=>h("option",{value:v},labels[v])));
    el.value=read().choices[k] || "";
    const notice=h("span",{class:"note",role:"status"});
    el.onchange=()=>{update(db=>{if(el.value)db.choices[k]=el.value;else delete db.choices[k]});
      notice.textContent=volatile?"Session only · export to keep.":"Saved on this device.";if(callback)callback()};
    return h("div",{class:"smalllinks"},h("label",{},"My position ",el),notice);
  }
  function consistency(db) {
    const blocks=[];
    for(const [id,fw] of Object.entries(ATLAS.frameworks)){
      const choices=[];
      for(const [k,stance] of Object.entries(db.choices)){
        const rec=catalog.get(k);
        if(rec?.entry.framework===id && rec.claim.formula && stance!=="suspend"){
          choices.push({record:rec,stance,formula:stance==="deny"?["not",rec.claim.formula]:rec.claim.formula});
        }
      }
      if(!choices.length)continue;
      const models=AtlasLogic.models(fw,choices.map(x=>x.formula));
      const core=models.length?[]:AtlasLogic.conflictCore(fw,choices);
      blocks.push(h("div",{class:"panel"},h("h3",{},fw.title),p(fw.description,"note"),
        models.length?h("div",{class:"result"},h("strong",{},"These selections have a common valuation."),
          p(models.length+" valuations fit this fragment."),Atlas.witness(fw,models[0])):
          h("div",{class:"result warning"},h("strong",{},"These selections conflict under this reading."),
            p("One minimal conflicting set is listed below. Removing any one member resolves this set; other conflicts may remain."),
            h("ul",{},core.map(x=>h("li",{},x.stance+" · ",link(x.record.claim.title,entryUrl(x.record.entry)+"/claim/"+x.record.claim.id)))))));
    }
    return blocks.length?blocks:[p("Choose Accept or Deny on a claim with a formal translation to test it here.","empty")];
  }
  function commitments(db) {
    const records=Object.entries(db.choices);
    const content=h("div",{});
    for(const [k,v] of records){
      const rec=catalog.get(k);
      const desc=!rec?"Earlier or unavailable revision":v==="suspend"?"Judgment suspended":rec.claim.formula?"Included in "+ATLAS.frameworks[rec.entry.framework].title:"Recorded for study · outside the finite checker";
      content.append(h("div",{class:"panel"},p(desc,"role"),rec?link(rec.claim.title,entryUrl(rec.entry)+"/claim/"+rec.claim.id):p(k),
        attitude(k,()=>Atlas.render())));
    }
    if(!records.length)content.append(p("Your reading list is empty. Open an argument and record your position beside a claim."),link("Browse the index →","#/"));
    return h("section",{},sectionTitle("My commitments"),content,h("h3",{},"Compatibility check"),...consistency(db));
  }
  function editor(db) {
    const area=h("section",{},sectionTitle("Private argument maps"),
      p("Map a paper or your own argument. Connect a statement to the earlier steps it draws on. Drafts remain interpretive until a formal translation is supplied.","note"));
    const titleBox=h("input",{type:"text",required:"",maxlength:200,placeholder:"Title of argument"});
    const add=h("form",{class:"toolbar"},h("label",{},"New map",titleBox),h("button",{type:"submit"},"Create map"));
    add.onsubmit=ev=>{ev.preventDefault();if(!titleBox.value.trim())return;const id=freshId();
      update(data=>data.maps.push({id,title:titleBox.value.trim(),source:"",nodes:[]}));selectedMap=id;Atlas.render()};
    area.append(add);
    if(!db.maps.length)return area;
    const m=db.maps.find(x=>x.id===selectedMap) || db.maps[0];selectedMap=m.id;
    const pick=h("select",{},db.maps.map(x=>h("option",{value:x.id},x.title)));pick.value=m.id;pick.onchange=()=>{selectedMap=pick.value;Atlas.render()};
    const mutate=fn=>{update(data=>{const live=data.maps.find(x=>x.id===m.id);if(!live)throw Error("Draft moved. Reload the workspace.");fn(live)});Atlas.render()};
    const name=h("input",{type:"text",required:"",maxlength:200,value:m.title});
    const src=h("input",{type:"text",maxlength:1600,value:m.source,placeholder:"Paper, edition, DOI or source link"});
    const meta=h("form",{class:"formgrid"},h("label",{},"Map title",name),h("label",{},"Source",src),h("div",{},h("button",{type:"submit"},"Save map details")));
    meta.onsubmit=ev=>{ev.preventDefault();if(name.value.trim())mutate(x=>{x.title=name.value.trim();x.source=src.value.trim()})};
    const box=h("div",{class:"panel"},h("label",{},"Open map",pick),h("details",{},h("summary",{},"Edit title and source"),meta));
    if(m.source)box.append(p(m.source,"note"));
    function nodeForm(node,previous) {
      const kind=h("select",{},roles.map(role=>h("option",{},role)));kind.value=node?.role||"Premise";
      const words=h("textarea",{required:"",maxlength:4000});words.value=node?.text||"";
      const loc=h("input",{type:"text",maxlength:600,value:node?.locator||""});
      const deps=previous.map(n=>({n,check:h("input",{type:"checkbox",...(node?.from.includes(n.id)?{checked:""}:{})})}));
      const form=h("form",{class:"formgrid"},h("label",{},"Role",kind),h("label",{},"Statement",words),h("label",{},"Passage or page (optional)",loc),
        deps.length?h("fieldset",{},h("legend",{},"Connected earlier statements"),deps.map(({n,check})=>h("label",{class:"checkline"},check,n.text))):null,
        h("div",{},h("button",{class:"primary",type:"submit"},node?"Save statement":"Add statement")));
      form.onsubmit=ev=>{ev.preventDefault();if(!words.value.trim())return;mutate(x=>{
        const old=node?x.nodes.find(n=>n.id===node.id):null;
        if(node&&!old)throw Error("Statement changed. Reload the workspace.");
        const record={id:node?.id||freshId(),text:words.value.trim(),role:kind.value,locator:loc.value.trim(),from:deps.filter(d=>d.check.checked).map(d=>d.n.id)};
        if(old)Object.assign(old,record);else x.nodes.push(record);
      })};return form;
    }
    m.nodes.forEach((n,i)=>box.append(h("article",{class:"draftnode"},p(n.role,"role"),p(n.text),n.locator?p(n.locator,"meta"):null,
      n.from.length?h("details",{},h("summary",{},"Connected statements ("+n.from.length+")"),h("ul",{},n.from.map(id=>h("li",{},m.nodes.find(v=>v.id===id).text)))):null,
      h("details",{},h("summary",{},"Edit statement"),nodeForm(n,m.nodes.slice(0,i))),
      button("Remove statement",()=>{if(confirm("Remove this statement and its links from this private draft?"))mutate(x=>{x.nodes=x.nodes.filter(y=>y.id!==n.id);x.nodes.forEach(y=>{y.from=y.from.filter(id=>id!==n.id)})})}))));
    box.append(h("h3",{},"Add a statement"),nodeForm(null,m.nodes));area.append(box);
    return area;
  }
  function page() {
    const db=read(), message=p(statusText,"status");message.setAttribute("role","status");
    const file=h("input",{type:"file",accept:".json,application/json"});
    file.onchange=async()=>{
      if(!file.files.length)return;
      try{
        const data=validate(JSON.parse(await file.files[0].text()));
        if(!confirm("Replace this device’s workspace with the selected backup?"))return;
        update(x=>{x.choices=data.choices;x.maps=data.maps});statusText="Workspace restored.";Atlas.render();
      }catch(err){message.textContent="Import failed. "+err.message}
      finally{file.value=""}
    };
    return [heading("My workspace","Keep your commitments and draft arguments together. This workspace is private to this browser."),
      h("div",{class:"narrow"},volatile?p("Browser storage is unavailable. Download a backup to keep this session.","warning result"):null,message,
        commitments(db),editor(db),h("section",{},sectionTitle("Back up this workspace"),
          p("A backup contains all of your private maps and recorded commitments. Restoring a backup replaces this device’s current workspace.","note"),
          button("Download private backup",()=>Atlas.download("atlas-workspace.json",JSON.stringify(read(),null,2),"application/json")),h("label",{},"Restore from JSON",file)))];
  }
  return {attitude,page};
})();
window.addEventListener("storage",event=>{
  if(event.key==="philosophy-atlas.workspace.v1" && location.hash.startsWith("#/entry/")) Atlas.render();
});
