"use strict";
const repo = "https://github.com/PrototypeVersions/Philosophy_in_Lean";
const labs = {
  fitch: {
    topic: "Epistemology · Fitch’s paradox",
    question: "If every truth is knowable, is every truth known?",
    setup: "Suppose a coin landed heads and nobody knows it. Is the entire claim “it landed heads and nobody knows that it did” itself knowable?",
    prompt: "Choose a reading of knowability",
    sources: '<a href="https://plato.stanford.edu/entries/fitch-paradox/">Fitch’s Paradox of Knowability, Stanford Encyclopedia of Philosophy</a>',
    translation: "Here K means that someone at some time knows the content in the world under discussion. Knowable means known in some accessible world. The mixed claim is evaluated afresh at that world. Knowledge is factive and knowing the mixed claim gives knowledge of its first conjunct. No assumptions on the accessibility relation are required for the derivation.",
    variants: {
      classical: {
        label:"Every truth · classical", status:"Checked derivation", title:"Every truth is known.",
        body:"The knowability principle applies to the whole claim about the coin and our ignorance. That rules out a truth remaining unknown. Classical reasoning turns the double negation into knowledge.",
        formula:"p → Kp", steps:["Suppose p is true and unknown. Unrestricted knowability applies to that very conjunction.","In a world where someone knows the conjunction, they know p. Factivity also makes the second conjunct true there, so p is unknown there. This is impossible.","Hence p implies ¬¬Kp. Double-negation elimination for Kp yields Kp."],
        decl:"classical_result", audit:"The proof only uses knowability for the mixed claim. Full classical logic suffices; the separate with_stability theorem isolates the particular double-negation step."
      },
      constructive: {
        label:"Every truth · constructive", status:"Checked derivation", title:"If p is true, assuming it is unknown leads to contradiction.",
        body:"For a true p, the assumption that nobody knows p leads to contradiction. This proof delivers a double negation. It supplies no witness who knows p.",
        formula:"p → ¬¬Kp", steps:["Assume p is true. To prove ¬¬Kp, suppose ¬Kp.","The conjunction of p and ¬Kp would be true and, by the principle, knowable. Factivity and projection rule out anyone knowing it in any accessible world.","Discharge the supposition. To reach Kp by this route takes a further principle, stability of Kp."],
        decl:"double_negation",audit:"Lean reports no global axioms for this derivation. The hypotheses remain visible in its type and the Frame structure. This file checks the constructive derivation; it does not prove a general intuitionistic independence theorem."
      },
      restricted: {
        label:"Empirical atom only",status:"Checked countermodel",title:"A knowable truth can remain unknown.",
        body:"The coin lands heads in both worlds. Someone knows this in the alternative world. In the actual world nobody knows it. Knowability holds for the empirical atom everywhere.",
        formula:"",steps:["Include one empirical atom p and close the language under forming “q and q is unknown.” Both worlds can access both worlds.","At the actual world nobody knows any claim. At the alternative world every true claim is known. Knowledge is factive in both.","The mixed claim is true at the actual world and knowable at neither. The restriction exempts exactly the instance used in the original proof."],
        decl:"restricted_countermodel",audit:"This two-world model refutes the inference for the displayed atom-restricted principle. Generalizing it to another proposed empirical fragment requires specifying that fragment."
      }
    }
  },
  myers: {
    topic:"Philosophical logic · Myers’ paradox",question:"Where does the contradiction go?",
    setup:"Let P say that some narwhal weighs more than 1.5 tonnes. Omar asserts P and says that nobody accurately asserts a stronger claim on his side. Sarah makes the matching assertion for ¬P. Each makes the sole relevant assertion on their side.",
    prompt:"How should “no accurate assertion” treat a claim that is both true and false?",
    translation:"A strict strengthening entails the base without being entailed by it. In this local experiment, which assertions occur and qualify on each side is settled. We equate full semantic values. The two sharp accuracy tests are extensions under investigation. Their availability for self-application is a philosophical assumption. The five-world example in the source realizes the ordinary reading.",
    sources:'<a href="https://doi.org/10.1002/tht3.409">Myers (2019)</a> · <a href="https://doi.org/10.1002/tht3.480">Priest (2021)</a> · <a href="https://philosophyofbrains.com/2018/10/09/a-paradox-regarding-representation.aspx">Author’s public derivation</a>',
    variants:{
      ordinary:{label:"Ordinary LP negation",key:"B",title:"The contradiction can stay in the inventory claim.",body:"The narwhal claim can be true only. In that case Omar’s claim about the inventory is both true and false, while Sarah’s is true only.",steps:["LP allows a statement to be true only, false only, or both. Negation preserves the third value.","When P is true only, let Omar’s inventory claim be both. His entire assertion is then both, and ordinary LP negation gives his inventory claim exactly that value.","Sarah’s assertion has a false-only first conjunct. Her inventory claim is true only. The table lists every compatible assignment." ]},
      exclusive:{label:"Only fully true counts",key:"T",title:"The narwhal claim must be both true and false.",body:"An assertion with both values fails the exclusive-accuracy test. The only solution puts both values in P itself and makes both inventory claims true only.",steps:["Try P true only. Omar’s mixed assertion has the same value as his inventory claim. A true-only entry defeats that claim; a false-only or glutty entry makes it true only. No value works.","P false only produces the same problem on Sarah’s side.","If P is both, both mixed assertions can be gluts. Neither counts as exclusively true, and both inventory claims are true only."]},
      inclusive:{label:"Any truth counts",key:"F",title:"No assignment fits the two reports.",body:"A glut counts as an accurate entry. Its presence makes the inventory claim definitely false. All 27 assignments to the three claims fail at least one defining equation.",steps:["The absence test returns true only for an entry that is false only. It returns false only for either kind of entry that has truth.","For Omar’s inventory equation to work, P must be false only. For Sarah’s matching equation to work, ¬P must be false only.","No LP value meets both conditions. This is a no-model result for these equations and this sharp test."]}
    }
  }
};
const $ = id => document.getElementById(id);
const first = lab => Object.keys(labs[lab].variants)[0];
const valueName = {T:"True only",F:"False only",B:"Both"};
const table = (caption, headers, rows) => '<table><caption>'+caption+'</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
let lab, variant;
function render() {
  const parts = location.hash.slice(1).split('/');
  if(parts[0]==="method" && lab)return;
  lab = Object.hasOwn(labs,parts[0]) ? parts[0] : "fitch";
  const entry = labs[lab];
  variant = Object.hasOwn(entry.variants,parts[1]) ? parts[1] : first(lab);
  const v = entry.variants[variant];
  for(const key of Object.keys(labs)){
    const link=$("nav-"+key);
    if(key===lab)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
  }
  $("topic").textContent=entry.topic; $("question").textContent=entry.question; $("setup").textContent=entry.setup;
  $("prompt").textContent=entry.prompt;
  const focused = document.activeElement?.dataset?.variant;
  $("choices").replaceChildren(...Object.entries(entry.variants).map(([key,data])=>{
    const button=document.createElement("button");button.type="button";button.textContent=data.label;button.dataset.variant=key;
    button.setAttribute("aria-pressed",String(key===variant));button.onclick=()=>{location.hash=lab+"/"+key};return button;
  }));
  if(focused) $("choices").querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  $("status").textContent=v.status||"Checked LP classification"; $("headline").textContent=v.title; $("explain").textContent=v.body;
  if(lab==="myers"){
    const rows=lpSolutions[v.key];
    $("evidence").innerHTML=rows.length?table("Compatible assignments",["Narwhal claim P","Omar’s inventory","Sarah’s inventory"],rows.map(row=>row.map(c=>valueName[c]))):'<strong>0 of 27 assignments satisfy both equations.</strong>';
  }else if(variant==="restricted"){
    $("evidence").innerHTML=table("Inspect the countermodel",["World","Coin lands heads","Someone knows it"],[["Actual","Yes","No"],["Alternative","Yes","Yes"]]);
  }else $("evidence").innerHTML='<span class="formula">'+v.formula+'</span>';
  $("steps").replaceChildren(...v.steps.map(step=>{const li=document.createElement('li');li.textContent=step;return li}));
  $("translation").innerHTML='<p>'+entry.translation+'</p><p>'+entry.sources+'</p>';
  const source=lab==="fitch"?"Fitch":"Myers";
  $("proof").innerHTML='<p><code>'+source+'.'+(v.decl||'LP.all_tests')+'</code></p><p>'+(v.audit||'The all_tests theorem classifies all three responses to a glut. The displayed assignments are exported by evaluating the same equations in Lean. These are local semantic results for this reconstruction.')+'</p><p><a href="proofs/'+source+'.lean">Read the complete Lean file</a></p>';
  $("challenge").href=repo+'/issues/new?title='+encodeURIComponent(entry.topic.split(' · ')[1]+' — '+v.label)+'&body='+encodeURIComponent('Atlas target: '+(lab==='fitch'?'knowability':'representation')+'@v1\nType: Alternative reading\n\nExperiment: '+lab+'/'+variant+'\n\nWhich premise or translation would you change?\n\nWhat changes in the argument?\n\nSource or example (optional):');
  $("notice").textContent='';
  document.title=entry.topic.split(' · ')[1]+' · The Philosophy Lab';
}
$("share").onclick=async()=>{
  if(location.protocol==="file:"){
    const key="#"+lab+"/"+variant;
    try{await navigator.clipboard.writeText(key);$("notice").textContent="Variant copied: "+key}
    catch{$("notice").textContent="Variant: "+key}
    return;
  }
  const url=new URL(location.href);url.hash=lab+"/"+variant;
  try{await navigator.clipboard.writeText(url.href);$("notice").textContent="Link copied."}catch{$("notice").textContent=url.href}
};
if(location.protocol==="file:") $("share").textContent="Copy variant ID";
window.addEventListener("hashchange",render);render();
