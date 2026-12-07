// Probability study lab (Mrs. Zogovic). Diagrams, explorers, practice generator and self-test.
(function(){
"use strict";
const $ = s => document.querySelector(s);
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const r4 = x => Math.round(x*10000)/10000;
const fmt = (x,d=4) => { if(!isFinite(x)) return "—"; let s=(+x.toFixed(d)).toString(); return s; };
const pct = x => fmt(x*100,1)+"%";
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fr = (a,b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const C = (n,k) => { if(k<0||k>n) return 0; let r=1; for(let i=1;i<=k;i++) r=r*(n-k+i)/i; return r; };
const bpdf = (n,p,k) => C(n,k)*Math.pow(p,k)*Math.pow(1-p,n-k);
const bcdf = (n,p,k) => { let s=0; for(let i=0;i<=k;i++) s+=bpdf(n,p,i); return s; };
let uid = 0;

/* ---------- Venn diagram ---------- */
function venn(o){
  o = o||{}; const id = "v"+(++uid), sh = new Set(o.shade||[]), L = o.lab||{}, nm = o.names||["A","B"];
  let A=[120,100,66], B=[200,100,66];
  if(o.apart){ A=[95,100,56]; B=[225,100,56]; }
  if(o.one){ A=[150,100,70]; }
  const circ = (c,extra="") => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" ${extra}/>`;
  let s = `<svg viewBox="0 0 320 200" role="img" aria-label="Venn diagram"><defs>
   <mask id="${id}a"><rect width="320" height="200" fill="black"/>${circ(A,'fill="white"')}${o.one?"":circ(B,'fill="black"')}</mask>
   <mask id="${id}b"><rect width="320" height="200" fill="black"/>${o.one?"":circ(B,'fill="white"')}${circ(A,'fill="black"')}</mask>
   <mask id="${id}n"><rect width="320" height="200" fill="white"/>${circ(A,'fill="black"')}${o.one?"":circ(B,'fill="black"')}</mask>
   <clipPath id="${id}c">${circ(A)}</clipPath></defs>
   <rect x="8" y="8" width="304" height="184" rx="8" class="rg"/>`;
  if(sh.has("n")) s += `<rect x="8" y="8" width="304" height="184" rx="8" style="fill:var(--cn)" mask="url(#${id}n)"/>`;
  if(sh.has("a")) s += circ(A,`style="fill:var(--ca)" mask="url(#${id}a)"`);
  if(!o.one && sh.has("b")) s += circ(B,`style="fill:var(--cb)" mask="url(#${id}b)"`);
  if(!o.one && sh.has("ab")) s += circ(B,`style="fill:var(--cab)" clip-path="url(#${id}c)"`);
  s += circ(A,'class="rg"');
  if(!o.one) s += circ(B, o.focus==="b" ? 'class="rg" style="stroke:var(--acc);stroke-width:5"' : 'class="rg"');
  const t = (x,y,v,anc="middle",w=800,sz=15) => v===undefined||v===""?"":`<text x="${x}" y="${y}" text-anchor="${anc}" font-size="${sz}" font-weight="${w}">${v}</text>`;
  s += t(A[0]-A[2]+4, 28, nm[0], "start", 800, 16);
  if(!o.one) s += t(B[0]+B[2]-4, 28, nm[1], "end", 800, 16);
  if(o.one){ s += t(150,105,L.a); }
  else if(o.apart){ s += t(A[0],105,L.a)+t(B[0],105,L.b); }
  else { s += t(92,105,L.a)+t(160,105,L.ab)+t(228,105,L.b); }
  s += t(304,184,L.n,"end");
  return s+"</svg>";
}

/* ---------- Tree diagram ---------- */
function tree(o){
  const y0=22, nodes={r:[16,120+y0-10], A:[175,62+y0], N:[175,172+y0]};
  const leaves=[[355,26+y0],[355,92+y0],[355,146+y0],[355,212+y0]];
  const ln=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:#555;stroke-width:1.4"/>`;
  const tx=(x,y,v,anc="start",w=700,col="")=>`<text x="${x}" y="${y}" text-anchor="${anc}" font-size="15" font-weight="${w}"${col?` style="fill:${col}"`:""}>${v}</text>`;
  const r=nodes.r;
  let s=`<svg viewBox="0 0 560 ${250+y0-10}" role="img" aria-label="Tree diagram">`;
  if(o.t1) s+=tx(95,16,o.t1,"middle",800,"var(--soft)");
  if(o.t2) s+=tx(300,16,o.t2,"middle",800,"var(--soft)");
  s+=ln(r[0],r[1],nodes.A[0]-6,nodes.A[1])+ln(r[0],r[1],nodes.N[0]-6,nodes.N[1]);
  s+=tx(nodes.A[0],nodes.A[1]+5,o.a,"start",800)+tx(nodes.N[0],nodes.N[1]+5,o.ac,"start",800);
  s+=tx(88,(r[1]+nodes.A[1])/2-8,o.p,"middle",800,"var(--acc)")+tx(88,(r[1]+nodes.N[1])/2+20,o.pc,"middle",800,"var(--acc)");
  const sx=nodes.A[0]+78;
  [[nodes.A,leaves[0],o.pba,-8],[nodes.A,leaves[1],o.pbn,20],[nodes.N,leaves[2],o.pbac,-8],[nodes.N,leaves[3],o.pbnc,20]].forEach(([n,l,p,dy],i)=>{
    s+=ln(sx,n[1],l[0]-6,l[1]);
    s+=tx((sx+l[0])/2,(n[1]+l[1])/2+dy,p,"middle",800,"var(--acc)");
    s+=tx(l[0],l[1]+5,i%2===0?o.b:o.bc,"start",800);
    if(o.ends) s+=tx(l[0]+(String(i%2===0?o.b:o.bc).length*9+16),l[1]+5,"→ "+o.ends[i],"start",700);
  });
  return s+"</svg>";
}

/* ---------- Area model ---------- */
function area(pA,pBA,pBN,o){
  o=o||{}; const A=o.A||"A", B=o.B||"B", nA=o.nA||("not "+A);
  const X=118,Y=52,W=300,H=230,wA=W*pA,hA=H*pBA,hN=H*pBN,pB=pA*pBA+(1-pA)*pBN, VW=540, VH=Y+H+70;
  const t=(x,y,v,o2={})=>`<text x="${x}" y="${y}" text-anchor="${o2.a||"middle"}" font-size="${o2.fs||14}" font-weight="${o2.w||700}"${o2.c?` style="fill:${o2.c}"`:""}>${v}</text>`;
  let s=`<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Area model">`;
  // regions
  s+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" style="fill:var(--cn)"/>`;
  s+=`<rect x="${X}" y="${Y+H-hA}" width="${wA}" height="${hA}" style="fill:var(--cab)"/>`;
  s+=`<rect x="${X+wA}" y="${Y+H-hN}" width="${W-wA}" height="${hN}" style="fill:var(--cb)"/>`;
  s+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" class="rg" style="stroke-width:2"/><line x1="${X+wA}" y1="${Y}" x2="${X+wA}" y2="${Y+H}" style="stroke:#111;stroke-width:2"/>`;
  // region labels
  const lab=(cx,cy,w,h,name,val)=>{ if(w<46||h<30) return ""; return t(cx,cy-(h>52?8:0),name,{fs:13})+(h>52?t(cx,cy+12,val,{fs:13,w:400}):""); };
  s+=lab(X+wA/2,Y+H-hA/2,wA,hA,`${A} and ${B}`,`${fmt(pA,3)} × ${fmt(pBA,3)} = ${fmt(pA*pBA)}`);
  s+=lab(X+wA+(W-wA)/2,Y+H-hN/2,W-wA,hN,`${nA} and ${B}`,`${fmt(1-pA,3)} × ${fmt(pBN,3)} = ${fmt((1-pA)*pBN)}`);
  s+=lab(X+wA/2,Y+(H-hA)/2,wA,H-hA,`${A}, not ${B}`,fmt(pA*(1-pBA)));
  s+=lab(X+wA+(W-wA)/2,Y+(H-hN)/2,W-wA,H-hN,`${nA}, not ${B}`,fmt((1-pA)*(1-pBN)));
  // top brackets: widths
  const br=(x1,x2,y)=>`<line x1="${x1+2}" y1="${y}" x2="${x2-2}" y2="${y}" style="stroke:var(--acc);stroke-width:1.6"/><line x1="${x1+2}" y1="${y-6}" x2="${x1+2}" y2="${y+6}" style="stroke:var(--acc);stroke-width:1.6"/><line x1="${x2-2}" y1="${y-6}" x2="${x2-2}" y2="${y+6}" style="stroke:var(--acc);stroke-width:1.6"/>`;
  s+=br(X,X+wA,Y-12)+t(X+wA/2,Y-20,`width = P(${A}) = ${fmt(pA,3)}`,{fs:13,c:"var(--acc)"});
  if(W-wA>60) s+=br(X+wA,X+W,Y-12)+t(X+wA+(W-wA)/2,Y-20,`P(${nA}) = ${fmt(1-pA,3)}`,{fs:13,c:"var(--acc)"});
  // left bracket: height in A
  const vb=(x,y1,y2)=>`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" style="stroke:#2b5c9e;stroke-width:1.6"/><line x1="${x-6}" y1="${y1}" x2="${x+6}" y2="${y1}" style="stroke:#2b5c9e;stroke-width:1.6"/><line x1="${x-6}" y1="${y2}" x2="${x+6}" y2="${y2}" style="stroke:#2b5c9e;stroke-width:1.6"/>`;
  if(hA>4){ s+=vb(X-12,Y+H-hA,Y+H)+t(X-18,Y+H-hA/2-12,"height =",{a:"end",fs:12.5,c:"#2b5c9e"})+t(X-18,Y+H-hA/2+4,`P(${B} | ${A})`,{a:"end",fs:12.5,c:"#2b5c9e"})+t(X-18,Y+H-hA/2+20,`= ${fmt(pBA,3)}`,{a:"end",fs:12.5,c:"#2b5c9e"}); }
  if(hN>4){ s+=vb(X+W+12,Y+H-hN,Y+H)+t(X+W+18,Y+H-hN/2-4,"height =",{a:"start",fs:12.5,c:"#2b5c9e"})+t(X+W+18,Y+H-hN/2+12,`P(${B} | ${nA})`,{a:"start",fs:12.5,c:"#2b5c9e"})+t(X+W+18,Y+H-hN/2+28,`= ${fmt(pBN,3)}`,{a:"start",fs:12.5,c:"#2b5c9e"}); }
  // overall P(B)
  if(!o.noLine) s+=`<line x1="${X}" y1="${Y+H-H*pB}" x2="${X+W}" y2="${Y+H-H*pB}" style="stroke:#111;stroke-width:1.5;stroke-dasharray:6 5"/>`;
  s+=t(X+wA/2,Y+H+20,A,{fs:15})+t(X+wA+(W-wA)/2,Y+H+20,nA,{fs:15});
  if(!o.noLine) s+=t(X+W/2,Y+H+44,`dashed line = overall P(${B}) = ${fmt(pB)}`,{fs:13,w:400});
  return s+"</svg>";
}

/* ---------- Two-way table ---------- */
// cells: [[a,b],[c,d]]; hl/den: arrays of "r,c" keys (r,c in 0..2 with 2 = total)
function tw(cells, rows, cols, hl=[], den=[]){
  const R=[cells[0][0]+cells[0][1], cells[1][0]+cells[1][1]], Cc=[cells[0][0]+cells[1][0], cells[0][1]+cells[1][1]], N=R[0]+R[1];
  const g=(r,c)=> r<2&&c<2?cells[r][c]: r<2?R[r]: c<2?Cc[c]: N;
  const H=new Set(hl), D=new Set(den);
  let s=`<table class="t"><tr><th></th>${cols.map(c=>`<th>${esc(c)}</th>`).join("")}<th>Total</th></tr>`;
  for(let r=0;r<3;r++){
    s+=`<tr><th>${r<2?esc(rows[r]):"Total"}</th>`;
    for(let c=0;c<3;c++){ const k=r+","+c; s+=`<td class="${H.has(k)?"hl ":""}${D.has(k)?"den":""}">${g(r,c)}</td>`; }
    s+="</tr>";
  }
  return s+"</table>";
}
const rowKeys = r => [r+",0",r+",1",r+",2"], colKeys = c => ["0,"+c,"1,"+c,"2,"+c];

/* ---------- static figures ---------- */
document.querySelectorAll("[data-venn]").forEach(el=>{ el.innerHTML = venn(JSON.parse(el.dataset.venn)); });
document.querySelectorAll("[data-tree]").forEach(el=>{ el.innerHTML = tree(JSON.parse(el.dataset.tree)); });
document.querySelectorAll("[data-area]").forEach(el=>{ const d=JSON.parse(el.dataset.area); el.innerHTML = area(d.pA,d.pBA,d.pBN,d); });

/* at-least-one picture: 16 sequences of 4 flights */
(function(){
  const el=$("#alFig"); if(!el) return;
  let s=`<svg viewBox="0 0 330 250" role="img" aria-label="All 16 outcomes of 4 flights">`;
  for(let i=0;i<16;i++){
    const col=i%4, row=Math.floor(i/4), x=10+col*80, y=10+row*52, none=i===0;
    for(let j=0;j<4;j++){ const late=(i>>j)&1; s+=`<rect x="${x+j*16}" y="${y}" width="13" height="20" rx="3" style="fill:${late?"var(--ca)":"var(--cn)"}"/>`; }
    if(none) s+=`<rect x="${x-4}" y="${y-4}" width="70" height="28" rx="6" fill="none" style="stroke:var(--acc);stroke-width:3"/>`;
    s+=`<text x="${x+30}" y="${y+38}" text-anchor="middle" font-size="11" font-weight="700">${none?"none late":"≥ 1 late"}</text>`;
  }
  s+=`<rect x="10" y="226" width="13" height="14" style="fill:var(--ca)"/><text x="28" y="238" font-size="12">late</text><rect x="70" y="226" width="13" height="14" style="fill:var(--cn)"/><text x="88" y="238" font-size="12">on time</text>`;
  el.innerHTML=s+"</svg>";
})();

/* ---------- Venn calculator ---------- */
function vennCalc(){
  const a=+$("#vA").value, b=+$("#vB").value, ab=+$("#vAB").value, out=$("#vOut");
  const bad = [a,b,ab].some(x=>!(x>=0&&x<=1)) || ab>Math.min(a,b)+1e-9 || a+b-ab>1+1e-9;
  if(bad){ out.innerHTML=`<b style="color:var(--bad)">Those numbers are impossible.</b> Each must be between 0 and 1, P(A and B) can't be bigger than P(A) or P(B), and P(A) + P(B) − P(A and B) can't be more than 1.`; $("#vFig").innerHTML=venn({}); return; }
  const or=a+b-ab, ao=a-ab, bo=b-ab, n=1-or, ind=Math.abs(ab-a*b)<1e-9, me=ab<1e-9;
  $("#vFig").innerHTML=venn({shade:["a","ab","b","n"],lab:{a:fmt(ao),ab:fmt(ab),b:fmt(bo),n:"neither "+fmt(n)}});
  out.innerHTML=`P(A or B) = ${fmt(a)} + ${fmt(b)} − ${fmt(ab)} = <b>${fmt(or)}</b><br>P(A only) = ${fmt(a)} − ${fmt(ab)} = <b>${fmt(ao)}</b><br>P(B only) = <b>${fmt(bo)}</b><br>P(exactly one) = <b>${fmt(ao+bo)}</b><br>P(neither) = 1 − ${fmt(or)} = <b>${fmt(n)}</b><br>P(A | B) = ${fmt(ab)}/${fmt(b)} = <b>${b?fmt(ab/b):"—"}</b><br>P(B | A) = ${fmt(ab)}/${fmt(a)} = <b>${a?fmt(ab/a):"—"}</b><br>
  Mutually exclusive? <span class="verdict ${me?"y":"n"}">${me?"Yes":"No"}</span>: P(A and B) = ${fmt(ab)}${me?"":" ≠ 0"}.<br>
  Independent? <span class="verdict ${ind?"y":"n"}">${ind?"Yes":"No"}</span>: P(A)·P(B) = ${fmt(a*b)} ${ind?"=":"≠"} P(A and B) = ${fmt(ab)}.`;
}
["#vA","#vB","#vAB"].forEach(s=>$(s)&&$(s).addEventListener("input",vennCalc)); if($("#vA")) vennCalc();

/* ---------- Two-way table explorer ---------- */
(function(){
  const cells=[[60,50],[30,60]], rows=["Junior","Senior"], cols=["Plays a sport","No sport"];
  const Q=[
    ["P(senior)", ["1,2"], ["2,2"], "Marginal: senior total ÷ grand total = 90/200 = <b>0.45</b>."],
    ["P(plays a sport)", ["2,0"], ["2,2"], "Marginal: sport total ÷ grand total = 90/200 = <b>0.45</b>."],
    ["P(senior and sport)", ["1,0"], ["2,2"], "Joint: the one cell that is both, ÷ everyone = 30/200 = <b>0.15</b>."],
    ["P(senior or sport)", ["1,0","1,1","0,0"], ["2,2"], "Every cell in the senior row or the sport column: 30 + 60 + 60 = 150, so 150/200 = <b>0.75</b>. Or 90/200 + 90/200 − 30/200."],
    ["P(sport | senior)", ["1,0"], rowKeys(1), "Given senior: look only in the senior row (90). 30/90 ≈ <b>0.333</b>."],
    ["P(senior | sport)", ["1,0"], colKeys(0), "Given sport: look only in the sport column (90). 30/90 ≈ <b>0.333</b>. Same number here only because both totals are 90."],
    ["P(junior | no sport)", ["0,1"], colKeys(1), "Given no sport: look only in the no-sport column (110). 50/110 ≈ <b>0.455</b>."],
    ["P(neither senior nor sport)", ["0,1"], ["2,2"], "Juniors with no sport: 50/200 = <b>0.25</b>. Same as 1 − P(senior or sport)."],
    ["P(not senior)", ["0,2"], ["2,2"], "Complement: 110/200 = <b>0.55</b> = 1 − 0.45."],
    ["Independent?", ["1,0"], rowKeys(1), "Compare P(sport | senior) = 30/90 ≈ 0.333 with P(sport) = 90/200 = 0.45. Not equal, so <b>not independent</b>: seniors play sports less often than students overall."]
  ];
  const btn=$("#twButtons"); if(!btn) return;
  btn.innerHTML=Q.map((q,i)=>`<button class="q${i===4?" on":""}" data-i="${i}">${q[0]}</button>`).join("");
  const show=i=>{ const q=Q[i]; $("#twTable").innerHTML=tw(cells,rows,cols,q[1],q[2]); $("#twOut").innerHTML=`<b>${q[0]}</b><br>${q[3]}`; btn.querySelectorAll("button").forEach(b=>b.classList.toggle("on",+b.dataset.i===i)); };
  btn.querySelectorAll("button").forEach(b=>b.onclick=()=>show(+b.dataset.i)); show(4);
})();

/* ---------- Area model explorer ---------- */
function areaCalc(){
  const pA=+$("#aA").value, pBA=+$("#aBA").value, pBN=+$("#aBN").value, pB=pA*pBA+(1-pA)*pBN, ind=Math.abs(pBA-pBN)<1e-9;
  ["aA","aBA","aBN"].forEach(k=>{ const v=document.getElementById(k+"v"); if(v) v.textContent=fmt(+$("#"+k).value,2); });
  $("#aFig").innerHTML=area(pA,pBA,pBN);
  const N=400, c=[[pA*pBA,pA*(1-pBA)],[(1-pA)*pBN,(1-pA)*(1-pBN)]].map(r=>r.map(v=>Math.round(v*N)));
  const eq=(a,b)=>Math.abs(a-b)<1e-9;
  $("#aOut").innerHTML=`<div class="verdict ${ind?"y":"n"}" style="font-size:1.2em;margin-bottom:6px">${ind?"✓ Independent":"✗ Not independent"}</div>
  <b>Step 1. Compare the shading heights.</b>
  <table class="t" style="margin:4px 0 8px"><tr><th>P(B | A)</th><th></th><th>P(B | not A)</th></tr><tr><td><b>${fmt(pBA,3)}</b></td><td>${ind?"=":"≠"}</td><td><b>${fmt(pBN,3)}</b></td></tr></table>
  ${ind?"Same height in both columns: knowing A happened does not change the chance of B. Both equal the overall P(B) = "+fmt(pB)+".":"Different heights: knowing A happened <b>changes</b> the chance of B (from "+fmt(pB)+" overall to "+fmt(pBA,3)+")."}
  <br><br><b>Step 2. Find the “A and B” area (purple).</b><br>
  Correct, always: P(A) × P(B | A) = ${fmt(pA,3)} × ${fmt(pBA,3)} = <b>${fmt(pA*pBA)}</b><br>
  Product rule: P(A) × P(B) = ${fmt(pA,3)} × ${fmt(pB)} = <b>${fmt(pA*pB)}</b> ${eq(pA*pBA,pA*pB)?'<span class="verdict y">✓ same</span>':'<span class="verdict n">✗ wrong here</span>'}
  <br><br><b>Step 3. The same thing with ${N} people.</b>
  <table class="t" style="margin:4px 0"><tr><th></th><th>B</th><th>not B</th><th>Total</th></tr><tr><th>A</th><td class="hl">${c[0][0]}</td><td>${c[0][1]}</td><td>${c[0][0]+c[0][1]}</td></tr><tr><th>not A</th><td>${c[1][0]}</td><td>${c[1][1]}</td><td>${c[1][0]+c[1][1]}</td></tr><tr><th>Total</th><td>${c[0][0]+c[1][0]}</td><td>${c[0][1]+c[1][1]}</td><td>${N}</td></tr></table>
  Among A: ${c[0][0]} of ${c[0][0]+c[0][1]} are B (${pct(pBA)}). Among not A: ${c[1][0]} of ${c[1][0]+c[1][1]} are B (${pct(pBN)}).<br>
  <i>${ind?"Move one height slider to see the events become dependent.":"Move the two height sliders to the same value to make the events independent."}</i>`;
}
["#aA","#aBA","#aBN"].forEach(s=>$(s)&&$(s).addEventListener("input",areaCalc)); if($("#aA")) areaCalc();

/* ---------- Tree explorer ---------- */
function treeCalc(){
  const p=+$("#tP").value, s=+$("#tS").value, f=+$("#tF").value, a=p*s, b=p*(1-s), c=(1-p)*f, d=(1-p)*(1-f), pos=a+c;
  $("#tFig").innerHTML=tree({a:"Has it",ac:"Doesn't",b:"+",bc:"−",p:fmt(p),pc:fmt(1-p),pba:fmt(s),pbn:fmt(1-s),pbac:fmt(f),pbnc:fmt(1-f),ends:[fmt(a),fmt(b),fmt(c),fmt(d)],t1:"Condition",t2:"Test"});
  const N=10000;
  $("#tOut").innerHTML=`P(+) = ${fmt(a)} + ${fmt(c)} = <b>${fmt(pos)}</b><br>P(has it | +) = ${fmt(a)} / ${fmt(pos)} = <b>${fmt(a/pos,3)}</b><br>P(doesn't | −) = ${fmt(d)} / ${fmt(b+d)} = <b>${fmt(d/(b+d),3)}</b><br>
  <table class="t" style="margin-top:6px"><tr><th>Out of ${N}</th><th>+</th><th>−</th><th>Total</th></tr><tr><th>Has it</th><td class="hl">${Math.round(a*N)}</td><td>${Math.round(b*N)}</td><td>${Math.round(p*N)}</td></tr><tr><th>Doesn't</th><td>${Math.round(c*N)}</td><td>${Math.round(d*N)}</td><td>${Math.round((1-p)*N)}</td></tr><tr><th>Total</th><td class="den">${Math.round(pos*N)}</td><td>${Math.round((b+d)*N)}</td><td>${N}</td></tr></table>
  <i>${a/pos<0.5?"Most positives are false positives, because so many more people don't have the condition.":"Now most positives are true positives."}</i>`;
}
["#tP","#tS","#tF"].forEach(s=>$(s)&&$(s).addEventListener("input",treeCalc)); if($("#tP")) treeCalc();

/* =================== PRACTICE GENERATORS =================== */
const YN = ["yes","no"];
const G = {};

G.twoway = {name:"Two-way tables", rules:true, make(){
  const ctx = pick([
    {rows:["Junior","Senior"], cols:["Plays a sport","No sport"], who:"juniors and seniors at a high school"},
    {rows:["Junior","Senior"], cols:["iPhone","Android"], who:"students, by grade and phone type"},
    {rows:["Car","Bus"], cols:["Late","On time"], who:"commuters, by how they travel and whether they were late today"},
    {rows:["No dog","Dog owner"], cols:["Walks daily","Doesn't walk daily"], who:"adults, by dog ownership and daily walking"},
    {rows:["Morning","Evening"], cols:["Coffee","Tea"], who:"café customers, by visit time and drink"},
    {rows:["Placebo","New drug"], cols:["Improved","Did not improve"], who:"patients in an experiment"},
    {rows:["Grade 9","Grade 10"], cols:["Has a job","No job"], who:"students, by grade and part-time job"}
  ]);
  let c;
  if(Math.random()<0.3){ const r0=20*rnd(2,6), r1=20*rnd(2,6), p=pick([.25,.4,.5,.6,.75]); c=[[r0*p,r0-r0*p],[r1*p,r1-r1*p]]; }
  else { c=[[rnd(12,80),rnd(12,80)],[rnd(12,80),rnd(12,80)]]; }
  const N=c[0][0]+c[0][1]+c[1][0]+c[1][1], R1=c[1][0]+c[1][1], C0=c[0][0]+c[1][0], x=c[1][0];
  if(x*N===R1*C0 && Math.random()<0.5){ c[1][1]+=rnd(3,9); return G.twoway.make(); }
  const A=ctx.rows[1], B=ctx.cols[0], T=(h,d)=>`<div class="tw">${tw(c,ctx.rows,ctx.cols,h,d)}</div>`;
  const ind = x*N===R1*C0;
  return {tag:"Two-way table", title:`A survey of ${N} ${ctx.who}.`, stem:T([],[])+`<p>One person is chosen at random. Find each probability.</p>`,
    parts:[
      {q:`P(${A})`, a:R1/N, sol:`Marginal: ${A} total ÷ grand total = ${fr(R1,N)} ≈ <b>${fmt(R1/N)}</b>`+T(["1,2"],["2,2"])},
      {q:`P(${A} and ${B})`, a:x/N, sol:`Joint: the one cell that is both, ÷ everyone = ${fr(x,N)} ≈ <b>${fmt(x/N)}</b>`+T(["1,0"],["2,2"])},
      {q:`P(${A} or ${B})`, a:(R1+C0-x)/N, sol:`Addition rule: ${fr(R1,N)} + ${fr(C0,N)} − ${fr(x,N)} = ${fr(R1+C0-x,N)} ≈ <b>${fmt((R1+C0-x)/N)}</b>. (Or add the three cells: ${c[1][0]} + ${c[1][1]} + ${c[0][0]}.)`+T(["1,0","1,1","0,0"],["2,2"])},
      {q:`P(${B} | ${A})`, a:x/R1, sol:`Given ${A}: only the ${A} row counts (${R1}). ${fr(x,R1)} ≈ <b>${fmt(x/R1)}</b>`+T(["1,0"],rowKeys(1))},
      {q:`P(${A} | ${B})`, a:x/C0, sol:`Given ${B}: only the ${B} column counts (${C0}). ${fr(x,C0)} ≈ <b>${fmt(x/C0)}</b>. Different from the last part: the given decides the denominator.`+T(["1,0"],colKeys(0))},
      {q:`Are “${A}” and “${B}” independent?`, a:ind?"yes":"no", choices:YN, sol:`P(${B}) = ${fr(C0,N)} ≈ ${fmt(C0/N)} and P(${B} | ${A}) = ${fr(x,R1)} ≈ ${fmt(x/R1)}. ${ind?"These are equal, so knowing the person is "+A+" does not change the probability: <b>independent</b>.":"These are not equal, so knowing the person is "+A+" changes the probability: <b>not independent</b>."}`}
    ]};
}};

G.venn = {name:"Venn diagrams & the addition rule", rules:true, make(){
  const ctx = pick([["owns a dog","owns a cat","households"],["takes AP Stats","takes AP Bio","seniors"],["likes pizza","likes tacos","students"],["reads news online","watches TV news","adults"],["plays an instrument","plays a sport","students"],["has Netflix","has Disney+","homes"]]);
  let ab,ao,bo,n; do{ ab=pick([.05,.1,.15,.2,.25]); ao=pick([.1,.15,.2,.25,.3,.35,.4]); bo=pick([.1,.15,.2,.25,.3,.35]); n=r4(1-ab-ao-bo);}while(n<0.05);
  const pA=r4(ao+ab), pB=r4(bo+ab), or=r4(ao+ab+bo), A=ctx[0], B=ctx[1];
  const full=venn({shade:["a","ab","b","n"],names:["A","B"],lab:{a:fmt(ao),ab:fmt(ab),b:fmt(bo),n:"neither "+fmt(n)}});
  return {tag:"Venn diagram", title:`Among ${ctx[2]}: A = ${A}, B = ${B}.`, stem:`<p>P(A) = ${fmt(pA)}, P(B) = ${fmt(pB)} and P(A or B) = ${fmt(or)}.</p><div class="fig" style="max-width:340px">${venn({names:["A","B"],lab:{a:"?",ab:"?",b:"?",n:"?"}})}</div>`,
    parts:[
      {q:"P(A and B)", a:ab, sol:`Rearrange the addition rule: P(A and B) = P(A) + P(B) − P(A or B) = ${fmt(pA)} + ${fmt(pB)} − ${fmt(or)} = <b>${fmt(ab)}</b>`},
      {q:"P(A only) = P(A and not B)", a:ao, sol:`A only = P(A) − P(A and B) = ${fmt(pA)} − ${fmt(ab)} = <b>${fmt(ao)}</b>`},
      {q:"P(exactly one of A, B)", a:r4(ao+bo), sol:`A only + B only = ${fmt(ao)} + ${fmt(bo)} = <b>${fmt(ao+bo)}</b>`},
      {q:"P(neither)", a:n, sol:`Neither = 1 − P(A or B) = 1 − ${fmt(or)} = <b>${fmt(n)}</b><div class="fig" style="max-width:340px">${full}</div>`},
      {q:"P(B | A)", a:ab/pA, sol:`P(B | A) = P(A and B)/P(A) = ${fmt(ab)}/${fmt(pA)} ≈ <b>${fmt(ab/pA)}</b>`},
      {q:"Are A and B mutually exclusive?", a:"no", choices:YN, sol:`No: P(A and B) = ${fmt(ab)} ≠ 0, so some ${ctx[2]} are in both.`}
    ]};
}};

G.condind = {name:"Conditional, independent or mutually exclusive?", rules:true, make(){
  const type=pick(["indep","me","dep","dep"]); let pA=pick([.2,.3,.4,.5,.6]), pB=pick([.2,.3,.4,.5]), pAB;
  if(type==="me"){ while(pA+pB>1) pB=pick([.2,.3]); pAB=0; }
  else if(type==="indep") pAB=r4(pA*pB);
  else { const opts=[.05,.1,.15,.2,.25].filter(v=>v<=Math.min(pA,pB)&&Math.abs(v-pA*pB)>1e-9&&pA+pB-v<=1); if(!opts.length) return G.condind.make(); pAB=pick(opts); }
  const or=r4(pA+pB-pAB), ind=Math.abs(pAB-pA*pB)<1e-9, me=pAB===0;
  return {tag:"Rules", title:"Events A and B.", stem:`<p>P(A) = ${fmt(pA)}, P(B) = ${fmt(pB)} and P(A and B) = ${fmt(pAB)}.</p>`,
    parts:[
      {q:"P(A or B)", a:or, sol:`${fmt(pA)} + ${fmt(pB)} − ${fmt(pAB)} = <b>${fmt(or)}</b>`},
      {q:"P(A | B)", a:pAB/pB, sol:`P(A and B)/P(B) = ${fmt(pAB)}/${fmt(pB)} = <b>${fmt(pAB/pB)}</b>`},
      {q:"P(neither A nor B)", a:r4(1-or), sol:`1 − P(A or B) = 1 − ${fmt(or)} = <b>${fmt(1-or)}</b>`},
      {q:"Are A and B independent?", a:ind?"yes":"no", choices:YN, sol:`P(A)·P(B) = ${fmt(pA)} × ${fmt(pB)} = ${fmt(pA*pB)}, and P(A and B) = ${fmt(pAB)}. ${ind?"Equal, so <b>independent</b>.":"Not equal, so <b>not independent</b>."} (Also P(A | B) = ${fmt(pAB/pB)} ${ind?"=":"≠"} P(A) = ${fmt(pA)}.)`},
      {q:"Are A and B mutually exclusive?", a:me?"yes":"no", choices:YN, sol:me?"P(A and B) = 0, so they can't happen together: <b>mutually exclusive</b> (and therefore dependent).":`P(A and B) = ${fmt(pAB)} ≠ 0, so <b>not mutually exclusive</b>.`}
    ]};
}};

G.tree = {name:"Tree diagrams & reverse conditional", rules:true, make(){
  const ctx=pick([
    {a:"Has it",ac:"Doesn't",b:"+",bc:"−",A:"has the condition",B:"tests positive",p:[.01,.15,.01],s:[.8,.99,.01],f:[.02,.15,.01],t:"A medical screening test.",t1:"Condition",t2:"Test"},
    {a:"Machine 1",ac:"Machine 2",b:"Defective",bc:"OK",A:"was made by Machine 1",B:"is defective",p:[.3,.7,.05],s:[.02,.1,.01],f:[.01,.08,.01],t:"A factory makes parts on two machines.",t1:"Machine",t2:"Quality"},
    {a:"Rain",ac:"No rain",b:"Late",bc:"On time",A:"it rains",B:"the bus is late",p:[.15,.5,.05],s:[.3,.7,.05],f:[.05,.25,.05],t:"Weather and the school bus.",t1:"Weather",t2:"Bus"},
    {a:"Studied",ac:"Didn't",b:"Pass",bc:"Fail",A:"the student studied",B:"the student passes",p:[.4,.8,.05],s:[.75,.95,.05],f:[.3,.6,.05],t:"Studying and passing a quiz.",t1:"Studied?",t2:"Quiz"}]);
  const R=a=>r4(a[0]+a[2]*rnd(0,Math.round((a[1]-a[0])/a[2])));
  const p=R(ctx.p), s=R(ctx.s), f=R(ctx.f), a=p*s, c=(1-p)*f, pb=a+c;
  const blank=tree({...ctx,p:fmt(p),pc:"?",pba:fmt(s),pbn:"?",pbac:fmt(f),pbnc:"?"});
  const full=tree({...ctx,p:fmt(p),pc:fmt(1-p),pba:fmt(s),pbn:fmt(1-s),pbac:fmt(f),pbnc:fmt(1-f),ends:[fmt(a),fmt(p*(1-s)),fmt(c),fmt((1-p)*(1-f))]});
  return {tag:"Tree diagram", title:ctx.t, stem:`<p>P(${ctx.A}) = ${fmt(p)}. If ${ctx.A}, P(${ctx.B}) = ${fmt(s)}. If not, P(${ctx.B}) = ${fmt(f)}.</p><div class="fig" style="max-width:520px">${blank}</div>`,
    parts:[
      {q:`P(${ctx.A} and ${ctx.B})`, a:a, sol:`Multiply along the branch: ${fmt(p)} × ${fmt(s)} = <b>${fmt(a)}</b><div class="fig" style="max-width:520px">${full}</div>`},
      {q:`P(${ctx.B})`, a:pb, sol:`Add both branches that end in “${ctx.b}”: ${fmt(p)}(${fmt(s)}) + ${fmt(1-p)}(${fmt(f)}) = ${fmt(a)} + ${fmt(c)} = <b>${fmt(pb)}</b>`},
      {q:`P(${ctx.A} | ${ctx.B})`, a:a/pb, sol:`Reverse conditional: ${fr(fmt(a),fmt(pb))} ≈ <b>${fmt(a/pb)}</b>. Of everyone who ends in “${ctx.b}”, this fraction came from the “${ctx.a}” branch.`},
      {q:`P(not ${ctx.B})`, a:1-pb, sol:`Complement: 1 − ${fmt(pb)} = <b>${fmt(1-pb)}</b>`}
    ]};
}};

G.atleast = {name:"At least one", rules:true, make(){
  const ctx=pick([["a flight is late",[.05,.25]],["a free throw is missed",[.1,.35]],["a light bulb is defective",[.02,.1]],["a text message fails to send",[.01,.08]],["a student forgets homework",[.1,.3]],["a seed doesn't sprout",[.1,.3]]]);
  const p=r4(ctx[1][0]+0.01*rnd(0,Math.round((ctx[1][1]-ctx[1][0])*100))), n=rnd(3,8), none=Math.pow(1-p,n);
  return {tag:"At least one", title:`Each time, P(${ctx[0]}) = ${fmt(p)}, independently. Look at ${n} independent tries.`, stem:"",
    parts:[
      {q:"P(it never happens in all "+n+")", a:none, sol:`Multiply (independent): (1 − ${fmt(p)})<sup>${n}</sup> = ${fmt(1-p)}<sup>${n}</sup> = <b>${fmt(none)}</b>`},
      {q:"P(it happens at least once)", a:1-none, sol:`1 − P(none) = 1 − ${fmt(none)} = <b>${fmt(1-none)}</b>. (Adding ${n} × ${fmt(p)} = ${fmt(n*p)} is wrong: it double-counts.)`},
      {q:"P(it happens every time)", a:Math.pow(p,n), sol:`${fmt(p)}<sup>${n}</sup> = <b>${fmt(Math.pow(p,n),6)}</b>`},
      {q:"P(it happens exactly once)", a:n*p*Math.pow(1-p,n-1), sol:`${n} possible positions × ${fmt(p)} × ${fmt(1-p)}<sup>${n-1}</sup> = <b>${fmt(n*p*Math.pow(1-p,n-1))}</b> (binomial with k = 1)`}
    ]};
}};

G.norep = {name:"With and without replacement", rules:true, make(){
  const ctx=pick([["red","blue","marbles in a bag"],["girls","boys","students; two are chosen for a committee"],["green","yellow","candies in a jar"],["fiction","nonfiction","books on a shelf; you pick two to borrow"]]);
  const r=rnd(3,8), b=rnd(2,7), N=r+b, rr=r*(r-1)/(N*(N-1)), mix=2*r*b/(N*(N-1));
  return {tag:"No replacement", title:`There are ${r} ${ctx[0]} and ${b} ${ctx[1]} ${ctx[2]}.`, stem:`<p>Two are chosen at random <b>without replacement</b>, unless the part says otherwise.</p>`,
    parts:[
      {q:`P(both ${ctx[0]})`, a:rr, sol:`${fr(r,N)} × ${fr(r-1,N-1)} = ${fr(r*(r-1),N*(N-1))} ≈ <b>${fmt(rr)}</b>. The second fraction changes because one ${ctx[0]} is gone.`},
      {q:`P(one ${ctx[0]} and one ${ctx[1]})`, a:mix, sol:`Two orders: ${fr(r,N)}·${fr(b,N-1)} + ${fr(b,N)}·${fr(r,N-1)} = ${fr(2*r*b,N*(N-1))} ≈ <b>${fmt(mix)}</b>`},
      {q:`P(at least one ${ctx[1]})`, a:1-rr, sol:`1 − P(both ${ctx[0]}) = 1 − ${fmt(rr)} = <b>${fmt(1-rr)}</b>`},
      {q:`WITH replacement: P(both ${ctx[0]})`, a:(r/N)*(r/N), sol:`Independent draws: (${r}/${N})<sup>2</sup> = <b>${fmt((r/N)*(r/N))}</b>`}
    ]};
}};

G.ev = {name:"Random variables: expected value & SD", rules:false, make(){
  const ctx=pick(["pets in a household","cars owned by a family","TVs in a home","siblings of a student","books a student reads in a month"]);
  let w; do{ w=[0,0,0,0].map(()=>rnd(5,35)); }while(w.reduce((s,x)=>s+x,0)>95);
  const miss=rnd(0,4), probs=[]; let j=0; for(let i=0;i<5;i++) probs.push(i===miss?null:w[j++]/100);
  const pm=r4(1-probs.reduce((s,x)=>s+(x||0),0)); probs[miss]=pm;
  const mu=probs.reduce((s,p,i)=>s+i*p,0), v=probs.reduce((s,p,i)=>s+(i-mu)**2*p,0);
  const row=probs.map((p,i)=>`<td>${i===miss?"?":fmt(p)}</td>`).join("");
  return {tag:"Random variable", title:`X = number of ${ctx}.`, stem:`<div class="tw"><table class="t"><tr><th>x</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><th>P(X = x)</th>${row}</tr></table></div>`,
    parts:[
      {q:`P(X = ${miss})`, a:pm, sol:`Probabilities add to 1: 1 − (sum of the others) = <b>${fmt(pm)}</b>`},
      {q:"P(X ≥ 2)", a:probs[2]+probs[3]+probs[4], sol:`${fmt(probs[2])} + ${fmt(probs[3])} + ${fmt(probs[4])} = <b>${fmt(probs[2]+probs[3]+probs[4])}</b>`},
      {q:"E(X) = μ", a:mu, sol:`Σ x·p = ${probs.map((p,i)=>`${i}(${fmt(p)})`).join(" + ")} = <b>${fmt(mu)}</b>. In the long run, the average is about ${fmt(mu,2)} ${ctx.split(" ")[0]}.`},
      {q:"σ (standard deviation)", a:Math.sqrt(v), sol:`σ² = Σ (x − ${fmt(mu)})²·p = ${fmt(v)}, so σ = √${fmt(v)} ≈ <b>${fmt(Math.sqrt(v))}</b>`}
    ]};
}};

G.combine = {name:"Transforming & combining random variables", rules:false, make(){
  const ctx=pick([{X:"shower time (min)",Y:"time to get dressed (min)",mx:[8,15],sx:[2,4],my:[5,10],sy:[1,3]},{X:"score on Part 1",Y:"score on Part 2",mx:[30,45],sx:[4,8],my:[25,40],sy:[3,7]},{X:"weight of an apple (g)",Y:"weight of an orange (g)",mx:[140,170],sx:[8,15],my:[120,160],sy:[6,14]}]);
  const mx=rnd(...ctx.mx), sx=rnd(...ctx.sx), my=rnd(...ctx.my), sy=rnd(...ctx.sy), a=pick([5,10,20,32]), b=pick([2,3,1.5,1.8]);
  return {tag:"Combining", title:`X = ${ctx.X}: mean ${mx}, SD ${sx}. Y = ${ctx.Y}: mean ${my}, SD ${sy}. X and Y are independent.`, stem:"",
    parts:[
      {q:`Mean of W = ${a} + ${b}X`, a:a+b*mx, sol:`${a} + ${b}(${mx}) = <b>${fmt(a+b*mx)}</b>`},
      {q:`SD of W = ${a} + ${b}X`, a:b*sx, sol:`|${b}| × ${sx} = <b>${fmt(b*sx)}</b>. Adding ${a} does not change spread.`},
      {q:"Mean of X + Y", a:mx+my, sol:`${mx} + ${my} = <b>${mx+my}</b>`},
      {q:"SD of X + Y", a:Math.sqrt(sx*sx+sy*sy), sol:`√(${sx}² + ${sy}²) = √${sx*sx+sy*sy} ≈ <b>${fmt(Math.sqrt(sx*sx+sy*sy))}</b>. Add variances, not SDs.`},
      {q:"Mean of X − Y", a:mx-my, sol:`${mx} − ${my} = <b>${mx-my}</b>`},
      {q:"SD of X − Y", a:Math.sqrt(sx*sx+sy*sy), sol:`Still √(${sx}² + ${sy}²) ≈ <b>${fmt(Math.sqrt(sx*sx+sy*sy))}</b>. Variances add even for a difference.`}
    ]};
}};

G.binom = {name:"Binomial distribution", rules:false, make(){
  const ctx=pick([["free throws made","makes a free throw",[.6,.9]],["defective chargers","a charger is defective",[.02,.1]],["correct guesses on a 5-choice test","a guess is correct",[.2,.2]],["people who prefer the new logo","a person prefers it",[.3,.7]],["seeds that sprout","a seed sprouts",[.6,.9]]]);
  const p=r4(ctx[2][0]+0.05*rnd(0,Math.round((ctx[2][1]-ctx[2][0])/0.05))), n=rnd(6,20), k=Math.max(1,Math.min(n-1,Math.round(n*p)+rnd(-2,1)));
  return {tag:"Binomial", title:`X = number of ${ctx[1].includes("guess")?"correct guesses":ctx[0]} out of n = ${n}, where P(${ctx[1]}) = ${fmt(p)} each time, independently.`, stem:"",
    parts:[
      {q:`P(X = ${k})`, a:bpdf(n,p,k), sol:`${n}C${k} (${fmt(p)})<sup>${k}</sup>(${fmt(1-p)})<sup>${n-k}</sup> = ${C(n,k)} × … ≈ <b>${fmt(bpdf(n,p,k))}</b> · binompdf(${n}, ${fmt(p)}, ${k})`},
      {q:`P(X ≤ ${k})`, a:bcdf(n,p,k), sol:`binomcdf(${n}, ${fmt(p)}, ${k}) ≈ <b>${fmt(bcdf(n,p,k))}</b>`},
      {q:`P(X ≥ ${k})`, a:1-bcdf(n,p,k-1), sol:`1 − P(X ≤ ${k-1}) = 1 − binomcdf(${n}, ${fmt(p)}, ${k-1}) ≈ <b>${fmt(1-bcdf(n,p,k-1))}</b>. Use k − 1!`},
      {q:"Mean μ", a:n*p, sol:`np = ${n}(${fmt(p)}) = <b>${fmt(n*p)}</b>`},
      {q:"SD σ", a:Math.sqrt(n*p*(1-p)), sol:`√(np(1 − p)) = √(${n} · ${fmt(p)} · ${fmt(1-p)}) ≈ <b>${fmt(Math.sqrt(n*p*(1-p)))}</b>`}
    ]};
}};

G.geom = {name:"Geometric distribution", rules:false, make(){
  const ctx=pick([["rolling a six","roll"],["a customer buys something","customer"],["getting a rare card in a pack","pack"],["a call is answered","call"],["hitting a bullseye","throw"]]);
  const p=pick([.1,.15,1/6,.2,.25,.3,.35,.4]), k=rnd(2,6);
  return {tag:"Geometric", title:`P(${ctx[0]}) = ${fmt(p)} on each ${ctx[1]}, independently. X = the ${ctx[1]} on which the first success happens.`, stem:"",
    parts:[
      {q:`P(X = ${k})  (first success on ${ctx[1]} ${k})`, a:Math.pow(1-p,k-1)*p, sol:`${k-1} failures then a success: (${fmt(1-p)})<sup>${k-1}</sup>(${fmt(p)}) ≈ <b>${fmt(Math.pow(1-p,k-1)*p)}</b>`},
      {q:`P(X ≤ ${k})`, a:1-Math.pow(1-p,k), sol:`1 − (${fmt(1-p)})<sup>${k}</sup> ≈ <b>${fmt(1-Math.pow(1-p,k))}</b> (at least one success in the first ${k})`},
      {q:`P(X > ${k})`, a:Math.pow(1-p,k), sol:`All of the first ${k} fail: (${fmt(1-p)})<sup>${k}</sup> ≈ <b>${fmt(Math.pow(1-p,k))}</b>`},
      {q:"Expected number of tries μ", a:1/p, sol:`1/p = 1/${fmt(p)} ≈ <b>${fmt(1/p)}</b>`}
    ]};
}};

/* ---------- rendering & grading ---------- */
function parseAns(s){
  s=String(s).trim().replace(/\s+/g,"").replace(",","."); if(!s) return null;
  if(/%$/.test(s)){ const v=parseFloat(s); return isNaN(v)?null:v/100; }
  if(s.includes("/")){ const [a,b]=s.split("/").map(Number); return (isNaN(a)||isNaN(b)||!b)?null:a/b; }
  const v=Number(s); return isNaN(v)?null:v;
}
function gradePart(pt, raw){
  if(pt.choices) return raw===""?{st:"empty"}:{st: raw===pt.a?"ok":"no"};
  const x=parseAns(raw); if(x===null) return {st:"empty"};
  const d=Math.abs(x-pt.a);
  if(d<=Math.max(0.0011,0.006*Math.abs(pt.a))) return {st:"ok"};
  if(d<=Math.max(0.006,0.02*Math.abs(pt.a))) return {st:"close"};
  return {st:"no"};
}
function probHTML(pr, idx, test){
  const L="abcdefgh";
  return `<div class="gen" data-g="${idx}"><h4><span class="tag">${esc(pr.tag)}</span>${test?`Problem ${idx+1}. `:""}${pr.title}</h4>${pr.stem}
  ${pr.parts.map((pt,i)=>`<div class="part" data-p="${i}"><div class="pq"><b>(${L[i]})</b> ${pt.q}</div><div class="pin">${pt.choices?`<select class="ans-in" aria-label="Answer ${L[i]}"><option value="">choose…</option>${pt.choices.map(c=>`<option>${c}</option>`).join("")}</select>`:`<input class="ans-in" inputmode="decimal" aria-label="Answer ${L[i]}" placeholder="answer">`}<span class="mark" aria-live="polite"></span></div><div class="sol" hidden>${pt.sol}</div></div>`).join("")}
  ${test?"":`<div class="bar"><button class="b" data-act="check">Check</button><button class="b ghost" data-act="sol">Show solution</button><button class="b ghost" data-act="new">Another one like this</button><span class="how"></span></div>`}</div>`;
}
function checkBox(box, pr, reveal){
  let ok=0;
  box.querySelectorAll(".part").forEach(el=>{
    const pt=pr.parts[+el.dataset.p], inp=el.querySelector(".ans-in"), m=el.querySelector(".mark"), g=gradePart(pt, inp.value);
    m.className="mark "+(g.st==="ok"?"y":g.st==="empty"?"":"n");
    m.textContent = g.st==="ok"?"✓":g.st==="close"?"≈ round to 3+ decimals":g.st==="no"?"✗":"";
    if(g.st==="ok") ok++;
    if(reveal) el.querySelector(".sol").hidden=false;
  });
  return ok;
}

const SCORE={ok:0,tot:0}; try{ Object.assign(SCORE, JSON.parse(localStorage.getItem("zplab")||"{}")); }catch(e){}
const saveScore=()=>{ try{localStorage.setItem("zplab",JSON.stringify(SCORE));}catch(e){} $("#gScore").textContent=SCORE.tot?`Score: ${SCORE.ok} / ${SCORE.tot} parts correct`:""; };
const KEYS=Object.keys(G);
const topicSel=$("#gTopic");
if(topicSel){
  topicSel.innerHTML=`<option value="mixrules">Mixed: probability rules</option><option value="mixall">Mixed: all of Unit 4</option>`+KEYS.map(k=>`<option value="${k}">${G[k].name}</option>`).join("");
  let cur=null, curKey=null, graded=new Set();
  const newProb=(key)=>{
    const t=key||topicSel.value; curKey = t==="mixrules"?pick(KEYS.filter(k=>G[k].rules)): t==="mixall"?pick(KEYS):t;
    cur=G[curKey].make(); graded=new Set();
    const box=$("#gBox"); box.innerHTML=probHTML(cur,0,false);
    const g=box.querySelector(".gen");
    g.querySelector('[data-act="check"]').onclick=()=>{
      const ok=checkBox(g,cur,false);
      g.querySelectorAll(".part").forEach(el=>{ const i=+el.dataset.p, st=el.querySelector(".mark").textContent; if(!graded.has(i)&&st){ graded.add(i); SCORE.tot++; if(st==="✓") SCORE.ok++; } });
      saveScore(); g.querySelector(".how").textContent=`${ok} of ${cur.parts.length} correct`;
    };
    g.querySelector('[data-act="sol"]').onclick=()=>{ checkBox(g,cur,true); };
    g.querySelector('[data-act="new"]').onclick=()=>newProb(curKey);
  };
  $("#gNew").onclick=()=>newProb(); $("#gReset").onclick=()=>{SCORE.ok=0;SCORE.tot=0;saveScore();};
  topicSel.onchange=()=>newProb(); saveScore(); newProb();
}

/* ---------- self-test ---------- */
let TEST=[];
if($("#tNew")){
  $("#tNew").onclick=()=>{
    const pool=$("#tTopic").value==="rules"?KEYS.filter(k=>G[k].rules):KEYS;
    const keys=[]; while(keys.length<8){ const left=pool.filter(k=>!keys.includes(k)); keys.push(pick(left.length?left:pool)); }
    TEST=keys.map(k=>G[k].make());
    $("#tBox").innerHTML=TEST.map((pr,i)=>probHTML(pr,i,true)).join(""); $("#tBar").hidden=false; $("#tScore").textContent="";
  };
  $("#tGrade").onclick=()=>{
    let ok=0, tot=0;
    document.querySelectorAll("#tBox .gen").forEach((g,i)=>{ ok+=checkBox(g,TEST[i],true); tot+=TEST[i].parts.length; });
    const pc=Math.round(100*ok/tot);
    $("#tScore").textContent=`You got ${ok} of ${tot} parts (${pc}%). ${pc>=85?"Excellent!":pc>=70?"Good: review the parts marked ✗.":"Keep practicing: read the solutions, then try the generator for those topics."}`;
  };
}

window.PLAB={G,gradePart,parseAns};
/* ---------- "Practice this part" generators inside each section ---------- */
const MINI={map:["twoway","venn","condind","tree","atleast","norep"], notation:["venn","condind"], basics:["venn","condind"], venn:["venn","condind"], me:["condind","venn"], table:["twoway"], cond:["twoway","condind","tree"], indep:["condind","twoway"], mult:["norep"], tree:["tree"], atleast:["atleast"], rv:["ev","combine"], binom:["binom","geom"], mistakes:Object.keys(G), formulas:Object.keys(G)};
Object.keys(MINI).forEach(id=>{
  const box=document.getElementById(id); if(!box) return; const keys=MINI[id];
  const wrap=document.createElement("div"); wrap.className="mini";
  wrap.innerHTML=`<div class="mini-h"><b>Practice this part</b>${keys.length>1?`<select class="mini-t" aria-label="Problem type">${keys.length>3?'<option value="mix">Mixed</option>':""}${keys.map(k=>`<option value="${k}">${G[k].name}</option>`).join("")}</select>`:""}<button type="button" class="b mini-go">Generate a problem</button><button type="button" class="b ghost mini-x" hidden>Hide problem</button></div><div class="mini-box"></div>`;
  box.appendChild(wrap);
  const go=()=>{ const sel=wrap.querySelector(".mini-t"); let k=sel?sel.value:keys[0]; if(k==="mix") k=pick(keys); const pr=G[k].make(), mb=wrap.querySelector(".mini-box");
    mb.innerHTML=probHTML(pr,0,false); const g=mb.querySelector(".gen");
    g.querySelector('[data-act="check"]').onclick=()=>{ const ok=checkBox(g,pr,false); g.querySelector(".how").textContent=`${ok} of ${pr.parts.length} correct`; };
    g.querySelector('[data-act="sol"]').onclick=()=>checkBox(g,pr,true);
    g.querySelector('[data-act="new"]').onclick=go; wrap.querySelector(".mini-x").hidden=false; wrap.querySelector(".mini-go").textContent="New problem"; };
  wrap.querySelector(".mini-go").onclick=go;
  wrap.querySelector(".mini-x").onclick=()=>{ wrap.querySelector(".mini-box").innerHTML=""; wrap.querySelector(".mini-x").hidden=true; wrap.querySelector(".mini-go").textContent="Generate a problem"; };
});

/* ---------- open / close every section, back buttons ---------- */
(function(){
  const boxes=[...document.querySelectorAll("section.box")];
  boxes.forEach((b,i)=>{
    const h=b.querySelector(":scope>h2"); if(!h) return;
    const bd=document.createElement("div"); bd.className="bd";
    while(h.nextSibling) bd.appendChild(h.nextSibling);
    bd.insertAdjacentHTML("beforeend",'<p class="upl"><button type="button" class="b ghost tgb">▴ Close this part</button> <a href="#top" data-top>↑ Back to top</a></p>');
    b.appendChild(bd);
    h.insertAdjacentHTML("beforeend",'<button type="button" class="tg" tabindex="-1" aria-hidden="true"></button>');
    h.setAttribute("role","button"); h.tabIndex=0; h.classList.add("fold");
    const tg=h.querySelector(".tg");
    const set=o=>{ b.classList.toggle("shut",!o); h.setAttribute("aria-expanded",o); tg.textContent=o?"▾ Close":"▸ Open"; };
    set(i===0);
    h.onclick=()=>set(b.classList.contains("shut"));
    h.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); h.click(); } };
    bd.querySelector(".tgb").onclick=()=>{ set(false); h.scrollIntoView({block:"start"}); };
  });
  const openTo=id=>{ const b=document.getElementById(id); if(b&&b.classList.contains("shut")) b.querySelector("h2.fold").click(); };
  document.querySelectorAll('.nav a[href^="#"], .toc a[href^="#"], .float a[href^="#"]').forEach(a=>a.addEventListener("click",()=>openTo(a.getAttribute("href").slice(1))));
  if(location.hash) openTo(location.hash.slice(1));
  addEventListener("hashchange",()=>openTo(location.hash.slice(1)));
  const all=document.getElementById("openAll");
  if(all) all.onclick=()=>{ const o=all.textContent==="Open all"; boxes.forEach(b=>{ if(b.classList.contains("shut")===o) b.querySelector("h2.fold").click(); }); all.textContent=o?"Close all":"Open all"; };
  document.addEventListener("click",e=>{ const a=e.target.closest("[data-top]"); if(a){ e.preventDefault(); scrollTo({top:0,behavior:"smooth"}); } });
  addEventListener("beforeprint",()=>boxes.forEach(b=>b.classList.remove("shut")));
})();

})();
