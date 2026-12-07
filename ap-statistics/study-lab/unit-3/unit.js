/* Unit 3 study lab: collecting data */
(function(){
const L=window.LAB, {rnd,pick,shuffle,fmt,rnorm,mean,fig,histogram,$}=L;
const ROWC=["#f2b8a8","#f6cdb5","#e7dcc6","#cfe3d8","#a9d8c6"];
function grid(sel,o={}){ const S=new Set(sel), c=o.cell||26, W=10*c+20, H=10*c+(o.labels?40:20); let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="grid of 100 houses">`;
  for(let r=0;r<10;r++) for(let k=0;k<10;k++){ const i=r*10+k, x=10+k*c, y=10+r*c; s+=`<rect x="${x}" y="${y}" width="${c-3}" height="${c-3}" style="fill:${o.rows?ROWC[Math.floor(r/2)]:"#eee"};stroke:${S.has(i)?"#111":"#bbb"};stroke-width:${S.has(i)?2.5:.8}"/>`; if(S.has(i)) s+=`<circle cx="${x+(c-3)/2}" cy="${y+(c-3)/2}" r="${c/4}" style="fill:var(--acc)"/>`; }
  if(o.labels) s+=`<text x="${W/2}" y="${H-12}" text-anchor="middle" font-size="15" font-weight="700">${o.labels}</text>`; return s+"</svg>"; }
const pickN=(arr,n)=>shuffle(arr).slice(0,n);
const SEL={srs:()=>pickN([...Array(100).keys()],10), strat:()=>[0,1,2,3,4].flatMap(st=>pickN(Array.from({length:20},(_,j)=>st*20+j),2)), clus:()=>{ const cols=pickN([...Array(10).keys()],1); return Array.from({length:10},(_,r)=>r*10+cols[0]); }, sys:()=>{ const s=rnd(0,9); return Array.from({length:10},(_,j)=>s+10*j); }, conv:()=>[...Array(10).keys()]};
// cluster in the figure = whole columns? streets are rows (strata); clusters = columns (each column crosses all streets)
SEL.clus=()=>{ const cols=pickN([...Array(10).keys()],2); return cols.flatMap(c=>Array.from({length:10},(_,r)=>r*10+c)).slice(0,20); };

const figs={
  methodsfig:()=>`<div class="grid4">${[["srs","SRS: any 10"],["strat","Stratified: 2 from every street (row pair)"],["clus","Cluster: every house in 2 random blocks (columns)"],["sys","Systematic: random start, every 10th"]].map(([k,l])=>`<div>${fig(grid(SEL[k](),{rows:1,cell:20}))}<p class="cap">${l}</p></div>`).join("")}</div>`,
  designfig:()=>{ const box=(x,y,w,t,c="#fff")=>`<rect x="${x}" y="${y}" width="${w}" height="40" style="fill:${c};stroke:#111"/><text x="${x+w/2}" y="${y+25}" text-anchor="middle" font-size="14">${t}</text>`, ar=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:#111;stroke-width:1.4" marker-end="url(#ah)"/>`;
    const defs=`<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#111"/></marker></defs>`;
    const crd=`<svg viewBox="0 0 560 150" role="img" aria-label="completely randomized design">${defs}${box(10,55,110,"40 students","#e7dcc6")}${box(150,55,100,"Random","#f2b8a8")}${box(290,10,130,"Group 1 (20): new")}${box(290,100,130,"Group 2 (20): old")}${box(450,55,100,"Compare","#a9d8c6")}${ar(120,75,148,75)}${ar(250,70,288,32)}${ar(250,80,288,118)}${ar(420,30,448,68)}${ar(420,120,448,84)}</svg>`;
    const blk=`<svg viewBox="0 0 560 200" role="img" aria-label="randomized block design">${defs}${box(10,30,110,"20 boys","#cfe3d8")}${box(10,130,110,"20 girls","#f6cdb5")}${box(150,30,80,"Random","#f2b8a8")}${box(150,130,80,"Random","#f2b8a8")}${box(260,0,120,"10: new")}${box(260,50,120,"10: old")}${box(260,100,120,"10: new")}${box(260,150,120,"10: old")}${box(410,30,140,"Compare (boys)","#a9d8c6")}${box(410,130,140,"Compare (girls)","#a9d8c6")}${ar(120,50,148,50)}${ar(120,150,148,150)}${ar(230,45,258,22)}${ar(230,55,258,70)}${ar(230,145,258,122)}${ar(230,155,258,170)}${ar(380,20,408,45)}${ar(380,70,408,55)}${ar(380,120,408,145)}${ar(380,170,408,155)}</svg>`;
    return `<div class="grid2"><div>${fig(crd)}<p class="cap">Completely randomized design</p></div><div>${fig(blk)}<p class="cap">Randomized block design (blocked by gender)</p></div></div>`; }
};

function ready(){
  const inc=Array.from({length:100},(_,i)=>Math.round(130-Math.floor(i/20)*20+12*rnorm())), mu=mean(inc);
  const show=m=>{ const s=SEL[m](), est=mean(s.map(i=>inc[i])); $("#sFig").innerHTML=grid(s,{rows:1,labels:"darker outline = selected"});
    $("#sOut").innerHTML=`True mean income: <b>$${fmt(mu,1)}k</b><br>This sample (${s.length} houses): <b>$${fmt(est,1)}k</b><br>Error: ${fmt(est-mu,1)}k<br><br>${{srs:"SRS: unbiased; the error is just chance.",strat:"Stratified: every street is represented, so estimates vary less from sample to sample.",clus:"Cluster: each block contains every street, so it's like a mini-population: cheap and unbiased.",sys:"Systematic: a random start keeps it unbiased.",conv:"Convenience: only the richest street → big <b>overestimate</b>. That's bias, and a bigger convenience sample would not fix it."}[m]}<br><i>Click the same method again to see sampling variability.</i>`; };
  document.querySelectorAll("#sampex [data-m]").forEach(b=>b.onclick=()=>show(b.dataset.m)); show("srs");
  const fit=Array.from({length:20},()=>Math.round(50+15*rnorm()));
  const draw=(g1,txt)=>{ const g2=[...Array(20).keys()].filter(i=>!g1.includes(i)), m1=mean(g1.map(i=>fit[i])), m2=mean(g2.map(i=>fit[i]));
    let s=`<svg viewBox="0 0 560 150" role="img" aria-label="two groups">`; const row=(ids,y,lab)=>{ s+=`<text x="10" y="${y+22}" font-size="14" font-weight="700">${lab}</text>`; ids.forEach((i,k)=>{ s+=`<circle cx="${110+k*44}" cy="${y+16}" r="16" style="fill:${`hsl(${fit[i]*2},55%,70%)`};stroke:#111"/><text x="${110+k*44}" y="${y+21}" text-anchor="middle" font-size="12">${fit[i]}</text>`; }); };
    row(g1,10,"Group 1"); row(g2,80,"Group 2"); $("#aFig").innerHTML=s+"</svg>";
    $("#aOut").innerHTML=`Average fitness: Group 1 = <b>${fmt(m1,1)}</b>, Group 2 = <b>${fmt(m2,1)}</b> (difference ${fmt(m1-m2,1)}).<br>${txt}`; };
  $("#aRand").onclick=()=>draw(shuffle([...Array(20).keys()]).slice(0,10),"Random assignment: the groups are usually similar, so fitness is balanced and can't explain a difference in the response.");
  $("#aChoice").onclick=()=>draw([...Array(20).keys()].sort((a,b)=>fit[b]-fit[a]).slice(0,10),"Letting the fittest volunteers choose the new program makes the groups very different: fitness is now <b>confounded</b> with the treatment.");
  $("#aMany").onclick=()=>{ const d=Array.from({length:500},()=>{ const g=shuffle([...Array(20).keys()]); return mean(g.slice(0,10).map(i=>fit[i]))-mean(g.slice(10).map(i=>fit[i])); });
    $("#aFig").innerHTML=histogram(d,{lab:"Difference in average fitness (Group 1 − Group 2)",marks:[{x:0,label:"0"}]}); $("#aOut").innerHTML=`500 random assignments: the differences are centered at <b>0</b> (mean ${fmt(mean(d),2)}). Random assignment doesn't make groups identical, but it balances them <b>on average</b> and makes large differences unlikely.`; };
  $("#aRand").click();
}

const M={SRS:"simple random sample",ST:"stratified random sample",CL:"cluster sample",SY:"systematic random sample",CO:"convenience sample",VR:"voluntary response sample"};
const MC=Object.values(M);
const SCEN={SRS:[n=>`A principal numbers all ${n} students 1–${n} and uses a random number generator to choose 60 different numbers.`,()=>`A company puts every employee's ID in a computer and randomly selects 40 IDs.`],
 ST:[()=>`A researcher randomly selects 25 freshmen, 25 sophomores, 25 juniors and 25 seniors.`,()=>`A city randomly chooses 30 households from each of its 6 neighborhoods.`],
 CL:[()=>`An airline randomly selects 5 flights and surveys every passenger on those flights.`,()=>`A teacher randomly picks 3 homerooms and surveys every student in them.`],
 SY:[()=>`A store manager picks a random number from 1 to 20, then surveys that customer and every 20th customer after.`,()=>`From an alphabetical list, an inspector starts at a random name among the first 10 and takes every 10th name.`],
 CO:[()=>`A reporter interviews the first 50 people who walk out of a coffee shop.`,()=>`A student surveys the classmates sitting near her at lunch.`],
 VR:[()=>`A TV show asks viewers to text YES or NO to vote on a new law.`,()=>`A website posts a poll and anyone who visits can answer.`]};
const BIAS=[["undercoverage","A phone survey uses a list of landline numbers to estimate how much time adults spend on social media.","overestimate","underestimate","Young adults (who rarely have landlines and use social media more) are left out, so the estimate is likely too <b>low</b>.","underestimate"],
 ["nonresponse","A survey about free time is mailed to 500 parents. Only 120 return it.","overestimate","underestimate","Parents with little free time didn't respond, so the average free time will likely be too <b>high</b>.","overestimate"],
 ["response bias","Students are asked in person by their teacher, \"Have you ever cheated on a test?\"","overestimate","underestimate","Students may lie to their teacher, so the proportion who cheated will likely be too <b>low</b>.","underestimate"],
 ["voluntary response","An online poll asks readers whether the new parking fees are unfair.","overestimate","underestimate","People with strong (usually negative) feelings choose to respond, so the proportion who think the fees are unfair is likely too <b>high</b>.","overestimate"],
 ["question wording","\"Given the dangers of texting while driving, do you support a ban?\"","overestimate","underestimate","The leading wording pushes people to say yes, so support is likely too <b>high</b>.","overestimate"]];
const gens={
  method:{name:"Name the sampling method", make(){ const ks=shuffle(Object.keys(M)).slice(0,4);
    return {tag:"Sampling", title:"Name the sampling method in each situation.", stem:"", parts:ks.map(k=>({q:pick(SCEN[k])(rnd(800,2000)), a:M[k], choices:MC, sol:`<b>${M[k]}</b>. ${({SRS:"Every group of that size is equally likely.",ST:"Some from <i>every</i> group (stratum).",CL:"<i>All</i> individuals from some randomly chosen groups (clusters).",SY:"Random start, then every k-th.",CO:"Easy-to-reach individuals: likely biased.",VR:"People choose themselves: likely biased."})[k]}`}))}; }},
  bias:{name:"Identify the bias and its direction", make(){ const bs=shuffle(BIAS).slice(0,2), names=BIAS.map(b=>b[0]);
    return {tag:"Bias", title:"For each survey, name the most likely bias and its direction.", stem:bs.map((b,i)=>`<p><b>Survey ${i+1}.</b> ${b[1]}</p>`).join(""), parts:bs.flatMap((b,i)=>[
      {q:`Survey ${i+1}: type of bias`, a:b[0], choices:names, sol:`<b>${b[0]}</b>`},
      {q:`Survey ${i+1}: the estimate is most likely to…`, a:b[5], choices:["overestimate","underestimate"], sol:b[4]}])}; }},
  study:{name:"Observational study or experiment? Scope", make(){
    const S=pick([{t:"Researchers randomly select 500 adults and record how many hours they sleep and their blood pressure.",exp:false,rs:true,ra:false},
      {t:"60 volunteers are randomly assigned to drink either green tea or water daily; their cholesterol is measured after 8 weeks.",exp:true,rs:false,ra:true},
      {t:"A random sample of 200 students from a large school is randomly split into two groups: one uses flashcards, the other rereads notes; test scores are compared.",exp:true,rs:true,ra:true},
      {t:"A teacher compares the grades of students who chose to join a study club with those who did not.",exp:false,rs:false,ra:false},
      {t:"A doctor gives a new drug to the patients who ask for it and the old drug to the others, then compares recovery times.",exp:true,rs:false,ra:false}]);
    return {tag:"Scope", title:S.t, stem:"", parts:[
      {q:"Observational study or experiment?", a:S.exp?"experiment":"observational study", choices:["experiment","observational study"], sol:S.exp?"A treatment is imposed: <b>experiment</b>.":"Nothing is imposed; variables are just recorded: <b>observational study</b>."},
      {q:"Can we conclude cause and effect?", a:S.ra?"yes":"no", choices:["yes","no"], sol:S.ra?"<b>Yes</b>: treatments were randomly assigned.":"<b>No</b>: no random assignment, so confounding variables could explain the difference."},
      {q:"Can we generalize to a larger population?", a:S.rs?"yes":"no", choices:["yes","no"], sol:S.rs?"<b>Yes</b>: the individuals were randomly selected from the population.":"<b>No</b>: not a random sample; results apply only to individuals like these."}]}; }},
  parts:{name:"Units, treatments, response, design", make(){
    const E=pick([{t:"A farmer has 24 plots. 12 are on a hill and 12 in a valley. Within each location, plots are randomly assigned to fertilizer A or B (6 each). Corn yield is measured.",u:"plots of land",k:2,r:"corn yield",d:"randomized block"},
      {t:"30 runners each run 1 mile in new shoes and 1 mile in old shoes on different days, in random order. Times are recorded.",u:"runners",k:2,r:"mile time",d:"matched pairs"},
      {t:"90 volunteers are randomly assigned to 3 groups: 0, 1 or 2 cups of coffee. Reaction time is measured.",u:"volunteers",k:3,r:"reaction time",d:"completely randomized"},
      {t:"48 tomato plants are randomly assigned to one of 4 watering schedules (12 each). Plant height after 6 weeks is measured.",u:"tomato plants",k:4,r:"plant height",d:"completely randomized"}]);
    const U=["plots of land","runners","volunteers","tomato plants"], R=["corn yield","mile time","reaction time","plant height"];
    return {tag:"Design", title:E.t, stem:"", parts:[
      {q:"Experimental units", a:E.u, choices:U, sol:`<b>${E.u}</b>: what the treatments are applied to.`},
      {q:"Number of treatments", a:E.k, sol:`<b>${E.k}</b>`},
      {q:"Response variable", a:E.r, choices:R, sol:`<b>${E.r}</b>: what is measured.`},
      {q:"Design", a:E.d, choices:["completely randomized","randomized block","matched pairs"], sol:`<b>${E.d}</b>${E.d==="randomized block"?": randomized separately within each block (hill, valley).":E.d==="matched pairs"?": each runner gets both treatments in random order.":": all units randomly assigned to treatments."}`}]}; }},
  digits:{name:"Select an SRS with random digits", make(){
    const N=pick([40,60,80,90]), d=Array.from({length:40},()=>rnd(0,9)).join(""), lines=d.match(/.{5}/g).join(" ");
    const picks=[]; for(let i=0;i+1<d.length&&picks.length<3;i+=2){ const v=+d.slice(i,i+2); if(v>=1&&v<=N&&!picks.includes(v)) picks.push(v); }
    if(picks.length<3) return null;
    return {tag:"Random digits", title:`Label ${N} students 01–${N}. Use the line of random digits, reading two digits at a time, to choose 3 students (skip 00, numbers above ${N}, and repeats).`, stem:`<p style="font-family:monospace;font-size:1.15em">${lines}</p>`, parts:picks.map((v,i)=>({q:`Student chosen ${["first","second","third"][i]}`, a:v, tol:0.01, sol:`Pairs: ${d.match(/.{2}/g).slice(0,12).join(", ")}… → selected <b>${picks.join(", ")}</b>.`}))}; }},
  confound:{name:"Confounding and random assignment", make(){
    const C=pick([["Students who eat breakfast have higher grades.","family income","ate breakfast","grades"],["People who own pets live longer.","activity level","owning a pet","lifespan"],["Students who use tutoring score lower on tests.","prior achievement","using tutoring","test scores"]]);
    return {tag:"Confounding", title:`An observational study finds: "${C[0]}"`, stem:"", parts:[
      {q:"Can we say the explanatory variable causes the response?", a:"no", choices:["yes","no"], sol:"<b>No</b>: observational study; possible confounding."},
      {q:`Is “${C[1]}” a possible confounding variable?`, a:"yes", choices:["yes","no"], sol:`<b>Yes</b>: ${C[1]} may be related to ${C[2]} AND affect ${C[3]}, so their effects can't be separated.`},
      {q:"What would let us test cause and effect?", a:"randomly assign the treatment", choices:["randomly assign the treatment","take a larger sample","use a stratified sample"], sol:"<b>Randomly assign the treatment</b> in an experiment."}]}; }}
};
L.init({key:"u3",figs,gens,ready});
})();
