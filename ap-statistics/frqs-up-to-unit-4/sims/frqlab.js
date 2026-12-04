/* Z-Math · shared drawing and simulation helpers for the "FRQs up to Unit 4" simulation pages */
(function(){
const Z=window.Z={};
const ink=Z.ink=()=>getComputedStyle(document.body).color;
Z.$=(el,s)=>el.querySelector(s);
/* ---------- math ---------- */
const npdf=Z.npdf=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
Z.ncdf=function(x){const t=1/(1+0.2316419*Math.abs(x)),d=npdf(x),p=d*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-p:p};
Z.ninv=function(p){let lo=-10,hi=10;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(Z.ncdf(m)<p)lo=m;else hi=m}return (lo+hi)/2};
function lchoose(n,k){let s=0;for(let i=1;i<=k;i++)s+=Math.log(n-k+i)-Math.log(i);return s}
Z.bpmf=(n,p,k)=>k<0||k>n?0:Math.exp(lchoose(n,k)+k*Math.log(p)+(n-k)*Math.log(1-p));
Z.bcdf=(n,p,k)=>{let s=0;for(let i=0;i<=Math.min(k,n);i++)s+=Z.bpmf(n,p,i);return Math.min(1,s)};
Z.randn=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
Z.binom=(n,p)=>{let k=0;for(let i=0;i<n;i++)if(Math.random()<p)k++;return k};
Z.shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
Z.sample=(n,k)=>Z.shuffle([...Array(n).keys()]).slice(0,k);
Z.mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
Z.sd=a=>{const m=Z.mean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/(a.length-1))};
Z.f=(x,d=3)=>(+x).toFixed(d);
Z.c=x=>Math.round(x).toLocaleString('en-US');
Z.pct=(x,d=1)=>(100*x).toFixed(d)+'%';
/* ---------- layout ---------- */
const ro=new ResizeObserver(es=>es.forEach(e=>e.target._draw&&e.target._draw()));
Z.fig=function(el,h,cls){const d=document.createElement('div');d.className='fig'+(cls?' '+cls:'');d.style.height=(h||260)+'px';d.innerHTML='<svg></svg>';el.appendChild(d);return d.firstChild};
Z.watch=(svg,fn)=>{svg._draw=fn;ro.observe(svg);fn()};
Z.ctl=function(el,html){const d=document.createElement('div');d.className='ctl';d.innerHTML=html;el.appendChild(d);return d};
Z.out=function(el,cls){const d=document.createElement('div');d.className='out'+(cls?' '+cls:'');el.appendChild(d);return d};
Z.lab=function(el,t){const d=document.createElement('div');d.className='flab';d.textContent=t;el.appendChild(d);return d};
Z.steps=(w)=>`<div class="steps"><span class="stl">${w||'Take samples'}:</span><button data-k="1">+1</button><button data-k="10">+10</button><button data-k="100">+100</button><button data-k="1000">+1,000</button><button data-k="0" class="clr">Clear</button></div>`;
Z.stepper=function(c,add,clear,redraw){c.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k===undefined)return;if(+k===0)clear();else add(+k);redraw()})};
Z.live=function(key,html){document.querySelectorAll(`[data-live="${key}"]`).forEach(d=>{d.innerHTML=html;d.hidden=!html})};
Z.dims=svg=>[svg.clientWidth,svg.clientHeight];
/* ---------- drawing primitives ---------- */
Z.axis=function(W,H,p,xs,lo,hi,step,lab,fmt){const c=ink();let g=`<line x1="${p.l}" x2="${W-p.r}" y1="${H-p.b}" y2="${H-p.b}" stroke="${c}" stroke-width="2"/>`;
  const n=Math.round((hi-lo)/step);for(let i=0;i<=n;i++){const v=lo+i*step;g+=`<line x1="${xs(v)}" x2="${xs(v)}" y1="${H-p.b}" y2="${H-p.b+5}" stroke="${c}"/><text x="${xs(v)}" y="${H-p.b+18}" text-anchor="middle" font-size="12" fill="${c}">${fmt?fmt(v):+v.toFixed(4)}</text>`}
  if(lab)g+=`<text x="${(p.l+W-p.r)/2}" y="${H-3}" text-anchor="middle" font-size="13" font-weight="700" fill="${c}">${lab}</text>`;return g};
Z.yaxis=function(W,H,p,ys,lo,hi,step,lab,fmt){const c=ink();let g=`<line x1="${p.l}" x2="${p.l}" y1="${p.t}" y2="${H-p.b}" stroke="${c}" stroke-width="2"/>`;
  const n=Math.round((hi-lo)/step);for(let i=0;i<=n;i++){const v=lo+i*step;g+=`<line x1="${p.l-4}" x2="${p.l}" y1="${ys(v)}" y2="${ys(v)}" stroke="${c}"/><text x="${p.l-7}" y="${ys(v)+4}" text-anchor="end" font-size="12" fill="${c}">${fmt?fmt(v):+v.toFixed(4)}</text>`}
  if(lab)g+=`<text transform="translate(13 ${(p.t+H-p.b)/2}) rotate(-90)" text-anchor="middle" font-size="13" font-weight="700" fill="${c}">${lab}</text>`;return g};
Z.empty=(W,H,t)=>`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="15" fill="${ink()}" opacity=".6">${t}</text>`;
/* histogram of values (density scale) */
Z.hist=function(svg,vals,o){const [W,H]=Z.dims(svg);if(!W)return;const p={l:14,r:14,t:16,b:40},c=ink(),lo=o.lo,hi=o.hi,nb=o.nb||30,bw=(hi-lo)/nb,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r);
  const cnt=new Array(nb).fill(0);vals.forEach(v=>{let i=Math.floor((v-lo)/bw+1e-9);if(o.discrete)i=Math.floor((v-lo)/bw+1e-9);if(i>=0&&i<nb)cnt[i]++});const N=vals.length||1;
  const dens=cnt.map(k=>k/N/bw);let mx=Math.max(1e-9,...dens);if(o.curve){for(let i=0;i<=200;i++)mx=Math.max(mx,o.curve(lo+(hi-lo)*i/200))}
  const ys=d=>H-p.b-d/mx*(H-p.t-p.b-8);let g='';
  dens.forEach((d,i)=>{if(!d)return;const x0=xs(lo+i*bw),mid=lo+(i+.5)*bw;g+=`<rect x="${x0+0.5}" y="${ys(d)}" width="${Math.max(1,xs(lo+(i+1)*bw)-x0-1)}" height="${H-p.b-ys(d)}" style="fill:${o.color?o.color(mid):'var(--acc)'}" opacity=".85"/>`});
  if(o.curve){let d='';for(let i=0;i<=200;i++){const x=lo+(hi-lo)*i/200;d+=(i?'L':'M')+xs(x).toFixed(1)+' '+ys(o.curve(x)).toFixed(1)}g+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`}
  (o.marks||[]).forEach(m=>{g+=`<line x1="${xs(m.x)}" x2="${xs(m.x)}" y1="${p.t}" y2="${H-p.b}" stroke="${m.color||'var(--bad)'}" stroke-width="2.5" ${m.dash?'stroke-dasharray="5 4"':''}/><text x="${xs(m.x)+(m.left?-5:5)}" y="${p.t+12}" text-anchor="${m.left?'end':'start'}" font-size="12" font-weight="800" fill="${m.color||'var(--bad)'}">${m.t}</text>`});
  if(!vals.length)g+=Z.empty(W,H,o.empty||'Press +1 to start.');
  g+=Z.axis(W,H,p,xs,lo,hi,o.step||(hi-lo)/5,o.lab,o.fmt);svg.innerHTML=g};
/* dotplot of values (stacked) */
Z.dots=function(svg,vals,o){const [W,H]=Z.dims(svg);if(!W)return;const p={l:16,r:16,t:14,b:40},c=ink(),lo=o.lo,hi=o.hi,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r);
  const w=o.bin||((hi-lo)/60),st={};let g='';const r=Math.max(2,Math.min(o.r||7,(H-p.t-p.b)/2/Math.max(1,o.maxStack||8)));
  vals.forEach((v,i)=>{const b=Math.round((v-lo)/w);st[b]=(st[b]||0)+1;const y=H-p.b-r-(st[b]-1)*2*r;g+=`<circle cx="${xs(lo+b*w)}" cy="${y}" r="${r-0.6}" style="fill:${o.color?o.color(v,i):'var(--acc)'}"/>`});
  (o.marks||[]).forEach(m=>{g+=`<line x1="${xs(m.x)}" x2="${xs(m.x)}" y1="${p.t}" y2="${H-p.b}" stroke="${m.color||'var(--bad)'}" stroke-width="2.5" ${m.dash?'stroke-dasharray="5 4"':''}/><text x="${xs(m.x)+(m.left?-5:5)}" y="${p.t+12}" text-anchor="${m.left?'end':'start'}" font-size="12" font-weight="800" fill="${m.color||'var(--bad)'}">${m.t}</text>`});
  if(!vals.length)g+=Z.empty(W,H,o.empty||'Press +1 to start.');
  g+=Z.axis(W,H,p,xs,lo,hi,o.step||(hi-lo)/5,o.lab,o.fmt);svg.innerHTML=g};
/* bar chart for probability distributions; bars:[{x,label,v,color}] */
Z.bars=function(svg,bars,o){const [W,H]=Z.dims(svg);if(!W)return;const p={l:o.yl?48:14,r:14,t:20,b:40},c=ink(),n=bars.length,bw=(W-p.l-p.r)/n;
  const mx=o.max||Math.max(1e-9,...bars.map(b=>b.v)),ys=v=>H-p.b-v/mx*(H-p.t-p.b);let g='';
  bars.forEach((b,i)=>{const x=p.l+i*bw;g+=`<rect x="${x+bw*.12}" y="${ys(b.v)}" width="${bw*.76}" height="${H-p.b-ys(b.v)}" style="fill:${b.color||'var(--acc)'}" opacity=".9"/>`;
    if(o.val!==false&&n<=16)g+=`<text x="${x+bw/2}" y="${ys(b.v)-4}" text-anchor="middle" font-size="${n>12?10:12}" font-weight="800" fill="${c}">${o.fmt?o.fmt(b.v):Z.f(b.v,3)}</text>`;
    if(n<=24||i%Math.ceil(n/24)===0)g+=`<text x="${x+bw/2}" y="${H-p.b+16}" text-anchor="middle" font-size="12" fill="${c}">${b.label}</text>`});
  g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${H-p.b}" y2="${H-p.b}" stroke="${c}" stroke-width="2"/>`;
  if(o.lab)g+=`<text x="${(p.l+W-p.r)/2}" y="${H-3}" text-anchor="middle" font-size="13" font-weight="700" fill="${c}">${o.lab}</text>`;
  if(o.yl)g+=Z.yaxis(W,H,p,ys,0,mx,mx/4,o.yl,v=>o.yfmt?o.yfmt(v):v.toFixed(2));
  svg.innerHTML=g};
/* normal curve with shaded regions; o:{mu,sd,shade:[[a,b]],marks:[{x,t}],lab,lo,hi,step,fmt} */
Z.normal=function(svg,o){const [W,H]=Z.dims(svg);if(!W)return;const p={l:14,r:14,t:22,b:40},c=ink(),mu=o.mu,sd=o.sd,lo=o.lo!=null?o.lo:mu-3.6*sd,hi=o.hi!=null?o.hi:mu+3.6*sd,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),pk=npdf(0)/sd,ys=v=>H-p.b-v/pk*(H-p.t-p.b-6),pd=x=>npdf((x-mu)/sd)/sd;
  let g='';(o.shade||[]).forEach(([a,b],k)=>{a=Math.max(a,lo);b=Math.min(b,hi);if(b<=a)return;let d=`M${xs(a)} ${H-p.b}`;for(let i=0;i<=80;i++){const x=a+(b-a)*i/80;d+=`L${xs(x).toFixed(1)} ${ys(pd(x)).toFixed(1)}`}d+=`L${xs(b)} ${H-p.b}Z`;g+=`<path d="${d}" style="fill:${(o.colors&&o.colors[k])||'var(--bad)'}" opacity=".5"/>`});
  let d='';for(let i=0;i<=240;i++){const x=lo+(hi-lo)*i/240;d+=(i?'L':'M')+xs(x).toFixed(1)+' '+ys(pd(x)).toFixed(1)}g+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5"/>`;
  (o.marks||[]).forEach((m,i)=>{g+=`<line x1="${xs(m.x)}" x2="${xs(m.x)}" y1="${p.t-4+(i%2)*14}" y2="${H-p.b}" stroke="${m.color||c}" stroke-width="2" ${m.dash?'stroke-dasharray="5 4"':''}/><text x="${xs(m.x)+(m.left?-4:4)}" y="${p.t+6+(i%2)*14}" text-anchor="${m.left?'end':'start'}" font-size="12" font-weight="800" fill="${m.color||c}">${m.t}</text>`});
  const st=o.step||sd,t0=o.tlo!=null?o.tlo:mu-Math.floor((mu-lo)/st+1e-9)*st,t1=t0+Math.floor((hi-t0)/st+1e-9)*st;g+=Z.axis(W,H,p,xs,t0,t1,st,o.lab,o.fmt);svg.innerHTML=g};
/* horizontal boxplots; groups:[{name,five:[min,q1,med,q3,max],out:[],color}] */
Z.box=function(svg,groups,o){const [W,H]=Z.dims(svg);if(!W)return;const p={l:o.nl||110,r:16,t:10,b:40},c=ink(),lo=o.lo,hi=o.hi,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),rh=(H-p.t-p.b)/groups.length;let g='';
  (o.fences||[]).forEach(f=>{g+=`<line x1="${xs(f.x)}" x2="${xs(f.x)}" y1="${p.t}" y2="${H-p.b}" stroke="${f.color||'var(--bad)'}" stroke-width="2" stroke-dasharray="5 4"/><text x="${xs(f.x)+4}" y="${p.t+12}" font-size="12" font-weight="800" fill="${f.color||'var(--bad)'}">${f.t}</text>`});
  groups.forEach((gr,i)=>{const y=p.t+rh*i+rh/2,h=Math.min(34,rh*.5),[mn,q1,md,q3,mx]=gr.five,col=gr.color||'var(--acc)';
    g+=`<text x="${p.l-8}" y="${y+4}" text-anchor="end" font-size="13" font-weight="800" fill="${c}">${gr.name}</text>`;
    g+=`<line x1="${xs(mn)}" x2="${xs(q1)}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="2"/><line x1="${xs(q3)}" x2="${xs(mx)}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="2"/>`;
    g+=`<line x1="${xs(mn)}" x2="${xs(mn)}" y1="${y-h/3}" y2="${y+h/3}" stroke="${c}" stroke-width="2"/><line x1="${xs(mx)}" x2="${xs(mx)}" y1="${y-h/3}" y2="${y+h/3}" stroke="${c}" stroke-width="2"/>`;
    g+=`<rect x="${xs(q1)}" y="${y-h/2}" width="${xs(q3)-xs(q1)}" height="${h}" style="fill:${col}" fill-opacity=".22" stroke="${col}" stroke-width="2"/><line x1="${xs(md)}" x2="${xs(md)}" y1="${y-h/2}" y2="${y+h/2}" stroke="${col}" stroke-width="4"/>`;
    (gr.out||[]).forEach(v=>g+=`<circle cx="${xs(v)}" cy="${y}" r="5" fill="var(--bad)"/>`);
    if(gr.labels)[[mn,'min'],[q1,'Q1'],[md,'med'],[q3,'Q3'],[mx,'max']].forEach(([v,t],k)=>g+=`<text x="${xs(v)}" y="${y-h/2-5-(k%2)*12}" text-anchor="middle" font-size="11" fill="${c}">${t} ${o.fmt?o.fmt(v):v}</text>`)});
  g+=Z.axis(W,H,p,xs,lo,hi,o.step||(hi-lo)/5,o.lab,o.fmt);svg.innerHTML=g};
/* scatterplot; pts:[[x,y]], o:{xlo,xhi,ylo,yhi,xstep,ystep,line:[a,b],sel,resid,xl,yl} */
Z.scatter=function(svg,pts,o){const [W,H]=Z.dims(svg);if(!W)return;const p={l:52,r:16,t:14,b:42},c=ink(),xs=v=>p.l+(v-o.xlo)/(o.xhi-o.xlo)*(W-p.l-p.r),ys=v=>H-p.b-(v-o.ylo)/(o.yhi-o.ylo)*(H-p.t-p.b);let g='';
  if(o.zero)g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${ys(0)}" y2="${ys(0)}" stroke="${c}" stroke-width="1.5"/>`;
  if(o.line){const [a,b]=o.line,x0=o.lx0!=null?o.lx0:o.xlo,x1=o.lx1!=null?o.lx1:o.xhi;g+=`<line x1="${xs(x0)}" x2="${xs(x1)}" y1="${ys(a+b*x0)}" y2="${ys(a+b*x1)}" stroke="var(--bad)" stroke-width="2.5"/>`}
  if(o.curve){let d='';for(let i=0;i<=100;i++){const x=o.xlo+(o.xhi-o.xlo)*i/100;d+=(i?'L':'M')+xs(x)+' '+ys(o.curve(x))}g+=`<path d="${d}" fill="none" stroke="var(--ok)" stroke-width="2" stroke-dasharray="6 4"/>`}
  pts.forEach((q,i)=>{const s=o.sel===i;if(s&&o.line&&o.showRes){const yh=o.line[0]+o.line[1]*q[0];g+=`<line x1="${xs(q[0])}" x2="${xs(q[0])}" y1="${ys(q[1])}" y2="${ys(yh)}" stroke="var(--ok)" stroke-width="3"/><circle cx="${xs(q[0])}" cy="${ys(yh)}" r="5" fill="none" stroke="var(--bad)" stroke-width="2"/>`}
    g+=`<circle cx="${xs(q[0])}" cy="${ys(q[1])}" r="${s?8:6}" style="fill:${s?'var(--ok)':(o.color?o.color(q,i):'var(--ink)')}" ${o.click?`data-i="${i}" style="cursor:pointer"`:''} stroke="var(--card)" stroke-width="1.5"/>`});
  g+=Z.axis(W,H,p,xs,o.xlo,o.xhi,o.xstep,o.xl,o.xfmt)+Z.yaxis(W,H,p,ys,o.ylo,o.yhi,o.ystep,o.yl,o.yfmt);
  (o.extra||(()=>''))&&(g+=(o.extra||(()=>''))(xs,ys,W,H,p));svg.innerHTML=g};
/* segmented (stacked 100%) horizontal bars; rows:[{name,parts:[{v,t,color}]}] */
Z.seg=function(svg,rows,o){const [W,H]=Z.dims(svg);if(!W)return;const p={l:o.nl||130,r:16,t:8,b:30},c=ink(),rh=(H-p.t-p.b)/rows.length;let g='';
  rows.forEach((r,i)=>{const y=p.t+rh*i+rh*.15,h=rh*.7,tot=r.parts.reduce((a,b)=>a+b.v,0);let x=p.l;g+=`<text x="${p.l-8}" y="${y+h/2+4}" text-anchor="end" font-size="13" font-weight="800" fill="${c}">${r.name}</text>`;
    r.parts.forEach(q=>{const w=(W-p.l-p.r)*q.v/tot;g+=`<rect x="${x}" y="${y}" width="${Math.max(0,w-1)}" height="${h}" style="fill:${q.color}"/>`;if(w>46)g+=`<text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${q.t||Z.pct(q.v/tot,1)}</text>`;x+=w})});
  const xs=v=>p.l+v*(W-p.l-p.r);g+=Z.axis(W,H,p,xs,0,1,.25,'',v=>Math.round(v*100)+'%');svg.innerHTML=g};
/* people/icon grid: n items, color(i) */
Z.grid=function(svg,n,cols,color,o){const [W,H]=Z.dims(svg);if(!W)return;o=o||{};const rows=Math.ceil(n/cols),cw=W/cols,ch=H/rows,r=Math.max(1.3,Math.min(cw,ch)/2-(o.gap!=null?o.gap:1));let g='';
  for(let i=0;i<n;i++){const cx=(i%cols+.5)*cw,cy=(Math.floor(i/cols)+.5)*ch,col=color(i);if(col)g+=o.square?`<rect x="${cx-r}" y="${cy-r}" width="${2*r}" height="${2*r}" rx="${r*.3}" style="fill:${col}"/>`:`<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${col}"/>`}
  if(o.extra)g+=o.extra(cw,ch);svg.innerHTML=g};
/* two-stage tree diagram; t:{a:[{t,p,kids:[{t,p,hi}]}]} */
Z.tree=function(svg,branches,o){const [W,H]=Z.dims(svg);if(!W)return;const c=ink();o=o||{};let g='';const x0=14,x1=W*.36,x2=W*.66,n=branches.reduce((a,b)=>a+b.kids.length,0);let k=0;
  branches.forEach((b,i)=>{const ys=[];b.kids.forEach(()=>{ys.push(22+(H-44)*(k+.5)/n);k++});const yb=(ys[0]+ys[ys.length-1])/2;
    g+=`<line x1="${x0}" y1="${H/2}" x2="${x1}" y2="${yb}" stroke="${c}" stroke-width="2"/><text x="${(x0+x1)/2}" y="${(H/2+yb)/2-6}" text-anchor="middle" font-size="13" font-weight="800" fill="var(--acc)">${b.p}</text><rect x="${x1-2}" y="${yb-13}" width="${Math.min(120,W*.2)}" height="26" rx="6" style="fill:var(--card)" stroke="${c}"/><text x="${x1+4}" y="${yb+5}" font-size="13" font-weight="800" fill="${c}">${b.t}</text>`;
    b.kids.forEach((q,j)=>{const y=ys[j],xs=x1+Math.min(120,W*.2);g+=`<line x1="${xs}" y1="${yb}" x2="${x2}" y2="${y}" stroke="${q.hi?'var(--bad)':c}" stroke-width="${q.hi?3:2}"/><text x="${(xs+x2)/2}" y="${(yb+y)/2-5}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--acc)">${q.p}</text><text x="${x2+6}" y="${y+4}" font-size="13" font-weight="${q.hi?800:600}" fill="${q.hi?'var(--bad)':c}">${q.t}</text>`})});
  svg.innerHTML=g};
/* small helpers for pages */
Z.btn=(t,attrs)=>`<button ${attrs||''}>${t}</button>`;
Z.frac=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
Z.tag=(ok,t)=>`<b style="color:${ok?'var(--ok)':'var(--bad)'}">${t}</b>`;
Z.colors=['#2f6fde','#e4573d','#1f9d6a','#b07b0f','#8a4fd1','#d1457f'];
})();
/* scope of inference 2x2 table: sel = random selection?, asg = random assignment? */
(function(){const Z=window.Z;
Z.scope=function(el,sel,asg,o){o=o||{};const cell=(s,a)=>{const on=s===sel&&a===asg;return `<td class="${on?'hl':''}">${a?'<b>Cause and effect</b> ✔':'No cause and effect'}<br>${s?'<b>Generalize to the population</b> ✔':'Only to individuals like these'}</td>`};
  el.innerHTML=`<table class="tbl"><tr><th></th><th>Random assignment</th><th>No random assignment</th></tr><tr><th>Random selection</th>${cell(true,true)}${cell(true,false)}</tr><tr><th>No random selection</th>${cell(false,true)}${cell(false,false)}</tr></table><div style="font-size:14.5px;color:var(--soft)">${o.note||'The highlighted cell is this study.'}</div>`};
Z.iq=function(el,bits){el.innerHTML=`<div class="legend">${bits.map(([k,v,c])=>`<span style="border:2px solid ${c};border-radius:10px;padding:3px 9px"><b style="color:${c}">${k}:</b> ${v}</span>`).join('')}</div>`};
})();

Z.money=v=>(v<0?'−':'')+'$'+Math.abs(v).toFixed(2);
