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
  <div class="simbar"><button class="pill teal" id="rSim">▶ Simulate: move the point</button><button class="pill sm" data-rsp="0.5">slow</button><button class="pill sm" data-rsp="1">normal</button><button class="pill sm" data-rsp="2">fast</button>
   <div class="simt" id="rSimT">Press Simulate: an orange point travels along the curve and along the r-θ graph at the same time.</div><div class="dbar"><span>distance from the pole |r|</span><div><div id="rDist"></div></div></div></div>
  <div class="ex2"><div><h4>Polar graph</h4><div id="rP"></div></div><div><h4>r as a function of θ</h4><div id="rC"></div><p class="sub"><span class="sw g"></span> away from the pole &nbsp; <span class="sw r"></span> toward the pole &nbsp; <span class="sw b"></span> secant (average rate) &nbsp; <span class="sw o"></span> tangent (dr/dθ)</p></div></div>
  <div class="card"><div class="eqbig" id="rEq"></div><table class="info" id="rInfo"></table><h4 style="margin:12px 0 4px">Where is the point moving toward or away from the pole? (0 ≤ θ ≤ 2π)</h4><table class="info" id="rInt"></table></div>
  <div class="card rpr"><h3 style="margin:0">Practice: rates of change</h3><p class="sub" style="margin:2px 0 8px">New question every click. Press <b>Show me</b> to load it into the graphs above and watch the simulation.</p><div id="rPQ"></div>
   <button class="pill teal" id="rPNew">New question</button><span class="sub" id="rPS"></span></div>`;
  drawRate(); rpNew();
}
function drawRate(){
  const q=rs.q, f=rf(q), df=drf(q), R=Rof(q), t1=rs.i1*PI/24, t2=rs.i2*PI/24, segs=(()=>{ const k=JSON.stringify(q); if(rs._k!==k){ rs._k=k; rs._segs=motion(f,df); } return rs._segs; })();
  document.querySelectorAll("[data-rfn]").forEach(b=>b.classList.toggle("dark",b.dataset.rfn===q.fn));
  ["rA","rB","rK","rT1","rT2"].forEach(id=>{ const v=$("#v_"+id); if(v) v.textContent=id==="rT1"?ang(t1):id==="rT2"?ang(t2):fmt(+$("#"+id).value); });
  const col=c=>c>0?"#1f8a3a":"#c23a52";
  const P1=[f(t1),t1],P2=[f(t2),t2];
  $("#rP").innerHTML=gridSVG(R,420,(X,Y)=>segs.map(s=>`<path d="${pathG(t=>[f(t),t],s.a,s.b,X,Y,300)}" fill="none" stroke="${col(s.c)}" stroke-width="3.2"/>`).join("")+
    [P1,P2].map(([r,t],i)=>`<path d="M${X(0)} ${Y(0)}L${X(r*Math.cos(t))} ${Y(r*Math.sin(t))}" stroke="#1d4e89" stroke-width="1.3"/><circle cx="${X(r*Math.cos(t))}" cy="${Y(r*Math.sin(t))}" r="7" fill="#1d4e89"/><text x="${X(r*Math.cos(t))+9}" y="${Y(r*Math.sin(t))-8}" font-size="15" font-weight="700" fill="#1d4e89">${i?"θ₂":"θ₁"}</text>`).join("")+(rs.sim!=null?(()=>{ const t=rs.sim, r=f(t), x=X(r*Math.cos(t)), y=Y(r*Math.sin(t)); let tr=""; const n=Math.max(2,Math.round(t*40)); for(let i=0;i<=n;i++){ const u=t*i/n, ru=f(u); tr+=(i?"L":"M")+X(ru*Math.cos(u)).toFixed(1)+" "+Y(ru*Math.sin(u)).toFixed(1); }
    return `<path d="${tr}" fill="none" stroke="#d97706" stroke-width="5" opacity=".55"/><path d="M${X(0)} ${Y(0)}L${x} ${y}" stroke="#d97706" stroke-width="3"/><circle cx="${X(0)}" cy="${Y(0)}" r="${Math.abs(r)*(X(1)-X(0))}" fill="none" stroke="#d97706" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y}" r="10" fill="#d97706" stroke="#fff" stroke-width="3"/>`; })():"")).svg;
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
  if(rs.sim!=null){ const t=rs.sim; c+=`<path d="M${xm(t)} ${pt}V${H-pb}" stroke="#d97706" stroke-width="2" stroke-dasharray="5 4"/><path d="M${xm(t)} ${ym(0)}V${ym(f(t))}" stroke="#d97706" stroke-width="5"/><circle cx="${xm(t)}" cy="${ym(f(t))}" r="9" fill="#d97706" stroke="#fff" stroke-width="3"/>`;
    const r=f(t), d=df(t), m=Math.abs(r)<1e-6?"at the pole":Math.abs(d)<1e-6?"turning (r is at a max or min)":(r>0)===(d>0)?"moving AWAY from the pole":"moving TOWARD the pole";
    $("#rSimT").innerHTML=`θ ≈ ${t.toFixed(2)} (${(t*180/PI).toFixed(0)}°) · r ≈ ${r.toFixed(2).replace("-",M)} · dr/dθ ≈ ${d.toFixed(2).replace("-",M)} → <b style="color:${Math.abs(r)<1e-6||Math.abs(d)<1e-6?"#555":(r>0)===(d>0)?"#1f8a3a":"#c23a52"}">${m}</b>${r<0?" (r < 0: plotted on the opposite ray)":""}`;
    $("#rDist").style.width=(100*Math.abs(r)/R)+"%"; $("#rDist").style.background=(r>0)===(d>0)?"#1f8a3a":"#c23a52"; }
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

function simRate(){ if(rs.simA){ cancelAnimationFrame(rs.simA); rs.simA=null; $("#rSim").textContent="▶ Simulate: move the point"; return; }
  $("#rSim").textContent="■ Stop"; if(rs.sim==null||rs.sim>=2*PI-1e-3) rs.sim=0; let last=null;
  const step=ts=>{ if(!$("#rP")){ rs.simA=null; return; } if(last===null) last=ts; rs.sim=Math.min(2*PI,rs.sim+(ts-last)/1000*.9*(rs.speed||1)); last=ts; drawRate();
    if(rs.sim<2*PI) rs.simA=requestAnimationFrame(step); else { rs.simA=null; $("#rSim").textContent="▶ Simulate again"; } };
  rs.simA=requestAnimationFrame(step); }
const QA=[[0,6],[6,12],[12,18],[18,24],[0,4],[4,8],[8,12],[2,6],[0,12],[12,24]]; // in π/12 units
const a12=k=>k===0?"0":angRaw(k*PI/12);
function rpNew(){
  const q=EQS[Math.floor(Math.random()*12)], f=rf(q), df=drf(q), ty=Math.floor(Math.random()*4), [a,b]=QA[Math.floor(Math.random()*QA.length)], ta=a*PI/12, tb=b*PI/12;
  let Q={q,a,b,ty};
  if(ty===0){ const v=(f(tb)-f(ta))/(tb-ta); Q.txt=`For <b>${eqS(q)}</b>, find the average rate of change of r with respect to θ on [${a12(a)}, ${a12(b)}]. (decimal, 2 places)`; Q.num=v;
    Q.sol=`r(${a12(a)}) = ${rStr(q,ta)}, r(${a12(b)}) = ${rStr(q,tb)}. AROC = (${d2(f(tb))} − ${d2(f(ta))}) / (${a12(b-a)}) ≈ <b>${d2(v)}</b>.`; }
  else if(ty===1){ // toward/away on a monotone piece
    const segs=motion(f,df).filter(s=>s.b-s.a>.3); const sg=segs[Math.floor(Math.random()*segs.length)]; const B=x=>{ const n=x/(PI/24),k=Math.round(n); return Math.abs(n-k)<.003?(k===0?"0":angRaw(k*PI/24)):"≈ "+x.toFixed(2); };
    Q.a2=sg.a; Q.b2=sg.b; Q.txt=`For <b>${eqS(q)}</b>, on the interval (${B(sg.a)}, ${B(sg.b)}), is the point moving toward or away from the pole?`; Q.opts=["away from the pole","toward the pole"]; Q.ans=sg.c>0?Q.opts[0]:Q.opts[1];
    Q.sol=`On this interval r is ${sg.rs} and ${sg.ds}. Same signs ⇒ away; opposite ⇒ toward. So <b>${Q.ans}</b>.`; }
  else if(ty===2){ const r1=f(ta),r2=f(tb), inc=r2>r1; Q.txt=`For <b>${eqS(q)}</b>, what is the sign of the average rate of change of r on [${a12(a)}, ${a12(b)}]?`; Q.opts=["positive","negative","zero"]; Q.ans=Math.abs(r2-r1)<1e-9?"zero":inc?"positive":"negative";
    Q.sol=`r(${a12(a)}) = ${rStr(q,ta)} and r(${a12(b)}) = ${rStr(q,tb)}, so the average rate is <b>${Q.ans}</b>.`; }
  else { let mx=-1,mk=0; for(let k=0;k<24;k++){ const v=Math.abs(f(k*PI/12)); if(v>mx+1e-9){ mx=v; mk=k; } } const cand=[mk,(mk+6)%24,(mk+12)%24,(mk+18)%24];
    Q.txt=`For <b>${eqS(q)}</b>, at which angle is the point farthest from the pole?`; Q.opts=cand.map(a12).sort(); Q.ans=a12(mk); Q.sol=`|r| is largest, ${d2(mx)}, at θ = <b>${a12(mk)}</b>${q.k>1?" (and at other angles too: roses have several petal tips)":""}.`; }
  rs.pq=Q; rs.pick=null; showRP(); }
function showRP(){ const Q=rs.pq; if(!Q||!$("#rPQ")) return;
  $("#rPQ").innerHTML=`<p style="margin:4px 0">${Q.txt}</p>`+(Q.num!==undefined?`<input type="number" step="0.01" id="rPIn" style="font:inherit;width:8em"> <button class="pill teal" id="rPChk">Check</button>`:Q.opts.map(o=>`<button class="pill${rs.pick===o?(o===Q.ans?" teal":" dark"):""}" data-rpo="${o}">${o}</button>`).join(" "))+` <button class="pill" id="rPShow">Show me in the simulation ↑</button><p id="rPF">${rs.pick?(rs.pick===Q.ans||rs.pick==="ok"?"✓ Correct! ":"✗ Not quite. ")+Q.sol:""}</p>`;
  if(rs.ps) $("#rPS").textContent=` score ${rs.ps[0]}/${rs.ps[1]}`; }
function rpAnswer(v){ const Q=rs.pq; if(rs.pick) return; rs.ps=rs.ps||[0,0]; rs.ps[1]++; let ok;
  if(Q.num!==undefined){ ok=Math.abs(v-Q.num)<=.015; rs.pick=ok?"ok":"no"; } else { ok=v===Q.ans; rs.pick=v; } if(ok) rs.ps[0]++; showRP(); }
function rpShow(){ const Q=rs.pq; rs.q=Object.assign({},Q.q); $("#rA").value=rs.q.a; $("#rB").value=rs.q.b; $("#rK").value=rs.q.k;
  const a=Q.a2!==undefined?Q.a2:Q.a*PI/12, b=Q.b2!==undefined?Q.b2:Q.b*PI/12; rs.i1=Math.round(a/(PI/24)); rs.i2=Math.min(48,Math.round(b/(PI/24))); $("#rT1").value=rs.i1; $("#rT2").value=rs.i2;
  rs.sim=null; drawRate(); scrollTo({top:$(".simbar").getBoundingClientRect().top+scrollY-80,behavior:"smooth"}); setTimeout(()=>{ rs.sim=a; if(!rs.simA) simRate(); },700); }
document.addEventListener("click",e=>{ const t=e.target; if(!$("#rP")) return;
  if(t.id==="rSim") simRate(); if(t.dataset&&t.dataset.rsp) rs.speed=+t.dataset.rsp;
  if(t.id==="rPNew") rpNew(); if(t.id==="rPShow") rpShow(); if(t.dataset&&t.dataset.rpo) rpAnswer(t.dataset.rpo);
  if(t.id==="rPChk"){ const v=parseFloat(($("#rPIn").value||"").replace("−","-")); if(!isNaN(v)) rpAnswer(v); } });

/* ============ 3. Unit circle ============ */
const TAN=["0","√3/3","1","√3","undefined","−√3","−1","−√3/3","0","√3/3","1","√3","undefined","−√3","−1","−√3/3"];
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
/* exact values for every multiple of π/12 */
const C6=["1","(√6 + √2)/4","√3/2","√2/2","1/2","(√6 − √2)/4","0"], T6=["0","2 − √3","√3/3","1","√3","2 + √3","undefined"];
const neg=s=>s==="0"?"0":s==="undefined"?s:(s[0]===M?s.slice(1):M+s);
function exact12(k){ k=((k%24)+24)%24; const q=Math.floor(k/6), m=k%6;
  const c=[C6[m],neg(C6[6-m]),neg(C6[m]),C6[6-m]][q], s=[C6[6-m],C6[m],neg(C6[6-m]),neg(C6[m])][q];
  const k12=k%12, tn=k12<=6?T6[k12]:neg(T6[12-k12]); return {c:q===0||m?c:c,s,t:tn}; }
let uc=null;
const UCS=540, UCR=200, UCc=UCS/2, UX=x=>UCc+x*UCR, UY=y=>UCc-y*UCR;
function renderUC(main){
  uc=uc||{t:PI/3,snap:"special",tan:false,spin:null,ch:null,score:[0,0]};
  let st=`<defs><filter id="ucsh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".35"/></filter>
   <radialGradient id="ucbg"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f1f7f6"/></radialGradient></defs>
   <rect width="${UCS}" height="${UCS}" fill="#fff"/><g id="ucQuad"></g><circle cx="${UCc}" cy="${UCc}" r="${UCR}" fill="url(#ucbg)" stroke="#0f7a6c" stroke-width="3"/>`;
  [.5,-.5].forEach(v=>{ st+=`<path d="M${UX(v)} ${UY(-1.15)}V${UY(1.15)}M${UX(-1.15)} ${UY(v)}H${UX(1.15)}" stroke="#e6e6e6"/>`; });
  st+=`<path d="M${UX(-1.25)} ${UCc}H${UX(1.25)}M${UCc} ${UY(-1.25)}V${UY(1.25)}" stroke="#555" stroke-width="1.4"/>`;
  [[1,0,"1",10,16],[-1,0,"−1",-14,16],[0,1,"1",10,-6],[0,-1,"−1",10,16]].forEach(([x,y,l,dx,dy])=>st+=`<text x="${UX(x)+dx}" y="${UY(y)+dy}" font-size="14" fill="#555">${l}</text>`);
  for(let k=0;k<24;k++){ const v=k*PI/12, sp=P.UCV.some(u=>Math.abs(u-v)<1e-9); st+=`<circle cx="${UX(Math.cos(v))}" cy="${UY(Math.sin(v))}" r="${sp?4.5:2.5}" fill="${sp?"#0f7a6c":"#9cc9c2"}"/>`;
    if(sp){ st+=`<text x="${UX(1.13*Math.cos(v))}" y="${UY(1.13*Math.sin(v))+5}" font-size="14" text-anchor="middle" fill="#0f7a6c" class="uclab">${angRaw(v)}</text>`; } }
  main.innerHTML=`<div class="card fam ucard"><h2>Unit Circle <span class="aka">drag the red point around the circle</span></h2>
   <p class="forms">the point at angle θ is (cos θ, sin θ) · tan θ = sin θ / cos θ</p></div>
  <div class="ucwrap"><div class="ucleft"><svg id="ucSvg" viewBox="0 0 ${UCS} ${UCS}" xmlns="http://www.w3.org/2000/svg" style="touch-action:none;cursor:grab">${st}<g id="ucDyn"></g></svg>
    <div class="ucbtns"><span class="cl">Snap to</span><button class="pill sm" data-ucs="special">special angles</button><button class="pill sm" data-ucs="12">every π/12</button><button class="pill sm" data-ucs="free">any angle</button>
     <label class="sub"><input type="checkbox" id="ucTan" ${uc.tan?"checked":""}> show tan line</label><button class="pill sm teal" id="ucSpin">▶ Spin</button></div>
    <div class="angstrip"><div class="ash"><b>The most important angles</b> · click one, or <button class="pill sm teal" id="ucTour">▶ Tour all 16</button></div>${P.UCV.map((v,j)=>`<button class="angb q${v<PI/2-1e-9?1:v<PI-1e-9?2:v<3*PI/2-1e-9?3:4}${[0,4,8,12].includes(j)?" ax":""}" data-uca="${j}"><b>${P.UC[j][0]}</b><i>${Math.round(v*180/PI)}°</i></button>`).join("")}</div></div>
   <div class="ucright"><div class="cards4"><div class="vc th"><span>θ</span><b id="ucTh"></b><i id="ucDg"></i></div><div class="vc co"><span>cos θ = x</span><b id="ucC"></b><i id="ucCd"></i></div><div class="vc si"><span>sin θ = y</span><b id="ucS"></b><i id="ucSd"></i></div><div class="vc ta"><span>tan θ = y/x</span><b id="ucT"></b><i id="ucTd"></i></div></div>
    <div class="chips" id="ucChips"></div><div class="tri"><div id="ucTri"></div><p class="sub" id="ucTriT" style="margin:2px 0 0"></p></div>
    <div class="chal"><h4>Challenge: drag the point</h4><p id="ucChQ">Press <b>New challenge</b>, drag the point to the right spot, then press <b>Check</b>.</p><button class="pill teal" id="ucNew">New challenge</button><button class="pill dark" id="ucChk">Check</button><span class="sub" id="ucScore"></span><p id="ucFb"></p></div></div></div>
  <div class="card"><h4 style="margin:0 0 4px">Watch the values become waves</h4><p class="sub" style="margin:0">As θ goes from 0 to 2π, the height of the point traces <b style="color:#c23a52">sin θ</b> and its left-right position traces <b style="color:#1f4fd1">cos θ</b>.</p><div id="ucWave"></div></div>
  <details class="card"><summary>Unit circle rules and symmetry shortcuts</summary><div class="rules2"><div><ul>
    <li><b>Radians ↔ degrees:</b> π = 180°.</li><li><b>Special triangles:</b> π/6 → (√3/2, 1/2); π/4 → (√2/2, √2/2); π/3 → (1/2, √3/2).</li>
    <li><b>Reference angle:</b> QI θ; QII π − θ; QIII θ − π; QIV 2π − θ.</li><li><b>Signs (All Students Take Calculus):</b> QI all +; QII sin +; QIII tan +; QIV cos +.</li><li><b>Coterminal:</b> θ ± 2π is the same point.</li></ul></div><div><ul>
    <li>cos(−θ) = cos θ, sin(−θ) = −sin θ</li><li>cos(π − θ) = −cos θ, sin(π − θ) = sin θ</li><li>cos(π + θ) = −cos θ, sin(π + θ) = −sin θ</li><li>For polar tables: r = a + b cos θ has r(2π − θ) = r(θ); fill half and mirror.</li></ul></div></div>
    <button class="pill dark" id="ucPrS">Print blank unit circle</button><button class="pill teal" id="ucPrK">Print its key</button></details>
  <div class="sheet exsheet" id="ucSheet">${NR}<h2>The Unit Circle</h2><p class="sub" style="text-align:center">Label each point with its angle (radians and degrees) and its coordinates (cos θ, sin θ).</p>${ucSVG(null,640,{deg:true,coords:true,blank:true})}</div>`;
  const svg=$("#ucSvg"); let drag=false;
  const at=e=>{ const p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; const q=p.matrixTransform(svg.getScreenCTM().inverse()); let t=Math.atan2(UCc-q.y,q.x-UCc); if(t<0) t+=2*PI; return t; };
  svg.addEventListener("pointerdown",e=>{ if(uc.tour){ clearInterval(uc.tour); uc.tour=null; $("#ucTour").textContent="▶ Tour all 16"; } drag=true; svg.setPointerCapture(e.pointerId); svg.style.cursor="grabbing"; stopSpin(); setUC(at(e)); });
  svg.addEventListener("pointermove",e=>{ if(drag) setUC(at(e)); });
  const up=()=>{ drag=false; svg.style.cursor="grab"; }; svg.addEventListener("pointerup",up); svg.addEventListener("pointercancel",up);
  drawUC();
}
function snapUC(t){ if(uc.snap==="free") return t; if(uc.snap==="12") return (Math.round(t/(PI/12))%24)*PI/12;
  let b=0,bd=9; P.UCV.forEach(v=>{ const d=Math.min(Math.abs(v-t),2*PI-Math.abs(v-t)); if(d<bd){ bd=d; b=v; } }); return b; }
function setUC(t){ uc.t=snapUC(t); drawUC(); }
function stopSpin(){ if(uc&&uc.spin){ cancelAnimationFrame(uc.spin); uc.spin=null; const b=$("#ucSpin"); if(b) b.textContent="▶ Spin"; } }
function drawUC(){
  if(!$("#ucDyn")){ stopSpin(); return; }
  const t=uc.t, x=Math.cos(t), y=Math.sin(t), k=t/(PI/12), isK=Math.abs(k-Math.round(k))<1e-6, E=isK?exact12(Math.round(k)):null;
  const q=Math.abs(x)<1e-9||Math.abs(y)<1e-9?0:x>0?(y>0?1:4):(y>0?2:3);
  document.querySelectorAll("[data-ucs]").forEach(b=>b.classList.toggle("dark",b.dataset.ucs===uc.snap));
  $("#ucQuad").innerHTML=q?`<path d="M${UCc} ${UCc}L${UX(q===1||q===4?1.25:-1.25)} ${UCc}L${UX(q===1||q===4?1.25:-1.25)} ${UY(q<=2?1.25:-1.25)}L${UCc} ${UY(q<=2?1.25:-1.25)}Z" fill="#fff6e0"/>`:"";
  let g=""; const arcR=.22; let a=`M${UX(arcR)} ${UCc}`; for(let i=1;i<=40;i++){ const u=t*i/40; a+=`L${UX(arcR*Math.cos(u)).toFixed(1)} ${UY(arcR*Math.sin(u)).toFixed(1)}`; }
  g+=`<path d="M${UCc} ${UCc}${a.slice(1).replace(/^/,"L")}Z" fill="#f5b342" opacity=".28"/><path d="${a}" fill="none" stroke="#d97706" stroke-width="2.5"/>`;
  const mt=t/2; g+=`<text x="${UX(.32*Math.cos(mt))}" y="${UY(.32*Math.sin(mt))+5}" font-size="17" font-weight="700" fill="#b45309" text-anchor="middle">θ</text>`;
  g+=`<path d="M${UCc} ${UCc}L${UX(x)} ${UCc}L${UX(x)} ${UY(y)}Z" fill="#6a3d9a" opacity=".07"/>`;
  if(uc.tan&&Math.abs(x)>1e-6){ const tn=y/x, ty=Math.max(-2.6,Math.min(2.6,tn)), sx=x>0?1:-1;
    g+=`<path d="M${UX(1)} ${UY(-1.3)}V${UY(1.3)}" stroke="#1f8a3a" stroke-dasharray="4 4" stroke-width="1.2"/><path d="M${UCc} ${UCc}L${UX(sx>0?1:1)} ${UY(ty*(sx>0?1:1))}" stroke="#1f8a3a" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M${UX(1)} ${UCc}V${UY(ty)}" stroke="#1f8a3a" stroke-width="5" stroke-linecap="round"/><text x="${UX(1)+8}" y="${UY(ty/2)+5}" font-size="15" font-weight="700" fill="#1f8a3a">tan</text>`; }
  g+=`<path d="M${UCc} ${UCc}L${UX(x)} ${UY(y)}" stroke="#222" stroke-width="3"/>`;
  g+=`<path d="M${UCc} ${UCc}H${UX(x)}" stroke="#1f4fd1" stroke-width="7" stroke-linecap="round"/><path d="M${UX(x)} ${UCc}V${UY(y)}" stroke="#c23a52" stroke-width="7" stroke-linecap="round"/>`;
  const cS=E?E.c:x.toFixed(3).replace("-",M), sS=E?E.s:y.toFixed(3).replace("-",M);
  g+=`<text x="${UX(x/2)}" y="${UCc+(y>=0?24:-12)}" font-size="16" font-weight="700" fill="#1f4fd1" text-anchor="middle">cos</text><text x="${UX(x)+(x>=0?10:-10)}" y="${UY(y/2)+5}" font-size="16" font-weight="700" fill="#c23a52" text-anchor="${x>=0?"start":"end"}">sin</text>`;
  const lx=UX(x*1.0)+(x>=0?16:-16), ly=UY(y)+(y>=0?-18:30), lab=`(${cS}, ${sS})`, w=lab.length*7.6+16;
  const rx0=Math.max(4,Math.min(UCS-w-4,x>=0?lx:lx-w)); g+=`<rect x="${rx0}" y="${ly-18}" width="${w}" height="26" rx="13" fill="#fff" stroke="#111" stroke-width="1.2" filter="url(#ucsh)"/><text x="${rx0+w/2}" y="${ly}" font-size="15" font-weight="700" text-anchor="middle">${lab}</text>`;
  g+=`<circle cx="${UX(x)}" cy="${UY(y)}" r="22" fill="#c23a52" opacity=".15"/><circle cx="${UX(x)}" cy="${UY(y)}" r="12" fill="#c23a52" stroke="#fff" stroke-width="3" filter="url(#ucsh)"/>`;
  $("#ucDyn").innerHTML=g;
  const deg=+(t*180/PI).toFixed(1), thS=isK?angRaw(Math.round(k)*PI/12):t.toFixed(3);
  document.querySelectorAll("[data-uca]").forEach(b=>b.classList.toggle("on",Math.abs(P.UCV[+b.dataset.uca]-t)<1e-6));
  $("#ucTh").textContent=thS; $("#ucDg").textContent=`${deg}°`+(isK?"":" (radians)");
  $("#ucC").textContent=cS; $("#ucCd").textContent=E&&/√/.test(E.c)?"≈ "+x.toFixed(3).replace("-",M):"";
  $("#ucS").textContent=sS; $("#ucSd").textContent=E&&/√/.test(E.s)?"≈ "+y.toFixed(3).replace("-",M):"";
  const tS=E?E.t:Math.abs(x)<1e-9?"undefined":(y/x).toFixed(3).replace("-",M); $("#ucT").textContent=tS; $("#ucTd").textContent=E&&/√/.test(E.t)?"≈ "+(y/x).toFixed(3).replace("-",M):tS==="undefined"?"cos θ = 0":"";
  const ref=Math.atan2(Math.abs(y),Math.abs(x)), refS=angRaw(ref)||ref.toFixed(3);
  const sg=v=>Math.abs(v)<1e-9?"0":v>0?"+":M;
  $("#ucChips").innerHTML=[q?`Quadrant ${["","I","II","III","IV"][q]}`:"On an axis",q?`reference angle ${refS}`:"",`signs: cos ${sg(x)}, sin ${sg(y)}, tan ${Math.abs(x)<1e-9?"undef.":sg(y/x)}`,`coterminal: ${isK?angRaw(Math.round(k)*PI/12+2*PI):(t+2*PI).toFixed(2)}`,`x² + y² = 1`].filter(Boolean).map(s=>`<span class="chip">${s}</span>`).join("");
  drawTri(ref,q); drawWave();
}
function drawTri(ref,q){
  const W=420,H=150; const tri=(ox,A,lab,on)=>{ const L=150, a=ox, b=a+L*Math.cos(A), h=L*Math.sin(A), y0=H-22;
    return `<g opacity="${on?1:.35}"><path d="M${a} ${y0}L${b} ${y0}L${b} ${y0-h}Z" fill="${on?"#fff6e0":"#f4f4f4"}" stroke="#111" stroke-width="${on?2.2:1.2}"/><path d="M${b-10} ${y0}V${y0-10}H${b}" fill="none" stroke="#111"/>
     <text x="${(a+b)/2}" y="${y0+16}" font-size="13" text-anchor="middle" fill="#1f4fd1" font-weight="700">${lab[0]}</text><text x="${b+6}" y="${y0-h/2+4}" font-size="13" fill="#c23a52" font-weight="700">${lab[1]}</text><text x="${(a+b)/2-14}" y="${y0-h/2-6}" font-size="13" font-weight="700">1</text><text x="${a+26}" y="${y0-5}" font-size="12" fill="#b45309">${lab[2]}</text></g>`; };
  const r6=Math.abs(ref-PI/6)<1e-6, r4=Math.abs(ref-PI/4)<1e-6, r3=Math.abs(ref-PI/3)<1e-6;
  $("#ucTri").innerHTML=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${tri(6,PI/6,["√3/2","1/2","π/6"],r6)}${tri(150,PI/4,["√2/2","√2/2","π/4"],r4)}${tri(290,PI/3,["1/2","√3/2","π/3"],r3)}</svg>`;
  $("#ucTriT").innerHTML=q===0?"On an axis: the point is (±1, 0) or (0, ±1).":r6||r4||r3?`Reference angle ${angRaw(ref)}: use the highlighted triangle, then apply the signs of Quadrant ${["","I","II","III","IV"][q]}.`:"Special triangles (hypotenuse 1): legs give |cos| (blue) and |sin| (red).";
}
function tweenUC(to){ stopSpin(); const from=uc.t; let d=to-from; if(d>PI) d-=2*PI; if(d<-PI) d+=2*PI; const sn=uc.snap; uc.snap="free"; let st=null;
  const step=ts=>{ if(!$("#ucDyn")){ uc.snap=sn; return; } if(st===null) st=ts; const f=Math.min(1,(ts-st)/450), e=f<.5?2*f*f:1-2*(1-f)*(1-f); uc.t=((from+d*e)%(2*PI)+2*PI)%(2*PI); drawUC(); if(f<1) requestAnimationFrame(step); else { uc.t=to; uc.snap=sn==="free"?"special":sn; drawUC(); } };
  requestAnimationFrame(step); }
function tourUC(){ if(uc.tour){ clearInterval(uc.tour); uc.tour=null; $("#ucTour").textContent="▶ Tour all 16"; return; } let j=0; $("#ucTour").textContent="■ Stop tour";
  const go=()=>{ if(!$("#ucDyn")){ clearInterval(uc.tour); uc.tour=null; return; } tweenUC(P.UCV[j]); document.querySelectorAll("[data-uca]").forEach(b=>b.classList.toggle("on",+b.dataset.uca===j)); j=(j+1)%16; };
  go(); uc.tour=setInterval(go,2200); }
function drawWave(){
  const W=980,H=230,pl=40,pr=14,pt=14,pb=30, X=v=>pl+(W-pl-pr)*v/(2*PI), Y=v=>pt+(H-pt-pb)*(1.15-v)/2.3; let s="";
  for(let i=0;i<=8;i++){ const x=X(i*PI/4); s+=`<path d="M${x} ${pt}V${H-pb}" stroke="#eee"/><text x="${x}" y="${H-8}" font-size="13" text-anchor="middle" fill="#555">${i?angRaw(i*PI/4):"0"}</text>`; }
  [1,.5,0,-.5,-1].forEach(v=>s+=`<path d="M${pl} ${Y(v)}H${W-pr}" stroke="${v===0?"#555":"#eee"}"/><text x="${pl-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="#555">${v===0?"0":num(v)}</text>`);
  let ds="",dc=""; for(let i=0;i<=400;i++){ const v=2*PI*i/400; ds+=(i?"L":"M")+X(v).toFixed(1)+" "+Y(Math.sin(v)).toFixed(1); dc+=(i?"L":"M")+X(v).toFixed(1)+" "+Y(Math.cos(v)).toFixed(1); }
  const t=uc.t; let dsp="",dcp=""; for(let i=0;i<=200;i++){ const v=t*i/200; dsp+=(i?"L":"M")+X(v).toFixed(1)+" "+Y(Math.sin(v)).toFixed(1); dcp+=(i?"L":"M")+X(v).toFixed(1)+" "+Y(Math.cos(v)).toFixed(1); }
  s+=`<path d="${dc}" fill="none" stroke="#1f4fd1" stroke-width="1.5" opacity=".3"/><path d="${ds}" fill="none" stroke="#c23a52" stroke-width="1.5" opacity=".3"/><path d="${dcp}" fill="none" stroke="#1f4fd1" stroke-width="3.5"/><path d="${dsp}" fill="none" stroke="#c23a52" stroke-width="3.5"/>`;
  s+=`<path d="M${X(t)} ${pt}V${H-pb}" stroke="#d97706" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${X(t)}" cy="${Y(Math.cos(t))}" r="7" fill="#1f4fd1" stroke="#fff" stroke-width="2"/><circle cx="${X(t)}" cy="${Y(Math.sin(t))}" r="7" fill="#c23a52" stroke="#fff" stroke-width="2"/>`;
  s+=`<text x="${W-pr-4}" y="${pt+14}" font-size="14" text-anchor="end"><tspan fill="#c23a52" font-weight="700">— sin θ</tspan>  <tspan fill="#1f4fd1" font-weight="700">— cos θ</tspan></text>`;
  $("#ucWave").innerHTML=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
function spinUC(){ if(uc.spin){ stopSpin(); return; } $("#ucSpin").textContent="■ Stop"; const sn=uc.snap; uc.snap="free"; let last=null;
  const step=ts=>{ if(!$("#ucDyn")){ uc.spin=null; uc.snap=sn; return; } if(last===null) last=ts; uc.t=(uc.t+(ts-last)/1000*PI/4)%(2*PI); last=ts; drawUC(); if(uc.spin!==null) uc.spin=requestAnimationFrame(step); else uc.snap=sn; };
  uc.spin=requestAnimationFrame(step); uc._sn=sn; }
function newChallenge(){ const j=Math.floor(Math.random()*16), v=P.UCV[j], ty=Math.floor(Math.random()*3), c=P.ex(0,1,P.UC[j][1]), s=P.ex(0,1,P.UC[j][2]);
  let txt; if(ty===0) txt=`Drag the point to <b>θ = ${P.UC[j][0]}</b>.`; else if(ty===1) txt=`Drag the point to <b>${Math.round(v*180/PI)}°</b>.`;
  else txt=`Drag the point to where <b>cos θ = ${c}</b> and <b>sin θ = ${s}</b>.`;
  uc.ch={v,txt,j}; $("#ucChQ").innerHTML=txt; $("#ucFb").textContent=""; if(uc.snap==="free") { uc.snap="special"; drawUC(); } }
function checkChallenge(){ const z=uc.ch; if(!z){ newChallenge(); return; } const d=Math.min(Math.abs(uc.t-z.v),2*PI-Math.abs(uc.t-z.v)), ok=d<.02;
  uc.score[1]++; if(ok) uc.score[0]++; $("#ucScore").textContent=` score ${uc.score[0]}/${uc.score[1]}`;
  $("#ucFb").innerHTML=ok?`✓ Yes! θ = ${P.UC[z.j][0]} = ${Math.round(z.v*180/PI)}°, point (${P.ex(0,1,P.UC[z.j][1])}, ${P.ex(0,1,P.UC[z.j][2])}).`:`✗ Not yet: you are at ${angRaw(uc.t)||uc.t.toFixed(2)}. ${z.v>uc.t?"Go further counterclockwise.":"Go back (clockwise)."}`;
  if(ok) uc.ch=null; }
document.addEventListener("click",e=>{ const t=e.target; if(!$("#ucSvg")) return;
  if(t.dataset&&t.dataset.ucs){ uc.snap=t.dataset.ucs; uc.t=snapUC(uc.t); drawUC(); }
  const ab=t.closest&&t.closest("[data-uca]"); if(ab){ if(uc.tour){ clearInterval(uc.tour); uc.tour=null; $("#ucTour").textContent="▶ Tour all 16"; } tweenUC(P.UCV[+ab.dataset.uca]); }
  if(t.id==="ucTour") tourUC();
  if(t.id==="ucSpin") spinUC(); if(t.id==="ucNew") newChallenge(); if(t.id==="ucChk") checkChallenge(); });
document.addEventListener("change",e=>{ if(e.target.id==="ucTan"){ uc.tan=e.target.checked; drawUC(); } });

/* ============ wiring ============ */
function render(main,key){ stopPlays(); if(key==="pg") renderPG(main); else if(key==="rate") renderRate(main); else renderUC(main); }
document.addEventListener("input",e=>{ const id=e.target.id;
  if(rs&&["rA","rB","rK","rT1","rT2"].includes(id)&&$("#rP")){ const v=+e.target.value; if(id==="rA") rs.q.a=v; if(id==="rB") rs.q.b=v; if(id==="rK") rs.q.k=v; if(id==="rT1") rs.i1=v; if(id==="rT2") rs.i2=v; drawRate(); } });
document.addEventListener("change",e=>{ const id=e.target.id; if(id==="rTan"){ rs.tan=e.target.checked; drawRate(); } });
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
  if(t.id==="ucPrS"||t.id==="ucPrK"){ $("#ucSheet").classList.toggle("key",t.id==="ucPrK"); document.body.classList.add("pr-ex"); window.print(); document.body.classList.remove("pr-ex"); }
});
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.id==="pgIn") $("#pgChk").click(); });
window.PTOOLS={render};
})();
