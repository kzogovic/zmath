/* Unit 9 study lab: inference for slopes */
(function(){
const L=window.LAB, {rnd,pick,fmt,rnorm,mean,sdev,linreg,pt,qt,dt,fig,scatter,histogram,curve,table,$}=L;
function sample(beta,sig,n,a=40){ const x=Array.from({length:n},()=>+(1+9*Math.random()).toFixed(1)), y=x.map(v=>+(a+beta*v+sig*rnorm()).toFixed(1)); return [x,y]; }
function output(m,n,xname="x"){ const seb=m.s/(m.sx*Math.sqrt(n-1)), sea=m.s*Math.sqrt(1/n+m.mx*m.mx/((n-1)*m.sx*m.sx)), tb=m.b/seb, ta=m.a/sea;
  const pv=t=>2*(1-pt(Math.abs(t),n-2)); return {seb,tb,pb:pv(tb),html:`<div class="tw"><table class="t"><tr><th>Predictor</th><th>Coef</th><th>SE Coef</th><th>T</th><th>P</th></tr><tr><td>Constant</td><td>${fmt(m.a,3)}</td><td>${fmt(sea,3)}</td><td>${fmt(ta,2)}</td><td>${pv(ta).toFixed(3)}</td></tr><tr><td class="hl">${xname}</td><td class="hl">${fmt(m.b,4)}</td><td class="hl">${fmt(seb,4)}</td><td class="hl">${fmt(tb,2)}</td><td class="hl">${pv(tb).toFixed(3)}</td></tr></table></div><p>S = ${fmt(m.s,3)} &nbsp; R-Sq = ${fmt(100*m.r*m.r,1)}% &nbsp; n = ${n}</p>`}; }
const figs={
  modelfig:()=>{ const W=560,H=260; let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="regression model"><line x1="40" y1="220" x2="540" y2="40" style="stroke:var(--acc);stroke-width:2"/>`;
    [110,250,390,500].forEach(x=>{ const y=220-(x-40)*180/500; let d=`M${x},${y-60}`; for(let k=-60;k<=60;k+=4){ const dx=34*Math.exp(-0.5*(k/22)**2); d+=` L${x+dx},${y+k}`; } s+=`<path d="${d}" fill="none" style="stroke:#2b5c9e;stroke-width:1.5"/><line x1="${x}" y1="${y-62}" x2="${x}" y2="${y+62}" style="stroke:#999;stroke-dasharray:3 3"/>`; for(let i=0;i<6;i++) s+=`<circle cx="${x+rnorm()*3}" cy="${y+22*rnorm()}" r="3.5" style="fill:var(--cab);stroke:#111;stroke-width:.6"/>`; });
    return fig(s+`<text x="300" y="250" text-anchor="middle" font-size="14">For every x, y is normal around μ<tspan baseline-shift="sub">y</tspan> = α + βx with the same SD σ</text></svg>`); }
};
function ready(){
  let cur=null;
  const orun=fresh=>{ const B=+$("#oB").value, S=+$("#oS").value, n=+$("#oN").value; if(fresh||!cur) cur=sample(B,S,n); const [x,y]=cur; const m=linreg(x,y), o=output(m,n,"x"), ts=qt(0.975,n-2);
    $("#oFig").innerHTML=scatter(x,y,{line:[m.a,m.b],xlab:"x",ylab:"y"}); $("#oRes").innerHTML=scatter(x,m.res,{H:170,zero:1,xlab:"x",ylab:"residual"});
    $("#oOut").innerHTML=o.html+`True β = ${B}. Sample b = <b>${fmt(m.b,4)}</b>.<br>95% interval: ${fmt(m.b,4)} ± ${fmt(ts,3)}(${fmt(o.seb,4)}) = (<b>${fmt(m.b-ts*o.seb,4)}</b>, <b>${fmt(m.b+ts*o.seb,4)}</b>), df = ${n-2}<br>${(m.b-ts*o.seb>0||m.b+ts*o.seb<0)?"0 is not in the interval: convincing evidence of a linear relationship.":"0 is in the interval: no convincing evidence of a linear relationship."}<br><i>Try β = 0 to see how often samples still show a slope by chance.</i>`; };
  ["#oB","#oS","#oN"].forEach(s=>$(s).addEventListener("change",()=>orun(true))); $("#oGo").onclick=()=>orun(true); orun(true);
  const brun=()=>{ const n=+$("#bN").value, S=+$("#bS").value, bs=Array.from({length:1000},()=>{ const [x,y]=sample(1.5,S,n); return linreg(x,y).b; });
    $("#bFig").innerHTML=histogram(bs,{bins:30,marks:[{x:1.5,label:"β = 1.5"}],lab:"sample slopes b"}); $("#bOut").innerHTML=`Mean of b = <b>${fmt(mean(bs),3)}</b> (≈ β: b is unbiased)<br>SD of b = <b>${fmt(sdev(bs),4)}</b><br>Bigger n or smaller σ → narrower distribution → more precise slope estimates.`; };
  ["#bN","#bS"].forEach(s=>$(s).addEventListener("change",brun)); brun();
}
const CTX=[["Hours studied","test score"],["Temperature (°F)","cups of cocoa sold"],["Age of a tree (years)","diameter (cm)"],["Minutes of practice","free throws made (of 20)"],["Price ($)","units sold"]];
const gens={
  read:{name:"Read computer output: t test", make(){
    const [xv,yv]=pick(CTX), n=rnd(12,40), beta=pick([-1,1])*rnd(0,25)/10, [x,y]=sample(beta,rnd(3,12),n), m=linreg(x,y), o=output(m,n,xv), A=m.b>0?"gt":"lt", p1=o.pb/2;
    return {tag:"Output", title:`Regression of ${yv} on ${xv} for a random sample of ${n}.`, stem:o.html, parts:[
      {q:"Slope b", a:m.b, tol:Math.max(0.0015,0.003*Math.abs(m.b)), sol:`From the ${xv} row, Coef: <b>${fmt(m.b,4)}</b>`},
      {q:"df", a:n-2, tol:0.01, sol:`n − 2 = <b>${n-2}</b>`},
      {q:"t for H₀: β = 0", a:o.tb, tol:0.02, sol:`b/SE<sub>b</sub> = ${fmt(m.b,4)}/${fmt(o.seb,4)} = <b>${fmt(o.tb,3)}</b>`},
      {q:`p-value for Hₐ: β ${A==="gt"?">":"<"} 0 (one-sided)`, a:p1, tol:0.003, sol:`The output P (${fmt(o.pb,3)}) is two-sided; halve it: <b>${fmt(p1,4)}</b>${fig(curve({f:v=>dt(v,n-2),lo:-5,hi:5,shade:A==="gt"?[[o.tb,9]]:[[-9,o.tb]],marks:[{x:Math.max(-4.9,Math.min(4.9,o.tb)),label:"t"}]}))}`},
      {q:"Decision at α = 0.05", a:p1<0.05?"reject H₀":"fail to reject H₀", choices:["reject H₀","fail to reject H₀"], sol:`<b>${p1<0.05?"Reject H₀: convincing evidence of a "+(A==="gt"?"positive":"negative")+" linear relationship":"Fail to reject H₀: not convincing evidence of a linear relationship"}</b>.`}]}; }},
  ci:{name:"Confidence interval for the slope", make(){
    const [xv,yv]=pick(CTX), n=rnd(10,35), b=pick([-1,1])*rnd(5,60)/10, seb=+(Math.abs(b)*rnd(15,70)/100).toFixed(3), C=pick([0.90,0.95,0.99]), ts=qt((1+C)/2,n-2);
    return {tag:"Slope interval", title:`A random sample of ${n}: b = ${b}, SE<sub>b</sub> = ${seb} (${yv} on ${xv}). Build a ${C*100}% interval for β.`, stem:"", parts:[
      {q:"df", a:n-2, tol:0.01, sol:`<b>${n-2}</b>`},
      {q:"t*", a:ts, tol:0.006, sol:`invT(${(1+C)/2}, ${n-2}) = <b>${fmt(ts,3)}</b>`},
      {q:"Lower bound", a:b-ts*seb, tol:0.005, sol:`${b} − ${fmt(ts,3)}(${seb}) = <b>${fmt(b-ts*seb)}</b>`},
      {q:"Upper bound", a:b+ts*seb, tol:0.005, sol:`<b>${fmt(b+ts*seb)}</b>`},
      {q:"Is there convincing evidence of a linear relationship?", a:(b-ts*seb>0||b+ts*seb<0)?"yes":"no", choices:["yes","no"], sol:(b-ts*seb>0||b+ts*seb<0)?"0 is not in the interval → <b>yes</b>.":"0 is in the interval → <b>no</b>."}]}; }},
  fromdata:{name:"Slope test from summary values", make(){
    const n=rnd(15,40), s=rnd(20,80)/10, sx=rnd(15,60)/10, seb=s/(sx*Math.sqrt(n-1)), b=+(pick([-1,1])*seb*rnd(5,40)/10).toFixed(3), t=b/seb, p=2*(1-pt(Math.abs(t),n-2));
    return {tag:"SE of slope", title:`n = ${n}, s = ${s}, s<sub>x</sub> = ${sx}, b = ${b}. Test H₀: β = 0 vs. Hₐ: β ≠ 0.`, stem:"", parts:[
      {q:"SE<sub>b</sub> = s/(s<sub>x</sub>√(n − 1))", a:seb, tol:Math.max(0.0006,0.005*seb), sol:`${s}/(${sx}·√${n-1}) = <b>${fmt(seb)}</b>`},
      {q:"t", a:t, tol:0.03, sol:`${b}/${fmt(seb)} = <b>${fmt(t,3)}</b>`},
      {q:"two-sided p-value", a:p, tol:0.004, sol:`2·P(t<sub>${n-2}</sub> &gt; ${fmt(Math.abs(t),3)}) = <b>${fmt(p)}</b>`}]}; }},
  cond:{name:"Conditions (LINER)", make(){
    const Q=L.shuffle([["The residual plot shows a clear curved pattern.","Linear"],["The residual plot fans out: residuals get larger as x increases.","Equal SD"],["The histogram of residuals is strongly skewed with an outlier.","Normal"],["The data come from 40 volunteers who answered an online ad.","Random"],["A sample of 80 is taken without replacement from a population of 500.","Independent"]]).slice(0,3);
    return {tag:"Conditions", title:"Which LINER condition is violated?", stem:"", parts:[...Q.map(([q,a])=>({q,a,choices:["Linear","Independent","Normal","Equal SD","Random"],sol:`<b>${a}</b>`})),
      {q:"To check the Normal condition, graph…", a:"the residuals", choices:["the residuals","the x-values","the y-values"], sol:"A dotplot/histogram of <b>the residuals</b>."}]}; }},
  interp:{name:"Interpretations", make(){
    const [xv,yv]=pick(CTX), lo=rnd(5,30)/10, hi=lo+rnd(5,30)/10;
    const good=`We are 95% confident that the interval from ${lo} to ${fmt(hi,2)} captures the slope of the population regression line relating ${yv} to ${xv.toLowerCase()}.`;
    const opts=L.shuffle([good,`95% of sample slopes are between ${lo} and ${fmt(hi,2)}.`,`There is a 95% chance that b is between ${lo} and ${fmt(hi,2)}.`,`95% of the data points lie between ${lo} and ${fmt(hi,2)}.`]);
    return {tag:"Interpret", title:`A 95% confidence interval for β is (${lo}, ${fmt(hi,2)}).`, stem:`<ol type="A">${opts.map(o=>`<li>${o}</li>`).join("")}</ol>`, parts:[
      {q:"Which interpretation is correct?", a:"ABCD"[opts.indexOf(good)], choices:["A","B","C","D"], sol:`<b>${"ABCD"[opts.indexOf(good)]}</b>: ${good}`},
      {q:"Based on the interval, is β = 0 plausible?", a:"no", choices:["yes","no"], sol:"0 is not in the interval → <b>no</b>."},
      {q:"df if n = 25", a:23, tol:0.01, sol:"n − 2 = <b>23</b>"}]}; }}
};
L.init({key:"u9",figs,gens,ready});
})();
