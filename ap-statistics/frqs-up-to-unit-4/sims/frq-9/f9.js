/* FRQ 9 · Mindfulness program for teachers */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
const LV=[{n:'Elementary',k:900,m:20,c:'#2f6fde'},{n:'Middle',k:500,m:23,c:'#b07b0f'},{n:'High',k:600,m:25,c:'#e4573d'}];
const T=[],SCH=[];(function(){let id=0;LV.forEach((L,li)=>{for(let s=0;s<L.k/50;s++){const se=Z.randn()*1.5;SCH.push({li,start:id});for(let j=0;j<50;j++){T.push({li,sch:SCH.length-1,st:L.m+se+Z.randn()*4});id++}}})})();
const TRUE=Z.mean(T.map(t=>t.st));
ZL.labs.self=function(el){
  const c=Z.ctl(el,`<label>Who gets the program <select data-i="m"><option value="s">Teachers sign up if they want to</option><option value="r">Random assignment</option></select></label>`+Z.steps('Run the study'));
  const svg=Z.fig(el,220),o=Z.out(el,'note');const R={s:[],r:[]};const m=()=>Z.$(c,'[data-i=m]').value;
  function run(M){const g=[[],[]];for(let i=0;i<120;i++){const mot=Z.randn(),inP=M==='s'?Math.random()<1/(1+Math.exp(-1.5*mot)):i<60;g[inP?1:0].push(22-1.8*mot+Z.randn()*3)}return Z.mean(g[0])-Z.mean(g[1])}
  function draw(){const V=R[m()];Z.hist(svg,V,{lo:-3,hi:6,nb:36,step:1,fmt:v=>v,lab:'difference in mean stress (others − program group)',marks:[{x:0,t:'true program effect = 0',color:'var(--ok)'}],empty:'Press +1 to run the study.'});
    o.innerHTML=V.length?(m()==='s'?`In this simulation the program does <b>nothing</b>. Motivated teachers sign up AND would have lower stress anyway, so the program group still looks <b>${Z.f(Z.mean(V),1)}</b> points less stressed. The groups differ in more than the program.`:`With random assignment, motivation is balanced between the groups: the difference averages <b>${Z.f(Z.mean(V),2)}</b> ≈ 0, the true effect.`):'';
    if(R.s.length)Z.live('self',`when teachers chose for themselves, a program with no effect still "lowered" stress by ${Z.f(Z.mean(R.s),1)} points on average.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)R[m()].push(run(m()))},()=>{R[m()]=[]},draw);c.onchange=draw;Z.watch(svg,draw)};
function drawDistrict(svg,sel,schools){const [W,H]=Z.dims(svg);if(!W)return;const cols=10,cw=W/cols,ch=H/4,on=new Set(sel||[]),so=new Set(schools||[]);let g='';
  SCH.forEach((s,k)=>{const x0=(k%cols)*cw,y0=Math.floor(k/cols)*ch;g+=`<rect x="${x0+2}" y="${y0+2}" width="${cw-4}" height="${ch-4}" rx="5" fill="none" stroke="${so.has(k)?'var(--ink)':LV[s.li].c}" stroke-width="${so.has(k)?3.5:1.5}" opacity="${so.has(k)?1:.6}"/>`;
    for(let j=0;j<50;j++){const i=s.start+j,cx=x0+6+(j%10+.5)*(cw-12)/10,cy=y0+6+(Math.floor(j/10)+.5)*(ch-12)/5;g+=`<circle cx="${cx}" cy="${cy}" r="${on.has(i)?3.4:1.8}" style="fill:${on.has(i)?LV[s.li].c:'var(--line)'}"/>`}});svg.innerHTML=g}
const strat=()=>{const o=[];let st=0;LV.forEach(L=>{const n=Math.round(120*L.k/2000);Z.sample(L.k,n).forEach(i=>o.push(st+i));st+=L.k});return o};
const clus=()=>{const ss=Z.sample(40,3);return {ss,ids:ss.flatMap(k=>[...Array(50).keys()].map(j=>SCH[k].start+j))}};
ZL.labs.samp=function(el){
  const c=Z.ctl(el,`<button data-s="st">Stratified: 54 elementary, 30 middle, 36 high</button><button data-s="cl">Cluster: 3 whole schools</button>`+Z.steps('Repeat both plans'));
  const lg=document.createElement('div');lg.className='legend';lg.innerHTML=LV.map(L=>`<span><i style="background:${L.c}"></i>${L.n} (${L.k} teachers, typical stress ${L.m})</span>`).join('');el.appendChild(lg);
  const svg=Z.fig(el,240),o=Z.out(el);Z.lab(el,'Estimated mean stress from each sample (green = true mean of all 2,000 teachers)');const s2=Z.fig(el,170),o2=Z.out(el,'note');let sel=[],ss=[];const E={st:[],cl:[]};let miss=0;
  function strip(){const [W,H]=Z.dims(s2);if(!W)return;const p={l:96,r:14,t:8,b:34},lo=17,hi=28,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),c=Z.ink();let g=`<line x1="${xs(TRUE)}" x2="${xs(TRUE)}" y1="${p.t}" y2="${H-p.b}" stroke="var(--ok)" stroke-width="3"/>`;
    [['st','Stratified'],['cl','Cluster']].forEach(([k,t],i)=>{const y=p.t+(H-p.t-p.b)*(i+.5)/2;g+=`<text x="${p.l-8}" y="${y+4}" text-anchor="end" font-size="12" font-weight="800" fill="${c}">${t}</text>`;E[k].slice(-500).forEach(v=>g+=`<circle cx="${xs(v)}" cy="${y+(Math.random()-.5)*30}" r="2.5" fill="var(--acc)" opacity=".5"/>`)});
    g+=Z.axis(W,H,p,xs,lo,hi,1,'estimated mean stress score',v=>v);if(!E.st.length)g+=Z.empty(W,H,'Repeat both plans to compare them.');s2.innerHTML=g}
  function draw(){drawDistrict(svg,sel,ss);strip();if(E.st.length>1){o2.innerHTML=`Stratified estimates: SD <b>${Z.f(Z.sd(E.st),2)}</b>. Cluster estimates: SD <b>${Z.f(Z.sd(E.cl),2)}</b>. In ${miss} of ${E.cl.length} cluster samples (${Z.pct(miss/E.cl.length,0)}) at least one school level was missing completely, because each school has only one level.`;
    Z.live('strat',`stratified estimates had SD ${Z.f(Z.sd(E.st),2)} vs. ${Z.f(Z.sd(E.cl),2)} for cluster samples, and ${Z.pct(miss/E.cl.length,0)} of cluster samples left out a whole level.`)}}
  c.onclick=e=>{const s=e.target.dataset.s;if(!s)return;if(s==='st'){sel=strat();ss=[]}else{const r=clus();sel=r.ids;ss=r.ss}
    const lv=[0,1,2].map(l=>sel.filter(i=>T[i].li===l).length);o.innerHTML=`${s==='st'?'Stratified':'Cluster'} sample of ${sel.length} teachers: ${lv.map((n,l)=>`${LV[l].n} ${n}`).join(', ')}. Sample mean stress = <b>${Z.f(Z.mean(sel.map(i=>T[i].st)),2)}</b> (true ${Z.f(TRUE,2)}).`;draw()};
  Z.stepper(c,k=>{for(let i=0;i<k;i++){const a=strat();E.st.push(Z.mean(a.map(j=>T[j].st)));const b=clus();E.cl.push(Z.mean(b.ids.map(j=>T[j].st)));if(new Set(b.ss.map(x=>SCH[x].li)).size<3)miss++}},()=>{E.st=[];E.cl=[];miss=0},draw);Z.watch(svg,draw);Z.watch(s2,draw)};
ZL.labs.block=function(el){
  const c=Z.ctl(el,`<button data-b="1">Randomly assign within each block</button>`);const svg=Z.fig(el,200),o=Z.out(el);let A=null;const sizes=[54,30,36];
  function draw(){const [W,H]=Z.dims(svg);if(!W)return;let g='',y=0;const c=Z.ink();sizes.forEach((n,b)=>{const rh=H/3,cols=Math.ceil(n/3),cw=(W-110)/cols;g+=`<text x="4" y="${y+rh/2+4}" font-size="12" font-weight="800" fill="${LV[b].c}">${LV[b].n} (${n})</text>`;
      for(let i=0;i<n;i++){const a=A?A[b][i]:null;g+=`<circle cx="${110+(Math.floor(i/3)+.5)*cw}" cy="${y+(i%3+.5)*rh/3}" r="${Math.min(cw,rh/3)/2-1.5}" style="fill:${a===1?'var(--acc)':a===0?'#9aa4b5':'var(--line)'}"/>`}y+=rh});svg.innerHTML=g;
    o.innerHTML=A?`Within each block, exactly half get the program (dark): 27 elementary, 15 middle and 18 high school teachers. The rest are the control group (gray).`:'Number the teachers in each block and use a random number generator to choose half of each block for the program.';
    if(A)Z.live('blk','your assignment gave the program to 27 of 54 elementary, 15 of 30 middle and 18 of 36 high school teachers.')}
  c.onclick=e=>{if(e.target.dataset.b){A=sizes.map(n=>{const s=new Set(Z.sample(n,n/2));return [...Array(n).keys()].map(i=>s.has(i)?1:0)});draw()}};Z.watch(svg,draw)};
ZL.labs.placebo=function(el){
  const c=Z.ctl(el,`<label>Control group gets <select data-i="m"><option value="n">Nothing</option><option value="v">A 15-minute relaxation video each week</option></select></label>`+Z.steps('Run the experiment'));
  const svg=Z.fig(el,210),o=Z.out(el,'note');const R={n:[],v:[]};const m=()=>Z.$(c,'[data-i=m]').value;
  function run(M){const p=[],q=[];for(let i=0;i<60;i++){p.push(22-2.4-2+Z.randn()*4);q.push(22-(M==='v'?2.4:0)+Z.randn()*4)}return Z.mean(q)-Z.mean(p)}
  function draw(){const V=R[m()];Z.hist(svg,V,{lo:-2,hi:8,nb:40,step:1,fmt:v=>v,lab:'estimated effect of mindfulness (control − program)',marks:[{x:2,t:'mindfulness itself = 2',color:'var(--ok)',left:true}].concat(V.length?[{x:Z.mean(V),t:'average '+Z.f(Z.mean(V),1)}]:[]),empty:'Press +1 to run the experiment.'});
    o.innerHTML=V.length?(m()==='n'?`Any weekly time and attention lowers stress by about 2.4 points here (the placebo effect). With a do-nothing control, the estimate averages <b>${Z.f(Z.mean(V),1)}</b>: mindfulness gets credit for the attention too.`:`With the video control, both groups get weekly time and attention, so the estimate averages <b>${Z.f(Z.mean(V),1)}</b>: only the effect of mindfulness itself.`):'In this simulation, mindfulness lowers stress by 2 points, and any weekly program lowers it by another 2.4.';
    if(R.n.length&&R.v.length)Z.live('plac',`no-treatment control estimated ${Z.f(Z.mean(R.n),1)} points; the video control estimated ${Z.f(Z.mean(R.v),1)} (true mindfulness effect 2).`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)R[m()].push(run(m()))},()=>{R[m()]=[]},draw);c.onchange=draw;Z.watch(svg,draw)};
ZL.viz.lead=el=>{el.innerHTML='<div class="legend"><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 9px">"Given how overworked teachers are…" → reminds everyone they are overworked</span><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 9px">"wouldn\'t … be helpful?" → expects a yes</span><span>Result: support for the program is <b>overestimated</b>.</span></div>'};
ZL.viz.bv=function(el){const svg=Z.fig(el,170);Z.watch(svg,()=>Z.box(svg,LV.map(L=>({name:L.n,five:[L.m-8,L.m-2.7,L.m,L.m+2.7,L.m+8],color:L.c})),{lo:10,hi:34,step:2,lab:'typical stress scores by school level',nl:90}));const l=document.createElement('div');l.className='legend';l.innerHTML='<span>Stress differs by level. Comparing program vs. control <b>within</b> each level removes this variability.</span>';el.appendChild(l)};
ZL.viz.blind=el=>{el.innerHTML='<div class="legend"><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 9px">Teachers know if they are in the program → not blind</span><span style="border:2px solid var(--ok);border-radius:10px;padding:4px 9px">Person scoring the questionnaires → can be blind (single-blind)</span></div>'};
ZL.viz.scope=el=>Z.scope(el,true,true,{note:'120 teachers randomly selected AND treatments randomly assigned → generalize to all 2,000 district teachers, and cause and effect.'});
ZL.viz.stat=el=>{el.innerHTML='<table class="tbl"><tr><th>Statistic (these 120 teachers)</th><th>Parameter (all district teachers)</th></tr><tr><td>x̄<sub>control</sub> − x̄<sub>program</sub> = 22.6 − 18.2 = 4.4</td><td>μ<sub>control</sub> − μ<sub>program</sub></td></tr></table>'};
ZL.viz.iq=el=>Z.iq(el,[['Variables','treatment and stress score','var(--acc)'],['Parameter','mean stress score for each treatment','#2f6fde'],['Population','ALL teachers in the district','var(--ok)']]);
})();
