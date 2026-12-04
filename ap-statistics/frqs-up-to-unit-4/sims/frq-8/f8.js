/* FRQ 8 · Factory quality control */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
ZL.labs.make=function(el){
  const c=Z.ctl(el,`<button data-m="1">Make 1,000 chargers</button>`);
  const svg=Z.fig(el,260);const lg=document.createElement('div');lg.className='legend';lg.innerHTML='<span><i style="background:#9cc0f5"></i>Machine A, good</span><span><i style="background:#1d4fb8"></i>Machine A, defective</span><span><i style="background:#f6c2a8"></i>Machine B, good</span><span><i style="background:#c2360f"></i>Machine B, defective</span>';el.appendChild(lg);const o=Z.out(el,'note');let C=null;
  function make(){C=[...Array(1000).keys()].map(()=>{const b=Math.random()<.4;return {b,d:Math.random()<(b?.08:.03)}}).sort((x,y)=>(x.b-y.b)||(y.d-x.d))}
  function draw(){if(!C)make();Z.grid(svg,1000,50,i=>C[i].b?(C[i].d?'#c2360f':'#f6c2a8'):(C[i].d?'#1d4fb8':'#9cc0f5'),{square:true,gap:.6});
    const a=C.filter(x=>!x.b).length,ad=C.filter(x=>!x.b&&x.d).length,bd=C.filter(x=>x.b&&x.d).length,d=ad+bd;
    o.innerHTML=`Machine A made ${a} chargers, ${ad} defective; Machine B made ${1000-a}, ${bd} defective. Defective overall: ${d}/1,000 = <b>${Z.f(d/1000,3)}</b> (theory 0.6(0.03) + 0.4(0.08) = 0.05). Of the ${d} defective chargers, ${bd} came from B: P(B | defective) ≈ ${bd}/${d} = <b>${Z.f(bd/d,3)}</b> (theory 0.032/0.05 = 0.64). Machine B makes fewer chargers but most of the defective ones.`;
    Z.live('bayes',`in your 1,000 chargers, ${bd} of the ${d} defective ones came from Machine B (${Z.f(bd/d,3)}).`)}
  c.onclick=e=>{if(e.target.dataset.m){make();draw()}};Z.watch(svg,draw)};
ZL.labs.box=function(el){
  const c=Z.ctl(el,Z.steps('Fill boxes of 20'));const svg=Z.fig(el,230),o=Z.out(el,'note');const V=[];
  function draw(){const cnt={};V.forEach(v=>cnt[v]=(cnt[v]||0)+1);const bars=[];for(let k=0;k<=6;k++)bars.push({label:k,v:V.length?(cnt[k]||0)/V.length:Z.bpmf(20,.05,k),color:k<=1?'var(--ok)':'var(--acc)'});
    Z.bars(svg,bars,{max:.42,fmt:v=>v.toFixed(3),lab:V.length?'defective chargers per box: your boxes (green = at most 1)':'binomial n = 20, p = 0.05 (press +1 to fill boxes)'});
    const h=V.filter(v=>v<=1).length;o.innerHTML=V.length?`${V.length} boxes: at most 1 defective in ${h} = <b>${Z.f(h/V.length,3)}</b> (binomial P(X ≤ 1) = <b>0.736</b>). Average defective per box = <b>${Z.f(Z.mean(V),2)}</b> (np = 20(0.05) = 1).`:'Each box gets 20 chargers, each defective with probability 0.05, independently.';
    if(V.length)Z.live('box20',`${V.length} boxes averaged ${Z.f(Z.mean(V),2)} defective chargers, and ${Z.f(h/V.length,3)} of them had at most 1.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)V.push(Z.binom(20,.05))},()=>{V.length=0},draw);Z.watch(svg,draw)};
ZL.labs.insp=function(el){
  const c=Z.ctl(el,`<label>Inspector checks n = <b data-v="n">45</b> chargers<input type="range" min="1" max="80" step="1" value="45" data-i="n"></label>`);const svg=Z.fig(el,240),o=Z.out(el,'note');
  function draw(){const n=+Z.$(c,'[data-i=n]').value,[W,H]=Z.dims(svg);if(!W)return;const p={l:46,r:14,t:14,b:38},xs=v=>p.l+(v-1)/79*(W-p.l-p.r),ys=v=>H-p.b-v*(H-p.t-p.b);let g='',d='';
    for(let k=1;k<=80;k++)d+=(k>1?'L':'M')+xs(k)+' '+ys(1-Math.pow(.95,k));g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${ys(.9)}" y2="${ys(.9)}" stroke="var(--bad)" stroke-dasharray="5 4" stroke-width="2"/><text x="${p.l+4}" y="${ys(.9)-5}" font-size="12" font-weight="800" fill="var(--bad)">0.90</text><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="3"/>`;
    const pr=1-Math.pow(.95,n);g+=`<circle cx="${xs(n)}" cy="${ys(pr)}" r="7" fill="${pr>.9?'var(--ok)':'var(--bad)'}"/><text x="${xs(n)+(n>60?-10:10)}" y="${ys(pr)+20}" text-anchor="${n>60?'end':'start'}" font-size="13" font-weight="800" fill="var(--ink)">n = ${n}: ${Z.f(pr,4)}</text>`;
    g+=Z.axis(W,H,p,xs,0,80,10,'number of chargers checked (n)',v=>v)+Z.yaxis(W,H,p,ys,0,1,.25,'P(at least one defective)',v=>v.toFixed(2));svg.innerHTML=g;
    o.innerHTML=`P(at least one defective in ${n}) = 1 − 0.95<sup>${n}</sup> = <b>${Z.f(pr,4)}</b> ${pr>.9?'&gt; 0.90 ✔':'≤ 0.90 ✘'}. The first n above 0.90 is <b>45</b>: 1 − 0.95<sup>44</sup> ≈ 0.895 and 1 − 0.95<sup>45</sup> ≈ 0.901.`;Z.live('insp',`at n = ${n} the probability is ${Z.f(pr,4)}; 44 gives 0.8953 and 45 gives 0.9006.`)}
  c.oninput=e=>{Z.$(c,'[data-v=n]').textContent=e.target.value;draw()};Z.watch(svg,draw)};
ZL.labs.profit=function(el){
  const c=Z.ctl(el,Z.steps('Sell chargers'));const svg=Z.fig(el,200),o=Z.out(el,'note');let tot=0,n=0;const path=[];
  function draw(){const [W,H]=Z.dims(svg);if(!W)return;const p={l:46,r:14,t:14,b:34},xs=i=>p.l+i/Math.max(1,path.length-1)*(W-p.l-p.r),ys=v=>H-p.b-(Math.max(-2,Math.min(6,v))+2)/8*(H-p.t-p.b);let g=`<line x1="${p.l}" x2="${W-p.r}" y1="${ys(3.3)}" y2="${ys(3.3)}" stroke="var(--ok)" stroke-dasharray="6 4" stroke-width="2"/><text x="${W-p.r}" y="${ys(3.3)-5}" text-anchor="end" font-size="12" font-weight="800" fill="var(--ok)">E = $3.30</text>`;
    if(path.length>1)g+=`<path d="${path.map((v,i)=>(i?'L':'M')+xs(i).toFixed(1)+' '+ys(v).toFixed(1)).join('')}" fill="none" stroke="var(--acc)" stroke-width="2.5"/>`;else g+=Z.empty(W,H,'Press +1 to sell one charger.');
    g+=Z.yaxis(W,H,p,ys,-2,6,2,'average profit',v=>Z.money(v).replace('.00',''))+`<text x="${(W+p.l)/2}" y="${H-8}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">chargers sold: ${n}</text>`;svg.innerHTML=g;
    if(n){o.innerHTML=`${n} chargers sold, total profit ${Z.money(tot)}: average <b>${Z.money(tot/n)}</b> per charger (E = 4(0.95) − 10(0.05) = $3.30).`;Z.live('profit',`your ${n} chargers averaged ${Z.money(tot/n)} profit each.`)}else o.innerHTML='Each good charger earns $4; each defective one loses $10.'}
  Z.stepper(c,k=>{for(let i=0;i<k;i++){tot+=Math.random()<.05?-10:4;n++;if(n<=50||n%Math.ceil(n/400)===0)path.push(tot/n)}},()=>{tot=0;n=0;path.length=0},draw);Z.watch(svg,draw)};
ZL.labs.cable=function(el){
  const c=Z.ctl(el,`<label>Mean weight μ = <b data-v="m">500.0</b> g<input type="range" min="496" max="506" step="0.1" value="500" data-i="m"></label>`+Z.steps('Take samples of 25 cables'));
  const svg=Z.fig(el,220),o=Z.out(el,'note');Z.lab(el,'Each dot is one sample of 25 cables: its x̄ (top) and its s (bottom).');const s2=Z.fig(el,240),o2=Z.out(el,'note');const XB=[],SS=[];
  const mu=()=>+Z.$(c,'[data-i=m]').value;
  function draw(){const m=mu(),lo=Z.ncdf((492-m)/4),hi=1-Z.ncdf((508-m)/4);Z.normal(svg,{mu:m,sd:4,lo:484,hi:516,tlo:484,shade:[[0,492],[508,999]],marks:[{x:492,t:'492',left:true},{x:508,t:'508'}],step:4,fmt:v=>v,lab:`cable weights N(${Z.f(m,1)}, 4)`});
    o.innerHTML=`Below 492 g: <b>${Z.f(lo,4)}</b>. Above 508 g: <b>${Z.f(hi,4)}</b>. Outside 492–508: <b>${Z.f(lo+hi,4)}</b>.${Math.abs(m-500)<.05?' With μ = 500, both are z = ±2, so the total is 2(0.0228) = 0.0455.':''} ${lo<=0.0105&&lo>=0.0095?'<b style="color:var(--ok)">About 1% are below 492 g: μ ≈ 501.3 g works.</b>':'Move μ until about 1% is below 492 g.'}`;
    if(Math.abs(m-501.3)<.06)Z.live('mu',`with μ = 501.3 g the area below 492 g is ${Z.f(lo,4)}, about 1%.`);
    const [W,H]=Z.dims(s2);if(W){const p={l:40,r:14},c=Z.ink();let g='';const rows=[['x̄',XB,m,m-4,m+4,1,'sample mean x̄ (g); green line = μ'],['s',SS,4,2,6,.5,'sample SD s (g); green line = σ = 4']],bh=H/2;
      rows.forEach(([t,V,ref,lo,hi,st,lab],i)=>{const y0=i*bh,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),yb=y0+bh-30,ym=y0+(bh-30)/2+4;g+=`<text x="${p.l-10}" y="${ym+5}" text-anchor="end" font-size="15" font-weight="800" fill="${c}">${t}</text><line x1="${xs(ref)}" x2="${xs(ref)}" y1="${y0+6}" y2="${yb}" stroke="var(--ok)" stroke-width="3"/>`;
        V.slice(-400).filter(v=>v>lo&&v<hi).forEach(v=>g+=`<circle cx="${xs(v)}" cy="${ym+(Math.random()-.5)*(bh-46)}" r="2.6" fill="var(--acc)" opacity=".5"/>`);
        g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${yb}" y2="${yb}" stroke="${c}" stroke-width="2"/>`;for(let v=lo;v<=hi+1e-9;v+=st)g+=`<text x="${xs(v)}" y="${yb+14}" text-anchor="middle" font-size="11" fill="${c}">${+v.toFixed(1)}</text>`;g+=`<text x="${W-p.r}" y="${yb+27}" text-anchor="end" font-size="11" font-weight="700" fill="${c}">${lab}</text>`});s2.innerHTML=g}
    o2.innerHTML=XB.length?`Last sample: x̄ = <b>${Z.f(XB[XB.length-1],1)}</b> g, s = <b>${Z.f(SS[SS.length-1],2)}</b> g. μ = ${Z.f(m,1)} and σ = 4 never change; x̄ and s change with every sample (sampling variability). That is why the manager's s = 3.6 is not exactly σ = 4.`:'Take samples to see x̄ and s change while μ and σ stay fixed.';
    if(XB.length)Z.live('samp',`your samples gave s from ${Z.f(Math.min(...SS),2)} to ${Z.f(Math.max(...SS),2)} g, while σ stayed 4.`)}
  c.oninput=e=>{Z.$(c,'[data-v=m]').textContent=(+e.target.value).toFixed(1);XB.length=0;SS.length=0;draw()};
  Z.stepper(c,k=>{const m=mu();for(let i=0;i<k;i++){const s=[...Array(25)].map(()=>m+4*Z.randn());XB.push(Z.mean(s));SS.push(Z.sd(s))}},()=>{XB.length=0;SS.length=0},draw);Z.watch(svg,draw);Z.watch(s2,draw)};
ZL.viz.tree=function(el){const svg=Z.fig(el,210);Z.watch(svg,()=>Z.tree(svg,[{t:'Machine A',p:'0.60',kids:[{t:'defective: 0.60(0.03) = 0.018',p:'0.03',hi:1},{t:'good',p:'0.97'}]},{t:'Machine B',p:'0.40',kids:[{t:'defective: 0.40(0.08) = 0.032',p:'0.08',hi:1},{t:'good',p:'0.92'}]}]));
  const l=document.createElement('div');l.className='legend';l.innerHTML='<span>P(defective) = 0.018 + 0.032 = <b>0.05</b>. P(B | defective) = 0.032/0.05 = <b>0.64</b>.</span>';el.appendChild(l)};
ZL.viz.z=function(el){const svg=Z.fig(el,170);Z.watch(svg,()=>Z.normal(svg,{mu:500,sd:4,shade:[[510,999]],marks:[{x:510,t:'510 g: z = 2.5'}],step:4,fmt:v=>v,lab:'N(500, 4): P(X ≥ 510) ≈ 0.006, so 510 g is unusual'}))};
ZL.viz.iq=el=>Z.iq(el,[['Variable','is a charger defective? (yes/no)','var(--acc)'],['Parameter','proportion','#2f6fde'],['Population','ALL chargers made by this factory','var(--ok)']]);
})();
