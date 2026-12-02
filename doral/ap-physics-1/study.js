/* Doral · AP Physics 1: study guides, decks, extra multiple choice and type-in practice generators, grouped by topic cluster.
   Clusters: measure (units & sig figs), kin1d (1D motion & free fall), vectors (vectors & average acceleration),
   proj (projectile motion), review (mixed first-nine-weeks review). */
(function(){
"use strict";
const ZB="../../ap-physics-1/";            // Z-Physics 1 book
const zl=(h,t)=>`<a href="${ZB}${h}" target="_blank" rel="noopener">${t}</a>`;
const g=9.81, rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
const R=(a,b,d=2)=>+(a+Math.random()*(b-a)).toFixed(d);
const P=a=>a[Math.floor(Math.random()*a.length)];
const f=(x,n=4)=>{ if(x===0) return "0"; const a=Math.abs(x); if(a>=1e6||a<1e-3||Math.floor(Math.log10(a))>=n){ let e=Math.floor(Math.log10(a)); let m=(x/10**e).toFixed(n-1); if(Math.abs(+m)>=10){e++; m=(x/10**e).toFixed(n-1);} return m.replace("-","−")+" × 10<sup>"+String(e).replace("-","−")+"</sup>"; } return x.toFixed(Math.max(n-1-Math.floor(Math.log10(a)),0)).replace("-","−"); };
const quad=(a,b,c)=>{ const D=b*b-4*a*c; if(D<0) return []; const s=Math.sqrt(D); return [(-b-s)/(2*a),(-b+s)/(2*a)].sort((x,y)=>x-y); };
const ang=(x,y)=>deg(Math.atan2(y,x));
const eqn=s=>`<div class="deq">${s}</div>`;

/* ---------------- study guides ---------------- */
const method=`<div class="zcard"><b>The class method for every free-response problem</b><ol class="zlist">
<li><b>VAR list first.</b> Write every given with a symbol, a sign and an SI unit. Convert unusual units (mi/h, km/h, ft, yd/μh, nm, Gm) before anything else.</li>
<li><b>Pick a positive direction</b> (up/right/east) and keep it for the whole problem. Velocities and accelerations get signs from it.</li>
<li><b>Write the equation</b> in symbols, then substitute numbers with units.</li>
<li><b>Box the answer</b> with a unit (and a direction for vectors). Keep extra digits in the middle; round only at the end.</li></ol></div>`;

const STUDY={
measure:`<h3>What this quiz tests</h3><p>Turning measurements written with any metric prefix into SI units, multiplying them for area and volume, converting the result into another unit system, and reporting it with the right number of significant figures.</p>
<h3>Key ideas</h3><ul class="zlist">
<li><b>SI base units</b>: meter (m), kilogram (kg), second (s). Area is m², volume is m³, density is kg/m³.</li>
<li><b>Prefixes</b> (memorize): giga G 10⁹ · mega M 10⁶ · kilo k 10³ · centi c 10⁻² · milli m 10⁻³ · micro μ 10⁻⁶ · nano n 10⁻⁹.</li>
<li><b>Conversion factors</b> are fractions equal to 1, like (1 m / 10⁹ nm). Put the unit you want to cancel in the denominator.</li>
<li><b>Area and volume conversions</b>: square the factor for areas and cube it for volumes. 1 m = 39.37 in, so 1 m² = 1550 in² and 1 m³ = 61,024 in³.</li>
<li><b>Significant figures</b>: when you multiply or divide, the answer keeps as many sig figs as the <i>least</i> precise measurement. Trailing zeros after a decimal point count (2.1500 has 5).</li>
<li><b>Counting answers</b> (how many items fit) are whole numbers: round <i>down</i> if a partial item is not allowed.</li></ul>
<h3>Equations you need</h3>${eqn("V<sub>box</sub> = LWH &nbsp;·&nbsp; SA<sub>box</sub> = 2(LW + LH + WH) &nbsp;·&nbsp; V<sub>cyl</sub> = πr²h &nbsp;·&nbsp; ρ = m/V")}
${method}
<h3>Common mistakes</h3><ul class="zlist"><li>Using the conversion factor once instead of squaring or cubing it.</li><li>Mixing cm and m in the same formula.</li><li>Using diameter instead of radius.</li><li>Rounding in the middle of a problem and losing accuracy.</li></ul>
<h3>Where to review</h3><ul class="zlist"><li>Z-Physics 1 starts at Unit 1; this measurement unit comes first in the Doral class. Use the practice tab here for new conversion problems every time.</li><li>For units used in kinematics, see the ${zl("#ref","Z-Physics 1 reference sheet")}.</li></ul>`,

kin1d:`<h3>What these assessments test</h3><p>Constant-acceleration motion in a straight line: cars that speed up or slow down, objects thrown up or down, free fall, and problems where <b>two objects</b> move at the same time and you must find where and when they meet.</p>
<h3>Key ideas</h3><ul class="zlist">
<li><b>Sign convention.</b> Right/east/up is +. A car moving left has negative velocity. ‘Acceleration opposite to the motion’ means slowing down: its sign is opposite to the velocity's.</li>
<li><b>Free fall</b>: a = −9.81 m/s² the whole time, on the way up, at the top and on the way down. At the apex v = 0 but a ≠ 0.</li>
<li><b>Two objects meet</b> when they are at the same position at the same time: write x(t) for each and set them equal.</li>
<li>If both have the <b>same acceleration</b> (two thrown objects), the t² terms cancel and only relative velocity matters: t = gap ÷ (closing speed).</li>
<li>If the accelerations are different (two cars), you get a <b>quadratic</b>. Two positive roots = they cross twice (constant acceleration means each car eventually reverses).</li>
<li><b>Multi-stage motion</b> (rocket on, then free fall): solve stage 1, and use its final position and velocity as stage 2's starting values.</li>
<li>Something that starts late (thrown after a delay) uses (t − t<sub>delay</sub>) in its equation.</li></ul>
<h3>Equations you need</h3>${eqn("v = v<sub>i</sub> + at &nbsp;·&nbsp; x = x<sub>i</sub> + v<sub>i</sub>t + ½at² &nbsp;·&nbsp; v² = v<sub>i</sub>² + 2aΔx &nbsp;·&nbsp; v<sub>avg</sub> = (v<sub>i</sub> + v)/2")}
<p class="zhint">Pick the equation by asking which variable you don't know and don't need. No time given → v² = v<sub>i</sub>² + 2aΔx.</p>
${method}
<h3>Common mistakes</h3><ul class="zlist"><li>Forgetting to convert mi/h or km/h to m/s (1 mi/h = 0.44704 m/s; 1 km/h = 1/3.6 m/s).</li><li>Using +9.81 for an object moving up, or giving a car moving left a positive velocity.</li><li>Taking the wrong root: time must be positive, and ‘first crossing’ is the smaller root.</li><li>Using the total time for the second stage of a two-stage problem.</li><li>Taking the positive square root for a velocity that points down.</li></ul>
<h3>Learn it in Z-Physics 1</h3><ul class="zlist">
<li>${zl("#u1/topics","Unit 1 topics")}: read 1.1 Scalars and Vectors, 1.2 Displacement, Velocity, and Acceleration, 1.3 Representing Motion.</li>
<li>${zl("#u1/ex","Solved examples")} (new ones every tap), then ${zl("#u1/e","Easy")} → ${zl("#u1/m","Medium")} → ${zl("#u1/h","Advanced")} practice.</li>
<li>${zl("#u1/frq","Unit 1 free-response questions")} with scoring guides, and the ${zl("#u1/calc","calculator steps")} for solving quadratics.</li></ul>`,

vectors:`<h3>What these assessments test</h3><p>Breaking vectors into x and y components, adding and subtracting them, and rebuilding the answer as a magnitude and an angle. The same skill finds an <b>average acceleration vector</b> from two velocities.</p>
<h3>Key ideas</h3><ul class="zlist">
<li>A vector at angle θ (measured counterclockwise from +x): x = r cos θ, y = r sin θ. A negative angle is measured clockwise.</li>
<li><b>Tip-to-tail</b>: if you walk S and then D and end up at A, then S + D = A, so <b>D = A − S</b>. Subtract component by component.</li>
<li><b>Magnitude</b>: |D| = √(D<sub>x</sub>² + D<sub>y</sub>²). <b>Angle</b>: tan<sup>−1</sup>(D<sub>y</sub>/D<sub>x</sub>), then check the quadrant: if D<sub>x</sub> < 0, add 180°.</li>
<li><b>Average acceleration</b> a = (v<sub>f</sub> − v<sub>i</sub>)/Δt is a vector: subtract the velocity <i>vectors</i>, not the speeds. A bird can change direction at constant speed and still accelerate.</li>
<li>The sum of two vectors has a size between |A − B| and A + B.</li></ul>
<h3>Equations you need</h3>${eqn("R<sub>x</sub> = A<sub>x</sub> + B<sub>x</sub> &nbsp;·&nbsp; |R| = √(R<sub>x</sub>² + R<sub>y</sub>²) &nbsp;·&nbsp; θ = tan<sup>−1</sup>(R<sub>y</sub>/R<sub>x</sub>) &nbsp;·&nbsp; a<sub>avg</sub> = Δv/Δt")}
<div class="zcard"><b>Use a components table</b> (the way the class does it): one row per vector, columns x and y. Subtract the rows and the bottom row is your answer's components.</div>
<h3>Common mistakes</h3><ul class="zlist"><li>Calculator in radian mode.</li><li>Trusting tan⁻¹ when the vector points left (quadrants II and III need +180°).</li><li>Adding the two vectors when the question needs the difference.</li><li>Forgetting to convert feet to meters before combining.</li></ul>
<h3>Learn it in Z-Physics 1</h3><ul class="zlist"><li>${zl("#u1/topics","Unit 1 topics")}: 1.1 Scalars and Vectors and 1.5 Vectors and Motion in Two Dimensions.</li><li>${zl("#u1/calc","Calculator steps")}: degree mode, components, angle from components.</li><li>${zl("#u1/m","Medium")} and ${zl("#u1/h","Advanced")} practice sets.</li></ul>`,

proj:`<h3>What these quizzes test</h3><p>Projectiles launched at an angle from a height, off ramps and overpasses, and toward moving targets. You find flight time, apex, range, final velocity vectors, and displacement vectors between two points of the path.</p>
<h3>Key ideas</h3><ul class="zlist">
<li><b>Split the launch velocity</b>: v<sub>x</sub> = v cos θ (never changes), v<sub>iy</sub> = v sin θ (changes by −9.81 m/s every second).</li>
<li><b>Time is the link</b> between the horizontal and vertical motion, and between the projectile and anything else moving (a bus, a target).</li>
<li><b>Flight time</b>: solve y<sub>f</sub> = y<sub>i</sub> + v<sub>iy</sub>t − 4.905t² and keep the positive root.</li>
<li><b>Apex</b>: v<sub>y</sub> = 0. Height y = y<sub>i</sub> + v<sub>iy</sub>²/(2g); time t = v<sub>iy</sub>/g. The velocity at the apex is (v<sub>x</sub>, 0), not zero.</li>
<li><b>Final velocity</b> is a vector: combine v<sub>x</sub> with v<sub>fy</sub> (negative when falling) into magnitude @ angle.</li>
<li><b>Working backward</b>: given range, time and heights, v<sub>x</sub> = Δx/t and v<sub>iy</sub> comes from the vertical equation.</li>
<li>‘Half the flight time’ is the apex <b>only</b> when the projectile lands at its launch height.</li></ul>
<h3>Equations you need</h3>${eqn("x = v<sub>x</sub>t &nbsp;·&nbsp; y = y<sub>i</sub> + v<sub>iy</sub>t − ½gt² &nbsp;·&nbsp; v<sub>y</sub> = v<sub>iy</sub> − gt &nbsp;·&nbsp; v<sub>y</sub>² = v<sub>iy</sub>² − 2gΔy")}
${method}
<h3>Common mistakes</h3><ul class="zlist"><li>Using the full speed instead of a component.</li><li>Giving the apex velocity as zero.</li><li>Starting the apex-to-landing displacement at the launch point.</li><li>Forgetting the launch height (y<sub>i</sub>) or the target height (y<sub>f</sub>).</li></ul>
<h3>Learn it in Z-Physics 1</h3><ul class="zlist"><li>${zl("#u1/topics","Unit 1 topics")}: 1.5 Vectors and Motion in Two Dimensions.</li><li>${zl("#u1/ex","Solved examples")}, ${zl("#u1/h","Advanced practice")}, ${zl("#u1/frq","free response")} and the ${zl("#u1/test","Unit 1 test")}.</li><li>${zl("#u1/deck","Unit 1 study deck")}.</li></ul>`,
};
STUDY.review=`<h3>What this review covers</h3><p>Everything from the first nine weeks: 1D kinematics, free fall, vectors and projectiles, mostly conceptual with short calculations.</p>
<div class="zcard"><b>How to use it</b>: take the multiple choice first with no notes. For every miss, read the explanation, then open the study guide below for that topic and do three practice problems.</div>
<details class="zd"><summary>1D motion and free fall</summary><div>${STUDY.kin1d}</div></details>
<details class="zd"><summary>Vectors</summary><div>${STUDY.vectors}</div></details>
<details class="zd"><summary>Projectiles</summary><div>${STUDY.proj}</div></details>`;

/* ---------------- decks ---------------- */
const DECK={
measure:[["Nano (n)","10⁻⁹"],["Micro (μ)","10⁻⁶"],["Milli (m)","10⁻³"],["Centi (c)","10⁻²"],["Kilo (k)","10³"],["Mega (M)","10⁶"],["Giga (G)","10⁹"],["1 inch in centimeters","2.54 cm (exact)"],["Convert m³ to in³","Multiply by (1 in/0.0254 m)³ ≈ 61,024"],["Convert m² to in²","Multiply by (1 in/0.0254 m)² ≈ 1550"],["1 cm³ in m³","10⁻⁶ m³"],["Sig figs in 0.0007800","4 (leading zeros don't count; trailing zeros after the decimal do)"],["Sig figs rule for × and ÷","Keep the fewest sig figs of any factor"],["Density formula and SI unit","ρ = m/V, in kg/m³"],["Volume of a cylinder","V = πr²h (radius, not diameter)"],["Surface area of a box","2(LW + LH + WH)"]],
kin1d:[["Convert mi/h to m/s","× (1609.344 m/1 mi) × (1 h/3600 s), so 1 mi/h = 0.44704 m/s"],["Convert km/h to m/s","÷ 3.6"],["Acceleration ‘opposite to the motion’","Opposite sign to the velocity: the object is slowing down"],["Equation without time","v² = v<sub>i</sub>² + 2aΔx"],["Equation without final velocity","x = x<sub>i</sub> + v<sub>i</sub>t + ½at²"],["Acceleration at the top of a vertical throw","−9.81 m/s² (velocity is 0 for an instant)"],["When do two objects meet?","When x₁(t) = x₂(t) at the same t"],["Two thrown objects, same g: meeting time","t = initial gap ÷ closing (relative) speed; the t² terms cancel"],["Two cars with different accelerations meet…","…at the roots of a quadratic; the smaller positive root is the first crossing"],["Object thrown down vs thrown up at the same speed from a roof","They land 2v/g apart"],["Object thrown after a delay t<sub>d</sub>","Use (t − t<sub>d</sub>) in its equations"],["Two-stage motion","Stage 1's final position and velocity are stage 2's initial values"],["Average velocity with constant acceleration","(v<sub>i</sub> + v<sub>f</sub>)/2"],["Which sign for v when solving v² = …?","Pick the sign from the direction of motion (down = −)"]],
vectors:[["x component of r @ θ","r cos θ"],["y component of r @ θ","r sin θ"],["Magnitude from components","√(x² + y²)"],["Angle when x < 0","tan⁻¹(y/x) + 180°"],["Walk S, then D, end at A. Find D.","D = A − S (subtract components)"],["Average acceleration","a = (v<sub>f</sub> − v<sub>i</sub>)/Δt, subtracting vectors"],["Can you accelerate at constant speed?","Yes, by changing direction"],["Range of |A + B|","Between |A − B| and A + B"],["1 foot in meters","0.3048 m"],["Negative angle, e.g. −121.5°","Measured clockwise from +x (same as 238.5°)"]],
proj:[["Horizontal acceleration of a projectile","Zero: v<sub>x</sub> is constant"],["Vertical acceleration of a projectile","−9.81 m/s²"],["Velocity at the apex","(v<sub>x</sub>, 0): only the vertical part is zero"],["Time to apex","t = v<sub>iy</sub>/g"],["Apex height above launch","v<sub>iy</sub>²/(2g)"],["Flight time from a height","Positive root of y<sub>f</sub> = y<sub>i</sub> + v<sub>iy</sub>t − 4.905t²"],["Final velocity vector","Combine v<sub>x</sub> and v<sub>fy</sub>: magnitude √(v<sub>x</sub>² + v<sub>fy</sub>²) @ tan⁻¹(v<sub>fy</sub>/v<sub>x</sub>)"],["Launch speed from range and time","v<sub>x</sub> = Δx/t; v<sub>iy</sub> from the vertical equation"],["Projectile hits a moving bus: the link?","Same time t for both"],["Is half the flight time the apex?","Only if launch and landing heights are equal"],["Displacement from apex to landing","(x<sub>land</sub> − x<sub>apex</sub>, y<sub>land</sub> − y<sub>apex</sub>)"]],
};
DECK.review=[...DECK.kin1d.slice(0,8),...DECK.vectors.slice(0,5),...DECK.proj.slice(0,7)];

/* ---------------- extra multiple choice (beyond the assessment itself) ---------------- */
const Q=(topic,lvl,q,ch,ai,steps,why)=>({topic,lvl,q,ch,ai,steps,why:why||ch.map(()=>"")});
const MCX={
measure:[
 Q("Prefixes",1,"How many meters is 3.5 × 10⁷ micrometers?",["35 m","3.5 m","350 m","3.5 × 10¹³ m"],0,["1 μm = 10⁻⁶ m, so 3.5 × 10⁷ × 10⁻⁶ = 3.5 × 10¹ = 35 m"]),
 Q("Sig figs",1,"How many significant figures are in 0.004050 kg?",["3","4","6","7"],1,["Leading zeros never count. The zero between 4 and 5 counts, and the trailing zero after the decimal counts: 4, 0, 5, 0 → 4 sig figs."]),
 Q("Sig figs",2,"A plank is 2.4 m long and 0.305 m wide. What is its area with correct significant figures?",["0.732 m²","0.73 m²","0.7320 m²","0.7 m²"],1,["2.4 × 0.305 = 0.732; the answer keeps 2 sig figs (from 2.4): 0.73 m²."]),
 Q("Area conversion",2,"A floor has an area of 2.00 m². What is that in cm²?",["200 cm²","2.00 × 10⁴ cm²","2.00 × 10⁶ cm²","20.0 cm²"],1,["(100 cm/1 m)² = 10⁴, so 2.00 m² = 2.00 × 10⁴ cm²."],["Forgot to square the factor.","","Cubed the factor.",""]),
 Q("Volume conversion",2,"A tank holds 0.250 m³. How many cm³ is that?",["250 cm³","2.50 × 10³ cm³","2.50 × 10⁵ cm³","2.50 × 10⁷ cm³"],2,["(100 cm/m)³ = 10⁶, so 0.250 × 10⁶ = 2.50 × 10⁵ cm³."]),
 Q("Density",2,"A 12.0-kg block has a volume of 0.00450 m³. What is its density?",["2.67 × 10³ kg/m³","3.75 × 10⁻⁴ kg/m³","54.0 kg/m³","2.67 kg/m³"],0,["ρ = m/V = 12.0/0.00450 = 2670 kg/m³ = 2.67 × 10³ kg/m³"]),
 Q("Prefixes",2,"Which length is the largest?",["4 × 10⁻⁴ km","6 × 10⁸ nm","5 × 10⁵ μm","9 × 10⁻¹¹ Gm"],1,["In meters: 0.4 m, 0.6 m, 0.5 m and 0.09 m.","The largest is 6 × 10⁸ nm = 0.6 m."]),
],
kin1d:[
 Q("Signs",1,"A car moving left is slowing down. Taking right as positive, what are the signs of its velocity and acceleration?",["v −, a −","v −, a +","v +, a −","v +, a +"],1,["Moving left → v is negative.","Slowing down → a is opposite to v → a is positive."]),
 Q("Two objects",2,"A ball is dropped from a 60.0-m roof at the same instant another ball is thrown up from the ground at 20.0 m/s directly below. When do they meet?",["1.5 s","3.0 s","2.0 s","4.1 s"],1,["Both have the same g, so only relative motion matters.","Gap 60.0 m closes at 20.0 m/s: t = 60.0/20.0 = 3.0 s."]),
 Q("Apex",1,"At the highest point of a vertical throw, which is true?",["v = 0 and a = 0","v = 0 and a = 9.81 m/s² down","v = 9.81 m/s and a = 0","v and a both point up"],1,["Velocity is zero for an instant; gravity never turns off."]),
 Q("Unit conversion",1,"What is 72.0 km/h in m/s?",["20.0 m/s","259 m/s","7.20 m/s","32.2 m/s"],0,["72.0 ÷ 3.6 = 20.0 m/s"],["","Multiplied by 3.6 instead of dividing.","",""]),
 Q("Two-stage",3,"A rocket accelerates up at 15.0 m/s² for 4.00 s from rest, then coasts. How high does it go? (g = 9.81 m/s²)",["120 m","300 m","304 m","184 m"],2,["Stage 1: v = 60.0 m/s, h₁ = ½(15.0)(4.00)² = 120 m","Stage 2: h₂ = 60.0²/(2 · 9.81) = 183.5 m","Total: 120 + 183.5 = 304 m"],["Only stage 1.","","","Only stage 2."]),
],
vectors:[
 Q("Components",1,"A 50.0-m displacement points at 210°. What are its components?",["(−43.3, −25.0) m","(43.3, 25.0) m","(−25.0, −43.3) m","(25.0, −43.3) m"],0,["x = 50.0 cos 210° = −43.3 m; y = 50.0 sin 210° = −25.0 m (quadrant III)."]),
 Q("Quadrant",2,"A vector has components (−30, 40). What is its direction?",["−53.1°","126.9°","53.1°","233.1°"],1,["tan⁻¹(40/−30) = −53.1° on the calculator, but x < 0, so add 180°: 126.9°."],["The calculator answer without the quadrant check.","","Ignores both signs.",""]),
 Q("Avg acceleration",2,"A puck moving at 4.0 m/s east bounces off a wall and moves 4.0 m/s west. The contact lasts 0.10 s. What is the average acceleration?",["0","80 m/s² west","40 m/s² west","80 m/s² east"],1,["Δv = (−4.0) − (+4.0) = −8.0 m/s","a = −8.0/0.10 = −80 m/s², i.e. 80 m/s² west"],["Speed didn't change, but velocity did.","","Forgot the reversal doubles Δv.","Wrong direction."]),
 Q("Subtracting",2,"You walk A = (300, 0) m and want to end at B = (100, 200) m from the start. What second walk D do you need?",["(−200, 200) m","(400, 200) m","(200, −200) m","(100, 200) m"],0,["A + D = B → D = B − A = (100 − 300, 200 − 0) = (−200, 200) m"]),
],
proj:[
 Q("Apex",1,"A ball is launched at 20 m/s at 30°. What is its speed at the top of the path?",["0","10 m/s","17.3 m/s","20 m/s"],2,["At the top only v<sub>y</sub> = 0; v<sub>x</sub> = 20 cos 30° = 17.3 m/s."]),
 Q("Time link",2,"A stone is thrown horizontally at 12 m/s from a 45.0-m cliff. How far from the base does it land?",["36.4 m","540 m","12.0 m","25.4 m"],0,["t = √(2h/g) = √(90.0/9.81) = 3.03 s","x = 12 × 3.03 = 36.4 m"]),
 Q("Concept",1,"Two balls leave a table at the same moment: one is dropped and one is fired horizontally. Which lands first?",["The dropped ball","The fired ball","They land together","It depends on the speed"],2,["Vertical motion is identical (same height, v<sub>iy</sub> = 0, same g); horizontal motion doesn't affect fall time."]),
 Q("Final velocity",3,"A projectile leaves a 20.0-m platform at 15.0 m/s horizontally. What is its velocity just before landing?",["24.9 m/s @ −52.9°","19.8 m/s @ −90°","15.0 m/s @ 0°","34.8 m/s @ −52.9°"],0,["v<sub>fy</sub> = −√(2 · 9.81 · 20.0) = −19.8 m/s; v<sub>x</sub> = 15.0 m/s","|v| = √(15.0² + 19.8²) = 24.9 m/s; θ = tan⁻¹(−19.8/15.0) = −52.9°"]),
],
};
MCX.review=[...MCX.kin1d,...MCX.vectors,...MCX.proj];

/* ---------------- type-in practice generators ----------------
   each returns {q, ans:[{label, v, unit, tol?, angle?}], steps:[...]} */
const G={
measure:[
 ()=>{ const L=R(1.2,9.8,3), W=R(1.2,9.8,2), H=R(1.2,9.8,4); const Lnm=L*1e8, Wkm=W*1e-4, Hmm=H*1e2; const V=L*.1*W*.1*H*.1;
  return {q:`A box measures <b>${f(Lnm,4)} nm</b> by <b>${f(Wkm,3)} km</b> by <b>${f(Hmm,5)} mm</b>. Find its volume in m³ and in in³.`,
   ans:[{label:"Volume",v:V,unit:"m³"},{label:"Volume",v:V/0.0254**3,unit:"in³"}],
   steps:[`L = ${f(Lnm,4)} × 10⁻⁹ m = ${f(L*.1,4)} m;  W = ${f(Wkm,3)} × 10³ m = ${f(W*.1,3)} m;  H = ${f(Hmm,5)} × 10⁻³ m = ${f(H*.1,5)} m`,`V = LWH = ${f(V,6)} m³ → ${f(V,3)} m³ (3 sig figs, from the width)`,`× (1 in/0.0254 m)³ = ${f(V/0.0254**3,6)} in³ → ${f(V/0.0254**3,3)} in³`]}; },
 ()=>{ const r=R(15,45,2), h=R(40,90,2), per=P([750,900,1200,1500,1650]), m=R(150,600,1); const V=Math.PI*r*r*h, n=Math.floor(V/per), rho=n*m/1000/(V*1e-6);
  return {q:`A cylindrical bin has radius <b>${(r*10).toFixed(1)} mm</b> and height <b>${h.toFixed(2)} cm</b>. Each stored item needs <b>${per} cm³</b>, and each has a mass of <b>${m.toFixed(1)} g</b>. Find the volume in cm³, how many items fit, and the density of the filled bin in kg/m³ (items' mass only).`,
   ans:[{label:"Volume",v:V,unit:"cm³"},{label:"Items",v:n,unit:"",tol:0},{label:"Density",v:rho,unit:"kg/m³"}],
   steps:[`r = ${(r*10).toFixed(1)} mm = ${r.toFixed(2)} cm`,`V = πr²h = ${f(V,6)} cm³`,`Items = ${f(V,6)}/${per} = ${(V/per).toFixed(3)} → round down: ${n}`,`m = ${n} × ${m.toFixed(1)} g = ${f(n*m/1000,5)} kg;  V = ${f(V*1e-6,5)} m³`,`ρ = ${f(rho,5)} kg/m³`]}; },
 ()=>{ const P1=P([["Gm",1e9],["Mm",1e6],["km",1e3],["cm",1e-2],["mm",1e-3],["μm",1e-6],["nm",1e-9]]); const x=R(1.1,9.9,3), e=P([-3,-2,2,3,4]); const v=x*10**e;
  return {q:`Convert <b>${x.toFixed(3)} × 10<sup>${e}</sup> ${P1[0]}</b> to meters.`,ans:[{label:"Length",v:v*P1[1],unit:"m"}],steps:[`1 ${P1[0]} = ${P1[1]>=1?"10<sup>"+Math.round(Math.log10(P1[1]))+"</sup>":"10<sup>"+Math.round(Math.log10(P1[1]))+"</sup>"} m`,`${x.toFixed(3)} × 10<sup>${e}</sup> × 10<sup>${Math.round(Math.log10(P1[1]))}</sup> = ${f(v*P1[1],4)} m`]}; },
],
kin1d:[
 ()=>{ const vA=-R(150,250,1), aA=R(0.8,1.6,3), xA=R(600,1200,1), vB=R(120,180,1), aB=-R(1.2,2.2,3), xB=-R(50,300,1);
  const va=vA/3.6, vb=vB*1609.344/3600; const r=quad(.5*(aA-aB),va-vb,xA-xB); if(r.length<2||r[0]<0) return null; const t=r[0], x=xA+va*t+.5*aA*t*t;
  return {q:`Car A moves <b>left</b> at <b>${-vA} km/h</b> past marker <b>${xA}</b> m with acceleration <b>+${aA} m/s²</b>. At the same moment car B moves <b>right</b> at <b>${vB} mi/h</b> past marker <b>${xB}</b> m with acceleration <b>${aB} m/s²</b>. When and where do they first cross?`,
   ans:[{label:"Time",v:t,unit:"s"},{label:"Marker",v:x,unit:"m"}],
   steps:[`v<sub>A</sub> = −${-vA}/3.6 = ${f(va,5)} m/s;  v<sub>B</sub> = ${vB} × 0.44704 = ${f(vb,5)} m/s`,`Set x<sub>A</sub> = x<sub>B</sub>: ${f(.5*(aA-aB),4)}t² + (${f(va-vb,5)})t + ${f(xA-xB,5)} = 0`,`Smaller root: t = ${f(t,4)} s`,`x = ${xA} + (${f(va,5)})(${f(t,4)}) + ½(${aA})(${f(t,4)})² = ${f(x,4)} m`]}; },
 ()=>{ const h1=R(50,120,2), u1=R(5,15,2), h2=R(0.5,2,3), u2=R(40,90,2); const t=(h1-h2)/(u2+u1), y=h1-u1*t-.5*g*t*t; if(y<0) return null;
  return {q:`A ball is thrown <b>down</b> at <b>${u1} m/s</b> from <b>${h1} m</b>. At the same instant another is thrown <b>up</b> at <b>${u2} m/s</b> from <b>${h2} m</b> directly below. When and at what height do they pass?`,
   ans:[{label:"Time",v:t,unit:"s"},{label:"Height",v:y,unit:"m"}],steps:["The −4.905t² terms cancel: only the closing speed matters.",`t = (${h1} − ${h2})/(${u1} + ${u2}) = ${f(t,4)} s`,`y = ${h1} − ${u1}(${f(t,4)}) − 4.905(${f(t,4)})² = ${f(y,4)} m`]}; },
 ()=>{ const a=R(2,20,2), T=R(2,5,1), y0=R(0,1.5,2), v0=P([0,R(20,80,1)]); const y1=y0+v0*T+.5*a*T*T, v1=v0+a*T, ap=y1+v1*v1/(2*g);
  return {q:`A rocket-boosted ball leaves ${y0} m above the ground at <b>${v0} m/s</b> upward with a net upward acceleration of <b>${a} m/s²</b> for <b>${T} s</b>, then is in free fall. Find its speed at burnout and its maximum height.`,
   ans:[{label:"Burnout speed",v:v1,unit:"m/s"},{label:"Max height",v:ap,unit:"m"}],steps:[`v = ${v0} + ${a}(${T}) = ${f(v1,4)} m/s`,`y = ${y0} + ${v0}(${T}) + ½(${a})(${T})² = ${f(y1,5)} m`,`Free fall: y<sub>max</sub> = ${f(y1,5)} + ${f(v1,4)}²/(2 · 9.81) = ${f(ap,5)} m`]}; },
 ()=>{ const h=R(20,90,2), v=R(5,40,2); const t=quad(-.5*g,v,h)[1], vf=-Math.sqrt(v*v+2*g*h);
  return {q:`A stone is thrown <b>up</b> at <b>${v} m/s</b> from the edge of a <b>${h}-m</b> cliff. How long until it hits the ground below, and what is its velocity then?`,
   ans:[{label:"Time",v:t,unit:"s"},{label:"Velocity",v:vf,unit:"m/s"}],steps:[`0 = ${h} + ${v}t − 4.905t² → positive root t = ${f(t,4)} s`,`v = −√(${v}² + 2(9.81)(${h})) = ${f(vf,4)} m/s (negative: downward)`]}; },
],
vectors:[
 ()=>{ const S=R(800,2500,1), th=R(95,175,3), A=R(200,700,2), ta=-R(95,170,2); const Sm=S*0.3048, Sx=Sm*Math.cos(rad(th)), Sy=Sm*Math.sin(rad(th)), Ax=A*Math.cos(rad(ta)), Ay=A*Math.sin(rad(ta)), Dx=Ax-Sx, Dy=Ay-Sy;
  return {q:`A hiker walks <b>${S} ft</b> at <b>${th}°</b>, then is carried to a point <b>${A} m</b> at <b>${ta}°</b> from where she started. Find the displacement (magnitude and angle) of the carry.`,
   ans:[{label:"Magnitude",v:Math.hypot(Dx,Dy),unit:"m"},{label:"Angle",v:ang(Dx,Dy),unit:"°",angle:1}],
   steps:[`S = ${S} × 0.3048 = ${f(Sm,5)} m → (${f(Sx,5)}, ${f(Sy,5)})`,`A → (${f(Ax,5)}, ${f(Ay,5)})`,`D = A − S = (${f(Dx,5)}, ${f(Dy,5)})`,`|D| = ${f(Math.hypot(Dx,Dy),5)} m @ ${f(ang(Dx,Dy),4)}°`]}; },
 ()=>{ const v1=R(8,25,3), t1=R(5,60,3), v2=R(8,25,3), t2=-R(10,80,3), dt=R(0.2,1.5,3); const ax=(v2*Math.cos(rad(t2))-v1*Math.cos(rad(t1)))/dt, ay=(v2*Math.sin(rad(t2))-v1*Math.sin(rad(t1)))/dt;
  return {q:`A bird's velocity changes from <b>${v1} m/s @ ${t1}°</b> to <b>${v2} m/s @ ${t2}°</b> in <b>${dt} s</b>. Find its average acceleration vector.`,
   ans:[{label:"Magnitude",v:Math.hypot(ax,ay),unit:"m/s²"},{label:"Angle",v:ang(ax,ay),unit:"°",angle:1}],
   steps:[`Δv<sub>x</sub> = ${v2}cos(${t2}°) − ${v1}cos(${t1}°) = ${f(ax*dt,4)} m/s`,`Δv<sub>y</sub> = ${v2}sin(${t2}°) − ${v1}sin(${t1}°) = ${f(ay*dt,4)} m/s`,`a = Δv/Δt = (${f(ax,4)}, ${f(ay,4)}) m/s²`,`|a| = ${f(Math.hypot(ax,ay),4)} m/s² @ ${f(ang(ax,ay),4)}°`]}; },
 ()=>{ const a=R(10,60,1), ta=R(0,360,1), b=R(10,60,1), tb=R(0,360,1); const x=a*Math.cos(rad(ta))+b*Math.cos(rad(tb)), y=a*Math.sin(rad(ta))+b*Math.sin(rad(tb));
  return {q:`Add <b>A = ${a} m @ ${ta}°</b> and <b>B = ${b} m @ ${tb}°</b>.`,ans:[{label:"Magnitude",v:Math.hypot(x,y),unit:"m"},{label:"Angle",v:ang(x,y),unit:"°",angle:1}],
   steps:[`R<sub>x</sub> = ${f(x,4)} m, R<sub>y</sub> = ${f(y,4)} m`,`|R| = ${f(Math.hypot(x,y),4)} m; angle ${f(ang(x,y),4)}° (check the quadrant!)`]}; },
],
proj:[
 ()=>{ const y0=R(10,80,2), v=R(15,45,2), th=R(20,70,1); const vx=v*Math.cos(rad(th)), vy=v*Math.sin(rad(th)), ap=y0+vy*vy/(2*g), t=quad(-.5*g,vy,y0)[1], vfy=vy-g*t;
  return {q:`A projectile leaves a ledge <b>${y0} m</b> high at <b>${v} m/s</b> at <b>${th}°</b>. Find the apex height, the flight time and the final velocity (magnitude and angle).`,
   ans:[{label:"Apex",v:ap,unit:"m"},{label:"Flight time",v:t,unit:"s"},{label:"Final speed",v:Math.hypot(vx,vfy),unit:"m/s"},{label:"Final angle",v:ang(vx,vfy),unit:"°",angle:1}],
   steps:[`v<sub>x</sub> = ${f(vx,4)} m/s, v<sub>iy</sub> = ${f(vy,4)} m/s`,`Apex: ${y0} + ${f(vy,4)}²/19.62 = ${f(ap,4)} m`,`0 = ${y0} + ${f(vy,4)}t − 4.905t² → t = ${f(t,4)} s`,`v<sub>fy</sub> = ${f(vy,4)} − 9.81(${f(t,4)}) = ${f(vfy,4)} m/s → ${f(Math.hypot(vx,vfy),4)} m/s @ ${f(ang(vx,vfy),4)}°`]}; },
 ()=>{ const T=R(3,8,3), X=R(60,220,2), yi=R(0.5,2,3), yf=R(0.1,1.5,3); const vx=X/T, vy=(yf-yi+.5*g*T*T)/T;
  return {q:`A ball launched from <b>${yi} m</b> lands on a target <b>${X} m</b> away at <b>${yf} m</b> above the ground after <b>${T} s</b>. What was its launch velocity?`,
   ans:[{label:"Launch speed",v:Math.hypot(vx,vy),unit:"m/s"},{label:"Launch angle",v:ang(vx,vy),unit:"°",angle:1}],
   steps:[`v<sub>x</sub> = ${X}/${T} = ${f(vx,4)} m/s`,`${yf} = ${yi} + v<sub>iy</sub>(${T}) − 4.905(${T})² → v<sub>iy</sub> = ${f(vy,4)} m/s`,`v = ${f(Math.hypot(vx,vy),4)} m/s @ ${f(ang(vx,vy),4)}°`]}; },
 ()=>{ const y0=R(0.5,3,3), v=R(20,45,2), th=R(30,65,1); const vx=v*Math.cos(rad(th)), vy=v*Math.sin(rad(th)), t=quad(-.5*g,vy,y0)[1];
  return {q:`A stunt rider leaves a ramp <b>${y0} m</b> above the road at <b>${v} m/s</b> at <b>${th}°</b>. Find the flight time, maximum height and horizontal displacement.`,
   ans:[{label:"Flight time",v:t,unit:"s"},{label:"Max height",v:y0+vy*vy/(2*g),unit:"m"},{label:"Range",v:vx*t,unit:"m"}],
   steps:[`v<sub>x</sub> = ${f(vx,4)}, v<sub>iy</sub> = ${f(vy,4)} m/s`,`t = ${f(t,4)} s (positive root)`,`y<sub>max</sub> = ${f(y0+vy*vy/(2*g),4)} m`,`Δx = ${f(vx,4)} × ${f(t,4)} = ${f(vx*t,4)} m`]}; },
],
};
G.review=[...G.kin1d,...G.vectors,...G.proj];

window.DORAL_STUDY={STUDY,DECK,MCX,G};
})();
