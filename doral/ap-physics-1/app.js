/* Doral · AP Physics 1 page. Uses the Z-Physics engine (../../physics/core.js) for its look and for the Unit 1 question bank. */
(function(){
"use strict";
const A=window.DORAL_P1, S=window.DORAL_STUDY, ZP=window.ZP, E=ZP.E;
/* typeset all of our own math once: stacked fractions, radicals (math.js) */
const MM=window.DMATH||(x=>x);
A.forEach(a=>{ (a.problems||[]).forEach(p=>{ p.text=MM(p.text); p.parts.forEach(pt=>pt.steps=pt.steps.map(MM)); }); (a.mc||[]).forEach(q=>{ q.q=MM(q.q); q.ch=q.ch.map(MM); q.steps=q.steps.map(MM); if(q.why) q.why=q.why.map(MM); }); });
for(const k in S.STUDY) S.STUDY[k]=MM(S.STUDY[k]);
for(const k in S.DECK) S.DECK[k]=S.DECK[k].map(c=>c.map(MM));
for(const k in S.MCX) S.MCX[k]=S.MCX[k].map(q=>({...q,q:MM(q.q),ch:q.ch.map(MM),steps:q.steps.map(MM),why:(q.why||[]).map(MM)}));
document.documentElement.style.setProperty("--c","#c2571a");
const st=document.createElement("style"); st.textContent=`
.dvar{border-collapse:collapse;margin:6px 0;font-size:15.5px;background:#fff}.dvar td{border:1px solid #e3e0d8;padding:4px 10px;text-align:left}.dvar td:first-child{font-weight:700;white-space:nowrap}
.deq{font-size:17px;background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:6px 12px;margin:6px 0;display:inline-block}
.zf{font-size:.9em}.dpart li,.zex li{line-height:1.9}.dbox{display:inline-block;border:2px solid #111;border-radius:6px;padding:2px 10px;font-weight:700;background:#fff;margin:2px 0}
.dmeta{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.dmeta span{font:600 13px system-ui;border-radius:999px;padding:3px 10px;background:#fff7ed;color:#9a3412;border:1px solid #fed7aa}
.dpaper{background:#fff;border:1px solid #d6d1c4;border-radius:6px;padding:22px 26px;margin:10px 0;box-shadow:0 2px 10px #0000000d}
.dpaper h3{font:800 24px/1.2 "EB Garamond",Georgia,serif;margin:0 0 4px}.dpaper .dins{border:1.5px solid #111;padding:8px 12px;margin:10px 0 14px;font-size:15.5px}
.dprob{border:1.5px solid #111;padding:10px 14px;margin:12px 0;font-size:16.5px;line-height:1.6}.dprob h4{margin:0 0 4px;font-size:16px;text-transform:uppercase;letter-spacing:.04em}
.dwork{height:120px;border-bottom:1px dashed #ccc;margin-bottom:6px}
.dpart{background:#fff;border:1px solid var(--line);border-radius:12px;margin:8px 0}.dpart summary{cursor:pointer;font-weight:700;padding:8px 12px}.dpart>div{padding:0 14px 10px}.dpart ol{margin:4px 0 4px 20px;padding:0}.dpart li{margin:5px 0}
.dtype{display:grid;gap:8px;margin:8px 0}.dtype label{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-weight:600}.dtype input{font:16px system-ui;padding:6px 9px;border:1.5px solid #c9c4b8;border-radius:8px;width:150px}
.dtype .ok{color:#166534}.dtype .no{color:#991b1b}
h3.dh{font:700 20px system-ui;border-bottom:2px solid var(--c);padding-bottom:3px;margin:18px 0 8px}
.dlist a{color:#9a3412}
@media print{.zn,.zt,.ztabs,.dnop,.zh{display:none!important}.dpaper{border:none;box-shadow:none;padding:0}main.zm{padding:0}body{background:#fff}}`;
document.head.appendChild(st);


/* multiple-choice views (same look as Z-Physics, but with up to 5 choices A–E) */
const AB="ABCDE", LV={1:"Easy",2:"Medium",3:"Advanced"};
const qHTML=(q,i)=>`<div class="zq" data-i="${i}"><div class="zqh"><span>Question ${i+1}</span>${q.lvl?`<span class="ztag l${q.lvl}">${LV[q.lvl]}</span>`:""}<span class="ztag">${E(q.topic)}</span></div><div>${q.q}</div>${q.fig||""}<div class="zch">${q.ch.map((c,j)=>`<button type="button" data-j="${j}"><b>${AB[j]}</b><span>${c}</span></button>`).join("")}</div><div class="zout"></div></div>`;
const explain=(q,j)=>{ const wrong=q.ch.map((c,k)=>k!==q.ai&&q.why[k]?`<li><b>${AB[k]}</b> (${c}): ${q.why[k]}</li>`:"").join("");
 return `<div class="zex">${j==null?`<span class="zv no">Not answered.</span>`:j===q.ai?`<span class="zv ok">✓ Correct.</span>`:`<span class="zv no">✕ You chose ${AB[j]}.</span> ${q.why[j]||""}`}<div style="margin-top:3px"><b>Answer: ${AB[q.ai]}</b> (${q.ch[q.ai]})</div><b>Step by step</b><ol>${q.steps.map(s=>`<li>${s}</li>`).join("")}</ol>${wrong?`<details><summary>Why the other choices are wrong</summary><ul>${wrong}</ul></details>`:""}</div>`; };
const wire=(root,qs,mode)=>root.querySelectorAll(".zq").forEach(el=>{ const q=qs[+el.dataset.i]; el.querySelectorAll(".zch button").forEach(b=>b.onclick=()=>{ if(el.dataset.done) return; const j=+b.dataset.j;
 if(mode==="practice"){ el.dataset.done=1; el.querySelectorAll(".zch button").forEach((x,k)=>{ if(k===q.ai) x.classList.add("ok"); else if(k===j) x.classList.add("no"); }); el.querySelector(".zout").innerHTML=explain(q,j); }
 else { el.querySelectorAll(".zch button").forEach(x=>x.classList.toggle("sel",x===b)); el.dataset.sel=j; } }); });
const grade=(root,qs)=>{ let r=0; root.querySelectorAll(".zq").forEach(el=>{ const q=qs[+el.dataset.i], j=el.dataset.sel!=null?+el.dataset.sel:null; el.dataset.done=1; if(j===q.ai) r++;
 el.querySelectorAll(".zch button").forEach((x,k)=>{ x.classList.remove("sel"); if(k===q.ai) x.classList.add("ok"); else if(k===j) x.classList.add("no"); }); el.querySelector(".zout").innerHTML=explain(q,j); }); return r; };

/* ---------- figures ---------- */
const FIG={
 crate:`<svg viewBox="0 0 240 130" width="240"><path d="M40 50 L150 50 L150 115 L40 115Z" fill="#fde7d6" stroke="#111"/><path d="M40 50 L80 20 L190 20 L150 50Z" fill="#fbd5b5" stroke="#111"/><path d="M150 50 L190 20 L190 85 L150 115Z" fill="#f7c094" stroke="#111"/><text x="95" y="127" font-size="11" text-anchor="middle">length</text><text x="203" y="70" font-size="11">height</text><text x="160" y="16" font-size="11">width</text></svg>`,
 cyl:`<svg viewBox="0 0 200 150" width="190"><ellipse cx="100" cy="28" rx="55" ry="14" fill="#fde7d6" stroke="#111"/><path d="M45 28 V120 A55 14 0 0 0 155 120 V28" fill="#fbd5b5" stroke="#111"/><line x1="100" y1="28" x2="155" y2="28" stroke="#111" stroke-dasharray="3 3"/><text x="118" y="23" font-size="11">r</text><text x="162" y="80" font-size="11">h</text></svg>`,
 cars:`<svg viewBox="0 0 340 90" width="340"><line x1="10" y1="62" x2="330" y2="62" stroke="#111" stroke-width="2"/>${[40,100,160,220,280].map((x,i)=>`<line x1="${x}" y1="58" x2="${x}" y2="66" stroke="#111"/>`).join("")}<rect x="40" y="42" width="40" height="16" rx="5" fill="#1d4ed8"/><rect x="250" y="42" width="40" height="16" rx="5" fill="#c2571a"/><path d="M85 34 h40" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#ah)"/><path d="M245 34 h-40" stroke="#c2571a" stroke-width="2.5" marker-end="url(#ah)"/><text x="170" y="84" font-size="11" text-anchor="middle">meter markers (+ to the right)</text><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 tower:`<svg viewBox="0 0 220 170" width="200"><rect x="40" y="20" width="60" height="140" fill="#f1efe9" stroke="#111"/><line x1="10" y1="160" x2="210" y2="160" stroke="#111" stroke-width="2"/><circle cx="120" cy="30" r="6" fill="#c2571a"/><path d="M120 40 v30" stroke="#c2571a" stroke-width="2" marker-end="url(#ah2)"/><circle cx="130" cy="150" r="6" fill="#1d4ed8"/><path d="M130 140 v-34" stroke="#1d4ed8" stroke-width="2" marker-end="url(#ah2)"/><text x="150" y="100" font-size="11">+y up</text><defs><marker id="ah2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 balloon:`<svg viewBox="0 0 220 170" width="200"><circle cx="60" cy="40" r="26" fill="#fde7d6" stroke="#111"/><path d="M48 64 L54 80 H66 L72 64" fill="none" stroke="#111"/><rect x="52" y="80" width="16" height="10" fill="#c2571a"/><line x1="10" y1="160" x2="210" y2="160" stroke="#111" stroke-width="2"/><circle cx="150" cy="150" r="5" fill="#1d4ed8"/><path d="M150 140 v-60" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="4 3"/><text x="158" y="110" font-size="11">ball</text></svg>`,
 vector:`<svg viewBox="0 0 260 170" width="250"><circle cx="190" cy="40" r="4"/><text x="196" y="36" font-size="11">start</text><path d="M190 40 L60 75" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#ah3)"/><text x="110" y="48" font-size="11" fill="#1d4ed8">S (walk)</text><path d="M190 40 L130 150" stroke="#111" stroke-width="2" marker-end="url(#ah3)"/><text x="170" y="110" font-size="11">A</text><path d="M60 75 L127 146" stroke="#c2571a" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#ah3)"/><text x="62" y="120" font-size="11" fill="#c2571a">D = A − S ?</text><defs><marker id="ah3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 accel:`<svg viewBox="0 0 260 140" width="240"><path d="M40 90 L150 32" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#ah4)"/><text x="80" y="50" font-size="11" fill="#1d4ed8">v<tspan font-size="8">i</tspan></text><path d="M40 90 L120 135" stroke="#c2571a" stroke-width="2.5" marker-end="url(#ah4)"/><text x="90" y="130" font-size="11" fill="#c2571a">v<tspan font-size="8">f</tspan></text><path d="M150 32 L121 132" stroke="#111" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#ah4)"/><text x="145" y="90" font-size="11">Δv = v<tspan font-size="8">f</tspan> − v<tspan font-size="8">i</tspan></text><defs><marker id="ah4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 proj_up:`<svg viewBox="0 0 320 170" width="300"><rect x="10" y="60" width="50" height="100" fill="#f1efe9" stroke="#111"/><line x1="10" y1="160" x2="310" y2="160" stroke="#111" stroke-width="2"/><path d="M60 60 Q150 -40 270 160" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="6 4"/><circle cx="148" cy="12" r="3" fill="#c2571a"/><text x="155" y="16" font-size="11">apex</text><text x="66" y="56" font-size="11">v<tspan font-size="8">i</tspan>, θ</text></svg>`,
 ramp:`<svg viewBox="0 0 320 160" width="300"><path d="M10 150 L80 150 L80 128 Z" fill="#fbd5b5" stroke="#111"/><line x1="10" y1="150" x2="310" y2="150" stroke="#111" stroke-width="2"/><path d="M80 128 Q170 -20 280 150" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="6 4"/><text x="88" y="124" font-size="11">launch</text><circle cx="175" cy="54" r="3" fill="#c2571a"/><text x="182" y="52" font-size="11">max height</text></svg>`,
};
const fig=k=>FIG[k]?`<div class="zfig">${FIG[k]}<div class="cap">Sketch (not to scale)</div></div>`:"";

/* ---------- layout ---------- */
const app=document.getElementById("app");
app.innerHTML=`<div class="zt"><a href="../../">← Z-Math: all courses</a><a href="../">Doral: all courses</a><a href="../../ap-physics-1/" target="_blank" rel="noopener">Open Z-Physics 1 ↗</a></div>
<header class="zh"><div class="w"><p class="k">Doral · Tests &amp; Quizzes</p><h1>AP Physics 1</h1><p>Practice versions of the Doral class assessments, solved step by step, with a study guide, practice problems, multiple choice and a study deck for each one.</p></div></header>
<nav class="zn"><div class="w"><a href="#home" data-k="home">All assessments</a>${A.map((a,i)=>`<a href="#a/${a.id}" data-k="${a.id}">${i+1}. ${E(a.title.split(":")[0])}</a>`).join("")}</div></nav><main class="zm" id="zm"></main>`;
const M=document.getElementById("zm");
const route=()=>{ const h=(location.hash||"#home").slice(1).split("/"); const id=h[0]==="a"?h[1]:"home";
 document.querySelectorAll(".zn a").forEach(a=>a.classList.toggle("on",a.dataset.k===id)); const on=document.querySelector(".zn a.on"); if(on) on.scrollIntoView({inline:"center",block:"nearest"});
 const a=A.find(x=>x.id===id); a?page(a,h[2]||"paper"):home(); scrollTo(0,0); };
addEventListener("hashchange",route);

function home(){
 const grp={}; A.forEach(a=>{ (grp[a.when]=grp[a.when]||[]).push(a); });
 M.innerHTML=`<h2 class="zt2">Doral AP Physics 1: all assessments</h2>
 <p class="zsub">In the order they were given. Each one is a <b>new version</b> of a real Doral test or quiz: same style, same skills, same difficulty, different story and numbers.</p>
 <div class="zcard"><b>How to use each assessment</b><ol class="zlist"><li><b>Assessment</b>: print it or work it on paper, timed, with no notes.</li><li><b>Solutions</b>: check every part step by step. Open one step at a time if you are stuck.</li><li><b>Study guide</b>: the ideas, equations and common mistakes behind the problems, with links into Z-Physics 1.</li><li><b>Practice</b>: new problems of the same type; type your answers and get them checked.</li><li><b>Multiple choice</b> and <b>Study deck</b>: quick review before the real test.</li></ol></div>
 ${Object.entries(grp).map(([w,L])=>`<h3 class="dh">${E(w)}</h3><div class="zgrid">${L.map(a=>`<a class="zu" href="#a/${a.id}"><b>${E(a.title)}</b><span>${E(a.kind)} · ${E(a.format)}</span></a>`).join("")}</div>`).join("")}
 <p class="zhint" style="margin-top:18px">Names in the problems are made up. All numbers and stories are new; the answers were computed, not copied.</p>`; }

function meta(a){ return `<div class="dmeta"><span>${E(a.kind)}</span><span>${E(a.unit)}</span><span>Given: ${E(a.when)}</span><span>${E(a.format)}</span></div>`; }

function page(a,tab){
 const T=[["paper","Assessment"],["sol","Solutions"],["guide","Study guide"],["prac","Practice"],["mc","Multiple choice"],["deck","Study deck"]];
 M.innerHTML=`<h2 class="zt2">${E(a.title)}</h2>${meta(a)}<div class="ztabs">${T.map(([k,l])=>`<button type="button" data-s="${k}" aria-pressed="${k===tab}">${l}</button>`).join("")}</div><div id="db"></div>`;
 M.querySelectorAll(".ztabs button").forEach(b=>b.onclick=()=>{ history.replaceState(null,"","#a/"+a.id+"/"+b.dataset.s); page(a,b.dataset.s); });
 const B=M.querySelector("#db");
 if(tab==="paper") return paper(a,B);
 if(tab==="sol") return sol(a,B);
 if(tab==="guide"){ B.innerHTML=`<div class="dlist">${S.STUDY[a.cluster]}</div><div class="zcard dnop">Ready? Go to <a href="#a/${a.id}/prac">Practice</a> for new problems like these.</div>`; return; }
 if(tab==="prac") return prac(a,B);
 if(tab==="mc") return mcx(a,B);
 if(tab==="deck") return deck(B,S.DECK[a.cluster]);
}

function paper(a,B){
 const ins=`<div class="dins"><b>Instructions.</b> ${a.instructions.map(E).join(" ")}<br><b>Scoring.</b> ${E(a.scoring)}</div>`;
 if(a.mc){ const qs=a.mc.map(q=>({...q,why:q.why||q.ch.map(()=>"")}));
  B.innerHTML=`<div class="dpaper"><h3>${E(a.title)}</h3><div>Name: ____________________ &nbsp; Period: ____ &nbsp; Date: __________</div>${ins}</div>
  <p class="zhint dnop">Answer every question, then submit to see your score and every explanation. Or print it and use the Solutions tab as the answer key.</p>${qs.map(qHTML).join("")}
  <div class="zscore" id="dsc" hidden></div><button type="button" class="zbtn dark dnop" id="dsub">Submit</button> <button type="button" class="zbtn dnop" onclick="window.print()">Print</button>`;
  wire(B,qs,"quiz"); B.querySelector("#dsub").onclick=()=>{ const r=grade(B,qs), s=B.querySelector("#dsc"); s.hidden=false; s.textContent=`Score: ${r} / ${qs.length} (${Math.round(100*r/qs.length)}%)`; s.scrollIntoView({behavior:"smooth",block:"center"}); B.querySelector("#dsub").disabled=true; };
  return; }
 B.innerHTML=`<div class="dpaper"><h3>${E(a.title)}</h3><div>Name: ____________________ &nbsp; Period: ____ &nbsp; Date: __________</div>${ins}
 ${a.problems.map(p=>`<div class="dprob"><h4>${E(p.title)}</h4>${p.text}${fig(p.fig)}<div class="dwork"></div><div class="dwork"></div></div>`).join("")}</div>
 <button type="button" class="zbtn dnop" onclick="window.print()">Print this assessment</button> <a class="zbtn dark dnop" href="#a/${a.id}/sol" style="text-decoration:none">See the solutions →</a>`; }

function sol(a,B){
 if(a.mc){ const qs=a.mc.map(q=>({...q,why:q.why||q.ch.map(()=>"")}));
  B.innerHTML=`<p class="zhint">Answer key with the full reasoning for every question.</p>${qs.map((q,i)=>`<div class="zq"><div class="zqh"><span>Question ${i+1}</span><span class="ztag">${E(q.topic)}</span></div><div>${q.q}</div><div class="zch">${q.ch.map((c,j)=>`<button type="button" class="${j===q.ai?"ok":""}" disabled><b>${"ABCDE"[j]}</b><span>${c}</span></button>`).join("")}</div><div class="zex"><b>Answer: ${"ABCDE"[q.ai]}</b><ol>${q.steps.map(s=>`<li>${s}</li>`).join("")}</ol>${q.why.some(x=>x)?`<details><summary>Why the other choices are wrong</summary><ul>${q.why.map((w,k)=>w&&k!==q.ai?`<li><b>${"ABCDE"[k]}</b>: ${w}</li>`:"").join("")}</ul></details>`:""}</div></div>`).join("")}`; return; }
 B.innerHTML=`<p class="zhint">Try each part yourself first, then open it. “Open all” shows the complete worked solution (good for printing an answer key).</p><button type="button" class="zbtn dnop" id="dall">Open all</button> <button type="button" class="zbtn dnop" onclick="window.print()">Print</button>
 ${a.problems.map(p=>`<h3 class="dh">${E(p.title)}</h3><details class="zd"><summary>Read the problem again</summary><div>${p.text}${fig(p.fig)}</div></details>${p.parts.map(pt=>`<details class="dpart"><summary>${pt.label}</summary><div><ol>${pt.steps.map(s=>`<li>${s}</li>`).join("")}</ol></div></details>`).join("")}`).join("")}
 <div class="zcard dnop">Missed something? Open the <a href="#a/${a.id}/guide">Study guide</a>, then do the <a href="#a/${a.id}/prac">Practice</a> problems.</div>`;
 B.querySelector("#dall").onclick=()=>B.querySelectorAll("details").forEach(d=>d.open=true); }

/* type-in practice */
function close(u,v,o){ if(!isFinite(u)) return false; if(o.angle){ let d=((u-v)%360+540)%360-180; return Math.abs(d)<=0.6; } if(o.tol===0) return Math.round(u)===Math.round(v); return Math.abs(u-v)<=Math.max(0.011*Math.abs(v),0.02); }
function num(s){ s=String(s).trim().replace(/−/g,"-").replace(/,/g,"").replace(/\s*[x×*]\s*10\s*\^\s*/i,"e"); return s===""?NaN:Number(s); }
function prac(a,B){
 const gens=S.G[a.cluster]; let n=0;
 const make=()=>{ for(let k=0;k<50;k++){ const q=gens[n%gens.length](); if(q) return q; } };
 const show=()=>{ const q=make(); n++; q.q=MM(q.q); q.steps=q.steps.map(MM);
  B.innerHTML=`<p class="zhint">New numbers every time. Type your answers (use − for negative, angles in degrees from +x; 1% is allowed for rounding). Check, then compare with the solution.</p>
  <div class="zq"><div class="zqh"><span>Practice problem ${n}</span><span class="ztag">${E(a.title.split(":")[0])}</span></div><div>${q.q}</div>
  <div class="dtype">${q.ans.map((x,i)=>`<label>${x.label}: <input inputmode="decimal" data-i="${i}" aria-label="${E(x.label)}"> ${x.unit} <span class="dres" data-r="${i}"></span></label>`).join("")}</div>
  <button type="button" class="zbtn dark" id="dchk">Check</button> <button type="button" class="zbtn" id="dshow">Show solution</button> <button type="button" class="zbtn" id="dnew">↻ New problem</button><div id="dout"></div></div>`;
  const out=B.querySelector("#dout"), solHTML=`<div class="zex"><b>Solution</b><ol>${q.steps.map(s=>`<li>${s}</li>`).join("")}</ol><div>Answers: ${q.ans.map(x=>`${x.label} = <b>${ZP.fmt(x.v,4)}${x.unit==="°"?"°":" "+x.unit}</b>`).join(" · ")}</div></div>`;
  B.querySelector("#dchk").onclick=()=>{ let ok=0; q.ans.forEach((x,i)=>{ const v=num(B.querySelector(`input[data-i="${i}"]`).value), r=B.querySelector(`[data-r="${i}"]`), good=close(v,x.v,x); if(good) ok++; r.className="dres "+(good?"ok":"no"); r.textContent=good?"✓":"✕"; });
   if(ok===q.ans.length) out.innerHTML=`<p class="zv ok">✓ All correct.</p>`+solHTML; else out.innerHTML=`<p class="zv no">${ok} of ${q.ans.length} correct. Fix the ✕ ones or open the solution.</p>`; };
  B.querySelector("#dshow").onclick=()=>{ out.innerHTML=solHTML; };
  B.querySelector("#dnew").onclick=show; };
 show(); }

/* multiple choice: the cluster's set plus the Z-Physics 1 Unit 1 bank */
function mcx(a,B){
 const mine=(S.MCX[a.cluster]||[]).map(q=>({...q,why:q.why||q.ch.map(()=>"")}));
 const bank=a.cluster!=="measure";
 B.innerHTML=`<p class="zhint">Choose an answer to see the full explanation right away.</p><div id="dm1">${mine.map(qHTML).join("")}</div>
 ${bank?`<h3 class="dh">More from Z-Physics 1, Unit 1</h3><p class="zhint">Ten new questions every tap, drawn from the Z-Physics 1 Kinematics bank.</p><button type="button" class="zbtn dark" id="dmore">Give me 10 questions</button><div id="dm2"></div>`:""}`;
 wire(B.querySelector("#dm1"),mine,"practice");
 if(bank) B.querySelector("#dmore").onclick=()=>{ const qs=ZP.pick("p1",[1],null,10).sort((x,y)=>x.lvl-y.lvl), box=B.querySelector("#dm2"); box.innerHTML=qs.map(qHTML).join(""); wire(box,qs,"practice"); B.querySelector("#dmore").textContent="↻ 10 new questions"; }; }

function deck(B,cards){ let d=[...cards], i=0, back=false;
 B.innerHTML=`<div class="zdeck"><p class="zhint">${cards.length} cards. Tap the card to flip it. “Again” brings a card back soon; “Got it” removes it.</p><div class="zcardf"></div><div class="ztabs"><button type="button" data-a="p">← Back</button><button type="button" data-a="a">Again</button><button type="button" data-a="g">Got it ✓</button><button type="button" data-a="s">Shuffle</button></div><p class="zhint" id="dds"></p></div>`;
 const c=B.querySelector(".zcardf"), s=B.querySelector("#dds"); const show=()=>{ if(!d.length){ c.textContent="All done! Shuffle to start again."; s.textContent=""; return; } c.classList.toggle("back",back); c.innerHTML=back?d[i][1]:d[i][0]; s.textContent=`Card ${i+1} of ${d.length}`; };
 c.onclick=()=>{ back=!back; show(); };
 B.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ const x=b.dataset.a; if(x==="s"){ d=ZP.SH(cards); i=0; } else if(!d.length) return; else if(x==="p") i=(i-1+d.length)%d.length; else if(x==="g"){ d.splice(i,1); i=d.length?i%d.length:0; } else { const y=d.splice(i,1)[0]; d.splice(Math.min(d.length,i+3),0,y); i=i%d.length; } back=false; show(); });
 show(); }

route();
})();
