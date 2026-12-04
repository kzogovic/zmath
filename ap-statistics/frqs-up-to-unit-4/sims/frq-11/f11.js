/* FRQ 11 · Flu shot reminders */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
const P=[];for(let i=0;i<1000;i++){const r=i<500;const shot=r?i<312:i<500+285;P.push({r,shot,old:Math.random()<.4})}
ZL.labs.table=function(el){
  const c=Z.ctl(el,Z.steps('Pick a random patient'));const svg=Z.fig(el,140);const lg=document.createElement('div');lg.className='legend';lg.innerHTML='<span><i style="background:#1f9d6a"></i>reminder, shot</span><span><i style="background:#6b7280"></i>reminder, no shot</span><span><i style="background:#7fcfa9"></i>no reminder, shot</span><span><i style="background:#c3c8d2"></i>no reminder, no shot</span><span>(bars use green = shot, gray = no shot)</span>';el.appendChild(lg);
  const sg=Z.fig(el,200),o=Z.out(el,'note');const picks=[];
  function draw(){Z.seg(svg,[{name:'Text reminder',parts:[{v:312,color:'#1f9d6a',t:'312 (62.4%)'},{v:188,color:'#9aa4b5'}]},{name:'No reminder',parts:[{v:285,color:'#1f9d6a',t:'285 (57.0%)'},{v:215,color:'#9aa4b5'}]}],{nl:110});
    const last=picks[picks.length-1];Z.grid(sg,1000,50,i=>{const q=P[i];return q.shot?(q.r?'#1f9d6a':'#7fcfa9'):(q.r?'#6b7280':'#c3c8d2')},{square:true,gap:.5,extra:(cw,ch)=>last!=null?`<rect x="${(last%50)*cw-1}" y="${Math.floor(last/50)*ch-1}" width="${cw+2}" height="${ch+2}" fill="none" stroke="var(--bad)" stroke-width="3"/>`:''});
    const k=picks.length;if(!k){o.innerHTML='Top 10 rows: reminder group (dark). Bottom 10 rows: no reminder (light). Green = got a shot. Press +1 to pick one patient at random.';return}
    const sh=picks.filter(i=>P[i].shot),rs=sh.filter(i=>P[i].r).length,rem=picks.filter(i=>P[i].r),rsh=rem.filter(i=>P[i].shot).length;
    o.innerHTML=`${k} random picks. Among picks who got a shot, ${rs}/${sh.length} had a reminder: P(reminder | shot) ≈ <b>${Z.f(rs/(sh.length||1),3)}</b> (exact 312/597 = 0.523). P(shot | reminder) ≈ ${Z.f(rsh/(rem.length||1),3)} vs. P(shot) ≈ ${Z.f(sh.length/k,3)} (exact 0.624 vs. 0.597).`;
    Z.live('cond',`your picks gave P(reminder | shot) ≈ ${Z.f(rs/(sh.length||1),3)}; the exact value is 312/597 = 0.523.`);Z.live('ind',`P(shot | reminder) ≈ ${Z.f(rsh/(rem.length||1),3)} but P(shot) ≈ ${Z.f(sh.length/k,3)} in your picks: not equal.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)picks.push(Math.floor(Math.random()*1000))},()=>{picks.length=0},draw);Z.watch(svg,draw);Z.watch(sg,draw)};
ZL.labs.binom=function(el){
  const c=Z.ctl(el,Z.steps('Pick 12 reminded patients'));const svg=Z.fig(el,230),o=Z.out(el,'note');const V=[];
  function draw(){const cnt={};V.forEach(v=>cnt[v]=(cnt[v]||0)+1);const bars=[];for(let k=0;k<=12;k++)bars.push({label:k,v:V.length?(cnt[k]||0)/V.length:Z.bpmf(12,.624,k),color:k>=9?'var(--bad)':'var(--acc)'});
    Z.bars(svg,bars,{max:.28,fmt:v=>v.toFixed(2),lab:V.length?'X = number of the 12 who got a shot: your samples (red = 9 or more)':'B(12, 0.624) probabilities (press +1 to simulate)'});
    const h=V.filter(v=>v>=9).length;o.innerHTML=V.length?`${V.length} samples of 12: X ≥ 9 in ${h} = <b>${Z.f(h/V.length,3)}</b> (binomial 0.280). Mean of X = <b>${Z.f(Z.mean(V),2)}</b> (np = 7.49)${V.length>1?`, SD = ${Z.f(Z.sd(V),2)} (√(np(1 − p)) = 1.68)`:''}.`:'X ~ B(12, 0.624): 12 independent patients, each gets a shot with p = 0.624.';
    if(V.length){Z.live('b9',`X ≥ 9 in ${Z.f(h/V.length,3)} of your ${V.length} samples (binomial 0.280).`);Z.live('bm',`your samples averaged ${Z.f(Z.mean(V),2)} shots out of 12 (μ = 7.49).`)}}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)V.push(Z.binom(12,.624))},()=>{V.length=0},draw);Z.watch(svg,draw)};
ZL.labs.age=function(el){
  const c=Z.ctl(el,`<label>How reminders are given <select data-i="m"><option value="r">Random assignment</option><option value="c">The clinic texts its older patients</option></select></label>`+Z.steps('Run the study'));
  const svg=Z.fig(el,210),o=Z.out(el,'note');const R={r:[],c:[]};const m=()=>Z.$(c,'[data-i=m]').value;
  function run(M){const g=[[],[]];for(let i=0;i<1000;i++){const old=Math.random()<.4,rem=M==='r'?Math.random()<.5:Math.random()<(old?.85:.2);g[rem?1:0].push(Math.random()<.45+(old?.3:0)+(rem?.05:0)?1:0)}return Z.mean(g[1])-Z.mean(g[0])}
  function draw(){const V=R[m()];Z.hist(svg,V,{lo:-.05,hi:.3,nb:35,step:.05,fmt:v=>v.toFixed(2),lab:'difference in proportion who got a shot (reminder − none)',marks:[{x:.05,t:'true effect 0.05',color:'var(--ok)',left:true}].concat(V.length?[{x:Z.mean(V),t:'average '+Z.f(Z.mean(V),3)}]:[]),empty:'Press +1 to run the study.'});
    o.innerHTML=V.length?(m()==='r'?`Random assignment gives each group about the same share of older patients, so the estimates center on the true 0.05: age is <b>extraneous</b>.`:`Most texted patients are older, and older patients get shots anyway: the estimate averages <b>${Z.f(Z.mean(V),3)}</b>, far above 0.05. Age is now <b>confounded</b> with the reminders.`):'Older patients (40%) are 30 percentage points more likely to get a shot; reminders truly add 5 points.';
    if(R.r.length&&R.c.length)Z.live('age',`random assignment estimated ${Z.f(Z.mean(R.r),3)} (true 0.05); texting older patients estimated ${Z.f(Z.mean(R.c),3)}.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)R[m()].push(run(m()))},()=>{R[m()]=[]},draw);c.onchange=draw;Z.watch(svg,draw)};
ZL.labs.block=function(el){
  const c=Z.ctl(el,`<button data-b="1">Randomly assign within each age block</button>`);const svg=Z.fig(el,180),o=Z.out(el);let A=null;const n1=600,n2=400;
  function draw(){const [W,H]=Z.dims(svg);if(!W)return;let g='';[[n1,'Under 50 (600)'],[n2,'50 and older (400)']].forEach(([n,t],b)=>{const y0=b*H/2,cols=60,rows=n/cols,cw=(W-120)/cols,ch=(H/2-6)/rows;g+=`<text x="4" y="${y0+H/4+4}" font-size="12" font-weight="800" fill="var(--ink)">${t}</text>`;for(let i=0;i<n;i++){const a=A?A[b][i]:null;g+=`<rect x="${120+(i%cols)*cw}" y="${y0+3+Math.floor(i/cols)*ch}" width="${cw-.6}" height="${ch-.6}" style="fill:${a===1?'var(--acc)':a===0?'#9aa4b5':'var(--line)'}"/>`}});svg.innerHTML=g;
    o.innerHTML=A?'Within each block, half get a reminder (dark): 300 of 600 under 50, and 200 of 400 aged 50+. Compare reminder vs. no reminder within each block, then combine.':'Example block sizes: 600 patients under 50 and 400 aged 50 or older.';if(A)Z.live('blk','your assignment texted exactly 300 of 600 younger and 200 of 400 older patients.')}
  c.onclick=e=>{if(e.target.dataset.b){A=[n1,n2].map(n=>{const s=new Set(Z.sample(n,n/2));return [...Array(n).keys()].map(i=>s.has(i)?1:0)});draw()}};Z.watch(svg,draw)};
ZL.viz.iq=el=>Z.iq(el,[['Variables','reminder or not; flu shot or not','var(--acc)'],['Parameters','proportions who get a shot, with vs. without reminders','#2f6fde'],['Population','ALL adult patients of this clinic','var(--ok)']]);
ZL.viz.units=el=>{el.innerHTML='<table class="tbl"><tr><th>Experimental units</th><td>the 1,000 patients</td></tr><tr><th>Treatments</th><td>text reminder · no reminder</td></tr><tr><th>Response</th><td>whether the patient got a flu shot</td></tr></table>'};
ZL.viz.prop=function(el){const svg=Z.fig(el,140);Z.watch(svg,()=>Z.bars(svg,[{label:'p̂_R = 312/500',v:.624,color:'var(--acc)'},{label:'p̂_N = 285/500',v:.57,color:'#9aa4b5'}],{max:1,fmt:v=>v.toFixed(3),lab:'proportion who got a flu shot (statistics, with hats)'}))};
ZL.viz.scope=el=>Z.scope(el,true,true,{note:'Random sample of the clinic\'s patients AND random assignment of reminders → generalize to all 20,000 adult patients, and cause and effect.'});
})();
