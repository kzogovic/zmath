/* Shared simulations for the Units 5+6 and 5+7 pages. Each sim fills an element with data-sim="name". */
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
  for(let v=lo;v<=hi+1e-9;v+=step)g+=`<text x="${xs(v)}" y="${H-p.b+17}" text-anchor="middle" font-size="12" fill="${c}">${fmt?fmt(v):+v.toFixed(3)}</text>`;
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

/* 1. sampling distribution of p-hat */
function phat(el){
  const c=controls(el,`<label>True proportion p = <b data-v="p">0.62</b><input type="range" min="0.02" max="0.98" step="0.01" value="0.62" data-i="p"></label><label>Sample size n = <b data-v="n">100</b><input type="range" min="10" max="1000" step="10" value="100" data-i="n"></label><button class="main" data-b="go">Take 1,000 samples</button>`);
  const svg=svgFig(el,260),o=out(el);let vals=[];
  const P=()=>+$q(c,'[data-i=p]').value,Nn=()=>+$q(c,'[data-i=n]').value;
  function draw(){const p=P(),n=Nn(),sd=Math.sqrt(p*(1-p)/n);hist(svg,vals,0,1,Math.min(100,Math.max(25,Math.round(1/Math.max(sd,1e-3)/1.5))),vals.length?(x=>npdf((x-p)/sd)/sd):null,'p̂ = sample proportion',{step:.1,fmt:v=>v.toFixed(1)});
    const lc1=n*p,lc2=n*(1-p),ok=lc1>=10&&lc2>=10;
    let s=`<b>Formula:</b> mean of p̂ = p = ${f(p,2)}, SD = √(p(1 − p)/n) = ${f(sd,4)}. <b>Large counts:</b> np = ${f(lc1,1)}, n(1 − p) = ${f(lc2,1)} → <b style="color:${ok?'var(--ok)':'var(--bad)'}">${ok?'both ≥ 10, so the shape is approximately normal':'not both ≥ 10, so the shape is NOT approximately normal'}</b>.`;
    if(vals.length){const m=vals.reduce((a,b)=>a+b,0)/vals.length,s2=Math.sqrt(vals.reduce((a,b)=>a+(b-m)**2,0)/(vals.length-1));s+=`<br><b>Your 1,000 samples:</b> mean of p̂ = ${f(m,4)}, SD of p̂ = ${f(s2,4)}. The curve is the normal model.`}
    o.innerHTML=s}
  c.oninput=e=>{const i=e.target.dataset.i;if(i){$q(c,`[data-v=${i}]`).textContent=e.target.value;vals=[];draw()}};
  $q(c,'[data-b=go]').onclick=()=>{const p=P(),n=Nn();vals=Array.from({length:1000},()=>binom(n,p)/n);draw()};
  watch(svg,draw);
}

/* 2. difference of two proportions */
function diff(el){
  const c=controls(el,`<label>p₁ = <b data-v="a">0.40</b><input type="range" min="0.05" max="0.95" step="0.01" value="0.40" data-i="a"></label><label>p₂ = <b data-v="b">0.30</b><input type="range" min="0.05" max="0.95" step="0.01" value="0.30" data-i="b"></label><label>n₁ = n₂ = <b data-v="n">300</b><input type="range" min="20" max="1000" step="10" value="300" data-i="n"></label><button class="main" data-b="go">Take 1,000 pairs of samples</button>`);
  const svg=svgFig(el,250),o=out(el);let vals=[];
  const g=k=>+$q(c,`[data-i=${k}]`).value;
  function draw(){const a=g('a'),b=g('b'),n=g('n'),sd=Math.sqrt(a*(1-a)/n+b*(1-b)/n),m=a-b,lo=Math.max(-1,m-5*sd),hi=Math.min(1,m+5*sd);
    hist(svg,vals,lo,hi,40,vals.length?(x=>npdf((x-m)/sd)/sd):null,'p̂₁ − p̂₂',{step:(hi-lo)/4,fmt:v=>v.toFixed(2),shade:(xs,ys,H,p)=>lo<0&&hi>0?`<line x1="${xs(0)}" x2="${xs(0)}" y1="${p.t}" y2="${H-p.b}" stroke="var(--bad)" stroke-dasharray="4 3"/><text x="${xs(0)+4}" y="${p.t+12}" font-size="12" fill="var(--bad)" font-weight="800">0 = no difference</text>`:''});
    let s=`<b>Formula:</b> mean = p₁ − p₂ = ${f(m,2)}, SD = √(p₁(1 − p₁)/n₁ + p₂(1 − p₂)/n₂) = ${f(sd,4)}.`;
    if(vals.length){const mm=vals.reduce((x,y)=>x+y,0)/vals.length,ss=Math.sqrt(vals.reduce((x,y)=>x+(y-mm)**2,0)/(vals.length-1));s+=` <b>Your samples:</b> mean ${f(mm,4)}, SD ${f(ss,4)}.`}o.innerHTML=s}
  c.oninput=e=>{const i=e.target.dataset.i;if(i){$q(c,`[data-v=${i}]`).textContent=(+e.target.value).toFixed(i==='n'?0:2);vals=[];draw()}};
  $q(c,'[data-b=go]').onclick=()=>{const a=g('a'),b=g('b'),n=g('n');vals=Array.from({length:1000},()=>binom(n,a)/n-binom(n,b)/n);draw()};
  watch(svg,draw);
}

/* 3. CLT */
const POPS={skew:{n:'Right-skewed (wait times)',mu:6,sd:6,gen:()=>-6*Math.log(Math.random()),lo:0,hi:30},
  unif:{n:'Uniform',mu:5,sd:10/Math.sqrt(12),gen:()=>Math.random()*10,lo:0,hi:10},
  bim:{n:'Bimodal',mu:5,sd:Math.sqrt(1+9),gen:()=>(Math.random()<.5?2:8)+randn(),lo:-2,hi:12},
  norm:{n:'Normal',mu:5,sd:2,gen:()=>5+2*randn(),lo:-2,hi:12}};
function clt(el){
  const c=controls(el,`<label>Population <select data-i="pop">${Object.entries(POPS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}</select></label><label>Sample size n = <b data-v="n">2</b><input type="range" min="1" max="50" step="1" value="2" data-i="n"></label><button class="main" data-b="go">Take 1,000 samples</button>`);
  const lab=document.createElement('div');lab.className='slab';lab.textContent='Population: one value per individual';el.appendChild(lab);
  const sp=svgFig(el,160);const lab2=document.createElement('div');lab2.className='slab';lab2.textContent='Sampling distribution: one x̄ per sample';el.appendChild(lab2);
  const sv=svgFig(el,220),o=out(el);let vals=[],popv=[];
  const P=()=>POPS[$q(c,'[data-i=pop]').value],Nn=()=>+$q(c,'[data-i=n]').value;
  function draw(){const P0=P(),n=Nn(),se=P0.sd/Math.sqrt(n);if(!popv.length)popv=Array.from({length:4000},P0.gen);
    hist(sp,popv,P0.lo,P0.hi,40,null,'',{color:()=>'var(--soft)'});
    hist(sv,vals,P0.lo,P0.hi,60,vals.length?(x=>npdf((x-P0.mu)/se)/se):null,'x̄ = sample mean',{});
    let s=`<b>Formula:</b> mean of x̄ = μ = ${f(P0.mu,2)}, SD of x̄ = σ/√n = ${f(P0.sd,2)}/√${n} = ${f(se,3)}. ${P0.n==='Normal'?'The population is normal, so x̄ is normal for any n.':n>=30?'<b style="color:var(--ok)">n ≥ 30: by the CLT, x̄ is approximately normal.</b>':'<b style="color:var(--bad)">n &lt; 30 and the population is not normal: the shape of x̄ may still be skewed.</b> Move n up and watch it become normal.'}`;
    if(vals.length){const m=vals.reduce((a,b)=>a+b,0)/vals.length,s2=Math.sqrt(vals.reduce((a,b)=>a+(b-m)**2,0)/(vals.length-1));s+=`<br><b>Your samples:</b> mean of x̄ = ${f(m,3)}, SD of x̄ = ${f(s2,3)}.`}o.innerHTML=s}
  c.oninput=e=>{const i=e.target.dataset.i;if(i==='n')$q(c,'[data-v=n]').textContent=e.target.value;if(i==='pop')popv=[];vals=[];draw()};
  $q(c,'[data-b=go]').onclick=()=>{const P0=P(),n=Nn();vals=Array.from({length:1000},()=>{let s=0;for(let i=0;i<n;i++)s+=P0.gen();return s/n});draw()};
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

const SIMS={phat,diff,clt,ci,pval,tz};
document.querySelectorAll('[data-sim]').forEach(el=>{try{SIMS[el.dataset.sim](el)}catch(e){console.error(e)}});
})();
