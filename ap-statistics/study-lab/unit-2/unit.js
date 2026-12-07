/* Unit 2 study lab: two-variable data */
(function(){
const L=window.LAB, {rnd,pick,fmt,fr,rnorm,mean,sdev,linreg,fig,scatter,table,$}=L;
function corrData(r,n,mx=50,sx=10,my=70,sy=12){ const x=[],y=[]; for(let i=0;i<n;i++){ const a=rnorm(), b=rnorm(); x.push(+(mx+sx*a).toFixed(1)); y.push(+(my+sy*(r*a+Math.sqrt(Math.max(0,1-r*r))*b)).toFixed(1)); } return [x,y]; }
function segbar(rows,cols,cells){ // stacked 100% bars per row
  const W=560,H=230,pad=40,bw=110,colors=["var(--ca)","var(--cb)","var(--cab)","var(--cn)"]; let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="segmented bar chart">`;
  rows.forEach((r,i)=>{ const tot=cells[i].reduce((a,b)=>a+b,0); let y=20; const x=pad+i*(bw+40);
    cells[i].forEach((c,j)=>{ const h=c/tot*170; s+=`<rect x="${x}" y="${y}" width="${bw}" height="${h}" style="fill:${colors[j]};stroke:#111"/>`; if(h>16) s+=`<text x="${x+bw/2}" y="${y+h/2+5}" text-anchor="middle" font-size="13" font-weight="700">${Math.round(100*c/tot)}%</text>`; y+=h; });
    s+=`<text x="${x+bw/2}" y="${H-18}" text-anchor="middle" font-size="14" font-weight="600">${r}</text>`; });
  const lx=pad+rows.length*(bw+40); cols.forEach((c,j)=>{ s+=`<rect x="${lx}" y="${30+j*24}" width="14" height="14" style="fill:${colors[j]};stroke:#111"/><text x="${lx+20}" y="${42+j*24}" font-size="13">${c}</text>`; });
  return s+"</svg>"; }

const figs={
  segbar:()=>fig(segbar(["Juniors","Seniors"],["Online","Paper"],[[48,72],[52,28]])),
  scat:()=>{ const [x,y]=corrData(0.9,25,4,1.5,75,8); x.push(2); y.push(95); return fig(scatter(x,y,{xlab:"Hours studied",ylab:"Test score",hl:[x.length-1]})); },
  rgrid:()=>{ const g=(r,lab,curved)=>{ let x,y; if(curved){ x=Array.from({length:40},()=>-3+6*Math.random()); y=x.map(v=>v*v+0.6*rnorm()); } else [x,y]=corrData(r,40); return `<div>${fig(scatter(x,y,{H:200}))}<p class="cap">${lab}${curved?"":` (r ≈ ${fmt(linreg(x,y).r,2)})`}</p></div>`; };
    return `<div class="grid4">${g(0.95,"strong positive")}${g(0.5,"moderate positive")}${g(0,"no linear relationship")}${g(-0.8,"strong negative")}${g(0,"curved: r ≈ 0 but a strong relationship!",true)}</div>`; },
  residplots:()=>{ const [x,y]=corrData(0.85,30); const m=linreg(x,y); const x2=Array.from({length:30},(_,i)=>i+1), y2=x2.map(v=>2+0.3*v*v+rnorm()*8), m2=linreg(x2,y2);
    return `${fig(scatter(x,m.res,{H:190,zero:1,xlab:"x",ylab:"residual"}))}<p class="cap">Random scatter around 0 → a linear model is appropriate.</p>${fig(scatter(x2,m2.res,{H:190,zero:1,xlab:"x",ylab:"residual"}))}<p class="cap">Curved pattern → a linear model is NOT appropriate.</p>`; },
  leverage:()=>{ const [x,y]=corrData(0.75,20,10,2,30,4); const m0=linreg(x,y); x.push(30); y.push(18); const m1=linreg(x,y);
    return fig(scatter(x,y,{lines:[[m1.a,m1.b,"#2b5c9e"],[m0.a,m0.b,"var(--acc)"]],hl:[x.length-1],xlab:"x",ylab:"y"}))+`<p class="cap">With the point: r = ${fmt(m1.r,2)}, slope ${fmt(m1.b,2)}. Without: r = ${fmt(m0.r,2)}, slope ${fmt(m0.b,2)}.</p>`; }
};

function ready(){
  let data=null;
  const rrun=(fresh)=>{ const r=+$("#rR").value, n=+$("#rN").value; if(fresh||!data||data.r!==r||data.n!==n){ const [x,y]=corrData(r,n); data={r,n,x,y}; }
    const x=data.x.slice(), y=data.y.slice(); if($("#rO").value==="1"){ x.push(85); y.push(40); }
    const m=linreg(x,y); $("#rFig").innerHTML=scatter(x,y,{line:[m.a,m.b],hl:$("#rO").value==="1"?[x.length-1]:[],xlab:"x",ylab:"y"}); $("#rRes").innerHTML=scatter(x,m.res,{H:180,zero:1,xlab:"x",ylab:"residual"});
    $("#rOut").innerHTML=`Target r = ${r}<br>Sample r = <b>${fmt(m.r,3)}</b> &nbsp; r² = <b>${fmt(m.r*m.r,3)}</b><br>ŷ = ${fmt(m.a,2)} ${m.b<0?"−":"+"} ${fmt(Math.abs(m.b),3)}x<br>s = ${fmt(m.s,3)}<br><br>${Math.abs(m.r)>0.8?"Strong":Math.abs(m.r)>0.5?"Moderate":Math.abs(m.r)>0.2?"Weak":"Very weak or no"} ${m.r>0?"positive":"negative"} linear relationship.<br><i>${$("#rO").value==="1"?"Turn the outlier on and off: watch how much r and the slope change. Correlation is not resistant.":"Slide r and watch the cloud tighten toward a line as |r| → 1."}</i>`; };
  $("#rR").addEventListener("input",()=>rrun(true)); $("#rN").addEventListener("input",()=>rrun(true)); $("#rO").addEventListener("input",()=>rrun(false)); $("#rGo").onclick=()=>rrun(true); rrun(true);
  const frun=()=>{ const t=$("#fIn").value.trim(); let x=[],y=[]; const lines=t.split(/\n+/).map(l=>(l.match(/-?\d*\.?\d+/g)||[]).map(Number));
    if(lines.length===2&&lines[0].length>2&&lines[0].length===lines[1].length){ x=lines[0]; y=lines[1]; } else lines.forEach(p=>{ if(p.length>=2){ x.push(p[0]); y.push(p[1]); } });
    if(x.length<3){ $("#fOut").textContent="Enter at least 3 pairs."; $("#fFig").innerHTML=$("#fRes").innerHTML=""; return; }
    const m=linreg(x,y); $("#fFig").innerHTML=scatter(x,y,{line:[m.a,m.b],xlab:"x",ylab:"y"}); $("#fRes").innerHTML=scatter(x,m.res,{H:180,zero:1,xlab:"x",ylab:"residual"});
    $("#fOut").innerHTML=`n = ${x.length}<br>x̄ = ${fmt(m.mx,3)}, s<sub>x</sub> = ${fmt(m.sx,3)}<br>ȳ = ${fmt(m.my,3)}, s<sub>y</sub> = ${fmt(m.sy,3)}<br>r = <b>${fmt(m.r,4)}</b>, r² = <b>${fmt(m.r*m.r,4)}</b><br>b = r·s<sub>y</sub>/s<sub>x</sub> = <b>${fmt(m.b,4)}</b><br>a = ȳ − b·x̄ = <b>${fmt(m.a,4)}</b><br><b>ŷ = ${fmt(m.a,3)} ${m.b<0?"−":"+"} ${fmt(Math.abs(m.b),3)}x</b><br>s = ${fmt(m.s,4)}<br>Residuals: ${m.res.map(e=>fmt(e,2)).join(", ")}<br><i>Look at the residual plot: random scatter means a line fits well.</i>`; };
  $("#fIn").addEventListener("input",frun); frun();
}

const YN=["yes","no"];
const CTX=[["hours studied","test score","points","hour"],["age of a car (years)","price (thousands of $)","thousand dollars","year"],["temperature (°F)","ice cream sales ($)","dollars","degree"],["height (in)","arm span (in)","inches","inch"],["minutes of exercise","resting heart rate (bpm)","beats per minute","minute"]];
const gens={
  twoway:{name:"Two-way tables and association", make(){
    const [r1,r2,cs]=pick([["Juniors","Seniors",["Online","Paper","No preference"]],["Grade 9","Grade 12",["Bus","Car","Walk"]],["Morning","Afternoon",["Coffee","Tea","Water"]]]);
    const assoc=Math.random()<.6, n1=rnd(4,8)*20, n2=rnd(4,8)*20; let p1=[.5,.3,.2], p2=assoc?pick([[.25,.45,.3],[.7,.2,.1],[.35,.15,.5]]):p1.slice();
    const c1=p1.map(p=>Math.round(p*n1)), c2=p2.map(p=>Math.round(p*n2)); c1[2]=n1-c1[0]-c1[1]; c2[2]=n2-c2[0]-c2[1];
    const N=n1+n2, col0=c1[0]+c2[0];
    return {tag:"Two-way table", title:"Students were asked their preference.", stem:table(["",...cs,"Total"],[[r1,...c1,n1],[r2,...c2,n2],["Total",...cs.map((_,j)=>c1[j]+c2[j]),N]]), parts:[
      {q:`Proportion of ${r1} who chose ${cs[0]}`, a:c1[0]/n1, sol:`${fr(c1[0],n1)} = <b>${fmt(c1[0]/n1)}</b> (conditional: only the ${r1} row)`},
      {q:`Proportion of ${r2} who chose ${cs[0]}`, a:c2[0]/n2, sol:`${fr(c2[0],n2)} = <b>${fmt(c2[0]/n2)}</b>`},
      {q:`Proportion of all students who chose ${cs[0]} (marginal)`, a:col0/N, sol:`${fr(col0,N)} = <b>${fmt(col0/N)}</b>`},
      {q:`Proportion of ${cs[1]} choosers who are ${r2}`, a:c2[1]/(c1[1]+c2[1]), sol:`Given ${cs[1]}: ${fr(c2[1],c1[1]+c2[1])} = <b>${fmt(c2[1]/(c1[1]+c2[1]))}</b>`},
      {q:"Is there an association between group and preference in this sample?", a:assoc?"yes":"no", choices:YN, sol:assoc?`<b>Yes</b>: the conditional distributions differ (${r1}: ${c1.map(c=>fmt(c/n1,2)).join(", ")}; ${r2}: ${c2.map(c=>fmt(c/n2,2)).join(", ")}).`:`<b>No</b>: the conditional distributions are the same (${c1.map(c=>fmt(c/n1,2)).join(", ")} in both groups).`}]}; }},
  lsrl:{name:"Regression line from summary statistics", make(){
    const [xv,yv,u,xu]=pick(CTX), mx=rnd(4,60), sx=rnd(2,12), my=rnd(40,90), sy=rnd(4,20), r=pick([-1,1])*rnd(50,95)/100, b=r*sy/sx, a=my-b*mx, x0=mx+rnd(-2,2)*sx/2|0, y0=Math.round(a+b*x0+rnd(-8,8));
    return {tag:"Regression", title:`x = ${xv}, y = ${yv}.`, stem:`<p>x̄ = ${mx}, s<sub>x</sub> = ${sx}; ȳ = ${my}, s<sub>y</sub> = ${sy}; r = ${r}.</p>`, parts:[
      {q:"Slope b", a:b, sol:`b = r·s<sub>y</sub>/s<sub>x</sub> = ${r}(${sy}/${sx}) = <b>${fmt(b)}</b>`},
      {q:"Intercept a", a:a, tol:Math.max(0.02,0.006*Math.abs(a)), sol:`a = ȳ − b·x̄ = ${my} − ${fmt(b)}(${mx}) = <b>${fmt(a)}</b>`},
      {q:`Predicted y when x = ${x0}`, a:a+b*x0, tol:Math.max(0.03,0.006*Math.abs(a+b*x0)), sol:`ŷ = ${fmt(a,3)} + ${fmt(b,4)}(${x0}) = <b>${fmt(a+b*x0)}</b>`},
      {q:`Residual for an individual with x = ${x0} and y = ${y0}`, a:y0-(a+b*x0), tol:0.05, sol:`y − ŷ = ${y0} − ${fmt(a+b*x0)} = <b>${fmt(y0-(a+b*x0))}</b>`},
      {q:"r² (as a decimal)", a:r*r, sol:`${r}² = <b>${fmt(r*r)}</b>: about ${fmt(100*r*r,1)}% of the variation in ${yv} is accounted for by the linear model with ${xv}.`}]}; }},
  residual:{name:"Predictions and residuals", make(){
    const [xv,yv,u]=pick(CTX), a=rnd(10,80), b=pick([-1,1])*rnd(5,40)/10, x1=rnd(3,30), e=rnd(-12,12)||5, y1=+(a+b*x1+e).toFixed(1);
    return {tag:"Residuals", title:`The regression line is ŷ = ${a} ${b<0?"−":"+"} ${Math.abs(b)}x, where x = ${xv} and ŷ = predicted ${yv}.`, stem:`<p>One individual has x = ${x1} and y = ${y1}.</p>`, parts:[
      {q:"Predicted y", a:a+b*x1, sol:`ŷ = ${a} + ${b}(${x1}) = <b>${fmt(a+b*x1)}</b>`},
      {q:"Residual", a:y1-(a+b*x1), tol:0.02, sol:`residual = y − ŷ = ${y1} − ${fmt(a+b*x1)} = <b>${fmt(y1-(a+b*x1))}</b>`},
      {q:"Did the line overestimate or underestimate this individual?", a:y1>a+b*x1?"underestimate":"overestimate", choices:["overestimate","underestimate"], sol:`Residual ${y1>a+b*x1?"positive → actual is above the line → the line <b>underestimated</b>.":"negative → actual is below the line → the line <b>overestimated</b>."}`},
      {q:"Change in predicted y when x increases by 5", a:5*b, sol:`5 × slope = 5(${b}) = <b>${fmt(5*b)}</b>`}]}; }},
  rfrom:{name:"r, r² and the slope sign", make(){
    const r2=rnd(20,95)/100, neg=Math.random()<.5, r=(neg?-1:1)*Math.sqrt(r2), sx=rnd(2,9), sy=rnd(5,25);
    return {tag:"Correlation", title:`A linear model has r² = ${r2} and a ${neg?"negative":"positive"} slope.`, stem:`<p>s<sub>x</sub> = ${sx} and s<sub>y</sub> = ${sy}.</p>`, parts:[
      {q:"Correlation r", a:r, sol:`r = ${neg?"−":"+"}√${r2} = <b>${fmt(r)}</b> (sign of the slope)`},
      {q:"Slope b", a:r*sy/sx, sol:`b = r·s<sub>y</sub>/s<sub>x</sub> = ${fmt(r)}(${sy}/${sx}) = <b>${fmt(r*sy/sx)}</b>`},
      {q:"Percent of variation in y NOT explained by the model (as a decimal)", a:1-r2, sol:`1 − r² = <b>${fmt(1-r2)}</b>`},
      {q:"If every y-value were converted to different units (×2), what would r be?", a:r, sol:`Changing units does not change r: still <b>${fmt(r)}</b>.`}]}; }},
  interp:{name:"Interpreting slope, intercept, r² and s", make(){
    const [xv,yv,u,xu]=pick(CTX), a=rnd(20,80), b=rnd(5,40)/10, r2=rnd(40,90), s=rnd(15,60)/10;
    const S=[`For each additional ${xu} increase in ${xv}, the predicted ${yv} increases by ${b} ${u}.`,`For each additional ${xu} increase in ${xv}, the ${yv} increases by exactly ${b} ${u}.`,`For each 1-unit increase in ${yv}, the predicted ${xv} increases by ${b}.`,`${b}% of the variation in ${yv} is explained by ${xv}.`];
    const I=[`The predicted ${yv} when ${xv} is 0 is ${a} ${u}.`,`The ${yv} is ${a} on average.`,`When ${yv} is 0, ${xv} is ${a}.`];
    const R=[`About ${r2}% of the variation in ${yv} is accounted for by the linear model with ${xv}.`,`The predictions are correct ${r2}% of the time.`,`${r2}% of the individuals lie on the line.`];
    const Sx=[`Actual ${yv} values typically vary about ${s} ${u} from the values predicted by the line.`,`The slope typically varies by ${s}.`,`${xv} varies by ${s} on average.`];
    const mc=(arr,label)=>{ const order=L.shuffle(arr.map((t,i)=>[t,i])); return {list:`<ol type="A">${order.map(([t])=>`<li>${t}</li>`).join("")}</ol>`, ans:"ABCD"[order.findIndex(o=>o[1]===0)], choices:"ABCD".slice(0,arr.length).split("")}; };
    const m1=mc(S),m2=mc(I),m3=mc(R),m4=mc(Sx);
    return {tag:"Interpret", title:`ŷ = ${a} + ${b}x, where x = ${xv} and y = ${yv}; r² = ${r2/100}, s = ${s}.`, stem:"", parts:[
      {q:`Which correctly interprets the slope?${m1.list}`, a:m1.ans, choices:m1.choices, sol:`<b>${m1.ans}</b>: "${S[0]}" It must say <i>predicted</i>, per 1 ${xu} of x, in context.`},
      {q:`Which correctly interprets the y-intercept?${m2.list}`, a:m2.ans, choices:m2.choices, sol:`<b>${m2.ans}</b>: "${I[0]}"`},
      {q:`Which correctly interprets r²?${m3.list}`, a:m3.ans, choices:m3.choices, sol:`<b>${m3.ans}</b>: "${R[0]}"`},
      {q:`Which correctly interprets s?${m4.list}`, a:m4.ans, choices:m4.choices, sol:`<b>${m4.ans}</b>: "${Sx[0]}"`}]}; }},
  fit:{name:"Fit a line to small data (calculator)", make(){
    const n=rnd(5,7), b0=pick([-1,1])*rnd(5,30)/10, a0=rnd(10,60), x=Array.from({length:n},(_,i)=>i*2+rnd(1,3)), y=x.map(v=>Math.round(a0+b0*v+rnd(-6,6))); const m=linreg(x,y);
    return {tag:"Calculator", title:"Use LinReg(a+bx) on these data.", stem:table(["x",...x],[["y",...y]]), parts:[
      {q:"Slope b", a:m.b, tol:Math.max(0.005,0.006*Math.abs(m.b)), sol:`<b>${fmt(m.b)}</b>`},
      {q:"Intercept a", a:m.a, tol:Math.max(0.02,0.006*Math.abs(m.a)), sol:`<b>${fmt(m.a)}</b>`},
      {q:"Correlation r", a:m.r, tol:0.003, sol:`<b>${fmt(m.r)}</b>`},
      {q:`Residual for x = ${x[0]}`, a:m.res[0], tol:0.03, sol:`${y[0]} − (${fmt(m.a,3)} + ${fmt(m.b,4)}·${x[0]}) = <b>${fmt(m.res[0])}</b>${fig(scatter(x,y,{line:[m.a,m.b],H:220}))}`}]}; }}
};
L.init({key:"u2",figs,gens,ready});
})();
