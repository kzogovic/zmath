/* Trig & Polar Lab bundle: built from src/ by build.py. Edit the files in src/, then run python3 build.py */
(function () {
"use strict";
/* Trig & Polar Lab: shared helpers (math parser, formatting, SVG, routing) */

const PI = Math.PI, TAU = 2 * PI, MN = "−";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mod = (x, m) => ((x % m) + m) % m;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- number formatting ---------- */
function n(x, d = 4) {
  if (x === null || x === undefined || !isFinite(x)) return "undefined";
  let s = (+(+x).toFixed(d)).toString();
  if (s === "-0") s = "0";
  return s.replace("-", MN);
}
function fracPi(x, maxQ = 48) {
  if (!isFinite(x)) return null;
  const r = x / PI;
  for (let q = 1; q <= maxQ; q++) {
    const p = Math.round(r * q);
    if (Math.abs(r * q - p) < 1e-9) {
      if (p === 0) return "0";
      const a = Math.abs(p), sg = p < 0 ? MN : "";
      const num = sg + (a === 1 ? "π" : a + "π");
      return q === 1 ? num : num + "/" + q;
    }
  }
  return null;
}
const radS = (x, d = 4) => fracPi(x) ?? n(x, d);            /* exact multiple of π, else decimal */
const radFull = x => { const f = fracPi(x); return f ? (f === "0" ? "0" : `${f} ≈ ${n(x)}`) : `≈ ${n(x)}`; };
const degS = d => n(d, 3) + "°";
const toDeg = r => r * 180 / PI, toRad = d => d * PI / 180;
function fracS(x) { /* small fractions like 1/2, 3/4 */
  for (let q = 1; q <= 12; q++) { const p = Math.round(x * q); if (Math.abs(x * q - p) < 1e-9) { if (q === 1) return n(p); return (p < 0 ? MN : "") + Math.abs(p) + "/" + q; } }
  return null;
}

function sqrtS(q) { /* √q simplified, q a positive integer */
  let k = 1; for (let i = Math.floor(Math.sqrt(q)); i > 1; i--) if (q % (i * i) === 0) { k = i; break; }
  const m = q / (k * k); return m === 1 ? String(k) : (k === 1 ? "" : k) + "√" + m;
}
function radicalS(R) { if (Math.abs(R - Math.round(R)) < 1e-9) return n(R); const q = R * R; if (Math.abs(q - Math.round(q)) < 1e-9) return sqrtS(Math.round(q)); return n(R, 4); }
/* ---------- exact trig values (any multiple of 15°) ---------- */
const EX = {
  0: { sin: "0", cos: "1", tan: "0", csc: "undefined", sec: "1", cot: "undefined" },
  15: { sin: "(√6 − √2)/4", cos: "(√6 + √2)/4", tan: "2 − √3", csc: "√6 + √2", sec: "√6 − √2", cot: "2 + √3" },
  30: { sin: "1/2", cos: "√3/2", tan: "√3/3", csc: "2", sec: "2√3/3", cot: "√3" },
  45: { sin: "√2/2", cos: "√2/2", tan: "1", csc: "√2", sec: "√2", cot: "1" },
  60: { sin: "√3/2", cos: "1/2", tan: "√3", csc: "2√3/3", sec: "2", cot: "√3/3" },
  75: { sin: "(√6 + √2)/4", cos: "(√6 − √2)/4", tan: "2 + √3", csc: "√6 − √2", sec: "√6 + √2", cot: "2 − √3" },
  90: { sin: "1", cos: "0", tan: "undefined", csc: "1", sec: "undefined", cot: "0" }
};
const FN6 = ["sin", "cos", "tan", "csc", "sec", "cot"];
function tv(fn, x) { /* numeric value with clean undefined */
  const s = Math.sin(x), c = Math.cos(x), z = 1e-12;
  const S = Math.abs(s) < z ? 0 : s, C = Math.abs(c) < z ? 0 : c;
  switch (fn) {
    case "sin": return S; case "cos": return C;
    case "tan": return C === 0 ? NaN : S / C; case "cot": return S === 0 ? NaN : C / S;
    case "sec": return C === 0 ? NaN : 1 / C; case "csc": return S === 0 ? NaN : 1 / S;
  }
}
function refDeg(q) { q = mod(q, 360); return q <= 90 ? q : q <= 180 ? 180 - q : q <= 270 ? q - 180 : 360 - q; }
function exact(fn, deg) {
  const k = Math.round(deg / 15);
  if (Math.abs(deg / 15 - k) > 1e-9) return null;
  const q = mod(k * 15, 360);
  let s = EX[refDeg(q)][fn];
  if (s === "undefined" || s === "0") return s;
  if (tv(fn, toRad(q)) < 0) s = s.includes(" ") ? MN + "(" + s + ")" : MN + s;
  return s;
}
const valS = (fn, x) => { const e = exact(fn, toDeg(x)); const v = tv(fn, x); if (e) return e === "undefined" || /^[−]?\d+$/.test(e) ? e : `${e} ≈ ${n(v)}`; return n(v); };
function quadOf(deg) { const q = mod(deg, 360); if (Math.abs(q) < 1e-9 || Math.abs(q - 360) < 1e-9) return { ax: "the positive x-axis" }; if (Math.abs(q - 90) < 1e-9) return { ax: "the positive y-axis" }; if (Math.abs(q - 180) < 1e-9) return { ax: "the negative x-axis" }; if (Math.abs(q - 270) < 1e-9) return { ax: "the negative y-axis" }; return { q: q < 90 ? 1 : q < 180 ? 2 : q < 270 ? 3 : 4 }; }
const QN = ["", "I", "II", "III", "IV"];

/* ---------- expression parser: + − × ÷ ^, implicit products, sin x, sin^2 x, sin^-1, √ ---------- */
const FUNS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => Math.cos(x) / Math.sin(x),
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, floor: Math.floor
};
const INV = { sin: "arcsin", cos: "arccos", tan: "arctan" };
const CONSTS = { pi: PI, "π": PI, e: Math.E };
const VARS = ["theta", "θ", "x", "t"];
const NAMES = Object.keys(FUNS).concat(Object.keys(CONSTS), VARS).sort((a, b) => b.length - a.length);
function tokenize(src) {
  const s = src.replace(/[−–]/g, "-").replace(/[×·∙]/g, "*").replace(/÷/g, "/").replace(/\*\*/g, "^");
  const T = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) { const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/); if (!m) throw Error("Check the number near “" + s.slice(i, i + 4) + "”"); T.push({ t: "n", v: parseFloat(m[1]) }); i += m[1].length; continue; }
    if (ch === "√") { T.push({ t: "f", v: "sqrt" }); i++; continue; }
    if (/[a-zA-Zθπ]/.test(ch)) {
      const run = s.slice(i).match(/^[a-zA-Zθπ]+/)[0]; let j = 0;
      while (j < run.length) {
        const nm = NAMES.find(w => run.startsWith(w, j));
        if (!nm) throw Error("I don't know “" + run.slice(j) + "”. Use sin, cos, tan, sec, csc, cot, arcsin, sqrt, abs, ln, pi, and the variable θ, t or x.");
        T.push(FUNS[nm] ? { t: "f", v: nm } : CONSTS[nm] !== undefined ? { t: "c", v: CONSTS[nm] } : { t: "x" });
        j += nm.length;
      }
      i += run.length; continue;
    }
    if ("+-*/^(),".includes(ch)) { T.push({ t: "o", v: ch === "," ? ")" : ch }); i++; continue; }
    if (ch === "[" || ch === "{") { T.push({ t: "o", v: "(" }); i++; continue; }
    if (ch === "]" || ch === "}") { T.push({ t: "o", v: ")" }); i++; continue; }
    throw Error("I can't read “" + ch + "”.");
  }
  return T;
}
function compile(src) {
  if (!String(src).trim()) throw Error("Type an expression.");
  const T = tokenize(String(src)); let p = 0;
  const pk = () => T[p], isO = (t, v) => t && t.t === "o" && t.v === v;
  const starts = t => t && (t.t === "n" || t.t === "c" || t.t === "x" || t.t === "f" || isO(t, "("));
  const expect = v => { if (!isO(T[p], v)) throw Error("Missing “" + v + "”."); p++; };
  function expr() { let a = term(); while (isO(pk(), "+") || isO(pk(), "-")) { const o = T[p++].v, b = term(), A = a; a = o === "+" ? x => A(x) + b(x) : x => A(x) - b(x); } return a; }
  function term() {
    let a = unary();
    for (;;) {
      const t = pk();
      if (isO(t, "*") || isO(t, "/")) { p++; const b = unary(), A = a; a = t.v === "*" ? x => A(x) * b(x) : x => A(x) / b(x); }
      else if (starts(t)) { const b = power(), A = a; a = x => A(x) * b(x); }
      else break;
    }
    return a;
  }
  function unary() { if (isO(pk(), "-")) { p++; const a = unary(); return x => -a(x); } if (isO(pk(), "+")) { p++; return unary(); } return power(); }
  function power() { const b = primary(); if (isO(pk(), "^")) { p++; const e = unary(); return x => Math.pow(b(x), e(x)); } return b; }
  function primary() {
    const t = T[p++];
    if (!t) throw Error("The expression ends too early.");
    if (t.t === "n" || t.t === "c") { const v = t.v; return () => v; }
    if (t.t === "x") return x => x;
    if (isO(t, "(")) { const a = expr(); expect(")"); return a; }
    if (t.t === "f") return func(t.v);
    throw Error("Unexpected “" + t.v + "”.");
  }
  function func(name) {
    let ex = null;
    if (isO(pk(), "^")) {
      p++;
      if (isO(pk(), "-") && T[p + 1] && T[p + 1].t === "n" && T[p + 1].v === 1 && INV[name]) { p += 2; name = INV[name]; }
      else ex = primary();
    }
    let arg;
    if (isO(pk(), "(")) { p++; arg = expr(); expect(")"); }
    else {
      if (!starts(pk())) throw Error(name + " needs an input, like " + name + "(x).");
      arg = power();
      while (starts(pk()) && pk().t !== "f") { const b = power(), A = arg; arg = x => A(x) * b(x); }
    }
    const f = FUNS[name], A = arg;
    const g = x => f(A(x));
    return ex ? x => Math.pow(g(x), ex(x)) : g;
  }
  const f = expr();
  if (p < T.length) throw Error("I can't read the part starting at “" + (T[p].v ?? "") + "”.");
  return f;
}
function num(src) { const v = compile(src)(0); if (!isFinite(v)) throw Error("That value is not a real number."); return v; }
function tryNum(src, fb) { try { return num(src); } catch (e) { return fb; } }

/* ---------- angles typed by students ---------- */
function readAngle(text, unit) { /* returns radians */
  const t = String(text).replace(/°/g, "").trim();
  const v = num(t);
  if (/π|pi/i.test(t) || unit === "rad") return v;
  return toRad(v);
}

/* ---------- SVG helpers ---------- */
function svgPt(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function draggable(svg, cb, onEnd) {
  let on = false;
  svg.addEventListener("pointerdown", e => { on = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} cb(svgPt(svg, e), true); e.preventDefault(); });
  svg.addEventListener("pointermove", e => { if (on) { cb(svgPt(svg, e), false); e.preventDefault(); } });
  const off = () => { if (on) { on = false; onEnd && onEnd(); } };
  svg.addEventListener("pointerup", off); svg.addEventListener("pointercancel", off);
}
const L = (x1, y1, x2, y2, st = "#111", w = 1.5, extra = "") => `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${st}" stroke-width="${w}" ${extra}/>`;
const C = (x, y, r, fill = "#111", extra = "") => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" fill="${fill}" ${extra}/>`;
const Tx = (x, y, s, extra = "") => `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" ${extra}>${s}</text>`;
const arrowDefs = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
function pathFrom(pts) { /* pts: [x,y] or null to break */
  let d = "", pen = false;
  for (const q of pts) { if (!q || !isFinite(q[0]) || !isFinite(q[1])) { pen = false; continue; } d += (pen ? "L" : "M") + q[0].toFixed(2) + "," + q[1].toFixed(2); pen = true; }
  return d;
}
function niceStep(x) { const e = Math.pow(10, Math.floor(Math.log10(x))); const f = x / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
/* x-axis tick labels in multiples of π/2 (or π/4 when zoomed in) */
function piTicks(x0, x1, step) { const out = []; const k0 = Math.ceil(x0 / step - 1e-9), k1 = Math.floor(x1 / step + 1e-9); for (let k = k0; k <= k1; k++) out.push(k * step); return out; }

/* ---------- routing ---------- */
const TOOLS = [];          /* {id, name, mount(main)} */
let RAF = [];
function stopAll() { RAF.forEach(id => cancelAnimationFrame(id)); RAF = []; TOOLS.forEach(t => t.stop && t.stop()); }
function anim(fn) { let last = null; const step = ts => { const dt = last === null ? 0 : (ts - last) / 1000; last = ts; if (fn(dt) !== false) { const id = requestAnimationFrame(step); RAF.push(id); } }; RAF.push(requestAnimationFrame(step)); }
function route() {
  stopAll();
  const id = location.hash.slice(1).split("/")[0] || TOOLS[0].id;
  const tool = TOOLS.find(t => t.id === id) || TOOLS[0];
  $$("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.t === tool.id));
  const main = $("#main");
  main.innerHTML = "";
  tool.mount(main);
  document.title = tool.name + " · Trig & Polar Lab · Z-Math";
}
function startLab() {
  $("#tabs").innerHTML = TOOLS.map((t, i) => `<a href="#${t.id}" data-t="${t.id}">${i + 1} · ${t.name}</a>`).join("");
  addEventListener("hashchange", route);
  route();
}

/* Trig & Polar Lab: angles, unit circle, six trig lines, circle → waves */


/* =====================================================================
   1 · ANGLES: standard position, coterminal, reference, arc length
   ===================================================================== */
const AN = { th: toRad(480), unit: "deg", snap: true, r: 5, last: null };
TOOLS.push({
  id: "angles", name: "Angles",
  mount(main) {
    main.innerHTML = `<h2>Angles in standard position</h2>
<p class="lead">Type any angle, positive or negative, in degrees or radians, or drag around the picture (keep going to make more turns). The tool finds the quadrant, coterminal angles, reference angle, arc length and sector area.</p>
<div class="tool">
 <div class="fig"><svg id="anSvg" viewBox="-210 -210 420 420" aria-label="Angle in standard position"></svg><p class="hint">Drag around the center. Each full turn adds 360°.</p></div>
 <div>
  <div class="card soft">
   <div class="ctl"><label>θ = <input type="text" id="anIn" class="wide" style="width:9em"></label>
    <select id="anU"><option value="deg">degrees</option><option value="rad">radians</option></select>
    <button class="pill dark" id="anGo">Show</button></div>
   <div class="ctl"><button class="pill sm" data-st="-1">− 1 turn</button><button class="pill sm" data-st="1">+ 1 turn</button>
    <label class="sub"><input type="checkbox" id="anSnap" checked> snap to 15° while dragging</label></div>
   <div class="ctl sub">Try: ${["480", "−750", "7π/6", "−π/3", "13π/4", "−1110", "2.5 rad", "1 rad"].map(s => `<button class="pill sm" data-ex="${s}">${s}</button>`).join("")}</div>
   <p id="anErr" class="err"></p>
  </div>
  <div id="anOut"></div>
 </div>
</div>`;
    const svg = $("#anSvg");
    const setText = () => { $("#anIn").value = AN.unit === "deg" ? n(toDeg(AN.th), 3) : radS(AN.th); $("#anU").value = AN.unit; };
    const go = () => {
      try { const t = $("#anIn").value; if (/rad/.test(t)) AN.unit = "rad"; else if (/π|pi/i.test(t)) AN.unit = "rad"; else AN.unit = $("#anU").value;
        AN.th = readAngle(t.replace(/rad/, ""), AN.unit); $("#anErr").textContent = ""; draw(); }
      catch (e) { $("#anErr").textContent = e.message; }
    };
    $("#anGo").onclick = go; $("#anIn").onkeydown = e => { if (e.key === "Enter") go(); };
    $("#anU").onchange = () => { AN.unit = $("#anU").value; setText(); draw(); };
    $("#anSnap").onchange = e => AN.snap = e.target.checked;
    $$("[data-st]", main).forEach(b => b.onclick = () => { AN.th += TAU * +b.dataset.st; setText(); draw(); });
    $$("[data-ex]", main).forEach(b => b.onclick = () => { const s = b.dataset.ex; AN.unit = /π|rad/.test(s) ? "rad" : "deg"; $("#anU").value = AN.unit; $("#anIn").value = s.replace(" rad", ""); go(); });
    draggable(svg, (p, first) => {
      const ph = Math.atan2(-p.y, p.x);
      if (first || AN.last === null) {
        /* jump to the clicked direction within the current turn */
        const base = AN.th - mod(AN.th, TAU); let t = base + mod(ph, TAU);
        AN.raw = t; AN.last = ph;
      } else { let d = ph - AN.last; if (d > PI) d -= TAU; if (d < -PI) d += TAU; AN.raw += d; AN.last = ph; }
      AN.th = AN.snap ? Math.round(AN.raw / (PI / 12)) * (PI / 12) : AN.raw;
      setText(); draw();
    }, () => AN.last = null);
    setText(); draw();
    function draw() {
      const th = AN.th, deg = toDeg(th);
      const R = 150, cos = Math.cos(th), sin = Math.sin(th);
      let s = `<defs>${arrowDefs("anA", "#0f7a6c")}</defs>`;
      s += `<circle r="${R}" fill="none" stroke="#e3e3e3" stroke-width="1.2"/>`;
      s += L(-200, 0, 200, 0, "#888", 1) + L(0, -200, 0, 200, "#888", 1);
      [["I", 1, -1], ["II", -1, -1], ["III", -1, 1], ["IV", 1, 1]].forEach(([q, a, b]) => s += Tx(a * 150, b * 165, q, `text-anchor="middle" font-size="18" fill="#bbb" font-weight="600"`));
      /* reference angle wedge */
      const qd = quadOf(deg);
      if (qd.q) {
        const axis = qd.q === 1 || qd.q === 4 ? 0 : PI; const rr = 62;
        const a1 = Math.atan2(sin, cos), a0 = axis;
        let start = a0, end = a1; let diff = mod(end - start, TAU); if (diff > PI) { [start, end] = [end, start]; diff = TAU - diff; }
        const p0 = [rr * Math.cos(start), -rr * Math.sin(start)], p1 = [rr * Math.cos(start + diff), -rr * Math.sin(start + diff)];
        s += `<path d="M0,0 L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${rr},${rr} 0 0 0 ${p1[0].toFixed(1)},${p1[1].toFixed(1)} Z" fill="rgba(194,58,82,.18)" stroke="#c23a52" stroke-width="1.5"/>`;
        const mid = start + diff / 2; s += Tx(84 * Math.cos(mid), -84 * Math.sin(mid) + 5, "θ′", `text-anchor="middle" font-size="17" fill="#c23a52" font-weight="700"`);
      }
      /* rotation spiral */
      const pts = [], turns = Math.abs(th) / TAU, stepN = Math.max(24, Math.min(1400, Math.ceil(Math.abs(th) / 0.03)));
      for (let i = 0; i <= stepN; i++) { const a = th * i / stepN, rr = 28 + 11 * Math.abs(a) / TAU; pts.push([rr * Math.cos(a), -rr * Math.sin(a)]); }
      if (Math.abs(th) > 1e-9) s += `<path d="${pathFrom(pts)}" fill="none" stroke="#0f7a6c" stroke-width="2" marker-end="url(#anA)"/>`;
      /* sides */
      s += L(0, 0, 185, 0, "#111", 3);
      s += L(0, 0, 185 * cos, -185 * sin, "#0f7a6c", 3.5);
      s += C(R * cos, -R * sin, 9, "#0f7a6c", `stroke="#fff" stroke-width="2.5"`);
      s += Tx(190, 18, "initial side", `text-anchor="end" font-size="13" fill="#555"`);
      s += Tx(186 * cos + (cos >= 0 ? 4 : -4), -186 * sin + (sin > 0 ? -6 : 16), "terminal side", `text-anchor="${cos >= 0 ? "end" : "start"}" font-size="13" fill="#0f7a6c"`);
      s += Tx(0, 205, `θ = ${degS(deg)}${turns > 1 ? ` · ${n(turns, 2)} turns` : ""}`, `text-anchor="middle" font-size="17" font-weight="600"`);
      svg.innerHTML = s;
      out();
    }
    function out() {
      const th = AN.th, deg = toDeg(th), qd = quadOf(deg);
      const p360 = mod(deg, 360), p2 = mod(th, TAU);
      const where = qd.q ? `Quadrant ${QN[qd.q]}` : `on ${qd.ax} (a quadrantal angle)`;
      const dir = Math.abs(th) < 1e-12 ? "no rotation" : th > 0 ? "counterclockwise (positive angle)" : "clockwise (negative angle)";
      const k0 = Math.round((deg - p360) / 360);
      const stepsTxt = k0 === 0 ? `${degS(deg)} is already between 0° and 360°.` : k0 > 0 ? `${degS(deg)} − ${k0}·360° = ${degS(p360)}` : `${degS(deg)} + ${-k0}·360° = ${degS(p360)}`;
      const chips = [-2, -1, 1, 2].map(k => `<span class="chip">${degS(deg + 360 * k)} · ${radS(th + TAU * k)}</span>`).join("");
      let ref = "";
      if (qd.q) {
        const r = refDeg(p360);
        const rule = [null, `θ′ = θ = ${degS(p360)}`, `θ′ = 180° − ${degS(p360)} = ${degS(r)}`, `θ′ = ${degS(p360)} − 180° = ${degS(r)}`, `θ′ = 360° − ${degS(p360)} = ${degS(r)}`][qd.q];
        const ruleR = [null, "θ′ = θ", "θ′ = π − θ", "θ′ = θ − π", "θ′ = 2π − θ"][qd.q];
        ref = `<div class="card"><h3>Reference angle θ′</h3><p style="margin:0">The acute angle between the terminal side and the <b>x-axis</b> (never the y-axis).</p>
          <p class="big" style="margin:4px 0">θ′ = ${degS(r)} = ${radS(toRad(r))}</p>
          <p style="margin:0">Use the coterminal angle ${degS(p360)} in Quadrant ${QN[qd.q]}: ${rule}. In radians: ${ruleR}.</p></div>`;
      } else ref = `<div class="card"><h3>Reference angle</h3><p style="margin:0">The terminal side lies on an axis, so this is a <b>quadrantal angle</b>. Read its values straight from the points (1, 0), (0, 1), (−1, 0), (0, −1).</p></div>`;
      const sg = qd.q ? ["", "All six functions are positive.", "Only sin and csc are positive.", "Only tan and cot are positive.", "Only cos and sec are positive."][qd.q] : "";
      const vals = ["sin", "cos", "tan"].map(f => `<tr><th>${f} θ</th><td>${valS(f, th)}</td></tr>`).join("");
      const r = AN.r, s = r * Math.abs(th), A = 0.5 * r * r * Math.abs(th);
      let extra = "";
      if (deg > 0 && deg < 90) extra += `<p style="margin:2px 0">Complement: 90° − ${degS(deg)} = <b>${degS(90 - deg)}</b></p>`;
      if (deg > 0 && deg < 180) extra += `<p style="margin:2px 0">Supplement: 180° − ${degS(deg)} = <b>${degS(180 - deg)}</b></p>`;
      $("#anOut").innerHTML = `
<div class="card"><h3>Measure</h3><div class="kv"><b>Degrees</b><span class="big">${degS(deg)}</span><b>Radians</b><span class="big">${radFull(th)}</span>
<b>Direction</b><span>${dir}</span><b>Turns</b><span>${n(Math.abs(deg) / 360, 3)} of a full turn</span><b>Ends in</b><span>${where}</span></div>
<p class="sub" style="margin:6px 0 0">Degrees → radians: multiply by π/180. Radians → degrees: multiply by 180/π.</p>${extra}</div>
<div class="card"><h3>Coterminal angles</h3><p style="margin:0 0 4px">Same terminal side, different number of turns: add or subtract 360° (2π).</p>
<p style="margin:0 0 6px">Between 0° and 360°: <b>${degS(p360)}</b> = <b>${radS(p2)}</b> <span class="sub">(${stepsTxt})</span></p>
<div class="chips">${chips}</div><p style="margin:6px 0 0">All of them: <b>${degS(p360)} + 360°·k</b> or <b>${radS(p2)} + 2πk</b>, k any integer.</p></div>
${ref}
<div class="card"><h3>Trig values</h3><table class="v">${vals}</table><p class="sub" style="margin:4px 0 0">${sg} Same reference angle, so the same size values; the quadrant decides the sign.</p></div>
<div class="card"><h3>Arc length and sector area</h3><div class="ctl"><label>radius r = <input type="number" id="anR" value="${r}" step="0.5" style="width:6em"></label></div>
<p style="margin:2px 0">s = r·|θ| = ${n(r, 3)} · ${radS(Math.abs(th))} = <b>${n(s)}</b></p>
<p style="margin:2px 0">A = ½·r²·|θ| = ½ · ${n(r * r, 3)} · ${radS(Math.abs(th))} = <b>${n(A)}</b></p>
<p class="sub" style="margin:2px 0 0">θ must be in radians for both formulas.</p></div>`;
      $("#anR").oninput = e => { const v = parseFloat(e.target.value); if (isFinite(v) && v > 0) { AN.r = v; out(); $("#anR").focus(); } };
    }
  }
});

/* =====================================================================
   2 · UNIT CIRCLE (+ quiz)
   ===================================================================== */
const UC = { deg: 30, snap: "std", lab: "both", tan: false, spin: false, quiz: null, score: [0, 0], streak: 0 };
const STD = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
TOOLS.push({
  id: "unit", name: "Unit Circle",
  stop() { UC.spin = false; },
  mount(main) {
    main.innerHTML = `<h2>The unit circle</h2>
<p class="lead">Every point on the unit circle is (cos θ, sin θ). Drag the point, step through the special angles, or take the quiz.</p>
<div class="tool">
 <div class="fig"><svg id="ucSvg" viewBox="-235 -235 470 470" aria-label="Unit circle"></svg><p class="hint">Drag the point around the circle.</p></div>
 <div>
  <div class="card soft">
   <div class="ctl"><button class="pill sm" id="ucM">◀ −</button><button class="pill sm" id="ucP">+ ▶</button><button class="pill sm teal" id="ucSpin">▶ Spin</button>
    <label class="sub">snap <select id="ucSnap"><option value="std">16 special angles</option><option value="15">every 15°</option><option value="free">free</option></select></label></div>
   <div class="ctl"><label class="sub">labels <select id="ucLab"><option value="both">degrees + radians</option><option value="deg">degrees</option><option value="rad">radians</option><option value="xy">coordinates</option><option value="none">none (practice)</option></select></label>
    <label class="sub"><input type="checkbox" id="ucTan"> tangent line x = 1</label>
    <button class="pill sm dark" id="ucQ">Quiz me</button></div>
  </div>
  <div id="ucQuiz"></div>
  <div id="ucOut"></div>
 </div>
</div>`;
    const svg = $("#ucSvg");
    $("#ucSnap").value = UC.snap; $("#ucLab").value = UC.lab; $("#ucTan").checked = UC.tan;
    const stepA = () => UC.snap === "std" ? null : UC.snap === "15" ? 15 : 5;
    const move = d => { UC.spin = false; $("#ucSpin").textContent = "▶ Spin";
      if (UC.snap === "std") { const q = mod(UC.deg, 360); let i = STD.findIndex(a => Math.abs(a - q) < 1e-6); if (i < 0) i = STD.findIndex(a => a > q) - (d > 0 ? 1 : 0); UC.deg = STD[mod(i + d, 16)]; }
      else UC.deg = mod(Math.round((UC.deg + d * stepA()) / stepA()) * stepA(), 360);
      draw(); };
    $("#ucM").onclick = () => move(-1); $("#ucP").onclick = () => move(1);
    $("#ucSnap").onchange = e => { UC.snap = e.target.value; draw(); };
    $("#ucLab").onchange = e => { UC.lab = e.target.value; draw(); };
    $("#ucTan").onchange = e => { UC.tan = e.target.checked; draw(); };
    $("#ucSpin").onclick = () => {
      UC.spin = !UC.spin; $("#ucSpin").textContent = UC.spin ? "■ Stop" : "▶ Spin";
      if (UC.spin) anim(dt => { if (!UC.spin) return false; UC.deg = mod(UC.deg + 40 * dt, 360); draw(true); });
      else { if (UC.snap !== "free") snapNow(); draw(); }
    };
    const snapNow = () => { if (UC.snap === "std") { let best = 0, bd = 1e9; STD.forEach(a => { const d = Math.abs(mod(UC.deg - a + 180, 360) - 180); if (d < bd) { bd = d; best = a; } }); UC.deg = best; } else if (UC.snap === "15") UC.deg = mod(Math.round(UC.deg / 15) * 15, 360); };
    draggable(svg, p => { UC.spin = false; $("#ucSpin").textContent = "▶ Spin"; UC.deg = mod(toDeg(Math.atan2(-p.y, p.x)), 360); if (UC.snap === "free") UC.deg = Math.round(UC.deg); else snapNow(); draw(); });
    $("#ucQ").onclick = newQ;
    draw(); if (UC.quiz) showQ();
    function draw(fast) {
      const R = 150, th = toRad(UC.deg), c = Math.cos(th), s0 = Math.sin(th), X = R * c, Y = -R * s0;
      let s = `<circle r="${R}" fill="none" stroke="#111" stroke-width="2"/>` + L(-225, 0, 225, 0, "#999", 1) + L(0, -225, 0, 225, "#999", 1);
      const showAll = UC.snap === "15" ? [...Array(24).keys()].map(i => i * 15) : STD;
      showAll.forEach(a => { const t = toRad(a); s += C(R * Math.cos(t), -R * Math.sin(t), STD.includes(a) ? 4 : 2.5, STD.includes(a) ? "#111" : "#888"); });
      if (UC.lab !== "none") STD.forEach(a => {
        const t = toRad(a), cx = Math.cos(t), cy = Math.sin(t), rr = UC.lab === "xy" ? 190 : 186;
        const x = rr * cx, y = -rr * cy, anc = Math.abs(cx) < 0.2 ? "middle" : cx > 0 ? "start" : "end";
        const shift = UC.lab === "xy" ? (cx > 0.2 ? -28 : cx < -0.2 ? 28 : 0) : 0;
        let l1 = "", l2 = "";
        if (UC.lab === "both") { l1 = a + "°"; l2 = radS(t); }
        if (UC.lab === "deg") l1 = a + "°"; if (UC.lab === "rad") l1 = radS(t);
        if (UC.lab === "xy") { l1 = `(${exact("cos", a)}, ${exact("sin", a)})`; }
        const fs = UC.lab === "xy" ? 11 : 13;
        s += Tx(x + shift, y + (l2 ? -2 : 4), esc(l1), `text-anchor="${anc}" font-size="${fs}" fill="#333"`);
        if (l2) s += Tx(x + shift, y + 13, l2, `text-anchor="${anc}" font-size="12" fill="#0f7a6c"`);
      });
      /* angle arc */
      const ar = 28, large = UC.deg > 180 ? 1 : 0;
      if (UC.deg > 0.5) s += `<path d="M${ar},0 A${ar},${ar} 0 ${large} 0 ${(ar * c).toFixed(1)},${(-ar * s0).toFixed(1)}" fill="none" stroke="#0f7a6c" stroke-width="2"/>`;
      if (UC.tan && Math.abs(c) > 0.02) { const tn = s0 / c, ty = clamp(-R * tn, -230, 230); s += L(R, -230, R, 230, "#e0c9a6", 1.2) + L(0, 0, R, ty, "#b45309", 1.5, `stroke-dasharray="5 4"`) + L(R, 0, R, ty, "#b45309", 4) + Tx(R + 6, ty / 2, "tan θ", `font-size="14" fill="#b45309" font-weight="700"`); }
      s += L(0, 0, X, 0, "#1f4fd1", 4) + L(X, 0, X, Y, "#c23a52", 4) + L(0, 0, X, Y, "#111", 2.5);
      if (!fast) { s += Tx(X / 2, c * s0 >= 0 && s0 >= 0 ? 18 : -8, "cos θ", `text-anchor="middle" font-size="14" fill="#1f4fd1" font-weight="700"`) + Tx(X + (c >= 0 ? 6 : -6), Y / 2, "sin θ", `text-anchor="${c >= 0 ? "start" : "end"}" font-size="14" fill="#c23a52" font-weight="700"`); }
      s += C(X, Y, 10, "#0f7a6c", `stroke="#fff" stroke-width="3" style="cursor:grab"`);
      const ex = UC.deg % 15 === 0 ? `(${exact("cos", UC.deg)}, ${exact("sin", UC.deg)})` : `(${n(c, 3)}, ${n(s0, 3)})`;
      s += Tx(0, 230, esc(ex), `text-anchor="middle" font-size="15" font-weight="700"`);
      svg.innerHTML = s;
      if (!fast || Math.random() < 0.25) out();
    }
    function out() {
      const deg = UC.deg, th = toRad(deg), qd = quadOf(deg);
      const rows = FN6.map(f => { const e = deg % 15 === 0 ? exact(f, deg) : null, v = tv(f, th); return `<tr><th>${f} θ</th><td><b>${e ?? n(v)}</b></td><td class="mute">${isFinite(v) ? "≈ " + n(v) : ""}</td></tr>`; }).join("");
      const q = qd.q || 0;
      $("#ucOut").innerHTML = `<div class="card"><div class="kv"><b>θ</b><span class="big">${degS(deg)} = ${radS(th)}</span><b>Where</b><span>${q ? "Quadrant " + QN[q] : "on " + quadOf(deg).ax}</span>${q ? `<b>Reference</b><span>${degS(refDeg(deg))} = ${radS(toRad(refDeg(deg)))}</span>` : ""}</div>
<table class="v" style="margin-top:6px">${rows}</table></div>
<div class="card"><h3>Signs: “All Students Take Calculus”</h3><div class="astc"><div class="${q === 2 ? "on" : ""}">II · <b>S</b>in, csc +</div><div class="${q === 1 ? "on" : ""}">I · <b>A</b>ll +</div><div class="${q === 3 ? "on" : ""}">III · <b>T</b>an, cot +</div><div class="${q === 4 ? "on" : ""}">IV · <b>C</b>os, sec +</div></div></div>
<div class="card note"><h3>Pattern to remember</h3><p style="margin:0">sin of 0°, 30°, 45°, 60°, 90° is √0/2, √1/2, √2/2, √3/2, √4/2, that is 0, 1/2, √2/2, √3/2, 1. Cosine is the same list backwards. Then tan = sin/cos, csc = 1/sin, sec = 1/cos, cot = cos/sin.</p></div>`;
    }
    function newQ() {
      const fns = ["sin", "cos", "tan", "sin", "cos", "tan", "csc", "sec", "cot"], f = fns[Math.floor(Math.random() * fns.length)];
      let a = STD[Math.floor(Math.random() * 16)]; const r = Math.random(); let shown = a;
      if (r < 0.2) shown = a - 360; else if (r < 0.3) shown = a + 360;
      const useRad = Math.random() < 0.6;
      const ans = exact(f, a);
      const pool = [...new Set(STD.map(b => exact(f, b)))].filter(x => x !== ans);
      pool.sort(() => Math.random() - 0.5);
      const ch = [ans, ...pool.slice(0, 3)].sort(() => Math.random() - 0.5);
      UC.quiz = { f, a, shown, useRad, ans, ch, done: false };
      showQ();
    }
    function showQ() {
      const Q = UC.quiz, label = Q.useRad ? radS(toRad(Q.shown)) : Q.shown + "°";
      $("#ucQuiz").innerHTML = `<div class="card note"><h3>Quiz · ${UC.score[0]}/${UC.score[1]} correct${UC.streak > 1 ? ` · streak ${UC.streak} 🔥` : ""}</h3>
<p class="big" style="margin:2px 0">Find ${Q.f}(${label})</p><div class="ctl">${Q.ch.map(c => `<button class="pill" data-a="${esc(c)}">${esc(c)}</button>`).join("")}</div><p id="ucFb" style="margin:4px 0 0"></p>
<div class="ctl"><button class="pill sm teal" id="ucNext">Next question →</button><button class="pill sm" id="ucQx">Close quiz</button></div></div>`;
      $$("[data-a]", $("#ucQuiz")).forEach(b => b.onclick = () => {
        if (Q.done) return; Q.done = true; const ok = b.dataset.a === Q.ans; UC.score[1]++; if (ok) { UC.score[0]++; UC.streak++; } else UC.streak = 0;
        $$("[data-a]", $("#ucQuiz")).forEach(x => { if (x.dataset.a === Q.ans) x.classList.add("ok"); else if (x === b) x.classList.add("bad"); });
        const ra = refDeg(Q.a), qd = quadOf(Q.a);
        const why = qd.q ? `Coterminal angle ${Q.a}° is in Quadrant ${QN[qd.q]}, reference angle ${ra}°. ${Q.f}(${ra}°) = ${exact(Q.f, ra)}; in Quadrant ${QN[qd.q]} ${Q.f} is ${tv(Q.f, toRad(Q.a)) > 0 ? "positive" : "negative"}.` : `Coterminal angle ${Q.a}° is on ${qd.ax}: the point is (${exact("cos", Q.a)}, ${exact("sin", Q.a)}).`;
        $("#ucFb").innerHTML = (ok ? `<b style="color:#1f8a3a">Correct!</b> ` : `<b class="err">Not quite.</b> The answer is <b>${esc(Q.ans)}</b>. `) + why;
        UC.deg = Q.a; draw();
      });
      $("#ucNext").onclick = newQ; $("#ucQx").onclick = () => { UC.quiz = null; $("#ucQuiz").innerHTML = ""; };
    }
  }
});

/* =====================================================================
   3 · SIX TRIG LINES (geometric meaning of all six functions)
   ===================================================================== */
const SX = { deg: 40, show: { sin: 1, cos: 1, tan: 1, cot: 1, sec: 1, csc: 1 } };
const COL6 = { sin: "#c23a52", cos: "#1f4fd1", tan: "#b45309", cot: "#6b3fa0", sec: "#1f8a3a", csc: "#0f7a6c" };
TOOLS.push({
  id: "six", name: "Six Trig Lines",
  mount(main) {
    main.innerHTML = `<h2>All six trig functions as lengths</h2>
<p class="lead">Draw the tangent line to the unit circle at P. It cuts the x-axis at sec θ and the y-axis at csc θ. Along that tangent line, the piece from P to the x-axis is tan θ and the piece from P to the y-axis is cot θ. Drag P and watch which values blow up.</p>
<div class="tool">
 <div class="fig"><svg id="sxSvg" viewBox="-260 -260 520 520" aria-label="Six trig lines"></svg><p class="hint">Drag the point P.</p></div>
 <div><div class="card soft"><div class="ctl">${FN6.map(f => `<label><input type="checkbox" data-sh="${f}" ${SX.show[f] ? "checked" : ""}><span class="sw" style="background:${COL6[f]}"></span>${f}</label>`).join("")}</div>
 <div class="ctl"><label>θ = <input type="number" id="sxIn" step="1" style="width:6em">°</label><button class="pill sm" data-q="30">30°</button><button class="pill sm" data-q="45">45°</button><button class="pill sm" data-q="60">60°</button><button class="pill sm" data-q="120">120°</button><button class="pill sm" data-q="210">210°</button></div></div>
 <div id="sxOut"></div></div>
</div>`;
    const svg = $("#sxSvg");
    $$("[data-sh]", main).forEach(b => b.onchange = () => { SX.show[b.dataset.sh] = b.checked; draw(); });
    $$("[data-q]", main).forEach(b => b.onclick = () => { SX.deg = +b.dataset.q; draw(); });
    $("#sxIn").oninput = e => { const v = parseFloat(e.target.value); if (isFinite(v)) { SX.deg = mod(v, 360); draw(true); } };
    draggable(svg, p => { SX.deg = mod(Math.round(toDeg(Math.atan2(-p.y, p.x))), 360); draw(); });
    draw();
    function draw(keepInput) {
      const R = 110, th = toRad(SX.deg), c = Math.cos(th), s0 = Math.sin(th);
      const P = [R * c, -R * s0];
      let s = `<defs><clipPath id="sxClip"><rect x="-258" y="-258" width="516" height="516"/></clipPath></defs><g clip-path="url(#sxClip)">`;
      s += L(-260, 0, 260, 0, "#999", 1) + L(0, -260, 0, 260, "#999", 1) + `<circle r="${R}" fill="none" stroke="#111" stroke-width="2"/>`;
      const big = 4000;
      /* tangent line at P: direction (-sin, cos) */
      s += L(P[0] + big * s0, P[1] + big * c, P[0] - big * s0, P[1] - big * c, "#ccc", 1.2);
      const ok = v => isFinite(v) && Math.abs(v) < 60;
      const sec = 1 / c, csc = 1 / s0;
      if (SX.show.cos) s += L(0, 0, R * c, 0, COL6.cos, 5);
      if (SX.show.sin) s += L(R * c, 0, P[0], P[1], COL6.sin, 5);
      if (SX.show.sec && ok(sec)) s += L(0, 7, R * sec, 7, COL6.sec, 4);
      if (SX.show.csc && ok(csc)) s += L(-7, 0, -7, -R * csc, COL6.csc, 4);
      if (SX.show.tan && ok(sec)) s += L(P[0], P[1], R * sec, 0, COL6.tan, 4);
      if (SX.show.cot && ok(csc)) s += L(P[0], P[1], 0, -R * csc, COL6.cot, 4);
      s += L(0, 0, P[0], P[1], "#111", 2) + "</g>";
      const lab = (f, x, y, anc = "middle") => SX.show[f] ? Tx(clamp(x, -250, 250), clamp(y, -248, 252), f, `text-anchor="${anc}" font-size="15" font-weight="700" fill="${COL6[f]}" paint-order="stroke" stroke="#fff" stroke-width="4"`) : "";
      s += lab("cos", R * c / 2, s0 >= 0 ? 18 : -10) + lab("sin", R * c + (c >= 0 ? 8 : -8), P[1] / 2, c >= 0 ? "start" : "end");
      if (ok(sec)) s += lab("sec", R * sec / 2, 26) + lab("tan", (P[0] + R * sec) / 2 + 10 * s0, P[1] / 2 - 8 * c);
      if (ok(csc)) s += lab("csc", -12, -R * csc / 2, "end") + lab("cot", P[0] / 2 + 10 * s0, (P[1] - R * csc) / 2 - 10 * c);
      s += C(P[0], P[1], 9, "#111", `stroke="#fff" stroke-width="3"`) + Tx(P[0] + 12, P[1] - 10, "P", `font-size="17" font-weight="700"`);
      s += Tx(-250, -240, `θ = ${SX.deg}°`, `font-size="17" font-weight="700"`);
      svg.innerHTML = s;
      if (!keepInput) $("#sxIn").value = SX.deg;
      const v = f => tv(f, th);
      $("#sxOut").innerHTML = `<div class="card"><table class="v">${FN6.map(f => `<tr><th><span class="sw" style="background:${COL6[f]}"></span>${f} θ</th><td><b>${SX.deg % 15 === 0 ? exact(f, SX.deg) : n(v(f))}</b></td><td class="mute">${!isFinite(v(f)) ? "the segment would be infinitely long" : SX.deg % 15 === 0 ? "≈ " + n(v(f)) : ""}</td></tr>`).join("")}</table>
<p class="sub" style="margin:4px 0 0">A negative value means the segment points the “wrong” way (left of the origin, or below it).</p></div>
<div class="card"><h3>Pythagorean identities, live</h3>
<p style="margin:2px 0">sin²θ + cos²θ = ${n(v("sin") ** 2, 4)} + ${n(v("cos") ** 2, 4)} = <b>${n(v("sin") ** 2 + v("cos") ** 2, 4)}</b> <span class="sub">(the small right triangle, hypotenuse 1)</span></p>
<p style="margin:2px 0">1 + tan²θ = ${isFinite(v("tan")) ? `<b>${n(1 + v("tan") ** 2)}</b> = sec²θ = <b>${n(v("sec") ** 2)}</b>` : "undefined here"} <span class="sub">(triangle O, P, sec point)</span></p>
<p style="margin:2px 0">1 + cot²θ = ${isFinite(v("cot")) ? `<b>${n(1 + v("cot") ** 2)}</b> = csc²θ = <b>${n(v("csc") ** 2)}</b>` : "undefined here"} <span class="sub">(triangle O, P, csc point)</span></p></div>
<div class="card note"><h3>Why the names?</h3><p style="margin:0">The <b>tan</b>gent segment really is tangent to the circle, and the <b>sec</b>ant line OX really cuts (Latin <i>secare</i>) through the circle. The “co-” functions are the same lengths for the <b>co</b>mplementary angle 90° − θ.</p></div>`;
    }
  }
});

/* =====================================================================
   4 · CIRCLE → WAVES
   ===================================================================== */
const WV = { th: 1, f: "sin", play: false, all: false };
TOOLS.push({
  id: "waves", name: "Circle → Waves",
  stop() { WV.play = false; },
  mount(main) {
    main.innerHTML = `<h2>From the unit circle to the graphs</h2>
<p class="lead">As the point travels around the circle, its height is sin θ and its left-right position is cos θ. Unroll the angle onto the θ-axis and the waves appear. On the line x = 1, tan θ is the slope of the radius.</p>
<div class="tool wide">
 <div class="fig"><svg id="wvSvg" viewBox="0 0 960 360" aria-label="Unit circle and graph"></svg></div>
 <div class="card soft"><div class="ctl"><label>graph <select id="wvF"><option value="sin">y = sin θ</option><option value="cos">y = cos θ</option><option value="tan">y = tan θ</option></select></label>
  <button class="pill teal" id="wvPlay">▶ Play</button><input type="range" id="wvR" min="0" max="${TAU}" step="0.001" style="width:min(100%,360px)">
  <label class="sub"><input type="checkbox" id="wvAll"> show all three graphs</label></div><div id="wvOut"></div></div>
</div>`;
    $("#wvF").value = WV.f; $("#wvAll").checked = WV.all;
    $("#wvF").onchange = e => { WV.f = e.target.value; draw(); };
    $("#wvAll").onchange = e => { WV.all = e.target.checked; draw(); };
    $("#wvR").oninput = e => { WV.th = +e.target.value; WV.play = false; $("#wvPlay").textContent = "▶ Play"; draw(); };
    $("#wvPlay").onclick = () => { WV.play = !WV.play; $("#wvPlay").textContent = WV.play ? "■ Pause" : "▶ Play"; if (WV.play) anim(dt => { if (!WV.play) return false; WV.th += dt * 0.9; if (WV.th > TAU) WV.th -= TAU; draw(); }); };
    const svg = $("#wvSvg");
    draggable(svg, p => { if (p.x < 290) { WV.th = mod(Math.atan2(-(p.y - 180), p.x - 150), TAU); } else { WV.th = clamp((p.x - 320) / 600 * TAU, 0, TAU); } WV.play = false; $("#wvPlay").textContent = "▶ Play"; draw(); });
    draw();
    function draw() {
      const cx = 150, cy = 180, R = 100, gx0 = 320, gw = 600, gy = 180;
      const th = WV.th, c = Math.cos(th), s0 = Math.sin(th);
      const X = t => gx0 + t / TAU * gw, Y = v => gy - v * R;
      let s = "";
      /* graph grid */
      piTicks(0, TAU, PI / 2).forEach(t => { s += L(X(t), 20, X(t), 340, "#eee", 1) + Tx(X(t), 356, radS(t), `text-anchor="middle" font-size="14" fill="#555"`); });
      [-1, 1].forEach(v => { s += L(gx0, Y(v), gx0 + gw, Y(v), "#eee", 1) + Tx(gx0 - 6, Y(v) + 5, v === 1 ? "1" : MN + "1", `text-anchor="end" font-size="14" fill="#555"`); });
      s += L(gx0, gy, gx0 + gw + 10, gy, "#999", 1.2) + L(gx0, 15, gx0, 345, "#999", 1.2);
      const fns = WV.all ? ["sin", "cos", "tan"] : [WV.f];
      const col = { sin: "#c23a52", cos: "#1f4fd1", tan: "#b45309" };
      fns.forEach(f => {
        const all = [], done = [];
        for (let i = 0; i <= 600; i++) { const t = i / 600 * TAU, v = f === "sin" ? Math.sin(t) : f === "cos" ? Math.cos(t) : Math.tan(t); const q = Math.abs(v) > 3.2 ? null : [X(t), Y(v)]; all.push(q); if (t <= th) done.push(q); }
        s += `<path d="${pathFrom(all)}" fill="none" stroke="${col[f]}" stroke-opacity=".22" stroke-width="2"/><path d="${pathFrom(done)}" fill="none" stroke="${col[f]}" stroke-width="3.2"/>`;
      });
      if (fns.includes("tan")) [PI / 2, 3 * PI / 2].forEach(t => s += L(X(t), 15, X(t), 345, "#b45309", 1, `stroke-dasharray="5 5"`));
      /* circle */
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#111" stroke-width="2"/>` + L(cx - 125, cy, cx + 125, cy, "#999", 1) + L(cx, cy - 125, cx, cy + 125, "#999", 1);
      const Px = cx + R * c, Py = cy - R * s0;
      const ar = 22; s += `<path d="M${cx + ar},${cy} A${ar},${ar} 0 ${th > PI ? 1 : 0} 0 ${cx + ar * c},${cy - ar * s0}" fill="none" stroke="#0f7a6c" stroke-width="2"/>`;
      s += L(cx, cy, Px, Py, "#111", 2);
      const f = WV.f;
      if (fns.includes("sin")) s += L(Px, cy, Px, Py, col.sin, 4) + L(Px, Py, X(th), Y(s0), col.sin, 1, `stroke-dasharray="4 4"`) + C(X(th), Y(s0), 6, col.sin);
      if (fns.includes("cos")) s += L(cx, cy, Px, cy, col.cos, 4) + L(X(th), gy, X(th), Y(c), col.cos, 4) + C(X(th), Y(c), 6, col.cos);
      if (fns.includes("tan")) { s += L(cx + R, cy - 160, cx + R, cy + 160, "#e0c9a6", 1); if (Math.abs(c) > 0.03) { const tn = s0 / c; if (Math.abs(tn) < 3.2) { s += L(cx, cy, cx + R, cy - R * tn, col.tan, 1.5, `stroke-dasharray="4 3"`) + L(cx + R, cy, cx + R, cy - R * tn, col.tan, 4) + L(cx + R, cy - R * tn, X(th), Y(tn), col.tan, 1, `stroke-dasharray="4 4"`) + C(X(th), Y(tn), 6, col.tan); } } }
      s += C(Px, Py, 8, "#0f7a6c", `stroke="#fff" stroke-width="2.5"`);
      s += L(X(th), 20, X(th), 340, "#0f7a6c", 1, `stroke-opacity=".5"`);
      s += Tx(20, 30, `θ = ${radS(th, 2)}${fracPi(th) ? "" : ""} (${n(toDeg(th), 1)}°)`, `font-size="17" font-weight="700"`);
      svg.innerHTML = s;
      $("#wvR").value = th;
      const v = tv(f, th);
      const facts = { sin: "Period 2π, amplitude 1, range [−1, 1]. Zeros at 0, π, 2π. Max 1 at π/2, min −1 at 3π/2. Odd function: sin(−θ) = −sin θ.", cos: "Period 2π, amplitude 1, range [−1, 1]. Zeros at π/2, 3π/2. Max 1 at 0 and 2π, min −1 at π. Even function: cos(−θ) = cos θ. It is sin shifted left by π/2.", tan: "Period π, no amplitude, range all real numbers. Zeros at 0, π, 2π. Vertical asymptotes where cos θ = 0: θ = π/2 + kπ. Odd function." };
      $("#wvOut").innerHTML = `<p style="margin:6px 0 2px"><b>${f} θ = ${isFinite(v) ? n(v) : "undefined"}</b> at θ = ${radS(th, 3)}</p><p class="sub" style="margin:0">${facts[f]}</p>`;
    }
  }
});

/* Trig & Polar Lab: transformations, inverse trig, trig equations, triangle solver */


/* =====================================================================
   5 · TRANSFORMATIONS  y = A·f(B(x − C)) + D   (+ match-the-graph challenge)
   ===================================================================== */
const TR = { f: "sin", A: "2", B: "2", C: "π/4", D: "1", target: null, won: false };
const TRR = { A: [-4, 4, 0.25], B: [0.25, 4, 0.25], C: [-TAU, TAU, PI / 12], D: [-4, 4, 0.5] };
const F6 = { sin: Math.sin, cos: Math.cos, tan: Math.tan, csc: x => 1 / Math.sin(x), sec: x => 1 / Math.cos(x), cot: x => Math.cos(x) / Math.sin(x) };
function fv(k, v) { if (k === "C" || k === "B") { const f = fracPi(v, 12); if (f) return f; } return fracS(v) ?? n(v, 3); }
function eqS(f, As, Bs, Cc, D) {
  As = String(As).replace("-", MN); Bs = String(Bs);
  const a = As === "1" ? "" : As === MN + "1" ? MN : esc(As) + "·";
  const inner = (Bs === "1" ? "" : esc(Bs)) + (Math.abs(Cc) < 1e-12 ? "x" : `(x ${Cc > 0 ? "−" : "+"} ${radS(Math.abs(Cc))})`);
  const d = Math.abs(D) < 1e-12 ? "" : ` ${D > 0 ? "+" : "−"} ${fracS(Math.abs(D)) ?? n(Math.abs(D))}`;
  return `y = ${a}${f}(${inner})${d}`;
}
TOOLS.push({
  id: "transform", name: "Transformations",
  mount(main) {
    main.innerHTML = `<h2>Graphing y = A·f(B(x − C)) + D</h2>
<p class="lead">Move the sliders or type exact values such as <code>π/3</code> or <code>1/2</code>. The dashed grey curve is the parent graph. Then try <b>Match the graph</b>.</p>
<div class="tool wide">
 <div class="fig"><svg id="trSvg" viewBox="0 0 960 420" aria-label="Transformed trig graph"></svg></div>
 <div class="tool" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
  <div class="card soft">
   <div class="ctl"><label>f = <select id="trF">${FN6.map(f => `<option>${f}</option>`).join("")}</select></label>
    <button class="pill dark" id="trCh">🎯 Match the graph</button><button class="pill sm" id="trRs">Reset</button></div>
   ${["A", "B", "C", "D"].map(k => `<div class="ctl"><b style="width:1.3em">${k}</b><input type="range" id="trS${k}" min="${TRR[k][0]}" max="${TRR[k][1]}" step="${TRR[k][2]}"><input type="text" id="trT${k}" style="width:6.5em"><span class="sub">${{ A: "stretch / flip", B: "squeeze (period)", C: "shift right", D: "shift up" }[k]}</span></div>`).join("")}
   <p id="trErr" class="err"></p><div id="trChal"></div>
  </div>
  <div id="trOut"></div>
 </div>
</div>`;
    $("#trF").value = TR.f;
    $("#trF").onchange = e => { TR.f = e.target.value; draw(); };
    ["A", "B", "C", "D"].forEach(k => {
      $("#trS" + k).oninput = e => { TR[k] = fv(k, +e.target.value); $("#trT" + k).value = TR[k]; draw(); };
      $("#trT" + k).onchange = e => { TR[k] = e.target.value; draw(); };
      $("#trT" + k).onkeydown = e => { if (e.key === "Enter") { TR[k] = e.target.value; draw(); } };
    });
    $("#trRs").onclick = () => { Object.assign(TR, { A: "1", B: "1", C: "0", D: "0" }); draw(); };
    $("#trCh").onclick = () => {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      TR.target = { f: pick(["sin", "cos"]), A: pick([1, 2, 3, -1, -2, 0.5, 1.5, -3]), B: pick([1, 2, 0.5, 3, 1, 2]), C: pick([0, PI / 4, -PI / 4, PI / 2, -PI / 2, PI / 3, PI / 6, -PI / 6]), D: pick([0, 1, -1, 2, -2, 0.5]) };
      TR.won = false; Object.assign(TR, { A: "1", B: "1", C: "0", D: "0" }); draw();
    };
    draw();
    function vals() { const o = {}; for (const k of ["A", "B", "C", "D"]) o[k] = num(TR[k]); if (o.B === 0) throw Error("B cannot be 0."); return o; }
    function draw() {
      let V; try { V = vals(); $("#trErr").textContent = ""; } catch (e) { $("#trErr").textContent = e.message; return; }
      ["A", "B", "C", "D"].forEach(k => { $("#trS" + k).value = V[k]; if (document.activeElement !== $("#trT" + k)) $("#trT" + k).value = TR[k]; });
      const f = TR.f, F = F6[f], { A, B, C: Cc, D } = V;
      const g = x => A * F(B * (x - Cc)) + D;
      const x0 = -PI, x1 = 3 * PI, W = 900, H = 380, ox = 40, oy = 20;
      const yM = Math.max(4, Math.ceil(Math.abs(A) + Math.abs(D) + 1), TR.target ? Math.ceil(Math.abs(TR.target.A) + Math.abs(TR.target.D) + 1) : 0);
      const X = x => ox + (x - x0) / (x1 - x0) * W, Y = y => oy + (yM - y) / (2 * yM) * H;
      let s = "";
      piTicks(x0, x1, PI / 4).forEach(t => { const major = Math.abs(t / (PI / 2) - Math.round(t / (PI / 2))) < 1e-9; s += L(X(t), oy, X(t), oy + H, major ? "#e6e6e6" : "#f4f4f4", 1); if (major && Math.abs(t) > 1e-9) s += Tx(X(t), Y(0) + 17, radS(t), `text-anchor="middle" font-size="13" fill="#555"`); });
      for (let y = -yM; y <= yM; y++) { s += L(ox, Y(y), ox + W, Y(y), "#f0f0f0", 1); if (y) s += Tx(X(0) - 5, Y(y) + 4, n(y), `text-anchor="end" font-size="12" fill="#777"`); }
      s += L(ox, Y(0), ox + W, Y(0), "#888", 1.3) + L(X(0), oy, X(0), oy + H, "#888", 1.3);
      const curve = (h, st, w, extra = "") => { const pts = []; let prev = null; for (let i = 0; i <= 1800; i++) { const x = x0 + (x1 - x0) * i / 1800, y = h(x); const q = !isFinite(y) || Math.abs(y) > yM * 3 ? null : [X(x), Y(y)]; if (prev && q && Math.abs(q[1] - prev[1]) > H * 0.9) pts.push(null); pts.push(q); prev = q; } return `<path d="${pathFrom(pts)}" fill="none" stroke="${st}" stroke-width="${w}" ${extra}/>`; };
      s += `<clipPath id="trC"><rect x="${ox}" y="${oy}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#trC)">`;
      s += curve(F, "#999", 1.5, `stroke-dasharray="6 5"`);
      if (TR.target) { const T = TR.target; s += curve(x => T.A * F6[T.f](T.B * (x - T.C)) + T.D, "#c23a52", 7, `stroke-opacity=".28"`); }
      /* asymptotes */
      const per = (f === "tan" || f === "cot" ? PI : TAU) / Math.abs(B);
      if (["tan", "sec", "csc", "cot"].includes(f)) { const off = f === "tan" || f === "sec" ? PI / 2 : 0; for (let k = -40; k <= 40; k++) { const xa = Cc + (off + k * PI) / B; if (xa > x0 && xa < x1) s += L(X(xa), oy, X(xa), oy + H, "#b45309", 1, `stroke-dasharray="4 4"`); } }
      s += L(ox, Y(D), ox + W, Y(D), "#6b3fa0", 1.3, `stroke-dasharray="8 5"`);
      if (f === "sin" || f === "cos") s += L(ox, Y(D + Math.abs(A)), ox + W, Y(D + Math.abs(A)), "#6b3fa0", 0.8, `stroke-dasharray="2 4"`) + L(ox, Y(D - Math.abs(A)), ox + W, Y(D - Math.abs(A)), "#6b3fa0", 0.8, `stroke-dasharray="2 4"`);
      s += curve(g, "#0f7a6c", 3.2);
      s += "</g>";
      /* key points: one period starting at x = C */
      let keys = [];
      if (f === "sin" || f === "cos") { const P = TAU / Math.abs(B); for (let k = 0; k <= 4; k++) { const x = Cc + k * P / 4 * Math.sign(B); keys.push([x, g(x)]); } }
      if (f === "tan" || f === "cot") { const P = PI / Math.abs(B); const st = f === "tan" ? -P / 4 : P / 4; for (let k = 0; k <= 2; k++) { const x = Cc + (st + k * P / 4) * Math.sign(B); keys.push([x, g(x)]); } }
      keys.forEach(([x, y]) => { if (x >= x0 && x <= x1 && isFinite(y)) s += C(X(x), Y(y), 5.5, "#111", `stroke="#fff" stroke-width="2"`); });
      s += Tx(ox + W - 6, Y(D) - 6, `midline y = ${fracS(D) ?? n(D)}`, `text-anchor="end" font-size="13" fill="#6b3fa0"`);
      $("#trSvg").innerHTML = s;
      /* challenge check */
      if (TR.target) {
        const T = TR.target; let same = true;
        if (TR.f !== "sin" && TR.f !== "cos") same = false;
        for (let i = 0; i < 200 && same; i++) { const x = -3 + i * 0.037; if (Math.abs(g(x) - (T.A * F6[T.f](T.B * (x - T.C)) + T.D)) > 1e-6) same = false; }
        if (same && !TR.won) TR.won = true;
        $("#trChal").innerHTML = `<div class="card ${TR.won ? "note" : "warn"}" style="margin-top:8px"><b>${TR.won ? "🎉 Matched!" : "Match the thick pink graph."}</b> ${TR.won ? `One answer: ${eqS(T.f, fv("A", T.A), fv("B", T.B), T.C, T.D)}. Your equation works too: many equations give the same graph.` : "Read the midline and amplitude first, then the period, then where a cycle starts."} <button class="pill sm" id="trGive">${TR.won ? "New target" : "Show answer"}</button></div>`;
        $("#trGive").onclick = () => { if (TR.won) $("#trCh").click(); else { TR.f = T.f; $("#trF").value = T.f; TR.A = fv("A", T.A); TR.B = fv("B", T.B); TR.C = fv("C", T.C); TR.D = fv("D", T.D); draw(); } };
      } else $("#trChal").innerHTML = "";
      /* analysis */
      const isSC = f === "sin" || f === "cos", absA = Math.abs(A);
      const P = per;
      const range = isSC ? `[${n(D - absA, 3)}, ${n(D + absA, 3)}]` : (f === "sec" || f === "csc") ? `(−∞, ${n(D - absA, 3)}] ∪ [${n(D + absA, 3)}, ∞)` : "all real numbers";
      const sh = Math.abs(Cc) < 1e-12 ? "none" : `${radS(Math.abs(Cc))} to the ${Cc > 0 ? "right" : "left"}`;
      const eq = eqS(f, TR.A, TR.B, Cc, D);
      $("#trOut").innerHTML = `<div class="card"><p class="big" style="margin:0 0 6px">${eq}</p><table class="v">
<tr><th>${isSC ? "Amplitude" : "Vertical stretch"}</th><td>|A| = ${n(absA, 4)}${A < 0 ? " · reflected over the midline (A < 0)" : ""}</td></tr>
<tr><th>Period</th><td>${f === "tan" || f === "cot" ? "π" : "2π"}/|B| = <b>${radS(P)}</b></td></tr>
<tr><th>Phase shift</th><td>${sh}</td></tr>
<tr><th>Vertical shift</th><td>${Math.abs(D) < 1e-12 ? "none" : `${n(Math.abs(D), 3)} ${D > 0 ? "up" : "down"}`} · midline y = ${n(D, 3)}</td></tr>
<tr><th>Range</th><td>${range}</td></tr>
${isSC ? `<tr><th>Max / min</th><td>${n(D + absA, 3)} / ${n(D - absA, 3)}</td></tr>` : `<tr><th>Asymptotes</th><td>x = ${radS(Cc + ((f === "tan" || f === "sec") ? PI / 2 : 0) / B)} + ${radS(PI / Math.abs(B))}·k</td></tr>`}
</table></div>
${isSC ? `<div class="card note"><h3>Graph it by hand</h3><ol class="steps"><li>Draw the midline y = ${n(D, 3)} and the lines y = ${n(D + absA, 3)} and y = ${n(D - absA, 3)}.</li><li>One cycle starts at x = C = ${radS(Cc)} and is ${radS(P)} long.</li><li>Split it into 4 equal parts of ${radS(P / 4)}.</li><li>Plot the 5 key points (black dots): ${keys.map(([x, y]) => `(${radS(x)}, ${n(y, 3)})`).join(", ")}.</li><li>Connect them with a smooth wave and repeat.</li></ol></div>` : `<div class="card note"><h3>Key facts</h3><p style="margin:0">${f === "tan" || f === "cot" ? "Find two neighbouring asymptotes, put the center point halfway between them on the midline, then the quarter points at height D ± A." : `Sketch the matching ${f === "sec" ? "cosine" : "sine"} graph y = A·${f === "sec" ? "cos" : "sin"}(B(x − C)) + D first. ${f} = 1/${f === "sec" ? "cos" : "sin"}, so its U-shapes touch that wave at the peaks and valleys, and the asymptotes sit where the wave crosses the midline.`}</p></div>`}`;
    }
  }
});

/* =====================================================================
   6 · INVERSE TRIG
   ===================================================================== */
const IV = { f: "arcsin", x: "1/2", th: "5π/6" };
const IVR = {
  arcsin: { base: "sin", fn: Math.asin, lo: -PI / 2, hi: PI / 2, dom: [-1, 1], rng: "[−π/2, π/2]", why: "Quadrants I and IV (right half of the circle): sine takes every value from −1 to 1 exactly once there." },
  arccos: { base: "cos", fn: Math.acos, lo: 0, hi: PI, dom: [-1, 1], rng: "[0, π]", why: "Quadrants I and II (top half of the circle): cosine takes every value from −1 to 1 exactly once there." },
  arctan: { base: "tan", fn: Math.atan, lo: -PI / 2, hi: PI / 2, dom: [-6, 6], rng: "(−π/2, π/2)", why: "Quadrants I and IV, endpoints not included: tan is undefined at ±π/2." }
};
TOOLS.push({
  id: "inverse", name: "Inverse Trig",
  mount(main) {
    main.innerHTML = `<h2>Inverse trig: which angle?</h2>
<p class="lead">Many angles share the same sine. The inverse function chooses the one in its <b>restricted range</b>, shown in teal. The grey point is a different angle with the same value that the inverse does <i>not</i> choose.</p>
<div class="tool wide"><div class="fig"><svg id="ivSvg" viewBox="0 0 960 400" aria-label="Inverse trig"></svg></div>
<div class="tool" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div>
 <div class="card soft"><div class="ctl"><select id="ivF"><option>arcsin</option><option>arccos</option><option>arctan</option></select>( <input type="text" id="ivX" style="width:7em"> ) <button class="pill dark" id="ivGo">Find</button></div>
 <div class="ctl"><input type="range" id="ivR" step="0.01" style="width:min(100%,300px)"></div>
 <div class="ctl sub">Try: ${["1/2", "−√3/2", "√2/2", "−1", "0", "√3", "−√3/3", "0.3", "2"].map(s => `<button class="pill sm" data-x="${s}">${s}</button>`).join("")}</div><p id="ivErr" class="err"></p></div>
 <div id="ivOut"></div></div>
 <div><div class="card"><h3>Undo, or not? f⁻¹(f(θ))</h3><p style="margin:0 0 4px">Does ${"arcsin(sin θ)"} always give back θ? Type θ:</p><div class="ctl"><label>θ = <input type="text" id="ivT" style="width:7em"></label><button class="pill sm teal" id="ivTG">Check</button></div><div id="ivTO"></div></div>
 <div class="card note"><h3>Notation</h3><p style="margin:0">sin⁻¹x means arcsin x. It is <b>not</b> 1/sin x, which is csc x. The output of an inverse trig function is an <b>angle</b>; the input is a ratio.</p></div></div></div></div>`;
    const R = () => IVR[IV.f];
    const setR = () => { const r = R(); $("#ivR").min = r.dom[0]; $("#ivR").max = r.dom[1]; };
    $("#ivF").value = IV.f; $("#ivX").value = IV.x; $("#ivT").value = IV.th; setR();
    $("#ivF").onchange = e => { IV.f = e.target.value; setR(); draw(); comp(); };
    $("#ivGo").onclick = () => { IV.x = $("#ivX").value; draw(); };
    $("#ivX").onkeydown = e => { if (e.key === "Enter") { IV.x = e.target.value; draw(); } };
    $("#ivR").oninput = e => { IV.x = n(+e.target.value, 2); $("#ivX").value = IV.x; draw(); };
    $$("[data-x]", main).forEach(b => b.onclick = () => { IV.x = b.dataset.x; $("#ivX").value = IV.x; draw(); });
    $("#ivTG").onclick = () => { IV.th = $("#ivT").value; comp(); };
    $("#ivT").onkeydown = e => { if (e.key === "Enter") { IV.th = e.target.value; comp(); } };
    draw(); comp();
    function draw() {
      const r = R(); let x;
      try { x = num(IV.x); $("#ivErr").textContent = ""; } catch (e) { $("#ivErr").textContent = e.message; return; }
      $("#ivR").value = x;
      const ok = IV.f === "arctan" || Math.abs(x) <= 1 + 1e-12;
      const y = ok ? r.fn(IV.f === "arctan" ? x : clamp(x, -1, 1)) : NaN;
      const cx = 190, cy = 200, Rr = 140;
      let s = `<circle cx="${cx}" cy="${cy}" r="${Rr}" fill="none" stroke="#bbb" stroke-width="2"/>` + L(cx - 170, cy, cx + 170, cy, "#999", 1) + L(cx, cy - 170, cx, cy + 170, "#999", 1);
      /* restricted arc */
      const a0 = r.lo, a1 = r.hi, P = a => [cx + Rr * Math.cos(a), cy - Rr * Math.sin(a)];
      const p0 = P(a0), p1 = P(a1);
      s += `<path d="M${p0[0]},${p0[1]} A${Rr},${Rr} 0 0 0 ${p1[0]},${p1[1]}" fill="none" stroke="#0f7a6c" stroke-width="9" stroke-opacity=".35"/>`;
      if (IV.f === "arctan") s += C(p0[0], p0[1], 6, "#fff", `stroke="#0f7a6c" stroke-width="2"`) + C(p1[0], p1[1], 6, "#fff", `stroke="#0f7a6c" stroke-width="2"`);
      if (ok) {
        let other;
        if (IV.f === "arcsin") { other = PI - y; s += L(cx - 165, cy - Rr * x, cx + 165, cy - Rr * x, "#c23a52", 1.5, `stroke-dasharray="6 4"`) + Tx(cx + 168, cy - Rr * x + 5, `y = ${esc(IV.x)}`, `font-size="14" fill="#c23a52"`); }
        if (IV.f === "arccos") { other = -y; s += L(cx + Rr * x, cy - 165, cx + Rr * x, cy + 165, "#1f4fd1", 1.5, `stroke-dasharray="6 4"`) + Tx(cx + Rr * x + 4, cy + 182, `x = ${esc(IV.x)}`, `font-size="14" fill="#1f4fd1" text-anchor="middle"`); }
        if (IV.f === "arctan") { other = y + PI; const k = 170 / Math.hypot(1, x); s += L(cx - k, cy + k * x, cx + k, cy - k * x, "#b45309", 1.5, `stroke-dasharray="6 4"`); }
        const po = P(other), py = P(y);
        if (Math.abs(mod(other - y, TAU)) > 1e-9) s += L(cx, cy, po[0], po[1], "#aaa", 2) + C(po[0], po[1], 8, "#bbb") + Tx(po[0] + (Math.cos(other) >= 0 ? 12 : -12), po[1] - 10, radS(mod(other, TAU)) + " ✗", `font-size="14" fill="#999" text-anchor="${Math.cos(other) >= 0 ? "start" : "end"}"`);
        s += L(cx, cy, py[0], py[1], "#0f7a6c", 3) + C(py[0], py[1], 9, "#0f7a6c", `stroke="#fff" stroke-width="2.5"`) + Tx(py[0] + (Math.cos(y) >= 0 ? 12 : -12), py[1] - 12, radS(y) + " ✓", `font-size="16" font-weight="700" fill="#0f7a6c" text-anchor="${Math.cos(y) >= 0 ? "start" : "end"}"`);
        const ar = 26; s += `<path d="M${cx + ar},${cy} A${ar},${ar} 0 0 ${y > 0 ? 0 : 1} ${cx + ar * Math.cos(y)},${cy - ar * Math.sin(y)}" fill="none" stroke="#0f7a6c" stroke-width="2"/>`;
      }
      /* graph of the inverse */
      const gx = 440, gw = 480, gy0 = 25, gh = 350;
      const xr = r.dom, yr = IV.f === "arccos" ? [-0.3, PI + 0.3] : [-PI / 2 - 0.3, PI / 2 + 0.3];
      const GX = v => gx + (v - xr[0]) / (xr[1] - xr[0]) * gw, GY = v => gy0 + (yr[1] - v) / (yr[1] - yr[0]) * gh;
      s += L(gx, GY(0), gx + gw, GY(0), "#888", 1.2) + L(GX(0), gy0, GX(0), gy0 + gh, "#888", 1.2);
      [-PI / 2, PI / 2, PI].filter(v => v >= yr[0] && v <= yr[1]).forEach(v => s += L(gx, GY(v), gx + gw, GY(v), "#eee", 1) + Tx(GX(0) - 6, GY(v) + 5, radS(v), `text-anchor="end" font-size="13" fill="#555"`));
      (IV.f === "arctan" ? [-6, -4, -2, 2, 4, 6] : [-1, -0.5, 0.5, 1]).forEach(v => s += Tx(GX(v), GY(0) + 17, n(v), `text-anchor="middle" font-size="12" fill="#555"`));
      if (IV.f === "arctan") [-PI / 2, PI / 2].forEach(v => s += L(gx, GY(v), gx + gw, GY(v), "#b45309", 1, `stroke-dasharray="5 4"`));
      const pts = []; for (let i = 0; i <= 300; i++) { const v = xr[0] + (xr[1] - xr[0]) * i / 300; pts.push([GX(v), GY(r.fn(v))]); }
      s += `<path d="${pathFrom(pts)}" fill="none" stroke="#0f7a6c" stroke-width="3"/>`;
      if (ok) s += L(GX(x), GY(0), GX(x), GY(y), "#0f7a6c", 1, `stroke-dasharray="4 3"`) + C(GX(x), GY(y), 7, "#111", `stroke="#fff" stroke-width="2"`);
      s += Tx(gx + gw, gy0 + 10, `y = ${IV.f} x`, `text-anchor="end" font-size="17" font-weight="700" fill="#0f7a6c"`);
      $("#ivSvg").innerHTML = s;
      if (!ok) { $("#ivOut").innerHTML = `<div class="card warn"><b>No answer.</b> ${IV.f}(${esc(IV.x)}) is undefined: ${r.base} θ is always between −1 and 1, so the input must be in [−1, 1].</div>`; return; }
      const other = IV.f === "arcsin" ? PI - y : IV.f === "arccos" ? -y : y + PI;
      $("#ivOut").innerHTML = `<div class="card"><p class="big" style="margin:0">${IV.f}(${esc(IV.x)}) = ${radS(y)}${fracPi(y) ? "" : ""}</p><p style="margin:2px 0">${fracPi(y) ? `= ${degS(toDeg(y))} ≈ ${n(y)}` : `≈ ${n(y)} rad ≈ ${degS(toDeg(y))}`}</p>
<p style="margin:4px 0">Check: ${r.base}(${radS(y)}) = ${esc(IV.x)} ✓</p>
<p style="margin:4px 0"><b>Range ${r.rng}.</b> ${r.why}</p>
<p class="sub" style="margin:4px 0 0">${r.base}(${radS(mod(other, TAU))}) = ${esc(IV.x)} too, but ${radS(mod(other, TAU))} is not in ${r.rng}, so it is not the answer.${Math.abs(y) > 1e-12 && IV.f !== "arccos" && y < 0 ? ` Note: the answer is negative, ${radS(y)}, not ${radS(y + TAU)}; ${radS(y + TAU)} is outside the range.` : ""}</p></div>`;
    }
    function comp() {
      const r = R(); let t;
      try { t = readAngle(IV.th, /°/.test(IV.th) ? "deg" : "rad"); } catch (e) { $("#ivTO").innerHTML = `<p class="err">${e.message}</p>`; return; }
      const inner = tv(r.base, t);
      if (!isFinite(inner)) { $("#ivTO").innerHTML = `<p>${r.base}(${radS(t)}) is undefined.</p>`; return; }
      const back = r.fn(inner), same = Math.abs(back - t) < 1e-9;
      $("#ivTO").innerHTML = `<p style="margin:4px 0">${r.base}(${radS(t)}) = ${valS(r.base, t)}</p><p style="margin:4px 0">${IV.f}(${valS(r.base, t).split(" ≈")[0]}) = <b>${radS(back)}</b></p>
<p style="margin:4px 0">${same ? `<b style="color:#1f8a3a">Yes, you get θ back</b>, because ${radS(t)} is inside ${r.rng}.` : `<b class="err">Not θ!</b> ${radS(t)} is outside ${r.rng}, so the inverse returns the angle in its range with the same ${r.base} value: ${radS(back)}.`}</p>
<p class="sub" style="margin:0">But ${r.base}(${IV.f} x) = x always works, for every x in the domain.</p>`;
    }
  }
});

/* =====================================================================
   7 · SOLVE TRIG EQUATIONS  f(kx) = c on [0, 2π)
   ===================================================================== */
const SV = { f: "sin", k: "2", c: "√3/2" };
TOOLS.push({
  id: "solve", name: "Solve Equations",
  mount(main) {
    main.innerHTML = `<h2>Solving f(kx) = c on [0, 2π)</h2>
<p class="lead">Every solution is a crossing of the curve y = f(kx) and the line y = c. The steps show the substitution u = kx, which is the safe way to catch every solution.</p>
<div class="tool wide"><div class="fig"><svg id="svSvg" viewBox="0 0 960 380" aria-label="Trig equation solutions"></svg></div>
<div class="tool" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
<div class="card soft"><div class="ctl"><select id="svF"><option>sin</option><option>cos</option><option>tan</option></select>( <input type="text" id="svK" style="width:4em"> x ) = <input type="text" id="svC" style="width:7em"><button class="pill dark" id="svGo">Solve</button></div>
<div class="ctl sub">c: ${["0", "1/2", "−1/2", "√2/2", "−√2/2", "√3/2", "−√3/2", "1", "−1", "√3", "−√3/3", "0.3"].map(s => `<button class="pill sm" data-c="${s}">${s}</button>`).join("")}</div>
<div class="ctl sub">k: ${["1", "2", "3", "4", "1/2"].map(s => `<button class="pill sm" data-k="${s}">${s}</button>`).join("")}</div><p id="svErr" class="err"></p></div>
<div id="svOut"></div></div></div>`;
    $("#svF").value = SV.f; $("#svK").value = SV.k; $("#svC").value = SV.c;
    const go = () => { SV.f = $("#svF").value; SV.k = $("#svK").value; SV.c = $("#svC").value; draw(); };
    $("#svGo").onclick = go; $("#svF").onchange = go; [$("#svK"), $("#svC")].forEach(i => i.onkeydown = e => { if (e.key === "Enter") go(); });
    $$("[data-c]", main).forEach(b => b.onclick = () => { $("#svC").value = b.dataset.c; go(); });
    $$("[data-k]", main).forEach(b => b.onclick = () => { $("#svK").value = b.dataset.k; go(); });
    draw();
    function draw() {
      let k, c; try { k = num(SV.k); c = num(SV.c); if (k <= 0) throw Error("Use k > 0."); $("#svErr").textContent = ""; } catch (e) { $("#svErr").textContent = e.message; return; }
      const f = SV.f, F = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[f], per = f === "tan" ? PI : TAU, U = TAU * k;
      let base = [];
      if (f === "sin" && Math.abs(c) <= 1) { const a = Math.asin(c); base = [mod(a, TAU), mod(PI - a, TAU)]; }
      if (f === "cos" && Math.abs(c) <= 1) { const a = Math.acos(c); base = [a, mod(TAU - a, TAU)]; }
      if (f === "tan") base = [mod(Math.atan(c), PI)];
      base = base.filter((v, i, A) => A.findIndex(w => Math.abs(w - v) < 1e-9) === i).sort((a, b) => a - b);
      const us = []; base.forEach(b => { for (let m = 0; b + m * per < U - 1e-9; m++) us.push(b + m * per); }); us.sort((a, b) => a - b);
      const xs = us.map(u => u / k);
      /* graph */
      const ox = 40, W = 880, oy = 20, H = 330, yM = f === "tan" ? 4 : Math.max(1.6, Math.abs(c) + 0.4);
      const X = x => ox + x / TAU * W, Y = y => oy + (yM - y) / (2 * yM) * H;
      let s = "";
      piTicks(0, TAU, PI / 4).forEach(t => { s += L(X(t), oy, X(t), oy + H, "#eee", 1) + Tx(X(t), oy + H + 18, radS(t), `text-anchor="middle" font-size="13" fill="#555"`); });
      s += L(ox, Y(0), ox + W, Y(0), "#888", 1.3) + L(ox, oy, ox, oy + H, "#888", 1.3);
      [-1, 1].forEach(v => s += Tx(ox - 5, Y(v) + 4, n(v), `text-anchor="end" font-size="12" fill="#777"`));
      const pts = []; let prev = null; for (let i = 0; i <= 2400; i++) { const x = TAU * i / 2400, y = F(k * x); const q = Math.abs(y) > yM * 2 ? null : [X(x), Y(y)]; if (prev && q && Math.abs(q[1] - prev[1]) > H * .8) pts.push(null); pts.push(q); prev = q; }
      s += `<clipPath id="svCl"><rect x="${ox}" y="${oy}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#svCl)"><path d="${pathFrom(pts)}" fill="none" stroke="#0f7a6c" stroke-width="3"/>`;
      s += L(ox, Y(c), ox + W, Y(c), "#c23a52", 2, `stroke-dasharray="7 5"`) + "</g>" + Tx(ox + W, Y(c) - 6, `y = ${esc(SV.c)}`, `text-anchor="end" font-size="14" fill="#c23a52" font-weight="600"`);
      xs.forEach((x, i) => { s += L(X(x), Y(c), X(x), Y(0), "#111", 1, `stroke-dasharray="3 3"`) + C(X(x), Y(c), 6, "#111", `stroke="#fff" stroke-width="2"`); if (xs.length <= 12) s += Tx(X(x), Y(0) + (c >= 0 ? 16 + 14 * (i % 2) : -8 - 14 * (i % 2)), radS(x, 3), `text-anchor="middle" font-size="13" font-weight="700" fill="#111" paint-order="stroke" stroke="#fff" stroke-width="3"`); });
      $("#svSvg").innerHTML = s;
      const kS = esc(SV.k), cS = esc(SV.c);
      if (!base.length) { $("#svOut").innerHTML = `<div class="card warn"><b>No solution.</b> ${f} is always between −1 and 1, and ${cS} is outside that interval, so the line y = ${cS} never meets the curve.</div>`; return; }
      const ex6 = x => radS(x, 4);
      const ref = f === "tan" ? Math.atan(Math.abs(c)) : f === "sin" ? Math.asin(Math.abs(c)) : Math.acos(Math.abs(c));
      const genU = f === "tan" ? `u = ${ex6(base[0])} + πn` : base.map(b => `u = ${ex6(b)} + 2πn`).join(" or ");
      const genX = f === "tan" ? `x = ${ex6(base[0] / k)} + ${ex6(PI / k)}·n` : base.map(b => `x = ${ex6(b / k)} + ${ex6(TAU / k)}·n`).join(" or ");
      $("#svOut").innerHTML = `<div class="card"><h3>${xs.length} solution${xs.length === 1 ? "" : "s"} in [0, 2π)</h3><div class="chips">${xs.map(x => `<span class="chip on">${ex6(x)}${fracPi(x) ? "" : ""}</span>`).join("")}</div>
<ol class="steps"><li>Let u = ${kS === "1" ? "x" : kS + "x"}. Since 0 ≤ x < 2π, the new interval is 0 ≤ u < ${ex6(U)}.</li>
<li>Solve ${f} u = ${cS} on one cycle [0, 2π): ${f === "tan" ? "" : `reference angle ${ex6(ref)}; `}${f} is ${f === "tan" ? (c >= 0 ? "positive in Q I and Q III" : "negative in Q II and Q IV") : f === "sin" ? (c >= 0 ? "positive in Q I and Q II" : "negative in Q III and Q IV") : (c >= 0 ? "positive in Q I and Q IV" : "negative in Q II and Q III")}, so u = ${base.map(x => ex6(x)).join(" and ")}${f === "tan" ? ` (period π: one per π)` : ""}.</li>
<li>Keep adding the period ${f === "tan" ? "π" : "2π"} until you reach ${ex6(U)}: u = ${us.map(x => ex6(x)).join(", ")}.</li>
<li>Divide by ${kS === "1" ? "1 (nothing to do)" : kS}: x = ${xs.map(x => ex6(x)).join(", ")}.</li></ol>
<p style="margin:4px 0"><b>General solution:</b> ${genX}, n any integer.</p>
<p class="sub" style="margin:0">Count check: the graph of y = ${f}(${kS}x) makes ${n(k * TAU / per, 2)} cycle(s) on [0, 2π), and a horizontal line usually crosses each ${f === "tan" ? "branch once" : "cycle twice"}.</p></div>`;
    }
  }
});

/* =====================================================================
   8 · TRIANGLE SOLVER (SOH CAH TOA, Law of Sines, Law of Cosines, ambiguous case)
   ===================================================================== */
const TS = { cas: "SSA", v: { SSS: ["7", "8", "5"], SAS: ["6", "40", "9"], ASA: ["40", "10", "65"], AAS: ["35", "70", "12"], SSA: ["6", "8", "40"] } };
const TSL = { SSS: ["a", "b", "c"], SAS: ["b", "A (°)", "c"], ASA: ["A (°)", "c", "B (°)"], AAS: ["A (°)", "B (°)", "a"], SSA: ["a", "b", "A (°)"] };
TOOLS.push({
  id: "triangle", name: "Triangle Solver",
  mount(main) {
    main.innerHTML = `<h2>Solve any triangle</h2>
<p class="lead">Choose what you know. Side a is opposite angle A, side b is opposite angle B, side c is opposite angle C. SSA is the <b>ambiguous case</b>: it can give 0, 1 or 2 triangles.</p>
<div class="tool"><div><div class="card soft"><div class="ctl">${Object.keys(TSL).map(k => `<button class="pill${k === TS.cas ? " dark" : ""}" data-cs="${k}">${k}</button>`).join("")}</div>
<div class="ctl" id="tsIn"></div><button class="pill teal" id="tsGo">Solve</button><p id="tsErr" class="err"></p>
<div class="ctl sub">SSA examples: <button class="pill sm" data-ss="6,8,40">2 triangles</button><button class="pill sm" data-ss="4,8,40">none</button><button class="pill sm" data-ss="10,8,40">1 triangle</button><button class="pill sm" data-ss="5.1423,8,40">right triangle</button></div></div>
<div id="tsOut"></div></div><div class="fig" id="tsFig"></div></div>`;
    const inputs = () => { $("#tsIn").innerHTML = TSL[TS.cas].map((l, i) => `<label>${l} = <input type="text" data-i="${i}" value="${TS.v[TS.cas][i]}" style="width:5.5em"></label>`).join(""); $$("#tsIn input").forEach(i => i.onkeydown = e => { if (e.key === "Enter") solve(); }); };
    $$("[data-cs]", main).forEach(b => b.onclick = () => { TS.cas = b.dataset.cs; $$("[data-cs]", main).forEach(x => x.classList.toggle("dark", x === b)); inputs(); solve(); });
    $$("[data-ss]", main).forEach(b => b.onclick = () => { TS.cas = "SSA"; TS.v.SSA = b.dataset.ss.split(","); $$("[data-cs]", main).forEach(x => x.classList.toggle("dark", x.dataset.cs === "SSA")); inputs(); solve(); });
    $("#tsGo").onclick = solve;
    inputs(); solve();
    function solve() {
      let v; try { v = $$("#tsIn input").map(i => num(i.value)); TS.v[TS.cas] = $$("#tsIn input").map(i => i.value); if (v.some(x => x <= 0)) throw Error("All values must be positive."); $("#tsErr").textContent = ""; } catch (e) { $("#tsErr").textContent = e.message; return; }
      const D = toDeg, Rd = toRad, sin = d => Math.sin(Rd(d)), cosd = d => Math.cos(Rd(d));
      const steps = [], tris = []; let note = "";
      const fin = t => tris.push(t);
      try {
        if (TS.cas === "SSS") { const [a, b, c] = v; if (a + b <= c || a + c <= b || b + c <= a) throw Error("These sides break the triangle inequality: the two shorter sides must add up to more than the longest side."); const A = D(Math.acos((b * b + c * c - a * a) / (2 * b * c))), B = D(Math.acos((a * a + c * c - b * b) / (2 * a * c))); steps.push(`Law of Cosines: cos A = (b² + c² − a²)/(2bc) = ${n((b * b + c * c - a * a) / (2 * b * c))} → A = ${degS(A)}`, `Law of Cosines again: cos B = (a² + c² − b²)/(2ac) → B = ${degS(B)}`, `C = 180° − A − B = ${degS(180 - A - B)}`); fin({ a, b, c, A, B, C: 180 - A - B }); }
        if (TS.cas === "SAS") { const [b, A, c] = v; if (A >= 180) throw Error("The angle must be less than 180°."); const a = Math.sqrt(b * b + c * c - 2 * b * c * cosd(A)); const B = D(Math.acos((a * a + c * c - b * b) / (2 * a * c))); steps.push(`Law of Cosines: a² = b² + c² − 2bc·cos A = ${n(a * a)} → a = ${n(a)}`, `Law of Cosines for B (safer than the Law of Sines, which can't tell an obtuse angle): B = ${degS(B)}`, `C = 180° − A − B = ${degS(180 - A - B)}`); fin({ a, b, c, A, B, C: 180 - A - B }); }
        if (TS.cas === "ASA" || TS.cas === "AAS") { let A, B, a, b, c, C; if (TS.cas === "ASA") { [A, c, B] = v; } else { [A, B, a] = v; } C = 180 - A - B; if (C <= 0) throw Error("The two angles add up to 180° or more, so there is no triangle."); steps.push(`C = 180° − A − B = ${degS(C)}`); if (TS.cas === "ASA") { a = c * sin(A) / sin(C); b = c * sin(B) / sin(C); steps.push(`Law of Sines: a/sin A = c/sin C → a = c·sin A / sin C = ${n(a)}`, `b = c·sin B / sin C = ${n(b)}`); } else { b = a * sin(B) / sin(A); c = a * sin(C) / sin(A); steps.push(`Law of Sines: b = a·sin B / sin A = ${n(b)}`, `c = a·sin C / sin A = ${n(c)}`); } fin({ a, b, c, A, B, C }); }
        if (TS.cas === "SSA") { const [a, b, A] = v; if (A >= 180) throw Error("The angle must be less than 180°."); const h = b * sin(A), sB = b * sin(A) / a;
          steps.push(`Height from C: h = b·sin A = ${n(b)}·sin ${degS(A)} = ${n(h)}`);
          steps.push(`Law of Sines: sin B = b·sin A / a = ${n(sB)}`);
          if (sB > 1 + 1e-4) { note = `sin B = ${n(sB)} > 1, impossible. Side a = ${n(a)} is shorter than the height h = ${n(h)}, so it can't reach the base: <b>no triangle</b>.`; }
          else { const B1 = Math.abs(sB - 1) < 1e-4 ? 90 : D(Math.asin(sB)), B2 = 180 - B1;
            steps.push(`B = sin⁻¹(${n(sB)}) = ${degS(B1)}, or its supplement 180° − ${degS(B1)} = ${degS(B2)}`);
            [B1, B2].forEach((B, i) => { if (i === 1 && Math.abs(B2 - B1) < 1e-9) return; if (A + B < 180 - 1e-9) { const C = 180 - A - B, c = a * sin(C) / sin(A); fin({ a, b, c, A, B, C }); steps.push(`Triangle ${tris.length}: B = ${degS(B)}, C = 180° − A − B = ${degS(C)}, c = a·sin C / sin A = ${n(c)}`); } else steps.push(`B = ${degS(B)} fails: A + B = ${degS(A + B)} ≥ 180°.`); });
            note = tris.length === 2 ? `h < a < b (${n(h)} < ${n(a)} < ${n(b)}): side a can swing to two places, so there are <b>two triangles</b>.` : tris.length === 1 ? (Math.abs(sB - 1) < 1e-4 ? `a = h (to 4 decimals): one <b>right triangle</b>.` : `a ≥ b, or A is not acute: <b>one triangle</b>.`) : `<b>No triangle.</b>`; }
        }
      } catch (e) { $("#tsErr").textContent = e.message; $("#tsOut").innerHTML = ""; $("#tsFig").innerHTML = ""; return; }
      $("#tsOut").innerHTML = `${note ? `<div class="card ${tris.length ? "note" : "warn"}">${note}</div>` : ""}<div class="card"><h3>Steps</h3><ol class="steps">${steps.map(x => `<li>${x}</li>`).join("")}</ol></div>` +
        tris.map((t, i) => { const area = 0.5 * t.b * t.c * sin(t.A), s = (t.a + t.b + t.c) / 2, right = [t.A, t.B, t.C].some(x => Math.abs(x - 90) < 1e-6); return `<div class="card"><h3>${tris.length > 1 ? `Triangle ${i + 1}` : "Solution"}</h3><table class="v"><tr><th>a</th><td>${n(t.a)}</td><th>A</th><td>${degS(t.A)}</td></tr><tr><th>b</th><td>${n(t.b)}</td><th>B</th><td>${degS(t.B)}</td></tr><tr><th>c</th><td>${n(t.c)}</td><th>C</th><td>${degS(t.C)}</td></tr></table>
<p style="margin:4px 0">Area = ½·b·c·sin A = <b>${n(area)}</b> <span class="sub">(Heron: √(s(s−a)(s−b)(s−c)) with s = ${n(s)} gives ${n(Math.sqrt(Math.max(0, s * (s - t.a) * (s - t.b) * (s - t.c))))})</span></p>
${right ? `<p class="sub" style="margin:0">This is a right triangle, so SOH CAH TOA works too: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent.</p>` : ""}</div>`; }).join("");
      $("#tsFig").innerHTML = tris.length ? tris.map((t, i) => triSVG(t, tris.length > 1 ? `Triangle ${i + 1}` : "")).join("") : `<svg viewBox="0 0 420 300"><text x="210" y="150" text-anchor="middle" font-size="20" fill="#c23a52">No triangle</text></svg>`;
    }
    function triSVG(t, title) {
      const A = [0, 0], B = [t.c, 0], Cp = [t.b * Math.cos(toRad(t.A)), t.b * Math.sin(toRad(t.A))];
      const xs = [A[0], B[0], Cp[0]], ys = [A[1], B[1], Cp[1]];
      const minx = Math.min(...xs), maxx = Math.max(...xs), maxy = Math.max(...ys);
      const sc = Math.min(340 / (maxx - minx), 200 / maxy), P = q => [40 + (q[0] - minx) * sc, 250 - q[1] * sc];
      const a = P(A), b = P(B), c = P(Cp), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const lab = (p, q, s, other) => { const m = mid(p, q), dx = m[0] - other[0], dy = m[1] - other[1], d = Math.hypot(dx, dy) || 1; return Tx(m[0] + dx / d * 16, m[1] + dy / d * 16 + 5, s, `text-anchor="middle" font-size="15" fill="#0f7a6c" font-weight="600"`); };
      let s = `<svg viewBox="0 0 420 ${title ? 290 : 280}">${title ? Tx(210, 18, title, `text-anchor="middle" font-size="16" font-weight="700"`) : ""}<polygon points="${[a, b, c].map(p => p.join(",")).join(" ")}" fill="#f3faf8" stroke="#111" stroke-width="2.5"/>`;
      s += lab(b, c, "a = " + n(t.a, 2), a) + lab(a, c, "b = " + n(t.b, 2), b) + lab(a, b, "c = " + n(t.c, 2), c);
      [[a, "A", t.A], [b, "B", t.B], [c, "C", t.C]].forEach(([p, nm, ang]) => { const cen = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3], dx = p[0] - cen[0], dy = p[1] - cen[1], d = Math.hypot(dx, dy); s += C(p[0], p[1], 4, "#111") + Tx(p[0] + dx / d * 18, p[1] + dy / d * 18 + 5, `${nm} ${n(ang, 1)}°`, `text-anchor="middle" font-size="14" font-weight="700"`); });
      return s + "</svg>";
    }
  }
});

/* Trig & Polar Lab: polar points, polar grapher, complex numbers, identity checker */


/* polar grid drawing shared by tools 9–11 */
function polarGrid(scale, outer, step, opts = {}) {
  let s = "";
  for (let r = step; r <= outer + 1e-9; r += step) s += `<circle r="${(r * scale).toFixed(2)}" fill="none" stroke="${Math.abs(r / step - Math.round(r / step)) < 1e-9 && Math.round(r / step) % 2 === 0 ? "#dcdcdc" : "#ececec"}" stroke-width="1"/>` + Tx(r * scale + 2, 13, n(r, 2), `font-size="11" fill="#888"`);
  for (let k = 0; k < 24; k++) { const a = k * PI / 12, R = outer * scale; s += L(0, 0, R * Math.cos(a), -R * Math.sin(a), k % 2 ? "#f2f2f2" : "#e2e2e2", 1); if (k % 2 === 0 && !opts.noLab) { const rr = R + 16; s += Tx(rr * Math.cos(a), -rr * Math.sin(a) + 4, radS(a), `text-anchor="middle" font-size="12" fill="#666"`); } }
  s += L(-outer * scale - 6, 0, outer * scale + 6, 0, "#999", 1.3) + L(0, -outer * scale - 6, 0, outer * scale + 6, "#999", 1.3);
  return s;
}

/* =====================================================================
   9 · POLAR POINTS
   ===================================================================== */
const PP = { r: "−3", t: "π/3", x: "−2", y: "2", snap: true };
TOOLS.push({
  id: "ppoint", name: "Polar Points",
  mount(main) {
    main.innerHTML = `<h2>Polar coordinates (r, θ)</h2>
<p class="lead">Turn to angle θ, then walk r units. If r is negative, walk <b>backwards</b>, through the pole to the opposite side. Every point has infinitely many polar names.</p>
<div class="tool"><div class="fig"><svg id="ppSvg" viewBox="-235 -235 470 470" aria-label="Polar point"></svg><p class="hint">Drag to place a point. It snaps to r in steps of ½ and θ in steps of π/12.</p></div>
<div><div class="card soft"><h3>Polar → rectangular</h3><div class="ctl"><label>r = <input type="text" id="ppR" style="width:5em"></label><label>θ = <input type="text" id="ppT" style="width:6em"></label><button class="pill dark" id="ppGo">Plot</button><label class="sub"><input type="checkbox" id="ppSn" checked> snap</label></div>
<div class="ctl sub">Try: ${[["3", "π/6"], ["−3", "π/3"], ["2", "−3π/4"], ["−4", "5π/4"], ["0", "π/2"], ["4", "13π/6"]].map(([a, b]) => `<button class="pill sm" data-rt="${a}|${b}">(${a}, ${b})</button>`).join("")}</div><p id="ppErr" class="err"></p></div>
<div id="ppOut"></div>
<div class="card soft"><h3>Rectangular → polar</h3><div class="ctl"><label>x = <input type="text" id="ppX" style="width:5em"></label><label>y = <input type="text" id="ppY" style="width:5em"></label><button class="pill dark" id="ppGo2">Convert</button></div><div id="ppOut2"></div></div></div></div>`;
    $("#ppR").value = PP.r; $("#ppT").value = PP.t; $("#ppX").value = PP.x; $("#ppY").value = PP.y; $("#ppSn").checked = PP.snap;
    const go = () => { PP.r = $("#ppR").value; PP.t = $("#ppT").value; draw(); };
    $("#ppGo").onclick = go; [$("#ppR"), $("#ppT")].forEach(i => i.onkeydown = e => { if (e.key === "Enter") go(); });
    $("#ppSn").onchange = e => PP.snap = e.target.checked;
    $$("[data-rt]", main).forEach(b => b.onclick = () => { [PP.r, PP.t] = b.dataset.rt.split("|"); $("#ppR").value = PP.r; $("#ppT").value = PP.t; draw(); });
    $("#ppGo2").onclick = conv; [$("#ppX"), $("#ppY")].forEach(i => i.onkeydown = e => { if (e.key === "Enter") conv(); });
    const sc = 40;
    draggable($("#ppSvg"), p => {
      let r = Math.hypot(p.x, p.y) / sc, t = mod(Math.atan2(-p.y, p.x), TAU);
      if (PP.snap) { r = Math.round(r * 2) / 2; t = Math.round(t / (PI / 12)) * PI / 12; }
      const keepNeg = num(PP.r) < 0 && r > 0; if (keepNeg) { r = -r; t = mod(t + PI, TAU); }
      PP.r = n(r, 3); PP.t = radS(t, 3); $("#ppR").value = PP.r; $("#ppT").value = PP.t; draw();
    });
    draw(); conv();
    function draw() {
      let r, t; try { r = num(PP.r); t = readAngle(PP.t, /°/.test(PP.t) ? "deg" : "rad"); $("#ppErr").textContent = ""; } catch (e) { $("#ppErr").textContent = e.message; return; }
      const x = r * Math.cos(t), y = r * Math.sin(t);
      let s = polarGrid(sc, 5, 1);
      const ray = 5.4 * sc; s += L(0, 0, ray * Math.cos(t), -ray * Math.sin(t), "#0f7a6c", 2, `stroke-dasharray="7 5"`);
      const ar = 26, tt = mod(t, TAU); if (Math.abs(t) > 1e-9) { const pts = []; const N = 120; for (let i = 0; i <= N; i++) { const a = t * i / N, rr = ar + 6 * Math.abs(a) / TAU; pts.push([rr * Math.cos(a), -rr * Math.sin(a)]); } s += `<defs>${arrowDefs("ppA", "#0f7a6c")}</defs><path d="${pathFrom(pts)}" fill="none" stroke="#0f7a6c" stroke-width="2" marker-end="url(#ppA)"/>`; }
      if (r < 0) { s += L(0, 0, x * sc, -y * sc, "#c23a52", 3.5) + Tx(x * sc / 2, -y * sc / 2 - 8, "r < 0: backwards", `text-anchor="middle" font-size="13" fill="#c23a52" font-weight="700" paint-order="stroke" stroke="#fff" stroke-width="3"`); }
      else s += L(0, 0, x * sc, -y * sc, "#0f7a6c", 3.5);
      s += C(x * sc, -y * sc, 9, "#111", `stroke="#fff" stroke-width="3"`) + Tx(x * sc + 12, -y * sc - 10, `(${esc(PP.r)}, ${esc(PP.t)})`, `font-size="15" font-weight="700" paint-order="stroke" stroke="#fff" stroke-width="4"`);
      $("#ppSvg").innerHTML = s;
      const cs = valS("cos", t).split(" ≈")[0], sn = valS("sin", t).split(" ≈")[0];
      const names = [[r, t + TAU], [r, t - TAU], [-r, t + PI], [-r, t - PI]].map(([a, b]) => `<span class="chip">(${n(a, 3)}, ${radS(b, 3)})</span>`).join("");
      $("#ppOut").innerHTML = `<div class="card"><p style="margin:2px 0">x = r cos θ = ${esc(PP.r)}·(${cs}) = <b>${n(x)}</b></p><p style="margin:2px 0">y = r sin θ = ${esc(PP.r)}·(${sn}) = <b>${n(y)}</b></p>
<p class="big" style="margin:4px 0">(x, y) ≈ (${n(x, 3)}, ${n(y, 3)})</p><p style="margin:6px 0 2px"><b>Other polar names for the same point:</b></p><div class="chips">${names}</div>
<p class="sub" style="margin:6px 0 0">Rules: (r, θ) = (r, θ + 2πk) = (−r, θ + π + 2πk).${Math.abs(r) < 1e-12 ? " With r = 0 the point is the pole for every θ." : ""}</p></div>`;
    }
    function conv() {
      let x, y; try { x = num($("#ppX").value); y = num($("#ppY").value); } catch (e) { $("#ppOut2").innerHTML = `<p class="err">${e.message}</p>`; return; }
      const r = Math.hypot(x, y); if (r < 1e-12) { $("#ppOut2").innerHTML = "<p>The origin is the pole: r = 0 and any θ works.</p>"; return; }
      const at = Math.atan(y / x), th = mod(Math.atan2(y, x), TAU), qd = quadOf(toDeg(th));
      let fix = "";
      if (Math.abs(x) < 1e-12) fix = `x = 0, so arctan(y/x) is undefined; the point is on the y-axis: θ = ${radS(th)}.`;
      else if (x > 0) fix = `x > 0 (Quadrant ${qd.q ? QN[qd.q] : "I/IV"}), so arctan(y/x) = ${radS(at)} is already correct${at < 0 ? `; add 2π for an angle in [0, 2π): ${radS(th)}` : ""}.`;
      else fix = `x < 0, so the point is in Quadrant ${qd.q ? QN[qd.q] : "II/III"}, but arctan only gives angles in Quadrants I and IV: arctan(y/x) = ${radS(at)}. <b>Add π</b>: θ = ${radS(at + PI)}${at + PI < 0 ? ` = ${radS(th)}` : ""}.`;
      const rS = radicalS(r).includes("√") ? `${radicalS(r)} ≈ ${n(r)}` : radicalS(r);
      $("#ppOut2").innerHTML = `<p style="margin:4px 0">r = √(x² + y²) = √(${n(x * x)} + ${n(y * y)}) = <b>${rS}</b></p><p style="margin:4px 0">${fix}</p>
<p class="big" style="margin:4px 0">(r, θ) = (${rS.split(" ≈")[0]}, ${radS(th)})</p><p class="sub" style="margin:0">also (−${rS.split(" ≈")[0]}, ${radS(mod(th + PI, TAU))}) <button class="pill sm" id="ppShow">Plot it</button></p>`;
      $("#ppShow").onclick = () => { PP.r = n(r, 4); PP.t = radS(th, 4); $("#ppR").value = PP.r; $("#ppT").value = PP.t; draw(); };
    }
  }
});

/* =====================================================================
   10 · POLAR GRAPHER
   ===================================================================== */
const PG = { r1: "4cos(3θ)", r2: "", t0: "0", t1: "π", tr: null, play: false, tab: false, speed: 1, fam: "rose", trig: "cos", a: 4, b: 2, k: 3 };
const FAMS = { rose: ["Rose", "r = a·cos(nθ)"], lim: ["Limaçon / cardioid", "r = a + b·cos θ"], circ: ["Circle", "r = a·cos θ"], lem: ["Lemniscate", "r² = a²·cos 2θ"], spir: ["Spiral", "r = aθ"], custom: ["Type my own", ""] };
function famBuild() { /* sliders → equation + θ-range */
  const { fam, trig, a, b, k } = PG, A = n(a, 2), B = n(Math.abs(b), 2), sg = b < 0 ? " − " : " + ";
  if (fam === "rose") return [`${A}${trig}(${k}θ)`, "0", k % 2 ? "π" : "2π"];
  if (fam === "lim") return [`${A}${sg}${B}${trig} θ`, "0", "2π"];
  if (fam === "circ") return [`${A}${trig} θ`, "0", "π"];
  if (fam === "lem") return [`r^2 = ${n(a * a, 3)}${trig}(2θ)`, "0", "2π"];
  if (fam === "spir") return [`${A}θ`, "0", "4π"];
  return null;
}
const PRESETS = [
  ["3-petal rose", "4cos(3θ)", "0", "π"], ["4-petal rose", "3sin(2θ)", "0", "2π"], ["Cardioid", "2 − 2sin θ", "0", "2π"], ["Inner loop", "1 + 2cos θ", "0", "2π"],
  ["Dimpled", "3 + 2cos θ", "0", "2π"], ["Convex", "4 + cos θ", "0", "2π"], ["Circle", "4sin θ", "0", "π"], ["Lemniscate", "r^2 = 9cos(2θ)", "0", "2π"],
  ["Spiral", "θ/2", "0", "6π"], ["8-petal rose", "4cos(4θ)", "0", "2π"], ["Rose 5/2", "4cos(2.5θ)", "0", "4π"], ["Butterfly", "e^(sin θ) − 2cos(4θ) + sin(θ/12)^5", "0", "24π"]
];
function polarF(src) { /* handles "r =", "r^2 =" */
  let s = String(src).trim().replace(/^r\s*=\s*/i, ""), sq = false;
  const m = s.match(/^r\s*\^\s*2\s*=\s*(.+)$/i) || s.match(/^r²\s*=\s*(.+)$/i); if (m) { s = m[1]; sq = true; }
  return { f: compile(s), sq };
}
function famInfo(P) {
  const { f, sq } = P, T = [0.3, 0.7, 1.13, 1.9, 2.6, 3.3, 4.1, 5.2, 5.9], close = (a, b) => Math.abs(a - b) < 1e-6 * (1 + Math.abs(b));
  const ok = g => T.every(t => close(f(t), g(t)));
  if (sq) {
    const a = f(0); if (Math.abs(a) > 1e-9 && ok(t => a * Math.cos(2 * t))) return { name: "Lemniscate (r² = a² cos 2θ)", facts: `Figure-eight with 2 loops along the polar axis, loop length √|a²| = ${n(Math.sqrt(Math.abs(a)))}. Only exists where cos 2θ ≥ 0.` };
    const b = f(PI / 4); if (Math.abs(b) > 1e-9 && ok(t => b * Math.sin(2 * t))) return { name: "Lemniscate (r² = a² sin 2θ)", facts: `Figure-eight with loops in Quadrants ${b > 0 ? "I and III" : "II and IV"}, loop length ${n(Math.sqrt(Math.abs(b)))}.` };
    return { name: "r² equation", facts: "Graphed as r = ±√(right side) wherever the right side is not negative." };
  }
  const c0 = f(0); if (ok(() => c0)) return { name: "Circle centered at the pole", facts: `Radius |r| = ${n(Math.abs(c0))}.` };
  for (let k = 1; k <= 12; k++) {
    const a = f(0); if (Math.abs(a) > 1e-9 && ok(t => a * Math.cos(k * t))) return k === 1 ? { name: "Circle through the pole (r = a cos θ)", facts: `Diameter |a| = ${n(Math.abs(a))}, center (${n(a / 2)}, 0) in rectangular form, symmetric about the polar axis. Traced once on [0, π].` } : { name: `Rose curve r = a cos(${k}θ)`, facts: `${k % 2 ? `n = ${k} is odd, so ${k} petals` : `n = ${k} is even, so 2n = ${2 * k} petals`}, each ${n(Math.abs(a))} long. One petal points along θ = 0. Traced once on [0, ${k % 2 ? "π" : "2π"}].` };
    const b = f(PI / (2 * k)); if (Math.abs(b) > 1e-9 && ok(t => b * Math.sin(k * t))) return k === 1 ? { name: "Circle through the pole (r = a sin θ)", facts: `Diameter |a| = ${n(Math.abs(b))}, center (0, ${n(b / 2)}) in rectangular form, symmetric about θ = π/2. Traced once on [0, π].` } : { name: `Rose curve r = a sin(${k}θ)`, facts: `${k % 2 ? `n = ${k} is odd, so ${k} petals` : `n = ${k} is even, so 2n = ${2 * k} petals`}, each ${n(Math.abs(b))} long. Traced once on [0, ${k % 2 ? "π" : "2π"}].` };
  }
  const lim = (a, b, trig) => { const q = Math.abs(a / b); const type = q < 1 - 1e-9 ? "Limaçon with an inner loop (|a/b| < 1)" : Math.abs(q - 1) < 1e-9 ? "Cardioid (|a| = |b|)" : q < 2 - 1e-9 ? "Dimpled limaçon (1 < |a/b| < 2)" : "Convex limaçon (|a/b| ≥ 2)"; return { name: type, facts: `r = a + b ${trig} θ with a = ${n(a)}, b = ${n(b)}. Maximum |r| = |a| + |b| = ${n(Math.abs(a) + Math.abs(b))}. Symmetric about ${trig === "cos" ? "the polar axis" : "the line θ = π/2"}.${q < 1 ? ` The inner loop is ${n(Math.abs(b) - Math.abs(a))} long.` : ""}` }; };
  let a = (f(0) + f(PI)) / 2, b = (f(0) - f(PI)) / 2; if (Math.abs(a) > 1e-9 && Math.abs(b) > 1e-9 && ok(t => a + b * Math.cos(t))) return lim(a, b, "cos");
  a = (f(PI / 2) + f(3 * PI / 2)) / 2; b = (f(PI / 2) - f(3 * PI / 2)) / 2; if (Math.abs(a) > 1e-9 && Math.abs(b) > 1e-9 && ok(t => a + b * Math.sin(t))) return lim(a, b, "sin");
  const k = f(1); if (Math.abs(k) > 1e-9 && ok(t => k * t)) return { name: "Archimedean spiral r = aθ", facts: `Each turn moves out by 2π|a| = ${n(TAU * Math.abs(k))}.` };
  return { name: "Not one of the standard families", facts: "The grapher still draws it. Use the trace and the table to study it." };
}
TOOLS.push({
  id: "polar", name: "Polar Grapher",
  stop() { PG.play = false; },
  mount(main) {
    main.innerHTML = `<h2>Polar grapher</h2>
<p class="lead">Type r as a function of θ (use <code>t</code> or <code>θ</code>). Teal means r ≥ 0, pink means r < 0, so the point is plotted on the opposite side. Press <b>Trace</b> to watch the curve being drawn.</p>
<div class="tool"><div class="fig"><svg id="pgSvg" viewBox="-260 -260 520 520" aria-label="Polar graph"></svg></div>
<div><div class="card note" id="pgFam"><h3>Build a curve with sliders</h3>
<div class="ctl">${Object.entries(FAMS).map(([k, v]) => `<button class="pill sm${PG.fam === k ? " dark" : ""}" data-fam="${k}">${v[0]}</button>`).join("")}</div>
<div class="ctl" id="pgTrigRow"><button class="pill sm" data-trig="cos">cos</button><button class="pill sm" data-trig="sin">sin</button><span class="big" id="pgEq" style="margin-left:6px"></span></div>
<div class="ctl" id="pgSa"><b style="width:1.2em">a</b><input type="range" id="pgRa" min="-6" max="6" step="0.5"><span id="pgVa" style="min-width:2.5em"></span></div>
<div class="ctl" id="pgSb"><b style="width:1.2em">b</b><input type="range" id="pgRb" min="-6" max="6" step="0.5"><span id="pgVb" style="min-width:2.5em"></span></div>
<div class="ctl" id="pgSk"><b style="width:1.2em">n</b><input type="range" id="pgRk" min="1" max="8" step="1"><span id="pgVk" style="min-width:2.5em"></span></div>
<p class="sub" id="pgFamHint" style="margin:2px 0 0"></p></div>
<div class="card soft">
<div class="ctl"><label style="white-space:nowrap"><span class="sw" style="background:#0f7a6c"></span>r₁ =</label><input type="text" id="pg1" class="wide"></div>
<div class="ctl"><label style="white-space:nowrap"><span class="sw" style="background:#6b3fa0"></span>r₂ =</label><input type="text" id="pg2" class="wide" placeholder="optional second curve"></div>
<div class="ctl"><label>θ from <input type="text" id="pgA" style="width:5em"></label><label>to <input type="text" id="pgB" style="width:5em"></label><button class="pill dark" id="pgGo">Graph</button></div>
<div class="ctl"><button class="pill teal" id="pgTr">▶ Trace</button><label class="sub">speed <input type="range" id="pgSp" min="0.25" max="3" step="0.25" style="width:110px"></label><button class="pill sm" id="pgTab">Table of values</button></div>
<div class="ctl"><input type="range" id="pgS" min="0" max="1" step="0.001" style="width:min(100%,320px)"><span class="sub">move θ by hand</span></div>
<div class="ctl sub">${PRESETS.map((p, i) => `<button class="pill sm" data-pr="${i}">${p[0]}</button>`).join("")}</div><p id="pgErr" class="err"></p></div>
<div id="pgOut"></div></div></div>`;
    $("#pg1").value = PG.r1; $("#pg2").value = PG.r2; $("#pgA").value = PG.t0; $("#pgB").value = PG.t1; $("#pgSp").value = PG.speed;
    const go = () => { PG.r1 = $("#pg1").value; PG.r2 = $("#pg2").value; PG.t0 = $("#pgA").value; PG.t1 = $("#pgB").value; PG.tr = null; draw(); };
    $("#pgGo").onclick = go; ["#pg1", "#pg2", "#pgA", "#pgB"].forEach(id => $(id).onkeydown = e => { if (e.key === "Enter") go(); });
    $$("[data-pr]", main).forEach(b => b.onclick = () => { const p = PRESETS[+b.dataset.pr]; $("#pg1").value = p[1]; $("#pgA").value = p[2]; $("#pgB").value = p[3]; $("#pg2").value = ""; PG.fam = "custom"; famUI(); go(); });
    const famUI = () => {
      $$("[data-fam]", main).forEach(x => x.classList.toggle("dark", x.dataset.fam === PG.fam));
      $$("[data-trig]", main).forEach(x => x.classList.toggle("dark", x.dataset.trig === PG.trig));
      const f = PG.fam, show = (id, on) => $(id).style.display = on ? "" : "none";
      show("#pgTrigRow", f !== "custom" && f !== "spir"); show("#pgSa", f !== "custom"); show("#pgSb", f === "lim"); show("#pgSk", f === "rose");
      $("#pgRa").value = PG.a; $("#pgRb").value = PG.b; $("#pgRk").value = PG.k;
      $("#pgVa").textContent = n(PG.a, 2); $("#pgVb").textContent = n(PG.b, 2); $("#pgVk").textContent = PG.k;
      const e = famBuild(); $("#pgEq").textContent = e ? (e[0].startsWith("r^2") ? e[0].replace("r^2", "r²") : "r = " + e[0]) : "";
      const hints = { rose: "n odd → n petals; n even → 2n petals. a is the petal length. Try n = 2, 3, 4, 5.", lim: "Watch the shape change as |a/b| crosses 1 (cardioid) and 2 (no dimple). Negative a or b flips it.", circ: "Diameter |a|, passing through the pole. cos: center on the x-axis; sin: center on the y-axis.", lem: "Only exists where the right side is ≥ 0. Loop length is |a|.", spir: "Each turn moves the curve out by 2π|a|.", custom: "Type any equation below, or tap a preset." };
      $("#pgFamHint").textContent = hints[f];
    };
    const famApply = () => { famUI(); const e = famBuild(); if (!e) return; [PG.r1, PG.t0, PG.t1] = e; PG.r2 = $("#pg2").value; $("#pg1").value = PG.r1; $("#pgA").value = PG.t0; $("#pgB").value = PG.t1; PG.tr = null; PG.play = false; $("#pgTr").textContent = "▶ Trace"; draw(); };
    $$("[data-fam]", main).forEach(b => b.onclick = () => { PG.fam = b.dataset.fam; if (PG.fam === "lim" && PG.b === 0) PG.b = 2; if (PG.a === 0) PG.a = 3; famApply(); });
    $$("[data-trig]", main).forEach(b => b.onclick = () => { PG.trig = b.dataset.trig; famApply(); });
    $("#pgRa").oninput = e => { PG.a = +e.target.value; famApply(); };
    $("#pgRb").oninput = e => { PG.b = +e.target.value; famApply(); };
    $("#pgRk").oninput = e => { PG.k = +e.target.value; famApply(); };
    $("#pg1").addEventListener("input", () => { if (PG.fam !== "custom") { PG.fam = "custom"; famUI(); } });
    famUI();
    $("#pgSp").oninput = e => PG.speed = +e.target.value;
    $("#pgTab").onclick = () => { PG.tab = !PG.tab; draw(); };
    $("#pgS").oninput = e => { PG.play = false; $("#pgTr").textContent = "▶ Trace"; const [a, b] = rng(); PG.tr = a + (b - a) * +e.target.value; draw(); };
    $("#pgTr").onclick = () => {
      PG.play = !PG.play; $("#pgTr").textContent = PG.play ? "■ Pause" : "▶ Trace";
      if (PG.play) { const [a, b] = rng(); if (PG.tr === null || PG.tr >= b - 1e-9) PG.tr = a; anim(dt => { if (!PG.play) return false; const [a2, b2] = rng(); PG.tr += dt * (b2 - a2) / 7 * PG.speed; if (PG.tr >= b2) { PG.tr = b2; PG.play = false; $("#pgTr").textContent = "▶ Trace"; draw(); return false; } draw(true); }); }
    };
    function rng() { try { const a = readAngle(PG.t0, "rad"), b = readAngle(PG.t1, "rad"); return b > a ? [a, b] : [0, TAU]; } catch (e) { return [0, TAU]; } }
    draw();
    function draw(fast) {
      let P1, P2 = null, a, b;
      try { P1 = polarF(PG.r1); if (PG.r2.trim()) P2 = polarF(PG.r2); [a, b] = [readAngle(PG.t0, "rad"), readAngle(PG.t1, "rad")]; if (!(b > a)) throw Error("The θ range must go from smaller to larger."); if ((b - a) / TAU > 40) throw Error("Use a θ range of at most 40 turns."); $("#pgErr").textContent = ""; }
      catch (e) { $("#pgErr").textContent = e.message; return; }
      const N = Math.ceil(900 * (b - a) / TAU) + 600;
      const sample = P => { const out = []; for (let i = 0; i <= N; i++) { const t = a + (b - a) * i / N, v = P.f(t); if (P.sq) { const r = v >= 0 ? Math.sqrt(v) : NaN; out.push([t, r, 1], [t, -r, 1]); } else out.push([t, v, 0]); } return out; };
      const S1 = sample(P1), S2 = P2 ? sample(P2) : [];
      let maxR = 0; S1.concat(S2).forEach(([, r]) => { if (isFinite(r) && Math.abs(r) < 1e6) maxR = Math.max(maxR, Math.abs(r)); });
      if (maxR < 1e-9) maxR = 1;
      const fixed = { rose: 6, circ: 6, lem: 6, lim: 6 }[PG.fam]; if (fixed && maxR <= fixed + 1e-9) maxR = fixed; /* fixed scale so slider changes are visible */
      const step = niceStep(maxR / 4), outer = Math.ceil(maxR / step - 1e-9) * step, sc = 215 / outer;
      let s = polarGrid(sc, outer, step);
      const until = PG.tr === null ? b : PG.tr;
      const draw1 = (S, col, sqMode) => {
        let out = ""; const segs = { pos: [], neg: [] }; let cur = null, sign = null;
        const push = () => { if (cur && cur.length > 1) segs[sign].push(cur); cur = null; };
        const list = sqMode ? [S.filter((_, i) => i % 2 === 0), S.filter((_, i) => i % 2 === 1)] : [S];
        list.forEach(L1 => { cur = null; L1.forEach(([t, r]) => { if (t > until + 1e-12 || !isFinite(r) || Math.abs(r) > outer * 4) { push(); return; } const sg = sqMode ? "pos" : r >= 0 ? "pos" : "neg"; if (sg !== sign) { if (cur) { cur.push([r * Math.cos(t) * sc, -r * Math.sin(t) * sc]); } push(); sign = sg; } if (!cur) cur = []; cur.push([r * Math.cos(t) * sc, -r * Math.sin(t) * sc]); }); push(); });
        segs.neg.forEach(p => out += `<path d="${pathFrom(p)}" fill="none" stroke="#c23a52" stroke-width="3" stroke-dasharray="${col === "#0f7a6c" ? "0" : "6 4"}"/>`);
        segs.pos.forEach(p => out += `<path d="${pathFrom(p)}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`);
        return out;
      };
      if (PG.tr !== null) { /* faint full curve under the trace */ const keep = PG.tr; PG.tr = null; s += `<g opacity=".14">${draw1(S1, "#0f7a6c", P1.sq)}${P2 ? draw1(S2, "#6b3fa0", P2.sq) : ""}</g>`; PG.tr = keep; }
      s += draw1(S1, "#0f7a6c", P1.sq); if (P2) s += draw1(S2, "#6b3fa0", P2.sq);
      /* intersections */
      let inter = [];
      if (P2 && !P1.sq && !P2.sq) {
        const add = (t, r) => { const x = r * Math.cos(t), y = r * Math.sin(t); if (!inter.some(q => Math.hypot(q.x - x, q.y - y) < 1e-4)) inter.push({ t, r, x, y }); };
        const root = (g, lo, hi) => { let glo = g(lo); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, gm = g(m); if ((gm < 0) === (glo < 0)) { lo = m; glo = gm; } else hi = m; } return (lo + hi) / 2; };
        const scan = (g, map) => { const M = 4000; let prev = g(a); for (let i = 1; i <= M; i++) { const t = a + (b - a) * i / M, cur = g(t); if (isFinite(prev) && isFinite(cur) && (prev === 0 || (prev < 0) !== (cur < 0)) && Math.abs(prev - cur) < outer) { const tt = root(g, t - (b - a) / M, t); const [tp, rp] = map(tt); if (isFinite(rp) && Math.abs(g(tt)) < 1e-6) add(tp, rp); } prev = cur; } };
        scan(t => P1.f(t) - P2.f(t), t => [t, P1.f(t)]);
        scan(t => P1.f(t) + P2.f(t + PI), t => [t, P1.f(t)]);
        const z1 = [], z2 = []; const zs = (P, arr) => { let pv = P.f(a); for (let i = 1; i <= 3000; i++) { const t = a + (b - a) * i / 3000, cv = P.f(t); if (isFinite(pv) && isFinite(cv) && (pv === 0 || (pv < 0) !== (cv < 0))) arr.push(t); pv = cv; } };
        zs(P1, z1); zs(P2, z2); if (z1.length && z2.length && !inter.some(q => Math.hypot(q.x, q.y) < 1e-4)) inter.push({ t: null, r: 0, x: 0, y: 0, pole: true });
        inter.forEach(q => s += C(q.x * sc, -q.y * sc, 6, "#111", `stroke="#fff" stroke-width="2"`));
      }
      /* trace point */
      let trInfo = "";
      if (PG.tr !== null && !P1.sq) {
        const t = PG.tr, r = P1.f(t), h = 1e-5, dr = (P1.f(t + h) - P1.f(t - h)) / (2 * h);
        if (isFinite(r)) {
          const R = outer * sc; s += L(0, 0, R * Math.cos(t), -R * Math.sin(t), "#0f7a6c", 1, `stroke-dasharray="4 4"`);
          s += L(0, 0, r * Math.cos(t) * sc, -r * Math.sin(t) * sc, r >= 0 ? "#0f7a6c" : "#c23a52", 2.5) + C(r * Math.cos(t) * sc, -r * Math.sin(t) * sc, 8, "#111", `stroke="#fff" stroke-width="2.5"`);
          const mv = Math.abs(dr) < 1e-6 ? "r is not changing (a turning point: maximum or minimum distance)" : (r > 0) === (dr > 0) ? "|r| is growing: the point moves <b>away from the pole</b>" : "|r| is shrinking: the point moves <b>toward the pole</b>";
          trInfo = `<div class="card note"><h3>At θ = ${radS(t, 3)} (${n(toDeg(t), 1)}°)</h3><div class="kv"><b>r</b><span>${n(r)} ${r < 0 ? "(negative: plotted opposite θ)" : ""}</span><b>dr/dθ</b><span>${n(dr)} (r is ${Math.abs(dr) < 1e-6 ? "level" : dr > 0 ? "increasing" : "decreasing"})</span><b>(x, y)</b><span>(${n(r * Math.cos(t), 3)}, ${n(r * Math.sin(t), 3)})</span></div><p style="margin:4px 0 0">${mv}.</p></div>`;
        }
      }
      $("#pgSvg").innerHTML = s;
      if (PG.tr !== null) $("#pgS").value = (PG.tr - a) / (b - a);
      if (fast && Math.random() < 0.7) { const o = $("#pgTrace"); if (o) o.innerHTML = trInfo; return; }
      /* analysis */
      const fam = famInfo(P1);
      let html = `<div class="card"><h3>${fam.name}</h3><p style="margin:0">${fam.facts}</p></div><div id="pgTrace">${trInfo}</div>`;
      if (!P1.sq) {
        const f = P1.f, same = g => [0.4, 1.1, 2.3, 3.7, 5.1].every(t => Math.abs(f(t) - g(t)) < 1e-7);
        const sym = [["Polar axis (x-axis)", "replace θ with −θ", same(t => f(-t))], ["Line θ = π/2 (y-axis)", "replace θ with π − θ", same(t => f(PI - t))], ["Pole (origin)", "replace θ with θ + π", same(t => f(t + PI))]];
        const zeros = []; let pv = f(a); for (let i = 1; i <= 4000; i++) { const t = a + (b - a) * i / 4000, cv = f(t); if (Math.abs(cv) < 1e-12 || (isFinite(pv) && isFinite(cv) && (pv < 0) !== (cv < 0) && Math.abs(pv) > 1e-12)) { let lo = t - (b - a) / 4000, hi = t; for (let j = 0; j < 50; j++) { const m = (lo + hi) / 2; if ((f(m) < 0) === (f(lo) < 0)) lo = m; else hi = m; } const z = (lo + hi) / 2; if (!zeros.some(w => Math.abs(w - z) < 1e-6)) zeros.push(z); } pv = cv; }
        let mx = -1, mt = 0; for (let i = 0; i <= 3000; i++) { const t = a + (b - a) * i / 3000, v = Math.abs(f(t)); if (isFinite(v) && v > mx + 1e-12) { mx = v; mt = t; } }
        html += `<div class="card"><h3>Facts on [${esc(PG.t0)}, ${esc(PG.t1)}]</h3><p style="margin:2px 0"><b>Farthest from the pole:</b> |r| = ${n(mx)} at θ = ${radS(mt, 3)}</p>
<p style="margin:2px 0"><b>Passes through the pole (r = 0) at:</b> ${zeros.length ? zeros.slice(0, 12).map(z => radS(z, 3)).join(", ") + (zeros.length > 12 ? " …" : "") : "never"}</p>
<p style="margin:6px 0 2px"><b>Symmetry tests</b> <span class="sub">(passing proves symmetry; failing does not always disprove it)</span></p>
<table class="v">${sym.map(([nm, how, ok], i) => `<tr><td>${nm}</td><td class="sub">${how}</td><td>${ok ? "✓ symmetric" : "–"}</td></tr>`).join("")}</table></div>`;
        if (PG.tab) { const rows = []; for (let k = Math.ceil(a / (PI / 12) - 1e-9); k * PI / 12 <= Math.min(b, a + TAU) + 1e-9 && rows.length < 25; k++) { const t = k * PI / 12, r = f(t); rows.push(`<tr><td>${radS(t)}</td><td>${n(r)}</td><td>(${n(r * Math.cos(t), 3)}, ${n(r * Math.sin(t), 3)})</td></tr>`); } html += `<div class="card"><h3>Table of values for r₁</h3><div class="scroll"><table class="v"><tr><th>θ</th><th>r</th><th>(x, y)</th></tr>${rows.join("")}</table></div></div>`; }
      }
      if (P2) html += `<div class="card"><h3>Where r₁ and r₂ meet</h3>${inter.length ? `<ul class="steps">${inter.map(q => `<li>${q.pole ? "the pole (both curves pass through r = 0, at different θ)" : `θ = ${radS(q.t, 3)}, r = ${n(q.r, 3)} → (x, y) = (${n(q.x, 3)}, ${n(q.y, 3)})`}</li>`).join("")}</ul>` : "<p>No intersections in this θ range.</p>"}<p class="sub" style="margin:0">Setting r₁ = r₂ only finds points reached at the <i>same</i> θ. The tool also checks the other names (−r, θ + π) and the pole, which algebra often misses.</p></div>`;
      $("#pgOut").innerHTML = html;
    }
  }
});

/* =====================================================================
   11 · COMPLEX NUMBERS IN POLAR FORM (multiply, De Moivre, n-th roots)
   ===================================================================== */
const CX = { mode: "mul", a: "1", b: "√3", c: "√2", d: "√2", nn: "5" };
TOOLS.push({
  id: "complex", name: "Complex Polar Form",
  mount(main) {
    main.innerHTML = `<h2>Complex numbers in polar (trigonometric) form</h2>
<p class="lead">z = a + bi = r(cos θ + i sin θ) = r·cis θ. Multiplying multiplies the lengths and <b>adds the angles</b>, which explains De Moivre's theorem and the n-th roots.</p>
<div class="tool"><div class="fig"><svg id="cxSvg" viewBox="-240 -240 480 480" aria-label="Complex plane"></svg></div>
<div><div class="card soft"><div class="ctl">${[["form", "Polar form"], ["mul", "Multiply z·w"], ["div", "Divide z/w"], ["pow", "Powers zⁿ"], ["root", "n-th roots"]].map(([k, l]) => `<button class="pill${CX.mode === k ? " dark" : ""}" data-md="${k}">${l}</button>`).join("")}</div>
<div class="ctl"><label>z = <input type="text" id="cxA" style="width:4.5em"></label> + <input type="text" id="cxB" style="width:4.5em"> i</div>
<div class="ctl" id="cxW"><label>w = <input type="text" id="cxC" style="width:4.5em"></label> + <input type="text" id="cxD" style="width:4.5em"> i</div>
<div class="ctl" id="cxN"><label>n = <input type="number" id="cxNN" min="1" max="12" style="width:4.5em"></label></div><button class="pill teal" id="cxGo">Show</button><p id="cxErr" class="err"></p></div><div id="cxOut"></div></div></div>`;
    const ids = { a: "cxA", b: "cxB", c: "cxC", d: "cxD", nn: "cxNN" }; Object.entries(ids).forEach(([k, id]) => { $("#" + id).value = CX[k]; $("#" + id).onkeydown = e => { if (e.key === "Enter") go(); }; });
    const go = () => { Object.entries(ids).forEach(([k, id]) => CX[k] = $("#" + id).value); draw(); };
    $("#cxGo").onclick = go; $("#cxNN").onchange = go;
    $$("[data-md]", main).forEach(b => b.onclick = () => { CX.mode = b.dataset.md; $$("[data-md]", main).forEach(x => x.classList.toggle("dark", x === b)); go(); });
    draw();
    function draw() {
      $("#cxW").style.display = CX.mode === "mul" || CX.mode === "div" ? "" : "none"; $("#cxN").style.display = CX.mode === "pow" || CX.mode === "root" ? "" : "none";
      let a, b, c, d, N; try { a = num(CX.a); b = num(CX.b); c = num(CX.c); d = num(CX.d); N = Math.round(+CX.nn); if (!(N >= 1 && N <= 12)) throw Error("Use n from 1 to 12."); $("#cxErr").textContent = ""; } catch (e) { $("#cxErr").textContent = e.message; return; }
      const r = Math.hypot(a, b), t = Math.atan2(b, a), rw = Math.hypot(c, d), tw = Math.atan2(d, c);
      const pol = (R, T) => `${rS(R)}(cos ${radS(T, 3)} + i sin ${radS(T, 3)})`;
      const rS = radicalS;
      const rect = (x, y) => `${n(x, 3)} ${y < 0 ? "−" : "+"} ${n(Math.abs(y), 3)}i`;
      let pts = [], html = "", poly = null, arcs = [];
      const T0 = mod(t, TAU);
      if (CX.mode === "form") { pts = [[a, b, "z", "#0f7a6c"]]; arcs.push([0, t, "#0f7a6c"]);
        html = `<div class="card"><p style="margin:2px 0">r = |z| = √(a² + b²) = √(${n(a * a)} + ${n(b * b)}) = <b>${rS(r)}</b></p><p style="margin:2px 0">θ = arg z: tan θ = b/a = ${n(b / a)}, with the point in ${quadOf(toDeg(T0)).q ? "Quadrant " + QN[quadOf(toDeg(T0)).q] : "an axis"} → θ = <b>${radS(T0)}</b></p><p class="big" style="margin:6px 0">z = ${pol(r, T0)}</p><p style="margin:0">= ${rS(r)}·cis ${radS(T0)} = ${rS(r)}·e<sup>i·${radS(T0)}</sup></p></div>`; }
      if (CX.mode === "mul" || CX.mode === "div") {
        const m = CX.mode === "mul", R = m ? r * rw : r / rw, T = m ? t + tw : t - tw, x = R * Math.cos(T), y = R * Math.sin(T);
        pts = [[a, b, "z", "#0f7a6c"], [c, d, "w", "#6b3fa0"], [x, y, m ? "z·w" : "z/w", "#c23a52"]]; arcs.push([0, t, "#0f7a6c"], [0, tw, "#6b3fa0"], [0, T, "#c23a52"]);
        html = `<div class="card"><p style="margin:2px 0">z = ${pol(r, T0)}</p><p style="margin:2px 0">w = ${pol(rw, mod(tw, TAU))}</p>
<p class="big" style="margin:6px 0">${m ? "z·w" : "z/w"} = ${rS(R)}(cos ${radS(mod(T, TAU), 3)} + i sin ${radS(mod(T, TAU), 3)})</p>
<p style="margin:2px 0">${m ? "Multiply the moduli" : "Divide the moduli"}: ${rS(r)} ${m ? "·" : "÷"} ${rS(rw)} = ${rS(R)}. ${m ? "Add" : "Subtract"} the angles: ${radS(T0, 3)} ${m ? "+" : "−"} ${radS(mod(tw, TAU), 3)} = ${radS(T, 3)}.</p><p style="margin:2px 0">In rectangular form: ${rect(x, y)}</p></div>`; }
      if (CX.mode === "pow") {
        for (let k = 1; k <= N; k++) { const R = Math.pow(r, k), T = k * t; pts.push([R * Math.cos(T), R * Math.sin(T), k === 1 ? "z" : `z${"⁰¹²³⁴⁵⁶⁷⁸⁹".split("")[k] || "^" + k}`.replace("z¹", "z"), k === N ? "#c23a52" : "#0f7a6c"]); }
        poly = pts.map(p => [p[0], p[1]]); arcs.push([0, N * t, "#c23a52"]);
        const R = Math.pow(r, N), T = N * t;
        html = `<div class="card"><p style="margin:2px 0">z = ${pol(r, T0)}</p><p style="margin:6px 0 2px"><b>De Moivre's theorem:</b> zⁿ = rⁿ(cos nθ + i sin nθ)</p>
<p class="big" style="margin:4px 0">z<sup>${N}</sup> = ${rS(r)}<sup>${N}</sup>(cos ${radS(N * T0, 3)} + i sin ${radS(N * T0, 3)}) = ${rS(R)}(cos ${radS(mod(T, TAU), 3)} + i sin ${radS(mod(T, TAU), 3)})</p>
<p style="margin:2px 0">= ${rect(R * Math.cos(T), R * Math.sin(T))}</p><p class="sub" style="margin:2px 0 0">Each multiplication by z turns by ${radS(T0, 3)} and stretches by ${rS(r)}${Math.abs(r - 1) < 1e-9 ? " (r = 1, so the powers stay on the unit circle)" : ""}.</p></div>`; }
      if (CX.mode === "root") {
        const R = Math.pow(r, 1 / N), list = [];
        for (let k = 0; k < N; k++) { const T = (T0 + TAU * k) / N; pts.push([R * Math.cos(T), R * Math.sin(T), "w" + "₀₁₂₃₄₅₆₇₈₉".split("")[k] + (k > 9 ? k : ""), "#c23a52"]); list.push(`w${"₀₁₂₃₄₅₆₇₈₉".split("")[k] ?? k} = ${rS(R)}·cis ${radS(T, 3)} = ${rect(R * Math.cos(T), R * Math.sin(T))}`); }
        pts.push([a, b, "z", "#0f7a6c"]); poly = pts.slice(0, N).map(p => [p[0], p[1]]); if (N > 2) poly.push(poly[0]);
        html = `<div class="card"><p style="margin:2px 0">z = ${pol(r, T0)}</p><p style="margin:6px 0 2px"><b>The ${N} n-th roots:</b> w<sub>k</sub> = ⁿ√r · cis((θ + 2πk)/n), k = 0, 1, …, ${N - 1}</p>
<p style="margin:2px 0">ⁿ√r = ${rS(r)}<sup>1/${N}</sup> = ${n(R)}; the roots are ${radS(TAU / N)} apart and form a regular ${N}-gon.</p><ul class="steps">${list.map(x => `<li>${x}</li>`).join("")}</ul></div>`; }
      /* plane */
      let M = 1; pts.forEach(p => M = Math.max(M, Math.abs(p[0]), Math.abs(p[1]))); const step = niceStep(M / 4), outer = Math.ceil(M / step) * step, sc = 200 / outer;
      let s = "";
      for (let v = -outer; v <= outer + 1e-9; v += step) { s += L(v * sc, -outer * sc, v * sc, outer * sc, "#f0f0f0", 1) + L(-outer * sc, v * sc, outer * sc, v * sc, "#f0f0f0", 1); if (Math.abs(v) > 1e-9) s += Tx(v * sc, 14, n(v, 2), `text-anchor="middle" font-size="11" fill="#888"`) + Tx(-6, -v * sc + 4, n(v, 2) + "i", `text-anchor="end" font-size="11" fill="#888"`); }
      s += L(-outer * sc, 0, outer * sc, 0, "#888", 1.3) + L(0, -outer * sc, 0, outer * sc, "#888", 1.3) + Tx(outer * sc - 4, -6, "Re", `text-anchor="end" font-size="13" fill="#555"`) + Tx(6, -outer * sc + 14, "Im", `font-size="13" fill="#555"`);
      if (CX.mode === "root" || (CX.mode === "pow" && Math.abs(r - 1) < 1e-9)) s += `<circle r="${(CX.mode === "root" ? Math.pow(r, 1 / N) : 1) * sc}" fill="none" stroke="#c23a52" stroke-opacity=".35" stroke-dasharray="5 4"/>`;
      if (poly) s += `<path d="${pathFrom(poly.map(p => [p[0] * sc, -p[1] * sc]))}" fill="${CX.mode === "root" ? "rgba(194,58,82,.07)" : "none"}" stroke="#c23a52" stroke-width="1.5" stroke-dasharray="${CX.mode === "pow" ? "4 3" : "0"}"/>`;
      arcs.forEach(([, T, col], i) => { const rr = 22 + i * 12, N2 = 60, p = []; for (let j = 0; j <= N2; j++) { const u = T * j / N2; p.push([rr * Math.cos(u), -rr * Math.sin(u)]); } s += `<path d="${pathFrom(p)}" fill="none" stroke="${col}" stroke-width="2"/>`; });
      pts.forEach(([x, y, lab, col]) => { s += L(0, 0, x * sc, -y * sc, col, 2) + C(x * sc, -y * sc, 6.5, col, `stroke="#fff" stroke-width="2"`) + Tx(x * sc + (x >= 0 ? 9 : -9), -y * sc - 8, lab, `text-anchor="${x >= 0 ? "start" : "end"}" font-size="15" font-weight="700" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="3"`); });
      $("#cxSvg").innerHTML = s; $("#cxOut").innerHTML = html;
    }
  }
});

/* =====================================================================
   12 · IDENTITY CHECKER + formula sheet
   ===================================================================== */
const ID = { l: "sin(2x)", r: "2sin x cos x" };
const IDS = [
  ["Pythagorean", [["sin²x + cos²x", "sin(x)^2 + cos(x)^2", "1"], ["1 + tan²x", "1 + tan(x)^2", "sec(x)^2"], ["1 + cot²x", "1 + cot(x)^2", "csc(x)^2"]]],
  ["Reciprocal & quotient", [["tan x", "tan x", "sin x / cos x"], ["cot x", "cot x", "cos x / sin x"], ["sec x", "sec x", "1/cos x"]]],
  ["Even / odd", [["sin(−x)", "sin(-x)", "-sin x"], ["cos(−x)", "cos(-x)", "cos x"], ["tan(−x)", "tan(-x)", "-tan x"]]],
  ["Cofunction", [["sin(π/2 − x)", "sin(π/2 - x)", "cos x"], ["tan(π/2 − x)", "tan(π/2 - x)", "cot x"]]],
  ["Sum & difference", [["sin(x + π/3)", "sin(x + π/3)", "sin x cos(π/3) + cos x sin(π/3)"], ["cos(x − π/4)", "cos(x - π/4)", "cos x cos(π/4) + sin x sin(π/4)"], ["tan(x + π/4)", "tan(x + π/4)", "(tan x + 1)/(1 - tan x)"]]],
  ["Double angle", [["sin 2x", "sin(2x)", "2sin x cos x"], ["cos 2x (three forms)", "cos(2x)", "1 - 2sin(x)^2"], ["tan 2x", "tan(2x)", "2tan x/(1 - tan(x)^2)"]]],
  ["Half angle & power reducing", [["sin²x", "sin(x)^2", "(1 - cos(2x))/2"], ["cos²x", "cos(x)^2", "(1 + cos(2x))/2"], ["tan(x/2)", "tan(x/2)", "(1 - cos x)/sin x"]]],
  ["Product ↔ sum", [["sin x cos 3x", "sin x cos(3x)", "(sin(4x) - sin(2x))/2"], ["cos x + cos 3x", "cos x + cos(3x)", "2cos(2x)cos x"]]],
  ["Common mistakes (false!)", [["sin 2x = 2 sin x ?", "sin(2x)", "2sin x"], ["sin(x + y) = sin x + sin y ?", "sin(x + π/3)", "sin x + sin(π/3)"], ["√(1 − cos²x) = sin x ?", "sqrt(1 - cos(x)^2)", "sin x"]]]
];
TOOLS.push({
  id: "identity", name: "Identity Checker",
  mount(main) {
    main.innerHTML = `<h2>Is it an identity?</h2>
<p class="lead">An identity is true for <b>every</b> x where both sides are defined. The tool graphs both sides and tests 600 values. If the graphs lie on top of each other everywhere, it is (almost certainly) an identity. One mismatch is enough to prove it is not.</p>
<div class="tool wide"><div class="fig"><svg id="idSvg" viewBox="0 0 960 360" aria-label="Both sides graphed"></svg></div>
<div class="tool" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div><div class="card soft"><div class="ctl"><label><span class="sw" style="background:#0f7a6c"></span>Left <input type="text" id="idL" class="wide"></label></div><div class="ctl"><label><span class="sw" style="background:#c23a52"></span>Right <input type="text" id="idR" class="wide"></label></div><button class="pill dark" id="idGo">Check</button><p id="idErr" class="err"></p></div><div id="idOut"></div></div>
<div class="card"><h3>Formula sheet: tap one to test it</h3>${IDS.map(([g, list]) => `<p style="margin:6px 0 2px"><b>${g}</b></p><div class="chips">${list.map(([lab, l, r]) => `<button class="pill sm" data-l="${esc(l)}" data-r="${esc(r)}">${esc(lab)}${g.startsWith("Common") ? "" : " = " + esc(r.replace(/\(x\)\^2/g, "²x").replace(/\*/g, "").replace(/-/g, "−"))}</button>`).join("")}</div>`).join("")}</div></div></div>`;
    $("#idL").value = ID.l; $("#idR").value = ID.r;
    const go = () => { ID.l = $("#idL").value; ID.r = $("#idR").value; draw(); };
    $("#idGo").onclick = go; [$("#idL"), $("#idR")].forEach(i => i.onkeydown = e => { if (e.key === "Enter") go(); });
    $$("[data-l]", main).forEach(b => b.onclick = () => { $("#idL").value = b.dataset.l; $("#idR").value = b.dataset.r; go(); window.scrollTo({ top: $("#idSvg").getBoundingClientRect().top + scrollY - 20, behavior: "smooth" }); });
    draw();
    function draw() {
      let f, g; try { f = compile(ID.l); g = compile(ID.r); $("#idErr").textContent = ""; } catch (e) { $("#idErr").textContent = e.message; return; }
      const x0 = -TAU, x1 = TAU, ox = 40, W = 890, oy = 15, H = 320, yM = 4;
      const X = x => ox + (x - x0) / (x1 - x0) * W, Y = y => oy + (yM - y) / (2 * yM) * H;
      let s = "";
      piTicks(x0, x1, PI / 2).forEach(t => { s += L(X(t), oy, X(t), oy + H, "#eee", 1); if (Math.abs(t) > 1e-9) s += Tx(X(t), Y(0) + 16, radS(t), `text-anchor="middle" font-size="12" fill="#666"`); });
      for (let y = -yM; y <= yM; y++) if (y) s += L(ox, Y(y), ox + W, Y(y), "#f2f2f2", 1) + Tx(X(0) - 4, Y(y) + 4, n(y), `text-anchor="end" font-size="11" fill="#888"`);
      s += L(ox, Y(0), ox + W, Y(0), "#888", 1.2) + L(X(0), oy, X(0), oy + H, "#888", 1.2);
      const cur = h => { const p = []; let pv = null; for (let i = 0; i <= 2000; i++) { const x = x0 + (x1 - x0) * i / 2000, y = h(x); const q = !isFinite(y) || Math.abs(y) > 12 ? null : [X(x), Y(y)]; if (pv && q && Math.abs(q[1] - pv[1]) > H * .8) p.push(null); p.push(q); pv = q; } return pathFrom(p); };
      s += `<clipPath id="idC"><rect x="${ox}" y="${oy}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#idC)"><path d="${cur(f)}" fill="none" stroke="#0f7a6c" stroke-width="6" stroke-opacity=".55"/><path d="${cur(g)}" fill="none" stroke="#c23a52" stroke-width="2.2" stroke-dasharray="7 5"/></g>`;
      let bad = null, tested = 0;
      for (let i = 0; i < 600; i++) { const x = -9.7 + i * 0.03237 + 0.0013 * Math.sin(i), a = f(x), b = g(x); if (!isFinite(a) || !isFinite(b) || Math.abs(a) > 1e8) continue; tested++; if (Math.abs(a - b) > 1e-7 * (1 + Math.abs(a))) { if (!bad || Math.abs(x) < Math.abs(bad[0])) bad = [x, a, b]; } }
      if (bad) s += L(X(bad[0]), Y(bad[1]), X(bad[0]), Y(bad[2]), "#111", 2) + C(X(bad[0]), Y(bad[1]), 5, "#0f7a6c") + C(X(bad[0]), Y(bad[2]), 5, "#c23a52");
      $("#idSvg").innerHTML = s;
      let nice = null; if (bad) { for (const t of [PI / 6, PI / 4, PI / 3, PI / 2, 2 * PI / 3, PI, 5 * PI / 6, -PI / 6, -PI / 4, -PI / 3, -PI / 2, 7 * PI / 6, 4 * PI / 3, 3 * PI / 2, PI / 12]) { const a = f(t), b = g(t); if (isFinite(a) && isFinite(b) && Math.abs(a - b) > 1e-7) { nice = [t, a, b]; break; } } }
      const ce = nice || bad;
      $("#idOut").innerHTML = bad ? `<div class="card warn"><h3>Not an identity</h3><p style="margin:0">Counterexample: x = ${radS(ce[0], 4)}. Left side = ${n(ce[1])}, right side = ${n(ce[2])}. One x where the two sides differ is enough to disprove it.</p></div>`
        : tested ? `<div class="card note"><h3>✓ Looks like an identity</h3><p style="margin:0">Both sides agree at all ${tested} test values where they are defined. A graph or a table is strong evidence, but a <b>proof</b> needs algebra: start with the more complicated side and rewrite it step by step using the identities on the right.</p></div>`
          : `<div class="card warn">Neither side is defined at the test values.</div>`;
    }
  }
});

/* standalone page has #tabs; books embed tools through window.TLAB */
window.TLAB = {
  tools: TOOLS.map(t => ({ id: t.id, name: t.name })),
  stop: stopAll,
  mount(id, el) { stopAll(); const t = TOOLS.find(x => x.id === id); if (t) t.mount(el); }
};
if (document.getElementById("tabs")) startLab();

})();
