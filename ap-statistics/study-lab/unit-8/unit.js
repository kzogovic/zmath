/* Unit 8 study lab: chi-square */
(function(){
const L=window.LAB, {rnd,pick,shuffle,fmt,chiUpper,dchi,fig,curve,table,$}=L;
function obsExp(names,O,E){ const W=560,H=230,pad=40,base=H-40,n=names.length,bw=(W-2*pad)/n,mx=Math.max(...O,...E); let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="observed vs expected">`;
  names.forEach((nm,i)=>{ const x=pad+i*bw, ho=O[i]/mx*(base-24), he=E[i]/mx*(base-24); s+=`<rect x="${x+bw*.12}" y="${base-ho}" width="${bw*.36}" height="${ho}" style="fill:var(--ca);stroke:#111"/><rect x="${x+bw*.52}" y="${base-he}" width="${bw*.36}" height="${he}" style="fill:var(--cb);stroke:#111"/><text x="${x+bw/2}" y="${base+18}" text-anchor="middle" font-size="13">${nm}</text><text x="${x+bw*.3}" y="${base-ho-4}" text-anchor="middle" font-size="12">${fmt(O[i],1)}</text><text x="${x+bw*.7}" y="${base-he-4}" text-anchor="middle" font-size="12">${fmt(E[i],1)}</text>`; });
  return s+`<rect x="${W-170}" y="6" width="12" height="12" style="fill:var(--ca)"/><text x="${W-152}" y="17" font-size="12">observed</text><rect x="${W-90}" y="6" width="12" height="12" style="fill:var(--cb)"/><text x="${W-72}" y="17" font-size="12">expected</text></svg>`; }
const chiCurve=(df,x,o={})=>curve({f:v=>dchi(v,df),lo:0,hi:Math.max(df*3.2,x*1.15,10),shade:[[x,999]],marks:[{x,label:"χ² = "+fmt(x,2)}],lab:`χ² with df = ${df}`,...o});
const figs={
  chidists:()=>[1,3,6,10].map(df=>fig(curve({f:v=>dchi(v,df),lo:0.05,hi:25,H:130,lab:`df = ${df} (mean ${df})`}))).join(""),
  gofbars:()=>fig(obsExp(["Red","Orange","Yellow","Green"],[50,45,48,57],[60,40,40,60]))
};
function chi(O,E){ return O.reduce((s,o,i)=>s+(o-E[i])**2/E[i],0); }
function ready(){
  const grun=()=>{ const rows=$("#gIn").value.trim().split(/\n+/).map(l=>l.split(/[,\t;]+/).map(s=>s.trim())).filter(r=>r.length>=3), out=$("#gOut");
    if(rows.length<2){ out.textContent="Enter at least 2 categories."; return; }
    const nm=rows.map(r=>r[0]), O=rows.map(r=>+r[1]); let P=rows.map(r=>parseFloat(r[2])/(String(r[2]).includes("%")?100:1)); const sp=P.reduce((a,b)=>a+b,0);
    if(O.some(isNaN)||P.some(isNaN)){ out.textContent="Each line needs: name, count, proportion."; return; }
    if(Math.abs(sp-1)>0.01){ out.innerHTML=`Claimed proportions add to ${fmt(sp,3)}, not 1.`; return; }
    const n=O.reduce((a,b)=>a+b,0), E=P.map(p=>n*p), comps=O.map((o,i)=>(o-E[i])**2/E[i]), x=comps.reduce((a,b)=>a+b,0), df=O.length-1, p=chiUpper(x,df), big=comps.indexOf(Math.max(...comps));
    $("#gFig").innerHTML=obsExp(nm,O,E)+chiCurve(df,x);
    out.innerHTML=table(["Category","Observed","Expected","(O−E)²/E"],nm.map((c,i)=>[c,O[i],fmt(E[i],2),fmt(comps[i],3)]))+`n = ${n}; all expected ≥ 5? <b>${E.every(e=>e>=5)?"yes":"NO: condition fails"}</b><br>χ² = <b>${fmt(x,3)}</b>, df = ${df}, p-value = <b>${fmt(p,4)}</b><br>${p<0.05?"Reject H₀ at α = 0.05: convincing evidence the claimed distribution is wrong.":"Fail to reject H₀ at α = 0.05: not convincing evidence the claimed distribution is wrong."}<br>Largest contribution: <b>${nm[big]}</b> (observed ${O[big]} ${O[big]>E[big]?"above":"below"} expected ${fmt(E[big],1)}).`; };
  $("#gIn").addEventListener("input",grun); grun();
  const xrun=()=>{ const M=$("#xIn").value.trim().split(/\n+/).map(l=>(l.match(/\d*\.?\d+/g)||[]).map(Number)).filter(r=>r.length); const out=$("#xOut");
    if(M.length<2||M.some(r=>r.length!==M[0].length)||M[0].length<2){ out.textContent="Enter at least 2 rows with the same number of counts."; return; }
    const R=M.map(r=>r.reduce((a,b)=>a+b,0)), Cc=M[0].map((_,j)=>M.reduce((s,r)=>s+r[j],0)), N=R.reduce((a,b)=>a+b,0), E=M.map((r,i)=>r.map((_,j)=>R[i]*Cc[j]/N));
    let x=0; M.forEach((r,i)=>r.forEach((o,j)=>{ x+=(o-E[i][j])**2/E[i][j]; })); const df=(M.length-1)*(M[0].length-1), p=chiUpper(x,df);
    out.innerHTML=`<b>Observed (expected)</b>`+table(["",...M[0].map((_,j)=>"Col "+(j+1)),"Total"],[...M.map((r,i)=>["Row "+(i+1),...r.map((o,j)=>`${o} (${fmt(E[i][j],2)})`),R[i]]),["Total",...Cc,N]])+`All expected ≥ 5? <b>${E.flat().every(e=>e>=5)?"yes":"NO"}</b><br>χ² = <b>${fmt(x,3)}</b>, df = (${M.length} − 1)(${M[0].length} − 1) = ${df}, p-value = <b>${fmt(p,4)}</b>`+fig(chiCurve(df,x,{H:170}),420); };
  $("#xIn").addEventListener("input",xrun); xrun();
}
const T4=0.004;
const gens={
  gof:{name:"Goodness-of-fit test", make(){
    const S=pick([{t:"A die is rolled",cats:["1","2","3","4","5","6"],p:[1,1,1,1,1,1].map(x=>x/6)},{t:"A candy company claims its colors are",cats:["Red","Orange","Yellow","Green"],p:[.3,.2,.2,.3]},{t:"A store claims customers visit on weekdays as follows",cats:["Mon","Tue","Wed","Thu","Fri"],p:[.15,.15,.2,.2,.3]},{t:"Blood types in a region are claimed to be",cats:["O","A","B","AB"],p:[.45,.4,.11,.04]}]);
    const n=pick([120,150,200,240,300]), shift=Math.random()<.5; let O=S.p.map(p=>Math.max(1,Math.round(n*p*(shift?(0.75+0.5*Math.random()):(0.92+0.16*Math.random())))));
    const N=O.reduce((a,b)=>a+b,0), E=S.p.map(p=>N*p), x=chi(O,E), df=S.cats.length-1, pv=chiUpper(x,df), k=rnd(0,S.cats.length-1);
    return {tag:"GOF", title:`${S.t} ${S.cats.map((c,i)=>`${c}: ${fmt(S.p[i]*100,1)}%`).join(", ")}. A random sample gives these counts:`, stem:table(["",...S.cats,"Total"],[["Observed",...O,N]]), parts:[
      {q:`Expected count for ${S.cats[k]}`, a:E[k], tol:0.06, sol:`${N} × ${fmt(S.p[k],4)} = <b>${fmt(E[k],3)}</b>`},
      {q:"χ² statistic", a:x, tol:Math.max(0.02,0.006*x), sol:`Σ(O − E)²/E = ${O.map((o,i)=>fmt((o-E[i])**2/E[i],3)).join(" + ")} = <b>${fmt(x,3)}</b>`},
      {q:"df", a:df, tol:0.01, sol:`${S.cats.length} − 1 = <b>${df}</b>`},
      {q:"p-value", a:pv, tol:T4, sol:`χ²cdf(${fmt(x,3)}, 1E99, ${df}) = <b>${fmt(pv)}</b>${fig(chiCurve(df,x))}`},
      {q:"Decision at α = 0.05", a:pv<0.05?"reject H₀":"fail to reject H₀", choices:["reject H₀","fail to reject H₀"], sol:`<b>${pv<0.05?"Reject H₀: convincing evidence the claimed distribution is not correct":"Fail to reject H₀: not convincing evidence the claim is wrong"}</b>.`}]}; }},
  expected:{name:"Expected counts in a two-way table", make(){
    const r=2, c=3, M=Array.from({length:r},()=>Array.from({length:c},()=>rnd(10,60))), R=M.map(x=>x.reduce((a,b)=>a+b,0)), Cc=M[0].map((_,j)=>M[0][j]+M[1][j]), N=R[0]+R[1], i=rnd(0,1), j=rnd(0,2);
    const rows=["Group A","Group B"], cols=["Low","Medium","High"];
    return {tag:"Expected", title:"Observed counts:", stem:table(["",...cols,"Total"],[...M.map((x,k)=>[rows[k],...x,R[k]]),["Total",...Cc,N]]), parts:[
      {q:`Expected count for ${rows[i]}, ${cols[j]}`, a:R[i]*Cc[j]/N, tol:0.06, sol:`${R[i]} × ${Cc[j]} / ${N} = <b>${fmt(R[i]*Cc[j]/N,3)}</b>`},
      {q:`Expected count for ${rows[1-i]}, ${cols[(j+1)%3]}`, a:R[1-i]*Cc[(j+1)%3]/N, tol:0.06, sol:`${R[1-i]} × ${Cc[(j+1)%3]} / ${N} = <b>${fmt(R[1-i]*Cc[(j+1)%3]/N,3)}</b>`},
      {q:"df", a:2, tol:0.01, sol:"(2 − 1)(3 − 1) = <b>2</b>"},
      {q:`Component (O − E)²/E for ${rows[i]}, ${cols[j]}`, a:(M[i][j]-R[i]*Cc[j]/N)**2/(R[i]*Cc[j]/N), tol:0.01, sol:`(${M[i][j]} − ${fmt(R[i]*Cc[j]/N,3)})² / ${fmt(R[i]*Cc[j]/N,3)} = <b>${fmt((M[i][j]-R[i]*Cc[j]/N)**2/(R[i]*Cc[j]/N),4)}</b>`}]}; }},
  twoway:{name:"χ² test for a two-way table", make(){
    const S=pick([{t:"A random sample of 250 adults classified by age group and preferred news source.",kind:"independence",rows:["18–34","35–54","55+"],cols:["Online","TV"]},{t:"Random samples of students from three schools were asked whether they eat breakfast.",kind:"homogeneity",rows:["School A","School B","School C"],cols:["Yes","No"]},{t:"Volunteers were randomly assigned to three diets; whether each lost weight was recorded.",kind:"homogeneity",rows:["Diet 1","Diet 2","Diet 3"],cols:["Lost","Did not"]}]);
    const assoc=Math.random()<.55, M=S.rows.map((_,i)=>{ const n=rnd(50,100), p=assoc?[0.35,0.55,0.7][i]:0.5+0.05*(Math.random()-.5); const a=Math.round(n*p); return [a,n-a]; });
    const R=M.map(r=>r[0]+r[1]), Cc=[0,1].map(j=>M.reduce((s,r)=>s+r[j],0)), N=R.reduce((a,b)=>a+b,0), E=M.map((r,i)=>r.map((_,j)=>R[i]*Cc[j]/N)); let x=0; M.forEach((r,i)=>r.forEach((o,j)=>{ x+=(o-E[i][j])**2/E[i][j]; })); const pv=chiUpper(x,2);
    return {tag:"Two-way χ²", title:S.t, stem:table(["",...S.cols,"Total"],[...M.map((r,i)=>[S.rows[i],...r,R[i]]),["Total",...Cc,N]]), parts:[
      {q:"Which test?", a:S.kind, choices:["goodness of fit","homogeneity","independence"], sol:S.kind==="independence"?"One sample, two variables → <b>independence</b>.":"Several samples or treatment groups, one variable → <b>homogeneity</b>."},
      {q:"χ² statistic", a:x, tol:Math.max(0.02,0.006*x), sol:`Expected counts: ${E.map(r=>r.map(e=>fmt(e,2)).join(", ")).join(" | ")}. χ² = <b>${fmt(x,3)}</b>`},
      {q:"df", a:2, tol:0.01, sol:"(3 − 1)(2 − 1) = <b>2</b>"},
      {q:"p-value", a:pv, tol:T4, sol:`<b>${fmt(pv)}</b>${fig(chiCurve(2,x,{H:170}))}`},
      {q:"Decision at α = 0.05", a:pv<0.05?"reject H₀":"fail to reject H₀", choices:["reject H₀","fail to reject H₀"], sol:`<b>${pv<0.05?"Reject H₀":"Fail to reject H₀"}</b>: ${pv<0.05?(S.kind==="independence"?"convincing evidence of an association.":"convincing evidence that the distributions differ."):"not convincing evidence of "+(S.kind==="independence"?"an association.":"a difference.")}`}]}; }},
  which:{name:"Which test? (concepts)", make(){
    const Q=shuffle([["A random sample of 500 voters is classified by party and by opinion on a bond.","independence"],["Is a spinner fair? It is spun 120 times and the 4 colors are counted.","goodness of fit"],["Separate random samples of 100 freshmen and 100 seniors are asked their favorite lunch.","homogeneity"],["Patients randomly assigned to 3 treatments; outcome: improved / not.","homogeneity"],["The distribution of M&M colors in a bag vs. the company's claim.","goodness of fit"]]).slice(0,3);
    return {tag:"Concepts", title:"Choose the test, and answer the concept questions.", stem:"", parts:[...Q.map(([q,a])=>({q,a,choices:["goodness of fit","homogeneity","independence"],sol:`<b>${a}</b>`})),
      {q:"The Large Counts condition for χ² checks…", a:"expected counts ≥ 5", choices:["expected counts ≥ 5","observed counts ≥ 5","n ≥ 30"], sol:"All <b>expected counts ≥ 5</b>."},
      {q:"A 4 × 3 table has df =", a:6, tol:0.01, sol:"(4 − 1)(3 − 1) = <b>6</b>"}]}; }}
};
L.init({key:"u8",figs,gens,ready});
})();
