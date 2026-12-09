/* Doral · Trig formulas: every identity with when to use it, a worked example, and a numeric check. */
(function(){
"use strict";
const PI=Math.PI, $=s=>document.querySelector(s);
const s=Math.sin,c=Math.cos,t=Math.tan;
/* [group, name, formulas[], use, example html, check(x) -> [lhs, rhs] ] */
const TF=[
 ["Basics","SOH-CAH-TOA (right triangles)",["sin θ = opposite / hypotenuse","cos θ = adjacent / hypotenuse","tan θ = opposite / adjacent"],"Find a side or angle of a right triangle; set up word problems (ramps, shadows, angles of elevation).","A 3-4-5 right triangle, θ opposite the side 3: sin θ = 3/5, cos θ = 4/5, tan θ = 3/4. A ladder 10 ft long at 60° to the ground reaches height 10 sin 60° = 5√3 ≈ 8.66 ft.",null],
 ["Basics","Unit circle definitions",["cos θ = x, sin θ = y on the unit circle","For radius r: x = r cos θ, y = r sin θ"],"Exact values at special angles; polar ↔ rectangular conversion.","At θ = 2π/3: (cos θ, sin θ) = (−1/2, √3/2). The polar point (4, 2π/3) is (4·(−1/2), 4·√3/2) = (−2, 2√3).",null],
 ["Basics","Reciprocal identities",["csc θ = 1 / sin θ","sec θ = 1 / cos θ","cot θ = 1 / tan θ"],"Evaluate csc, sec, cot; rewrite polar equations such as r = 3 sec θ (the line x = 3).","sec(π/3) = 1 / cos(π/3) = 1 / (1/2) = 2. csc(7π/6) = 1 / (−1/2) = −2.",x=>[1/c(x),1/c(x)]],
 ["Basics","Quotient identities",["tan θ = sin θ / cos θ","cot θ = cos θ / sin θ"],"Find tan from sine and cosine; simplify expressions; tan θ = y/x for polar angles.","sin θ = 5/13, cos θ = −12/13 ⇒ tan θ = (5/13)/(−12/13) = −5/12.",x=>[t(x),s(x)/c(x)]],
 ["Pythagorean","Pythagorean identities",["sin²θ + cos²θ = 1","1 + tan²θ = sec²θ","1 + cot²θ = csc²θ"],"Find one trig value from another; simplify; verify identities; r² = x² + y².","sin θ = 3/5 in Quadrant II: cos θ = −√(1 − 9/25) = −4/5 (negative in QII), so tan θ = −3/4. If tan θ = 2, then sec²θ = 1 + 4 = 5.",x=>[s(x)**2+c(x)**2,1]],
 ["Symmetry","Even / odd",["cos(−θ) = cos θ (even)","sin(−θ) = −sin θ (odd)","tan(−θ) = −tan θ (odd)"],"Negative angles; symmetry tests for polar graphs (cos θ terms ⇒ x-axis symmetry).","cos(−π/3) = cos(π/3) = 1/2. sin(−π/6) = −1/2. So r = 2 + 2 cos θ gives the same r at θ and −θ: symmetric about the x-axis.",x=>[c(-x),c(x)]],
 ["Symmetry","Cofunction",["sin(π/2 − θ) = cos θ","cos(π/2 − θ) = sin θ","tan(π/2 − θ) = cot θ"],"Switch between sine and cosine; complementary angles in right triangles.","sin 70° = cos 20°. sin(π/2 − π/6) = cos(π/6) = √3/2.",x=>[s(PI/2-x),c(x)]],
 ["Symmetry","Supplement and half-turn",["sin(π − θ) = sin θ, cos(π − θ) = −cos θ","sin(π + θ) = −sin θ, cos(π + θ) = −cos θ"],"Reference angles; filling polar tables quickly; (r, θ) = (−r, θ + π).","sin(5π/6) = sin(π/6) = 1/2; cos(7π/6) = −cos(π/6) = −√3/2.",x=>[s(PI-x),s(x)]],
 ["Symmetry","Periodicity",["sin(θ + 2π) = sin θ, cos(θ + 2π) = cos θ","tan(θ + π) = tan θ","period of a sin(bθ) is 2π/|b|"],"Coterminal angles; how long to graph a polar curve; sinusoid periods.","sin(13π/6) = sin(π/6) = 1/2; tan(5π/4) = tan(π/4) = 1. r = 3 cos(4θ) repeats every 2π/4 = π/2 in θ.",x=>[s(x+2*PI),s(x)]],
 ["Sum & difference","Sine of a sum or difference",["sin(α ± β) = sin α cos β ± cos α sin β"],"Exact values like 15°, 75°, 105°; rewriting a sin x + b cos x.","sin 75° = sin(45° + 30°) = (√2/2)(√3/2) + (√2/2)(1/2) = (√6 + √2)/4 ≈ 0.966.",x=>[s(x+.7),s(x)*c(.7)+c(x)*s(.7)]],
 ["Sum & difference","Cosine of a sum or difference",["cos(α ± β) = cos α cos β ∓ sin α sin β"],"Exact values; proving cofunction and double-angle formulas.","cos(π/12) = cos(π/3 − π/4) = (1/2)(√2/2) + (√3/2)(√2/2) = (√2 + √6)/4.",x=>[c(x-.7),c(x)*c(.7)+s(x)*s(.7)]],
 ["Sum & difference","Tangent of a sum or difference",["tan(α ± β) = (tan α ± tan β) / (1 ∓ tan α tan β)"],"Exact tangents; the angle between two lines.","tan 75° = (tan 45° + tan 30°)/(1 − tan 45° tan 30°) = (1 + √3/3)/(1 − √3/3) = 2 + √3.",x=>[t(x+.4),(t(x)+t(.4))/(1-t(x)*t(.4))]],
 ["Double angle","Double-angle formulas",["sin 2θ = 2 sin θ cos θ","cos 2θ = cos²θ − sin²θ = 2cos²θ − 1 = 1 − 2sin²θ","tan 2θ = 2 tan θ / (1 − tan²θ)"],"Solve equations like sin 2x = sin x; rose curves (r = 4 sin θ cos θ is r = 2 sin 2θ); simplify.","sin θ = 3/5, QI (cos θ = 4/5): sin 2θ = 2(3/5)(4/5) = 24/25; cos 2θ = 16/25 − 9/25 = 7/25; tan 2θ = 24/7.<br>Solve sin 2x = sin x on [0, 2π): 2 sin x cos x − sin x = 0 ⇒ sin x (2 cos x − 1) = 0 ⇒ x = 0, π, π/3, 5π/3.",x=>[s(2*x),2*s(x)*c(x)]],
 ["Double angle","Power-reducing",["sin²θ = (1 − cos 2θ)/2","cos²θ = (1 + cos 2θ)/2","tan²θ = (1 − cos 2θ)/(1 + cos 2θ)"],"Rewrite squares as first powers (needed in calculus and in some limaçon/rose identities).","cos²(π/8) = (1 + cos(π/4))/2 = (1 + √2/2)/2 = (2 + √2)/4.",x=>[s(x)**2,(1-c(2*x))/2]],
 ["Half angle","Half-angle formulas",["sin(θ/2) = ±√((1 − cos θ)/2)","cos(θ/2) = ±√((1 + cos θ)/2)","tan(θ/2) = (1 − cos θ)/sin θ = sin θ/(1 + cos θ)"],"Exact values like 22.5° and 15°; the sign comes from the quadrant of θ/2.","cos(π/8) = +√((1 + √2/2)/2) = √(2 + √2)/2 (π/8 is in QI). tan(π/8) = (1 − √2/2)/(√2/2) = √2 − 1.",x=>{ const y=Math.abs(x)%PI+.1; return [Math.tan(y/2),(1-c(y))/s(y)]; }],
 ["Product & sum","Product-to-sum",["sin α cos β = ½[sin(α + β) + sin(α − β)]","cos α cos β = ½[cos(α − β) + cos(α + β)]","sin α sin β = ½[cos(α − β) − cos(α + β)]"],"Turn products into sums (sound waves, simplifying, calculus).","sin 75° cos 15° = ½[sin 90° + sin 60°] = ½(1 + √3/2) = (2 + √3)/4.",x=>[s(x)*c(.9),.5*(s(x+.9)+s(x-.9))]],
 ["Product & sum","Sum-to-product",["sin α + sin β = 2 sin((α + β)/2) cos((α − β)/2)","cos α + cos β = 2 cos((α + β)/2) cos((α − β)/2)","cos α − cos β = −2 sin((α + β)/2) sin((α − β)/2)"],"Solve equations like sin 3x + sin x = 0; beats and interference.","sin 75° + sin 15° = 2 sin 45° cos 30° = 2(√2/2)(√3/2) = √6/2.",x=>[s(x)+s(.9),2*s((x+.9)/2)*c((x-.9)/2)]],
 ["Sinusoids","Combine a sin x + b cos x",["a sin x + b cos x = R sin(x + φ)","R = √(a² + b²), cos φ = a/R, sin φ = b/R"],"Find the amplitude of a sum of waves; solve a sin x + b cos x = k.","sin x + √3 cos x: R = √(1 + 3) = 2, φ = π/3, so it equals 2 sin(x + π/3); its maximum is 2.",x=>[s(x)+Math.sqrt(3)*c(x),2*s(x+PI/3)]],
 ["Sinusoids","Sinusoidal function",["f(θ) = a sin(b(θ − h)) + k","amplitude |a|, period 2π/|b|, phase shift h, midline y = k","from data: a = (max − min)/2, k = (max + min)/2"],"Model periodic contexts (Ferris wheels, tides, daylight) on the AP exam.","Max 18, min 4, period 12 h, max at t = 0: h(t) = 7 cos(πt/6) + 11.",null],
 ["Inverse","Inverse trig functions",["arcsin x ∈ [−π/2, π/2], arccos x ∈ [0, π], arctan x ∈ (−π/2, π/2)","sin(arcsin x) = x for −1 ≤ x ≤ 1"],"Solve trig equations (then add all solutions in the interval); find polar θ from (x, y).","arcsin(−1/2) = −π/6; arccos(−√2/2) = 3π/4; arctan(√3) = π/3. sin(arccos(3/5)) = 4/5 (draw a 3-4-5 triangle).",x=>{ const y=Math.sin(x)*.9; return [s(Math.asin(y)),y]; }],
 ["Triangles","Law of Sines",["a / sin A = b / sin B = c / sin C"],"Any triangle with two angles and a side (AAS, ASA), or SSA (watch for the ambiguous case).","A = 30°, B = 45°, a = 10: b = 10 sin 45° / sin 30° = 10√2 ≈ 14.14.",null],
 ["Triangles","Law of Cosines",["c² = a² + b² − 2ab cos C"],"Any triangle with SAS or SSS; distance between two polar points: d² = r₁² + r₂² − 2r₁r₂ cos(θ₁ − θ₂).","a = 5, b = 7, C = 60°: c² = 25 + 49 − 2(5)(7)(1/2) = 39, so c = √39 ≈ 6.24.",null],
 ["Triangles","Area of a triangle",["Area = ½ ab sin C"],"Area from two sides and the included angle; polar sectors.","a = 5, b = 7, C = 60°: Area = ½(5)(7)(√3/2) = 35√3/4 ≈ 15.16.",null],
 ["Polar","Polar ↔ rectangular",["x = r cos θ, y = r sin θ","r² = x² + y², tan θ = y/x"],"Convert points and equations; recognize polar circles and lines.","r = 6 sin θ ⇒ r² = 6r sin θ ⇒ x² + y² = 6y ⇒ x² + (y − 3)² = 9: circle, center (0, 3), radius 3.",x=>{ const r=2.5; return [Math.hypot(r*c(x),r*s(x)),r]; }],
 ["Polar","Rates of change in polar",["average rate = (r(θ₂) − r(θ₁))/(θ₂ − θ₁)","r and its rate same sign ⇒ moving away from the pole"],"AP Topic 3.15: describe how the distance from the pole changes.","r = 2 + 2 cos θ on [0, π/2]: (2 − 4)/(π/2) = −4/π ≈ −1.27; r > 0 and decreasing, so the point moves toward the pole.",null]
];
const GROUPS=[...new Set(TF.map(f=>f[0]))];
let filt="All", q="";
function render(main){
  main.innerHTML=`<div class="card fam"><h2>Trig Formulas <span class="aka">every identity, when to use it, and a worked example</span></h2>
   <div class="ctl"><input id="tfQ" placeholder="Search (e.g. double, cos, law)" style="font:inherit;padding:4px 10px;border:1.5px solid #111;border-radius:999px;min-width:240px"></div>
   <div class="ctl" id="tfG">${["All",...GROUPS].map(g=>`<button class="pill sm" data-tfg="${g}">${g}</button>`).join("")}</div>
   <p class="sub" style="margin:4px 0 0">“Check it” plugs a random angle into both sides, so students can see the identity is true.</p></div>
   <div class="bar noprint"><b>Formula sheet</b><span><button class="pill dark" id="tfPr">Print formula sheet</button></span></div>
   <div class="sheet tfs" id="sh"><h2 class="tfh">Trig Formulas and Their Uses</h2><div id="tfL"></div></div>`;
  draw();
}
function draw(){
  document.querySelectorAll("[data-tfg]").forEach(b=>b.classList.toggle("dark",b.dataset.tfg===filt));
  const L=TF.map((f,i)=>[f,i]).filter(([f])=>(filt==="All"||f[0]===filt)&&(!q||(f.join(" ")).toLowerCase().includes(q)));
  $("#tfL").innerHTML=L.length?L.map(([[g,n,fs,use,ex,chk],i])=>`<div class="tf"><div class="tfg">${g}</div><h4>${n}</h4><div class="tff">${fs.map(x=>`<div>${x}</div>`).join("")}</div>
    <div class="tfu"><b>Use it to:</b> ${use}</div><div class="tfe"><b>Example:</b> ${ex}</div>${chk?`<div class="noprint"><button class="pill sm" data-tfc="${i}">Check it</button> <span class="sub" id="tfc${i}"></span></div>`:""}</div>`).join(""):"<p>No formula matches that search.</p>";
}
document.addEventListener("input",e=>{ if(e.target.id==="tfQ"){ q=e.target.value.toLowerCase().trim(); draw(); } });
document.addEventListener("click",e=>{ const d=e.target.dataset||{}; if(!$("#tfL")) return;
  if(d.tfg){ filt=d.tfg; draw(); }
  if(d.tfc!==undefined){ const x=+(Math.random()*6-3).toFixed(2), [l,r]=TF[+d.tfc][5](x); $("#tfc"+d.tfc).innerHTML=`θ = ${x}: left side = ${l.toFixed(6)}, right side = ${r.toFixed(6)} ${Math.abs(l-r)<1e-9?"✓ equal":"✗"}`; }
  if(e.target.id==="tfPr") window.print(); });
window.PTRIG={render};
})();
