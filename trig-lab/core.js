/* Trig & Polar Lab: shared helpers (math parser, formatting, SVG, routing) */
"use strict";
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
