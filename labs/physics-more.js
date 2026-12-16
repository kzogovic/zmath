/* More physics tools for the Z-Math Interactive Labs: thermodynamics, modern physics, capacitors, induction, Gauss's law.
   Loaded after labs/physics.js; adds the tools and maps them to AP Physics 2 and AP Physics C: E&M units. */
(function () {
"use strict";
if (!window.ZL || !ZL.add) return;
const { dec, sig, C, Plot } = ZL;
const N = (v, u, s) => sig(v, s || 3) + (u ? " " + u : "");
const Rg = 8.314, k = 8.99e9;

/* 1. Ideal gas and PV diagrams (AP Physics 2, Unit 9) */
ZL.add("ph_pv", { lab: "PV diagrams", title: "The Ideal Gas and PV Diagrams", aka: "work, heat and the first law",
  forms: "PV = nRT &nbsp; · &nbsp; ΔU = Q + W (W = work done <i>on</i> the gas) &nbsp; · &nbsp; W<sub>by gas</sub> = area under the PV curve",
  intro: "Choose a process for a monatomic ideal gas, then set the amount of gas, the starting temperature and volume, and the final volume (or, for constant volume, the final temperature). The shaded area under the path is the work done <i>by</i> the gas.",
  rules: ["Isothermal (T constant): ΔU = 0, so Q = −W; P = nRT/V is a hyperbola.", "Isobaric (P constant): W<sub>by</sub> = PΔV, a rectangle under the path.", "Isochoric (V constant): no work, so ΔU = Q.", "Adiabatic (Q = 0): PV<sup>γ</sup> constant with γ = 5/3; ΔU = W.", "For a monatomic ideal gas U = (3/2)nRT."],
  params: [{ k: "proc", lab: "process", opts: ["isothermal", "isobaric", "isochoric", "adiabatic"], v: "isothermal" },
    { k: "n", lab: "n (mol)", min: 0.2, max: 3, step: 0.1, v: 1 }, { k: "T1", lab: "T₁ (K)", min: 100, max: 800, step: 10, v: 300 },
    { k: "V1", lab: "V₁ (L)", min: 2, max: 30, step: 1, v: 10 }, { k: "V2", lab: "V₂ (L)", min: 2, max: 40, step: 1, v: 25 },
    { k: "T2", lab: "T₂ (K), isochoric only", min: 100, max: 800, step: 10, v: 600 }],
  presets: [["isothermal expansion", { proc: "isothermal", n: 1, T1: 300, V1: 10, V2: 25 }], ["isobaric compression", { proc: "isobaric", n: 1, T1: 400, V1: 30, V2: 10 }], ["heating at constant volume", { proc: "isochoric", n: 1, T1: 300, V1: 10, T2: 600 }], ["adiabatic expansion", { proc: "adiabatic", n: 1, T1: 500, V1: 8, V2: 24 }]],
  plot(p) { const Vmax = Math.max(p.V1, p.V2) * 1.25 + 2, P1 = p.n * Rg * p.T1 / p.V1; const Pmax = Math.max(P1, p.proc === "isochoric" ? p.n * Rg * p.T2 / p.V1 : P1) * 1.3;
    return new Plot({ w: 520, h: 400, x0: -Vmax * 0.06, x1: Vmax, y0: -Pmax * 0.07, y1: Pmax }); },
  grid() { return { xl: "V (L)", yl: "P (kPa)" }; },
  draw(p, V) { const g5 = 5 / 3, P1 = p.n * Rg * p.T1 / p.V1; let P2, V2 = p.V2, T2, Wby, f;
    if (p.proc === "isothermal") { f = v => P1 * p.V1 / v; P2 = f(V2); T2 = p.T1; Wby = p.n * Rg * p.T1 * Math.log(V2 / p.V1); }
    else if (p.proc === "isobaric") { f = () => P1; P2 = P1; T2 = p.T1 * V2 / p.V1; Wby = P1 * (V2 - p.V1); }
    else if (p.proc === "isochoric") { V2 = p.V1; T2 = p.T2; P2 = p.n * Rg * T2 / p.V1; Wby = 0; f = null; }
    else { f = v => P1 * Math.pow(p.V1 / v, g5); P2 = f(V2); T2 = P2 * V2 / (p.n * Rg); Wby = (P1 * p.V1 - P2 * V2) / (g5 - 1); }
    const dU = 1.5 * p.n * Rg * (T2 - p.T1), Won = -Wby; let Q = dU - Won; if (Math.abs(Q) < 1e-6 * (Math.abs(dU) + 1)) Q = 0; let g = "";
    if (f) { const a = Math.min(p.V1, V2), b = Math.max(p.V1, V2), pts = [[a, 0]]; for (let i = 0; i <= 120; i++) { const v = a + (b - a) * i / 120; pts.push([v, f(v)]); } pts.push([b, 0]);
      g += V.path(pts, "none", 0, { fill: "rgba(31,79,209,.14)", close: true });
      for (let T of [p.T1 * 0.5, p.T1, p.T1 * 1.5, p.T1 * 2]) g += V.fn(v => p.n * Rg * T / v, "#cfcfcf", 1, { a: 0.5, dash: "3 4" });
      g += V.fn(f, C.b, 3.2, { a: Math.min(p.V1, V2), b: Math.max(p.V1, V2) }); }
    else g += V.seg(p.V1, P1, p.V1, P2, C.b, 3.2);
    const mid = f ? [(p.V1 + V2) / 2, f((p.V1 + V2) / 2)] : [p.V1, (P1 + P2) / 2];
    g += V.arrow(mid[0] - (V2 - p.V1) * 0.02, mid[1] - (P2 - P1) * 0.02, mid[0] + (V2 - p.V1) * 0.03, f ? f(mid[0] + (V2 - p.V1) * 0.03) : mid[1] + (P2 - P1) * 0.06, C.b, 3);
    g += V.dot(p.V1, P1, C.g, 6, "1") + V.dot(V2, P2, C.r, 6, "2");
    const sign = v => v > 0.5 ? "positive" : v < -0.5 ? "negative" : "zero";
    return { g, eq: `${p.proc}: state 1 → state 2`,
      info: [["P₁, V₁, T₁", `${dec(P1, 1)} kPa, ${dec(p.V1, 1)} L, ${dec(p.T1, 0)} K`], ["P₂, V₂, T₂", `${dec(P2, 1)} kPa, ${dec(V2, 1)} L, ${dec(T2, 0)} K`],
        ["W by gas (area)", N(Wby, "J")], ["W on gas", N(Won, "J")], ["ΔU = (3/2)nRΔT", N(dU, "J")], ["Q = ΔU − W<sub>on</sub>", N(Q, "J")]],
      steps: `<b>First law, ΔU = Q + W<sub>on</sub></b><ol><li>ΔU = (3/2)(${dec(p.n, 1)})(8.314)(${dec(T2, 0)} − ${dec(p.T1, 0)}) = ${N(dU, "J")} (${sign(dU)}).</li><li>W<sub>on</sub> = −(area under the path) = ${N(Won, "J")}${Wby > 0.5 ? " (the gas expands and does work)" : Wby < -0.5 ? " (the gas is compressed)" : " (no volume change)"}.</li><li>Q = ΔU − W<sub>on</sub> = ${N(Q, "J")}: heat ${Q > 0.5 ? "flows into" : Q < -0.5 ? "flows out of" : "neither enters nor leaves"} the gas.</li></ol><p class="zl-sub">Pressure in kPa times volume in L gives joules, so the area is read directly in J.</p>` }; } });

/* 2. Photoelectric effect (AP Physics 2, Unit 15) */
const METALS = { sodium: 2.28, potassium: 2.30, zinc: 4.30, copper: 4.70 };
ZL.add("ph_photo", { lab: "Photoelectric effect", title: "The Photoelectric Effect", aka: "light as photons",
  forms: "E = hf = hc/λ &nbsp; · &nbsp; K<sub>max</sub> = hf − φ &nbsp; · &nbsp; hc ≈ 1240 eV·nm",
  intro: "Shine light of one wavelength on a metal. A photon ejects an electron only if its energy hf is at least the work function φ. Change the wavelength, the intensity and the metal. The graph shows K<sub>max</sub> against frequency; the slope is Planck’s constant.",
  rules: ["Below the threshold frequency f₀ = φ/h, no electrons are emitted, however bright the light.", "Above f₀, K<sub>max</sub> = hf − φ grows linearly with f, with slope h.", "Intensity changes the <i>number</i> of photons, so the current, but not K<sub>max</sub>.", "The stopping potential is V<sub>s</sub> = K<sub>max</sub>/e."],
  params: [{ k: "metal", lab: "metal", opts: Object.keys(METALS), v: "sodium" }, { k: "lam", lab: "wavelength λ (nm)", min: 150, max: 700, step: 5, v: 400 }, { k: "I", lab: "intensity (relative)", min: 1, max: 10, step: 1, v: 5 }],
  plot() { return new Plot({ w: 520, h: 380, x0: -0.6, x1: 20, y0: -5.5, y1: 5 }); },
  grid() { return { xl: "f (× 10¹⁴ Hz)", yl: "K_max (eV)" }; },
  draw(p, V) { const phi = METALS[p.metal], F = 2998 / p.lam, E = 1240 / p.lam, K = E - phi, f0 = phi / 0.4136; let g = "";
    g += V.fn(x => 0.4136 * x - phi, "#bbb", 1.6, { dash: "6 5" }); g += V.fn(x => 0.4136 * x - phi, C.b, 3, { a: f0 });
    g += V.seg(0, -phi, f0, 0, "#bbb", 1.2, "2 4") + V.dot(0, -phi, C.p, 5, "−φ") + V.dot(f0, 0, C.o, 6, "f₀");
    g += V.seg(F, -5.5, F, 5, K > 0 ? C.g : C.r, 1.4, "4 4");
    if (K > 0) g += V.dot(F, K, C.g, 7, "K = " + dec(K, 2) + " eV"); else g += V.dot(F, 0, C.r, 7, "no emission", true);
    const n = K > 0 ? p.I : 0;
    return { g, eq: `photon energy hf = ${dec(E, 3)} eV, work function φ = ${dec(phi, 2)} eV`,
      info: [["frequency f", N(F * 1e14, "Hz")], ["photon energy", dec(E, 3) + " eV"], ["threshold f₀", N(f0 * 1e14, "Hz") + ` (λ₀ = ${dec(1240 / phi, 0)} nm)`], ["K<sub>max</sub>", K > 0 ? dec(K, 3) + " eV" : "none: hf &lt; φ"], ["stopping potential", K > 0 ? dec(K, 3) + " V" : "—"], ["electrons per second", K > 0 ? "∝ intensity: " + "●".repeat(n) : "0 at any intensity"]],
      steps: `<b>Energy of one photon</b><ol><li>E = hc/λ = 1240 eV·nm / ${p.lam} nm = ${dec(E, 3)} eV.</li><li>${K > 0 ? `E &gt; φ, so K<sub>max</sub> = ${dec(E, 3)} − ${dec(phi, 2)} = ${dec(K, 3)} eV and V<sub>s</sub> = ${dec(K, 3)} V.` : `E &lt; φ = ${dec(phi, 2)} eV: no electron can escape. Making the light brighter adds photons, but none has enough energy.`}</li></ol>` }; } });

/* 3. RC circuits (AP Physics 2, Unit 11; AP Physics C: E&M, Units 10–11) */
ZL.add("ph_rc", { lab: "RC circuits", title: "Charging and Discharging a Capacitor", aka: "RC circuits and the time constant",
  forms: "τ = RC &nbsp; · &nbsp; charging: q = Cε(1 − e<sup>−t/τ</sup>), I = (ε/R)e<sup>−t/τ</sup> &nbsp; · &nbsp; discharging: q = Q₀e<sup>−t/τ</sup>",
  intro: "Charge or discharge a capacitor through a resistor. Press ▶ Play or drag the time slider. The graph shows the capacitor voltage V<sub>C</sub> and the current I; the dashed line marks one time constant τ = RC.",
  rules: ["At t = 0 an uncharged capacitor acts like a wire: I = ε/R.", "After a long time it acts like a break in the circuit: I = 0 and V<sub>C</sub> = ε.", "After one time constant the charge is 1 − 1/e ≈ 63% of its final value (charging), or 37% of its start (discharging).", "Kirchhoff’s loop rule: ε − IR − q/C = 0 gives the differential equation R dq/dt + q/C = ε."],
  params: [{ k: "mode", lab: "mode", opts: ["charging", "discharging"], v: "charging" }, { k: "E", lab: "ε (V)", min: 1, max: 24, step: 1, v: 12 }, { k: "R", lab: "R (kΩ)", min: 1, max: 100, step: 1, v: 20 }, { k: "Cu", lab: "C (μF)", min: 10, max: 1000, step: 10, v: 100 }, { k: "t", lab: "time t (s)", min: 0, max: 20, step: 0.05, v: 2 }],
  anim: true, tunit: " s", tmax: p => 5 * p.R * p.Cu / 1000, reset: ["mode", "E", "R", "Cu"],
  plot(p) { const tau = p.R * p.Cu / 1000; return new Plot({ w: 520, h: 380, x0: -tau * 0.25, x1: 5 * tau, y0: -p.E * 0.12, y1: p.E * 1.15 }); },
  grid() { return { xl: "t (s)", yl: "V_C (V)" }; },
  draw(p, V, st) { const tau = p.R * p.Cu / 1000, ch = p.mode === "charging"; const t = st.play || st.t > 0 ? st.t : p.t;
    const vc = x => ch ? p.E * (1 - Math.exp(-x / tau)) : p.E * Math.exp(-x / tau), cur = x => p.E / (p.R * 1000) * Math.exp(-x / tau);
    const Iscale = p.E / (p.E / (p.R * 1000)); let g = "";
    g += V.seg(tau, -p.E, tau, p.E * 1.2, C.gr, 1.2, "5 5") + V.text(tau, p.E * 1.1, "τ = " + dec(tau, 2) + " s", C.gr, 6, 0, "start");
    g += V.seg(0, p.E, 5 * tau, p.E, "#ccc", 1, "3 4");
    g += V.fn(x => cur(x) * Iscale, C.r, 2.4, { a: 0 }) + V.fn(vc, C.b, 3, { a: 0 });
    g += V.dot(t, vc(t), C.b, 6) + V.dot(t, cur(t) * Iscale, C.r, 6);
    const q = p.Cu * vc(t);
    return { g, eq: `<span style="color:${C.b}">V<sub>C</sub>(t)</span> and <span style="color:${C.r}">I(t)</span> (current scaled so I₀ reaches ε on the axis)`,
      info: [["τ = RC", dec(tau, 3) + " s"], ["t", dec(t, 2) + " s = " + dec(t / tau, 2) + " τ"], ["V<sub>C</sub>", dec(vc(t), 3) + " V"], ["V<sub>R</sub> = IR", dec(ch ? p.E - vc(t) : vc(t), 3) + " V"], ["current I", N(cur(t) * 1000, "mA")], ["charge q", N(q, "μC")], ["energy stored", N(0.5 * p.Cu * 1e-6 * vc(t) ** 2, "J")]],
      steps: `<b>${ch ? "Charging" : "Discharging"}</b><ol><li>τ = RC = (${p.R} kΩ)(${p.Cu} μF) = ${dec(tau, 3)} s.</li><li>${ch ? `V<sub>C</sub> = ε(1 − e<sup>−t/τ</sup>) = ${p.E}(1 − e<sup>−${dec(t / tau, 3)}</sup>) = ${dec(vc(t), 3)} V` : `V<sub>C</sub> = ε e<sup>−t/τ</sup> = ${p.E} e<sup>−${dec(t / tau, 3)}</sup> = ${dec(vc(t), 3)} V`}.</li><li>I = (ε/R)e<sup>−t/τ</sup> = ${N(cur(t) * 1000, "mA")}${ch ? ": the current is largest at t = 0 and dies away." : ", flowing the opposite way."}</li></ol>` }; } });

/* 4. Faraday's law: a generator (AP Physics 2, Unit 12; AP Physics C: E&M, Unit 13) */
ZL.add("ph_induct", { lab: "Faraday's law", title: "Faraday’s Law: a Rotating Loop", aka: "flux, emf and Lenz’s law",
  forms: "Φ<sub>B</sub> = BA cos ωt &nbsp; · &nbsp; ε = −N dΦ<sub>B</sub>/dt = NBAω sin ωt &nbsp; · &nbsp; ε<sub>max</sub> = NBAω",
  intro: "A coil of N turns and area A spins at angular speed ω in a uniform magnetic field B. The flux through it rises and falls; the induced emf is −N times the <i>rate of change</i> of the flux. Press ▶ Play and compare the two graphs.",
  rules: ["The emf is largest when the flux is zero (changing fastest), and zero when the flux is largest.", "Doubling ω doubles both the frequency and the peak emf.", "Lenz’s law: the induced current makes a field that opposes the change in flux.", "The emf is a sine wave: this is how an AC generator works."],
  params: [{ k: "B", lab: "B (T)", min: 0.05, max: 1, step: 0.05, v: 0.4 }, { k: "Acm", lab: "A (cm²)", min: 10, max: 400, step: 10, v: 100 }, { k: "Nt", lab: "N (turns)", min: 1, max: 200, step: 1, v: 50 }, { k: "w", lab: "ω (rad/s)", min: 1, max: 20, step: 0.5, v: 6 }],
  anim: true, loopAnim: true, tunit: " s", tmax: p => 2 * (2 * Math.PI / p.w), reset: ["w"],
  plot(p) { const T = 2 * Math.PI / p.w; return new Plot({ w: 520, h: 380, x0: -T * 0.1, x1: 2 * T, y0: -1.35, y1: 1.35 }); },
  grid() { return { xl: "t (s)", yl: "fraction of max" }; },
  draw(p, V, st) { const A = p.Acm * 1e-4, Phi0 = p.B * A, emax = p.Nt * p.B * A * p.w, T = 2 * Math.PI / p.w, t = st.t; let g = "";
    g += V.fn(x => Math.cos(p.w * x), C.b, 2.6, { a: 0 }) + V.fn(x => Math.sin(p.w * x), C.r, 2.8, { a: 0 });
    g += V.seg(t, -1.35, t, 1.35, C.gr, 1.2, "4 4") + V.dot(t, Math.cos(p.w * t), C.b, 6) + V.dot(t, Math.sin(p.w * t), C.r, 6);
    const ang = (p.w * t) % (2 * Math.PI), cx = V.X(2 * T * 0.82), cy = V.Y(0.95), rx = 34 * Math.abs(Math.cos(ang)) + 2;
    g += `<g><text x="${cx - 62}" y="${cy - 36}" font-size="12" fill="#555">B →</text>${[-24, -8, 8, 24].map(d => `<line x1="${cx - 60}" y1="${cy + d}" x2="${cx + 60}" y2="${cy + d}" stroke="#ddd"/>`).join("")}<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="34" fill="rgba(29,78,137,.10)" stroke="${C.b}" stroke-width="3"/></g>`;
    return { g, eq: `<span style="color:${C.b}">Φ<sub>B</sub>/Φ<sub>max</sub> = cos ωt</span> &nbsp; <span style="color:${C.r}">ε/ε<sub>max</sub> = sin ωt</span>`,
      info: [["Φ<sub>max</sub> = BA", N(Phi0, "Wb")], ["ε<sub>max</sub> = NBAω", N(emax, "V")], ["period T = 2π/ω", dec(T, 3) + " s"], ["now: Φ<sub>B</sub>", N(Phi0 * Math.cos(p.w * t), "Wb")], ["now: ε", N(emax * Math.sin(p.w * t), "V")]],
      steps: `<b>From flux to emf</b><ol><li>Φ<sub>B</sub> = BA cos ωt, so dΦ<sub>B</sub>/dt = −BAω sin ωt.</li><li>ε = −N dΦ<sub>B</sub>/dt = NBAω sin ωt, with peak NBAω = (${p.Nt})(${p.B})(${dec(A, 4)})(${p.w}) = ${N(emax, "V")}.</li><li>The emf is a derivative of the flux, so it peaks when the flux crosses zero, a quarter period later.</li></ol>` }; } });

/* 5. Gauss's law for spheres (AP Physics C: E&M, Units 8 and 10) */
ZL.add("ph_gauss", { lab: "Gauss's law", title: "Gauss’s Law for Spheres", aka: "the field inside and outside",
  forms: "∮ E · dA = q<sub>enc</sub>/ε₀ &nbsp; · &nbsp; outside: E = kQ/r² &nbsp; · &nbsp; inside a uniform sphere: E = kQr/R³",
  intro: "Choose a charged sphere and move the Gaussian surface (radius r). By symmetry E is the same everywhere on the surface, so E·4πr² = q<sub>enc</sub>/ε₀. The graph shows E(r); the dot is your Gaussian surface.",
  rules: ["Conducting sphere or thin shell: all the charge is on the surface, so q<sub>enc</sub> = 0 and E = 0 inside.", "Uniformly charged insulating sphere: q<sub>enc</sub> = Q(r/R)³, so E grows linearly inside.", "Outside any spherically symmetric charge, E = kQ/r², as if the charge were a point at the center.", "E is continuous at r = R for the insulator but jumps for the conductor."],
  params: [{ k: "type", lab: "sphere", opts: ["conductor / shell", "uniform insulator"], v: "uniform insulator" }, { k: "Q", lab: "Q (nC)", min: 1, max: 50, step: 1, v: 10 }, { k: "Rc", lab: "R (cm)", min: 2, max: 20, step: 1, v: 10 }, { k: "r", lab: "Gaussian r (cm)", min: 0.5, max: 40, step: 0.5, v: 5 }],
  plot(p) { const R = p.Rc / 100, Emax = k * p.Q * 1e-9 / (R * R) / 1000; return new Plot({ w: 520, h: 380, x0: -2, x1: 42, y0: -Emax * 0.1, y1: Emax * 1.3 }); },
  grid() { return { xl: "r (cm)", yl: "E (kN/C)" }; },
  draw(p, V) { const R = p.Rc / 100, Q = p.Q * 1e-9, ins = p.type !== "conductor / shell";
    const E = rc => { const r = rc / 100; return (r < R ? (ins ? k * Q * r / (R ** 3) : 0) : k * Q / (r * r)) / 1000; };
    let g = V.seg(p.Rc, -1e9, p.Rc, 1e9, C.gr, 1.2, "5 5") + V.text(p.Rc, V.y1 * 0.95, "r = R", C.gr, 6, 0, "start");
    g += V.fn(E, C.b, 3, { a: 0.05, b: p.Rc - 0.001 }) + V.fn(E, C.b, 3, { a: p.Rc });
    if (!ins) g += V.dot(p.Rc, 0, C.b, 5, "", true) + V.dot(p.Rc, E(p.Rc), C.b, 5);
    g += V.dot(p.r, E(p.r), C.r, 7);
    const r = p.r / 100, qenc = p.r < p.Rc ? (ins ? Q * (r / R) ** 3 : 0) : Q, e = E(p.r) * 1000, flux = qenc / 8.854e-12;
    return { g, eq: `${ins ? "uniform insulating sphere" : "conducting sphere (or thin shell)"}, Q = ${p.Q} nC, R = ${p.Rc} cm`,
      info: [["Gaussian radius r", p.r + " cm (" + (p.r < p.Rc ? "inside" : "outside") + ")"], ["q<sub>enc</sub>", N(qenc * 1e9, "nC")], ["flux q<sub>enc</sub>/ε₀", N(flux, "N·m²/C")], ["E at r", N(e, "N/C")]],
      steps: `<b>Gauss’s law at r = ${p.r} cm</b><ol><li>Symmetry: E is radial and has the same size on the whole sphere, so ∮E·dA = E(4πr²).</li><li>q<sub>enc</sub> = ${p.r < p.Rc ? (ins ? `Q(r/R)³ = ${p.Q}(${dec(p.r / p.Rc, 3)})³ = ${dec(qenc * 1e9, 3)} nC` : "0 (the charge sits on the surface)") : `Q = ${p.Q} nC`}.</li><li>E = q<sub>enc</sub>/(4πε₀r²) = ${N(e, "N/C")}.</li></ol>` }; } });

/* Map the new tools to units */
const PC = ZL.COURSE.physics; if (!PC) return;
const addTo = (arr, keys) => keys.forEach(k => { if (!arr.includes(k)) arr.push(k); });
addTo(PC.all, ["ph_pv", "ph_photo", "ph_rc", "ph_induct", "ph_gauss"]);
addTo(PC.p2, ["ph_pv", "ph_rc", "ph_induct", "ph_photo"]);
addTo(PC.em, ["ph_gauss", "ph_rc", "ph_induct"]);
const U2 = PC.unitsP2, UE = PC.unitsEM;
U2[9] = ["ph_pv"]; U2[11] = ["ph_circuit", "ph_rc"]; U2[12] = ["ph_bfield", "ph_induct"]; U2[15] = ["ph_photo"];
UE[8] = ["ph_efield", "ph_gauss"]; UE[10] = ["ph_gauss", "ph_rc", "ph_efield"]; UE[11] = ["ph_circuit", "ph_rc"]; UE[13] = ["ph_induct", "ph_bfield"];
})();
