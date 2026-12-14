/* Question bank: AP Physics 2 (units 9–15) and AP Physics C: E&M (units 8–13).
   Every answer is computed from the generated numbers; each wrong choice comes from a named mistake. */
(function(){
const {R,P,r}=ZP, N=v=>ZP.fmt(v,3), A=(...a)=>ZP.add(...a), Q=ZP.cq;
const k=8.99e9, e=1.6e-19, me=9.11e-31, mp=1.67e-27, eps=8.85e-12, mu=4*Math.PI*1e-7, h=6.63e-34, c=3e8, Rg=8.31, kB=1.38e-23, rad=d=>d*Math.PI/180;
const S=n=>ZP.fmt(n,3);
const p2=u=>"p2:"+u, em=u=>"em:"+u;

/* ===================== P2 UNIT 9: THERMODYNAMICS ===================== */
const T9=[p2(9)];
A(T9,1,"Ideal gas law",()=>{ const n=r(.5,3,1), VL=R(10,40), TC=R(10,90), T=TC+273, V=VL/1000, Pa=n*Rg*T/V;
 return {q:`${n} mol of an ideal gas fills a ${VL} L container at ${TC} °C. What is the pressure of the gas?`,a:Pa,u:"Pa",
 dis:[[n*Rg*TC/V,"The temperature must be in kelvin, not °C."],[n*Rg*T/VL,"The volume must be in m³: 1 L = 0.001 m³."],[n*kB*T/V,"With moles use R = 8.31 J/(mol·K); k<sub>B</sub> is for numbers of molecules."]],
 steps:[`Convert: T = ${TC} + 273 = ${T} K, V = ${VL} L = ${S(V)} m³.`,`P = nRT/V = ${n}·8.31·${T} ÷ ${S(V)} = <b>${N(Pa)} Pa</b>.`]}; });
A(T9,1,"Heat and specific heat",()=>{ const m=r(.2,3,1), dT=R(5,60), C=P([[4186,"water"],[900,"aluminum"],[385,"copper"],[450,"iron"]]), Qh=m*C[0]*dT;
 return {q:`How much heat is needed to raise the temperature of ${m} kg of ${C[1]} (c = ${C[0]} J/(kg·°C)) by ${dT} °C?`,a:Qh,u:"J",
 dis:[[C[0]*dT,"You left out the mass: Q = mcΔT."],[m*C[0]*(dT+273),"A temperature <i>change</i> is the same in °C and K; do not add 273."],[m*C[0]/dT,"Multiply by ΔT, do not divide."]],
 steps:[`Q = mcΔT = ${m}·${C[0]}·${dT} = <b>${N(Qh)} J</b>.`]}; });
A(T9,2,"First law of thermodynamics",()=>{ const Qh=R(200,900), Pk=R(100,300), dV=r(1,3,1), W=-Pk*1000*dV/1000, dU=Qh+W;
 return {q:`A gas absorbs ${Qh} J of heat while it expands at a constant pressure of ${Pk} kPa, increasing its volume by ${dV} L. Using ΔU = Q + W (W = work done <b>on</b> the gas), find the change in internal energy.`,a:dU,u:"J",
 dis:[[Qh-W,"The gas expands, so work done ON it is negative: W = −PΔV."],[Qh+Pk*1000*dV,"Convert liters to m³ (1 L = 10⁻³ m³) and remember W is negative for expansion."],[Qh,"The expansion work also changes the internal energy."]],
 steps:[`W = −PΔV = −(${Pk}×10³ Pa)(${dV}×10⁻³ m³) = ${N(W)} J (the gas does work, so work on it is negative).`,`ΔU = Q + W = ${Qh} + (${N(W)}) = <b>${N(dU)} J</b>.`]}; });
A(T9,2,"Kinetic theory",()=>{ const TC=R(-20,300), T=TC+273, K=1.5*kB*T;
 return {q:`What is the average translational kinetic energy of a molecule in an ideal gas at ${TC} °C?`,a:K,u:"J",
 dis:[[1.5*kB*TC,"Use kelvin: T = °C + 273."],[kB*T,"The average kinetic energy is (3/2)k<sub>B</sub>T, not k<sub>B</sub>T."],[1.5*Rg*T,"R is per mole; per molecule use k<sub>B</sub> = 1.38 × 10⁻²³ J/K."]],
 steps:[`T = ${T} K.`,`K<sub>avg</sub> = (3/2)k<sub>B</sub>T = 1.5·1.38×10⁻²³·${T} = <b>${N(K)} J</b>.`]}; });
A(T9,2,"Thermal equilibrium",()=>{ const m1=r(.1,1,2), m2=r(.1,1,2), T1=R(60,95), T2=R(5,30), Tf=(m1*T1+m2*T2)/(m1+m2);
 return {q:`${m1} kg of water at ${T1} °C is mixed with ${m2} kg of water at ${T2} °C in an insulated cup. What is the final temperature?`,a:Tf,u:"°C",
 dis:[[(T1+T2)/2,"A simple average only works for equal masses."],[(m2*T1+m1*T2)/(m1+m2),"The masses are swapped: each temperature is weighted by its own mass."],[T1-T2,"The final temperature is between the two starting temperatures."]],
 steps:[`Heat lost by the hot water = heat gained by the cold water: m₁c(T₁ − T) = m₂c(T − T₂).`,`T = (m₁T₁ + m₂T₂)/(m₁ + m₂) = (${m1}·${T1} + ${m2}·${T2})/${N(m1+m2)} = <b>${N(Tf)} °C</b>.`]}; });
A(T9,3,"Thermal conduction",()=>{ const kk=P([[0.8,"glass"],[0.04,"insulation"],[205,"aluminum"]]), A0=r(.5,3,1), L=r(.004,.1,3), dT=R(10,40), rate=kk[0]*A0*dT/L;
 return {q:`Heat conducts through a ${kk[1]} slab (k = ${kk[0]} W/(m·K)) of area ${A0} m² and thickness ${L} m. One side is ${dT} K hotter than the other. What is the rate of heat transfer?`,a:rate,u:"W",
 dis:[[kk[0]*A0*dT*L,"Divide by the thickness: Q/Δt = kAΔT/L."],[kk[0]*dT/L,"The rate is proportional to the area."],[kk[0]*A0*L/dT,"ΔT goes on top, L on the bottom."]],
 steps:[`Q/Δt = kAΔT/L = ${kk[0]}·${A0}·${dT} ÷ ${L} = <b>${N(rate)} W</b>.`]}; });
A(T9,3,"Combined gas law",()=>{ const P1=R(100,200), V1=R(2,10), T1C=R(0,40), P2=R(100,300), V2=R(2,12), T1=T1C+273, T2=P2*V2*T1/(P1*V1);
 return {q:`A gas sample at ${P1} kPa, ${V1} L and ${T1C} °C is changed to ${P2} kPa and ${V2} L. What is the new temperature in °C?`,a:T2-273,u:"°C",
 dis:[[P2*V2*T1C/(P1*V1),"Gas laws need kelvin; the ratio with °C is meaningless."],[T2,"That is the answer in kelvin. Subtract 273 for °C."],[P1*V1*T1/(P2*V2)-273,"The ratio is upside down: T₂ = T₁·(P₂V₂)/(P₁V₁)."]],
 steps:[`P₁V₁/T₁ = P₂V₂/T₂ with T₁ = ${T1} K.`,`T₂ = T₁·P₂V₂/(P₁V₁) = ${T1}·${P2}·${V2}/(${P1}·${V1}) = ${N(T2)} K = <b>${N(T2-273)} °C</b>.`]}; });
Q(T9,1,[["Second law","Heat flows by itself from…","a hotter object to a colder object.",[["a colder object to a hotter object.","That needs work (a refrigerator)."],["the object with more thermal energy to the one with less.","A large cool lake can have more thermal energy than a hot cup; temperature decides."],["either direction equally.","The second law says spontaneous heat flow is hot → cold."]],["Temperature difference, not total energy, sets the direction of heat flow."]],
 ["Temperature","Temperature is a measure of…","the average translational kinetic energy of the molecules.",[["the total energy of the object.","That is internal energy; it depends on the amount of substance."],["the heat in the object.","Heat is energy transferred, not stored."],["the speed of the fastest molecules.","It is an average over all molecules."]],["K<sub>avg</sub> = (3/2)k<sub>B</sub>T."]]]);
Q(T9,2,[["Isothermal process","An ideal gas expands isothermally. Which is true?","ΔU = 0, so the heat added equals the work done by the gas.",[["Q = 0.","That is an adiabatic process."],["Its pressure stays constant.","At constant T, PV is constant, so P decreases as V increases."],["Its internal energy increases.","Internal energy of an ideal gas depends only on T."]],["Ideal gas: U depends only on T, so ΔU = 0.","Then Q = −W: all the heat goes into work by the gas."]],
 ["Entropy","In an isolated system, the total entropy…","never decreases.",[["always stays constant.","It stays constant only for reversible processes."],["always decreases.","That would violate the second law."],["depends only on the temperature.","Entropy also depends on how energy is spread."]],["Second law: ΔS<sub>total</sub> ≥ 0 for an isolated system."]]]);
Q(T9,3,[["PV diagrams","On a PV diagram, the work done BY a gas during a process equals…","the area under the curve (positive for expansion).",[["the slope of the curve.","The slope is not work."],["the change in temperature.","Temperature is read from PV/nR."],["zero for every closed cycle.","For a cycle the net work is the enclosed area, usually not zero."]],["W<sub>by</sub> = ∫P dV = area under the curve."]]]);

/* ===================== ELECTROSTATICS: P2 UNIT 10, E&M UNITS 8–10 ===================== */
const ES=[p2(10),em(8)], EV=[p2(10),em(9)], EC=[p2(10),em(10)];
A(ES,1,"Coulomb's law",()=>{ const q1=R(1,9), q2=R(1,9), rc=R(2,30), d=rc/100, F=k*q1*1e-6*q2*1e-6/(d*d);
 return {q:`Two point charges, +${q1} μC and −${q2} μC, are ${rc} cm apart. What is the magnitude of the force between them?`,a:F,u:"N (attractive)",
 dis:[[k*q1*q2*1e-12/d,"The distance is squared in Coulomb's law."],[k*q1*q2*1e-12/(rc*rc),"Convert cm to m before squaring."],[k*q1*q2/(d*d),"μC means × 10⁻⁶ C for each charge."]],
 steps:[`F = k|q₁q₂|/r² = 8.99×10⁹·(${q1}×10⁻⁶)(${q2}×10⁻⁶)/(${d})² = <b>${N(F)} N</b>.`,`Opposite signs: the force is attractive.`]}; });
A(ES,1,"Electric field of a point charge",()=>{ const q=R(1,20), rc=R(5,50), d=rc/100, E=k*q*1e-9/(d*d);
 return {q:`What is the electric field ${rc} cm from a point charge of +${q} nC?`,a:E,u:"N/C (away from the charge)",
 dis:[[k*q*1e-9/d,"Field of a point charge falls off as 1/r²."],[k*q*1e-6/(d*d),"nC is 10⁻⁹ C, not 10⁻⁶ C."],[q*1e-9/(d*d),"Remember the constant k = 8.99 × 10⁹ N·m²/C²."]],
 steps:[`E = kq/r² = 8.99×10⁹·${q}×10⁻⁹/(${d})² = <b>${N(E)} N/C</b>, pointing away from a positive charge.`]}; });
A(ES,2,"Force and acceleration in a field",()=>{ const E=R(1,9)*1e3, F=e*E, a=F/me;
 return {q:`An electron is placed in a uniform electric field of ${N(E)} N/C. What is the magnitude of its acceleration?`,a:a,u:"m/s² (opposite to E)",
 dis:[[e*E/mp,"That uses the proton mass; the electron is 1836 times lighter."],[F,"That is the force qE; divide by the mass."],[E/me,"Multiply by the charge: F = qE."]],
 steps:[`F = qE = 1.6×10⁻¹⁹·${N(E)} = ${N(F)} N.`,`a = F/m = ${N(F)} ÷ 9.11×10⁻³¹ = <b>${N(a)} m/s²</b>, opposite to E because the electron is negative.`]}; });
A(ES,3,"Field from two charges",()=>{ const q1=R(2,8), q2=R(2,8), dc=R(10,40), d=dc/100, x=d/2, E1=k*q1*1e-9/(x*x), E2=k*q2*1e-9/(x*x), Enet=Math.abs(E1-E2);
 return {q:`Charges +${q1} nC and +${q2} nC are ${dc} cm apart. What is the magnitude of the net electric field at the midpoint?`,a:Enet,u:"N/C",
 dis:[[E1+E2,"Between two positive charges the fields point in opposite directions, so they subtract."],[k*Math.abs(q1-q2)*1e-9/(d*d),"Use the distance from each charge to the midpoint, d/2."],[Enet/4,"At the midpoint r = d/2, which makes each field 4 times larger than at d."]],
 steps:[`Each charge is r = ${N(x)} m from the midpoint.`,`E₁ = ${N(E1)} N/C (pointing away from q₁), E₂ = ${N(E2)} N/C (pointing away from q₂): opposite directions.`,`|E<sub>net</sub>| = |E₁ − E₂| = <b>${N(Enet)} N/C</b>.`]}; });
A(EV,1,"Electric potential of a point charge",()=>{ const q=R(1,20), rc=R(5,60), d=rc/100, V=k*q*1e-9/d;
 return {q:`What is the electric potential ${rc} cm from a +${q} nC point charge (V = 0 far away)?`,a:V,u:"V",
 dis:[[k*q*1e-9/(d*d),"Potential falls off as 1/r, not 1/r² (that is the field)."],[k*q*1e-9/rc,"Convert cm to m."],[-V,"A positive charge creates a positive potential."]],
 steps:[`V = kq/r = 8.99×10⁹·${q}×10⁻⁹ ÷ ${d} = <b>${N(V)} V</b>.`]}; });
A(EV,2,"Accelerating through a potential difference",()=>{ const V=R(50,2000), v=Math.sqrt(2*e*V/me);
 return {q:`An electron starts from rest and is accelerated through a potential difference of ${V} V. What is its final speed?`,a:v,u:"m/s",
 dis:[[Math.sqrt(2*e*V/mp),"That uses the proton mass."],[e*V/me,"Energy: qΔV = ½mv², so take a square root."],[Math.sqrt(e*V/me),"Kinetic energy is ½mv²: v = √(2qΔV/m)."]],
 steps:[`Energy conservation: qΔV = ½mv².`,`v = √(2qΔV/m) = √(2·1.6×10⁻¹⁹·${V}/9.11×10⁻³¹) = <b>${N(v)} m/s</b>.`]}; });
A(EV,2,"Uniform field and potential difference",()=>{ const V=R(6,240), dmm=R(2,20), E=V/(dmm/1000), q=R(1,9), W=q*1e-6*V;
 return {q:`Two parallel plates ${dmm} mm apart have a potential difference of ${V} V. What is the electric field between them?`,a:E,u:"V/m",
 dis:[[V/dmm,"Convert mm to m."],[V*dmm/1000,"E = ΔV/d: divide, don't multiply."],[W,"That is the work to move a charge; the field is ΔV/d."]],
 steps:[`E = ΔV/d = ${V} ÷ ${dmm/1000} = <b>${N(E)} V/m</b>.`]}; });
A(EV,3,"Work and potential energy",()=>{ const q=R(1,9), Va=R(-50,200), Vb=Va+R(20,300)*P([1,-1]), W=q*1e-6*(Vb-Va);
 return {q:`How much work must an external agent do to move a +${q} μC charge slowly from a point at ${Va} V to a point at ${Vb} V?`,a:W,u:"J",
 dis:[[-W,"External work = qΔV = q(V<sub>final</sub> − V<sub>initial</sub>); the sign is reversed."],[q*1e-6*(Va+Vb),"Use the difference of potentials, not the sum."],[q*(Vb-Va),"μC is 10⁻⁶ C."]],
 steps:[`W<sub>ext</sub> = qΔV = ${q}×10⁻⁶·(${Vb} − ${Va}) = <b>${N(W)} J</b>.`]}; });
A(EC,1,"Parallel-plate capacitor",()=>{ const Acm=R(20,400), dmm=r(.5,5,1), V=R(5,50), C=eps*(Acm/1e4)/(dmm/1000), Qc=C*V;
 return {q:`A parallel-plate capacitor has plates of area ${Acm} cm² separated by ${dmm} mm of air and is connected to a ${V} V battery. How much charge is on each plate?`,a:Qc,u:"C",
 dis:[[C,"That is the capacitance; Q = CV."],[eps*Acm*V/(dmm/1000),"Convert cm² to m²: divide by 10⁴."],[eps*(Acm/1e4)*V*(dmm/1000),"C = ε₀A/d: divide by the separation."]],
 steps:[`C = ε₀A/d = 8.85×10⁻¹²·${Acm/1e4} ÷ ${dmm/1000} = ${N(C)} F.`,`Q = CV = <b>${N(Qc)} C</b>.`]}; });
A(EC,2,"Energy in a capacitor",()=>{ const C=R(2,470), V=R(3,60), U=.5*C*1e-6*V*V;
 return {q:`A ${C} μF capacitor is charged to ${V} V. How much energy does it store?`,a:U,u:"J",
 dis:[[C*1e-6*V*V,"Stored energy is ½CV²."],[.5*C*1e-6*V,"The voltage is squared."],[.5*C*V*V,"μF is 10⁻⁶ F."]],
 steps:[`U = ½CV² = 0.5·${C}×10⁻⁶·${V}² = <b>${N(U)} J</b>.`]}; });
A([p2(11),em(10)],3,"Capacitors in series and parallel",()=>{ const C1=R(2,12), C2=R(2,12), C3=R(2,12), par=C2+C3, eq=1/(1/C1+1/par);
 return {q:`C₁ = ${C1} μF is in series with a parallel pair C₂ = ${C2} μF and C₃ = ${C3} μF. What is the equivalent capacitance?`,a:eq,u:"μF",
 dis:[[C1+C2+C3,"Series capacitors combine like parallel resistors (reciprocals)."],[1/(1/C1+1/C2+1/C3),"C₂ and C₃ are in parallel, so they ADD first."],[C1+1/(1/C2+1/C3),"Capacitors are the opposite of resistors: parallel adds, series uses reciprocals."]],
 steps:[`Parallel: C₂₃ = ${C2} + ${C3} = ${par} μF.`,`Series with C₁: 1/C = 1/${C1} + 1/${par} → C = <b>${N(eq)} μF</b>.`]}; });
Q(ES,1,[["Charging","A neutral metal sphere is touched by a negatively charged rod. Afterward the sphere is…","negative, because electrons moved from the rod to the sphere.",[["positive, because protons moved to the rod.","Protons are fixed in the nuclei; only electrons move."],["still neutral.","Contact transfers charge."],["negative, because protons left the sphere.","Electrons move, not protons."]],["In solids only electrons move. Charge is conserved."]],
 ["Field lines","Electric field lines…","point away from positive charges and toward negative charges, and never cross.",[["point toward positive charges.","They show the force on a positive test charge."],["can cross where two fields meet.","The field has one direction at each point."],["show the path every charge follows.","They show the force direction, not the path."]],["E points the way a positive test charge would be pushed."]]]);
Q(ES,2,[["Inverse square","If the distance between two charges is tripled, the force between them becomes…","1/9 as large.",[["1/3 as large.","F ∝ 1/r²."],["3 times as large.","Force decreases with distance."],["9 times as large.","The force gets smaller, not larger."]],["F ∝ 1/r²: (1/3)² = 1/9."]],
 ["Conductors","In electrostatic equilibrium, the electric field inside a solid conductor is…","zero.",[["the same as just outside.","Free charges move until the interior field is zero."],["largest at the center.","Any field would make the charges move."],["directed toward the surface.","No field remains inside in equilibrium."]],["Free electrons rearrange until they feel no force: E = 0 inside."]]]);
Q([p2(10),em(9)],2,[["Equipotentials","A charge moves along an equipotential surface. The work done by the electric field is…","zero.",[["qE times the distance.","The field is perpendicular to the path."],["positive for a positive charge.","ΔV = 0, so W = 0."],["negative for a negative charge.","W = −qΔV = 0 regardless of sign."]],["W = −qΔV and ΔV = 0 on an equipotential."]]]);

/* ===================== E&M-only: Gauss, continuous charges, potential from E ===================== */
A([em(8)],1,"Gauss's law: flux",()=>{ const q=R(1,50), Phi=q*1e-9/eps;
 return {q:`A closed surface encloses a net charge of +${q} nC. What is the electric flux through the surface?`,a:Phi,u:"N·m²/C",
 dis:[[q*1e-9*eps,"Φ = q<sub>enc</sub>/ε₀: divide by ε₀."],[k*q*1e-9,"That is kq; Gauss's law uses 1/ε₀ = 4πk."],[q/eps,"nC is 10⁻⁹ C."]],
 steps:[`Φ = q<sub>enc</sub>/ε₀ = ${q}×10⁻⁹ ÷ 8.85×10⁻¹² = <b>${N(Phi)} N·m²/C</b>. The shape of the surface does not matter.`]}; });
A([em(8)],2,"Field of a line of charge",()=>{ const lam=R(1,20), rc=R(2,40), r0=rc/100, E=lam*1e-9/(2*Math.PI*eps*r0);
 return {q:`A very long wire carries a uniform charge density of ${lam} nC/m. Use Gauss's law to find the field ${rc} cm from the wire.`,a:E,u:"N/C",
 dis:[[lam*1e-9/(4*Math.PI*eps*r0*r0),"That is a point-charge field. A line gives E = λ/(2πε₀r), falling off as 1/r."],[lam*1e-9/(2*Math.PI*eps*rc),"Convert cm to m."],[lam*1e-9/(eps*r0),"The Gaussian cylinder's side area is 2πrL."]],
 steps:[`Gaussian cylinder of radius r and length L: E(2πrL) = λL/ε₀.`,`E = λ/(2πε₀r) = ${lam}×10⁻⁹/(2π·8.85×10⁻¹²·${r0}) = <b>${N(E)} N/C</b>.`]}; });
A([em(8)],3,"Field inside a charged sphere",()=>{ const Q0=R(2,40), Rc=R(5,20), rc=R(1,Rc-1), Rm=Rc/100, rm=rc/100, E=k*Q0*1e-9*rm/Rm**3;
 return {q:`A solid insulating sphere of radius ${Rc} cm has a total charge of ${Q0} nC spread uniformly through its volume. What is the field ${rc} cm from the center?`,a:E,u:"N/C",
 dis:[[k*Q0*1e-9/(rm*rm),"Only the charge inside radius r counts: q<sub>enc</sub> = Q(r/R)³."],[k*Q0*1e-9/(Rm*Rm),"That is the field at the surface."],[0,"The field is zero inside a CONDUCTOR, not inside a uniformly charged insulator."]],
 steps:[`Inside: q<sub>enc</sub> = Q(r/R)³, so E(4πr²) = q<sub>enc</sub>/ε₀ gives E = kQr/R³.`,`E = 8.99×10⁹·${Q0}×10⁻⁹·${rm}/(${Rm})³ = <b>${N(E)} N/C</b>.`]}; });
A([em(9)],2,"Potential energy of two charges",()=>{ const q1=R(1,9), q2=R(1,9), rc=R(2,30), U=k*q1*1e-6*(-q2)*1e-6/(rc/100);
 return {q:`What is the electric potential energy of a +${q1} μC charge and a −${q2} μC charge ${rc} cm apart?`,a:U,u:"J",
 dis:[[-U,"Opposite charges have negative potential energy."],[U/(rc/100),"Potential energy uses 1/r, not 1/r²."],[k*q1*q2*1e-12/rc*-1,"Convert cm to m."]],
 steps:[`U = kq₁q₂/r = 8.99×10⁹(${q1}×10⁻⁶)(−${q2}×10⁻⁶)/${rc/100} = <b>${N(U)} J</b>.`]}; });
A([em(9)],3,"Potential from a varying field",()=>{ const a=R(100,900), x1=r(.1,.5,1), x2=x1+r(.2,1,1), dV=-a/2*(x2*x2-x1*x1);
 return {q:`Along the x-axis the electric field is E = ${a}x N/C (x in m), pointing in +x. What is V(${x2}) − V(${x1})?`,a:dV,u:"V",
 dis:[[-dV,"ΔV = −∫E dx: the potential DROPS in the direction of the field."],[-a*(x2-x1),"E changes with x, so integrate: ∫ax dx = ax²/2."],[-a*(x2*x2-x1*x1),"∫ax dx = ½ax², don't forget the ½."]],
 steps:[`ΔV = −∫<sub>${x1}</sub><sup>${x2}</sup> ${a}x dx = −${a}/2·(${x2}² − ${x1}²) = <b>${N(dV)} V</b>.`]}; });
A([em(10)],2,"Dielectrics",()=>{ const C0=R(5,50), kap=P([2.1,3.4,4.7,5.6]), V=R(10,50), C=kap*C0;
 return {q:`A ${C0} pF capacitor is filled with a dielectric of constant κ = ${kap} while connected to a ${V} V battery. What is the new charge on the plates?`,a:C*V,u:"pC",
 dis:[[C0*V,"The dielectric multiplies C by κ, and the battery keeps V fixed, so Q grows."],[C0*V/kap,"Q = κC₀V; the charge increases."],[C*V*V/2,"Q = CV; ½CV² is energy."]],
 steps:[`C = κC₀ = ${kap}·${C0} = ${N(C)} pF.`,`Battery connected: V stays ${V} V. Q = CV = <b>${N(C*V)} pC</b>.`]}; });
Q([em(8)],3,[["Gaussian surfaces","Gauss's law gives the field easily only when…","the charge distribution has symmetry (spherical, cylindrical or planar).",[["the surface is a sphere.","The SURFACE can be any shape; symmetry makes E constant on it."],["the enclosed charge is zero.","Then the flux is zero, but E need not be."],["the field is uniform everywhere.","Symmetric fields need not be uniform."]],["Symmetry lets E come out of the flux integral."]]]);

/* ===================== CIRCUITS: P2 UNIT 11, E&M UNIT 11 ===================== */
const CI=[p2(11),em(11)];
A(CI,1,"Ohm's law",()=>{ const V=R(3,24), Rr=R(2,100), I=V/Rr;
 return {q:`A ${Rr} Ω resistor is connected to a ${V} V battery. What current flows?`,a:I,u:"A",
 dis:[[V*Rr,"I = V/R, not V·R."],[Rr/V,"The ratio is upside down."],[V*V/Rr,"That is the power V²/R."]],steps:[`I = V/R = ${V}/${Rr} = <b>${N(I)} A</b>.`]}; });
A(CI,1,"Series circuit",()=>{ const V=R(6,24), R1=R(2,30), R2=R(2,30), I=V/(R1+R2);
 return {q:`Resistors of ${R1} Ω and ${R2} Ω are in series with a ${V} V battery. What is the voltage across the ${R1} Ω resistor?`,a:I*R1,u:"V",
 dis:[[V,"In series the battery voltage is shared, not repeated."],[V/2,"The voltage splits in proportion to the resistances."],[I*R2,"That is the voltage across the other resistor."]],
 steps:[`R<sub>eq</sub> = ${R1} + ${R2} = ${R1+R2} Ω; I = ${V}/${R1+R2} = ${N(I)} A.`,`V₁ = IR₁ = <b>${N(I*R1)} V</b>.`]}; });
A(CI,2,"Parallel resistors",()=>{ const R1=R(2,40), R2=R(2,40), eq=R1*R2/(R1+R2), V=R(6,24);
 return {q:`${R1} Ω and ${R2} Ω resistors are in parallel across a ${V} V battery. What current does the battery supply?`,a:V/eq,u:"A",
 dis:[[V/(R1+R2),"Parallel resistances do not add; use reciprocals."],[V/R1,"That is only the current in one branch."],[V*eq,"I = V/R<sub>eq</sub>."]],
 steps:[`1/R<sub>eq</sub> = 1/${R1} + 1/${R2} → R<sub>eq</sub> = ${N(eq)} Ω.`,`I = V/R<sub>eq</sub> = <b>${N(V/eq)} A</b> (= ${N(V/R1)} + ${N(V/R2)}).`]}; });
A(CI,3,"Combination circuit",()=>{ const V=R(6,24), R1=R(2,20), R2=R(4,30), R3=R2+R(2,12), p=R2*R3/(R2+R3), I=V/(R1+p), I2=I*p/R2;
 return {q:`R₁ = ${R1} Ω is in series with the parallel pair R₂ = ${R2} Ω and R₃ = ${R3} Ω, connected to ${V} V. What is the current through R₂?`,a:I2,u:"A",
 dis:[[I,"That is the total current; it splits between R₂ and R₃."],[V/R2,"R₂ does not get the full battery voltage; R₁ takes some."],[I*R2/(R2+R3),"More current takes the SMALLER resistance: I₂ = I·R₃/(R₂ + R₃), not I·R₂/(R₂ + R₃)."]],
 steps:[`R₂₃ = ${N(p)} Ω, R<sub>eq</sub> = ${N(R1+p)} Ω, I = ${N(I)} A.`,`V₂₃ = I·R₂₃ = ${N(I*p)} V, so I₂ = V₂₃/R₂ = <b>${N(I2)} A</b>.`]}; });
A(CI,2,"Electric power",()=>{ const V=P([120,230,12,9]), Wt=R(5,1500), Rr=V*V/Wt;
 return {q:`A device is rated ${Wt} W at ${V} V. What is its resistance when operating?`,a:Rr,u:"Ω",
 dis:[[Wt/V,"That is the current I = P/V."],[V/Wt,"Use P = V²/R → R = V²/P."],[Wt/(V*V),"The ratio is upside down."]],
 steps:[`P = V²/R → R = V²/P = ${V}²/${Wt} = <b>${N(Rr)} Ω</b>.`]}; });
A(CI,2,"Resistivity",()=>{ const L=r(1,50,1), dmm=r(.2,2,1), rho=P([[1.68e-8,"copper"],[2.65e-8,"aluminum"],[1.1e-6,"nichrome"]]), A0=Math.PI*(dmm/2000)**2, Rr=rho[0]*L/A0;
 return {q:`What is the resistance of a ${L} m long ${rho[1]} wire (ρ = ${N(rho[0])} Ω·m) with a diameter of ${dmm} mm?`,a:Rr,u:"Ω",
 dis:[[rho[0]*L/(Math.PI*(dmm/1000)**2),"Area uses the RADIUS: r = d/2."],[rho[0]*A0/L,"R = ρL/A: length on top."],[rho[0]*L/(dmm/1000),"Divide by the cross-sectional area, not the diameter."]],
 steps:[`A = π(d/2)² = π(${dmm/2000})² = ${N(A0)} m².`,`R = ρL/A = <b>${N(Rr)} Ω</b>.`]}; });
A(CI,3,"Internal resistance",()=>{ const emf=R(6,24), ri=r(.2,2,1), Rr=R(2,20), I=emf/(Rr+ri), Vt=emf-I*ri;
 return {q:`A battery with emf ${emf} V and internal resistance ${ri} Ω is connected to a ${Rr} Ω resistor. What is the terminal voltage?`,a:Vt,u:"V",
 dis:[[emf,"The internal resistance uses up some voltage when current flows."],[emf*ri/(Rr+ri),"That is the voltage lost inside the battery."],[emf-emf/Rr*ri,"Find I with the TOTAL resistance R + r, not R alone."]],
 steps:[`I = ε/(R + r) = ${emf}/${N(Rr+ri)} = ${N(I)} A.`,`V<sub>terminal</sub> = ε − Ir = <b>${N(Vt)} V</b>.`]}; });
A([em(11)],3,"RC charging",()=>{ const Rk=R(1,100), C=R(1,100), V=R(5,20), tau=Rk*1e3*C*1e-6, t=r(.3,2,1)*tau, q=C*V*(1-Math.exp(-t/tau));
 return {q:`A ${C} μF capacitor charges through a ${Rk} kΩ resistor from a ${V} V battery, starting uncharged. What is its charge after ${N(t)} s?`,a:q,u:"μC",
 dis:[[C*V*Math.exp(-t/tau),"e^(−t/RC) describes the DECAY; charging uses 1 − e^(−t/RC)."],[C*V,"That is the final charge; it takes many time constants to get there."],[C*V*(1-Math.exp(-t/(Rk*C))),"τ = RC in seconds: kΩ × μF = 10³ × 10⁻⁶."]],
 steps:[`τ = RC = ${Rk}×10³·${C}×10⁻⁶ = ${N(tau)} s.`,`q = CV(1 − e<sup>−t/τ</sup>) = ${C}·${V}(1 − e<sup>−${N(t/tau)}</sup>) = <b>${N(q)} μC</b>.`]}; });
A([p2(11)],2,"Capacitor at steady state",()=>{ const V=R(6,24), R1=R(2,20), R2=R(2,20), Vc=V*R2/(R1+R2);
 return {q:`A ${V} V battery, R₁ = ${R1} Ω and R₂ = ${R2} Ω are in series; a capacitor is connected in parallel with R₂. After a long time, what is the voltage across the capacitor?`,a:Vc,u:"V",
 dis:[[V,"The capacitor is across R₂ only, so it gets R₂'s share."],[0,"At steady state no current flows INTO the capacitor, but current still flows through R₁ and R₂."],[V*R1/(R1+R2),"That is the voltage across R₁."]],
 steps:[`Long after: no current through the capacitor branch, so I = ${V}/${R1+R2} A through R₁ and R₂.`,`V<sub>C</sub> = V<sub>R₂</sub> = IR₂ = <b>${N(Vc)} V</b>.`]}; });
Q(CI,1,[["Current","In a single-loop circuit, the current…","is the same at every point of the loop.",[["is used up by each resistor.","Charge is conserved; energy is transferred, not current."],["is largest next to the positive terminal.","Current is the same everywhere in series."],["flows only through the resistors.","It flows through every part of the loop."]],["Charge conservation (junction rule): no charge piles up in a wire."]],
 ["Adding a branch","A third identical bulb is added in parallel to two bulbs already in parallel with an ideal battery. The brightness of the first two bulbs…","stays the same.",[["decreases.","Each parallel branch keeps the full battery voltage."],["increases.","Their voltage and current are unchanged."],["drops to zero.","The new branch doesn't short them."]],["Each branch of an ideal battery gets the full emf.","The battery supplies more total current."]]]);
Q(CI,2,[["Kirchhoff's loop rule","The sum of the potential changes around any closed loop is zero because…","energy is conserved.",[["charge is conserved.","That is the junction rule."],["current is the same everywhere.","Not true in branched circuits."],["resistors use up voltage.","Voltage is a potential difference, not a substance."]],["A charge returning to its starting point has the same potential energy."]]]);

/* ===================== MAGNETISM: P2 UNIT 12, E&M UNITS 12–13 ===================== */
const MG=[p2(12),em(12)], IN=[p2(12),em(13)];
A(MG,1,"Force on a moving charge",()=>{ const v=R(1,9)*1e5, B=r(.05,1.5,2), th=P([30,45,60,90]), F=e*v*B*Math.sin(rad(th));
 return {q:`A proton moves at ${N(v)} m/s at ${th}° to a ${B} T magnetic field. What is the magnetic force on it?`,a:F,u:"N",
 dis:[[e*v*B*Math.cos(rad(th)),"F = qvB sinθ, with θ between v and B."],[e*v*B,th===90?"":"Include sin θ."],[v*B*Math.sin(rad(th)),"Multiply by the charge 1.6 × 10⁻¹⁹ C."]].filter(d=>d[1]),
 steps:[`F = qvB sinθ = 1.6×10⁻¹⁹·${N(v)}·${B}·sin ${th}° = <b>${N(F)} N</b>.`]}; });
A(MG,2,"Radius of circular motion",()=>{ const v=R(1,9)*1e6, B=r(.01,.5,2), rr=me*v/(e*B);
 return {q:`An electron moves at ${N(v)} m/s perpendicular to a ${B} T field. What is the radius of its circular path?`,a:rr,u:"m",
 dis:[[mp*v/(e*B),"That uses the proton mass."],[e*B/(me*v),"The ratio is upside down: r = mv/(qB)."],[me*v*v/(e*B),"From qvB = mv²/r, one v cancels: r = mv/(qB)."]],
 steps:[`qvB = mv²/r → r = mv/(qB) = 9.11×10⁻³¹·${N(v)}/(1.6×10⁻¹⁹·${B}) = <b>${N(rr)} m</b>.`]}; });
A(MG,1,"Force on a current-carrying wire",()=>{ const I=R(1,20), L=r(.1,2,1), B=r(.05,1,2), F=I*L*B;
 return {q:`A ${L} m wire carrying ${I} A is perpendicular to a ${B} T field. What is the force on it?`,a:F,u:"N",
 dis:[[I*B/L,"F = ILB: multiply by the length."],[F/2,"No factor of ½."],[I*L/B,"Multiply by B."]],steps:[`F = ILB sin 90° = ${I}·${L}·${B} = <b>${N(F)} N</b>.`]}; });
A(MG,2,"Field of a long straight wire",()=>{ const I=R(1,50), rc=R(1,30), B=mu*I/(2*Math.PI*rc/100);
 return {q:`What is the magnetic field ${rc} cm from a long straight wire carrying ${I} A?`,a:B,u:"T",
 dis:[[mu*I/(2*Math.PI*rc),"Convert cm to m."],[mu*I/(2*Math.PI*(rc/100)**2),"The field of a wire falls off as 1/r."],[mu*I/(rc/100),"B = μ₀I/(2πr): include 2π."]],
 steps:[`B = μ₀I/(2πr) = 4π×10⁻⁷·${I}/(2π·${rc/100}) = <b>${N(B)} T</b>.`]}; });
A([em(12)],2,"Solenoid",()=>{ const nT=R(200,2000), L=r(.1,.5,1), I=r(.5,5,1), B=mu*nT/L*I;
 return {q:`A solenoid ${L} m long has ${nT} turns and carries ${I} A. What is the field inside?`,a:B,u:"T",
 dis:[[mu*nT*I,"n is turns PER METER: n = N/L."],[mu*nT*I/(2*Math.PI*L),"That mixes in the wire formula; inside a solenoid B = μ₀nI."],[mu*nT/L,"Multiply by the current."]],
 steps:[`n = N/L = ${nT}/${L} = ${N(nT/L)} turns/m.`,`B = μ₀nI = <b>${N(B)} T</b>.`]}; });
A([em(12)],3,"Force between parallel wires",()=>{ const I1=R(2,30), I2=R(2,30), dc=R(1,20), F=mu*I1*I2/(2*Math.PI*dc/100);
 return {q:`Two long parallel wires ${dc} cm apart carry ${I1} A and ${I2} A in the same direction. What is the force per meter between them?`,a:F,u:"N/m (attractive)",
 dis:[[mu*I1*I2/(2*Math.PI*dc),"Convert cm to m."],[mu*(I1+I2)/(2*Math.PI*dc/100),"Multiply the currents: F/L = μ₀I₁I₂/(2πd)."],[mu*I1*I2/(dc/100)**2,"The force per length goes as 1/d."]],
 steps:[`F/L = μ₀I₁I₂/(2πd) = 4π×10⁻⁷·${I1}·${I2}/(2π·${dc/100}) = <b>${N(F)} N/m</b>. Same direction: attract.`]}; });
A(IN,2,"Faraday's law",()=>{ const Nt=R(10,200), Acm=R(20,400), B1=r(0,.3,2), B2=B1+r(.1,.8,2), t=r(.05,1,2), emf=Nt*(Acm/1e4)*(B2-B1)/t;
 return {q:`A ${Nt}-turn coil of area ${Acm} cm² lies perpendicular to a field that increases from ${B1} T to ${B2} T in ${t} s. What is the average induced emf?`,a:emf,u:"V",
 dis:[[(Acm/1e4)*(B2-B1)/t,"Multiply by the number of turns N."],[Nt*Acm*(B2-B1)/t,"Convert cm² to m²."],[Nt*(Acm/1e4)*B2/t,"Use the CHANGE in flux, ΔB."]],
 steps:[`ΔΦ = AΔB = ${Acm/1e4}·${N(B2-B1)} = ${N((Acm/1e4)*(B2-B1))} Wb.`,`|ε| = NΔΦ/Δt = <b>${N(emf)} V</b>.`]}; });
A(IN,3,"Motional emf",()=>{ const L=r(.2,1.5,1), v=R(1,15), B=r(.1,1.5,1), Rr=R(1,20), emf=B*L*v, I=emf/Rr, F=I*L*B;
 return {q:`A rod of length ${L} m slides at ${v} m/s on rails through a ${B} T field. The circuit resistance is ${Rr} Ω. What force is needed to keep the rod moving at constant speed?`,a:F,u:"N",
 dis:[[emf,"That is the emf BLv (in volts)."],[I,"That is the current; the magnetic force is ILB."],[B*L*v*L*B,"Divide by R to get the current first: F = B²L²v/R."]],
 steps:[`ε = BLv = ${N(emf)} V, I = ε/R = ${N(I)} A.`,`Magnetic drag F = ILB = <b>${N(F)} N</b>; the applied force must match it.`]}; });
A([em(13)],2,"Inductor energy",()=>{ const L=R(5,500), I=r(.5,5,1), U=.5*L*1e-3*I*I;
 return {q:`A ${L} mH inductor carries ${I} A. How much energy is stored in its magnetic field?`,a:U,u:"J",
 dis:[[L*1e-3*I*I,"U = ½LI²."],[.5*L*I*I,"mH is 10⁻³ H."],[.5*L*1e-3*I,"The current is squared."]],steps:[`U = ½LI² = 0.5·${L}×10⁻³·${I}² = <b>${N(U)} J</b>.`]}; });
A([em(13)],3,"RL circuit",()=>{ const L=R(10,500), Rr=R(2,100), V=R(5,24), tau=L*1e-3/Rr, t=r(.5,2,1)*tau, I=V/Rr*(1-Math.exp(-t/tau));
 return {q:`A ${L} mH inductor and a ${Rr} Ω resistor are connected in series to a ${V} V battery at t = 0. What is the current at t = ${N(t)} s?`,a:I,u:"A",
 dis:[[V/Rr,"That is the final current; the inductor slows the rise."],[V/Rr*Math.exp(-t/tau),"Current RISES: I = (ε/R)(1 − e^(−t/τ))."],[V/Rr*(1-Math.exp(-t/(L*Rr*1e-3))),"τ = L/R, not LR."]],
 steps:[`τ = L/R = ${L}×10⁻³/${Rr} = ${N(tau)} s.`,`I = (ε/R)(1 − e<sup>−t/τ</sup>) = <b>${N(I)} A</b>.`]}; });
Q(MG,1,[["Magnetic force and work","The magnetic force on a moving charged particle…","does no work, because it is always perpendicular to the velocity.",[["speeds the particle up.","A perpendicular force only changes direction."],["acts on a charge at rest.","F = qvB: no motion, no force."],["points along the field lines.","F is perpendicular to both v and B."]],["F ⟂ v means W = 0, so the speed is constant."]]]);
Q(IN,2,[["Lenz's law","A bar magnet's north pole is pushed toward a loop. The induced current…","makes a magnetic field that opposes the increase, so the loop's face toward the magnet acts like a north pole.",[["is zero because the magnet is moving.","A changing flux induces a current."],["attracts the magnet into the loop.","Lenz: the induced effect opposes the change."],["flows only once the magnet stops.","Current flows while the flux changes."]],["Increasing flux → induced field opposite to the magnet's field → repels the magnet."]]]);

/* ===================== P2 UNIT 13: GEOMETRIC OPTICS ===================== */
const OP=[p2(13)];
A(OP,1,"Speed of light in a medium",()=>{ const n=P([1.33,1.5,1.52,2.42,1.46]), v=c/n;
 return {q:`What is the speed of light in a material with index of refraction ${n}?`,a:v,u:"m/s",dis:[[c*n,"Light is SLOWER in a medium: v = c/n."],[c,"That is the speed in vacuum."],[n/c,"v = c/n."]],steps:[`v = c/n = 3.00×10⁸/${n} = <b>${N(v)} m/s</b>.`]}; });
A(OP,1,"Snell's law",()=>{ const n2=P([1.33,1.5,1.52]), th1=R(15,70), th2=Math.asin(Math.sin(rad(th1))/n2)*180/Math.PI;
 return {q:`Light in air hits glass (n = ${n2}) at ${th1}° from the normal. What is the angle of refraction?`,a:th2,u:"°",
 dis:[[th1/n2,"Snell's law uses the SINES of the angles."],[Math.min(89.9,th1*n2),"Going into a denser medium, the ray bends TOWARD the normal (smaller angle)."],[90-th2,"Angles are measured from the normal, not the surface."]],
 steps:[`n₁sinθ₁ = n₂sinθ₂ → sinθ₂ = sin ${th1}°/${n2} = ${N(Math.sin(rad(th1))/n2)}.`,`θ₂ = <b>${N(th2)}°</b>.`]}; });
A(OP,2,"Critical angle",()=>{ const n1=P([1.33,1.5,1.52,2.42]), tc=Math.asin(1/n1)*180/Math.PI;
 return {q:`What is the critical angle for light going from a material with n = ${n1} into air?`,a:tc,u:"°",dis:[[90-tc,"Measure from the normal."],[Math.asin(Math.min(1,n1/2))*180/Math.PI,"sin θ<sub>c</sub> = n₂/n₁ = 1/${n1}."],[1/n1*90,"Take the inverse sine."]],steps:[`sin θ<sub>c</sub> = n₂/n₁ = 1/${n1} → θ<sub>c</sub> = <b>${N(tc)}°</b>. Larger angles reflect totally.`]}; });
A(OP,2,"Thin lens equation",()=>{ const f=R(5,30), dO=R(f+3,4*f), di=1/(1/f-1/dO);
 return {q:`An object is ${dO} cm in front of a converging lens with focal length ${f} cm. Where is the image?`,a:di,u:"cm (real, on the far side)",
 dis:[[1/(1/f+1/dO),"1/d<sub>i</sub> = 1/f − 1/d<sub>o</sub>: subtract."],[dO-f,"Use the thin lens equation, not a difference."],[f*dO/(f+dO)*-1,"For d<sub>o</sub> &gt; f the image is real (positive d<sub>i</sub>)."]],
 steps:[`1/d<sub>i</sub> = 1/${f} − 1/${dO} → d<sub>i</sub> = <b>${N(di)} cm</b>.`]}; });
A(OP,3,"Magnification",()=>{ const f=R(5,25), dO=R(f+2,3*f), ho=r(1,5,1), di=1/(1/f-1/dO), Mg=-di/dO;
 return {q:`A ${ho} cm tall object is ${dO} cm from a converging lens (f = ${f} cm). What is the height of the image?`,a:Mg*ho,u:"cm (negative = inverted)",
 dis:[[-Mg*ho,"A real image from a single lens is inverted: M = −d<sub>i</sub>/d<sub>o</sub> is negative."],[ho*dO/di*-1,"M = −d<sub>i</sub>/d<sub>o</sub>, not −d<sub>o</sub>/d<sub>i</sub>."],[ho,"The image size changes; find M first."]],
 steps:[`d<sub>i</sub> = ${N(di)} cm; M = −d<sub>i</sub>/d<sub>o</sub> = ${N(Mg)}.`,`h<sub>i</sub> = M·h<sub>o</sub> = <b>${N(Mg*ho)} cm</b> (inverted).`]}; });
A(OP,2,"Spherical mirror",()=>{ const Rr=R(10,60), f=Rr/2, dO=R(Math.ceil(f)+3,3*Rr), di=1/(1/f-1/dO);
 return {q:`An object is ${dO} cm in front of a concave mirror with radius of curvature ${Rr} cm. Where is the image?`,a:di,u:"cm (in front of the mirror)",
 dis:[[1/(1/Rr-1/dO),"Use f = R/2, not R."],[1/(1/f+1/dO),"Subtract: 1/d<sub>i</sub> = 1/f − 1/d<sub>o</sub>."],[dO,"The image is not at the object."]],
 steps:[`f = R/2 = ${f} cm.`,`1/d<sub>i</sub> = 1/${f} − 1/${dO} → d<sub>i</sub> = <b>${N(di)} cm</b>.`]}; });
Q(OP,1,[["Plane mirrors","The image in a flat mirror is…","virtual, upright, the same size, and as far behind the mirror as the object is in front.",[["real and inverted.","No light actually reaches the image location."],["smaller than the object.","M = 1 for a plane mirror."],["on the surface of the mirror.","It appears behind the mirror."]],["Reflected rays only appear to come from behind the mirror."]],
 ["Refraction","When light goes from air into water, it…","slows down and bends toward the normal.",[["speeds up and bends toward the normal.","Water has n &gt; 1, so light slows."],["changes frequency.","Frequency is set by the source; wavelength changes."],["bends away from the normal.","Into a higher n, it bends toward the normal."]],["n<sub>water</sub> &gt; n<sub>air</sub> → v smaller → bends toward the normal."]]]);
Q(OP,2,[["Diverging lenses","A diverging lens always forms an image that is…","virtual, upright and smaller.",[["real and inverted.","Diverging rays never meet on the far side."],["larger than the object.","|M| &lt; 1 for a diverging lens."],["at the focal point.","Only parallel rays appear to come from F."]],["f &lt; 0 gives d<sub>i</sub> &lt; 0 for every real object."]]]);

/* ===================== P2 UNIT 14: WAVES, SOUND, PHYSICAL OPTICS ===================== */
const WV=[p2(14)];
A(WV,1,"Wave speed",()=>{ const f=R(50,2000), v=P([343,340,1480,5960]), lam=v/f;
 return {q:`A ${f} Hz wave travels at ${v} m/s. What is its wavelength?`,a:lam,u:"m",dis:[[v*f,"λ = v/f."],[f/v,"The ratio is upside down."],[lam/2,"No factor of ½: v = fλ."]],steps:[`λ = v/f = ${v}/${f} = <b>${N(lam)} m</b>.`]}; });
A(WV,1,"Beats",()=>{ const f1=R(250,500), f2=f1+R(1,9)*P([1,-1]);
 return {q:`Two tuning forks of ${f1} Hz and ${f2} Hz are sounded together. What is the beat frequency?`,a:Math.abs(f1-f2),u:"Hz",dis:[[(f1+f2)/2,"That is the frequency you hear as the tone; beats are the difference."],[f1+f2,"Beat frequency = |f₁ − f₂|."],[Math.abs(f1-f2)/2,"No factor of ½."]],steps:[`f<sub>beat</sub> = |${f1} − ${f2}| = <b>${Math.abs(f1-f2)} Hz</b>.`]}; });
A(WV,2,"Standing waves on a string",()=>{ const L=r(.3,2,1), v=R(100,400), n=R(1,4), f=n*v/(2*L);
 return {q:`A string ${L} m long, fixed at both ends, carries waves at ${v} m/s. What is the frequency of harmonic n = ${n}?`,a:f,u:"Hz",
 dis:[[n*v/(4*L),"v/(4L) is for a pipe closed at one end."],[v/(2*L),n===1?"":"That is only the fundamental; multiply by n."],[n*v*2*L,"f = nv/(2L)."]].filter(d=>d[1]),
 steps:[`λ<sub>n</sub> = 2L/n, f<sub>n</sub> = nv/(2L) = ${n}·${v}/(2·${L}) = <b>${N(f)} Hz</b>.`]}; });
A(WV,2,"Pipe closed at one end",()=>{ const L=r(.2,1.5,2), v=343, f=v/(4*L);
 return {q:`What is the fundamental frequency of a ${L} m pipe closed at one end (v = 343 m/s)?`,a:f,u:"Hz",dis:[[v/(2*L),"v/(2L) is for an open-open pipe."],[v*4*L,"f = v/(4L)."],[3*v/(4*L),"That is the next (third) harmonic."]],steps:[`Closed–open: λ₁ = 4L. f₁ = v/(4L) = 343/(4·${L}) = <b>${N(f)} Hz</b>.`]}; });
A(WV,3,"Doppler effect",()=>{ const f=R(300,900), vs=R(10,40), v=343, fa=f*v/(v-vs);
 return {q:`An ambulance siren emits ${f} Hz and moves toward you at ${vs} m/s. What frequency do you hear? (v<sub>sound</sub> = 343 m/s)`,a:fa,u:"Hz",
 dis:[[f*v/(v+vs),"Approaching source: the frequency goes UP, so use v − v<sub>s</sub>."],[f*(v+vs)/v,"That formula is for a moving observer."],[f,"Relative motion changes the heard frequency."]],
 steps:[`f′ = f·v/(v − v<sub>s</sub>) = ${f}·343/(343 − ${vs}) = <b>${N(fa)} Hz</b>.`]}; });
A(WV,3,"Double-slit interference",()=>{ const lam=R(400,700), dmm=r(.05,.5,2), L=r(.5,3,1), dy=lam*1e-9*L/(dmm/1000);
 return {q:`Light of wavelength ${lam} nm passes through two slits ${dmm} mm apart onto a screen ${L} m away. What is the spacing between bright fringes?`,a:dy*1000,u:"mm",
 dis:[[lam*1e-9*(dmm/1000)/L*1000,"Δy = λL/d."],[dy*500,"No factor of ½ for neighboring bright fringes."],[lam*L/dmm,"Convert nm to m and mm to m."]],
 steps:[`Δy = λL/d = ${lam}×10⁻⁹·${L}/(${dmm}×10⁻³) = ${N(dy)} m = <b>${N(dy*1000)} mm</b>.`]}; });
Q(WV,1,[["Wave types","Sound waves in air are…","longitudinal: the air moves back and forth along the direction the wave travels.",[["transverse.","Air cannot support transverse waves."],["electromagnetic.","Sound needs a medium."],["faster in vacuum.","Sound cannot travel in vacuum."]],["Compressions and rarefactions travel along the direction of motion."]]]);
Q(WV,2,[["Wave speed","On a given string, if the frequency is doubled, the wavelength…","is halved, because the speed depends only on the string.",[["doubles.","v = fλ is fixed by the medium."],["stays the same.","Then v would double, but v is set by the string."],["is quartered.","λ ∝ 1/f."]],["v depends on tension and mass per length, not on f."]]]);

/* ===================== P2 UNIT 15: MODERN PHYSICS ===================== */
const MO=[p2(15)];
A(MO,1,"Photon energy",()=>{ const lam=R(200,800), E=1240/lam;
 return {q:`What is the energy of a photon of wavelength ${lam} nm, in electron-volts? (hc = 1240 eV·nm)`,a:E,u:"eV",dis:[[lam/1240,"E = hc/λ: wavelength on the bottom."],[1240*lam,"Divide by λ."],[E*1.6e-19,"That converts eV to joules; the question asks for eV."]],steps:[`E = hc/λ = 1240 eV·nm / ${lam} nm = <b>${N(E)} eV</b>.`]}; });
A(MO,1,"Half-life",()=>{ const T=R(2,30), n=R(2,5), N0=P([800,1000,1600,2000]), left=N0/2**n;
 return {q:`A sample has ${N0} radioactive nuclei with a half-life of ${T} days. How many remain after ${n*T} days?`,a:left,u:"nuclei",
 dis:[[N0-left,"That is the number that DECAYED, not the number left."],[N0/2**(n-1),`${n*T} days is ${n} half-lives; you counted one too few.`],[N0/2**(n+1),`Count the half-lives: ${n*T} ÷ ${T} = ${n}.`]],
 steps:[`Number of half-lives: ${n*T}/${T} = ${n}.`,`N = N₀(½)<sup>${n}</sup> = ${N0}/${2**n} = <b>${N(left)}</b>.`]}; });
A(MO,2,"Photoelectric effect",()=>{ const phi=P([2.1,2.3,4.3,4.7,5.1]), lam=R(150,Math.floor(1240/phi)-20), E=1240/lam, K=E-phi;
 return {q:`Light of wavelength ${lam} nm hits a metal with work function ${phi} eV. What is the maximum kinetic energy of the ejected electrons?`,a:K,u:"eV",
 dis:[[E,"That is the photon energy; subtract the work function."],[E+phi,"K<sub>max</sub> = hf − φ."],[phi,"φ is the minimum energy needed to free an electron."]],
 steps:[`E<sub>photon</sub> = 1240/${lam} = ${N(E)} eV.`,`K<sub>max</sub> = E − φ = ${N(E)} − ${phi} = <b>${N(K)} eV</b>.`]}; });
A(MO,2,"Energy levels",()=>{ const E1=P([-13.6,-10.4,-5.7]), E2=r(E1+1,-.5,2), dE=E2-E1, lam=1240/dE;
 return {q:`An atom drops from an energy level of ${E2} eV to ${E1} eV. What is the wavelength of the emitted photon?`,a:lam,u:"nm",
 dis:[[1240/Math.abs(E2+E1),"Use the DIFFERENCE of the levels."],[dE,"That is the photon energy in eV; λ = 1240/ΔE."],[1240*dE,"λ = hc/ΔE: divide."]],
 steps:[`ΔE = ${E2} − (${E1}) = ${N(dE)} eV.`,`λ = 1240/ΔE = <b>${N(lam)} nm</b>.`]}; });
A(MO,2,"de Broglie wavelength",()=>{ const v=R(1,9)*1e6, lam=h/(me*v);
 return {q:`What is the de Broglie wavelength of an electron moving at ${N(v)} m/s?`,a:lam,u:"m",dis:[[h/(mp*v),"Use the electron mass."],[me*v/h,"λ = h/p = h/(mv)."],[h*me*v,"Divide h by the momentum."]],steps:[`λ = h/(mv) = 6.63×10⁻³⁴/(9.11×10⁻³¹·${N(v)}) = <b>${N(lam)} m</b>.`]}; });
A(MO,3,"Mass–energy",()=>{ const dm=r(.002,.03,4), E=dm*931.5;
 return {q:`In a nuclear reaction the total mass decreases by ${dm} u. How much energy is released? (1 u = 931.5 MeV/c²)`,a:E,u:"MeV",
 dis:[[dm*931.5*931.5,"Use E = Δm·931.5 MeV once."],[dm/931.5,"Multiply by 931.5 MeV per u."],[dm*9e16,"That would need Δm in kg and gives joules."]],
 steps:[`E = Δm c² = ${dm} u × 931.5 MeV/u = <b>${N(E)} MeV</b>.`]}; });
A(MO,3,"Stopping potential",()=>{ const phi=P([2.1,2.3,2.5]), f=r(7,15,1)*1e14, K=h*f/e-phi;
 return {q:`Light of frequency ${N(f)} Hz shines on a metal with work function ${phi} eV. What stopping potential is needed?`,a:K,u:"V",
 dis:[[h*f/e,"Subtract the work function: eV<sub>s</sub> = hf − φ."],[h*f-phi,"Convert hf to eV by dividing by 1.6 × 10⁻¹⁹."],[phi,"φ is the binding energy, not K<sub>max</sub>."]],
 steps:[`hf = 6.63×10⁻³⁴·${N(f)} J = ${N(h*f/e)} eV.`,`eV<sub>s</sub> = K<sub>max</sub> = ${N(h*f/e)} − ${phi} → V<sub>s</sub> = <b>${N(K)} V</b>.`]}; });
Q(MO,1,[["Photoelectric effect","Increasing the INTENSITY of light (same frequency) on a metal that already emits electrons…","increases the number of electrons but not their maximum kinetic energy.",[["increases their maximum kinetic energy.","K<sub>max</sub> = hf − φ depends on frequency only."],["has no effect.","More photons free more electrons."],["can make a metal emit even below the threshold frequency.","Below threshold no single photon has enough energy."]],["Each photon frees at most one electron; intensity = number of photons."]],
 ["Nuclear decay","In beta-minus decay, a nucleus…","turns a neutron into a proton and emits an electron, so Z increases by 1.",[["loses 2 protons and 2 neutrons.","That is alpha decay."],["emits a photon only.","That is gamma decay."],["keeps the same Z.","Z goes up by 1; A stays the same."]],["n → p + e⁻ + antineutrino: A unchanged, Z + 1."]]]);
Q(MO,2,[["Wave–particle duality","Electrons passing through two slits form an interference pattern. This shows that…","electrons have wave properties (de Broglie waves).",[["electrons are only particles.","Particles alone would not interfere."],["light is a particle.","The experiment is about electrons."],["the slits charge the electrons.","Interference comes from the wave nature."]],["λ = h/p sets the fringe spacing."]]]);
/* ===================== extra easy and advanced items ===================== */
A([em(13),p2(12)],1,"Magnetic flux",()=>{ const B=r(.1,2,2), Acm=R(20,500), th=P([0,30,45,60]), Phi=B*(Acm/1e4)*Math.cos(rad(th));
 return {q:`A ${Acm} cm² loop sits in a uniform ${B} T field. The field makes an angle of ${th}° with the loop's normal (area vector). What is the magnetic flux through the loop?`,a:Phi,u:"Wb",
 dis:[[B*(Acm/1e4)*Math.sin(rad(th))+(th===0?1e-3:0),"θ is measured from the NORMAL, so use cos θ."],[B*Acm*Math.cos(rad(th)),"Convert cm² to m²: divide by 10⁴."],[B/(Acm/1e4),"Flux is B times A."]],
 steps:[`Φ = BA cos θ = ${B}·${Acm/1e4}·cos ${th}° = <b>${N(Phi)} Wb</b>.`]}; });
A([em(13)],1,"Self-induced emf",()=>{ const L=R(10,500), dI=r(.5,5,1), dt=r(.01,.5,2), emf=L*1e-3*dI/dt;
 return {q:`The current in a ${L} mH inductor changes by ${dI} A in ${dt} s. What is the magnitude of the induced emf?`,a:emf,u:"V",
 dis:[[L*dI/dt,"mH is 10⁻³ H."],[L*1e-3*dI*dt,"ε = L·ΔI/Δt: divide by the time."],[.5*L*1e-3*dI*dI,"That is energy, not emf."]],
 steps:[`|ε| = L ΔI/Δt = ${L}×10⁻³·${dI}/${dt} = <b>${N(emf)} V</b>.`]}; });
A([em(9),p2(10)],1,"Electron-volts",()=>{ const V=R(10,5000), K=V*1.6e-19;
 return {q:`An electron is accelerated from rest through ${V} V. What kinetic energy does it gain, in joules?`,a:K,u:"J",
 dis:[[V,"That is the energy in eV. 1 eV = 1.6 × 10⁻¹⁹ J."],[V/1.6e-19,"Multiply by e, don't divide."],[K/2,"ΔK = qΔV exactly; no ½."]],
 steps:[`ΔK = qΔV = 1.6×10⁻¹⁹·${V} = <b>${N(K)} J</b> (= ${V} eV).`]}; });
A([em(10),p2(10)],1,"Charge on a capacitor",()=>{ const C=R(1,470), V=R(3,50), Qc=C*V;
 return {q:`A ${C} μF capacitor is connected to a ${V} V battery. How much charge is on each plate?`,a:Qc,u:"μC",
 dis:[[C/V,"Q = CV: multiply."],[V/C,"Q = CV."],[.5*C*V*V,"That is the stored energy (in μJ)."]],
 steps:[`Q = CV = ${C} μF·${V} V = <b>${N(Qc)} μC</b>.`]}; });
A([em(10)],3,"Spherical capacitor",()=>{ const a=R(2,8), b=a+R(1,6), C=4*Math.PI*eps*(a/100)*(b/100)/((b-a)/100);
 return {q:`A spherical capacitor has an inner conducting sphere of radius ${a} cm and an outer shell of radius ${b} cm. Find its capacitance.`,a:C,u:"F",
 dis:[[4*Math.PI*eps*(a/100),"That is an isolated sphere; the outer shell matters."],[4*Math.PI*eps*a*b/(b-a),"Convert cm to m."],[eps*(4*Math.PI*(a/100)**2)/((b-a)/100),"Parallel-plate C only works if the gap is tiny compared with the radii."]],
 steps:[`From Gauss: E = kQ/r², so V = kQ(1/a − 1/b).`,`C = Q/V = 4πε₀ab/(b − a) = <b>${N(C)} F</b>.`]}; });
A([p2(12),em(12)],3,"Velocity selector",()=>{ const E=R(1,9)*1e4, B=r(.05,.5,2), v=E/B;
 return {q:`In a velocity selector, a ${N(E)} N/C electric field is perpendicular to a ${B} T magnetic field. At what speed do charged particles pass straight through?`,a:v,u:"m/s",
 dis:[[E*B,"Set qE = qvB, so v = E/B."],[B/E,"The ratio is upside down."],[E/B/1.6e-19,"The charge cancels."]],
 steps:[`Undeflected: qE = qvB → v = E/B = ${N(E)}/${B} = <b>${N(v)} m/s</b>, for any charge.`]}; });
A([p2(13)],3,"Two-lens system",()=>{ const f1=R(5,15), d1=R(f1+5,3*f1), i1=1/(1/f1-1/d1), f2=R(5,15), sep=Math.round(i1+f2+R(3,12)), d2=sep-i1, i2=1/(1/f2-1/d2);
 return {q:`An object is ${d1} cm in front of lens 1 (f = ${f1} cm). Lens 2 (f = ${f2} cm) is ${sep} cm behind lens 1. Where is the final image, measured from lens 2?`,a:i2,u:"cm",
 dis:[[i1,"That is only the first image; it is the object for lens 2."],[1/(1/f2-1/sep),`The object for lens 2 is the first image, ${N(d2)} cm away, not ${sep} cm.`],[1/(1/f2+1/d2),"Subtract: 1/d<sub>i</sub> = 1/f − 1/d<sub>o</sub>."]],
 steps:[`Lens 1: 1/d<sub>i</sub> = 1/${f1} − 1/${d1} → d<sub>i1</sub> = ${N(i1)} cm.`,`Object for lens 2: d<sub>o2</sub> = ${sep} − ${N(i1)} = ${N(d2)} cm.`,`Lens 2: 1/d<sub>i2</sub> = 1/${f2} − 1/${N(d2)} → <b>${N(i2)} cm</b>.`]}; });

})();
