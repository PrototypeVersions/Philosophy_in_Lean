const Atlas = (() => {
  const {entries, sources, frameworks} = ATLAS;
  const main = document.getElementById("main");
  const h = (tag, attrs={}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (value !== null && value !== undefined) node.setAttribute(key, String(value));
    }
    for (const child of children.flat(Infinity)) if (child !== null && child !== undefined) node.append(child);
    return node;
  };
  const link = (label, href, cls) => h("a",{href,class:cls},label);
  const button = (label, click, cls) => h("button",{type:"button",class:cls,onclick:click},label);
  const p = (s,cls) => h("p",{class:cls},s);
  const heading = (title,desc) => h("div",{class:"pagehead"},homeLink(),h("h1",{},title),p(desc,"lede"));
  const homeLink = () => link("← Argument index","#/","crumb");
  const entryUrl = e => "#/entry/" + e.id + "/v" + e.version;
  const targetKey = e => e.id + "@v" + e.version;
  const fullKey = (e,c) => targetKey(e) + "/claim/" + c.id;
  const basis = e => e.sources.map(id=>sources[id]).map(s=>s.author+(s.year?" · "+s.year:"")).slice(0,2).join(" / ");
  function ref(e, id) {
    const [owner, cid] = id.includes("/") ? id.split("/") : [e.id,id];
    const ent = entries[owner];
    return {entry:ent,claim:ent.claims.find(c=>c.id===cid)};
  }
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content],{type}));
    const a = link("Download",url); a.download=name; document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function sourceLine(id, locator) {
    const s=sources[id];
    return link(s.author+(s.year?" ("+s.year+")":"")+" · "+locator,s.url);
  }
  function sectionTitle(title){return h("h2",{class:"sectionbar"},title)}
  function contribution(key, title) {
    const kind=h("select",{},["Objection","Correction","Alternative reading","Source","Question"].map(x=>h("option",{},x)));
    const words=h("textarea",{required:"",maxlength:"2200",rows:3});
    const cite=h("input",{type:"text",maxlength:300});
    const form=h("form",{class:"formgrid"},h("label",{},"Contribution type",kind),
      h("label",{},"Your comment",words),h("label",{},"Source or passage (optional)",cite),
      p("This opens a public GitHub issue draft. Submit there to publish under your GitHub name. Editors may use AI to prepare revisions.","note"),
      h("div",{},h("button",{type:"submit"},"Prepare public contribution ↗")));
    form.onsubmit=ev=>{ev.preventDefault(); if(!words.value.trim()) return words.focus(); location.assign(AtlasEditorial.draftURL(key,kind.value,title,words.value.trim(),cite.value.trim()));};
    return h("details",{},h("summary",{},"Discuss or suggest a change"),form);
  }
  function indexPage() {
    const first=entries["alternate-possibilities"];
    const search=h("input",{type:"search",placeholder:"Search arguments, authors or claims",autocomplete:"off"});
    const area=h("select",{},h("option",{value:""},"All subjects"),[...new Set(Object.values(entries).map(e=>e.area))].sort().map(v=>h("option",{},v)));
    const count=p("","meta"); count.setAttribute("aria-live","polite");
    const rows=h("div",{});
    function filter() {
      const terms=search.value.trim().toLowerCase().split(/\s+/);
      const result=Object.values(entries).filter(e=>{
        const hay=[e.title,e.area,e.subtitle,e.summary,...e.claims.map(c=>c.title),...e.sources.flatMap(k=>[sources[k].author,sources[k].title])].join(" ").toLowerCase();
        return (!area.value || e.area===area.value) && terms.every(q=>hay.includes(q));
      });
      count.textContent=result.length + (result.length===1?" entry":" entries");
      rows.replaceChildren(...result.map(e=>h("a",{class:"indexrow",href:entryUrl(e)},h("div",{class:"meta"},e.area),
        h("div",{},h("h3",{},e.title),p(e.summary),h("small",{},basis(e))),h("span",{class:"arrow","aria-hidden":"true"},"↗"))));
      if(!result.length)rows.append(p("No entries match these filters.","empty"),button("Clear filters",()=>{search.value="";area.value="";filter();search.focus()}));
    }
    search.oninput=filter;area.onchange=filter;filter();
    return [h("div",{class:"hero"},h("div",{},p("Philosophy in Lean","eyebrow"),h("h1",{},"An atlas of arguments"),
      p("Trace an inference to its source. Change a premise and see which conclusions still follow.")),
      h("aside",{class:"feature"},p("Featured reading · Ethics","eyebrow"),h("h2",{},first.title),p(first.summary),link("Read the argument →",entryUrl(first)))),
      h("section",{},sectionTitle("Argument index"),h("div",{class:"toolbar"},h("label",{},"Search the index",search),h("label",{},"Subject",area)),count,rows)];
  }
  function witness(framework, world) {
    return h("details",{},h("summary",{},"Inspect one valuation"),h("ul",{},Object.entries(world).map(([k,v])=>
      h("li",{},h("strong",{},v?"True · ":"False · "),framework.atoms[k]))));
  }
  function claimCard(e,c) {
    const key=fullKey(e,c);
    const href=entryUrl(e)+"/claim/"+c.id;
    return h("article",{class:"claim",id:"claim-"+c.id},p(c.role,"role"),h("h3",{},c.title),p(c.detail),
      h("p",{class:"meta"},sourceLine(c.source,c.locator)),c.formula?h("p",{},h("code",{},AtlasLogic.notation(c.formula))):null,
      h("div",{class:"smalllinks"},link("Link to claim",href),AtlasWorkspace.attitude(key)),
      contribution(key,c.title));
  }
  function routeCard(e,r) {
    const framework=frameworks[e.framework];
    const target=ref(e,r.target).claim;
    const inputs=r.premises.map(v=>{
      const item=ref(e,v);
      const check=h("input",{type:"checkbox",checked:""});
      return {...item,check};
    });
    const output=h("div",{"aria-live":"polite"});
    function update() {
      const test=AtlasLogic.consequence(framework,inputs.filter(v=>v.check.checked).map(v=>v.claim.formula),target.formula);
      let label,detail;
      if(test.kind==="countermodel"){label="A counterexample is possible."; detail="In this interpretation every selected premise is true and the conclusion is false."}
      if(test.kind==="follows"){label="The conclusion follows.";detail="It holds in all "+test.count+" valuations satisfying the selected premises."}
      if(test.kind==="conflict"){label="The selected premises conflict.";detail="No valuation satisfies these premises together."}
      output.replaceChildren(h("div",{class:"result"+(test.kind==="follows"?"":" warning")},h("strong",{},label),p(detail),test.witness?witness(framework,test.witness):null));
    }
    for(const input of inputs)input.check.onchange=update;
    update();
    return h("article",{class:"route",id:"route-"+r.id},h("h3",{},r.title),
      h("fieldset",{},h("legend",{},"Assume for this inference"),inputs.map(v=>h("div",{},h("label",{class:"checkline"},v.check,v.claim.title),v.entry.id!==e.id?link("Read the linked premise",entryUrl(v.entry)+"/claim/"+v.claim.id):null))),
      p("Conclusion · "+target.title),output,p(r.note,"note"),
      h("details",{},h("summary",{},"Formal basis and scope"),p(framework.description),p("The browser exhaustively tests the displayed propositional fragment. The named Lean theorem proves the full-premise route."),
        link(r.theorem,"proofs/"+r.proof)),h("div",{class:"smalllinks"},link("Link to inference",entryUrl(e)+"/route/"+r.id)),
      contribution(targetKey(e)+"/route/"+r.id,r.title));
  }
  function entryPage(e) {
    const cards=e.claims.map(c=>claimCard(e,c));
    const aside=h("aside",{},h("section",{class:"asidebox"},h("h3",{},"Sources"),
      e.sources.map(id=>{const s=sources[id];return h("p",{},link(s.title,s.url),h("br"),h("small",{},s.author+(s.year?", "+s.year:"")+". "+s.publication));})),
      h("section",{class:"asidebox"},h("h3",{},"Related arguments"),e.related.map(x=>h("div",{},link(entries[x.id].title,entryUrl(entries[x.id])),p(x.reason,"note")))),
      h("section",{class:"asidebox"},h("h3",{},"Reconstruction"),p("Atlas editorial reconstruction · version "+e.version+". Independent scholarly review is open.","note"),
        link("Source record and history ↗",AtlasEditorial.web+"/commits/main/content/entries/"+e.id+".json"),contribution(targetKey(e),e.title)));
    return [homeLink(),h("div",{class:"pagehead"},p(e.area+" · "+e.subtitle,"eyebrow"),h("h1",{},e.title),p(e.summary,"lede")),
      h("div",{class:"reading"},h("div",{},h("section",{},sectionTitle("Argument map"),p(e.scope),cards),
       e.routes?h("section",{},sectionTitle("Test an inference"),e.routes.map(r=>routeCard(e,r))):null,
       e.labs?h("section",{},sectionTitle("Compare formal readings"),p("Open a reading to inspect its derivation or countermodel."),h("div",{class:"actions"},e.labs.map(l=>link(l.label,l.href,"btn")))):null),aside)];
  }
  function editorialPage(signal) {
    const state=h("select",{},h("option",{value:"open"},"Open contributions"),h("option",{value:"all"},"All contributions"));
    const status=p("","status");status.setAttribute("role","status");
    const results=h("div",{}); let items=[];
    const exportBtn=button("Download review packet",async()=>{
      exportBtn.disabled=true;refresh.disabled=true;state.disabled=true;status.textContent="Collecting public replies…";
      try {const md=await AtlasEditorial.packet(items,signal);if(!signal.aborted){download("atlas-review.md",md,"text/markdown");status.textContent="Review packet downloaded."}}
      catch(err){if(!signal.aborted)status.textContent=err.message}
      finally{exportBtn.disabled=false;refresh.disabled=false;state.disabled=false}
    });
    exportBtn.disabled=true;
    const refresh=button("Load discussions",async()=>{
      refresh.disabled=true;state.disabled=true;exportBtn.disabled=true;results.replaceChildren();status.textContent="Loading public contributions…";
      try{
        items=await AtlasEditorial.load(state.value,signal);if(signal.aborted)return;
        for(const target of new Set(items.map(i=>i.target))){
          const box=h("section",{class:"panel"},h("h3",{},target));
          for(const item of items.filter(i=>i.target===target))box.append(p(link("#"+item.id+" · "+item.title,item.url)),p("@"+item.author+" · "+item.state+" · "+item.comments+" replies","meta"));
          results.append(box);
        }
        status.textContent=items.length?items.length+" contributions loaded.":"No matching atlas contributions yet.";
        exportBtn.disabled=!items.length;
      }catch(err){if(!signal.aborted)status.textContent=err.message}
      finally{refresh.disabled=false;state.disabled=false}
    },"primary");
    state.onchange=()=>{items=[];results.replaceChildren();exportBtn.disabled=true;status.textContent="Load discussions for this selection."};
    return [heading("Editorial inbox","Read public contributions grouped by their original claim, inference or entry. Download an editorial packet with the original wording and replies."),h("section",{class:"narrow"},p("Use “Discuss or suggest a change” on an entry to start a thread. The packet draws from public GitHub issues; your private workspace stays on this device."),h("div",{class:"toolbar"},h("label",{},"Include",state),refresh,exportBtn),status,results,link("View public discussions on GitHub ↗",AtlasEditorial.web+"/issues"))];
  }
  function methodsPage(){
    return [heading("Methods and contributions","The atlas connects a paper’s source passages with a reconstruction that readers can question, revise and cite."),
      h("div",{class:"narrow"},[
        ["What a map records","Each entry identifies premises, interpretive choices, sources and a conclusion. A link between papers states the reason for connecting them. Alternative interpretations can coexist. Entry and claim links carry the reconstruction version."],
        ["What a result establishes","A Lean theorem checks a derivation relative to its explicit hypotheses. A finite valuation can exhibit a counterexample inside a declared fragment. A model of some commitments establishes compatibility within that interpretation. Other claims remain open."],
        ["Working privately","My workspace stores commitments and draft maps in this browser. Download a backup to keep your work or move it to another device. Changing an inference on an entry is a temporary experiment."],
        ["How a contribution becomes a revision","Attach a correction, source, question or rival reading to an entry. Submit the resulting GitHub draft to create a public record. Editors can review a grouped packet, check the source, and propose a versioned revision. Keep attribution and link the editorial decision to the original issue."],
        ["How the collection grows","The first collection links free will and moral responsibility. The existing Fitch and Myers studies supply modal and paraconsistent readings. Add a passage, then its reconstruction, then a formal check where the argument supports one. The repository records open editorial and technical work."]
      ].map(([title,body])=>h("section",{},sectionTitle(title),p(body))),link("Project notes and source records ↗",AtlasEditorial.web))];
  }
  let controller;
  function render(initial=false) {
    if(controller)controller.abort();controller=new AbortController();
    const hash=location.hash.slice(1);
    if(/^(fitch|myers)(\/|$)/.test(hash)||hash==="method"){location.replace("lab.html#"+hash);return}
    const [page="", id, version, kind, part]=hash.replace(/^\//,"").split("/");
    let active="index",name="Argument index",body;
    if(!page||page==="main")body=indexPage();
    else if(page==="entry" && Object.hasOwn(entries,id) && version==="v"+entries[id].version){body=entryPage(entries[id]);name=entries[id].title}
    else if(page==="workspace"){active=page;name="My workspace";body=AtlasWorkspace.page()}
    else if(page==="editorial"){active=page;name="Editorial inbox";body=editorialPage(controller.signal)}
    else if(page==="methods"){active=page;name="Methods";body=methodsPage()}
    else {name="Entry unavailable";body=[heading(name,"This address does not identify a reconstruction in the current edition."),link("Browse revision history",AtlasEditorial.web+"/commits/main/content")]}
    main.replaceChildren(...body);document.title=name+" · The Philosophy Atlas";
    for(const item of document.querySelectorAll("nav [data-page]")){if(item.dataset.page===active)item.setAttribute("aria-current","page");else item.removeAttribute("aria-current")}
    const target=page==="entry" && ["claim","route"].includes(kind) && part?document.getElementById(kind+"-"+part):null;
    if(target){target.classList.add("selected");target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView()}
    else if(!initial){main.focus({preventScroll:true});window.scrollTo(0,0)}
  }
  function start(){document.querySelector(".skip").onclick=ev=>{ev.preventDefault();main.focus();main.scrollIntoView()};window.addEventListener("hashchange",()=>render());render(true)}
  return {start,h,p,button,link,heading,sectionTitle,download,entryUrl,fullKey,witness,render};
})();
