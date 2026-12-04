/* FRQ 5 · Sleep app experiment */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
const EFF=20;const VOL=[...Array(40).keys()].map(i=>({teen:i<16,base:(i<16?540:430)+Z.randn()*25}));
function people(svg,asg){const [W,H]=Z.dims(svg);if(!W)return;const c=Z.ink(),cols=W<520?8:10,rT=Math.ceil(16/cols),rA=Math.ceil(24/cols),cw=W/cols,ch=(H-30)/(rT+rA),r=Math.min(cw,ch)/2-3;let g='';
  g+=`<text x="4" y="12" font-size="12" font-weight="800" fill="${c}">TEENS (block 1)</text><text x="4" y="${18+rT*ch+10}" font-size="12" font-weight="800" fill="${c}">ADULTS (block 2)</text>`;
  VOL.forEach((v,i)=>{const k=v.teen?i:i-16,row=Math.floor(k/cols)+(v.teen?0:rT),y=16+(row+.5)*ch+(v.teen?0:12),x=(k%cols+.5)*cw,a=asg?asg[i]:null;
    g+=`<circle cx="${x}" cy="${y}" r="${r}" style="fill:${a===1?'#e4573d':a===0?'#2f6fde':'var(--line)'}"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${a==null?c:'#fff'}">${v.teen?'T':'A'}${k+1}</text>`});svg.innerHTML=g}
const crd=()=>{const o=Z.shuffle([...Array(40).keys()]),a=new Array(40).fill(0);o.slice(0,20).forEach(i=>a[i]=1);return a};
const blk=()=>{const a=new Array(40).fill(0);Z.sample(16,8).forEach(i=>a[i]=1);Z.sample(24,12).forEach(i=>a[16+i]=1);return a};
function effect(a,block){const y=VOL.map((v,i)=>v.base+Z.randn()*15+(a[i]?EFF:0));if(!block){const t=y.filter((_,i)=>a[i]),cc=y.filter((_,i)=>!a[i]);return Z.mean(t)-Z.mean(cc)}
  const d=b=>{const idx=[...Array(40).keys()].filter(i=>VOL[i].teen===b);return Z.mean(idx.filter(i=>a[i]).map(i=>y[i]))-Z.mean(idx.filter(i=>!a[i]).map(i=>y[i]))};return (16*d(true)+24*d(false))/40}
ZL.labs.block=function(el){
  const c=Z.ctl(el,`<button data-d="crd">Completely randomized (ignore age)</button><button data-d="blk">Randomized block (by age)</button>`+Z.steps('Repeat both designs'));
  Z.lab(el,'40 volunteers: red = app, blue = no app');const svg=Z.fig(el,240),o=Z.out(el);
  Z.lab(el,'Estimated app effect (minutes) from each repetition: top = completely randomized, bottom = block design. True effect = 20 minutes.');const sv2=Z.fig(el,230),o2=Z.out(el,'note');
  let A=null,mode='';const E={crd:[],blk:[]};
  function strip(){const [W,H]=Z.dims(sv2);if(!W)return;const p={l:120,r:14,t:10,b:36},lo=-30,hi=70,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),c=Z.ink();let g=`<line x1="${xs(EFF)}" x2="${xs(EFF)}" y1="${p.t}" y2="${H-p.b}" stroke="var(--ok)" stroke-width="3"/>`;
    [['crd','Completely random'],['blk','Block by age']].forEach(([k,t],i)=>{const y=p.t+(H-p.t-p.b)*(i+.5)/2;g+=`<text x="${p.l-8}" y="${y+4}" text-anchor="end" font-size="12" font-weight="800" fill="${c}">${t}</text>`;E[k].slice(-600).filter(v=>v>lo&&v<hi).forEach(v=>g+=`<circle cx="${xs(v)}" cy="${y+(Math.random()-.5)*36}" r="2.5" fill="var(--acc)" opacity=".5"/>`)});
    g+=Z.axis(W,H,p,xs,lo,hi,10,'estimated effect of the app (minutes)',v=>v);if(!E.crd.length)g+=Z.empty(W,H,'Use +1, +10, … to repeat both designs.');sv2.innerHTML=g}
  function draw(){people(svg,A);strip();if(A){const tT=A.slice(0,16).filter(Boolean).length,tA=A.slice(16).filter(Boolean).length;o.innerHTML=`App group: <b>${tT} teens</b> and <b>${tA} adults</b>${mode==='blk'?' (always 8 and 12: the blocks are split evenly)':'. A completely randomized design can give an uneven mix of teens and adults.'}`;
      if(mode==='blk')Z.live('block',`your block assignment put exactly 8 of 16 teens and 12 of 24 adults on the app.`)}
    if(E.crd.length>1){const a=Z.sd(E.crd),b=Z.sd(E.blk);o2.innerHTML=`Both designs are centered near the true 20 minutes, but the block design's estimates are much less spread out: SD <b>${Z.f(b,1)}</b> vs. <b>${Z.f(a,1)}</b> minutes. Teens sleep about 110 minutes more than adults; blocking compares app vs. no app <b>within</b> each age group, so that difference no longer adds variability.`;
      Z.live('blockvar',`the block design's estimates had SD ${Z.f(b,1)} minutes vs. ${Z.f(a,1)} for the completely randomized design.`)}}
  c.onclick=e=>{const d=e.target.dataset.d;if(!d)return;mode=d;A=d==='blk'?blk():crd();c.querySelectorAll('[data-d]').forEach(b=>b.classList.toggle('on',b===e.target));draw()};
  Z.stepper(c,k=>{for(let i=0;i<k;i++){E.crd.push(effect(crd(),false));E.blk.push(effect(blk(),true))}},()=>{E.crd=[];E.blk=[]},draw);Z.watch(svg,draw);Z.watch(sv2,draw)};
/* matched pairs order */
ZL.labs.pairs=function(el){
  const c=Z.ctl(el,`<button data-f="1">Flip a coin for each of the 20 volunteers</button>`);const svg=Z.fig(el,250),o=Z.out(el,'note');let F=null;
  const P=[...Array(20).keys()].map(i=>({b:400+Math.random()*150,d:[-25,-10,-5,0,5,10,10,15,15,20,20,25,25,30,30,35,40,45,55,85][i]}));
  function draw(){const [W,H]=Z.dims(svg);if(!W)return;const p={l:48,r:12,t:16,b:30},xs=i=>p.l+(i+.5)*(W-p.l-p.r)/20,ys=v=>H-p.b-(v-380)/(650-380)*(H-p.t-p.b),c=Z.ink();let g='';
    P.forEach((q,i)=>{const a=q.b+q.d,n=q.b;g+=`<line x1="${xs(i)}" x2="${xs(i)}" y1="${ys(n)}" y2="${ys(a)}" stroke="${c}" stroke-width="2"/><circle cx="${xs(i)}" cy="${ys(n)}" r="5" fill="#2f6fde"/><circle cx="${xs(i)}" cy="${ys(a)}" r="5" fill="#e4573d"/>`;
      if(F)g+=`<text x="${xs(i)}" y="${p.t-2}" text-anchor="middle" font-size="11" font-weight="800" fill="${F[i]?'#e4573d':'#2f6fde'}">${F[i]?'H':'T'}</text>`});
    g+=Z.yaxis(W,H,p,ys,400,650,50,'minutes/night',v=>v)+`<text x="${(W+p.l)/2}" y="${H-8}" text-anchor="middle" font-size="12" font-weight="700" fill="${c}">volunteers 1–20 · red = app week, blue = no-app week</text>`;svg.innerHTML=g;
    o.innerHTML=F?`Heads (H) = app week first, tails (T) = no-app week first: <b>${F.filter(Boolean).length}</b> volunteers start with the app. Random order spreads out any "first week" effect (getting used to the tracker, a stressful week) between the two treatments.<br>People differ a lot from each other (dots go from about 400 to 600 minutes), but each line is short: <b>each person is their own control</b>, so person-to-person differences drop out of the differences.`:'Each volunteer has two dots, one for each week. Flip coins to decide the order.';
    if(F)Z.live('order',`your coin flips gave ${F.filter(Boolean).length} volunteers the app first and ${20-F.filter(Boolean).length} the no-app week first.`)}
  c.onclick=e=>{if(e.target.dataset.f){F=[...Array(20)].map(()=>Math.random()<.5);draw()}};Z.watch(svg,draw)};
/* caffeine: extraneous vs confounding */
ZL.labs.caff=function(el){
  const c=Z.ctl(el,`<label>How treatments are assigned <select data-i="m"><option value="r">Random assignment</option><option value="c">App users also cut back on coffee</option></select></label>`+Z.steps('Run the experiment'));
  const svg=Z.fig(el,220),o=Z.out(el,'note');const R={r:[],c:[]};const m=()=>Z.$(c,'[data-i=m]').value;
  function run(M){const ys=[[],[]];for(let i=0;i<40;i++){const app=i<20,cof=M==='r'?Math.random()<.5:Math.random()<(app?.2:.8);ys[app?1:0].push(450+Z.randn()*30+(app?EFF:0)-(cof?30:0))}return Z.mean(ys[1])-Z.mean(ys[0])}
  function draw(){const V=R[m()];Z.hist(svg,V,{lo:-20,hi:80,nb:40,lab:'estimated app effect (minutes)',step:10,fmt:v=>v,marks:[{x:EFF,t:'true effect 20',color:'var(--ok)',left:true}].concat(V.length?[{x:Z.mean(V),t:'average '+Z.f(Z.mean(V),1)}]:[]),empty:'Press +1 to run the experiment.'});
    o.innerHTML=V.length?(m()==='r'?`Coffee drinkers end up in both groups about equally, so caffeine adds noise but no bias: estimates average <b>${Z.f(Z.mean(V),1)}</b> ≈ 20. Caffeine is an <b>extraneous</b> variable.`:`Now 20% of app users but 80% of non-users drink coffee. Estimates average <b>${Z.f(Z.mean(V),1)}</b>, far above 20: part of the "app effect" is really the coffee. Caffeine is <b>confounded</b> with the treatment.`):'Pick a setting and run the experiment many times.';
    if(R.r.length&&R.c.length)Z.live('caff',`with random assignment the estimates averaged ${Z.f(Z.mean(R.r),1)} minutes (true 20); when app users also cut coffee they averaged ${Z.f(Z.mean(R.c),1)} minutes.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)R[m()].push(run(m()))},()=>{R[m()]=[]},draw);c.onchange=draw;Z.watch(svg,draw)};
const D=[-25,-10,-5,0,5,10,10,15,15,20,20,25,25,30,30,35,40,45,55,85];
ZL.viz.units=el=>{el.innerHTML='<table class="tbl"><tr><th>Experimental units</th><td>the 40 volunteers</td></tr><tr><th>Treatments</th><td>use the app · do not use the app</td></tr><tr><th>Response</th><td>average minutes of sleep per night over one week</td></tr></table>'};
ZL.viz.diffs=function(el){const svg=Z.fig(el,190);Z.watch(svg,()=>Z.dots(svg,D,{lo:-30,hi:90,bin:5,step:10,r:8,maxStack:3,lab:'difference in nightly sleep, app − no app (minutes)',fmt:v=>v,color:v=>v>=60?'var(--bad)':v>0?'var(--acc)':'#2f6fde',marks:[{x:21.25,t:'mean 21.25',dash:true},{x:20,t:'median 20',color:'var(--ok)',left:true}]}));
  const l=document.createElement('div');l.className='legend';l.innerHTML='<span>Shape: roughly symmetric with a possible high outlier at 85.</span><span>Center: median 20, mean 21.25.</span><span>Spread: −25 to 85, SD 24.4.</span><span>16 of the 20 volunteers (dots right of 0) slept more with the app.</span>';el.appendChild(l)};
ZL.viz.blind=el=>{el.innerHTML='<div class="legend"><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 9px">Volunteers know → <b>cannot</b> be blinded</span><span style="border:2px solid var(--ok);border-radius:10px;padding:4px 9px">Person who reads the sleep-tracker data → <b>can</b> be blinded</span></div>'};
ZL.viz.scope=el=>Z.scope(el,false,true,{note:'Volunteers (no random selection) + random order of treatments → cause and effect, but only for people like these volunteers.'});
ZL.viz.iq=el=>Z.iq(el,[['Variables','app use and minutes of sleep','var(--acc)'],['Parameter','mean difference in sleep (app − no app)','#2f6fde'],['Population','ALL people like these volunteers','var(--ok)']]);
})();
