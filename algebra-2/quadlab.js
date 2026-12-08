/* Unit 3 Quadratic Lab: lesson PDF, interactive graph explorer (drag points, change every value)
   and a problem generator with checking and step-by-step solutions. Self-initialising. */
(function(){
const PDF="pdf/quadratic-functions-lesson.pdf";
const has=id=>id==="unit-3";
const N=x=>{ const r=Math.round(x*1000)/1000; return Object.is(r,-0)?0:r; };
const f=x=>{ x=N(x); return (x<0?"−":"")+String(Math.abs(x)); };
const fs=x=>(N(x)<0?" − ":" + ")+String(Math.abs(N(x)));
const cf=a=>{ a=N(a); return a===1?"":a===-1?"−":f(a); };
const iv=(a,b)=>`(${a===-Infinity?"−∞":f(a)}, ${b===Infinity?"∞":f(b)})`;
const pt=(x,y)=>`(${f(x)}, ${f(y)})`;
function eqStd(a,b,c){ let s="y = "+cf(a)+"x²"; if(N(b)) s+=(N(b)<0?" − ":" + ")+(Math.abs(N(b))===1?"":Math.abs(N(b)))+"x"; if(N(c)) s+=fs(c); return s; }
function eqVtx(a,h,k){ let s="y = "+cf(a)+(N(h)?`(x${fs(-h)})²`:"x²"); if(N(k)) s+=fs(k); return s; }
function eqFac(a,r1,r2){ const p=r=>N(r)?`(x${fs(-r)})`:"x"; return "y = "+cf(a)+(N(r1)===N(r2)?p(r1)+"²":p(r1)+p(r2)); }
function feats(a,h,k){
  const b=-2*a*h, c=a*h*h+k, D=b*b-4*a*c, up=a>0;
  let roots=[]; if(Math.abs(D)<1e-9) roots=[h]; else if(D>0){ const s=Math.sqrt(-k/a); roots=[h-s,h+s]; }
  return {a,b,c,h,k,D,up,roots};
}
function signText(F){
  const {up,roots}=F, P="positive", M="negative";
  if(roots.length===0) return up?"positive for every x (never crosses the x-axis)":"negative for every x (never crosses the x-axis)";
  if(roots.length===1) return (up?`positive on ${iv(-Infinity,roots[0])} ∪ ${iv(roots[0],Infinity)}`:`negative on ${iv(-Infinity,roots[0])} ∪ ${iv(roots[0],Infinity)}`)+`; zero at x = ${f(roots[0])}`;
  const [r1,r2]=roots, out=`${iv(-Infinity,r1)} ∪ ${iv(r2,Infinity)}`, mid=iv(r1,r2);
  return up?`${P} on ${out}; ${M} on ${mid}`:`${P} on ${mid}; ${M} on ${out}`;
}
function rootText(F){ const r=F.roots; if(!r.length) return `none (discriminant ${f(F.D)} < 0)`; if(r.length===1) return `x = ${f(r[0])} (double root, discriminant 0)`; return `x = ${f(r[0])} and x = ${f(r[1])}`; }
const C={v:"#d62728",ax:"#7b3fb5",r:"#1a8f3c",y:"#e07b00",p:"#1f5fbf",inc:"#1a8f3c",dec:"#d62728",pos:"rgba(26,143,60,.14)",neg:"rgba(214,39,40,.13)"};
const dot=c=>`<span class="sw" style="background:${c}"></span>`;
const UP=`<b style="color:${C.inc}">↗</b>`, DN=`<b style="color:${C.dec}">↘</b>`;
function chart(cells){ return `<div class="nl">${cells.map(([t,cls,lab])=>`<div class="${cls}">${t}${lab?`<small>${lab}</small>`:""}</div>`).join("")}</div>`; }
function signChart(F){
  const r=F.roots, s=F.up?["+","−"]:["−","+"], c=x=>x==="+"?"cp":"cn";
  if(!r.length) return chart([["−∞","ck"],[s[0],c(s[0]),s[0]==="+"?"y > 0":"y < 0"],["∞","ck"]]);
  if(r.length===1) return chart([["−∞","ck"],[s[0],c(s[0])],["0","cz","x = "+f(r[0])],[s[0],c(s[0])],["∞","ck"]]);
  return chart([["−∞","ck"],[s[0],c(s[0])],["0","cz","x = "+f(r[0])],[s[1],c(s[1])],["0","cz","x = "+f(r[1])],[s[0],c(s[0])],["∞","ck"]]);
}
function monoChart(F){
  const L=F.up?DN:UP, R=F.up?UP:DN;
  return chart([["−∞","ck"],[L+(F.up?" decr.":" incr."),F.up?"cn":"cp"],[(F.up?"min ":"max ")+f(F.k),"cv","x = "+f(F.h)],[R+(F.up?" incr.":" decr."),F.up?"cp":"cn"],["∞","ck"]]);
}
function endHtml(F){ const y=F.up?"+∞":"−∞", aL=F.up?"↖":"↙", aR=F.up?"↗":"↘", col=F.up?C.inc:C.dec;
  return `<div class="eb"><span><b style="color:${col}">${aL}</b> as x → −∞, y → ${y}</span><span>as x → +∞, y → ${y} <b style="color:${col}">${aR}</b></span></div>`; }
function featRows(F){
  const {a,h,k,up}=F;
  return [
    ["Standard form",eqStd(F.a,F.b,F.c)],["Vertex form",eqVtx(a,h,k)],["Factored form",F.roots.length?eqFac(a,F.roots[0],F.roots[F.roots.length-1]):"not possible with real numbers"],
    ["Opens",up?`<b style="color:${C.inc}">∪ up</b> (a > 0)`:`<b style="color:${C.dec}">∩ down</b> (a < 0)`],["Shape",Math.abs(a)>1?"narrower than y = x² (|a| > 1)":Math.abs(a)<1?"wider than y = x² (|a| < 1)":"same width as y = x²"],
    [dot(C.v)+"Vertex",`<b style="color:${C.v}">${pt(h,k)}</b>`+(up?" — minimum":" — maximum")],[dot(C.ax)+"Axis of symmetry",`<b style="color:${C.ax}">x = ${f(h)}</b>`],[dot(C.y)+"y-intercept",`<b style="color:${C.y}">${pt(0,F.c)}</b>`],
    ["Discriminant",`b² − 4ac = ${f(F.D)} → ${F.D>1e-9?"2 real roots":Math.abs(F.D)<1e-9?"1 real root":"no real roots"}`],[dot(C.r)+"Roots (x-intercepts)",`<b style="color:${C.r}">${rootText(F)}</b>`],
    ["Domain / range",`all real numbers / ${up?`y ≥ ${f(k)}`:`y ≤ ${f(k)}`}`],
    ["End behavior",endHtml(F)+(up?"both ends up":"both ends down")],
    ["Monotonicity",monoChart(F)+(up?`${DN} decreasing on ${iv(-Infinity,h)}<br>${UP} increasing on ${iv(h,Infinity)}`:`${UP} increasing on ${iv(-Infinity,h)}<br>${DN} decreasing on ${iv(h,Infinity)}`)],
    ["Sign",signChart(F)+signText(F).replace(/positive/g,`<b style="color:${C.r}">+ positive</b>`).replace(/negative/g,`<b style="color:${C.dec}">− negative</b>`)],
    ["Transformation of y = x²",transText(a,h,k)]];
}
function transText(a,h,k){ const t=[]; if(a<0) t.push("reflect over the x-axis"); if(Math.abs(a)!==1) t.push(Math.abs(a)>1?`stretch vertically by ${f(Math.abs(a))}`:`compress vertically by ${f(Math.abs(a))}`);
  if(N(h)) t.push(`shift ${N(h)>0?"right":"left"} ${f(Math.abs(h))}`); if(N(k)) t.push(`shift ${N(k)>0?"up":"down"} ${f(Math.abs(k))}`); return t.length?t.join(", "):"none — this is the parent function"; }

/* ---------- styles ---------- */
const CSS=`.ql{font-family:'EB Garamond',Georgia,serif;color:#111}
.ql-pdf{display:flex;gap:16px;align-items:center;flex-wrap:wrap;border:2px solid #111;padding:14px 16px;margin:0 0 6px}
.ql-pdf .ic{width:54px;height:68px;border:2px solid #111;display:flex;align-items:flex-end;justify-content:center;font-weight:800;font-size:13px;padding-bottom:6px;position:relative;flex:none}
.ql-pdf .ic:before{content:"";position:absolute;right:-2px;top:-2px;border-style:solid;border-width:0 14px 14px 0;border-color:transparent #fff #111 transparent}
.ql-pdf h4{margin:0;font-size:21px}.ql-pdf p{margin:2px 0 0;font-style:italic;color:#444}
.ql-pdf .bt{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.ql a.qb,.ql button.qb{font:inherit;font-size:16px;padding:6px 14px;border:1.5px solid #111;background:#fff;color:#111;border-radius:999px;cursor:pointer;text-decoration:none}
.ql .qb.on,.ql .qb.dk{background:#111;color:#fff}
.ql .qb:hover{background:#111;color:#fff}
.ql-ex{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px;border:2px solid #111;padding:14px}
@media (max-width:860px){.ql-ex{grid-template-columns:1fr}}
.ql-modes,.ql-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 10px}
.ql-modes .gl,.ql-row .gl{font-variant:small-caps;letter-spacing:.06em;font-weight:700;margin-right:4px}
.ql svg{width:100%;height:auto;display:block;border:1.5px solid #111;touch-action:none;background:#fff;user-select:none}
.ql .sl{display:grid;grid-template-columns:28px 1fr 74px;gap:8px;align-items:center;margin:6px 0;font-size:18px;font-style:italic}
.ql .sl input[type=range]{accent-color:#111;width:100%}
.ql .sl input[type=number]{font:inherit;font-style:normal;font-size:16px;width:74px;padding:2px 4px;border:1.5px solid #111}
.ql .eq{font-size:24px;text-align:center;border:1.5px solid #111;padding:6px;margin:4px 0 10px;font-style:italic}
.ql table.ft{width:100%;border-collapse:collapse;font-size:15.5px}
.ql table.ft td{border:1px solid #111;padding:4px 7px;vertical-align:top}
.ql table.ft td:first-child{font-weight:700;width:36%;background:#f3f3f3}
.ql .hint{font-style:italic;color:#444;font-size:15px;margin:4px 0}
.ql .note{border-left:4px solid #111;background:#f4f4f4;padding:6px 10px;margin:8px 0;font-size:15.5px}
.ql-gen{border:2px solid #111;padding:14px;margin-top:16px}
.ql-gen .q{font-size:20px;margin:6px 0 10px}
.ql-gen .q b{font-style:italic;font-weight:600}
.ql-gen .ans{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px 14px;margin:6px 0 10px}
.ql-gen label{display:flex;flex-direction:column;font-size:15px;font-variant:small-caps;letter-spacing:.04em}
.ql-gen input,.ql-gen select{font:inherit;font-size:17px;padding:4px 6px;border:1.5px solid #111;font-variant:normal;letter-spacing:0}
.ql-gen input.ok{background:#e9e9e9;border-width:3px}.ql-gen input.no{border-style:dashed;border-width:2.5px}
.ql-gen .mk{font-size:14px;font-variant:normal;min-height:18px}
.ql-gen .sol{border-top:3px double #111;margin-top:10px;padding-top:8px}
.ql-gen .sol ol{margin:4px 0;padding-left:24px}.ql-gen .sol li{margin:3px 0}
.ql-gen .score{margin-left:auto;font-style:italic}
.ql .tiny{font-size:13px}
.ql .sw{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:middle}
.ql .nl{display:flex;margin:2px 0 6px;border:1.5px solid #111;font-size:15px;text-align:center}
.ql .nl>div{flex:1;padding:3px 2px;border-right:1px solid #111;display:flex;flex-direction:column;justify-content:center;font-weight:700}
.ql .nl>div:last-child{border-right:0}.ql .nl small{font-weight:400;font-size:11.5px;font-style:italic}
.ql .nl .ck{flex:.55;background:#f3f3f3;font-weight:400}.ql .nl .cp{background:rgba(26,143,60,.18);color:#11692b;font-size:19px}
.ql .nl .cn{background:rgba(214,39,40,.16);color:#a3191d;font-size:19px}.ql .nl .cz{flex:.8;color:#1a8f3c}.ql .nl .cv{flex:.9;color:#d62728}
.ql .eb{display:flex;flex-direction:column;gap:1px;margin-bottom:3px}.ql .eb b{font-size:20px}
.ql .lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px;margin:6px 0}
.ql table.ft td:first-child{white-space:nowrap}`;
function addCss(){ if(document.getElementById("ql-css")) return; const s=document.createElement("style"); s.id="ql-css"; s.textContent=CSS; document.head.appendChild(s); }

/* ---------- html ---------- */
function pdfHtml(){ return `<div class="ql"><div class="ql-pdf"><div class="ic">PDF</div><div><h4>Quadratic Functions &amp; Their Graphs — full lesson</h4>
<p>Vocabulary, the three forms, worked examples with end behavior, axis of symmetry, monotonicity and sign, practice, exit ticket and answer key.</p></div>
<div class="bt"><a class="qb dk" href="${PDF}" target="_blank" rel="noopener">Open PDF</a><a class="qb" href="${PDF}" download>Download</a></div></div></div>`; }
function html(){
  return `<div class="ql" data-ql>
<p class="lead2">Change any number or drag the black points and watch every feature of the parabola update. Then generate new problems, answer them, and check your work.</p>
<div class="ql-ex">
 <div>
  <div class="ql-modes"><span class="gl">Form</span><button type="button" class="qb on" data-qm="std">Standard</button><button type="button" class="qb" data-qm="vtx">Vertex</button><button type="button" class="qb" data-qm="fac">Factored</button></div>
  <div class="eq" data-qeq></div>
  <svg viewBox="0 0 520 520" data-qsvg aria-label="Graph of the parabola"></svg>
  <div class="lg"><span><span class="sw" style="background:#d62728"></span><b>V</b> vertex — drag to move</span><span><span class="sw" style="background:#1f5fbf;border-radius:2px"></span><b>P</b> — drag up/down to change a</span><span><span class="sw" style="background:#1a8f3c"></span><b>R</b> roots — drag left/right</span><span><span class="sw" style="background:#e07b00"></span>y-intercept</span><span><span class="sw" style="background:#7b3fb5"></span>axis of symmetry</span></div>
  <div class="lg"><span><b style="color:#1a8f3c;font-size:18px">+</b> green: y &gt; 0</span><span><b style="color:#d62728;font-size:18px">−</b> red: y &lt; 0</span><span><b style="color:#1a8f3c">↗</b> increasing</span><span><b style="color:#d62728">↘</b> decreasing</span><span>arrowheads ➜ end behavior</span></div>
  <div class="ql-row"><span class="gl">View</span><button type="button" class="qb" data-qz="10">±10</button><button type="button" class="qb" data-qz="20">±20</button>
   <label class="tiny"><input type="checkbox" data-qpar checked> parent y = x²</label><label class="tiny"><input type="checkbox" data-qsign checked> sign shading</label>
   <button type="button" class="qb" data-qrand>🎲 Random</button><button type="button" class="qb" data-qreset>Reset</button></div>
 </div>
 <div>
  <div data-qsl></div>
  <table class="ft" data-qft></table>
 </div>
</div>
<div class="ql-gen" data-qgen>
 <div class="ql-row"><span class="gl">Problem generator</span>
  <button type="button" class="qb on" data-qt="analyze">Analyze a function</button><button type="button" class="qb" data-qt="vertex">Write from vertex</button><button type="button" class="qb" data-qt="roots">Write from roots</button><button type="button" class="qb" data-qt="trans">Transformations</button>
  <span class="score" data-qscore></span></div>
 <div data-qbody></div>
 <div class="ql-row"><button type="button" class="qb dk" data-qnew>↻ New problem</button><button type="button" class="qb" data-qcheck>✔ Check</button><button type="button" class="qb" data-qsol>Show solution</button><button type="button" class="qb" data-qload>Graph it above ↑</button></div>
 <div data-qsolbox></div>
</div></div>`;
}

/* ---------- explorer ---------- */
function explorer(root){
  const S={a:1,h:0,k:0,mode:"std",Z:10,par:true,sign:true};
  const svg=root.querySelector("[data-qsvg]"), slb=root.querySelector("[data-qsl]"), ft=root.querySelector("[data-qft]"), eqb=root.querySelector("[data-qeq]");
  const W=520, PAD=26;
  const X=x=>PAD+(x+S.Z)/(2*S.Z)*(W-2*PAD), Y=y=>W-PAD-(y+S.Z)/(2*S.Z)*(W-2*PAD);
  const IX=px=>(px-PAD)/(W-2*PAD)*2*S.Z-S.Z, IY=py=>(W-PAD-py)/(W-2*PAD)*2*S.Z-S.Z;
  const snap=(v,s)=>Math.round(v/s)*s;
  let sliders={};
  function params(){ const F=feats(S.a,S.h,S.k);
    if(S.mode==="std") return [["a",F.a,-5,5,0.25],["b",F.b,-12,12,0.5],["c",F.c,-12,12,0.5]];
    if(S.mode==="vtx") return [["a",F.a,-5,5,0.25],["h",F.h,-10,10,0.5],["k",F.k,-10,10,0.5]];
    const r=F.roots; return [["a",F.a,-5,5,0.25],["r₁",r[0],-10,10,0.5],["r₂",r[r.length-1],-10,10,0.5]]; }
  function buildSliders(){
    if(S.mode==="fac"&&!feats(S.a,S.h,S.k).roots.length){ slb.innerHTML=`<div class="note">This parabola has no real roots, so it has no factored form. Switch to Standard or Vertex form, or drag it until it crosses the x-axis.</div>`; sliders={}; return; }
    slb.innerHTML=params().map(([n,v,lo,hi,st])=>`<div class="sl"><span>${n}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${N(v)}" data-qp="${n}"><input type="number" step="${st}" value="${N(v)}" data-qn="${n}"></div>`).join("")+`<div class="hint tiny">a cannot be 0 (then it is not a quadratic).</div>`;
    sliders={}; slb.querySelectorAll("[data-qp]").forEach(r=>{ const n=r.dataset.qp, num=slb.querySelector(`[data-qn="${n}"]`); sliders[n]=[r,num];
      const go=v=>{ v=parseFloat(v); if(!isFinite(v)) return; setParam(n,v); };
      r.oninput=()=>go(r.value); num.onchange=()=>go(num.value); });
  }
  function setParam(n,v){
    const F=feats(S.a,S.h,S.k);
    if(n==="a"){ if(Math.abs(v)<1e-9) v=v<0||S.a<0?-0.25:0.25;
      if(S.mode==="std"){ const b=F.b,c=F.c; S.a=v; S.h=-b/(2*v); S.k=c-b*b/(4*v); }
      else if(S.mode==="fac"){ const r=F.roots, r1=r[0], r2=r[r.length-1]; S.a=v; S.h=(r1+r2)/2; S.k=-v*(r1-r2)*(r1-r2)/4; }
      else S.a=v; }
    else if(n==="b"){ S.h=-v/(2*S.a); S.k=F.c-v*v/(4*S.a); }
    else if(n==="c"){ S.k=v-F.b*F.b/(4*S.a); }
    else if(n==="h") S.h=v; else if(n==="k") S.k=v;
    else { const r=F.roots; let r1=r[0], r2=r[r.length-1]; if(n==="r₁") r1=v; else r2=v; S.h=(r1+r2)/2; S.k=-S.a*(r1-r2)*(r1-r2)/4; }
    draw(); syncSliders();
  }
  function syncSliders(){ const p=params(); if(!Object.keys(sliders).length){ buildSliders(); return; }
    p.forEach(([n,v])=>{ const s=sliders[n]; if(!s) return; if(document.activeElement!==s[0]) s[0].value=N(v); if(document.activeElement!==s[1]) s[1].value=N(v); }); }
  function draw(){
    const F=feats(S.a,S.h,S.k), Z=S.Z, o=[];
    const step=Z>10?2:1;
    const inV=(x,y)=>Math.abs(x)<=Z&&Math.abs(y)<=Z;
    const signLabels=[];
    if(S.sign){ const xs=[-Z,...F.roots.filter(r=>r>-Z&&r<Z),Z];
      for(let i=0;i<xs.length-1;i++){ const m=(xs[i]+xs[i+1])/2, v=S.a*(m-S.h)**2+S.k, wd=X(xs[i+1])-X(xs[i]);
        if(v&&wd>26) signLabels.push(`<text x="${(X(xs[i])+X(xs[i+1]))/2}" y="${Y(0)+(v>0?-10:26)}" font-size="24" font-weight="800" text-anchor="middle" fill="${v>0?C.inc:C.dec}" paint-order="stroke" stroke="#fff" stroke-width="4">${v>0?"+":"−"}</text>`); } }
    o.push(`<defs>${["inc","dec","k"].map(n=>`<marker id="qlm-${n}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="${n==="k"?"#111":C[n]}"/></marker>`).join("")}</defs>`);
    for(let i=-Z;i<=Z;i+=step){ o.push(`<line x1="${X(i)}" y1="${Y(-Z)}" x2="${X(i)}" y2="${Y(Z)}" stroke="#e4e4e4"/><line x1="${X(-Z)}" y1="${Y(i)}" x2="${X(Z)}" y2="${Y(i)}" stroke="#e4e4e4"/>`); }
    if(S.sign){ const xs=[-Z,...F.roots.filter(r=>r>-Z&&r<Z),Z];
      for(let i=0;i<xs.length-1;i++){ const m=(xs[i]+xs[i+1])/2, v=S.a*(m-S.h)**2+S.k, wd=X(xs[i+1])-X(xs[i]);
        if(v>0) o.push(`<rect x="${X(xs[i])}" y="${Y(Z)}" width="${wd}" height="${Y(0)-Y(Z)}" fill="${C.pos}"/>`);
        else if(v<0) o.push(`<rect x="${X(xs[i])}" y="${Y(0)}" width="${wd}" height="${Y(-Z)-Y(0)}" fill="${C.neg}"/>`); } }
    o.push(`<line x1="${X(-Z)}" y1="${Y(0)}" x2="${X(Z)}" y2="${Y(0)}" stroke="#111" stroke-width="1.4"/><line x1="${X(0)}" y1="${Y(-Z)}" x2="${X(0)}" y2="${Y(Z)}" stroke="#111" stroke-width="1.4"/>`);
    const lab=Z>10?5:2; for(let i=-Z;i<=Z;i+=lab){ if(!i) continue; o.push(`<text x="${X(i)}" y="${Y(0)+15}" font-size="12" text-anchor="middle" fill="#555">${f(i)}</text><text x="${X(0)-6}" y="${Y(i)+4}" font-size="12" text-anchor="end" fill="#555">${f(i)}</text>`); }
    const path=fn=>{ let d=""; for(let i=0;i<=400;i++){ const x=-Z+2*Z*i/400, y=fn(x); const yy=Math.max(Math.min(y,Z*1.6),-Z*1.6); d+=(i?"L":"M")+X(x).toFixed(1)+","+Y(yy).toFixed(1); } return d; };
    o.push(`<clipPath id="qlclip"><rect x="${PAD}" y="${PAD}" width="${W-2*PAD}" height="${W-2*PAD}"/></clipPath><g clip-path="url(#qlclip)">`);
    if(S.par) o.push(`<path d="${path(x=>x*x)}" fill="none" stroke="#999" stroke-width="1.5" stroke-dasharray="6 5"/>`);
    o.push(`<line x1="${X(S.h)}" y1="${Y(-Z)}" x2="${X(S.h)}" y2="${Y(Z)}" stroke="${C.ax}" stroke-width="1.8" stroke-dasharray="7 5"/>`);
    o.push(`</g>`);
    // the parabola: left branch red/green by monotonicity, right branch the other colour; arrowheads show end behaviour
    const fy=x=>S.a*(x-S.h)**2+S.k, M=Z*0.985;
    const branch=(x0,x1,col,mk,atStart)=>{ let pts=[]; for(let i=0;i<=200;i++){ const x=x0+(x1-x0)*i/200, y=fy(x); if(Math.abs(y)<=M&&Math.abs(x)<=M) pts.push(X(x).toFixed(1)+","+Y(y).toFixed(1)); else if(pts.length) break; }
      if(pts.length<2) return ""; return `<polyline points="${pts.join(" ")}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" ${atStart?"marker-start":"marker-end"}="url(#qlm-${mk})"/>`; };
    // left branch drawn from vertex outward (so arrow at far end), right branch likewise
    const lcol=F.up?C.dec:C.inc, rcol=F.up?C.inc:C.dec;
    o.push(branch(S.h,-Z*1.2,lcol,F.up?"dec":"inc",false), branch(S.h,Z*1.2,rcol,F.up?"inc":"dec",false));
    // monotonicity arrows beside each branch
    const ma=(x,col,txt)=>{ const y=fy(x); if(!inV(x,y)) return ""; const d=0.8, y2=fy(x+(x<S.h?d:-d)); const ox=x<S.h?-1:1;
      return `<text x="${X(x)+ox*16}" y="${Y(y)+4}" font-size="22" font-weight="800" text-anchor="${ox<0?"end":"start"}" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="4">${txt}</text>`; };
    const dx=Math.max(1.2,Math.min(3,Math.sqrt(Math.abs((Z*0.5)/S.a))));
    o.push(ma(S.h-dx,lcol,F.up?"↘":"↗"), ma(S.h+dx,rcol,F.up?"↗":"↘"));
    o.push(...signLabels);
    const lbl=(x,y,t,dx,dy,anc,col)=>`<text x="${X(x)+dx}" y="${Y(y)+dy}" font-size="14" font-weight="600" font-style="italic" fill="${col||"#111"}" text-anchor="${anc||"start"}" paint-order="stroke" stroke="#fff" stroke-width="4">${t}</text>`;
    if(inV(0,F.c)) o.push(`<circle cx="${X(0)}" cy="${Y(F.c)}" r="6" fill="#fff" stroke="${C.y}" stroke-width="3"/>`+lbl(0,F.c,"y-int "+pt(0,F.c),9,-9,"start",C.y));
    F.roots.forEach((r,i)=>{ if(inV(r,0)) o.push(`<circle cx="${X(r)}" cy="${Y(0)}" r="8.5" fill="${C.r}" stroke="#fff" stroke-width="1.5" data-qd="r${i}" style="cursor:ew-resize"/>`+lbl(r,0,"R "+f(r),0,26,"middle",C.r)); });
    const px=S.h+1, py=S.a+S.k;
    if(inV(px,py)) o.push(`<rect x="${X(px)-7}" y="${Y(py)-7}" width="14" height="14" fill="${C.p}" stroke="#fff" stroke-width="1.5" data-qd="p" style="cursor:ns-resize"/>`+lbl(px,py,"P "+pt(px,py),11,4,"start",C.p));
    if(inV(S.h,S.k)) o.push(`<circle cx="${X(S.h)}" cy="${Y(S.k)}" r="9.5" fill="${C.v}" stroke="#fff" stroke-width="1.5" data-qd="v" style="cursor:move"/>`+lbl(S.h,S.k,"V "+pt(S.h,S.k),13,S.a>0?22:-13,"start",C.v));
    o.push(`<text x="${W-PAD-4}" y="${PAD+16}" font-size="13" font-weight="600" fill="${C.ax}" text-anchor="end" font-style="italic">axis x = ${f(S.h)}</text>`);
    svg.innerHTML=o.join("");
    eqb.textContent=S.mode==="std"?eqStd(F.a,F.b,F.c):S.mode==="vtx"?eqVtx(S.a,S.h,S.k):(F.roots.length?eqFac(S.a,F.roots[0],F.roots[F.roots.length-1]):eqVtx(S.a,S.h,S.k));
    ft.innerHTML=featRows(F).map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join("");
    root.querySelectorAll("[data-qz]").forEach(b=>b.classList.toggle("on",+b.dataset.qz===S.Z));
  }
  // dragging
  let drag=null;
  const loc=e=>{ const r=svg.getBoundingClientRect(); return [IX((e.clientX-r.left)/r.width*W), IY((e.clientY-r.top)/r.height*W)]; };
  svg.addEventListener("pointerdown",e=>{ const t=e.target.dataset&&e.target.dataset.qd; if(!t) return; e.preventDefault(); const F=feats(S.a,S.h,S.k); drag={t,roots:F.roots.slice()}; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove",e=>{ if(!drag) return; const [x,y]=loc(e), Z=S.Z, cl=v=>Math.max(-Z,Math.min(Z,v));
    if(drag.t==="v"){ S.h=snap(cl(x),0.5); S.k=snap(cl(y),0.5); }
    else if(drag.t==="p"){ let a=snap(cl(y)-S.k,0.25); if(Math.abs(a)<0.25) a=S.a<0?-0.25:0.25; S.a=a; }
    else { const R=drag.roots, i=+drag.t[1]; let r1=R[0], r2=R[R.length-1]; const v=snap(cl(x),0.5); if(i===0) r1=v; else r2=v; S.h=(r1+r2)/2; S.k=-S.a*(r1-r2)*(r1-r2)/4; drag.roots=[r1,r2]; }
    draw(); syncSliders(); });
  const end=()=>{ if(drag){ drag=null; buildSliders(); } };
  svg.addEventListener("pointerup",end); svg.addEventListener("pointercancel",end);
  root.querySelectorAll("[data-qm]").forEach(b=>b.onclick=()=>{ S.mode=b.dataset.qm; root.querySelectorAll("[data-qm]").forEach(x=>x.classList.toggle("on",x===b)); buildSliders(); draw(); });
  root.querySelectorAll("[data-qz]").forEach(b=>b.onclick=()=>{ S.Z=+b.dataset.qz; draw(); });
  root.querySelector("[data-qpar]").onchange=e=>{ S.par=e.target.checked; draw(); };
  root.querySelector("[data-qsign]").onchange=e=>{ S.sign=e.target.checked; draw(); };
  root.querySelector("[data-qreset]").onclick=()=>set(1,0,0);
  root.querySelector("[data-qrand]").onclick=()=>{ const A=[-3,-2,-1,-0.5,0.5,1,2,3]; set(A[ri(0,7)],ri(-6,6),ri(-8,8)); };
  function set(a,h,k){ S.a=a; S.h=h; S.k=k; buildSliders(); draw(); }
  buildSliders(); draw();
  return {set,show:(a,h,k,mode)=>{ if(mode){ S.mode=mode; root.querySelectorAll("[data-qm]").forEach(x=>x.classList.toggle("on",x.dataset.qm===mode)); } S.Z=Math.max(Math.abs(h),Math.abs(k),Math.abs(a*(0-h)**2+k))>9?20:10; set(a,h,k); }};
}

/* ---------- generator ---------- */
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[ri(0,a.length-1)];
function parseNum(s){ s=String(s).trim().replace(/−/g,"-").replace(/\s+/g,""); if(!s) return NaN; const m=s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/); if(m) return +m[1]/+m[2]; return Number(s); }
function parseList(s){ s=String(s).trim().toLowerCase(); if(/^(none|no|ø|∅|no real roots?|dne)$/.test(s)) return []; return s.replace(/[x=]/g," ").split(/[,;\s]+|\band\b/).filter(Boolean).map(parseNum); }
const near=(u,v)=>isFinite(u)&&Math.abs(u-v)<0.011;
function genProblem(type){
  if(type==="analyze"){
    const a=pick([-3,-2,-1,-1,1,1,2,3]); let h,k,form;
    const real=Math.random()<0.8;
    if(real){ const r1=ri(-6,5), r2=r1+(Math.random()<0.15?0:ri(1,6)); const rr=[r1,r2]; h=(rr[0]+rr[1])/2; k=-a*(rr[0]-rr[1])**2/4; form=pick(["std","vtx","fac"]); if(Math.abs(a*h*h+k)>40){ return genProblem(type); } }
    else { h=ri(-4,4); k=(a>0?1:-1)*ri(1,6); form=pick(["std","vtx"]); }
    const F=feats(a,h,k), eq=form==="std"?eqStd(F.a,F.b,F.c):form==="vtx"?eqVtx(a,h,k):eqFac(a,F.roots[0],F.roots[F.roots.length-1]);
    const steps=[];
    if(form==="std"){ steps.push(`a = ${f(a)}, b = ${f(F.b)}, c = ${f(F.c)}.`,`Axis of symmetry: x = −b/(2a) = ${f(-F.b)}/${f(2*a)} = ${f(h)}.`,`Vertex: substitute x = ${f(h)}: y = ${f(k)}, so V = ${pt(h,k)}.`,`y-intercept: (0, c) = ${pt(0,F.c)}.`,`Discriminant: b² − 4ac = ${f(F.b*F.b)} − ${f(4*a*F.c)} = ${f(F.D)}.`); }
    else if(form==="vtx"){ steps.push(`Vertex form y = a(x − h)² + k with a = ${f(a)}, h = ${f(h)}, k = ${f(k)}: V = ${pt(h,k)}, axis x = ${f(h)}.`,`y-intercept: x = 0 gives y = ${f(a)}·(${f(-h)})² ${fs(k)} = ${f(F.c)}.`,F.roots.length?`Roots: ${f(a)}(x ${fs(-h)})² = ${f(-k)} → (x ${fs(-h)})² = ${f(-k/a)} → x = ${f(h)} ± ${f(Math.sqrt(-k/a))}.`:`Roots: (x ${fs(-h)})² = ${f(-k/a)} < 0, so there are no real roots.`); }
    else { steps.push(`Roots straight from the factors: x = ${f(F.roots[0])} and x = ${f(F.roots[F.roots.length-1])} (flip the signs).`,`Axis of symmetry: halfway between the roots, x = ${f(h)}.`,`Vertex: substitute x = ${f(h)}: y = ${f(k)}, so V = ${pt(h,k)}.`,`y-intercept: x = 0 gives y = ${f(F.c)}.`); }
    steps.push(`Opens ${F.up?"up":"down"} because a ${F.up?">":"<"} 0, so the vertex is a ${F.up?"minimum":"maximum"} and the range is ${F.up?"y ≥ ":"y ≤ "}${f(k)}.`,`Roots: ${rootText(F)}.`,
      `End behavior: ${F.up?"both ends go up (y → +∞)":"both ends go down (y → −∞)"}.`,`Monotonicity: ${F.up?`decreasing on ${iv(-Infinity,h)}, increasing on ${iv(h,Infinity)}`:`increasing on ${iv(-Infinity,h)}, decreasing on ${iv(h,Infinity)}`}.`,`Sign: ${signText(F)}.`);
    return {type,q:`Analyze <b>${eq}</b>. Find each feature.`,load:[a,h,k,form],
      fields:[["vx","Vertex x",h],["vy","Vertex y",k],["ax","Axis of symmetry  x =",h],["yi","y-intercept  y =",F.c],["rt","Roots (comma, or “none”)",F.roots,"list"],["op","Opens",F.up?"up":"down","sel",["up","down"]],["mm","Vertex is a",F.up?"minimum":"maximum","sel",["minimum","maximum"]],["eb","End behavior",F.up?"both up":"both down","sel",["both up","both down","left up, right down","left down, right up"]]],steps};
  }
  if(type==="vertex"){
    const a=pick([-3,-2,-1,-0.5,0.5,1,2,3]), h=ri(-5,5), k=ri(-6,6); let d=pick([-3,-2,-1,1,2,3]); if(a===0.5||a===-0.5) d=pick([-2,2,-4,4]); const x=h+d, y=a*d*d+k;
    return {type,q:`Write the equation of the parabola with vertex <b>${pt(h,k)}</b> that passes through <b>${pt(x,y)}</b>.`,load:[a,h,k,"vtx"],
      fields:[["a","a =",a],["h","h =",h],["k","k =",k]],
      steps:[`Start from vertex form: y = a(x ${fs(-h)})² ${fs(k)}.`,`Substitute ${pt(x,y)}: ${f(y)} = a(${f(x)} ${fs(-h)})² ${fs(k)} = ${f(d*d)}a ${fs(k)}.`,`${f(y-k)} = ${f(d*d)}a, so a = ${f(a)}.`,`Answer: <b>${eqVtx(a,h,k)}</b>, which is ${eqStd(a,-2*a*h,a*h*h+k)} in standard form.`]};
  }
  if(type==="roots"){
    const a=pick([-3,-2,-1,1,2,3]), r1=ri(-6,3), r2=r1+ri(1,7); let px=pick([0,r2+1,r1-1]); if(px===r1||px===r2) px=0; const py=a*(px-r1)*(px-r2);
    return {type,q:`Write the equation of the parabola with x-intercepts <b>${f(r1)}</b> and <b>${f(r2)}</b> that passes through <b>${pt(px,py)}</b>.`,load:[a,(r1+r2)/2,-a*(r1-r2)**2/4,"fac"],
      fields:[["a","a =",a],["vx","Vertex x",(r1+r2)/2],["vy","Vertex y",-a*(r1-r2)**2/4]],
      steps:[`Start from factored form: y = a(x ${fs(-r1)})(x ${fs(-r2)}).`,`Substitute ${pt(px,py)}: ${f(py)} = a(${f(px-r1)})(${f(px-r2)}) = ${f((px-r1)*(px-r2))}a, so a = ${f(a)}.`,`Answer: <b>${eqFac(a,r1,r2)}</b> = ${eqStd(a,-a*(r1+r2),a*r1*r2)}.`,`Vertex: x = (${f(r1)} + ${f(r2)})/2 = ${f((r1+r2)/2)}, y = ${f(-a*(r1-r2)**2/4)}.`]};
  }
  const a=pick([-3,-2,-1,-0.5,0.5,2,3,-1]), h=pick([-5,-4,-3,-2,-1,1,2,3,4,5]), k=pick([-6,-4,-3,-2,2,3,5,0]);
  return {type,q:`Describe how <b>${eqVtx(a,h,k)}</b> is transformed from y = x², then give the vertex.`,load:[a,h,k,"vtx"],
    fields:[["re","Reflected over x-axis?",a<0?"yes":"no","sel",["no","yes"]],["sc","Vertical",Math.abs(a)>1?"stretch":"compression","sel",["stretch","compression"]],["by","…by a factor of",Math.abs(a)],["hs","Horizontal shift (+ right, − left)",h],["vs","Vertical shift (+ up, − down)",k]],
    steps:[`Compare with y = a(x − h)² + k: a = ${f(a)}, h = ${f(h)}, k = ${f(k)}.`,`${a<0?"a < 0: reflect over the x-axis.":"a > 0: no reflection."}`,`|a| = ${f(Math.abs(a))} ${Math.abs(a)>1?"> 1: vertical stretch (narrower)":"< 1: vertical compression (wider)"}.`,`h = ${f(h)}: shift ${h>0?"right":"left"} ${f(Math.abs(h))} (watch the sign inside the parentheses).`,`k = ${f(k)}: ${k?`shift ${k>0?"up":"down"} ${f(Math.abs(k))}`:"no vertical shift"}.`,`Vertex ${pt(h,k)}; ${a>0?"minimum":"maximum"}.`]};
}
function generator(root,ex){
  const box=root.querySelector("[data-qgen]"), body=box.querySelector("[data-qbody]"), sol=box.querySelector("[data-qsolbox]"), sc=box.querySelector("[data-qscore]");
  let type="analyze", P=null, right=0, tried=0;
  function render(){ P=genProblem(type); sol.innerHTML="";
    body.innerHTML=`<div class="q">${P.q}</div><div class="ans">${P.fields.map(([id,l,v,kind,opts])=>`<label>${l}${kind==="sel"?`<select data-f="${id}"><option value="">—</option>${opts.map(o=>`<option>${o}</option>`).join("")}</select>`:`<input data-f="${id}" autocomplete="off" inputmode="text" placeholder="${kind==="list"?"e.g. −1, 3":"number or fraction"}">`}<span class="mk" data-m="${id}"></span></label>`).join("")}</div>`;
    body.querySelectorAll("input").forEach(i=>i.addEventListener("keydown",e=>{ if(e.key==="Enter") check(); }));
  }
  function check(){ let ok=0;
    P.fields.forEach(([id,l,v,kind])=>{ const el=body.querySelector(`[data-f="${id}"]`), mk=body.querySelector(`[data-m="${id}"]`); let good;
      if(kind==="sel") good=el.value===v; else if(kind==="list"){ const got=parseList(el.value).sort((x,y)=>x-y), want=v.slice().sort((x,y)=>x-y); const w=want.length===2&&near(want[0],want[1])?[want[0]]:want; const g=[...new Set(got.map(N))]; good=g.length===w.length&&g.every((x,i)=>near(x,w[i])); }
      else good=near(parseNum(el.value),v);
      el.classList.toggle("ok",good); el.classList.toggle("no",!good); mk.textContent=good?"✔ correct":(el.value?"✘ try again":"✘ missing"); if(good) ok++; });
    tried++; if(ok===P.fields.length) right++; sc.textContent=`${right} of ${tried} problems fully correct`; }
  box.querySelectorAll("[data-qt]").forEach(b=>b.onclick=()=>{ type=b.dataset.qt; box.querySelectorAll("[data-qt]").forEach(x=>x.classList.toggle("on",x===b)); render(); });
  box.querySelector("[data-qnew]").onclick=render;
  box.querySelector("[data-qcheck]").onclick=check;
  box.querySelector("[data-qsol]").onclick=()=>{ sol.innerHTML=`<div class="sol"><b>Solution</b><ol>${P.steps.map(s=>`<li>${s}</li>`).join("")}</ol></div>`; };
  box.querySelector("[data-qload]").onclick=()=>{ ex.show(...P.load); const t=root.querySelector(".ql-ex"); window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-120,behavior:"smooth"}); };
  render();
}
function init(root){ if(root.dataset.qlReady) return; root.dataset.qlReady=1; const ex=explorer(root); generator(root,ex); }
function scan(){ addCss(); document.querySelectorAll("[data-ql]").forEach(r=>{ if(r.isConnected) init(r); }); }
new MutationObserver(()=>{ if(document.querySelector("[data-ql]:not([data-ql-ready])")) scan(); }).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",scan);
addCss();
window.A2QLAB={has,html,pdfHtml,feats,genProblem};
})();
