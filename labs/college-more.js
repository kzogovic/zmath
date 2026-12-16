/* More college-math tools for the Z-Math Interactive Labs: determinants, line integrals, d'Alembert, the Euclidean algorithm.
   Loaded after the course's own lab file; adds the tools and maps them to units. */
(function () {
"use strict";
if (!window.ZL || !ZL.add) return;
const { dec, near, C, Plot } = ZL, M = "−";
const sgn = v => v < 0 ? M + dec(-v, 3) : dec(v, 3);

/* Linear algebra · Unit 3: the determinant as signed area */
ZL.add("la_det", { lab: "Determinant as area", title: "The Determinant as Signed Area", aka: "what det A measures",
  forms: "A = [a b; c d] &nbsp; · &nbsp; det A = ad − bc = ± (area of the parallelogram spanned by the columns)",
  intro: "The columns of A are the vectors u = (a, c) and v = (b, d). Drag their tips. The parallelogram they span is the image of the unit square, and its area is |det A|. The sign tells you whether A keeps or flips orientation.",
  rules: ["|det A| is the factor by which A scales every area.", "det A &gt; 0: u turns counterclockwise to v (orientation kept); det A &lt; 0: orientation reversed.", "det A = 0: the columns are parallel, the parallelogram is flat and A is not invertible.", "Row (or column) operations: a swap changes the sign; scaling a row by k scales det by k; adding a multiple of one row to another leaves det unchanged (a shear)."],
  params: [["a", 2], ["b", 1], ["c", 0.5], ["d", 1.5]].map(([k, v]) => ({ k, lab: k, min: -5, max: 5, step: 0.1, v })),
  W: 5,
  presets: [["area 2.5", { a: 2, b: 1, c: 0.5, d: 1.5 }], ["shear (det 1)", { a: 1, b: 1.5, c: 0, d: 1 }], ["reflection (det −1)", { a: 0, b: 1, c: 1, d: 0 }], ["singular (det 0)", { a: 1, b: 2, c: 1.5, d: 3 }], ["rotation 30°", { a: 0.866, b: -0.5, c: 0.5, d: 0.866 }]],
  handles: p => [{ id: "u", x: p.a, y: p.c, col: C.g }, { id: "v", x: p.b, y: p.d, col: C.r }],
  drag(p, id, x, y) { const r = v => Math.round(v * 10) / 10; if (id === "u") { p.a = r(x); p.c = r(y); } else { p.b = r(x); p.d = r(y); } },
  draw(p, V) { const { a, b, c, d } = p, det = a * d - b * c, pos = det > 1e-9, zero = Math.abs(det) < 1e-9;
    let g = V.path([[0, 0], [1, 0], [1, 1], [0, 1]], "#999", 1.4, { close: true, dash: "4 4" });
    g += V.path([[0, 0], [a, c], [a + b, c + d], [b, d]], zero ? "#888" : pos ? C.b : C.r, 2, { close: true, fill: zero ? "none" : pos ? "rgba(29,78,137,.16)" : "rgba(194,58,82,.16)" });
    g += V.arrow(0, 0, a, c, C.g, 3) + V.arrow(0, 0, b, d, C.r, 3) + V.text(a, c, "u", C.g, 8, -8) + V.text(b, d, "v", C.r, 8, -8);
    const ang = Math.atan2(c, a), ang2 = Math.atan2(d, b); let turn = ang2 - ang; while (turn <= -Math.PI) turn += 2 * Math.PI; while (turn > Math.PI) turn -= 2 * Math.PI;
    return { g, eq: `det A = (${dec(a, 2)})(${dec(d, 2)}) − (${dec(b, 2)})(${dec(c, 2)}) = <b>${sgn(det)}</b>`,
      info: [["area of parallelogram", dec(Math.abs(det), 3)], ["orientation", zero ? "collapsed (det = 0)" : pos ? "kept (counterclockwise u → v)" : "reversed (clockwise u → v)"], ["angle from u to v", dec(turn * 180 / Math.PI, 1) + "°"], ["invertible?", zero ? "no" : "yes, det A⁻¹ = " + sgn(1 / det)], ["swap columns → det", sgn(-det)], ["scale u by 2 → det", sgn(2 * det)]],
      steps: `<b>Why area?</b><ol><li>The unit square (dashed) has area 1. A sends its sides e₁, e₂ to the columns u, v.</li><li>The parallelogram on u and v has area |u||v| sin θ = |ad − bc|, where θ is the angle from u to v.</li><li>${zero ? "Here u and v are parallel: the area is 0, so A squashes the plane onto a line and has no inverse." : `So A multiplies every area by ${dec(Math.abs(det), 3)}${pos ? "" : " and flips the plane over"}.`}</li></ol>` }; } });

/* Multivariable calculus · Unit 6: line integrals and work */
const FIELDS = { "⟨−y, x⟩ (rotation)": [(x, y) => -y, (x, y) => x, 2, null], "⟨x, y⟩ (radial)": [(x, y) => x, (x, y) => y, 0, (x, y) => (x * x + y * y) / 2], "⟨y, 0⟩ (shear)": [(x, y) => y, () => 0, -1, null] };
const PATHS = { "unit circle, counterclockwise": [t => [Math.cos(t), Math.sin(t)], t => [-Math.sin(t), Math.cos(t)], 0, 2 * Math.PI, true], "segment (−1, −1) → (1.5, 1)": [t => [-1 + 2.5 * t, -1 + 2 * t], () => [2.5, 2], 0, 1, false], "parabola y = x², x from −1 to 1.2": [t => [t, t * t], t => [1, 2 * t], -1, 1.2, false] };
ZL.add("mv_line", { lab: "Line integrals", title: "Line Integrals and Work", aka: "∫ F · dr along a path",
  forms: "W = ∫<sub>C</sub> F · dr = ∫<sub>a</sub><sup>b</sup> F(r(t)) · r′(t) dt &nbsp; · &nbsp; conservative: ∫<sub>C</sub> ∇f · dr = f(end) − f(start)",
  intro: "A force field F acts on a particle that moves along a path C. Slide s to move the particle: the panel accumulates the work F · dr done so far. Compare a conservative field with two that are not, and check Green’s theorem on the closed circle.",
  rules: ["Where F points along the motion, F · dr &gt; 0 and work is positive; against it, negative.", "A conservative field F = ∇f has path-independent work; around a closed loop it is 0.", "In 2D, F = ⟨P, Q⟩ is conservative on the plane exactly when ∂Q/∂x − ∂P/∂y = 0.", "Green’s theorem: ∮ F · dr = ∬ (∂Q/∂x − ∂P/∂y) dA for a counterclockwise closed curve."],
  params: [{ k: "field", lab: "field F", opts: Object.keys(FIELDS), v: "⟨−y, x⟩ (rotation)" }, { k: "path", lab: "path C", opts: Object.keys(PATHS), v: "unit circle, counterclockwise" }, { k: "s", lab: "fraction of the path s", min: 0, max: 1, step: 0.01, v: 0.6 }],
  W: 2,
  draw(p, V) { const [P, Q, curl, pot] = FIELDS[p.field], [r, dr, t0, t1, closed] = PATHS[p.path]; let g = "";
    for (let x = -1.8; x <= 1.81; x += 0.4) for (let y = -1.8; y <= 1.81; y += 0.4) { const u = P(x, y), w = Q(x, y), L = Math.hypot(u, w); if (L < 1e-9) continue; const sc = 0.16 / Math.max(L, 0.6) * Math.min(L, 1.6); g += V.arrow(x, y, x + u * sc, y + w * sc, "#b9b9b9", 1.4); }
    const pts = []; for (let i = 0; i <= 300; i++) pts.push(r(t0 + (t1 - t0) * i / 300)); g += V.path(pts, C.b, 3);
    const work = s => { const n = 400, T = t0 + (t1 - t0) * s, h = (T - t0) / n; let S = 0; for (let i = 0; i <= n; i++) { const t = t0 + i * h, [x, y] = r(t), [dx, dy] = dr(t), f = P(x, y) * dx + Q(x, y) * dy; S += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * f; } return S * h / 3; };
    const T = t0 + (t1 - t0) * p.s, [x, y] = r(T), [dx, dy] = dr(T), Fx = P(x, y), Fy = Q(x, y), Ld = Math.hypot(dx, dy), dot = (Fx * dx + Fy * dy) / Ld;
    const done = []; for (let i = 0; i <= 150; i++) done.push(r(t0 + (T - t0) * i / 150)); g += V.path(done, C.o, 5, { op: 0.6 });
    g += V.arrow(x, y, x + Fx * 0.35, y + Fy * 0.35, C.r, 3) + V.arrow(x, y, x + dx / Ld * 0.35, y + dy / Ld * 0.35, C.g, 2.5) + V.dot(x, y, "#111", 6);
    const Wnow = work(p.s), Wall = work(1), start = r(t0), end = r(t1);
    return { g, eq: `<span style="color:${C.r}">F</span> and the direction of motion <span style="color:${C.g}">T</span>; work so far W = ${dec(Wnow, 4)}`,
      info: [["F · T here", dec(dot, 3) + (dot > 1e-6 ? " (helps the motion)" : dot < -1e-6 ? " (opposes it)" : " (perpendicular)")], ["work so far", dec(Wnow, 4)], ["work over all of C", dec(Wall, 4)], ["∂Q/∂x − ∂P/∂y", dec(curl, 2) + (curl === 0 ? " → conservative" : " → not conservative")], pot ? ["f(end) − f(start)", dec(pot(...end) - pot(...start), 4)] : null, closed ? ["Green: curl × area (π)", dec(curl * Math.PI, 4)] : null],
      steps: `<b>Setting up the integral</b><ol><li>F = ${p.field.split(" (")[0]}; C: ${p.path}.</li><li>W = ∫ F(r(t)) · r′(t) dt, computed with Simpson’s rule (400 steps): ${dec(Wall, 4)}.</li><li>${pot ? `F = ∇f with f = (x² + y²)/2, so the work depends only on the endpoints: f(end) − f(start) = ${dec(pot(...end) - pot(...start), 4)}${closed ? " (0 on a closed loop)" : ""}.` : closed ? `F is not conservative; by Green’s theorem ∮ F · dr = ∬ ${dec(curl, 0)} dA = ${dec(curl, 0)}π ≈ ${dec(curl * Math.PI, 4)}.` : `F is not conservative (∂Q/∂x − ∂P/∂y = ${dec(curl, 0)} ≠ 0), so a different path between the same endpoints can give a different work.`}</li></ol>` }; } });

/* PDE · Units 2 and 5: d'Alembert's solution of the wave equation */
const SHAPES = { bump: x => Math.exp(-x * x * 2), triangle: x => Math.max(0, 1 - Math.abs(x)), "two bumps": x => Math.exp(-2 * (x + 1.5) ** 2) - 0.6 * Math.exp(-4 * (x - 1.5) ** 2) };
ZL.add("pde_dal", { lab: "d’Alembert", title: "d’Alembert’s Solution: Traveling Waves", aka: "u(x, t) = ½[f(x − ct) + f(x + ct)]",
  forms: "u<sub>tt</sub> = c² u<sub>xx</sub>, u(x, 0) = f(x), u<sub>t</sub>(x, 0) = 0 on the whole line &nbsp; ⇒ &nbsp; u = ½[f(x − ct) + f(x + ct)]",
  intro: "Pluck an infinite string into the shape f and let go. The initial shape splits into two copies of half the height, one moving right and one moving left at speed c, along the characteristics x ± ct = constant. Press ▶ Play.",
  rules: ["The change of variables ξ = x − ct, η = x + ct turns u<sub>tt</sub> = c²u<sub>xx</sub> into u<sub>ξη</sub> = 0, so u = F(x − ct) + G(x + ct).", "With zero initial velocity, F = G = f/2.", "Information travels along the characteristics x ± ct = const at the finite speed c.", "Domain of dependence: u(x, t) depends only on f at x − ct and x + ct."],
  params: [{ k: "shape", lab: "initial shape f", opts: Object.keys(SHAPES), v: "bump" }, { k: "c", lab: "wave speed c", min: 0.25, max: 2, step: 0.05, v: 1 }],
  anim: true, tunit: "", tmax: p => 5 / p.c, reset: ["shape", "c"],
  plot() { return new Plot({ w: 560, h: 340, x0: -7, x1: 7, y0: -0.8, y1: 1.3 }); },
  grid() { return { xl: "x", yl: "u" }; },
  draw(p, V, st) { const f = SHAPES[p.shape], c = p.c, t = st.t; let g = "";
    g += V.fn(f, "#c9c9c9", 1.6, { dash: "5 5" });
    g += V.fn(x => 0.5 * f(x - c * t), C.r, 1.8, { dash: "6 4" }) + V.fn(x => 0.5 * f(x + c * t), C.bl, 1.8, { dash: "6 4" });
    g += V.fn(x => 0.5 * (f(x - c * t) + f(x + c * t)), "#111", 3.2);
    if (t > 0) g += V.arrow(c * t - 0.6, 1.1, c * t + 0.6, 1.1, C.r, 2) + V.arrow(-c * t + 0.6, 1.1, -c * t - 0.6, 1.1, C.bl, 2);
    return { g, eq: `u(x, ${dec(t, 2)}) = ½[f(x − ${dec(c * t, 2)}) + f(x + ${dec(c * t, 2)})]`,
      info: [["time t", dec(t, 2)], ["right-moving half centered at", "x = " + dec(c * t, 2)], ["left-moving half centered at", "x = " + dec(-c * t, 2)], ["u(0, t)", dec(0.5 * (f(-c * t) + f(c * t)), 4)]],
      steps: `<b>Reading the picture</b><ol><li>Gray dashed: the initial shape f. Red and blue dashed: ½f(x − ct) and ½f(x + ct).</li><li>Black: their sum, the actual string. Where the halves overlap they add (superposition).</li><li>Each half keeps its shape: the wave equation in one dimension has no dispersion.</li></ol>` }; } });

/* Discrete math · Unit 5: the Euclidean algorithm and Bézout's identity */
ZL.add("dm_euclid", { lab: "Euclidean algorithm", title: "The Euclidean Algorithm", aka: "gcd, Bézout and modular inverses",
  forms: "gcd(a, b) = gcd(b, a mod b) &nbsp; · &nbsp; Bézout: gcd(a, b) = ax + by for some integers x, y",
  intro: "Type two positive integers. The table runs the division algorithm until the remainder is 0; the last nonzero remainder is the gcd. The picture tiles an a × b rectangle with squares, one size for each step. Back-substitution gives the Bézout coefficients, and a modular inverse when gcd = 1.",
  rules: ["Each step writes a = qb + r with 0 ≤ r &lt; b, and gcd(a, b) = gcd(b, r).", "The remainders strictly decrease, so the algorithm stops.", "Working backwards expresses the gcd as ax + by (Bézout’s identity).", "If gcd(a, m) = 1, then the x in ax + my = 1 is an inverse of a modulo m."],
  params: [{ k: "a", lab: "a", min: 1, max: 999, step: 1, v: 252 }, { k: "b", lab: "b", min: 1, max: 999, step: 1, v: 198 }],
  presets: [["252 and 198", { a: 252, b: 198 }], ["coprime: 97 and 35", { a: 97, b: 35 }], ["Fibonacci: 89 and 55", { a: 89, b: 55 }], ["inverse of 17 mod 120", { a: 120, b: 17 }]],
  view: "html",
  draw(p) { let a = Math.max(1, Math.round(p.a)), b = Math.max(1, Math.round(p.b)); if (b > a) [a, b] = [b, a];
    const rows = []; let x = a, y = b; while (y > 0) { const q = Math.floor(x / y), r = x % y; rows.push([x, q, y, r]); x = y; y = r; } const g = x;
    let s0 = 1, s1 = 0, t0 = 0, t1 = 1; { let X = a, Y = b; while (Y > 0) { const q = Math.floor(X / Y); [X, Y] = [Y, X - q * Y]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; } }
    const W = 460, sc = W / a, H = Math.max(40, b * sc); let svg = `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" class="zl-svg" style="max-height:340px"><rect x="0" y="0" width="${a * sc}" height="${b * sc}" fill="none" stroke="#111" stroke-width="2"/>`;
    { let X = 0, Y = 0, w = a, h = b, horiz = true, k = 0; const cols = ["rgba(29,78,137,.22)", "rgba(194,58,82,.22)", "rgba(31,138,58,.22)", "rgba(180,83,9,.22)", "rgba(107,63,160,.22)"];
      while (w > 0 && h > 0 && k < 60) { const side = Math.min(w, h), n = Math.floor(Math.max(w, h) / side);
        for (let i = 0; i < n; i++) { const sx = horiz ? X + i * side : X, sy = horiz ? Y : Y + i * side; if (side * sc > 0.6) svg += `<rect x="${(sx * sc).toFixed(2)}" y="${(sy * sc).toFixed(2)}" width="${(side * sc).toFixed(2)}" height="${(side * sc).toFixed(2)}" fill="${cols[k % 5]}" stroke="#111" stroke-width="${side * sc > 6 ? 1 : .3}"/>`; }
        if (horiz) { X += n * side; w -= n * side; } else { Y += n * side; h -= n * side; } horiz = w >= h; k++; } }
    svg += `</svg>`;
    const tbl = `<table class="zl-info"><tr><th>a</th><th>= q · b + r</th></tr>${rows.map(([X, q, Y, r]) => `<tr><td>${X}</td><td>= ${q} · ${Y} + <b>${r}</b></td></tr>`).join("")}</table>`;
    const inv = g === 1 ? `${b}⁻¹ ≡ ${((t0 % a) + a) % a} (mod ${a})` : `no inverse of ${b} mod ${a} (gcd ≠ 1)`;
    const mm = v => String(v).replace("-", M);
    return { html: svg + tbl, eq: `gcd(${a}, ${b}) = <b>${g}</b> = ${a}·(${mm(s0)}) + ${b}·(${mm(t0)})`,
      info: [["gcd", g], ["steps", rows.length], ["Bézout x, y", `${mm(s0)}, ${mm(t0)}`], ["check", `${a}·(${mm(s0)}) + ${b}·(${mm(t0)}) = ${a * s0 + b * t0}`], ["lcm(a, b)", a * b / g], ["modular inverse", inv]],
      steps: `<b>The picture</b><ol><li>Cut the largest possible squares (side ${b}) from the ${a} × ${b} rectangle: that is a = qb + r.</li><li>Repeat on the leftover ${b} × ${rows[0][3]} strip, and so on.</li><li>The smallest square, side ${g}, tiles everything exactly: it is the greatest common divisor.</li></ol>` }; } });

/* Map the new tools to units */
const add = (book, key, units) => { const Cc = ZL.COURSE[book]; if (!Cc) return; if (!Cc.all.includes(key)) Cc.all.push(key); Object.entries(units).forEach(([u, pos]) => { const L = Cc.units[u] = Cc.units[u] || []; if (!L.includes(key)) L.splice(pos, 0, key); }); };
add("linear-algebra", "la_det", { u3: 0, u2: 2 });
add("multivariable-calculus", "mv_line", { u6: 1, u2: 1 });
add("pde", "pde_dal", { u5: 1, u2: 1 });
add("discrete-math", "dm_euclid", { u5: 0 });
})();
