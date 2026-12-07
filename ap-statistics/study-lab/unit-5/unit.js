/* Unit 5 study lab: sampling distributions */
(function(){
const L=window.LAB, {rnd,pick,fmt,fr,rnorm,mean,sdev,pnorm,normalcdf,dnorm,fig,histogram,curve,normalCurve,$}=L;
const POP={skew:()=>-12*Math.log(Math.random()), unif:()=>60*Math.random(), bim:()=>Math.random()<.5?15+4*rnorm():45+4*rnorm(), norm:()=>30+8*rnorm()};
function dart(bias,vari,label){ let s=`<svg viewBox="0 0 200 220" role="img" aria-label="${label}">`; [80,60,40,20].forEach((r,i)=>{ s+=`<circle cx="100" cy="100" r="${r}" style="fill:${i%2?"#fff":"#f3efe4"};stroke:#999"/>`; }); s+=`<circle cx="100" cy="100" r="4" style="fill:#111"/>`;
  for(let i=0;i<14;i++){ const x=100+bias[0]+vari*rnorm(), y=100+bias[1]+vari*rnorm(); s+=`<circle cx="${x}" cy="${y}" r="4.5" style="fill:var(--acc)"/>`; }
  return s+`<text x="100" y="212" text-anchor="middle" font-size="14" font-weight="600">${label}</text></svg>`; }
const figs={
  three:()=>{ const pop=Array.from({length:3000},POP.skew), samp=Array.from({length:40},POP.skew), sd=Array.from({length:1000},()=>mean(Array.from({length:40},POP.skew)));
    return `${fig(histogram(pop,{lo:0,hi:70,bins:14,H:150,lab:"Population: wait times (skewed right)"}))}${fig(histogram(samp,{lo:0,hi:70,bins:14,H:150,lab:"One sample (n = 40): looks like the population"}))}${fig(histogram(sd,{lo:0,hi:70,bins:28,H:150,fill:"var(--ca)",lab:"Sampling distribution of x̄ (n = 40): normal, narrow"}))}`; },
  dart:()=>`<div class="grid4" style="grid-template-columns:1fr 1fr">${fig(dart([0,0],8,"unbiased, low variability"))}${fig(dart([0,0],30,"unbiased, high variability"))}${fig(dart([35,-20],8,"biased, low variability"))}${fig(dart([35,-20],30,"biased, high variability"))}</div><p class="cap">Bullseye = parameter; each dot = the statistic from one sample.</p>`,
  phatfig:()=>fig(normalCurve(0.3,0.0374,{shade:[[0.35,1]],marks:[{x:0.35,label:"0.35"}],lab:"p̂ (n = 150, p = 0.30)"})),
  xbarfig:()=>{ const o={lo:484,hi:516,lab:"fill (mL)",tk:[488,492,496,500,504,508,512]}; return fig(curve({...o,f:x=>dnorm(x,500,4),shade:[[480,498]],note:"one bottle: SD 4"}))+fig(curve({...o,f:x=>dnorm(x,500,1),shade:[[480,498]],note:"x̄ of 16 bottles: SD 1"}))+`<p class="cap">Same mean, much smaller spread for averages.</p>`; }
};
function ready(){
  let popData=null;
  const crun=go=>{ const k=$("#cPop").value, n=+$("#cN").value; popData=Array.from({length:4000},POP[k]); const mu=mean(popData), sg=sdev(popData);
    $("#cPopFig").innerHTML=histogram(popData,{lo:0,hi:70,bins:28,H:170,marks:[{x:mu,label:"μ"}]});
    if(go){ const xb=Array.from({length:2000},()=>mean(Array.from({length:n},POP[k]))); $("#cSamp").innerHTML=histogram(xb,{lo:0,hi:70,bins:40,H:170,fill:"var(--ca)",marks:[{x:mean(xb),label:"mean of x̄"}]});
      $("#cOut").innerHTML=`Population: μ = ${fmt(mu,2)}, σ = ${fmt(sg,2)}.<br>Sampling distribution of x̄ (n = ${n}): mean = <b>${fmt(mean(xb),2)}</b> (≈ μ), SD = <b>${fmt(sdev(xb),3)}</b> vs. σ/√n = ${fmt(sg/Math.sqrt(n),3)}.<br>${n>=30||k==="norm"?"The shape is approximately normal"+(k==="norm"?" (normal population: any n works).":" because n ≥ 30 (CLT)."):"n is small and the population isn't normal, so the shape still looks like the population. Increase n to 30+."}`; } };
  $("#cGo").onclick=()=>crun(true); $("#cPop").addEventListener("input",()=>crun(true)); $("#cN").addEventListener("change",()=>crun(true)); crun(true);
  const prun=()=>{ const p=+$("#pP").value, n=+$("#pN").value, sims=Array.from({length:2000},()=>{ let c=0; for(let i=0;i<n;i++) if(Math.random()<p) c++; return c/n; }), sd=Math.sqrt(p*(1-p)/n), ok=n*p>=10&&n*(1-p)>=10;
    $("#pFig").innerHTML=histogram(sims,{lo:0,hi:1,bins:Math.min(50,n+1),H:200,fill:"var(--ca)",marks:[{x:p,label:"p"}],lab:"p̂ from 2,000 samples"});
    $("#pOut").innerHTML=`Mean of p̂ = ${fmt(mean(sims),3)} (theory: p = ${p})<br>SD of p̂ = ${fmt(sdev(sims),4)} (theory: √(p(1−p)/n) = <b>${fmt(sd,4)}</b>)<br>np = ${fmt(n*p,1)}, n(1 − p) = ${fmt(n*(1-p),1)} → <span class="verdict ${ok?"y":"n"}">${ok?"Large Counts met: the sampling distribution of p̂ is approximately normal":"Large Counts NOT met: the shape may be skewed"}</span>`; };
  ["#pP","#pN"].forEach(s=>$(s).addEventListener("input",prun)); prun();
}
const T3=0.003;
const gens={
  phat:{name:"Sampling distribution of p̂", make(){
    const [ctx,N]=pick([["adults in a large city who own a bike",500000],["students at a school of 3,000 who have a part-time job",3000],["voters in a state who support a bond",2000000],["phone owners who use a screen protector",1000000]]);
    const p=rnd(10,80)/100, n=pick([40,60,80,100,150,200,250]), sd=Math.sqrt(p*(1-p)/n), c=+(p+pick([-1,1])*rnd(5,20)/10*sd).toFixed(2), above=c>p;
    const pr=above?1-pnorm((c-p)/sd):pnorm((c-p)/sd), lc=n*p>=10&&n*(1-p)>=10;
    return {tag:"p̂", title:`${Math.round(p*100)}% of ${ctx}. An SRS of ${n} is taken.`, stem:"", parts:[
      {q:"Mean of the sampling distribution of p̂", a:p, sol:`μ<sub>p̂</sub> = p = <b>${p}</b>`},
      {q:"Standard deviation of p̂", a:sd, sol:`√(${p}·${fmt(1-p)}/${n}) = <b>${fmt(sd)}</b> (10%: ${n} ≤ ${N/10} ✓)`},
      {q:"Is the Large Counts condition met?", a:lc?"yes":"no", choices:["yes","no"], sol:`np = ${fmt(n*p,1)}, n(1−p) = ${fmt(n*(1-p),1)} → <b>${lc?"yes":"no"}</b>${lc?"":" (the normal model is not appropriate)"}`},
      {q:`P(p̂ ${above?">":"<"} ${c}) using the normal model`, a:pr, tol:T3, sol:`z = (${c} − ${p})/${fmt(sd)} = ${fmt((c-p)/sd,2)}; probability = <b>${fmt(pr)}</b>${fig(normalCurve(p,sd,{shade:above?[[c,2]]:[[-1,c]],marks:[{x:c,label:c}]}))}`}]}; }},
  xbar:{name:"Sampling distribution of x̄", make(){
    const [ctx,u,mu,sg]=pick([["Weights of apples","g",150,15],["Commute times","min",28,9],["Phone battery life","h",14,2.5],["Cereal boxes","g",510,8]]);
    const n=pick([4,9,16,25,36,49,64]), sd=sg/Math.sqrt(n), c=+(mu+pick([-1,1])*rnd(5,20)/10*sd).toFixed(1), above=c>mu, pr=above?1-pnorm((c-mu)/sd):pnorm((c-mu)/sd), pr1=above?1-pnorm((c-mu)/sg):pnorm((c-mu)/sg);
    return {tag:"x̄", title:`${ctx} are approximately normal with mean ${mu} ${u} and SD ${sg} ${u}. Take an SRS of n = ${n}.`, stem:"", parts:[
      {q:"Mean of x̄", a:mu, sol:`μ<sub>x̄</sub> = μ = <b>${mu}</b>`},
      {q:"SD of x̄", a:sd, sol:`σ/√n = ${sg}/√${n} = <b>${fmt(sd)}</b>`},
      {q:`P(x̄ ${above?">":"<"} ${c})`, a:pr, tol:T3, sol:`z = (${c} − ${mu})/${fmt(sd)} = ${fmt((c-mu)/sd,2)} → <b>${fmt(pr)}</b> (population normal, so the sampling distribution of x̄ is normal for any n)`},
      {q:`P(one randomly chosen value ${above?">":"<"} ${c})`, a:pr1, tol:T3, sol:`Use σ = ${sg} for one individual: z = ${fmt((c-mu)/sg,2)} → <b>${fmt(pr1)}</b>. Individuals vary more than averages.`}]}; }},
  clt:{name:"Central Limit Theorem and conditions", make(){
    const S=pick([{t:"The population of household incomes is strongly skewed right. n = 15.",a:"no",w:"Population not normal and n < 30: can't assume the sampling distribution of x̄ is approximately normal."},{t:"The population of household incomes is strongly skewed right. n = 50.",a:"yes",w:"n ≥ 30, so by the CLT the sampling distribution of x̄ is approximately normal."},{t:"Heights are approximately normal. n = 5.",a:"yes",w:"The population is normal, so the sampling distribution of x̄ is normal for any n."},{t:"Shape of the population is unknown. n = 12.",a:"no",w:"Unknown shape and small n: we can't assume normality."}]);
    const N=pick([300,1200,5000]), n=pick([20,50,100,200]), ten=n<=N/10, sd=rnd(4,20), m=pick([4,9,16]);
    return {tag:"Conditions", title:"Conditions for sampling distributions.", stem:"", parts:[
      {q:`${S.t} Can we use a normal model for x̄?`, a:S.a, choices:["yes","no"], sol:`<b>${S.a}</b>: ${S.w}`},
      {q:`Sampling ${n} without replacement from a population of ${N}. Is the 10% condition met?`, a:ten?"yes":"no", choices:["yes","no"], sol:`${n} ${ten?"≤":">"} ${N/10} → <b>${ten?"yes":"no"}</b>`},
      {q:`σ<sub>x̄</sub> = ${sd} for some n. By what factor does it shrink if n is multiplied by ${m}? (answer the divisor)`, a:Math.sqrt(m), sol:`SD ∝ 1/√n, so it is divided by √${m} = <b>${Math.sqrt(m)}</b>.`},
      {q:"Does increasing n change the mean of the sampling distribution of x̄?", a:"no", choices:["yes","no"], sol:"<b>No</b>: the mean is always μ; only the spread shrinks."}]}; }},
  diffp:{name:"Difference of two proportions", make(){
    const p1=rnd(30,75)/100, p2=+(p1-rnd(-10,20)/100).toFixed(2), n1=pick([80,100,120,150,200]), n2=pick([80,100,120,150,200]), mu=p1-p2, sd=Math.sqrt(p1*(1-p1)/n1+p2*(1-p2)/n2), pr=pnorm((0-mu)/sd);
    return {tag:"p̂₁ − p̂₂", title:`In town A, ${Math.round(p1*100)}% of adults recycle; in town B, ${Math.round(p2*100)}%. Independent SRSs: ${n1} from A, ${n2} from B.`, stem:"", parts:[
      {q:"Mean of p̂<sub>A</sub> − p̂<sub>B</sub>", a:mu, sol:`p<sub>A</sub> − p<sub>B</sub> = <b>${fmt(mu)}</b>`},
      {q:"SD of p̂<sub>A</sub> − p̂<sub>B</sub>", a:sd, sol:`√(${p1}·${fmt(1-p1)}/${n1} + ${p2}·${fmt(1-p2)}/${n2}) = <b>${fmt(sd)}</b>`},
      {q:"P(p̂<sub>A</sub> − p̂<sub>B</sub> &lt; 0): sample shows B higher", a:pr, tol:T3, sol:`z = (0 − ${fmt(mu)})/${fmt(sd)} = ${fmt(-mu/sd,2)} → <b>${fmt(pr)}</b>`}]}; }},
  diffx:{name:"Difference of two means", make(){
    const m1=rnd(60,80), s1=rnd(5,12), m2=m1-rnd(-3,8), s2=rnd(5,12), n1=pick([30,36,40,50]), n2=pick([30,36,40,50]), mu=m1-m2, sd=Math.sqrt(s1*s1/n1+s2*s2/n2), pr=pnorm((0-mu)/sd);
    return {tag:"x̄₁ − x̄₂", title:`Class 1 scores: mean ${m1}, SD ${s1}. Class 2 scores: mean ${m2}, SD ${s2}. Random samples of ${n1} and ${n2}.`, stem:"", parts:[
      {q:"Mean of x̄₁ − x̄₂", a:mu, sol:`${m1} − ${m2} = <b>${mu}</b>`},
      {q:"SD of x̄₁ − x̄₂", a:sd, sol:`√(${s1}²/${n1} + ${s2}²/${n2}) = <b>${fmt(sd)}</b>`},
      {q:"P(x̄₁ − x̄₂ &lt; 0)", a:pr, tol:T3, sol:`Both n ≥ 30 → approximately normal. z = ${fmt(-mu/sd,2)} → <b>${fmt(pr)}</b>`}]}; }}
};
L.init({key:"u5",figs,gens,ready});
})();
