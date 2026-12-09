/* Z-Math polar core: drawing, exact values and problem generators (shared with ap-precalculus/polar). */
(function(){
"use strict";
const PI=Math.PI, $=s=>document.querySelector(s);
const M="−"; // typographic minus
const sgn=(v)=>v<0?M:"+";
const num=v=>(v<0?M:"")+Math.abs(v);
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;};

/* ---------- drawing ---------- */
function path(f,t0,t1,n,X,Y){
  let d="",pen=false;
  for(let i=0;i<=n;i++){ const t=t0+(t1-t0)*i/n, r=f(t);
    if(!isFinite(r)){pen=false;continue;}
    const x=X(r*Math.cos(t)), y=Y(r*Math.sin(t));
    if(Math.abs(x)>1e4||Math.abs(y)>1e4){pen=false;continue;}
    d+=(pen?"L":"M")+x.toFixed(1)+" "+y.toFixed(1); pen=true; }
  return d;
}
function curvesSVG(curves,X,Y){
  return curves.map(c=>`<path class="${c.cls||""}" d="${path(c.f,c.t0??0,c.t1??2*PI,c.n||1400,X,Y)}" fill="none" stroke="${c.col||"#111"}" stroke-width="${c.w||1.8}" ${c.dash?`stroke-dasharray="${c.dash}"`:""} stroke-linejoin="round" stroke-linecap="round"/>`).join("");
}
/* graphing-calculator style window */
function calcWin(o){
  const W=o.w||240,H=o.h||160,ym=o.ymax,xm=ym*W/H,sx=W/(2*xm),sy=H/(2*ym);
  const X=x=>W/2+x*sx,Y=y=>H/2-y*sy, st=o.tick||(ym>8?2:1); let t="";
  for(let k=st;k<=xm;k+=st){ t+=`<path d="M${X(k)} ${H/2-3}V${H/2+3}M${X(-k)} ${H/2-3}V${H/2+3}"/>`; }
  for(let k=st;k<=ym;k+=st){ t+=`<path d="M${W/2-3} ${Y(k)}H${W/2+3}M${W/2-3} ${Y(-k)}H${W/2+3}"/>`; }
  const id="c"+Math.random().toString(36).slice(2,8);
  return `<svg viewBox="-3 -3 ${W+6} ${H+6}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath></defs>
  <g stroke="#111" stroke-width="1"><path d="M0 ${H/2}H${W}M${W/2} 0V${H}"/>${t}</g>
  <g clip-path="url(#${id})">${curvesSVG(o.curves||[],X,Y)}${o.key?`<g class="kshow">${curvesSVG(o.key,X,Y)}</g>`:""}</g>
  <rect width="${W}" height="${H}" fill="none" stroke="#111" stroke-width="3"/></svg>`;
}
/* polar grid */
function polarGrid(o){
  const S=o.size||200,R=o.R||5,rings=o.rings||R,c=S/2,pad=o.labels?28:6,sc=(c-pad)/R;
  const X=x=>c+x*sc,Y=y=>c-y*sc; let g="";
  for(let k=1;k<=rings;k++) g+=`<circle cx="${c}" cy="${c}" r="${k*R/rings*sc}" fill="none" stroke="#999" stroke-width="${k===rings?1.3:.7}"/>`;
  const step=o.step||30;
  for(let a=0;a<360;a+=step){ const t=a*PI/180; g+=`<path d="M${c} ${c}L${X(R*Math.cos(t))} ${Y(R*Math.sin(t))}" stroke="#aaa" stroke-width=".6"/>`; }
  g+=`<path d="M${X(-R*1.08)} ${c}H${X(R*1.08)}M${c} ${Y(-R*1.08)}V${Y(R*1.08)}" stroke="#111" stroke-width="1.1"/>`;
  if(o.labels){ const L=["0","π/6","π/3","π/2","2π/3","5π/6","π","7π/6","4π/3","3π/2","5π/3","11π/6"];
    L.forEach((s,i)=>{ const t=i*PI/6, x=X((R+.62)*Math.cos(t)), y=Y((R+.62)*Math.sin(t)); g+=`<text x="${x}" y="${y+4}" font-size="11" text-anchor="middle" fill="#333">${s}</text>`; });
    for(let k=1;k<=R;k++) g+=`<text x="${X(k)+2}" y="${c+11}" font-size="9" fill="#555">${k}</text>`; }
  const pts=o.pts?o.pts.map(([r,t])=>`<circle cx="${X(r*Math.cos(t))}" cy="${Y(r*Math.sin(t))}" r="2.6" fill="#1d4e89"/>`).join(""):"";
  return `<svg viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg">${g}${curvesSVG(o.curves||[],X,Y)}${o.key?`<g class="kshow">${curvesSVG(o.key,X,Y)}${o.keyPts?o.keyPts.map(([r,t])=>`<circle cx="${X(r*Math.cos(t))}" cy="${Y(r*Math.sin(t))}" r="2.6" fill="#1d4e89"/>`).join(""):""}</g>`:""}${pts}</svg>`;
}
/* curve builders */
const F={
  rose:(A,B,fn)=>({f:t=>A*(fn==="sin"?Math.sin(B*t):Math.cos(B*t)),t0:0,t1:2*PI,n:2400}),
  lim:(a,b,fn)=>({f:t=>a+b*(fn==="sin"?Math.sin(t):Math.cos(t)),t0:0,t1:2*PI}),
  circ:(a,fn)=>({f:t=>a*(fn==="sin"?Math.sin(t):fn==="cos"?Math.cos(t):1),t0:0,t1:fn?PI:2*PI}),
  lem:(a,fn,s)=>({f:t=>{const v=fn==="sin"?Math.sin(2*t):Math.cos(2*t);return v<0?(v>-.004?0:NaN):s*a*Math.sqrt(Math.max(v,0));},t0:0,t1:2*PI,n:3000}),
  sp:(a,t0,t1,b)=>({f:t=>a*t+(b||0),t0,t1,n:1500}),
  hsp:(a,t0,t1)=>({f:t=>a/t,t0,t1,n:2000})
};
const lemBoth=(a,fn,extra)=>[Object.assign(F.lem(a,fn,1),extra||{}),Object.assign(F.lem(a,fn,-1),extra||{})];
const G=x=>Object.assign(x,{col:"#1f8a3a",w:3});

/* ---------- small html helpers ---------- */
const bl=(a,w)=>`<span class="bl" style="min-width:${w||9}em"><span class="a">${a}</span></span>`;
const fl=(lab,a,w)=>`<div class="fl">${lab} ${bl(a,w)}</div>`;
const bar=(id,title)=>`<div class="bar noprint"><b>${title}</b><button class="pill" data-key="${id}">Show answer key</button><button class="pill dark" data-print="${id}" data-k="0">Print student copy</button><button class="pill teal" data-print="${id}" data-k="1">Print answer key</button></div>`;
const nameRow=`<div class="namerow">Name <span></span> Date <span class="s"></span> Period <span class="s"></span></div>`;

/* ================= GENERATOR ================= */
let seed=1; const rnd=()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const R=(a,b)=>a+Math.floor(rnd()*(b-a+1)), pick=a=>a[Math.floor(rnd()*a.length)];
const UC=[["0",[1,1,1],[0,1,1]],["π/6",[1,2,3],[1,2,1]],["π/4",[1,2,2],[1,2,2]],["π/3",[1,2,1],[1,2,3]],["π/2",[0,1,1],[1,1,1]],["2π/3",[-1,2,1],[1,2,3]],["3π/4",[-1,2,2],[1,2,2]],["5π/6",[-1,2,3],[1,2,1]],["π",[-1,1,1],[0,1,1]],["7π/6",[-1,2,3],[-1,2,1]],["5π/4",[-1,2,2],[-1,2,2]],["4π/3",[-1,2,1],[-1,2,3]],["3π/2",[0,1,1],[-1,1,1]],["5π/3",[1,2,1],[-1,2,3]],["7π/4",[1,2,2],[-1,2,2]],["11π/6",[1,2,3],[-1,2,1]]];
const UCV=[0,1/6,1/4,1/3,1/2,2/3,3/4,5/6,1,7/6,5/4,4/3,3/2,5/3,7/4,11/6].map(x=>x*PI);
const fr=(n,d)=>{ if(d<0){n=-n;d=-d;} const g=gcd(n,d); n/=g; d/=g; return (n<0?M:"")+(d===1?Math.abs(n):Math.abs(n)+"/"+d); };
const radc=(n,d,r)=>{ const g=gcd(n,d); n/=g; d/=g; return (n<0?M:"")+(Math.abs(n)===1?"":Math.abs(n))+"√"+r+(d===1?"":"/"+d); };
/* exact a + b·c, c = [num, den, radicand] */
const ex=(a,b,c)=>{ const [cn,cd,cr]=c; if(cr===1) return fr(a*cd+b*cn,cd); const n=b*cn; if(n===0) return num(a); if(a===0) return radc(n,cd,cr); return `${num(a)} ${n<0?M:"+"} ${radc(Math.abs(n),cd,cr)}`; };
const dv=(a,b,c)=>a+b*c[0]/c[1]*Math.sqrt(c[2]);
const d2=v=>{ const s=(Math.round(v*100)/100).toFixed(2); return s.replace("-",M); };
const piMul=k=>{ // k·π as text, k rational number like 0.5,1,2,1.5
  const n=Math.round(k*2); if(n%2===0){ const m=n/2; return m===0?"0":m===1?"π":m===-1?M+"π":num(m)+"π"; } return (n===1?"":num(n))+"π/2"; };
const limEq=(a,b,fn)=>`r = ${a} ${b<0?M:"+"} ${Math.abs(b)===1?"":Math.abs(b)+" "}${fn} θ`;
const roseEq=(A,B,fn)=>`r = ${A} ${fn}(${B}θ)`;
const limType=(a,b)=>{ b=Math.abs(b); return a<b?"limaçon with an inner loop":a===b?"cardioid":a<2*b?"dimpled limaçon":"convex limaçon"; };
const roseSym=(B,fn)=>B%2===0?"x-axis, y-axis and the pole":fn==="cos"?"the x-axis (polar axis)":"the y-axis (θ = π/2)";

const GEN={
 roseFeat:{name:"Rose curves: features",f(){ const A=R(2,9),B=R(2,7),fn=pick(["sin","cos"]),P=B%2?B:2*B;
   return {q:`For <b>${roseEq(A,B,fn)}</b>, find the number of petals, the length of each petal, and the symmetry.`,
     a:`<b>${P} petals</b> (B = ${B} is ${B%2?"odd":"even"}), each of <b>length ${A}</b>. Symmetric about ${roseSym(B,fn)}.${fn==="cos"?" A petal lies on the polar axis.":` First petal centered at θ = π/${2*B}.`}`}; }},
 roseId:{name:"Rose curves: equation from a graph",g:1,f(){ const A=R(2,6),B=R(2,5),fn=pick(["sin","cos"]);
   return {q:`The graph shows a rose curve. Each tick mark is 1 unit. Write an equation for the graph.`,g:calcWin({ymax:A+.6,curves:[F.rose(A,B,fn)]}),
     a:`<b>${roseEq(A,B,fn)}</b>. Petal length ${A} = A; ${B%2?B:2*B} petals ⇒ B = ${B}${B%2?"":" (even B doubles the petals)"}; ${fn==="cos"?"a petal on the polar axis ⇒ cosine":"no petal on the polar axis ⇒ sine"}.`}; }},
 limClass:{name:"Limaçons: classify",f(){ let a=R(1,8),b=R(1,6); if(rnd()<.25) b=a; const s=pick([1,-1]),fn=pick(["sin","cos"]);
   const far=fn==="cos"?(s>0?`(${a+b}, 0)`:`(${M}${a+b}, 0)`):(s>0?`(0, ${a+b})`:`(0, ${M}${a+b})`);
   return {q:`Classify <b>${limEq(a,s*b,fn)}</b>. Give its symmetry and the point (in rectangular coordinates) farthest from the pole.`,
     a:`a/b = ${a===b?"1":fr(a,b)}${a/b<1?" &lt; 1":a===b?"":a/b<2?", between 1 and 2":" ≥ 2"}: <b>${limType(a,b)}</b>. Symmetric about ${fn==="cos"?"the x-axis":"the y-axis"}. Farthest point ${far}, distance ${a+b}.${a<=b?" The curve passes through the pole.":""}`}; }},
 limId:{name:"Limaçons: equation from a graph",g:1,f(){ let a=R(1,5),b=R(1,4); if(rnd()<.3) b=a; const s=pick([1,-1]),fn=pick(["sin","cos"]);
   const ym=Math.max(3,a+b+.6);
   return {q:`The graph shows a limaçon. Each tick mark is 1 unit. Write an equation for the graph.`,g:calcWin({ymax:ym,curves:[F.lim(a,s*b,fn)]}),
     a:`<b>${limEq(a,s*b,fn)}</b>. It is a ${limType(a,b)}, symmetric about the ${fn==="cos"?"x":"y"}-axis. Read r on the axis of symmetry: ${a+b} on one side and ${Math.abs(a-b)} on the other ⇒ a = ${a}, b = ${b}.`}; }},
 circle:{name:"Circles: rectangular form",f(){ const a=pick([-1,1])*R(2,10),fn=pick(["sin","cos"]), h=a/2;
   const c=fn==="cos"?`(${fr(a,2)}, 0)`:`(0, ${fr(a,2)})`, v=fn==="cos"?"x":"y", o=fn==="cos"?"y":"x";
   const sh=`(${v} ${h<0?"+":M} ${fr(Math.abs(a),2)})²`;
   return {q:`Describe the graph of <b>r = ${num(a)} ${fn} θ</b> and write it in rectangular form.`,
     a:`Multiply by r: r² = ${num(a)}r ${fn} θ ⇒ <b>x² + y² = ${num(a)}${v}</b> ⇒ ${fn==="cos"?sh+" + y²":"x² + "+sh} = ${fr(a*a,4)}. Circle through the pole, center ${c}, radius ${fr(Math.abs(a),2)}.`}; }},
 lem:{name:"Lemniscates",f(){ const a=R(2,7),fn=pick(["sin","cos"]);
   const dom=fn==="cos"?"0 ≤ θ ≤ π/4, 3π/4 ≤ θ ≤ 5π/4, 7π/4 ≤ θ ≤ 2π":"0 ≤ θ ≤ π/2 and π ≤ θ ≤ 3π/2";
   return {q:`For <b>r² = ${a*a} ${fn}(2θ)</b>, find a, the length of each loop, and every θ in [0, 2π] where the graph has points.`,
     a:`a² = ${a*a} ⇒ <b>a = ${a}</b>; each loop has <b>length ${a}</b>. Points exist where ${fn} 2θ ≥ 0: <b>${dom}</b>. Loops ${fn==="cos"?"lie along the x-axis":"lie in Quadrants I and III"}.`}; }},
 table:{name:"Point plotting: exact values",f(){ const a=R(1,4),b=pick([1,-1])*R(1,4),fn=pick(["sin","cos"]); const idx=[];
   while(idx.length<4){ const i=R(0,15); if(!idx.includes(i)) idx.push(i); } idx.sort((x,y)=>x-y);
   const row=idx.map(i=>{ const c=fn==="cos"?UC[i][1]:UC[i][2]; return [UC[i][0],ex(a,b,c),dv(a,b,c)]; });
   return {q:`Complete the table for <b>${limEq(a,b,fn)}</b>. Give exact values, then decimals to 2 places.<table class="tv" style="margin-top:6px"><tr><th>θ</th>${row.map(r=>`<td>${r[0]}</td>`).join("")}</tr><tr><th>r</th>${row.map(()=>"<td style='min-width:90px'></td>").join("")}</tr></table>`,
     a:row.map(r=>`θ = ${r[0]}: r = ${r[1]}${/√|\//.test(r[1])?` ≈ ${d2(r[2])}`:""}`).join("; ")+`.${row.some(r=>r[2]<-1e-9)?" Negative r: plot on the opposite ray.":""}`}; }},
 aroc:{name:"Rates of change (3.15)",f(){ const a=R(1,5),b=pick([1,-1])*R(1,5),fn=pick(["sin","cos"]),q=R(0,3);
   const T=fn==="sin"?[0,1,0,-1,0]:[1,0,-1,0,1], L=["0","π/2","π","3π/2","2π"]; const r1=a+b*T[q],r2=a+b*T[q+1],d=r2-r1;
   let mv; if(r1*r2<0) mv="r changes sign, so the point first moves toward the pole, reaches it, then moves away"; else { const pos=r1+r2>0; mv=(d>0)===pos?"|r| grows, so the point moves <b>away from</b> the pole":"|r| shrinks, so the point moves <b>toward</b> the pole"; }
   return {q:`For <b>${limEq(a,b,fn)}</b>, find the average rate of change of r with respect to θ on [${L[q]}, ${L[q+1]}]. Is the point moving toward or away from the pole?`,
     a:`r(${L[q]}) = ${num(r1)}, r(${L[q+1]}) = ${num(r2)}. AROC = (${num(r2)} − ${r1<0?"("+num(r1)+")":r1})/(π/2) = <b>${d===0?"0":fr(2*d,1)+"/π"}</b>${d!==0?` ≈ ${d2(2*d/PI)}`:""}. ${mv}.`}; }},
 p2r:{name:"Polar ↔ rectangular",f(){ const i=R(1,15),r=pick([1,-1,1])*R(2,8); const x=ex(0,r,UC[i][1]),y=ex(0,r,UC[i][2]);
   if(rnd()<.5) return {q:`Convert the polar point <b>(${num(r)}, ${UC[i][0]})</b> to rectangular coordinates.`,a:`x = ${num(r)} cos(${UC[i][0]}) = ${x}, y = ${num(r)} sin(${UC[i][0]}) = ${y}. <b>(${x}, ${y})</b>`};
   const rr=Math.abs(r), j=r>0?i:(i+8)%16, x2=ex(0,rr,UC[j][1]),y2=ex(0,rr,UC[j][2]);
   return {q:`Convert the rectangular point <b>(${x2}, ${y2})</b> to polar coordinates with r &gt; 0 and 0 ≤ θ &lt; 2π.`,a:`r = √(x² + y²) = ${rr}. The point is ${j===0||j===8||j===4||j===12?"on an axis":"in Quadrant "+["I","II","III","IV"][Math.floor(j/4)]}, so θ = ${UC[j][0]}. <b>(${rr}, ${UC[j][0]})</b>`}; }},
 spiral:{name:"Spirals",f(){ const a=pick([.5,1,1.5,2,3]);
   return {q:`Consider <b>r = ${a}θ</b> for θ ≥ 0. Where does the graph cross the positive x-axis for 0 &lt; θ ≤ 6π, and how far apart are the coils?`,g:calcWin({ymax:Math.min(6*PI*a,20)*0.55+.5,tick:a>=1.5?4:2,curves:[F.sp(a,0,6*PI)]}),
     a:`On the positive x-axis θ = 2π, 4π, 6π ⇒ x = <b>${piMul(2*a)}, ${piMul(4*a)}, ${piMul(6*a)}</b>. Coils are 2π(${a}) = <b>${piMul(2*a)}</b> ≈ ${d2(2*PI*a)} apart.`}; }}
};


window.PZ={PI,$,M,num,gcd,path,calcWin,polarGrid,F,lemBoth,G,UC,UCV,fr,radc,ex,dv,d2,piMul,limEq,roseEq,limType,roseSym,GEN,
 setSeed:v=>{seed=v;},rnd:()=>rnd(),R:(a,b)=>R(a,b),pick:a=>pick(a)};
})();
