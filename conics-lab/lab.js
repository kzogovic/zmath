/* Z-Math · Conic Sections Lab.
   Interactive tools for circles, parabolas, ellipses, hyperbolas, the general form Ax² + Bxy + Cy² + Dx + Ey + F = 0,
   eccentricity (focus–directrix and polar form), slicing a double cone, and systems of nonlinear equations.
   Every value can be typed or moved with a slider; the graph, the features and the intersection points update as you go.
   window.CLAB = { TOOLS, LBL, mount(key, el), stop(), html(list) }.  A box <div data-clab="circle,parabola,…"> mounts itself. */
(function () {
"use strict";
const PI = Math.PI, M = "−";
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const near = (a, b, t) => Math.abs(a - b) < (t || 1e-9);

/* ---------------- numbers as text ---------------- */
const dec = (v, d) => { const p = Math.pow(10, d == null ? 3 : d); let r = Math.round(v * p) / p; if (Object.is(r, -0) || Math.abs(r) < 1e-12) r = 0; return String(r).replace("-", M); };
const nv = v => String(Math.round(v * 1000) / 1000);
const fmt = v => isFinite(v) ? dec(v) : "undefined";
/* exact-looking value: integer, fraction, k√n/d, otherwise a decimal */
function nice(v, short) {
  if (!isFinite(v)) return "undefined"; if (Math.abs(v) < 1e-9) return "0";
  const s = v < 0 ? M : "", a = Math.abs(v);
  if (near(a, Math.round(a), 1e-7)) return s + Math.round(a);
  for (let d = 2; d <= 16; d++) { const n = a * d; if (near(n, Math.round(n), 1e-7)) return s + Math.round(n) + "/" + d; }
  const q = a * a;
  for (let d = 1; d <= 12; d++) { const n = q * d * d; if (near(n, Math.round(n), 1e-6) && Math.round(n) < 1e6 && Math.round(n) > 0) {
    let N = Math.round(n), k = 1; for (let i = 2; i * i <= N; i++) while (N % (i * i) === 0) { N /= i * i; k *= i; }
    if (N > 1) { const g = gcd(k, d), kk = k / g, dd = d / g; const t = s + (kk === 1 ? "" : kk) + "√" + N + (dd === 1 ? "" : "/" + dd); return short ? t : t + " ≈ " + s + dec(a, 2); } } }
  return (short ? "" : "≈ ") + s + dec(a, 2);
}
const pt = (x, y, short) => (/\./.test(nice(x, true) + nice(y, true)) && !/√/.test(nice(x, true) + nice(y, true)) ? "≈ " : "") + `(${nice(x, true)}, ${nice(y, true)})` + (short ? "" : (/√/.test(nice(x, true) + nice(y, true)) ? ` ≈ (${dec(x, 2)}, ${dec(y, 2)})` : ""));
const frc = (n, d) => `<span class="cfr"><span>${n}</span><span>${d}</span></span>`;
const sqT = (v, c) => near(c, 0) ? v + "²" : `(${v} ${c > 0 ? M : "+"} ${fmt(Math.abs(c))})²`;
const linT = (v, c) => near(c, 0) ? v : `(${v} ${c > 0 ? M : "+"} ${fmt(Math.abs(c))})`;
const sgnN = v => (v < 0 ? ` ${M} ` : " + ") + fmt(Math.abs(v));
const MON = ["x²", "xy", "y²", "x", "y", ""];
function genS(c, rhs) { /* general form text */
  let k = c.slice(); const ints = k.every(v => near(v, Math.round(v), 1e-9));
  if (ints) { const g = k.reduce((a, b) => gcd(a, Math.round(b)), 0); if (g > 1) k = k.map(v => v / g); }
  const first = k.findIndex(v => Math.abs(v) > 1e-9); if (first >= 0 && k[first] < 0 && rhs !== false) k = k.map(v => -v);
  let s = ""; k.forEach((v, i) => { if (Math.abs(v) < 1e-9) return; const a = Math.abs(v), m = MON[i];
    s += (s ? (v < 0 ? ` ${M} ` : " + ") : (v < 0 ? M : "")) + (near(a, 1) && m ? "" : fmt(a)) + m; });
  return (s || "0") + " = 0";
}
function polyS(p, v) { /* p[0] + p[1] v + … */
  let s = ""; for (let i = p.length - 1; i >= 0; i--) { const c = p[i]; if (Math.abs(c) < 1e-9) continue; const a = Math.abs(c), m = i === 0 ? "" : i === 1 ? v : v + ["", "", "²", "³", "⁴"][i];
    s += (s ? (c < 0 ? ` ${M} ` : " + ") : (c < 0 ? M : "")) + (near(a, 1) && m ? "" : nice(a, true)) + m; }
  return s || "0";
}
const termS = L => { let s = ""; L.forEach(([c, v]) => { if (Math.abs(c) < 1e-9) return; const a = Math.abs(c); s += (s ? (c < 0 ? ` ${M} ` : " + ") : (c < 0 ? M : "")) + (near(a, 1) ? "" : fmt(a)) + v; }); return s || "0"; };
const padd = (a, b) => { const r = []; for (let i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || 0) + (b[i] || 0)); return r; };
const pmul = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => r[i + j] += x * y)); return r; };
const psc = (a, k) => a.map(v => v * k);
const evalC = (c, x, y) => c[0] * x * x + c[1] * x * y + c[2] * y * y + c[3] * x + c[4] * y + c[5];

/* ---------------- intersections of two conics ---------------- */
function polyRoots(c) {
  const mx = Math.max(...c.map(Math.abs)); if (!(mx > 0)) return null;
  let n = c.length - 1; while (n > 0 && Math.abs(c[n]) < 1e-9 * mx) n--;
  if (n === 0) return [];
  const a = c.slice(0, n + 1).map(v => v / c[n]);
  if (n === 1) return [-a[0]];
  if (n === 2) { let D = a[1] * a[1] - 4 * a[0]; if (D < -1e-9 * (1 + a[1] * a[1])) return []; D = Math.max(D, 0); return [(-a[1] - Math.sqrt(D)) / 2, (-a[1] + Math.sqrt(D)) / 2]; }
  const ev = (re, im) => { let pr = 1, pi = 0, sr = 0, si = 0; for (let i = 0; i <= n; i++) { sr += a[i] * pr; si += a[i] * pi; const t = pr * re - pi * im; pi = pr * im + pi * re; pr = t; } return [sr, si]; };
  let z = []; for (let i = 0; i < n; i++) { const ang = 2 * PI * i / n + .4; z.push([1.3 * Math.cos(ang), 1.3 * Math.sin(ang)]); }
  for (let it = 0; it < 800; it++) { let mv = 0;
    for (let i = 0; i < n; i++) { const [nr, ni] = ev(z[i][0], z[i][1]); let dr = 1, di = 0;
      for (let j = 0; j < n; j++) if (j !== i) { const ar = z[i][0] - z[j][0], ai = z[i][1] - z[j][1], t = dr * ar - di * ai; di = dr * ai + di * ar; dr = t; }
      const dd = dr * dr + di * di || 1e-30, qr = (nr * dr + ni * di) / dd, qi = (ni * dr - nr * di) / dd; z[i][0] -= qr; z[i][1] -= qi; mv = Math.max(mv, Math.abs(qr) + Math.abs(qi)); }
    if (mv < 1e-15) break; }
  const out = [];
  z.forEach(([re, im]) => { if (Math.abs(im) < 2e-5 * (1 + Math.abs(re))) { let x = re;
    for (let k = 0; k < 6; k++) { let f = 0, d = 0; for (let i = n; i >= 0; i--) { d = d * x + f; f = f * x + a[i]; } if (Math.abs(d) < 1e-12) break; const nx = x - f / d; if (!isFinite(nx) || Math.abs(nx - x) > .01 * (1 + Math.abs(x))) break; x = nx; }
    out.push(x); } });
  return out;
}
function resAt(c1, c2, x) {
  const a1 = c1[2], b1 = c1[1] * x + c1[4], k1 = c1[0] * x * x + c1[3] * x + c1[5];
  const a2 = c2[2], b2 = c2[1] * x + c2[4], k2 = c2[0] * x * x + c2[3] * x + c2[5];
  if (Math.abs(a1) < 1e-12 && Math.abs(a2) < 1e-12) return b1 * k2 - b2 * k1;
  return (a1 * k2 - a2 * k1) ** 2 - (a1 * b2 - a2 * b1) * (b1 * k2 - b2 * k1);
}
function solveV(A, b) { const n = b.length, m = A.map((r, i) => r.concat([b[i]]));
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r; [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]; } }
  return m.map((r, i) => r[n] / r[i]); }
const scaleC = c => c.reduce((s, v) => s + Math.abs(v), 0) || 1;
const resid = (c, x, y) => Math.abs(evalC(c, x, y)) / (scaleC(c) * (1 + x * x + y * y));
const normC = c => { const i = c.findIndex(v => Math.abs(v) > 1e-12); if (i < 0) return c; const k = c[i]; return c.map(v => v / k); };
const sameC = (a, b) => { const x = normC(a), y = normC(b); return x.every((v, i) => Math.abs(v - y[i]) < 1e-7 * (1 + Math.abs(v))); };
function xRoots(c1, c2) { const xs = [-2, -1, 0, 1, 2], V = xs.map(x => xs.map((_, j) => Math.pow(x, j))); return polyRoots(solveV(V, xs.map(x => resAt(c1, c2, x)))); }
function yCands(c, x) { const a = c[2], b = c[1] * x + c[4], k = c[0] * x * x + c[3] * x + c[5], sc = Math.abs(a) + Math.abs(b) + Math.abs(k);
  if (Math.abs(a) > 1e-12 * (sc || 1)) { let D = b * b - 4 * a * k; if (D < 0 && D > -1e-6 * (b * b + Math.abs(4 * a * k) + 1)) D = 0; if (D < 0) return []; const s = Math.sqrt(D); return [(-b - s) / (2 * a), (-b + s) / (2 * a)]; }
  if (Math.abs(b) > 1e-12 * (sc || 1)) return [-k / b]; return null; }
const swapC = c => [c[2], c[1], c[0], c[4], c[3], c[5]];
function intersect(c1, c2, swapped) {
  if (sameC(c1, c2)) return { inf: true, same: true, pts: [] };
  const xs = xRoots(c1, c2);
  if (xs === null) { if (!swapped) { const r = intersect(swapC(c1), swapC(c2), true); r.pts = r.pts.map(([x, y]) => [y, x]); return r; } return { inf: true, pts: [] }; }
  const pts = [];
  xs.forEach(x => { let ys = []; const A = yCands(c1, x), B = yCands(c2, x);
    if (A) ys = ys.concat(A); if (B) ys = ys.concat(B);
    if (!A && !B) return;
    ys.forEach(y => { if (resid(c1, x, y) < 1e-6 && resid(c2, x, y) < 1e-6 && !pts.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-5 * (1 + Math.abs(x) + Math.abs(y)))) pts.push([x, y]); }); });
  pts.forEach(p => { p[0] = clean(p[0]); p[1] = clean(p[1]); });
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  return { inf: false, pts };
}
const clean = v => near(v, Math.round(v), 1e-7) ? Math.round(v) + 0 : v;

/* ---------------- classification of Ax² + Bxy + Cy² + Dx + Ey + F = 0 ---------------- */
function classify(c) {
  const [A, B, C, D, E, F] = c, sc = scaleC(c), eps = 1e-9 * sc;
  const disc = B * B - 4 * A * C;
  const det = A * (C * F - E * E / 4) - B / 2 * (B / 2 * F - E * D / 4) + D / 2 * (B / 2 * E / 2 - C * D / 2);
  const out = { disc, det, type: "", e: null, center: null, angle: 0 };
  if (Math.abs(A) < eps && Math.abs(B) < eps && Math.abs(C) < eps) { out.type = Math.abs(D) < eps && Math.abs(E) < eps ? "no graph" : "line"; return out; }
  const dTol = 1e-7 * Math.pow(sc, 3);
  if (Math.abs(B) > eps || Math.abs(A - C) > eps) out.angle = Math.atan2(B, A - C) / 2;
  if (Math.abs(disc) > 1e-9 * sc * sc) { const z = 4 * A * C - B * B; out.center = [(B * E - 2 * C * D) / z, (B * D - 2 * A * E) / z]; }
  if (Math.abs(det) < dTol) { out.degenerate = true;
    out.type = Math.abs(disc) < 1e-9 * sc * sc ? "degenerate: parallel lines, one line or nothing" : disc < 0 ? "degenerate: a single point" : "degenerate: two intersecting lines"; return out; }
  if (Math.abs(disc) < 1e-9 * sc * sc) out.type = "parabola";
  else if (disc < 0) { if ((A + C) * det > 0) { out.type = "no real graph (imaginary ellipse)"; return out; } out.type = Math.abs(B) < eps && Math.abs(A - C) < eps ? "circle" : "ellipse"; }
  else out.type = "hyperbola";
  const q = Math.sqrt((A - C) ** 2 + B * B), eta = det < 0 ? 1 : -1;
  out.e = out.type === "parabola" ? 1 : out.type === "circle" ? 0 : Math.sqrt(2 * q / (eta * (A + C) + q));
  return out;
}

/* ---------------- the graph ---------------- */
class Plot {
  constructor(S) { this.S = S || 480; this.W = 10; this.cx = 0; this.cy = 0; }
  X(x) { return this.S / 2 + (x - this.cx) * this.S / (2 * this.W); }
  Y(y) { return this.S / 2 - (y - this.cy) * this.S / (2 * this.W); }
  ux(p) { return this.cx + (p - this.S / 2) * 2 * this.W / this.S; }
  uy(p) { return this.cy - (p - this.S / 2) * 2 * this.W / this.S; }
  get x0() { return this.cx - this.W; } get x1() { return this.cx + this.W; } get y0() { return this.cy - this.W; } get y1() { return this.cy + this.W; }
  grid() {
    const W = this.W, st = W <= 12 ? 1 : W <= 25 ? 2 : W <= 60 ? 5 : 10, lb = W <= 6 ? 1 : W <= 12 ? 2 : st * 2; let g = "";
    for (let x = Math.ceil(this.x0 / st) * st; x <= this.x1 + 1e-9; x += st) g += `<path d="M${this.X(x).toFixed(1)} 0V${this.S}" stroke="${near(x % (lb), 0) ? "#d4d4d4" : "#ececec"}" stroke-width="1"/>`;
    for (let y = Math.ceil(this.y0 / st) * st; y <= this.y1 + 1e-9; y += st) g += `<path d="M0 ${this.Y(y).toFixed(1)}H${this.S}" stroke="${near(y % (lb), 0) ? "#d4d4d4" : "#ececec"}" stroke-width="1"/>`;
    const ax = Math.min(Math.max(this.X(0), 0), this.S), ay = Math.min(Math.max(this.Y(0), 0), this.S);
    g += `<path d="M0 ${ay}H${this.S}M${ax} 0V${this.S}" stroke="#111" stroke-width="1.3"/>`;
    for (let x = Math.ceil(this.x0 / lb) * lb; x <= this.x1 + 1e-9; x += lb) if (!near(x, 0)) g += `<text x="${this.X(x)}" y="${Math.min(this.S - 4, ay + 14)}" font-size="11" text-anchor="middle" fill="#555">${fmt(x)}</text>`;
    for (let y = Math.ceil(this.y0 / lb) * lb; y <= this.y1 + 1e-9; y += lb) if (!near(y, 0)) g += `<text x="${Math.max(4, ax - 5)}" y="${this.Y(y) + 4}" font-size="11" text-anchor="${ax - 5 < 14 ? "start" : "end"}" fill="#555">${fmt(y)}</text>`;
    g += `<text x="${this.S - 6}" y="${ay - 6}" font-size="13" font-style="italic" text-anchor="end">x</text><text x="${ax + 6}" y="13" font-size="13" font-style="italic">y</text>`;
    return g;
  }
  curve(c, col, w, dash, op) { /* marching squares on Ax² + Bxy + Cy² + Dx + Ey + F = 0 */
    const N = 220, x0 = this.x0, y0 = this.y0, h = 2 * this.W / N, v = [];
    for (let i = 0; i <= N; i++) { const r = new Float64Array(N + 1), x = x0 + i * h; for (let j = 0; j <= N; j++) r[j] = evalC(c, x, y0 + j * h); v.push(r); }
    let d = ""; const P = (x, y) => this.X(x).toFixed(1) + " " + this.Y(y).toFixed(1);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const a = v[i][j], b = v[i + 1][j], cc = v[i + 1][j + 1], e = v[i][j + 1], x = x0 + i * h, y = y0 + j * h, s = [];
      const cut = (p, q, xa, ya, xb, yb) => { if ((p > 0) !== (q > 0)) { const t = p / (p - q); s.push([xa + (xb - xa) * t, ya + (yb - ya) * t]); } };
      cut(a, b, x, y, x + h, y); cut(b, cc, x + h, y, x + h, y + h); cut(cc, e, x + h, y + h, x, y + h); cut(e, a, x, y + h, x, y);
      if (s.length === 2) d += "M" + P(...s[0]) + "L" + P(...s[1]);
      else if (s.length === 4) d += "M" + P(...s[0]) + "L" + P(...s[1]) + "M" + P(...s[2]) + "L" + P(...s[3]);
    }
    return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w || 3}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ""} ${op ? `opacity="${op}"` : ""}/>` : "";
  }
  line(a, b, c, col, w, dash, lab) { /* ax + by = c */
    let p1, p2; if (Math.abs(b) > Math.abs(a)) { p1 = [this.x0 - 1, (c - a * (this.x0 - 1)) / b]; p2 = [this.x1 + 1, (c - a * (this.x1 + 1)) / b]; } else { p1 = [(c - b * (this.y0 - 1)) / a, this.y0 - 1]; p2 = [(c - b * (this.y1 + 1)) / a, this.y1 + 1]; }
    let t = `<path d="M${this.X(p1[0]).toFixed(1)} ${this.Y(p1[1]).toFixed(1)}L${this.X(p2[0]).toFixed(1)} ${this.Y(p2[1]).toFixed(1)}" stroke="${col}" stroke-width="${w || 1.6}" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
    if (lab) { const L = Math.abs(b) > Math.abs(a) ? [this.x1 - this.W * .05, (c - a * (this.x1 - this.W * .05)) / b] : [(c - b * (this.y1 - this.W * .08)) / a, this.y1 - this.W * .08];
      if (L[1] > this.y0 && L[1] < this.y1 && L[0] > this.x0 && L[0] < this.x1) t += this.text(L[0], L[1], lab, col, "end", -6); }
    return t;
  }
  seg(x1, y1, x2, y2, col, w, dash) { return `<path d="M${this.X(x1).toFixed(1)} ${this.Y(y1).toFixed(1)}L${this.X(x2).toFixed(1)} ${this.Y(y2).toFixed(1)}" stroke="${col}" stroke-width="${w || 2}" ${dash ? `stroke-dasharray="${dash}"` : ""} stroke-linecap="round"/>`; }
  dot(x, y, col, r, lab, ring) { if (!isFinite(x) || !isFinite(y)) return ""; const X = this.X(x), Y = this.Y(y);
    return `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${r || 5}" fill="${ring ? "#fff" : col}" stroke="${col}" stroke-width="${ring ? 2.5 : 1}"/>` + (lab ? this.text(x, y, lab, col, "start", 0) : ""); }
  text(x, y, s, col, anchor, dy) { const X = this.X(x) + (anchor === "start" ? 8 : anchor === "end" ? -2 : 0), Y = this.Y(y) - 8 + (dy || 0);
    return `<text x="${X.toFixed(1)}" y="${Math.max(12, Math.min(this.S - 4, Y)).toFixed(1)}" font-size="13" font-weight="700" fill="${col}" text-anchor="${anchor || "start"}" paint-order="stroke" stroke="#fff" stroke-width="3">${s}</text>`; }
  wrap(inner, id) { return `<svg viewBox="0 0 ${this.S} ${this.S}" xmlns="http://www.w3.org/2000/svg" class="cl-svg"><defs><clipPath id="${id}"><rect width="${this.S}" height="${this.S}"/></clipPath></defs><g clip-path="url(#${id})">${this.grid()}${inner}</g></svg>`; }
}

/* ---------------- controls ---------------- */
let UID = 0;
const ctlHTML = (u, q, v) => q.opts ? `<div class="ctl" data-wrap="${q.k}"><span class="cl">${q.lab}</span>${q.opts.map(o => `<button type="button" class="pill sm${v === o ? " dark" : ""}" data-opt="${q.k}" data-v="${o}">${o}</button>`).join("")}</div>`
  : `<div class="ctl" data-wrap="${q.k}"><span class="cl">${q.lab}</span><button type="button" class="play" data-play="${u}_${q.k}" title="Move this slider by itself">▶</button><input type="range" id="${u}_${q.k}" data-par="${q.k}" min="${q.min}" max="${q.max}" step="${q.step}" value="${v}"><input type="number" class="nv" data-num="${q.k}" step="any" value="${nv(v)}" aria-label="${q.lab}"></div>`;
const timers = new Set(); const anims = new Set();
function stopAll() { timers.forEach(t => clearInterval(t)); timers.clear(); anims.forEach(a => cancelAnimationFrame(a)); anims.clear(); document.querySelectorAll(".clab .play.on,.clab [data-play].on").forEach(b => { b.classList.remove("on"); b.textContent = b.dataset.lab || "▶"; }); }
function togglePlay(btn, root) {
  const inp = root.querySelector("#" + btn.dataset.play); if (!inp) return;
  if (btn.dataset.lab === undefined) btn.dataset.lab = btn.textContent;
  if (btn._t) { clearInterval(btn._t); timers.delete(btn._t); btn._t = null; btn.classList.remove("on"); btn.textContent = btn.dataset.lab; return; }
  const mn = +inp.min, mx = +inp.max, stp = +inp.step || 1, n = (mx - mn) / stp, inc = n > 200 ? Math.ceil(n / 150) * stp : stp, ms = n < 30 ? 350 : n > 200 ? 40 : 80; let dir = 1;
  btn.classList.add("on"); btn.textContent = btn.classList.contains("play") ? "■" : "■ Stop";
  btn._t = setInterval(() => { if (!inp.isConnected) { clearInterval(btn._t); timers.delete(btn._t); return; } let v = +inp.value + dir * inc; if (v > mx + 1e-9) { v = mx; dir = -1; } if (v < mn - 1e-9) { v = mn; dir = 1; } inp.value = v; inp.dispatchEvent(new Event("input", { bubbles: true })); }, ms);
  timers.add(btn._t);
}

/* ================= TOOLS ================= */
const T = {};
const rows = a => a.filter(Boolean).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("");
const randI = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickR = a => a[Math.floor(Math.random() * a.length)];
const COL = { curve: "#1f8a3a", focus: "#c23a52", dir: "#1d4e89", vert: "#b45309", axis: "#888", pf: "#c23a52", pd: "#1d4e89", line: "#6b3fa0", hit: "#111" };

/* ---------- Circle ---------- */
T.circle = {
  title: "Circles", aka: "every point the same distance r from the center",
  forms: "(x − h)² + (y − k)² = r² &nbsp; · &nbsp; x² + y² + Dx + Ey + F = 0",
  intro: "A circle is the set of all points at distance r from its center (h, k). It comes from the distance formula: √((x − h)² + (y − k)²) = r. Type any value, move a slider, or drag the center and the edge of the circle.",
  rules: ["Center (h, k): watch the signs, (x − 2)² means h = +2 and (x + 2)² means h = −2.", "The right side is r², so r = √(right side).", "General form: x² and y² have the <b>same</b> coefficient and there is no xy term. Complete the square to find the center and radius.", "D = −2h, E = −2k, F = h² + k² − r². If h² + k² − F ≤ 0 there is no circle (only a point, or nothing).", "Eccentricity e = 0: the two foci sit together at the center."],
  params: [{ k: "h", lab: "h (center x)", min: -8, max: 8, step: .5, v: 2 }, { k: "k", lab: "k (center y)", min: -8, max: 8, step: .5, v: -1 }, { k: "r", lab: "r (radius)", min: 0, max: 10, step: .25, v: 4 },
    { k: "D", lab: "D (general form)", min: -20, max: 20, step: 1, v: -4, grp: "gen" }, { k: "E", lab: "E (general form)", min: -20, max: 20, step: 1, v: 2, grp: "gen" }, { k: "F", lab: "F (general form)", min: -60, max: 60, step: 1, v: -11, grp: "gen" }],
  grpLab: { gen: "Or type the general form x² + y² + Dx + Ey + F = 0" },
  init(p) { p.r2 = p.r * p.r; },
  set(p, k, v) {
    if (k === "r") p.r2 = Math.max(0, v) ** 2;
    else if (k === "h" || k === "k") p[k] = v;
    else { const F0 = p.h * p.h + p.k * p.k - p.r2; let D = -2 * p.h, E = -2 * p.k, F = F0; if (k === "D") D = v; if (k === "E") E = v; if (k === "F") F = v; p.h = -D / 2; p.k = -E / 2; p.r2 = p.h * p.h + p.k * p.k - F; }
    p.r = Math.sqrt(Math.max(0, p.r2)); p.D = -2 * p.h; p.E = -2 * p.k; p.F = p.h * p.h + p.k * p.k - p.r2;
  },
  coef: p => [1, 0, 1, -2 * p.h, -2 * p.k, p.h * p.h + p.k * p.k - p.r2],
  eq: p => `${sqT("x", p.h)} + ${sqT("y", p.k)} = ${fmt(p.r2)}`,
  bad: p => p.r2 < -1e-9 ? `No circle: r² = ${fmt(p.r2)} is negative, so no point is that “distance” from the center.` : p.r2 < 1e-9 ? "r = 0: the graph is only the point (h, k), a degenerate circle." : "",
  info: p => [["Center (h, k)", pt(p.h, p.k)], ["Radius r", p.r2 >= 0 ? `√${fmt(p.r2)} = ${nice(Math.sqrt(p.r2))}` : "none (r² < 0)"], ["Diameter 2r", nice(2 * p.r)], ["Circumference 2πr", "≈ " + dec(2 * PI * p.r, 2)], ["Area πr²", "≈ " + dec(PI * p.r2, 2)], ["Eccentricity e", "0"], ["Domain", `${nice(p.h - p.r, true)} ≤ x ≤ ${nice(p.h + p.r, true)}`], ["Range", `${nice(p.k - p.r, true)} ≤ y ≤ ${nice(p.k + p.r, true)}`]],
  shows: [["center", "Center", true], ["radius", "Radius", true], ["box", "Domain & range box", false]],
  draw(p, P, sh) { let s = ""; const r = p.r;
    if (sh.box && r > 0) s += `<rect x="${P.X(p.h - r)}" y="${P.Y(p.k + r)}" width="${2 * r * P.S / (2 * P.W)}" height="${2 * r * P.S / (2 * P.W)}" fill="none" stroke="#bbb" stroke-dasharray="4 4"/>`;
    if (sh.radius && r > 0) s += P.seg(p.h, p.k, p.h + r, p.k, COL.vert, 2) + P.text(p.h + r / 2, p.k, "r = " + nice(r, true), COL.vert, "middle", -2);
    if (sh.center) s += P.dot(p.h, p.k, COL.focus, 5, "C" + pt(p.h, p.k, true));
    if (p.r2 <= 1e-9 && p.r2 > -1e-9) s += P.dot(p.h, p.k, COL.curve, 6);
    return s; },
  handles: p => [{ id: "c", x: p.h, y: p.k }, { id: "r", x: p.h + p.r, y: p.k }],
  drag(p, id, x, y) { if (id === "c") { this.set(p, "h", x); this.set(p, "k", y); } else this.set(p, "r", Math.hypot(x - p.h, y - p.k)); },
  trace(p, s, P) { const t = 2 * PI * s, x = p.h + p.r * Math.cos(t), y = p.k + p.r * Math.sin(t), dx = x - p.h, dy = y - p.k;
    return { x, y, svg: P.seg(p.h, p.k, x, p.k, COL.dir, 2, "5 4") + P.seg(x, p.k, x, y, COL.vert, 2, "5 4") + P.seg(p.h, p.k, x, y, COL.pf, 3),
      html: `P = (${dec(x, 2)}, ${dec(y, 2)}). <span style="color:${COL.dir}">Δx = ${dec(dx, 2)}</span>, <span style="color:${COL.vert}">Δy = ${dec(dy, 2)}</span>: Δx² + Δy² = ${dec(dx * dx, 2)} + ${dec(dy * dy, 2)} = <b>${dec(dx * dx + dy * dy, 2)} = r²</b>. Every point on the circle passes this test (Pythagorean theorem).` }; },
  steps(p) { const D = p.D, E = p.E, F = p.F, hh = D / 2, kk = E / 2;
    return `<b>From the general form to the center and radius</b><ol><li>${genS([1, 0, 1, D, E, F], false)}</li><li>Group and move F: (x² ${sgnN(D)}x) + (y² ${sgnN(E)}y) = ${fmt(-F)}</li><li>Complete each square: add (D/2)² = ${fmt(hh * hh)} and (E/2)² = ${fmt(kk * kk)} to <b>both</b> sides.</li><li>(x² ${sgnN(D)}x + ${fmt(hh * hh)}) + (y² ${sgnN(E)}y + ${fmt(kk * kk)}) = ${fmt(-F)} + ${fmt(hh * hh)} + ${fmt(kk * kk)}</li><li>${sqT("x", p.h)} + ${sqT("y", p.k)} = ${fmt(p.r2)} → center ${pt(p.h, p.k, true)}, r = ${p.r2 >= 0 ? nice(Math.sqrt(p.r2)) : "none"}</li></ol>`; },
  presets: [["x² + y² = 25", { h: 0, k: 0, r: 5 }], ["(x − 2)² + (y + 3)² = 16", { h: 2, k: -3, r: 4 }], ["x² + y² + 4x − 6y − 12 = 0", { h: -2, k: 3, r: 5 }], ["x² + y² − 8x = 0", { h: 4, k: 0, r: 4 }], ["unit circle", { h: 0, k: 0, r: 1 }]],
  target: () => ({ h: randI(-5, 5), k: randI(-5, 5), r: randI(2, 6) }),
  win: p => Math.max(6, Math.ceil(Math.max(Math.abs(p.h), Math.abs(p.k)) + p.r + 1)),
  tParam: true
};

/* ---------- Parabola ---------- */
T.parabola = {
  title: "Parabolas", aka: "every point equally far from the focus and the directrix",
  forms: "(x − h)² = 4p(y − k) &nbsp; · &nbsp; (y − k)² = 4p(x − h) &nbsp; · &nbsp; y = a(x − h)² + k with a = 1/(4p)",
  intro: "A parabola is the set of points whose distance to the <b>focus</b> equals the distance to the <b>directrix</b> line. The number p is the signed distance from the vertex to the focus. Change p (or a), drag the vertex, or drag the focus.",
  rules: ["x² term (vertical): p &gt; 0 opens <b>up</b>, p &lt; 0 opens <b>down</b>. y² term (horizontal): p &gt; 0 opens <b>right</b>, p &lt; 0 opens <b>left</b>.", "Focus: p units from the vertex, inside the curve. Directrix: p units on the other side.", "4p = the focal width (latus rectum): the chord through the focus is |4p| long.", "a = 1/(4p): a bigger |p| gives a wider parabola.", "Eccentricity e = 1. Only one squared variable: x² or y², never both."],
  params: [{ k: "o", lab: "opens", opts: ["up / down", "right / left"], v: "up / down" }, { k: "h", lab: "h (vertex x)", min: -8, max: 8, step: .5, v: 1 }, { k: "k", lab: "k (vertex y)", min: -8, max: 8, step: .5, v: -2 },
    { k: "p", lab: "p (vertex → focus)", min: -5, max: 5, step: .25, v: 1.5 }, { k: "a", lab: "a = 1/(4p)", min: -2, max: 2, step: .05, v: 1 / 6 }],
  set(p, k, v) { if (k === "a") { if (Math.abs(v) < 1e-3) v = v < 0 ? -1e-3 : 1e-3; p.p = 1 / (4 * v); } else if (k === "p") { if (Math.abs(v) < .01) v = v < 0 ? -.01 : .01; p.p = v; } else p[k] = v; p.a = 1 / (4 * p.p); },
  V: p => p.o === "up / down",
  coef(p) { return this.V(p) ? [1, 0, 0, -2 * p.h, -4 * p.p, p.h * p.h + 4 * p.p * p.k] : [0, 0, 1, -4 * p.p, -2 * p.k, p.k * p.k + 4 * p.p * p.h]; },
  eq(p) { return this.V(p) ? `${sqT("x", p.h)} = ${fmt(4 * p.p)}${linT("y", p.k)}` : `${sqT("y", p.k)} = ${fmt(4 * p.p)}${linT("x", p.h)}`; },
  sub(p) { const a = nice(1 / (4 * p.p), true); return this.V(p) ? `y = ${a}${sqT("x", p.h)}${near(p.k, 0) ? "" : sgnN(p.k)}` : `x = ${a}${sqT("y", p.k)}${near(p.h, 0) ? "" : sgnN(p.h)}`; },
  feat(p) { const V = this.V(p), F = V ? [p.h, p.k + p.p] : [p.h + p.p, p.k]; return { V, F, dir: V ? [0, 1, p.k - p.p] : [1, 0, p.h - p.p], dirS: V ? `y = ${nice(p.k - p.p, true)}` : `x = ${nice(p.h - p.p, true)}`, axS: V ? `x = ${nice(p.h, true)}` : `y = ${nice(p.k, true)}`,
    L1: V ? [p.h - 2 * p.p, p.k + p.p] : [p.h + p.p, p.k - 2 * p.p], L2: V ? [p.h + 2 * p.p, p.k + p.p] : [p.h + p.p, p.k + 2 * p.p], dirn: V ? (p.p > 0 ? "up" : "down") : (p.p > 0 ? "right" : "left") }; },
  info(p) { const f = this.feat(p); return [["Opens", f.dirn], ["Vertex (h, k)", pt(p.h, p.k)], ["p", `${nice(p.p)} (4p = ${nice(4 * p.p, true)})`], ["a = 1/(4p)", nice(1 / (4 * p.p))], ["Focus", pt(...f.F)], ["Directrix", f.dirS], ["Axis of symmetry", f.axS], ["Focal width |4p|", `${nice(Math.abs(4 * p.p))}: from ${pt(...f.L1, true)} to ${pt(...f.L2, true)}`], ["Eccentricity e", "1"]]; },
  shows: [["focus", "Focus", true], ["dir", "Directrix", true], ["axis", "Axis of symmetry", true], ["lr", "Focal width (latus rectum)", false]],
  draw(p, P, sh) { const f = this.feat(p); let s = "";
    if (sh.axis) s += P.line(f.V ? 1 : 0, f.V ? 0 : 1, f.V ? p.h : p.k, COL.axis, 1.3, "6 5");
    if (sh.dir) s += P.line(...f.dir, COL.dir, 2.2, "", "directrix " + f.dirS);
    if (sh.lr) s += P.seg(...f.L1, ...f.L2, COL.vert, 2.5) + P.dot(...f.L1, COL.vert, 4) + P.dot(...f.L2, COL.vert, 4);
    if (sh.focus) s += P.dot(...f.F, COL.focus, 6, "F" + pt(...f.F, true));
    return s + P.dot(p.h, p.k, COL.vert, 5, "V" + pt(p.h, p.k, true)); },
  handles(p) { const f = this.feat(p); return [{ id: "v", x: p.h, y: p.k }, { id: "f", x: f.F[0], y: f.F[1] }]; },
  drag(p, id, x, y) { if (id === "v") { p.h = x; p.k = y; } else this.set(p, "p", this.V(p) ? y - p.k : x - p.h); },
  trace(p, s, P) { const f = this.feat(p), T0 = 2 * Math.sqrt(Math.abs(p.p) * P.W * 2) + P.W, t = -T0 + 2 * T0 * s;
    const x = f.V ? p.h + t : p.h + t * t / (4 * p.p), y = f.V ? p.k + t * t / (4 * p.p) : p.k + t;
    const D = f.V ? [x, p.k - p.p] : [p.h - p.p, y], pf = Math.hypot(x - f.F[0], y - f.F[1]), pd = Math.hypot(x - D[0], y - D[1]);
    return { x, y, svg: P.seg(x, y, ...f.F, COL.pf, 3) + P.seg(x, y, ...D, COL.pd, 3) + P.dot(...D, COL.pd, 4),
      html: `P = (${dec(x, 2)}, ${dec(y, 2)}). <span style="color:${COL.pf}">PF = ${dec(pf, 2)}</span> and <span style="color:${COL.pd}">PD = ${dec(pd, 2)}</span> (distance to the directrix): <b>PF = PD</b>, so PF ÷ PD = e = 1.` }; },
  steps(p) { const V = this.V(p), c = this.coef(p), v = V ? "x" : "y", w = V ? "y" : "x", h = V ? p.h : p.k, k = V ? p.k : p.h;
    return `<b>General form → vertex form</b><ol><li>${genS(c, false)}</li><li>Keep the ${v}-terms on the left: ${v}² ${sgnN(-2 * h)}${v} = ${fmt(4 * p.p)}${w} ${sgnN(-(h * h + 4 * p.p * k) + 0)}</li><li>Complete the square: add (${fmt(-2 * h)}/2)² = ${fmt(h * h)} to both sides.</li><li>${sqT(v, h)} = ${fmt(4 * p.p)}${w} ${sgnN(-4 * p.p * k)} = ${fmt(4 * p.p)}${linT(w, k)}</li><li>4p = ${fmt(4 * p.p)} → p = ${nice(p.p, true)}: vertex ${pt(p.h, p.k, true)}, focus ${pt(...this.feat(p).F, true)}, directrix ${this.feat(p).dirS}.</li></ol>`; },
  presets: [["x² = 12y", { o: "up / down", h: 0, k: 0, p: 3 }], ["y² = −8x", { o: "right / left", h: 0, k: 0, p: -2 }], ["y = ¼x²", { o: "up / down", h: 0, k: 0, p: 1 }], ["(y − 2)² = 4(x + 1)", { o: "right / left", h: -1, k: 2, p: 1 }], ["(x + 3)² = −6(y − 4)", { o: "up / down", h: -3, k: 4, p: -1.5 }]],
  target: () => ({ o: pickR(["up / down", "right / left"]), h: randI(-4, 4), k: randI(-4, 4), p: pickR([-2, -1.5, -1, -.5, .5, 1, 1.5, 2]) }),
  win: p => Math.max(8, Math.ceil(Math.max(Math.abs(p.h), Math.abs(p.k)) + 2 * Math.abs(p.p) + 3))
};

/* ---------- Ellipse ---------- */
const ellMaj = p => p.a >= p.b;
T.ellipse = {
  title: "Ellipses", aka: "the sum of the distances to the two foci is constant",
  forms: "(x − h)²/a² + (y − k)²/b² = 1 &nbsp; · &nbsp; c² = a² − b² &nbsp; · &nbsp; e = c/a",
  intro: "An ellipse is the set of points P with PF₁ + PF₂ = 2a (the major axis). Here a is half the <b>horizontal</b> axis and b is half the <b>vertical</b> axis, so you can make either one the major axis. Type a, b or the eccentricity e and watch the shape.",
  rules: ["The bigger denominator is under the major axis direction. Major semi-axis = the larger of a and b; c² = (larger)² − (smaller)².", "Foci lie on the major axis, c units from the center. Vertices: ends of the major axis. Co-vertices: ends of the minor axis.", "e = c ÷ (major semi-axis), between 0 and 1. e near 0: almost a circle. e near 1: long and flat.", "General form: x² and y² have the <b>same sign</b> but different coefficients.", "Directrices: lines at distance (major)²/c from the center, perpendicular to the major axis. For every point, PF ÷ PD = e."],
  params: [{ k: "h", lab: "h (center x)", min: -8, max: 8, step: .5, v: 0 }, { k: "k", lab: "k (center y)", min: -8, max: 8, step: .5, v: 0 }, { k: "a", lab: "a (half horizontal axis)", min: .5, max: 10, step: .25, v: 5 }, { k: "b", lab: "b (half vertical axis)", min: .5, max: 10, step: .25, v: 3 }, { k: "e", lab: "e (eccentricity)", min: 0, max: .99, step: .01, v: .8 }],
  set(p, k, v) { if (k === "e") { v = Math.min(.999, Math.max(0, v)); if (ellMaj(p)) p.b = p.a * Math.sqrt(1 - v * v); else p.a = p.b * Math.sqrt(1 - v * v); }
    else if (k === "a" || k === "b") p[k] = Math.max(.05, v); else p[k] = v;
    const A = Math.max(p.a, p.b), B = Math.min(p.a, p.b); p.e = Math.sqrt(1 - (B * B) / (A * A)); },
  coef: p => { const a2 = p.a * p.a, b2 = p.b * p.b; return [b2, 0, a2, -2 * p.h * b2, -2 * p.k * a2, b2 * p.h * p.h + a2 * p.k * p.k - a2 * b2]; },
  eq: p => `${frc(sqT("x", p.h), fmt(p.a * p.a))} + ${frc(sqT("y", p.k), fmt(p.b * p.b))} = 1`,
  feat(p) { const H = ellMaj(p), A = H ? p.a : p.b, B = H ? p.b : p.a, c = Math.sqrt(Math.max(0, A * A - B * B)), u = H ? [1, 0] : [0, 1], w = H ? [0, 1] : [1, 0];
    const at = (s, t) => [p.h + s * u[0] + t * w[0], p.k + s * u[1] + t * w[1]];
    return { H, A, B, c, F1: at(-c, 0), F2: at(c, 0), V1: at(-A, 0), V2: at(A, 0), W1: at(0, -B), W2: at(0, B), dd: c > 1e-9 ? A * A / c : Infinity, at }; },
  info(p) { const f = this.feat(p), circ = near(p.a, p.b, 1e-9);
    return [["Center (h, k)", pt(p.h, p.k)], ["Major axis", circ ? "none: a = b, this is a circle" : `${f.H ? "horizontal" : "vertical"}, length 2·${nice(f.A, true)} = ${nice(2 * f.A)}`], ["Minor axis", `length ${nice(2 * f.B)}`],
      ["c (center → focus)", `c² = ${fmt(f.A * f.A)} − ${fmt(f.B * f.B)} = ${fmt(f.c * f.c)}, c = ${nice(f.c)}`], ["Foci", `${pt(...f.F1, true)} and ${pt(...f.F2, true)}`], ["Vertices", `${pt(...f.V1, true)} and ${pt(...f.V2, true)}`], ["Co-vertices", `${pt(...f.W1, true)} and ${pt(...f.W2, true)}`],
      ["Eccentricity e = c/a", `${nice(f.c, true)} ÷ ${nice(f.A, true)} = ${dec(f.c / f.A, 3)}`], ["Area πab", "≈ " + dec(PI * p.a * p.b, 2)], ["Directrices", f.c > 1e-9 ? `${f.H ? "x" : "y"} = ${dec((f.H ? p.h : p.k) - f.dd, 2)} and ${f.H ? "x" : "y"} = ${dec((f.H ? p.h : p.k) + f.dd, 2)}` : "none (circle)"]]; },
  sub: p => "General form: " + genS(T.ellipse.coef(p)),
  shows: [["foci", "Foci", true], ["verts", "Vertices & co-vertices", true], ["axes", "Major & minor axes", true], ["dirx", "Directrices", false], ["box", "Box 2a × 2b", false]],
  draw(p, P, sh) { const f = this.feat(p); let s = "";
    if (sh.box) s += `<rect x="${P.X(p.h - p.a)}" y="${P.Y(p.k + p.b)}" width="${p.a * P.S / P.W}" height="${p.b * P.S / P.W}" fill="none" stroke="#bbb" stroke-dasharray="4 4"/>`;
    if (sh.axes) s += P.seg(...f.V1, ...f.V2, COL.vert, 1.6, "6 4") + P.seg(...f.W1, ...f.W2, COL.axis, 1.4, "3 4");
    if (sh.dirx && f.c > 1e-9) { const H = f.H, c0 = H ? p.h : p.k; s += P.line(H ? 1 : 0, H ? 0 : 1, c0 - f.dd, COL.dir, 1.8, "8 4") + P.line(H ? 1 : 0, H ? 0 : 1, c0 + f.dd, COL.dir, 1.8, "8 4"); }
    if (sh.verts) s += P.dot(...f.V1, COL.vert, 5, "V") + P.dot(...f.V2, COL.vert, 5, "V") + P.dot(...f.W1, COL.axis, 4) + P.dot(...f.W2, COL.axis, 4);
    if (sh.foci && f.c > 1e-9) s += P.dot(...f.F1, COL.focus, 6, "F₁") + P.dot(...f.F2, COL.focus, 6, "F₂");
    return s + P.dot(p.h, p.k, "#111", 3.5); },
  handles: p => [{ id: "c", x: p.h, y: p.k }, { id: "a", x: p.h + p.a, y: p.k }, { id: "b", x: p.h, y: p.k + p.b }],
  drag(p, id, x, y) { if (id === "c") { p.h = x; p.k = y; } else if (id === "a") this.set(p, "a", Math.abs(x - p.h)); else this.set(p, "b", Math.abs(y - p.k)); },
  trace(p, s, P) { const f = this.feat(p), t = 2 * PI * s, x = p.h + p.a * Math.cos(t), y = p.k + p.b * Math.sin(t), d1 = Math.hypot(x - f.F1[0], y - f.F1[1]), d2 = Math.hypot(x - f.F2[0], y - f.F2[1]);
    return { x, y, svg: P.seg(x, y, ...f.F1, COL.pf, 3) + P.seg(x, y, ...f.F2, COL.pd, 3),
      html: `P = (${dec(x, 2)}, ${dec(y, 2)}). <span style="color:${COL.pf}">PF₁ = ${dec(d1, 2)}</span> + <span style="color:${COL.pd}">PF₂ = ${dec(d2, 2)}</span> = <b>${dec(d1 + d2, 2)} = 2·${nice(f.A, true)}</b>, the length of the major axis, for every point. (Think of a string of length ${nice(2 * f.A, true)} pinned at the two foci.)` }; },
  steps(p) { const f = this.feat(p); return `<b>Reading the equation</b><ol><li>Under x²: a² = ${fmt(p.a * p.a)} → a = ${nice(p.a, true)} (half the horizontal axis). Under y²: b² = ${fmt(p.b * p.b)} → b = ${nice(p.b, true)}.</li><li>The larger one, ${nice(f.A, true)}, is the major semi-axis, so the major axis is <b>${f.H ? "horizontal" : "vertical"}</b>.</li><li>c² = ${fmt(f.A * f.A)} − ${fmt(f.B * f.B)} = ${fmt(f.c * f.c)} → c = ${nice(f.c)}</li><li>e = c ÷ ${nice(f.A, true)} = ${dec(f.c / f.A, 3)}</li><li>Multiply out: ${genS(this.coef(p))}</li></ol>`; },
  presets: [["x²/25 + y²/9 = 1", { h: 0, k: 0, a: 5, b: 3 }], ["x²/16 + y²/25 = 1", { h: 0, k: 0, a: 4, b: 5 }], ["(x − 2)²/9 + (y + 1)²/4 = 1", { h: 2, k: -1, a: 3, b: 2 }], ["4x² + 9y² = 36", { h: 0, k: 0, a: 3, b: 2 }], ["circle (a = b)", { h: 0, k: 0, a: 4, b: 4 }]],
  target: () => { const a = randI(2, 7); let b = randI(2, 7); if (b === a) b = a > 3 ? a - 1 : a + 2; return { h: randI(-3, 3), k: randI(-3, 3), a, b }; },
  win: p => Math.max(6, Math.ceil(Math.max(Math.abs(p.h) + p.a, Math.abs(p.k) + p.b) + 1.5))
};

/* ---------- Hyperbola ---------- */
T.hyperbola = {
  title: "Hyperbolas", aka: "the difference of the distances to the two foci is constant",
  forms: "(x − h)²/a² − (y − k)²/b² = 1 &nbsp; · &nbsp; (y − k)²/a² − (x − h)²/b² = 1 &nbsp; · &nbsp; c² = a² + b²",
  intro: "A hyperbola is the set of points P with |PF₁ − PF₂| = 2a. It has two branches that approach the asymptotes. a² is always under the <b>positive</b> term (even if it is smaller), and that term tells which way it opens.",
  rules: ["x² term positive: opens left and right. y² term positive: opens up and down.", "c² = a² + b² (plus, not minus). Foci are c units from the center, inside each branch.", "Asymptotes go through the center and the corners of the 2a × 2b box: slope ±b/a (left–right) or ±a/b (up–down).", "e = c/a is always greater than 1. Larger e: the branches open wider.", "General form: x² and y² have <b>opposite signs</b>. With an xy term only (like xy = 4) it is a rotated hyperbola."],
  params: [{ k: "o", lab: "opens", opts: ["left / right", "up / down"], v: "left / right" }, { k: "h", lab: "h (center x)", min: -8, max: 8, step: .5, v: 0 }, { k: "k", lab: "k (center y)", min: -8, max: 8, step: .5, v: 0 }, { k: "a", lab: "a (under positive term)", min: .5, max: 8, step: .25, v: 3 }, { k: "b", lab: "b", min: .5, max: 8, step: .25, v: 4 }, { k: "e", lab: "e (eccentricity)", min: 1.01, max: 4, step: .01, v: 5 / 3 }],
  set(p, k, v) { if (k === "e") { v = Math.max(1.001, v); p.b = p.a * Math.sqrt(v * v - 1); } else if (k === "a" || k === "b") p[k] = Math.max(.05, v); else p[k] = v; p.e = Math.sqrt(p.a * p.a + p.b * p.b) / p.a; },
  H: p => p.o === "left / right",
  coef(p) { const a2 = p.a * p.a, b2 = p.b * p.b; return this.H(p) ? [b2, 0, -a2, -2 * p.h * b2, 2 * p.k * a2, b2 * p.h * p.h - a2 * p.k * p.k - a2 * b2] : [-b2, 0, a2, 2 * p.h * b2, -2 * p.k * a2, a2 * p.k * p.k - b2 * p.h * p.h - a2 * b2]; },
  eq(p) { return this.H(p) ? `${frc(sqT("x", p.h), fmt(p.a * p.a))} − ${frc(sqT("y", p.k), fmt(p.b * p.b))} = 1` : `${frc(sqT("y", p.k), fmt(p.a * p.a))} − ${frc(sqT("x", p.h), fmt(p.b * p.b))} = 1`; },
  sub: p => "General form: " + genS(T.hyperbola.coef(p)),
  feat(p) { const H = this.H(p), c = Math.sqrt(p.a * p.a + p.b * p.b), u = H ? [1, 0] : [0, 1], w = H ? [0, 1] : [1, 0], at = (s, t) => [p.h + s * u[0] + t * w[0], p.k + s * u[1] + t * w[1]];
    return { H, c, at, F1: at(-c, 0), F2: at(c, 0), V1: at(-p.a, 0), V2: at(p.a, 0), W1: at(0, -p.b), W2: at(0, p.b), m: H ? p.b / p.a : p.a / p.b, dd: p.a * p.a / c }; },
  info(p) { const f = this.feat(p), m = nice(f.m, true);
    return [["Opens", f.H ? "left and right" : "up and down"], ["Center (h, k)", pt(p.h, p.k)], ["Vertices", `${pt(...f.V1, true)} and ${pt(...f.V2, true)}`], ["c (center → focus)", `c² = ${fmt(p.a * p.a)} + ${fmt(p.b * p.b)} = ${fmt(f.c * f.c)}, c = ${nice(f.c)}`], ["Foci", `${pt(...f.F1, true)} and ${pt(...f.F2, true)}`],
      ["Asymptotes", `y ${near(p.k, 0) ? "" : sgnN(-p.k)} = ±${m}${linT("x", p.h)}`], ["Transverse axis", `${f.H ? "horizontal" : "vertical"}, length 2a = ${nice(2 * p.a)}`], ["Conjugate axis", `length 2b = ${nice(2 * p.b)}`], ["Eccentricity e = c/a", `${nice(f.c, true)} ÷ ${nice(p.a, true)} = ${dec(f.c / p.a, 3)}`],
      ["Directrices", `${f.H ? "x" : "y"} = ${dec((f.H ? p.h : p.k) - f.dd, 2)} and ${f.H ? "x" : "y"} = ${dec((f.H ? p.h : p.k) + f.dd, 2)}`]]; },
  shows: [["asy", "Asymptotes", true], ["box", "Box 2a × 2b", true], ["foci", "Foci", true], ["verts", "Vertices", true], ["dirx", "Directrices", false]],
  draw(p, P, sh) { const f = this.feat(p); let s = ""; const H = f.H, aw = H ? p.a : p.b, bh = H ? p.b : p.a;
    if (sh.box) s += `<rect x="${P.X(p.h - aw)}" y="${P.Y(p.k + bh)}" width="${aw * P.S / P.W}" height="${bh * P.S / P.W}" fill="rgba(180,83,9,.05)" stroke="#d97706" stroke-dasharray="4 4"/>`;
    if (sh.asy) { const m = bh / aw; s += P.line(-m, 1, p.k - m * p.h, "#6b3fa0", 1.6, "7 5") + P.line(m, 1, p.k + m * p.h, "#6b3fa0", 1.6, "7 5"); }
    if (sh.dirx) { const c0 = H ? p.h : p.k; s += P.line(H ? 1 : 0, H ? 0 : 1, c0 - f.dd, COL.dir, 1.8, "8 4") + P.line(H ? 1 : 0, H ? 0 : 1, c0 + f.dd, COL.dir, 1.8, "8 4"); }
    if (sh.verts) s += P.dot(...f.V1, COL.vert, 5, "V") + P.dot(...f.V2, COL.vert, 5, "V") + P.dot(...f.W1, COL.axis, 3.5) + P.dot(...f.W2, COL.axis, 3.5);
    if (sh.foci) s += P.dot(...f.F1, COL.focus, 6, "F₁") + P.dot(...f.F2, COL.focus, 6, "F₂");
    return s + P.dot(p.h, p.k, "#111", 3.5); },
  handles(p) { const H = this.H(p); return [{ id: "c", x: p.h, y: p.k }, { id: "a", x: H ? p.h + p.a : p.h, y: H ? p.k : p.k + p.a }, { id: "b", x: H ? p.h : p.h + p.b, y: H ? p.k + p.b : p.k }]; },
  drag(p, id, x, y) { const H = this.H(p); if (id === "c") { p.h = x; p.k = y; } else if (id === "a") this.set(p, "a", Math.abs(H ? x - p.h : y - p.k)); else this.set(p, "b", Math.abs(H ? y - p.k : x - p.h)); },
  trace(p, s, P) { const f = this.feat(p), br = s < .5 ? 1 : -1, u = (s < .5 ? s * 2 : (s - .5) * 2), T0 = Math.acosh(Math.max(1.0001, (P.W * 1.6) / p.a + 1)), t = -T0 + 2 * T0 * u;
    const [x, y] = f.at(br * p.a * Math.cosh(t), p.b * Math.sinh(t)), d1 = Math.hypot(x - f.F1[0], y - f.F1[1]), d2 = Math.hypot(x - f.F2[0], y - f.F2[1]);
    return { x, y, svg: P.seg(x, y, ...f.F1, COL.pf, 3) + P.seg(x, y, ...f.F2, COL.pd, 3),
      html: `P = (${dec(x, 2)}, ${dec(y, 2)}). |<span style="color:${COL.pf}">PF₁ = ${dec(d1, 2)}</span> − <span style="color:${COL.pd}">PF₂ = ${dec(d2, 2)}</span>| = <b>${dec(Math.abs(d1 - d2), 2)} = 2a</b> on both branches.` }; },
  steps(p) { const f = this.feat(p); return `<b>Reading the equation</b><ol><li>The positive term is the ${f.H ? "x" : "y"}-term, so it opens ${f.H ? "left and right" : "up and down"}.</li><li>a² = ${fmt(p.a * p.a)} (under the positive term) → a = ${nice(p.a, true)}; b² = ${fmt(p.b * p.b)} → b = ${nice(p.b, true)}.</li><li>c² = a² + b² = ${fmt(f.c * f.c)} → c = ${nice(f.c)}; e = ${dec(f.c / p.a, 3)}.</li><li>Asymptote slopes: ±${f.H ? "b/a" : "a/b"} = ±${nice(f.m, true)}.</li><li>Multiply out: ${genS(this.coef(p))}</li></ol>`; },
  presets: [["x²/9 − y²/16 = 1", { o: "left / right", h: 0, k: 0, a: 3, b: 4 }], ["y²/4 − x²/9 = 1", { o: "up / down", h: 0, k: 0, a: 2, b: 3 }], ["x² − y² = 1", { o: "left / right", h: 0, k: 0, a: 1, b: 1 }], ["(x − 1)²/4 − (y + 2)²/1 = 1", { o: "left / right", h: 1, k: -2, a: 2, b: 1 }]],
  target: () => ({ o: pickR(["left / right", "up / down"]), h: randI(-3, 3), k: randI(-3, 3), a: randI(1, 4), b: randI(1, 4) }),
  win: p => Math.max(8, Math.ceil(Math.max(Math.abs(p.h), Math.abs(p.k)) + Math.sqrt(p.a * p.a + p.b * p.b) + 3))
};

/* ---------- General form ---------- */
T.general = {
  title: "General Form", aka: "Ax² + Bxy + Cy² + Dx + Ey + F = 0: which conic is it?",
  forms: "Ax² + Bxy + Cy² + Dx + Ey + F = 0 &nbsp; · &nbsp; discriminant B² − 4AC",
  intro: "Every conic can be written this way. Type the six coefficients (or move the sliders) and the lab names the conic, graphs it and finds its center, eccentricity and tilt. With B = 0 it also completes the square for you.",
  rules: ["B² − 4AC &lt; 0: ellipse (a circle if B = 0 and A = C). B² − 4AC = 0: parabola. B² − 4AC &gt; 0: hyperbola.", "Quick check when B = 0: A and C same sign → ellipse/circle; opposite signs → hyperbola; one of them 0 → parabola.", "B ≠ 0 tilts the conic. The axes are turned by θ where cot 2θ = (A − C)/B.", "D and E slide the conic (they move the center); F changes its size.", "Degenerate cases (a point, a line, two lines, or nothing) happen for special values of F."],
  params: ["A", "B", "C", "D", "E", "F"].map((k, i) => ({ k, lab: k + (["  (x²)", "  (xy)", "  (y²)", "  (x)", "  (y)", "  (number)"][i]), min: k === "F" ? -50 : -10, max: k === "F" ? 50 : 10, step: k === "F" ? 1 : .5, v: [4, 0, 9, -16, 18, -11][i] })),
  coef: p => [p.A, p.B, p.C, p.D, p.E, p.F],
  eq: p => genS([p.A, p.B, p.C, p.D, p.E, p.F], false),
  sub: p => { const c = classify(T.general.coef(p)); return `B² − 4AC = ${fmt(p.B * p.B)} − ${fmt(4 * p.A * p.C)} = <b>${fmt(c.disc)}</b> → <b>${c.type}</b>`; },
  info(p) { const c = classify(this.coef(p));
    return [["Type", `<b>${c.type}</b>`], ["B² − 4AC", `${fmt(c.disc)} ${c.disc < 0 ? "&lt; 0" : c.disc > 0 ? "&gt; 0" : "= 0"}`], c.center && !/no real/.test(c.type) ? ["Center", pt(...c.center)] : null, c.e != null ? ["Eccentricity e", dec(c.e, 3)] : null,
      ["Tilt of the axes", near(p.B, 0) ? "none (B = 0): axes are horizontal and vertical" : `θ = ½·arctan(B/(A − C)) ≈ ${dec(c.angle * 180 / PI, 1)}°`], ["Determinant", `${dec(c.det, 3)}${c.degenerate ? " = 0 → degenerate" : ""}`]]; },
  shows: [["center", "Center", true], ["axes", "Tilted axes", true]],
  draw(p, P, sh) { const c = classify(this.coef(p)); let s = "";
    if (c.center && !/no real/.test(c.type)) { const [x0, y0] = c.center, a = c.angle;
      if (sh.axes && !near(p.B, 0)) s += P.line(-Math.sin(a), Math.cos(a), -Math.sin(a) * x0 + Math.cos(a) * y0, "#999", 1.3, "6 4") + P.line(Math.cos(a), Math.sin(a), Math.cos(a) * x0 + Math.sin(a) * y0, "#999", 1.3, "6 4");
      if (sh.center) s += P.dot(x0, y0, COL.focus, 5, "center"); }
    if (/single point/.test(c.type) && c.center) s += P.dot(...c.center, COL.curve, 6);
    return s; },
  steps(p) { const [A, B, C, D, E, F] = this.coef(p);
    if (!near(B, 0)) return `<b>Why B matters</b><p>B = ${fmt(B)} ≠ 0, so the conic is turned. Rotating the axes by θ with cot 2θ = (A − C)/B = ${Math.abs(B) > 1e-9 ? dec((A - C) / B, 3) : "—"} removes the xy-term (θ ≈ ${dec(classify(this.coef(p)).angle * 180 / PI, 1)}°). The type does not change when you rotate, which is why B² − 4AC alone decides it.</p>`;
    if (!near(A, 0) && !near(C, 0)) { const h = -D / (2 * A), k = -E / (2 * C), R = -F + A * h * h + C * k * k;
      const f = `${fmt(A)}${sqT("x", h)} + ${fmt(C)}${sqT("y", k)} = ${fmt(R)}`;
      return `<b>Complete the square</b><ol><li>${genS([A, 0, C, D, E, F], false)}</li><li>${fmt(A)}(x² ${sgnN(D / A)}x) + ${fmt(C)}(y² ${sgnN(E / C)}y) = ${fmt(-F)}</li><li>Add ${fmt(A)}·${fmt(h * h)} and ${fmt(C)}·${fmt(k * k)} to both sides: ${f}</li>${near(R, 0) ? "<li>Right side 0 → degenerate.</li>" : `<li>Divide by ${fmt(R)}: ${frc(sqT("x", h), fmt(R / A))} + ${frc(sqT("y", k), fmt(R / C))} = 1</li><li>${R / A > 0 && R / C > 0 ? (near(A, C) ? "Equal positive denominators: circle" : "Both denominators positive: ellipse") : R / A > 0 || R / C > 0 ? "One denominator negative: hyperbola" : "Both negative: no real graph"}, center ${pt(h, k, true)}.</li>`}</ol>`; }
    if (near(A, 0) && !near(C, 0)) { const k = -E / (2 * C); return `<b>Complete the square in y</b><ol><li>${fmt(C)}(y² ${sgnN(E / C)}y) = ${fmt(-D)}x ${sgnN(-F)}</li><li>${fmt(C)}${sqT("y", k)} = ${fmt(-D)}x ${sgnN(-F + C * k * k)}</li><li>${near(D, 0) ? "No x-term: horizontal lines (degenerate)." : `${sqT("y", k)} = ${fmt(-D / C)}${linT("x", (-F + C * k * k) / D)} → parabola opening ${-D / C > 0 ? "right" : "left"}, vertex ${pt((-F + C * k * k) / D, k, true)}`}</li></ol>`; }
    if (near(C, 0) && !near(A, 0)) { const h = -D / (2 * A); return `<b>Complete the square in x</b><ol><li>${fmt(A)}(x² ${sgnN(D / A)}x) = ${fmt(-E)}y ${sgnN(-F)}</li><li>${fmt(A)}${sqT("x", h)} = ${fmt(-E)}y ${sgnN(-F + A * h * h)}</li><li>${near(E, 0) ? "No y-term: vertical lines (degenerate)." : `${sqT("x", h)} = ${fmt(-E / A)}${linT("y", (-F + A * h * h) / E)} → parabola opening ${-E / A > 0 ? "up" : "down"}, vertex ${pt(h, (-F + A * h * h) / E, true)}`}</li></ol>`; }
    return ""; },
  presets: [["4x² + 9y² − 16x + 18y − 11 = 0", { A: 4, B: 0, C: 9, D: -16, E: 18, F: -11 }], ["x² + y² + 4x − 6y − 12 = 0", { A: 1, B: 0, C: 1, D: 4, E: -6, F: -12 }], ["4x² − 9y² + 8x = 0", { A: 4, B: 0, C: -9, D: 8, E: 0, F: 0 }], ["y² − 8x − 2y + 9 = 0", { A: 0, B: 0, C: 1, D: -8, E: -2, F: 9 }], ["xy = 4", { A: 0, B: 1, C: 0, D: 0, E: 0, F: -4 }], ["x² + xy + y² = 3", { A: 1, B: 1, C: 1, D: 0, E: 0, F: -3 }], ["x² − y² = 0 (two lines)", { A: 1, B: 0, C: -1, D: 0, E: 0, F: 0 }]],
  target: () => { const t = pickR(["c", "e", "h", "p"]), h = randI(-3, 3), k = randI(-3, 3);
    if (t === "c") { const r = randI(2, 5); return { A: 1, B: 0, C: 1, D: -2 * h, E: -2 * k, F: h * h + k * k - r * r }; }
    if (t === "e") { const a = randI(2, 3), b = a + 1; return { A: b * b, B: 0, C: a * a, D: -2 * h * b * b, E: -2 * k * a * a, F: b * b * h * h + a * a * k * k - a * a * b * b }; }
    if (t === "h") { return { A: 4, B: 0, C: -1, D: -8 * h, E: 2 * k, F: 4 * h * h - k * k - 4 }; }
    return { A: 1, B: 0, C: 0, D: -2 * h, E: -4, F: h * h + 4 * k }; },
  win: p => { const c = classify(T.general.coef(p)); return c.center ? Math.max(8, Math.ceil(Math.max(Math.abs(c.center[0]), Math.abs(c.center[1])) + 6)) : 10; }
};

/* ---------- Eccentricity: focus–directrix and polar form (with r(θ) on a rectangular graph on top) ---------- */
const EF = ["1 + e cos θ", "1 − e cos θ", "1 + e sin θ", "1 − e sin θ"];
const eDir = f => ({ "1 + e cos θ": [1, 0], "1 − e cos θ": [-1, 0], "1 + e sin θ": [0, 1], "1 − e sin θ": [0, -1] })[f];
const eType = e => near(e, 0, 1e-9) ? "circle" : e < 1 - 1e-9 ? "ellipse" : e < 1 + 1e-9 ? "parabola" : "hyperbola";
T.ecc = {
  title: "Eccentricity", aka: "one focus, one directrix: PF = e · PD",
  forms: "r = <span class='cfr'><span>e d</span><span>1 ± e cos θ</span></span> &nbsp; or &nbsp; r = <span class='cfr'><span>e d</span><span>1 ± e sin θ</span></span> &nbsp; · &nbsp; focus at the pole",
  intro: "All four conics come from one rule: the distance to the focus is e times the distance to the directrix. Slide e from 0 to 2 (or press ▶) and watch a circle become an ellipse, then a parabola at e = 1, then a hyperbola. The <b>rectangular graph on top</b> shows r against θ for the same point, so you can see what the circle-picture means as an ordinary graph.",
  rules: ["0 &lt; e &lt; 1: ellipse. e = 1: parabola. e &gt; 1: hyperbola. (e = 0 gives a circle in the limit.)", "d = the distance from the focus (the pole) to the directrix.", "cos θ: directrix is vertical, x = ±d. sin θ: directrix is horizontal, y = ±d. + means the directrix is on the positive side.", "Where 1 ± e cos θ = 0, r is undefined: the curve runs off to infinity (parabola and hyperbola). On the rectangular graph these are vertical asymptotes.", "Negative r on the top graph = the point is plotted on the opposite ray; for a hyperbola that is the second branch."],
  params: [{ k: "f", lab: "denominator", opts: EF, v: EF[0] }, { k: "e", lab: "e (eccentricity)", min: 0, max: 2.5, step: .05, v: .6 }, { k: "d", lab: "d (focus → directrix)", min: .5, max: 8, step: .25, v: 4 }],
  coef(p) { const [u, v] = eDir(p.f), e2 = p.e * p.e, d = p.d; return [1 - e2 * u * u, -2 * e2 * u * v, 1 - e2 * v * v, 2 * e2 * d * u, 2 * e2 * d * v, -e2 * d * d]; },
  r(p, t) { const [u, v] = eDir(p.f); return p.e * p.d / (1 + p.e * (u * Math.cos(t) + v * Math.sin(t))); },
  eq: p => `r = ${frc(fmt(p.e * p.d), p.f.replace("e", fmt(p.e)))}`,
  sub: p => "Rectangular form: " + genS(T.ecc.coef(p)),
  info(p) { const e = p.e, d = p.d, ty = eType(e), [u, v] = eDir(p.f), dir = `${u ? "x" : "y"} = ${fmt((u || v) * d)}`, rows0 = [["Type (from e)", `<b>${ty}</b> (e ${e < 1 ? "&lt;" : e > 1 ? "&gt;" : "="} 1)`], ["Focus", "(0, 0), the pole"], ["Directrix", dir], ["Semi-latus rectum ed", `r at θ ⊥ axis = ${nice(e * d)}`]];
    if (e > 1e-9 && Math.abs(e - 1) > 1e-9) { const a = e * d / Math.abs(1 - e * e), c = e * a, cen = -c * Math.sign(1 - e * e); rows0.push(["a", nice(a)], ["c = e·a", nice(c)], ["Center", u ? pt(cen * u, 0) : pt(0, cen * v)], [e < 1 ? "b = a√(1 − e²)" : "b = a√(e² − 1)", nice(a * Math.sqrt(Math.abs(1 - e * e)))]); }
    if (Math.abs(e - 1) <= 1e-9) rows0.push(["Vertex", u ? pt(u * d / 2, 0) : pt(0, v * d / 2)]);
    if (e >= 1 - 1e-9) { const ph = Math.atan2(v, u), w = Math.acos(-1 / e), nn = x => ((x % (2 * PI)) + 2 * PI) % (2 * PI), A1 = nn(ph + w), A2 = nn(ph - w), L = [A1, A2].sort((a, b) => a - b).map(x => dec(x, 2)); rows0.push(["r undefined (asymptote directions)", `1 ${p.f[2]} ${fmt(e)}·${p.f.includes("cos") ? "cos" : "sin"} θ = 0 at θ ≈ ${near(A1, A2, 1e-6) ? L[0] : L.join(" and ")}`]); }
    return rows0; },
  shows: [["dir", "Directrix", true], ["focus", "Focus", true], ["rings", "Polar rings", true], ["top", "Rectangular graph r(θ) on top", true]],
  draw(p, P, sh) { const [u, v] = eDir(p.f); let s = "";
    if (sh.rings) { for (let k = 1; k <= P.W * 1.5; k++) s += `<circle cx="${P.X(0)}" cy="${P.Y(0)}" r="${k * P.S / (2 * P.W)}" fill="none" stroke="#e6eeec" stroke-width="1"/>`; }
    if (sh.dir) s += P.line(u, v, p.d * (u + v), COL.dir, 2.2, "", "directrix");
    if (sh.focus) s += P.dot(0, 0, COL.focus, 6, "F (pole)");
    return s; },
  trace(p, s, P) { const t = 2 * PI * s, r = this.r(p, t), [u, v] = eDir(p.f);
    if (!isFinite(r) || Math.abs(r) > 400) return { x: NaN, y: NaN, svg: P.seg(0, 0, 40 * Math.cos(t), 40 * Math.sin(t), "#aaa", 1.2, "4 4"), html: `θ = ${dec(t, 2)}: the denominator is 0, so r is undefined (the curve goes off to infinity in this direction).` };
    const x = r * Math.cos(t), y = r * Math.sin(t), D = u ? [u * p.d, y] : [x, v * p.d], pf = Math.abs(r), pd = Math.hypot(x - D[0], y - D[1]);
    return { x, y, svg: P.seg(0, 0, 40 * Math.cos(t), 40 * Math.sin(t), "#bbb", 1.2, "4 4") + P.seg(0, 0, x, y, COL.pf, 3) + P.seg(x, y, ...D, COL.pd, 3) + P.dot(...D, COL.pd, 4),
      html: `θ = ${dec(t, 2)}, r = ${dec(r, 2)}${r < 0 ? " (negative: plotted on the opposite ray)" : ""}. <span style="color:${COL.pf}">PF = ${dec(pf, 2)}</span>, <span style="color:${COL.pd}">PD = ${dec(pd, 2)}</span>: PF ÷ PD = <b>${pd > 1e-9 ? dec(pf / pd, 2) : "—"} = e</b>.` }; },
  top(p, s, sh) { if (!sh.top) return "";
    const W = 480, H = 170, L = 38, Rr = 10, T0 = 14, B0 = 26, Rmax = Math.max(2, Math.min(12, p.e * p.d * 3)), X = t => L + t / (2 * PI) * (W - L - Rr), Y = r => T0 + (Rmax - r) / (2 * Rmax) * (H - T0 - B0);
    let g = `<rect x="${L}" y="${T0}" width="${W - L - Rr}" height="${H - T0 - B0}" fill="#fff" stroke="#ccc"/>`;
    for (let k = 0; k <= 8; k++) { const x = X(k * PI / 4); g += `<path d="M${x} ${T0}V${H - B0}" stroke="#eee"/>`; if (k % 2 === 0) g += `<text x="${x}" y="${H - 9}" font-size="12" text-anchor="middle" fill="#444">${["0", "π/2", "π", "3π/2", "2π"][k / 2]}</text>`; }
    const st = Rmax > 6 ? 2 : 1; for (let r = -Math.floor(Rmax / st) * st; r <= Rmax; r += st) { g += `<path d="M${L} ${Y(r)}H${W - Rr}" stroke="${r === 0 ? "#111" : "#eee"}"/>`; if (r % (2 * st) === 0) g += `<text x="${L - 5}" y="${Y(r) + 4}" font-size="11" text-anchor="end" fill="#555">${fmt(r)}</text>`; }
    let d = "", pen = false; const n = 900;
    for (let i = 0; i <= n; i++) { const t = 2 * PI * i / n, r = this.r(p, t); if (!isFinite(r) || Math.abs(r) > Rmax * 1.5) { pen = false; continue; } d += (pen ? "L" : "M") + X(t).toFixed(1) + " " + Y(Math.max(-Rmax * 1.2, Math.min(Rmax * 1.2, r))).toFixed(1); pen = true; }
    const t = 2 * PI * s, r = this.r(p, t), inR = isFinite(r) && Math.abs(r) <= Rmax;
    g += `<defs><clipPath id="clTop"><rect x="${L}" y="${T0}" width="${W - L - Rr}" height="${H - T0 - B0}"/></clipPath></defs><g clip-path="url(#clTop)"><path d="${d}" fill="none" stroke="${COL.curve}" stroke-width="2.6"/>`;
    g += `<path d="M${X(t)} ${T0}V${H - B0}" stroke="${COL.dir}" stroke-width="1.3" stroke-dasharray="4 3"/>` + (inR ? `<path d="M${X(t)} ${Y(0)}V${Y(r)}" stroke="${COL.pf}" stroke-width="3"/><circle cx="${X(t)}" cy="${Y(r)}" r="5.5" fill="${COL.pf}"/>` : "") + "</g>";
    g += `<text x="${L + 4}" y="${T0 - 3}" font-size="12" fill="#333" font-style="italic">r</text><text x="${W - Rr}" y="${Y(0) - 4}" font-size="12" fill="#333" font-style="italic" text-anchor="end">θ</text>`;
    return `<div class="cl-top"><div class="cl-toplab">Rectangular graph: r on the vertical axis, θ on the horizontal axis. The <span style="color:${COL.pf}">red bar</span> is the same r as the red segment below.</div><svg viewBox="0 0 ${W} ${H}" class="cl-svg">${g}</svg></div>`; },
  presets: [["e = 0.5, d = 6 (ellipse)", { f: EF[0], e: .5, d: 6 }], ["e = 1, d = 3 (parabola)", { f: EF[1], e: 1, d: 3 }], ["e = 2, d = 2 (hyperbola)", { f: EF[0], e: 2, d: 2 }], ["r = 4/(1 + sin θ)", { f: EF[2], e: 1, d: 4 }], ["r = 6/(2 − cos θ)", { f: EF[1], e: .5, d: 6 }]],
  target: () => ({ f: pickR(EF), e: pickR([.5, .75, 1, 1.5, 2]), d: pickR([2, 3, 4]) }),
  win: p => { const e = p.e, d = p.d; if (e < .95) { const a = e * d / (1 - e * e); return Math.max(6, Math.min(16, Math.ceil(2 * a + 1))); } return Math.max(8, Math.min(16, Math.ceil(d * 2.5))); },
  sScale: 1
};

/* ================= the generic explorer ================= */
function renderTool(key, el) {
  const Tl = T[key], u = "cl" + (++UID), p = {}, show = {};
  Tl.params.forEach(q => p[q.k] = q.v); if (Tl.init) Tl.init(p); if (Tl.set) Tl.set(p, Tl.params[Tl.params.length - 1].k, p[Tl.params[Tl.params.length - 1].k]);
  (Tl.shows || []).forEach(([k, , v]) => show[k] = v);
  const st = { p, show, pins: [], s: null, line: { on: false, m: 1, b: 1 }, target: null, P: new Plot(480), auto: true, snap: true };
  st.P.W = Tl.win ? Tl.win(p) : 10;
  const grp = {}; Tl.params.forEach(q => { const g = q.grp || ""; (grp[g] = grp[g] || []).push(q); });
  const ctls = (grp[""] || []).map(q => ctlHTML(u, q, p[q.k])).join("") + Object.keys(grp).filter(g => g).map(g => `<details class="cl-grp" open><summary>${Tl.grpLab[g]}</summary>${grp[g].map(q => ctlHTML(u, q, p[q.k])).join("")}</details>`).join("");
  el.innerHTML = `<div class="clab" data-tool="${key}">
   <div class="card fam"><h2>${Tl.title} <span class="aka">${Tl.aka}</span></h2><p class="forms">${Tl.forms}</p><p>${Tl.intro}</p><ul>${Tl.rules.map(r => `<li>${r}</li>`).join("")}</ul></div>
   <div class="bar"><b>Explorer</b><span><button type="button" class="pill teal" data-a="trace">▶ Trace a point</button><button type="button" class="pill" data-a="pin">Pin to compare</button><button type="button" class="pill" data-a="clear">Clear pins</button><button type="button" class="pill" data-a="zout" title="Zoom out">−</button><button type="button" class="pill" data-a="zin" title="Zoom in">+</button><button type="button" class="pill" data-a="zfit">Fit</button></span></div>
   <div class="ex"><div><div class="cl-topbox"></div><div class="cl-g"></div>
     <div class="ctl"><span class="cl">Move the point</span><button type="button" class="play" data-play="${u}_s">▶</button><input type="range" id="${u}_s" data-s="1" min="0" max="1000" step="1" value="0"><b class="cl-sv">—</b></div>
     <p class="sub cl-move">Drag the <b>dots with white centers</b> to change the conic. Press ▶ Trace (or drag the slider) to move a point along the curve and test its definition.</p></div>
    <div><div class="eqbig cl-eq"></div><div class="cl-eqsub"></div>${ctls}
     <p class="sub">Type a number in any box, or drag a slider. ▶ moves a slider by itself (■ stops it).</p>
     <div class="ctl cl-shows">${(Tl.shows || []).map(([k, l, v]) => `<label class="chk"><input type="checkbox" data-show="${k}"${v ? " checked" : ""}> ${l}</label>`).join("")}<label class="chk"><input type="checkbox" data-snap checked> snap when dragging</label></div>
     <div class="cl-bad"></div><table class="info cl-info"></table>
     <details class="cl-linebox"><summary>Intersect with a line y = mx + b</summary><div class="ctl"><label class="chk"><input type="checkbox" data-line> show the line and the intersection points</label></div>
       ${ctlHTML(u, { k: "lm", lab: "m (slope)", min: -5, max: 5, step: .25 }, 1)}${ctlHTML(u, { k: "lb", lab: "b (y-intercept)", min: -10, max: 10, step: .5 }, 1)}<div class="cl-lineinfo"></div></details></div></div>
   <div class="ctl cl-presets"><span class="cl">Examples</span>${(Tl.presets || []).map(([l], i) => `<button type="button" class="pill sm" data-pre="${i}">${l}</button>`).join("")}</div>
   <div class="card cl-steps"></div>
   <div class="card chal"><h3 style="margin:0 0 4px">Challenge: match the graph</h3><p class="sub" style="margin:0 0 6px">A gray dashed ${Tl.title.toLowerCase().replace(/s$/, "")} appears. Change the values until your green graph lies exactly on top of it.</p><button type="button" class="pill teal" data-a="chal">New challenge</button><button type="button" class="pill" data-a="chalshow">Show the answer</button><span class="cl-chalmsg"></span></div>
  </div>`;
  const root = el.querySelector(".clab"), q = s => root.querySelector(s);
  st.root = root;
  function syncCtls(skip) { Tl.params.forEach(qq => { if (qq.opts) { root.querySelectorAll(`[data-opt="${qq.k}"]`).forEach(b => b.classList.toggle("dark", b.dataset.v === p[qq.k])); return; }
    const r = q(`#${u}_${qq.k}`), n = q(`[data-num="${qq.k}"]`); if (r && r !== skip) r.value = p[qq.k]; if (n && n !== skip && document.activeElement !== n) n.value = nv(p[qq.k]); }); }
  function setP(k, v) { if (Tl.set) Tl.set(p, k, v); else p[k] = v; }
  function draw() {
    const P = st.P, c = Tl.coef(p); let inner = "";
    if (Tl.draw && key === "ecc") inner += Tl.draw(p, P, show);
    st.pins.forEach(pc => inner += P.curve(pc, "#9a9a9a", 1.8, "5 4"));
    if (st.target) inner += P.curve(Tl.coef(st.target), "#777", 3, "9 6", .8);
    if (Tl.draw && key !== "ecc") inner += Tl.draw(p, P, show);
    inner += P.curve(c, COL.curve, 3.2);
    let lineHTML = "";
    if (st.line.on) { const lc = [0, 0, 0, -st.line.m, 1, -st.line.b]; inner += P.line(-st.line.m, 1, st.line.b, COL.line, 2.4); const r = intersect(c, lc);
      r.pts.forEach(([x, y]) => inner += P.dot(x, y, COL.hit, 6, pt(x, y, true), true));
      lineHTML = lineSteps(c, st.line.m, st.line.b, r); }
    let trH = "";
    if (st.s != null && Tl.trace) { const tr = Tl.trace(p, st.s, P); inner += tr.svg + (isFinite(tr.x) ? P.dot(tr.x, tr.y, COL.focus, 7) : ""); trH = tr.html; q(".cl-sv").textContent = (st.s * 100).toFixed(0) + "%"; }
    (Tl.handles ? Tl.handles(p) : []).forEach(h => inner += `<circle cx="${P.X(h.x).toFixed(1)}" cy="${P.Y(h.y).toFixed(1)}" r="8" fill="#fff" stroke="#111" stroke-width="2" style="cursor:grab" data-h="${h.id}"/>`);
    q(".cl-g").innerHTML = P.wrap(inner, u + "clip");
    if (Tl.top) q(".cl-topbox").innerHTML = Tl.top(p, st.s == null ? 0 : st.s, show);
    q(".cl-eq").innerHTML = Tl.eq(p); q(".cl-eqsub").innerHTML = Tl.sub ? `<p class="sub" style="margin:0 0 6px">${Tl.sub(p)}</p>` : "";
    q(".cl-info").innerHTML = rows(Tl.info(p)); const bad = Tl.bad ? Tl.bad(p) : ""; q(".cl-bad").innerHTML = bad ? `<div class="box warn">${bad}</div>` : "";
    q(".cl-move").innerHTML = trH || q(".cl-move").innerHTML; q(".cl-lineinfo").innerHTML = lineHTML;
    const sp = Tl.steps ? Tl.steps(p) : ""; q(".cl-steps").innerHTML = sp; q(".cl-steps").style.display = sp ? "" : "none";
    if (st.target) { const ok = sameC(c, Tl.coef(st.target)) || (key === "ecc" && sameC(c, Tl.coef(st.target))); const m = q(".cl-chalmsg"); if (ok && !st.won) { st.won = true; } m.innerHTML = ok ? ` <b style="color:#1f8a3a">✔ Perfect match! Press “New challenge” for another.</b>` : " Keep going…"; }
  }
  st.draw = draw;
  /* drag */
  const box = q(".cl-g"); box.style.touchAction = "none"; let drag = null;
  const toXY = e => { const svg = box.querySelector("svg"), r = svg.getBoundingClientRect(), sx = (e.clientX - r.left) * st.P.S / r.width, sy = (e.clientY - r.top) * st.P.S / r.height; return [st.P.ux(sx), st.P.uy(sy)]; };
  const sn = v => st.snap ? Math.round(v * 2) / 2 : Math.round(v * 100) / 100;
  box.addEventListener("pointerdown", e => { const h = e.target.closest("[data-h]"); if (!h) return; drag = h.dataset.h; box.setPointerCapture(e.pointerId); e.preventDefault(); });
  box.addEventListener("pointermove", e => { if (!drag) return; const [x, y] = toXY(e); Tl.drag(p, drag, sn(x), sn(y)); syncCtls(); draw(); });
  const up = () => { drag = null; }; box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  root.addEventListener("input", e => { const t = e.target;
    if (t.dataset.s) { stopTrace(); st.s = +t.value / 1000; draw(); return; }
    if (t.dataset.par || t.dataset.num) { const k = t.dataset.par || t.dataset.num, v = parseFloat(t.value); if (!isFinite(v)) return;
      if (k === "lm" || k === "lb") { st.line[k === "lm" ? "m" : "b"] = v; const o = t.dataset.par ? q(`[data-num="${k}"]`) : q(`#${u}_${k}`); if (o) o.value = t.dataset.par ? nv(v) : v; draw(); return; }
      setP(k, v); syncCtls(t); draw(); } });
  root.addEventListener("change", e => { const t = e.target; if (t.dataset.show) { show[t.dataset.show] = t.checked; draw(); } if (t.hasAttribute("data-snap")) st.snap = t.checked; if (t.hasAttribute("data-line")) { st.line.on = t.checked; draw(); } });
  function stopTrace() { if (st.anim) { cancelAnimationFrame(st.anim); anims.delete(st.anim); st.anim = null; const b = q('[data-a="trace"]'); if (b) b.textContent = "▶ Trace a point"; } }
  root.addEventListener("click", e => { const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.play) { togglePlay(t, root); return; }
    if (t.dataset.opt) { setP(t.dataset.opt, t.dataset.v); if (Tl.win && st.auto) st.P.W = Tl.win(p); syncCtls(); draw(); return; }
    if (t.dataset.pre) { const pr = Tl.presets[+t.dataset.pre][1]; Object.keys(pr).forEach(k => p[k] = pr[k]); if (Tl.init) Tl.init(p); const last = Tl.params.find(qq => !qq.opts && qq.k in pr); if (Tl.set && last) Tl.set(p, last.k, pr[last.k]); if (key === "circle") Tl.set(p, "r", pr.r); if (Tl.win) st.P.W = Tl.win(p); st.P.cx = st.P.cy = 0; syncCtls(); draw(); return; }
    const a = t.dataset.a;
    if (a === "trace") { if (st.anim) { stopTrace(); return; } t.textContent = "■ Stop"; const t0 = performance.now(), s0 = st.s == null || st.s >= 1 ? 0 : st.s;
      const step = ts => { if (!root.isConnected) return; st.s = Math.min(1, s0 + (ts - t0) / 7000); q(`#${u}_s`).value = Math.round(st.s * 1000); draw(); if (st.s < 1) { st.anim = requestAnimationFrame(step); anims.add(st.anim); } else stopTrace(); };
      st.anim = requestAnimationFrame(step); anims.add(st.anim); }
    if (a === "pin") { st.pins.push(Tl.coef(p)); draw(); }
    if (a === "clear") { st.pins = []; draw(); }
    if (a === "zin") { st.P.W = Math.max(2, st.P.W / 1.4); st.auto = false; draw(); }
    if (a === "zout") { st.P.W = Math.min(80, st.P.W * 1.4); st.auto = false; draw(); }
    if (a === "zfit") { st.P.W = Tl.win ? Tl.win(p) : 10; st.P.cx = st.P.cy = 0; st.auto = true; draw(); }
    if (a === "chal") { st.target = Tl.target(); st.won = false; if (Tl.init) Tl.init(st.target); const tw = Tl.win ? Tl.win(Object.assign({}, p, st.target)) : 10; st.P.W = Math.max(st.P.W, tw, Tl.win ? Tl.win(p) : 0); draw(); }
    if (a === "chalshow" && st.target) { Object.keys(st.target).forEach(k => p[k] = st.target[k]); if (Tl.init) Tl.init(p); const kk = Tl.params.filter(qq => !qq.opts && qq.k in st.target).pop(); if (Tl.set && kk) Tl.set(p, kk.k, st.target[kk.k]); if (key === "circle") Tl.set(p, "r", st.target.r); syncCtls(); draw(); }
  });
  syncCtls(); draw();
}

/* line ∩ conic: substitution steps */
function lineSteps(c, m, b, r) {
  const [A, B, C, D, E, F] = c, al = A + B * m + C * m * m, be = B * b + 2 * C * m * b + D + E * m, ga = C * b * b + E * b + F, Dl = be * be - 4 * al * ga;
  const ys = `y = ${polyS([b, m], "x")}`;
  let s = `<p><b>Substitute</b> ${ys} into ${genS(c, false)}:</p><p>${near(al, 0) ? polyS([ga, be], "x") : polyS([ga, be, al], "x")} = 0</p>`;
  if (!near(al, 0)) s += `<p>Discriminant b² − 4ac = (${dec(be, 3)})² − 4(${dec(al, 3)})(${dec(ga, 3)}) = <b>${dec(Dl, 3)}</b> → ${Dl > 1e-9 ? "<b>2 intersection points</b>" : Dl < -1e-9 ? "<b>no intersection</b> (the line misses)" : "<b>1 point</b>: the line is <b>tangent</b>"}.</p>`;
  else s += `<p>The x²-terms cancel, so the equation is linear: ${near(be, 0) ? (near(ga, 0) ? "every x works" : "no solution") : "one point"}.</p>`;
  s += r.inf ? "<p>Infinitely many common points.</p>" : `<p>${r.pts.length ? "Points: " + r.pts.map(q => pt(q[0], q[1])).join(", ") : "No common points."}</p>`;
  return s;
}

/* ================= SYSTEMS OF NONLINEAR EQUATIONS ================= */
const ST = {
  line: { lab: "Line", params: [{ k: "f", lab: "form", opts: ["y = mx + b", "ax + by = c"], v: "y = mx + b" }, { k: "m", lab: "m", min: -6, max: 6, step: .25, v: 1, form: "y = mx + b" }, { k: "b", lab: "b", min: -10, max: 10, step: .5, v: 1, form: "y = mx + b" }, { k: "A", lab: "a", min: -10, max: 10, step: 1, v: 1, form: "ax + by = c" }, { k: "B", lab: "b", min: -10, max: 10, step: 1, v: 1, form: "ax + by = c" }, { k: "C", lab: "c", min: -20, max: 20, step: 1, v: 5, form: "ax + by = c" }],
    coef: p => p.f === "y = mx + b" ? [0, 0, 0, -p.m, 1, -p.b] : [0, 0, 0, p.A, p.B, -p.C], eq: p => p.f === "y = mx + b" ? `y = ${polyS([p.b, p.m], "x")}` : `${termS([[p.A, "x"], [p.B, "y"]])} = ${fmt(p.C)}` },
  circle: { lab: "Circle", params: [{ k: "h", lab: "h", min: -8, max: 8, step: .5, v: 0 }, { k: "k", lab: "k", min: -8, max: 8, step: .5, v: 0 }, { k: "r", lab: "r", min: 0, max: 10, step: .25, v: 5 }], coef: p => T.circle.coef({ h: p.h, k: p.k, r2: p.r * p.r }), eq: p => `${sqT("x", p.h)} + ${sqT("y", p.k)} = ${fmt(p.r * p.r)}` },
  parabola: { lab: "Parabola", params: [{ k: "f", lab: "form", opts: ["y = a(x − h)² + k", "x = a(y − k)² + h"], v: "y = a(x − h)² + k" }, { k: "a", lab: "a", min: -3, max: 3, step: .25, v: 1 }, { k: "h", lab: "h", min: -8, max: 8, step: .5, v: 0 }, { k: "k", lab: "k", min: -8, max: 8, step: .5, v: 0 }],
    coef: p => p.f[0] === "y" ? [p.a, 0, 0, -2 * p.a * p.h, -1, p.a * p.h * p.h + p.k] : [0, 0, p.a, -1, -2 * p.a * p.k, p.a * p.k * p.k + p.h], eq: p => p.f[0] === "y" ? `y = ${near(p.a, 1) ? "" : near(p.a, -1) ? M : fmt(p.a)}${sqT("x", p.h)}${near(p.k, 0) ? "" : sgnN(p.k)}` : `x = ${near(p.a, 1) ? "" : near(p.a, -1) ? M : fmt(p.a)}${sqT("y", p.k)}${near(p.h, 0) ? "" : sgnN(p.h)}` },
  ellipse: { lab: "Ellipse", params: [{ k: "h", lab: "h", min: -8, max: 8, step: .5, v: 0 }, { k: "k", lab: "k", min: -8, max: 8, step: .5, v: 0 }, { k: "a", lab: "a (horizontal)", min: .5, max: 10, step: .25, v: 4 }, { k: "b", lab: "b (vertical)", min: .5, max: 10, step: .25, v: 2 }], coef: p => T.ellipse.coef(p), eq: p => T.ellipse.eq(p) },
  hyperbola: { lab: "Hyperbola", params: [{ k: "o", lab: "opens", opts: ["left / right", "up / down"], v: "left / right" }, { k: "h", lab: "h", min: -8, max: 8, step: .5, v: 0 }, { k: "k", lab: "k", min: -8, max: 8, step: .5, v: 0 }, { k: "a", lab: "a", min: .5, max: 8, step: .25, v: 2 }, { k: "b", lab: "b", min: .5, max: 8, step: .25, v: 2 }], coef: p => T.hyperbola.coef(p), eq: p => T.hyperbola.eq(p) },
  general: { lab: "General", params: ["A", "B", "C", "D", "E", "F"].map((k, i) => ({ k, lab: k, min: k === "F" ? -50 : -10, max: k === "F" ? 50 : 10, step: k === "F" ? 1 : .5, v: [1, 0, 1, 0, 0, -25][i] })), coef: p => [p.A, p.B, p.C, p.D, p.E, p.F], eq: p => genS([p.A, p.B, p.C, p.D, p.E, p.F], false) }
};
const STK = Object.keys(ST);
const defP = t => { const p = {}; ST[t].params.forEach(q => p[q.k] = q.v); return p; };
const SPRE = [
  ["x² + y² = 25 and y = x + 1", ["circle", { h: 0, k: 0, r: 5 }], ["line", { f: "y = mx + b", m: 1, b: 1 }]],
  ["y = x² and y = 2x + 3", ["parabola", { f: "y = a(x − h)² + k", a: 1, h: 0, k: 0 }], ["line", { f: "y = mx + b", m: 2, b: 3 }]],
  ["x² + y² = 25 and x² − y² = 7", ["circle", { h: 0, k: 0, r: 5 }], ["hyperbola", { o: "left / right", h: 0, k: 0, a: Math.sqrt(7), b: Math.sqrt(7) }]],
  ["circle & ellipse: 4 points", ["circle", { h: 0, k: 0, r: 3 }], ["ellipse", { h: 0, k: 0, a: 4, b: 2 }]],
  ["tangent line: x² + y² = 25, y = 5", ["circle", { h: 0, k: 0, r: 5 }], ["line", { f: "y = mx + b", m: 0, b: 5 }]],
  ["no solution: y = x² + 2, y = x", ["parabola", { f: "y = a(x − h)² + k", a: 1, h: 0, k: 2 }], ["line", { f: "y = mx + b", m: 1, b: 0 }]],
  ["two parabolas: y = x² − 4, y = −x² + 4", ["parabola", { f: "y = a(x − h)² + k", a: 1, h: 0, k: -4 }], ["parabola", { f: "y = a(x − h)² + k", a: -1, h: 0, k: 4 }]],
  ["xy = 4 and x + y = 5", ["general", { A: 0, B: 1, C: 0, D: 0, E: 0, F: -4 }], ["line", { f: "ax + by = c", A: 1, B: 1, C: 5 }]]
];
function sysSteps(c1, c2, r) {
  const lin = c => near(c[1], 0) && near(c[2], 0) && !near(c[4], 0); /* y = … works */
  const linX = c => near(c[1], 0) && near(c[0], 0) && !near(c[3], 0);
  const pure = c => near(c[1], 0) && near(c[3], 0) && near(c[4], 0) && (!near(c[0], 0) || !near(c[2], 0));
  let s = "";
  const subY = (a, b, nA, nB) => { const q = [-a[5] / a[4], -a[3] / a[4], -a[0] / a[4]]; /* y = q0 + q1 x + q2 x² */
    let P = padd(padd(psc([0, 0, 1], b[0]), psc(pmul([0, 1], q), b[1])), padd(psc(pmul(q, q), b[2]), padd(psc([0, 1], b[3]), padd(psc(q, b[4]), [b[5]]))));
    while (P.length > 1 && Math.abs(P[P.length - 1]) < 1e-9) P.pop();
    return `<b>Substitution.</b> Solve ${nA} for y: y = ${polyS(q, "x")}. Put it into ${nB}:<br>${polyS(P, "x")} = 0${P.length === 3 ? ` (quadratic: discriminant = ${dec(P[1] * P[1] - 4 * P[2] * P[0], 3)})` : P.length > 3 ? " (degree " + (P.length - 1) + ": the graph shows how many real roots)" : ""}. Each real x gives a point; find y from y = ${polyS(q, "x")}.`; };
  if (lin(c1)) s = subY(c1, c2, "equation 1", "equation 2"); else if (lin(c2)) s = subY(c2, c1, "equation 2", "equation 1");
  else if (linX(c1) || linX(c2)) s = "<b>Substitution.</b> One equation can be solved for x; substitute it into the other and solve for y.";
  else if (pure(c1) && pure(c2)) { const det = c1[0] * c2[2] - c2[0] * c1[2];
    s = `<b>Elimination.</b> Both equations only have x² and y², so treat X = x² and Y = y² as the unknowns:<br>${fmt(c1[0])}X + ${fmt(c1[2])}Y = ${fmt(-c1[5])} and ${fmt(c2[0])}X + ${fmt(c2[2])}Y = ${fmt(-c2[5])}.<br>` + (near(det, 0) ? "The two equations are proportional in X and Y." : (() => { const X = (-c1[5] * c2[2] + c2[5] * c1[2]) / det, Y = (-c2[5] * c1[0] + c1[5] * c2[0]) / det; return `Solve: x² = ${nice(X)}, y² = ${nice(Y)}. ${X < 0 || Y < 0 ? "A square cannot be negative, so there is no real solution." : `So x = ±${nice(Math.sqrt(X), true)} and y = ±${nice(Math.sqrt(Y), true)}: ${X > 0 && Y > 0 ? "4" : X === 0 && Y === 0 ? "1" : "2"} point(s).`}`; })()); }
  else s = "<b>Strategy.</b> Use substitution (solve one equation for a variable) or elimination (add a multiple of one equation to the other to cancel a squared term). The graph shows every real solution.";
  return s + `<p><b>Answer:</b> ${r.inf ? "infinitely many solutions (the curves are the same or share a piece)" : r.pts.length ? `${r.pts.length} solution${r.pts.length > 1 ? "s" : ""}: ` + r.pts.map(q => pt(q[0], q[1])).join(", ") : "no real solution (the graphs do not meet)"}.</p>`;
}
function renderSystem(el) {
  const u = "cl" + (++UID), st = { t: ["circle", "line"], p: [defP("circle"), defP("line")], P: new Plot(480) };
  st.P.W = 8;
  const panel = i => { const t = st.t[i], p = st.p[i]; return `<div class="cl-eqcard" style="border-left-color:${i ? "#d97706" : "#1f4fd1"}"><div class="ctl"><b style="color:${i ? "#b45309" : "#1f4fd1"};min-width:110px">Equation ${i + 1}</b>${STK.map(k => `<button type="button" class="pill sm${k === t ? " dark" : ""}" data-ty="${i}" data-v="${k}">${ST[k].lab}</button>`).join("")}</div>
    <div class="eqbig" style="font-size:22px;color:${i ? "#b45309" : "#1f4fd1"}" data-eqv="${i}"></div>${ST[t].params.map(q => `<div data-fm="${q.form || ""}" data-i="${i}">${ctlHTML(u + "_" + i, q, p[q.k]).replace(/data-par="/g, `data-i="${i}" data-par="`).replace(/data-num="/g, `data-i="${i}" data-num="`).replace(/data-opt="/g, `data-i="${i}" data-opt="`)}</div>`).join("")}</div>`; };
  el.innerHTML = `<div class="clab" data-tool="system">
   <div class="card fam"><h2>Systems of Nonlinear Equations <span class="aka">where do two curves meet?</span></h2><p class="forms">line · circle · parabola · ellipse · hyperbola · any Ax² + Bxy + Cy² + Dx + Ey + F = 0</p>
   <p>Pick a type for each equation and type its numbers (or move the sliders). The lab graphs both, marks <b>every intersection point</b>, tells you how many there are and shows the substitution or elimination that finds them.</p>
   <ul><li>A line and a conic meet in 0, 1 (tangent) or 2 points. Two conics meet in 0, 1, 2, 3 or 4 points.</li><li>Substitution: solve the simpler equation for y (or x) and put it into the other one.</li><li>Elimination: if both equations only have x² and y², add or subtract them to cancel one squared term.</li><li>Always check each point in <b>both</b> equations. Points that are not whole numbers are shown exactly when possible, and as decimals.</li></ul></div>
   <div class="ctl cl-presets"><span class="cl">Examples</span>${SPRE.map(([l], i) => `<button type="button" class="pill sm" data-spre="${i}">${l}</button>`).join("")}</div>
   <div class="bar"><b>Explorer</b><span><button type="button" class="pill" data-a="zout">−</button><button type="button" class="pill" data-a="zin">+</button><button type="button" class="pill" data-a="zfit">Reset view</button></span></div>
   <div class="ex"><div><div class="cl-g"></div><div class="cl-count"></div></div><div><div class="cl-panels"></div></div></div>
   <div class="card cl-steps"></div>
   <div class="card chal"><h3 style="margin:0 0 4px">Practice: solve the system</h3><div class="cl-pq"></div><div class="ctl"><input type="text" class="cl-pin" placeholder="e.g. (3, 4), (−4, −3)   or   none" style="flex:1;min-width:220px;font:inherit;padding:5px 9px;border:1.5px solid #111;border-radius:8px"><button type="button" class="pill teal" data-a="pcheck">Check</button><button type="button" class="pill" data-a="pnew">New problem</button><button type="button" class="pill" data-a="pload">Graph it</button><button type="button" class="pill" data-a="psol">Show solution</button></div><div class="cl-pfb"></div></div>
  </div>`;
  const root = el.querySelector(".clab"), q = s => root.querySelector(s);
  function panels() { q(".cl-panels").innerHTML = panel(0) + panel(1); vis(); }
  function vis() { root.querySelectorAll("[data-fm]").forEach(d => { const i = +d.dataset.i, f = d.dataset.fm; d.style.display = !f || st.p[i].f === f ? "" : "none"; }); }
  function draw() {
    const P = st.P, c1 = ST[st.t[0]].coef(st.p[0]), c2 = ST[st.t[1]].coef(st.p[1]), r = intersect(c1, c2);
    let inner = P.curve(c1, "#1f4fd1", 3) + P.curve(c2, "#d97706", 3, r.same ? "8 6" : "");
    r.pts.forEach(([x, y], i) => inner += P.dot(x, y, COL.hit, 6.5, pt(x, y, true), true));
    q(".cl-g").innerHTML = P.wrap(inner, u + "clip");
    [0, 1].forEach(i => { const e = q(`[data-eqv="${i}"]`); if (e) e.innerHTML = ST[st.t[i]].eq(st.p[i]); });
    const n = r.inf ? "∞" : r.pts.length;
    q(".cl-count").innerHTML = `<div class="cl-big">${r.inf ? "Infinitely many solutions" : n === 0 ? "No real solution" : n + " solution" + (n > 1 ? "s" : "")}</div>${r.pts.length ? `<table class="info">${r.pts.map(([x, y], i) => `<tr><th>Point ${i + 1}</th><td>${pt(x, y)}</td></tr>`).join("")}</table>` : ""}`;
    q(".cl-steps").innerHTML = `<p style="margin:0 0 4px"><span style="color:#1f4fd1">①</span> ${ST[st.t[0]].eq(st.p[0])} &nbsp; <span style="color:#b45309">②</span> ${ST[st.t[1]].eq(st.p[1])}</p><p class="sub">General forms: ① ${genS(c1, false)} &nbsp; ② ${genS(c2, false)}</p>` + sysSteps(c1, c2, r);
  }
  root.addEventListener("input", e => { const t = e.target; if (!(t.dataset.par || t.dataset.num) || t.dataset.i === undefined) return; const i = +t.dataset.i, k = t.dataset.par || t.dataset.num, v = parseFloat(t.value); if (!isFinite(v)) return; st.p[i][k] = v;
    const o = t.dataset.par ? q(`[data-i="${i}"][data-num="${k}"]`) : q(`#${u}_${i}_${k}`); if (o) o.value = t.dataset.par ? nv(v) : v; draw(); });
  function setSys(a, b) { st.t = [a[0], b[0]]; st.p = [Object.assign(defP(a[0]), a[1]), Object.assign(defP(b[0]), b[1])]; panels(); draw(); }
  root.addEventListener("click", e => { const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.play) { togglePlay(t, root); return; }
    if (t.dataset.ty !== undefined) { const i = +t.dataset.ty; st.t[i] = t.dataset.v; st.p[i] = defP(t.dataset.v); panels(); draw(); return; }
    if (t.dataset.opt) { const i = +t.dataset.i; st.p[i][t.dataset.opt] = t.dataset.v; root.querySelectorAll(`[data-i="${i}"][data-opt="${t.dataset.opt}"]`).forEach(b => b.classList.toggle("dark", b === t)); vis(); draw(); return; }
    if (t.dataset.spre) { const s = SPRE[+t.dataset.spre]; setSys(s[1], s[2]); return; }
    const a = t.dataset.a;
    if (a === "zin") { st.P.W = Math.max(2, st.P.W / 1.4); draw(); } if (a === "zout") { st.P.W = Math.min(80, st.P.W * 1.4); draw(); } if (a === "zfit") { st.P.W = 8; draw(); }
    if (a === "pnew") newProb(); if (a === "pcheck") checkProb(); if (a === "pload" && st.pr) setSys(st.pr.a, st.pr.b);
    if (a === "psol" && st.pr) { const c1 = ST[st.pr.a[0]].coef(Object.assign(defP(st.pr.a[0]), st.pr.a[1])), c2 = ST[st.pr.b[0]].coef(Object.assign(defP(st.pr.b[0]), st.pr.b[1])); q(".cl-pfb").innerHTML = `<div class="box">${sysSteps(c1, c2, intersect(c1, c2))}</div>`; }
  });
  function newProb() {
    const ty = randI(0, 3); let a, b;
    if (ty === 0) { const pts5 = [[3, 4], [4, 3], [-3, 4], [-4, 3], [3, -4], [4, -3], [-3, -4], [-4, -3], [5, 0], [0, 5], [-5, 0], [0, -5]]; let p1, p2; do { p1 = pickR(pts5); p2 = pickR(pts5); } while (p1 === p2 || p1[0] === p2[0]);
      const m = (p2[1] - p1[1]) / (p2[0] - p1[0]), bb = p1[1] - m * p1[0]; a = ["circle", { h: 0, k: 0, r: 5 }]; b = ["line", { f: "y = mx + b", m, b: bb }]; }
    else if (ty === 1) { const A = pickR([1, -1, 2]), h = randI(-2, 2), k = randI(-3, 3), x1 = randI(-3, 1), x2 = x1 + randI(1, 4), f = x => A * (x - h) ** 2 + k, m = (f(x2) - f(x1)) / (x2 - x1); a = ["parabola", { f: "y = a(x − h)² + k", a: A, h, k }]; b = ["line", { f: "y = mx + b", m, b: f(x1) - m * x1 }]; }
    else if (ty === 2) { const x0 = randI(1, 4), y0 = randI(1, 4); a = ["circle", { h: 0, k: 0, r: Math.sqrt(x0 * x0 + y0 * y0) }]; const d = x0 * x0 - y0 * y0; b = d > 0 ? ["hyperbola", { o: "left / right", h: 0, k: 0, a: Math.sqrt(d), b: Math.sqrt(d) }] : d < 0 ? ["hyperbola", { o: "up / down", h: 0, k: 0, a: Math.sqrt(-d), b: Math.sqrt(-d) }] : ["general", { A: 1, B: 0, C: 0, D: 0, E: 0, F: -x0 * x0 }]; }
    else { const A = randI(1, 2), k1 = randI(-4, -1), k2 = randI(1, 5); a = ["parabola", { f: "y = a(x − h)² + k", a: A, h: 0, k: k1 }]; b = ["parabola", { f: "y = a(x − h)² + k", a: -A, h: 0, k: k1 + 2 * A * k2 * k2 }]; }
    st.pr = { a, b }; const e1 = ST[a[0]].eq(Object.assign(defP(a[0]), a[1])), e2 = ST[b[0]].eq(Object.assign(defP(b[0]), b[1]));
    q(".cl-pq").innerHTML = `<p style="font-size:20px;margin:4px 0">Solve: &nbsp; <b>${e1}</b> &nbsp; and &nbsp; <b>${e2}</b></p><p class="sub">Type every solution as (x, y), separated by commas. Type <i>none</i> if there is none.</p>`; q(".cl-pfb").innerHTML = ""; q(".cl-pin").value = "";
  }
  function checkProb() { if (!st.pr) return; const c1 = ST[st.pr.a[0]].coef(Object.assign(defP(st.pr.a[0]), st.pr.a[1])), c2 = ST[st.pr.b[0]].coef(Object.assign(defP(st.pr.b[0]), st.pr.b[1])), r = intersect(c1, c2), txt = q(".cl-pin").value.replace(/−/g, "-");
    const got = []; const re = /\(\s*(-?[\d.]+(?:\/\d+)?)\s*,\s*(-?[\d.]+(?:\/\d+)?)\s*\)/g; let m; const pv = s => s.includes("/") ? s.split("/")[0] / s.split("/")[1] : +s; while ((m = re.exec(txt))) got.push([pv(m[1]), pv(m[2])]);
    const none = /none|no/i.test(txt) && !got.length; let ok;
    if (!r.pts.length) ok = none; else ok = got.length === r.pts.length && r.pts.every(p => got.some(g => Math.hypot(g[0] - p[0], g[1] - p[1]) < .011));
    q(".cl-pfb").innerHTML = ok ? `<div class="box"><b style="color:#1f8a3a">✔ Correct!</b> ${r.pts.length ? r.pts.map(p => pt(...p)).join(", ") : "No real solution."}</div>` : `<div class="box warn"><b>Not yet.</b> ${got.length && r.pts.length && got.length !== r.pts.length ? `There ${r.pts.length === 1 ? "is 1 solution" : "are " + r.pts.length + " solutions"}, you typed ${got.length}.` : "Check each point in both equations."} Press “Graph it” to see the curves.</div>`; }
  panels(); draw(); newProb();
}

/* ================= SLICING THE DOUBLE CONE (3D) ================= */
function renderCone(el) {
  const u = "cl" + (++UID), st = { al: 30, be: 20, s: 1, yaw: -.6, pit: .32 };
  el.innerHTML = `<div class="clab" data-tool="cone">
   <div class="card fam"><h2>Slicing a Double Cone <span class="aka">why they are called conic sections</span></h2><p class="forms">tilt of the plane β vs. the slope of the cone 90° − α</p>
   <p>Every conic is the curve where a flat plane cuts a double cone. Tilt the plane and watch the cut change. <b>Drag the 3D picture</b> to turn it. On the right you see the cut flat, as it would look on graph paper.</p>
   <ul><li>Plane flat (β = 0): <b>circle</b>. Tilted less than the side of the cone: <b>ellipse</b>.</li><li>Tilted exactly like the side (β = 90° − α): <b>parabola</b>. Steeper than the side: <b>hyperbola</b>, which cuts both cones, so it has two branches.</li><li>Through the tip (shift = 0): a point, a line or two crossing lines (degenerate conics).</li></ul></div>
   <div class="ex2c"><div><canvas width="560" height="520" class="cl-cv" style="width:100%;max-width:560px;border:1.5px solid #ddd;border-radius:14px;touch-action:none;cursor:grab"></canvas></div>
    <div><div class="eqbig cl-ctype"></div>
    ${ctlHTML(u, { k: "be", lab: "β: tilt of the plane (°)", min: 0, max: 90, step: 1 }, st.be)}${ctlHTML(u, { k: "s", lab: "shift of the plane", min: -2, max: 2, step: .05 }, st.s)}${ctlHTML(u, { k: "al", lab: "α: half-angle of the cone (°)", min: 10, max: 60, step: 1 }, st.al)}
    <p class="sub">▶ next to “tilt” sweeps through circle → ellipse → parabola → hyperbola.</p><table class="info cl-cinfo"></table><h4 style="margin:10px 0 2px">The cut, seen flat</h4><div class="cl-flat"></div></div></div></div>`;
  const root = el.querySelector(".clab"), q = s => root.querySelector(s), cv = q(".cl-cv"), g = cv.getContext("2d");
  const rad = d => d * PI / 180, H = 3, L = 3.4;
  function proj(x, y, z) { const c = Math.cos(st.yaw), s = Math.sin(st.yaw), x1 = x * c - y * s, y1 = x * s + y * c, cp = Math.cos(st.pit), sp = Math.sin(st.pit); return [280 + 68 * x1, 262 - 68 * (z * cp + y1 * sp), y1 * cp - z * sp]; }
  function cut() { const a = rad(st.al), b = rad(st.be), ta = Math.tan(a), segs = []; let cur = [];
    if (Math.abs(st.s) < 1e-6) { /* through the apex */
      const sb = Math.sin(b) * ta; if (sb < 1e-9) return { segs: [[[0, 0, 0]]] };
      const c0 = Math.cos(b) / sb; if (c0 > 1 + 1e-9) return { segs: [[[0, 0, 0]]] };
      const ph = Math.acos(Math.min(1, c0)); return { segs: [ph, -ph].map(f => [[-H * ta * Math.cos(f), -H * ta * Math.sin(f), -H], [H * ta * Math.cos(f), H * ta * Math.sin(f), H]]) }; }
    for (let i = 0; i <= 720; i++) { const f = 2 * PI * i / 720, dd = Math.cos(b) - Math.sin(b) * ta * Math.cos(f), t = st.s / dd;
      if (!isFinite(t) || Math.abs(t) > H || Math.abs(dd) < 1e-6) { if (cur.length > 1) segs.push(cur); cur = []; continue; }
      const p = [t * ta * Math.cos(f), t * ta * Math.sin(f), t]; if (cur.length && Math.hypot(p[0] - cur[cur.length - 1][0], p[1] - cur[cur.length - 1][1], p[2] - cur[cur.length - 1][2]) > .8) { if (cur.length > 1) segs.push(cur); cur = []; } cur.push(p); }
    if (cur.length > 1) segs.push(cur); return { segs }; }
  function type() { const deg = Math.abs(st.s) < 1e-6;
    const ty = near(st.be, 0) ? "circle" : Math.abs(st.be - (90 - st.al)) < .5 ? "parabola" : st.be < 90 - st.al ? "ellipse" : "hyperbola";
    return deg ? ({ circle: "a point", ellipse: "a point", parabola: "a line", hyperbola: "two crossing lines" })[ty] + " (degenerate)" : ty; }
  function draw() {
    g.clearRect(0, 0, 560, 520); const a = rad(st.al), ta = Math.tan(a), b = rad(st.be), n = [-Math.sin(b), 0, Math.cos(b)], O = n.map(v => v * st.s), e1 = [Math.cos(b), 0, Math.sin(b)], e2 = [0, 1, 0];
    const line = (pts, col, w, dash) => { g.beginPath(); pts.forEach((p, i) => { const [x, y] = proj(...p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
    for (let i = 0; i < 24; i++) { const f = 2 * PI * i / 24; line([[-H * ta * Math.cos(f), -H * ta * Math.sin(f), -H], [H * ta * Math.cos(f), H * ta * Math.sin(f), H]], "rgba(0,0,0,.16)", 1); }
    [-H, -H / 2, H / 2, H].forEach(z => { const pts = []; for (let i = 0; i <= 72; i++) { const f = 2 * PI * i / 72; pts.push([Math.abs(z) * ta * Math.cos(f), Math.abs(z) * ta * Math.sin(f), z]); } line(pts, Math.abs(z) === H ? "rgba(0,0,0,.45)" : "rgba(0,0,0,.18)", Math.abs(z) === H ? 1.5 : 1); });
    line([[0, 0, -H - .4], [0, 0, H + .4]], "rgba(0,0,0,.35)", 1, [4, 4]);
    const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s1, s2]) => [0, 1, 2].map(j => O[j] + L * s1 * e1[j] + L * s2 * e2[j]));
    g.beginPath(); C.forEach((p, i) => { const [x, y] = proj(...p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = "rgba(31,79,209,.13)"; g.fill(); g.strokeStyle = "rgba(31,79,209,.6)"; g.lineWidth = 1.5; g.stroke();
    const cu = cut(); cu.segs.forEach(sg => { if (sg.length === 1) { const [x, y] = proj(...sg[0]); g.beginPath(); g.arc(x, y, 6, 0, 2 * PI); g.fillStyle = "#c23a52"; g.fill(); } else line(sg, "#c23a52", 4); });
    q(".cl-ctype").textContent = type()[0].toUpperCase() + type().slice(1);
    q(".cl-cinfo").innerHTML = rows([["Cone half-angle α", st.al + "°"], ["Slope of the cone's side", (90 - st.al) + "° from horizontal"], ["Tilt of the plane β", st.be + "°"], ["Compare", near(st.be, 0) ? "β = 0 → circle" : Math.abs(st.be - (90 - st.al)) < .5 ? `β = ${90 - st.al}° (same as the side) → parabola` : st.be < 90 - st.al ? `β &lt; ${90 - st.al}° → ellipse` : `β &gt; ${90 - st.al}° → hyperbola (cuts both cones)`], ["Eccentricity e = sin β ÷ cos α", dec(Math.sin(b) / Math.cos(a), 3)]]);
    /* flat view: in-plane coordinates */
    const P = new Plot(300); const flat = cu.segs.map(sg => sg.map(p => { const d = [p[0] - O[0], p[1] - O[1], p[2] - O[2]]; return [d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2], d[1]]; }));
    let m = 1; flat.forEach(sg => sg.forEach(([x, y]) => m = Math.max(m, Math.abs(x), Math.abs(y)))); P.W = Math.min(8, Math.ceil(m + .5));
    let inner = flat.map(sg => sg.length === 1 ? P.dot(sg[0][0], sg[0][1], "#c23a52", 5) : `<path d="${sg.map(([x, y], i) => (i ? "L" : "M") + P.X(x).toFixed(1) + " " + P.Y(y).toFixed(1)).join("")}" fill="none" stroke="#c23a52" stroke-width="3"/>`).join("");
    q(".cl-flat").innerHTML = P.wrap(inner, u + "fc").replace('class="cl-svg"', 'class="cl-svg" style="max-width:300px"');
  }
  root.addEventListener("input", e => { const t = e.target, k = t.dataset.par || t.dataset.num; if (!k) return; const v = parseFloat(t.value); if (!isFinite(v)) return; st[k] = v; const o = t.dataset.par ? q(`[data-num="${k}"]`) : q(`#${u}_${k}`); if (o) o.value = t.dataset.par ? nv(v) : v; draw(); });
  root.addEventListener("click", e => { const t = e.target.closest("button"); if (t && t.dataset.play) togglePlay(t, root); });
  let dr = null; cv.addEventListener("pointerdown", e => { dr = [e.clientX, e.clientY, st.yaw, st.pit]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (!dr) return; st.yaw = dr[2] + (e.clientX - dr[0]) * .01; st.pit = Math.max(-1.2, Math.min(1.2, dr[3] + (e.clientY - dr[1]) * .01)); draw(); });
  cv.addEventListener("pointerup", () => dr = null);
  draw();
}

/* ================= OVERVIEW: all four at a glance ================= */
function renderAll(el) {
  const th = (c, extra) => { const P = new Plot(220); P.W = 7; return P.wrap(P.curve(c, COL.curve, 3) + (extra ? extra(P) : ""), "ov" + (++UID)); };
  const card = (k, name, c, f, x) => `<div class="cl-ov" data-go="${k}">${th(c, x)}<h3>${name}</h3><p>${f}</p></div>`;
  el.innerHTML = `<div class="clab" data-tool="all"><div class="card fam"><h2>The Four Conic Sections <span class="aka">tap a card to open its explorer</span></h2><p>Circles, parabolas, ellipses and hyperbolas are the curves of second degree. Learn to recognize them from the equation, then use the explorers to see what each number does.</p></div>
  <div class="cl-ovg">${card("circle", "Circle", [1, 0, 1, 0, 0, -16], "(x − h)² + (y − k)² = r²<br>x², y² same coefficient · e = 0", P => P.dot(0, 0, COL.focus, 4))}${card("parabola", "Parabola", [1, 0, 0, 0, -4, 0], "(x − h)² = 4p(y − k)<br>only one squared variable · e = 1", P => P.dot(0, 1, COL.focus, 4) + P.line(0, 1, -1, COL.dir, 1.5))}
  ${card("ellipse", "Ellipse", [9, 0, 25, 0, 0, -225], "x²/a² + y²/b² = 1, c² = a² − b²<br>same signs, different coefficients · 0 &lt; e &lt; 1", P => P.dot(-4, 0, COL.focus, 4) + P.dot(4, 0, COL.focus, 4))}${card("hyperbola", "Hyperbola", [16, 0, -9, 0, 0, -144], "x²/a² − y²/b² = 1, c² = a² + b²<br>opposite signs · e &gt; 1", P => P.dot(-5, 0, COL.focus, 4) + P.dot(5, 0, COL.focus, 4) + P.line(-4 / 3, 1, 0, "#6b3fa0", 1.2, "5 4") + P.line(4 / 3, 1, 0, "#6b3fa0", 1.2, "5 4"))}</div>
  <div class="card"><h3>Identify a conic from Ax² + Bxy + Cy² + Dx + Ey + F = 0</h3><table class="info"><tr><th>Test</th><th>Circle</th><th>Ellipse</th><th>Parabola</th><th>Hyperbola</th></tr><tr><td>B = 0: look at A and C</td><td>A = C</td><td>A ≠ C, same sign</td><td>A = 0 or C = 0 (not both)</td><td>opposite signs</td></tr><tr><td>B² − 4AC</td><td>&lt; 0 (with B = 0, A = C)</td><td>&lt; 0</td><td>= 0</td><td>&gt; 0</td></tr><tr><td>Eccentricity e</td><td>0</td><td>between 0 and 1</td><td>1</td><td>greater than 1</td></tr><tr><td>Foci</td><td>center</td><td>c² = a² − b²</td><td>p from the vertex</td><td>c² = a² + b²</td></tr><tr><td>Definition</td><td>distance to center = r</td><td>PF₁ + PF₂ = 2a</td><td>PF = PD (directrix)</td><td>|PF₁ − PF₂| = 2a</td></tr></table></div></div>`;
}

/* ================= mount ================= */
const LBL = { all: "All four", circle: "Circle", parabola: "Parabola", ellipse: "Ellipse", hyperbola: "Hyperbola", general: "General form", ecc: "Eccentricity", cone: "Cone slices", system: "Nonlinear systems" };
function mount(key, el) { stopAll(); if (key === "system") return renderSystem(el); if (key === "cone") return renderCone(el); if (key === "all") { renderAll(el); el.querySelectorAll("[data-go]").forEach(c => c.onclick = () => { const box = el.closest("[data-clab]"); if (box) { const b = box.querySelector(`[data-cl="${c.dataset.go}"]`); if (b) { b.click(); return; } } if (window.CLAB.go) window.CLAB.go(c.dataset.go); else mount(c.dataset.go, el); }); return; } renderTool(key, el); }

/* ---------------- CSS (scoped to .clab and the embed box) ---------------- */
const CSS = `.clab{font-family:'EB Garamond',Georgia,serif;color:#111;line-height:1.45}
.clab .card{border:1.5px solid #111;border-radius:12px;padding:14px 18px;margin:14px 0;background:#fff}
.clab .fam h2{margin:0;font-size:27px}.clab .aka{font-size:17px;font-style:italic;font-weight:400;color:#555}.clab .forms{font-size:20px;margin:4px 0;color:#0f7a6c;font-weight:600}.clab .fam ul{margin:4px 0;padding-left:22px}.clab .fam p{margin:6px 0}
.clab .pill{color:#111;font-weight:600;text-decoration:none;border:1.5px solid #111;border-radius:999px;padding:4px 14px;display:inline-block;margin:3px 5px 0 0;background:#fff;font:inherit;font-size:16px;cursor:pointer}
.clab .pill.dark{background:#111;color:#fff}.clab .pill.teal{background:#0f7a6c;border-color:#0f7a6c;color:#fff}.clab .pill.sm{font-size:14.5px;padding:2px 10px;margin:2px 3px 2px 0}
.clab .bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin:14px 0 8px;padding:9px 12px;border:1.5px solid #111;border-radius:12px;background:#fafafa}.clab .bar b{font-size:19px}
.clab .ex{display:grid;grid-template-columns:minmax(300px,480px) 1fr;gap:18px;align-items:start}.clab .ex2c{display:grid;grid-template-columns:minmax(300px,560px) 1fr;gap:18px;align-items:start}
.clab .cl-svg{display:block;width:100%;height:auto;border:1.5px solid #ddd;border-radius:14px;background:#fff;user-select:none;-webkit-user-select:none}
.clab .ctl{display:flex;align-items:center;gap:6px;margin:5px 0;flex-wrap:wrap}.clab .ctl .cl{font-size:15px;color:#444;min-width:140px}.clab .ctl input[type=range]{flex:1;min-width:120px;accent-color:#0f7a6c}
.clab .nv{width:76px;font:inherit;font-size:16px;font-weight:700;padding:2px 6px;border:1.5px solid #0f7a6c;border-radius:8px;color:#0f7a6c;background:#f3faf8}
.clab .play{border:1.5px solid #0f7a6c;background:#fff;color:#0f7a6c;border-radius:50%;width:28px;height:28px;font-size:12px;cursor:pointer;padding:0;flex:none}.clab .play.on{background:#0f7a6c;color:#fff}
.clab .eqbig{font-size:25px;font-weight:700;color:#0f7a6c;margin:0 0 4px}.clab .sub{color:#555;font-size:15.5px}
.clab .cfr{display:inline-flex;flex-direction:column;line-height:1.05;vertical-align:middle;text-align:center;margin:0 2px}.clab .cfr span:first-child{border-bottom:1.5px solid currentColor;padding:0 3px}
.clab table.info{border-collapse:collapse;font-size:15.5px;width:100%;margin-top:8px}.clab table.info th,.clab table.info td{border:1px solid #ccc;padding:4px 7px;text-align:left;vertical-align:top}.clab table.info th{background:#f4f4f4;width:38%}
.clab .chk{font-size:15px;color:#333;margin-right:10px;white-space:nowrap}.clab .cl-shows{margin-top:8px}
.clab details{border:1px solid #ccc;border-radius:10px;padding:6px 12px;margin:8px 0}.clab summary{cursor:pointer;font-weight:600}
.clab .box{border:2px solid #0f7a6c;border-radius:10px;padding:8px 12px;margin:8px 0;background:#f3faf8}.clab .box.warn{border-color:#c23a52;background:#fdf4f6}
.clab .chal{border:2px dashed #0f7a6c;background:#f6fbfa}.clab .cl-steps ol{margin:4px 0;padding-left:22px}.clab .cl-steps li{margin:3px 0}
.clab .cl-top{margin:0 0 8px}.clab .cl-toplab{font-size:14.5px;color:#444;margin:0 0 3px}
.clab .cl-eqcard{border:1.5px solid #ddd;border-left:6px solid;border-radius:10px;padding:6px 12px;margin:0 0 10px}
.clab .cl-big{font-size:24px;font-weight:800;margin:8px 0 2px}
.clab .cl-ovg{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.clab .cl-ov{border:1.5px solid #ccc;border-radius:12px;padding:8px;cursor:pointer;text-align:center}.clab .cl-ov:hover{border-color:#0f7a6c}.clab .cl-ov h3{margin:6px 0 0}.clab .cl-ov p{font-size:15px;margin:2px 0}
.cl-tabs{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 6px}.cl-tabs button{font:600 16px 'EB Garamond',Georgia,serif;border:1.5px solid #6b3fa0;color:#6b3fa0;background:#fff;border-radius:999px;padding:5px 14px;cursor:pointer}.cl-tabs button.on{background:#6b3fa0;color:#fff}
.cl-more{font-size:15.5px;margin:2px 0 8px;color:#555;font-style:italic}.cl-more a{color:#6b3fa0;font-weight:600}
@media (max-width:860px){.clab .ex,.clab .ex2c{grid-template-columns:1fr}.clab .cl-ovg{grid-template-columns:1fr 1fr}.clab .ctl .cl{min-width:100px}}`;
function addCss() { if (document.getElementById("clab-css")) return; const s = document.createElement("style"); s.id = "clab-css"; s.textContent = CSS; document.head.appendChild(s); }
addCss();

/* embeddable box: <div data-clab="circle,parabola,…"> */
const base = (() => { const sc = document.currentScript && document.currentScript.src; return sc ? sc.replace(/lab\.js.*$/, "") : "../conics-lab/"; })();
function html(list, note) { const L = list.split ? list.split(",") : list;
  return `<div data-clab="${L.join(",")}"><div class="cl-tabs">${L.map((t, i) => `<button type="button" data-cl="${t}"${i ? "" : ' class="on"'}>${LBL[t]}</button>`).join("")}</div><p class="cl-more">${note || "Type a, b, c, h, k, p or e, move the sliders, or drag the points: the graph, the foci, the eccentricity and the intersection points update as you go."} Everything is also on one page: <a href="${base}" target="_blank" rel="noopener">Conic Sections Lab ↗</a></p><div class="cl-main"></div></div>`; }
function bindBox(box) { if (box.dataset.clReady) return; box.dataset.clReady = 1; const main = box.querySelector(".cl-main"); if (!main) return;
  const show = t => { box.querySelectorAll("[data-cl]").forEach(b => b.classList.toggle("on", b.dataset.cl === t)); mount(t, main); };
  box.querySelectorAll("[data-cl]").forEach(b => b.onclick = () => show(b.dataset.cl)); show(box.dataset.clab.split(",")[0]); }
function scan() { document.querySelectorAll("[data-clab]").forEach(b => { if (b.isConnected && !b.dataset.clReady) bindBox(b); }); }
new MutationObserver(() => { if (document.querySelector("[data-clab]:not([data-cl-ready])")) scan(); }).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener("DOMContentLoaded", scan);

window.CLAB = { TOOLS: Object.keys(LBL), LBL, mount, stop: stopAll, html, scan, intersect, classify };
})();
