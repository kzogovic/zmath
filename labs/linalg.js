/* Linear Algebra tools for the Z-Math Interactive Labs */
(function () {
"use strict";
const { dec, fmt, frc, near, C, Plot, PI } = ZL, M = "−";
const mat = (r) => `<span class="zl-mat" style="grid-template-columns:repeat(${r[0].length},auto)">${r.flat().map(v => `<span>${typeof v === "number" ? dec(v, 3) : v}</span>`).join("")}</span>`;
const vec = (a) => mat(a.map(v => [v]));
const sgn = v => (v < 0 ? ` ${M} ` : " + ") + dec(Math.abs(v), 3);
const lineS = (a, b, c) => { let s = ""; [[a, "x"], [b, "y"]].forEach(([k, v]) => { if (near(k, 0)) return; const A = Math.abs(k); s += (s ? (k < 0 ? ` ${M} ` : " + ") : (k < 0 ? M : "")) + (near(A, 1) ? "" : dec(A, 3)) + v; }); return (s || "0") + " = " + dec(c, 3); };
const eig2 = (a, b, c, d) => { const tr = a + d, det = a * d - b * c, D = tr * tr - 4 * det; if (D < -1e-12) return { tr, det, D, cx: true, re: tr / 2, im: Math.sqrt(-D) / 2 }; const s = Math.sqrt(Math.max(0, D)), l1 = (tr + s) / 2, l2 = (tr - s) / 2;
  const v = l => { if (Math.abs(b) > 1e-9) return [b, l - a]; if (Math.abs(c) > 1e-9) return [l - d, c]; return near(l, a) ? [1, 0] : [0, 1]; }; return { tr, det, D, l: [l1, l2], v: [v(l1), near(l1, l2) && near(b, 0) && near(c, 0) ? [0, 1] : v(l2)] }; };

/* 1. Systems of two linear equations */
ZL.add("la_sys", { lab: "2×2 systems", title: "Linear Systems", aka: "two equations, two lines, one picture",
  forms: "a₁x + b₁y = c₁ &nbsp; and &nbsp; a₂x + b₂y = c₂", intro: "Each equation is a line. The solution of the system is where the lines meet. Type the six numbers and watch the lines move, the determinant change and the row reduction update.",
  rules: ["det = a₁b₂ − a₂b₁ ≠ 0: the lines cross, exactly one solution.", "det = 0 and the equations are multiples: the same line, infinitely many solutions.", "det = 0 otherwise: parallel lines, no solution (inconsistent).", "Cramer's rule: x = (c₁b₂ − c₂b₁)/det, y = (a₁c₂ − a₂c₁)/det."],
  params: [["a1", 1], ["b1", 1], ["c1", 4], ["a2", 2], ["b2", -1], ["c2", 2]].map(([k, v]) => ({ k, lab: k[0] + "<sub>" + k[1] + "</sub>", min: -10, max: 10, step: 1, v })),
  W: 8,
  presets: [["one solution", { a1: 1, b1: 1, c1: 4, a2: 2, b2: -1, c2: 2 }], ["parallel (no solution)", { a1: 1, b1: 2, c1: 4, a2: 2, b2: 4, c2: 2 }], ["same line (infinitely many)", { a1: 1, b1: -1, c1: 1, a2: 3, b2: -3, c2: 3 }], ["x = 3, y = −2", { a1: 2, b1: 3, c1: 0, a2: 1, b2: -1, c2: 5 }]],
  draw(p, V) { const { a1, b1, c1, a2, b2, c2 } = p, det = a1 * b2 - a2 * b1; let g = "";
    if (!(near(a1, 0) && near(b1, 0))) g += V.line(a1, b1, c1, C.bl, 3); if (!(near(a2, 0) && near(b2, 0))) g += V.line(a2, b2, c2, C.y, 3, near(det, 0) && near(a1 * c2 - a2 * c1, 0) && near(b1 * c2 - b2 * c1, 0) ? "9 7" : "");
    let res;
    if (!near(det, 0)) { const x = (c1 * b2 - c2 * b1) / det, y = (a1 * c2 - a2 * c1) / det; g += V.dot(x, y, C.r, 6, `(${dec(x, 2)}, ${dec(y, 2)})`); res = `one solution: x = ${dec(x, 3)}, y = ${dec(y, 3)}`; }
    else res = near(a1 * c2 - a2 * c1, 0) && near(b1 * c2 - b2 * c1, 0) ? "infinitely many solutions (the same line)" : "no solution (parallel lines)";
    const m = a1 !== 0 ? a2 / a1 : 0;
    const steps = near(a1, 0) ? "" : `<b>Row reduction</b><ol><li>Augmented matrix ${mat([[a1, b1, "|", c1], [a2, b2, "|", c2]])}</li><li>R₂ → R₂ ${m >= 0 ? M : "+"} ${dec(Math.abs(m), 3)}·R₁: ${mat([[a1, b1, "|", c1], [0, b2 - m * b1, "|", c2 - m * c1]])}</li><li>${near(b2 - m * b1, 0) ? (near(c2 - m * c1, 0) ? "Row of zeros: a free variable, infinitely many solutions." : "0 = " + dec(c2 - m * c1, 3) + " is false: no solution.") : `y = ${dec(c2 - m * c1, 3)} ÷ ${dec(b2 - m * b1, 3)} = ${dec((c2 - m * c1) / (b2 - m * b1), 3)}, then back-substitute into row 1.`}</li></ol>`;
    return { g, eq: `<span style="color:${C.bl}">${lineS(a1, b1, c1)}</span><br><span style="color:${C.y}">${lineS(a2, b2, c2)}</span>`, info: [["Coefficient matrix A", mat([[a1, b1], [a2, b2]])], ["det A = a₁b₂ − a₂b₁", `${dec(a1 * b2, 3)} − ${dec(a2 * b1, 3)} = <b>${dec(det, 3)}</b>`], ["Result", `<b>${res}</b>`]], steps }; } });

/* 2. Matrix as a transformation */
ZL.add("la_trans", { lab: "Matrix transformations", title: "A Matrix Moves the Plane", aka: "columns = where î and ĵ land",
  forms: "A = [a b; c d] sends (x, y) to (ax + by, cx + dy)", intro: "A 2×2 matrix is a machine that moves every point of the plane. Its first column is where î = (1, 0) lands and its second column is where ĵ = (0, 1) lands. Drag the two arrow tips or type a, b, c, d. The blue square becomes a parallelogram whose area is |det A|.",
  rules: ["det A = ad − bc = the factor that areas are multiplied by.", "det A &lt; 0: the plane is flipped (the letter F is mirrored).", "det A = 0: the plane is squashed onto a line or a point, so A has no inverse.", "Composition: applying B then A is the product AB (order matters).", "Lines through the origin stay lines through the origin; grid lines stay parallel and evenly spaced."],
  params: [{ k: "a", lab: "a", min: -3, max: 3, step: .25, v: 1 }, { k: "b", lab: "b", min: -3, max: 3, step: .25, v: 1 }, { k: "c", lab: "c", min: -3, max: 3, step: .25, v: 0 }, { k: "d", lab: "d", min: -3, max: 3, step: .25, v: 1 }, { k: "orig", lab: "show the original grid", type: "check", v: true }],
  W: 5, snapTo: .25,
  presets: [["identity", { a: 1, b: 0, c: 0, d: 1 }], ["rotate 90°", { a: 0, b: -1, c: 1, d: 0 }], ["rotate 30°", { a: Math.cos(PI / 6), b: -Math.sin(PI / 6), c: Math.sin(PI / 6), d: Math.cos(PI / 6) }], ["shear", { a: 1, b: 1, c: 0, d: 1 }], ["reflect in y = x", { a: 0, b: 1, c: 1, d: 0 }], ["stretch ×2, ×½", { a: 2, b: 0, c: 0, d: .5 }], ["project onto x-axis", { a: 1, b: 0, c: 0, d: 0 }], ["det 0", { a: 1, b: 2, c: .5, d: 1 }]],
  handles: p => [{ id: "i", x: p.a, y: p.c, col: C.g }, { id: "j", x: p.b, y: p.d, col: C.r }],
  drag(p, id, x, y) { if (id === "i") { p.a = x; p.c = y; } else { p.b = x; p.d = y; } },
  draw(p, V) { const { a, b, c, d } = p, T = (x, y) => [a * x + b * y, c * x + d * y], det = a * d - b * c; let g = "";
    for (let k = -8; k <= 8; k++) { const A = T(k, -12), B = T(k, 12), A2 = T(-12, k), B2 = T(12, k); g += V.seg(...A, ...B, "rgba(15,122,108,.28)", 1.2) + V.seg(...A2, ...B2, "rgba(15,122,108,.28)", 1.2); }
    if (p.orig) g += V.path([[0, 0], [1, 0], [1, 1], [0, 1]], "#999", 1.5, { close: true, dash: "4 4" });
    const sq = [[0, 0], [1, 0], [1, 1], [0, 1]].map(q => T(...q)); g += V.path(sq, det >= 0 ? C.bl : C.r, 2, { close: true, fill: det >= 0 ? "rgba(31,79,209,.18)" : "rgba(194,58,82,.18)" });
    const F = [[.25, .2], [.25, .85], [.7, .85], [.25, .85], [.25, .55], [.6, .55]].map(q => T(...q)); g += V.path(F, "#111", 3.2);
    g += V.arrow(0, 0, a, c, C.g, 3.5, "Aî") + V.arrow(0, 0, b, d, C.r, 3.5, "Aĵ");
    const e = eig2(a, b, c, d); if (!e.cx) e.v.forEach((v, i) => { if (Math.hypot(...v) > 1e-9) g += V.line(-v[1], v[0], 0, C.p, 1.4, "6 5"); });
    const inv = near(det, 0) ? "none (det = 0)" : mat([[d / det, -b / det], [-c / det, a / det]]);
    return { g, eq: `A = ${mat([[a, b], [c, d]])}`, info: [["det A = ad − bc", `<b>${dec(det, 3)}</b>: areas × ${dec(Math.abs(det), 3)}${det < 0 ? ", flipped" : near(det, 0) ? ", squashed flat" : ""}`], ["A⁻¹", inv], ["trace a + d", dec(a + d, 3)], ["Eigenvalues", e.cx ? `${dec(e.re, 3)} ± ${dec(e.im, 3)}i (no real eigenvector: the plane turns)` : `λ = ${dec(e.l[0], 3)}, ${dec(e.l[1], 3)} (dashed purple lines stay on themselves)`], ["î → ", `(${dec(a, 2)}, ${dec(c, 2)})`], ["ĵ → ", `(${dec(b, 2)}, ${dec(d, 2)})`]] }; } });

/* 3. Eigenvectors */
ZL.add("la_eig", { lab: "Eigenvectors", title: "Eigenvalues & Eigenvectors", aka: "Av = λv: vectors that only stretch",
  forms: "det(A − λI) = λ² − (tr A)λ + det A = 0", intro: "Turn the unit vector v all the way around (press ▶ next to the angle). For most directions Av points somewhere else. When Av lines up with v, you have found an eigenvector, and the stretch factor is the eigenvalue λ. The green ellipse is where the whole unit circle lands.",
  rules: ["Eigenvalues are the roots of λ² − (tr A)λ + det A = 0.", "λ₁ + λ₂ = trace, λ₁·λ₂ = det.", "Negative λ: Av points the opposite way. λ = 0: v is squashed to the origin.", "Complex λ: no real direction stays put, the matrix rotates every vector.", "Symmetric matrices (b = c) always have real eigenvalues and perpendicular eigenvectors."],
  params: [{ k: "a", lab: "a", min: -3, max: 3, step: .25, v: 2 }, { k: "b", lab: "b", min: -3, max: 3, step: .25, v: 1 }, { k: "c", lab: "c", min: -3, max: 3, step: .25, v: 1 }, { k: "d", lab: "d", min: -3, max: 3, step: .25, v: 2 }, { k: "th", lab: "angle of v (°)", min: 0, max: 360, step: 1, v: 20 }],
  W: 4,
  presets: [["symmetric [2 1; 1 2]", { a: 2, b: 1, c: 1, d: 2 }], ["[3 1; 0 2]", { a: 3, b: 1, c: 0, d: 2 }], ["rotation (complex λ)", { a: 0, b: -1, c: 1, d: 0 }], ["negative λ [1 2; 2 1]", { a: 1, b: 2, c: 2, d: 1 }], ["repeated λ (shear)", { a: 1, b: 1, c: 0, d: 1 }]],
  draw(p, V) { const { a, b, c, d } = p, t = p.th * PI / 180, v = [Math.cos(t), Math.sin(t)], Av = [a * v[0] + b * v[1], c * v[0] + d * v[1]], e = eig2(a, b, c, d); let g = "";
    g += V.par(Math.cos, Math.sin, 0, 2 * PI, "#bbb", 1.4, { dash: "4 4" }) + V.par(s => a * Math.cos(s) + b * Math.sin(s), s => c * Math.cos(s) + d * Math.sin(s), 0, 2 * PI, C.g, 2);
    if (!e.cx) e.v.forEach((w, i) => { if (Math.hypot(...w) > 1e-9) { g += V.line(-w[1], w[0], 0, C.p, 1.5, "6 5"); const n = Math.hypot(...w); g += V.text(w[0] / n * 3.3, w[1] / n * 3.3, "λ = " + dec(e.l[i], 2), C.p, 4, -4); } });
    const cr = v[0] * Av[1] - v[1] * Av[0], par = Math.abs(cr) < .03 * Math.max(.2, Math.hypot(...Av)); g += V.arrow(0, 0, ...v, C.bl, 3.5, "v") + V.arrow(0, 0, ...Av, par ? C.r : C.o, par ? 4.5 : 3.5, "Av");
    const lam = Math.hypot(...Av) * Math.sign(v[0] * Av[0] + v[1] * Av[1]);
    return { g, eq: `A = ${mat([[a, b], [c, d]])}`, info: [["v", `(${dec(v[0], 3)}, ${dec(v[1], 3)})`], ["Av", `(${dec(Av[0], 3)}, ${dec(Av[1], 3)})`], ["Is Av parallel to v?", par ? `<b style="color:${C.r}">Yes! v is an eigenvector, λ ≈ ${dec(lam, 2)}</b>` : "not yet: keep turning v"],
      ["Characteristic equation", `λ² ${sgn(-e.tr)}λ ${sgn(e.det)} = 0`], ["Eigenvalues", e.cx ? `${dec(e.re, 3)} ± ${dec(e.im, 3)}i` : `${dec(e.l[0], 3)} and ${dec(e.l[1], 3)}`], ["Eigenvectors", e.cx ? "none in the real plane" : e.v.map(w => `(${dec(w[0], 2)}, ${dec(w[1], 2)})`).join(" and ")]],
      steps: `<b>Finding them by hand</b><ol><li>A − λI = ${mat([[`${dec(a, 2)} − λ`, b], [c, `${dec(d, 2)} − λ`]])}</li><li>det = (${dec(a, 2)} − λ)(${dec(d, 2)} − λ) − (${dec(b, 2)})(${dec(c, 2)}) = λ² ${sgn(-e.tr)}λ ${sgn(e.det)}</li><li>Discriminant (tr)² − 4det = ${dec(e.D, 3)} → ${e.D > 1e-9 ? "two real eigenvalues" : e.D < -1e-9 ? "complex eigenvalues" : "one repeated eigenvalue"}</li><li>For each λ solve (A − λI)v = 0 to get the eigenvector.</li></ol>` }; } });

/* 4. Span and linear combinations */
ZL.add("la_span", { lab: "Span & combinations", title: "Linear Combinations & Span", aka: "c₁u + c₂v",
  intro: "Drag u and v, then change c₁ and c₂ to build c₁u + c₂v tip to tail. The dots are all combinations with whole-number coefficients. Drag the target w: the lab finds the coefficients that reach it, if there are any.",
  rules: ["The span of u and v is the set of all c₁u + c₂v.", "Independent (not on one line): the span is the whole plane, every w can be reached in exactly one way.", "Dependent (one is a multiple of the other): the span is only a line.", "Finding c₁, c₂ for a target w means solving the system [u v][c₁; c₂] = w."],
  params: [{ k: "ux", lab: "u", v: 2, hidden: true }, { k: "uy", v: 1, hidden: true }, { k: "vx", v: -1, hidden: true }, { k: "vy", v: 2, hidden: true }, { k: "wx", v: 3, hidden: true }, { k: "wy", v: 4, hidden: true }, { k: "c1", lab: "c₁", min: -3, max: 3, step: .1, v: 1 }, { k: "c2", lab: "c₂", min: -3, max: 3, step: .1, v: 1 }],
  W: 7, snapTo: .5,
  handles: p => [{ id: "u", x: p.ux, y: p.uy, col: C.bl }, { id: "v", x: p.vx, y: p.vy, col: C.y }, { id: "w", x: p.wx, y: p.wy, col: C.r }],
  drag(p, id, x, y) { p[id + "x"] = x; p[id + "y"] = y; },
  presets: [["independent", { ux: 2, uy: 1, vx: -1, vy: 2 }], ["dependent", { ux: 2, uy: 1, vx: -4, vy: -2 }], ["standard basis", { ux: 1, uy: 0, vx: 0, vy: 1 }]],
  draw(p, V) { const det = p.ux * p.vy - p.uy * p.vx; let g = "";
    if (Math.abs(det) > 1e-9) { for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = i * p.ux + j * p.vx, y = i * p.uy + j * p.vy; if (Math.abs(x) < 8 && Math.abs(y) < 8) g += `<circle cx="${V.X(x).toFixed(1)}" cy="${V.Y(y).toFixed(1)}" r="2.4" fill="#9cc"/>`; } }
    else { const dx = Math.hypot(p.ux, p.uy) > 1e-9 ? [p.ux, p.uy] : [p.vx, p.vy]; if (Math.hypot(...dx) > 1e-9) g += V.line(-dx[1], dx[0], 0, "rgba(107,63,160,.55)", 6); }
    const A = [p.c1 * p.ux, p.c1 * p.uy], B = [A[0] + p.c2 * p.vx, A[1] + p.c2 * p.vy];
    g += V.arrow(0, 0, p.ux, p.uy, C.bl, 3, "u") + V.arrow(0, 0, p.vx, p.vy, C.y, 3, "v") + V.arrow(0, 0, ...A, "rgba(31,79,209,.6)", 2.5) + V.arrow(...A, ...B, "rgba(217,119,6,.75)", 2.5) + V.arrow(0, 0, ...B, C.g, 3.5, "c₁u + c₂v");
    g += V.dot(p.wx, p.wy, C.r, 5, "w");
    let sol; if (Math.abs(det) > 1e-9) { const c1 = (p.wx * p.vy - p.wy * p.vx) / det, c2 = (p.ux * p.wy - p.uy * p.wx) / det; sol = `w = ${dec(c1, 3)}·u + ${dec(c2, 3)}·v`; }
    else sol = Math.abs(p.ux * p.wy - p.uy * p.wx) < 1e-9 && Math.abs(p.vx * p.wy - p.vy * p.wx) < 1e-9 ? "w is on the line: infinitely many ways" : "w is <b>not</b> in the span: no solution";
    return { g, eq: `${dec(p.c1, 2)}·u + ${dec(p.c2, 2)}·v = (${dec(B[0], 2)}, ${dec(B[1], 2)})`, info: [["u, v", `(${dec(p.ux, 2)}, ${dec(p.uy, 2)}), (${dec(p.vx, 2)}, ${dec(p.vy, 2)})`], ["det [u v]", dec(det, 3)], ["Independent?", Math.abs(det) > 1e-9 ? "<b>yes</b>: span = the whole plane ℝ²" : "<b>no</b>: span = a line (purple)"], ["Reaching w", sol]] }; } });

/* 5. Projection and orthogonality */
ZL.add("la_proj", { lab: "Projection", title: "Dot Product & Projection", aka: "the shadow of b on a",
  forms: "proj<sub>a</sub> b = (a·b / a·a) a &nbsp; · &nbsp; cos θ = a·b / (|a||b|)", intro: "Drag a and b. The projection is the shadow of b on the line of a; what is left over, b − proj, is perpendicular to a. This is the first step of Gram–Schmidt and the idea behind least squares.",
  rules: ["a·b = a₁b₁ + a₂b₂ = |a||b| cos θ.", "a·b = 0 exactly when a ⟂ b (orthogonal).", "a·b &gt; 0: angle less than 90°. a·b &lt; 0: more than 90°.", "Gram–Schmidt: q₁ = a/|a|, then q₂ = (b − proj<sub>a</sub>b)/|b − proj<sub>a</sub>b|."],
  params: [{ k: "ax", v: 4, hidden: true }, { k: "ay", v: 1, hidden: true }, { k: "bx", v: 2, hidden: true }, { k: "by", v: 3, hidden: true }],
  W: 6, snapTo: .5,
  handles: p => [{ id: "a", x: p.ax, y: p.ay, col: C.bl }, { id: "b", x: p.bx, y: p.by, col: C.y }],
  drag(p, id, x, y) { p[id + "x"] = x; p[id + "y"] = y; },
  draw(p, V) { const dot = p.ax * p.bx + p.ay * p.by, aa = p.ax * p.ax + p.ay * p.ay, la = Math.sqrt(aa), lb = Math.hypot(p.bx, p.by), k = aa > 1e-12 ? dot / aa : 0, P = [k * p.ax, k * p.ay], E = [p.bx - P[0], p.by - P[1]]; let g = "";
    if (aa > 1e-12) g += V.line(-p.ay, p.ax, 0, "#ccc", 1.3, "5 4");
    g += V.seg(p.bx, p.by, ...P, "#888", 1.5, "4 4") + V.arrow(0, 0, p.ax, p.ay, C.bl, 3.5, "a") + V.arrow(0, 0, p.bx, p.by, C.y, 3.5, "b") + V.arrow(0, 0, ...P, C.g, 4.5, "proj") + V.arrow(...P, p.bx, p.by, C.r, 2.5, "b − proj");
    if (aa > 1e-12 && Math.hypot(...E) > .05) { const u = [p.ax / la * .35, p.ay / la * .35], w = [E[0] / Math.hypot(...E) * .35, E[1] / Math.hypot(...E) * .35]; g += V.path([[P[0] - u[0] * Math.sign(k || 1), P[1] - u[1] * Math.sign(k || 1)], [P[0] - u[0] * Math.sign(k || 1) + w[0], P[1] - u[1] * Math.sign(k || 1) + w[1]], [P[0] + w[0], P[1] + w[1]]], "#111", 1.4); }
    const th = la * lb > 0 ? Math.acos(Math.max(-1, Math.min(1, dot / (la * lb)))) * 180 / PI : 0;
    return { g, eq: `a·b = ${dec(p.ax, 2)}·${dec(p.bx, 2)} + ${dec(p.ay, 2)}·${dec(p.by, 2)} = ${dec(dot, 3)}`, info: [["|a|, |b|", `${dec(la, 3)}, ${dec(lb, 3)}`], ["angle θ", `${dec(th, 2)}°${Math.abs(dot) < 1e-9 ? " (orthogonal!)" : ""}`], ["a·b / a·a", dec(k, 3)], ["proj<sub>a</sub> b", `(${dec(P[0], 3)}, ${dec(P[1], 3)})`], ["b − proj (⟂ a)", `(${dec(E[0], 3)}, ${dec(E[1], 3)}); check: a·(b − proj) = ${dec(p.ax * E[0] + p.ay * E[1], 6)}`], ["Gram–Schmidt", la > 0 && Math.hypot(...E) > 1e-9 ? `q₁ = (${dec(p.ax / la, 3)}, ${dec(p.ay / la, 3)}), q₂ = (${dec(E[0] / Math.hypot(...E), 3)}, ${dec(E[1] / Math.hypot(...E), 3)})` : "a and b are dependent"]] }; } });

/* 6. Least squares */
ZL.add("la_ls", { lab: "Least squares", title: "Least Squares Line", aka: "the best solution of a system with no solution",
  forms: "AᵀA x̂ = Aᵀb &nbsp; with &nbsp; x̂ = (b, m) for y = mx + b", intro: "Drag the data points, or click empty space to add a point (click a point with Shift to delete it). The line is the least squares solution: it makes the sum of the squared vertical errors as small as possible. Turn on the squares to see what is being minimized.",
  rules: ["Each point gives one equation m·xᵢ + b = yᵢ. With 3 or more points the system usually has no exact solution.", "Least squares solves the normal equations AᵀA x̂ = Aᵀb instead.", "Geometrically, Ax̂ is the projection of b onto the column space of A, and the error b − Ax̂ is orthogonal to it.", "The residuals always add up to 0."],
  params: [{ k: "sq", lab: "show the squared errors", type: "check", v: false }],
  init(p) { p.pts = [[1, 2], [2, 3.5], [4, 4], [5, 6.5], [7, 7], [8, 9]]; },
  plot: () => new Plot({ x0: -.5, x1: 10, y0: -.5, y1: 10 }), snapTo: .25,
  handles: p => p.pts.map((q, i) => ({ id: i, x: q[0], y: q[1], col: C.bl })),
  drag(p, id, x, y) { p.pts[+id] = [Math.max(0, Math.min(10, x)), Math.max(0, Math.min(10, y))]; },
  click(p, x, y, st, e) { if (e.shiftKey) { let k = -1, best = .5; p.pts.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; k = i; } }); if (k >= 0 && p.pts.length > 2) p.pts.splice(k, 1); return true; } p.pts.push([Math.round(x * 4) / 4, Math.round(y * 4) / 4]); return true; },
  draw(p, V) { const n = p.pts.length, Sx = p.pts.reduce((s, q) => s + q[0], 0), Sy = p.pts.reduce((s, q) => s + q[1], 0), Sxx = p.pts.reduce((s, q) => s + q[0] * q[0], 0), Sxy = p.pts.reduce((s, q) => s + q[0] * q[1], 0), D = n * Sxx - Sx * Sx;
    const m = D ? (n * Sxy - Sx * Sy) / D : 0, b = D ? (Sy - m * Sx) / n : Sy / n; let g = "", sse = 0;
    p.pts.forEach(([x, y]) => { const yh = m * x + b, r = y - yh; sse += r * r; if (p.sq) g += V.rect(x, yh, -Math.abs(r) * (r > 0 ? 1 : 1), r, "rgba(194,58,82,.14)", "rgba(194,58,82,.5)"); g += V.seg(x, y, x, yh, C.r, 1.8); });
    g += V.fn(x => m * x + b, C.g, 3);
    return { g, eq: `ŷ = ${dec(m, 3)}x ${b < 0 ? M : "+"} ${dec(Math.abs(b), 3)}`, info: [["Points n", n], ["AᵀA", mat([[n, Sx], [Sx, Sxx]])], ["Aᵀb", vec([Sy, Sxy])], ["Slope m", dec(m, 4)], ["Intercept b", dec(b, 4)], ["Sum of squared errors", dec(sse, 4)]],
      steps: `<b>Normal equations</b><ol><li>Write each point as an equation: b + m·xᵢ = yᵢ. In matrix form A x = b with A = [1 xᵢ].</li><li>AᵀA = ${mat([[n, Sx], [Sx, Sxx]])}, Aᵀb = ${vec([Sy, Sxy])}</li><li>Solve ${mat([[n, Sx], [Sx, Sxx]])}${vec(["b", "m"])} = ${vec([Sy, Sxy])} → m = ${dec(m, 4)}, b = ${dec(b, 4)}</li></ol>` }; } });

ZL.COURSE["linear-algebra"] = { all: ["la_sys", "la_trans", "la_eig", "la_span", "la_proj", "la_ls"],
  units: { u1: ["la_sys"], u2: ["la_trans", "la_sys"], u3: ["la_trans"], u4: ["la_span", "la_proj"], u5: ["la_trans", "la_eig"], u6: ["la_eig", "la_trans"], u7: ["la_proj", "la_ls"] } };
})();
