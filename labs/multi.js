/* Multivariable Calculus tools for the Z-Math Interactive Labs */
(function () {
"use strict";
const { dec, near, C, Plot, PI, heat, contours, heatmap } = ZL, M = "−";
const v3 = { add: (a, b) => a.map((x, i) => x + b[i]), sub: (a, b) => a.map((x, i) => x - b[i]), mul: (a, k) => a.map(x => x * k), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(...a) };
const V3S = a => `⟨${a.map(x => dec(x, 2)).join(", ")}⟩`;

/* surfaces used by several tools: f, label, critical points with their type */
const SF = {
  "x² + y²": { f: (x, y) => x * x + y * y, crit: [[0, 0]] },
  "x² − y²": { f: (x, y) => x * x - y * y, crit: [[0, 0]] },
  "xy": { f: (x, y) => x * y, crit: [[0, 0]] },
  "sin x · cos y": { f: (x, y) => Math.sin(x) * Math.cos(y), crit: [[PI / 2, 0], [-PI / 2, 0], [0, PI / 2], [0, -PI / 2], [PI / 2, PI], [-PI / 2, PI]] },
  "4e^(−(x²+y²)/2)": { f: (x, y) => 4 * Math.exp(-(x * x + y * y) / 2), crit: [[0, 0]] },
  "x³ − 3x + y²": { f: (x, y) => x * x * x - 3 * x + y * y, crit: [[1, 0], [-1, 0]] },
  "x⁴ + y⁴ − 4xy": { f: (x, y) => (x ** 4 + y ** 4 - 4 * x * y) / 2, lab: "½(x⁴ + y⁴ − 4xy)", crit: [[0, 0], [1, 1], [-1, -1]] },
  "√(x² + y²)": { f: (x, y) => Math.sqrt(x * x + y * y), crit: [] }
};
const SFK = Object.keys(SF);
const h = 1e-4, fx = (f, x, y) => (f(x + h, y) - f(x - h, y)) / (2 * h), fy = (f, x, y) => (f(x, y + h) - f(x, y - h)) / (2 * h);
const hess = (f, x, y) => { const e = 1e-3; return [(f(x + e, y) - 2 * f(x, y) + f(x - e, y)) / (e * e), (f(x + e, y + e) - f(x + e, y - e) - f(x - e, y + e) + f(x - e, y - e)) / (4 * e * e), (f(x, y + e) - 2 * f(x, y) + f(x, y - e)) / (e * e)]; };
const classify = (f, x, y) => { const [A, B, Cc] = hess(f, x, y), D = A * Cc - B * B; return { D, A, B, C: Cc, t: D > 1e-6 ? (A > 0 ? "local minimum" : "local maximum") : D < -1e-6 ? "saddle point" : "test fails (D = 0)" }; };

/* 1. Vectors in space */
ZL.add("mv_vec3", { lab: "Vectors in 3D", title: "Vectors in Space", aka: "dot product, cross product, area",
  forms: "u·v = |u||v| cos θ &nbsp; · &nbsp; |u × v| = |u||v| sin θ = area of the parallelogram", intro: "Type the components of u and v. The cross product u × v (purple) is perpendicular to both, and its length is the area of the shaded parallelogram. Drag the picture to look from any side.",
  rules: ["u × v is perpendicular to u and to v; its direction follows the right-hand rule.", "u × v = −(v × u); u × v = 0 when u and v are parallel.", "u·v = 0 when u ⟂ v.", "Volume of the box spanned by u, v, w = |u·(v × w)| (triple product)."],
  params: ["ux", "uy", "uz", "vx", "vy", "vz"].map((k, i) => ({ k, lab: (k[0] === "u" ? "u" : "v") + "<sub>" + k[1] + "</sub>", min: -4, max: 4, step: .5, v: [3, 0, 1, 1, 3, 0][i] })),
  view: "3d", scale3: 34,
  presets: [["perpendicular", { ux: 3, uy: 0, uz: 0, vx: 0, vy: 3, vz: 0 }], ["parallel", { ux: 1, uy: 2, uz: 1, vx: 2, vy: 4, vz: 2 }], ["î × ĵ = k̂", { ux: 1, uy: 0, uz: 0, vx: 0, vy: 1, vz: 0 }]],
  draw(p, V) { const u = [p.ux, p.uy, p.uz], v = [p.vx, p.vy, p.vz], w = v3.cross(u, v), d = v3.dot(u, v), lu = v3.len(u), lv = v3.len(v), th = lu * lv ? Math.acos(Math.max(-1, Math.min(1, d / (lu * lv)))) : 0;
    let g = V.axes(5) + V.path([[0, 0, 0], u, v3.add(u, v), v], C.p, 1, { close: true, fill: "rgba(107,63,160,.15)" });
    g += V.arrow([0, 0, 0], u, C.bl, 3.5, "u") + V.arrow([0, 0, 0], v, C.y, 3.5, "v") + V.arrow([0, 0, 0], w.map(x => x * (v3.len(w) > 6 ? 6 / v3.len(w) : 1)), C.p, 3.5, "u × v");
    return { g, eq: `u × v = ${V3S(w)}`, info: [["u, v", `${V3S(u)}, ${V3S(v)}`], ["u·v", dec(d, 3)], ["|u|, |v|", `${dec(lu, 3)}, ${dec(lv, 3)}`], ["angle θ", dec(th * 180 / PI, 2) + "°"], ["|u × v| = area", dec(v3.len(w), 3)], ["check (u × v)·u", dec(v3.dot(w, u), 6) + " (always 0)"]],
      steps: `<b>Cross product by the determinant</b><p>u × v = det ${`<span class="zl-mat" style="grid-template-columns:repeat(3,auto)"><span>î</span><span>ĵ</span><span>k̂</span>${u.concat(v).map(x => `<span>${dec(x, 2)}</span>`).join("")}</span>`} = (${dec(u[1], 2)}·${dec(v[2], 2)} − ${dec(u[2], 2)}·${dec(v[1], 2)})î − (${dec(u[0], 2)}·${dec(v[2], 2)} − ${dec(u[2], 2)}·${dec(v[0], 2)})ĵ + (${dec(u[0], 2)}·${dec(v[1], 2)} − ${dec(u[1], 2)}·${dec(v[0], 2)})k̂ = ${V3S(w)}</p>` }; } });

/* 2. Space curves */
const CURVES = {
  "helix": { r: (t, a, c) => [a * Math.cos(t), a * Math.sin(t), c * t], T: [-2 * PI, 2 * PI], S: "⟨a cos t, a sin t, ct⟩" },
  "twisted cubic": { r: (t, a, c) => [a * t, a * t * t / 2, c * t * t * t / 3], T: [-2, 2], S: "⟨at, at²/2, ct³/3⟩" },
  "circle (tilted)": { r: (t, a, c) => [a * Math.cos(t), a * Math.sin(t), c * Math.cos(t)], T: [0, 2 * PI], S: "⟨a cos t, a sin t, c cos t⟩" },
  "trefoil knot": { r: (t, a, c) => [a * (Math.sin(t) + 2 * Math.sin(2 * t)) / 2, a * (Math.cos(t) - 2 * Math.cos(2 * t)) / 2, -c * Math.sin(3 * t)], T: [0, 2 * PI], S: "⟨(sin t + 2 sin 2t)a/2, (cos t − 2 cos 2t)a/2, −c sin 3t⟩" },
  "conical spiral": { r: (t, a, c) => [a * t * Math.cos(3 * t) / 3, a * t * Math.sin(3 * t) / 3, c * t], T: [0, 2 * PI], S: "⟨(at/3) cos 3t, (at/3) sin 3t, ct⟩" }
};
ZL.add("mv_curve", { lab: "Space curves", title: "Vector Functions & Motion", aka: "position, velocity, acceleration, curvature",
  forms: "v = r′(t), &nbsp; a = r″(t), &nbsp; speed = |r′(t)|, &nbsp; κ = |r′ × r″| / |r′|³", intro: "A vector function r(t) traces a curve in space. Press ▶ Play to move along it: the blue arrow is the velocity (tangent to the curve) and the red arrow is the acceleration (it points to the inside of the bend).",
  rules: ["Velocity is tangent to the curve; speed is its length.", "Arc length = ∫|r′(t)| dt.", "Curvature κ is large where the curve bends sharply; the radius of the best-fitting circle is 1/κ.", "For a helix the speed and the curvature are constant."],
  params: [{ k: "c", lab: "curve", opts: Object.keys(CURVES), v: "helix" }, { k: "a", lab: "a", min: .5, max: 4, step: .25, v: 2 }, { k: "cc", lab: "c", min: -1.5, max: 1.5, step: .05, v: .35 }],
  view: "3d", scale3: 36, anim: true, loopAnim: true, tmax: () => 10, tunit: "",
  draw(p, V, st) { const Cv = CURVES[p.c], [t0, t1] = Cv.T, r = t => Cv.r(t, p.a, p.cc), t = t0 + (t1 - t0) * ((st.t % 10) / 10), e = 1e-3;
    const R = r(t), d1 = v3.mul(v3.sub(r(t + e), r(t - e)), 1 / (2 * e)), d2 = v3.mul(v3.add(v3.sub(r(t + e), v3.mul(R, 2)), r(t - e)), 1 / (e * e)), sp = v3.len(d1), k = sp ? v3.len(v3.cross(d1, d2)) / sp ** 3 : 0;
    const pts = []; for (let i = 0; i <= 600; i++) pts.push(r(t0 + (t1 - t0) * i / 600));
    let L = 0; for (let i = 1; i <= 300; i++) { const a = t0 + (t - t0) * (i - 1) / 300, b = t0 + (t - t0) * i / 300; L += v3.len(v3.sub(r(b), r(a))); }
    const sc = x => { const n = v3.len(x); return n > 3 ? v3.mul(x, 3 / n) : x; };
    let g = V.axes(5) + V.path(pts, C.g, 2.6) + V.path(pts.map(q => [q[0], q[1], 0]), "rgba(0,0,0,.18)", 1.2, { dash: "3 4" }) + V.path([R, [R[0], R[1], 0]], "#aaa", 1, { dash: "3 3" });
    g += V.arrow(R, v3.add(R, sc(d1)), C.bl, 3, "v") + V.arrow(R, v3.add(R, sc(d2)), C.r, 3, "a") + V.dot(R, "#111", 5);
    return { g, eq: `r(t) = ${Cv.S}`, info: [["t", dec(t, 3)], ["r(t)", V3S(R)], ["v = r′(t)", V3S(d1)], ["a = r″(t)", V3S(d2)], ["speed |v|", dec(sp, 3)], ["curvature κ", `${dec(k, 4)} (radius ${k > 1e-6 ? dec(1 / k, 3) : "∞"})`], ["arc length from t₀", dec(L, 3)]] }; } });

/* 3. Surfaces, partial derivatives, tangent plane */
ZL.add("mv_surf", { lab: "Surfaces & tangent plane", title: "Surfaces z = f(x, y)", aka: "partial derivatives and the tangent plane",
  forms: "z = f(a, b) + f<sub>x</sub>(a, b)(x − a) + f<sub>y</sub>(a, b)(y − b)", intro: "Pick a surface and move the point (a, b). The red curve is the slice y = b (its slope is f<sub>x</sub>); the blue curve is the slice x = a (its slope is f<sub>y</sub>). The gold patch is the tangent plane, the best flat approximation at that point.",
  rules: ["f<sub>x</sub>: hold y fixed and differentiate in x. f<sub>y</sub>: hold x fixed.", "The tangent plane uses both slopes. Near the point, f(x, y) ≈ the plane (linearization).", "At a local max, min or saddle the tangent plane is horizontal: f<sub>x</sub> = f<sub>y</sub> = 0."],
  params: [{ k: "f", lab: "surface", opts: SFK, v: "x² − y²" }, { k: "a", lab: "a (x of the point)", min: -2.5, max: 2.5, step: .1, v: .8 }, { k: "b", lab: "b (y of the point)", min: -2.5, max: 2.5, step: .1, v: .6 }, { k: "zs", lab: "vertical scale", min: .2, max: 2, step: .1, v: .6 }, { k: "tp", lab: "tangent plane", type: "check", v: true }],
  view: "3d", scale3: 46,
  draw(p, V) { const S = SF[p.f], f = (x, y) => S.f(x, y) * p.zs, a = p.a, b = p.b, z0 = f(a, b), A = fx(f, a, b), B = fy(f, a, b), o = { clip: 4.5 };
    const sf = V.surf(f, -3, 3, 26, null, o); let g = V.axes(4) + sf.g;
    g += V.path(Array.from({ length: 121 }, (_, i) => { const x = -3 + 6 * i / 120; return [x, b, f(x, b)]; }).filter(q => Math.abs(q[2]) < 4.5), C.r, 3) + V.path(Array.from({ length: 121 }, (_, i) => { const y = -3 + 6 * i / 120; return [a, y, f(a, y)]; }).filter(q => Math.abs(q[2]) < 4.5), C.bl, 3);
    if (p.tp) { const s = .9, P = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([dx, dy]) => [a + dx, b + dy, z0 + A * dx + B * dy]); g += V.path(P, "#b45309", 1.5, { close: true, fill: "rgba(245,180,40,.55)" }); }
    g += V.dot([a, b, z0], "#111", 6) + V.path([[a, b, 0], [a, b, z0]], "#555", 1.2, { dash: "3 3" });
    const fv = S.f(a, b), Ax = fx(S.f, a, b), Bx = fy(S.f, a, b);
    return { g, eq: `f(x, y) = ${S.lab || p.f}`, info: [["(a, b)", `(${dec(a, 2)}, ${dec(b, 2)})`], ["f(a, b)", dec(fv, 4)], ["f<sub>x</sub>(a, b)", dec(Ax, 4)], ["f<sub>y</sub>(a, b)", dec(Bx, 4)], ["∇f", `⟨${dec(Ax, 3)}, ${dec(Bx, 3)}⟩`], ["Tangent plane", `z = ${dec(fv, 3)} ${Ax < 0 ? M : "+"} ${dec(Math.abs(Ax), 3)}(x ${a < 0 ? "+" : M} ${dec(Math.abs(a), 2)}) ${Bx < 0 ? M : "+"} ${dec(Math.abs(Bx), 3)}(y ${b < 0 ? "+" : M} ${dec(Math.abs(b), 2)})`]] }; } });

/* 4. Contour map, gradient, directional derivative, critical points */
ZL.add("mv_grad", { lab: "Level curves & gradient", title: "Level Curves, Gradient & Directional Derivative", aka: "the gradient points uphill",
  forms: "D<sub>u</sub>f = ∇f · u = |∇f| cos φ &nbsp; · &nbsp; D = f<sub>xx</sub>f<sub>yy</sub> − f<sub>xy</sub>²", intro: "This is the surface seen from above: colors show height and the curves are level curves (contours). Drag the black point. The gradient ∇f (red) points in the direction of fastest increase and is perpendicular to the level curve. Turn the direction u to see the directional derivative change.",
  rules: ["∇f = ⟨f<sub>x</sub>, f<sub>y</sub>⟩ is perpendicular to the level curve through the point.", "Max rate of increase = |∇f|, in the direction of ∇f. D<sub>u</sub>f = 0 along the level curve.", "Critical point: ∇f = 0. Second derivative test: D &gt; 0 and f<sub>xx</sub> &gt; 0 → min; D &gt; 0, f<sub>xx</sub> &lt; 0 → max; D &lt; 0 → saddle.", "Contours close together = steep; far apart = flat."],
  params: [{ k: "f", lab: "function", opts: SFK, v: "x³ − 3x + y²" }, { k: "x0", v: .5, hidden: true }, { k: "y0", v: 1, hidden: true }, { k: "phi", lab: "direction of u (°)", min: 0, max: 360, step: 1, v: 30 }, { k: "crit", lab: "mark critical points", type: "check", v: true }],
  W: 3, snapTo: .05,
  handles: p => [{ id: "P", x: p.x0, y: p.y0 }], drag(p, id, x, y) { p.x0 = Math.max(-2.9, Math.min(2.9, x)); p.y0 = Math.max(-2.9, Math.min(2.9, y)); },
  draw(p, V) { const S = SF[p.f], f = S.f; let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 30; i++) for (let j = 0; j <= 30; j++) { const z = f(-3 + .2 * i, -3 + .2 * j); lo = Math.min(lo, z); hi = Math.max(hi, z); }
    const lv = []; for (let i = 1; i < 14; i++) lv.push(lo + (hi - lo) * i / 14);
    let g = heatmap(V, f, lo, hi, 60, .55) + contours(V, f, lv, "rgba(0,0,0,.45)", 1.1);
    const z0 = f(p.x0, p.y0), A = fx(f, p.x0, p.y0), B = fy(f, p.x0, p.y0), gl = Math.hypot(A, B), ph = p.phi * PI / 180, u = [Math.cos(ph), Math.sin(ph)], Du = A * u[0] + B * u[1];
    g += contours(V, f, [z0], "#111", 2.6, { n: 120 });
    const s = gl > 1e-9 ? Math.min(1.2, .5 + gl * .25) / gl : 0;
    if (gl > 1e-9) g += V.arrow(p.x0, p.y0, p.x0 + A * s, p.y0 + B * s, C.r, 3.2, "∇f");
    g += V.arrow(p.x0, p.y0, p.x0 + u[0] * .9, p.y0 + u[1] * .9, C.bl, 3, "u");
    let crit = ""; if (p.crit) S.crit.forEach(([x, y]) => { if (Math.abs(x) <= 3 && Math.abs(y) <= 3) { const c = classify(f, x, y); g += V.dot(x, y, c.t.includes("min") ? C.bl : c.t.includes("max") ? C.r : C.p, 5.5, c.t.split(" ").pop()); crit += `(${dec(x, 2)}, ${dec(y, 2)}): D = ${dec(c.D, 2)}, f<sub>xx</sub> = ${dec(c.A, 2)} → <b>${c.t}</b><br>`; } });
    const c = classify(f, p.x0, p.y0);
    return { g, eq: `f(x, y) = ${S.lab || p.f}`, info: [["point", `(${dec(p.x0, 2)}, ${dec(p.y0, 2)}), f = ${dec(z0, 3)}`], ["∇f", `⟨${dec(A, 3)}, ${dec(B, 3)}⟩, |∇f| = ${dec(gl, 3)} (steepest rate)`], ["u", `⟨${dec(u[0], 3)}, ${dec(u[1], 3)}⟩`], ["D<sub>u</sub>f = ∇f·u", `<b>${dec(Du, 3)}</b> ${Math.abs(Du) < .02 * (gl + .01) ? "(along the level curve)" : Du > 0 ? "(uphill)" : "(downhill)"}`], ["Hessian test here", gl < .02 ? `D = ${dec(c.D, 3)} → ${c.t}` : "∇f ≠ 0: not a critical point"], S.crit.length && p.crit ? ["Critical points", crit] : null] }; } });

/* 5. Lagrange multipliers */
const LF = { "x + y": (x, y) => x + y, "xy": (x, y) => x * y, "x² + 2y²": (x, y) => x * x + 2 * y * y, "x²y": (x, y) => x * x * y, "2x − y": (x, y) => 2 * x - y };
ZL.add("mv_lagr", { lab: "Lagrange multipliers", title: "Lagrange Multipliers", aka: "max and min on a curve: ∇f ∥ ∇g",
  forms: "∇f = λ∇g, &nbsp; g(x, y) = k", intro: "We want the largest and smallest value of f while staying on the constraint curve (black). Press ▶ Play or drag t to walk along the curve. At the extreme points the level curve of f just touches the constraint, so ∇f (blue) and ∇g (red) are parallel.",
  rules: ["Solve ∇f = λ∇g together with g = k: three equations, three unknowns (x, y, λ).", "At a max or min on the curve, the level curve of f is tangent to the constraint.", "λ tells how fast the optimal value changes when k changes."],
  params: [{ k: "f", lab: "f(x, y)", opts: Object.keys(LF), v: "xy" }, { k: "g", lab: "constraint", opts: ["x² + y² = r²", "x²/4 + y² = r²/4", "x + y = r"], v: "x² + y² = r²" }, { k: "r", lab: "r", min: .5, max: 3, step: .1, v: 2 }, { k: "t", lab: "t (position on the curve)", min: 0, max: 6.283, step: .01, v: .3 }],
  W: 3.5,
  draw(p, V) { const f = LF[p.f], r = p.r; const C3 = { "x² + y² = r²": [t => [r * Math.cos(t), r * Math.sin(t)], (x, y) => [2 * x, 2 * y]], "x²/4 + y² = r²/4": [t => [r * Math.cos(t), r / 2 * Math.sin(t)], (x, y) => [x / 2, 2 * y]], "x + y = r": [t => { const s = (t - PI) * 1.2; return [r / 2 + s, r / 2 - s]; }, () => [1, 1]] }[p.g];
    const [cur, gg] = C3; let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) { const z = f(-3.5 + 7 * i / 24, -3.5 + 7 * j / 24); lo = Math.min(lo, z); hi = Math.max(hi, z); }
    const lv = []; for (let i = 1; i < 16; i++) lv.push(lo + (hi - lo) * i / 16);
    let g = heatmap(V, f, lo, hi, 50, .4) + contours(V, f, lv, "rgba(0,0,0,.3)", 1);
    g += V.par(t => cur(t)[0], t => cur(t)[1], 0, 2 * PI, "#111", 3);
    let best = [Infinity, -Infinity, 0, 0]; for (let i = 0; i <= 2000; i++) { const t = 2 * PI * i / 2000, [x, y] = cur(t), z = f(x, y); if (z < best[0]) { best[0] = z; best[2] = t; } if (z > best[1]) { best[1] = z; best[3] = t; } }
    const bounded = p.g !== "x + y = r" || !/^(x \+ y|2x − y|x²y)$/.test(p.f);
    if (bounded) { g += V.dot(...cur(best[2]), C.bl, 6, "min " + dec(best[0], 2)) + V.dot(...cur(best[3]), C.r, 6, "max " + dec(best[1], 2)); }
    const [x, y] = cur(p.t), F = [fx(f, x, y), fy(f, x, y)], G = gg(x, y), z = f(x, y); g += contours(V, f, [z], C.g, 2.4, { n: 110 });
    const sc = w => { const n = Math.hypot(...w); return n > 1e-9 ? w.map(q => q / n * 1.1) : w; }, Fn = sc(F), Gn = sc(G);
    g += V.arrow(x, y, x + Fn[0], y + Fn[1], C.bl, 3, "∇f") + V.arrow(x, y, x + Gn[0], y + Gn[1], C.r, 3, "∇g") + V.dot(x, y, "#111", 5.5);
    const cr = F[0] * G[1] - F[1] * G[0], ang = Math.abs(Math.atan2(cr, F[0] * G[0] + F[1] * G[1])) * 180 / PI, lam = Math.hypot(...G) > 1e-9 ? (F[0] * G[0] + F[1] * G[1]) / (G[0] * G[0] + G[1] * G[1]) : 0;
    return { g, eq: `f(x, y) = ${p.f} on ${p.g.replace("r²", dec(r * r, 2) + "").replace("r²/4", dec(r * r / 4, 2)).replace("= r", "= " + dec(r, 2))}`, info: [["point", `(${dec(x, 3)}, ${dec(y, 3)})`], ["f here", dec(z, 4)], ["∇f, ∇g", `⟨${dec(F[0], 2)}, ${dec(F[1], 2)}⟩, ⟨${dec(G[0], 2)}, ${dec(G[1], 2)}⟩`], ["angle between them", `${dec(Math.min(ang, 180 - ang), 1)}°${Math.min(ang, 180 - ang) < 2 ? " → parallel: an extreme point!" : ""}`], ["λ (when parallel)", dec(lam, 3)], ["Max / min on the curve", bounded ? `${dec(best[1], 4)} / ${dec(best[0], 4)}` : "unbounded on a line: no max or min"]] }; } });

/* 6. Double integrals as volumes (Riemann sums) */
const IF = { "6 − x − y": (x, y) => 6 - x - y, "1 + x²y": (x, y) => 1 + x * x * y, "x² + y²": (x, y) => x * x + y * y, "xy + 1": (x, y) => x * y + 1, "2 + sin x sin y": (x, y) => 2 + Math.sin(x) * Math.sin(y), "4 − x²/2": (x, y) => 4 - x * x / 2 };
ZL.add("mv_int", { lab: "Double integrals", title: "Double Integrals as Volume", aka: "Riemann sums with boxes",
  forms: "∬<sub>R</sub> f(x, y) dA ≈ Σ f(x<sub>i</sub>*, y<sub>j</sub>*) ΔA", intro: "The volume under the surface over the rectangle R = [0, a] × [0, b] is approximated by boxes. Increase n and the sum of the boxes approaches the exact double integral.",
  rules: ["ΔA = Δx·Δy = (a/n)(b/n).", "Midpoint boxes usually give the best estimate for the same n.", "Fubini: ∬ f dA = ∫₀ᵃ ∫₀ᵇ f(x, y) dy dx = ∫₀ᵇ ∫₀ᵃ f dx dy.", "If f is negative somewhere, those boxes count as negative volume."],
  params: [{ k: "f", lab: "f(x, y)", opts: Object.keys(IF), v: "6 − x − y" }, { k: "a", lab: "a", min: .5, max: 3, step: .25, v: 2 }, { k: "b", lab: "b", min: .5, max: 3, step: .25, v: 2 }, { k: "n", lab: "n (boxes per side)", min: 1, max: 14, step: 1, v: 4 }, { k: "s", lab: "sample point", opts: ["midpoint", "lower left", "upper right"], v: "midpoint" }],
  view: "3d", scale3: 78,
  init(p, st) { st.yaw = -.9; st.pit = .5; },
  draw(p, V) { const f = IF[p.f], n = Math.round(p.n), dx = p.a / n, dy = p.b / n, off = { midpoint: .5, "lower left": 0, "upper right": 1 }[p.s]; const zs = .38, boxes = []; let sum = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + off) * dx, y = (j + off) * dy, z = f(x, y); sum += z * dx * dy; boxes.push([i * dx, j * dy, z * zs]); }
    const sh = ([x, y, z]) => [x - p.a / 2, y - p.b / 2, z - 1];
    const faces = []; boxes.forEach(([x, y, z]) => { const c = [[x, y, 0], [x + dx, y, 0], [x + dx, y + dy, 0], [x, y + dy, 0]].map(q => sh(q)), t = [[x, y, z], [x + dx, y, z], [x + dx, y + dy, z], [x, y + dy, z]].map(q => sh(q));
      [[t, "rgba(31,138,58,.85)"], [[c[0], c[1], t[1], t[0]], "rgba(20,100,40,.8)"], [[c[1], c[2], t[2], t[1]], "rgba(25,115,48,.8)"], [[c[2], c[3], t[3], t[2]], "rgba(20,100,40,.8)"], [[c[3], c[0], t[0], t[3]], "rgba(25,115,48,.8)"]].forEach(([q, col]) => { const pr = q.map(r => V.proj(...r)); faces.push([pr.reduce((s, r) => s + r[2], 0) / 4, pr, col]); }); });
    faces.sort((a, b) => b[0] - a[0]);
    let g = V.path([[-p.a / 2 - .3, -p.b / 2, -1], [p.a / 2 + .8, -p.b / 2, -1]], "#555", 1.2) + V.path([[-p.a / 2, -p.b / 2 - .3, -1], [-p.a / 2, p.b / 2 + .8, -1]], "#555", 1.2) + V.path([[-p.a / 2, -p.b / 2, -1], [-p.a / 2, -p.b / 2, 2.6]], "#555", 1.2);
    faces.forEach(([, pr, col]) => g += `<path d="M${pr.map(r => r[0].toFixed(1) + " " + r[1].toFixed(1)).join("L")}Z" fill="${col}" stroke="#0b3d18" stroke-width=".7"/>`);
    const N = 24; for (let i = 0; i <= N; i += 4) g += V.path(Array.from({ length: N + 1 }, (_, j) => sh([p.a * i / N, p.b * j / N, f(p.a * i / N, p.b * j / N) * zs])), "rgba(194,58,82,.75)", 1.2) + V.path(Array.from({ length: N + 1 }, (_, j) => sh([p.a * j / N, p.b * i / N, f(p.a * j / N, p.b * i / N) * zs])), "rgba(194,58,82,.75)", 1.2);
    let ex = 0; const m = 120; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) ex += f((i + .5) * p.a / m, (j + .5) * p.b / m); ex *= p.a * p.b / (m * m);
    return { g, eq: `∬ (${p.f}) dA over [0, ${dec(p.a, 2)}] × [0, ${dec(p.b, 2)}]`, info: [["Boxes", `${n} × ${n} = ${n * n}`], ["ΔA", `${dec(dx, 3)} × ${dec(dy, 3)} = ${dec(dx * dy, 4)}`], ["Riemann sum", `<b>${dec(sum, 4)}</b>`], ["Exact value", dec(ex, 4)], ["Error", dec(sum - ex, 4)]] }; } });

/* 7. Vector fields, circulation and flux (Green's theorem) */
const VF = { "⟨−y, x⟩ (rotation)": (x, y) => [-y, x], "⟨x, y⟩ (source)": (x, y) => [x, y], "⟨−x, −y⟩ (sink)": (x, y) => [-x, -y], "⟨y, x⟩ (saddle)": (x, y) => [y, x], "⟨x − y, x + y⟩ (spiral out)": (x, y) => [x - y, x + y], "⟨1, x⟩ (shear)": (x, y) => [1, x], "⟨sin y, sin x⟩": (x, y) => [Math.sin(y), Math.sin(x)], "⟨y², 1⟩": (x, y) => [y * y / 3, 1] };
ZL.add("mv_field", { lab: "Vector fields & Green", title: "Vector Fields, Curl & Divergence", aka: "circulation and flux around a circle",
  forms: "∮<sub>C</sub> F·T ds = ∬ curl F dA &nbsp; · &nbsp; ∮<sub>C</sub> F·n ds = ∬ div F dA", intro: "The arrows show the field F = ⟨P, Q⟩ and the dots flow with it (press ▶ Play). Drag the center of the circle and change its radius. The lab measures the circulation (how much F pushes you around the circle) and the flux (how much flows out), and compares them with curl and divergence: Green's theorem.",
  rules: ["div F = P<sub>x</sub> + Q<sub>y</sub>: positive means a source (dots spread apart).", "curl F = Q<sub>x</sub> − P<sub>y</sub>: positive means counterclockwise spin.", "Green's theorem: circulation = ∬ curl F dA, flux = ∬ div F dA.", "A gradient field (conservative) has curl 0, so every closed circulation is 0."],
  params: [{ k: "F", lab: "field", opts: Object.keys(VF), v: "⟨−y, x⟩ (rotation)" }, { k: "cx", v: 1, hidden: true }, { k: "cy", v: 0, hidden: true }, { k: "R", lab: "radius of the circle", min: .3, max: 3, step: .1, v: 1.2 }],
  W: 4, anim: true, tunit: "", snapTo: .1,
  handles: p => [{ id: "c", x: p.cx, y: p.cy }], drag(p, id, x, y) { p.cx = x; p.cy = y; },
  init(p, st) { st.parts = Array.from({ length: 160 }, () => [Math.random() * 8 - 4, Math.random() * 8 - 4, Math.random() * 3]); },
  tick(p, st, dt) { const F = VF[p.F]; st.t += dt; st.parts.forEach(q => { const v = F(q[0], q[1]); q[0] += v[0] * dt * .6; q[1] += v[1] * dt * .6; q[2] += dt; if (Math.abs(q[0]) > 4.3 || Math.abs(q[1]) > 4.3 || q[2] > 4) { q[0] = Math.random() * 8 - 4; q[1] = Math.random() * 8 - 4; q[2] = 0; } }); },
  draw(p, V, st) { const F = VF[p.F]; let g = "", mx = 0; const G = []; for (let i = -4; i <= 4; i += .5) for (let j = -4; j <= 4; j += .5) { const v = F(i, j), m = Math.hypot(...v); mx = Math.max(mx, m); G.push([i, j, v, m]); }
    G.forEach(([x, y, v, m]) => { if (m < 1e-9) return; const s = .38 / m * Math.min(1, .35 + m / mx); g += V.arrow(x - v[0] * s / 2, y - v[1] * s / 2, x + v[0] * s / 2, y + v[1] * s / 2, heat(m / mx * .9 + .05), 1.6); });
    st.parts.forEach(q => g += `<circle cx="${V.X(q[0]).toFixed(1)}" cy="${V.Y(q[1]).toFixed(1)}" r="2.6" fill="#111" opacity=".55"/>`);
    const N = 400; let circ = 0, flux = 0; for (let i = 0; i < N; i++) { const t = 2 * PI * (i + .5) / N, x = p.cx + p.R * Math.cos(t), y = p.cy + p.R * Math.sin(t), v = F(x, y), ds = 2 * PI * p.R / N; circ += (v[0] * -Math.sin(t) + v[1] * Math.cos(t)) * ds; flux += (v[0] * Math.cos(t) + v[1] * Math.sin(t)) * ds; }
    const e = 1e-4, cu = (x, y) => (F(x + e, y)[1] - F(x - e, y)[1]) / (2 * e) - (F(x, y + e)[0] - F(x, y - e)[0]) / (2 * e), dv = (x, y) => (F(x + e, y)[0] - F(x - e, y)[0]) / (2 * e) + (F(x, y + e)[1] - F(x, y - e)[1]) / (2 * e);
    let ic = 0, id = 0; const m = 60; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const r = p.R * Math.sqrt((i + .5) / m), t = 2 * PI * (j + .5) / m, x = p.cx + r * Math.cos(t), y = p.cy + r * Math.sin(t); ic += cu(x, y); id += dv(x, y); } const A = PI * p.R * p.R; ic *= A / (m * m); id *= A / (m * m);
    g += V.par(t => p.cx + p.R * Math.cos(t), t => p.cy + p.R * Math.sin(t), 0, 2 * PI, C.p, 3) + V.arrow(p.cx + p.R, p.cy - .01, p.cx + p.R, p.cy + .35, C.p, 3);
    return { g, eq: `F = ${p.F.split(" (")[0]}`, info: [["div F at the center", dec(dv(p.cx, p.cy), 3)], ["curl F at the center", dec(cu(p.cx, p.cy), 3)], ["Circulation ∮F·T ds", `<b>${dec(circ, 4)}</b>`], ["∬ curl F dA", dec(ic, 4) + " (Green: equal)"], ["Flux ∮F·n ds", `<b>${dec(flux, 4)}</b>`], ["∬ div F dA", dec(id, 4) + " (equal)"]] }; } });

ZL.COURSE["multivariable-calculus"] = { all: ["mv_vec3", "mv_curve", "mv_surf", "mv_grad", "mv_lagr", "mv_int", "mv_field"],
  units: { u1: ["mv_vec3"], u2: ["mv_curve"], u3: ["mv_surf", "mv_grad"], u4: ["mv_grad", "mv_lagr", "mv_surf"], u5: ["mv_int"], u6: ["mv_field"] } };
})();
