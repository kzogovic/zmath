/* Shared simulations for the Units 5+6, 5+7 and Unit 8 pages. Each sim fills an element with data-sim="name". */
(function(){
const $q=(el,s)=>el.querySelector(s);
const ink=()=>getComputedStyle(document.body).color;
/* math helpers */
function lgamma(x){const g=7,c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if(x<0.5)return Math.log(Math.PI/Math.sin(Math.PI*x))-lgamma(1-x);x-=1;let a=c[0];const t=x+g+0.5;for(let i=1;i<9;i++)a+=c[i]/(x+i);return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a)}
const npdf=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
function ncdf(x){const t=1/(1+0.2316419*Math.abs(x)),d=npdf(x),p=d*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-p:p}
const tpdf=(x,df)=>Math.exp(lgamma((df+1)/2)-lgamma(df/2)-0.5*Math.log(df*Math.PI)-(df+1)/2*Math.log(1+x*x/df));
function tcdf(x,df){const a=Math.abs(x),n=600,h=a/n;let s=tpdf(0,df)+tpdf(a,df);for(let i=1;i<n;i++)s+=(i%2?4:2)*tpdf(i*h,df);const half=s*h/3;return x>=0?0.5+half:0.5-half}
const cdf=(x,df)=>df?tcdf(x,df):ncdf(x);
function inv(p,df){let lo=-50,hi=50;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(cdf(m,df)<p)lo=m;else hi=m}return (lo+hi)/2}
const randn=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
function binom(n,p){let k=0;for(let i=0;i<n;i++)if(Math.random()<p)k++;return k}
const f=(x,d=3)=>(+x).toFixed(d);
function svgFig(el,h){const d=document.createElement('div');d.className='sfig';d.style.height=(h||260)+'px';d.innerHTML='<svg></svg>';el.appendChild(d);return d.firstChild}
function axis(W,H,p,xs,lo,hi,step,lab,c,fmt){let g=`<line x1="${p.l}" x2="${W-p.r}" y1="${H-p.b}" y2="${H-p.b}" stroke="${c}" stroke-width="2"/>`;
  for(let v=Math.ceil(lo/step-1e-9)*step;v<=hi+1e-9;v+=step)g+=`<text x="${xs(v)}" y="${H-p.b+17}" text-anchor="middle" font-size="12" fill="${c}">${fmt?fmt(v):+v.toFixed(3)}</text>`;
  if(lab)g+=`<text x="${(p.l+W-p.r)/2}" y="${H-3}" text-anchor="middle" font-size="13" font-weight="700" fill="${c}">${lab}</text>`;return g}
function hist(svg,vals,lo,hi,nb,curve,lab,opt){const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const p={l:14,r:14,t:16,b:40},c=ink(),bw=(hi-lo)/nb,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r);
  const cnt=new Array(nb).fill(0);vals.forEach(v=>{const i=Math.floor((v-lo)/bw);if(i>=0&&i<nb)cnt[i]++});const N=vals.length||1;
  const dens=cnt.map(k=>k/N/bw);let mx=Math.max(1e-9,...dens);if(curve){for(let i=0;i<=200;i++){const x=lo+(hi-lo)*i/200;mx=Math.max(mx,curve(x))}}
  const ys=d=>H-p.b-d/mx*(H-p.t-p.b-8);let g='';
  if(opt&&opt.shade)g+=opt.shade(xs,ys,H,p);
  dens.forEach((d,i)=>{if(!d)return;const x0=xs(lo+i*bw);g+=`<rect x="${x0+0.5}" y="${ys(d)}" width="${Math.max(1,xs(lo+(i+1)*bw)-x0-1)}" height="${H-p.b-ys(d)}" style="fill:${opt&&opt.color?opt.color(lo+(i+.5)*bw):'var(--acc)'}" opacity=".75"/>`});
  if(curve){let d='';for(let i=0;i<=200;i++){const x=lo+(hi-lo)*i/200;d+=(i?'L':'M')+xs(x).toFixed(1)+' '+ys(curve(x)).toFixed(1)}g+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`}
  if(!vals.length)g+=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="15" fill="${c}" opacity=".6">${opt&&opt.empty||'Press the button to take samples.'}</text>`;
  const step=opt&&opt.step||((hi-lo)/5);g+=axis(W,H,p,xs,lo,hi,step,lab,c,opt&&opt.fmt);svg.innerHTML=g}
const ro=new ResizeObserver(es=>es.forEach(e=>e.target._draw&&e.target._draw()));
function watch(svg,fn){svg._draw=fn;ro.observe(svg)}
function controls(el,html){const d=document.createElement('div');d.className='sctl';d.innerHTML=html;el.appendChild(d);return d}
function out(el){const d=document.createElement('div');d.className='sout';el.appendChild(d);return d}

const STEPS=(w)=>`<div class="steps"><span class="stl">Take ${w||'samples'}:</span><button class="main" data-k="1">+1</button><button class="main" data-k="10">+10</button><button class="main" data-k="100">+100</button><button class="main" data-k="1000">+1,000</button><button data-k="0" class="clr">Clear</button></div>`;
function stepper(c,add,clear,redraw){c.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k===undefined)return;if(+k===0)clear();else add(+k);redraw()})}
const last=(v,fmt)=>v.length?` The last sample gave <b>${fmt(v[v.length-1])}</b>.`:'';

/* 1. sampling distribution of p-hat */
function phat(el){
  const c=controls(el,`<label>True proportion p = <b data-v="p">0.62</b><input type="range" min="0.02" max="0.98" step="0.01" value="0.62" data-i="p"></label><label>Sample size n = <b data-v="n">100</b><input type="range" min="10" max="1000" step="10" value="100" data-i="n"></label>`+STEPS());
  const svg=svgFig(el,260),o=out(el);let vals=[];
  const P=()=>+$q(c,'[data-i=p]').value,Nn=()=>+$q(c,'[data-i=n]').value;
  function draw(){const p=P(),n=Nn(),sd=Math.sqrt(p*(1-p)/n);const kb=Math.max(1,Math.round(sd*n/3)),bw=kb/n,lo0=-0.5/n,nb=Math.ceil((1+1/n)/bw);hist(svg,vals,lo0,lo0+nb*bw,nb,vals.length?(x=>npdf((x-p)/sd)/sd):null,'p̂ = sample proportion',{step:.1,fmt:v=>v.toFixed(1)});
    const lc1=n*p,lc2=n*(1-p),ok=lc1>=10&&lc2>=10;
    let s=`<b>Formula:</b> mean of p̂ = p = ${f(p,2)}, SD = √(p(1 − p)/n) = ${f(sd,4)}. <b>Large counts:</b> np = ${f(lc1,1)}, n(1 − p) = ${f(lc2,1)} → <b style="color:${ok?'var(--ok)':'var(--bad)'}">${ok?'both ≥ 10, so the sampling distribution of p̂ is approximately normal':'not both ≥ 10, so the sampling distribution of p̂ is NOT approximately normal'}</b>.`;
    if(vals.length){const m=vals.reduce((a,b)=>a+b,0)/vals.length,s2=Math.sqrt(vals.reduce((a,b)=>a+(b-m)**2,0)/(vals.length-1));s+=`<br><b>Your ${vals.length.toLocaleString()} sample${vals.length>1?'s':''}:</b> mean of p̂ = ${f(m,4)}${vals.length>1?`, SD of p̂ = ${f(s2,4)}`:''}.${last(vals,v=>'p̂ = '+f(v,3))} ${ok?'The curve is the normal model: with more samples the bars match it more closely.':'<b>The normal curve does not fit here</b>: the bars stay skewed no matter how many samples you take. Only a bigger n fixes the shape.'}`}
    o.innerHTML=s}
  c.oninput=e=>{const i=e.target.dataset.i;if(i){$q(c,`[data-v=${i}]`).textContent=e.target.value;vals=[];draw()}};
  stepper(c,k=>{const p=P(),n=Nn();for(let i=0;i<k;i++)vals.push(binom(n,p)/n)},()=>{vals=[]},draw);
  watch(svg,draw);
}

/* 2. difference of two proportions */
function diff(el){
  const c=controls(el,`<label>p₁ = <b data-v="a">0.40</b><input type="range" min="0.05" max="0.95" step="0.01" value="0.40" data-i="a"></label><label>p₂ = <b data-v="b">0.30</b><input type="range" min="0.05" max="0.95" step="0.01" value="0.30" data-i="b"></label><label>n₁ = n₂ = <b data-v="n">300</b><input type="range" min="20" max="1000" step="10" value="300" data-i="n"></label>`+STEPS('pairs of samples'));
  const svg=svgFig(el,250),o=out(el);let vals=[];
  const g=k=>+$q(c,`[data-i=${k}]`).value;
  function draw(){const a=g('a'),b=g('b'),n=g('n'),sd=Math.sqrt(a*(1-a)/n+b*(1-b)/n),m=a-b,lo=Math.max(-1,m-5*sd),hi=Math.min(1,m+5*sd);
    hist(svg,vals,lo,hi,40,vals.length?(x=>npdf((x-m)/sd)/sd):null,'p̂₁ − p̂₂',{step:(hi-lo)/4,fmt:v=>v.toFixed(2),shade:(xs,ys,H,p)=>lo<0&&hi>0?`<line x1="${xs(0)}" x2="${xs(0)}" y1="${p.t}" y2="${H-p.b}" stroke="var(--bad)" stroke-dasharray="4 3"/><text x="${xs(0)+4}" y="${p.t+12}" font-size="12" fill="var(--bad)" font-weight="800">0 = no difference</text>`:''});
    let s=`<b>Formula:</b> mean = p₁ − p₂ = ${f(m,2)}, SD = √(p₁(1 − p₁)/n₁ + p₂(1 − p₂)/n₂) = ${f(sd,4)}.`;
    if(vals.length){const mm=vals.reduce((x,y)=>x+y,0)/vals.length,ss=Math.sqrt(vals.reduce((x,y)=>x+(y-mm)**2,0)/(vals.length-1));s+=` <b>Your ${vals.length.toLocaleString()} pair${vals.length>1?'s':''} of samples:</b> mean ${f(mm,4)}${vals.length>1?`, SD ${f(ss,4)}`:''}.${last(vals,v=>'p̂₁ − p̂₂ = '+f(v,3))}`}o.innerHTML=s}
  c.oninput=e=>{const i=e.target.dataset.i;if(i){$q(c,`[data-v=${i}]`).textContent=(+e.target.value).toFixed(i==='n'?0:2);vals=[];draw()}};
  stepper(c,k=>{const a=g('a'),b=g('b'),n=g('n');for(let i=0;i<k;i++)vals.push(binom(n,a)/n-binom(n,b)/n)},()=>{vals=[]},draw);
  watch(svg,draw);
}

/* 3. CLT */
const POPS={skew:{n:'Right-skewed (wait times)',mu:6,sd:6,gen:()=>-6*Math.log(Math.random()),lo:0,hi:30},
  unif:{n:'Uniform',mu:5,sd:10/Math.sqrt(12),gen:()=>Math.random()*10,lo:0,hi:10},
  bim:{n:'Bimodal',mu:5,sd:Math.sqrt(1+9),gen:()=>(Math.random()<.5?2:8)+randn(),lo:-2,hi:12},
  norm:{n:'Normal',mu:5,sd:2,gen:()=>5+2*randn(),lo:-2,hi:12}};
function clt(el){
  const c=controls(el,`<label>Population <select data-i="pop">${Object.entries(POPS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}</select></label><label>Sample size n = <b data-v="n">2</b><input type="range" min="1" max="50" step="1" value="2" data-i="n"></label>`+STEPS());
  const lab=document.createElement('div');lab.className='slab';lab.textContent='Population: one value per individual';el.appendChild(lab);
  const sp=svgFig(el,160);const lab2=document.createElement('div');lab2.className='slab';lab2.textContent='Sampling distribution: one x̄ per sample';el.appendChild(lab2);
  const sv=svgFig(el,220),o=out(el);let vals=[],popv=[];
  const P=()=>POPS[$q(c,'[data-i=pop]').value],Nn=()=>+$q(c,'[data-i=n]').value;
  function draw(){const P0=P(),n=Nn(),se=P0.sd/Math.sqrt(n);if(!popv.length)popv=Array.from({length:4000},P0.gen);
    hist(sp,popv,P0.lo,P0.hi,40,null,'',{color:()=>'var(--soft)'});
    hist(sv,vals,P0.lo,P0.hi,60,vals.length?(x=>npdf((x-P0.mu)/se)/se):null,'x̄ = sample mean',{});
    let s=`<b>Formula:</b> mean of x̄ = μ = ${f(P0.mu,2)}, SD of x̄ = σ/√n = ${f(P0.sd,2)}/√${n} = ${f(se,3)}. ${P0.n==='Normal'?'The population is normal, so the sampling distribution of x̄ is normal for any n.':n>=30?'<b style="color:var(--ok)">n ≥ 30: by the CLT, the sampling distribution of x̄ is approximately normal.</b>':'<b style="color:var(--bad)">n &lt; 30 and the population is not normal: the shape of x̄ may still be skewed.</b> Move n up and watch it become normal.'}`;
    if(vals.length){const m=vals.reduce((a,b)=>a+b,0)/vals.length,s2=Math.sqrt(vals.reduce((a,b)=>a+(b-m)**2,0)/(vals.length-1));s+=`<br><b>Your ${vals.length.toLocaleString()} sample${vals.length>1?'s':''}:</b> mean of x̄ = ${f(m,3)}${vals.length>1?`, SD of x̄ = ${f(s2,3)}`:''}.${last(vals,v=>'x̄ = '+f(v,2))}`}o.innerHTML=s}
  c.oninput=e=>{const i=e.target.dataset.i;if(i==='n')$q(c,'[data-v=n]').textContent=e.target.value;if(i==='pop')popv=[];vals=[];draw()};
  stepper(c,k=>{const P0=P(),n=Nn();for(let j=0;j<k;j++){let s=0;for(let i=0;i<n;i++)s+=P0.gen();vals.push(s/n)}},()=>{vals=[]},draw);
  watch(sp,draw);watch(sv,draw);
}

/* 4. 100 confidence intervals */
function ci(el){
  const kind=el.dataset.kind||'p';
  const c=controls(el,(kind==='p'?`<label>True p = <b>0.60</b> (unknown in real life)</label>`:`<label>True μ = <b>50</b>, σ = 10 (unknown in real life)</label>`)+`<label>Sample size n = <b data-v="n">${kind==='p'?100:20}</b><input type="range" min="${kind==='p'?20:5}" max="${kind==='p'?1000:100}" step="${kind==='p'?10:1}" value="${kind==='p'?100:20}" data-i="n"></label><label>Confidence level <select data-i="cl"><option value=".90">90%</option><option value=".95" selected>95%</option><option value=".99">99%</option></select></label><button class="main" data-b="go">Make 100 intervals</button>`);
  const svg=svgFig(el,330),o=out(el);let ints=[],tot=0,cap=0;
  const truth=kind==='p'?0.6:50;
  function draw(){const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const p={l:14,r:14,t:10,b:34},cc=ink();
    const lo=kind==='p'?0.4:40,hi=kind==='p'?0.8:60,xs=v=>p.l+(Math.min(hi,Math.max(lo,v))-lo)/(hi-lo)*(W-p.l-p.r);let g='';
    g+=`<line x1="${xs(truth)}" x2="${xs(truth)}" y1="${p.t}" y2="${H-p.b}" stroke="${cc}" stroke-width="2"/><text x="${xs(truth)+4}" y="${p.t+12}" font-size="12" font-weight="800" fill="${cc}">true ${kind==='p'?'p':'μ'}</text>`;
    const rowH=(H-p.t-p.b-16)/100;
    ints.forEach((it,i)=>{const y=p.t+16+i*rowH;g+=`<line x1="${xs(it[0])}" x2="${xs(it[1])}" y1="${y}" y2="${y}" stroke="${it[2]?'var(--ok)':'var(--bad)'}" stroke-width="${Math.max(1.2,rowH*0.6)}"/>`});
    if(!ints.length)g+=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="15" fill="${cc}" opacity=".6">Each line will be one interval from one random sample.</text>`;
    g+=axis(W,H,p,xs,lo,hi,(hi-lo)/4,'',cc,v=>kind==='p'?v.toFixed(2):v.toFixed(0));svg.innerHTML=g;
    const k=ints.filter(x=>x[2]).length,cl=$q(c,'[data-i=cl]').value;
    o.innerHTML=ints.length?`<b>${k} of 100</b> intervals captured the true ${kind==='p'?'p':'μ'} (green); <b style="color:var(--bad)">${100-k}</b> missed (red). Over all your runs: <b>${cap} of ${tot}</b> = ${f(cap/tot*100,1)}%. The confidence level (${(cl*100).toFixed(0)}%) is the long-run capture rate.`:`A ${(cl*100).toFixed(0)}% confidence level means about ${(cl*100).toFixed(0)}% of intervals made this way capture the true value.`}
  c.oninput=e=>{if(e.target.dataset.i==='n')$q(c,'[data-v=n]').textContent=e.target.value;ints=[];tot=0;cap=0;draw()};
  $q(c,'[data-b=go]').onclick=()=>{const n=+$q(c,'[data-i=n]').value,cl=+$q(c,'[data-i=cl]').value;ints=[];
    for(let i=0;i<100;i++){let a,b;if(kind==='p'){const ph=binom(n,.6)/n,se=Math.sqrt(ph*(1-ph)/n),z=inv(1-(1-cl)/2);a=ph-z*se;b=ph+z*se}
      else{let s=0,ss=0;const xs=[];for(let j=0;j<n;j++){const x=50+10*randn();xs.push(x);s+=x}const m=s/n;xs.forEach(x=>ss+=(x-m)**2);const sd=Math.sqrt(ss/(n-1)),t=inv(1-(1-cl)/2,n-1);a=m-t*sd/Math.sqrt(n);b=m+t*sd/Math.sqrt(n)}
      ints.push([a,b,a<=truth&&truth<=b])}
    tot+=100;cap+=ints.filter(x=>x[2]).length;draw()};
  watch(svg,draw);
}

/* 5. p-value on a z or t curve */
function pval(el){
  const isT=el.dataset.dist==='t';
  const c=controls(el,`<label>${isT?'t':'z'} statistic = <b data-v="s">${el.dataset.stat||'1.90'}</b><input type="range" min="-4" max="4" step="0.01" value="${el.dataset.stat||'1.90'}" data-i="s"></label>${isT?`<label>df = <b data-v="df">${el.dataset.df||14}</b><input type="range" min="1" max="60" step="1" value="${el.dataset.df||14}" data-i="df"></label>`:''}<label>Alternative <select data-i="alt"><option value=">"${el.dataset.alt==='>'?' selected':''}>Hₐ: &gt;</option><option value="<"${el.dataset.alt==='<'?' selected':''}>Hₐ: &lt;</option><option value="!="${el.dataset.alt==='!='?' selected':''}>Hₐ: ≠</option></select></label>`);
  const svg=svgFig(el,240),o=out(el);
  function draw(){const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const p={l:14,r:14,t:16,b:36},cc=ink();
    const s=+$q(c,'[data-i=s]').value,df=isT?+$q(c,'[data-i=df]').value:0,alt=$q(c,'[data-i=alt]').value;
    const pdf=x=>df?tpdf(x,df):npdf(x),lo=-4.2,hi=4.2,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),ys=v=>H-p.b-v/0.42*(H-p.t-p.b);
    const inT=x=>alt==='>'?x>=s:alt==='<'?x<=s:Math.abs(x)>=Math.abs(s);
    let g='',d='';for(let i=0;i<=300;i++){const x=lo+(hi-lo)*i/300;d+=(i?'L':'M')+xs(x).toFixed(1)+' '+ys(pdf(x)).toFixed(1)}
    for(let i=0;i<300;i++){const x=lo+(hi-lo)*(i+.5)/300;if(inT(x)){const x0=xs(lo+(hi-lo)*i/300),x1=xs(lo+(hi-lo)*(i+1)/300);g+=`<rect x="${x0}" y="${ys(pdf(x))}" width="${x1-x0+0.6}" height="${H-p.b-ys(pdf(x))}" style="fill:var(--bad)" opacity=".55"/>`}}
    g+=`<path d="${d}" fill="none" stroke="${cc}" stroke-width="2.5"/>`;
    [s].concat(alt==='!='?[-s]:[]).forEach(v=>g+=`<line x1="${xs(v)}" x2="${xs(v)}" y1="${p.t}" y2="${H-p.b}" stroke="var(--bad)" stroke-width="2"/>`);
    g+=axis(W,H,p,xs,-4,4,1,'',cc,v=>v.toFixed(0));svg.innerHTML=g;
    const left=cdf(s,df),pv=alt==='>'?1-left:alt==='<'?left:2*Math.min(left,1-left);
    o.innerHTML=`<b>P-value = ${f(pv,4)}</b> (the red area). ${pv<0.05?'<b style="color:var(--ok)">Less than α = 0.05</b>: convincing evidence for Hₐ.':'<b style="color:var(--bad)">Not less than α = 0.05</b>: not convincing evidence for Hₐ.'} ${df?`Calculator: tcdf with df = ${df}.`:'Calculator: normalcdf.'} The P-value is the probability of getting a result at least this extreme <b>if H₀ is true</b>.`}
  c.oninput=e=>{const i=e.target.dataset.i;if(i==='s'||i==='df')$q(c,`[data-v=${i}]`).textContent=e.target.value;draw()};
  watch(svg,draw);
}

/* 6. t vs z */
function tz(el){
  const c=controls(el,`<label>Degrees of freedom df = <b data-v="df">4</b><input type="range" min="1" max="60" step="1" value="4" data-i="df"></label>`);
  const svg=svgFig(el,230),o=out(el);
  function draw(){const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const p={l:14,r:14,t:16,b:36},cc=ink(),df=+$q(c,'[data-i=df]').value;
    const lo=-4.2,hi=4.2,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),ys=v=>H-p.b-v/0.42*(H-p.t-p.b);
    const path=fn=>{let d='';for(let i=0;i<=300;i++){const x=lo+(hi-lo)*i/300;d+=(i?'L':'M')+xs(x).toFixed(1)+' '+ys(fn(x)).toFixed(1)}return d};
    const ts=inv(0.975,df);
    let g=`<path d="${path(npdf)}" fill="none" stroke="${cc}" stroke-width="2" stroke-dasharray="6 4"/><path d="${path(x=>tpdf(x,df))}" fill="none" style="stroke:var(--acc)" stroke-width="3"/>`;
    [ts,-ts].forEach(v=>g+=`<line x1="${xs(v)}" x2="${xs(v)}" y1="${p.t+20}" y2="${H-p.b}" style="stroke:var(--acc)" stroke-width="2"/>`);
    [1.96,-1.96].forEach(v=>g+=`<line x1="${xs(v)}" x2="${xs(v)}" y1="${p.t+40}" y2="${H-p.b}" stroke="${cc}" stroke-dasharray="3 3"/>`);
    g+=`<text x="${xs(ts)+4}" y="${p.t+18}" font-size="12" font-weight="800" style="fill:var(--acc)">t* = ${f(ts,3)}</text>`;
    g+=axis(W,H,p,xs,-4,4,1,'',cc,v=>v.toFixed(0));svg.innerHTML=g;
    o.innerHTML=`Solid: t distribution with df = ${df}. Dashed: standard normal. For 95% confidence, <b>t* = ${f(ts,3)}</b> vs. z* = 1.960. ${df<30?'Small df: thicker tails, so t* is bigger and intervals are wider.':'Large df: t is almost the same as z.'}`}
  c.oninput=e=>{$q(c,'[data-v=df]').textContent=e.target.value;draw()};
  watch(svg,draw);
}


/* chi-square helpers */
function gammaP(a,x){if(x<=0)return 0;if(x<a+1){let sum=1/a,t=sum;for(let n=1;n<500;n++){t*=x/(a+n);sum+=t;if(t<sum*1e-14)break}return sum*Math.exp(-x+a*Math.log(x)-lgamma(a))}
  let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break}
  return 1-Math.exp(-x+a*Math.log(x)-lgamma(a))*h}
const c2cdf=(x,df)=>gammaP(df/2,x/2);
const c2pdf=(x,df)=>x<=0?0:Math.exp((df/2-1)*Math.log(x)-x/2-(df/2)*Math.log(2)-lgamma(df/2));
function c2inv(p,df){let lo=0,hi=200;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(c2cdf(m,df)<p)lo=m;else hi=m}return (lo+hi)/2}

/* 7. chi-square distribution and P-value */
function chisq(el){
  const c=controls(el,`<label>χ² statistic = <b data-v="s">${el.dataset.stat||'7.5'}</b><input type="range" min="0" max="30" step="0.01" value="${el.dataset.stat||'7.5'}" data-i="s"></label><label>df = <b data-v="df">${el.dataset.df||3}</b><input type="range" min="1" max="12" step="1" value="${el.dataset.df||3}" data-i="df"></label>`);
  const svg=svgFig(el,240),o=out(el);
  function draw(){const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const p={l:14,r:14,t:16,b:36},cc=ink();
    const s=+$q(c,'[data-i=s]').value,df=+$q(c,'[data-i=df]').value,hi=Math.max(16,Math.ceil(df+5*Math.sqrt(2*df))),lo=0;
    let mx=0;for(let i=1;i<=300;i++)mx=Math.max(mx,c2pdf(hi*i/300,df));mx=Math.min(mx,0.6);
    const xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),ys=v=>H-p.b-Math.min(v,mx)/mx*(H-p.t-p.b-6);
    let g='',d='';for(let i=1;i<=300;i++){const x=hi*i/300;d+=(i>1?'L':'M')+xs(x).toFixed(1)+' '+ys(c2pdf(x,df)).toFixed(1)}
    for(let i=0;i<300;i++){const x=hi*(i+.5)/300;if(x>=s){const x0=xs(hi*i/300),x1=xs(hi*(i+1)/300);g+=`<rect x="${x0}" y="${ys(c2pdf(x,df))}" width="${x1-x0+0.6}" height="${H-p.b-ys(c2pdf(x,df))}" style="fill:var(--bad)" opacity=".55"/>`}}
    const cv=c2inv(0.95,df);
    g+=`<path d="${d}" fill="none" stroke="${cc}" stroke-width="2.5"/><line x1="${xs(s)}" x2="${xs(s)}" y1="${p.t}" y2="${H-p.b}" stroke="var(--bad)" stroke-width="2"/>`;
    g+=`<line x1="${xs(cv)}" x2="${xs(cv)}" y1="${p.t+30}" y2="${H-p.b}" stroke="${cc}" stroke-dasharray="4 4"/><text x="${xs(cv)+4}" y="${p.t+28}" font-size="12" font-weight="700" fill="${cc}">5% cutoff ${f(cv,2)}</text>`;
    g+=axis(W,H,p,xs,0,hi,hi>24?4:2,'',cc,v=>v.toFixed(0));svg.innerHTML=g;
    const pv=1-c2cdf(s,df);
    o.innerHTML=`<b>P-value = ${f(pv,4)}</b> (the red right tail). Chi-square tests are always <b>right-tailed</b>: big χ² means the observed counts are far from the expected counts. The curve is skewed right, its mean is df = ${df}, and it gets more symmetric as df grows. ${pv<0.05?'<b style="color:var(--ok)">Less than α = 0.05</b>: convincing evidence against H₀.':'<b style="color:var(--bad)">Not less than α = 0.05</b>: not convincing evidence against H₀.'} Calculator: χ²cdf(${f(s,2)}, 1000, ${df}).`}
  c.oninput=e=>{const i=e.target.dataset.i;$q(c,`[data-v=${i}]`).textContent=e.target.value;draw()};
  watch(svg,draw);
}

/* 8. goodness of fit: is the die fair? */
function gof(el){
  const c=controls(el,`<label>Rolls n = <b data-v="n">120</b><input type="range" min="30" max="600" step="30" value="120" data-i="n"></label><label>The die is <select data-i="d"><option value="fair">fair</option><option value="load">loaded (6 comes up 25%)</option></select></label><button class="main" data-b="roll">Roll n times</button>`+STEPS('more samples of n rolls'));
  const lab1=document.createElement('div');lab1.className='slab';lab1.textContent='One sample: observed counts (bars) vs. expected counts (dashed lines)';el.appendChild(lab1);
  const s1=svgFig(el,220),o1=out(el);
  const lab2=document.createElement('div');lab2.className='slab';lab2.textContent='Many samples: one χ² value per sample, with the χ² curve for df = 5';el.appendChild(lab2);
  const s2=svgFig(el,220),o2=out(el);
  let obs=null,vals=[];
  const n=()=>+$q(c,'[data-i=n]').value,pr=()=>$q(c,'[data-i=d]').value==='fair'?[1,1,1,1,1,1].map(x=>x/6):[.15,.15,.15,.15,.15,.25];
  function roll(){const P=pr(),k=[0,0,0,0,0,0];for(let i=0;i<n();i++){let u=Math.random(),j=0;while(j<5&&u>P[j]){u-=P[j];j++}k[j]++}return k}
  const stat=k=>{const E=n()/6;return k.reduce((a,o)=>a+(o-E)**2/E,0)};
  function d1(){const W=s1.clientWidth,H=s1.clientHeight;if(!W)return;const p={l:14,r:14,t:16,b:34},cc=ink(),E=n()/6;
    if(!obs){s1.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="15" fill="${cc}" opacity=".6">Press "Roll n times".</text>`;o1.innerHTML='H₀: the die is fair (each face has probability 1/6). Expected count for each face = n/6.';return}
    const mx=Math.max(E,...obs)*1.15,bw=(W-p.l-p.r)/6,ys=v=>H-p.b-v/mx*(H-p.t-p.b);let g='';
    obs.forEach((k,i)=>{const x=p.l+i*bw;g+=`<rect x="${x+bw*.18}" y="${ys(k)}" width="${bw*.64}" height="${H-p.b-ys(k)}" style="fill:var(--acc)" opacity=".8"/><text x="${x+bw/2}" y="${ys(k)-4}" text-anchor="middle" font-size="13" font-weight="800" fill="${cc}">${k}</text><line x1="${x+bw*.1}" x2="${x+bw*.9}" y1="${ys(E)}" y2="${ys(E)}" stroke="${cc}" stroke-width="2" stroke-dasharray="5 4"/><text x="${x+bw/2}" y="${H-p.b+18}" text-anchor="middle" font-size="13" fill="${cc}">face ${i+1}</text>`});
    s1.innerHTML=g;const x2=stat(obs),pv=1-c2cdf(x2,5);
    o1.innerHTML=`χ² = Σ <span class="fr"><span>(O − E)²</span><span>E</span></span> = <b>${f(x2,2)}</b> with df = 6 − 1 = 5, so <b>P-value = ${f(pv,4)}</b>. ${pv<0.05?'Convincing evidence the die is not fair.':'Not convincing evidence the die is unfair.'}`}
  function d2(){hist(s2,vals,0,25,50,x=>c2pdf(x,5),'χ² values',{step:5,fmt:v=>v.toFixed(0),empty:'Press +1, +10, +100 or +1,000.',color:v=>v>=11.07?'var(--bad)':'var(--acc)'});
    if(!vals.length){o2.innerHTML='';return}const k=vals.filter(v=>v>=11.07).length;
    o2.innerHTML=`<b>${vals.length}</b> samples. <b>${f(k/vals.length*100,1)}%</b> of the χ² values are 11.07 or more (red). ${$q(c,'[data-i=d]').value==='fair'?'With a fair die this happens only about 5% of the time: that is what α = 0.05 means.':'With a loaded die big χ² values happen often: the test usually detects the unfair die (that is power). Try a bigger n.'}`}
  c.addEventListener('click',e=>{if(e.target.dataset.b==='roll'){obs=roll();d1()}});stepper(c,k=>{for(let i=0;i<k;i++){const r=roll();vals.push(stat(r));obs=r}},()=>{obs=null;vals=[]},()=>{d1();d2()});
  c.oninput=e=>{if(e.target.dataset.i==='n')$q(c,'[data-v=n]').textContent=e.target.value;obs=null;vals=[];d1();d2()};
  watch(s1,d1);watch(s2,d2);
}

/* ===================== Simulations for Units 1, 2, 3, 4 and 9 (main book) ===================== */
const clip=(v,a,b)=>Math.max(a,Math.min(b,v));
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const sdv=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1))};
function med(a){const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2}
function five(a){const s=[...a].sort((x,y)=>x-y),n=s.length,h=Math.floor(n/2);const lo=s.slice(0,h),hi=s.slice(n%2?h+1:h);return{min:s[0],q1:med(lo),m:med(s),q3:med(hi),max:s[n-1]}}
const bindV=c=>c.addEventListener('input',e=>{const i=e.target.dataset&&e.target.dataset.i;const v=i&&$q(c,`[data-v="${i}"]`);if(v&&e.target.type==='range')v.textContent=e.target.value});
function frame(svg){const W=svg.clientWidth,H=svg.clientHeight;return{W,H,c:ink()}}
function yaxis(p,H,ys,lo,hi,step,c,fmt){let g=`<line x1="${p.l}" x2="${p.l}" y1="${p.t}" y2="${H-p.b}" stroke="${c}" stroke-width="2"/>`;for(let v=Math.ceil(lo/step-1e-9)*step;v<=hi+1e-9;v+=step)g+=`<text x="${p.l-6}" y="${ys(v)+4}" text-anchor="end" font-size="12" fill="${c}">${fmt?fmt(v):+v.toFixed(2)}</text>`;return g}

/* U1-a. Shape, center and spread: mean vs median, boxplot, outliers */
function shape(el){
  const c=controls(el,`<label>Population shape <select data-i="sh"><option value="sym">Symmetric (bell-shaped)</option><option value="right">Skewed right</option><option value="left">Skewed left</option><option value="uni">Uniform</option><option value="bi">Bimodal</option></select></label><label>Sample size n = <b data-v="n">40</b><input type="range" min="10" max="200" step="5" value="40" data-i="n"></label><label>Outlier <select data-i="o"><option value="0">none</option><option value="hi">add one high outlier</option><option value="lo">add one low outlier</option></select></label><button class="main" data-b="new">New sample</button>`);
  bindV(c);const svg=svgFig(el,300),o=out(el);let data=[];
  const G={sym:()=>50+10*randn(),right:()=>22-14*Math.log(Math.random()),left:()=>78+14*Math.log(Math.random()),uni:()=>10+80*Math.random(),bi:()=>Math.random()<.5?32+6*randn():68+6*randn()};
  function make(){const g=G[$q(c,'[data-i=sh]').value],n=+$q(c,'[data-i=n]').value;data=[];for(let i=0;i<n;i++)data.push(Math.round(clip(g(),0,100)));const ov=$q(c,'[data-i=o]').value;
    if(ov!=='0'){const F=five(data),iqr=F.q3-F.q1;data.push(Math.round(ov==='hi'?Math.min(118,F.q3+3*iqr):Math.max(-18,F.q1-3*iqr)))}draw()}
  function draw(){const {W,H,c:cc}=frame(svg);if(!W||!data.length)return;const p={l:14,r:14,t:12,b:40},lo=-20,hi=120,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r);
    const F=five(data),iqr=F.q3-F.q1,lf=F.q1-1.5*iqr,uf=F.q3+1.5*iqr,m=mean(data),s=sdv(data);
    const cnt={};let g='';const r=Math.max(2.2,Math.min(5,(W-40)/140*1.1));const by=H-p.b-62;
    [...data].sort((a,b)=>a-b).forEach(v=>{const k=Math.round(v/2)*2;cnt[k]=(cnt[k]||0)+1;const y=by-(cnt[k]-.5)*r*2.05;if(y<p.t)return;const isO=v<lf||v>uf;g+=`<circle cx="${xs(k)}" cy="${y}" r="${r}" style="fill:${isO?'var(--bad)':'var(--acc)'}" opacity=".85"/>`});
    const bt=H-p.b-48,bb=H-p.b-14,bm=(bt+bb)/2,nonO=data.filter(v=>v>=lf&&v<=uf),wl=Math.min(...nonO),wh=Math.max(...nonO);
    g+=`<line x1="${xs(wl)}" x2="${xs(F.q1)}" y1="${bm}" y2="${bm}" stroke="${cc}" stroke-width="2"/><line x1="${xs(F.q3)}" x2="${xs(wh)}" y1="${bm}" y2="${bm}" stroke="${cc}" stroke-width="2"/>`;
    g+=`<line x1="${xs(wl)}" x2="${xs(wl)}" y1="${bm-7}" y2="${bm+7}" stroke="${cc}" stroke-width="2"/><line x1="${xs(wh)}" x2="${xs(wh)}" y1="${bm-7}" y2="${bm+7}" stroke="${cc}" stroke-width="2"/>`;
    g+=`<rect x="${xs(F.q1)}" y="${bt}" width="${Math.max(1,xs(F.q3)-xs(F.q1))}" height="${bb-bt}" fill="none" stroke="${cc}" stroke-width="2"/><line x1="${xs(F.m)}" x2="${xs(F.m)}" y1="${bt}" y2="${bb}" stroke="#1f6fd1" stroke-width="3"/>`;
    data.filter(v=>v<lf||v>uf).forEach(v=>g+=`<text x="${xs(v)}" y="${bm+5}" text-anchor="middle" font-size="16" style="fill:var(--bad)">✱</text>`);
    g+=`<line x1="${xs(m)}" x2="${xs(m)}" y1="${p.t}" y2="${by}" stroke="var(--bad)" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${xs(m)+5}" y="${p.t+12}" font-size="13" font-weight="700" style="fill:var(--bad)">mean ${f(m,1)}</text>`;
    g+=`<line x1="${xs(F.m)}" x2="${xs(F.m)}" y1="${p.t+18}" y2="${by}" stroke="#1f6fd1" stroke-width="2.5"/><text x="${xs(F.m)+5}" y="${p.t+30}" font-size="13" font-weight="700" fill="#1f6fd1">median ${f(F.m,1)}</text>`;
    g+=axis(W,H,p,xs,lo,hi,20,'value',cc,v=>v.toFixed(0));svg.innerHTML=g;
    const d=m-F.m,sh=Math.abs(d)<0.12*s?'about equal, so the distribution is roughly <b>symmetric</b>':d>0?'mean &gt; median: the mean is pulled toward the long <b>right</b> tail (skewed right)':'mean &lt; median: the mean is pulled toward the long <b>left</b> tail (skewed left)';
    const no=data.length-nonO.length;
    o.innerHTML=`n = ${data.length}. <b style="color:var(--bad)">Mean = ${f(m,1)}</b>, <b style="color:#1f6fd1">median = ${f(F.m,1)}</b>: ${sh}.<br>SD = ${f(s,2)} · Five-number summary: ${F.min}, ${f(F.q1,1)}, ${f(F.m,1)}, ${f(F.q3,1)}, ${F.max} · IQR = ${f(iqr,1)}.<br>Outlier fences: Q1 − 1.5·IQR = ${f(lf,1)} and Q3 + 1.5·IQR = ${f(uf,1)} → <b>${no} outlier${no===1?'':'s'}</b> (red ✱).<br><i>Try:</i> add an outlier and watch the mean and SD move while the median and IQR barely change: the median and IQR are <b>resistant</b>.`}
  c.addEventListener('click',e=>{if(e.target.dataset.b==='new')make()});c.addEventListener('change',make);c.addEventListener('input',e=>{if(e.target.type==='range')make()});watch(svg,draw);make();
}

/* U1-b. Normal distribution: areas, z-scores and the empirical rule */
function normal(el){
  const c=controls(el,`<label>Mean μ = <b data-v="mu">70</b><input type="range" min="0" max="100" step="1" value="70" data-i="mu"></label><label>SD σ = <b data-v="sd">8</b><input type="range" min="1" max="20" step="0.5" value="8" data-i="sd"></label><label>Find the area <select data-i="r"><option value="lt">less than a</option><option value="gt">greater than a</option><option value="bt" selected>between a and b</option></select></label><label>a = <b data-v="a">62</b><input type="range" min="38" max="102" step="0.5" value="62" data-i="a"></label><label>b = <b data-v="b">86</b><input type="range" min="38" max="102" step="0.5" value="86" data-i="b"></label><label style="min-width:auto;flex:0"><span><input type="checkbox" data-i="er"> empirical rule</span></label>`);
  bindV(c);const svg=svgFig(el,280),o=out(el);
  const V=k=>+$q(c,`[data-i=${k}]`).value;
  function ranges(){const mu=V('mu'),sd=V('sd');['a','b'].forEach(k=>{const r=$q(c,`[data-i=${k}]`);r.min=mu-4*sd;r.max=mu+4*sd;r.step=sd/20;if(+r.value<mu-4*sd||+r.value>mu+4*sd)r.value=k==='a'?mu-sd:mu+2*sd;$q(c,`[data-v=${k}]`).textContent=(+r.value).toFixed(1)})}
  function draw(){const {W,H,c:cc}=frame(svg);if(!W)return;const mu=V('mu'),sd=V('sd'),rg=$q(c,'[data-i=r]').value;let a=V('a'),b=V('b');if(rg==='bt'&&a>b)[a,b]=[b,a];
    const p={l:14,r:14,t:16,b:40},lo=mu-4*sd,hi=mu+4*sd,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),pk=npdf(0)/sd,ys=d=>H-p.b-d/pk*(H-p.t-p.b-20),pdf=x=>npdf((x-mu)/sd)/sd;
    const L=rg==='gt'?a:rg==='lt'?lo:a,R=rg==='lt'?a:rg==='gt'?hi:b;let g='';
    if($q(c,'[data-i=er]').checked){const band=[[3,'.08','99.7%'],[2,'.12','95%'],[1,'.18','68%']];band.forEach(([k,op,t],i)=>{g+=`<rect x="${xs(mu-k*sd)}" y="${p.t}" width="${xs(mu+k*sd)-xs(mu-k*sd)}" height="${H-p.b-p.t}" fill="#7b3fb5" opacity="${op}"/><text x="${xs(mu)}" y="${p.t+14+i*15}" text-anchor="middle" font-size="12" font-weight="700" fill="#7b3fb5">μ ± ${k}σ: ${t}</text>`})}
    let d=`M${xs(L)} ${H-p.b}`;for(let i=0;i<=120;i++){const x=L+(R-L)*i/120;d+=`L${xs(x).toFixed(1)} ${ys(pdf(x)).toFixed(1)}`}d+=`L${xs(R)} ${H-p.b}Z`;g+=`<path d="${d}" style="fill:var(--acc)" opacity=".45"/>`;
    let cu='';for(let i=0;i<=240;i++){const x=lo+(hi-lo)*i/240;cu+=(i?'L':'M')+xs(x).toFixed(1)+' '+ys(pdf(x)).toFixed(1)}g+=`<path d="${cu}" fill="none" stroke="${cc}" stroke-width="2.2"/>`;
    [a,...(rg==='bt'?[b]:[])].forEach(v=>g+=`<line x1="${xs(v)}" x2="${xs(v)}" y1="${p.t+40}" y2="${H-p.b}" stroke="var(--bad)" stroke-width="2"/><text x="${xs(v)}" y="${p.t+36}" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--bad)">${f(v,1)}</text>`);
    g+=axis(W,H,p,xs,lo,hi,sd,'value (ticks every σ)',cc,v=>(+v).toFixed(sd%1?1:0));svg.innerHTML=g;
    const z=v=>(v-mu)/sd,P=rg==='lt'?ncdf(z(a)):rg==='gt'?1-ncdf(z(a)):ncdf(z(b))-ncdf(z(a));
    const calc=rg==='lt'?`normalcdf(−1E99, ${f(a,1)}, ${mu}, ${sd})`:rg==='gt'?`normalcdf(${f(a,1)}, 1E99, ${mu}, ${sd})`:`normalcdf(${f(a,1)}, ${f(b,1)}, ${mu}, ${sd})`;
    o.innerHTML=`z-score${rg==='bt'?'s':''}: z = (x − μ)/σ → ${[a,...(rg==='bt'?[b]:[])].map(v=>`(${f(v,1)} − ${mu})/${sd} = <b>${f(z(v),2)}</b>`).join(' and ')}.<br><b>Area = ${f(P,4)}</b> (shaded) = ${calc}. About ${f(P*100,1)}% of values fall in this region.<br><i>Try:</i> turn on the empirical rule and set a = μ − σ, b = μ + σ: the area is about 0.68.`}
  c.addEventListener('input',e=>{if(['mu','sd'].includes(e.target.dataset.i))ranges();draw()});c.addEventListener('change',draw);watch(svg,draw);ranges();draw();
}

/* U2. Scatterplots, correlation, LSRL and residuals; click to add a point */
function regress(el){
  const c=controls(el,`<label>Correlation in the population ρ ≈ <b data-v="r">0.70</b><input type="range" min="-0.99" max="0.99" step="0.01" value="0.70" data-i="r"></label><label>Number of points n = <b data-v="n">30</b><input type="range" min="8" max="100" step="1" value="30" data-i="n"></label><button class="main" data-b="new">New data</button><button class="main clr" data-b="clr" style="background:transparent;color:inherit;border-color:var(--line)">Remove my points</button>`);
  bindV(c);const hint=document.createElement('div');hint.className='sout';hint.innerHTML='<i>Click (or tap) anywhere on the scatterplot to add a point, then watch r, the slope and the residual plot change. A point far from the others in the x-direction is <b>influential</b>.</i>';el.appendChild(hint);
  const svg=svgFig(el,300),svg2=svgFig(el,150),o=out(el);let pts=[],mine=[];
  function make(){const r=+$q(c,'[data-i=r]').value,n=+$q(c,'[data-i=n]').value;pts=[];for(let i=0;i<n;i++){const x=1+8*Math.random(),zx=(x-5)/2.31;pts.push([x,clip(50+11*(r*zx+Math.sqrt(1-r*r)*randn()),2,98)])}mine=[];draw()}
  function fit(P){const n=P.length,xb=mean(P.map(p=>p[0])),yb=mean(P.map(p=>p[1]));let sxx=0,syy=0,sxy=0;P.forEach(([x,y])=>{sxx+=(x-xb)**2;syy+=(y-yb)**2;sxy+=(x-xb)*(y-yb)});const b=sxy/sxx,a=yb-b*xb,r=sxy/Math.sqrt(sxx*syy);const sse=P.reduce((s,[x,y])=>s+(y-a-b*x)**2,0);return{a,b,r,s:Math.sqrt(sse/(n-2)),xb,yb}}
  const p={l:40,r:14,t:12,b:36},X0=0,X1=10,Y0=0,Y1=100;
  function draw(){const {W,H,c:cc}=frame(svg);if(!W||!pts.length)return;const all=pts.concat(mine),F=fit(all),xs=v=>p.l+(v-X0)/(X1-X0)*(W-p.l-p.r),ys=v=>H-p.b-(v-Y0)/(Y1-Y0)*(H-p.t-p.b);let g='';
    for(let v=0;v<=100;v+=20)g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${ys(v)}" y2="${ys(v)}" stroke="${cc}" opacity=".1"/>`;
    g+=yaxis(p,H,ys,0,100,20,cc,v=>v.toFixed(0))+axis(W,H,p,xs,0,10,1,'x (explanatory)',cc,v=>v.toFixed(0));
    pts.forEach(([x,y])=>g+=`<circle cx="${xs(x)}" cy="${ys(y)}" r="4.5" style="fill:var(--acc)" opacity=".8"/>`);
    mine.forEach(([x,y])=>g+=`<circle cx="${xs(x)}" cy="${ys(y)}" r="7" fill="#e07b00" stroke="#fff" stroke-width="1.5"/>`);
    if(mine.length){const F0=fit(pts);g+=`<line x1="${xs(0)}" y1="${ys(F0.a)}" x2="${xs(10)}" y2="${ys(F0.a+10*F0.b)}" stroke="${cc}" stroke-width="1.5" stroke-dasharray="6 5" opacity=".6"/>`}
    g+=`<line x1="${xs(0)}" y1="${ys(F.a)}" x2="${xs(10)}" y2="${ys(F.a+10*F.b)}" stroke="var(--bad)" stroke-width="3"/><circle cx="${xs(F.xb)}" cy="${ys(F.yb)}" r="5" fill="none" stroke="var(--bad)" stroke-width="2"/>`;
    svg.innerHTML=g;
    const R=svg2,W2=R.clientWidth,H2=R.clientHeight;if(W2){const res=all.map(([x,y])=>y-F.a-F.b*x),mx=Math.max(5,...res.map(Math.abs))*1.1,q={l:40,r:14,t:10,b:30},xs2=v=>q.l+v/10*(W2-q.l-q.r),ys2=v=>q.t+(1-(v+mx)/(2*mx))*(H2-q.t-q.b);
      let h=`<line x1="${q.l}" x2="${W2-q.r}" y1="${ys2(0)}" y2="${ys2(0)}" stroke="${cc}" stroke-width="2"/><text x="${q.l+4}" y="${q.t+12}" font-size="12" font-weight="700" fill="${cc}">Residual plot (residual = y − ŷ)</text>`;
      all.forEach(([x,y],i)=>h+=`<circle cx="${xs2(x)}" cy="${ys2(y-F.a-F.b*x)}" r="${i>=pts.length?6:4}" style="fill:${i>=pts.length?'#e07b00':'var(--acc)'}" opacity=".85"/>`);
      for(let v=0;v<=10;v+=2)h+=`<text x="${xs2(v)}" y="${H2-q.b+16}" text-anchor="middle" font-size="12" fill="${cc}">${v}</text>`;R.innerHTML=h}
    const F0=fit(pts),sgn=F.b<0?'−':'+';
    o.innerHTML=`<b style="color:var(--bad)">LSRL: ŷ = ${f(F.a,2)} ${sgn} ${f(Math.abs(F.b),3)}x</b> · r = <b>${f(F.r,3)}</b> · r² = <b>${f(F.r*F.r,3)}</b> · s = ${f(F.s,2)}.<br>Slope: for each 1-unit increase in x, the predicted y ${F.b>=0?'increases':'decreases'} by about ${f(Math.abs(F.b),2)}. r² = ${f(F.r*F.r*100,1)}% of the variation in y is accounted for by the linear model. The line always passes through (x̄, ȳ) = (${f(F.xb,2)}, ${f(F.yb,2)}) (red circle).`+
      (mine.length?`<br><span style="color:#e07b00"><b>With your ${mine.length} point${mine.length>1?'s':''}</b></span>: r changed from ${f(F0.r,3)} to ${f(F.r,3)} and the slope from ${f(F0.b,3)} to ${f(F.b,3)} (dashed line = without your points).`:'')}
  svg.addEventListener('click',e=>{const b=svg.getBoundingClientRect(),W=b.width,H=b.height;const x=X0+(e.clientX-b.left-p.l)/(W-p.l-p.r)*(X1-X0),y=Y0+(H-p.b-(e.clientY-b.top))/(H-p.t-p.b)*(Y1-Y0);if(x<0||x>10||y<0||y>100)return;mine.push([x,y]);draw()});
  c.addEventListener('click',e=>{if(e.target.dataset.b==='new')make();if(e.target.dataset.b==='clr'){mine=[];draw()}});c.addEventListener('change',e=>{if(e.target.type==='range')make()});
  watch(svg,draw);watch(svg2,draw);make();
}

/* U3-a. Sampling methods: SRS, stratified, cluster, systematic */
function sampling(el){
  const c=controls(el,`<label>Sampling method <select data-i="m"><option value="srs">Simple random sample (SRS)</option><option value="strat">Stratified by street (2 houses per street)</option><option value="clus">Cluster: 2 whole streets</option><option value="sys">Systematic: every 5th house</option></select></label>`+STEPS());
  const lab=document.createElement('div');lab.className='sout';lab.innerHTML='<i>Population: 100 houses on 10 streets (rows). Houses on the same street are similar (darker = larger value), streets are very different. Each sample has n = 20 houses; the statistic is the sample mean.</i>';el.insertBefore(lab,c.nextSibling);
  const grid=svgFig(el,210),svg=svgFig(el,230),o=out(el);
  const pop=[];for(let r=0;r<10;r++)for(let k=0;k<10;k++)pop.push(Math.round(20+6*r+3*randn()));const mu=mean(pop);
  const R={srs:[],strat:[],clus:[],sys:[]};let lastS=[];
  const SH=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const take={srs:()=>SH([...Array(100).keys()]).slice(0,20),strat:()=>[...Array(10).keys()].flatMap(r=>SH([...Array(10).keys()]).slice(0,2).map(k=>r*10+k)),clus:()=>SH([...Array(10).keys()]).slice(0,2).flatMap(r=>[...Array(10).keys()].map(k=>r*10+k)),sys:()=>{const s=Math.floor(Math.random()*5);return [...Array(20).keys()].map(i=>s+5*i)}};
  const M=()=>$q(c,'[data-i=m]').value;
  function dgrid(){const {W,H,c:cc}=frame(grid);if(!W)return;const cw=(W-60)/10,ch=(H-10)/10;let g='';const sel=new Set(lastS);
    for(let r=0;r<10;r++){g+=`<text x="4" y="${5+ch*(r+.65)}" font-size="11" fill="${cc}">St. ${r+1}</text>`;for(let k=0;k<10;k++){const i=r*10+k,v=pop[i],t=(v-15)/70;g+=`<rect x="${50+k*cw+1}" y="${5+r*ch+1}" width="${cw-2}" height="${ch-2}" rx="3" fill="rgb(${Math.round(235-150*t)},${Math.round(240-130*t)},${Math.round(250-90*t)})" ${sel.has(i)?'stroke="var(--bad)" stroke-width="3"':''}/>`}}grid.innerHTML=g}
  function draw(){const v=R[M()];hist(svg,v,18,82,64,null,'sample mean (n = 20)',{step:10,fmt:x=>x.toFixed(0),empty:'Press +1, +10, +100 or +1,000 to take samples with this method.'});
    const rows=Object.entries({srs:'SRS',strat:'Stratified',clus:'Cluster',sys:'Systematic'}).map(([k,n])=>{const a=R[k];return `<tr${k===M()?' style="font-weight:800"':''}><td>${n}</td><td>${a.length}</td><td>${a.length?f(mean(a),2):'–'}</td><td>${a.length>1?f(sdv(a),2):'–'}</td></tr>`}).join('');
    o.innerHTML=`Population mean μ = <b>${f(mu,2)}</b>.${R[M()].length?` Last sample mean = <b>${f(R[M()][R[M()].length-1],2)}</b> (red outlines on the map).`:''}<table class="stbl" style="border-collapse:collapse;margin:6px 0"><tr><th>Method</th><th>samples</th><th>mean of x̄</th><th>SD of x̄</th></tr>${rows}</table><i>Compare:</i> all four methods are unbiased (centered at μ), but stratifying by street gives the smallest SD (each stratum is similar inside), and sampling whole streets as clusters gives the largest. Take samples with every method to see it.`;dgrid()}
  stepper(c,k=>{const m=M();for(let i=0;i<k;i++){const s=take[m]();R[m].push(mean(s.map(j=>pop[j])));lastS=s}},()=>{R[M()]=[];lastS=[]},draw);
  c.addEventListener('change',()=>{lastS=[];draw()});watch(svg,draw);watch(grid,dgrid);draw();
}

/* U3-b. Random assignment balances a lurking variable */
function assign(el){
  const c=controls(el,`<label>Number of subjects = <b data-v="n">20</b><input type="range" min="10" max="80" step="2" value="20" data-i="n"></label>`+STEPS('random assignments'));
  bindV(c);const lab=document.createElement('div');lab.className='sout';lab.innerHTML='<i>Each subject has a fitness score we did not control (a possible confounding variable). Randomly assign half to the treatment and half to the control group, then compare the mean fitness of the two groups.</i>';el.insertBefore(lab,c.nextSibling);
  const top=svgFig(el,120),svg=svgFig(el,230),o=out(el);let fit=[],diffs=[],lastT=null;
  function pop(){const n=+$q(c,'[data-i=n]').value;fit=[];for(let i=0;i<n;i++)fit.push(Math.round(clip(50+15*randn(),10,95)));diffs=[];lastT=null}
  function one(){const n=fit.length,idx=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}const T=new Set(idx.slice(0,n/2));let a=0,b=0;fit.forEach((v,i)=>T.has(i)?a+=v:b+=v);lastT=T;return (a-b)/(n/2)}
  function dtop(){const {W,H,c:cc}=frame(top);if(!W)return;const n=fit.length,cols=Math.min(n,20),rows=Math.ceil(n/cols),cw=(W-20)/cols,ch=(H-10)/rows;let g='';
    fit.forEach((v,i)=>{const x=10+(i%cols+.5)*cw,y=5+(Math.floor(i/cols)+.5)*ch,t=lastT?lastT.has(i):null;g+=`<circle cx="${x}" cy="${y}" r="${Math.min(cw,ch)*.42}" fill="${t===null?'#ddd':t?'var(--acc)':'#e07b00'}" opacity=".9"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${Math.min(12,cw*.4)}" font-weight="700" fill="${t===null?cc:'#fff'}">${v}</text>`});top.innerHTML=g}
  function draw(){hist(svg,diffs,-24,24,48,null,'mean fitness (treatment) − mean fitness (control)',{step:6,fmt:x=>x.toFixed(0),empty:'Press a button to randomly assign the subjects.'});dtop();
    if(!diffs.length){o.innerHTML='<span style="color:var(--acc)">●</span> treatment · <span style="color:#e07b00">●</span> control';return}const k=diffs.filter(d=>Math.abs(d)<=5).length;
    o.innerHTML=`<span style="color:var(--acc)">●</span> treatment · <span style="color:#e07b00">●</span> control. Last assignment: difference = <b>${f(diffs[diffs.length-1],2)}</b>.<br>${diffs.length} random assignments: mean difference = <b>${f(mean(diffs),2)}</b> (close to 0), and <b>${f(k/diffs.length*100,1)}%</b> are within ±5 points.<br><i>Try:</i> increase the number of subjects: the differences get smaller. Random assignment creates groups that are <b>roughly equivalent</b>, so a big difference in the response can be blamed on the treatment.`}
  stepper(c,k=>{for(let i=0;i<k;i++)diffs.push(one())},()=>{diffs=[];lastT=null},draw);
  c.addEventListener('input',e=>{if(e.target.dataset.i==='n'){pop();draw()}});pop();watch(svg,draw);watch(top,dtop);draw();
}

/* U4-a. Law of large numbers */
function lln(el){
  const c=controls(el,`<label>P(success) = <b data-v="p">0.50</b><input type="range" min="0.05" max="0.95" step="0.01" value="0.50" data-i="p"></label>`+STEPS('trials'));
  bindV(c);const svg=svgFig(el,280),o=out(el);let cum=[],succ=0,lastk=[];
  function draw(){const {W,H,c:cc}=frame(svg);if(!W)return;const pp=+$q(c,'[data-i=p]').value,p={l:40,r:14,t:12,b:40},n=cum.length,N=Math.max(10,n),xs=v=>p.l+v/N*(W-p.l-p.r),ys=v=>H-p.b-v*(H-p.t-p.b);let g='';
    for(let v=0;v<=1;v+=.25)g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${ys(v)}" y2="${ys(v)}" stroke="${cc}" opacity=".1"/>`;
    g+=yaxis(p,H,ys,0,1,.25,cc,v=>v.toFixed(2))+axis(W,H,p,xs,0,N,(()=>{const r=N/5,m=Math.pow(10,Math.floor(Math.log10(r))),q=r/m;return Math.max(1,(q<1.5?1:q<3.5?2:q<7.5?5:10)*m)})(),'number of trials',cc,v=>Math.round(v).toLocaleString());
    g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${ys(pp)}" y2="${ys(pp)}" stroke="var(--bad)" stroke-width="2" stroke-dasharray="7 5"/><text x="${W-p.r-4}" y="${ys(pp)-6}" text-anchor="end" font-size="13" font-weight="700" style="fill:var(--bad)">p = ${pp.toFixed(2)}</text>`;
    if(n){const st=Math.max(1,Math.floor(n/700));let d='';for(let i=0;i<n;i+=st)d+=(d?'L':'M')+xs(i+1).toFixed(1)+' '+ys(cum[i]).toFixed(1);d+='L'+xs(n).toFixed(1)+' '+ys(cum[n-1]).toFixed(1);g+=`<path d="${d}" fill="none" style="stroke:var(--acc)" stroke-width="2.5"/>`}
    else g+=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="15" fill="${cc}" opacity=".6">Press +1, +10, +100 or +1,000.</text>`;
    svg.innerHTML=g;o.innerHTML=n?`${n.toLocaleString()} trials, ${succ.toLocaleString()} successes → proportion of successes = <b>${f(succ/n,4)}</b> (true p = ${pp.toFixed(2)}, off by ${f(Math.abs(succ/n-pp),4)}). Last outcomes: ${lastk.map(x=>x?'<b style="color:var(--acc)">S</b>':'F').join(' ')}.<br>The <b>law of large numbers</b>: in the short run the proportion jumps around, but as the number of trials grows it settles down close to p. It does <i>not</i> mean that a run of failures makes a success “due”.`:''}
  stepper(c,k=>{const pp=+$q(c,'[data-i=p]').value;for(let i=0;i<k;i++){const s=Math.random()<pp;succ+=s;cum.push(succ/(cum.length+1));lastk.push(s);if(lastk.length>15)lastk.shift()}},()=>{cum=[];succ=0;lastk=[]},draw);
  c.addEventListener('input',e=>{if(e.target.dataset.i==='p'){cum=[];succ=0;lastk=[];draw()}});watch(svg,draw);draw();
}

/* U4-b. Binomial distribution: simulation vs exact probabilities */
function binomsim(el){
  const c=controls(el,`<label>Number of trials n = <b data-v="n">10</b><input type="range" min="1" max="50" step="1" value="10" data-i="n"></label><label>P(success) p = <b data-v="p">0.30</b><input type="range" min="0.01" max="0.99" step="0.01" value="0.30" data-i="p"></label><label>Find P(X ≤ k), k = <b data-v="k">3</b><input type="range" min="0" max="10" step="1" value="3" data-i="k"></label>`+STEPS('simulated values of X'));
  bindV(c);const svg=svgFig(el,280),o=out(el);let xs=[];
  const lc=(n,k)=>lgamma(n+1)-lgamma(k+1)-lgamma(n-k+1),pmf=(n,p,k)=>Math.exp(lc(n,k)+k*Math.log(p)+(n-k)*Math.log(1-p));
  function draw(){const {W,H,c:cc}=frame(svg);if(!W)return;const n=+$q(c,'[data-i=n]').value,pp=+$q(c,'[data-i=p]').value,K=+$q(c,'[data-i=k]').value,p={l:40,r:14,t:16,b:40},X=v=>p.l+(v+.5)/(n+1)*(W-p.l-p.r),bw=(W-p.l-p.r)/(n+1);
    const ex=[...Array(n+1).keys()].map(k=>pmf(n,pp,k)),cnt=new Array(n+1).fill(0);xs.forEach(v=>cnt[v]++);const N=xs.length||1,rel=cnt.map(v=>v/N),mx=Math.max(...ex,...rel)*1.1,ys=v=>H-p.b-v/mx*(H-p.t-p.b);let g='';
    g+=yaxis(p,H,ys,0,mx,mx>.3?.1:mx>.12?.05:.02,cc,v=>v.toFixed(2));
    ex.forEach((e,k)=>{if(xs.length)g+=`<rect x="${X(k)-bw*.38}" y="${ys(rel[k])}" width="${bw*.76}" height="${H-p.b-ys(rel[k])}" style="fill:${k<=K?'var(--acc)':'#9aa5b6'}" opacity=".75"/>`;g+=`<line x1="${X(k)-bw*.42}" x2="${X(k)+bw*.42}" y1="${ys(e)}" y2="${ys(e)}" stroke="var(--bad)" stroke-width="3"/>`;if(n<=30||k%5===0)g+=`<text x="${X(k)}" y="${H-p.b+16}" text-anchor="middle" font-size="12" fill="${cc}">${k}</text>`});
    g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${H-p.b}" y2="${H-p.b}" stroke="${cc}" stroke-width="2"/><text x="${(W+p.l)/2}" y="${H-3}" text-anchor="middle" font-size="13" font-weight="700" fill="${cc}">X = number of successes</text>`;
    if(!xs.length)g+=`<text x="${W/2}" y="${p.t+20}" text-anchor="middle" font-size="14" fill="${cc}" opacity=".7">Red marks = exact binomial probabilities. Press + to simulate.</text>`;svg.innerHTML=g;
    const cdf=ex.slice(0,K+1).reduce((a,b)=>a+b,0),sim=xs.filter(v=>v<=K).length/N,mu=n*pp,sd=Math.sqrt(n*pp*(1-pp));
    o.innerHTML=`<b>Exact:</b> mean μ<sub>X</sub> = np = ${f(mu,2)}, SD σ<sub>X</sub> = √(np(1 − p)) = ${f(sd,3)}. P(X ≤ ${K}) = binomcdf(${n}, ${pp}, ${K}) = <b>${f(cdf,4)}</b>.`+(xs.length?`<br><b>Simulated</b> (${xs.length.toLocaleString()} values, bars): mean = ${f(mean(xs),2)}${xs.length>1?`, SD = ${f(sdv(xs),3)}`:''}, proportion with X ≤ ${K} = <b>${f(sim,4)}</b> (green bars). With more simulations the bars match the red marks.`:'')+`<br>BINS check: Binary outcomes, Independent trials, fixed Number of trials, same probability of Success.`}
  stepper(c,k=>{const n=+$q(c,'[data-i=n]').value,pp=+$q(c,'[data-i=p]').value;for(let i=0;i<k;i++)xs.push(binom(n,pp))},()=>{xs=[]},draw);
  c.addEventListener('input',e=>{const i=e.target.dataset.i;if(i==='n'){const kr=$q(c,'[data-i=k]');kr.max=e.target.value;if(+kr.value>+kr.max){kr.value=kr.max;$q(c,'[data-v=k]').textContent=kr.value}}if(i==='n'||i==='p')xs=[];draw()});watch(svg,draw);draw();
}

/* U9. Sampling distribution of the slope b and t intervals for β */
function slope(el){
  const c=controls(el,`<label>True slope β = <b data-v="be">1.5</b><input type="range" min="-3" max="3" step="0.1" value="1.5" data-i="be"></label><label>SD of residuals σ = <b data-v="sg">4</b><input type="range" min="1" max="10" step="0.5" value="4" data-i="sg"></label><label>Sample size n = <b data-v="n">15</b><input type="range" min="5" max="60" step="1" value="15" data-i="n"></label>`+STEPS());
  bindV(c);const top=svgFig(el,240),svg=svgFig(el,220),o=out(el);let bs=[],cap=0,lastS=null;
  const V=k=>+$q(c,`[data-i=${k}]`).value;
  function sample(){const be=V('be'),sg=V('sg'),n=V('n'),P=[];for(let i=0;i<n;i++){const x=10*Math.random();P.push([x,20+be*x+sg*randn()])}const xb=mean(P.map(p=>p[0])),yb=mean(P.map(p=>p[1]));let sxx=0,sxy=0;P.forEach(([x,y])=>{sxx+=(x-xb)**2;sxy+=(x-xb)*(y-yb)});const b=sxy/sxx,a=yb-b*xb,s=Math.sqrt(P.reduce((t,[x,y])=>t+(y-a-b*x)**2,0)/(n-2)),se=s/Math.sqrt(sxx),ts=inv(.975,n-2);return{P,a,b,se,lo:b-ts*se,hi:b+ts*se,ts}}
  function dtop(){const {W,H,c:cc}=frame(top);if(!W)return;const be=V('be'),sg=V('sg'),p={l:40,r:14,t:12,b:36},y0=Math.min(20,20+10*be)-3*sg,y1=Math.max(20,20+10*be)+3*sg,xs=v=>p.l+v/10*(W-p.l-p.r),ys=v=>H-p.b-(v-y0)/(y1-y0)*(H-p.t-p.b);let g='';
    const st=Math.max(2,Math.round((y1-y0)/5/5)*5);g+=yaxis(p,H,ys,y0,y1,st,cc,v=>v.toFixed(0))+axis(W,H,p,xs,0,10,1,'x',cc,v=>v.toFixed(0));
    g+=`<line x1="${xs(0)}" y1="${ys(20)}" x2="${xs(10)}" y2="${ys(20+10*be)}" stroke="${cc}" stroke-width="2" stroke-dasharray="7 5"/><text x="${xs(10)-4}" y="${ys(20+10*be)-6}" text-anchor="end" font-size="12" font-weight="700" fill="${cc}">true line μ_y = 20 + ${be}x</text>`;
    if(lastS){lastS.P.forEach(([x,y])=>{if(y>=y0&&y<=y1)g+=`<circle cx="${xs(x)}" cy="${ys(y)}" r="4" style="fill:var(--acc)" opacity=".8"/>`});g+=`<line x1="${xs(0)}" y1="${ys(lastS.a)}" x2="${xs(10)}" y2="${ys(lastS.a+10*lastS.b)}" stroke="var(--bad)" stroke-width="3"/>`}
    else g+=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="15" fill="${cc}" opacity=".6">Press + to take samples from this population.</text>`;top.innerHTML=g}
  function draw(){const be=V('be'),sg=V('sg'),n=V('n'),sdb=sg/(Math.sqrt(n-1)*Math.sqrt(100/12));
    hist(svg,bs,be-4*sdb,be+4*sdb,40,bs.length?(x=>npdf((x-be)/sdb)/sdb):null,'sample slope b',{step:+(sdb).toPrecision(1),fmt:v=>(+v).toFixed(2),empty:'The slopes b of your samples will pile up here.',shade:(xs,ys,H,p)=>`<line x1="${xs(be)}" x2="${xs(be)}" y1="${p.t}" y2="${H-p.b}" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 4"/>`});dtop();
    o.innerHTML=bs.length?`Last sample: <b style="color:var(--bad)">b = ${f(lastS.b,3)}</b>, SE<sub>b</sub> = ${f(lastS.se,3)}, 95% interval b ± t*·SE<sub>b</sub> = (${f(lastS.lo,3)}, ${f(lastS.hi,3)}) with t* = ${f(lastS.ts,3)} (df = n − 2 = ${n-2}) → ${lastS.lo<=be&&be<=lastS.hi?'<b style="color:var(--ok)">captures β</b>':'<b style="color:var(--bad)">misses β</b>'}.<br>${bs.length.toLocaleString()} samples: mean of b = <b>${f(mean(bs),3)}</b> (≈ β = ${be}: b is unbiased)${bs.length>1?`, SD of b = <b>${f(sdv(bs),3)}</b> (formula ≈ σ/(σ<sub>x</sub>√n) = ${f(sg/(Math.sqrt(100/12)*Math.sqrt(n)),3)})`:''}. <b>${f(cap/bs.length*100,1)}%</b> of the 95% intervals captured β.<br><i>Try:</i> raise n or lower σ and the slopes vary less.`:''}
  stepper(c,k=>{const be=V('be');for(let i=0;i<k;i++){const s=sample();bs.push(s.b);if(s.lo<=be&&be<=s.hi)cap++;lastS=s}},()=>{bs=[];cap=0;lastS=null},draw);
  c.addEventListener('input',e=>{if(e.target.type==='range'){bs=[];cap=0;lastS=null;draw()}});watch(svg,draw);watch(top,dtop);draw();
}

const SIMS={phat,diff,clt,ci,pval,tz,chisq,gof,shape,normal,regress,sampling,assign,lln,binomsim,slope};
function initSims(){document.querySelectorAll('[data-sim]:not([data-sim-on])').forEach(el=>{el.setAttribute('data-sim-on','1');try{SIMS[el.dataset.sim](el)}catch(e){console.error(e)}})}
initSims();
new MutationObserver(()=>{if(document.querySelector('[data-sim]:not([data-sim-on])'))initSims()}).observe(document.documentElement,{childList:true,subtree:true});
window.ZSIMS=SIMS;
})();
