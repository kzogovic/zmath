/* Course data: AP Physics 2 (units 9–15) and AP Physics C: Electricity and Magnetism (units 8–13).
   Unit names, topic lists and exam weights follow the College Board CEDs effective fall 2024. */
(function(){
const FR=ZP.FR, K=s=>`<p class="zkeyeq" style="font:17px 'Cambria Math',Georgia,serif;background:#f8fafc;border-radius:8px;padding:6px 10px;margin:6px 0">${s}</p>`;
const L=(...a)=>`<ul class="zlist">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`, k=s=>`<code>${s}</code>`;

/* ---------- shared electricity & magnetism topics ---------- */
const ESt=[["Electric Charge and Coulomb's Law",L("Charge comes in two kinds; like charges repel, unlike attract. Charge is quantized: q = ne, e = 1.6 × 10⁻¹⁹ C.","Charge is conserved: it moves (electrons in solids) but is never created or destroyed.")+K("F = k|q₁q₂|/r², &nbsp; k = 1/(4πε₀) = 8.99 × 10⁹ N·m²/C²")+L("Forces from several charges add as <b>vectors</b> (superposition).")],
 ["Charging, Conductors and Insulators",L("Conductors let electrons move freely; insulators do not.","Charging by friction, contact (same sign) and induction (opposite sign, with grounding).","Polarization explains why a charged rod attracts neutral paper.","In equilibrium, E = 0 inside a conductor and excess charge sits on the surface.")],
 ["Electric Fields",K("E = F/q, &nbsp; E = kq/r² (point charge), &nbsp; E = ΔV/d (parallel plates)")+L("E points away from + and toward −. Field lines never cross; dense lines mean a strong field.","A charge in a uniform field moves like a projectile: a = qE/m.")],
 ["Electric Potential Energy and Potential",K("U = kq₁q₂/r, &nbsp; V = kq/r, &nbsp; ΔU = qΔV, &nbsp; W<sub>field</sub> = −qΔV")+L("Potential is a scalar: add the V of each charge with signs.","Positive charges move toward lower potential; electrons toward higher potential.","Equipotentials are perpendicular to field lines; no work is done moving along one.","1 eV = 1.6 × 10⁻¹⁹ J is the energy an electron gains crossing 1 V.")],
 ["Capacitors",K("C = Q/V, &nbsp; C = κε₀A/d, &nbsp; U = ½QV = ½CV² = Q²/(2C)")+L("Parallel: C<sub>eq</sub> = C₁ + C₂ (same V). Series: 1/C<sub>eq</sub> = 1/C₁ + 1/C₂ (same Q).","A dielectric raises C by κ. With the battery connected V stays fixed; disconnected, Q stays fixed.")]];
const CIt=[["Current and Resistance",K("I = ΔQ/Δt, &nbsp; R = ρL/A, &nbsp; V = IR")+L("Current direction is the flow of positive charge (opposite to electron motion).","Resistance grows with length and shrinks with cross-section; resistivity is a property of the material (and temperature).")],
 ["Power and Energy in Circuits",K("P = IV = I²R = V²/R")+L("Brightness of a bulb follows its power. A kilowatt-hour is energy: 3.6 × 10⁶ J.")],
 ["Series and Parallel Circuits",L("Series: same current, voltages add, R<sub>eq</sub> = R₁ + R₂ + …","Parallel: same voltage, currents add, 1/R<sub>eq</sub> = 1/R₁ + 1/R₂ + …","Reduce a circuit step by step, then expand back to find each current.")],
 ["Kirchhoff's Rules",L("Junction rule (charge conservation): current in = current out.","Loop rule (energy conservation): the potential changes around any loop add to zero.","A real battery has internal resistance: V<sub>terminal</sub> = ε − Ir.")],
 ["Capacitors in Circuits (RC)",L("Uncharged capacitor at the instant of connection: acts like a wire. Long after: no current through it (acts like a break).","Charging: q = Q(1 − e<sup>−t/RC</sup>); discharging: q = Q e<sup>−t/RC</sup>; τ = RC.")]];
const MGt=[["Magnetic Fields",L("Magnetic field lines go out of north poles and into south poles and always form closed loops (no magnetic monopoles).","Moving charges and currents make magnetic fields. Right-hand rule: thumb along I, fingers curl along B.")+K("B = μ₀I/(2πr) (long wire), &nbsp; B = μ₀nI (solenoid), &nbsp; μ₀ = 4π × 10⁻⁷ T·m/A")],
 ["Magnetic Force on Charges and Wires",K("F = qvB sinθ, &nbsp; F = ILB sinθ, &nbsp; r = mv/(qB)")+L("F is perpendicular to both v and B, so it does no work and the speed is constant: circular motion.","Parallel currents in the same direction attract; opposite directions repel.")],
 ["Electromagnetic Induction",K("Φ<sub>B</sub> = BA cosθ, &nbsp; ε = −N ΔΦ<sub>B</sub>/Δt, &nbsp; ε = BLv")+L("Any change in flux (B, A or the angle) induces an emf.","Lenz's law: the induced current opposes the CHANGE in flux (the minus sign).")]];

/* ---------- AP Physics 2 topics ---------- */
const T={
9:[["9.1","Kinetic Theory of Temperature and Pressure",L("Pressure comes from molecules hitting the walls; temperature measures their average kinetic energy.")+K("K<sub>avg</sub> = (3/2)k<sub>B</sub>T, &nbsp; P = F/A")],
 ["9.2","The Ideal Gas Law",K("PV = nRT = Nk<sub>B</sub>T, &nbsp; R = 8.31 J/(mol·K), &nbsp; k<sub>B</sub> = 1.38 × 10⁻²³ J/K")+L("Always use kelvin (T = °C + 273) and SI volume (1 L = 10⁻³ m³).","Fixed amount of gas: P₁V₁/T₁ = P₂V₂/T₂.")],
 ["9.3","Thermal Energy Transfer and Equilibrium",L("Heat flows from higher to lower temperature until thermal equilibrium.","Conduction, convection and radiation. Conduction rate: Q/Δt = kAΔT/L.")],
 ["9.4","Internal Energy and Energy Transfer",K("Q = mcΔT (no phase change), &nbsp; Q = mL (phase change)")+L("An ideal gas's internal energy depends only on its temperature: U = (3/2)nRT for a monatomic gas.")],
 ["9.5","The First Law of Thermodynamics",K("ΔU = Q + W, &nbsp; W = −PΔV (work done ON the gas)")+L("Isobaric (constant P), isochoric (constant V, W = 0), isothermal (ΔU = 0), adiabatic (Q = 0).","On a PV diagram, the work done BY the gas is the area under the curve.")],
 ["9.6","Entropy and the Second Law",L("Heat never flows spontaneously from cold to hot.","The entropy of an isolated system never decreases; irreversible processes increase it.","Heat engines cannot turn all heat into work: e = W/Q<sub>H</sub> &lt; 1.")]],
10:ESt.map((t,i)=>["10."+(i+1),...t]),
11:CIt.map((t,i)=>["11."+(i+1),...t]),
12:MGt.map((t,i)=>["12."+(i+1),...t]),
13:[["13.1","Reflection and Plane Mirrors",L("Angle of incidence = angle of reflection, both measured from the normal.","A plane mirror's image is virtual, upright, the same size, and as far behind as the object is in front.")],
 ["13.2","Images from Curved Mirrors",K("f = R/2, &nbsp; 1/f = 1/d<sub>o</sub> + 1/d<sub>i</sub>, &nbsp; M = −d<sub>i</sub>/d<sub>o</sub> = h<sub>i</sub>/h<sub>o</sub>")+L("Concave (f &gt; 0) can make real or virtual images; convex (f &lt; 0) always virtual, upright, smaller.")],
 ["13.3","Refraction and Snell's Law",K("n = c/v, &nbsp; n₁ sinθ₁ = n₂ sinθ₂")+L("Into a higher n: slower, bends toward the normal. The frequency stays the same; the wavelength changes.")],
 ["13.4","Total Internal Reflection",K("sin θ<sub>c</sub> = n₂/n₁ (only when n₁ &gt; n₂)")+L("Fiber optics and the sparkle of diamonds use total internal reflection.")],
 ["13.5","Thin Lenses",L("Converging (f &gt; 0) and diverging (f &lt; 0) lenses use the same equations as mirrors.","Ray diagrams: parallel ray through F, center ray straight, focal ray exits parallel.","d<sub>i</sub> &gt; 0 real and inverted; d<sub>i</sub> &lt; 0 virtual and upright.")]],
14:[["14.1","Properties of Waves",K("v = fλ, &nbsp; T = 1/f")+L("Transverse (string, light) and longitudinal (sound). The medium sets the speed; the source sets the frequency.")],
 ["14.2","Sound and the Doppler Effect",K("f′ = f (v ± v<sub>o</sub>)/(v ∓ v<sub>s</sub>)")+L("Approaching: higher frequency. Receding: lower. Sound intensity level in decibels: β = 10 log(I/I₀).")],
 ["14.3","Superposition and Standing Waves",K("string or open pipe: f<sub>n</sub> = nv/(2L); &nbsp; closed pipe: f<sub>n</sub> = nv/(4L), n odd")+L("Nodes every λ/2. Beats: f<sub>beat</sub> = |f₁ − f₂|.")],
 ["14.4","Interference and Diffraction",K("double slit: d sinθ = mλ, &nbsp; Δy = λL/d")+L("Constructive where path difference = mλ, destructive where it is (m + ½)λ.","Single-slit diffraction and thin-film interference come from the same idea.")],
 ["14.5","Electromagnetic Waves and Polarization",L("Light is an electromagnetic wave; all EM waves travel at c = 3.00 × 10⁸ m/s in vacuum.","Polarizers transmit one direction of the electric field; only transverse waves can be polarized.")]],
15:[["15.1","Quantum Theory and Photons",K("E = hf = hc/λ, &nbsp; hc = 1240 eV·nm, &nbsp; h = 6.63 × 10⁻³⁴ J·s")+L("Blackbody radiation: hotter objects peak at shorter wavelengths.")],
 ["15.2","The Photoelectric Effect",K("K<sub>max</sub> = hf − φ, &nbsp; eV<sub>stop</sub> = K<sub>max</sub>")+L("Frequency, not intensity, decides whether electrons are emitted. Intensity changes how many.")],
 ["15.3","Atomic Energy Levels and Spectra",L("Electrons occupy discrete levels. A transition emits or absorbs a photon with E = |ΔE|.","Each element has a unique line spectrum.")],
 ["15.4","Wave–Particle Duality",K("λ = h/p = h/(mv)")+L("Electrons diffract and interfere. Compton scattering shows photons carry momentum p = h/λ.")],
 ["15.5","Nuclear Physics and Radioactive Decay",K("N = N₀(½)<sup>t/T½</sup>")+L("Alpha (⁴He), beta (electron or positron), gamma (photon). Mass number and charge are conserved.")],
 ["15.6","Mass–Energy Equivalence",K("E = mc², &nbsp; 1 u ↔ 931.5 MeV")+L("Binding energy and fission/fusion energy come from the mass defect.")]]};

/* ---------- AP Physics C: E&M topics (calculus-based) ---------- */
const TC={
8:[["8.1","Charge and Coulomb's Law",ESt[0][1]],
 ["8.2","Electric Fields",ESt[2][1]+L("For continuous charge: E = ∫k dq/r² (break into components and use symmetry).")],
 ["8.3","Fields of Continuous Charge Distributions",L("Line: dq = λdx. Ring on axis: E = kQx/(x² + R²)<sup>3/2</sup>. Infinite sheet: E = σ/(2ε₀).")],
 ["8.4","Electric Flux",K("Φ<sub>E</sub> = ∮E·dA")+L("Flux counts field lines through a surface; only the perpendicular component contributes.")],
 ["8.5","Gauss's Law",K("∮E·dA = q<sub>enc</sub>/ε₀")+L("Use a Gaussian surface on which E is constant (sphere, cylinder, pillbox).")],
 ["8.6","Applying Gauss's Law",L("Point/sphere outside: E = kQ/r². Uniform solid sphere inside: E = kQr/R³.","Line: E = λ/(2πε₀r). Plane: E = σ/(2ε₀). Conductor surface: E = σ/ε₀.")]],
9:[["9.1","Electric Potential Energy",K("U = kq₁q₂/r, &nbsp; ΔU = −W<sub>field</sub>")],
 ["9.2","Electric Potential",K("V = kq/r, &nbsp; V = ∫k dq/r")+L("Potential is a scalar: no components needed.")],
 ["9.3","Potential and Field",K("ΔV = −∫E·dr, &nbsp; E<sub>x</sub> = −dV/dx")+L("E points toward decreasing V; equipotentials are perpendicular to E.")],
 ["9.4","Conservation of Energy with Charges",L("K₁ + U₁ = K₂ + U₂ for charges moving in fields; qΔV = ΔK for acceleration through a potential difference.")]],
10:[["10.1","Conductors in Equilibrium",ESt[1][1]+L("The conductor is an equipotential; charge piles up where curvature is greatest.")],
 ["10.2","Capacitance",ESt[4][1]+L("Derive C from Gauss's law: find E, integrate for V, then C = Q/V. Cylindrical: C = 2πε₀L/ln(b/a).")],
 ["10.3","Dielectrics",L("A dielectric reduces the field inside by κ and raises C by κ.")],
 ["10.4","Energy Stored in Electric Fields",K("u = ½ε₀E² (energy density)")]],
11:[["11.1","Current, Resistance and Resistivity",CIt[0][1]+K("J = I/A = nqv<sub>d</sub>, &nbsp; E = ρJ")],
 ["11.2","Power",CIt[1][1]],["11.3","Kirchhoff's Rules and Compound Circuits",CIt[2][1]+CIt[3][1]],
 ["11.4","RC Circuits",CIt[4][1]+L("Derive with the loop rule: ε − IR − q/C = 0 with I = dq/dt, a first-order differential equation.")]],
12:[["12.1","Magnetic Fields and Forces",MGt[1][1]],
 ["12.2","Biot–Savart Law",K("dB = (μ₀/4π)·I dl × r̂/r²")+L("Center of a loop: B = μ₀I/(2R).")],
 ["12.3","Ampère's Law",K("∮B·dl = μ₀I<sub>enc</sub>")+L("Wire: B = μ₀I/(2πr). Solenoid: B = μ₀nI. Toroid: B = μ₀NI/(2πr).")],
 ["12.4","Forces Between Currents",K("F/L = μ₀I₁I₂/(2πd)")]],
13:[["13.1","Magnetic Flux and Faraday's Law",MGt[2][1]+K("ε = −dΦ<sub>B</sub>/dt")],
 ["13.2","Inductance",K("ε = −L dI/dt, &nbsp; U = ½LI², &nbsp; L<sub>solenoid</sub> = μ₀N²A/ℓ")],
 ["13.3","RL Circuits",K("I = (ε/R)(1 − e<sup>−t/τ</sup>), &nbsp; τ = L/R")+L("An inductor resists CHANGES in current: at t = 0 it acts like a break, after a long time like a wire.")],
 ["13.4","LC Circuits",K("ω = 1/√(LC)")+L("Energy sloshes between the capacitor's E field and the inductor's B field.")]]};

const MS={9:["Using °C in PV = nRT or in kinetic energy formulas.","Forgetting that work done ON an expanding gas is negative (ΔU = Q + W).","Confusing heat (energy in transfer) with temperature."],
10:["Squaring r for potential (V ∝ 1/r, not 1/r²).","Adding fields as numbers instead of vectors.","Forgetting that μC and nC are 10⁻⁶ and 10⁻⁹ C."],
11:["Thinking current is used up by a resistor.","Adding parallel resistances directly.","Giving a series resistor the full battery voltage."],
12:["Using the left hand (or the wrong sign for negative charges).","Thinking the magnetic force changes the speed.","Using total flux instead of the change in flux in Faraday's law."],
13:["Measuring angles from the surface instead of the normal.","Using R instead of f = R/2 for mirrors.","Mixing up real/virtual sign conventions."],
14:["Thinking frequency changes when a wave enters a new medium.","Using v/(2L) for a closed pipe.","Doppler: using v + v<sub>s</sub> for an approaching source."],
15:["Thinking brighter light gives faster photoelectrons.","Using the sum, not the difference, of energy levels.","Treating half-life decay as linear."]};
const MSC={8:["Choosing a Gaussian surface without symmetry.","Forgetting vector components when integrating dE."],9:["Sign of ΔV = −∫E·dr.","Using kq/r² for potential."],10:["Battery connected vs. disconnected when adding a dielectric."],11:["Using e^(−t/RC) for a charging capacitor's charge."],12:["Ampère loop enclosing the wrong current."],13:["τ = LR instead of L/R.","Ignoring Lenz's law direction."]};

const D={9:[["PV = nRT","T in kelvin, V in m³, R = 8.31"],["K<sub>avg</sub>","(3/2)k<sub>B</sub>T"],["First law (AP)","ΔU = Q + W, W = −PΔV"],["Isothermal","ΔU = 0"],["Adiabatic","Q = 0"],["Second law","Entropy of an isolated system never decreases"]],
10:[["Coulomb's law","F = k|q₁q₂|/r²"],["Field of a point charge","E = kq/r²"],["Potential of a point charge","V = kq/r (scalar)"],["Uniform field","E = ΔV/d"],["Capacitance","C = ε₀A/d, Q = CV"],["Capacitor energy","U = ½CV²"]],
11:[["Ohm's law","V = IR"],["Resistivity","R = ρL/A"],["Power","P = IV = I²R = V²/R"],["Series","same I, R adds"],["Parallel","same V, 1/R adds"],["Junction rule","charge conservation"]],
12:[["Force on a charge","F = qvB sinθ"],["Radius","r = mv/(qB)"],["Force on a wire","F = ILB sinθ"],["Wire's field","B = μ₀I/(2πr)"],["Faraday","ε = −NΔΦ/Δt"],["Lenz","induced current opposes the change"]],
13:[["Snell","n₁sinθ₁ = n₂sinθ₂"],["Index","n = c/v"],["Critical angle","sin θ<sub>c</sub> = n₂/n₁"],["Lens/mirror","1/f = 1/d<sub>o</sub> + 1/d<sub>i</sub>"],["Magnification","M = −d<sub>i</sub>/d<sub>o</sub>"],["Mirror focal length","f = R/2"]],
14:[["Wave speed","v = fλ"],["String/open pipe","f<sub>n</sub> = nv/(2L)"],["Closed pipe","f<sub>n</sub> = nv/(4L), odd n"],["Beats","|f₁ − f₂|"],["Double slit","Δy = λL/d"],["Doppler approaching","higher frequency"]],
15:[["Photon","E = hf = 1240/λ(nm) eV"],["Photoelectric","K<sub>max</sub> = hf − φ"],["de Broglie","λ = h/(mv)"],["Half-life","N = N₀(½)<sup>t/T</sup>"],["Mass–energy","1 u = 931.5 MeV"],["Spectral line","E<sub>photon</sub> = |ΔE|"]]};
const DC={8:D[10].slice(0,2).concat([["Gauss's law","∮E·dA = q<sub>enc</sub>/ε₀"],["Line of charge","E = λ/(2πε₀r)"],["Plane","E = σ/(2ε₀)"]]),9:[["Potential","V = kq/r"],["From E","ΔV = −∫E·dr"],["E from V","E<sub>x</sub> = −dV/dx"]],10:D[10].slice(4).concat([["Dielectric","C = κC₀"],["Energy density","u = ½ε₀E²"]]),11:D[11].concat([["RC","τ = RC"]]),12:[["Biot–Savart","dB = μ₀I dl×r̂/(4πr²)"],["Ampère","∮B·dl = μ₀I<sub>enc</sub>"],["Solenoid","B = μ₀nI"]],13:[["Faraday","ε = −dΦ/dt"],["Inductor","ε = −L dI/dt"],["RL","τ = L/R"],["Energy","U = ½LI²"]]};

const CA={9:[["Kelvin and liters",`${k("+")} 273 for T; ${k("×")} 10${k("^")}${k("(-)")}3 for V`,`Type T+273 and V*10^-3`],["Solve PV = nRT for P",`n·8.31·T ÷ V`,`Type n*8.31*T/V`]],
10:[["Coulomb's law",`8.99${k("2nd")}${k("EE")}9 × q₁ × q₂ ÷ r${k("x²")}`,`Type 8.99*10^9*q1*q2/r^2`],["Scientific notation",`${k("2nd")} ${k(",")} (EE) enters ×10^`,`Type 10^-6 for μ`]],
11:[["Parallel resistors",`(R₁${k("x⁻¹")} + R₂${k("x⁻¹")})${k("x⁻¹")}`,`Type 1/(1/R1+1/R2)`],["RC exponential",`1 − ${k("2nd")} ${k("LN")} (−t ÷ τ)`,`Type 1-e^(-t/τ)`]],
12:[["Field of a wire",`4π${k("2nd")}${k("EE")}−7 × I ÷ (2π r)`,`Type 4π*10^-7*I/(2πr)`],["sin θ in degrees",`MODE → DEGREE, then ${k("SIN")}`,`Wrench → Degrees`]],
13:[["Snell's law angle",`${k("2nd")} ${k("SIN")} (n₁ sin θ₁ ÷ n₂)`,`Type arcsin(n1*sin(θ1)/n2)`],["Thin lens",`(f${k("x⁻¹")} − d<sub>o</sub>${k("x⁻¹")})${k("x⁻¹")}`,`Type 1/(1/f-1/do)`]],
14:[["Doppler",`f × 343 ÷ (343 − v<sub>s</sub>)`,`Type f*343/(343-vs)`],["Fringe spacing",`λ × L ÷ d`,`Type λ*L/d`]],
15:[["Photon energy",`1240 ÷ λ`,`Type 1240/λ`],["Half-life",`N₀ × 0.5${k("^")}(t ÷ T)`,`Type N0*0.5^(t/T)`]]};
const CAC={8:CA[10],9:[["Integral of E",`${k("MATH")} → fnInt(E(X),X,a,b)`,`Type ∫ from a to b of E(x)dx`]],10:CA[10],11:CA[11],12:CA[12],13:[["RL current",`(ε ÷ R)(1 − e^(−t ÷ τ))`,`Type (ε/R)(1-e^(-t/τ))`]]};

const ref=(units)=>[["Constants",[["k = 8.99 × 10⁹ N·m²/C², ε₀ = 8.85 × 10⁻¹² C²/(N·m²)","Electric constants"],["e = 1.6 × 10⁻¹⁹ C","Elementary charge"],["μ₀ = 4π × 10⁻⁷ T·m/A","Magnetic constant"],["m<sub>e</sub> = 9.11 × 10⁻³¹ kg, m<sub>p</sub> = 1.67 × 10⁻²⁷ kg","Electron and proton mass"]].concat(units.includes(15)?[["h = 6.63 × 10⁻³⁴ J·s, hc = 1240 eV·nm","Planck"],["c = 3.00 × 10⁸ m/s; 1 u = 931.5 MeV/c²","Light; atomic mass unit"]]:[]).concat(units.includes(9)?[["R = 8.31 J/(mol·K), k<sub>B</sub> = 1.38 × 10⁻²³ J/K","Gas constants"]]:[])]];
const P2ref=ref([9,15]).concat([["Unit 9: Thermodynamics",D[9].map(([a,b])=>[b,a])],["Unit 10: Electric Force, Field, and Potential",D[10].map(([a,b])=>[b,a])],["Unit 11: Electric Circuits",D[11].map(([a,b])=>[b,a])],["Unit 12: Magnetism and Electromagnetism",D[12].map(([a,b])=>[b,a])],["Unit 13: Geometric Optics",D[13].map(([a,b])=>[b,a])],["Unit 14: Waves, Sound, and Physical Optics",D[14].map(([a,b])=>[b,a])],["Unit 15: Modern Physics",D[15].map(([a,b])=>[b,a])]]);
const EMref=ref([]).concat([8,9,10,11,12,13].map(n=>[`Unit ${n}`,DC[n].map(([a,b])=>[b,a])]));

const N2=["Thermodynamics","Electric Force, Field, and Potential","Electric Circuits","Magnetism and Electromagnetism","Geometric Optics","Waves, Sound, and Physical Optics","Modern Physics"];
const B2=["Gases, heat, the first and second laws.","Charge, Coulomb's law, fields, potential and capacitors.","Ohm's law, series and parallel, Kirchhoff, RC circuits.","Magnetic fields and forces, induction and Lenz's law.","Mirrors, refraction, total internal reflection and lenses.","Wave properties, sound, Doppler, standing waves, interference.","Photons, the photoelectric effect, atoms, nuclei and E = mc²."];
const W2=["15–18%","15–18%","15–18%","12–15%","12–15%","12–15%","12–15%"];
const NC=["Electric Charges, Fields, and Gauss's Law","Electric Potential","Conductors and Capacitors","Electric Circuits","Magnetic Fields and Electromagnetism","Electromagnetic Induction"];
const BC=["Coulomb's law, fields of continuous charges, flux and Gauss's law.","Potential energy, potential, and E = −dV/dx.","Conductors in equilibrium, capacitance, dielectrics and field energy.","Current density, Kirchhoff's rules and RC circuits with calculus.","Biot–Savart, Ampère's law and magnetic forces.","Faraday's law, inductance, RL and LC circuits."];
const WC=["15–25%","10–20%","10–15%","15–25%","10–20%","10–20%"];
const EX2={mc:"42",mcT:"85 minutes",frT:"95 minutes",note:"Format for the May 2027 exam, taken in the Bluebook app. A graphing, scientific or 4-function calculator is allowed on both sections, and Bluebook includes the Desmos graphing calculator. The equation sheet is provided."};
const EXC={mc:"42",mcT:"85 minutes",frT:"95 minutes",note:"Format for the May 2027 exam (updated by the College Board starting May 2027; earlier exams had 40 multiple choice in 80 minutes and free response in 100 minutes), taken in the Bluebook app. Calculators are allowed on both sections, and the equation sheet is provided."};

ZP.course({id:"p2",doral:"../doral/ap-physics-2/",title:"Z-AP Physics 2",short:"AP Physics 2",name:"AP Physics 2: Algebra-Based",kicker:"Z-Math · Science · Algebra-based physics",tag:"Thermodynamics to modern physics: every unit with key ideas, solved examples, leveled practice, quizzes, tests and calculator steps.",color:"#b8650f",about:"Seven units (9–15), following the College Board Course and Exam Description effective fall 2024. Weights are the share of the multiple-choice section.",refPDF:"https://apcentral.collegeboard.org/courses/ap-physics-2/exam",exam:EX2,ref:P2ref,
 units:N2.map((n,i)=>({n:i+9,name:n,w:W2[i],blurb:B2[i],topics:T[i+9],deck:D[i+9],calc:CA[i+9],mistakes:MS[i+9]}))});
ZP.course({id:"em",doral:"../doral/ap-physics-c-em/",title:"Z-AP Physics C: E&M",short:"AP Physics C: E&M",name:"AP Physics C: Electricity and Magnetism (calculus-based)",kicker:"Z-Math · Science · Calculus-based physics",tag:"Electricity and magnetism with calculus: Gauss, Ampère, Faraday, RC and RL circuits.",color:"#3d4fb5",about:"Six units (8–13), following the College Board Course and Exam Description effective fall 2024.",refPDF:"https://apcentral.collegeboard.org/courses/ap-physics-c-electricity-and-magnetism/exam",exam:EXC,ref:EMref,
 units:NC.map((n,i)=>({n:i+8,name:n,w:WC[i],blurb:BC[i],topics:TC[i+8],deck:DC[i+8],calc:CAC[i+8],mistakes:MSC[i+8]}))});
})();
