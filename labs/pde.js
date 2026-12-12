/* Partial Differential Equations tools for the Z-Math Interactive Labs */
(function () {
"use strict";
const { dec, near, C, Plot, PI, heat, contours, heatmap } = ZL, M = "−";
const piF = v => { const k = v / PI; return near(k, 0) ? "0" : near(k, 1) ? "π" : near(k, -1) ? M + "π" : near(k, Math.round(k)) ? dec(k, 0) + "π" : near(k * 2, Math.round(k * 2)) ? dec(k * 2, 0) + "π/2" : dec(v, 2); };

/* 1. Classification */
ZL.add("pde_class", { lab: "Classify Au_xx + Bu_xy + Cu_yy", title: "Classifying Second-Order PDEs", aka: "elliptic, parabolic, hyperbolic, just like conics",
  forms: "A u<sub>xx</sub> + B u<sub>xy</sub> + C u<sub>yy</sub> + (lower order) = 0 &nbsp; · &nbsp; discriminant B² − 4AC", intro: "The type of a second-order PDE is decided by the same discriminant that names a conic. Type A, B, C: the picture shows the conic Ax² + Bxy + Cy² = ±1 that goes with it, and the lab names the PDE type and its model equation.",
  rules: ["B² − 4AC &lt; 0: <b>elliptic</b> (like an ellipse). Model: Laplace u<sub>xx</sub> + u<sub>yy</sub> = 0. Steady states, smooth solutions.", "B² − 4AC = 0: <b>parabolic</b> (like a parabola). Model: heat equation u<sub>t</sub> = k u<sub>xx</sub>. Diffusion, smoothing.", "B² − 4AC &gt; 0: <b>hyperbolic</b> (like a hyperbola). Model: wave equation u<sub>tt</sub> = c²u<sub>xx</sub>. Waves travel along characteristics.", "Hyperbolic equations have two real families of characteristics with slopes dy/dx = (B ± √(B² − 4AC)) / (2A)."],
  params: [{ k: "A", lab: "A", min: -5, max: 5, step: .5, v: 1 }, { k: "B", lab: "B", min: -5, max: 5, step: .5, v: 0 }, { k: "C", lab: "C", min: -5, max: 5, step: .5, v: -1 }],
  W: 3,
  presets: [["Laplace: A = 1, C = 1", { A: 1, B: 0, C: 1 }], ["Wave: A = 1, C = −4", { A: 1, B: 0, C: -4 }], ["Heat: A = 1, B = 0, C = 0", { A: 1, B: 0, C: 0 }], ["u_xx + 2u_xy + u_yy (parabolic)", { A: 1, B: 2, C: 1 }], ["u_xy = 0 (hyperbolic)", { A: 0, B: 1, C: 0 }]],
  draw(p, V) { const { A, B } = p, Cc = p.C, D = B * B - 4 * A * Cc, f = (x, y) => A * x * x + B * x * y + Cc * y * y; let g = contours(V, f, [1], C.g, 3, { n: 160 }) + contours(V, f, [-1], C.p, 2, { n: 160 });
    const type = Math.abs(D) < 1e-9 ? "parabolic" : D < 0 ? "elliptic" : "hyperbolic";
    let ch = ""; if (type === "hyperbolic") { if (!near(A, 0)) { const m1 = (B + Math.sqrt(D)) / (2 * A), m2 = (B - Math.sqrt(D)) / (2 * A); for (let k = -6; k <= 6; k++) { g += V.line(-m1, 1, k * .6, "rgba(31,79,209,.35)", 1.2) + V.line(-m2, 1, k * .6, "rgba(217,119,6,.35)", 1.2); } ch = `dy/dx = ${dec(m1, 3)} and ${dec(m2, 3)}`; } else { const m2 = Cc / B; for (let k = -6; k <= 6; k++) g += V.line(1, 0, k * .6, "rgba(31,79,209,.35)", 1.2) + V.line(-m2, 1, k * .6, "rgba(217,119,6,.35)", 1.2); ch = `x = const and dy/dx = C/B = ${dec(m2, 3)}`; } }
    if (type === "parabolic" && !(near(A, 0) && near(Cc, 0))) { const m = near(A, 0) ? null : B / (2 * A); for (let k = -6; k <= 6; k++) g += m === null ? V.line(1, 0, k * .6, "rgba(31,79,209,.35)", 1.2) : V.line(-m, 1, k * .6, "rgba(31,79,209,.35)", 1.2); ch = m === null ? "x = const (one family)" : `dy/dx = ${dec(m, 3)} (one family)`; }
    return { g, eq: `${dec(A, 2)}u<sub>xx</sub> ${B < 0 ? M : "+"} ${dec(Math.abs(B), 2)}u<sub>xy</sub> ${Cc < 0 ? M : "+"} ${dec(Math.abs(Cc), 2)}u<sub>yy</sub> = 0`,
      info: [["B² − 4AC", `${dec(B * B, 2)} − ${dec(4 * A * Cc, 2)} = <b>${dec(D, 3)}</b>`], ["Type", `<b>${type}</b>`], ["Model equation", { elliptic: "Laplace / Poisson", parabolic: "heat / diffusion", hyperbolic: "wave" }[type]], ["Characteristics", type === "elliptic" ? "none (complex)" : ch], ["Conic (green: = 1, purple: = −1)", `${dec(A, 2)}x² + ${dec(B, 2)}xy + ${dec(Cc, 2)}y²`]] }; } });

/* 2. First-order: characteristics of the transport equation */
const U0 = { "bump": x => Math.exp(-x * x * 2), "square pulse": x => Math.abs(x) < .8 ? 1 : 0, "two bumps": x => Math.exp(-((x + 1) ** 2) * 3) + .6 * Math.exp(-((x - 1) ** 2) * 3) };
ZL.add("pde_char", { lab: "Characteristics", title: "Transport Equation & Characteristics", aka: "information rides along lines",
  forms: "u<sub>t</sub> + c(x) u<sub>x</sub> = 0, &nbsp; characteristics dx/dt = c(x), u is constant along them", intro: "Each characteristic curve in the x–t plane carries one value of u forward in time. Press ▶ Play: the top picture shows the characteristics and the current time line, the bottom picture shows the profile u(x, t).",
  rules: ["Constant speed c: characteristics are straight lines x − ct = x₀, and u(x, t) = u₀(x − ct): the shape slides without changing.", "Speed c(x) = a·x: characteristics x = x₀e^{at}; with a &gt; 0 the profile stretches out, with a &lt; 0 it squeezes in.", "Method of characteristics: solve dx/dt = c(x), then u(x, t) = u₀(x₀)."],
  params: [{ k: "mode", lab: "speed", opts: ["constant c", "c = a·x"], v: "constant c" }, { k: "c", lab: "c or a", min: -2, max: 2, step: .1, v: 1 }, { k: "u0", lab: "initial shape", opts: Object.keys(U0), v: "bump" }],
  view: "html", anim: true, tmax: () => 4, loopAnim: true,
  draw(p, V, st) { const t = st.t, u0 = U0[p.u0], cst = p.mode === "constant c", X = (x0, s) => cst ? x0 + p.c * s : x0 * Math.exp(p.c * s), back = (x, s) => cst ? x - p.c * s : x * Math.exp(-p.c * s);
    const A = new Plot({ w: 480, h: 230, x0: -6, x1: 6, y0: 0, y1: 4 }); let g = "";
    for (let x0 = -6; x0 <= 6; x0 += .5) g += A.par(s => X(x0, s), s => s, 0, 4, `rgba(31,79,209,${.25 + .6 * u0(x0)})`, 1 + 2 * u0(x0), { n: 60 });
    g += A.seg(-6, t, 6, t, C.r, 2, "6 4") + A.text(5.8, t, "t = " + dec(t, 2), C.r, 0, -6, "end");
    const B = new Plot({ w: 480, h: 200, x0: -6, x1: 6, y0: -.2, y1: 1.3 }); const h2 = B.fn(u0, "#999", 2, { dash: "5 4", n: 600 }) + B.fn(x => u0(back(x, t)), C.g, 3, { n: 600 });
    return { html: `<p class="zl-sub" style="margin:0">x–t plane: characteristics (darker = larger u₀)</p>${A.wrap(g, { xl: "x", yl: "t" })}<p class="zl-sub" style="margin:0">profile u(x, t) (dashed: t = 0)</p>${B.wrap(h2, { xl: "x", yl: "u" })}`,
      eq: cst ? `u<sub>t</sub> ${p.c < 0 ? M : "+"} ${dec(Math.abs(p.c), 2)}u<sub>x</sub> = 0` : `u<sub>t</sub> ${p.c < 0 ? M : "+"} ${dec(Math.abs(p.c), 2)}x u<sub>x</sub> = 0`,
      info: [["Characteristics", cst ? `x = x₀ + ${dec(p.c, 2)}t` : `x = x₀e^(${dec(p.c, 2)}t)`], ["Solution", cst ? `u(x, t) = u₀(x ${p.c < 0 ? "+" : M} ${dec(Math.abs(p.c), 2)}t)` : `u(x, t) = u₀(x·e^(${dec(-p.c, 2)}t))`], ["At this t", cst ? `the shape has moved ${dec(p.c * t, 2)} units` : `the shape is stretched by e^(${dec(p.c * t, 2)}) = ${dec(Math.exp(p.c * t), 3)}`]] }; } });

/* 3. Fourier series */
const FF = {
  "square wave": { f: x => x > 0 ? 1 : x < 0 ? -1 : 0, a: () => 0, b: n => n % 2 ? 4 / (PI * n) : 0, S: "f(x) = (4/π) Σ sin(nx)/n, n odd" },
  "sawtooth f(x) = x": { f: x => x, a: () => 0, b: n => 2 * (n % 2 ? 1 : -1) / n, S: "x = 2 Σ (−1)ⁿ⁺¹ sin(nx)/n" },
  "triangle f(x) = |x|": { f: x => Math.abs(x), a0: PI, a: n => n % 2 ? -4 / (PI * n * n) : 0, b: () => 0, S: "|x| = π/2 − (4/π) Σ cos(nx)/n², n odd" },
  "f(x) = x²": { f: x => x * x, a0: 2 * PI * PI / 3, a: n => 4 * (n % 2 ? -1 : 1) / (n * n), b: () => 0, S: "x² = π²/3 + 4 Σ (−1)ⁿ cos(nx)/n²" },
  "pulse (0 or 1)": { f: x => Math.abs(x) < PI / 2 ? 1 : 0, a0: 1, a: n => 2 * Math.sin(n * PI / 2) / (PI * n), b: () => 0, S: "½ + (2/π) Σ sin(nπ/2) cos(nx)/n" }
};
ZL.add("pde_fourier", { lab: "Fourier series", title: "Fourier Series", aka: "any periodic shape from sines and cosines",
  forms: "f(x) ≈ a₀/2 + Σ (aₙ cos nx + bₙ sin nx), &nbsp; aₙ = (1/π)∫f cos nx dx, &nbsp; bₙ = (1/π)∫f sin nx dx", intro: "Choose a function on [−π, π] and add terms one at a time (or press ▶ on N). The green partial sum gets closer to the gray function. The bar chart shows the size of each coefficient.",
  rules: ["Odd functions (f(−x) = −f(x)) only need sines; even functions only cosines.", "At a jump the series converges to the average of the two sides.", "Gibbs phenomenon: near a jump the partial sums overshoot by about 9%, no matter how many terms.", "Smoother functions have coefficients that shrink faster (1/n² instead of 1/n)."],
  params: [{ k: "f", lab: "function", opts: Object.keys(FF), v: "square wave" }, { k: "N", lab: "N (number of terms)", min: 1, max: 60, step: 1, v: 5 }, { k: "terms", lab: "show the first terms separately", type: "check", v: false }],
  view: "html",
  draw(p) { const F = FF[p.f], N = Math.round(p.N), a0 = F.a0 || 0, S = x => { let s = a0 / 2; for (let n = 1; n <= N; n++) s += F.a(n) * Math.cos(n * x) + F.b(n) * Math.sin(n * x); return s; }, per = x => F.f(((x + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI);
    let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 200; i++) { const v = F.f(-PI + 2 * PI * i / 200); lo = Math.min(lo, v); hi = Math.max(hi, v); } const pad = (hi - lo) * .25 + .2;
    const P = new Plot({ w: 520, h: 330, x0: -3 * PI, x1: 3 * PI, y0: lo - pad, y1: hi + pad }); let g = P.fn(per, "#999", 2.2, { n: 1200, dash: "6 4" });
    if (p.terms) for (let n = 1; n <= Math.min(N, 5); n++) { const c = F.a(n), d = F.b(n); if (Math.abs(c) + Math.abs(d) > 1e-9) g += P.fn(x => c * Math.cos(n * x) + d * Math.sin(n * x), `hsl(${n * 60},70%,45%)`, 1.2, { n: 600 }); }
    g += P.fn(S, C.g, 2.8, { n: 1500 });
    const items = []; for (let n = 1; n <= Math.min(N, 16); n++) { const c = Math.abs(F.a(n)) > 1e-9 ? F.a(n) : F.b(n); items.push([n, c, Math.abs(F.a(n)) > 1e-9 ? C.p : C.bl]); }
    let ov = -Infinity; if (p.f === "square wave" || p.f.startsWith("sawtooth")) { for (let i = 0; i <= 600; i++) ov = Math.max(ov, S(PI * i / 600 * (p.f === "square wave" ? .5 : 1) + (p.f === "square wave" ? 0 : 0))); }
    return { html: P.wrap(g, { fx: piF, sx: PI / 2, lx: PI }) + `<p class="zl-sub" style="margin:4px 0 0">Coefficients (blue: bₙ for sin, purple: aₙ for cos)</p>` + ZL.bars(items, { w: 520, h: 150, neg: true, f: v => dec(v, 2) }),
      eq: F.S, info: [["Terms used", N], ["a₀/2", dec(a0 / 2, 4)], ["S<sub>N</sub>(1)", `${dec(S(1), 4)} (true f(1) = ${dec(F.f(1), 4)})`], isFinite(ov) && ov > -Infinity ? ["Highest point of S<sub>N</sub>", `${dec(ov, 4)} (Gibbs overshoot ≈ ${dec((ov - (p.f === "square wave" ? 1 : PI)) / (p.f === "square wave" ? 2 : 2 * PI) * 100, 1)}% of the jump)`] : null] }; } });

/* 4. Heat equation */
const H0 = { "triangle": x => Math.min(x, PI - x), "square pulse": x => (x > PI / 3 && x < 2 * PI / 3) ? 2 : 0, "sin x + ½ sin 3x": x => Math.sin(x) + .5 * Math.sin(3 * x), "constant 1": () => 1, "hot left end": x => Math.max(0, 2 - x) };
ZL.add("pde_heat", { lab: "Heat equation", title: "The Heat Equation", aka: "a rod cooling down",
  forms: "u<sub>t</sub> = k u<sub>xx</sub>, 0 &lt; x &lt; π &nbsp; · &nbsp; u = Σ bₙ e^{−kn²t} sin(nx)", intro: "Pick a starting temperature for a rod and the boundary conditions, then press ▶ Play. Every sine mode decays like e^{−kn²t}, so sharp features (high n) disappear first and the rod smooths out. The colored strip is the rod; the bottom picture shows the temperature over time.",
  rules: ["Separation of variables: u = X(x)T(t) gives X″ = −λX and T′ = −kλT.", "Ends held at 0 (Dirichlet): modes sin(nx), the rod cools to 0.", "Insulated ends (Neumann, u<sub>x</sub> = 0): modes cos(nx), the rod tends to its average temperature.", "Larger k = faster diffusion. Mode n decays n² times faster than mode 1."],
  params: [{ k: "u0", lab: "initial temperature", opts: Object.keys(H0), v: "square pulse" }, { k: "bc", lab: "ends", opts: ["held at 0", "insulated"], v: "held at 0" }, { k: "k", lab: "k (diffusivity)", min: .05, max: 2, step: .05, v: .5 }],
  view: "html", anim: true, tmax: p => 3 / p.k, reset: ["u0", "bc"],
  draw(p, V, st) { const f = H0[p.u0], N = 60, dir = p.bc === "held at 0", m = 400, co = [];
    for (let n = 0; n <= N; n++) { let s = 0; for (let i = 0; i < m; i++) { const x = PI * (i + .5) / m; s += f(x) * (dir ? Math.sin(n * x) : Math.cos(n * x)); } co.push(s * 2 / m * (dir || n ? 1 : .5)); }
    const u = (x, t) => { let s = 0; for (let n = dir ? 1 : 0; n <= N; n++) s += co[n] * Math.exp(-p.k * n * n * t) * (dir ? Math.sin(n * x) : Math.cos(n * x)); return s; };
    let hi = .5; for (let i = 0; i <= 100; i++) hi = Math.max(hi, f(PI * i / 100)); const t = st.t, tm = 3 / p.k;
    const P = new Plot({ w: 480, h: 250, x0: 0, x1: PI, y0: -.2 * hi, y1: hi * 1.2 }); let g = P.fn(f, "#aaa", 2, { dash: "5 4", n: 600 }) + P.fn(x => u(x, t), C.r, 3, { n: 300 });
    let strip = ""; for (let i = 0; i < 60; i++) strip += `<rect x="${i * 8}" y="0" width="8.5" height="26" fill="${heat(u(PI * (i + .5) / 60, t) / hi)}"/>`;
    const Q = new Plot({ w: 480, h: 150, x0: 0, x1: PI, y0: 0, y1: tm }); const hm = ZL.heatmap(Q, (x, s) => u(x, s), 0, hi, 50) + Q.seg(0, t, PI, t, "#fff", 2, "5 3");
    return { html: P.wrap(g, { fx: piF, sx: PI / 4, lx: PI / 2, xl: "x", yl: "u" }) + `<svg viewBox="0 0 480 26" class="zl-svg" style="border-radius:6px">${strip}</svg>` + `<p class="zl-sub" style="margin:2px 0">u(x, t) over time (t up, x across)</p>` + Q.wrap(hm, { noAxes: true, xl: "", yl: "" }),
      eq: `u<sub>t</sub> = ${dec(p.k, 2)} u<sub>xx</sub>`, info: [["Boundary conditions", dir ? "u(0, t) = u(π, t) = 0" : "u<sub>x</sub>(0, t) = u<sub>x</sub>(π, t) = 0"], ["Series", `u = ${dir ? "" : dec(co[0], 3) + " + "}Σ bₙ e^(−${dec(p.k, 2)}n²t) ${dir ? "sin" : "cos"}(nx)`], ["First coefficients", co.slice(dir ? 1 : 0, dir ? 5 : 4).map((c, i) => `${dec(c, 3)}`).join(", ")], ["Temperature at the middle", dec(u(PI / 2, t), 4)], ["Long-term", dir ? "u → 0" : `u → average = ${dec(co[0], 3)}`]] }; } });

/* 5. Wave equation (d'Alembert) */
const W0 = { "plucked string": (x, a) => x < a ? x / a : (PI - x) / (PI - a), "mode n = 1": x => Math.sin(x), "mode n = 2": x => Math.sin(2 * x), "mode n = 3": x => Math.sin(3 * x), "modes 1 + 3": x => Math.sin(x) + .4 * Math.sin(3 * x), "bump in the middle": x => Math.exp(-((x - PI / 2) ** 2) * 12) };
ZL.add("pde_wave", { lab: "Wave equation", title: "The Wave Equation", aka: "a vibrating string",
  forms: "u<sub>tt</sub> = c² u<sub>xx</sub> &nbsp; · &nbsp; u = ½[F(x − ct) + F(x + ct)] (d'Alembert)", intro: "A string fixed at both ends starts at rest in the chosen shape. Press ▶ Play. d'Alembert's formula says the shape splits into two copies that travel left and right at speed c and reflect (upside down) at the fixed ends. Turn on the two halves to see them.",
  rules: ["F is the odd, 2π-periodic extension of the starting shape.", "Standing waves: mode n = sin(nx)cos(nct), with frequency nc/(2π).", "After time 2π/c the string is back where it started (period).", "Energy is not lost: the wave equation has no damping, unlike the heat equation."],
  params: [{ k: "u0", lab: "start", opts: Object.keys(W0), v: "plucked string" }, { k: "a", lab: "pluck position", min: .3, max: 2.8, step: .05, v: 1 }, { k: "c", lab: "c (wave speed)", min: .2, max: 2, step: .05, v: 1 }, { k: "halves", lab: "show the two traveling halves", type: "check", v: false }],
  view: "html", anim: true, loopAnim: true, tmax: p => 2 * PI / p.c, reset: ["u0"],
  draw(p, V, st) { const f = x => W0[p.u0](x, p.a), F = x => { let y = ((x % (2 * PI)) + 2 * PI) % (2 * PI); return y <= PI ? f(y) : -f(2 * PI - y); }, t = st.t, u = x => (F(x - p.c * t) + F(x + p.c * t)) / 2;
    const P = new Plot({ w: 480, h: 300, x0: 0, x1: PI, y0: -1.5, y1: 1.5 }); let g = P.fn(f, "#bbb", 1.6, { dash: "5 4", n: 600 });
    if (p.halves) g += P.fn(x => F(x - p.c * t) / 2, C.bl, 1.8, { n: 600 }) + P.fn(x => F(x + p.c * t) / 2, C.y, 1.8, { n: 600 });
    g += P.fn(u, C.r, 3.4, { n: 600 }) + P.dot(0, 0, "#111", 5) + P.dot(PI, 0, "#111", 5);
    const items = []; for (let n = 1; n <= 8; n++) { let s = 0; const m = 300; for (let i = 0; i < m; i++) { const x = PI * (i + .5) / m; s += f(x) * Math.sin(n * x); } items.push([n, s * 2 / m * Math.cos(n * p.c * t), C.bl]); }
    return { html: P.wrap(g, { fx: piF, sx: PI / 4, lx: PI / 2, xl: "x", yl: "u" }) + `<p class="zl-sub" style="margin:4px 0 0">Mode amplitudes bₙ cos(nct) right now</p>` + ZL.bars(items, { w: 480, h: 140, neg: true, max: 1, f: v => dec(v, 2) }),
      eq: `u<sub>tt</sub> = ${dec(p.c * p.c, 3)} u<sub>xx</sub>`, info: [["Period 2π/c", dec(2 * PI / p.c, 3)], ["Fundamental frequency c/(2π)", dec(p.c / (2 * PI), 4)], ["u at the middle now", dec(u(PI / 2), 4)]] }; } });

/* 6. Laplace equation on a square */
ZL.add("pde_lap", { lab: "Laplace equation", title: "Laplace's Equation", aka: "steady-state temperature in a plate",
  forms: "u<sub>xx</sub> + u<sub>yy</sub> = 0 on a square, u given on the edges", intro: "Set the temperature on each edge of a square plate. The lab solves Laplace's equation (by relaxation on a 40 × 40 grid) and shows the steady temperature: colors and isotherms. Each value inside is the average of its neighbors.",
  rules: ["Mean value property: u at a point equals the average of u on any circle around it.", "Maximum principle: the hottest and coldest points are on the boundary, never inside.", "With constant edge values, the center temperature is the average of the four edges.", "Separation of variables gives series of sin(nπx)·sinh(nπy)."],
  params: [{ k: "T", lab: "top edge", min: -10, max: 10, step: 1, v: 10 }, { k: "Bt", lab: "bottom edge", min: -10, max: 10, step: 1, v: 0 }, { k: "L", lab: "left edge", min: -10, max: 10, step: 1, v: 0 }, { k: "R", lab: "right edge", min: -10, max: 10, step: 1, v: 0 }, { k: "top", lab: "top edge shape", opts: ["constant", "sin(πx)"], v: "constant" }],
  view: "html",
  draw(p) { const n = 40, u = []; for (let i = 0; i <= n; i++) { u.push(new Float64Array(n + 1)); }
    for (let i = 0; i <= n; i++) { const x = i / n; u[i][n] = p.top === "sin(πx)" ? p.T * Math.sin(PI * x) : p.T; u[i][0] = p.Bt; } for (let j = 1; j < n; j++) { u[0][j] = p.L; u[n][j] = p.R; }
    const avg = (p.T + p.Bt + p.L + p.R) / 4; for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) u[i][j] = avg;
    const w = 1.86; for (let it = 0; it < 500; it++) { let mx = 0; for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) { const nw = (u[i + 1][j] + u[i - 1][j] + u[i][j + 1] + u[i][j - 1]) / 4, d = nw - u[i][j]; u[i][j] += w * d; mx = Math.max(mx, Math.abs(d)); } if (mx < 1e-7) break; }
    const lo = Math.min(p.T, p.Bt, p.L, p.R, 0), hi = Math.max(p.T, p.Bt, p.L, p.R, 0) || 1, P = new Plot({ w: 460, h: 460, x0: 0, x1: 1, y0: 0, y1: 1 }), U = (x, y) => { const i = Math.min(n - 1, Math.floor(x * n)), j = Math.min(n - 1, Math.floor(y * n)), fx = x * n - i, fy = y * n - j; return u[i][j] * (1 - fx) * (1 - fy) + u[i + 1][j] * fx * (1 - fy) + u[i][j + 1] * (1 - fx) * fy + u[i + 1][j + 1] * fx * fy; };
    const lv = []; for (let k = 1; k < 12; k++) lv.push(lo + (hi - lo) * k / 12);
    const g = heatmap(P, U, lo, hi, 46) + contours(P, U, lv, "rgba(0,0,0,.45)", 1.2, { n: 80 }) + P.text(.5, 1, `top ${p.top === "constant" ? dec(p.T, 0) : dec(p.T, 0) + " sin πx"}`, "#111", 0, 16, "middle") + P.text(.5, 0, "bottom " + dec(p.Bt, 0), "#111", 0, -6, "middle") + P.text(0, .5, "left " + dec(p.L, 0), "#111", 4, 0) + P.text(1, .5, "right " + dec(p.R, 0), "#111", -4, 0, "end");
    return { html: P.wrap(g, { noGrid: true }), eq: "u<sub>xx</sub> + u<sub>yy</sub> = 0", info: [["u at the center", `<b>${dec(u[n / 2][n / 2], 3)}</b>`], ["Average of the four edges", dec(avg, 3) + (p.top === "constant" ? " (equals the center value)" : "")], ["Hottest / coldest", `${dec(hi, 2)} / ${dec(lo, 2)}: on the boundary`], ["u at (0.25, 0.75)", dec(U(.25, .75), 3)]] }; } });

ZL.COURSE.pde = { all: ["pde_class", "pde_char", "pde_fourier", "pde_heat", "pde_wave", "pde_lap"],
  units: { u1: ["pde_class"], u2: ["pde_char"], u3: ["pde_fourier"], u4: ["pde_heat", "pde_fourier"], u5: ["pde_wave", "pde_fourier"], u6: ["pde_lap"] } };
})();
