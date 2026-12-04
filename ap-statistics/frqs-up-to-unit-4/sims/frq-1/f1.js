/* FRQ 1 · Cafeteria survey and pizza taste test */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
/* the school: 1,200 students, grades 9-12, 48 homerooms of 25 */
const N=1200,GR=['9th','10th','11th','12th'];
const S=[];(function(){const ge=[0.12,0.04,-0.04,-0.12],he=Array.from({length:48},()=>(Math.random()-.5)*0.24);for(let i=0;i<N;i++){const g=Math.floor(i/300),k=i%300,h=g*12+Math.floor(k/25);const buys=Math.random()<0.7;const sat=Math.random()<Math.min(.97,Math.max(.03,(buys?0.66:0.30)+ge[g]+he[h]));S.push({g,h,buys,sat})}})();
const TRUE=S.filter(s=>s.sat).length/N;
const buyers=S.map((s,i)=>i).filter(i=>S[i].buys);let lunchLine=Z.shuffle(buyers);
const PLANS={
 srs:{t:'Plan 1 · SRS of 80',f:()=>Z.sample(N,80)},
 strat:{t:'Plan 2 · Stratified: 20 per grade',f:()=>[0,1,2,3].flatMap(g=>Z.sample(300,20).map(k=>g*300+k))},
 clus:{t:'Plan 3 · Cluster: 3 homerooms',f:()=>Z.sample(48,3).flatMap(h=>[...Array(25).keys()].map(s=>Math.floor(h/12)*300+(h%12)*25+s))},
 sys:{t:'Plan 4 · Systematic: every 15th',f:()=>{const ord=Z.shuffle([...Array(N).keys()]),st=Math.floor(Math.random()*15);const out=[];for(let j=st;j<N;j+=15)out.push(ord[j]);return out}},
 conv:{t:'Bad plan · First 50 in the lunch line',f:()=>Z.shuffle(buyers).slice(0,50)}
};
function drawSchool(svg,sel,mode){const [W,H]=Z.dims(svg);if(!W)return;const L=42,bw=(W-L-6)/12,bh=(H-8)/4,c=Z.ink();const on=new Set(sel||[]);let g='';
  for(let gr=0;gr<4;gr++){g+=`<text x="4" y="${4+bh*gr+bh/2+4}" font-size="12" font-weight="800" fill="${c}">${GR[gr]}</text>`;
    if(mode==='strat')g+=`<rect x="${L-2}" y="${4+bh*gr}" width="${W-L-4}" height="${bh-3}" rx="6" fill="none" stroke="var(--acc)" stroke-width="2" stroke-dasharray="5 4"/>`}
  for(let i=0;i<N;i++){const s=S[i],k=i%300,hb=Math.floor(k/25),seat=k%25,x0=L+hb*bw,y0=4+s.g*bh,cx=x0+(seat%5+.5)*(bw-4)/5+2,cy=y0+(Math.floor(seat/5)+.5)*(bh-6)/5+2,r=Math.max(1.4,Math.min(bw,bh)/12-.4);
    const sel=on.has(i);g+=`<circle cx="${cx}" cy="${cy}" r="${sel?r*1.6:r}" style="fill:${sel?(s.sat?'var(--ok)':'var(--bad)'):'var(--line)'}"/>`}
  if(mode==='clus'){const hs=new Set([...on].map(i=>S[i].h));hs.forEach(h=>{const gr=Math.floor(h/12),hb=h%12;g+=`<rect x="${L+hb*bw}" y="${4+gr*bh}" width="${bw-2}" height="${bh-4}" rx="5" fill="none" stroke="var(--acc)" stroke-width="2.5"/>`})}
  for(let hb=1;hb<12;hb++)g+=`<line x1="${L+hb*bw-1}" x2="${L+hb*bw-1}" y1="4" y2="${H-4}" stroke="var(--line)" stroke-width="1"/>`;
  svg.innerHTML=g}
const SHORT={srs:'1 · SRS',strat:'2 · Stratified',clus:'3 · Cluster',sys:'4 · Systematic',conv:'Lunch line (bad)'};
const est={srs:[],strat:[],clus:[],sys:[],conv:[]};
function stripChart(svg){const [W,H]=Z.dims(svg);if(!W)return;const keys=Object.keys(PLANS),p={l:118,r:14,t:10,b:36},c=Z.ink(),lo=0.2,hi=0.9,xs=v=>p.l+(v-lo)/(hi-lo)*(W-p.l-p.r),rh=(H-p.t-p.b)/keys.length;let g='';
  g+=`<line x1="${xs(TRUE)}" x2="${xs(TRUE)}" y1="${p.t}" y2="${H-p.b}" stroke="var(--ok)" stroke-width="3"/><text x="${xs(TRUE)+4}" y="${H-p.b-4}" font-size="12" font-weight="800" fill="var(--ok)">true p = ${Z.f(TRUE,3)}</text>`;
  keys.forEach((k,i)=>{const y=p.t+rh*i+rh/2;g+=`<text x="${p.l-8}" y="${y+4}" text-anchor="end" font-size="12" font-weight="800" fill="${c}">${SHORT[k]}</text><line x1="${p.l}" x2="${W-p.r}" y1="${y}" y2="${y}" stroke="var(--line)"/>`;
    est[k].forEach(v=>g+=`<circle cx="${xs(v)+(Math.random()-.5)*2}" cy="${y+(Math.random()-.5)*rh*.6}" r="2.6" style="fill:${k==='conv'?'var(--bad)':'var(--acc)'}" opacity=".55"/>`);
    if(est[k].length)g+=`<line x1="${xs(Z.mean(est[k]))}" x2="${xs(Z.mean(est[k]))}" y1="${y-rh*.4}" y2="${y+rh*.4}" stroke="${c}" stroke-width="3"/>`});
  g+=Z.axis(W,H,p,xs,lo,hi,.1,'estimated proportion satisfied (p̂)',v=>v.toFixed(1));svg.innerHTML=g}
ZL.labs.plans=function(el){
  const c=Z.ctl(el,Object.entries(PLANS).map(([k,v])=>`<button data-p="${k}" class="${k==='conv'?'ghost':''}">${v.t}</button>`).join(''));
  Z.lab(el,'The school: 4 grades × 12 homerooms × 25 students. Big dots = the sample (green = satisfied, red = not).');
  const svg=Z.fig(el,300),o=Z.out(el);
  Z.lab(el,'Repeat each plan many times: every dot is one sample\'s p̂. The black tick is the average p̂.');
  const c2=Z.ctl(el,`<button data-r="100">Repeat every plan 100 times</button><button data-r="0" class="ghost">Clear</button>`);
  const sv2=Z.fig(el,250),o2=Z.out(el,'note');let sel=[],mode='';
  const draw=()=>drawSchool(svg,sel,mode);Z.watch(svg,draw);Z.watch(sv2,()=>stripChart(sv2));
  function note(){const r=k=>est[k].length?Z.f(Z.mean(est[k]),3):'–',sd=k=>est[k].length>1?Z.f(Z.sd(est[k]),3):'–';
    o2.innerHTML=est.srs.length?`True proportion of all 1,200 students who are satisfied: <b>${Z.f(TRUE,3)}</b>. Average p̂: SRS ${r('srs')} (SD ${sd('srs')}), stratified ${r('strat')} (SD ${sd('strat')}), cluster ${r('clus')} (SD ${sd('clus')}), systematic ${r('sys')} (SD ${sd('sys')}), <b style="color:var(--bad)">lunch line ${r('conv')}</b>. The four random plans are centered at the truth (unbiased); the lunch-line plan is centered too high (biased). ${(()=>{const ks=['srs','strat','clus','sys'];const big=ks.reduce((a,b)=>Z.sd(est[a])>Z.sd(est[b])?a:b),sm=ks.reduce((a,b)=>Z.sd(est[a])<Z.sd(est[b])?a:b);return `The most spread out is <b>${SHORT[big].slice(4)}</b>${big==='clus'?' (3 homerooms can all come from one grade, and students in a homeroom are alike)':''}; the least spread out is <b>${SHORT[sm].slice(4)}</b>${sm==='strat'?' (every grade is always represented)':''}.`})()}`:'Press "Repeat every plan 100 times" to compare the plans.';
    Z.live('conv',est.conv.length?`the lunch-line samples averaged p̂ = <b>${r('conv')}</b>, but the true proportion is <b>${Z.f(TRUE,3)}</b>: too high, every time.`:'')}
  c.onclick=e=>{const k=e.target.dataset.p;if(!k)return;mode=k;sel=PLANS[k].f();draw();c.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target));
    const ph=sel.filter(i=>S[i].sat).length/sel.length;o.innerHTML=`<b>${PLANS[k].t}</b>: ${sel.length} students, p̂ = ${sel.filter(i=>S[i].sat).length}/${sel.length} = <b>${Z.f(ph,3)}</b> (true p = ${Z.f(TRUE,3)}). ${k==='conv'?'Only students who <b>buy</b> lunch can be chosen, and they like the menu more.':k==='clus'?'Whole homerooms are chosen: every student in the 3 boxed homerooms.':k==='strat'?'Exactly 20 from each grade (the dashed boxes are the strata).':k==='sys'?'A random start from 1 to 15, then every 15th student who arrives.':'Every group of 80 students is equally likely.'}`};
  c2.onclick=e=>{const r=e.target.dataset.r;if(r===undefined)return;if(+r===0)Object.keys(est).forEach(k=>est[k]=[]);else Object.keys(PLANS).forEach(k=>{for(let i=0;i<100;i++){const s=PLANS[k].f();est[k].push(s.filter(j=>S[j].sat).length/s.length)}});stripChart(sv2);note()};
  note();o.innerHTML='Press a plan to see which students it picks.';
};
/* bias machine */
ZL.labs.bias=function(el){
  const c=Z.ctl(el,`<label>Problem <select data-i="b"><option value="0">(i) Only the first 50 in the lunch line</option><option value="1">(ii) Leading question</option><option value="2">(iii) Email: only 300 of 1,200 answer</option></select></label>`+Z.steps('Run the survey'));
  const svg=Z.fig(el,230),o=Z.out(el,'note');const R=[[],[],[]];const bsel=()=>+Z.$(c,'[data-i=b]').value;
  function once(b){if(b===0){const s=Z.shuffle(buyers).slice(0,50);return s.filter(i=>S[i].sat).length/50}
    if(b===1){const s=Z.sample(N,80);return s.filter(i=>S[i].sat||Math.random()<0.35).length/80}
    const resp=[];for(let i=0;i<N;i++)if(Math.random()<(S[i].sat?0.17:0.35))resp.push(i);return resp.filter(i=>S[i].sat).length/resp.length}
  function draw(){const b=bsel(),v=R[b];Z.hist(svg,v,{lo:.2,hi:.9,nb:35,lab:'p̂ from each survey',step:.1,fmt:x=>x.toFixed(1),marks:[{x:TRUE,t:'true p '+Z.f(TRUE,2),color:'var(--ok)',left:true}].concat(v.length?[{x:Z.mean(v),t:'average p̂ '+Z.f(Z.mean(v),2)}]:[]),empty:'Press +1 to run the survey once.'});
    const why=['the first students in the lunch line all <b>buy</b> lunch; students who bring lunch (more likely to dislike the menu) are left out','"Don\'t you agree … much better" pushes some unsatisfied students to say yes','students with complaints are more likely to answer the email than satisfied students'][b];
    o.innerHTML=v.length?`${v.length} survey${v.length>1?'s':''}. Average p̂ = <b>${Z.f(Z.mean(v),3)}</b> vs. true p = <b>${Z.f(TRUE,3)}</b>: the estimate is <b>${Z.mean(v)>TRUE?'too high':'too low'}</b>, because ${why}. More surveys never fix it: <b>bias is a systematic error in one direction</b>.`:'Pick a problem, then run the survey. The green line is the truth.';
    ['b1','b2','b3'].forEach((k,i)=>Z.live(k,R[i].length?`average p̂ over ${R[i].length} surveys = <b>${Z.f(Z.mean(R[i]),3)}</b> vs. true p = ${Z.f(TRUE,3)} → ${Z.mean(R[i])>TRUE?'too high':'too low'}.`:''))}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)R[bsel()].push(once(bsel()))},()=>{R[bsel()]=[]},draw);c.onchange=draw;Z.watch(svg,draw)};
/* random assignment of 60 volunteers */
const love=Array.from({length:60},()=>Math.round(5+2*Z.randn()));
let A=null;const diffs=[];
function drawVol(svg){const [W,H]=Z.dims(svg);if(!W)return;const cols=W<520?10:15,rows=60/cols,cw=W/cols,ch=(H-4)/rows,c=Z.ink();let g='';
  for(let i=0;i<60;i++){const x=(i%cols+.5)*cw,y=(Math.floor(i/cols)+.5)*ch+2,grp=A?A[i]:null;g+=`<circle cx="${x}" cy="${y}" r="${Math.min(cw,ch)/2-3}" style="fill:${grp===1?'#e4573d':grp===0?'#2f6fde':'var(--line)'}"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${grp==null?c:'#fff'}">${i+1}</text>`}svg.innerHTML=g}
ZL.labs.assign=function(el){
  const c=Z.ctl(el,`<button data-a="1">Randomly assign once</button>`+Z.steps('Assign many times'));
  Z.lab(el,'Volunteers 1–60. Red = new pizza, blue = current pizza.');
  const svg=Z.fig(el,230),o=Z.out(el);Z.lab(el,'Difference in mean "how much I already love pizza" score (new − current) for each random assignment');
  const sv2=Z.fig(el,200),o2=Z.out(el,'note');
  function assign(){const ord=Z.shuffle([...Array(60).keys()]);A=new Array(60).fill(0);ord.slice(0,30).forEach(i=>A[i]=1);const a=love.filter((v,i)=>A[i]),b=love.filter((v,i)=>!A[i]);diffs.push(Z.mean(a)-Z.mean(b))}
  function draw(){drawVol(svg);Z.hist(sv2,diffs,{lo:-2,hi:2,nb:32,lab:'difference in mean pizza-love score',step:.5,fmt:x=>x.toFixed(1),marks:[{x:0,t:'0',color:'var(--ok)'}],empty:'Each assignment adds one value here.'});
    if(A){const nw=A.map((a,i)=>a?i+1:0).filter(Boolean);o.innerHTML=`New pizza: volunteers <b>${nw.slice(0,30).join(', ')}</b>. The other 30 taste the current pizza.`}
    o2.innerHTML=diffs.length?`${diffs.length} random assignment${diffs.length>1?'s':''}: the differences are centered at <b>${Z.f(Z.mean(diffs),2)}</b> (close to 0). Random assignment does not make the groups identical, but it makes them <b>similar on average</b>, so any big difference in ratings can be blamed on the pizza.`:'';
    Z.live('assign',A?`one random assignment put volunteers ${A.map((a,i)=>a?i+1:0).filter(Boolean).slice(0,8).join(', ')}, … in the new-pizza group (30 in each group).`:'')}
  c.onclick=e=>{if(e.target.dataset.a){assign();draw()}};Z.stepper(c,k=>{for(let i=0;i<k;i++)assign()},()=>{diffs.length=0;A=null},draw);Z.watch(svg,draw);Z.watch(sv2,draw)};
/* part visuals */
ZL.viz.p12=function(el){const s1=Z.fig(el,170),s2=Z.fig(el,170);let a=PLANS.srs.f(),b=PLANS.strat.f();Z.watch(s1,()=>drawSchool(s1,a,'srs'));Z.watch(s2,()=>drawSchool(s2,b,'strat'));
  const l=document.createElement('div');l.className='legend';l.innerHTML='<span>Top: <b>Plan 1, SRS</b>: 80 names anywhere in the school.</span><span>Bottom: <b>Plan 2, stratified</b>: exactly 20 per grade (strata = grades).</span>';el.appendChild(l)};
ZL.viz.p34=function(el){const s1=Z.fig(el,170),s2=Z.fig(el,170);let a=PLANS.clus.f(),b=PLANS.sys.f();Z.watch(s1,()=>drawSchool(s1,a,'clus'));Z.watch(s2,()=>drawSchool(s2,b,'sys'));
  const l=document.createElement('div');l.className='legend';l.innerHTML='<span>Top: <b>Plan 3, cluster</b>: everyone in 3 random homerooms.</span><span>Bottom: <b>Plan 4, systematic</b>: random start, then every 15th student to arrive.</span>';el.appendChild(l)};
ZL.viz.base=function(el){const svg=Z.fig(el,180);Z.watch(svg,()=>Z.bars(svg,[{label:'New pizza only',v:7.4,color:'#e4573d'},{label:'New pizza',v:7.4,color:'#e4573d'},{label:'Current pizza',v:7.1,color:'#2f6fde'}],{max:10,fmt:v=>v.toFixed(1),lab:'mean rating (example numbers)'}));
  const l=document.createElement('div');l.className='legend';l.innerHTML='<span>A 7.4 means nothing by itself. Only next to the current pizza (7.1) can the manager tell whether the new recipe is better.</span>';el.appendChild(l)};
ZL.viz.blind=function(el){el.innerHTML='<div class="legend"><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 9px">Knows it is the <b>new</b> pizza → "new is exciting" → rating ↑</span><span style="border:2px solid #2f6fde;border-radius:10px;padding:4px 9px">Knows it is the <b>old</b> pizza → "same as always" → rating ↓</span><span style="border:2px solid var(--ok);border-radius:10px;padding:4px 9px">Blind: only the taste can change the rating</span></div>'};
ZL.viz.scope=el=>Z.scope(el,false,true,{note:'Volunteers (no random selection) + pizzas randomly assigned → cause and effect, but only for students like these 60 volunteers.'});
ZL.viz.iq=el=>Z.iq(el,[['Variable','satisfied with the lunch menu? (yes/no)','var(--acc)'],['Parameter','proportion','#2f6fde'],['Population','ALL 1,200 Lincoln High students','var(--ok)']]);
})();
