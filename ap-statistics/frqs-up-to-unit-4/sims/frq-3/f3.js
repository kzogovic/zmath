/* FRQ 3 · Phones in bed and sleep */
(function(){
const ZL=window.ZL={labs:{},viz:{}};
const T={pe:40,pl:110,ne:55,nl:45};const N=250;
const ST=[];for(let i=0;i<N;i++){ST.push(i<40?{ph:1,e:1}:i<150?{ph:1,e:0}:i<205?{ph:0,e:1}:{ph:0,e:0})}
const COL={pe:'#1f9d6a',pl:'#e4573d',ne:'#2f6fde',nl:'#b07b0f'};
const col=s=>s.ph?(s.e?COL.pe:COL.pl):(s.e?COL.ne:COL.nl);
ZL.labs.table=function(el){
  const c=Z.ctl(el,`<button data-v="obs" class="on">Observed data</button><button data-v="exp">What "no association" would look like</button>`);
  Z.lab(el,'Percent who get at least 8 hours of sleep, in each group');const svg=Z.fig(el,150);
  const lg=document.createElement('div');lg.className='legend';lg.innerHTML=`<span><i style="background:${COL.pe}"></i>phone, 8+ h</span><span><i style="background:${COL.pl}"></i>phone, &lt; 8 h</span><span><i style="background:${COL.ne}"></i>no phone, 8+ h</span><span><i style="background:${COL.nl}"></i>no phone, &lt; 8 h</span>`;el.appendChild(lg);
  const o=Z.out(el,'note');let v='obs';
  function draw(){const e=v==='obs';Z.seg(svg,[{name:'Phone in bed (150)',parts:[{v:e?40:150*.38,color:COL.pe,t:e?'40 (26.7%)':'57 (38%)'},{v:e?110:150*.62,color:COL.pl}]},{name:'No phone (100)',parts:[{v:e?55:38,color:COL.ne,t:e?'55 (55%)':'38 (38%)'},{v:e?45:62,color:COL.nl}]}],{nl:150});
    o.innerHTML=e?`26.7% of phone users get 8+ hours, but 55% of non-users do. The bars are <b>very different</b>, so there is an <b>association</b> for these 250 students.`:`If there were no association, both groups would have the same percent as everyone: 95/250 = <b>38%</b>. The bars would line up. The real bars (26.7% vs. 55%) do not.`}
  c.onclick=e=>{if(e.target.dataset.v){v=e.target.dataset.v;c.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target));draw()}};Z.watch(svg,draw)};
ZL.labs.pick=function(el){
  const c=Z.ctl(el,Z.steps('Pick a random student'));Z.lab(el,'All 250 students (each dot is one student). The last pick is circled.');
  const svg=Z.fig(el,210),o=Z.out(el,'note');let picks=[];
  function draw(){const last=picks[picks.length-1];Z.grid(svg,N,25,i=>col(ST[i]),{extra:(cw,ch)=>last!=null?`<circle cx="${(last%25+.5)*cw}" cy="${(Math.floor(last/25)+.5)*ch}" r="${Math.min(cw,ch)/2+2}" fill="none" stroke="var(--ink)" stroke-width="3"/>`:''});
    const k=picks.length;if(!k){o.innerHTML='Press +1 to pick one student at random. Each pick is independent (the student goes back).';Z.live('or','');Z.live('ind','');return}
    const orc=picks.filter(i=>ST[i].ph||ST[i].e).length,ph=picks.filter(i=>ST[i].ph),phe=ph.filter(i=>ST[i].e).length,e8=picks.filter(i=>ST[i].e).length;const s=ST[last];
    o.innerHTML=`Last pick: ${s.ph?'uses a phone in bed':'no phone in bed'}, ${s.e?'gets 8+ hours':'gets less than 8 hours'}. After <b>${k}</b> picks: P(phone OR 8+) ≈ ${orc}/${k} = <b>${Z.f(orc/k,3)}</b> (exact 205/250 = 0.82). P(8+ | phone) ≈ ${phe}/${ph.length||1} = <b>${Z.f(phe/(ph.length||1),3)}</b> (exact 0.267) vs. P(8+) ≈ ${Z.f(e8/k,3)} (exact 0.38).`;
    Z.live('or',`${k} random picks gave P(phone or 8+) ≈ <b>${Z.f(orc/k,3)}</b>, close to 205/250 = 0.82.`);
    Z.live('ind',`among the phone users you picked, ${Z.f(phe/(ph.length||1),3)} got 8+ hours, but among everyone ${Z.f(e8/k,3)} did: knowing "phone" changes the probability.`)}
  Z.stepper(c,k=>{for(let i=0;i<k;i++)picks.push(Math.floor(Math.random()*N))},()=>{picks=[]},draw);Z.watch(svg,draw)};
/* statistic vs parameter: SRS of 250 from 1,800 */
const POP=[];(function(){for(let i=0;i<1800;i++){const ph=Math.random()<0.6;POP.push({ph,e:Math.random()<(ph?0.27:0.54)})}})();
const popP=POP.filter(s=>s.ph&&s.e).length/POP.filter(s=>s.ph).length;
ZL.labs.param=function(el){
  const c=Z.ctl(el,Z.steps('Take an SRS of 250'));const svg=Z.fig(el,230),o=Z.out(el,'note');const V=[];
  function draw(){Z.hist(svg,V,{lo:.1,hi:.45,nb:35,lab:'p̂ = proportion of sampled phone users who get 8+ hours',step:.05,fmt:x=>x.toFixed(2),marks:[{x:popP,t:'p = '+Z.f(popP,3)+' (all phone users)',color:'var(--ok)'}],empty:'Press +1 to take a random sample of 250 from a simulated school of 1,800.'});
    o.innerHTML=V.length?`In this simulated school, the <b>parameter</b> p = <b>${Z.f(popP,3)}</b> (all 1,800 students) never changes. Each sample gives a different <b>statistic</b> p̂: last one ${Z.f(V[V.length-1],3)}, average of ${V.length} samples ${Z.f(Z.mean(V),3)}. The council's 0.267 is one of these p̂'s.`:'';
    Z.live('stat',V.length?`p̂ changed from sample to sample (last: ${Z.f(V[V.length-1],3)}), but p stayed ${Z.f(popP,3)}. A value that changes with the sample is a statistic.`:'')}
  Z.stepper(c,k=>{for(let j=0;j<k;j++){const s=Z.sample(1800,250).map(i=>POP[i]),ph=s.filter(x=>x.ph);V.push(ph.filter(x=>x.e).length/ph.length)}},()=>{V.length=0},draw);Z.watch(svg,draw)};
ZL.viz.vars=el=>{el.innerHTML='<table class="tbl"><tr><th>Variable</th><th>Values</th><th>Type</th></tr><tr><td>Phone in bed?</td><td>yes / no</td><td><b>categorical</b></td></tr><tr><td>8+ hours of sleep?</td><td>yes / no</td><td><b>categorical</b></td></tr></table>'};
ZL.viz.iq=el=>Z.iq(el,[['Variables','phone in bed? and 8+ hours of sleep?','var(--acc)'],['Parameters','proportions who get 8+ hours (phone vs. no phone)','#2f6fde'],['Population','ALL 1,800 students at the school','var(--ok)']]);
ZL.viz.cond=el=>{el.innerHTML=`<table class="tbl"><tr><th></th><th>8+ hours</th><th>&lt; 8 hours</th><th>Total</th></tr><tr><th>Phone in bed</th><td class="hl">40</td><td>110</td><td class="hl">150</td></tr><tr><th>No phone</th><td style="outline:3px solid #2f6fde">55</td><td>45</td><td style="outline:3px solid #2f6fde">100</td></tr></table><div class="legend"><span>Red: 40/150 ≈ 0.267</span><span style="color:#2f6fde">Blue: 55/100 = 0.55</span><span>Divide by the ROW total, because "of students who use a phone".</span></div>`};
ZL.viz.venn=function(el){const svg=Z.fig(el,190);Z.watch(svg,()=>{const [W,H]=Z.dims(svg),c=Z.ink(),r=Math.min(H*.42,W*.2),cx=W/2;svg.innerHTML=`<circle cx="${cx-r*.55}" cy="${H/2}" r="${r}" fill="#e4573d" opacity=".3" stroke="#e4573d" stroke-width="2"/><circle cx="${cx+r*.55}" cy="${H/2}" r="${r}" fill="#1f9d6a" opacity=".3" stroke="#1f9d6a" stroke-width="2"/><text x="${cx-r*1.05}" y="${H/2+5}" text-anchor="middle" font-size="16" font-weight="800" fill="${c}">110</text><text x="${cx}" y="${H/2+5}" text-anchor="middle" font-size="16" font-weight="800" fill="${c}">40</text><text x="${cx+r*1.05}" y="${H/2+5}" text-anchor="middle" font-size="16" font-weight="800" fill="${c}">55</text><text x="${cx-r*.9}" y="${H/2-r-4+20}" text-anchor="middle" font-size="13" font-weight="800" fill="#e4573d">phone (150)</text><text x="${cx+r*.9}" y="${H/2-r-4+20}" text-anchor="middle" font-size="13" font-weight="800" fill="#1f9d6a">8+ h (95)</text><text x="${W-8}" y="${H-10}" text-anchor="end" font-size="13" fill="${c}">outside both: 45</text><text x="8" y="${H-10}" font-size="13" font-weight="800" fill="${c}">110 + 40 + 55 = 205 of 250 = 0.82</text>`})};
ZL.viz.conf=el=>{el.innerHTML='<div class="legend"><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 10px"><b>Stress</b> → more phone use in bed</span><span style="border:2px solid var(--bad);border-radius:10px;padding:4px 10px"><b>Stress</b> → less sleep</span><span>Stress is linked to BOTH, so it could explain the association. No treatment was assigned, so this is an observational study.</span></div>'};
ZL.viz.scope=el=>Z.scope(el,true,false,{note:'Simple random sample from the school (random selection) but no treatments assigned → generalize to all 1,800 students, but no cause and effect.'});
})();
