/* Z-Math Textbook pages: one book page per topic, opened from a "Textbook" folder at the start of each unit.
   Content files call ZTB.unit(bookKey, unitId, {title, lessons:[…]}).
   A lesson: { n:"1.2", t, goal, vocab[], defs:[[term, text]], props:[{k:"Property"|"Theorem"|"Key concept", name, words, sym, ex}],
               figs:[{svg, cap}], why, ex:[{t, q, steps:[[math, reason]], ans, check}], warn[], prac:[[question, answer, kind]] } */
(function () {
"use strict";
const ZTB = window.ZTB = window.ZTB || { U: {} };
const M = "−";

/* ---------------- figures (SVG) ---------------- */
const F = ZTB.F = {};
const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" class="tb-svg" style="max-width:${w}px">${inner}</svg>`;
const T = (x, y, s, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.fs || 14}" text-anchor="${o.a || "middle"}" fill="${o.c || "#222"}"${o.b ? ' font-weight="700"' : ""}${o.i ? ' font-style="italic"' : ""}>${s}</text>`; };
const num = v => String(v).replace("-", M);
F.numline = (o) => { /* {min, max, step, pts:[[x,label,open,color]], ray:[from,dir,open], seg:[a,b,openA,openB], jumps:[[from,to,label]], w} */
  const W = o.w || 560, H = o.h || 92, L = 30, R = W - 30, y = 52, X = v => L + (v - o.min) / (o.max - o.min) * (R - L), st = o.step || 1; let g = "";
  g += `<path d="M${L - 14} ${y}H${R + 14}" stroke="#222" stroke-width="1.6"/><path d="M${L - 14} ${y}l8 -5v10z M${R + 14} ${y}l-8 -5v10z" fill="#222"/>`;
  for (let v = o.min; v <= o.max + 1e-9; v += st) g += `<path d="M${X(v)} ${y - 6}V${y + 6}" stroke="#222"/>` + T(X(v), y + 22, num(+v.toFixed(3)), { fs: 12.5 });
  const C = "#9b2226";
  (o.rays || (o.ray ? [o.ray] : [])).forEach(r => { const [a, d, op] = r, end = d > 0 ? R + 12 : L - 12; g += `<path d="M${X(a)} ${y}H${end}" stroke="${C}" stroke-width="5" opacity=".85"/><path d="M${end} ${y}l${d > 0 ? -10 : 10} -7v14z" fill="${C}"/><circle cx="${X(a)}" cy="${y}" r="7" fill="${op ? "#fff" : C}" stroke="${C}" stroke-width="2.5"/>`; });
  if (o.seg) { const [a, b, oa, ob] = o.seg; g += `<path d="M${X(a)} ${y}H${X(b)}" stroke="${C}" stroke-width="5" opacity=".85"/><circle cx="${X(a)}" cy="${y}" r="7" fill="${oa ? "#fff" : C}" stroke="${C}" stroke-width="2.5"/><circle cx="${X(b)}" cy="${y}" r="7" fill="${ob ? "#fff" : C}" stroke="${C}" stroke-width="2.5"/>`; }
  (o.jumps || []).forEach(([a, b, l], i) => { const mx = (X(a) + X(b)) / 2, hgt = 24 + (i % 2) * 6; g += `<path d="M${X(a)} ${y - 4}Q${mx} ${y - 4 - hgt * 2} ${X(b)} ${y - 4}" fill="none" stroke="#1d4e89" stroke-width="2"/><path d="M${X(b)} ${y - 4}l${b > a ? -9 : 9} -5l${b > a ? 2 : -2} 8z" fill="#1d4e89"/>` + T(mx, y - 8 - hgt, l, { fs: 13, c: "#1d4e89", b: 1 }); });
  (o.pts || []).forEach(([v, l, op, c]) => { g += `<circle cx="${X(v)}" cy="${y}" r="6" fill="${op ? "#fff" : (c || "#1d4e89")}" stroke="${c || "#1d4e89"}" stroke-width="2.5"/>` + (l ? T(X(v), y - 14, l, { fs: 13, c: c || "#1d4e89", b: 1 }) : ""); });
  return svg(W, H, g); };
F.plane = (o) => { /* {x:[a,b], y:[c,d], fns:[[f, color, label]], pts:[[x,y,label,color]], segs:[[x1,y1,x2,y2,color,dash]], shade:[f, above?], vlines:[[x,color,dash]], w, h} */
  const W = o.w || 360, H = o.h || 360, [x0, x1] = o.x || [-6, 6], [y0, y1] = o.y || [-6, 6], X = v => (v - x0) / (x1 - x0) * W, Y = v => H - (v - y0) / (y1 - y0) * H; let g = "";
  const sx = o.sx || 1, sy = o.sy || 1;
  for (let v = Math.ceil(x0 / sx) * sx; v <= x1; v += sx) g += `<path d="M${X(v)} 0V${H}" stroke="#e7e2d6"/>`; for (let v = Math.ceil(y0 / sy) * sy; v <= y1; v += sy) g += `<path d="M0 ${Y(v)}H${W}" stroke="#e7e2d6"/>`;
  if (o.shade) { const [f, ab] = o.shade; let d = `M0 ${ab ? 0 : H}`; for (let i = 0; i <= 120; i++) { const x = x0 + (x1 - x0) * i / 120; d += `L${X(x)} ${Math.max(-50, Math.min(H + 50, Y(f(x))))}`; } d += `L${W} ${ab ? 0 : H}Z`; g += `<path d="${d}" fill="rgba(29,78,137,.14)"/>`; }
  g += `<path d="M0 ${Y(0)}H${W}M${X(0)} 0V${H}" stroke="#333" stroke-width="1.4"/>`;
  const lab = o.lab || 2; for (let v = Math.ceil(x0 / lab) * lab; v <= x1; v += lab) if (v) g += T(X(v), Y(0) + 15, num(v), { fs: 11, c: "#666" }); const lby = o.laby || lab; for (let v = Math.ceil(y0 / lby) * lby; v <= y1; v += lby) if (v) g += T(X(0) - 6, Y(v) + 4, num(v), { fs: 11, c: "#666", a: "end" });
  g += T(W - 8, Y(0) - 7, "x", { i: 1 }) + T(X(0) + 9, 13, "y", { i: 1 });
  (o.vlines || []).forEach(([x, c, d]) => g += `<path d="M${X(x)} 0V${H}" stroke="${c}" stroke-width="2" ${d ? `stroke-dasharray="${d}"` : ""}/>`);
  (o.fns || []).forEach(([f, c, l, d, lx]) => { let p = "", pen = false; for (let i = 0; i <= 300; i++) { const x = x0 + (x1 - x0) * i / 300, y = f(x); if (!isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) { pen = false; continue; } p += (pen ? "L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1); pen = true; } g += `<path d="${p}" fill="none" stroke="${c}" stroke-width="2.8" ${d ? `stroke-dasharray="${d}"` : ""}/>`; if (l) { const xx = lx != null ? lx : x0 + (x1 - x0) * .78; g += T(X(xx) + 6, Y(f(xx)) - 8, l, { fs: 13.5, c, b: 1, a: "start" }); } });
  (o.segs || []).forEach(([a, b, c, d, col, dash]) => g += `<path d="M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}" stroke="${col || "#9b2226"}" stroke-width="2.2" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`);
  (o.pts || []).forEach(([a, b, l, c, open]) => g += `<circle cx="${X(a)}" cy="${Y(b)}" r="5" fill="${open ? "#fff" : (c || "#9b2226")}" stroke="${c || "#9b2226"}" stroke-width="2.2"/>` + (l ? T(X(a) + 8, Y(b) - 8, l, { fs: 13, c: c || "#9b2226", b: 1, a: "start" }) : ""));
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fffdf8"/>${g}`); };
F.balance = (left, right, o) => { o = o || {}; const W = 520, H = 190; let g = `<path d="M260 60V170M200 172H320" stroke="#555" stroke-width="5"/><path d="M80 60H440" stroke="#555" stroke-width="5"/><circle cx="260" cy="60" r="8" fill="#555"/>`;
  [[80, left], [440, right]].forEach(([x, s]) => { g += `<path d="M${x} 60L${x - 55} 120M${x} 60L${x + 55} 120" stroke="#888" stroke-width="1.5"/><path d="M${x - 70} 120H${x + 70}Q${x} 160 ${x - 70} 120Z" fill="#e8dcc3" stroke="#8a6d3b" stroke-width="2"/>` + T(x, 112, s, { fs: 19, b: 1 }); });
  if (o.note) g += T(260, 25, o.note, { fs: 14, c: "#9b2226", b: 1 }); return svg(W, H, g); };
F.box = (rows, cols, cells, o) => { /* area model: rows/cols labels, cells[i][j] */ o = o || {}; const cw = o.cw || 92, ch = o.ch || 56, W = 70 + cols.length * cw + 10, H = 44 + rows.length * ch + 10; let g = "";
  cols.forEach((c, j) => g += T(70 + j * cw + cw / 2, 30, c, { fs: 16, b: 1, c: "#1d4e89" })); rows.forEach((r, i) => g += T(56, 44 + i * ch + ch / 2 + 5, r, { fs: 16, b: 1, c: "#1d4e89", a: "end" }));
  rows.forEach((_, i) => cols.forEach((_, j) => { g += `<rect x="${70 + j * cw}" y="${44 + i * ch}" width="${cw}" height="${ch}" fill="${(o.fill && o.fill[i] && o.fill[i][j]) || "#fbf6ea"}" stroke="#8a6d3b" stroke-width="1.6"/>` + T(70 + j * cw + cw / 2, 44 + i * ch + ch / 2 + 6, cells[i][j], { fs: 17 }); }));
  return svg(W, H, g); };
F.tree = (rootV, kids) => { /* factor tree: kids = nested [value, [children]] */ let g = "", W = 0; const place = (node, x, y, w) => { const [v, ch] = node; const prime = !ch || !ch.length; g += `<circle cx="${x}" cy="${y}" r="19" fill="${prime ? "#fde8e8" : "#fbf6ea"}" stroke="${prime ? "#9b2226" : "#8a6d3b"}" stroke-width="1.8"/>` + T(x, y + 5, v, { fs: 15, b: 1, c: prime ? "#9b2226" : "#222" }); (ch || []).forEach((c, i) => { const cx = x + (i ? 1 : -1) * w / 2; g += `<path d="M${x} ${y + 19}L${cx} ${y + 56}" stroke="#8a6d3b"/>`; place(c, cx, y + 75, w / 2); }); };
  place([rootV, kids], 200, 26, 200); return svg(400, 26 + 75 * 4, g); };
F.tiles = (groups) => { /* algebra tiles: groups = [[label, nx, n1, neg]] → x-tiles (tall) and unit tiles */ let g = "", x = 10; const H = 120;
  groups.forEach(([lab, nx, n1, neg], gi) => { const x0 = x; for (let i = 0; i < Math.abs(nx); i++) { g += `<rect x="${x}" y="20" width="22" height="70" rx="3" fill="${nx < 0 ? "#eb5757" : "#2d9cdb"}" stroke="#1d1a16"/>` + T(x + 11, 60, nx < 0 ? M + "x" : "x", { fs: 13, b: 1, c: "#fff" }); x += 28; }
    for (let i = 0; i < Math.abs(n1); i++) { g += `<rect x="${x}" y="${68}" width="22" height="22" rx="3" fill="${n1 < 0 ? "#eb5757" : "#f2c94c"}" stroke="#1d1a16"/>` + T(x + 11, 84, n1 < 0 ? M : "1", { fs: 12, b: 1, c: n1 < 0 ? "#fff" : "#1d1a16" }); x += 28; }
    g += T((x0 + x - 6) / 2, 112, lab, { fs: 14, b: 1, c: "#1d4e89" }); x += gi < groups.length - 1 ? 30 : 0; if (gi < groups.length - 1) g += T(x - 15, 60, gi === groups.length - 2 && groups[groups.length - 1][3] ? "=" : "+", { fs: 22, b: 1 }); });
  return svg(x + 10, H, g); };
F.tape = (n, part, total, o) => { o = o || {}; const W = 460, w = (W - 20) / n; let g = ""; for (let i = 0; i < n; i++) g += `<rect x="${10 + i * w}" y="20" width="${w}" height="44" fill="${i < (o.shade || 0) ? "#dbe7f3" : "#fbf6ea"}" stroke="#8a6d3b" stroke-width="1.6"/>` + T(10 + i * w + w / 2, 48, part, { fs: 17, b: 1 });
  g += `<path d="M10 78H${W - 10}" stroke="#9b2226" stroke-width="1.6"/><path d="M10 72V84M${W - 10} 72V84" stroke="#9b2226" stroke-width="1.6"/>` + T(W / 2, 100, total, { fs: 16, b: 1, c: "#9b2226" }); return svg(W, 108, g); };
F.table = (head, rows, o) => `<table class="tb-tab${o && o.small ? " sm" : ""}"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
F.chips = (pos, neg, o) => { /* integer chips: pos/neg counts, pairs zero */ o = o || {}; const n = Math.max(pos, neg), W = 40 + Math.max(pos, neg, 1) * 34, H = 110; let g = "";
  for (let i = 0; i < pos; i++) g += `<circle cx="${30 + i * 34}" cy="30" r="13" fill="#f2c94c" stroke="#8a6d3b"/>` + T(30 + i * 34, 35, "+", { fs: 16, b: 1 });
  for (let i = 0; i < neg; i++) g += `<circle cx="${30 + i * 34}" cy="80" r="13" fill="#eb5757" stroke="#7a1f1f"/>` + T(30 + i * 34, 85, M, { fs: 16, b: 1, c: "#fff" });
  for (let i = 0; i < Math.min(pos, neg); i++) g += `<rect x="${14 + i * 34}" y="12" width="32" height="86" rx="10" fill="none" stroke="#1d4e89" stroke-dasharray="4 3"/>`; return svg(W, H, g); };

/* ---------------- checking answers ---------------- */
function evalExpr(s, vars) { /* tiny parser: + − × ÷ ^ √ ( ) implicit multiplication, variables a–z */
  s = s.replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/\s+/g, "").replace(/²/g, "^2").replace(/³/g, "^3").replace(/π|pi/gi, "(3.141592653589793)"); let i = 0;
  const peek = () => s[i], num = () => { let j = i; while (/[0-9.]/.test(s[i] || "")) i++; return parseFloat(s.slice(j, i)); };
  const prim = () => { const c = peek(); if (c === "(") { i++; const v = add(); if (s[i] === ")") i++; return v; } if (c === "√") { i++; return Math.sqrt(pow()); } if (/[0-9.]/.test(c || "")) return num(); if (/[a-z]/i.test(c || "")) { i++; if (!(c in vars)) throw 0; return vars[c]; } if (c === "-") { i++; return -pow(); } throw 0; };
  const pow = () => { let b = prim(); if (s[i] === "^") { i++; const e = s[i] === "(" ? prim() : (s[i] === "-" ? (i++, -prim()) : prim()); b = Math.pow(b, e); } return b; };
  const mul = () => { let v = pow(); for (;;) { const c = peek(); if (c === "*") { i++; v *= pow(); } else if (c === "/") { i++; v /= pow(); } else if (c && /[0-9a-z(√.]/i.test(c)) v *= pow(); else return v; } };
  const add = () => { let v = mul(); for (;;) { const c = peek(); if (c === "+") { i++; v += mul(); } else if (c === "-") { i++; v -= mul(); } else return v; } };
  const v = add(); if (i < s.length) throw 0; return v; }
const clean = s => String(s).trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/^[a-z]=/i, "").toLowerCase();
const nums = s => (String(s).replace(/[−–]/g, "-").match(/-?\d*\.?\d+(?:\/\d+)?|-?√\d+/g) || []).map(t => t.includes("/") ? t.split("/")[0] / t.split("/")[1] : t.includes("√") ? (t[0] === "-" ? -1 : 1) * Math.sqrt(+t.replace(/-?√/, "")) : +t);
ZTB.check = (user, ans, kind) => {
  if (!String(user).trim()) return null; kind = kind || "num"; const u = clean(user), a = clean(ans);
  if (u === a) return true;
  if (kind === "approx") { const [v, tol] = String(ans).split("~").map(Number); try { const x = evalExpr(u, {}); return Math.abs(x - v) <= (tol || 0.01) + 1e-12; } catch (e) { return false; } }
  if (kind === "num") { try { const x = evalExpr(u, {}), y = evalExpr(a, {}); return Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)); } catch (e) { return false; } }
  if (kind === "set") { if (/no|none|∅/.test(a)) return /no|none|∅/.test(u); const ev = t => t.split(/,|;|or|and/).map(p => p.trim().replace(/^[a-z]=/, "")).filter(Boolean).map(p => { try { return evalExpr(p, {}); } catch (e) { return NaN; } }).sort((p, q) => p - q);
    const A = ev(u), Bv = ev(a); return A.length === Bv.length && A.every((v, k) => Math.abs(v - Bv[k]) < 1e-4 * Math.max(1, Math.abs(Bv[k]))); }
  if (kind === "ineq") { const n = s => s.replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/^([\d.\-/]+)(<=|>=|<|>)([a-z])$/, (m, c, o, v) => v + { "<": ">", ">": "<", "<=": ">=", ">=": "<=" }[o] + c); return n(u) === n(a); }
  if (kind === "fac") { if (!/\(/.test(u) || /^\(?[^()]*\)?$/.test(u) && !/\)\(|\)\^|[0-9a-z]\(/.test(u)) return false; kind = "expr"; }
  if (kind === "expr") { const vs = [...new Set((a + u).match(/[a-z]/g) || [])]; try { for (let k = 0; k < 6; k++) { const env = {}; vs.forEach((v, j) => env[v] = 1.3 + k * .71 + j * 1.17); const x = evalExpr(u, env), y = evalExpr(a, env); if (!isFinite(x) || Math.abs(x - y) > 1e-6 * Math.max(1, Math.abs(y))) return false; } return true; } catch (e) { return false; } }
  if (kind === "text") return ans.split("|").some(t => clean(t) === u);
  return false; };

/* ---------------- page ---------------- */
const K = { Property: "#1d4e89", Theorem: "#7a1f1f", "Key concept": "#2a6f4a", Rule: "#1d4e89", Formula: "#6a3d9a" };
const supsub = h => h.replace(/\^\{([^{}]*)\}/g, "<sup>$1</sup>").replace(/_\{([^{}]*)\}/g, "<sub>$1</sub>");
function page(book, u, L, idx, total) { return supsub(page0(book, u, L, idx, total)); }
function page0(book, u, L, idx, total) {
  const U = ZTB.U[book][u], id = `tb-${u}-${idx}`, n = U.live ? U.live.num + "." + (idx + 1) : L.n;
  const defs = (L.defs || []).map(([t, d]) => `<div class="tb-def"><span class="tb-tag">Definition</span><b>${t}</b> ${d}</div>`).join("");
  const props = (L.props || []).map((p, i) => `<div class="tb-prop" style="--c:${K[p.k || "Property"] || "#1d4e89"}"><div class="tb-ph"><span>${p.k || "Property"} ${n}.${i + 1}</span> ${p.name}</div><div class="tb-pg">${p.words ? `<div><i>Words</i>${p.words}</div>` : ""}${p.sym ? `<div><i>Symbols</i>${p.sym}</div>` : ""}${p.ex ? `<div><i>Example</i>${p.ex}</div>` : ""}</div></div>`).join("");
  const figs = (L.figs || []).map((f, i) => `<figure class="tb-fig">${f.svg}<figcaption><b>Figure ${n}${L.figs.length > 1 ? String.fromCharCode(97 + i) : ""}.</b> ${f.cap}</figcaption></figure>`).join("");
  const exs = (L.ex || []).map((e, i) => `<div class="tb-ex"><div class="tb-exh"><span>Example ${i + 1}</span> ${e.t || ""}</div><div class="tb-q">${e.q}</div><div class="tb-sol"><div class="tb-solh">Solution</div><table class="tb-steps">${e.steps.map(([m, r]) => `<tr><td class="m">${m}</td><td class="r">${r || ""}</td></tr>`).join("")}</table>${e.ans ? `<div class="tb-ans">${e.ans}</div>` : ""}${e.check ? `<div class="tb-chk"><b>Check.</b> ${e.check}</div>` : ""}</div></div>`).join("");
  const esc = t => String(t).replace(/<(?!\/?(sup|sub|span|b|i|br)\b)/g, "&lt;");
  const pr = (L.prac || []).map(([q, a, k], i) => `<li><span class="tb-pq">${esc(q)}</span><span class="tb-pin"><input type="text" data-a="${String(a).replace(/"/g, "&quot;")}" data-k="${k || "num"}" aria-label="answer ${i + 1}" autocomplete="off" spellcheck="false"><b class="tb-mk"></b></span><span class="tb-key">${esc(k === "approx" ? "≈ " + String(a).split("~")[0] : String(a).split("|")[0])}</span></li>`).join("");
  return `<article class="tb-page" id="${id}">
  <div class="tb-run"><span>${ZTB.U[book].bookName || "Z-Math"}</span><span>Unit ${U.live ? U.live.num : U.num} · ${U.title}</span></div>
  <header class="tb-head"><div class="tb-n">${n}</div><div><h2>${L.t}</h2>${L.goal ? `<p class="tb-goal"><b>Goal.</b> ${L.goal}</p>` : ""}</div></header>
  <div class="tb-body"><aside class="tb-side">${(L.vocab || []).length ? `<div class="tb-voc"><b>Vocabulary</b>${L.vocab.map(v => `<span>${v}</span>`).join("")}</div>` : ""}${L.recall ? `<div class="tb-voc tb-rec"><b>Remember</b>${L.recall}</div>` : ""}</aside>
  <div class="tb-main">${L.intro ? `<p class="tb-intro">${L.intro}</p>` : ""}${defs}${props}${figs}${L.why ? `<div class="tb-why"><b>Why it works.</b> ${L.why}</div>` : ""}
  ${exs ? `<h3 class="tb-h3">Worked examples</h3>${exs}` : ""}${(L.warn || []).length ? `<div class="tb-warn"><b>Watch out</b><ul>${L.warn.map(w => `<li>${w}</li>`).join("")}</ul></div>` : ""}
  ${pr ? `<h3 class="tb-h3">Practice</h3><p class="tb-pnote">Type each answer and press <b>Check</b>. Fractions like 3/4 and expressions like 2x+5 are fine.</p><ol class="tb-prac">${pr}</ol><div class="tb-btns noprint"><button type="button" class="tb-b" data-tb="check">Check answers</button><button type="button" class="tb-b" data-tb="key">Show answer key</button><button type="button" class="tb-b" data-tb="clear">Clear</button><button type="button" class="tb-b" data-tb="print">Print this page</button></div><div class="tb-score"></div>` : ""}
  </div></div><div class="tb-foot"><span>Lesson ${n}</span><span>page ${idx + 1} of ${total}</span></div></article>`; }

ZTB.unit = (book, u, data) => { ZTB.U[book] = ZTB.U[book] || {}; ZTB.U[book][u] = data; };
ZTB.book = () => { const m = location.pathname.match(/\/(algebra-1|algebra-2|geometry|ap-precalculus|trigonometry|ap-calculus-ab|ap-calculus-bc|linear-algebra|multivariable-calculus|pde|discrete-math|ap-statistics)\//); return m ? m[1] : ""; };
ZTB.has = id => { const b = ZTB.book(); return !!(ZTB.U[b] && ZTB.U[b][id] && ZTB.U[b][id].lessons.length); };
ZTB.html = (id, u) => { const b = ZTB.book(), U = ZTB.U[b][id], Ls = U.lessons; if (u && u.num != null) U.live = { num: u.num };
  return `<div class="tb-wrap" data-tbu="${id}"><div class="tb-toc noprint"><b>Lessons in this unit</b>${Ls.map((L, i) => `<button type="button" data-tbl="${i}"${i ? "" : ' class="on"'}><span>${U.live ? U.live.num + "." + (i + 1) : L.n}</span> ${L.t}</button>`).join("")}</div><div class="tb-stage">${page(b, id, Ls[0], 0, Ls.length)}</div><div class="tb-nav noprint"><button type="button" class="tb-b" data-tbn="-1">← Previous lesson</button><button type="button" class="tb-b" data-tbn="1">Next lesson →</button></div></div>`; };
ZTB.bind = root => { (root || document).querySelectorAll("[data-tbu]").forEach(w => { if (w.dataset.tbReady) return; w.dataset.tbReady = 1; const b = ZTB.book(), id = w.dataset.tbu, Ls = ZTB.U[b][id].lessons; let cur = 0;
  const show = i => { cur = Math.max(0, Math.min(Ls.length - 1, i)); w.querySelector(".tb-stage").innerHTML = page(b, id, Ls[cur], cur, Ls.length); w.querySelectorAll("[data-tbl]").forEach(x => x.classList.toggle("on", +x.dataset.tbl === cur)); if (window.renderMathFix) try { window.renderMathFix(w); } catch (e) {} };
  w.addEventListener("click", e => { const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.tbl) { show(+t.dataset.tbl); return; } if (t.dataset.tbn) { show(cur + +t.dataset.tbn); w.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const pg = w.querySelector(".tb-page"), act = t.dataset.tb; if (!act) return;
    if (act === "print") { pg.classList.add("tb-printing"); document.body.classList.add("tb-print"); window.print(); setTimeout(() => { document.body.classList.remove("tb-print"); pg.classList.remove("tb-printing"); }, 500); return; }
    if (act === "key") { pg.classList.toggle("tb-showkey"); t.textContent = pg.classList.contains("tb-showkey") ? "Hide answer key" : "Show answer key"; return; }
    let ok = 0, n = 0; pg.querySelectorAll(".tb-prac input").forEach(inp => { const mk = inp.nextElementSibling; if (act === "clear") { inp.value = ""; mk.textContent = ""; inp.className = ""; return; } const r = ZTB.check(inp.value, inp.dataset.a, inp.dataset.k); n++; if (r) ok++; mk.textContent = r === null ? "" : r ? "✓" : "✗"; inp.className = r === null ? "" : r ? "ok" : "no"; });
    pg.querySelector(".tb-score").textContent = act === "check" ? `${ok} of ${n} correct${ok === n ? " — excellent!" : ". Fix the ✗ answers, or open the answer key."}` : ""; }); }); };

const CSS = `.tb-wrap{margin:6px 0 10px}.tb-toc{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 12px}.tb-toc>b{font:700 15px 'EB Garamond',Georgia,serif;margin-right:6px}
.tb-toc button{font:600 15.5px 'EB Garamond',Georgia,serif;border:1.5px solid #7a1f1f;color:#7a1f1f;background:#fff;border-radius:8px;padding:4px 11px;cursor:pointer}.tb-toc button span{font-weight:800}.tb-toc button.on{background:#7a1f1f;color:#fff}
.tb-page{background:#fffdf8;border:1px solid #d9d0bd;box-shadow:0 2px 0 #e9e1cf,0 6px 18px rgba(60,40,10,.12);border-radius:3px;max-width:880px;margin:0 auto;padding:26px 38px 18px;font-family:'EB Garamond',Georgia,serif;color:#1d1a16;font-size:18px;line-height:1.55}
.tb-run{display:flex;justify-content:space-between;font-size:12.5px;letter-spacing:.16em;text-transform:uppercase;color:#7a6a50;border-bottom:1px solid #d9d0bd;padding-bottom:6px;margin-bottom:14px}
.tb-head{display:flex;gap:16px;align-items:flex-start;margin-bottom:10px}.tb-n{flex:none;background:#7a1f1f;color:#fff;font:800 26px 'EB Garamond',Georgia,serif;padding:6px 14px;border-radius:2px}.tb-page .tb-head h2{margin:0!important;font:700 31px/1.1 'EB Garamond',Georgia,serif!important;color:#1d1a16!important;border:none!important;padding:0!important;background:none!important}.tb-goal{margin:6px 0 0;color:#4a4236;font-size:17px}
.tb-body{display:grid;grid-template-columns:170px 1fr;gap:22px}.tb-body>*{min-width:0}.tb-tab{display:block;overflow-x:auto;max-width:100%}.tb-steps{max-width:100%}.tb-fig svg{max-width:100%;height:auto}.tb-side{font-size:15.5px}.tb-voc{border-top:3px solid #7a1f1f;padding-top:6px;margin-bottom:14px}.tb-voc b{display:block;font-variant:small-caps;font-size:17px;color:#7a1f1f;margin-bottom:4px}.tb-voc span{display:block;padding:2px 0;border-bottom:1px dotted #cfc4ab}.tb-rec{border-top-color:#1d4e89}.tb-rec b{color:#1d4e89}
.tb-intro{margin:0 0 12px}.tb-main p{margin:8px 0}
.tb-def{border-left:4px solid #b08d57;background:#fbf6ea;padding:8px 12px;margin:10px 0}.tb-tag{font:700 11.5px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8a6d3b;display:block;margin-bottom:2px}
.tb-prop{border:1.6px solid var(--c);margin:12px 0;border-radius:2px}.tb-ph{background:var(--c);color:#fff;padding:5px 12px;font-weight:700}.tb-ph span{font:700 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;margin-right:6px;opacity:.9}
.tb-pg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}.tb-pg>div{padding:8px 12px;border-right:1px solid #e2d9c6}.tb-pg>div:last-child{border-right:none}.tb-pg i{display:block;font:700 11.5px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#7a6a50;font-style:normal;margin-bottom:2px}
.tb-fig{margin:16px 0;text-align:center}.tb-svg{width:100%;height:auto}.tb-fig figcaption{font-size:15.5px;color:#4a4236;margin-top:4px;font-style:italic}.tb-fig figcaption b{font-style:normal}
.tb-figrow{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.tb-figrow .tb-svg{width:100%}@media (max-width:760px){.tb-figrow{grid-template-columns:1fr 1fr}}
.tb-why{background:#eef4f9;border-left:4px solid #1d4e89;padding:9px 13px;margin:12px 0}
.tb-page .tb-h3{font-family:'EB Garamond',Georgia,serif!important;font-size:22px;margin:22px 0 6px;border-bottom:2px solid #7a1f1f;color:#7a1f1f;font-variant:small-caps;letter-spacing:.03em}
.tb-ex{margin:12px 0 16px}.tb-exh{font-weight:700;font-size:18.5px}.tb-exh span{background:#1d1a16;color:#fff;font:700 12.5px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:2px 8px;margin-right:6px;vertical-align:2px}.tb-q{margin:4px 0}
.tb-sol{border-left:2px solid #cfc4ab;padding-left:14px;margin-left:4px}.tb-solh{font:700 12px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#2a6f4a;margin:6px 0 2px}
.tb-steps{border-collapse:collapse;width:100%}.tb-steps td{padding:3px 8px;vertical-align:top;border-bottom:1px dotted #e0d6c0}.tb-steps td.m{white-space:normal;font-size:18.5px}.tb-steps td.r{color:#5b5246;font-size:16px;font-style:italic;width:48%}
.tb-ans{margin:6px 0 0;font-weight:700;color:#7a1f1f}.tb-chk{font-size:16px;color:#3c4a3a}
.tb-warn{background:#fdf1ef;border:1.5px solid #d9826f;padding:8px 14px;margin:14px 0}.tb-warn b{color:#9b2226;font-variant:small-caps;font-size:18px}.tb-warn ul{margin:2px 0;padding-left:20px}
.tb-pnote{font-size:15.5px;color:#5b5246}.tb-prac{columns:2;column-gap:28px;padding-left:24px}.tb-prac li{break-inside:avoid;margin:0 0 10px}.tb-pq{display:block}.tb-pin{display:inline-flex;gap:6px;align-items:center}
.tb-prac input{font:17px 'EB Garamond',Georgia,serif;width:150px;padding:2px 7px;border:1.4px solid #b08d57;border-radius:4px;background:#fff}.tb-prac input.ok{border-color:#2a6f4a;background:#eef8f1}.tb-prac input.no{border-color:#9b2226;background:#fdf1ef}.tb-mk{font-size:18px}
.tb-key{display:none;color:#2a6f4a;font-weight:700;margin-left:8px}.tb-showkey .tb-key{display:inline}
.tb-btns{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.tb-b{font:600 15.5px 'EB Garamond',Georgia,serif;border:1.5px solid #1d1a16;background:#fff;border-radius:999px;padding:4px 14px;cursor:pointer}.tb-b:hover{background:#1d1a16;color:#fff}.tb-score{font-weight:700;color:#2a6f4a;min-height:1em}
.tb-tab{border-collapse:collapse;margin:8px auto;font-size:16.5px}.tb-tab th,.tb-tab td{border:1px solid #cfc4ab;padding:4px 12px;text-align:center}.tb-tab th{background:#f3ead6}
.tb-foot{display:flex;justify-content:space-between;border-top:1px solid #d9d0bd;margin-top:14px;padding-top:6px;font-size:13px;color:#7a6a50;letter-spacing:.1em;text-transform:uppercase}
.tb-nav{display:flex;justify-content:space-between;max-width:880px;margin:10px auto 0}
.tb-fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.05;margin:0 2px;font-size:.92em}.tb-fr>span:first-child{border-bottom:1.3px solid currentColor;padding:0 2px}
@media (max-width:760px){.tb-page{padding:18px 16px}.tb-body{grid-template-columns:1fr}.tb-side{order:2}.tb-prac{columns:1}.tb-steps td.m{white-space:normal}.tb-head h2{font-size:25px}}
@media print{body.tb-print *{visibility:hidden}body.tb-print .tb-printing,body.tb-print .tb-printing *{visibility:visible}body.tb-print .tb-printing{position:absolute;left:0;top:0;box-shadow:none;border:none;max-width:none}.tb-printing .noprint{display:none!important}}`;
if (!document.getElementById("tb-css")) { const s = document.createElement("style"); s.id = "tb-css"; s.textContent = CSS; document.head.appendChild(s); }
ZTB.fr = (a, b) => `<span class="tb-fr"><span>${a}</span><span>${b}</span></span>`;
})();
