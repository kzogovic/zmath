/* Doral · Polar unit · the class handouts exactly as given (Handout 1, organizer, r = 2 + 2 cos θ), with keys. */
(function(){
"use strict";
const P=window.PZ, {PI,calcWin,polarGrid,F,lemBoth,G,gcd}=P;
const bl=(a,w)=>`<span class="bl" style="min-width:${w||9}em"><span class="a">${a}</span></span>`;
const fl=(lab,a,w)=>`<div class="fl">${lab} ${bl(a,w)}</div>`;
const nameRow=`<div class="namerow">Name <span></span> Date <span class="s"></span> Period <span class="s"></span></div>`;
const bar=(id,title)=>`<div class="bar noprint" id="bar-${id}"><b>${title}</b><span><button class="pill" data-okey="${id}">Show answer key</button><button class="pill dark" data-oprint="${id}" data-ok="0">Print student copy</button><button class="pill teal" data-oprint="${id}" data-ok="1">Print answer key</button></span></div>`;
/* ================= HANDOUT 1 ================= */
function handout1(){
  const P=(n,fields,g)=>`<div class="prob"><div><span class="n">${n}.</span>${fields}</div><div>${g}</div></div>`;
  const disc=(items)=>`<div class="disc"><b>Discuss with your group:</b><ol type="a">${items.map(([q,a])=>`<li>${q}<div class="lines"><span class="a">${a}</span></div></li>`).join("")}</ol></div>`;
  let h=`<div class="sheet" id="h1">${nameRow}<h2>Graphs of Polar Equations</h2><p class="sub" style="text-align:center;margin:0">Use your graphing calculator in <b>polar</b> and <b>radian</b> mode. For each graph, find the symmetry, the general equation and a specific equation that matches it.</p>`;
  h+=`<h3 class="sec">Rose curves: <i>r = A sin(Bθ) or r = A cos(Bθ)</i></h3>`+disc([
    ["How does <i>A</i> affect the graph?","|A| is the length of every petal: the largest value of |r|."],
    ["How does <i>B</i> affect the graph?","B odd: B petals. B even: 2B petals."],
    ["What is the effect of sine vs. cosine?","cos: a petal lies on the polar axis (x-axis symmetry). sin: the rose is rotated (y-axis symmetry). B even: all three symmetries."]]);
  h+=P(1,fl("Symmetry:","about the y-axis (θ = π/2)",14)+fl("General equation:","r = A sin(Bθ)",11)+fl("Length of petals:","3",5)+fl("Number of petals:","7",5)+`<div class="fl">A = ${bl("3",3)} &nbsp; B = ${bl("7",3)}</div>`+fl("SPECIFIC EQUATION:","r = 3 sin(7θ)",11),
    calcWin({ymax:3.6,curves:[F.rose(3,7,"sin")]}));
  h+=P(2,fl("Symmetry:","x-axis, y-axis and the pole",14)+fl("General equation:","r = A cos(Bθ)",11)+fl("Length of petals:","5",5)+fl("Number of petals:","8",5)+`<div class="fl">A = ${bl("5",3)} &nbsp; B = ${bl("4",3)}</div>`+fl("SPECIFIC EQUATION:","r = 5 cos(4θ)",11),
    calcWin({ymax:5.6,curves:[F.rose(5,4,"cos")]}));
  h+=`<h3 class="sec">Limaçons: <i>r = a ± b sin θ or r = a ± b cos θ</i></h3>`+disc([
    ["What happens if a &gt; b, a &lt; b, or a = b?","a &lt; b: inner loop. a = b: cardioid (passes through the pole). 1 &lt; a/b &lt; 2: dimpled. a/b ≥ 2: convex."],
    ["What is the effect of sine vs. cosine?","cos: symmetric about the x-axis (opens left/right). sin: symmetric about the y-axis (opens up/down)."]]);
  h+=P(3,fl("Symmetry:","x-axis (polar axis)",14)+fl("General equation:","r = a − b cos θ",11)+`<div class="fl" style="margin-left:2em">1 &lt; a/b &lt; 2 &nbsp;(dimpled)</div>`+fl("SPECIFIC EQUATION:","r = 3 − 2 cos θ",11),
    calcWin({ymax:5.6,curves:[F.lim(3,-2,"cos")]}));
  h+=P(4,fl("Symmetry:","y-axis (θ = π/2)",14)+fl("General equation:","r = a + b sin θ",11)+`<div class="fl" style="margin-left:2em">a/b = 1</div>`+fl("SPECIFIC EQUATION:","r = 3 + 3 sin θ",11)+`<p class="sub">When a = b, the limaçon is called a <b>cardioid</b> (from the Greek <i>kardia</i>, “heart”).</p>`,
    calcWin({ymax:6.6,curves:[F.lim(3,3,"sin")]}));
  h+=P(5,fl("Symmetry:","y-axis (θ = π/2)",14)+fl("General equation:","r = a − b sin θ",11)+`<div class="fl" style="margin-left:2em">a/b &lt; 1 &nbsp;(inner loop)</div>`+fl("SPECIFIC EQUATION:","r = 2 − 4 sin θ",11)+`<p style="margin:6px 0 0">Change θ to 2θ, then to 3θ. How does the graph change? Sketch both new graphs on top of the graph at the right.</p><div class="lines tall"><span class="a">2θ: two large loops, each with a small loop inside (4 loops). 3θ: three large and three small loops. nθ gives n of each.</span></div>`,
    calcWin({ymax:6.6,curves:[F.lim(2,-4,"sin")],key:[{f:t=>2-4*Math.sin(2*t),col:"#1f8a3a",dash:"5 3"},{f:t=>2-4*Math.sin(3*t),col:"#c23a52",dash:"2 2"}]}));
  h+=P(6,fl("Symmetry:","x-axis (polar axis)",14)+fl("General equation:","r = a + b cos θ",11)+`<div class="fl" style="margin-left:2em">a/b ≥ 2 &nbsp;(convex)</div>`+fl("SPECIFIC EQUATION:","r = 5 + cos θ",11),
    calcWin({ymax:6.3,curves:[F.lim(5,1,"cos")]}));
  h+=`<h3 class="sec">Circles: <i>r = a or r = a sin θ or r = a cos θ</i></h3>`+disc([
    ["What is the effect of adding the sine or cosine?","The circle moves so it passes through the pole; its diameter |a| lies on the y-axis (sin) or the x-axis (cos)."],
    ["Are the last two equations rose curves?","Yes: B = 1 is odd, so r = a cos(1θ) has one “petal”, which is the circle."]]);
  h+=P(7,fl("Symmetry:","x-axis, y-axis and the pole",14)+`<div class="fl">What is the radius for any angle of rotation? ${bl("always a (here 3)",8)}</div>`+fl("General equation:","r = a",8)+fl("SPECIFIC EQUATION:","r = 3",8),
    calcWin({ymax:4.6,curves:[F.circ(3)]}));
  h+=P(8,fl("Symmetry:","x-axis (polar axis)",14)+fl("General equation:","r = a cos θ",10)+fl("SPECIFIC EQUATION:","r = 4 cos θ",10),
    calcWin({ymax:4.6,curves:[F.circ(4,"cos")]}));
  h+=P(9,fl("Symmetry:","y-axis (θ = π/2)",14)+fl("General equation:","r = a sin θ",10)+fl("SPECIFIC EQUATION:","r = 2 sin θ",10),
    calcWin({ymax:4.6,curves:[F.circ(2,"sin")]}));
  h+=`<h3 class="sec">Lemniscates: <i>r² = a² sin(2θ) or r² = a² cos(2θ)</i></h3>`+disc([
    ["What is the domain needed to sketch both loops once?","cos: where cos 2θ ≥ 0, e.g. −π/4 ≤ θ ≤ π/4 and 3π/4 ≤ θ ≤ 5π/4. sin: 0 ≤ θ ≤ π/2 and π ≤ θ ≤ 3π/2."],
    ["How would you graph these on your calculator?","Solve for r: r1 = a√(cos 2θ) and r2 = −a√(cos 2θ), θ from 0 to 2π."]]);
  h+=P(10,fl("General equation:","r² = a² cos(2θ)",11)+fl("Length of each loop:","3",4)+`<div class="fl">a = ${bl("3 (a² = 9)",5)}</div>`+fl("SPECIFIC EQUATION:","r² = 9 cos(2θ), so r = ±3√(cos 2θ)",17),
    calcWin({ymax:3.1,curves:lemBoth(3,"cos")}));
  h+=P(11,fl("General equation:","r² = a² sin(2θ)",11)+fl("Length of each loop:","3",4)+`<div class="fl">a = ${bl("3 (a² = 9)",5)}</div>`+fl("SPECIFIC EQUATION:","r² = 9 sin(2θ), so r = ±3√(sin 2θ)",17),
    calcWin({ymax:3.1,curves:lemBoth(3,"sin")}));
  h+=`<h3 class="sec">Spirals: <i>r = aθ or r = a/θ</i></h3>`;
  h+=P(12,`Graph both forms with a = 0.5, 1, 2, 4 and 8.`+fl("Which form is graphed at the right?","r = aθ, with a = 0.5",12)+`<div class="fl">How do the two forms differ?</div><div class="lines tall"><span class="a">r = aθ: r grows, coils spread out evenly (2πa apart). r = a/θ: r shrinks, the curve winds in toward the pole; as θ → 0⁺ it approaches the line y = a.</span></div><div class="fl">Is there symmetry in a spiral? If so, what is it?</div><div class="lines tall"><span class="a">For θ ≥ 0 only: no. For all real θ, both are symmetric about the y-axis: (r, θ) → (−r, −θ).</span></div>`,
    calcWin({ymax:7.2,curves:[F.sp(.5,0,4*PI)]}));
  return bar("h1","Handout 1 · Graphs of Polar Equations")+h+`</div>`;
}

/* ================= HANDOUT 2: organizer ================= */
function handout2(){
  const cell=(lab,curves)=>`<div class="cell"><div class="lb">${lab}</div>${polarGrid({size:150,R:Math.max(...curves.map(c=>c.R||5)),rings:6,step:30,key:curves.map(G)})}</div>`;
  const col=(hd,fm,cells)=>`<div class="hd">${hd}</div><div class="fm">${fm}</div>`+cells.join("");
  const sc=(c,R)=>Object.assign(c,{R});
  const ann="<br>";
  let h=`<div class="sheet" id="h2">${nameRow}<h2>Classic Polar Curves: Graphic Organizer</h2><p class="sub" style="text-align:center;margin:0 0 10px">Sketch each curve on its polar grid. Then label one key feature (petal length, loop, dimple, cusp or the pole).</p><div class="org">`;
  h+=`<div class="col">`+col("CIRCLES","r = a cos θ or r = a sin θ",[
     cell("r = a cos θ"+ann+"a &gt; 0",[sc(F.circ(4,"cos"),5)]),cell("r = a cos θ"+ann+"a &lt; 0",[sc(F.circ(-4,"cos"),5)]),
     cell("r = a sin θ"+ann+"a &gt; 0",[sc(F.circ(4,"sin"),5)]),cell("r = a sin θ"+ann+"a &lt; 0",[sc(F.circ(-4,"sin"),5)])])+`</div>`;
  h+=`<div class="col">`+col("LIMAÇONS","r = a ± b cos θ or r = a ± b sin θ<br>(a &gt; 0, b &gt; 0)",[
     cell("<b>Inner loop</b>"+ann+"a/b &lt; 1",[sc(F.lim(2,3,"cos"),5)]),cell("<b>Cardioid</b>"+ann+"a/b = 1",[sc(F.lim(2.5,-2.5,"sin"),5)]),
     cell("<b>Dimpled</b>"+ann+"1 &lt; a/b &lt; 2",[sc(F.lim(3,-2,"cos"),5)]),cell("<b>Convex</b>"+ann+"a/b ≥ 2",[sc(F.lim(4,1,"sin"),5)])])+`</div>`;
  h+=`<div class="col">`+col("ROSES","r = a cos nθ or r = a sin nθ (n ≥ 2)<br>n petals if n odd, 2n if n even",[
     cell("<b>3 petals</b>"+ann+"r = a cos 3θ",[sc(F.rose(4.5,3,"cos"),5)]),cell("<b>4 petals</b>"+ann+"r = a sin 2θ",[sc(F.rose(4.5,2,"sin"),5)]),
     cell("<b>5 petals</b>"+ann+"r = a sin 5θ",[sc(F.rose(4.5,5,"sin"),5)]),cell("<b>8 petals</b>"+ann+"r = a cos 4θ",[sc(F.rose(4.5,4,"cos"),5)])])+`</div>`;
  const lc=(lab,fn)=>`<div class="cell"><div class="lb">${lab}</div>${polarGrid({size:150,R:5,rings:6,step:30,key:lemBoth(4.5,fn).map(G)})}</div>`;
  h+=`<div class="col"><div class="hd">LEMNISCATES</div><div class="fm">r² = a² cos 2θ or r² = a² sin 2θ</div>${lc("r² = a² cos 2θ","cos")}${lc("r² = a² sin 2θ","sin")}
     <div class="hd">SPIRALS</div><div class="fm" style="min-height:0">r = aθ + b</div>${cell("θ &gt; 0",[sc(F.sp(.4,0,3.2*PI),5)])}${cell("θ &lt; 0",[sc(F.sp(.4,-3.2*PI,0),5)])}</div>`;
  return bar("h2","Handout 2 · Classic Polar Curves organizer")+h+`</div></div>`;
}

/* ================= HANDOUT 3: point plotting ================= */
function handout3(){
  const f=t=>2+2*Math.cos(t), r2=v=>(Math.round(v*100)/100).toFixed(2).replace(/\.?0+$/,"");
  const lab=k=>{ if(k===0) return "0"; const g=gcd(k,12),n=k/g,d=12/g; return `${n===1?"":n}π${d===1?"":"/"+d}`; };
  const fr=s=>{ const m=s.match(/^(\d*)π\/(\d+)$/); return m?`<span style="display:inline-flex;flex-direction:column;line-height:1.05;vertical-align:middle;text-align:center"><span style="border-bottom:1px solid">${m[1]}π</span><span>${m[2]}</span></span>`:s; };
  const given=new Set([1,2,3,5,7,9,10,11,13,17]);
  const row=k=>{ const t=k*PI/12, v=f(t), ex=Math.abs(v-Math.round(v))<1e-9; const txt=given.has(k)?`2 + 2cos(${lab(k)}) ≈ ${r2(v)}`:`<span class="a">${ex?Math.round(v):"≈ "+r2(v)}</span>`;
    return `<td class="r">${txt}</td><td>${fr(lab(k))}</td>`; };
  let rows=""; for(let i=0;i<12;i++) rows+=`<tr>${row(i)}${row(i+12)}</tr>`;
  const pts=[]; for(let k=0;k<24;k++) pts.push([f(k*PI/12),k*PI/12]);
  let h=`<div class="sheet" id="h3">${nameRow}<h2>Polar Function Graphs and Rates of Change</h2><p class="sub" style="text-align:center;margin:0 0 6px">Topics 3.14–3.15</p>
  <p>Graph the polar equation <b>r(θ) = 2 + 2 cos θ</b> for 0 ≤ θ ≤ 2π by plotting points. Some values of r are given. Fill in the rest using the unit circle and symmetry, plot every point, then connect the points lightly in order. The grid uses angle steps of π/12.</p>
  <div class="uc"><table class="tv"><tr><th colspan="2">≈ First half revolution<br>(counterclockwise)</th><th colspan="2">≈ Second half revolution<br>(counterclockwise)</th></tr><tr><th>r</th><th>θ</th><th>r</th><th>θ</th></tr>${rows}</table>
  <div>${polarGrid({size:360,R:5,rings:5,step:15,labels:true,key:[G(F.lim(2,2,"cos"))],keyPts:pts})}</div></div>
  <div class="qs"><div class="q"><b>1.</b> What is the name of this curve, and what symmetry does it have? ${bl("cardioid (a = b = 2); symmetric about the x-axis",20)}</div>
  <div class="q"><b>2.</b> On which interval of θ is r decreasing? Increasing? ${bl("decreasing on (0, π); increasing on (π, 2π)",18)}</div>
  <div class="q"><b>3.</b> Find the average rate of change of r with respect to θ on [0, π/2]. ${bl("(2 − 4)/(π/2) = −4/π ≈ −1.27",14)}</div>
  <div class="q"><b>4.</b> Find the average rate of change of r with respect to θ on [π, 3π/2]. ${bl("(2 − 0)/(π/2) = 4/π ≈ 1.27",14)}</div>
  <div class="q"><b>5.</b> On (0, π), is the point moving toward or away from the pole? Explain. ${bl("toward: r is positive and decreasing, so the distance |r| shrinks",22)}</div>
  <div class="q"><b>6.</b> What is the greatest distance from the pole, and where does it happen? ${bl("4, at θ = 0 (the point (4, 0))",14)}</div></div>`;
  return bar("h3","Handout 3 · Plotting r = 2 + 2 cos θ (3.14–3.15)")+h+`</div>`;
}


function render(main){
  main.innerHTML=`<div class="card"><h3 style="margin:0 0 4px">Class handouts (the problems from today)</h3><p style="margin:0">The three handouts from class, redrawn: every graph is drawn from its equation, and each has a full answer key. <a href="#bar-h1">Graphs of Polar Equations</a> · <a href="#bar-h2">Classic Polar Curves organizer</a> · <a href="#bar-h3">Plotting r = 2 + 2 cos θ</a></p></div>`+handout1()+handout2()+handout3();
}
document.addEventListener("click",e=>{ const t=e.target, d=t.dataset||{};
  if(d.okey){ const s=document.getElementById(d.okey); s.classList.toggle("key"); t.textContent=s.classList.contains("key")?"Hide answer key":"Show answer key"; }
  if(d.oprint){ const s=document.getElementById(d.oprint), was=s.classList.contains("key"); s.classList.toggle("key",d.ok==="1"); s.classList.add("prt"); document.body.classList.add("pr-one"); window.print(); document.body.classList.remove("pr-one"); s.classList.remove("prt"); s.classList.toggle("key",was); }
  const a=t.closest&&t.closest('a[href^="#bar-"]'); if(a){ e.preventDefault(); document.querySelector(a.getAttribute("href")).scrollIntoView({behavior:"smooth"}); }
});
window.PORIG={render};
})();
