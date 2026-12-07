/* Unit 6 study lab: inference for proportions */
(function(){
const L=window.LAB, {rnd,pick,fmt,fr,pnorm,qnorm,fig,normalCurve,$}=L;
function intervals(list,p,o={}){ const W=560,H=o.H||300,pad=30,lo=o.lo??Math.max(0,p-.25),hi=o.hi??Math.min(1,p+.25),xs=v=>pad+(v-lo)/(hi-lo)*(W-2*pad),n=list.length,dy=(H-40)/n;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="confidence intervals"><line x1="${xs(p)}" y1="5" x2="${xs(p)}" y2="${H-30}" style="stroke:#111;stroke-width:1.5"/>`;
  list.forEach(([a,b],i)=>{ const hit=a<=p&&p<=b, y=10+i*dy; s+=`<line x1="${xs(Math.max(lo,a))}" y1="${y}" x2="${xs(Math.min(hi,b))}" y2="${y}" style="stroke:${hit?"#2b5c9e":"var(--acc)"};stroke-width:${Math.max(1.2,Math.min(4,dy*.6))}"/>`; });
  [lo,(lo+p)/2,p,(p+hi)/2,hi].forEach(v=>{ s+=`<text x="${xs(v)}" y="${H-10}" text-anchor="middle" font-size="13">${fmt(v,3)}</text>`; });
  return s+"</svg>"; }
function sampleCI(p,n,C){ let x=0; for(let i=0;i<n;i++) if(Math.random()<p) x++; const ph=x/n, z=qnorm((1+C)/2), se=Math.sqrt(ph*(1-ph)/n); return [ph-z*se,ph+z*se]; }
const figs={
  cifig:()=>{ const L20=Array.from({length:25},()=>sampleCI(0.45,150,0.95)); return fig(intervals(L20,0.45,{H:260}))+`<p class="cap">25 intervals from 25 random samples (n = 150, p = 0.45). Blue capture p; red miss. In the long run about 95% capture it.</p>`; },
  pvfig:()=>fig(normalCurve(0,1,{shade:[[-5,-1.886]],marks:[{x:-1.886,label:"z = −1.886"}],note:"p-value = 0.0297",lab:"z (if H₀ is true)"}))
};
function ready(){
  const irun=()=>{ const p=+$("#iP").value, n=+$("#iN").value, C=+$("#iC").value, list=Array.from({length:100},()=>sampleCI(p,n,C)), hits=list.filter(([a,b])=>a<=p&&p<=b).length;
    $("#iFig").innerHTML=intervals(list,p,{H:360}); $("#iOut").innerHTML=`<b>${hits} of 100</b> intervals captured p = ${p} (expected about ${Math.round(C*100)}).<br>Average width: ${fmt(list.reduce((s,[a,b])=>s+(b-a),0)/100,4)}.<br><br>Try: raise the confidence level → wider intervals, more captures. Raise n → narrower intervals, same capture rate.${n*p<10||n*(1-p)<10?"<br><b>Large Counts fails here</b>: the capture rate can fall below the stated level.":""}`; };
  ["#iP","#iN","#iC"].forEach(s=>$(s).addEventListener("input",irun)); $("#iGo").onclick=irun; irun();
  const vrun=()=>{ const p0=+$("#vP0").value, n=+$("#vN").value, ph=+$("#vPh").value, A=$("#vA").value, al=+$("#vAl").value; if(!(p0>0&&p0<1&&n>0)){ $("#vOut").textContent="Check p₀ and n."; return; }
    const sd=Math.sqrt(p0*(1-p0)/n), z=(ph-p0)/sd, pv=A==="gt"?1-pnorm(z):A==="lt"?pnorm(z):2*(1-pnorm(Math.abs(z)));
    const sh=A==="gt"?[[ph,2]]:A==="lt"?[[-1,ph]]:[[-1,p0-Math.abs(ph-p0)],[p0+Math.abs(ph-p0),2]];
    $("#vFig").innerHTML=normalCurve(p0,sd,{shade:sh,marks:[{x:ph,label:"p̂ = "+ph}],lab:"p̂ if H₀ is true"});
    $("#vOut").innerHTML=`SD (using p₀) = √(${p0}·${fmt(1-p0)}/${n}) = ${fmt(sd)}<br>z = (${ph} − ${p0})/${fmt(sd)} = <b>${fmt(z,3)}</b><br>p-value = <b>${fmt(pv)}</b> (shaded area)<br>${pv<al?`<span class="verdict y">${fmt(pv)} &lt; ${al}: reject H₀</span>: convincing evidence for Hₐ.`:`<span class="verdict n">${fmt(pv)} ≥ ${al}: fail to reject H₀</span>: not convincing evidence for Hₐ.`}<br>${n*p0<10||n*(1-p0)<10?"<b>Warning:</b> np₀ or n(1−p₀) &lt; 10: the normal model isn't reliable.":""}`; };
  ["#vP0","#vN","#vPh","#vA","#vAl"].forEach(s=>$(s).addEventListener("input",vrun)); vrun();
}
const ZS={0.90:1.645,0.95:1.96,0.99:2.576};
const CTX=[["randomly selected students who have a part-time job"],["randomly selected adults who read a book last month"],["randomly selected customers who would recommend the store"],["randomly selected phones that need a repair within a year"]];
const gens={
  ci1:{name:"One-proportion z interval", make(){
    const n=pick([80,120,150,200,250,400,500]), x=rnd(Math.ceil(.15*n),Math.floor(.85*n)), ph=x/n, C=pick([0.90,0.95,0.99]), z=qnorm((1+C)/2), se=Math.sqrt(ph*(1-ph)/n), ctx=pick(CTX)[0];
    return {tag:"1-prop interval", title:`In a random sample of ${n} ${ctx.replace("randomly selected ","")}, ${x} said yes. Build a ${C*100}% confidence interval for the true proportion.`, stem:"", parts:[
      {q:"p̂", a:ph, sol:`${x}/${n} = <b>${fmt(ph)}</b>`},
      {q:"Standard error", a:se, tol:0.0006, sol:`√(${fmt(ph)}·${fmt(1-ph)}/${n}) = <b>${fmt(se)}</b>`},
      {q:"Critical value z*", a:z, tol:0.006, sol:`invNorm(${(1+C)/2}) = <b>${fmt(z,3)}</b>`},
      {q:"Lower bound", a:ph-z*se, tol:0.002, sol:`${fmt(ph)} − ${fmt(z,3)}(${fmt(se)}) = <b>${fmt(ph-z*se)}</b>`},
      {q:"Upper bound", a:ph+z*se, tol:0.002, sol:`${fmt(ph)} + ${fmt(z*se)} = <b>${fmt(ph+z*se)}</b>. We are ${C*100}% confident that the interval captures the true proportion of all such individuals.`}]}; }},
  size:{name:"Sample size for a margin of error", make(){
    const C=pick([0.90,0.95,0.99]), z=ZS[C], me=pick([0.02,0.03,0.04,0.05]), g=pick([0.5,0.2,0.3,0.6]), n1=Math.ceil((z/me)**2*g*(1-g)), n2=Math.ceil((z/me)**2*0.25);
    return {tag:"Sample size", title:`A pollster wants a ${C*100}% confidence interval with margin of error at most ${me}. (Use z* = ${z}.)`, stem:"", parts:[
      {q:`Minimum n using a prior estimate p̂ = ${g}`, a:n1, tol:1.01, sol:`n ≥ (${z}/${me})²(${g})(${fmt(1-g)}) = ${fmt((z/me)**2*g*(1-g),2)} → round up: <b>${n1}</b>`},
      {q:"Minimum n with no prior estimate", a:n2, tol:1.01, sol:`Use p̂ = 0.5: (${z}/${me})²(0.25) = ${fmt((z/me)**2*.25,2)} → <b>${n2}</b>`},
      {q:"To cut the margin of error in half, multiply n by", a:4, tol:0.01, sol:"ME ∝ 1/√n, so n must be <b>4</b> times as large."}]}; }},
  test1:{name:"One-proportion z test", make(){
    const p0=pick([0.2,0.25,0.3,0.4,0.5,0.6,0.75,0.8]), n=pick([100,150,200,250,300,400]), A=pick(["gt","lt","ne"]), shift=(A==="lt"?-1:A==="gt"?1:pick([-1,1]))*rnd(0,25)/10*Math.sqrt(p0*(1-p0)/n);
    const x=Math.round(n*(p0+shift)), ph=x/n, sd=Math.sqrt(p0*(1-p0)/n), z=(ph-p0)/sd, pv=A==="gt"?1-pnorm(z):A==="lt"?pnorm(z):2*(1-pnorm(Math.abs(z))), al=0.05;
    const sym={gt:">",lt:"<",ne:"≠"}[A];
    return {tag:"1-prop test", title:`H₀: p = ${p0}, Hₐ: p ${sym} ${p0}. In a random sample of ${n}, ${x} were successes. α = 0.05.`, stem:"", parts:[
      {q:"p̂", a:ph, sol:`${x}/${n} = <b>${fmt(ph)}</b>`},
      {q:"Test statistic z", a:z, tol:0.02, sol:`z = (${fmt(ph)} − ${p0})/√(${p0}·${fmt(1-p0)}/${n}) = (${fmt(ph-p0)})/${fmt(sd)} = <b>${fmt(z,3)}</b>`},
      {q:"p-value", a:pv, tol:0.004, sol:`${A==="ne"?"2 × ":""}P(Z ${A==="lt"?"<":">"} ${A==="ne"?fmt(Math.abs(z),3):fmt(z,3)}) = <b>${fmt(pv)}</b>${fig(normalCurve(p0,sd,{shade:A==="gt"?[[ph,2]]:A==="lt"?[[-1,ph]]:[[-1,p0-Math.abs(ph-p0)],[p0+Math.abs(ph-p0),2]],marks:[{x:ph,label:"p̂"}]}))}`},
      {q:"Decision at α = 0.05", a:pv<al?"reject H₀":"fail to reject H₀", choices:["reject H₀","fail to reject H₀"], sol:`${fmt(pv)} ${pv<al?"<":"≥"} 0.05 → <b>${pv<al?"reject H₀: convincing evidence for Hₐ":"fail to reject H₀: not convincing evidence for Hₐ"}</b>.`}]}; }},
  two:{name:"Two-proportion z test", make(){
    const n1=pick([100,120,150,200]), n2=pick([100,120,150,200]), p=rnd(25,60)/100, d=rnd(-2,12)/100, x1=Math.round(n1*(p+d)), x2=Math.round(n2*p), p1=x1/n1, p2=x2/n2, pc=(x1+x2)/(n1+n2), se=Math.sqrt(pc*(1-pc)*(1/n1+1/n2)), z=(p1-p2)/se, pv=1-pnorm(z);
    return {tag:"2-prop test", title:`Treatment: ${x1} of ${n1} improved. Control: ${x2} of ${n2} improved. Test H₀: p₁ = p₂ vs. Hₐ: p₁ &gt; p₂.`, stem:"", parts:[
      {q:"p̂₁ − p̂₂", a:p1-p2, sol:`${fmt(p1)} − ${fmt(p2)} = <b>${fmt(p1-p2)}</b>`},
      {q:"Pooled proportion p̂c", a:pc, sol:`(${x1} + ${x2})/(${n1} + ${n2}) = <b>${fmt(pc)}</b>`},
      {q:"Test statistic z", a:z, tol:0.02, sol:`${fmt(p1-p2)}/√(${fmt(pc)}·${fmt(1-pc)}·(1/${n1} + 1/${n2})) = <b>${fmt(z,3)}</b>`},
      {q:"p-value", a:pv, tol:0.004, sol:`P(Z &gt; ${fmt(z,3)}) = <b>${fmt(pv)}</b>`}]}; }},
  twoci:{name:"Two-proportion z interval", make(){
    const n1=pick([100,150,200]), n2=pick([100,150,200]), x1=rnd(.3*n1,.7*n1)|0, x2=rnd(.3*n2,.7*n2)|0, p1=x1/n1, p2=x2/n2, se=Math.sqrt(p1*(1-p1)/n1+p2*(1-p2)/n2), z=1.96, lo=p1-p2-z*se, hi=p1-p2+z*se;
    return {tag:"2-prop interval", title:`Sample 1: ${x1} of ${n1}. Sample 2: ${x2} of ${n2}. Build a 95% interval for p₁ − p₂.`, stem:"", parts:[
      {q:"Standard error", a:se, tol:0.0006, sol:`√(${fmt(p1)}·${fmt(1-p1)}/${n1} + ${fmt(p2)}·${fmt(1-p2)}/${n2}) = <b>${fmt(se)}</b>`},
      {q:"Lower bound", a:lo, tol:0.002, sol:`${fmt(p1-p2)} − 1.96(${fmt(se)}) = <b>${fmt(lo)}</b>`},
      {q:"Upper bound", a:hi, tol:0.002, sol:`<b>${fmt(hi)}</b>`},
      {q:"Is 'no difference' plausible?", a:lo<=0&&hi>=0?"yes":"no", choices:["yes","no"], sol:lo<=0&&hi>=0?"0 is inside the interval → <b>yes</b>, plausible.":"0 is not in the interval → <b>no</b>: convincing evidence of a difference."}]}; }},
  errs:{name:"Type I / Type II errors and power", make(){
    const S=pick([{h:"H₀: p = 0.10 (defect rate is OK), Hₐ: p > 0.10 (too many defects)",I:"concluding the defect rate is above 10% when it is actually 10%",II:"not concluding the defect rate is above 10% when it actually is"},{h:"H₀: p = 0.5 (a coin is fair), Hₐ: p ≠ 0.5",I:"concluding the coin is unfair when it is actually fair",II:"not concluding the coin is unfair when it actually is unfair"},{h:"H₀: p = 0.30 (old rate of satisfied users), Hₐ: p > 0.30 (new app is better)",I:"concluding the new app has a higher satisfaction rate when it doesn't",II:"not concluding the new app is better when it actually is"}]);
    const opts=L.shuffle([S.I,S.II]);
    return {tag:"Errors", title:S.h, stem:`<ol type="A"><li>${opts[0]}</li><li>${opts[1]}</li></ol>`, parts:[
      {q:"Which describes a Type I error?", a:opts[0]===S.I?"A":"B", choices:["A","B"], sol:`Type I = rejecting a true H₀: “${S.I}”.`},
      {q:"Which describes a Type II error?", a:opts[0]===S.II?"A":"B", choices:["A","B"], sol:`Type II = failing to reject a false H₀: “${S.II}”.`},
      {q:"If α = 0.05, what is P(Type I error)?", a:0.05, tol:0.0001, sol:"P(Type I) = α = <b>0.05</b>"},
      {q:"Increasing the sample size makes power…", a:"increase", choices:["increase","decrease","stay the same"], sol:"Larger n → less variability → <b>increase</b> in power (fewer Type II errors)."}]}; }}
};
L.init({key:"u6",figs,gens,ready});
})();
