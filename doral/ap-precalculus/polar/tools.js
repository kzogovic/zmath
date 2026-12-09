/* Doral · Polar unit · Tools: Points ↔ Graph, Rate of Change (3.15), Unit Circle. */
(function(){
"use strict";
const P=window.PZ, Fm=window.PFAM, {PI,M,num,d2}=P, $=s=>document.querySelector(s);
const {gridSVG,pathG,sliderHTML,angRaw,fmt,stopPlays}=Fm;
const trig=(fn,x)=>fn==="sin"?Math.sin(x):Math.cos(x);
const NR='<div class="namerow">Name <span></span> Date <span class="s"></span> Period <span class="s"></span></div>';
const ang=t=>angRaw(t)||("≈ "+t.toFixed(2));

/* equations of the form r = a + b·fn(kθ) */
const EQS=[{a:2,b:2,k:1,fn:"cos"},{a:1,b:2,k:1,fn:"cos"},{a:3,b:-2,k:1,fn:"sin"},{a:2,b:-4,k:1,fn:"sin"},{a:3,b:-2,k:1,fn:"cos"},{a:4,b:1,k:1,fn:"cos"},{a:0,b:4,k:1,fn:"cos"},{a:0,b:3,k:1,fn:"sin"},{a:0,b:4,k:2,fn:"sin"},{a:0,b:4,k:3,fn:"cos"},{a:0,b:3,k:2,fn:"cos"},{a:0,b:4,k:3,fn:"sin"},{a:1,b:1,k:1,fn:"sin"},{a:3,b:0,k:1,fn:"cos"}];
const eqS=q=>{ const tr=`${q.fn}${q.k===1?" θ":`(${q.k}θ)`}`;
  if(q.b===0) return `r = ${num(q.a)}`; if(q.a===0) return `r = ${q.b===1?"":q.b===-1?M:num(q.b)+" "}${tr}`;
  return `r = ${num(q.a)} ${q.b<0?M:"+"} ${Math.abs(q.b)===1?"":Math.abs(q.b)+" "}${tr}`; };
const rf=q=>t=>q.a+q.b*trig(q.fn,q.k*t);
const drf=q=>t=>q.b*q.k*(q.fn==="sin"?Math.cos(q.k*t):-Math.sin(q.k*t));
const Rof=q=>Math.max(1,Math.abs(q.a)+Math.abs(q.b));
function exactR(q,t){ const x=((q.k*t)%(2*PI)+2*PI)%(2*PI), j=P.UCV.findIndex(v=>Math.abs(v-x)<1e-9);
  if(j<0||q.a%1||q.b%1) return null; return P.ex(q.a,q.b,q.fn==="cos"?P.UC[j][1]:P.UC[j][2]); }
const rStr=(q,t)=>{ const e=exactR(q,t), v=rf(q)(t); if(e!==null) return /√|\//.test(e)?`${e} ≈ ${d2(v)}`:e; return "≈ "+d2(v); };
const eqPick=(sel,attr)=>`<div class="ctl"><span class="cl">Equation</span>${EQS.map((q,i)=>`<button class="pill sm${i===sel?" dark":""}" data-${attr}="${i}">${eqS(q)}</button>`).join("")}</div>`;

/* motion intervals on [0, 2π]: away / toward the pole */
function motion(f,df){
  const N=2400, cat=t=>{ const r=f(t),d=df(t); if(Math.abs(r)<1e-9||Math.abs(d)<1e-9) return 0; return (r>0)===(d>0)?1:-1; };
  const segs=[]; let cur=null;
  for(let i=0;i<=N;i++){ const t=2*PI*i/N, c=cat(t); if(c===0) continue;
    if(!cur){ cur={a:0,b:t,c}; continue; }
    if(c!==cur.c){ let lo=2*PI*(i-1)/N, hi=t; for(let k=0;k<50;k++){ const m=(lo+hi)/2; if(cat(m)===cur.c||cat(m)===0&&k<49) lo=m; else hi=m; } const bd=(lo+hi)/2; cur.b=bd; segs.push(cur); cur={a:bd,b:t,c}; }
    else cur.b=t; }
  if(cur){ cur.b=2*PI; segs.push(cur); }
  segs.forEach(s=>{ const m=(s.a+s.b)/2; s.rs=f(m)>0?"positive":"negative"; s.ds=df(m)>0?"increasing":"decreasing"; });
  return segs;
}
const snap=t=>{ const n=t/(PI/24); return Math.abs(n-Math.round(n))<1e-6?Math.round(n)*PI/24:t; };

/* ============ 1. Points ↔ Graph ============ */
let pg=null;
function renderPG(main){
  pg=pg||{mode:"p2g",qi:0}; newPG();
  main.innerHTML=`<div class="card fam"><h2>Points ↔ Graph <span class="aka">Topic 3.14 · from a table to a graph, and back</span></h2>
   <p><b>Points → Graph:</b> plot each (r, θ) from the table by clicking the grid; then connect them in order. <b>Graph → Points:</b> read r from the graph at a given θ, then name the equation.</p>
   <div class="ctl"><span class="cl">Mode</span><button class="pill sm" data-pgm="p2g">Points → Graph</button><button class="pill sm" data-pgm="g2p">Graph → Points</button></div>
   ${eqPick(pg.qi,"pgq")}<div class="ctl"><span class="cl"></span><button class="pill sm teal" id="pgRand">Random equation</button></div></div>
   <div class="ex"><div><div id="pgG" class="clickgrid"></div><p class="sub" id="pgMsg"></p></div><div id="pgSide"></div></div>`;
  drawPG();
}
function newPG(){ const q=EQS[pg.qi]; pg.step=q.k===1?PI/6:PI/12; pg.rows=[]; for(let t=0;t<2*PI-1e-9;t+=pg.step) pg.rows.push(snap(t));
  pg.done=[]; pg.row=0; pg.miss=0; pg.wrong=null; pg.connect=false; pg.show=false; pg.g2={list:[...pg.rows].sort(()=>Math.random()-.5).slice(0,8),i:0,ok:0,ans:null,choice:null}; }
function drawPG(){
  const q=EQS[pg.qi], f=rf(q), R=Rof(q);
  document.querySelectorAll("[data-pgm]").forEach(b=>b.classList.toggle("dark",b.dataset.pgm===pg.mode));
  document.querySelectorAll("[data-pgq]").forEach(b=>b.classList.toggle("dark",+b.dataset.pgq===pg.qi));
  const G=gridSVG(R,460,(X,Y)=>{ let s="";
    if(pg.mode==="p2g"){
      if(pg.show) s+=`<path d="${pathG(t=>[f(t),t],0,2*PI,X,Y)}" fill="none" stroke="#1f8a3a" stroke-width="2.5" opacity=".6"/>`;
      if(pg.connect&&pg.done.length>1) s+=`<path d="${pg.done.map((t,i)=>{ const r=f(t); return (i?"L":"M")+X(r*Math.cos(t)).toFixed(1)+" "+Y(r*Math.sin(t)).toFixed(1); }).join("")}" fill="none" stroke="#1d4e89" stroke-width="2"/>`;
      pg.done.forEach(t=>{ const r=f(t); s+=`<circle cx="${X(r*Math.cos(t))}" cy="${Y(r*Math.sin(t))}" r="5" fill="#1f8a3a"/>`; });
      if(pg.wrong) s+=`<path d="M${X(pg.wrong[0])-6} ${Y(pg.wrong[1])-6}l12 12m0 -12l-12 12" stroke="#c23a52" stroke-width="3"/>`;
      if(pg.row<pg.rows.length&&pg.miss>=2){ const t=pg.rows[pg.row], r=f(t), tt=r<0?t+PI:t; s+=`<path d="M${X(0)} ${Y(0)}L${X(R*1.2*Math.cos(tt))} ${Y(R*1.2*Math.sin(tt))}" stroke="#b45309" stroke-width="2" stroke-dasharray="6 4"/>`; }
    } else {
      s+=`<path d="${pathG(t=>[f(t),t],0,2*PI,X,Y)}" fill="none" stroke="#111" stroke-width="2.5"/>`;
      const g=pg.g2; if(g.i<g.list.length){ const t=g.list[g.i]; s+=`<path d="M${X(-R*1.2*Math.cos(t))} ${Y(-R*1.2*Math.sin(t))}L${X(R*1.2*Math.cos(t))} ${Y(R*1.2*Math.sin(t))}" stroke="#b45309" stroke-width="1.6" stroke-dasharray="6 4"/><path d="M${X(0)} ${Y(0)}L${X(R*1.2*Math.cos(t))} ${Y(R*1.2*Math.sin(t))}" stroke="#b45309" stroke-width="2.6"/>`;
        if(g.ans!==null){ const r=f(t); s+=`<circle cx="${X(r*Math.cos(t))}" cy="${Y(r*Math.sin(t))}" r="6" fill="#1f8a3a"/>`; } } }
    return s; });
  pg.X=G.X; pg.Y=G.Y; pg.sc=G.sc; pg.S=460; $("#pgG").innerHTML=G.svg;
  if(pg.mode==="p2g"){
    const done=pg.row>=pg.rows.length;
    $("#pgSide").innerHTML=`<div class="eqbig">${eqS(q)}</div><p class="sub">Plot the highlighted row. Each ring is 1 unit; rays every π/12. Negative r: go to the <b>opposite</b> ray.</p>
     <table class="tv pgt"><tr><th>θ</th><th>r</th><th></th></tr>${pg.rows.map((t,i)=>`<tr class="${i===pg.row?"cur":""}"><td>${ang(t)}</td><td>${rStr(q,t)}</td><td>${i<pg.row?"✓":""}</td></tr>`).join("")}</table>
     <div style="margin-top:8px"><button class="pill" id="pgCon">${pg.connect?"Hide the connecting line":"Connect the points"}</button><button class="pill" id="pgShow">${pg.show?"Hide":"Show"} the curve</button><button class="pill" id="pgAuto">Plot the next one for me</button><button class="pill" id="pgReset">Start over</button></div>`;
    $("#pgMsg").innerHTML=done?`<b>All ${pg.rows.length} points plotted!</b> Connect them in order of θ. ${q.b===0?"":`This is ${name(q)}.`}`:pg.wrong?`<span style="color:#c23a52">Not quite.</span> ${pg.miss>=2?"Hint: follow the orange ray and count "+fmt(Math.abs(+f(pg.rows[pg.row]).toFixed(2)))+" rings.":hint(f(pg.rows[pg.row]))}`:"Click the grid where the point belongs.";
    const cur=document.querySelector(".pgt tr.cur"); if(cur) cur.scrollIntoView({block:"nearest"});
  } else {
    const g=pg.g2;
    if(g.i<g.list.length){ const t=g.list[g.i];
      $("#pgSide").innerHTML=`<p>Question ${g.i+1} of ${g.list.length} · score ${g.ok}</p><p>Read the graph: what is <b>r</b> when <b>θ = ${ang(t)}</b>? (The solid orange ray is θ; the dashed part is the opposite ray, for negative r.)</p>
       <div class="ctl"><input type="number" step="0.25" id="pgIn" style="font:inherit;width:7em"><button class="pill teal" id="pgChk">Check</button>${g.ans!==null?`<button class="pill dark" id="pgNext">Next →</button>`:""}</div><p id="pgFb">${g.ans===null?"":g.ans}</p>`;
    } else { const opts=[q,...EQS.filter(x=>x!==q).sort(()=>Math.random()-.5).slice(0,3)]; if(!g.opts) g.opts=opts.sort(()=>Math.random()-.5);
      $("#pgSide").innerHTML=`<p><b>Score: ${g.ok} / ${g.list.length}</b></p><p>Last step: which equation is graphed?</p>${g.opts.map(o=>`<button class="pill${g.choice===o?(o===q?" teal":" dark"):""}" data-pgc="${EQS.indexOf(o)}">${eqS(o)}</button>`).join(" ")}<p>${g.choice?(g.choice===q?"✓ Correct! "+name(q)+".":"Not this one. Check r at θ = 0 and θ = π/2."):""}</p><button class="pill" id="pgReset">New round</button>`; }
    $("#pgMsg").textContent="Each ring is 1 unit.";
  }
}
const hint=r=>Math.abs(r)<1e-9?"r = 0 means the point is the pole.":r<0?"r is negative: go to the ray θ + π, then count |r| rings.":"Turn to the angle first, then count r rings out.";
const name=q=>{ if(q.a===0) return q.k===1?"a circle through the pole":`a rose with ${q.k%2?q.k:2*q.k} petals`; const x=Math.abs(q.a/q.b); return x<1?"a limaçon with an inner loop":x===1?"a cardioid":x<2?"a dimpled limaçon":"a convex limaçon"; };
function pgClick(e){
  const svg=$("#pgG svg"); if(!svg||pg.mode!=="p2g"||pg.row>=pg.rows.length) return;
  const rc=svg.getBoundingClientRect(), px=(e.clientX-rc.left)*pg.S/rc.width, py=(e.clientY-rc.top)*pg.S/rc.height;
  let x=(px-pg.S/2)/pg.sc, y=(pg.S/2-py)/pg.sc; const phi=Math.round(Math.atan2(y,x)/(PI/12))*PI/12, rho=Math.round(Math.hypot(x,y)*4)/4; x=rho*Math.cos(phi); y=rho*Math.sin(phi);
  const t=pg.rows[pg.row], r=rf(EQS[pg.qi])(t), ex=r*Math.cos(t), ey=r*Math.sin(t);
  if(Math.hypot(x-ex,y-ey)<.33){ pg.done.push(t); pg.row++; pg.miss=0; pg.wrong=null; } else { pg.miss++; pg.wrong=[x,y]; }
  drawPG();
}

/* ============ 2. Rate of change (3.15) ============ */
let rs=null;
function renderRate(main){
  rs=rs||{q:{a:2,b:2,k:1,fn:"cos"},i1:0,i2:12,tan:true};
  main.innerHTML=`<div class="card fam"><h2>Rate of Change <span class="aka">Topic 3.15 · advanced</span></h2>
   <p class="forms">average rate = (r(θ₂) − r(θ₁)) / (θ₂ − θ₁) &nbsp;·&nbsp; instantaneous rate = dr/dθ</p>
   <ul><li>The rate of change of <b>r</b> with respect to θ says how the signed distance changes per radian.</li><li><b>Away</b> from the pole when r and its rate have the <b>same sign</b>; <b>toward</b> the pole when they have opposite signs.</li><li>Relative extrema of r (rate changes sign) give the points farthest from / closest to the pole in that part of the curve.</li><li>Shrink [θ₁, θ₂] (press ▶ on θ₂ and watch) and the secant slope approaches the tangent slope dr/dθ.</li></ul></div>
  <div class="card noprint"><div class="ctl"><span class="cl">r = a + b·</span><button class="pill sm" data-rfn="cos">cos(kθ)</button><button class="pill sm" data-rfn="sin">sin(kθ)</button><span class="sub" style="margin-left:10px">Presets:</span>${EQS.slice(0,12).map((q,i)=>`<button class="pill sm" data-rq="${i}">${eqS(q)}</button>`).join("")}</div>
   ${sliderHTML("ra","a",-5,5,.5,rs.q.a,"rA")}${sliderHTML("rb","b",-5,5,.5,rs.q.b,"rB")}${sliderHTML("rk","k",1,5,1,rs.q.k,"rK")}
   ${sliderHTML("r1","θ₁",0,48,1,rs.i1,"rT1")}${sliderHTML("r2","θ₂",0,48,1,rs.i2,"rT2")}
   <label class="sub"><input type="checkbox" id="rTan" ${rs.tan?"checked":""}> show the tangent at θ₁ (instantaneous rate)</label></div>
  <div class="ex2"><div><h4>Polar graph</h4><div id="rP"></div></div><div><h4>r as a function of θ</h4><div id="rC"></div><p class="sub"><span class="sw g"></span> away from the pole &nbsp; <span class="sw r"></span> toward the pole &nbsp; <span class="sw b"></span> secant (average rate) &nbsp; <span class="sw o"></span> tangent (dr/dθ)</p></div></div>
  <div class="card"><div class="eqbig" id="rEq"></div><table class="info" id="rInfo"></table><h4 style="margin:12px 0 4px">Where is the point moving toward or away from the pole? (0 ≤ θ ≤ 2π)</h4><table class="info" id="rInt"></table></div>`;
  drawRate();
}
function drawRate(){
  const q=rs.q, f=rf(q), df=drf(q), R=Rof(q), t1=rs.i1*PI/24, t2=rs.i2*PI/24, segs=motion(f,df);
  document.querySelectorAll("[data-rfn]").forEach(b=>b.classList.toggle("dark",b.dataset.rfn===q.fn));
  ["rA","rB","rK","rT1","rT2"].forEach(id=>{ const v=$("#v_"+id); if(v) v.textContent=id==="rT1"?ang(t1):id==="rT2"?ang(t2):fmt(+$("#"+id).value); });
  const col=c=>c>0?"#1f8a3a":"#c23a52";
  const P1=[f(t1),t1],P2=[f(t2),t2];
  $("#rP").innerHTML=gridSVG(R,420,(X,Y)=>segs.map(s=>`<path d="${pathG(t=>[f(t),t],s.a,s.b,X,Y,300)}" fill="none" stroke="${col(s.c)}" stroke-width="3.2"/>`).join("")+
    [P1,P2].map(([r,t],i)=>`<path d="M${X(0)} ${Y(0)}L${X(r*Math.cos(t))} ${Y(r*Math.sin(t))}" stroke="#1d4e89" stroke-width="1.3"/><circle cx="${X(r*Math.cos(t))}" cy="${Y(r*Math.sin(t))}" r="7" fill="#1d4e89"/><text x="${X(r*Math.cos(t))+9}" y="${Y(r*Math.sin(t))-8}" font-size="15" font-weight="700" fill="#1d4e89">${i?"θ₂":"θ₁"}</text>`).join("")).svg;
  // Cartesian r(θ)
  const W=520,H=320,pl=36,pr=10,pt=12,pb=28, xm=x=>pl+(W-pl-pr)*x/(2*PI), ym=y=>pt+(H-pt-pb)*(R-y)/(2*R);
  let c=segs.map(s=>`<rect x="${xm(s.a)}" y="${pt}" width="${xm(s.b)-xm(s.a)}" height="${H-pt-pb}" fill="${s.c>0?"#e3f3e7":"#f9e3e8"}"/>`).join("");
  for(let i=0;i<=8;i++){ const x=xm(i*PI/4); c+=`<path d="M${x} ${pt}V${H-pb}" stroke="#ccc"/><text x="${x}" y="${H-10}" font-size="11" text-anchor="middle">${i?angRaw(i*PI/4):"0"}</text>`; }
  const ys=R>6?2:1; for(let y=-Math.floor(R);y<=R;y+=ys) c+=`<path d="M${pl} ${ym(y)}H${W-pr}" stroke="${y===0?"#111":"#ddd"}"/><text x="${pl-5}" y="${ym(y)+4}" font-size="11" text-anchor="end">${num(y)}</text>`;
  let d=""; for(let i=0;i<=600;i++){ const x=2*PI*i/600; d+=(i?"L":"M")+xm(x).toFixed(1)+" "+ym(f(x)).toFixed(1); }
  c+=`<path d="${d}" fill="none" stroke="#111" stroke-width="2"/>`;
  const line=(x0,y0,m,colr,dash)=>{ const xa=0,xb=2*PI; return `<path d="M${xm(xa)} ${ym(y0+m*(xa-x0))}L${xm(xb)} ${ym(y0+m*(xb-x0))}" stroke="${colr}" stroke-width="2" ${dash?`stroke-dasharray="${dash}"`:""}/>`; };
  const aroc=t2!==t1?(f(t2)-f(t1))/(t2-t1):null;
  c+=`<defs><clipPath id="rcc"><rect x="${pl}" y="${pt}" width="${W-pl-pr}" height="${H-pt-pb}"/></clipPath></defs><g clip-path="url(#rcc)">${aroc!==null?line(t1,f(t1),aroc,"#1f4fd1"):""}${rs.tan?line(t1,f(t1),df(t1),"#d97706","6 4"):""}</g>`;
  c+=[[t1,"θ₁"],[t2,"θ₂"]].map(([t,l])=>`<circle cx="${xm(t)}" cy="${ym(f(t))}" r="6" fill="#1d4e89"/><text x="${xm(t)+7}" y="${ym(f(t))-8}" font-size="13" font-weight="700" fill="#1d4e89">${l}</text>`).join("");
  $("#rC").innerHTML=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${c}</svg>`;
  const e1=rStr(q,t1),e2=rStr(q,t2), dT=t2-t1, dTs=angRaw(Math.abs(dT))||Math.abs(dT).toFixed(2);
  const r1=f(t1),r2=f(t2); const mv=aroc===null?"":(r1*r2<0?"r changes sign on this interval: the point passes through the pole.":Math.abs(r2)>Math.abs(r1)?"Overall |r| grew: net movement away from the pole.":Math.abs(r2)<Math.abs(r1)?"Overall |r| shrank: net movement toward the pole.":"Same distance at both ends.");
  const dr1=df(t1), z=x=>Math.abs(x)<1e-9?0:x;
  $("#rEq").innerHTML=eqS(q);
  $("#rInfo").innerHTML=[["r(θ₁) at θ₁ = "+ang(t1),e1],["r(θ₂) at θ₂ = "+ang(t2),e2],["Average rate of change on ["+ang(Math.min(t1,t2))+", "+ang(Math.max(t1,t2))+"]",aroc===null?"choose θ₂ ≠ θ₁":`(${fmt(+r2.toFixed(3))} − ${r1<0?"("+fmt(+r1.toFixed(3))+")":fmt(+r1.toFixed(3))}) / (${dT<0?M:""}${dTs}) ≈ <b>${fmt(+aroc.toFixed(3))}</b> per radian`],["Meaning",aroc===null?"":`On average r ${aroc>0?"increases":aroc<0?"decreases":"does not change"} by ${fmt(+Math.abs(aroc).toFixed(3))} for each radian of θ. ${mv}`],
    ["Instantaneous rate dr/dθ at θ₁",`${fmt(+z(dr1).toFixed(3))} (r = ${q.b===0?num(q.a):`${num(q.a)} ${q.b<0?M:"+"} ${Math.abs(q.b)}${q.fn}(${q.k===1?"":q.k}θ)`} ⇒ dr/dθ = ${q.fn==="cos"?num(-q.b*q.k)+" sin":num(q.b*q.k)+" cos"}(${q.k===1?"":q.k}θ))`],
    ["At θ₁ the point is",Math.abs(r1)<1e-9?"at the pole":Math.abs(dr1)<1e-9?"at a turning point of r (farthest or closest nearby)":((r1>0)===(dr1>0)?"moving <b>away from</b> the pole":"moving <b>toward</b> the pole")+` (r ${r1>0?"> 0":"< 0"}, r ${dr1>0?"increasing":"decreasing"})`]].map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join("");
  let mx=0,mt=[]; for(let i=0;i<96;i++){ const t=i*PI/48, v=Math.abs(f(t)); if(v>mx+1e-9){ mx=v; mt=[t]; } else if(Math.abs(v-mx)<1e-9) mt.push(t); }
  const B=x=>{ const n=x/(PI/24), k=Math.round(n); const s=Math.abs(n-k)<.003?(k===0?"0":angRaw(k*PI/24)):null; return s||"≈ "+x.toFixed(2); };
  $("#rInt").innerHTML=`<tr><th>Interval of θ</th><th>r is</th><th>r is</th><th>So the point moves</th></tr>`+segs.map(s=>`<tr style="background:${s.c>0?"#eef8f0":"#fcf0f3"}"><td>(${B(s.a)}, ${B(s.b)})</td><td>${s.rs}</td><td>${s.ds}</td><td><b>${s.c>0?"away from":"toward"}</b> the pole</td></tr>`).join("")+`<tr><th>Greatest distance</th><td colspan="3">|r| = ${fmt(+mx.toFixed(3))} at θ = ${mt.map(B).join(", ")}</td></tr>`;
}

/* ============ 3. Unit circle ============ */
const TAN=["0","√3/3","1","√3","undefined","−√3","−1","−√3/3","0","√3/3","1","√3","undefined","−√3","−1","−√3/3"];
let uc=null;
function ucSVG(t,S,opts){
  const c=S/2, R=S*.36, X=x=>c+x*R, Y=y=>c-y*R; let g=`<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#111" stroke-width="2"/><path d="M${X(-1.3)} ${c}H${X(1.3)}M${c} ${Y(-1.3)}V${Y(1.3)}" stroke="#111"/>`;
  if(opts.astc) [["S",-1,1],["A",1,1],["T",-1,-1],["C",1,-1]].forEach(([l,x,y])=>g+=`<text x="${X(.55*x)}" y="${Y(.55*y)+8}" font-size="26" font-weight="800" fill="#ddd" text-anchor="middle">${l}</text>`);
  P.UCV.forEach((v,j)=>{ const x=Math.cos(v),y=Math.sin(v), lx=X(1.18*x), ly=Y(1.18*y)+4;
    g+=`<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="#111"/>`;
    const lab=`${P.UC[j][0]}${opts.deg?` · ${Math.round(v*180/PI)}°`:""}`, xy=`(${P.ex(0,1,P.UC[j][1])}, ${P.ex(0,1,P.UC[j][2])})`;
    g+=`<text x="${lx}" y="${ly-(opts.coords?7:0)}" font-size="${S>500?13:11}" text-anchor="middle" ${opts.blank?'class="a" fill="#0f7a6c"':'fill="#333"'}>${lab}</text>`;
    if(opts.coords) g+=`<text x="${lx}" y="${ly+8}" font-size="${S>500?12:10}" text-anchor="middle" ${opts.blank?'class="a" fill="#0f7a6c"':'fill="#1d4e89"'}>${xy}</text>`; });
  if(t!=null){ const x=Math.cos(t),y=Math.sin(t), ref=Math.abs(Math.atan2(Math.abs(y),Math.abs(x)));
    let a=""; const n=40; for(let i=0;i<=n;i++){ const u=t*i/n; a+=(i?"L":"M")+X(.2*Math.cos(u)).toFixed(1)+" "+Y(.2*Math.sin(u)).toFixed(1); }
    g+=`<path d="${a}" fill="none" stroke="#b45309" stroke-width="2"/><path d="M${X(0)} ${Y(0)}L${X(x)} ${Y(y)}" stroke="#c23a52" stroke-width="3"/><path d="M${X(0)} ${Y(0)}H${X(x)}" stroke="#1f4fd1" stroke-width="4"/><path d="M${X(x)} ${Y(0)}V${Y(y)}" stroke="#1f8a3a" stroke-width="4"/><circle cx="${X(x)}" cy="${Y(y)}" r="8" fill="#c23a52"/>`;
    if(ref>1e-6&&ref<PI/2-1e-6){ const sx=Math.sign(x)||1,sy=Math.sign(y)||1; let b=""; for(let i=0;i<=20;i++){ const u=ref*i/20; b+=(i?"L":"M")+X(sx*.32*Math.cos(u)).toFixed(1)+" "+Y(sy*.32*Math.sin(u)).toFixed(1); } g+=`<path d="${b}" fill="none" stroke="#6a3d9a" stroke-width="2" stroke-dasharray="3 2"/>`; } }
  return `<svg viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}
function renderUC(main){
  uc=uc||{k:8,deg:true,coords:true,quiz:null,score:[0,0]};
  main.innerHTML=`<div class="card fam"><h2>Unit Circle <span class="aka">the tool behind every polar table</span></h2>
   <p class="forms">(cos θ, sin θ) is the point at angle θ on the circle of radius 1</p>
   <div class="rules2"><div><h4>Rules</h4><ul>
    <li><b>Radians ↔ degrees:</b> π = 180°; multiply by 180/π or π/180.</li>
    <li><b>Special triangles:</b> π/6 → (√3/2, 1/2); π/4 → (√2/2, √2/2); π/3 → (1/2, √3/2).</li>
    <li><b>Reference angle</b> θ′: QI θ; QII π − θ; QIII θ − π; QIV 2π − θ. Use θ′’s values, then fix the signs.</li>
    <li><b>Signs (“All Students Take Calculus”):</b> QI all +; QII sin +; QIII tan +; QIV cos +.</li>
    <li><b>tan θ = sin θ / cos θ</b>; undefined where cos θ = 0 (π/2, 3π/2).</li>
    <li><b>Coterminal:</b> θ ± 2π lands on the same point.</li></ul></div>
    <div><h4>Symmetry shortcuts (fill polar tables fast)</h4><ul>
    <li>cos(−θ) = cos θ, sin(−θ) = −sin θ</li><li>cos(π − θ) = −cos θ, sin(π − θ) = sin θ</li><li>cos(π + θ) = −cos θ, sin(π + θ) = −sin θ</li><li>cos(2π − θ) = cos θ, sin(2π − θ) = −sin θ</li>
    <li>So r = a + b cos θ has r(2π − θ) = r(θ): fill half the table, mirror the rest (x-axis symmetry).</li></ul></div></div></div>
  <div class="ex"><div id="ucG"></div><div>
   ${sliderHTML("uk","θ (steps of π/24)",0,48,1,uc.k,"ucK")}
   <div class="ctl"><span class="cl">Show</span><label><input type="checkbox" id="ucDeg" ${uc.deg?"checked":""}> degrees</label><label><input type="checkbox" id="ucCo" ${uc.coords?"checked":""}> coordinates</label></div>
   <table class="info" id="ucInfo"></table>
   <div class="ctl" style="margin-top:10px"><button class="pill teal" id="ucQuiz">Quiz me</button><button class="pill dark" id="ucPrS">Print blank unit circle</button><button class="pill teal" id="ucPrK">Print its key</button></div><div id="ucQ"></div></div></div>
  <div class="sheet exsheet" id="ucSheet">${NR}<h2>The Unit Circle</h2><p class="sub" style="text-align:center">Label each point with its angle (radians and degrees) and its coordinates (cos θ, sin θ).</p>${ucSVG(null,640,{deg:true,coords:true,blank:true})}</div>`;
  drawUC();
}
function drawUC(){
  const t=uc.k*PI/24, j=P.UCV.findIndex(v=>Math.abs(v-((t%(2*PI))+2*PI)%(2*PI))<1e-9), x=Math.cos(t), y=Math.sin(t);
  $("#ucG").innerHTML=ucSVG(t,480,{deg:uc.deg,coords:uc.coords,astc:true});
  const q=Math.abs(x)<1e-9||Math.abs(y)<1e-9?"on an axis":"Quadrant "+(x>0?(y>0?"I":"IV"):(y>0?"II":"III"));
  const rf_=Math.abs(Math.atan2(Math.abs(y),Math.abs(x))), refS=angRaw(rf_)||rf_.toFixed(3);
  const cs=j>=0?P.ex(0,1,P.UC[j][1]):"≈ "+x.toFixed(3).replace("-",M), sn=j>=0?P.ex(0,1,P.UC[j][2]):"≈ "+y.toFixed(3).replace("-",M), tn=j>=0?TAN[j]:Math.abs(x)<1e-9?"undefined":"≈ "+(y/x).toFixed(3).replace("-",M);
  const r22=j>=0?P.ex(2,2,P.UC[j][1]):"≈ "+d2(2+2*x);
  $("#v_ucK").textContent=`${ang(t)} = ${+(uc.k*7.5).toFixed(1)}°`;
  $("#ucInfo").innerHTML=[["θ",`${ang(t)} = ${+(uc.k*7.5).toFixed(1)}°`],["Location",q],["Reference angle",q==="on an axis"?"—":refS],["cos θ (blue)",cs],["sin θ (green)",sn],["tan θ",tn],["Coterminal",`${ang(t+2*PI)}, ${t===0?M+"2π":ang(t-2*PI)}`],["Polar use",`r = 2 + 2 cos θ gives r = ${r22}; the point (3, θ) is (${j>=0?P.ex(0,3,P.UC[j][1]):d2(3*x)}, ${j>=0?P.ex(0,3,P.UC[j][2]):d2(3*y)})`]].map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join("");
}
function ucQuiz(){
  const j=Math.floor(Math.random()*16), fn=["cos","sin","tan"][Math.floor(Math.random()*3)], ans=fn==="cos"?P.ex(0,1,P.UC[j][1]):fn==="sin"?P.ex(0,1,P.UC[j][2]):TAN[j];
  const pool=["0","1","−1","1/2","−1/2","√2/2","−√2/2","√3/2","−√3/2","√3","−√3","√3/3","−√3/3","undefined"].filter(v=>v!==ans).sort(()=>Math.random()-.5).slice(0,3);
  uc.quiz={j,fn,ans,opts:[ans,...pool].sort(()=>Math.random()-.5),pick:null}; showQuiz(); }
function showQuiz(){ const z=uc.quiz; if(!z) return;
  $("#ucQ").innerHTML=`<p style="margin:10px 0 4px"><b>${z.fn}(${P.UC[z.j][0]}) = ?</b> <span class="sub">score ${uc.score[0]}/${uc.score[1]}</span></p>${z.opts.map(o=>`<button class="pill${z.pick===o?(o===z.ans?" teal":" dark"):z.pick&&o===z.ans?" teal":""}" data-ucq="${o}">${o}</button>`).join(" ")}${z.pick?`<p>${z.pick===z.ans?"✓ Correct!":"✗ It is "+z.ans+"."} <button class="pill" id="ucQuiz">Next</button></p>`:""}`; }

/* ============ wiring ============ */
function render(main,key){ stopPlays(); if(key==="pg") renderPG(main); else if(key==="rate") renderRate(main); else renderUC(main); }
document.addEventListener("input",e=>{ const id=e.target.id;
  if(rs&&["rA","rB","rK","rT1","rT2"].includes(id)&&$("#rP")){ const v=+e.target.value; if(id==="rA") rs.q.a=v; if(id==="rB") rs.q.b=v; if(id==="rK") rs.q.k=v; if(id==="rT1") rs.i1=v; if(id==="rT2") rs.i2=v; drawRate(); }
  if(id==="ucK"&&uc){ uc.k=+e.target.value; drawUC(); } });
document.addEventListener("change",e=>{ const id=e.target.id; if(id==="rTan"){ rs.tan=e.target.checked; drawRate(); } if(id==="ucDeg"){ uc.deg=e.target.checked; drawUC(); } if(id==="ucCo"){ uc.coords=e.target.checked; drawUC(); } });
document.addEventListener("click",e=>{ const t=e.target, d=t.dataset||{};
  if(t.closest&&t.closest("#pgG")){ pgClick(e); return; }
  if(d.pgm){ pg.mode=d.pgm; newPG(); drawPG(); }
  if(d.pgq!==undefined){ pg.qi=+d.pgq; newPG(); drawPG(); }
  if(t.id==="pgRand"){ pg.qi=Math.floor(Math.random()*EQS.length); newPG(); drawPG(); }
  if(t.id==="pgCon"){ pg.connect=!pg.connect; drawPG(); } if(t.id==="pgShow"){ pg.show=!pg.show; drawPG(); }
  if(t.id==="pgAuto"&&pg.row<pg.rows.length){ pg.done.push(pg.rows[pg.row]); pg.row++; pg.miss=0; pg.wrong=null; drawPG(); }
  if(t.id==="pgReset"){ newPG(); drawPG(); }
  if(t.id==="pgChk"){ const g=pg.g2, tt=g.list[g.i], r=rf(EQS[pg.qi])(tt), v=parseFloat(($("#pgIn").value||"").replace("−","-")); if(isNaN(v)) return;
    const ok=Math.abs(v-r)<=.26; if(g.ans===null&&ok) g.ok++; g.ans=(ok?"✓ Correct! ":"✗ Not quite. ")+`r(${ang(tt)}) = ${rStr(EQS[pg.qi],tt)}.${r<0?" Negative: the point is on the dashed opposite ray.":""}`; drawPG(); }
  if(t.id==="pgNext"){ pg.g2.i++; pg.g2.ans=null; drawPG(); }
  if(d.pgc!==undefined){ pg.g2.choice=EQS[+d.pgc]; drawPG(); }
  if(d.rfn){ rs.q.fn=d.rfn; drawRate(); }
  if(d.rq!==undefined){ rs.q=Object.assign({},EQS[+d.rq]); $("#rA").value=rs.q.a; $("#rB").value=rs.q.b; $("#rK").value=rs.q.k; drawRate(); }
  if(t.id==="ucQuiz") ucQuiz();
  if(d.ucq&&uc.quiz&&!uc.quiz.pick){ uc.quiz.pick=d.ucq; uc.score[1]++; if(d.ucq===uc.quiz.ans) uc.score[0]++; showQuiz(); }
  if(t.id==="ucPrS"||t.id==="ucPrK"){ $("#ucSheet").classList.toggle("key",t.id==="ucPrK"); document.body.classList.add("pr-ex"); window.print(); document.body.classList.remove("pr-ex"); }
});
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.id==="pgIn") $("#pgChk").click(); });
window.PTOOLS={render};
})();
