/* Doral · AP Physics 1 page. Uses the Z-Physics engine (../../physics/core.js) for its look and for the Unit 1 question bank. */
(function(){
"use strict";
const C=Object.assign({name:"AP Physics 1",book:"../../ap-physics-1/",bookName:"Z-Physics 1",deep:true,bank:"p1",color:"#c2571a",
 units:{1:"Kinematics",2:"Force and Translational Dynamics",3:"Work, Energy, and Power",4:"Linear Momentum",5:"Torque and Rotational Dynamics",6:"Energy and Momentum of Rotating Systems",7:"Oscillations",8:"Fluids"}},window.DORAL_CFG||{});
const A=window.DORAL_DATA||window.DORAL_P1, S=window.DORAL_STUDY, ZP=window.ZP, E=ZP.E;
const UN=Object.keys(C.units).map(Number);
/* typeset all of our own math once: stacked fractions, radicals (math.js) */
const MM=window.DMATH||(x=>x);
A.forEach(a=>{ (a.problems||[]).forEach(p=>{ p.text=MM(p.text); p.parts.forEach(pt=>pt.steps=pt.steps.map(MM)); }); (a.mc||[]).forEach(q=>{ q.q=MM(q.q); q.ch=q.ch.map(MM); q.steps=q.steps.map(MM); if(q.why) q.why=q.why.map(MM); }); });
for(const k in S.STUDY) S.STUDY[k]=MM(S.STUDY[k]);
for(const k in S.DECK) S.DECK[k]=S.DECK[k].map(c=>c.map(MM));
for(const k in S.MCX) S.MCX[k]=S.MCX[k].map(q=>({...q,q:MM(q.q),ch:q.ch.map(MM),steps:q.steps.map(MM),why:(q.why||[]).map(MM)}));
document.documentElement.style.setProperty("--c",C.color);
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
 drum:`<svg viewBox="0 0 200 170" width="170"><line x1="30" y1="20" x2="170" y2="20" stroke="#111" stroke-width="3"/><line x1="100" y1="20" x2="100" y2="40" stroke="#111"/><circle cx="100" cy="60" r="22" fill="#fde7d6" stroke="#111" stroke-width="2"/><circle cx="100" cy="60" r="3"/><line x1="122" y1="60" x2="122" y2="120" stroke="#111"/><path d="M110 120 h24 l-4 30 h-16 z" fill="#fbd5b5" stroke="#111"/><text x="42" y="64" font-size="11">M, R</text><text x="140" y="140" font-size="11">m</text></svg>`,
 seesaw:`<svg viewBox="0 0 320 120" width="300"><rect x="20" y="58" width="280" height="10" fill="#fbd5b5" stroke="#111"/><path d="M160 68 l-14 32 h28 z" fill="#999"/><circle cx="60" cy="40" r="10" fill="#fde7d6" stroke="#111"/><circle cx="245" cy="38" r="12" fill="#fde7d6" stroke="#111"/><text x="54" y="22" font-size="11">Pip</text><text x="236" y="18" font-size="11">Pop</text><line x1="60" y1="80" x2="160" y2="80" stroke="#1d4ed8" stroke-dasharray="3 3"/><text x="100" y="94" font-size="11" fill="#1d4ed8">d</text></svg>`,
 wave:`<svg viewBox="0 0 300 130" width="280"><line x1="30" y1="65" x2="290" y2="65" stroke="#111"/><line x1="30" y1="10" x2="30" y2="120" stroke="#111"/><path d="${Array.from({length:121},(_,i)=>{const x=30+i*2.1,y=65-45*Math.cos(i/120*4*Math.PI);return (i?"L":"M")+x.toFixed(1)+","+y.toFixed(1)}).join(" ")}" fill="none" stroke="#c2571a" stroke-width="2.4"/><text x="278" y="80" font-size="11">t</text><text x="10" y="18" font-size="11">y</text><text x="36" y="24" font-size="10">A</text></svg>`,
 hydraulic:`<svg viewBox="0 0 300 150" width="280"><path d="M20 140 H280 V60 H200 V130 H70 V90 H20 Z" fill="#dbeafe" stroke="#111"/><rect x="20" y="80" width="50" height="10" fill="#999"/><rect x="200" y="50" width="80" height="10" fill="#999"/><rect x="215" y="28" width="50" height="22" rx="5" fill="#c2571a"/><text x="28" y="72" font-size="11">F₁</text><text x="225" y="22" font-size="11">car</text></svg>`,
 party:`<svg viewBox="0 0 200 170" width="160"><ellipse cx="100" cy="60" rx="45" ry="52" fill="#fde7d6" stroke="#111" stroke-width="2"/><path d="M100 112 C95 130 108 140 100 160" fill="none" stroke="#111"/><rect x="88" y="150" width="24" height="14" fill="#c2571a"/><text x="88" y="64" font-size="11">He</text></svg>`,

 pull:`<svg viewBox="0 0 300 140" width="280"><line x1="10" y1="110" x2="290" y2="110" stroke="#111" stroke-width="2"/><rect x="90" y="65" width="70" height="45" fill="#fde7d6" stroke="#111"/><path d="M160 80 L240 40" stroke="#c2571a" stroke-width="2.5" marker-end="url(#ahp)"/><text x="215" y="66" font-size="11">F, θ</text><path d="M90 100 h-40" stroke="#1d4ed8" stroke-width="2" marker-end="url(#ahp)"/><text x="40" y="94" font-size="11" fill="#1d4ed8">f</text><defs><marker id="ahp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 elevator:`<svg viewBox="0 0 200 170" width="170"><rect x="50" y="20" width="100" height="140" fill="#f1efe9" stroke="#111"/><line x1="100" y1="0" x2="100" y2="20" stroke="#111" stroke-width="2"/><circle cx="100" cy="70" r="10" fill="#fde7d6" stroke="#111"/><path d="M100 80 v40 M85 95 h30 M100 120 l-12 18 M100 120 l12 18" stroke="#111" stroke-width="2"/><rect x="80" y="140" width="40" height="8" fill="#c2571a"/><text x="160" y="80" font-size="11">a</text><path d="M170 100 v-30" stroke="#111" stroke-width="2" marker-end="url(#ahe)"/><defs><marker id="ahe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 incline:`<svg viewBox="0 0 300 150" width="280"><path d="M20 130 L280 130 L280 30 Z" fill="#f1efe9" stroke="#111"/><g transform="rotate(-21 190 85)"><rect x="170" y="60" width="44" height="28" fill="#fde7d6" stroke="#111"/></g><text x="60" y="124" font-size="12">θ</text><path d="M55 130 A 35 35 0 0 0 52 118" fill="none" stroke="#111"/></svg>`,
 pulley:`<svg viewBox="0 0 300 160" width="280"><rect x="10" y="60" width="210" height="90" fill="#f1efe9" stroke="#111"/><rect x="90" y="32" width="56" height="28" fill="#fde7d6" stroke="#111"/><circle cx="232" cy="48" r="14" fill="#fff" stroke="#111"/><line x1="146" y1="40" x2="232" y2="34" stroke="#111"/><line x1="246" y1="48" x2="246" y2="100" stroke="#111"/><rect x="230" y="100" width="32" height="32" fill="#fbd5b5" stroke="#111"/><text x="105" y="50" font-size="11">m₁</text><text x="238" y="121" font-size="11">m₂</text></svg>`,
 boxes:`<svg viewBox="0 0 300 120" width="280"><line x1="10" y1="100" x2="290" y2="100" stroke="#111" stroke-width="2"/><rect x="90" y="45" width="70" height="55" fill="#fde7d6" stroke="#111"/><rect x="160" y="60" width="50" height="40" fill="#fbd5b5" stroke="#111"/><text x="118" y="78" font-size="13">A</text><text x="180" y="85" font-size="13">B</text><path d="M30 72 h55" stroke="#c2571a" stroke-width="2.5" marker-end="url(#ahb)"/><text x="40" y="65" font-size="11">P</text><defs><marker id="ahb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 loop:`<svg viewBox="0 0 300 170" width="260"><path d="M10 160 H110 A55 55 0 1 1 190 160 H290" fill="none" stroke="#111" stroke-width="3"/><circle cx="150" cy="65" r="62" fill="none" stroke="#bbb" stroke-dasharray="4 4"/><rect x="138" y="2" width="24" height="12" rx="3" fill="#c2571a"/><line x1="150" y1="65" x2="150" y2="14" stroke="#111" stroke-dasharray="3 3"/><text x="155" y="45" font-size="11">r</text></svg>`,
 spring:`<svg viewBox="0 0 300 110" width="280"><rect x="10" y="20" width="12" height="70" fill="#999"/><path d="M22 60 l12 -14 l12 28 l12 -28 l12 28 l12 -28 l12 28 l12 -28 l12 28 l12 -14" fill="none" stroke="#111" stroke-width="2"/><rect x="142" y="42" width="44" height="36" fill="#fde7d6" stroke="#111"/><line x1="10" y1="90" x2="290" y2="90" stroke="#111" stroke-width="2"/><line x1="164" y1="20" x2="164" y2="40" stroke="#888" stroke-dasharray="3 3"/><text x="170" y="30" font-size="11">x</text></svg>`,
 track:`<svg viewBox="0 0 320 150" width="300"><path d="M10 25 C80 25 90 110 160 110 H310" fill="none" stroke="#111" stroke-width="3"/><circle cx="20" cy="18" r="6" fill="#c2571a"/><text x="10" y="45" font-size="11">A</text><text x="150" y="102" font-size="11">B</text><rect x="200" y="106" width="90" height="6" fill="#bbb"/><text x="215" y="128" font-size="11">rough patch</text></svg>`,
 collide:`<svg viewBox="0 0 320 100" width="300"><line x1="10" y1="80" x2="310" y2="80" stroke="#111" stroke-width="2"/><rect x="60" y="50" width="60" height="30" rx="5" fill="#1d4ed8"/><rect x="200" y="45" width="70" height="35" rx="5" fill="#c2571a"/><path d="M125 40 h40" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#ahc)"/><path d="M195 35 h-30" stroke="#c2571a" stroke-width="2.5" marker-end="url(#ahc)"/><defs><marker id="ahc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 drop:`<svg viewBox="0 0 200 170" width="170"><rect x="20" y="20" width="60" height="10" fill="#999"/><ellipse cx="120" cy="40" rx="9" ry="12" fill="#fde7d6" stroke="#111"/><path d="M120 58 v70" stroke="#111" stroke-dasharray="4 4" marker-end="url(#ahd)"/><line x1="10" y1="150" x2="190" y2="150" stroke="#111" stroke-width="2"/><text x="130" y="100" font-size="11">h</text><defs><marker id="ahd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 graph:`<svg viewBox="0 0 300 140" width="280"><line x1="30" y1="115" x2="290" y2="115" stroke="#111"/><line x1="30" y1="15" x2="30" y2="115" stroke="#111"/><path d="M30 115 L110 30 L190 115" fill="#fde7d6" stroke="#c2571a" stroke-width="2.5"/><text x="275" y="132" font-size="11">t</text><text x="8" y="22" font-size="11">F</text></svg>`,
 swing:`<svg viewBox="0 0 240 170" width="210"><line x1="20" y1="15" x2="220" y2="15" stroke="#111" stroke-width="3"/><line x1="120" y1="15" x2="60" y2="115" stroke="#111"/><line x1="120" y1="15" x2="120" y2="150" stroke="#bbb" stroke-dasharray="4 4"/><circle cx="60" cy="118" r="9" fill="#c2571a"/><circle cx="120" cy="152" r="9" fill="#fde7d6" stroke="#111"/><text x="100" y="50" font-size="11">θ</text><text x="128" y="90" font-size="11">L</text></svg>`,
 wheel:`<svg viewBox="0 0 200 170" width="170"><circle cx="100" cy="85" r="65" fill="#fde7d6" stroke="#111" stroke-width="2"/><circle cx="100" cy="85" r="5" fill="#111"/><line x1="100" y1="85" x2="165" y2="85" stroke="#111"/><text x="125" y="80" font-size="11">r</text><path d="M60 25 A75 75 0 0 1 150 28" fill="none" stroke="#c2571a" stroke-width="2.5" marker-end="url(#ahw)"/><text x="98" y="14" font-size="11">ω</text><defs><marker id="ahw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 beam:`<svg viewBox="0 0 320 120" width="300"><rect x="20" y="50" width="280" height="12" fill="#fbd5b5" stroke="#111"/><path d="M30 62 l-10 25 h20 z M290 62 l-10 25 h20 z" fill="#999"/><circle cx="210" cy="30" r="9" fill="#fde7d6" stroke="#111"/><line x1="210" y1="39" x2="210" y2="50" stroke="#111" stroke-width="2"/><line x1="160" y1="70" x2="160" y2="100" stroke="#1d4ed8" stroke-dasharray="3 3"/><text x="150" y="112" font-size="11" fill="#1d4ed8">center</text></svg>`,
 orbit:`<svg viewBox="0 0 300 160" width="280"><ellipse cx="150" cy="80" rx="130" ry="62" fill="none" stroke="#111" stroke-dasharray="5 4"/><circle cx="85" cy="80" r="16" fill="#1d4ed8"/><circle cx="20" cy="80" r="5" fill="#c2571a"/><circle cx="280" cy="80" r="5" fill="#c2571a"/><text x="8" y="100" font-size="11">perigee</text><text x="246" y="100" font-size="11">apogee</text></svg>`,
 tank:`<svg viewBox="0 0 220 170" width="190"><path d="M40 20 V150 H180 V20" fill="none" stroke="#111" stroke-width="2"/><rect x="41" y="45" width="138" height="104" fill="#dbeafe"/><line x1="41" y1="45" x2="179" y2="45" stroke="#1d4ed8"/><circle cx="110" cy="110" r="4" fill="#111"/><line x1="195" y1="45" x2="195" y2="110" stroke="#111" marker-end="url(#aht)"/><text x="200" y="80" font-size="11">h</text><defs><marker id="aht" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs></svg>`,
 pipe:`<svg viewBox="0 0 320 110" width="300"><path d="M10 25 H140 L190 42 H310 M10 85 H140 L190 68 H310" fill="none" stroke="#111" stroke-width="2"/><rect x="10" y="26" width="130" height="58" fill="#dbeafe"/><path d="M140 26 L190 43 V67 L140 84 Z" fill="#dbeafe"/><rect x="190" y="43" width="120" height="24" fill="#dbeafe"/><text x="60" y="60" font-size="11">A₁, v₁</text><text x="225" y="59" font-size="11">A₂, v₂</text></svg>`,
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
Object.assign(FIG,window.DORAL_FIG||{});
const fig=k=>FIG[k]?`<div class="zfig">${FIG[k]}<div class="cap">Sketch (not to scale)</div></div>`:"";

/* ---------- layout ---------- */
const app=document.getElementById("app");
app.innerHTML=`<div class="zt"><a href="../../">← Z-Math: all courses</a><a href="../">Doral: all courses</a>${C.book?`<a href="${C.book}" target="_blank" rel="noopener">Open ${C.bookName} ↗</a>`:""}</div>
<header class="zh"><div class="w"><p class="k">Doral · Tests &amp; Quizzes</p><h1>${C.name}</h1><p>Practice versions of the Doral class assessments, solved step by step, with a study guide, practice problems, multiple choice and a study deck for each one.</p></div></header>
<nav class="zn"><div class="w"><a href="#home" data-k="home">All units</a>${UN.map(n=>`<a href="#u/${n}" data-k="u${n}">Unit ${n}</a>`).join("")}</div></nav><main class="zm" id="zm"></main>`;
const M=document.getElementById("zm");
const UNAMES=C.units, CLASSU=UN.filter(n=>A.some(a=>a.unitn===n&&!a.ahead));
const route=()=>{ const h=(location.hash||"#home").slice(1).split("/"); const a=h[0]==="a"?A.find(x=>x.id===h[1]):null; const un=a?a.unitn:(h[0]==="u"?+h[1]:0);
 document.querySelectorAll(".zn a").forEach(x=>x.classList.toggle("on",x.dataset.k===(un?"u"+un:"home"))); const on=document.querySelector(".zn a.on"); if(on) on.scrollIntoView({inline:"center",block:"nearest"});
 a?page(a,h[2]||"paper"):un?unitList(un):home(); scrollTo(0,0); };
addEventListener("hashchange",route);

const card=a=>`<a class="zu" href="#a/${a.id}"><b>${E(a.title)}</b><span>${E(a.kind)} · ${E(a.format)}${a.ahead?" · prepared ahead":""}</span></a>`;
function unitBlock(n){ const L=A.filter(a=>a.unitn===n).sort((a,b)=>(a.ahead?1:0)-(b.ahead?1:0)); if(!L.length) return "";
 if(L[0].ahead) return `<div class="zgrid">${L.map(card).join("")}</div>`;
 const grp={}; L.forEach(a=>{ (grp[a.when]=grp[a.when]||[]).push(a); });
 return Object.entries(grp).map(([w,G])=>`<h4 style="margin:12px 0 6px;color:#9a3412">${E(w)}</h4><div class="zgrid">${G.map(card).join("")}</div>`).join(""); }
function home(){
 const intro=CLASSU.length?`Units tagged <b>from class</b> (${CLASSU.length>1?"Units ":"Unit "}${CLASSU.join(", ")}) hold new versions of the real Doral tests and quizzes, in the order they were given. Everything else is <b>prepared ahead</b> in the same style, so students can study before the class gets there; it will be updated to match the Doral papers as those come in.`:`Every unit is <b>prepared ahead</b> in the Doral style (same kind of problems, VAR lists and step-by-step solutions), so students can study before the class gets there. Each unit will be updated to match the real Doral papers as they come in.`;
 M.innerHTML=`<h2 class="zt2">Doral ${C.name}</h2>
 <p class="zsub">${intro}</p>
 <div class="zcard"><b>How to use each assessment</b><ol class="zlist"><li><b>Assessment</b>: print it or work it on paper, timed, with no notes.</li><li><b>Solutions</b>: check every part step by step. Open one step at a time if you are stuck.</li><li><b>Study guide</b>: the ideas, equations and common mistakes behind the problems${C.book?`, with links into ${C.bookName}`:""}.</li><li><b>Practice</b>: new problems of the same type; type your answers and get them checked.</li><li><b>Multiple choice</b> and <b>Study deck</b>: quick review before the real test.</li></ol></div>
 ${UN.map(n=>`<h3 class="dh">Unit ${n}: ${UNAMES[n]}${A.some(a=>a.unitn===n&&a.ahead)&&CLASSU.includes(n)?` <span style="font:600 12px system-ui;color:#166534;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:999px;padding:2px 8px;vertical-align:middle">from class + prepared ahead</span>`:!CLASSU.includes(n)?` <span style="font:600 12px system-ui;color:#9a3412;background:#fff7ed;border:1px solid #fed7aa;border-radius:999px;padding:2px 8px;vertical-align:middle">prepared ahead</span>`:` <span style="font:600 12px system-ui;color:#166534;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:999px;padding:2px 8px;vertical-align:middle">from class</span>`}</h3>${unitBlock(n)}`).join("")}
 <p class="zhint" style="margin-top:18px">Names in the problems are made up. All numbers and stories are new; the answers were computed, not copied.</p>`; }
function unitList(n){ const L=A.filter(a=>a.unitn===n);
 M.innerHTML=`<h2 class="zt2">Unit ${n}: ${UNAMES[n]}</h2><p class="zsub">${CLASSU.includes(n)?(A.some(a=>a.unitn===n&&a.ahead)?"New versions of the Doral class tests for this unit come first; the prepared-ahead set follows.":"New versions of the Doral class tests and quizzes for this unit, in the order they were given."):"Prepared ahead in the Doral style. It will be updated to match the class papers when they arrive."}</p>${unitBlock(n)}
 ${C.book?`<div class="zcard">Go deeper in ${C.bookName}: <a href="${C.book}${C.deep?`#u${n}/topics`:""}" target="_blank" rel="noopener">${C.deep?`Unit ${n} topics, practice, quiz and free response`:"open the book"} ↗</a></div>`:""}`; }

function meta(a){ return `<div class="dmeta"><span>${E(a.kind)}</span><span>${E(a.unit)}</span>${a.ahead?`<span style="background:#eef2ff;color:#3730a3;border-color:#c7d2fe">Prepared ahead (no class paper yet)</span>`:`<span>Given: ${E(a.when)}</span>`}<span>${E(a.format)}</span></div>`; }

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
 const ins=`<div class="dins"><b>Instructions.</b> ${a.instructions.join(" ")}<br><b>Scoring.</b> ${E(a.scoring)}</div>`;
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
function close(u,v,o){ if(!isFinite(u)) return false; if(o.angle){ let d=((u-v)%360+540)%360-180; return Math.abs(d)<=0.6; } if(o.tol===0) return Math.round(u)===Math.round(v); return Math.abs(u-v)<=Math.max(0.011*Math.abs(v),Math.min(0.02,0.05*Math.abs(v))); }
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
 const bank=!!C.bank&&a.cluster!=="measure";
 B.innerHTML=`<p class="zhint">Choose an answer to see the full explanation right away.</p><div id="dm1">${mine.map(qHTML).join("")}</div>
 ${bank?`<h3 class="dh">More from ${C.bookName}, Unit ${a.unitn}</h3><p class="zhint">Ten new questions every tap, drawn from the ${C.bookName} Unit ${a.unitn} bank.</p><button type="button" class="zbtn dark" id="dmore">Give me 10 questions</button><div id="dm2"></div>`:""}`;
 wire(B.querySelector("#dm1"),mine,"practice");
 if(bank) B.querySelector("#dmore").onclick=()=>{ const qs=ZP.pick(C.bank,[a.unitn],null,10).sort((x,y)=>x.lvl-y.lvl), box=B.querySelector("#dm2"); box.innerHTML=qs.map(qHTML).join(""); wire(box,qs,"practice"); B.querySelector("#dmore").textContent="↻ 10 new questions"; }; }

function deck(B,cards){ let d=[...cards], i=0, back=false;
 B.innerHTML=`<div class="zdeck"><p class="zhint">${cards.length} cards. Tap the card to flip it. “Again” brings a card back soon; “Got it” removes it.</p><div class="zcardf"></div><div class="ztabs"><button type="button" data-a="p">← Back</button><button type="button" data-a="a">Again</button><button type="button" data-a="g">Got it ✓</button><button type="button" data-a="s">Shuffle</button></div><p class="zhint" id="dds"></p></div>`;
 const c=B.querySelector(".zcardf"), s=B.querySelector("#dds"); const show=()=>{ if(!d.length){ c.textContent="All done! Shuffle to start again."; s.textContent=""; return; } c.classList.toggle("back",back); c.innerHTML=back?d[i][1]:d[i][0]; s.textContent=`Card ${i+1} of ${d.length}`; };
 c.onclick=()=>{ back=!back; show(); };
 B.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ const x=b.dataset.a; if(x==="s"){ d=ZP.SH(cards); i=0; } else if(!d.length) return; else if(x==="p") i=(i-1+d.length)%d.length; else if(x==="g"){ d.splice(i,1); i=d.length?i%d.length:0; } else { const y=d.splice(i,1)[0]; d.splice(Math.min(d.length,i+3),0,y); i=i%d.length; } back=false; show(); });
 show(); }

route();
})();
