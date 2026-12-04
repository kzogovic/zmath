/* Solving Polynomial Equations: every method for quadratic and higher-degree equations, in one folder.
   Method flowchart · square roots & completing the square · quadratic formula & discriminant · factoring (GCF, trinomials,
   special products, grouping, cubes) · quadratic form · Rational Zero Theorem with synthetic division · approximating zeros ·
   complex zeros. Type-in practice (completing the square, rational zeros, approximating) and practice by method (MCQ · Deck · Type).
   Uses the book's styles (fx-*, from factor.js) and flowchart engine (A2FACT.mkFlow). Every answer is computed here. */
(function(){
"use strict";
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const nz=(a,b)=>{ let v=0; while(!v) v=R(a,b); return v; };
const gcd=(a,b)=>{ a=Math.abs(a); b=Math.abs(b); while(b) [a,b]=[b,a%b]; return a||1; };
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const N=v=>{ if(Math.abs(v-Math.round(v))<1e-9) v=Math.round(v); return v<0?"−"+String(-v):String(v); };
const F=(n,d)=>{ if(d<0){ n=-n; d=-d; } const g=gcd(n,d); n/=g; d/=g; return d===1?N(n):(n<0?"−":"")+Math.abs(n)+"/"+d; };
const sup=e=>`<sup>${e}</sup>`, S2=sup(2), S3=sup(3), S4=sup(4);
const xp=e=>e===0?"":e===1?"x":"x"+sup(e);
function poly(c,v="x"){ const n=c.length-1; let s=""; c.forEach((a,i)=>{ if(!a) return; const e=n-i, m=Math.abs(a); s+=s?(a<0?" − ":" + "):(a<0?"−":""); s+=(m===1&&e?"":String(m))+(e===0?"":e===1?v:v+sup(e)); }); return s||"0"; }
const lin=r=>r===0?"x":(r>0?"x − "+N(r):"x + "+N(-r));                       // x − r
const linF=(p,q)=>{ const g=gcd(p,q); p/=g; q/=g; if(q<0){ p=-p; q=-q; } return q===1?lin(p):`${q}x ${p>0?"−":"+"} ${Math.abs(p)}`; }; // qx − p
const sg=v=>v<0?" − "+N(-v):" + "+N(v);
const isSq=n=>n>=0&&Math.round(Math.sqrt(n))**2===n;
function simp(n){ let k=1; for(let f=2;f*f<=n;f++) while(n%(f*f)===0){ n/=f*f; k*=f; } return [k,n]; }   // √n = k√m
const rad=(k,m)=>m===1?String(k):(k===1?"":k)+"√"+m;
const evalP=(c,x)=>c.reduce((s,a)=>s*x+a,0);
const mulP=(A,B)=>{ const o=Array(A.length+B.length-1).fill(0); A.forEach((a,i)=>B.forEach((b,j)=>o[i+j]+=a*b)); return o; };
const fromRoots=rs=>rs.reduce((P,r)=>mulP(P,[1,-r]),[1]);
const synth=(c,r)=>{ const s=[c[0]]; for(let i=1;i<c.length;i++) s.push(c[i]+s[i-1]*r); return s; };
/* exact roots of ax² + bx + c (a > 0) */
function qRoots(a,b,c){ const D=b*b-4*a*c, den=2*a;
  if(D>=0&&isSq(D)){ const s=Math.sqrt(D), r1=F(-b-s,den), r2=F(-b+s,den); return {D,kind:D===0?"double":"rational",txt:D===0?`x = ${r1}`:`x = ${r1} or x = ${r2}`,set:D===0?[r1]:[r1,r2],vals:[(-b-s)/den,(-b+s)/den]}; }
  const [k,m]=simp(Math.abs(D)); const g=gcd(gcd(b,k),den); const B=-b/g, K=k/g, Dn=den/g;
  const part=D>0?rad(K,m):(K===1?"":K)+"i"+(m===1?"":"√"+m);
  const top=(B?N(B)+" ± ":"±")+part; const txt=Dn===1?`x = ${top}`:(B?`x = (${top})/${Dn}`:`x = ±${part}/${Dn}`);
  return {D,kind:D>0?"irrational":"complex",txt,set:[txt],vals:D>0?[(-b-Math.sqrt(D))/den,(-b+Math.sqrt(D))/den]:[]}; }
const T=(q,st)=>[q,st];
const NAVY="#1d4e89",ORG="#c2571a",RED="#b03a48",PURP="#6a3d9a",TEAL="#0f7a6c",BLU="#1f4fd1",GRN="#2e7d32",BRN="#8a5a14",GRY="#555";

/* ===================== example generators (return [question, steps]) ===================== */
const EX={};
EX.sqr=()=>{ const t=R(0,2);
  if(t===0){ const a=pick([1,2,3,4,5]), r=R(2,9); return T(`${a===1?"":a}x${S2} − ${a*r*r} = 0`,[a===1?`x${S2} = ${r*r}`:`${a}x${S2} = ${a*r*r}, so x${S2} = ${r*r}`,`Take the square root of both sides (both signs): <b>x = ±${r}</b>`]); }
  if(t===1){ const h=nz(-6,6), r=R(1,7), k=nz(-9,9), a=pick([1,2,3]); const c=a*r*r+k; return T(`${a===1?"":a}(${lin(h)})${S2}${sg(k)} = ${N(c)}`,[`Isolate the square: ${a===1?"":a}(${lin(h)})${S2} = ${N(c-k)}${a>1?`, so (${lin(h)})${S2} = ${r*r}`:""}`,`${lin(h)} = ±${r}`,`x = ${N(h)} ± ${r}: <b>x = ${N(h-r)} or x = ${N(h+r)}</b>`]); }
  const h=nz(-5,5), m=pick([2,3,5,6,7,8,12,18,20]), [k2,m2]=simp(m); const sign=Math.random()<.35?-1:1;
  return T(`(${lin(h)})${S2} = ${N(sign*m)}`,[sign>0?`${lin(h)} = ±√${m}${k2>1?` = ±${rad(k2,m2)}`:""}`:`${lin(h)} = ±√(−${m}) = ±${k2>1?k2:""}i${m2>1?"√"+m2:""}`,`<b>x = ${N(h)} ± ${sign>0?rad(k2,m2):(k2>1?k2:"")+"i"+(m2>1?"√"+m2:"")}</b>`]); };
EX.cts=()=>{ const a=pick([1,1,1,2,3]), h=nz(-6,6), kk=pick([1,4,9,16,2,3,5,7,10,12,-4]); const b=2*h, c=h*h-kk; // x² + 2hx + c = 0 → (x + h)² = kk
  const A=a, B=a*b, Cc=a*c; const st=[]; if(a>1) st.push(`Divide every term by ${a}: x${S2}${sg(b)}x${sg(c)} = 0`.replace(" + 0 = 0"," = 0"));
  st.push(`Move the constant: x${S2}${sg(b)}x = ${N(-c)}`); st.push(`Half of ${N(b)} is ${N(h)}; ${N(h)}${S2} = ${h*h}. Add ${h*h} to both sides: x${S2}${sg(b)}x + ${h*h} = ${N(kk)}`);
  st.push(`Write the left side as a square: (${lin(-h)})${S2} = ${N(kk)}`);
  if(kk>0&&isSq(kk)){ const r=Math.sqrt(kk); st.push(`${lin(-h)} = ±${r}, so <b>x = ${N(-h-r)} or x = ${N(-h+r)}</b>`); }
  else if(kk>0){ const [k2,m2]=simp(kk); st.push(`${lin(-h)} = ±${rad(k2,m2)}, so <b>x = ${N(-h)} ± ${rad(k2,m2)}</b>`); }
  else { const [k2,m2]=simp(-kk); st.push(`${lin(-h)} = ±${k2>1?k2:""}i${m2>1?"√"+m2:""}, so <b>x = ${N(-h)} ± ${k2>1?k2:""}i${m2>1?"√"+m2:""}</b>`); }
  return T(`${poly([A,B,Cc])} = 0`,st); };
EX.qf=()=>{ let a,b,c,D; do{ a=pick([1,1,2,2,3,4,5]); b=R(-9,9); c=nz(-9,9); D=b*b-4*a*c; }while(isSq(Math.abs(D))&&Math.random()<.6);
  const r=qRoots(a,b,c); return T(`${poly([a,b,c])} = 0`,[`a = ${a}, b = ${N(b)}, c = ${N(c)}`,`D = b${S2} − 4ac = ${b<0?"("+N(b)+")":N(b)}${S2} − 4(${a})(${N(c)}) = ${N(D)}`,`x = (−b ± √D)/(2a) = (${N(-b)} ± √${D<0?"("+N(D)+")":D})/${2*a}`,`<b>${r.txt}</b>`]); };
EX.disc=()=>{ const a=pick([1,2,3,-1]), b=R(-8,8), c=R(-6,9); const D=b*b-4*a*c;
  const what=D>0?(isSq(D)?"two rational real solutions (it factors)":"two irrational real solutions"):D===0?"one real solution (a double root)":"two complex (non-real) solutions";
  return T(`How many and what kind of solutions does ${poly([a,b,c])} = 0 have?`,[`D = b${S2} − 4ac = ${b<0?"("+N(b)+")":N(b)}${S2} − 4(${N(a)})(${N(c)}) = ${N(D)}`,`D ${D>0?"&gt; 0":D===0?"= 0":"&lt; 0"}${D>0?(isSq(D)?" and a perfect square":" and not a perfect square"):""}: <b>${what}</b>`]); };
EX.fac=()=>{ const t=R(0,2);
  if(t===0){ const p=nz(-7,7), q=nz(-7,7); if(p===q) return EX.fac(); const c=[1,-(p+q),p*q]; return T(`${poly(c)} = 0`,[`Two numbers that multiply to ${N(p*q)} and add to ${N(-(p+q))}: ${N(-p)} and ${N(-q)}.`,`(${lin(p)})(${lin(q)}) = 0`,`Zero product property: <b>x = ${N(p)} or x = ${N(q)}</b>`]); }
  if(t===1){ const a=pick([2,3,4,5,6]), r=nz(-8,8); const c=[a,-a*r,0]; return T(`${poly(c)} = 0`,[`Factor out the GCF ${a}x: ${a}x(${lin(r)}) = 0`,`<b>x = 0 or x = ${N(r)}</b>`]); }
  const a=pick([2,3,5,6]), p=nz(-5,5), q=nz(-6,6); const P=mulP([a,-p],[1,-q]); return T(`${poly(P)} = 0`,[`Factor (cross table / ac method): (${a}x ${p>0?"−":"+"} ${Math.abs(p)})(${lin(q)}) = 0`,`<b>x = ${F(p,a)} or x = ${N(q)}</b>`]); };
EX.grp=()=>{ const a=nz(-6,6), k=pick([1,4,9,16,25,2,3,5]); const P=[1,-a,-k,a*k]; // (x − a)(x² − k)
  const rt=isSq(k)?`x = ±${Math.sqrt(k)}`:`x = ±√${k}`;
  return T(`${poly(P)} = 0`,[`Group: (x${S3}${sg(-a)}x${S2}) + (${N(-k)}x${sg(a*k)}) = 0`,`Factor each group: x${S2}(${lin(a)}) − ${k}(${lin(a)}) = 0`,`(${lin(a)})(x${S2} − ${k}) = 0`,`<b>x = ${N(a)} or ${rt}</b>`]); };
EX.cube=()=>{ const s=pick([1,-1]), k=R(1,5), a=pick([1,1,8,27]); const ca=Math.round(Math.cbrt(a)); // (ca·x)³ ± k³
  const P=[a,0,0,s*k**3]; const r=-s*k/ca; // real root of ca x = −s k
  const QA=ca*ca, QB=-ca*(s*k), QC=k*k; const qr=qRoots(QA,QB,QC);
  return T(`${poly(P)} = 0`,[`${s>0?"Sum":"Difference"} of cubes: (${ca===1?"":ca}x)${S3} ${s>0?"+":"−"} ${k}${S3}`,`${s>0?"a³ + b³ = (a + b)(a² − ab + b²)":"a³ − b³ = (a − b)(a² + ab + b²)"}: (${ca===1?"":ca}x ${s>0?"+":"−"} ${k})(${poly([QA,QB,QC])}) = 0`,`Linear factor: x = ${F(-s*k,ca)}`,`Quadratic factor by the formula: ${qr.txt}`,`<b>x = ${F(-s*k,ca)}, ${qr.txt.replace("x = ","")}</b>`]); };
EX.qform=()=>{ const t=R(0,2);
  if(t<2){ let u1=pick([1,4,9,16,25,2,3,5,-1,-4]), u2=pick([1,4,9,16,36,-9,-1]); if(u1===u2) u2=u1===4?9:4; const P=[1,0,-(u1+u2),0,u1*u2];
    const sol=u=>u>0?(isSq(u)?`x = ±${Math.sqrt(u)}`:`x = ±√${u}`):(isSq(-u)?`x = ±${Math.sqrt(-u)===1?"":Math.sqrt(-u)}i`:`x = ±i√${-u}`);
    return T(`${poly(P)} = 0`,[`Let u = x${S2}: u${S2}${sg(-(u1+u2))}u${sg(u1*u2)} = 0`,`(u ${u1>0?"−":"+"} ${Math.abs(u1)})(u ${u2>0?"−":"+"} ${Math.abs(u2)}) = 0, so u = ${N(u1)} or u = ${N(u2)}`,`x${S2} = ${N(u1)}: ${sol(u1)};  x${S2} = ${N(u2)}: ${sol(u2)}`,`<b>${sol(u1).replace("x = ","x = ")} and ${sol(u2).replace("x = ","")}</b>`]); }
  const u1=pick([1,8,27,-1,-8]), u2=pick([8,27,64,-27,1]); if(u1===u2) return EX.qform(); const P=[1,0,0,-(u1+u2),0,0,u1*u2];
  const cb=u=>N(Math.round(Math.cbrt(u)));
  return T(`${poly(P)} = 0`,[`Let u = x${S3}: u${S2}${sg(-(u1+u2))}u${sg(u1*u2)} = 0`,`(u ${u1>0?"−":"+"} ${Math.abs(u1)})(u ${u2>0?"−":"+"} ${Math.abs(u2)}) = 0, so u = ${N(u1)} or u = ${N(u2)}`,`x${S3} = ${N(u1)} → x = ${cb(u1)};  x${S3} = ${N(u2)} → x = ${cb(u2)}`,`<b>Real solutions: x = ${cb(u1)} or x = ${cb(u2)}</b> (each cube also has two complex solutions)`]); };
/* Rational Zero Theorem: P = (a/q)(x − r1)(x − r2)(qx − p) */
function genRZ(level){ for(let t=0;t<200;t++){ const a=level===0?1:pick([1,2,2,3,3,4,6]); const q=level===0?1:pick([1,a].filter(v=>a%v===0)); const p=nz(-5,5); if(gcd(p,q)!==1) continue;
  const r1=nz(-4,4), r2=level===2?null:nz(-5,5); let P;
  if(level===2){ const m=pick([2,3,5,-1,-4]); P=mulP(mulP([a/q],[1,-r1]),mulP([q,-p],[1,0,-m])); if(P.some(v=>!Number.isInteger(v))) continue; if(Math.abs(P[P.length-1])>40||P.some(v=>Math.abs(v)>70)) continue; return {P,roots:[r1,p/q],quad:m,a,q,p}; }
  P=mulP(mulP([a/q],[1,-r1]),mulP([1,-r2],[q,-p])); if(P.some(v=>!Number.isInteger(v))||P[P.length-1]===0) continue; if(Math.abs(P[P.length-1])>40||P.some(v=>Math.abs(v)>70)) continue;
  if(new Set([r1,r2,p/q]).size<3) continue; return {P,roots:[r1,r2,p/q],a,q,p}; } return {P:[1,-6,11,-6],roots:[1,2,3],a:1,q:1,p:3}; }
const divs=n=>{ n=Math.abs(n); const o=[]; for(let d=1;d<=n;d++) if(n%d===0) o.push(d); return o; };
function rzCands(P){ const ps=divs(P[P.length-1]), qs=divs(P[0]); const set=new Map(); ps.forEach(p=>qs.forEach(q=>{ const v=p/q; if(!set.has(v)) set.set(v,F(p,q)); })); return [...set.entries()].sort((x,y)=>x[0]-y[0]).map(e=>"±"+e[1]); }
EX.rzt=()=>{ const g=genRZ(R(0,2)), P=g.P, c=rzCands(P); const r=g.roots.find(x=>Number.isInteger(x))??g.roots[0]; const s=synth(P,r); const Q=s.slice(0,-1);
  const qr=qRoots(Q[0]<0?-Q[0]:Q[0],Q[0]<0?-Q[1]:Q[1],Q[0]<0?-Q[2]:Q[2]);
  return T(`${poly(P)} = 0`,[`p = factors of ${N(P[P.length-1])}: ${divs(P[P.length-1]).join(", ")};  q = factors of ${N(P[0])}: ${divs(P[0]).join(", ")}`,`Possible rational zeros ±p/q: ${c.join(", ")}`,`Test: P(${N(r)}) = 0 ✓. Synthetic division by ${N(r)}: ${s.map(N).join("  ")} (remainder 0)`,`Quotient: ${poly(Q)} = 0 → ${qr.txt}`,`<b>x = ${N(r)}, ${qr.txt.replace("x = ","")}</b>`]); };
/* approximating zeros */
function realRoots(P){ const out=[]; const f=x=>evalP(P,x); let prev=f(-10), px=-10; for(let i=1;i<=4000;i++){ const x=-10+i*0.005, y=f(x); if(prev===0) out.push(px); else if(prev*y<0){ let lo=px,hi=x; for(let k=0;k<60;k++){ const m=(lo+hi)/2; if(f(lo)*f(m)<=0) hi=m; else lo=m; } out.push((lo+hi)/2); } prev=y; px=x; } return out; }
function genAP(){ for(let t=0;t<400;t++){ const P=[1,R(-3,3),R(-6,4),nz(-6,6)]; const rs=realRoots(P); if(!rs.length) continue; const fr=v=>v-Math.floor(v); const ok=rs.filter(r=>Math.abs(r)<3.9&&Math.abs(r-Math.round(r))>0.08&&Math.abs(fr(r*10)-0.5)>0.04&&Math.abs(fr(r*100)-0.5)>0.06&&Math.abs(r*10-Math.round(r*10))>0.03); if(ok.length!==rs.length) continue; return {P,rs}; } return {P:[1,0,-2,-2],rs:realRoots([1,0,-2,-2])}; }
const r1=v=>Math.round(v*10)/10, r2=v=>Math.round(v*100)/100, f2=v=>(Math.round(v*100)/100).toFixed(2).replace("-","−");
EX.approx=()=>{ const g=genAP(), P=g.P, r=g.rs[0], a=Math.floor(r);
  return T(`Approximate the zeros of P(x) = ${poly(P)} to the nearest tenth.`,[`Table of values: ${[-3,-2,-1,0,1,2,3].map(x=>`P(${N(x)}) = ${N(evalP(P,x))}`).join(", ")}`,`Sign changes${g.rs.length>1?"":" once"}: ${g.rs.map(z=>{ const b=Math.floor(z); return `between ${N(b)} and ${N(b+1)}`; }).join("; ")} (Intermediate Value Theorem).`,`Zoom in between ${N(a)} and ${N(a+1)}: P(${(r1(r)-0.05).toFixed(2).replace("-","−")}) = ${f2(evalP(P,r1(r)-0.05))} and P(${(r1(r)+0.05).toFixed(2).replace("-","−")}) = ${f2(evalP(P,r1(r)+0.05))} have opposite signs.`,`<b>${g.rs.map(z=>"x ≈ "+N(r1(z))).join(", ")}</b> (graph check: ${g.rs.map(z=>z.toFixed(3).replace("-","−")).join(", ")})`]); };
EX.cplx=()=>{ const t=R(0,1);
  if(t===0){ const a=nz(-4,4), b=R(1,4), r=nz(-4,4); const P=mulP([1,-r],[1,-2*a,a*a+b*b]); return T(`One zero of P(x) = ${poly(P)} is ${N(a)} ${b?"+ "+(b===1?"":b)+"i":""}. Find all zeros.`,[`Complex zeros come in conjugate pairs, so ${N(a)} − ${b===1?"":b}i is also a zero.`,`Their factor: (x − (${N(a)} + ${b===1?"":b}i))(x − (${N(a)} − ${b===1?"":b}i)) = ${poly([1,-2*a,a*a+b*b])}`,`Divide: P(x) ÷ (${poly([1,-2*a,a*a+b*b])}) = ${lin(r)}`,`<b>x = ${N(r)}, ${N(a)} ± ${b===1?"":b}i</b>`]); }
  const n=R(3,6); return T(`How many zeros (counting multiplicity, real and complex) does a polynomial of degree ${n} have?`,[`Fundamental Theorem of Algebra: degree n → exactly n zeros over the complex numbers.`,`<b>${n} zeros</b> (non-real ones come in conjugate pairs, so there are at most ${n} real zeros)`]); };
EX.std=()=>{ const p=nz(-5,5), q=nz(-6,6), k=pick([2,3]); if(p===q) return EX.std(); const L=[k,-k*(p+q),k*p*q]; const m=R(1,6); return T(`${poly([k,m,0])} = ${poly([k*(p+q)+m,-k*p*q])}`,[`Move every term to the left: ${poly(L)} = 0`,`Factor out ${N(k)}: ${N(k)}(${poly([1,-(p+q),p*q])}) = 0`,`Now pick a method for ${poly([1,-(p+q),p*q])} = 0 (it factors: x = ${N(p)}, x = ${N(q)}).`]); };

/* ===================== method flowchart ===================== */
const SM={
 std:{grp:"Always first",c:NAVY,name:"Standard Form & GCF",hint:"… = 0, factor out the GCF",
  when:"Every time, before choosing a method.",rule:"Move every term to one side so the other side is 0, write the powers from highest to lowest, and factor out the greatest common factor (including any power of x). The degree tells you how many solutions to expect.",
  ex:[T(`2x${S3} = 8x${S2} − 6x`,[`2x${S3} − 8x${S2} + 6x = 0`,`2x(x${S2} − 4x + 3) = 0 → x = 0, then solve x${S2} − 4x + 3 = 0: <b>x = 0, 1, 3</b>`]),T(`x${S2} + 5 = 3x + 15`,[`x${S2} − 3x − 10 = 0`,`(x − 5)(x + 2) = 0: <b>x = 5 or x = −2</b>`])],gen:EX.std,tip:"Never divide both sides by x: you would lose the solution x = 0."},
 sqr:{grp:"Quadratic: no x-term",c:ORG,name:"Square Roots",hint:"(x − h)² = k → x = h ± √k",go:"sub-solve-sq",
  when:"There is no x-term (ax² + c = 0) or the equation is already a square: a(x − h)² + k = c.",rule:"Isolate the square, then take the square root of both sides. Write ± . A negative number under the root gives imaginary solutions (±i).",
  ex:[T(`3x${S2} − 75 = 0`,[`x${S2} = 25`,`<b>x = ±5</b>`]),T(`(x − 2)${S2} + 9 = 0`,[`(x − 2)${S2} = −9 → x − 2 = ±3i`,`<b>x = 2 ± 3i</b>`])],gen:EX.sqr,tip:"√(x²) = |x|: keep both answers, + and −."},
 fac:{grp:"Quadratic: it factors",c:RED,name:"Factoring",hint:"zero product property",go:"sub-solve-fac",
  when:"The quadratic factors over the integers: the discriminant is a perfect square, or you see the factors quickly.",rule:"Factor completely (GCF, product & sum, cross table, special products), then set each factor equal to 0 (zero product property).",
  ex:[T(`x${S2} − x − 12 = 0`,[`(x − 4)(x + 3) = 0`,`<b>x = 4 or x = −3</b>`]),T(`6x${S2} + x − 2 = 0`,[`(2x − 1)(3x + 2) = 0`,`<b>x = 1/2 or x = −2/3</b>`])],gen:EX.fac},
 cts:{grp:"Any quadratic",c:BLU,name:"Completing the Square",hint:"add (b/2)² to both sides",go:"sub-solve-sq",
  when:"a = 1 and b is even (or any quadratic, after dividing by a). Also to get vertex form.",rule:"Divide by a. Move c to the right. Add (b/2)² to both sides. Write the left side as (x + b/2)². Take square roots (±) and solve.",
  ex:[T(`x${S2} + 6x − 7 = 0`,[`x${S2} + 6x = 7`,`(6/2)${S2} = 9: x${S2} + 6x + 9 = 16`,`(x + 3)${S2} = 16 → x + 3 = ±4`,`<b>x = 1 or x = −7</b>`]),T(`x${S2} − 4x − 1 = 0`,[`x${S2} − 4x = 1`,`(−4/2)${S2} = 4: (x − 2)${S2} = 5`,`<b>x = 2 ± √5</b>`])],gen:EX.cts,tip:"Add (b/2)² to BOTH sides, and divide by a first if a ≠ 1."},
 qf:{grp:"Any quadratic",c:BLU,name:"Quadratic Formula",hint:"x = (−b ± √(b² − 4ac))/(2a)",go:"sub-solve-qf",
  when:"Any quadratic, especially when it doesn't factor or the numbers are messy.",rule:"Write in standard form ax² + bx + c = 0, identify a, b, c, and use x = (−b ± √(b² − 4ac))/(2a). Simplify the radical and reduce.",
  ex:[T(`2x${S2} − 3x − 4 = 0`,[`D = 9 + 32 = 41`,`<b>x = (3 ± √41)/4</b>`]),T(`x${S2} + 2x + 5 = 0`,[`D = 4 − 20 = −16`,`x = (−2 ± 4i)/2: <b>x = −1 ± 2i</b>`])],gen:EX.qf,tip:"Use parentheses: b = −3 → b² = (−3)² = 9, and −b = 3."},
 disc:{grp:"Before you solve",c:GRY,name:"Discriminant",hint:"D = b² − 4ac: how many, what kind",go:"sub-solve-qf",
  when:"To predict the number and type of solutions, or to choose between factoring and the formula.",rule:"D = b² − 4ac. D > 0 and a perfect square: 2 rational (factor!). D > 0 not a square: 2 irrational. D = 0: 1 double root. D < 0: 2 complex conjugates.",
  ex:[T(`x${S2} − 6x + 9 = 0`,[`D = 36 − 36 = 0`,`<b>one real double root (x = 3)</b>`]),T(`3x${S2} + x + 2 = 0`,[`D = 1 − 24 = −23`,`<b>two complex solutions</b>`])],gen:EX.disc},
 grp:{grp:"Higher degree: 4 terms",c:PURP,name:"Grouping",hint:"pair terms, common binomial",go:"sub-solve-fac",
  when:"Four terms, usually a cubic like x³ + ax² + bx + ab.",rule:"Group the first two and the last two terms, factor each group, then factor out the common binomial. Solve each factor.",
  ex:[T(`x${S3} + 2x${S2} − 9x − 18 = 0`,[`x${S2}(x + 2) − 9(x + 2) = 0`,`(x + 2)(x − 3)(x + 3) = 0: <b>x = −2, 3, −3</b>`]),T(`x${S3} − 5x${S2} + 2x − 10 = 0`,[`x${S2}(x − 5) + 2(x − 5) = 0`,`(x − 5)(x${S2} + 2) = 0: <b>x = 5, ±i√2</b>`])],gen:EX.grp},
 cube:{grp:"Higher degree: a³ ± b³",c:TEAL,name:"Sum & Difference of Cubes",hint:"a³ ± b³ = (a ± b)(a² ∓ ab + b²)",go:"sub-solve-fac",
  when:"Two terms that are both perfect cubes: x³ − 8, 27x³ + 1, …",rule:"a³ + b³ = (a + b)(a² − ab + b²); a³ − b³ = (a − b)(a² + ab + b²). The linear factor gives 1 real solution; solve the quadratic factor with the formula (2 complex solutions).",
  ex:[T(`x${S3} − 8 = 0`,[`(x − 2)(x${S2} + 2x + 4) = 0`,`<b>x = 2, −1 ± i√3</b>`]),T(`x${S3} + 27 = 0`,[`(x + 3)(x${S2} − 3x + 9) = 0`,`<b>x = −3, (3 ± 3i√3)/2</b>`])],gen:EX.cube,tip:"SOAP for the signs: Same, Opposite, Always Positive."},
 qform:{grp:"Higher degree: x⁴ and x²",c:BRN,name:"Quadratic Form",hint:"u = x²: au² + bu + c = 0",go:"sub-solve-qform",
  when:"The powers are x⁴ and x² (or x⁶ and x³): the big power is double the small one.",rule:"Let u = x² (or x³). Solve the quadratic in u, then go back: x² = u gives x = ±√u (±i√|u| if u < 0).",
  ex:[T(`x${S4} − 13x${S2} + 36 = 0`,[`u${S2} − 13u + 36 = 0 → u = 4 or 9`,`<b>x = ±2, ±3</b>`]),T(`x${S4} + 3x${S2} − 4 = 0`,[`(u + 4)(u − 1) = 0 → u = −4 or 1`,`<b>x = ±2i, ±1</b>`])],gen:EX.qform},
 rzt:{grp:"Nothing obvious",c:NAVY,name:"Rational Zero Theorem",hint:"±p/q, test, synthetic division",go:"sub-solve-rzt",
  when:"Degree 3 or more, integer coefficients, and none of the patterns above.",rule:"List ±p/q (p divides the constant, q divides the leading coefficient). Test candidates (P(r) = 0) with synthetic division. Each zero lowers the degree by 1; when you reach a quadratic, factor or use the formula.",
  ex:[T(`x${S3} − 2x${S2} − 5x + 6 = 0`,[`±1, ±2, ±3, ±6. P(1) = 0 ✓`,`÷ (x − 1): x${S2} − x − 6 = (x − 3)(x + 2)`,`<b>x = 1, 3, −2</b>`]),T(`2x${S3} + x${S2} − 13x + 6 = 0`,[`±1, ±2, ±3, ±6, ±1/2, ±3/2. P(2) = 0 ✓`,`÷ (x − 2): 2x${S2} + 5x − 3 = (2x − 1)(x + 3)`,`<b>x = 2, 1/2, −3</b>`])],gen:EX.rzt,tip:"Use Descartes' rule of signs or a quick graph to decide which candidates to test first."},
 approx:{grp:"No rational zeros",c:GRN,name:"Approximating Zeros",hint:"sign change, zoom in (IVT)",go:"sub-solve-approx",
  when:"The zeros are irrational and there is no exact method you can use (or you only need a decimal answer).",rule:"Make a table of values. Where P(x) changes sign there is a zero in between (Intermediate Value Theorem). Zoom in with steps of 0.1, then 0.01, or use the zero/root feature of a graphing calculator (Desmos).",
  ex:[T(`P(x) = x${S3} − 2x − 2`,[`P(1) = −3, P(2) = 2: a zero between 1 and 2`,`P(1.7) = −0.49, P(1.8) = 0.23: <b>x ≈ 1.8</b> (1.769)`]),T(`P(x) = x${S3} + x − 3`,[`P(1) = −1, P(2) = 7`,`P(1.2) = −0.07, P(1.3) = 0.50: <b>x ≈ 1.2</b> (1.213)`])],gen:EX.approx},
 cplx:{grp:"Always last",c:GRN,name:"Complex Zeros & Checking",hint:"degree n → n zeros; conjugate pairs",
  when:"At the end: count and check your answers.",rule:"Fundamental Theorem of Algebra: degree n has exactly n zeros (counting multiplicity). Non-real zeros come in conjugate pairs a ± bi. Check each real solution in the original equation, or on a graph (x-intercepts).",
  ex:[T(`P(x) = x${S3} − 3x${S2} + 4x − 12, one zero is 2i`,[`−2i is also a zero: (x − 2i)(x + 2i) = x${S2} + 4`,`P(x) = (x${S2} + 4)(x − 3): <b>x = 3, ±2i</b>`]),T(`Degree 5, zeros 1, 2 and 3 + i`,[`3 − i is also a zero; that is 4 zeros`,`<b>one more zero</b>, and it must be real`])],gen:EX.cplx}
};
const FLOW=()=>window.A2FACT&&A2FACT.mkFlow?A2FACT.mkFlow("solve",{M:SM,label:"Solving polynomial equations flowchart",lead:"Follow the arrows from the top. Tap any method to see when to use it, the rule, solved examples (↻ for new numbers) and practice for that method.",start:"Solve P(x) = 0",top:["std"],q:"What kind of equation is it?",
  cols:[{g:"Quadratic (degree 2)",s:"ax² + bx + c = 0",c:BLU,cols:[["b = 0","",ORG,["sqr"]],["It factors","",RED,["fac"]],["Any quadratic","",BLU,["cts","qf"]],["How many?","",GRY,["disc"]]]},
        {g:"Degree 3 and higher",s:"cubic, quartic, …",c:PURP,cols:[["4 terms","",PURP,["grp"]],["a³ ± b³","",TEAL,["cube"]],["x⁴ and x²","",BRN,["qform"]],["Nothing obvious","",NAVY,["rzt","approx"]]]}],end:"cplx"}):"";

/* ===================== lessons ===================== */
const exGrid=(key,n)=>`<div class="dv-ctl"><button type="button" class="fx-go" data-svnew="${key}">↻ New examples</button></div><div class="fx-grid" data-svbox="${key}">${Array.from({length:n},()=>exCard(EX[key]())).join("")}</div>`;
let exN=0; function exCard([q,st]){ return `<article class="fx-card"><div class="fx-k">Example</div><h4>${q}</h4><ol class="fx-steps">${st.map(s=>`<li>${s}</li>`).join("")}</ol></article>`; }
const SQ=()=>`<div class="fx-lead"><p><b>Square roots</b> work when there is no x-term or the equation is already a square. <b>Completing the square</b> turns <i>any</i> quadratic into a square, so it always works; it is also how the quadratic formula and vertex form are made.</p></div>
<div class="fx-how"><div class="fx-how-t"><div class="sv-cs"><div>x${S2} + 6x − 7 = 0</div><div>x${S2} + 6x <span class="sv-add">+ 9</span> = 7 <span class="sv-add">+ 9</span></div><div>(x + 3)${S2} = 16</div><div>x + 3 = ±4</div><div><b>x = 1 or x = −7</b></div></div><p class="fx-cap">Half of 6 is 3, and 3${S2} = 9: add 9 to both sides.</p></div>
 <ol class="fx-rules">
  <li><b>Standard form</b> ax${S2} + bx + c = 0. If a ≠ 1, <b>divide every term by a</b>.</li>
  <li><b>Move c</b> to the right side: x${S2} + bx = −c.</li>
  <li><b>Take half of b and square it:</b> (b/2)${S2}. Add it to <b>both</b> sides.</li>
  <li><b>Factor the left side:</b> x${S2} + bx + (b/2)${S2} = (x + b/2)${S2}.</li>
  <li><b>Square roots:</b> x + b/2 = ±√(right side). Solve for x.</li>
 </ol></div>
<div class="fx-signs"><b>Remember</b><span>x${S2} − 10x → add 25 → (x − 5)${S2}</span><span>x${S2} + 3x → add 9/4 → (x + 3/2)${S2}</span><span>√(negative) → i</span></div>
<h4 class="h4">Square roots: solved examples</h4>${exGrid("sqr",3)}
<h4 class="h4">Completing the square: solved examples</h4>${exGrid("cts",4)}`;
const QF=()=>`<div class="fx-lead"><p>The <b>quadratic formula</b> solves every quadratic. The <b>discriminant</b> D = b${S2} − 4ac (the part under the root) tells you how many solutions there are and what kind, before you solve.</p></div>
<div class="fx-how"><div class="fx-how-t"><div class="sv-big">x = (−b ± √(b${S2} − 4ac))/(2a)</div><p class="fx-cap">For ax${S2} + bx + c = 0, a ≠ 0.</p></div>
 <table class="sv-t"><tr><th>D = b${S2} − 4ac</th><th>Solutions</th><th>Graph</th></tr><tr><td>D &gt; 0, perfect square</td><td>2 rational: it factors</td><td>crosses the x-axis twice</td></tr><tr><td>D &gt; 0, not a square</td><td>2 irrational (a ± √b)</td><td>crosses twice</td></tr><tr><td>D = 0</td><td>1 real (double root)</td><td>touches once</td></tr><tr><td>D &lt; 0</td><td>2 complex (a ± bi)</td><td>doesn't touch</td></tr></table></div>
<div class="fx-signs"><b>Remember</b><span>(−3)${S2} = 9, not −9</span><span>reduce: (4 ± 2√3)/2 = 2 ± √3</span><span>√(−16) = 4i</span></div>
<h4 class="h4">Quadratic formula: solved examples</h4>${exGrid("qf",4)}<h4 class="h4">Discriminant: solved examples</h4>${exGrid("disc",4)}`;
const FAC=()=>`<div class="fx-lead"><p>To solve by factoring: get 0 on one side, <b>factor completely</b>, then set each factor equal to 0 (zero product property). For the factoring itself, see the <button type="button" class="fx-go" data-open="factor" style="margin:0">Factoring folder →</button></p></div>
<div class="fx-signs"><b>Patterns</b><span>GCF first: 3x${S3} − 12x = 3x(x${S2} − 4)</span><span>a${S2} − b${S2} = (a − b)(a + b)</span><span>a${S2} ± 2ab + b${S2} = (a ± b)${S2}</span><span>a${S3} ± b${S3} = (a ± b)(a${S2} ∓ ab + b${S2})</span><span>4 terms → grouping</span></div>
<h4 class="h4">Quadratics: solved examples</h4>${exGrid("fac",4)}<h4 class="h4">Grouping: solved examples</h4>${exGrid("grp",2)}<h4 class="h4">Sum & difference of cubes: solved examples</h4>${exGrid("cube",2)}`;
const QFORM=()=>`<div class="fx-lead"><p>An equation is in <b>quadratic form</b> when it looks like a quadratic in some expression u: au${S2} + bu + c = 0. Most often u = x${S2} (powers 4 and 2) or u = x${S3} (powers 6 and 3).</p></div>
<ol class="fx-rules"><li>Check: is the larger power double the smaller one? x${S4} and x${S2} ✓, x${sup(6)} and x${S3} ✓.</li><li>Substitute u = x${S2} (or x${S3}) and solve the quadratic for u.</li><li>Go back to x: x${S2} = u → x = ±√u; if u &lt; 0, x = ±i√|u|. A quartic has 4 solutions.</li></ol>
<h4 class="h4">Solved examples</h4>${exGrid("qform",4)}`;
const RZT=()=>`<div class="fx-lead"><p>The <b>Rational Zero Theorem:</b> if P(x) has integer coefficients, every rational zero has the form <b>p/q</b>, where p divides the constant term and q divides the leading coefficient. Test the candidates with synthetic division; every zero you find lowers the degree by one.</p></div>
<ol class="fx-rules"><li><b>List</b> p (factors of the constant) and q (factors of the leading coefficient). Candidates: <b>±p/q</b>.</li><li><b>Test</b> candidates with synthetic division (or P(r)). A remainder of 0 means r is a zero and (x − r) is a factor.</li><li><b>Depressed polynomial:</b> the bottom row is the quotient, one degree lower. Keep going until you reach a quadratic.</li><li><b>Finish</b> the quadratic by factoring or the formula. The other zeros may be irrational or complex.</li></ol>
<div class="fx-signs"><b>Shortcuts</b><span>Descartes' rule of signs: number of sign changes in P(x) = max positive zeros</span><span>sum of coefficients = 0 → x = 1 is a zero</span><span>a quick graph shows which candidates are close</span></div>
<h4 class="h4">Solved examples</h4>${exGrid("rzt",3)}`;
const APX=()=>`<div class="fx-lead"><p>When the zeros are irrational and no exact method works, <b>approximate</b> them. The <b>Intermediate Value Theorem</b> (location principle): if P(a) and P(b) have opposite signs, there is a zero between a and b.</p></div>
<ol class="fx-rules"><li><b>Table of integers:</b> find where P(x) changes sign (+ to − or − to +).</li><li><b>Zoom in:</b> make a table with steps of 0.1 between those integers. Find the new sign change.</li><li><b>Round:</b> to get the nearest tenth, check the midpoint (for example P(1.75)) or zoom to hundredths.</li><li><b>Graphing calculator:</b> graph y = P(x) and use the zero (root) feature; in Desmos, tap the x-intercept.</li></ol>
<h4 class="h4">Solved examples</h4>${exGrid("approx",3)}`;

/* ===================== type-in practice ===================== */
const inp=(f,lab,w)=>`<input class="bx" data-f="${f}" type="text" inputmode="text" autocomplete="off" spellcheck="false" aria-label="${lab}"${w?` style="width:${w}px"`:""}>`;
function pv(s){ s=String(s||"").trim().replace(/[−–—]/g,"-").replace(/\s+/g,""); if(s===""||s==="-"||s==="+") return null; if(/^[-+]?\d+\/\d+$/.test(s)){ const [n,d]=s.split("/"); return +n/+d; } const v=Number(s); return isNaN(v)?NaN:v; }
const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t;
const mark=(el,ok)=>{ if(!el) return; el.classList.toggle("ok",ok===true); el.classList.toggle("bad",ok===false); };
const head=(i,title)=>`<div class="fx-pc-h"><span class="fx-pn">${i+1}</span><h4>${title}</h4><span class="fx-badge">Solved</span></div>`;
const btns=`<div class="fx-btns"><button type="button" data-act="show">Show answer</button><button type="button" data-act="clear">Clear</button></div>`;
/* completing the square */
function genCS(){ const half=Math.random()<.2, a=half?1:pick([1,1,1,1,2,3]); let b, k;
  if(half){ b=pick([1,3,5,7,-1,-3,-5]); k=pick([1,9,25,49])/4; } else { b=2*nz(-6,6); k=pick([1,4,9,16,25,2,3,5,7,8,10,11]); }
  const c=(b/2)*(b/2)-k; if(!Number.isInteger(c)||c===0) return genCS(); return {a,b,c,k}; }
function csCard(g,i){ const {a,b,c,k}=g; const eqn=`${poly([a,a*b,a*c])} = 0`;
  const sq=Number.isInteger(Math.sqrt(k)*2);
  return `<article class="fx-pc" data-svk="cs" data-p='${JSON.stringify(g)}'>${head(i,eqn)}
   ${a>1?`<p class="fx-st"><b>Step 0.</b> Divide every term by ${a}: x${S2} + ${inp("b1","new b",64)} x + ${inp("c1","new c",64)} = 0</p>`:""}
   <p class="fx-st"><b>Step 1.</b> Move the constant: x${S2}${b?sgF(b)+"x":""} = ${inp("m","right side",64)}</p>
   <p class="fx-st"><b>Step 2.</b> Half of b is ${inp("h","half of b",64)}, and its square is ${inp("hh","half of b squared",64)}. Add it to both sides: right side = ${inp("k","new right side",64)}</p>
   <p class="fx-st"><b>Step 3.</b> (x + ${inp("h2","the number in the square",64)})${S2} = ${pk(k)}</p>
   <p class="fx-st"><b>Step 4.</b> x = ${inp("xh","the center",64)} ± √${pk(k)}${sq?` &nbsp;→ x = ${inp("r1","first solution",64)} or x = ${inp("r2","second solution",64)}`:""}</p>
   <p class="fx-msg" data-o="msg">Start with Step ${a>1?0:1}. Fractions like 3/2 are fine.</p>${btns}</article>`; }
const sgF=v=>v<0?" − "+FX(-v):" + "+FX(v);
const FX=v=>{ if(Math.abs(v-Math.round(v))<1e-9) return N(Math.round(v)); for(let d=2;d<=12;d++) if(Math.abs(v*d-Math.round(v*d))<1e-9) return F(Math.round(v*d),d); return N(Math.round(v*1000)/1000); };
const pk=k=>`<span class="sv-k" data-o="kk">?</span>`;
function csExpect(g){ const {a,b,c,k}=g, h=b/2, e={m:-c,h,hh:h*h,k,h2:h,xh:-h}; if(a>1){ e.b1=b; e.c1=c; } const s=Math.sqrt(k); if(Number.isInteger(s)||Number.isInteger(s*2)) { e.r=[-h-s,-h+s]; } return e; }
function checkCS(card){ const g=JSON.parse(card.dataset.p), e=csExpect(g), F_={}; card.querySelectorAll("[data-f]").forEach(x=>F_[x.dataset.f]=x); let all=true, first=null;
  ["b1","c1","m","h","hh","k","h2","xh"].forEach(f=>{ if(!F_[f]) return; const v=pv(F_[f].value); if(v===null){ mark(F_[f],null); all=false; first=first||f; return; } const ok=!isNaN(v)&&near(v,e[f],1e-6); mark(F_[f],ok); if(!ok){ all=false; first=first||f; } });
  const kk=card.querySelector('[data-o="kk"]'); kk.textContent=F_.k&&pv(F_.k.value)!==null&&near(pv(F_.k.value),e.k,1e-6)?FX(e.k):"?"; card.querySelectorAll('[data-o="kk"]').forEach(x=>x.textContent=kk.textContent);
  if(e.r&&F_.r1){ const left=e.r.slice(); ["r1","r2"].forEach(f=>{ const v=pv(F_[f].value); if(v===null){ mark(F_[f],null); all=false; first=first||f; return; } const j=left.findIndex(w=>near(v,w,1e-6)); if(j>=0){ left.splice(j,1); mark(F_[f],true); } else { mark(F_[f],false); all=false; first=first||f; } }); }
  const msg=card.querySelector('[data-o="msg"]'); const H={b1:"Divide b by a.",c1:"Divide c by a.",m:"Move c to the right side: change its sign.",h:"Half of b: b ÷ 2 (keep the sign).",hh:"Square half of b.",k:"Add (b/2)² to the right side too.",h2:"The number inside the square is half of b.",xh:"x = −(b/2) ± √(right side).",r1:"Work out −(b/2) − √k and −(b/2) + √k.",r2:"Work out −(b/2) − √k and −(b/2) + √k."};
  card.classList.toggle("done",all); msg.className="fx-msg"+(all?" yes":""); msg.innerHTML=all?`✓ Solved: x = ${FX(-g.b/2)} ± √${FX(g.k)}${e.r?` = ${FX(e.r[0])}, ${FX(e.r[1])}`:""}`:(first?H[first]:"");
  return all; }
function fillCS(card){ const g=JSON.parse(card.dataset.p), e=csExpect(g); card.querySelectorAll("[data-f]").forEach(x=>{ const f=x.dataset.f; x.value=f==="r1"?FX(e.r[0]):f==="r2"?FX(e.r[1]):FX(e[f]); }); }
/* rational zeros */
function rzCard(g,i){ const P=g.P; return `<article class="fx-pc" data-svk="rz" data-p='${JSON.stringify(g)}'>${head(i,`${poly(P)} = 0`)}
   <p class="fx-st"><b>Step 1.</b> p divides the constant ${inp("p0","constant term",64)}; q divides the leading coefficient ${inp("q0","leading coefficient",64)}. List ±p/q.</p>
   <p class="fx-st"><b>Step 2.</b> Test candidates. One zero is r = ${inp("r","a rational zero",64)}</p>
   <div class="rf-wrap"><table class="rf in"><tr><td class="rf-r" data-o="rr">r</td>${P.map(v=>`<td>${N(v)}</td>`).join("")}</tr><tr class="rf-s"><td class="rf-r"></td>${P.map((_,j)=>`<td${j===P.length-1?' class="rf-rem"':""}>${inp("s"+j,j===P.length-1?"remainder":"bottom row "+(j+1),52)}</td>`).join("")}</tr></table></div>
   <p class="fx-st"><b>Step 3.</b> Synthetic division by r: fill in the bottom row (remainder 0). <b>Step 4.</b> Solve the quotient: the other zeros are ${inp("z1","second zero",64)} and ${inp("z2","third zero",64)}</p>
   <p class="fx-msg" data-o="msg">Start with Step 1. Fractions like 2/3 are fine.</p>${btns}</article>`; }
function checkRZ(card){ const g=JSON.parse(card.dataset.p), P=g.P, F_={}; card.querySelectorAll("[data-f]").forEach(x=>F_[x.dataset.f]=x); let all=true, first=null;
  const one=(f,want)=>{ const v=pv(F_[f].value); if(v===null){ mark(F_[f],null); all=false; first=first||f; return null; } const ok=!isNaN(v)&&near(v,want,1e-6); mark(F_[f],ok); if(!ok){ all=false; first=first||f; } return ok; };
  one("p0",P[P.length-1]); one("q0",P[0]);
  const rv=pv(F_.r.value); let r=null; if(rv===null){ mark(F_.r,null); all=false; first=first||"r"; } else { const hit=g.roots.find(z=>near(z,rv,1e-6)); mark(F_.r,hit!==undefined); if(hit===undefined){ all=false; first=first||"r"; } else r=hit; }
  card.querySelector('[data-o="rr"]').textContent=r===null?"r":FX(r);
  if(r!==null){ const s=synth(P,r); s.forEach((w,j)=>one("s"+j,w)); const rest=g.roots.slice(); rest.splice(rest.findIndex(z=>near(z,r,1e-9)),1); const left=rest.slice();
    ["z1","z2"].forEach(f=>{ const v=pv(F_[f].value); if(v===null){ mark(F_[f],null); all=false; first=first||f; return; } const j=left.findIndex(w=>near(v,w,1e-6)); if(j>=0){ left.splice(j,1); mark(F_[f],true); } else { mark(F_[f],false); all=false; first=first||f; } }); }
  else { P.forEach((_,j)=>mark(F_["s"+j],null)); mark(F_.z1,null); mark(F_.z2,null); all=false; }
  const H={p0:"The constant is the last number.",q0:"The leading coefficient is the first number.",r:`Try the candidates ${rzCands(P).slice(0,8).join(", ")}${rzCands(P).length>8?", …":""}. P(r) must be 0.`,s0:"Bring down the first coefficient.",z1:"Solve the quotient (it is a quadratic): factor or use the formula.",z2:"Solve the quotient (it is a quadratic): factor or use the formula."};
  const msg=card.querySelector('[data-o="msg"]'); card.classList.toggle("done",all); msg.className="fx-msg"+(all?" yes":""); msg.innerHTML=all?`✓ Solved: x = ${g.roots.map(FX).join(", ")}`:(first?(H[first]||"Multiply by r, then add down the column."):"");
  return all; }
function fillRZ(card){ const g=JSON.parse(card.dataset.p), P=g.P, r=g.roots[0], s=synth(P,r), rest=g.roots.slice(1); const V={p0:P[P.length-1],q0:P[0],r,z1:rest[0],z2:rest[1]}; s.forEach((w,j)=>V["s"+j]=w); card.querySelectorAll("[data-f]").forEach(x=>x.value=FX(V[x.dataset.f])); }
/* approximating zeros */
function apCard(g,i){ const P=g.P, xs=[-4,-3,-2,-1,0,1,2,3,4];
  return `<article class="fx-pc" data-svk="ap" data-p='${JSON.stringify({P,rs:g.rs})}'>${head(i,`P(x) = ${poly(P)}`)}
   <table class="sv-vt"><tr><th>x</th>${xs.map(x=>`<td>${N(x)}</td>`).join("")}</tr><tr><th>P(x)</th>${xs.map(x=>`<td>${N(evalP(P,x))}</td>`).join("")}</tr></table>
   <p class="fx-st"><b>Step 1.</b> Find a sign change. A zero is between x = ${inp("a","left integer",58)} and x = <span data-o="a1">?</span></p>
   <div data-o="t1"></div>
   <p class="fx-st"><b>Step 2.</b> Zoom in with steps of 0.1. To the nearest tenth, x ≈ ${inp("t","nearest tenth",70)}</p>
   <div data-o="t2"></div>
   <p class="fx-st"><b>Step 3.</b> To the nearest hundredth, x ≈ ${inp("hd","nearest hundredth",78)}</p>
   <p class="fx-msg" data-o="msg">${g.rs.length>1?`This one has ${g.rs.length} real zeros: approximate any one of them.`:"Start with Step 1."}</p>${btns}</article>`; }
const tbl=(P,a,step)=>{ const xs=Array.from({length:11},(_,j)=>Math.round((a+j*step)*1000)/1000); return `<table class="sv-vt sm"><tr><th>x</th>${xs.map(x=>`<td>${String(x).replace("-","−")}</td>`).join("")}</tr><tr><th>P(x)</th>${xs.map(x=>{ const v=evalP(P,x); return `<td class="${v<0?"neg":"pos"}">${f2(v)}</td>`; }).join("")}</tr></table>`; };
function checkAP(card){ const g=JSON.parse(card.dataset.p), P=g.P, F_={}; card.querySelectorAll("[data-f]").forEach(x=>F_[x.dataset.f]=x); let all=true;
  const av=pv(F_.a.value); let z=null;
  if(av===null){ mark(F_.a,null); all=false; } else { z=g.rs.find(r=>Math.floor(r)===av); mark(F_.a,z!==undefined); if(z===undefined) all=false; }
  card.querySelector('[data-o="a1"]').textContent=z!=null?N(av+1):"?";
  const t1=card.querySelector('[data-o="t1"]'); if(z!=null){ if(t1.dataset.a!==String(av)){ t1.dataset.a=av; t1.innerHTML=tbl(P,av,0.1); } } else { t1.innerHTML=""; t1.dataset.a=""; }
  const tv=pv(F_.t.value); let ok2=null; if(tv===null||z==null){ mark(F_.t,tv===null?null:false); all=false; } else { ok2=near(tv,r1(z),1e-6); mark(F_.t,ok2); if(!ok2) all=false; }
  const t2=card.querySelector('[data-o="t2"]'); if(ok2){ const lo=Math.floor(z*10)/10; if(t2.dataset.a!==String(lo)){ t2.dataset.a=lo; t2.innerHTML=tbl(P,lo,0.01); } } else { t2.innerHTML=""; t2.dataset.a=""; }
  const hv=pv(F_.hd.value); if(hv===null||!ok2){ mark(F_.hd,hv===null?null:false); all=false; } else { const ok3=near(hv,r2(z),1e-6); mark(F_.hd,ok3); if(!ok3) all=false; }
  const msg=card.querySelector('[data-o="msg"]'); card.classList.toggle("done",all); msg.className="fx-msg"+(all?" yes":"");
  msg.innerHTML=all?`✓ Solved: x ≈ ${N(r2(z))} (more exactly ${z.toFixed(4).replace("-","−")})`:z==null?(av===null?"Look for two neighbors in the table where P(x) changes sign.":"P(x) doesn't change sign there. Look again."):!ok2?"In the new table, find where the sign changes, then round to the nearest tenth (check which end is closer to 0, or test the midpoint).":"Use the hundredths table to find the sign change, then round.";
  return all; }
function fillAP(card){ const g=JSON.parse(card.dataset.p), z=g.rs[0]; card.querySelector('[data-f="a"]').value=N(Math.floor(z)); checkAP(card); card.querySelector('[data-f="t"]').value=String(r1(z)).replace("-","−"); checkAP(card); card.querySelector('[data-f="hd"]').value=String(r2(z)).replace("-","−"); }
const KIND={cs:{gen:()=>Array.from({length:6},genCS),card:csCard,check:checkCS,fill:fillCS},rz:{gen:()=>[0,0,1,1,1,1].map(genRZ),card:rzCard,check:checkRZ,fill:fillRZ},ap:{gen:()=>Array.from({length:4},genAP),card:apCard,check:checkAP,fill:fillAP}};
const setHTML=(kind,lead)=>`<div class="fx-lead"><p>${lead} Each box turns <span class="yes">green</span> when it's right and <span class="no">red</span> when it's not. Type negative numbers with a minus sign.</p></div><div class="fx-set" data-bound="1" data-svset="${kind}"><div class="fx-ctl"><span class="fx-score">Solved <b>0</b> / 0</span><button type="button" data-act="new">↻ New problems</button><button type="button" data-act="reset">Clear all</button></div><div class="fx-pgrid">${KIND[kind].gen().map(KIND[kind].card).join("")}</div></div>`;
function score(set){ const cs=[...set.querySelectorAll(".fx-pc")]; set.querySelector(".fx-score").innerHTML=`Solved <b>${cs.filter(c=>c.classList.contains("done")).length}</b> / ${cs.length}`; }
document.addEventListener("input",e=>{ const card=e.target.closest&&e.target.closest(".fx-pc[data-svk]"); if(!card||!KIND[card.dataset.svk]) return; KIND[card.dataset.svk].check(card); const set=card.closest("[data-svset]"); if(set) score(set); });
document.addEventListener("click",e=>{ const nb=e.target.closest&&e.target.closest("[data-svnew]"); if(nb){ const box=nb.parentElement.nextElementSibling, k=nb.dataset.svnew; box.innerHTML=Array.from({length:box.children.length||3},()=>exCard(EX[k]())).join(""); return; }
  const b=e.target.closest&&e.target.closest("[data-act]"); if(!b) return; const set=b.closest("[data-svset]"), card=b.closest(".fx-pc[data-svk]"); const K=card?KIND[card.dataset.svk]:set?KIND[set.dataset.svset]:null; if(!K) return;
  const act=b.dataset.act;
  if(act==="show"&&card){ K.fill(card); K.check(card); }
  else if(act==="clear"&&card){ card.querySelectorAll("[data-f]").forEach(x=>x.value=""); K.check(card); }
  else if(act==="new"&&set){ set.querySelector(".fx-pgrid").innerHTML=K.gen().map(K.card).join(""); }
  else if(act==="reset"&&set){ set.querySelectorAll("[data-f]").forEach(x=>x.value=""); set.querySelectorAll(".fx-pc").forEach(c=>K.check(c)); }
  if(set) score(set); });
/* one card of a kind, for the method cards in the flowchart */
function labHTML(kind){ const K=KIND[kind]; if(!K) return ""; return `<div class="fx-set" data-bound="1" data-svset="${kind}"><div class="fx-ctl"><span class="fx-score">Solved <b>0</b> / 1</span><button type="button" data-act="new">↻ New problem</button></div><div class="fx-pgrid">${[K.gen()[0]].map(K.card).join("")}</div></div>`; }
/* new-problem buttons in a one-card lab show just one card */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('.mc-lab [data-svset] [data-act="new"]'); if(!b) return; e.stopImmediatePropagation(); const set=b.closest("[data-svset]"), K=KIND[set.dataset.svset]; set.querySelector(".fx-pgrid").innerHTML=K.card(K.gen()[0],0); score(set); },true);

/* ===================== practice generators (MCQ · Deck · Type) ===================== */
const P=(t,q,v,w,s,o={})=>({t,q,v,a:o.a!=null?o.a:N(v),w:w.map(x=>typeof x==="number"?N(x):x),s,tol:o.tol,mc:o.mc});
const PS=(t,q,a,w,s)=>P(t,q,undefined,w,s,{a,mc:true});
const uniq=(a,ans,more)=>{ const o=[...new Set(a.filter(x=>x!==ans))]; for(const m of more||[]) if(o.length<3&&m!==ans&&!o.includes(m)) o.push(m); return o.slice(0,3); };
const sat=[
 ()=>{ const a=pick([1,2,3,4]), r=R(2,9); return P("Square Roots",`Solve ${a===1?"":a}x${S2} − ${a*r*r} = 0. What is the positive solution?`,r,[r*r,a*r,r+1],[`x${S2} = ${r*r}`,`x = ±${r}: <b>${r}</b>`]); },
 ()=>{ const h=nz(-6,6), r=R(1,7); return PS("Square Roots",`Solve (${lin(h)})${S2} = ${r*r}.`,`x = ${N(h-r)} or x = ${N(h+r)}`,uniq([`x = ${N(-h-r)} or x = ${N(-h+r)}`,`x = ${N(h+r*r)} or x = ${N(h-r*r)}`,`x = ${N(h+r)} only`],null),[`${lin(h)} = ±${r}`,`<b>x = ${N(h-r)} or x = ${N(h+r)}</b>`]); },
 ()=>{ const b=pick([2,4,6,8,10,12,14,-2,-4,-6,-8,-10]); return P("Completing the Square",`What number must be added to x${S2}${sg(b)}x to complete the square?`,(b/2)**2,[b/2,b,b*b],[`Half of ${N(b)} is ${N(b/2)}`,`(${N(b/2)})${S2} = <b>${(b/2)**2}</b>`]); },
 ()=>{ const h=nz(-5,5), k=pick([2,3,5,6,7,10,11]); const b=2*h, c=h*h-k; return PS("Completing the Square",`Solve x${S2}${sg(b)}x${c?sg(c):""} = 0 by completing the square.`,`x = ${N(-h)} ± √${k}`,uniq([`x = ${N(h)} ± √${k}`,`x = ${N(-h)} ± ${k}`,`x = ${N(-h)} ± √${k+2*h*h}`],null,[`x = ${N(-h)} ± √${k+1}`]),[`x${S2}${sg(b)}x = ${N(-c)}`,`Add ${h*h}: (${lin(-h)})${S2} = ${k}`,`<b>x = ${N(-h)} ± √${k}</b>`]); },
 ()=>{ const h=nz(-6,6), r=R(1,8); const b=2*h, c=h*h-r*r; return P("Completing the Square",`Complete the square to solve x${S2}${sg(b)}x${c?sg(c):""} = 0. What is the larger solution?`,-h+r,[-h-r,h+r,r],[`(${lin(-h)})${S2} = ${r*r}`,`x = ${N(-h)} ± ${r}`,`Larger: <b>${N(-h+r)}</b>`]); },
 ()=>{ let a,b,c,D; do{ a=pick([1,2,3]); b=R(-7,7); c=nz(-6,6); D=b*b-4*a*c; }while(D<=0||isSq(D)); const r=qRoots(a,b,c); const w1=qRoots(a,-b,c).txt, w2=`x = (${N(-b)} ± √${D})/${a}`, w3=`x = (${N(b)} ± √${D+8*a*c})/${2*a}`; return PS("Quadratic Formula",`Solve ${poly([a,b,c])} = 0.`,r.txt,uniq([w1,w2,w3],r.txt,[`x = (${N(-b)} ± √${D+4})/${2*a}`]),[`a = ${a}, b = ${N(b)}, c = ${N(c)}`,`D = ${D}`,`<b>${r.txt}</b>`]); },
 ()=>{ const a=pick([1,2,3,-2]), b=R(-8,8), c=R(-6,6); const D=b*b-4*a*c; return P("Discriminant",`What is the discriminant of ${poly([a,b,c])} = 0?`,D,[b*b+4*a*c,b-4*a*c,-D],[`D = b${S2} − 4ac = ${N(b*b)} − 4(${N(a)})(${N(c)})`,`= <b>${N(D)}</b>`]); },
 ()=>{ const a=pick([1,2,3,1]), b=R(-8,8), c=R(-6,8); const D=b*b-4*a*c; const ans=D>0?(isSq(D)?"2 rational solutions":"2 irrational solutions"):D===0?"1 real (double) solution":"2 complex solutions"; return PS("Discriminant",`Describe the solutions of ${poly([a,b,c])} = 0.`,ans,["2 rational solutions","2 irrational solutions","1 real (double) solution","2 complex solutions"].filter(x=>x!==ans),[`D = ${N(D)}`,`<b>${ans}</b>`]); },
 ()=>{ const p=nz(-8,8), q=nz(-8,8); if(p===q) return null; const c=[1,-(p+q),p*q]; return PS("Factoring",`Solve ${poly(c)} = 0 by factoring.`,`x = ${N(Math.min(p,q))} or x = ${N(Math.max(p,q))}`,uniq([`x = ${N(-Math.max(p,q))} or x = ${N(-Math.min(p,q))}`,`x = ${N(p*q)} or x = 1`,`x = ${N(p+q)} or x = 0`],null),[`(${lin(p)})(${lin(q)}) = 0`,`<b>x = ${N(p)} or x = ${N(q)}</b>`]); },
 ()=>{ const a=pick([2,3,5]), p=nz(-5,5), q=nz(-6,6); if(gcd(p,a)!==1) return null; const Pq=mulP([a,-p],[1,-q]); return PS("Factoring",`Solve ${poly(Pq)} = 0.`,`x = ${F(p,a)} or x = ${N(q)}`,uniq([`x = ${F(-p,a)} or x = ${N(-q)}`,`x = ${N(p)} or x = ${N(q)}`,`x = ${F(a,p)} or x = ${N(q)}`],null),[`(${a}x ${p>0?"−":"+"} ${Math.abs(p)})(${lin(q)}) = 0`,`<b>x = ${F(p,a)} or x = ${N(q)}</b>`]); },
 ()=>{ const k=R(2,12), a=pick([1,4,9]); const ca=Math.sqrt(a); return PS("Special Products",`Solve ${a===1?"":a}x${S2} − ${k*k} = 0.`,`x = ±${F(k,ca)}`,[`x = ${F(k,ca)} only`,`x = ±${F(k*k,ca)}`,`x = ±${F(k,a)}`].filter(x=>x!==`x = ±${F(k,ca)}`),[`Difference of squares: (${ca===1?"":ca}x − ${k})(${ca===1?"":ca}x + ${k}) = 0`,`<b>x = ±${F(k,ca)}</b>`]); },
 ()=>{ const r=nz(-7,7); return P("Special Products",`Solve x${S2}${sg(-2*r)}x + ${r*r} = 0.`,r,[-r,2*r,r*r],[`Perfect square trinomial: (${lin(r)})${S2} = 0`,`Double root: <b>x = ${N(r)}</b>`]); },
 ()=>{ const a=nz(-6,6), k=pick([1,4,9,16,25]); const Pp=[1,-a,-k,a*k], s=Math.sqrt(k); return PS("Grouping",`Solve ${poly(Pp)} = 0 by grouping.`,`x = ${N(a)}, ±${s}`,uniq([`x = ${N(-a)}, ±${s}`,`x = ${N(a)}, ±${k}`,`x = ${N(a)}, ${s}`],null),[`x${S2}(${lin(a)}) − ${k}(${lin(a)}) = 0`,`(${lin(a)})(x − ${s})(x + ${s}) = 0`,`<b>x = ${N(a)}, ±${s}</b>`]); },
 ()=>{ const k=R(1,6), s=pick([1,-1]); return P("Sum & Difference of Cubes",`What is the real solution of x${S3} ${s>0?"+":"−"} ${k**3} = 0?`,-s*k,[s*k,k*k,-s*k*k],[`${s>0?"Sum":"Difference"} of cubes: (x ${s>0?"+":"−"} ${k})(x${S2} ${s>0?"−":"+"} ${k}x + ${k*k}) = 0`,`Linear factor: <b>x = ${N(-s*k)}</b>; the quadratic factor gives 2 complex solutions.`]); },
 ()=>{ const k=R(1,4); const qr=qRoots(1,k,k*k); return PS("Sum & Difference of Cubes",`Solve x${S3} − ${k**3} = 0 (all solutions).`,`x = ${k}, ${qr.txt.replace("x = ","")}`,uniq([`x = ${k} only`,`x = ±${k}`,`x = ${k}, ${qRoots(1,-k,k*k).txt.replace("x = ","")}`],null),[`(x − ${k})(x${S2} + ${k}x + ${k*k}) = 0`,`x${S2} + ${k}x + ${k*k} = 0: ${qr.txt}`,`<b>x = ${k}, ${qr.txt.replace("x = ","")}</b>`]); },
 ()=>{ const u1=pick([1,4,9,16]), u2=pick([4,9,16,25,36]); if(u1===u2) return null; const s1=Math.sqrt(u1), s2=Math.sqrt(u2); return PS("Quadratic Form",`Solve x${S4}${sg(-(u1+u2))}x${S2} + ${u1*u2} = 0.`,`x = ±${s1}, ±${s2}`,uniq([`x = ${u1}, ${u2}`,`x = ±${u1}, ±${u2}`,`x = ${s1}, ${s2}`],null),[`Let u = x${S2}: (u − ${u1})(u − ${u2}) = 0`,`x${S2} = ${u1} or x${S2} = ${u2}`,`<b>x = ±${s1}, ±${s2}</b>`]); },
 ()=>{ const u1=pick([1,4,9]), u2=pick([1,4,9]); return P("Quadratic Form",`${poly([1,0,u1-u2,0,-u1*u2])} = 0. How many real solutions are there?`,2,[4,0,1],[`Let u = x${S2}: (u − ${u1})(u + ${u2}) = 0`,`x${S2} = ${u1} gives 2 real; x${S2} = −${u2} gives 2 imaginary`,`<b>2 real solutions</b>`]); },
 ()=>{ const g=genRZ(1), Pp=g.P; const c=rzCands(Pp); return P("Rational Zero Theorem",`How many different possible rational zeros (±p/q) does P(x) = ${poly(Pp)} have?`,c.length*2,[c.length,divs(Pp[Pp.length-1]).length*2,c.length*2+2],[`p: ${divs(Pp[Pp.length-1]).join(", ")};  q: ${divs(Pp[0]).join(", ")}`,`±p/q: ${c.join(", ")}`,`<b>${c.length*2}</b>`]); },
 ()=>{ const g=genRZ(0), Pp=g.P; const r=Math.max(...g.roots); return P("Rational Zero Theorem",`All zeros of P(x) = ${poly(Pp)} are integers. What is the largest zero?`,r,[r+1,-r||2,Pp[Pp.length-1]],[`Candidates: ${rzCands(Pp).join(", ")}`,`Test with synthetic division: the zeros are ${g.roots.map(N).join(", ")}`,`Largest: <b>${N(r)}</b>`]); },
 ()=>{ const g=genRZ(1), Pp=g.P; const ans=`x = ${g.roots.map(FX).sort().join(", ")}`; return PS("Rational Zero Theorem",`Find all zeros of P(x) = ${poly(Pp)}.`,ans,uniq([`x = ${g.roots.map(z=>FX(-z)).join(", ")}`,`x = ${g.roots.map(z=>FX(z*2)).join(", ")}`,`x = ${g.roots.slice(0,2).map(FX).join(", ")}`],ans),[`±p/q: ${rzCands(Pp).join(", ")}`,`Test and divide until a quadratic is left.`,`<b>${ans}</b>`]); },
 ()=>{ const g=genRZ(0), Pp=g.P, r=g.roots[0], s=synth(Pp,r); return PS("Synthetic Division",`(${lin(r)}) is a factor of ${poly(Pp)}. What is the depressed (quotient) polynomial?`,poly(s.slice(0,-1)),uniq([poly(synth(Pp,-r).slice(0,-1)),poly([s[0],-s[1],s[2]]),poly([s[0],s[1],-s[2]])],poly(s.slice(0,-1))),[`Synthetic division by ${N(r)}: ${s.map(N).join("  ")}`,`<b>${poly(s.slice(0,-1))}</b>`]); },
 ()=>{ const g=genAP(), Pp=g.P, z=g.rs[0], a=Math.floor(z); const ans=`between ${N(a)} and ${N(a+1)}`; return PS("Approximating Zeros",`P(x) = ${poly(Pp)}. Between which consecutive integers is ${g.rs.length>1?"a":"the"} zero${g.rs.length>1?" from this list":""}?`,ans,[`between ${N(a+1)} and ${N(a+2)}`,`between ${N(a-1)} and ${N(a)}`,`between ${N(a+2)} and ${N(a+3)}`].filter(x=>!g.rs.some(r=>`between ${N(Math.floor(r))} and ${N(Math.floor(r)+1)}`===x)).slice(0,3),[`P(${N(a)}) = ${N(evalP(Pp,a))}, P(${N(a+1)}) = ${N(evalP(Pp,a+1))}`,`Opposite signs: <b>${ans}</b> (IVT)`]); },
 ()=>{ const g=genAP(), Pp=g.P, z=g.rs[0]; return P("Approximating Zeros",`P(x) = ${poly(Pp)} has a zero between ${N(Math.floor(z))} and ${N(Math.floor(z)+1)}. Approximate it to the nearest tenth.`,r1(z),[r1(z)+0.1,r1(z)-0.1,Math.floor(z)+0.5],[`Table with steps of 0.1: P(${(Math.floor(z*10)/10).toFixed(1).replace("-","−")}) = ${f2(evalP(Pp,Math.floor(z*10)/10))}, P(${(Math.ceil(z*10)/10).toFixed(1).replace("-","−")}) = ${f2(evalP(Pp,Math.ceil(z*10)/10))}`,`The zero is ${z.toFixed(3).replace("-","−")}: <b>x ≈ ${N(r1(z))}</b>`],{tol:0.051}); },
 ()=>{ const n=R(3,7); return P("Complex Zeros",`How many zeros (real and complex, counting multiplicity) does a polynomial of degree ${n} have?`,n,[n-1,n+1,2*n],[`Fundamental Theorem of Algebra`,`<b>${n}</b>`]); },
 ()=>{ const a=nz(-5,5), b=R(1,6); const z=`${N(a)} + ${b===1?"":b}i`, ans=`${N(a)} − ${b===1?"":b}i`; return PS("Complex Zeros",`A polynomial with real coefficients has the zero ${z}. Which must also be a zero?`,ans,[`${N(-a)} + ${b===1?"":b}i`,`${N(-a)} − ${b===1?"":b}i`,`${N(b)} + ${Math.abs(a)===1?"":Math.abs(a)}i`],[`Non-real zeros come in conjugate pairs a ± bi.`,`<b>${ans}</b>`]); }
];
const chal=[
 ()=>{ const a=pick([2,3,4]), h=nz(-4,4), k=pick([2,3,5,6,7]); const Pp=[a,2*a*h,a*(h*h-k)]; return PS("Completing the Square",`Solve ${poly(Pp)} = 0 by completing the square.`,`x = ${N(-h)} ± √${k}`,uniq([`x = ${N(h)} ± √${k}`,`x = ${N(-h)} ± √${a*k}`,`x = ${N(-a*h)} ± √${k}`],null,[`x = ${N(-h)} ± ${k}`]),[`Divide by ${a}: x${S2}${sg(2*h)}x${sg(h*h-k)} = 0`,`x${S2}${sg(2*h)}x = ${N(k-h*h)}; add ${h*h}: (${lin(-h)})${S2} = ${k}`,`<b>x = ${N(-h)} ± √${k}</b>`]); },
 ()=>{ const h=nz(-5,5), k=pick([1,4,9,2,3]); const b=2*h, c=h*h+k; const im=isSq(k)?`${Math.sqrt(k)===1?"":Math.sqrt(k)}i`:`i√${k}`; return PS("Completing the Square",`Solve x${S2}${sg(b)}x + ${c} = 0.`,`x = ${N(-h)} ± ${im}`,uniq([`x = ${N(h)} ± ${im}`,`x = ${N(-h)} ± ${isSq(k)?Math.sqrt(k):"√"+k}`,`x = ${N(-h)} ± ${isSq(k)?Math.sqrt(k)*2:2}i`],null),[`x${S2}${sg(b)}x = ${N(-c)}; add ${h*h}: (${lin(-h)})${S2} = ${N(-k)}`,`${lin(-h)} = ±${im}`,`<b>x = ${N(-h)} ± ${im}</b>`]); },
 ()=>{ let a,b,c,D; do{ a=pick([2,3,4,5]); b=R(-6,6); c=R(1,8); D=b*b-4*a*c; }while(D>=0); const r=qRoots(a,b,c); return PS("Quadratic Formula",`Solve ${poly([a,b,c])} = 0.`,r.txt,uniq([qRoots(a,-b,c).txt,`x = (${N(-b)} ± √${-D})/${2*a}`,`x = (${N(b)} ± i√${-D})/${2*a}`],r.txt,[`x = ${N(-b)} ± i√${-D}`]),[`D = ${N(D)} &lt; 0: complex solutions`,`<b>${r.txt}</b>`]); },
 ()=>{ const u1=pick([4,9,16,2,3]), u2=pick([-1,-4,-9,-2]); const Pp=[1,0,-(u1+u2),0,u1*u2]; const rr=isSq(u1)?`±${Math.sqrt(u1)}`:`±√${u1}`, ii=isSq(-u2)?`±${Math.sqrt(-u2)===1?"":Math.sqrt(-u2)}i`:`±i√${-u2}`; const ans=`x = ${rr}, ${ii}`; return PS("Quadratic Form",`Solve ${poly(Pp)} = 0 (all solutions).`,ans,uniq([`x = ${rr}`,`x = ${rr}, ${isSq(-u2)?"±"+Math.sqrt(-u2):"±√"+(-u2)}`,`x = ${u1}, ${N(u2)}`],ans),[`u = x${S2}: (u − ${u1})(u + ${-u2}) = 0`,`x${S2} = ${u1}: ${rr};  x${S2} = ${N(u2)}: ${ii}`,`<b>${ans}</b>`]); },
 ()=>{ const g=genRZ(2), Pp=g.P; const qtxt=g.quad>0?`±√${g.quad}`:`±${isSq(-g.quad)?(Math.sqrt(-g.quad)===1?"":Math.sqrt(-g.quad))+"i":"i√"+(-g.quad)}`; const ans=`x = ${FX(g.roots[0])}, ${FX(g.roots[1])}, ${qtxt}`; return PS("Rational Zero Theorem",`Find all zeros of P(x) = ${poly(Pp)}.`,ans,uniq([`x = ${FX(g.roots[0])}, ${FX(g.roots[1])}`,`x = ${FX(-g.roots[0])}, ${FX(-g.roots[1])}, ${qtxt}`,`x = ${FX(g.roots[0])}, ${FX(g.roots[1])}, ±${Math.abs(g.quad)}`],ans),[`±p/q: ${rzCands(Pp).join(", ")}`,`Two rational zeros: ${FX(g.roots[0])} and ${FX(g.roots[1])}; after dividing them out, the quadratic factor is x${S2}${sg(-g.quad)} (times a constant)`,`<b>${ans}</b>`]); },
 ()=>{ const g=genAP(), Pp=g.P, z=g.rs[g.rs.length-1]; return P("Approximating Zeros",`Approximate the largest real zero of P(x) = ${poly(Pp)} to the nearest hundredth.`,r2(z),[r2(z)+0.01,r2(z)-0.01,r1(z)],[`Sign change between ${N(Math.floor(z))} and ${N(Math.floor(z)+1)}`,`Zoom in to tenths, then hundredths.`,`x ≈ ${z.toFixed(4).replace("-","−")}: <b>${N(r2(z))}</b>`],{tol:0.0051}); },
 ()=>{ const a=nz(-3,3), b=R(1,3), r=nz(-4,4); const Pp=mulP([1,-r],[1,-2*a,a*a+b*b]); const ans=poly(Pp); return PS("Complex Zeros",`Which polynomial with real coefficients has zeros ${N(r)} and ${N(a)} + ${b===1?"":b}i (and leading coefficient 1)?`,ans,uniq([poly(mulP([1,r],[1,-2*a,a*a+b*b])),poly(mulP([1,-r],[1,2*a,a*a+b*b])),poly(mulP([1,-r],[1,-2*a,a*a-b*b]))],ans),[`${N(a)} − ${b===1?"":b}i  is also a zero: (${lin(a)})${S2} + ${b*b} = ${poly([1,-2*a,a*a+b*b])}`,`Multiply by ${lin(r)}: <b>${ans}</b>`]); },
 ()=>{ const r1_=nz(-4,4), r2_=nz(-4,4), r3_=nz(-4,4); const Pp=fromRoots([r1_,r2_,r3_]); return P("Writing Equations",`Write P(x) = x${S3} + bx${S2} + cx + d with zeros ${N(r1_)}, ${N(r2_)} and ${N(r3_)}. What is d?`,Pp[3],[-Pp[3],Pp[2],r1_*r2_*r3_],[`P(x) = (${lin(r1_)})(${lin(r2_)})(${lin(r3_)}) = ${poly(Pp)}`,`<b>d = ${N(Pp[3])}</b>`]); }
];
const cleanW=p=>{ const st=x=>String(x).replace(/<[^>]+>/g,"").trim(); const seen=new Set([st(p.a)]); const w=[]; for(const x of p.w){ const k=st(x); if(!seen.has(k)){ seen.add(k); w.push(x); } }
  if(typeof p.v==="number"){ const step=Number.isInteger(p.v)?1:(p.tol&&p.tol<0.01?0.01:0.1); for(const d of [1,-1,2,-2,3,-3,4,5]){ if(w.length>=3) break; const c=N(Math.round((p.v+d*step)*100)/100); if(!seen.has(c)){ seen.add(c); w.push(c); } } }
  p.w=w.slice(0,3); return p; };
const wrap=f=>()=>{ for(let i=0;i<60;i++){ try{ const p=f(); if(p&&p.q){ cleanW(p); if(p.w.length>=3) return p; } }catch(e){} } return cleanW(f()); };
if(window.A2PRO&&A2PRO._test&&A2PRO._test.G) A2PRO._test.G.solve={sat:sat.map(wrap),chal:chal.map(wrap)};

/* ===================== page ===================== */
const PRAC=()=>window.A2PRO?`<div class="fx-lead"><p>New problems every time for each method, with full solutions. Pick a method (topic), then <b>Multiple choice</b>, <b>Deck</b> or <b>Type the answer</b>.</p></div><div class="sv-pr">${A2PRO.boxHTML("solve","sat")}</div>`:"";
const CHAL=()=>window.A2PRO?`<div class="fx-lead"><p>Harder problems: a ≠ 1, complex solutions, quartics, rational zeros with fractions, approximations to the hundredth, writing equations from zeros.</p></div><div class="sv-pr">${A2PRO.boxHTML("solve","chal")}</div>`:"";
const css=`.sv-cs{font:700 26px 'Caveat',cursive;color:#1b2a41;line-height:1.35;border:1.5px dashed #9aa7b8;padding:8px 14px;background:#fbfcfe}.sv-add{color:#1f4fd1}
.sv-big{font-size:24px;font-weight:600;border:1.5px solid #111;padding:10px 14px;background:#fffbe8;display:inline-block}
.sv-t{border-collapse:collapse;font-size:16px;flex:1 1 320px}.sv-t th,.sv-t td{border:1px solid #bbb;padding:4px 8px;text-align:left}.sv-t th{background:#f4f4f4}
.sv-k{font-weight:700;color:#1f4fd1}
.sv-vt{border-collapse:collapse;margin:6px 0;font-size:15.5px;display:block;overflow-x:auto;max-width:100%}.sv-vt th,.sv-vt td{border:1px solid #bbb;padding:3px 7px;text-align:center;white-space:nowrap}.sv-vt th{background:#f4f4f4}
.sv-vt.sm{font-size:14px}.sv-vt td.neg{color:#b3261e}.sv-vt td.pos{color:#137333}
.sv-pr .pr>.lead2{display:none}`;
const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
window.A2SOLVE={
  count:()=>Object.keys(SM).length*2+sat.length+chal.length,
  tip:()=>`${Object.keys(SM).length} methods · type-in practice · ${sat.length+chal.length} problem types`,
  lab:k=>({cts:"cs",sqr:"cs",rzt:"rz",approx:"ap"})[k]?labHTML(({cts:"cs",sqr:"cs",rzt:"rz",approx:"ap"})[k]):"",
  subs:()=>[["start","Method Flowchart: Which Method When?",Object.keys(SM).length+" methods",FLOW(),"Method Flowchart"],
    ["sq","Square Roots & Completing the Square","7 examples",SQ(),"Completing the Square"],
    ["sqp","Completing the Square Practice: Type in the Boxes","6 problems",setHTML("cs","Complete the square step by step."),"Completing the Square Practice"],
    ["qf","Quadratic Formula & Discriminant","8 examples",QF(),"Quadratic Formula"],
    ["fac","Solving by Factoring: GCF, Trinomials, Grouping, Cubes","8 examples",FAC(),"Factoring"],
    ["qform","Quadratic Form (u-Substitution)","4 examples",QFORM(),"Quadratic Form"],
    ["rzt","Rational Zero Theorem & Synthetic Division","3 examples",RZT(),"Rational Zeros"],
    ["rztp","Rational Zeros Practice: Type in the Boxes","6 problems",setHTML("rz","Find a rational zero, divide, then solve the quotient."),"Rational Zeros Practice"],
    ["approx","Approximating Zeros (Tables & the Intermediate Value Theorem)","3 examples",APX(),"Approximating Zeros"],
    ["apxp","Approximating Practice: Type in the Boxes","4 problems",setHTML("ap","Find the sign change, then zoom in."),"Approximating Practice"],
    ["prac","Practice by Method: MCQ · Deck · Type",sat.length+" problem types",PRAC(),"Practice by Method"],
    ["chal","★ Challenge: MCQ · Deck · Type",chal.length+" problem types",CHAL(),"Challenge"]],
  lead:()=>`<p class="lead2 fx-lead" style="font-style:normal">Every method for solving quadratic and polynomial equations in one place: square roots, factoring, completing the square, the quadratic formula and discriminant, grouping, sums and differences of cubes, quadratic form, the Rational Zero Theorem with synthetic division, approximating zeros, and complex zeros. Open the folder for the flowchart, lessons, type-in practice and new problems every time.</p>`,
  _t:{EX,SM,sat,chal,genCS,csExpect,genRZ,genAP,qRoots,KIND}
};
})();
