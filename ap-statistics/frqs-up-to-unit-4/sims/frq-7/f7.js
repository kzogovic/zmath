/* FRQ 7 · Typing methods experiment */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
const EXP=[...Array(60).keys()].map(()=>Math.random()<0.4);
ZL.labs.asg=function(el){
  const c=Z.ctl(el,`<button data-a="1">Randomly choose 30 numbers from 1–60</button>`+Z.steps('Repeat the assignment'));
  const svg=Z.fig(el,230),o=Z.out(el);Z.lab(el,'Share of experienced typists in Method A minus Method B, for each random assignment');const sv2=Z.fig(el,190),o2=Z.out(el,'note');let A=null;const D=[];
  const assign=()=>{const s=new Set(Z.sample(60,30));A=[...Array(60).keys()].map(i=>s.has(i)?1:0);D.push(A.filter((a,i)=>a&&EXP[i]).length/30-A.filter((a,i)=>!a&&EXP[i]).length/30)};
  function draw(){const [W,H]=Z.dims(svg);if(W){const cols=W<520?10:15,cw=W/cols,ch=(H-4)/(60/cols),c=Z.ink();let g='';for(let i=0;i<60;i++){const x=(i%cols+.5)*cw,y=(Math.floor(i/cols)+.5)*ch+2,a=A?A[i]:null;g+=`<circle cx="${x}" cy="${y}" r="${Math.min(cw,ch)/2-3}" style="fill:${a===1?'#e4573d':a===0?'#2f6fde':'var(--line)'}" ${EXP[i]?'stroke="var(--ink)" stroke-width="3"':''}/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${a==null?c:'#fff'}">${i+1}</text>`}svg.innerHTML=g}
    Z.hist(sv2,D,{lo:-.5,hi:.5,nb:30,step:.1,fmt:v=>(v*100).toFixed(0)+'%',lab:'difference in % experienced (A − B)',marks:[{x:0,t:'0',color:'var(--ok)'}],empty:'Each assignment adds one value.'});
    if(A){const a=A.map((v,i)=>v?i+1:0).filter(Boolean);o.innerHTML=`Red = Method A: <b>${a.join(', ')}</b>. Blue = Method B. Dark rings = students with prior typing experience.`;Z.live('asg',`one run picked students ${a.slice(0,10).join(', ')}, … for Method A (30 in each group).`)}else o.innerHTML='Number the 60 volunteers 1–60. Dark rings = prior typing experience.';
    o2.innerHTML=D.length?`${D.length} assignments: on average the difference is <b>${Z.f(100*Z.mean(D),1)}%</b>, close to 0. Random assignment balances prior experience between the methods <b>on average</b>.`:''}
  c.onclick=e=>{if(e.target.dataset.a){assign();draw()}};Z.stepper(c,k=>{for(let i=0;i<k;i++)assign()},()=>{D.length=0;A=null},draw);Z.watch(svg,draw);Z.watch(sv2,draw)};
ZL.labs.norm=function(el){
  const c=Z.ctl(el,`<label>Faster than <b data-v="x">60</b> wpm<input type="range" min="30" max="70" step="1" value="60" data-i="x"></label>`);const svg=Z.fig(el,220),o=Z.out(el,'note');
  function draw(){const x=+Z.$(c,'[data-i=x]').value,z=(x-48)/8,pr=1-Z.ncdf(z);Z.normal(svg,{mu:48,sd:8,shade:[[x,200]],marks:[{x,t:`${x} wpm: z = ${Z.f(z,2)}`}],step:8,fmt:v=>v,lab:'typing speed of all Method A students like these: N(48, 8)'});
    o.innerHTML=`P(X &gt; ${x}) = P(Z &gt; ${Z.f(z,2)}) = <b>${Z.f(pr,4)}</b>, about ${Z.pct(pr)} of these students. Calculator: normalcdf(${x}, 1000, 48, 8).`;if(x===60)Z.live('n60',`the red area beyond 60 wpm is ${Z.f(pr,4)}.`)}
  c.oninput=e=>{Z.$(c,'[data-v=x]').textContent=e.target.value;draw()};Z.watch(svg,draw)};
ZL.labs.block=function(el){
  const c=Z.ctl(el,`<label>Design <select data-i="d"><option value="crd">Completely randomized</option><option value="blk">Block by prior experience</option><option value="bad">Not random: experienced students pick Method A</option></select></label>`+Z.steps('Run the experiment'));
  const svg=Z.fig(el,230),o=Z.out(el,'note');const R={crd:[],blk:[],bad:[]};const d=()=>Z.$(c,'[data-i=d]').value;
  function run(M){let a;if(M==='blk'){a=new Array(60).fill(0);const ex=[...Array(60).keys()].filter(i=>EXP[i]),nx=[...Array(60).keys()].filter(i=>!EXP[i]);Z.shuffle(ex).slice(0,Math.floor(ex.length/2)).forEach(i=>a[i]=1);Z.shuffle(nx).slice(0,30-Math.floor(ex.length/2)).forEach(i=>a[i]=1)}
    else if(M==='bad'){a=EXP.map(e=>Math.random()<(e?.85:.27)?1:0)}else{const s=new Set(Z.sample(60,30));a=[...Array(60).keys()].map(i=>s.has(i)?1:0)}
    const y=a.map((t,i)=>40+(EXP[i]?14:0)+Z.randn()*4+(t?4:0));
    if(M==='blk'){const ef=b=>{const I=[...Array(60).keys()].filter(i=>EXP[i]===b);return Z.mean(I.filter(i=>a[i]).map(i=>y[i]))-Z.mean(I.filter(i=>!a[i]).map(i=>y[i]))};const nx=EXP.filter(Boolean).length;return (nx*ef(true)+(60-nx)*ef(false))/60}
    return Z.mean(y.filter((_,i)=>a[i]))-Z.mean(y.filter((_,i)=>!a[i]))}
  function draw(){const V=R[d()];Z.hist(svg,V,{lo:-6,hi:16,nb:44,step:2,fmt:v=>v,lab:'estimated effect of Method A (wpm)',marks:[{x:4,t:'true effect 4',color:'var(--ok)',left:true}].concat(V.length?[{x:Z.mean(V),t:'average '+Z.f(Z.mean(V),1)}]:[]),empty:'Press +1 to run the experiment.'});
    const s=k=>R[k].length>1?Z.f(Z.sd(R[k]),2):'–';
    o.innerHTML=V.length?{crd:`Random assignment: centered at the true 4 wpm (SD ${s('crd')}). Prior experience is <b>extraneous</b>: it adds variability but no bias.`,blk:`Blocking compares the methods within experienced and inexperienced students: still centered at 4, and less spread out (SD ${s('blk')} vs. ${s('crd')} for completely randomized).`,bad:`Experienced students crowd into Method A, so the estimates average <b>${Z.f(Z.mean(V),1)}</b> instead of 4: experience is now <b>confounded</b> with the method.`}[d()]:'Pick a design and run it many times. Experienced typists are 14 wpm faster; Method A truly adds 4 wpm.';
    if(R.crd.length>1&&R.blk.length>1)Z.live('blk',`your block design estimates had SD ${s('blk')} wpm vs. ${s('crd')} wpm without blocking.`);
    if(R.bad.length&&R.crd.length)Z.live('conf',`random assignment estimated the effect as ${Z.f(Z.mean(R.crd),1)} wpm (true 4); letting experienced students pick Method A gave ${Z.f(Z.mean(R.bad),1)} wpm.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)R[d()].push(run(d()))},()=>{R[d()]=[]},draw);c.onchange=draw;Z.watch(svg,draw)};
ZL.viz.vars=el=>{el.innerHTML='<table class="tbl"><tr><th></th><th>Variable</th><th>Type</th></tr><tr><th>Explanatory</th><td>teaching method (A or B)</td><td>categorical</td></tr><tr><th>Response</th><td>typing speed (wpm)</td><td>quantitative</td></tr></table>'};
ZL.viz.iq=el=>Z.iq(el,[['Variables','method and typing speed','var(--acc)'],['Parameters','mean typing speed for each method','#2f6fde'],['Population','ALL students like these 60 volunteers','var(--ok)']]);
ZL.viz.box=function(el){const svg=Z.fig(el,190);Z.watch(svg,()=>Z.box(svg,[{name:'Method A (new)',five:[30,43,48,53,66],color:'#e4573d',labels:true},{name:'Method B (current)',five:[25,37,44,50,62],color:'#2f6fde',labels:true}],{lo:20,hi:70,step:5,lab:'typing speed after 6 weeks (wpm)',nl:130}));
  const l=document.createElement('div');l.className='legend';l.innerHTML='<span>Center: median A ≈ 48 &gt; median B ≈ 44 wpm.</span><span>Variability: IQR A ≈ 10 &lt; IQR B ≈ 13 wpm.</span>';el.appendChild(l)};
ZL.viz.stat=el=>{el.innerHTML='<table class="tbl"><tr><th></th><th>Sample (statistic)</th><th>All students like these (parameter)</th></tr><tr><th>Mean</th><td>x̄<sub>A</sub> = 48.2</td><td>μ<sub>A</sub></td></tr><tr><th>SD</th><td>s<sub>A</sub> = 8.1</td><td>σ<sub>A</sub></td></tr></table>'};
ZL.viz.jm=function(el){const s1=Z.fig(el,160),s2=Z.fig(el,160);Z.watch(s1,()=>Z.normal(s1,{mu:48.2,sd:8.1,marks:[{x:60,t:'Jada 60: z = 1.46',color:'var(--bad)'}],shade:[[60,200]],step:8.1,fmt:v=>v.toFixed(1),lab:'Method A: mean 48.2, SD 8.1'}));Z.watch(s2,()=>Z.normal(s2,{mu:43.5,sd:9.4,marks:[{x:57,t:'Marco 57: z = 1.44',color:'var(--bad)'}],shade:[[57,200]],step:9.4,fmt:v=>v.toFixed(1),lab:'Method B: mean 43.5, SD 9.4'}))};
ZL.viz.scope=el=>Z.scope(el,false,true,{note:'Volunteers (no random selection) + methods randomly assigned → cause and effect, but only for students like these 60 volunteers.'});
})();
