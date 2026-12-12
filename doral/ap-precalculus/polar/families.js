/* Doral · Polar unit · curve families: explorer, tools, gallery (★ = graphs from the class handouts), quick check. */
(function(){
"use strict";
const P=window.PZ, {PI,M,num,gcd,d2,GEN}=P;
const $=s=>document.querySelector(s);
const fmt=v=>(Math.round(v*1000)/1000).toString().replace("-",M);
const angStr=x=>{ x=((x%(2*PI))+2*PI)%(2*PI); if(Math.abs(x-2*PI)<1e-9) x=0;
  for(const q of [1,2,3,4,6,8,12,5,10,7,9,14,16,18,24,20,15]){ const n=x/PI*q; if(Math.abs(n-Math.round(n))<1e-7){ const m=Math.round(n); if(m===0) return "0"; const g=gcd(m,q),a=m/g,b=q/g; return `${a===1?"":a}π${b===1?"":"/"+b}`; } }
  return "≈ "+x.toFixed(2); };
const angRaw=x=>{ const neg=x<0; x=Math.abs(x); if(x<1e-9) return "0";
  for(const q of [1,2,3,4,6,8,12,5,10,7,9,14,16,18,24,20,15]){ const n=x/PI*q; if(Math.abs(n-Math.round(n))<1e-7){ const m=Math.round(n),g=gcd(m,q),a=m/g,b=q/g; return (neg?M:"")+`${a===1?"":a}π${b===1?"":"/"+b}`; } } return null; };
const trig=(fn,x)=>fn==="sin"?Math.sin(x):Math.cos(x);
const kStr=(n,d)=>{ const g=gcd(n,d); n/=g; d/=g; return d===1?(n===1?"θ":`${n}θ`):`${n===1?"":n}θ/${d}`; };
const co=v=>v===1?"":v===-1?M:fmt(v)+" ";

/* ---------- numeric symmetry test ---------- */
function symmetry(g,t0,t1){
  const N=Math.min(9000,Math.max(1500,Math.round(500*(t1-t0)/PI))), pts=[]; let Rm=0;
  for(let i=0;i<=N;i++){ const [r,t]=g(t0+(t1-t0)*i/N); if(!isFinite(r)) continue; const x=r*Math.cos(t),y=r*Math.sin(t); if(Math.hypot(x,y)>60) continue; pts.push([x,y]); Rm=Math.max(Rm,Math.hypot(x,y)); }
  if(!pts.length||Rm===0) return "—";
  const tol=.03*Rm, B=new Map(), key=(i,j)=>i+","+j;
  pts.forEach(([x,y])=>{ const k=key(Math.floor(x/tol),Math.floor(y/tol)); (B.get(k)||B.set(k,[]).get(k)).push([x,y]); });
  const near=(x,y)=>{ const i=Math.floor(x/tol),j=Math.floor(y/tol); for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){ const L=B.get(key(i+a,j+b)); if(L) for(const [u,v] of L) if(Math.hypot(u-x,v-y)<tol) return true; } return false; };
  const test=g=>{ for(let i=0;i<pts.length;i+=3){ const [x,y]=g(pts[i]); if(!near(x,y)) return false; } return true; };
  const s=[]; if(test(([x,y])=>[x,-y])) s.push("x-axis"); if(test(([x,y])=>[-x,y])) s.push("y-axis"); if(test(([x,y])=>[-x,-y])) s.push("the pole");
  return s.length?s.join(", "):"none";
}

/* ---------- families ---------- */
const FAM={
 rose:{title:"Rose Curves",aka:"also called rhodonea or petal curves",forms:"r = A cos(kθ) &nbsp;or&nbsp; r = A sin(kθ)",
  intro:`Rose curves (also called <b>rhodonea</b> or <b>petal curves</b>) are the classic petal graphs in polar coordinates. Every petal starts and ends at the pole.`,
  rules:["<b>|A|</b> is the length of every petal (the largest |r|).","<b>k a whole number:</b> k petals if k is odd, 2k petals if k is even.","<b>k = n/d</b> in lowest terms: n petals if n and d are both odd, otherwise 2n; the curve closes after θ = πd (both odd) or 2πd.","<b>cos:</b> a petal sits on the polar axis. <b>sin:</b> the rose turns by π/(2k); the first petal is centered at θ = π/(2k).","k = 1 gives a circle: the one-petal rose (Handout 1, circles)."],
  params:[{k:"A",lab:"A · petal length",min:.5,max:6,step:.5,v:4},{k:"n",lab:"k numerator n",min:1,max:12,step:1,v:3},{k:"d",lab:"k denominator d",min:1,max:6,step:1,v:1},{k:"fn",opts:["cos","sin"],v:"cos"}],
  f:p=>{ const k=p.n/p.d; return t=>p.A*trig(p.fn,k*t); },
  range:p=>{ const g=gcd(p.n,p.d),n=p.n/g,d=p.d/g; return [0,(n%2&&d%2)?PI*d:2*PI*d]; },
  R:p=>p.A, eq:p=>`r = ${co(p.A)}${p.fn}(${kStr(p.n,p.d)})`,
  info:p=>{ const g=gcd(p.n,p.d),n=p.n/g,d=p.d/g, odd=n%2&&d%2, pet=n===1&&d===1?"1 (a circle)":odd?n:2*n, rg=FAM.rose.range(p);
    const out=[["k",d===1?n:`${n}/${d}`],["Petals",pet+(d===1&&n>1?` (k = ${n} is ${n%2?"odd":"even"})`:d>1?` (n = ${n}, d = ${d} ${odd?"both odd":"not both odd"})`:"")],["Petal length","|A| = "+fmt(p.A)],["Draw once for","0 ≤ θ ≤ "+(Math.round(rg[1]/PI)===1?"π":Math.round(rg[1]/PI)+"π")]];
    if(d===1&&n>1){ const k=n, dirs=new Set(); for(let m=0;m<4*k;m++){ const t=(p.fn==="cos"?m*PI:PI/2+m*PI)/k; dirs.add(angStr(trig(p.fn,k*t)>0?t:t+PI)); }
      out.push(["Petal tips at θ =",[...dirs].sort((a,b)=>parseAng(a)-parseAng(b)).join(", ")]);
      out.push(["Through the pole at θ =",(p.fn==="cos"?"π/"+(2*k)+" + mπ/"+k:"mπ/"+k).replace("π/2 + ","π/2 + ").replace(/\/1\b/g,"")+" (m = 0, 1, 2, …)"]); }
    return out; },
  gallery:[["★ r = 3 sin(7θ) · Handout 1 #1",{A:3,n:7,d:1,fn:"sin"}],["★ r = 5 cos(4θ) · Handout 1 #2",{A:5,n:4,d:1,fn:"cos"}],["★ r = a cos 3θ · organizer",{A:4,n:3,d:1,fn:"cos"}],["★ r = a sin 2θ · organizer",{A:4,n:2,d:1,fn:"sin"}],["★ r = a sin 5θ · organizer",{A:4,n:5,d:1,fn:"sin"}],["★ r = a cos 4θ · organizer",{A:4,n:4,d:1,fn:"cos"}],["★ r = 4 cos θ · one-petal rose",{A:4,n:1,d:1,fn:"cos"}],
   ["r = 4 cos 2θ",{A:4,n:2,d:1,fn:"cos"}],["r = 4 sin 3θ",{A:4,n:3,d:1,fn:"sin"}],["r = 4 sin 4θ",{A:4,n:4,d:1,fn:"sin"}],["r = 4 cos 5θ",{A:4,n:5,d:1,fn:"cos"}],["r = 4 cos 6θ",{A:4,n:6,d:1,fn:"cos"}],["r = 4 sin 6θ",{A:4,n:6,d:1,fn:"sin"}],["r = 4 cos 7θ",{A:4,n:7,d:1,fn:"cos"}],["r = 4 sin 8θ",{A:4,n:8,d:1,fn:"sin"}],
   ["k = 1/2",{A:4,n:1,d:2,fn:"cos"}],["k = 1/3",{A:4,n:1,d:3,fn:"cos"}],["k = 2/3",{A:4,n:2,d:3,fn:"cos"}],["k = 3/2",{A:4,n:3,d:2,fn:"sin"}],["k = 3/4",{A:4,n:3,d:4,fn:"cos"}],["k = 4/3",{A:4,n:4,d:3,fn:"cos"}],["k = 5/2",{A:4,n:5,d:2,fn:"cos"}],["k = 5/3",{A:4,n:5,d:3,fn:"sin"}],["k = 7/4",{A:4,n:7,d:4,fn:"cos"}]],
  gen:["roseFeat","roseId"]},
 lim:{title:"Limaçons",aka:"including the cardioid",forms:"r = a ± b cos θ &nbsp;or&nbsp; r = a ± b sin θ",
  intro:`Limaçons (French for “snail”) have one loop around the pole. The ratio a/b decides the shape; the trig function decides the direction.`,
  rules:["<b>a/b &lt; 1</b>: inner loop · <b>a/b = 1</b>: cardioid · <b>1 &lt; a/b &lt; 2</b>: dimpled · <b>a/b ≥ 2</b>: convex.","cos: symmetric about the x-axis (opens left/right). sin: about the y-axis (opens up/down).","Largest |r| = a + b; along the axis of symmetry the other side is |a − b|.","Change θ to nθ (Handout 1 #5): the shape repeats n times around the pole."],
  params:[{k:"a",lab:"a",min:.5,max:6,step:.5,v:2},{k:"b",lab:"b",min:.5,max:6,step:.5,v:4},{k:"s",opts:["+","−"],v:"−"},{k:"fn",opts:["cos","sin"],v:"sin"},{k:"m",lab:"n in nθ (1 = limaçon)",min:1,max:5,step:1,v:1}],
  f:p=>{ const s=p.s==="−"?-1:1; return t=>p.a+s*p.b*trig(p.fn,p.m*t); }, range:()=>[0,2*PI], R:p=>p.a+p.b,
  eq:p=>`r = ${fmt(p.a)} ${p.s} ${p.b===1?"":fmt(p.b)+" "}${p.fn}${p.m===1?" θ":`(${p.m}θ)`}`,
  info:p=>{ const r=p.a/p.b, s=p.s==="−"?-1:1; const out=[];
    if(p.m===1){ out.push(["a/b",fmt(r)],["Type",r<1?"limaçon with an inner loop":r===1?"cardioid":r<2?"dimpled limaçon":"convex limaçon"]); }
    else out.push(["Type",`not a limaçon: the shape repeats ${p.m} times (${p.m} large lobes${p.a<p.b?" with small inner loops":""})`]);
    out.push(["Largest |r|",fmt(p.a+p.b)],["Smallest r",fmt(p.a-p.b)]);
    if(p.a<=p.b&&p.m===1){ const c=-s*p.a/p.b; let t1,t2; if(p.fn==="cos"){ t1=Math.acos(c); t2=2*PI-t1; } else { t1=Math.asin(c); t2=PI-t1; }
      out.push(["Through the pole at θ =",[...new Set([angStr(t1),angStr(t2)])].join(", ")]); if(p.a<p.b) out.push(["Inner loop reaches",fmt(p.b-p.a)+" from the pole"]); }
    else if(p.a>p.b) out.push(["Through the pole?","never (a > b, so r > 0)"]);
    return out; },
  gallery:[["★ r = 3 − 2 cos θ · Handout 1 #3",{a:3,b:2,s:"−",fn:"cos",m:1}],["★ r = 3 + 3 sin θ · Handout 1 #4",{a:3,b:3,s:"+",fn:"sin",m:1}],["★ r = 2 − 4 sin θ · Handout 1 #5",{a:2,b:4,s:"−",fn:"sin",m:1}],["★ r = 2 − 4 sin 2θ · #5 with 2θ",{a:2,b:4,s:"−",fn:"sin",m:2}],["★ r = 2 − 4 sin 3θ · #5 with 3θ",{a:2,b:4,s:"−",fn:"sin",m:3}],["★ r = 5 + cos θ · Handout 1 #6",{a:5,b:1,s:"+",fn:"cos",m:1}],["★ r = 2 + 2 cos θ · Handout 3",{a:2,b:2,s:"+",fn:"cos",m:1}],
   ["★ inner loop · organizer",{a:2,b:3,s:"+",fn:"cos",m:1}],["★ cardioid · organizer",{a:2.5,b:2.5,s:"−",fn:"sin",m:1}],["★ convex · organizer",{a:4,b:1,s:"+",fn:"sin",m:1}],
   ["r = 1 + 2 cos θ",{a:1,b:2,s:"+",fn:"cos",m:1}],["r = 1 − 2 sin θ",{a:1,b:2,s:"−",fn:"sin",m:1}],["r = 2 − 2 cos θ",{a:2,b:2,s:"−",fn:"cos",m:1}],["r = 4 − 3 cos θ",{a:4,b:3,s:"−",fn:"cos",m:1}],["r = 3 + 2 sin θ",{a:3,b:2,s:"+",fn:"sin",m:1}],["r = 6 − 2 sin θ",{a:6,b:2,s:"−",fn:"sin",m:1}],["r = 1 + 3 sin θ",{a:1,b:3,s:"+",fn:"sin",m:1}],["r = 3 + 2 cos 2θ",{a:3,b:2,s:"+",fn:"cos",m:2}]],
  gen:["limClass","limId","table","aroc"]},
 circ:{title:"Circles",aka:"the one-petal rose",forms:"r = a &nbsp;or&nbsp; r = a cos θ &nbsp;or&nbsp; r = a sin θ",
  intro:`Three kinds of polar circles. r = a is centered at the pole; adding cos θ or sin θ moves the circle so it passes through the pole.`,
  rules:["r = a: center at the pole, radius |a|, the same r for every θ.","r = a cos θ: diameter |a| on the x-axis, center (a/2, 0). a &lt; 0 puts it on the left.","r = a sin θ: diameter |a| on the y-axis, center (0, a/2). a &lt; 0 puts it below.","r = a cos θ and r = a sin θ are drawn once for 0 ≤ θ ≤ π; they are roses with k = 1."],
  params:[{k:"mode",opts:["r = a","a cos θ","a sin θ"],v:"a cos θ"},{k:"a",lab:"a",min:-6,max:6,step:.5,v:4}],
  f:p=>t=>p.a*(p.mode==="a cos θ"?Math.cos(t):p.mode==="a sin θ"?Math.sin(t):1), range:p=>[0,p.mode==="r = a"?2*PI:PI], R:p=>Math.abs(p.a)||1,
  eq:p=>p.mode==="r = a"?`r = ${fmt(p.a)}`:`r = ${co(p.a)}${p.mode.slice(2)}`,
  info:p=>{ const h=fmt(p.a/2), ra=fmt(Math.abs(p.mode==="r = a"?p.a:p.a/2));
    if(p.mode==="r = a") return [["Center","the pole (0, 0)"],["Radius",ra],["Rectangular",`x² + y² = ${fmt(p.a*p.a)}`]];
    const v=p.mode==="a cos θ"?"x":"y"; return [["Center",v==="x"?`(${h}, 0)`:`(0, ${h})`],["Radius",ra],["Rectangular",`x² + y² = ${co(p.a)}${v}`],["Through the pole at θ =",v==="x"?"π/2":"0"]]; },
  gallery:[["★ r = 3 · Handout 1 #7",{mode:"r = a",a:3}],["★ r = 4 cos θ · Handout 1 #8",{mode:"a cos θ",a:4}],["★ r = 2 sin θ · Handout 1 #9",{mode:"a sin θ",a:2}],["★ r = a cos θ, a > 0 · organizer",{mode:"a cos θ",a:5}],["★ r = a cos θ, a < 0 · organizer",{mode:"a cos θ",a:-5}],["★ r = a sin θ, a > 0 · organizer",{mode:"a sin θ",a:5}],["★ r = a sin θ, a < 0 · organizer",{mode:"a sin θ",a:-5}],["r = 5",{mode:"r = a",a:5}],["r = 6 sin θ",{mode:"a sin θ",a:6}],["r = −3 cos θ",{mode:"a cos θ",a:-3}]],
  gen:["circle","p2r"]},
 lem:{title:"Lemniscates",aka:"figure-eight curves",forms:"r² = a² cos(2θ) &nbsp;or&nbsp; r² = a² sin(2θ)",
  intro:`A lemniscate is a figure eight through the pole. Because r² cannot be negative, the graph only exists where the right side is ≥ 0.`,
  rules:["Each loop has length |a|. For r² = 9 cos 2θ, a = 3, not 9.","cos: loops on the x-axis; exists for −π/4 ≤ θ ≤ π/4 and 3π/4 ≤ θ ≤ 5π/4.","sin: loops in Quadrants I and III; exists for 0 ≤ θ ≤ π/2 and π ≤ θ ≤ 3π/2.","Calculator: r₁ = a√(cos 2θ), r₂ = −a√(cos 2θ)."],
  params:[{k:"a",lab:"a · loop length",min:.5,max:6,step:.5,v:3},{k:"fn",opts:["cos","sin"],v:"cos"}],
  f:p=>P.F.lem(p.a,p.fn,1).f, range:()=>[0,2*PI], R:p=>p.a, eq:p=>`r² = ${fmt(p.a*p.a)} ${p.fn}(2θ)`,
  info:p=>[["a",`${fmt(p.a)} (a² = ${fmt(p.a*p.a)})`],["Loop length",fmt(p.a)],["Exists for",p.fn==="cos"?"[0, π/4], [3π/4, 5π/4], [7π/4, 2π]":"[0, π/2], [π, 3π/2]"],["Loop tips at θ =",p.fn==="cos"?"0, π":"π/4, 5π/4"]],
  gallery:[["★ r² = 9 cos 2θ · Handout 1 #10",{a:3,fn:"cos"}],["★ r² = 9 sin 2θ · Handout 1 #11",{a:3,fn:"sin"}],["★ r² = a² cos 2θ · organizer",{a:4.5,fn:"cos"}],["★ r² = a² sin 2θ · organizer",{a:4.5,fn:"sin"}],["r² = 4 cos 2θ",{a:2,fn:"cos"}],["r² = 25 sin 2θ",{a:5,fn:"sin"}]],
  gen:["lem"]},
 sp:{title:"Spirals",aka:"Archimedes and hyperbolic",forms:"r = aθ (+ b) &nbsp;or&nbsp; r = a/θ",
  intro:`Spirals never close. r = aθ moves out at a steady rate; r = a/θ winds in toward the pole.`,
  rules:["r = aθ: coils are 2π|a| apart; crosses the positive x-axis at θ = 2π, 4π, …","r = a/θ: as θ → ∞, r → 0; as θ → 0⁺ it approaches the line y = a.","θ &lt; 0 reflects r = aθ across the y-axis (organizer).","Over all real θ, r = aθ is symmetric about the y-axis."],
  params:[{k:"form",opts:["aθ","aθ + b","a/θ"],v:"aθ"},{k:"a",lab:"a",min:-3,max:3,step:.25,v:.5},{k:"b",lab:"b (for aθ + b)",min:-4,max:4,step:.5,v:1},{k:"dir",opts:["θ > 0","θ < 0","both"],v:"θ > 0"},{k:"turns",lab:"turns",min:1,max:5,step:1,v:2}],
  f:p=>{ const a=p.a||.25; return p.form==="a/θ"?t=>a/t:p.form==="aθ + b"?t=>a*t+p.b:t=>a*t; },
  range:p=>{ const T=2*PI*p.turns, e=p.form==="a/θ"?.04:0; return p.dir==="θ > 0"?[e,T]:p.dir==="θ < 0"?[-T,-e]:[-T,T]; },
  R:p=>{ const a=Math.abs(p.a||.25); return p.form==="a/θ"?3*a:p.form==="aθ + b"?a*2*PI*p.turns+Math.abs(p.b):a*2*PI*p.turns; },
  eq:p=>{ const a=p.a||.25; return p.form==="a/θ"?`r = ${fmt(a)}/θ`:p.form==="aθ + b"?`r = ${co(a)}θ ${p.b<0?M:"+"} ${fmt(Math.abs(p.b))}`:`r = ${co(a)}θ`; },
  info:p=>{ const a=p.a||.25; if(p.form==="a/θ") return [["As θ → 0⁺","approaches y = "+fmt(a)],["As θ → ∞","r → 0 (winds into the pole)"]];
    const b=p.form==="aθ + b"?p.b:0; return [["Coil spacing","2π|a| ≈ "+d2(2*PI*Math.abs(a))],["Crosses positive x-axis (θ > 0)",[1,2,3].map(m=>"x = "+d2(2*PI*m*a+b)).join(", ")+(a<0?" (negative r: those land on the negative x-axis)":"")],["At θ = 0","r = "+fmt(b)]]; },
  gallery:[["★ r = 0.5θ · Handout 1 #12",{form:"aθ",a:.5,b:0,dir:"θ > 0",turns:2}],["★ r = θ · try a = 1",{form:"aθ",a:1,b:0,dir:"θ > 0",turns:2}],["★ r = 2θ · try a = 2",{form:"aθ",a:2,b:0,dir:"θ > 0",turns:2}],["★ r = 1/θ · other form",{form:"a/θ",a:1,b:0,dir:"θ > 0",turns:4}],["★ r = 2/θ",{form:"a/θ",a:2,b:0,dir:"θ > 0",turns:4}],["★ θ > 0 · organizer",{form:"aθ",a:.4,b:0,dir:"θ > 0",turns:2}],["★ θ < 0 · organizer",{form:"aθ",a:.4,b:0,dir:"θ < 0",turns:2}],["r = 0.5θ + 2",{form:"aθ + b",a:.5,b:2,dir:"θ > 0",turns:2}],["r = 0.3θ, all θ",{form:"aθ",a:.3,b:0,dir:"both",turns:2}]],
  gen:["spiral"]},
 more:{title:"More Polar Curves",aka:"lines, conics and other spirals",forms:"θ = c · r = a sec θ · r = a csc θ · r = ed/(1 ± e cos θ) · r = ae<sup>bθ</sup> · r² = a²θ · r² = a²/θ",
  intro:`The other classic polar graphs. Pick a type, then move the sliders (or press ▶ to let a slider move on its own).`,
  rules:["<b>θ = c</b>: a line through the pole at angle c (r can be any number).","<b>r = a sec θ</b> is the vertical line x = a; <b>r = a csc θ</b> is the horizontal line y = a (multiply both sides by cos θ or sin θ).","<b>Conics</b> r = ed/(1 ± e cos θ) or (1 ± e sin θ): the pole is a focus. e &lt; 1 ellipse, e = 1 parabola, e &gt; 1 hyperbola.","<b>Logarithmic spiral</b> r = ae<sup>bθ</sup>: each full turn multiplies r by e<sup>2πb</sup>; b = 0 gives a circle.","<b>Fermat’s spiral</b> r² = a²θ has two arms (r = ±a√θ); the <b>lituus</b> r² = a²/θ winds into the pole."],
  params:[{k:"mode",opts:["θ = c","a sec θ","a csc θ","conic","log spiral","Fermat","lituus"],v:"conic"},
   {k:"a",lab:"a (d for conics)",min:-6,max:6,step:.5,v:2,modes:["a sec θ","a csc θ","conic","log spiral","Fermat","lituus"]},
   {k:"c",lab:"c = (this) · π/12",min:0,max:11,step:1,v:2,modes:["θ = c"]},
   {k:"e",lab:"e · eccentricity",min:.05,max:2,step:.05,v:.6,modes:["conic"]},
   {k:"s",opts:["+","−"],v:"+",modes:["conic"]},{k:"fn",opts:["cos","sin"],v:"cos",modes:["conic"]},
   {k:"b",lab:"b · growth",min:-.5,max:.5,step:.02,v:.14,modes:["log spiral"]}],
  pt:p=>{ const a=p.a||.5;
   switch(p.mode){
    case "θ = c": { const c=p.c*PI/12; return s=>[s,c]; }
    case "a sec θ": return s=>[a/Math.cos(s),s];
    case "a csc θ": return s=>[a/Math.sin(s),s];
    case "conic": { const sg=p.s==="−"?-1:1; return s=>{ const den=1+sg*p.e*trig(p.fn,s); return [Math.abs(den)<1e-4?NaN:p.e*a/den,s]; }; }
    case "log spiral": return s=>[Math.abs(a)*Math.exp(p.b*s),s];
    case "Fermat": return s=>[Math.sign(s)*Math.abs(a)*Math.sqrt(Math.abs(s)),Math.abs(s)];
    default: return s=>[Math.abs(a)/Math.sqrt(s),s]; } },
  f:p=>{ const g=FAM.more.pt(p); return s=>g(s)[0]; },
  range:p=>{ const a=Math.abs(p.a||.5); switch(p.mode){ case "θ = c": return [-5,5]; case "a sec θ": return [-1.45,1.45]; case "a csc θ": return [.12,PI-.12]; case "conic": return [0,2*PI];
    case "log spiral": { if(Math.abs(p.b)<1e-9) return [0,2*PI]; const top=Math.log(6/a)/p.b; return p.b>0?[top-6*PI,top]:[top,top+6*PI]; } case "Fermat": return [-4*PI,4*PI]; default: return [.03,8*PI]; } },
  R:p=>{ const a=Math.abs(p.a||.5); switch(p.mode){ case "θ = c": return 5; case "a sec θ": case "a csc θ": return Math.max(3,2*a); case "conic": return p.e<.97?Math.min(12,p.e*a/(1-p.e)):Math.min(12,Math.max(3,3*p.e*a)); case "log spiral": return Math.abs(p.b)<1e-9?a:6; case "Fermat": return a*Math.sqrt(4*PI); default: return Math.min(8,a*2.5); } },
  eq:p=>{ const a=p.a||.5; switch(p.mode){ case "θ = c": return `θ = ${angRaw(p.c*PI/12)}`; case "a sec θ": return `r = ${co(a)}sec θ`; case "a csc θ": return `r = ${co(a)}csc θ`;
    case "conic": return `r = ${fmt(p.e*a)} / (1 ${p.s} ${co(p.e)}${p.fn} θ)`; case "log spiral": return `r = ${fmt(Math.abs(a))}e<sup>${fmt(p.b)}θ</sup>`; case "Fermat": return `r² = ${fmt(a*a)}θ`; default: return `r² = ${fmt(a*a)}/θ`; } },
  info:p=>{ const a=p.a||.5; switch(p.mode){
    case "θ = c": { const c=p.c*PI/12; return [["Graph","line through the pole"],["Rectangular",p.c===0?"y = 0":p.c===6?"x = 0":`y = tan(${angRaw(c)})·x ≈ ${fmt(+Math.tan(c).toFixed(3))}x`]]; }
    case "a sec θ": return [["Graph",`vertical line x = ${fmt(a)}`],["Why","r = a/cos θ ⇒ r cos θ = a ⇒ x = a"]];
    case "a csc θ": return [["Graph",`horizontal line y = ${fmt(a)}`],["Why","r = a/sin θ ⇒ r sin θ = a ⇒ y = a"]];
    case "conic": { const ty=p.e<.999?"ellipse":p.e<1.001?"parabola":"hyperbola", sg=p.s==="−"?-1:1, ax=p.fn==="cos"?"x":"y", dd=sg*a;
      const A1=p.fn==="cos"?["0","π"]:["π/2","3π/2"], r1=p.e*a/(1+sg*p.e), r2=Math.abs(1-sg*p.e)<1e-9?null:p.e*a/(1-sg*p.e);
      return [["Type",ty+` (e = ${fmt(p.e)})`],["Focus","the pole"],["Directrix",`${ax} = ${fmt(dd)}`],[`r at θ = ${A1[0]}`,fmt(+r1.toFixed(3))],[`r at θ = ${A1[1]}`,r2===null?"undefined (the parabola opens this way)":fmt(+r2.toFixed(3))]]; }
    case "log spiral": return [["Growth",Math.abs(p.b)<1e-9?"b = 0: a circle":p.b>0?"r grows as θ increases":"r shrinks as θ increases"],["One full turn multiplies r by",`e<sup>2πb</sup> ≈ ${fmt(+Math.exp(2*PI*p.b).toFixed(3))}`]];
    case "Fermat": return [["Arms","r = a√θ and r = −a√θ"],["Distance after θ","|a|√θ (grows slower than r = aθ)"]];
    default: return [["As θ → ∞","r → 0 (winds into the pole)"],["As θ → 0⁺","r → ∞, approaching the polar axis"]]; } },
  gallery:[["θ = π/4",{mode:"θ = c",a:2,c:3,e:.6,s:"+",fn:"cos",b:.14}],["r = 3 sec θ (x = 3)",{mode:"a sec θ",a:3,c:2,e:.6,s:"+",fn:"cos",b:.14}],["r = −2 csc θ (y = −2)",{mode:"a csc θ",a:-2,c:2,e:.6,s:"+",fn:"cos",b:.14}],["ellipse, e = 0.5",{mode:"conic",a:4,c:2,e:.5,s:"+",fn:"cos",b:.14}],["parabola, e = 1",{mode:"conic",a:2,c:2,e:1,s:"+",fn:"cos",b:.14}],["hyperbola, e = 1.5",{mode:"conic",a:2,c:2,e:1.5,s:"+",fn:"cos",b:.14}],["ellipse, sin, e = 0.6",{mode:"conic",a:3,c:2,e:.6,s:"−",fn:"sin",b:.14}],["log spiral, b = 0.14",{mode:"log spiral",a:.5,c:2,e:.6,s:"+",fn:"cos",b:.14}],["log spiral, b = −0.2",{mode:"log spiral",a:5,c:2,e:.6,s:"+",fn:"cos",b:-.2}],["Fermat’s spiral",{mode:"Fermat",a:1.5,c:2,e:.6,s:"+",fn:"cos",b:.14}],["lituus",{mode:"lituus",a:2,c:2,e:.6,s:"+",fn:"cos",b:.14}]],
  gen:["p2r"]}
};
function parseAng(s){ if(s==="0") return 0; const m=s.match(/^(\d*)π(?:\/(\d+))?$/); return m?(+(m[1]||1))/(+(m[2]||1)):9; }


/* ---------- drawing (curves as s ↦ [r, θ]) ---------- */
const gOf=(fam,p)=>fam.pt?fam.pt(p):(f=>s=>[f(s),s])(fam.f(p));
function pathG(g,s0,s1,X,Y,n){
  n=n||Math.min(8000,Math.max(1200,Math.round(400*Math.abs(s1-s0)/PI))); let d="",pen=false,px=0,py=0;
  for(let i=0;i<=n;i++){ const [r,t]=g(s0+(s1-s0)*i/n); if(!isFinite(r)){pen=false;continue;}
    const x=X(r*Math.cos(t)),y=Y(r*Math.sin(t)); if(Math.abs(x)>4000||Math.abs(y)>4000){pen=false;continue;}
    if(pen&&Math.hypot(x-px,y-py)>300) pen=false;
    d+=(pen?"L":"M")+x.toFixed(1)+" "+y.toFixed(1); pen=true; px=x; py=y; }
  return d;
}
function gridSVG(Rv,S,curves){
  const R0=Math.max(1,Math.ceil(Rv-1e-9)), step=R0>10?2:1, c=S/2, pad=S>300?30:8, sc=(c-pad)/R0, X=x=>c+x*sc, Y=y=>c-y*sc; let g="";
  for(let k=step;k<=R0;k+=step) g+=`<circle cx="${c}" cy="${c}" r="${k*sc}" fill="none" stroke="#aaa" stroke-width="${k===R0?1.2:.6}"/>`;
  for(let a=0;a<360;a+=15){ const t=a*PI/180; g+=`<path d="M${c} ${c}L${X(R0*Math.cos(t))} ${Y(R0*Math.sin(t))}" stroke="#ccc" stroke-width="${a%30?.4:.7}"/>`; }
  g+=`<path d="M${X(-R0*1.06)} ${c}H${X(R0*1.06)}M${c} ${Y(-R0*1.06)}V${Y(R0*1.06)}" stroke="#111" stroke-width="1.1"/>`;
  if(S>300){ ["0","π/6","π/3","π/2","2π/3","5π/6","π","7π/6","4π/3","3π/2","5π/3","11π/6"].forEach((s,i)=>{ const t=i*PI/6; g+=`<text x="${X(R0*1.12*Math.cos(t))}" y="${Y(R0*1.12*Math.sin(t))+4}" font-size="12" text-anchor="middle" fill="#333">${s}</text>`; });
    for(let k=step;k<=R0;k+=step) g+=`<text x="${X(k)+2}" y="${c+12}" font-size="10" fill="#666">${k}</text>`; }
  const id="g"+Math.random().toString(36).slice(2,7);
  return {X,Y,sc,svg:`<svg viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><circle cx="${c}" cy="${c}" r="${R0*sc+2}"/></clipPath></defs>${g}<g clip-path="url(#${id})">${curves(X,Y)}</g></svg>`};
}
const thumb=(fam,p)=>{ const g=gOf(fam,p),[t0,t1]=fam.range(p); return gridSVG(fam.R(p),170,(X,Y)=>`<path d="${pathG(g,t0,t1,X,Y)}" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"/>`).svg; };
const NR='<div class="namerow">Name <span></span> Date <span class="s"></span> Period <span class="s"></span></div>';
const sliderHTML=(k,lab,min,max,step,v,id)=>`<div class="ctl"${id?"":` data-wrap="${k}"`}><span class="cl">${lab}</span><button class="play" data-play="${id||"par_"+k}" title="Move this slider by itself">▶</button><input type="range" ${id?`id="${id}"`:`id="par_${k}" data-par="${k}"`} min="${min}" max="${max}" step="${step}" value="${v}"><b id="v_${id||k}">${fmt(+v)}</b></div>`;

/* ---------- play: move any slider by itself ---------- */
const plays=new Map();
function togglePlay(btn){ const id=btn.dataset.play, inp=document.getElementById(id); if(!inp) return;
  document.querySelectorAll(`[data-play="${id}"]`).forEach(b=>{ if(b.dataset.lab===undefined) b.dataset.lab=b.textContent; });
  if(plays.has(id)){ clearInterval(plays.get(id)); plays.delete(id); document.querySelectorAll(`[data-play="${id}"]`).forEach(b=>{ b.textContent=b.dataset.lab||"▶"; b.classList.remove("on"); }); return; }
  const mn=+inp.min,mx=+inp.max,stp=+inp.step||1, n=(mx-mn)/stp, inc=n>200?Math.ceil(n/150)*stp:stp, ms=n<30?400:n>200?40:90; let dir=1;
  btn.textContent=btn.classList.contains("play")?"■":"■ Stop"; btn.classList.add("on");
  plays.set(id,setInterval(()=>{ const el=document.getElementById(id); if(!el){ clearInterval(plays.get(id)); plays.delete(id); return; }
    let v=+el.value+dir*inc; if(v>mx){ v=mx; dir=-1; } if(v<mn){ v=mn; dir=1; } el.value=v; el.dispatchEvent(new Event("input",{bubbles:true})); },ms)); }
function stopPlays(){ plays.forEach(t=>clearInterval(t)); plays.clear(); }

/* ---------- curve family page ---------- */
let st=null;
function render(main,key,sd){
  if(st&&st.anim) cancelAnimationFrame(st.anim); stopPlays();
  if(key==="pt") return renderPoint(main,sd);
  const fam=FAM[key]; const p={}; fam.params.forEach(q=>p[q.k]=q.v);
  if(sd) sd.split(",").forEach(kv=>{ const [k,v]=kv.split("="); if(k in p) p[k]=typeof p[k]==="number"?+v:decodeURIComponent(v); });
  st={key,fam,p,pins:[],anim:null,theta:null};
  const ctl=fam.params.map(q=>{ const md=q.modes?` data-modes="${q.modes.join("|")}"`:"";
    return q.opts?`<div class="ctl"${md}><span class="cl">${q.k==="fn"?"function":q.k==="s"?"sign":q.k==="mode"?"type":q.k}</span>${q.opts.map(o=>`<button class="pill sm${p[q.k]===o?" dark":""}" data-opt="${q.k}" data-v="${o}">${o}</button>`).join("")}</div>`
      :sliderHTML(q.k,q.lab,q.min,q.max,q.step,p[q.k]).replace('<div class="ctl"',`<div class="ctl"${md}`); }).join("");
  main.innerHTML=`<div class="card fam"><h2>${fam.title} <span class="aka">${fam.aka}</span></h2><p class="forms">${fam.forms}</p><p>${fam.intro}</p><ul>${fam.rules.map(r=>`<li>${r}</li>`).join("")}</ul></div>
  <div class="bar noprint"><b>Explorer</b><span><button class="pill teal" id="exTrace">▶ Trace</button><button class="pill" id="exPin">Pin to compare</button><button class="pill" id="exClear">Clear pins</button><button class="pill" id="exTab">Table of values</button><button class="pill dark" id="exPrS">Print graph worksheet</button><button class="pill teal" id="exPrK">Print its key</button></span></div>
  <div class="ex noprint"><div><div id="exRect"></div><div id="exG"></div>${sliderHTML("th","θ (move the point)",0,1000,1,0,"exTh")}<p class="sub" id="exMove"></p></div>
   <div><div class="eqbig" id="exEq"></div>${ctl}<p class="sub">▶ next to a slider moves it by itself; press ■ to stop. Watch how the graph changes.</p><table class="info" id="exInfo"></table><p class="sub" id="exPins"></p></div></div>
  <div id="exTable" class="noprint" style="display:none"></div>
  <div class="bar noprint"><b>Gallery · ${fam.gallery.length} graphs <span class="sub">${fam.gallery.some(g=>g[0][0]==="★")?"★ = from your handouts · ":""}click a graph to explore it</span></b><span><button class="pill" id="sk">Hide equations</button><button class="pill dark" data-k="0">Print student copy</button><button class="pill teal" data-k="1">Print answer key</button></span></div>
  <div class="sheet key" id="sh">${NR}<h2>${fam.title}: Gallery</h2><p class="sub" style="text-align:center;margin:0 0 8px">Write an equation for each graph. Each ring is 1 unit; rays every π/12.</p>
   <div class="gal">${fam.gallery.map(([lab,q],i)=>`<div class="gc" data-g="${i}"><div class="gl"><b>${i+1}.</b> <span class="a">${lab}</span></div>${thumb(fam,q)}<div class="fl"><span class="bl" style="min-width:9em"><span class="a">${fam.eq(q)}</span></span></div></div>`).join("")}</div></div>
  <div class="card noprint qc"><h3>Quick check</h3><div id="qcQ"></div><div id="qcA" style="display:none"></div><button class="pill teal" id="qcR">Reveal answer</button><button class="pill" id="qcN">Next question</button>
   <a class="pill dark" target="_blank" href="../../../ap-precalculus/polar/#generate/${Math.floor(Math.random()*900000)+100000}/10/${fam.gen.join(",")}">Print a practice set →</a></div>
  <div class="sheet exsheet" id="exSheet"></div>`;
  vis(); draw(); qc();
}
function vis(){ document.querySelectorAll("[data-modes]").forEach(d=>d.style.display=d.dataset.modes.split("|").includes(st.p.mode)?"":"none"); }
function enc(){ return Object.entries(st.p).map(([k,v])=>k+"="+encodeURIComponent(v)).join(","); }
function draw(){
  const {fam,p}=st, g=gOf(fam,p), [t0,t1]=fam.range(p), pins=st.pins;
  const Rv=Math.max(fam.R(p),...pins.map(q=>fam.R(q)));
  const G=gridSVG(Rv,460,(X,Y)=>pins.map(q=>{ const [a,b]=fam.range(q); return `<path d="${pathG(gOf(fam,q),a,b,X,Y)}" fill="none" stroke="#999" stroke-width="1.6" stroke-dasharray="5 4"/>`; }).join("")+
    `<path d="${pathG(g,t0,t1,X,Y)}" fill="none" stroke="#1f8a3a" stroke-width="3" stroke-linejoin="round"/><path id="exTr" d="" fill="none" stroke="#c23a52" stroke-width="3.4" stroke-linejoin="round"/><path id="exRay" d="" stroke="#1d4e89" stroke-width="1.4"/><circle id="exDot" r="0" fill="#c23a52"/>`);
  st.X=G.X; st.Y=G.Y; $("#exG").innerHTML=G.svg; $("#exEq").innerHTML=fam.eq(p);
  rectGraph();
  $("#exInfo").innerHTML=fam.info(p).concat([["Symmetry",symmetry(g,t0,t1)]]).map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join("");
  $("#exPins").innerHTML=pins.length?"Pinned (gray, dashed): "+pins.map(q=>fam.eq(q)).join(" · "):"";
  history.replaceState(null,"",`#${st.key}/${enc()}`);
  if($("#exTable").style.display!=="none") table();
  setTheta(st.theta);
}
function setTheta(fr){
  if(!document.getElementById("exG")){ if(st&&st.anim){ cancelAnimationFrame(st.anim); st.anim=null; } return; }
  const {fam,p}=st, g=gOf(fam,p), [t0,t1]=fam.range(p);
  rectTheta(null,fr==null?null:st.fam.range(st.p)[0]+(st.fam.range(st.p)[1]-st.fam.range(st.p)[0])*fr);
  if(fr==null){ $("#v_exTh").textContent="—"; $("#exMove").textContent="Drag θ (or press ▶ next to it, or Trace) to move the point along the curve."; return; }
  const s=t0+(t1-t0)*fr, [r,t]=g(s), X=st.X, Y=st.Y; st.theta=fr; $("#exTh").value=Math.round(fr*1000);
  $("#exTr").setAttribute("d",pathG(g,t0,s,X,Y,Math.max(60,Math.round(1200*fr*Math.abs(t1-t0)/(2*PI)))));
  if(isFinite(r)&&Math.abs(r)<60){ const x=X(r*Math.cos(t)),y=Y(r*Math.sin(t)); $("#exDot").setAttribute("cx",x); $("#exDot").setAttribute("cy",y); $("#exDot").setAttribute("r",6); $("#exRay").setAttribute("d",`M${X(0)} ${Y(0)}L${x} ${y}`); }
  else { $("#exDot").setAttribute("r",0); $("#exRay").setAttribute("d",""); }
  const ar=angRaw(t); $("#v_exTh").textContent=`θ ${ar?"= "+ar+(ar==="0"?"":" ≈ "+t.toFixed(2).replace("-",M)):"≈ "+t.toFixed(2).replace("-",M)} · r ${isFinite(r)?"= "+fmt(+r.toFixed(3)):"undefined"}`;
  if(fam.pt&&p.mode==="θ = c"){ $("#exMove").innerHTML=`On the line θ = ${angRaw(t)}, r can be any number: here r = ${fmt(+r.toFixed(2))}.`; return; }
  const [r1]=g(s+1e-4),[r0]=g(s-1e-4), dr=(r1-r0)/(2e-4)*(t1>t0?1:1);
  $("#exMove").innerHTML=!isFinite(r)?"No point here: r is undefined (for r², the right side is negative).":Math.abs(r)<1e-6?"<b>At the pole</b> (r = 0).":`r is ${r>0?"positive":"negative"} and ${Math.abs(dr)<1e-6?"at a turning point":dr>0?"increasing":"decreasing"}${Math.abs(dr)<1e-6?"":`, so the point is moving <b>${(dr>0)===(r>0)?"away from":"toward"}</b> the pole`}. dr/dθ ≈ ${fmt(+dr.toFixed(2))}.${r<0?" Negative r: the point is on the opposite ray.":""}`;
}
function trace(){
  if(st.anim){ cancelAnimationFrame(st.anim); st.anim=null; $("#exTrace").textContent="▶ Trace"; return; }
  const [t0,t1]=st.fam.range(st.p), dur=Math.min(14000,Math.max(3000,3500*Math.abs(t1-t0)/(2*PI))); let start=null; $("#exTrace").textContent="■ Stop";
  const step=ts=>{ if(!document.getElementById("exG")){ st.anim=null; return; } if(start===null) start=ts; const fr=Math.min(1,(ts-start)/dur); setTheta(fr); if(fr<1) st.anim=requestAnimationFrame(step); else { st.anim=null; $("#exTrace").textContent="▶ Trace"; } };
  st.anim=requestAnimationFrame(step);
}
function rows(){ const {fam,p}=st, g=gOf(fam,p), [t0,t1]=fam.range(p), out=[];
  if(fam.pt&&p.mode==="θ = c") return out;
  const a0=Math.ceil(t0/(PI/12)-1e-9), end=Math.min(t1,a0*PI/12+2*PI);
  for(let k=a0;;k++){ const s=k*PI/12; if(s>end+1e-9) break; const [r,t]=g(s); out.push([angRaw(t)||t.toFixed(2),isFinite(r)&&Math.abs(r)<1e6?(Math.abs(r)<1e-9?"0":Math.abs(r-Math.round(r))<1e-9?num(Math.round(r)):"≈ "+d2(r)):"undefined"]); } return out; }
function tbl(R,key){ const half=Math.ceil(R.length/2); let h=`<table class="tv"><tr><th>θ</th><th>r</th><th>θ</th><th>r</th></tr>`;
  for(let i=0;i<half;i++){ const b=R[i+half]; h+=`<tr><td>${R[i][0]}</td><td class="r">${key?`<span class="a">${R[i][1]}</span>`:R[i][1]}</td><td>${b?b[0]:""}</td><td class="r">${b?(key?`<span class="a">${b[1]}</span>`:b[1]):""}</td></tr>`; } return h+"</table>"; }
function table(){ const R=rows(); $("#exTable").innerHTML=`<div class="card"><h3>Table of values for ${st.fam.eq(st.p)} (steps of π/12)</h3>${R.length?tbl(R,false):"<p>A line θ = c has the same θ for every point, so a table in θ does not apply: r can be any number.</p>"}</div>`; }
function printEx(key){
  const {fam,p}=st, g=gOf(fam,p), [t0,t1]=fam.range(p), R=rows();
  const G=gridSVG(fam.R(p),380,(X,Y)=>`<g class="kshow"><path d="${pathG(g,t0,t1,X,Y)}" fill="none" stroke="#1f8a3a" stroke-width="3"/></g>`);
  const info=fam.info(p).concat([["Symmetry",symmetry(g,t0,t1)]]);
  $("#exSheet").innerHTML=`${NR}<h2>Graph ${fam.eq(p)}</h2><p class="sub" style="text-align:center">Fill in the table (steps of π/12), plot the points, connect them in order, then answer the questions.</p>
   <div class="uc">${R.length?tbl(R,true):"<div></div>"}<div>${G.svg}</div></div><div class="qs">${info.map(([a,b],i)=>`<div class="q"><b>${i+1}.</b> ${a}: <span class="bl" style="min-width:14em"><span class="a">${b}</span></span></div>`).join("")}</div>`;
  const s=$("#exSheet"); s.classList.toggle("key",key); document.body.classList.add("pr-ex"); window.print(); document.body.classList.remove("pr-ex");
}
function qc(){ P.setSeed(Math.floor(Math.random()*1e6)+1); const k=st.fam.gen[Math.floor(Math.random()*st.fam.gen.length)], q=GEN[k].f();
  $("#qcQ").innerHTML=`<div class="gp${q.g?"":" nog"}"><div><div class="tag">${GEN[k].name}</div>${q.q}</div>${q.g?`<div>${q.g}</div>`:""}</div>`; $("#qcA").innerHTML=`<div class="ans" style="display:block"><b>Answer.</b> ${q.a}</div>`; $("#qcA").style.display="none"; }

/* ---------- rectangular graph of r against θ, on top of the polar graph ---------- */
function rectGraph(){
  const box=$("#exRect"); if(!box) return; const {fam,p}=st;
  if(fam.pt&&p.mode==="θ = c"){ box.innerHTML=""; st.RX=null; return; }
  const g=gOf(fam,p), [t0,t1]=fam.range(p), W=460, H=190, L=34, R=10, T=16, B=24, n=1200, pts=[];
  let mx=0; for(let i=0;i<=n;i++){ const s=t0+(t1-t0)*i/n, [r]=g(s); pts.push([s,r]); if(isFinite(r)&&Math.abs(r)<1e3) mx=Math.max(mx,Math.abs(r)); }
  const Rm=Math.max(1,Math.ceil(Math.min(mx,60)-1e-9)), X=s=>L+(s-t0)/(t1-t0||1)*(W-L-R), Y=r=>T+(Rm-r)/(2*Rm)*(H-T-B);
  st.RX=X; st.RY=Y; st.RR=Rm;
  let gr=`<rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="#fff" stroke="#ccc"/>`;
  /* shade where r < 0 */
  let a=null; pts.forEach(([s,r],i)=>{ const neg=isFinite(r)&&r<-1e-9; if(neg&&a===null) a=s; if((!neg||i===n)&&a!==null){ gr+=`<rect x="${X(a)}" y="${Y(0)}" width="${Math.max(0,X(s)-X(a))}" height="${Y(-Rm)-Y(0)}" fill="#fdecef"/>`; a=null; } });
  const q=Math.PI/2, k0=Math.ceil(t0/q-1e-9), k1=Math.floor(t1/q+1e-9), every=k1-k0>10?2:1;
  for(let k=k0;k<=k1;k++){ const x=X(k*q); gr+=`<path d="M${x} ${T}V${H-B}" stroke="${k%4===0?"#d6d6d6":"#eee"}"/>`; if((k-k0)%every===0) gr+=`<text x="${x}" y="${H-7}" font-size="12" text-anchor="middle" fill="#444">${k===0?"0":angRaw(k*q)}</text>`; }
  const st2=Rm>8?Math.ceil(Rm/4):1; for(let r=-Math.floor(Rm/st2)*st2;r<=Rm;r+=st2){ gr+=`<path d="M${L} ${Y(r)}H${W-R}" stroke="${r===0?"#111":"#eee"}" stroke-width="${r===0?1.2:1}"/>`; if(r%(2*st2)===0||Rm<=4) gr+=`<text x="${L-5}" y="${Y(r)+4}" font-size="11" text-anchor="end" fill="#555">${fmt(r)}</text>`; }
  let d="",pen=false; pts.forEach(([s,r])=>{ if(!isFinite(r)||Math.abs(r)>Rm*1.6){ pen=false; return; } d+=(pen?"L":"M")+X(s).toFixed(1)+" "+Y(r).toFixed(1); pen=true; });
  gr+=`<defs><clipPath id="exRC"><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}"/></clipPath></defs><g clip-path="url(#exRC)"><path d="${d}" fill="none" stroke="#1f8a3a" stroke-width="2.6"/><path id="exRTr" d="" fill="none" stroke="#c23a52" stroke-width="3.2"/><path id="exRBar" d="" stroke="#c23a52" stroke-width="3"/><path id="exRV" d="" stroke="#1d4e89" stroke-width="1.2" stroke-dasharray="4 3"/><circle id="exRDot" r="0" fill="#c23a52"/></g>`;
  gr+=`<text x="${L+4}" y="${T-4}" font-size="12" font-style="italic" fill="#333">r</text><text x="${W-R-2}" y="${Y(0)-5}" font-size="12" font-style="italic" fill="#333" text-anchor="end">θ</text>`;
  box.innerHTML=`<div class="sub" style="margin:0 0 2px">Rectangular graph of the same equation: <b>θ across, r up</b>. <span style="background:#fdecef;padding:0 4px">Pink</span> = r &lt; 0 (the point goes to the opposite ray). The <span style="color:#c23a52;font-weight:700">red bar</span> is the same r as the red point below.</div><svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="border:1.5px solid #ddd;border-radius:12px;background:#fff;margin-bottom:8px">${gr}</svg>`;
}
function rectTheta(s0,s){ if(!st.RX||!document.getElementById("exRTr")) return; const {fam,p}=st, g=gOf(fam,p), [t0]=fam.range(p), X=st.RX, Y=st.RY, Rm=st.RR;
  if(s==null){ ["exRTr","exRBar","exRV"].forEach(i=>$("#"+i).setAttribute("d","")); $("#exRDot").setAttribute("r",0); return; }
  let d="",pen=false; const n=Math.max(40,Math.round(600*Math.abs(s-t0)/(2*PI))); for(let i=0;i<=n;i++){ const u=t0+(s-t0)*i/n, [r]=g(u); if(!isFinite(r)||Math.abs(r)>Rm*1.6){ pen=false; continue; } d+=(pen?"L":"M")+X(u).toFixed(1)+" "+Y(r).toFixed(1); pen=true; }
  const [r]=g(s); $("#exRTr").setAttribute("d",d); $("#exRV").setAttribute("d",`M${X(s)} 0V400`);
  if(isFinite(r)&&Math.abs(r)<=Rm*1.6){ $("#exRBar").setAttribute("d",`M${X(s)} ${Y(0)}V${Y(r)}`); $("#exRDot").setAttribute("cx",X(s)); $("#exRDot").setAttribute("cy",Y(r)); $("#exRDot").setAttribute("r",5.5); } else { $("#exRBar").setAttribute("d",""); $("#exRDot").setAttribute("r",0); }
}

/* ---------- Point (r, θ) tool ---------- */
let pst=null;
function renderPoint(main,sd){
  pst={r:3,k:8,trail:[],tr:false,snap:true}; if(sd) sd.split(",").forEach(kv=>{ const [k,v]=kv.split("="); if(k in pst) pst[k]=+v; });
  main.innerHTML=`<div class="card fam"><h2>Polar Coordinates Circle <span class="aka">Topic 3.12 · drag the point and watch r and θ</span></h2><p class="forms">x = r cos θ, &nbsp; y = r sin θ, &nbsp; r² = x² + y²</p>
   <p><b>Drag the red point anywhere on the grid</b>, or move the sliders. The <b style="color:#b45309">orange circle</b> is every point with the same r; the <b style="color:#1d4e89">blue ray</b> is every point with the same θ. Turn θ from the polar axis (counterclockwise if θ &gt; 0), then go a signed distance r. If r &lt; 0, the point is on the <b>opposite</b> ray.</p></div>
   <div class="ex"><div id="ptG"></div><div><div class="eqbig" id="ptEq"></div>
    ${sliderHTML("r","r · signed distance",-6,6,.25,pst.r,"ptR")}${sliderHTML("k","θ (steps of π/24)",-48,48,1,pst.k,"ptK")}
    <div class="ctl"><button class="pill teal" data-play="ptK">▶ change θ only (go around the circle)</button><button class="pill teal" data-play="ptR">▶ change r only (slide along the line)</button></div>
    <div class="ctl"><label class="sub"><input type="checkbox" id="ptTrail"> leave a trail</label><button class="pill sm" id="ptClr">clear trail</button><label class="sub"><input type="checkbox" id="ptSnap" checked> snap to π/12 and 0.5</label></div>
    <p class="sub">▶ buttons move a slider by itself (press again to stop). θ runs from −2π to 2π; dragging gives r ≥ 0 and 0 ≤ θ &lt; 2π.</p><table class="info" id="ptInfo"></table>
    <div class="ctl"><span class="cl">Jump to</span>${[["(4, π/3)",4,8],["(−3, π/4)",-3,6],["(2, 7π/6)",2,28],["(5, −π/2)",5,-12],["(−2, −2π/3)",-2,-16]].map(([l,r,k])=>`<button class="pill sm" data-jr="${r}" data-jk="${k}">${l}</button>`).join("")}</div></div></div>`;
  const box=$("#ptG"); box.style.touchAction="none"; box.style.cursor="grab"; let drag=false;
  const mv=e=>{ const svg=box.querySelector("svg"); if(!svg) return; const p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; const q=p.matrixTransform(svg.getScreenCTM().inverse());
    const x=(q.x-230)/pst.sc, y=(230-q.y)/pst.sc; let rr=Math.min(6,Math.hypot(x,y)), th=Math.atan2(y,x); if(th<0) th+=2*PI;
    let k=th/(PI/24); if(pst.snap){ rr=Math.round(rr*2)/2; k=Math.round(k/2)*2; } else { rr=Math.round(rr*100)/100; k=Math.round(k); } k=k%48;
    pst.r=rr; pst.k=k; $("#ptR").value=rr; $("#ptK").value=k; drawPoint(); };
  box.addEventListener("pointerdown",e=>{ drag=true; box.setPointerCapture(e.pointerId); box.style.cursor="grabbing"; mv(e); });
  box.addEventListener("pointermove",e=>{ if(drag) mv(e); });
  const up=()=>{ drag=false; box.style.cursor="grab"; }; box.addEventListener("pointerup",up); box.addEventListener("pointercancel",up);
  drawPoint();
}
function drawPoint(){
  const {r,k}=pst, t=k*PI/24, x=r*Math.cos(t), y=r*Math.sin(t);
  const G=gridSVG(6,460,(X,Y)=>{ const arcR=.9, n=Math.max(2,Math.round(Math.abs(t)*30)); let a=""; for(let i=0;i<=n;i++){ const u=t*i/n; a+=(i?"L":"M")+X(arcR*(1+u/(4*PI))*Math.cos(u)).toFixed(1)+" "+Y(arcR*(1+u/(4*PI))*Math.sin(u)).toFixed(1); }
    const ring=Math.abs(r)>1e-9?`<circle cx="${X(0)}" cy="${Y(0)}" r="${Math.abs(r)*(X(1)-X(0))}" fill="none" stroke="#d97706" stroke-width="2.5" stroke-dasharray="7 5"/><text x="${X(Math.abs(r)*Math.cos(PI/4+.25))}" y="${Y(Math.abs(r)*Math.sin(PI/4+.25))}" font-size="14" font-weight="700" fill="#b45309">|r| = ${fmt(Math.abs(r))}</text>`:"";
    const trl=pst.trail.length>1?`<path d="${pst.trail.map(([a,b],i)=>(i?"L":"M")+X(a).toFixed(1)+" "+Y(b).toFixed(1)).join("")}" fill="none" stroke="#6a3d9a" stroke-width="2.5" opacity=".7"/>`:"";
    return ring+trl+`<path d="M${X(0)} ${Y(0)}L${X(7*Math.cos(t))} ${Y(7*Math.sin(t))}" stroke="#1d4e89" stroke-width="${r<0?1.3:2.2}" stroke-dasharray="${r<0?"5 4":"0"}"/>`+(r<0?`<path d="M${X(0)} ${Y(0)}L${X(7*Math.cos(t+PI))} ${Y(7*Math.sin(t+PI))}" stroke="#c23a52" stroke-width="1.3"/>`:"")+
      (Math.abs(x)>1e-9&&Math.abs(y)>1e-9?`<rect x="${Math.min(X(0),X(x))}" y="${Math.min(Y(0),Y(y))}" width="${Math.abs(X(x)-X(0))}" height="${Math.abs(Y(y)-Y(0))}" fill="rgba(31,79,209,.08)" stroke="#1f4fd1" stroke-width="1.6" stroke-dasharray="6 4"/>`:"")+`<path d="M${X(0)} ${Y(0)}L${X(x)} ${Y(0)}" stroke="#1f4fd1" stroke-width="4" opacity=".75"/><path d="M${X(x)} ${Y(0)}L${X(x)} ${Y(y)}" stroke="#1f8a3a" stroke-width="4" opacity=".75"/><text x="${(X(0)+X(x))/2}" y="${Y(0)+(y>=0?17:-8)}" font-size="13" font-weight="700" fill="#1f4fd1" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3">x = ${fmt(+x.toFixed(2))}</text><text x="${X(x)+(x>=0?6:-6)}" y="${(Y(0)+Y(y))/2+4}" font-size="13" font-weight="700" fill="#1f8a3a" text-anchor="${x>=0?"start":"end"}" paint-order="stroke" stroke="#fff" stroke-width="3">y = ${fmt(+y.toFixed(2))}</text>`+`<path d="${a}" fill="none" stroke="#b45309" stroke-width="2"/><path d="M${X(0)} ${Y(0)}L${X(x)} ${Y(y)}" stroke="#c23a52" stroke-width="3"/><path d="M${X(x)} ${Y(y)}L${X(x)} ${Y(0)}" stroke="#888" stroke-dasharray="3 3"/><circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="#c23a52"/>`; });
  if(pst.tr){ const L=pst.trail[pst.trail.length-1]; if(!L||Math.hypot(L[0]-x,L[1]-y)>.03) pst.trail.push([x,y]); }
  pst.sc=G.sc; $("#ptG").innerHTML=G.svg;
  const ang=angRaw(t)||t.toFixed(2), deg=Math.round(k*7.5*100)/100;
  // exact x, y when r is a whole number and θ is on the unit circle table
  let ex=null; const j=P.UCV.findIndex(v=>Math.abs(((t%(2*PI))+2*PI)%(2*PI)-v)<1e-9);
  if(j>=0&&Math.abs(r-Math.round(r))<1e-9){ ex=[P.ex(0,Math.round(r),P.UC[j][1]),P.ex(0,Math.round(r),P.UC[j][2])]; }
  const sx=v=>fmt(+v.toFixed(3));
  const q=Math.abs(x)<1e-9||Math.abs(y)<1e-9?(Math.abs(r)<1e-9?"the pole":"on an axis"):"Quadrant "+(x>0?(y>0?"I":"IV"):(y>0?"II":"III"));
  const nm=(rr,tt)=>`(${fmt(rr)}, ${angRaw(tt)||tt.toFixed(2)})`;
  $("#ptEq").innerHTML=`(r, θ) = (${fmt(r)}, ${ang})`;
  $("#ptInfo").innerHTML=[["θ in degrees",deg+"°"],["x = r cos θ",ex?`${ex[0]}${/√/.test(ex[0])?" ≈ "+sx(x):""}`:"≈ "+sx(x)],["y = r sin θ",ex?`${ex[1]}${/√/.test(ex[1])?" ≈ "+sx(y):""}`:"≈ "+sx(y)],["Distance from the pole","|r| = "+fmt(Math.abs(r))],["Location",q+(r<0?" (r < 0: opposite ray)":"")],["Other names for this point",[nm(r,t+2*PI),nm(r,t-2*PI),nm(-r,t+PI),nm(-r,t-PI)].join(", ")]].map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join("");
  $("#v_ptR").textContent=fmt(r); $("#v_ptK").textContent=ang;
  history.replaceState(null,"",`#pt/r=${r},k=${k}`);
}

/* ---------- events ---------- */
document.addEventListener("change",e=>{ if(!pst) return; if(e.target.id==="ptTrail"){ pst.tr=e.target.checked; if(!pst.tr) pst.trail=[]; drawPoint(); } if(e.target.id==="ptSnap") pst.snap=e.target.checked; });
document.addEventListener("input",e=>{
  if(e.target.id==="ptR"||e.target.id==="ptK"){ if(e.target.id==="ptR") pst.r=+e.target.value; else pst.k=+e.target.value; drawPoint(); return; }
  if(!st||!document.getElementById("exG")) return; const k=e.target.dataset.par;
  if(k){ st.p[k]=+e.target.value; $("#v_"+k).textContent=fmt(st.p[k]); draw(); }
  if(e.target.id==="exTh"){ if(st.anim){ cancelAnimationFrame(st.anim); st.anim=null; $("#exTrace").textContent="▶ Trace"; } setTheta(+e.target.value/1000); } });
document.addEventListener("click",e=>{ const t=e.target;
  if(t.dataset&&t.dataset.play){ togglePlay(t); return; }
  if(t.id==="ptClr"&&pst){ pst.trail=[]; drawPoint(); return; }
  if(t.dataset&&t.dataset.jr!==undefined){ pst.r=+t.dataset.jr; pst.k=+t.dataset.jk; $("#ptR").value=pst.r; $("#ptK").value=pst.k; drawPoint(); return; }
  if(!st||!document.getElementById("exG")) return;
  if(t.dataset.opt){ st.p[t.dataset.opt]=t.dataset.v; document.querySelectorAll(`[data-opt="${t.dataset.opt}"]`).forEach(b=>b.classList.toggle("dark",b===t)); vis(); draw(); }
  if(t.id==="exTrace") trace();
  if(t.id==="exPin"){ st.pins.push(Object.assign({},st.p)); draw(); }
  if(t.id==="exClear"){ st.pins=[]; draw(); }
  if(t.id==="exTab"){ const b=$("#exTable"); b.style.display=b.style.display==="none"?"":"none"; if(b.style.display==="") table(); }
  if(t.id==="exPrS") printEx(false); if(t.id==="exPrK") printEx(true);
  if(t.id==="qcR") $("#qcA").style.display=""; if(t.id==="qcN") qc();
  const g=t.closest(".gc"); if(g){ const q=st.fam.gallery[+g.dataset.g][1]; render($("#main"),st.key,Object.entries(q).map(([k,v])=>k+"="+encodeURIComponent(v)).join(",")); scrollTo({top:$(".ex").getBoundingClientRect().top+scrollY-90,behavior:"smooth"}); } });
window.PFAM={FAM,render,keys:["rose","lim","circ","lem","sp","more","pt"],gridSVG,pathG,sliderHTML,angRaw,fmt,stopPlays,togglePlay};
})();
