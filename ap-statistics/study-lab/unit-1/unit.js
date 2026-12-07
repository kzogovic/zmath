/* Unit 1 study lab: one-variable data */
(function(){
const L=window.LAB, {rnd,pick,fmt,fr,rnorm,normalcdf,qnorm,pnorm,mean,sdev,median,five,fig,boxplot,histogram,normalCurve,bars,$}=L;
const NOTOL=0.003;
function fences(f){ const iqr=f.q3-f.q1; return [f.q1-1.5*iqr, f.q3+1.5*iqr]; }
function boxFor(data,o={}){ const f=five(data), [lo,hi]=fences(f), inside=f.sorted.filter(v=>v>=lo&&v<=hi), out=f.sorted.filter(v=>v<lo||v>hi);
  return boxplot(f,{wlo:Math.min(...inside),whi:Math.max(...inside),outliers:out,fences:o.fences?[lo,hi]:[],lo:o.lo??Math.min(f.min,lo>f.min?f.min:f.min)-1,hi:o.hi??Math.max(f.max,hi)+1,lab:o.lab}); }

const figs={
  bars:()=>fig(bars(["Pizza","Tacos","Salad","Burger","Other"],[34,27,12,21,6],{fmt:v=>v})),
  hist:()=>{ const d=Array.from({length:120},()=>Math.max(0,Math.round(45+18*rnorm()+ (Math.random()<.25?30*Math.random():0)))); return fig(histogram(d,{lo:0,hi:130,bins:13,lab:"Minutes of homework"})); },
  shapes:()=>{ const sym=Array.from({length:300},()=>50+10*rnorm()), right=Array.from({length:300},()=>20-12*Math.log(Math.random())), left=right.map(v=>120-v);
    const m=(d,l)=>`<div>${fig(histogram(d,{bins:14,H:150,marks:[{x:mean(d),label:"mean"},{x:median(d),label:""}]}))}<p class="cap">${l}</p></div>`;
    return `<div class="grid4" style="grid-template-columns:1fr">${m(sym,"Roughly symmetric: mean ≈ median")}${m(right,"Skewed right: mean &gt; median")}${m(left,"Skewed left: mean &lt; median")}</div>`; },
  boxex:()=>fig(boxFor([2,5,6,7,8,9,11,12,13,30],{fences:true,lo:-5,hi:32})),
  parallel:()=>{ const A=[22,25,28,30,33,35,38,40,42,45,47,50,58,90], B=[20,24,26,28,29,31,32,34,35,36,37,40];
    return fig(boxFor(A,{lo:15,hi:95,lab:"Group A: minutes"}))+fig(boxFor(B,{lo:15,hi:95,lab:"Group B: minutes"})); },
  empirical:()=>fig(normalCurve(0,1,{shade:[[-1,1]],tk:[-3,-2,-1,0,1,2,3],marks:[{x:-2,label:"μ−2σ"},{x:2,label:"μ+2σ"},{x:-3,label:""},{x:3,label:""}],note:"shaded: 68% · ±2σ: 95% · ±3σ: 99.7%",lab:"z (standard deviations from the mean)"}),620)
};

function ready(){
  // data explorer
  const run=()=>{ const d=($("#dIn").value.match(/-?\d*\.?\d+/g)||[]).map(Number); const out=$("#dOut");
    if(d.length<4){ out.innerHTML="<div>Enter at least 4 numbers.</div>"; $("#dBox").innerHTML=$("#dHist").innerHTML=$("#dSocs").innerHTML=""; return; }
    const f=five(d), [lo,hi]=fences(f), iqr=f.q3-f.q1, m=mean(d), s=sdev(d), outl=f.sorted.filter(v=>v<lo||v>hi);
    out.innerHTML=[["n",d.length],["Mean x̄",fmt(m,3)],["SD s",fmt(s,3)],["Min",f.min],["Q1",fmt(f.q1,3)],["Median",fmt(f.med,3)],["Q3",fmt(f.q3,3)],["Max",f.max],["IQR",fmt(iqr,3)],["Range",fmt(f.max-f.min,3)],["Lower fence",fmt(lo,3)],["Upper fence",fmt(hi,3)]].map(([a,b])=>`<div><b>${a}:</b> ${b}</div>`).join("");
    $("#dBox").innerHTML=fig(boxFor(d,{fences:true,lo:Math.min(f.min,lo)-1,hi:Math.max(f.max,hi)+1}));
    $("#dHist").innerHTML=fig(histogram(d,{marks:[{x:m,label:"mean"},{x:f.med,label:"median"}]}));
    const skew=m>f.med+0.1*s?"skewed right (mean > median)":m<f.med-0.1*s?"skewed left (mean < median)":"roughly symmetric (mean ≈ median)";
    $("#dSocs").innerHTML=`<b>Outliers (1.5·IQR rule):</b> ${outl.length?outl.join(", ")+` (outside ${fmt(lo,3)} to ${fmt(hi,3)})`:"none"}.<br><b>Shape hint:</b> ${skew}. Always check the graph too.<br><b>Which summary?</b> ${outl.length||!skew.startsWith("roughly")?"Use the median ("+fmt(f.med,3)+") and IQR ("+fmt(iqr,3)+"): they are resistant.":"Mean ("+fmt(m,3)+") and SD ("+fmt(s,3)+") are fine."}`;
  };
  $("#dIn").addEventListener("input",run); run();
  // normal calculator
  const nrun=()=>{ const mu=+$("#nMu").value, sd=+$("#nSd").value, mode=$("#nMode").value, a=+$("#nA").value, b=+$("#nB").value, o=$("#nOut");
    if(!(sd>0)){ o.textContent="SD must be positive."; return; }
    let shade=[], txt="", marks=[];
    if(mode==="lt"){ const p=pnorm((a-mu)/sd); shade=[[mu-5*sd,a]]; marks=[{x:a,label:a}]; txt=`z = (${a} − ${mu})/${sd} = ${fmt((a-mu)/sd,3)}<br>P(X &lt; ${a}) = normalcdf(−1E99, ${a}, ${mu}, ${sd}) = <b>${fmt(p)}</b>`; }
    if(mode==="gt"){ const p=1-pnorm((a-mu)/sd); shade=[[a,mu+5*sd]]; marks=[{x:a,label:a}]; txt=`z = ${fmt((a-mu)/sd,3)}<br>P(X &gt; ${a}) = normalcdf(${a}, 1E99, ${mu}, ${sd}) = <b>${fmt(p)}</b>`; }
    if(mode==="bt"){ const lo=Math.min(a,b), hi=Math.max(a,b), p=normalcdf(lo,hi,mu,sd); shade=[[lo,hi]]; marks=[{x:lo,label:lo},{x:hi,label:hi}]; txt=`z-scores: ${fmt((lo-mu)/sd,3)} and ${fmt((hi-mu)/sd,3)}<br>P(${lo} &lt; X &lt; ${hi}) = normalcdf(${lo}, ${hi}, ${mu}, ${sd}) = <b>${fmt(p)}</b>`; }
    if(mode==="inv"){ const p=a/100; if(!(p>0&&p<1)){ o.textContent="Percentile must be between 0 and 100."; return; } const z=qnorm(p), x=mu+z*sd; shade=[[mu-5*sd,x]]; marks=[{x,label:fmt(x,2)}]; txt=`Area to the left = ${fmt(p)}<br>z = invNorm(${fmt(p)}) = ${fmt(z,4)}<br>x = μ + zσ = ${mu} + ${fmt(z,4)}(${sd}) = <b>${fmt(x,3)}</b>`; }
    $("#nFig").innerHTML=normalCurve(mu,sd,{shade,marks}); o.innerHTML=txt+`<br><i>Write-up: “X ~ N(${mu}, ${sd}).” then the probability statement and the answer in context.</i>`; };
  ["#nMu","#nSd","#nMode","#nA","#nB"].forEach(s=>$(s).addEventListener("input",nrun)); nrun();
}

const YN=["yes","no"];
const gens={
  summ:{name:"Five-number summary, IQR and outliers", make(){
    const n=rnd(9,13); let d=Array.from({length:n},()=>rnd(10,40)); if(Math.random()<.6) d[0]=rnd(60,90); d.sort((a,b)=>a-b);
    const f=five(d), iqr=f.q3-f.q1, [lo,hi]=fences(f), isOut=f.max>hi;
    const ctx=pick(["minutes spent on homework","text messages sent in an hour","points scored in a game","dollars spent at lunch"]);
    return {tag:"Summary", title:`${n} students' ${ctx}:`, stem:`<p style="font-size:1.1em">${d.join(", ")}</p>`, parts:[
      {q:"Median", a:f.med, sol:`Sorted, the middle value (position ${(n+1)/2}) is <b>${f.med}</b>.`},
      {q:"Q1", a:f.q1, sol:`Median of the lower half (${f.sorted.slice(0,Math.floor(n/2)).join(", ")}) = <b>${f.q1}</b>.`},
      {q:"Q3", a:f.q3, sol:`Median of the upper half = <b>${f.q3}</b>.`},
      {q:"IQR", a:iqr, sol:`Q3 − Q1 = ${f.q3} − ${f.q1} = <b>${iqr}</b>.`},
      {q:"Upper fence Q3 + 1.5·IQR", a:hi, sol:`${f.q3} + 1.5(${iqr}) = <b>${hi}</b>.`},
      {q:`Is the maximum, ${f.max}, an outlier?`, a:isOut?"yes":"no", choices:YN, sol:`${f.max} ${isOut?">":"≤"} ${hi}, so it is ${isOut?"":"<b>not</b> "}an outlier.${fig(boxFor(d,{fences:true,lo:Math.min(f.min,lo)-1,hi:Math.max(f.max,hi)+1}))}`}]}; }},
  meansd:{name:"Mean, median and standard deviation", make(){
    const n=rnd(5,7), d=Array.from({length:n},()=>rnd(2,20)), m=mean(d), s=sdev(d);
    return {tag:"Center & spread", title:`Data: ${d.join(", ")}`, stem:"", parts:[
      {q:"Mean x̄", a:m, sol:`Σx = ${d.reduce((a,b)=>a+b,0)}, so x̄ = ${d.reduce((a,b)=>a+b,0)}/${n} = <b>${fmt(m)}</b>.`},
      {q:"Median", a:median(d), sol:`Sorted: ${d.slice().sort((a,b)=>a-b).join(", ")} → median <b>${median(d)}</b>.`},
      {q:"Standard deviation s (use n − 1)", a:s, tol:Math.max(0.01,0.006*s), sol:`Squared deviations: ${d.map(x=>fmt((x-m)**2,2)).join(", ")}; sum = ${fmt(d.reduce((a,x)=>a+(x-m)**2,0),3)}. s = √(sum/${n-1}) = <b>${fmt(s)}</b>.`},
      {q:"Range", a:Math.max(...d)-Math.min(...d), sol:`${Math.max(...d)} − ${Math.min(...d)} = <b>${Math.max(...d)-Math.min(...d)}</b>.`}]}; }},
  zscore:{name:"z-scores and relative standing", make(){
    const m1=rnd(60,80), s1=rnd(4,10), x1=m1+rnd(-2,3)*s1/2+rnd(1,4), m2=rnd(20,40), s2=rnd(2,6), x2=m2+rnd(-1,3)*s2/2+rnd(1,3);
    const z1=(x1-m1)/s1, z2=(x2-m2)/s2, k=pick([-1.5,-0.5,0.8,1.25,2]);
    return {tag:"z-scores", title:"Ana's history test and Ben's math quiz.", stem:`<p>History test: mean ${m1}, SD ${s1}; Ana scored ${x1}. Math quiz: mean ${m2}, SD ${s2}; Ben scored ${x2}.</p>`, parts:[
      {q:"Ana's z-score", a:z1, sol:`(${x1} − ${m1})/${s1} = <b>${fmt(z1)}</b>: Ana is ${fmt(Math.abs(z1),3)} SDs ${z1>=0?"above":"below"} the mean.`},
      {q:"Ben's z-score", a:z2, sol:`(${x2} − ${m2})/${s2} = <b>${fmt(z2)}</b>.`},
      {q:"Who did better relative to their class?", a:z1>z2?"Ana":"Ben", choices:["Ana","Ben"], sol:`The larger z-score is better relative standing: ${z1>z2?"Ana":"Ben"} (${fmt(Math.max(z1,z2),3)} vs. ${fmt(Math.min(z1,z2),3)}).`},
      {q:`Which history score has z = ${k}?`, a:m1+k*s1, sol:`x = mean + z·SD = ${m1} + ${k}(${s1}) = <b>${fmt(m1+k*s1)}</b>.`}]}; }},
  normfwd:{name:"Normal calculations: value → proportion", make(){
    const ctx=pick([["Adult women's heights","inches",64,2.5],["Battery life","hours",40,5],["SAT math scores","points",520,110],["Bags of chips","grams",28.5,0.6],["Commute times","minutes",32,7]]);
    const [nm,u,mu,sd]=ctx, a=+(mu+(rnd(-18,-4)/10)*sd).toFixed(1), b=+(mu+(rnd(4,18)/10)*sd).toFixed(1);
    const p1=pnorm((a-mu)/sd), p2=1-pnorm((b-mu)/sd), p3=normalcdf(a,b,mu,sd);
    return {tag:"Normal forward", title:`${nm} are approximately normal with mean ${mu} ${u} and SD ${sd} ${u}.`, stem:"", parts:[
      {q:`Proportion less than ${a}`, a:p1, tol:NOTOL, sol:`z = (${a} − ${mu})/${sd} = ${fmt((a-mu)/sd,2)}; normalcdf(−1E99, ${a}, ${mu}, ${sd}) = <b>${fmt(p1)}</b>${fig(normalCurve(mu,sd,{shade:[[mu-5*sd,a]],marks:[{x:a,label:a}]}))}`},
      {q:`Proportion greater than ${b}`, a:p2, tol:NOTOL, sol:`z = ${fmt((b-mu)/sd,2)}; normalcdf(${b}, 1E99, ${mu}, ${sd}) = <b>${fmt(p2)}</b>`},
      {q:`Proportion between ${a} and ${b}`, a:p3, tol:NOTOL, sol:`normalcdf(${a}, ${b}, ${mu}, ${sd}) = <b>${fmt(p3)}</b> (= 1 − ${fmt(p1)} − ${fmt(p2)})`},
      {q:`z-score of ${b}`, a:(b-mu)/sd, sol:`(${b} − ${mu})/${sd} = <b>${fmt((b-mu)/sd)}</b>`}]}; }},
  normback:{name:"Normal calculations: proportion → value", make(){
    const [nm,u,mu,sd]=pick([["Reaction times","ms",250,30],["Apple weights","g",150,12],["Test scores","points",72,9],["Rainfall in May","mm",80,15]]);
    const p=pick([60,75,80,90,95,97.5]), q=pick([5,10,20,25]), x1=mu+qnorm(p/100)*sd, x2=mu+qnorm(1-q/100)*sd;
    const known=+(mu+rnd(5,15)/10*sd).toFixed(0), pct=pick([85,90,95]), sdFind=(known-mu)/qnorm(pct/100);
    return {tag:"Normal backward", title:`${nm} are approximately normal with mean ${mu} ${u} and SD ${sd} ${u}.`, stem:"", parts:[
      {q:`Value at the ${p}th percentile`, a:x1, tol:Math.max(0.3,0.004*Math.abs(x1)), sol:`z = invNorm(${p/100}) = ${fmt(qnorm(p/100),4)}; x = ${mu} + ${fmt(qnorm(p/100),4)}(${sd}) = <b>${fmt(x1,3)}</b>`},
      {q:`Cutoff for the top ${q}%`, a:x2, tol:Math.max(0.3,0.004*Math.abs(x2)), sol:`Area to the LEFT = ${1-q/100}; z = ${fmt(qnorm(1-q/100),4)}; x = <b>${fmt(x2,3)}</b>${fig(normalCurve(mu,sd,{shade:[[x2,mu+5*sd]],marks:[{x:x2,label:fmt(x2,1)}]}))}`},
      {q:`A different group has the same mean ${mu}, and ${known} ${u} is at the ${pct}th percentile. Find its SD.`, a:sdFind, tol:Math.max(0.05,0.006*sdFind), sol:`z = invNorm(${pct/100}) = ${fmt(qnorm(pct/100),4)}. ${fmt(qnorm(pct/100),4)} = (${known} − ${mu})/σ → σ = ${known-mu}/${fmt(qnorm(pct/100),4)} = <b>${fmt(sdFind,3)}</b>`}]}; }},
  transform:{name:"Transforming data (a + bx)", make(){
    const c=pick([{t:"Temperatures in °C are converted to °F: F = 32 + 1.8C.",a:32,b:1.8,v:[rnd(15,30),rnd(3,7),rnd(15,30),rnd(4,9)]},
      {t:"Every test score is multiplied by 1.2 and then 5 points are added: new = 5 + 1.2x.",a:5,b:1.2,v:[rnd(60,75),rnd(6,12),rnd(60,78),rnd(8,16)]},
      {t:"Each worker's hours x become weekly pay: pay = 20 + 15x dollars.",a:20,b:15,v:[rnd(10,20),rnd(2,6),rnd(10,20),rnd(3,8)]},
      {t:"Lengths in inches are converted to centimeters: cm = 2.54x.",a:0,b:2.54,v:[rnd(20,40),rnd(2,6),rnd(20,40),rnd(3,8)]}]);
    const [m,s,md,iqr]=c.v;
    return {tag:"Transforming", title:c.t, stem:`<p>Original data: mean ${m}, SD ${s}, median ${md}, IQR ${iqr}.</p>`, parts:[
      {q:"New mean", a:c.a+c.b*m, sol:`${c.a} + ${c.b}(${m}) = <b>${fmt(c.a+c.b*m)}</b>`},
      {q:"New SD", a:c.b*s, sol:`|${c.b}| × ${s} = <b>${fmt(c.b*s)}</b>. Adding ${c.a} does not change spread.`},
      {q:"New median", a:c.a+c.b*md, sol:`${c.a} + ${c.b}(${md}) = <b>${fmt(c.a+c.b*md)}</b>`},
      {q:"New IQR", a:c.b*iqr, sol:`${c.b} × ${iqr} = <b>${fmt(c.b*iqr)}</b>`}]}; }},
  empirical:{name:"Empirical rule (68–95–99.7)", make(){
    const [nm,mu,sd]=pick([["Pulse rates",72,6],["Cereal box weights",500,8],["Running times",24,3],["Phone battery life",18,2]]);
    return {tag:"Empirical rule", title:`${nm} are approximately normal with mean ${mu} and SD ${sd}. Use the empirical rule.`, stem:fig(normalCurve(mu,sd,{})), parts:[
      {q:`Proportion between ${mu-sd} and ${mu+sd}`, a:0.68, tol:0.004, sol:`Within 1 SD: about <b>0.68</b>.`},
      {q:`Proportion above ${mu+2*sd}`, a:0.025, tol:0.002, sol:`95% within 2 SDs, so 5% outside, split into two tails: <b>0.025</b>.`},
      {q:`Proportion between ${mu-sd} and ${mu+2*sd}`, a:0.815, tol:0.004, sol:`34% + 34% + 13.5% = <b>0.815</b>.`},
      {q:"Value at about the 84th percentile", a:mu+sd, tol:0.01, sol:`50% + 34% = 84% is at μ + σ = <b>${mu+sd}</b>.`}]}; }}
};
L.init({key:"u1",figs,gens,ready});
})();
