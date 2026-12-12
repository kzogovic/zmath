/* Z-Math · Interactive Labs engine (college math and physics).
   Tools register with ZL.add(key, spec). A spec has: title, aka, intro, rules[], params[], view ("plot" | "3d" | "html"),
   draw(p, V, st) → {g | html, info: [[k, v]], eq, steps}, optional handles/drag, click, anim + tick, presets, init.
   ZL.mount(key, el) shows one tool.  <div data-zlab="a,b,c"> boxes (from ZL.html) mount themselves. */
(function () {
"use strict";
const PI = Math.PI, M = "−";
const ZL = window.ZL = window.ZL || { T: {}, LBL: {}, COURSE: {} };
const near = (a, b, t) => Math.abs(a - b) < (t || 1e-9);
const dec = (v, d) => { if (!isFinite(v)) return "undefined"; const p = Math.pow(10, d == null ? 3 : d); let r = Math.round(v * p) / p; if (Object.is(r, -0) || Math.abs(r) < 1e-12) r = 0; return String(r).replace("-", M); };
const nv = v => String(Math.round(v * 10000) / 10000);
const fmt = v => dec(v);
const sig = (v, s) => { if (!isFinite(v)) return "undefined"; if (v === 0) return "0"; const a = Math.abs(v); if (a >= 1e5 || a < 1e-3) { const e = Math.floor(Math.log10(a)); return (v / 10 ** e).toPrecision(s || 3).replace("-", M) + " × 10" + String(e).split("").map(c => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]).join(""); } return String(+v.toPrecision(s || 3)).replace("-", M); };
const frc = (n, d) => `<span class="zlf"><span>${n}</span><span>${d}</span></span>`;
const rows = a => a.filter(Boolean).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("");
const randI = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
Object.assign(ZL, { PI, M, near, dec, fmt, sig, frc, rows, randI, pick, nv });
ZL.C = { g: "#1f8a3a", r: "#c23a52", b: "#1d4e89", o: "#b45309", p: "#6b3fa0", t: "#0f7a6c", k: "#111", gr: "#888", bl: "#1f4fd1", y: "#d97706" };

/* ---------------- 2D plot ---------------- */
class Plot {
  constructor(o) { o = o || {}; this.w = o.w || 480; this.h = o.h || 480; this.x0 = o.x0 ?? -10; this.x1 = o.x1 ?? 10; this.y0 = o.y0 ?? -10; this.y1 = o.y1 ?? 10; this.pad = o.pad || 0; }
  static sq(W, cx, cy, S) { return new Plot({ w: S || 480, h: S || 480, x0: (cx || 0) - W, x1: (cx || 0) + W, y0: (cy || 0) - W, y1: (cy || 0) + W }); }
  X(x) { return (x - this.x0) / (this.x1 - this.x0) * this.w; }
  Y(y) { return this.h - (y - this.y0) / (this.y1 - this.y0) * this.h; }
  ux(px) { return this.x0 + px / this.w * (this.x1 - this.x0); }
  uy(py) { return this.y0 + (this.h - py) / this.h * (this.y1 - this.y0); }
  static step(r) { const raw = r / 10, e = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; }
  grid(o) { o = o || {}; const sx = o.sx || Plot.step(this.x1 - this.x0), sy = o.sy || Plot.step(this.y1 - this.y0); let g = "";
    const lx = o.lx || 2 * sx, ly = o.ly || 2 * sy, fx = o.fx || (v => dec(v, 3)), fy = o.fy || (v => dec(v, 3));
    for (let x = Math.ceil(this.x0 / sx - 1e-9) * sx; x <= this.x1 + 1e-9; x += sx) g += `<path d="M${this.X(x).toFixed(1)} 0V${this.h}" stroke="${near(Math.round(x / lx) * lx, x, sx / 100) ? "#d6d6d6" : "#eee"}"/>`;
    for (let y = Math.ceil(this.y0 / sy - 1e-9) * sy; y <= this.y1 + 1e-9; y += sy) g += `<path d="M0 ${this.Y(y).toFixed(1)}H${this.w}" stroke="${near(Math.round(y / ly) * ly, y, sy / 100) ? "#d6d6d6" : "#eee"}"/>`;
    const ax = Math.min(Math.max(this.X(0), 0), this.w), ay = Math.min(Math.max(this.Y(0), 0), this.h);
    if (!o.noAxes) g += `<path d="M0 ${ay}H${this.w}M${ax} 0V${this.h}" stroke="#111" stroke-width="1.2"/>`;
    for (let x = Math.ceil(this.x0 / lx - 1e-9) * lx; x <= this.x1 + 1e-9; x += lx) if (!near(x, 0, lx / 1000)) g += `<text x="${this.X(x).toFixed(1)}" y="${Math.min(this.h - 4, ay + 14)}" font-size="11" text-anchor="middle" fill="#555">${fx(x)}</text>`;
    for (let y = Math.ceil(this.y0 / ly - 1e-9) * ly; y <= this.y1 + 1e-9; y += ly) if (!near(y, 0, ly / 1000)) g += `<text x="${Math.max(4, ax - 5)}" y="${(this.Y(y) + 4).toFixed(1)}" font-size="11" text-anchor="${ax - 5 < 16 ? "start" : "end"}" fill="#555">${fy(y)}</text>`;
    g += `<text x="${this.w - 5}" y="${ay - 6}" font-size="13" font-style="italic" text-anchor="end">${o.xl || "x"}</text><text x="${ax + 6}" y="13" font-size="13" font-style="italic">${o.yl || "y"}</text>`;
    return g; }
  path(pts, col, w, o) { o = o || {}; let d = "", pen = false; pts.forEach(p => { if (!p || !isFinite(p[0]) || !isFinite(p[1]) || Math.abs(p[1]) > 1e6) { pen = false; return; } d += (pen ? "L" : "M") + this.X(p[0]).toFixed(1) + " " + this.Y(p[1]).toFixed(1); pen = true; });
    return d ? `<path d="${d}${o.close ? "Z" : ""}" fill="${o.fill || "none"}" stroke="${col || "none"}" stroke-width="${w || 2.5}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ""} ${o.op ? `opacity="${o.op}"` : ""} stroke-linejoin="round" stroke-linecap="round"/>` : ""; }
  fn(f, col, w, o) { o = o || {}; const n = o.n || 400, a = o.a ?? this.x0, b = o.b ?? this.x1, pts = [], lim = (this.y1 - this.y0) * 4; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); pts.push(isFinite(y) && Math.abs(y - (this.y0 + this.y1) / 2) < lim ? [x, y] : null); } return this.path(pts, col, w, o); }
  par(fx, fy, a, b, col, w, o) { const n = (o && o.n) || 500, pts = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([fx(t), fy(t)]); } return this.path(pts, col, w, o); }
  seg(x1, y1, x2, y2, col, w, dash) { return `<path d="M${this.X(x1).toFixed(1)} ${this.Y(y1).toFixed(1)}L${this.X(x2).toFixed(1)} ${this.Y(y2).toFixed(1)}" stroke="${col}" stroke-width="${w || 2}" ${dash ? `stroke-dasharray="${dash}"` : ""} stroke-linecap="round"/>`; }
  arrow(x1, y1, x2, y2, col, w, lab) { const X1 = this.X(x1), Y1 = this.Y(y1), X2 = this.X(x2), Y2 = this.Y(y2), L = Math.hypot(X2 - X1, Y2 - Y1); if (L < .5) return ""; const ux = (X2 - X1) / L, uy = (Y2 - Y1) / L, hs = Math.min(12, L * .45) + (w || 2.5);
    const bx = X2 - ux * hs, by = Y2 - uy * hs; return `<path d="M${X1.toFixed(1)} ${Y1.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}" stroke="${col}" stroke-width="${w || 2.5}" stroke-linecap="round"/><path d="M${X2.toFixed(1)} ${Y2.toFixed(1)}L${(bx - uy * hs * .45).toFixed(1)} ${(by + ux * hs * .45).toFixed(1)}L${(bx + uy * hs * .45).toFixed(1)} ${(by - ux * hs * .45).toFixed(1)}Z" fill="${col}"/>` + (lab ? `<text x="${(X2 + ux * 10 + 4).toFixed(1)}" y="${(Y2 + uy * 10 + 4).toFixed(1)}" font-size="14" font-weight="700" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="3">${lab}</text>` : ""); }
  dot(x, y, col, r, lab, ring) { if (!isFinite(x) || !isFinite(y)) return ""; return `<circle cx="${this.X(x).toFixed(1)}" cy="${this.Y(y).toFixed(1)}" r="${r || 5}" fill="${ring ? "#fff" : col}" stroke="${col}" stroke-width="${ring ? 2.5 : 1}"/>` + (lab ? this.text(x, y, lab, col, 8, -8) : ""); }
  text(x, y, s, col, dx, dy, anchor, size) { return `<text x="${(this.X(x) + (dx || 0)).toFixed(1)}" y="${Math.max(12, Math.min(this.h - 3, this.Y(y) + (dy || 0))).toFixed(1)}" font-size="${size || 13}" font-weight="700" fill="${col || "#111"}" text-anchor="${anchor || "start"}" paint-order="stroke" stroke="#fff" stroke-width="3">${s}</text>`; }
  rect(x, y, w, h, fill, stroke, o) { const X = this.X(Math.min(x, x + w)), Y = this.Y(Math.max(y, y + h)); return `<rect x="${X.toFixed(1)}" y="${Y.toFixed(1)}" width="${Math.abs(w / (this.x1 - this.x0) * this.w).toFixed(1)}" height="${Math.abs(h / (this.y1 - this.y0) * this.h).toFixed(1)}" fill="${fill || "none"}" stroke="${stroke || "none"}" ${o || ""}/>`; }
  line(a, b, c, col, w, dash) { /* ax + by = c across the view */ const E = (this.x1 - this.x0); let p1, p2; if (Math.abs(b) > Math.abs(a)) { p1 = [this.x0 - E, (c - a * (this.x0 - E)) / b]; p2 = [this.x1 + E, (c - a * (this.x1 + E)) / b]; } else { const F = this.y1 - this.y0; p1 = [(c - b * (this.y0 - F)) / a, this.y0 - F]; p2 = [(c - b * (this.y1 + F)) / a, this.y1 + F]; } return this.seg(p1[0], p1[1], p2[0], p2[1], col, w, dash); }
  handle(x, y, id, col) { return `<circle cx="${this.X(x).toFixed(1)}" cy="${this.Y(y).toFixed(1)}" r="9" fill="#fff" stroke="${col || "#111"}" stroke-width="2.4" style="cursor:grab" data-h="${id}"/>`; }
  wrap(inner, o) { o = o || {}; const id = "zc" + (++ZL._u); return `<svg viewBox="0 0 ${this.w} ${this.h}" xmlns="http://www.w3.org/2000/svg" class="zl-svg"${o.style ? ` style="${o.style}"` : ""}><defs><clipPath id="${id}"><rect width="${this.w}" height="${this.h}"/></clipPath></defs><g clip-path="url(#${id})">${o.noGrid ? "" : this.grid(o)}${inner}</g></svg>`; }
}
ZL._u = 0; ZL.Plot = Plot;

/* ---------------- 3D view (orthographic, drag to turn) ---------------- */
class P3 {
  constructor(st, S, sc) { this.st = st; this.S = S || 480; this.sc = sc || 40; }
  proj(x, y, z) { const a = this.st.yaw, b = this.st.pit, ca = Math.cos(a), sa = Math.sin(a), x1 = x * ca - y * sa, y1 = x * sa + y * ca, cb = Math.cos(b), sb = Math.sin(b);
    return [this.S / 2 + this.sc * x1, this.S / 2 + 20 - this.sc * (z * cb + y1 * sb), y1 * cb - z * sb]; }
  path(pts, col, w, o) { o = o || {}; let d = "", pen = false; pts.forEach(p => { if (!p || !p.every(isFinite)) { pen = false; return; } const [X, Y] = this.proj(...p); d += (pen ? "L" : "M") + X.toFixed(1) + " " + Y.toFixed(1); pen = true; });
    return d ? `<path d="${d}${o.close ? "Z" : ""}" fill="${o.fill || "none"}" stroke="${col || "none"}" stroke-width="${w || 2}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ""} ${o.op != null ? `opacity="${o.op}"` : ""} stroke-linejoin="round"/>` : ""; }
  arrow(a, b, col, w, lab) { const [X1, Y1] = this.proj(...a), [X2, Y2] = this.proj(...b), L = Math.hypot(X2 - X1, Y2 - Y1); if (L < 1) return ""; const ux = (X2 - X1) / L, uy = (Y2 - Y1) / L, hs = Math.min(12, L * .4) + 2, bx = X2 - ux * hs, by = Y2 - uy * hs;
    return `<path d="M${X1.toFixed(1)} ${Y1.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}" stroke="${col}" stroke-width="${w || 3}" stroke-linecap="round"/><path d="M${X2.toFixed(1)} ${Y2.toFixed(1)}L${(bx - uy * hs * .45).toFixed(1)} ${(by + ux * hs * .45).toFixed(1)}L${(bx + uy * hs * .45).toFixed(1)} ${(by - ux * hs * .45).toFixed(1)}Z" fill="${col}"/>` + (lab ? `<text x="${(X2 + ux * 9 + 3).toFixed(1)}" y="${(Y2 + uy * 9 + 4).toFixed(1)}" font-size="14" font-weight="700" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="3">${lab}</text>` : ""); }
  dot(p, col, r, lab) { const [X, Y] = this.proj(...p); return `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${r || 5}" fill="${col}"/>` + (lab ? `<text x="${X + 8}" y="${Y - 6}" font-size="13" font-weight="700" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="3">${lab}</text>` : ""); }
  axes(L) { L = L || 5; return [["x", [L, 0, 0]], ["y", [0, L, 0]], ["z", [0, 0, L]]].map(([n, e]) => this.path([[-e[0], -e[1], -e[2]], e], "#999", 1.2) + this.arrow([0, 0, 0], e, "#555", 1.4) + (() => { const [X, Y] = this.proj(...e.map(v => v * 1.08)); return `<text x="${X}" y="${Y}" font-size="14" font-style="italic" fill="#333">${n}</text>`; })()).join(""); }
  surf(f, a, b, n, colorOf, o) { /* wireframe of z = f(x, y) on [a, b]², colored by height */ o = o || {}; let g = ""; const L = []; let zmin = Infinity, zmax = -Infinity; const z = [];
    for (let i = 0; i <= n; i++) { z.push([]); for (let j = 0; j <= n; j++) { const x = a + (b - a) * i / n, y = a + (b - a) * j / n; let v = f(x, y); if (o.clip != null && isFinite(v)) v = Math.max(-o.clip, Math.min(o.clip, v)); z[i].push(v); if (isFinite(v)) { zmin = Math.min(zmin, v); zmax = Math.max(zmax, v); } } }
    const cell = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => [a + (b - a) * u / n, a + (b - a) * v / n, z[u][v]]); if (!P.every(p => isFinite(p[2]))) continue; const c = P.map(p => this.proj(...p)), dp = c.reduce((s, q) => s + q[2], 0); cell.push([dp, c, (P[0][2] + P[2][2]) / 2]); }
    cell.sort((p, q) => q[0] - p[0]);
    cell.forEach(([, c, zz]) => { const t = zmax > zmin ? (zz - zmin) / (zmax - zmin) : .5; g += `<path d="M${c.map(q => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L")}Z" fill="${(colorOf || ZL.heat)(t, .85)}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`; });
    return { g, zmin, zmax }; }
  wrap(inner) { return `<svg viewBox="0 0 ${this.S} ${this.S}" xmlns="http://www.w3.org/2000/svg" class="zl-svg zl-3d">${inner}</svg>`; }
}
ZL.P3 = P3;
ZL.heat = (t, a) => { t = Math.max(0, Math.min(1, t)); const s = [[49, 54, 149], [69, 117, 180], [116, 173, 209], [171, 217, 233], [254, 224, 144], [253, 174, 97], [244, 109, 67], [215, 48, 39]], k = t * (s.length - 1), i = Math.min(s.length - 2, Math.floor(k)), f = k - i, c = s[i].map((v, j) => Math.round(v + (s[i + 1][j] - v) * f)); return `rgba(${c[0]},${c[1]},${c[2]},${a == null ? 1 : a})`; };

/* contour lines of a grid function with marching squares */
ZL.contours = (P, f, levels, col, w, o) => { o = o || {}; const N = o.n || 90, x0 = P.x0, y0 = P.y0, hx = (P.x1 - P.x0) / N, hy = (P.y1 - P.y0) / N, v = [];
  for (let i = 0; i <= N; i++) { v.push([]); for (let j = 0; j <= N; j++) v[i].push(f(x0 + i * hx, y0 + j * hy)); }
  let out = ""; levels.forEach((L, li) => { let d = ""; const Q = (x, y) => P.X(x).toFixed(1) + " " + P.Y(y).toFixed(1);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = v[i][j] - L, b = v[i + 1][j] - L, c = v[i + 1][j + 1] - L, e = v[i][j + 1] - L; if (![a, b, c, e].every(isFinite)) continue; const x = x0 + i * hx, y = y0 + j * hy, s = [];
      const cut = (p, q, xa, ya, xb, yb) => { if ((p > 0) !== (q > 0)) { const t = p / (p - q); s.push([xa + (xb - xa) * t, ya + (yb - ya) * t]); } };
      cut(a, b, x, y, x + hx, y); cut(b, c, x + hx, y, x + hx, y + hy); cut(c, e, x + hx, y + hy, x, y + hy); cut(e, a, x, y + hy, x, y);
      if (s.length >= 2) d += "M" + Q(...s[0]) + "L" + Q(...s[1]); if (s.length === 4) d += "M" + Q(...s[2]) + "L" + Q(...s[3]); }
    if (d) out += `<path d="${d}" fill="none" stroke="${typeof col === "function" ? col(li, L) : col}" stroke-width="${w || 1.4}"/>`; });
  return out; };
ZL.heatmap = (P, f, lo, hi, n, a) => { n = n || 50; let g = ""; const hx = (P.x1 - P.x0) / n, hy = (P.y1 - P.y0) / n, pw = P.w / n + .6, ph = P.h / n + .6;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = f(P.x0 + (i + .5) * hx, P.y0 + (j + .5) * hy); if (!isFinite(v)) continue; g += `<rect x="${(i * P.w / n).toFixed(1)}" y="${(P.h - (j + 1) * P.h / n).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" fill="${ZL.heat((v - lo) / (hi - lo || 1), a)}"/>`; }
  return g; };
ZL.bars = (items, o) => { /* small bar chart: items [[label, value, color]] */ o = o || {}; const W = o.w || 300, H = o.h || 160, mx = o.max || Math.max(1e-9, ...items.map(i => Math.abs(i[1]))), bw = (W - 20) / items.length, base = o.neg ? H / 2 : H - 22;
  let g = `<path d="M10 ${base}H${W - 10}" stroke="#111"/>`; items.forEach(([l, v, c], i) => { const h = (o.neg ? (H / 2 - 18) : (H - 40)) * Math.max(-1, Math.min(1, v / mx)), x = 10 + i * bw + bw * .18; g += `<rect x="${x.toFixed(1)}" y="${(h >= 0 ? base - h : base).toFixed(1)}" width="${(bw * .64).toFixed(1)}" height="${Math.abs(h).toFixed(1)}" fill="${c}"/><text x="${(x + bw * .32).toFixed(1)}" y="${H - 6}" font-size="12.5" text-anchor="middle">${l}</text><text x="${(x + bw * .32).toFixed(1)}" y="${(h >= 0 ? base - h - 4 : base - h + 13).toFixed(1)}" font-size="12" text-anchor="middle" font-weight="700">${o.f ? o.f(v) : sig(v, 3)}</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" class="zl-svg" style="max-width:${W}px">${g}</svg>`; };

/* ---------------- controls ---------------- */
const ctlHTML = (u, q, v) => {
  if (q.opts) return `<div class="zl-ctl" data-wrap="${q.k}"><span class="zl-cl">${q.lab}</span>${q.opts.map(o => `<button type="button" class="zl-pill sm${v === o ? " dark" : ""}" data-opt="${q.k}" data-v="${o}">${o}</button>`).join("")}</div>`;
  if (q.type === "text") return `<div class="zl-ctl" data-wrap="${q.k}"><span class="zl-cl">${q.lab}</span><input type="text" class="zl-tx" data-txt="${q.k}" value="${String(v).replace(/"/g, "&quot;")}" spellcheck="false"></div>`;
  if (q.type === "check") return `<div class="zl-ctl" data-wrap="${q.k}"><label class="zl-chk"><input type="checkbox" data-chk="${q.k}"${v ? " checked" : ""}> ${q.lab}</label></div>`;
  return `<div class="zl-ctl" data-wrap="${q.k}"><span class="zl-cl">${q.lab}</span><button type="button" class="zl-play" data-play="${u}_${q.k}" title="Move this slider by itself">▶</button><input type="range" id="${u}_${q.k}" data-par="${q.k}" min="${q.min}" max="${q.max}" step="${q.step}" value="${v}"><input type="number" class="zl-nv" data-num="${q.k}" step="any" value="${nv(v)}" aria-label="${q.lab}"></div>`; };
ZL.ctlHTML = ctlHTML;
const timers = new Set();
function togglePlay(btn, root) {
  const inp = root.querySelector("#" + btn.dataset.play); if (!inp) return;
  if (btn._t) { clearInterval(btn._t); timers.delete(btn._t); btn._t = null; btn.classList.remove("on"); btn.textContent = "▶"; return; }
  const mn = +inp.min, mx = +inp.max, stp = +inp.step || 1, n = (mx - mn) / stp, inc = n > 200 ? Math.ceil(n / 150) * stp : stp, ms = n < 30 ? 350 : n > 200 ? 40 : 80; let dir = 1;
  btn.classList.add("on"); btn.textContent = "■";
  btn._t = setInterval(() => { if (!inp.isConnected) { clearInterval(btn._t); timers.delete(btn._t); return; } let v = +inp.value + dir * inc; if (v > mx + 1e-9) { v = mx; dir = -1; } if (v < mn - 1e-9) { v = mn; dir = 1; } inp.value = v; inp.dispatchEvent(new Event("input", { bubbles: true })); }, ms);
  timers.add(btn._t); }
let animId = null;
ZL.stop = () => { timers.forEach(t => clearInterval(t)); timers.clear(); if (animId) cancelAnimationFrame(animId); animId = null; };

/* ---------------- the generic tool shell ---------------- */
ZL.add = (k, spec) => { ZL.T[k] = spec; ZL.LBL[k] = spec.lab || spec.title; };
ZL.mount = (key, el) => {
  ZL.stop(); const S = ZL.T[key]; if (!S) { el.innerHTML = "<p>Tool not found.</p>"; return; }
  const u = "zl" + (++ZL._u), p = {}, st = { t: 0, play: false, speed: 1, yaw: -.7, pit: .45, W: S.W || 10, cx: 0, cy: 0, snap: S.snap !== false };
  (S.params || []).forEach(q => p[q.k] = q.v); if (S.init) S.init(p, st);
  const ctls = (S.params || []).filter(q => !q.hidden).map(q => ctlHTML(u, q, p[q.k])).join("");
  const animBar = S.anim ? `<div class="zl-ctl zl-anim"><button type="button" class="zl-pill teal" data-a="play">▶ Play</button><button type="button" class="zl-pill" data-a="reset">↺ Reset</button><span class="zl-cl" style="min-width:auto">speed</span><input type="range" data-speed min="0.1" max="3" step="0.1" value="1" style="max-width:140px"><b class="zl-time"></b></div>` : "";
  el.innerHTML = `<div class="zl" data-tool="${key}">
   <div class="zl-card zl-fam"><h2>${S.title} <span class="zl-aka">${S.aka || ""}</span></h2>${S.forms ? `<p class="zl-forms">${S.forms}</p>` : ""}<p>${S.intro || ""}</p>${S.rules ? `<ul>${S.rules.map(r => `<li>${r}</li>`).join("")}</ul>` : ""}</div>
   ${S.presets ? `<div class="zl-ctl zl-pre"><span class="zl-cl">Examples</span>${S.presets.map(([l], i) => `<button type="button" class="zl-pill sm" data-pre="${i}">${l}</button>`).join("")}</div>` : ""}
   <div class="zl-ex${S.wide ? " wide" : ""}"><div><div class="zl-view"></div>${animBar}${S.view === "3d" ? `<p class="zl-sub">Drag the picture to turn it in 3D.</p>` : S.handles ? `<p class="zl-sub">Drag the dots with white centers.</p>` : ""}<div class="zl-below"></div></div>
    <div><div class="zl-eq"></div>${ctls}${S.params && S.params.some(q => q.min != null) ? `<p class="zl-sub">Type a number in any box, or drag a slider. ▶ moves a slider by itself.</p>` : ""}<div class="zl-extra"></div><table class="zl-info"></table></div></div>
   <div class="zl-card zl-steps"></div></div>`;
  const root = el.querySelector(".zl"), q = s => root.querySelector(s); st.root = root;
  const view = () => { if (S.view === "3d") return new P3(st, 480, S.scale3 || 40); if (S.view === "html") return null; return S.plot ? S.plot(p, st) : Plot.sq(st.W, st.cx, st.cy); };
  function draw() {
    const V = view(); st.V = V; let r; try { r = S.draw(p, V, st) || {}; } catch (e) { console.error(e); r = { html: `<p class="zl-warn">Could not draw this: ${e.message}</p>` }; }
    let inner = r.html != null ? r.html : (S.view === "3d" ? V.wrap(r.g || "") : V.wrap((r.g || "") + (S.handles && !S.ownHandles ? S.handles(p, st).map(h => V.handle(h.x, h.y, h.id, h.col)).join("") : ""), r.grid || S.grid && S.grid(p, st)));
    q(".zl-view").innerHTML = inner; q(".zl-eq").innerHTML = r.eq || ""; q(".zl-info").innerHTML = rows(r.info || []); q(".zl-below").innerHTML = r.below || ""; q(".zl-extra").innerHTML = r.extra || "";
    const sp = q(".zl-steps"); sp.innerHTML = r.steps || ""; sp.style.display = r.steps ? "" : "none";
    if (S.anim) q(".zl-time").textContent = "t = " + dec(st.t, 2) + (S.tunit || " s");
    if (S.after) S.after(p, st, root);
  }
  st.draw = draw; st.p = p;
  function sync(skip) { (S.params || []).forEach(qq => { if (qq.opts) { root.querySelectorAll(`[data-opt="${qq.k}"]`).forEach(b => b.classList.toggle("dark", b.dataset.v === p[qq.k])); return; }
    if (qq.type === "check") { const c = q(`[data-chk="${qq.k}"]`); if (c) c.checked = !!p[qq.k]; return; } if (qq.type === "text") { const c = q(`[data-txt="${qq.k}"]`); if (c && c !== skip) c.value = p[qq.k]; return; }
    const r = q(`#${u}_${qq.k}`), n = q(`[data-num="${qq.k}"]`); if (r && r !== skip) r.value = p[qq.k]; if (n && n !== skip && document.activeElement !== n) n.value = nv(p[qq.k]); }); }
  st.sync = sync;
  const setP = (k, v) => { if (S.set) S.set(p, k, v, st); else p[k] = v; if (S.reset && S.reset.includes && S.reset.includes(k)) st.t = 0; };
  root.addEventListener("input", e => { const t = e.target;
    if (t.dataset.speed) { st.speed = +t.value; return; }
    if (t.dataset.txt) { setP(t.dataset.txt, t.value); draw(); return; }
    if (t.dataset.par || t.dataset.num) { const k = t.dataset.par || t.dataset.num, v = parseFloat(t.value); if (!isFinite(v)) return; setP(k, v); sync(t); draw(); } });
  root.addEventListener("change", e => { const t = e.target; if (t.dataset.chk) { setP(t.dataset.chk, t.checked); draw(); } });
  root.addEventListener("click", e => { const t = e.target.closest("button"); if (!t || !root.contains(t)) return;
    if (t.dataset.play) { togglePlay(t, root); return; }
    if (t.dataset.opt) { setP(t.dataset.opt, t.dataset.v); sync(); draw(); return; }
    if (t.dataset.pre) { const pr = S.presets[+t.dataset.pre][1]; Object.keys(pr).forEach(k => p[k] = pr[k]); if (S.onPreset) S.onPreset(p, st); st.t = 0; sync(); draw(); return; }
    if (t.dataset.a === "play") { st.play = !st.play; t.textContent = st.play ? "❚❚ Pause" : "▶ Play"; if (st.play) loop(); return; }
    if (t.dataset.a === "reset") { st.t = 0; if (S.onReset) S.onReset(p, st); draw(); return; }
    if (S.button) { S.button(t.dataset.a, p, st, t); } });
  let last = 0;
  function loop() { last = performance.now(); const f = ts => { if (!root.isConnected || !st.play) { animId = null; return; } const dt = Math.min(.05, (ts - last) / 1000) * st.speed; last = ts; if (S.tick) S.tick(p, st, dt); else st.t += dt; if (S.tmax && st.t > S.tmax(p, st)) { if (S.loopAnim) st.t = 0; else { st.t = S.tmax(p, st); st.play = false; const b = q('[data-a="play"]'); if (b) b.textContent = "▶ Play"; } } draw(); animId = requestAnimationFrame(f); }; animId = requestAnimationFrame(f); }
  /* drag handles / turn 3D / click */
  const box = q(".zl-view"); box.style.touchAction = "none"; let drag = null;
  const toXY = e => { const svg = box.querySelector("svg"); if (!svg || !st.V || !st.V.ux) return [0, 0]; const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [st.V.ux((e.clientX - r.left) * vb.width / r.width), st.V.uy((e.clientY - r.top) * vb.height / r.height)]; };
  box.addEventListener("pointerdown", e => { const h = e.target.closest("[data-h]");
    if (h) { drag = { id: h.dataset.h, x: e.clientX, y: e.clientY, moved: false }; box.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    if (S.view === "3d") { drag = { rot: [e.clientX, e.clientY, st.yaw, st.pit] }; box.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    if (S.click && box.querySelector("svg") && e.target.closest("svg") === box.querySelector("svg")) { const [x, y] = toXY(e); if (S.click(p, x, y, st, e)) { sync(); draw(); } } });
  box.addEventListener("pointermove", e => { if (!drag) return; if (drag.rot) { st.yaw = drag.rot[2] + (e.clientX - drag.rot[0]) * .01; st.pit = Math.max(-1.4, Math.min(1.4, drag.rot[3] + (e.clientY - drag.rot[1]) * .01)); draw(); return; }
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4 && !drag.moved) return; drag.moved = true;
    let [x, y] = toXY(e); if (st.snap && S.snapTo) { x = Math.round(x / S.snapTo) * S.snapTo; y = Math.round(y / S.snapTo) * S.snapTo; } S.drag(p, drag.id, x, y, st); sync(); draw(); });
  const up = () => { const d = drag; drag = null; if (d && d.id != null && S.release) { if (S.release(p, d.id, d.moved, st)) { sync(); draw(); } } }; box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  sync(); draw(); if (S.autoplay) { st.play = true; const b = q('[data-a="play"]'); if (b) b.textContent = "❚❚ Pause"; loop(); }
};

/* ---------------- CSS ---------------- */
const CSS = `.zl{font-family:'EB Garamond',Georgia,serif;color:#111;line-height:1.45}
.zl .zl-card{border:1.5px solid #111;border-radius:12px;padding:12px 18px;margin:12px 0;background:#fff}
.zl .zl-fam h2{margin:0;font-size:26px}.zl .zl-aka{font-size:17px;font-style:italic;font-weight:400;color:#555}.zl .zl-forms{font-size:19px;margin:4px 0;color:#0f7a6c;font-weight:600}.zl .zl-fam ul{margin:4px 0;padding-left:22px}.zl .zl-fam p{margin:6px 0}
.zl .zl-pill{color:#111;font-weight:600;border:1.5px solid #111;border-radius:999px;padding:4px 14px;display:inline-block;margin:3px 5px 0 0;background:#fff;font:inherit;font-size:16px;cursor:pointer}
.zl .zl-pill.dark{background:#111;color:#fff}.zl .zl-pill.teal{background:#0f7a6c;border-color:#0f7a6c;color:#fff}.zl .zl-pill.sm{font-size:14.5px;padding:2px 10px;margin:2px 3px 2px 0}
.zl .zl-ex{display:grid;grid-template-columns:minmax(300px,480px) 1fr;gap:18px;align-items:start}.zl .zl-ex.wide{grid-template-columns:minmax(300px,620px) 1fr}
.zl .zl-svg{display:block;width:100%;height:auto;border:1.5px solid #ddd;border-radius:14px;background:#fff;user-select:none;-webkit-user-select:none;margin-bottom:6px}.zl .zl-3d{cursor:grab}.zl .zl-svg text{pointer-events:none}
.zl .zl-ctl{display:flex;align-items:center;gap:6px;margin:5px 0;flex-wrap:wrap}.zl .zl-cl{font-size:15px;color:#444;min-width:130px}.zl .zl-ctl input[type=range]{flex:1;min-width:110px;accent-color:#0f7a6c}
.zl .zl-nv{width:78px;font:inherit;font-size:16px;font-weight:700;padding:2px 6px;border:1.5px solid #0f7a6c;border-radius:8px;color:#0f7a6c;background:#f3faf8}
.zl .zl-tx{flex:1;min-width:180px;font:inherit;font-size:17px;padding:3px 8px;border:1.5px solid #0f7a6c;border-radius:8px;background:#f3faf8}
.zl .zl-play{border:1.5px solid #0f7a6c;background:#fff;color:#0f7a6c;border-radius:50%;width:28px;height:28px;font-size:12px;cursor:pointer;padding:0;flex:none}.zl .zl-play.on{background:#0f7a6c;color:#fff}
.zl .zl-eq{font-size:23px;font-weight:700;color:#0f7a6c;margin:0 0 4px}.zl .zl-sub{color:#555;font-size:15px;margin:2px 0 6px}.zl .zl-time{font-size:16px;margin-left:6px}
.zl .zlf{display:inline-flex;flex-direction:column;line-height:1.05;vertical-align:middle;text-align:center;margin:0 2px}.zl .zlf span:first-child{border-bottom:1.5px solid currentColor;padding:0 3px}
.zl table.zl-info{border-collapse:collapse;font-size:15.5px;width:100%;margin-top:8px}.zl table.zl-info th,.zl table.zl-info td{border:1px solid #ccc;padding:4px 7px;text-align:left;vertical-align:top}.zl table.zl-info th{background:#f4f4f4;width:42%}
.zl .zl-chk{font-size:15.5px;color:#333;margin-right:10px}.zl .zl-steps ol{margin:4px 0;padding-left:22px}.zl .zl-steps li{margin:3px 0}.zl .zl-warn{color:#c23a52;font-weight:600}
.zl table.zl-tt{border-collapse:collapse;font-size:15.5px;margin:6px 0}.zl table.zl-tt th,.zl table.zl-tt td{border:1px solid #bbb;padding:3px 9px;text-align:center}.zl table.zl-tt th{background:#f1f1f1}
.zl .zl-mat{display:inline-grid;gap:2px 10px;padding:2px 8px;border-left:2px solid #111;border-right:2px solid #111;border-radius:6px;vertical-align:middle;font-weight:700}
.zl-tabs{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 6px}.zl-tabs button{font:600 16px 'EB Garamond',Georgia,serif;border:1.5px solid #0f7a6c;color:#0f7a6c;background:#fff;border-radius:999px;padding:5px 13px;cursor:pointer}.zl-tabs button.on{background:#0f7a6c;color:#fff}.zl-tabs button.more{border-style:dashed}
.zl-more{font-size:15.5px;margin:2px 0 8px;color:#555;font-style:italic}.zl-more a{color:#0f7a6c;font-weight:600}
@media (max-width:860px){.zl .zl-ex,.zl .zl-ex.wide{grid-template-columns:1fr}.zl .zl-cl{min-width:96px}}`;
if (!document.getElementById("zl-css")) { const s = document.createElement("style"); s.id = "zl-css"; s.textContent = CSS; document.head.appendChild(s); }

/* ---------------- embed boxes ---------------- */
const base = (() => { const sc = document.currentScript && document.currentScript.src; return sc ? sc.replace(/core\.js.*$/, "") : "../labs/"; })();
ZL.base = base;
ZL.html = (list, first, course) => { const L = list.filter(k => ZL.T[k]); const nf = first || L.length;
  return `<div data-zlab="${L.join(",")}"><div class="zl-tabs">${L.map((t, i) => `<button type="button" data-zt="${t}"${i ? "" : ' class="on"'}${i >= nf ? ' class="more"' : ""}>${ZL.LBL[t]}</button>`).join("").replace(/ class="on" class="more"/, ' class="on"')}</div><p class="zl-more">Type the numbers, move the sliders, drag the points: the graph and every value update as you go.${nf < L.length ? " Dashed buttons are tools from other units of this course." : ""} All tools are also on one page: <a href="${base}${course ? "#" + course : ""}" target="_blank" rel="noopener">Interactive Labs ↗</a></p><div class="zl-main"></div></div>`; };
ZL.bindBox = box => { if (box.dataset.zlReady) return; box.dataset.zlReady = 1; const main = box.querySelector(".zl-main");
  if (!main) return; const show = t => { box.querySelectorAll("[data-zt]").forEach(b => b.classList.toggle("on", b.dataset.zt === t)); ZL.mount(t, main); };
  box.querySelectorAll("[data-zt]").forEach(b => b.onclick = () => show(b.dataset.zt)); show(box.dataset.zlab.split(",")[0]); };
ZL.scan = root => (root || document).querySelectorAll("[data-zlab]").forEach(b => { if (b.isConnected && !b.dataset.zlReady) ZL.bindBox(b); });
new MutationObserver(() => { if (document.querySelector("[data-zlab]:not([data-zl-ready])")) ZL.scan(); }).observe(document.documentElement, { childList: true, subtree: true });

/* zbook hook: a course file sets ZL.COURSE[book] = { units: { u1: [...], … }, all: [...] } */
ZL.book = () => { const m = location.pathname.match(/\/(linear-algebra|discrete-math|multivariable-calculus|pde)\//); return m ? m[1] : ""; };
ZL.unitList = (book, id) => { const C = ZL.COURSE[book]; if (!C) return [[], 0]; const first = (C.units[id] || []).filter(k => ZL.T[k]); const rest = C.all.filter(k => ZL.T[k] && !first.includes(k)); return [first.concat(rest), first.length || rest.length]; };
if (!window.ZLAB) window.ZLAB = {
  has: id => { const b = ZL.book(); return !!(b && ZL.unitList(b, id)[0].length); },
  html: id => { const b = ZL.book(), [L, n] = ZL.unitList(b, id); return ZL.html(L, n, b); },
  bind: root => ZL.scan(root)
};
})();
