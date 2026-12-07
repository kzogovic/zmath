/* Unit 7 study lab: inference for means */
(function(){
const L=window.LAB, {rnd,pick,fmt,rnorm,mean,sdev,pt,qt,dt,dnorm,fig,curve,histogram,table,$}=L;
const pval=(t,df,A)=>A==="gt"?1-pt(t,df):A==="lt"?pt(t,df):2*(1-pt(Math.abs(t),df));
const shade=(t,A)=>A==="gt"?[[t,9]]:A==="lt"?[[-9,t]]:[[-9,-Math.abs(t)],[Math.abs(t),9]];
function tz(df,C,extra={}){ const ts=qt((1+C)/2,df); return curve({f:x=>dt(x,df),lo:-5,hi:5,shade:[[-9,-ts],[ts,9]],marks:[{x:ts,label:"t* = "+fmt(ts,3)}],lab:`t (df = ${df}) shaded tails; compare with the normal`,...extra}); }
const figs={
  tz:()=>{ const f=x=>dt(x,3); let s=curve({f,lo:-5,hi:5,lab:"t (df = 3) vs. standard normal"}); const g=curve({f:x=>dnorm(x),lo:-5,hi:5}); return fig(s)+fig(g)+`<p class="cap">Top: t with df = 3. Bottom: standard normal. The t curve is lower in the middle and has fatter tails.</p>`; }
};
function ready(){
  const trun=()=>{ const df=+$("#tDf").value, C=+$("#tC").value, ts=qt((1+C)/2,df), zs=L.qnorm((1+C)/2);
    $("#tFig").innerHTML=tz(df,C); $("#tOut").innerHTML=`df = ${df}, ${C*100}% confidence<br>t* = <b>${fmt(ts,3)}</b> vs. z* = ${fmt(zs,3)}<br>Area beyond ±2 under t: ${fmt(2*(1-pt(2,df)),4)}; under normal: ${fmt(2*(1-L.pnorm(2)),4)}.<br><i>Small df → bigger t* → wider intervals. As df grows, t* → z*.</i>`; };
  ["#tDf","#tC"].forEach(s=>$(s).addEventListener("input",trun)); trun();
  const drun=()=>{ const d=($("#dIn").value.match(/-?\d*\.?\d+/g)||[]).map(Number), out=$("#dOut"); if(d.length<3){ out.textContent="Enter at least 3 numbers."; $("#dFig").innerHTML=""; return; }
    const n=d.length, m=mean(d), s=sdev(d), se=s/Math.sqrt(n), df=n-1, C=+$("#dC").value, ts=qt((1+C)/2,df), mu0=+$("#dMu").value, A=$("#dA").value, t=(m-mu0)/se, p=pval(t,df,A);
    $("#dFig").innerHTML=histogram(d,{marks:[{x:m,label:"x̄"}],H:180});
    out.innerHTML=`n = ${n}, x̄ = <b>${fmt(m,4)}</b>, s = <b>${fmt(s,4)}</b>, SE = s/√n = ${fmt(se,4)}, df = ${df}<br><b>${C*100}% interval:</b> ${fmt(m,4)} ± ${fmt(ts,3)}(${fmt(se,4)}) = (<b>${fmt(m-ts*se,4)}</b>, <b>${fmt(m+ts*se,4)}</b>)<br><b>Test</b> H₀: μ = ${mu0}, Hₐ: μ ${{ne:"≠",gt:">",lt:"<"}[A]} ${mu0}: t = (${fmt(m,4)} − ${mu0})/${fmt(se,4)} = <b>${fmt(t,3)}</b>, p-value = <b>${fmt(p,4)}</b><br>${n<30?"n &lt; 30: check the histogram for strong skew or outliers before using t.":"n ≥ 30: the Normal/Large Sample condition is met."}`; };
  ["#dIn","#dMu","#dA","#dC"].forEach(s=>$(s).addEventListener("input",drun)); drun();
}
const CTX=[["battery life of a phone model","hours",12,1.5],["weight of a bag of chips","grams",28,0.8],["time to finish a puzzle","minutes",14,3],["sleep on a school night","hours",7,1.2],["daily screen time","hours",5,1.6]];
const gens={
  tci:{name:"One-sample t interval", make(){
    const [ctx,u,mu,sg]=pick(CTX), n=pick([10,12,15,20,25,30,40]), xb=+(mu+rnorm()*sg/4).toFixed(2), s=+(sg*(0.8+0.4*Math.random())).toFixed(2), C=pick([0.90,0.95,0.99]), df=n-1, ts=qt((1+C)/2,df), se=s/Math.sqrt(n);
    return {tag:"t interval", title:`A random sample of ${n} measurements of the ${ctx}: x̄ = ${xb} ${u}, s = ${s} ${u}. Build a ${C*100}% confidence interval for μ.`, stem:"", parts:[
      {q:"df", a:df, tol:0.01, sol:`n − 1 = <b>${df}</b>`},
      {q:"Standard error", a:se, sol:`${s}/√${n} = <b>${fmt(se)}</b>`},
      {q:"t*", a:ts, tol:0.006, sol:`invT(${(1+C)/2}, ${df}) = <b>${fmt(ts,3)}</b>`},
      {q:"Lower bound", a:xb-ts*se, tol:Math.max(0.01,0.002*xb), sol:`${xb} − ${fmt(ts,3)}(${fmt(se)}) = <b>${fmt(xb-ts*se)}</b>`},
      {q:"Upper bound", a:xb+ts*se, tol:Math.max(0.01,0.002*xb), sol:`<b>${fmt(xb+ts*se)}</b>. We are ${C*100}% confident the interval captures the true mean ${ctx}.`}]}; }},
  ttest:{name:"One-sample t test", make(){
    const [ctx,u,mu,sg]=pick(CTX), n=pick([12,16,20,25,36]), A=pick(["gt","lt","ne"]), s=+(sg*(0.8+0.4*Math.random())).toFixed(2), se=s/Math.sqrt(n), xb=+(mu+(A==="lt"?-1:A==="gt"?1:pick([-1,1]))*rnd(0,28)/10*se).toFixed(2), t=(xb-mu)/se, df=n-1, p=pval(t,df,A);
    return {tag:"t test", title:`Claim: the mean ${ctx} is ${mu} ${u}. H₀: μ = ${mu}, Hₐ: μ ${{gt:">",lt:"<",ne:"≠"}[A]} ${mu}. A random sample of ${n}: x̄ = ${xb}, s = ${s}. α = 0.05.`, stem:"", parts:[
      {q:"Test statistic t", a:t, tol:0.02, sol:`(${xb} − ${mu})/(${s}/√${n}) = <b>${fmt(t,3)}</b>`},
      {q:"df", a:df, tol:0.01, sol:`<b>${df}</b>`},
      {q:"p-value", a:p, tol:0.004, sol:`<b>${fmt(p)}</b>${fig(curve({f:x=>dt(x,df),lo:-5,hi:5,shade:shade(t,A),marks:[{x:Math.max(-4.9,Math.min(4.9,t)),label:"t"}]}))}`},
      {q:"Decision", a:p<0.05?"reject H₀":"fail to reject H₀", choices:["reject H₀","fail to reject H₀"], sol:`${fmt(p)} ${p<0.05?"<":"≥"} 0.05 → <b>${p<0.05?"reject H₀: convincing evidence for Hₐ":"fail to reject H₀: not convincing evidence for Hₐ"}</b>.`}]}; }},
  paired:{name:"Paired t (differences)", make(){
    const n=rnd(6,9), before=Array.from({length:n},()=>rnd(55,85)), gain=rnd(1,5), after=before.map(b=>b+gain+rnd(-5,5)), d=after.map((a,i)=>a-before[i]), m=mean(d), s=sdev(d); if(s===0) return null; const t=m/(s/Math.sqrt(n)), p=1-pt(t,n-1);
    return {tag:"Paired", title:`${n} students took a test before and after a review session. Test Hₐ: μ<sub>diff</sub> &gt; 0 (after − before).`, stem:table(["Student",...before.map((_,i)=>i+1)],[["Before",...before],["After",...after]]), parts:[
      {q:"Mean difference x̄<sub>diff</sub>", a:m, sol:`Differences: ${d.join(", ")} → mean <b>${fmt(m)}</b>`},
      {q:"SD of the differences s<sub>diff</sub>", a:s, tol:Math.max(0.01,0.006*s), sol:`<b>${fmt(s)}</b>`},
      {q:"t", a:t, tol:0.03, sol:`${fmt(m)}/(${fmt(s)}/√${n}) = <b>${fmt(t,3)}</b>, df = ${n-1}`},
      {q:"p-value", a:p, tol:0.004, sol:`P(t<sub>${n-1}</sub> &gt; ${fmt(t,3)}) = <b>${fmt(p)}</b>`},
      {q:"Why paired and not two-sample?", a:"same students measured twice", choices:["same students measured twice","the samples are large","the data are normal"], sol:"Each 'after' score belongs to the same student as a 'before' score."}]}; }},
  twot:{name:"Two-sample t test", make(){
    const n1=pick([15,20,25,30,40]), n2=pick([15,20,25,30,40]), m2=rnd(60,80), m1=m2+rnd(-2,8), s1=rnd(6,14), s2=rnd(6,14), se=Math.sqrt(s1*s1/n1+s2*s2/n2), t=(m1-m2)/se, dfc=Math.min(n1,n2)-1, p=1-pt(t,dfc);
    return {tag:"2-sample t", title:`Group 1: n = ${n1}, x̄ = ${m1}, s = ${s1}. Group 2: n = ${n2}, x̄ = ${m2}, s = ${s2}. Test Hₐ: μ₁ &gt; μ₂.`, stem:"", parts:[
      {q:"Standard error", a:se, sol:`√(${s1}²/${n1} + ${s2}²/${n2}) = <b>${fmt(se)}</b>`},
      {q:"t", a:t, tol:0.02, sol:`(${m1} − ${m2})/${fmt(se)} = <b>${fmt(t,3)}</b>`},
      {q:"Conservative df = min(n₁, n₂) − 1", a:dfc, tol:0.01, sol:`<b>${dfc}</b>`},
      {q:"p-value using the conservative df", a:p, tol:0.004, sol:`P(t<sub>${dfc}</sub> &gt; ${fmt(t,3)}) = <b>${fmt(p)}</b> (the calculator's df gives a slightly smaller p-value)`}]}; }},
  choose:{name:"Choose the procedure", make(){
    const P=["one-sample t","paired t","two-sample t","one-proportion z","two-proportion z"];
    const S=L.shuffle([["Each of 20 drivers is timed on both a new and an old route.","paired t"],["Average height of 40 randomly chosen 10th graders vs. a claimed mean of 165 cm.","one-sample t"],["Mean commute time of a random sample of bus riders vs. a random sample of car drivers.","two-sample t"],["Percent of 300 randomly selected voters who support a bond vs. 50%.","one-proportion z"],["Percent of patients who improved: new drug group vs. placebo group.","two-proportion z"],["Left-hand vs. right-hand grip strength for each of 25 students.","paired t"]]).slice(0,4);
    return {tag:"Choose", title:"Which inference procedure fits each situation?", stem:"", parts:S.map(([q,a])=>({q,a,choices:P,sol:`<b>${a}</b>`}))}; }}
};
L.init({key:"u7",figs,gens,ready});
})();
