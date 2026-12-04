/* FRQ 6 · Smartwatches and daily steps */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
const NO=[2900,4000,4500,4900,5100,5300,5600,6000,6300,6500,6700,7000,7300,7600,7900,8100,8600,9200,10400,15100];
const SW=[4100,5600,6400,7000,7500,7700,8100,8500,8900,9200,9400,9700,10000,10300,10600,11000,11600,12300,13100,14200];
const q=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length,h=Math.floor(n/2),md=l=>l.length%2?l[(l.length-1)/2]:(l[l.length/2-1]+l[l.length/2])/2;return [s[0],md(s.slice(0,h)),md(s),md(s.slice(n%2?h+1:h)),s[n-1]]};
const fmt=v=>Z.c(v);
ZL.labs.box=function(el){
  const c=Z.ctl(el,`<label>Largest no-smartwatch value = <b data-v="mx">15,100</b> steps<input type="range" min="9300" max="22000" step="100" value="15100" data-i="mx"></label><button data-f="1" class="on">Show the 1.5 × IQR fences</button>`);
  const svg=Z.fig(el,250),o=Z.out(el,'note');let fen=true;
  Z.lab(el,'Dotplot of the 20 no-smartwatch adults: black = median, red = mean');const sd=Z.fig(el,130);
  function draw(){const mx=+Z.$(c,'[data-i=mx]').value,A=NO.slice();A[19]=mx;const f=q(A),iqr=f[3]-f[1],up=f[3]+1.5*iqr,lo=f[1]-1.5*iqr,out=A.filter(v=>v>up||v<lo),wh=A.filter(v=>v<=up&&v>=lo);
    Z.box(svg,[{name:'No smartwatch',five:[Math.min(...wh),f[1],f[2],f[3],Math.max(...wh)],out,color:'#2f6fde',labels:true},{name:'Smartwatch',five:q(SW),color:'#e4573d',labels:true}],{lo:0,hi:22000,step:2000,lab:'average daily steps',fmt:v=>(v/1000)+'k',nl:120,fences:fen?[{x:up,t:'upper fence '+fmt(up)}]:[]});
    const m=Z.mean(A);Z.dots(sd,A,{lo:0,hi:22000,bin:400,step:2000,r:6,maxStack:3,fmt:v=>(v/1000)+'k',lab:'steps',marks:[{x:f[2],t:'median '+fmt(f[2]),color:'var(--ink)',left:true},{x:m,t:'mean '+fmt(m)}]});
    o.innerHTML=`No smartwatch: IQR = ${fmt(f[3])} − ${fmt(f[1])} = <b>${fmt(iqr)}</b>; upper fence = ${fmt(f[3])} + 1.5(${fmt(iqr)}) = <b>${fmt(up)}</b>; lower fence = ${fmt(lo)}. ${out.length?`<b style="color:var(--bad)">${out.map(fmt).join(', ')} is beyond the fence: an outlier.</b>`:'No value is beyond the fences.'} Mean = <b>${fmt(m)}</b>, median = <b>${fmt(f[2])}</b>. Drag the largest value: the <b>mean moves, the median does not</b> (the median is resistant).`;
    Z.live('fence',`IQR = ${fmt(iqr)}, upper fence = <b>${fmt(up)}</b>; ${mx>up?`${fmt(mx)} &gt; ${fmt(up)} → outlier`:`${fmt(mx)} is not beyond the fence`}.`);
    Z.live('mean',`with the largest value at ${fmt(mx)}, the mean is ${fmt(m)} but the median stays ${fmt(f[2])}.`)}
  c.oninput=e=>{Z.$(c,'[data-v=mx]').textContent=fmt(+e.target.value);draw()};c.onclick=e=>{if(e.target.dataset.f){fen=!fen;e.target.classList.toggle('on',fen);draw()}};Z.watch(svg,draw);Z.watch(sd,draw)};
ZL.labs.norm=function(el){
  const c=Z.ctl(el,`<label>Steps = <b data-v="x">12,000</b><input type="range" min="3000" max="16000" step="100" value="12000" data-i="x"></label><label>Badge for the top <b data-v="t">15</b>%<input type="range" min="1" max="50" step="1" value="15" data-i="t"></label>`);
  const svg=Z.fig(el,240),o=Z.out(el,'note');const g=k=>+Z.$(c,`[data-i=${k}]`).value;
  function draw(){const x=g('x'),t=g('t')/100,z=(x-9200)/2100,cut=9200+Z.ninv(1-t)*2100;
    Z.normal(svg,{mu:9200,sd:2100,shade:[[cut,30000]],colors:['var(--ok)'],marks:[{x,t:`${fmt(x)} (z = ${Z.f(z,2)})`,color:'var(--bad)'},{x:cut,t:`badge cutoff ${fmt(cut)}`,color:'var(--ok)',left:true,dash:true}],step:2100,fmt:v=>fmt(v),lab:'daily steps of all smartwatch owners: N(μ = 9,200, σ = 2,100)'});
    o.innerHTML=`z = (${fmt(x)} − 9,200)/2,100 = <b>${Z.f(z,2)}</b>: this owner walks ${Z.f(Math.abs(z),2)} standard deviations ${z>=0?'more':'less'} than the mean of all smartwatch owners. Top ${Math.round(t*100)}% (green): z = ${Z.f(Z.ninv(1-t),3)}, so the minimum is 9,200 + ${Z.f(Z.ninv(1-t),3)}(2,100) ≈ <b>${fmt(cut)}</b> steps.`;
    if(Math.round(t*100)===15)Z.live('badge',`the green area is the top 15%; its left edge is ${fmt(cut)} steps.`)}
  c.oninput=e=>{const i=e.target.dataset.i;Z.$(c,`[data-v=${i}]`).textContent=i==='x'?fmt(+e.target.value):e.target.value;draw()};Z.watch(svg,draw)};
/* observational vs experiment */
ZL.labs.exp=function(el){
  const c=Z.ctl(el,`<label>Study type <select data-i="m"><option value="o">Observational: adults choose to buy a watch</option><option value="e">Experiment: 60 volunteers randomly assigned</option></select></label>`+Z.steps('Run the study'));
  const svg=Z.fig(el,220),o=Z.out(el,'note');const R={o:[],e:[]};const m=()=>Z.$(c,'[data-i=m]').value;
  function run(M){const g=[[],[]];for(let i=0;i<60;i++){const fit=Z.randn();const watch=M==='o'?Math.random()<1/(1+Math.exp(-1.6*fit)):i<30;g[watch?1:0].push(7000+1500*fit+Z.randn()*1200)}return Z.mean(g[1])-Z.mean(g[0])}
  function draw(){const V=R[m()];Z.hist(svg,V,{lo:-2000,hi:4000,nb:40,lab:'difference in mean steps (watch − no watch)',step:1000,fmt:v=>Z.c(v),marks:[{x:0,t:'true effect of a watch = 0',color:'var(--ok)'}],empty:'Press +1 to run the study.'});
    o.innerHTML=V.length?(m()==='o'?`In this simulation a watch has <b>no effect</b> on steps. Fitness-minded adults are more likely to buy a watch AND walk more, so the watch group still averages about <b>${Z.c(Z.mean(V))}</b> more steps. That difference is confounding, not cause.`:`With random assignment, fitness interest is balanced between the groups: the difference averages <b>${Z.c(Z.mean(V))}</b> ≈ 0, the true effect. An experiment can show cause and effect.`):'';
    if(R.o.length)Z.live('obs',`with no real effect, the observational studies still showed watch owners walking about ${Z.c(Z.mean(R.o))} more steps a day.`);if(R.e.length)Z.live('exp',`your randomized experiments averaged a difference of ${Z.c(Z.mean(R.e))} steps, close to the true effect of 0.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)R[m()].push(run(m()))},()=>{R[m()]=[]},draw);c.onchange=draw;Z.watch(svg,draw)};
ZL.viz.cmp=function(el){const svg=Z.fig(el,190);Z.watch(svg,()=>Z.box(svg,[{name:'No smartwatch',five:[2900,5200,6600,8000,10400],out:[15100],color:'#2f6fde',labels:true},{name:'Smartwatch',five:[4100,7600,9300,10800,14200],color:'#e4573d',labels:true}],{lo:2000,hi:16000,step:2000,fmt:v=>(v/1000)+'k',lab:'daily steps',nl:120}));
  const l=document.createElement('div');l.className='legend';l.innerHTML='<span>Median: 9,300 vs. 6,600.</span><span>IQR: 3,200 vs. 2,800.</span><span>Both roughly symmetric; the no-smartwatch group has a high outlier (15,100).</span>';el.appendChild(l)};
ZL.viz.ab=function(el){const s1=Z.fig(el,170),s2=Z.fig(el,170);
  Z.watch(s1,()=>Z.normal(s1,{mu:9200,sd:2100,shade:[[12000,30000]],marks:[{x:12000,t:'Ana 12,000: z = 1.33',color:'var(--bad)'}],step:2100,fmt:v=>fmt(v),lab:'smartwatch owners N(9,200, 2,100)'}));
  Z.watch(s2,()=>Z.normal(s2,{mu:6800,sd:1500,shade:[[9500,30000]],marks:[{x:9500,t:'Ben 9,500: z = 1.80',color:'var(--bad)'}],step:1500,fmt:v=>fmt(v),lab:'no smartwatch N(6,800, 1,500)'}));
  const l=document.createElement('div');l.className='legend';l.innerHTML=`<span>Ben's shaded tail (${Z.pct(1-Z.ncdf(1.8))}) is smaller than Ana's (${Z.pct(1-Z.ncdf(4/3))}): Ben is more unusual for his group.</span>`;el.appendChild(l)};
ZL.viz.z=function(el){const svg=Z.fig(el,170);Z.watch(svg,()=>Z.normal(svg,{mu:9200,sd:2100,shade:[[9200,12000]],colors:['#2f6fde'],marks:[{x:9200,t:'μ = 9,200',left:true},{x:12000,t:'12,000 is 1.33 σ above μ',color:'var(--bad)'}],step:2100,fmt:v=>fmt(v),lab:'μ and σ describe ALL smartwatch owners: parameters'}))};
ZL.viz.iq=el=>Z.iq(el,[['Variables','smartwatch ownership and daily steps','var(--acc)'],['Population','ALL adults in the city','var(--ok)']]);
})();
