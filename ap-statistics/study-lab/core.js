/* Z-AP Statistics study labs: shared engine (Mrs. Zogovic)
   Stats functions, SVG plots, navigation (contents, dropdowns, back buttons),
   practice generator and self-test. Each unit page calls LAB.init({...}). */
(function(){
"use strict";
const $ = s => document.querySelector(s);
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const r4 = x => Math.round(x*10000)/10000;
const fmt = (x,d=4) => isFinite(x) ? String(+(+x).toFixed(d)) : "—";
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fr = (a,b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const rnorm = () => { let u=0,v=0; while(!u) u=Math.random(); while(!v) v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };

/* ---------- distributions ---------- */
function erf(x){ const s=Math.sign(x); x=Math.abs(x); const t=1/(1+0.3275911*x);
  const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x); return s*y; }
const pnorm = z => 0.5*(1+erf(z/Math.SQRT2));
const normalcdf = (lo,hi,mu=0,sd=1) => pnorm((hi-mu)/sd)-pnorm((lo-mu)/sd);
function qnorm(p){ // Acklam
  if(p<=0) return -Infinity; if(p>=1) return Infinity;
  const a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],
  b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],
  c=[-0.007784894002430293,-0.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],
  d=[0.007784695709041462,0.3224671290700398,2.445134137142996,3.754408661907416], pl=0.02425;
  let q,r;
  if(p<pl){ q=Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  if(p>1-pl){ q=Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  q=p-0.5; r=q*q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}
function lgamma(x){ const g=7, c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if(x<0.5) return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-lgamma(1-x);
  x-=1; let a=c[0]; const t=x+g+0.5; for(let i=1;i<9;i++) a+=c[i]/(x+i); return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a); }
function betacf(a,b,x){ let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap; if(Math.abs(d)<1e-30)d=1e-30; d=1/d; let h=d;
  for(let m=1;m<=300;m++){ const m2=2*m; let aa=m*(b-m)*x/((qam+m2)*(a+m2)); d=1+aa*d; if(Math.abs(d)<1e-30)d=1e-30; c=1+aa/c; if(Math.abs(c)<1e-30)c=1e-30; d=1/d; h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2)); d=1+aa*d; if(Math.abs(d)<1e-30)d=1e-30; c=1+aa/c; if(Math.abs(c)<1e-30)c=1e-30; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<3e-14) break; } return h; }
function betai(a,b,x){ if(x<=0) return 0; if(x>=1) return 1; const bt=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x));
  return x<(a+1)/(a+b+2) ? bt*betacf(a,b,x)/a : 1-bt*betacf(b,a,1-x)/b; }
const pt = (t,df) => { const x=df/(df+t*t), tail=0.5*betai(df/2,0.5,x); return t>0?1-tail:tail; };
const tcdf = (lo,hi,df) => pt(hi,df)-pt(lo,df);
function qt(p,df){ let lo=-60,hi=60; for(let i=0;i<120;i++){ const m=(lo+hi)/2; if(pt(m,df)<p) lo=m; else hi=m; } return (lo+hi)/2; }
function gammp(a,x){ if(x<=0) return 0; if(x<a+1){ let ap=a,sum=1/a,del=sum; for(let n=0;n<500;n++){ ap++; del*=x/ap; sum+=del; if(Math.abs(del)<Math.abs(sum)*1e-14) break; } return sum*Math.exp(-x+a*Math.log(x)-lgamma(a)); }
  let b=x+1-a,c=1/1e-30,d=1/b,h=d; for(let i=1;i<500;i++){ const an=-i*(i-a); b+=2; d=an*d+b; if(Math.abs(d)<1e-30)d=1e-30; c=b+an/c; if(Math.abs(c)<1e-30)c=1e-30; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<1e-14) break; }
  return 1-Math.exp(-x+a*Math.log(x)-lgamma(a))*h; }
const chiUpper = (x,df) => 1-gammp(df/2,x/2);
const dnorm = (x,mu=0,sd=1) => Math.exp(-0.5*((x-mu)/sd)**2)/(sd*Math.sqrt(2*Math.PI));
const dt = (t,df) => Math.exp(lgamma((df+1)/2)-lgamma(df/2))/Math.sqrt(df*Math.PI)*Math.pow(1+t*t/df,-(df+1)/2);
const dchi = (x,df) => x<=0?0:Math.exp((df/2-1)*Math.log(x)-x/2-(df/2)*Math.log(2)-lgamma(df/2));
const C = (n,k) => { if(k<0||k>n) return 0; let r=1; for(let i=1;i<=k;i++) r=r*(n-k+i)/i; return r; };

/* ---------- descriptive stats ---------- */
const sum = a => a.reduce((s,x)=>s+x,0);
const mean = a => sum(a)/a.length;
const sdev = a => { const m=mean(a); return Math.sqrt(sum(a.map(x=>(x-m)**2))/(a.length-1)); };
const median = a => { const s=a.slice().sort((x,y)=>x-y), n=s.length; return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2; };
function five(a){ const s=a.slice().sort((x,y)=>x-y), n=s.length, h=Math.floor(n/2); const lo=s.slice(0,h), hi=s.slice(n%2?h+1:h);
  return {min:s[0], q1:median(lo), med:median(s), q3:median(hi), max:s[n-1], sorted:s}; }
function linreg(x,y){ const mx=mean(x),my=mean(y),sx=sdev(x),sy=sdev(y); let sxy=0; for(let i=0;i<x.length;i++) sxy+=(x[i]-mx)*(y[i]-my); const r=sxy/((x.length-1)*sx*sy), b=r*sy/sx, a=my-b*mx;
  const res=x.map((v,i)=>y[i]-(a+b*v)), s=Math.sqrt(sum(res.map(e=>e*e))/(x.length-2)); return {mx,my,sx,sy,r,b,a,res,s}; }

/* ---------- SVG plotting ---------- */
const W=560;
function ticks(lo,hi,n=6){ const span=hi-lo, step0=span/n, mag=Math.pow(10,Math.floor(Math.log10(step0))), f=step0/mag, step=(f<1.5?1:f<3?2:f<7?5:10)*mag; const t=[]; for(let v=Math.ceil(lo/step)*step; v<=hi+1e-9; v+=step) t.push(+v.toFixed(10)); return t; }
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||"middle"}" font-size="${o.fs||14}" font-weight="${o.w||400}"${o.c?` style="fill:${o.c}"`:""}>${s}</text>`;
function xAxis(sx,lo,hi,y,tk,lab){ let s=`<line x1="${sx(lo)}" y1="${y}" x2="${sx(hi)}" y2="${y}" style="stroke:#111"/>`; (tk||ticks(lo,hi)).forEach(v=>{ s+=`<line x1="${sx(v)}" y1="${y}" x2="${sx(v)}" y2="${y+5}" style="stroke:#111"/>`+T(sx(v),y+19,fmt(v,3),{fs:13}); }); if(lab) s+=T((sx(lo)+sx(hi))/2,y+38,lab,{fs:14,w:600}); return s; }
// density curve with shaded regions
function curve(o){ // {f, lo, hi, shade:[[a,b]], marks:[{x,label}], tk, lab, H}
  const H=o.H||210, pad=30, base=H-48, xs=v=>pad+(v-o.lo)/(o.hi-o.lo)*(W-2*pad); let ymax=0; const N=240, pts=[];
  for(let i=0;i<=N;i++){ const x=o.lo+(o.hi-o.lo)*i/N, y=o.f(x); pts.push([x,y]); if(isFinite(y)) ymax=Math.max(ymax,y); }
  const ys=y=>base-Math.min(y,ymax)/ymax*(base-14);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||"density curve")}">`;
  (o.shade||[]).forEach(([a,b])=>{ a=Math.max(a,o.lo); b=Math.min(b,o.hi); if(b<=a) return; let d=`M${xs(a)},${base}`; for(let i=0;i<=80;i++){ const x=a+(b-a)*i/80; d+=` L${xs(x)},${ys(o.f(x))}`; } d+=` L${xs(b)},${base} Z`; s+=`<path d="${d}" style="fill:var(--ca)"/>`; });
  s+=`<path d="M${pts.map(p=>xs(p[0])+","+ys(p[1])).join(" L")}" fill="none" style="stroke:#111;stroke-width:1.8"/>`;
  s+=xAxis(xs,o.lo,o.hi,base,o.tk,o.lab);
  (o.marks||[]).forEach(m=>{ s+=`<line x1="${xs(m.x)}" y1="${base}" x2="${xs(m.x)}" y2="${ys(o.f(m.x))-4}" style="stroke:var(--acc);stroke-width:1.5;stroke-dasharray:4 3"/>`; if(m.label) s+=T(xs(m.x),Math.max(12,ys(o.f(m.x))-10),m.label,{fs:13,w:700,c:"var(--acc)"}); });
  if(o.note) s+=T(W-pad,18,o.note,{a:"end",fs:14,w:700});
  return s+"</svg>"; }
const normalCurve = (mu,sd,o={}) => curve({f:x=>dnorm(x,mu,sd), lo:mu-3.6*sd, hi:mu+3.6*sd, tk:[-3,-2,-1,0,1,2,3].map(k=>mu+k*sd), ...o});
function boxplot(fv, o={}){ // fv {min,q1,med,q3,max}, o {lo,hi,outliers,lab, fences}
  const H=o.H||120, pad=30, lo=o.lo??fv.min, hi=o.hi??fv.max, xs=v=>pad+(v-lo)/(hi-lo||1)*(W-2*pad), y=40;
  const wl=o.wlo??fv.min, wh=o.whi??fv.max;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="boxplot">`;
  s+=`<line x1="${xs(wl)}" y1="${y}" x2="${xs(fv.q1)}" y2="${y}" style="stroke:#111"/><line x1="${xs(fv.q3)}" y1="${y}" x2="${xs(wh)}" y2="${y}" style="stroke:#111"/>`;
  s+=`<line x1="${xs(wl)}" y1="${y-10}" x2="${xs(wl)}" y2="${y+10}" style="stroke:#111"/><line x1="${xs(wh)}" y1="${y-10}" x2="${xs(wh)}" y2="${y+10}" style="stroke:#111"/>`;
  s+=`<rect x="${xs(fv.q1)}" y="${y-18}" width="${xs(fv.q3)-xs(fv.q1)}" height="36" style="fill:var(--cb);stroke:#111"/><line x1="${xs(fv.med)}" y1="${y-18}" x2="${xs(fv.med)}" y2="${y+18}" style="stroke:#111;stroke-width:2.5"/>`;
  (o.outliers||[]).forEach(v=>{ s+=`<circle cx="${xs(v)}" cy="${y}" r="4" style="fill:var(--acc)"/>`; });
  (o.fences||[]).forEach(v=>{ if(v>=lo&&v<=hi) s+=`<line x1="${xs(v)}" y1="${y-26}" x2="${xs(v)}" y2="${y+26}" style="stroke:var(--acc);stroke-dasharray:4 3"/>`; });
  s+=xAxis(xs,lo,hi,y+34,null,o.lab); return s+"</svg>"; }
function histogram(data,o={}){ const lo=o.lo??Math.min(...data), hi=o.hi??Math.max(...data), k=o.bins||Math.min(12,Math.max(5,Math.round(Math.sqrt(data.length)))), w=(hi-lo)/k||1, cnt=Array(k).fill(0);
  data.forEach(v=>{ let i=Math.floor((v-lo)/w); if(i>=k) i=k-1; if(i<0) i=0; cnt[i]++; });
  const H=o.H||200, pad=34, base=H-44, xs=v=>pad+(v-lo)/(hi-lo||1)*(W-2*pad), mx=Math.max(...cnt);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="histogram">`;
  cnt.forEach((c,i)=>{ const h=c/mx*(base-16); s+=`<rect x="${xs(lo+i*w)}" y="${base-h}" width="${xs(lo+(i+1)*w)-xs(lo+i*w)}" height="${h}" style="fill:${o.fill||"var(--cb)"};stroke:#111;stroke-width:.8"/>`; });
  (o.marks||[]).forEach((m,i)=>{ s+=`<line x1="${xs(m.x)}" y1="${base}" x2="${xs(m.x)}" y2="10" style="stroke:var(--acc);stroke-width:2;stroke-dasharray:5 3"/>`+T(xs(m.x)+4,22+i*16,m.label,{a:"start",fs:13,w:700,c:"var(--acc)"}); });
  s+=xAxis(xs,lo,hi,base,null,o.lab); return s+"</svg>"; }
function scatter(x,y,o={}){ const H=o.H||300, pl=46, pr=16, pt=14, pb=44, xl=o.xlo??Math.min(...x), xh=o.xhi??Math.max(...x), yl=o.ylo??Math.min(...y), yh=o.yhi??Math.max(...y);
  const dx=(xh-xl)||1, dy=(yh-yl)||1, X0=xl-dx*.06, X1=xh+dx*.06, Y0=yl-dy*.1, Y1=yh+dy*.1;
  const xs=v=>pl+(v-X0)/(X1-X0)*(W-pl-pr), ys=v=>H-pb-(v-Y0)/(Y1-Y0)*(H-pb-pt);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="scatterplot"><rect x="${pl}" y="${pt}" width="${W-pl-pr}" height="${H-pb-pt}" fill="none" style="stroke:#bbb"/>`;
  if(o.zero) s+=`<line x1="${pl}" y1="${ys(0)}" x2="${W-pr}" y2="${ys(0)}" style="stroke:#111;stroke-dasharray:5 4"/>`;
  (o.lines||(o.line?[o.line]:[])).forEach(([a,b,c])=>{ s+=`<line x1="${xs(X0)}" y1="${ys(a+b*X0)}" x2="${xs(X1)}" y2="${ys(a+b*X1)}" style="stroke:${c||"var(--acc)"};stroke-width:2"/>`; });
  x.forEach((v,i)=>{ s+=`<circle cx="${xs(v)}" cy="${ys(y[i])}" r="4.5" style="fill:${(o.hl||[]).includes(i)?"var(--acc)":"var(--cab)"};stroke:#111;stroke-width:.7"/>`; });
  ticks(X0,X1,6).forEach(v=>{ s+=T(xs(v),H-pb+18,fmt(v,2),{fs:12}); });
  ticks(Y0,Y1,5).forEach(v=>{ s+=T(pl-6,ys(v)+4,fmt(v,2),{a:"end",fs:12}); });
  if(o.xlab) s+=T((pl+W-pr)/2,H-6,o.xlab,{fs:14,w:600}); if(o.ylab) s+=T(pl+4,pt+14,o.ylab,{a:"start",fs:13,w:600});
  return s+"</svg>"; }
function bars(labels,vals,o={}){ const H=o.H||200, pad=40, base=H-36, n=labels.length, bw=(W-2*pad)/n, mx=o.max||Math.max(...vals);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="bar chart">`;
  vals.forEach((v,i)=>{ const h=v/mx*(base-20); s+=`<rect x="${pad+i*bw+bw*.15}" y="${base-h}" width="${bw*.7}" height="${h}" style="fill:${(o.colors||[])[i]||"var(--cb)"};stroke:#111;stroke-width:.8"/>`+T(pad+i*bw+bw/2,base-h-5,o.fmt?o.fmt(v):fmt(v,3),{fs:13,w:700})+T(pad+i*bw+bw/2,base+18,labels[i],{fs:13}); });
  s+=`<line x1="${pad}" y1="${base}" x2="${W-pad}" y2="${base}" style="stroke:#111"/>`; return s+"</svg>"; }
const fig = (svg,max) => `<div class="fig"${max?` style="max-width:${max}px"`:""}>${svg}</div>`;
const table = (head,rows,cls="t") => `<div class="tw"><table class="${cls}"><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map((c,i)=>i===0&&head[0]!==""?`<td>${c}</td>`:`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

/* ---------- grading ---------- */
function parseAns(s){ s=String(s).trim().replace(/\s+/g,"").replace(/,/g,"").replace("−","-"); if(!s) return null;
  if(/%$/.test(s)){ const v=parseFloat(s); return isNaN(v)?null:v/100; }
  if(/^-?\d*\.?\d+\/-?\d*\.?\d+$/.test(s)){ const [a,b]=s.split("/").map(Number); return b?a/b:null; }
  const v=Number(s); return isNaN(v)?null:v; }
function gradePart(pt,raw){
  if(pt.choices) return raw===""||raw==null?{st:"empty"}:{st:raw===pt.a?"ok":"no"};
  const x=parseAns(raw); if(x===null) return {st:"empty"};
  const d=Math.abs(x-pt.a), tol=pt.tol!=null?pt.tol:Math.max(0.0011,0.006*Math.abs(pt.a));
  if(d<=tol) return {st:"ok"}; if(d<=Math.max(tol*4,0.006,0.02*Math.abs(pt.a))) return {st:"close"}; return {st:"no"}; }

/* ---------- problem rendering ---------- */
const L="abcdefghij";
function probHTML(pr,idx,test){
  return `<div class="gen"><h4><span class="tag">${esc(pr.tag)}</span>${test?`Problem ${idx+1}. `:""}${pr.title}</h4>${pr.stem||""}
  ${pr.parts.map((pt,i)=>`<div class="part" data-p="${i}"><div class="pq"><b>(${L[i]})</b> ${pt.q}</div><div class="pin">${pt.choices?`<select class="ans-in" aria-label="Answer ${L[i]}"><option value="">choose…</option>${pt.choices.map(c=>`<option>${esc(c)}</option>`).join("")}</select>`:`<input class="ans-in" inputmode="decimal" aria-label="Answer ${L[i]}" placeholder="answer">`}<span class="mark" aria-live="polite"></span></div><div class="sol" hidden>${pt.sol}</div></div>`).join("")}
  ${test?"":`<div class="bar"><button class="b" data-act="check">Check</button><button class="b ghost" data-act="sol">Show solution</button><button class="b ghost" data-act="new">Another one like this</button><span class="how"></span></div>`}</div>`; }
function checkBox(box,pr,reveal){ let ok=0;
  box.querySelectorAll(".part").forEach(el=>{ const pt=pr.parts[+el.dataset.p], inp=el.querySelector(".ans-in"), m=el.querySelector(".mark"), g=gradePart(pt,inp.value);
    m.className="mark "+(g.st==="ok"?"y":g.st==="empty"?"":"n"); m.textContent=g.st==="ok"?"✓":g.st==="close"?"≈ close: check rounding":g.st==="no"?"✗":"";
    if(g.st==="ok") ok++; if(reveal) el.querySelector(".sol").hidden=false; }); return ok; }
function safeMake(g){ for(let i=0;i<20;i++){ try{ const p=g.make(); if(p) return p; }catch(e){ if(i===19) throw e; } } }

/* ---------- page setup ---------- */
function init(cfg){
  window.LAB._gens=cfg.gens||{};
  const boxes=[...document.querySelectorAll("section.box")];
  // numbering
  boxes.forEach((b,i)=>{ const h=b.querySelector(":scope>h2"); if(h&&!h.querySelector(".num")) h.insertAdjacentHTML("afterbegin",`<span class="num">${i}</span>`); });
  // nav + contents tree
  const nav=$("#navw"); if(nav){ nav.innerHTML=boxes.map(b=>`<a href="#${b.id}"${/practice|test/.test(b.id)?' class="hot"':""}>${esc(b.dataset.s||b.id)}</a>`).join("")+`<button type="button" id="openAll">Open all</button><span class="sz"><button data-z="-1" aria-label="Smaller text">A−</button><button data-z="1" aria-label="Bigger text">A+</button></span>`; }
  const toc=$("#toc"); if(toc){ const groups=[]; boxes.forEach((b,i)=>{ const g=b.dataset.g||"Sections"; let G=groups.find(x=>x.g===g); if(!G){G={g,items:[]};groups.push(G);} G.items.push([b.id,i,b.dataset.s||b.id]); });
    toc.innerHTML=`<h2>Contents</h2><div class="tocg">${groups.map(G=>`<div><h3>${esc(G.g)}</h3><ul>${G.items.map(([id,i,s])=>`<li><a href="#${id}"><span>${i}</span>${esc(s)}</a></li>`).join("")}</ul></div>`).join("")}</div>`; }
  // practice + test UI
  const P=$("#practice .gen-area"); const G=cfg.gens||{}; const KEYS=Object.keys(G);
  const SK="zlab-"+(cfg.key||"x"); const SCORE={ok:0,tot:0}; try{ Object.assign(SCORE,JSON.parse(localStorage.getItem(SK)||"{}")); }catch(e){}
  if(P){
    P.innerHTML=`<div class="bar"><select id="gTopic" aria-label="Topic"><option value="mix">Mixed: all topics in this unit</option>${KEYS.map(k=>`<option value="${k}">${esc(G[k].name)}</option>`).join("")}</select><button class="b" id="gNew">New problem</button><span class="score" id="gScore"></span><button class="b ghost" id="gReset">Reset score</button></div><div id="gBox"></div>`;
    const save=()=>{ try{localStorage.setItem(SK,JSON.stringify(SCORE));}catch(e){} $("#gScore").textContent=SCORE.tot?`Score: ${SCORE.ok} / ${SCORE.tot} parts correct`:""; };
    let cur, curKey, graded;
    const newProb=key=>{ const t=key||$("#gTopic").value; curKey=t==="mix"?pick(KEYS):t; cur=safeMake(G[curKey]); graded=new Set();
      const box=$("#gBox"); box.innerHTML=probHTML(cur,0,false); const g=box.querySelector(".gen"); if(cfg.after) cfg.after(g);
      g.querySelector('[data-act="check"]').onclick=()=>{ const ok=checkBox(g,cur,false); g.querySelectorAll(".part").forEach(el=>{ const i=+el.dataset.p, st=el.querySelector(".mark").textContent; if(!graded.has(i)&&st){ graded.add(i); SCORE.tot++; if(st==="✓") SCORE.ok++; } }); save(); g.querySelector(".how").textContent=`${ok} of ${cur.parts.length} correct`; };
      g.querySelector('[data-act="sol"]').onclick=()=>checkBox(g,cur,true);
      g.querySelector('[data-act="new"]').onclick=()=>newProb(curKey); };
    $("#gNew").onclick=()=>newProb(); $("#gReset").onclick=()=>{ SCORE.ok=0; SCORE.tot=0; save(); }; $("#gTopic").onchange=()=>newProb(); save(); newProb();
  }
  const TB=$("#test .gen-area"); let TEST=[];
  if(TB){
    TB.innerHTML=`<div class="bar"><button class="b" id="tNew">Start a new test</button></div><div id="tBox"></div><div class="bar" id="tBar" hidden><button class="b" id="tGrade">Grade my test</button><span class="score" id="tScore"></span></div>`;
    $("#tNew").onclick=()=>{ const n=Math.min(8,Math.max(6,KEYS.length)); const ks=[]; while(ks.length<n){ const left=KEYS.filter(k=>!ks.includes(k)); ks.push(pick(left.length?left:KEYS)); }
      TEST=shuffle(ks).map(k=>safeMake(G[k])); $("#tBox").innerHTML=TEST.map((p,i)=>probHTML(p,i,true)).join(""); if(cfg.after) $("#tBox").querySelectorAll(".gen").forEach(cfg.after); $("#tBar").hidden=false; $("#tScore").textContent=""; };
    $("#tGrade").onclick=()=>{ let ok=0,tot=0; document.querySelectorAll("#tBox .gen").forEach((g,i)=>{ ok+=checkBox(g,TEST[i],true); tot+=TEST[i].parts.length; }); const pc=Math.round(100*ok/tot);
      $("#tScore").textContent=`You got ${ok} of ${tot} parts (${pc}%). ${pc>=85?"Excellent!":pc>=70?"Good: review the parts marked ✗.":"Keep practicing: read the solutions, then use the generator for those topics."}`; };
  }
  // static figures declared with data-fig
  document.querySelectorAll("[data-fig]").forEach(el=>{ try{ el.innerHTML=(cfg.figs||{})[el.dataset.fig](); }catch(e){ console.error(e); } });
  if(cfg.ready) cfg.ready();
  // "Practice this part" generators inside sections (data-gen="key1,key2")
  document.querySelectorAll("section.box[data-gen]").forEach(box=>{ const keys=box.dataset.gen.split(",").map(k=>k.trim()).filter(k=>G[k]); if(!keys.length) return;
    const wrap=document.createElement("div"); wrap.className="mini";
    wrap.innerHTML=`<div class="mini-h"><b>Practice this part</b>${keys.length>1?`<select class="mini-t" aria-label="Problem type">${keys.length>3?'<option value="mix">Mixed</option>':""}${keys.map(k=>`<option value="${k}">${esc(G[k].name)}</option>`).join("")}</select>`:""}<button type="button" class="b mini-go">Generate a problem</button><button type="button" class="b ghost mini-x" hidden>Hide problem</button></div><div class="mini-box"></div>`;
    box.appendChild(wrap);
    const go=()=>{ const sel=wrap.querySelector(".mini-t"); let k=sel?sel.value:keys[0]; if(k==="mix") k=pick(keys); const pr=safeMake(G[k]), mb=wrap.querySelector(".mini-box");
      mb.innerHTML=probHTML(pr,0,false); const g=mb.querySelector(".gen"); if(cfg.after) cfg.after(g);
      g.querySelector('[data-act="check"]').onclick=()=>{ const ok=checkBox(g,pr,false); g.querySelector(".how").textContent=`${ok} of ${pr.parts.length} correct`; };
      g.querySelector('[data-act="sol"]').onclick=()=>checkBox(g,pr,true); g.querySelector('[data-act="new"]').onclick=go;
      wrap.querySelector(".mini-x").hidden=false; wrap.querySelector(".mini-go").textContent="New problem"; };
    wrap.querySelector(".mini-go").onclick=go;
    wrap.querySelector(".mini-x").onclick=()=>{ wrap.querySelector(".mini-box").innerHTML=""; wrap.querySelector(".mini-x").hidden=true; wrap.querySelector(".mini-go").textContent="Generate a problem"; }; });
  // folding
  boxes.forEach((b,i)=>{ const h=b.querySelector(":scope>h2"); if(!h) return; const bd=document.createElement("div"); bd.className="bd"; while(h.nextSibling) bd.appendChild(h.nextSibling);
    bd.insertAdjacentHTML("beforeend",'<p class="upl"><button type="button" class="b ghost tgb">▴ Close this part</button> <a href="#top" data-top>↑ Back to top</a></p>'); b.appendChild(bd);
    h.insertAdjacentHTML("beforeend",'<button type="button" class="tg" tabindex="-1" aria-hidden="true"></button>'); const tg=h.querySelector(".tg");
    h.setAttribute("role","button"); h.tabIndex=0; h.classList.add("fold"); const set=o=>{ b.classList.toggle("shut",!o); h.setAttribute("aria-expanded",o); tg.textContent=o?"▾ Close":"▸ Open"; };
    set(i===0); h.onclick=()=>set(b.classList.contains("shut")); h.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); h.click(); } };
    bd.querySelector(".tgb").onclick=()=>{ set(false); h.scrollIntoView({block:"start"}); }; });
  const openTo=id=>{ const b=document.getElementById(id); if(b&&b.classList.contains("shut")) b.querySelector("h2.fold").click(); };
  document.addEventListener("click",e=>{ const a=e.target.closest('a[href^="#"]'); if(a&&a.getAttribute("href").length>1) openTo(a.getAttribute("href").slice(1));
    const t=e.target.closest("[data-top]"); if(t){ e.preventDefault(); scrollTo({top:0,behavior:"smooth"}); } });
  if(location.hash) openTo(location.hash.slice(1)); addEventListener("hashchange",()=>openTo(location.hash.slice(1)));
  const all=$("#openAll"); if(all) all.onclick=()=>{ const o=all.textContent==="Open all"; boxes.forEach(b=>{ if(b.classList.contains("shut")===o) b.querySelector("h2.fold").click(); }); all.textContent=o?"Close all":"Open all"; };
  addEventListener("beforeprint",()=>boxes.forEach(b=>b.classList.remove("shut")));
  let fs=18; try{ fs=+localStorage.getItem("zfs")||18; }catch(e){} const setF=()=>{ document.documentElement.style.setProperty("--fs",fs+"px"); try{ localStorage.setItem("zfs",fs); }catch(e){} }; setF();
  document.querySelectorAll(".sz button").forEach(b=>b.onclick=()=>{ fs=Math.max(14,Math.min(26,fs+2*b.dataset.z)); setF(); });
}

window.LAB={$,rnd,pick,shuffle,r4,fmt,esc,fr,rnorm,pnorm,normalcdf,qnorm,pt,tcdf,qt,chiUpper,dnorm,dt,dchi,C,sum,mean,sdev,median,five,linreg,
  curve,normalCurve,boxplot,histogram,scatter,bars,fig,table,ticks,parseAns,gradePart,safeMake,init};
})();
