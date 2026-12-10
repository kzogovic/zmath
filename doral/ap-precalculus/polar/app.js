/* Doral · AP Precalculus · Polar unit. Every version is built from a seed: same seed, same handout, same key. */
(function(){
"use strict";
const P=window.PZ, {PI,M,num,gcd,calcWin,polarGrid,F,lemBoth,G,fr,d2,piMul,limEq,roseEq,limType,roseSym,GEN}=P;
const R=(a,b)=>P.R(a,b), pick=a=>P.pick(a), $=s=>document.querySelector(s);
const VERS={A:1101,B:2202,C:3303,D:4404};
const vName=s=>Object.keys(VERS).find(k=>VERS[k]===s)||("#"+s);

/* ---------- html helpers ---------- */
const bl=(a,w)=>`<span class="bl" style="min-width:${w||9}em"><span class="a">${a}</span></span>`;
const fl=(lab,a,w)=>`<div class="fl">${lab} ${bl(a,w)}</div>`;
const nameRow=`<div class="namerow">Name <span></span> Date <span class="s"></span> Period <span class="s"></span></div>`;
const head=(t,s)=>`${nameRow}<h2>${t}</h2><p class="sub" style="text-align:center;margin:0 0 8px">${s}</p>`;
const lab=k=>{ k=((k%24)+24)%24; if(k===0) return "0"; const g=gcd(k,12),n=k/g,d=12/g; return `${n===1?"":n}π${d===1?"":"/"+d}`; };
const fnr=()=>pick(["sin","cos"]);
const symL=fn=>fn==="cos"?"x-axis (polar axis)":"y-axis (θ = π/2)";
const circEq=(a,fn)=>`r = ${num(a)} ${fn} θ`;

/* ================= 1. Graphs of Polar Equations (versions) ================= */
function W1(){
  const Pb=(n,fields,g)=>`<div class="prob"><div><span class="n">${n}.</span>${fields}</div><div>${g}</div></div>`;
  let h="", n=0;
  // roses
  const r1={A:R(2,6),B:pick([3,5,7]),fn:fnr()}, r2={A:R(2,6),B:pick([2,4]),fn:fnr()};
  h+=`<h3 class="sec">Rose curves: <i>r = A sin(Bθ) or r = A cos(Bθ)</i></h3>`;
  [r1,r2].forEach(r=>{ n++; h+=Pb(n,fl("Symmetry:",roseSym(r.B,r.fn),14)+fl("General equation:",`r = A ${r.fn}(Bθ)`,11)+fl("Length of petals:",r.A,5)+fl("Number of petals:",r.B%2?r.B:2*r.B,5)+`<div class="fl">A = ${bl(r.A,3)} &nbsp; B = ${bl(r.B,3)}</div>`+fl("SPECIFIC EQUATION:",roseEq(r.A,r.B,r.fn),11),
    calcWin({ymax:r.A+.6,curves:[F.rose(r.A,r.B,r.fn)]})); });
  // limaçons: one of each kind, shuffled
  const kinds=[["1 &lt; a/b &lt; 2 &nbsp;(dimpled)",pick([[3,2],[5,3],[4,3],[5,4],[7,4]])],["a/b = 1 &nbsp;(cardioid)",(k=>[k,k])(R(2,4))],["a/b &lt; 1 &nbsp;(inner loop)",pick([[1,2],[2,3],[2,4],[1,3],[3,4]])],["a/b ≥ 2 &nbsp;(convex)",pick([[4,1],[5,2],[6,3],[4,2],[6,2],[5,1]])]];
  for(let i=kinds.length-1;i>0;i--){ const j=R(0,i); [kinds[i],kinds[j]]=[kinds[j],kinds[i]]; }
  h+=`<h3 class="sec">Limaçons: <i>r = a ± b sin θ or r = a ± b cos θ</i></h3>`;
  kinds.forEach(([cond,[a,b]],i)=>{ n++; const fn=fnr(), s=pick([1,-1]), eq=limEq(a,s*b,fn);
    let extra="", key=null;
    if(i===0){ extra=`<p style="margin:6px 0 0">Change θ to 2θ, then to 3θ. How does the graph change? Sketch both new graphs on the graph at the right.</p><div class="lines tall"><span class="a">Replacing θ by nθ repeats the shape n times around the pole: n large lobes${a<b?", each with a small inner loop":""}. The largest r is still ${a+b}.</span></div>`;
      key=[{f:t=>a+s*b*(fn==="sin"?Math.sin(2*t):Math.cos(2*t)),col:"#1f8a3a",dash:"5 3"},{f:t=>a+s*b*(fn==="sin"?Math.sin(3*t):Math.cos(3*t)),col:"#c23a52",dash:"2 2"}]; }
    h+=Pb(n,fl("Symmetry:",symL(fn),14)+fl("General equation:",`r = a ${s<0?M:"+"} b ${fn} θ`,11)+`<div class="fl" style="margin-left:2em">${cond}</div>`+fl("SPECIFIC EQUATION:",eq,11)+extra,
      calcWin({ymax:a+b+.6,curves:[F.lim(a,s*b,fn)],key})); });
  // circles
  const c0=R(2,5), c1={a:pick([1,-1])*R(2,5),fn:"cos"}, c2={a:pick([1,-1])*R(2,5),fn:"sin"};
  h+=`<h3 class="sec">Circles: <i>r = a or r = a sin θ or r = a cos θ</i></h3>`;
  n++; h+=Pb(n,fl("Symmetry:","x-axis, y-axis and the pole",14)+`<div class="fl">What is the radius for any angle? ${bl("always a (here "+c0+")",8)}</div>`+fl("General equation:","r = a",8)+fl("SPECIFIC EQUATION:","r = "+c0,8),calcWin({ymax:c0+.6,curves:[F.circ(c0)]}));
  const cs=pick([[c1,c2],[c2,c1]]);
  cs.forEach(c=>{ n++; h+=Pb(n,fl("Symmetry:",symL(c.fn),14)+fl("General equation:",`r = a ${c.fn} θ`,10)+fl("Where is the center?",c.fn==="cos"?`(${fr(c.a,2)}, 0)`:`(0, ${fr(c.a,2)})`,7)+fl("SPECIFIC EQUATION:",circEq(c.a,c.fn),10),
    calcWin({ymax:Math.abs(c.a)+.6,curves:[F.circ(c.a,c.fn)]})); });
  // lemniscates
  h+=`<h3 class="sec">Lemniscates: <i>r² = a² sin(2θ) or r² = a² cos(2θ)</i></h3>`;
  pick([["cos","sin"],["sin","cos"]]).forEach(fn=>{ const a=R(2,4); n++;
    h+=Pb(n,fl("General equation:",`r² = a² ${fn}(2θ)`,11)+fl("Length of each loop:",a,4)+`<div class="fl">a = ${bl(a+" (a² = "+a*a+")",5)}</div>`+fl("SPECIFIC EQUATION:",`r² = ${a*a} ${fn}(2θ), so r = ±${a}√(${fn} 2θ)`,17)+fl("θ-values where the graph exists, 0 ≤ θ ≤ 2π:",fn==="cos"?"[0, π/4], [3π/4, 5π/4], [7π/4, 2π]":"[0, π/2], [π, 3π/2]",14),
      calcWin({ymax:a+.15,curves:lemBoth(a,fn)})); });
  // spiral
  h+=`<h3 class="sec">Spirals: <i>r = aθ or r = a/θ</i></h3>`; n++;
  if(R(0,1)){ const a=pick([.5,1]); h+=Pb(n,`The graph is drawn for 0 ≤ θ ≤ 4π.`+fl("Which form is graphed?","r = aθ",8)+fl("Value of a (read where the curve crosses the positive x-axis):",`a = ${a} (crosses at x = ${piMul(2*a)}, ${piMul(4*a)})`,14)+fl("Distance between coils:",`2πa = ${piMul(2*a)} ≈ ${d2(2*PI*a)}`,10),
      calcWin({ymax:3.5*PI*a+.6,tick:a>=1?2:1,curves:[F.sp(a,0,4*PI)]})); }
  else { const a=pick([1,2,3]); h+=Pb(n,`The graph is drawn for θ &gt; 0.`+fl("Which form is graphed?","r = a/θ",8)+fl("What horizontal line does the graph approach as θ → 0⁺?",`y = ${a}`,6)+fl("Value of a:",a,4)+fl("What happens as θ → ∞?","r → 0: the curve winds in toward the pole",14),
      calcWin({ymax:a*1.8,curves:[F.hsp(a,.05,10*PI)],key:[{f:t=>a/Math.sin(t),t0:.01,t1:PI-.01,col:"#c23a52",dash:"4 3",w:1}]})); }
  return {t:"Graphs of Polar Equations",s:"Graphing calculator in polar and radian mode. For each graph give the symmetry, the general equation and a specific equation that matches it.",h};
}

/* ================= 2. Name that curve (organizer practice) ================= */
function W2(){
  const fam=[
    ()=>{const a=R(2,5);return {e:`r = ${a}`,nm:"circle centered at the pole",c:[F.circ(a)],R:a};},
    ()=>{const a=pick([1,-1])*R(2,5),fn=fnr();return {e:circEq(a,fn),nm:"circle through the pole",c:[F.circ(a,fn)],R:Math.abs(a)};},
    ()=>{const [a,b]=pick([[1,2],[2,3],[1,3]]),fn=fnr(),s=pick([1,-1]);return {e:limEq(a,s*b,fn),nm:"limaçon with inner loop",c:[F.lim(a,s*b,fn)],R:a+b};},
    ()=>{const a=pick([2,3]),fn=fnr(),s=pick([1,-1]);return {e:limEq(a,s*a,fn),nm:"cardioid",c:[F.lim(a,s*a,fn)],R:2*a};},
    ()=>{const [a,b]=pick([[3,2],[4,3],[5,3]]),fn=fnr(),s=pick([1,-1]);return {e:limEq(a,s*b,fn),nm:"dimpled limaçon",c:[F.lim(a,s*b,fn)],R:a+b};},
    ()=>{const [a,b]=pick([[4,1],[4,2],[3,1],[5,1]]),fn=fnr(),s=pick([1,-1]);return {e:limEq(a,s*b,fn),nm:"convex limaçon",c:[F.lim(a,s*b,fn)],R:a+b};},
    ()=>{const A=R(3,5),B=pick([3,5]),fn=fnr();return {e:roseEq(A,B,fn),nm:`rose, ${B} petals`,c:[F.rose(A,B,fn)],R:A};},
    ()=>{const A=R(3,5),B=pick([2,3,4]),fn=fnr();return {e:roseEq(A,B,fn),nm:`rose, ${B%2?B:2*B} petals`,c:[F.rose(A,B,fn)],R:A};},
    ()=>{const a=R(3,5),fn=fnr();return {e:`r² = ${a*a} ${fn}(2θ)`,nm:"lemniscate",c:lemBoth(a,fn),R:a};},
    ()=>{const a=pick([.5,1]),t1=a===1?1.5*PI:3*PI;return {e:`r = ${a}θ, 0 ≤ θ ≤ ${a===1?"3π/2":"3π"}`,nm:"spiral of Archimedes",c:[F.sp(a,0,t1)],R:Math.ceil(a*t1)};}];
  const order=[0,1,1,2,3,4,5,6,7,7,8,9].map(i=>fam[i]()); for(let i=order.length-1;i>0;i--){ const j=R(0,i); [order[i],order[j]]=[order[j],order[i]]; }
  const h=`<div class="nt">`+order.map((x,i)=>`<div class="ntc"><div><b>${i+1}.</b></div>${polarGrid({size:190,R:x.R,rings:x.R,step:30,curves:x.c.map(c=>Object.assign(c,{w:2.2}))})}<div class="fl">Equation: ${bl(x.e,9)}</div><div class="fl">Name: ${bl(x.nm,9)}</div></div>`).join("")+`</div>`;
  return {t:"Name That Polar Curve",s:"Each ring on a grid is 1 unit; rays are every π/6. Write an equation for each graph and name the curve (circle, limaçon type, rose, lemniscate or spiral).",h};
}

/* ================= 3. Point plotting + rates of change ================= */
function W3(){
  const ch=pick([
    ()=>{const fn=fnr(),s=pick([1,-1]);return {f:t=>2+s*2*(fn==="sin"?Math.sin(t):Math.cos(t)),e:limEq(2,s*2,fn),nm:`cardioid, symmetric about the ${fn==="cos"?"x":"y"}-axis`,fn,form:t=>`2 ${s<0?M:"+"} 2${fn}(${t})`};},
    ()=>{const fn=fnr(),s=pick([1,-1]);return {f:t=>1+s*2*(fn==="sin"?Math.sin(t):Math.cos(t)),e:limEq(1,s*2,fn),nm:`limaçon with an inner loop, symmetric about the ${fn==="cos"?"x":"y"}-axis`,fn,form:t=>`1 ${s<0?M:"+"} 2${fn}(${t})`};},
    ()=>{const fn=fnr(),s=pick([1,-1]);return {f:t=>3+s*2*(fn==="sin"?Math.sin(t):Math.cos(t)),e:limEq(3,s*2,fn),nm:`dimpled limaçon, symmetric about the ${fn==="cos"?"x":"y"}-axis`,fn,form:t=>`3 ${s<0?M:"+"} 2${fn}(${t})`};},
    ()=>{const fn=fnr(),B=pick([2,3]);return {f:t=>4*(fn==="sin"?Math.sin(B*t):Math.cos(B*t)),e:roseEq(4,B,fn),nm:`rose with ${B%2?B:2*B} petals, symmetric about ${roseSym(B,fn)}`,fn,form:t=>`4${fn}(${B}·${t})`};}])();
  const f=ch.f, rv=k=>{ const v=f(k*PI/12); return Math.abs(v)<1e-9?0:v; };
  const show=v=>Math.abs(v-Math.round(v))<1e-9?num(Math.round(v)):"≈ "+d2(v);
  const given=new Set(); while(given.size<10){ given.add(R(1,23)); }
  const fracH=s=>{ const m=s.match(/^(\d*)π\/(\d+)$/); return m?`<span class="fr"><span>${m[1]}π</span><span>${m[2]}</span></span>`:s; };
  const cell=k=>`<td class="r">${given.has(k)?`${ch.form(lab(k))} ${/≈/.test(show(rv(k)))?"":"= "}${show(rv(k))}`:`<span class="a">${show(rv(k))}</span>`}</td><td>${fracH(lab(k))}</td>`;
  let rows=""; for(let i=0;i<12;i++) rows+=`<tr>${cell(i)}${cell(i+12)}</tr>`;
  const pts=[]; for(let k=0;k<24;k++) pts.push([rv(k),k*PI/12]);
  const zeros=[]; for(let k=0;k<24;k++) if(rv(k)===0) zeros.push(lab(k));
  let mx=0; for(let k=0;k<24;k++) mx=Math.max(mx,Math.abs(rv(k)));
  const mxAt=[]; for(let k=0;k<24;k++) if(Math.abs(Math.abs(rv(k))-mx)<1e-9) mxAt.push(lab(k));
  // monotone slots
  const sl=[]; for(let j=0;j<24;j++){ const m=(j+.5)*PI/12; sl.push(Math.sign(f(m+1e-5)-f(m-1e-5))); }
  const runs=[]; sl.forEach((s,j)=>{ const L=runs[runs.length-1]; if(L&&L.s===s) L.b=j+1; else runs.push({s,a:j,b:j+1}); });
  const iv=r=>`(${lab(r.a)}, ${r.b===24?"2π":lab(r.b)})`;
  const inc=runs.filter(r=>r.s>0).map(iv).join(" ∪ "), dec=runs.filter(r=>r.s<0).map(iv).join(" ∪ ");
  // AROC on a quarter
  const q=R(0,3), r1=rv(6*q), r2=rv(6*q+6), d=Math.round(r2-r1);
  const QL=["0","π/2","π","3π/2","2π"];
  // toward/away on a run piece with constant sign of r
  const pieces=[]; runs.forEach(r=>{ let a=r.a; for(let k=r.a+1;k<=r.b;k++){ if(k===r.b||rv(k)===0){ pieces.push({s:r.s,a,b:k}); a=k; } } });
  const okp=pieces.filter(p=>p.b-p.a>=2&&Math.abs(f((p.a+p.b)/2*PI/12))>1e-6); const pc=pick(okp.length?okp:pieces);
  const pos=f((pc.a+pc.b)/2*PI/12)>0, away=(pc.s>0)===pos;
  const h=`<p>Graph <b>${ch.e}</b> for 0 ≤ θ ≤ 2π by plotting points. Some values of r are given. Fill in the rest using the unit circle and symmetry, plot every point (negative r: use the opposite ray), then connect the points in order. The grid uses steps of π/12.</p>
  <div class="uc"><table class="tv"><tr><th colspan="2">First half revolution</th><th colspan="2">Second half revolution</th></tr><tr><th>r</th><th>θ</th><th>r</th><th>θ</th></tr>${rows}</table>
  <div>${polarGrid({size:360,R:5,rings:5,step:15,labels:true,key:[Object.assign({f,t0:0,t1:2*PI,n:1600},{col:"#1f8a3a",w:3})],keyPts:pts})}</div></div>
  <div class="qs"><div class="q"><b>1.</b> Name the curve and give its symmetry. ${bl(ch.nm,20)}</div>
  <div class="q"><b>2.</b> For which θ in [0, 2π) does the curve pass through the pole? ${bl(zeros.length?"θ = "+zeros.join(", "):"never (r is never 0)",14)}</div>
  <div class="q"><b>3.</b> On which intervals of (0, 2π) is r increasing? Decreasing?<div class="lines"><span class="a">Increasing on ${inc}; decreasing on ${dec}.</span></div></div>
  <div class="q"><b>4.</b> Find the average rate of change of r with respect to θ on [${QL[q]}, ${QL[q+1]}]. ${bl(`(${num(r2)} − ${r1<0?"("+num(r1)+")":num(r1)})/(π/2) = ${d===0?"0":fr(2*d,1)+"/π ≈ "+d2(2*d/PI)}`,16)}</div>
  <div class="q"><b>5.</b> On (${lab(pc.a)}, ${pc.b===24?"2π":lab(pc.b)}), is the point moving toward or away from the pole? Explain.<div class="lines"><span class="a">${away?"Away":"Toward"}: r is ${pos?"positive":"negative"} and ${pc.s>0?"increasing":"decreasing"}, so |r| ${away?"grows":"shrinks"}.</span></div></div>
  <div class="q"><b>6.</b> What is the greatest distance from the pole, and for which θ does it happen? ${bl(`${num(mx)}, at θ = ${mxAt.join(", ")}`,16)}</div></div>`;
  return {t:"Polar Function Graphs and Rates of Change",s:"Topics 3.14–3.15 · plotting points and reading rates of change",h};
}

/* ================= 4. Quiz (test/quiz prep) ================= */
function W4(){
  const keys=Object.keys(GEN), out=[]; for(let i=0;i<12;i++) out.push([keys[i%keys.length],GEN[keys[i%keys.length]].f()]);
  for(let i=out.length-1;i>0;i--){ const j=R(0,i); [out[i],out[j]]=[out[j],out[i]]; }
  const h=out.map(([k,p],i)=>`<div class="gp${p.g?"":" nog"}"><div><div class="tag">${GEN[k].name}</div><b>${i+1}.</b> ${p.q}<div class="work"></div><div class="lines"><span class="a"><b>Answer.</b> ${p.a}</span></div></div>${p.g?`<div>${p.g}</div>`:""}</div>`).join("");
  return {t:"Polar Functions Quiz",s:"12 questions · show your work · calculator allowed on graph questions",h};
}

/* ================= 0. Polar coordinates (3.12) ================= */
function W5(){
  const aS=k=>{ // k = multiple of π/12 (may be negative)
    if(k===0) return "0"; const s=k<0?M:"", n=Math.abs(k), g=gcd(n,12), a=n/g, b=12/g; return `${s}${a===1?"":a}π${b===1?"":"/"+b}`; };
  const UK=[0,2,3,4,6,8,9,10,12,14,15,16,18,20,21,22]; // UC order in π/12 units
  // A. plot points
  const pts=[]; const used=new Set();
  while(pts.length<8){ const r=pick([1,2,3,4,5])*(pts.length%3===2?-1:1), k=pick([2,3,4,6,8,9,10,14,15,16,20,21,22])*(pts.length===5?-1:1); const key=r+"|"+k; if(used.has(key)) continue; used.add(key); pts.push([r,k]); }
  const L="ABCDEFGH";
  const keyPts=pts.map(([r,k],i)=>[r,k*PI/12,L[i]]);
  const grid=polarGrid({size:400,R:5,rings:5,step:15,labels:true,key:[]});
  const ptsSvg=(()=>{ const S=400,c=S/2,sc=(c-28)/5; return keyPts.map(([r,t,l])=>{ const x=c+r*Math.cos(t)*sc,y=c-r*Math.sin(t)*sc; return `<g class="kshow"><circle cx="${x}" cy="${y}" r="5" fill="#c23a52"/><text x="${x+7}" y="${y-6}" font-size="14" font-weight="700" fill="#c23a52">${l}</text></g>`; }).join(""); })();
  const gridK=grid.replace("</svg>",ptsSvg+"</svg>");
  let h=`<h3 class="sec">A. Plot and label each point</h3><div class="uc"><div>${pts.map(([r,k],i)=>`<div class="q"><b>${L[i]}</b> = (${num(r)}, ${aS(k)})${r<0?' <span class="a">(negative r: opposite ray)</span>':k<0?' <span class="a">(negative θ: turn clockwise)</span>':""}</div>`).join("")}<p class="sub">Negative r: go to the opposite ray. Negative θ: turn clockwise.</p></div><div>${gridK}</div></div>`;
  // B. other names
  h+=`<h3 class="sec">B. Give two other polar names for each point: one with r &gt; 0 and one with r &lt; 0, both with −2π ≤ θ ≤ 2π</h3>`;
  for(let i=0;i<3;i++){ const r=R(2,6), k=pick([2,3,4,8,9,10,14,15,16,20,21,22]);
    const k2=k-24, k3=k+12>24?k-12:k+12, k3b=k3>24?k3-24:k3; h+=`<div class="q"><b>${i+1}.</b> (${r}, ${aS(k)}) &nbsp; r &gt; 0: ${bl(`(${r}, ${aS(k2)})`,9)} &nbsp; r &lt; 0: ${bl(`(${M}${r}, ${aS(k3b)}) or (${M}${r}, ${aS(k3b-24)})`,15)}</div>`; }
  // C. polar -> rectangular
  h+=`<h3 class="sec">C. Convert to rectangular coordinates (exact values)</h3>`;
  for(let i=0;i<4;i++){ const j=R(1,15), r=pick([2,3,4,5,6,8])*(i===3?-1:1); const x=P.ex(0,r,P.UC[j][1]), y=P.ex(0,r,P.UC[j][2]);
    h+=`<div class="q"><b>${i+1}.</b> (${num(r)}, ${P.UC[j][0]}) &nbsp;→&nbsp; ${bl(`(${x}, ${y})`,10)} <span class="a" style="font-size:14px">x = r cos θ, y = r sin θ</span></div>`; }
  // D. rectangular -> polar
  h+=`<h3 class="sec">D. Convert to polar coordinates with r &gt; 0 and 0 ≤ θ &lt; 2π</h3>`;
  for(let i=0;i<4;i++){ const j=R(1,15), r=pick([2,3,4,5,6,8]); const x=P.ex(0,r,P.UC[j][1]), y=P.ex(0,r,P.UC[j][2]);
    h+=`<div class="q"><b>${i+1}.</b> (${x}, ${y}) &nbsp;→&nbsp; ${bl(`(${r}, ${P.UC[j][0]})`,8)} <span class="a" style="font-size:14px">r = √(x² + y²) = ${r}; quadrant gives θ</span></div>`; }
  // E. equations
  const a=R(2,6), b=R(2,6), c=pick([1,2,3]), m=pick([[2,"π/3","√3"],[1,"π/4","1"],[3,"π/6","√3/3"],[4,"2π/3",M+"√3"]]);
  const RP=[[`x = ${a}`,`r cos θ = ${a}, so r = ${a} sec θ`],[`y = ${b}`,`r sin θ = ${b}, so r = ${b} csc θ`],[`x² + y² = ${a*a}`,`r² = ${a*a}, so r = ${a}`],[`x² + y² = ${2*b}x`,`r² = ${2*b}r cos θ, so r = ${2*b} cos θ`],[`x² + y² = ${2*a}y`,`r² = ${2*a}r sin θ, so r = ${2*a} sin θ`],[`y = ${m[2]}x`,`tan θ = ${m[2]}, so θ = ${m[1]}`]];
  const PR=[[`r = ${b}`,`x² + y² = ${b*b}`],[`r = ${2*a} cos θ`,`r² = ${2*a}r cos θ ⇒ x² + y² = ${2*a}x (circle, center (${a}, 0), radius ${a})`],[`r = ${2*b} sin θ`,`x² + y² = ${2*b}y (circle, center (0, ${b}), radius ${b})`],[`θ = ${m[1]}`,`y = ${m[2]}x`],[`r sin θ = ${c}`,`y = ${c}`],[`r = ${a} sec θ`,`r cos θ = ${a} ⇒ x = ${a}`]];
  const shuf=A=>{ for(let i=A.length-1;i>0;i--){ const j=R(0,i); [A[i],A[j]]=[A[j],A[i]]; } return A; };
  h+=`<h3 class="sec">E. Convert each equation</h3><p class="sub" style="margin:0">Use x = r cos θ, y = r sin θ, x² + y² = r², tan θ = y/x.</p>`;
  shuf(RP).slice(0,3).forEach(([q,an],i)=>h+=`<div class="q"><b>${i+1}.</b> Rectangular → polar: <b>${q}</b> ${bl(an,16)}</div>`);
  shuf(PR).slice(0,3).forEach(([q,an],i)=>h+=`<div class="q"><b>${i+4}.</b> Polar → rectangular: <b>${q}</b> ${bl(an,16)}</div>`);
  return {t:"Polar Coordinates",s:"Topic 3.12 · plotting points, other names for a point, and converting points and equations",h};
}

/* ================= 5. Study deck ================= */
const DECK=[
 ["x and y from (r, θ)","x = r cos θ, y = r sin θ"],["r and θ from (x, y)","r² = x² + y², tan θ = y/x (check the quadrant)"],
 ["(−r, θ) is the same point as…","(r, θ + π)"],["r = a","Circle centered at the pole, radius |a|"],
 ["r = a cos θ","Circle through the pole, diameter |a| on the x-axis, center (a/2, 0)"],["r = a sin θ","Circle through the pole, diameter |a| on the y-axis, center (0, a/2)"],
 ["Limaçon with a/b &lt; 1","Inner loop (passes through the pole)"],["Limaçon with a/b = 1","Cardioid (heart; cusp at the pole)"],
 ["Limaçon with 1 &lt; a/b &lt; 2","Dimpled limaçon"],["Limaçon with a/b ≥ 2","Convex limaçon"],
 ["Largest |r| of r = a ± b cos θ","a + b"],["Rose r = A cos(Bθ): number of petals","B if B is odd; 2B if B is even"],
 ["Rose: length of each petal","|A|"],["Cosine rose: where is a petal?","On the polar axis (θ = 0)"],
 ["Sine rose r = A sin(Bθ): first petal center","θ = π/(2B)"],["θ-interval to draw a rose once","[0, π] if B is odd; [0, 2π] if B is even"],
 ["r² = a² cos 2θ","Lemniscate: two loops of length |a| along the x-axis"],["r² = a² sin 2θ","Lemniscate: two loops of length |a| in Quadrants I and III"],
 ["r² = 25 cos 2θ: a = ?","a = 5 (not 25)"],["Where does r² = a² cos 2θ exist?","Where cos 2θ ≥ 0: [−π/4, π/4] and [3π/4, 5π/4]"],
 ["r = aθ","Spiral of Archimedes: coils 2π|a| apart"],["r = a/θ","Hyperbolic spiral: winds into the pole, approaches y = a as θ → 0⁺"],
 ["Test for x-axis symmetry","Replace θ with −θ (only cos θ terms ⇒ symmetric)"],["Test for y-axis symmetry","Replace θ with π − θ (only sin θ terms ⇒ symmetric)"],
 ["Test for symmetry about the pole","Replace r with −r (or θ with θ + π)"],["Average rate of change of r on [α, β]","(r(β) − r(α))/(β − α)"],
 ["r &gt; 0 and increasing","Moving away from the pole"],["r &gt; 0 and decreasing","Moving toward the pole"],
 ["r &lt; 0 and decreasing","Moving away from the pole (|r| grows)"],["r &lt; 0 and increasing","Moving toward the pole"],
 ["Calculator setup for polar","MODE: POL, RADIAN; θ from 0 to 2π, θstep π/48; ZSquare"]];
function deckGraphs(){ const out=[]; for(let i=0;i<10;i++){ const k=pick(["roseId","limId","roseId","limId"]); const p=GEN[k].f(); out.push([p.g,p.a.match(/<b>(.*?)<\/b>/)[1]]); } return out; }

/* ================= page ================= */
const FAMT=[["rose","Rose Curves"],["lim","Limaçons"],["circ","Circles"],["lem","Lemniscates"],["sp","Spirals"],["more","More Curves"]];
const TOOLT=[["pg","Points ↔ Graph"],["rate","Rate of Change"],["uc","Unit Circle"],["tf","Trig Formulas"],["pt","Polar Coordinates Circle"]];
const TABS=[["orig","★ Class Handouts",null],["coords","Polar Coordinates",W5],["graphs","1 · Graphs of Polar Equations",W1],["name","2 · Name That Curve",W2],["plot","3 · Plotting & Rates",W3],["quiz","4 · Quiz",W4],["deck","Study Deck",null],["guide","Study Guide",null]];
function render(){
  const [t,sd]=(location.hash.slice(1)||"orig").split("/");
  document.querySelectorAll("nav.tabs a").forEach(a=>a.classList.toggle("on",a.dataset.t===t||(!FAMT.some(f=>f[0]===t)&&!TOOLT.some(f=>f[0]===t)&&!TABS.some(x=>x[0]===t)&&a.dataset.t==="orig")));
  const main=$("#main");
  if(FAMT.some(f=>f[0]===t)||t==="pt"){ window.PFAM.render(main,t,sd); return; }
  if(t==="tf"){ window.PFAM.stopPlays(); window.PTRIG.render(main); return; }
  if(TOOLT.some(f=>f[0]===t)){ window.PTOOLS.render(main,t); return; }
  if(t==="orig"||!t){ window.PORIG.render(main); return; }
  const tab=TABS.find(x=>x[0]===t)||TABS[0];
  if(tab[0]==="guide"){ main.innerHTML=`<div class="card"><h3>Study guide</h3><p>The full polar study guide (families, symmetry tests, rates of change, calculator setup, common mistakes and a quick check) is in the Z-AP Precalculus book.</p><a class="pill dark" href="../../../ap-precalculus/polar/#guide">Open the study guide →</a> <a class="pill" href="../../../ap-precalculus/polar/#generate">Unlimited practice generator →</a></div>`; return; }
  if(tab[0]==="deck") return renderDeck(main,+sd||VERS.A);
  const seed=+sd||VERS.A; P.setSeed(seed); const w=tab[2]();
  const vb=Object.entries(VERS).map(([k,v])=>`<a class="pill${v===seed?" dark":""}" href="#${tab[0]}/${v}">Version ${k}</a>`).join("");
  main.innerHTML=`<div class="bar noprint"><span class="vers">${vb}<button class="pill teal" id="nv">⟳ New version</button></span><span><button class="pill" id="sk">Show answer key</button><button class="pill dark" data-k="0">Print student copy</button><button class="pill teal" data-k="1">Print answer key</button></span></div>
  <div class="sheet" id="sh">${head(w.t+` <span class="vtag">Version ${vName(seed)}</span>`,w.s)}${w.h}</div>`;
}
let deck=[],di=0,flip=false;
function renderDeck(main,seed){
  P.setSeed(seed); deck=DECK.map(([a,b])=>[a,b]).concat(deckGraphs()); di=0; flip=false;
  main.innerHTML=`<div class="bar noprint"><span>${deck.length} cards · ${DECK.length} facts + 10 graphs (new graphs each set)</span><span><button class="pill" id="dsh">Shuffle</button><button class="pill teal" id="dnew">⟳ New graph cards</button><button class="pill dark" id="dpr">Print deck</button></span></div>
  <div class="deck noprint"><div class="fc" id="fc"></div><div class="dnav"><button class="pill" id="dp">← Prev</button><span id="dc"></span><button class="pill" id="dn">Next →</button></div><p class="sub" style="text-align:center">Tap the card to flip it. Keys: ← → to move, space to flip.</p></div>
  <div class="sheet deckp" id="sh">${head("Polar Functions · Study Deck","Front | Back")}<table class="dk">${deck.map(([a,b],i)=>`<tr><td>${i+1}</td><td>${a}</td><td>${b}</td></tr>`).join("")}</table></div>`;
  showCard();
}
function showCard(){ const c=$("#fc"); if(!c) return; const [a,b]=deck[di]; c.innerHTML=`<div class="side">${flip?`<span class="lb">Back</span>${b}`:`<span class="lb">Front</span>${a}`}</div>`; c.classList.toggle("back",flip); $("#dc").textContent=`${di+1} / ${deck.length}`; }

document.addEventListener("click",e=>{
  const t=e.target;
  if(t.id==="nv"){ const s=Math.floor(Math.random()*900000)+100000; location.hash=`#${(location.hash.slice(1)||"graphs").split("/")[0]}/${s}`; }
  if(t.id==="sk"){ const s=$("#sh"); s.classList.toggle("key"); const g=!!s.querySelector(".gal"); t.textContent=s.classList.contains("key")?(g?"Hide equations":"Hide answer key"):(g?"Show equations":"Show answer key"); }
  if(t.dataset&&t.dataset.k!==undefined&&t.closest(".bar")){ const s=$("#sh"), was=s.classList.contains("key"); s.classList.toggle("key",t.dataset.k==="1"); window.print(); s.classList.toggle("key",was); }
  if(t.id==="fc"||t.closest&&t.closest("#fc")){ flip=!flip; showCard(); }
  if(t.id==="dn"){ di=(di+1)%deck.length; flip=false; showCard(); }
  if(t.id==="dp"){ di=(di-1+deck.length)%deck.length; flip=false; showCard(); }
  if(t.id==="dsh"){ for(let i=deck.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [deck[i],deck[j]]=[deck[j],deck[i]]; } di=0; flip=false; showCard(); }
  if(t.id==="dnew"){ location.hash="#deck/"+(Math.floor(Math.random()*900000)+100000); }
  if(t.id==="dpr") window.print();
});
document.addEventListener("keydown",e=>{ if(!$("#fc")) return; if(e.key==="ArrowRight") $("#dn").click(); else if(e.key==="ArrowLeft") $("#dp").click(); else if(e.key===" "){ e.preventDefault(); flip=!flip; showCard(); } });
$("#tabs").innerHTML=`<div class="navrow"><span class="nl">Curves</span>${FAMT.map(([k,n])=>`<a href="#${k}" data-t="${k}">${n}</a>`).join("")}</div><div class="navrow"><span class="nl">Tools</span>${TOOLT.map(([k,n])=>`<a class="tl" href="#${k}" data-t="${k}">${n}</a>`).join("")}</div><div class="navrow"><span class="nl">Handouts</span>${TABS.map(([k,n])=>`<a href="#${k}" data-t="${k}">${n}</a>`).join("")}</div>`;
addEventListener("hashchange",render); render();
})();
