/* FRQ 4 · Sports survey and the carnival wheel */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
const PAY=[{v:5,p:.2,c:'#1f9d6a'},{v:1,p:.3,c:'#2f6fde'},{v:0,p:.5,c:'#9aa4b5'}];
const spin=()=>{let u=Math.random();for(const q of PAY){if(u<q.p)return q.v;u-=q.p}return 0};
function wheel(svg,ang,last){const [W,H]=Z.dims(svg);if(!W)return;const r=Math.min(W*.4,H/2-30),cx=W/2,cy=H/2-6,c=Z.ink();let g='',a0=0;
  PAY.forEach(q=>{const a1=a0+q.p*2*Math.PI,lg=q.p>.5?1:0,x0=cx+r*Math.sin(a0+ang),y0=cy-r*Math.cos(a0+ang),x1=cx+r*Math.sin(a1+ang),y1=cy-r*Math.cos(a1+ang),am=(a0+a1)/2+ang;
    g+=`<path d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${lg} 1 ${x1} ${y1}Z" fill="${q.c}" stroke="#fff" stroke-width="2"/><text x="${cx+r*.62*Math.sin(am)}" y="${cy-r*.62*Math.cos(am)+6}" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">$${q.v}</text>`;a0=a1});
  g+=`<path d="M${cx} ${cy-r+8}l-9 -18h18z" fill="var(--bad)"/><circle cx="${cx}" cy="${cy}" r="8" fill="${c}"/>`;if(last!=null)g+=`<text x="${cx}" y="${H-6}" text-anchor="middle" font-size="15" font-weight="800" fill="${c}">This spin paid $${last}</text>`;svg.innerHTML=g}
ZL.labs.spin=function(el){
  const c=Z.ctl(el,Z.steps('Spin the wheel'));const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:10px';el.appendChild(row);
  const a=document.createElement('div'),b=document.createElement('div');row.append(a,b);const sw=Z.fig(a,230);Z.lab(b,'Running average payout per spin');const sr=Z.fig(b,210);const o=Z.out(el,'note');
  let S=[],ang=0,last=null;
  function draw(){wheel(sw,ang,last);const [W,H]=Z.dims(sr);if(!W)return;const p={l:46,r:12,t:12,b:36},n=S.length,c=Z.ink();let g='';const xs=i=>p.l+(Math.log10(i+1)/Math.log10(Math.max(10,n)+1))*(W-p.l-p.r),ys=v=>H-p.b-(v/5)*(H-p.t-p.b);
    g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${ys(1.3)}" y2="${ys(1.3)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="6 4"/><text x="${W-p.r}" y="${ys(1.3)-5}" text-anchor="end" font-size="12" font-weight="800" fill="var(--ok)">E(X) = $1.30</text>`;
    let s=0,d='';const step=Math.max(1,Math.floor(n/600));for(let i=0;i<n;i++){s+=S[i];if(i%step===0||i===n-1)d+=(d?'L':'M')+xs(i+1).toFixed(1)+' '+ys(s/(i+1)).toFixed(1)}g+=`<path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2.5"/>`;
    g+=Z.yaxis(W,H,p,ys,0,5,1,'average $',v=>'$'+v)+`<line x1="${p.l}" x2="${W-p.r}" y1="${H-p.b}" y2="${H-p.b}" stroke="${c}" stroke-width="2"/><text x="${(p.l+W)/2}" y="${H-6}" text-anchor="middle" font-size="12" font-weight="700" fill="${c}">number of spins (log scale): ${n}</text>`;if(!n)g+=Z.empty(W,H,'Press +1 to spin.');sr.innerHTML=g;
    if(!n){o.innerHTML='Spin once with +1, then +10, +100 and +1,000.';['ev','sd','net'].forEach(k=>Z.live(k,''));return}
    const m=Z.mean(S),sd=n>1?Z.sd(S):0,k5=S.filter(v=>v===5).length,k1=S.filter(v=>v===1).length;
    o.innerHTML=`<b>${n}</b> spins: $5 came up ${k5} times (${Z.pct(k5/n)}), $1 ${k1} times (${Z.pct(k1/n)}), $0 ${n-k5-k1} times. Average payout = <b>$${Z.f(m,2)}</b> (theory $1.30), SD of payouts = <b>$${Z.f(sd,2)}</b> (theory $1.90). After paying $2 a game, the player's average net gain is <b>${Z.money(m-2)}</b> per game. With more spins the average settles near $1.30: the <b>law of large numbers</b>.`;
    Z.live('ev',`your ${Z.c(n)} spins averaged <b>$${Z.f(m,2)}</b> per spin (theory $1.30).`);Z.live('sd',`the SD of your payouts is <b>$${Z.f(sd,2)}</b> (theory $1.90).`);Z.live('net',`your average net gain was <b>${Z.money(m-2)}</b> per game: the carnival keeps about 70¢ a game.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++){last=spin();S.push(last)}ang+=Math.PI*2*(1+Math.random())},()=>{S=[];last=null},draw);Z.watch(sw,draw);Z.watch(sr,draw)};
ZL.labs.binom=function(el){
  const c=Z.ctl(el,`<label>Spins per set <select data-i="n"><option value="10">10 games (Part C)</option><option value="100">100 spins (Parts D and E)</option></select></label>`+Z.steps('Play sets'));
  Z.lab(el,'Number of $5 payouts in each set: bars = your sets, dots = binomial probabilities');const svg=Z.fig(el,260),o=Z.out(el,'note');const R={10:[],100:[]};
  const n=()=>+Z.$(c,'[data-i=n]').value;
  function draw(){const N=n(),V=R[N],lo=N===10?0:5,hi=N===10?10:40,th=N===10?3:29,cnt={};V.forEach(v=>cnt[v]=(cnt[v]||0)+1);
    const bars=[];for(let k=lo;k<=hi;k++)bars.push({label:k,v:V.length?(cnt[k]||0)/V.length:0,color:k>=th?'var(--bad)':'var(--acc)'});
    Z.bars(svg,bars,{max:Math.max(N===10?.32:.11,...bars.map(b=>b.v)),val:N===10,fmt:v=>v.toFixed(2),lab:`number of $5 payouts in ${N} spins (red = ${th} or more)`});
    const [W,H]=Z.dims(svg);if(W){const p={l:14,r:14,t:20,b:40},bw=(W-p.l-p.r)/bars.length,mx=Math.max(N===10?.32:.11,...bars.map(b=>b.v));let g='';for(let k=lo;k<=hi;k++){const pr=Z.bpmf(N,.2,k);g+=`<circle cx="${p.l+(k-lo+.5)*bw}" cy="${H-p.b-pr/mx*(H-p.t-p.b)}" r="4" fill="var(--ink)"/>`}svg.insertAdjacentHTML('beforeend',g)}
    const ex=1-Z.bcdf(N,.2,th-1),hits=V.filter(v=>v>=th).length;
    o.innerHTML=V.length?`${V.length} sets of ${N}. ${th} or more $5 payouts happened in ${hits} sets = <b>${Z.f(hits/V.length,3)}</b> (binomial: 1 − P(Y ≤ ${th-1}) = <b>${Z.f(ex,3)}</b>). Average number of $5 per set = <b>${Z.f(Z.mean(V),2)}</b> (np = ${N*.2})${V.length>1?`, SD = ${Z.f(Z.sd(V),2)} (√(np(1 − p)) = ${Z.f(Math.sqrt(N*.2*.8),2)})`:''}.${N===100?' Getting 29 or more is rare (about 2%) if p = 0.2, so 29 real $5 payouts makes us doubt the designer.':''}`:`Binomial: n = ${N}, p = 0.2, Y = number of $5 payouts. Press +1 to play one set of ${N}.`;
    if(R[10].length)Z.live('b10',`${R[10].length} sets of 10 games: 3+ wins of $5 in ${Z.f(R[10].filter(v=>v>=3).length/R[10].length,3)} of them (binomial 0.322).`);
    if(R[100].length){Z.live('m100',`your sets of 100 spins averaged <b>${Z.f(Z.mean(R[100]),2)}</b> payouts of $5 (theory 20)${R[100].length>1?`, SD ${Z.f(Z.sd(R[100]),2)} (theory 4)`:''}.`);Z.live('b29',`29 or more $5 payouts happened in ${R[100].filter(v=>v>=29).length} of your ${R[100].length} sets of 100 (${Z.pct(R[100].filter(v=>v>=29).length/R[100].length)}; binomial 2.0%).`)}}
  Z.stepper(c,k=>{const N=n();for(let i=0;i<k;i++)R[N].push(Z.binom(N,.2))},()=>{R[n()]=[]},draw);c.onchange=draw;Z.watch(svg,draw)};
const TB=`<table class="tbl"><tr><th></th><th>Plays a sport</th><th>No sport</th><th>Total</th></tr><tr><th>Junior</th><td>60</td><td>50</td><td>110</td></tr><tr><th>Senior</th><td class="SS">30</td><td class="S">60</td><td class="S">90</td></tr><tr><th>Total</th><td>90</td><td>110</td><td>200</td></tr></table>`;
ZL.viz.or=el=>{el.innerHTML=TB.replace(/class="SS"/,'class="hl"').replace(/class="S"/g,'class="hl"').replace('<td>60</td><td>50</td>','<td class="hl">60</td><td>50</td>')+'<div class="legend"><span>Highlighted = senior OR sport: 60 + 30 + 60 = 150 of 200 = <b>0.75</b> (the 30 senior athletes are counted once).</span></div>'};
ZL.viz.cond=el=>{el.innerHTML=TB.replace(/class="SS"/,'class="hl" style="outline:3px solid var(--bad)"').replace(/class="S"/g,'')+'<div class="legend"><span>"Given senior" → use only the Senior row: 30 of 90 = <b>0.333</b>.</span></div>'};
ZL.viz.ind=function(el){const svg=Z.fig(el,130);Z.watch(svg,()=>Z.seg(svg,[{name:'Seniors',parts:[{v:30,color:'#1f9d6a',t:'33.3% sport'},{v:60,color:'#9aa4b5'}]},{name:'All students',parts:[{v:90,color:'#1f9d6a',t:'45% sport'},{v:110,color:'#9aa4b5'}]}],{nl:100}))};
ZL.viz.dist=function(el){const svg=Z.fig(el,170);Z.watch(svg,()=>Z.bars(svg,[{label:'$0',v:.5,color:'#9aa4b5'},{label:'$1',v:.3,color:'#2f6fde'},{label:'$5',v:.2,color:'#1f9d6a'}],{max:.6,fmt:v=>v.toFixed(1),lab:'X = amount paid on one spin · E(X) = 5(0.2) + 1(0.3) + 0(0.5) = $1.30'}))};
ZL.viz.iq=el=>Z.iq(el,[['Variable','does a spin pay $5? (yes/no)','var(--acc)'],['Parameter','proportion of spins','#2f6fde'],['Process','ALL spins of this wheel','var(--ok)']]);
})();
