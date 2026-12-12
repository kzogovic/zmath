/* Discrete Math tools for the Z-Math Interactive Labs */
(function () {
"use strict";
const { dec, near, C, Plot, PI } = ZL, M = "−";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* ---------- a small parser for logic and set expressions ---------- */
function lex(s, sets) {
  const map = sets ? [["∪", "|"], ["union", "|"], ["+", "|"], ["∩", "&"], ["intersect", "&"], ["−", "-"], ["\\", "-"], ["Δ", "^"], ["⊕", "^"], ["ᶜ", "'"], ["’", "'"]]
    : [["<->", "="], ["<=>", "="], ["↔", "="], ["iff", "="], ["->", ">"], ["=>", ">"], ["→", ">"], ["∧", "&"], ["and", "&"], ["&&", "&"], ["∨", "|"], ["or", "|"], ["||", "|"], ["⊕", "^"], ["xor", "^"], ["¬", "!"], ["not", "!"], ["~", "!"]];
  let t = " " + s + " "; map.forEach(([a, b]) => { t = t.split(a).join(` ${b} `); });
  if (!sets) t = t.replace(/\bv\b/g, " | ");
  return t.replace(/([()!&|^>=\-'])/g, " $1 ").trim().split(/\s+/).filter(Boolean);
}
function parse(tokens, sets) { let i = 0; const peek = () => tokens[i], eat = x => { if (tokens[i] !== x) throw new Error(`expected “${x}”`); i++; };
  const prim = () => { const t = tokens[i++]; if (t === "(") { const e = expr(); eat(")"); return post(e); } if (!sets && t === "!") return { op: "!", a: prim() }; if (!sets && /^(T|F|1|0)$/.test(t)) return { c: /T|1/.test(t) }; if (sets && t === "U") return post({ c: true }); if (sets && (t === "∅" || t === "0")) return post({ c: false });
    if (t && /^[a-zA-Z]$/.test(t) && (sets ? /[ABC]/.test(t.toUpperCase()) : /[pqrs]/.test(t.toLowerCase()))) return post({ v: sets ? t.toUpperCase() : t.toLowerCase() }); throw new Error(t ? `unknown symbol “${t}”` : "the expression ends too early"); };
  const post = e => { while (sets && peek() === "'") { i++; e = { op: "!", a: e }; } return e; };
  const bin = (next, ops) => () => { let a = next(); while (ops.includes(peek())) { const op = tokens[i++]; a = { op, a, b: next() }; } return a; };
  const and = bin(prim, ["&"]), xor = bin(and, ["^", "-"]), or = bin(xor, ["|"]);
  const imp = () => { const a = or(); if (peek() === ">") { i++; return { op: ">", a, b: imp() }; } return a; };
  const expr = sets ? or : bin(imp, ["="]);
  const e = expr(); if (i < tokens.length) throw new Error(`unexpected “${tokens[i]}”`); return e; }
const ev = (e, env) => { if (e.c !== undefined) return e.c; if (e.v) return env[e.v]; const a = ev(e.a, env); if (e.op === "!") return !a; const b = ev(e.b, env); return { "&": a && b, "|": a || b, "^": a !== b, ">": !a || b, "=": a === b, "-": a && !b }[e.op]; };
const vars = (e, s) => { s = s || new Set(); if (e.v) s.add(e.v); if (e.a) vars(e.a, s); if (e.b) vars(e.b, s); return s; };
const show = (e, sets) => { if (e.c !== undefined) return sets ? (e.c ? "U" : "∅") : (e.c ? "T" : "F"); if (e.v) return e.v; if (e.op === "!") return sets ? (e.a.v ? e.a.v + "ᶜ" : `(${show(e.a, sets)})ᶜ`) : "¬" + (e.a.v || e.a.c !== undefined ? show(e.a) : `(${show(e.a)})`); const S = sets ? { "&": "∩", "|": "∪", "^": "Δ", "-": "−" } : { "&": "∧", "|": "∨", "^": "⊕", ">": "→", "=": "↔" }; const w = x => (x.op && x.op !== "!") ? `(${show(x, sets)})` : show(x, sets); return `${w(e.a)} ${S[e.op]} ${w(e.b)}`; };

/* 1. Truth tables */
ZL.add("dm_truth", { lab: "Truth tables", title: "Truth Table Builder", aka: "type any statement with p, q, r",
  intro: "Type a statement using p, q, r (and s). You can type the symbols or words: <b>not ¬ ~</b>, <b>and ∧ &amp;</b>, <b>or ∨ |</b>, <b>→ -&gt;</b>, <b>↔ &lt;-&gt;</b>, <b>xor ⊕</b>. The lab builds the full truth table and tells you whether the statement is a tautology. Type a second statement to test whether the two are logically equivalent.",
  rules: ["p → q is false only when p is true and q is false.", "Tautology: true in every row. Contradiction: false in every row.", "Two statements are equivalent when their columns match in every row (for example p → q ≡ ¬q → ¬p).", "With n variables the table has 2ⁿ rows."],
  params: [{ k: "e1", lab: "statement 1", type: "text", v: "(p → q) ∧ (q → r) → (p → r)" }, { k: "e2", lab: "statement 2 (optional)", type: "text", v: "" }],
  view: "html",
  presets: [["De Morgan: ¬(p ∧ q) vs ¬p ∨ ¬q", { e1: "¬(p ∧ q)", e2: "¬p ∨ ¬q" }], ["contrapositive", { e1: "p → q", e2: "¬q → ¬p" }], ["converse (not equivalent)", { e1: "p → q", e2: "q → p" }], ["p → q ≡ ¬p ∨ q", { e1: "p → q", e2: "¬p ∨ q" }], ["contradiction p ∧ ¬p", { e1: "p ∧ ¬p", e2: "" }], ["distributive law", { e1: "p ∧ (q ∨ r)", e2: "(p ∧ q) ∨ (p ∧ r)" }]],
  extraHTML: true,
  draw(p) { let E1, E2, err = ""; try { E1 = parse(lex(p.e1)); } catch (e) { err = "Statement 1: " + e.message; } if (p.e2.trim()) try { E2 = parse(lex(p.e2)); } catch (e) { err += (err ? "<br>" : "") + "Statement 2: " + e.message; }
    const kb = `<div class="zl-ctl">${["¬", "∧", "∨", "→", "↔", "⊕", "(", ")", "p", "q", "r"].map(s => `<button type="button" class="zl-pill sm" data-a="ins" data-s="${s}">${s}</button>`).join("")}<span class="zl-sub">(adds to statement 1)</span></div>`;
    if (err || !E1) return { html: `<div class="zl-card"><p class="zl-warn">${err || "Type a statement."}</p></div>`, extra: kb };
    const V = [...new Set([...vars(E1), ...(E2 ? vars(E2) : [])])].sort(); const n = V.length, R = []; for (let m = (1 << n) - 1; m >= 0; m--) { const env = {}; V.forEach((v, i) => env[v] = !!(m >> (n - 1 - i) & 1)); R.push([env, ev(E1, env), E2 ? ev(E2, env) : null]); }
    const tf = b => b ? `<b style="color:${C.g}">T</b>` : `<b style="color:${C.r}">F</b>`, all1 = R.every(r => r[1]), none1 = R.every(r => !r[1]), eqv = E2 ? R.every(r => r[1] === r[2]) : null;
    const tbl = `<table class="zl-tt"><tr>${V.map(v => `<th>${v}</th>`).join("")}<th>${esc(show(E1))}</th>${E2 ? `<th>${esc(show(E2))}</th>` : ""}</tr>${R.map(([env, a, b]) => `<tr${E2 && a !== b ? ' style="background:#fdecef"' : ""}>${V.map(v => `<td>${env[v] ? "T" : "F"}</td>`).join("")}<td>${tf(a)}</td>${E2 ? `<td>${tf(b)}</td>` : ""}</tr>`).join("")}</table>`;
    return { html: `<div class="zl-card" style="overflow-x:auto">${tbl}</div>`, extra: kb, eq: esc(show(E1)), info: [["Rows", `2^${n} = ${1 << n}`], ["Statement 1 is", all1 ? "<b>a tautology</b> (always true)" : none1 ? "<b>a contradiction</b> (always false)" : "<b>contingent</b> (sometimes true)"], E2 ? ["Equivalent?", eqv ? `<b style="color:${C.g}">Yes</b>: the columns match in every row` : `<b style="color:${C.r}">No</b>: they differ in the pink rows`] : null] }; },
  button(a, p, st, t) { if (a === "ins") { p.e1 = (p.e1 + " " + t.dataset.s).replace(/\s+/g, " ").trim(); st.sync(); st.draw(); } } });

/* 2. Induction and visual sums */
ZL.add("dm_ind", { lab: "Induction & sums", title: "Proof by Induction, Seen", aka: "why the formula keeps working",
  intro: "Pick a sum and slide n. The picture shows why the formula is true, and the box below writes the induction step: if it works for n, adding the next term makes it work for n + 1.",
  rules: ["Base case: show P(1) is true.", "Inductive step: assume P(n) (the inductive hypothesis) and prove P(n + 1).", "Then P(n) is true for every n ≥ 1, like a line of dominoes falling."],
  params: [{ k: "s", lab: "sum", opts: ["1 + 3 + … + (2n − 1) = n²", "1 + 2 + … + n = n(n + 1)/2", "1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1", "1³ + 2³ + … + n³ = (n(n + 1)/2)²"], v: "1 + 3 + … + (2n − 1) = n²" }, { k: "n", lab: "n", min: 1, max: 12, step: 1, v: 5 }],
  view: "html",
  draw(p) { const n = Math.round(p.n), S = 420, i = ["1 + 3 + … + (2n − 1) = n²", "1 + 2 + … + n = n(n + 1)/2", "1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1", "1³ + 2³ + … + n³ = (n(n + 1)/2)²"].indexOf(p.s); let g = "", sum, rhs, step;
    const col = k => `hsl(${(k * 47) % 360},65%,${k % 2 ? 62 : 52}%)`;
    if (i === 0) { const c = S / n; for (let k = 1; k <= n; k++) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (a === k - 1 || b === k - 1) g += `<rect x="${a * c + 1}" y="${S - (b + 1) * c + 1}" width="${c - 2}" height="${c - 2}" fill="${col(k)}" rx="2"/>`; sum = n * n; rhs = n * n; step = `n² + (2(n + 1) − 1) = n² + 2n + 1 = (n + 1)²: each new L-shape (${2 * n + 1} squares for n + 1 = ${n + 1}) grows the square by one row and one column.`; }
    if (i === 1) { const c = S / (n + 1); for (let k = 1; k <= n; k++) for (let a = 0; a < n + 1; a++) { const mine = a < k; g += `<rect x="${a * c + 1}" y="${S - k * c + 1 - (S - n * c) / 2}" width="${c - 2}" height="${c - 2}" fill="${mine ? col(k) : "#e8e8e8"}" rx="2"/>`; } sum = n * (n + 1) / 2; rhs = sum; step = `n(n + 1)/2 + (n + 1) = (n + 1)(n + 2)/2. Two copies of the staircase (colored and gray) fill an n × (n + 1) rectangle, so one staircase is half of it.`; }
    if (i === 2) { const c = S / Math.pow(2, Math.min(n, 12)); let x = 0; for (let k = 0; k < n; k++) { const w = Math.pow(2, k) * S / Math.pow(2, n); g += `<rect x="${x}" y="${S / 2 - 30}" width="${Math.max(.5, w - 1)}" height="60" fill="${col(k + 1)}"/>`; x += w; } g += `<rect x="${x}" y="${S / 2 - 30}" width="${S / Math.pow(2, n)}" height="60" fill="none" stroke="#111" stroke-dasharray="3 2"/><text x="${S / 2}" y="${S / 2 + 60}" font-size="15" text-anchor="middle">the dashed box (1 more) would complete 2ⁿ</text>`; sum = Math.pow(2, n) - 1; rhs = sum; step = `(2ⁿ − 1) + 2ⁿ = 2·2ⁿ − 1 = 2ⁿ⁺¹ − 1.`; }
    if (i === 3) { const T = n * (n + 1) / 2, c = S / T; let o = 0; for (let k = 1; k <= n; k++) { for (let a = 0; a < o + k; a++) for (let b = 0; b < o + k; b++) if (a >= o || b >= o) g += `<rect x="${a * c + .5}" y="${S - (b + 1) * c + .5}" width="${Math.max(.5, c - 1)}" height="${Math.max(.5, c - 1)}" fill="${col(k)}"/>`; o += k; } sum = T * T; rhs = T * T; step = `Each new L-shaped border has area (n + 1)³, and it grows the square from side n(n + 1)/2 to (n + 1)(n + 2)/2.`; }
    const terms = i === 0 ? Array.from({ length: n }, (_, k) => 2 * k + 1) : i === 1 ? Array.from({ length: n }, (_, k) => k + 1) : i === 2 ? Array.from({ length: n }, (_, k) => 2 ** k) : Array.from({ length: n }, (_, k) => (k + 1) ** 3);
    return { html: `<svg viewBox="0 0 ${S} ${S}" class="zl-svg">${g}</svg>`, eq: p.s, info: [["n", n], ["Left side", terms.length <= 8 ? terms.join(" + ") + " = " + terms.reduce((a, b) => a + b, 0) : "… = " + terms.reduce((a, b) => a + b, 0)], ["Right side (formula)", rhs], ["Match?", sum === terms.reduce((a, b) => a + b, 0) ? `<b style="color:${C.g}">yes</b>` : "no"]], steps: `<b>Inductive step</b><p>Assume it holds for n. ${step}</p>` }; } });

/* 3. Venn diagrams */
ZL.add("dm_venn", { lab: "Venn diagrams", title: "Venn Diagram Shader", aka: "type a set expression, see the region",
  intro: "Type an expression with A, B, C. Use ∪ (or +), ∩ (or &amp;), − (difference), Δ (symmetric difference) and ᶜ or ' for the complement. The matching region is shaded. Type a second expression to check a set identity.",
  rules: ["De Morgan: (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ and (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ.", "A − B = A ∩ Bᶜ.", "|A ∪ B| = |A| + |B| − |A ∩ B| (inclusion–exclusion).", "Two expressions are equal when they shade exactly the same regions."],
  params: [{ k: "e1", lab: "expression 1", type: "text", v: "(A ∪ B) ∩ C'" }, { k: "e2", lab: "expression 2 (optional)", type: "text", v: "" }],
  view: "html",
  presets: [["De Morgan (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ", { e1: "(A ∪ B)'", e2: "A' ∩ B'" }], ["A − B", { e1: "A − B", e2: "A ∩ B'" }], ["A Δ B", { e1: "A Δ B", e2: "" }], ["distributive", { e1: "A ∩ (B ∪ C)", e2: "(A ∩ B) ∪ (A ∩ C)" }], ["exactly one set", { e1: "(A − (B ∪ C)) ∪ (B − (A ∪ C)) ∪ (C − (A ∪ B))", e2: "" }]],
  draw(p) { const one = (txt, col) => { let E; try { E = parse(lex(txt, true), true); } catch (e) { return { err: e.message }; }
      const W = 360, H = 300, cs = [[140, 125], [220, 125], [180, 195]], r = 82; let g = `<defs><clipPath id="vU${ZL._u}"><rect x="6" y="6" width="${W - 12}" height="${H - 12}"/></clipPath></defs>`;
      const reg = []; for (let m = 0; m < 8; m++) reg.push(ev(E, { A: !!(m & 1), B: !!(m & 2), C: !!(m & 4) }));
      const step = 3; let px = ""; for (let x = 7; x < W - 6; x += step) for (let y = 7; y < H - 6; y += step) { const m = cs.reduce((s, [cx, cy], i) => s + ((x - cx) ** 2 + (y - cy) ** 2 < r * r ? 1 << i : 0), 0); if (reg[m]) px += `M${x} ${y}h${step}v${step}h-${step}z`; }
      g += `<path d="${px}" fill="${col}" opacity=".55"/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="#111" stroke-width="1.5"/>` + cs.map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#111" stroke-width="2"/><text x="${cx + [-58, 58, 0][i]}" y="${cy + [-58, -58, 74][i]}" font-size="20" font-weight="800" text-anchor="middle">${"ABC"[i]}</text>`).join("") + `<text x="16" y="26" font-size="16" font-style="italic">U</text>`;
      return { svg: `<svg viewBox="0 0 ${W} ${H}" class="zl-svg">${g}</svg>`, reg, E }; };
    const a = one(p.e1, C.bl), b = p.e2.trim() ? one(p.e2, C.y) : null;
    const kb = `<div class="zl-ctl">${["∪", "∩", "−", "Δ", "ᶜ", "(", ")", "A", "B", "C"].map(s => `<button type="button" class="zl-pill sm" data-a="ins" data-s="${s}">${s}</button>`).join("")}</div>`;
    if (a.err) return { html: `<p class="zl-warn">${a.err}</p>`, extra: kb };
    const names = ["none of them", "A only", "B only", "A ∩ B only", "C only", "A ∩ C only", "B ∩ C only", "A ∩ B ∩ C"];
    return { html: `<p class="zl-sub" style="margin:0"><b>${esc(show(a.E, true))}</b></p>` + a.svg + (b ? (b.err ? `<p class="zl-warn">${b.err}</p>` : `<p class="zl-sub" style="margin:0"><b>${esc(show(b.E, true))}</b></p>` + b.svg) : ""), extra: kb, eq: esc(show(a.E, true)),
      info: [["Shaded regions", names.filter((_, m) => a.reg[m]).join(", ") || "none (empty set)"], b && !b.err ? ["Equal sets?", a.reg.every((v, m) => v === b.reg[m]) ? `<b style="color:${C.g}">Yes</b>, same regions` : `<b style="color:${C.r}">No</b>: they differ in ${names.filter((_, m) => a.reg[m] !== b.reg[m]).join(", ")}`] : null] }; },
  button(a, p, st, t) { if (a === "ins") { p.e1 = (p.e1 + (t.dataset.s === "ᶜ" ? "'" : " " + t.dataset.s)).replace(/\s+/g, " ").trim(); st.sync(); st.draw(); } } });

/* 4. Counting: Pascal's triangle */
const Cb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
ZL.add("dm_count", { lab: "Pascal & counting", title: "Pascal's Triangle & Counting", aka: "C(n, k), P(n, k) and the binomial theorem",
  forms: "C(n, k) = n! / (k!(n − k)!) &nbsp; · &nbsp; P(n, k) = n! / (n − k)! &nbsp; · &nbsp; (x + y)ⁿ = Σ C(n, k) xⁿ⁻ᵏ yᵏ", intro: "Choose n and k. Row n of Pascal's triangle lists C(n, 0) … C(n, n); each number is the sum of the two above it. Switch the coloring to see odd and even numbers (a Sierpinski triangle appears) or the hockey-stick pattern.",
  rules: ["C(n, k) counts subsets: order does not matter. P(n, k) counts arrangements: order matters, P = C·k!.", "Pascal's rule: C(n, k) = C(n − 1, k − 1) + C(n − 1, k).", "Row n adds up to 2ⁿ (the number of subsets of an n-element set).", "Hockey stick: C(k, k) + C(k + 1, k) + … + C(n, k) = C(n + 1, k + 1)."],
  params: [{ k: "n", lab: "n", min: 0, max: 16, step: 1, v: 6 }, { k: "k", lab: "k", min: 0, max: 16, step: 1, v: 2 }, { k: "col", lab: "coloring", opts: ["row and entry", "odd / even", "hockey stick"], v: "row and entry" }],
  view: "html", wide: true,
  draw(p) { const n = Math.round(p.n), k = Math.min(Math.round(p.k), n), R = 16, W = 620, cw = W / (R + 1.4), ch = cw * .9; let g = "";
    for (let r = 0; r <= R; r++) for (let j = 0; j <= r; j++) { const x = W / 2 + (j - r / 2) * cw, y = 14 + r * ch, v = Cb(r, j); let fill = "#f4f4f4", tc = "#999";
      if (p.col === "odd / even") { fill = v % 2 ? "#0f7a6c" : "#f4f4f4"; tc = v % 2 ? "#fff" : "#aaa"; }
      else if (p.col === "hockey stick") { if (j === k && r >= k && r <= n) { fill = "#cfe5ff"; tc = "#111"; } if (r === n + 1 && j === k + 1) { fill = "#c23a52"; tc = "#fff"; } }
      else { if (r === n) { fill = "#e0f1ec"; tc = "#111"; } if (r === n && j === k) { fill = "#0f7a6c"; tc = "#fff"; } if (r === n - 1 && (j === k || j === k - 1)) { fill = "#fde7c4"; tc = "#111"; } }
      g += `<rect x="${(x - cw / 2 + 1).toFixed(1)}" y="${y.toFixed(1)}" width="${(cw - 2).toFixed(1)}" height="${(ch - 2).toFixed(1)}" rx="5" fill="${fill}"/><text x="${x.toFixed(1)}" y="${(y + ch * .62).toFixed(1)}" font-size="${v > 9999 ? 8 : v > 999 ? 9.5 : 12}" text-anchor="middle" fill="${tc}" font-weight="700">${v}</text>`; }
    const H = 14 + (R + 1) * ch + 6, row = Array.from({ length: n + 1 }, (_, j) => Cb(n, j)), hs = Array.from({ length: Math.max(0, n - k + 1) }, (_, i) => Cb(k + i, k));
    const exp = row.map((c, j) => `${c === 1 ? "" : c}${n - j ? "x" + (n - j > 1 ? "<sup>" + (n - j) + "</sup>" : "") : ""}${j ? "y" + (j > 1 ? "<sup>" + j + "</sup>" : "") : ""}`.replace(/^$/, "1")).join(" + ");
    return { html: `<svg viewBox="0 0 ${W} ${H}" class="zl-svg">${g}</svg>`, eq: `C(${n}, ${k}) = ${Cb(n, k)}`,
      info: [["C(n, k) = n!/(k!(n − k)!)", `${n}!/(${k}!·${n - k}!) = <b>${Cb(n, k)}</b>`], ["P(n, k) = n!/(n − k)!", `${fact(n) / fact(n - k)}`], ["Pascal's rule", n > 0 ? `C(${n - 1}, ${k - 1}) + C(${n - 1}, ${k}) = ${Cb(n - 1, k - 1)} + ${Cb(n - 1, k)} = ${Cb(n, k)}` : "row 0"], ["Row sum", `${row.join(" + ")} = 2^${n} = ${2 ** n}`], p.col === "hockey stick" ? ["Hockey stick", `${hs.join(" + ")} = ${hs.reduce((a, b) => a + b, 0)} = C(${n + 1}, ${k + 1})`] : null, n <= 8 ? ["(x + y)ⁿ", exp] : null] }; } });

/* 5. Modular arithmetic */
const egcd = (a, b) => { const st = []; let [r0, r1] = [a, b]; while (r1) { const q = Math.floor(r0 / r1); st.push([r0, q, r1, r0 - q * r1]); [r0, r1] = [r1, r0 - q * r1]; } return { g: r0, st }; };
const inv = (a, n) => { let [t, nt, r, nr] = [0, 1, n, ((a % n) + n) % n]; while (nr) { const q = Math.floor(r / nr); [t, nt] = [nt, t - q * nt]; [r, nr] = [nr, r - q * nr]; } return r > 1 ? null : ((t % n) + n) % n; };
ZL.add("dm_mod", { lab: "Modular arithmetic", title: "Clock Arithmetic & the Euclidean Algorithm", aka: "a mod n, gcd and inverses",
  forms: "a ≡ b (mod n) ⇔ n | (a − b) &nbsp; · &nbsp; gcd(a, b) = gcd(b, a mod b)", intro: "The numbers 0 … n − 1 sit around a clock. Each chord joins k to m·k mod n: a times-table circle. Change n and m to see the patterns (try m = 2 with n = 100, the cardioid). The calculator below does a mod n, gcd by the Euclidean algorithm, and the inverse of a.",
  rules: ["a mod n is the remainder after dividing a by n (0 ≤ r &lt; n).", "a has an inverse mod n exactly when gcd(a, n) = 1.", "The Euclidean algorithm repeats a = qb + r until the remainder is 0; the last nonzero remainder is the gcd.", "Bézout: gcd(a, n) = ax + ny for some integers x, y; the x gives the inverse."],
  params: [{ k: "n", lab: "n (modulus)", min: 2, max: 120, step: 1, v: 12 }, { k: "m", lab: "m (multiplier for chords)", min: 0, max: 60, step: 1, v: 2 }, { k: "a", lab: "a", min: -50, max: 200, step: 1, v: 17 }, { k: "b", lab: "b (for a + b, a·b)", min: 0, max: 200, step: 1, v: 9 }],
  view: "html",
  draw(p) { const n = Math.round(p.n), m = Math.round(p.m), a = Math.round(p.a), b = Math.round(p.b), S = 440, c = S / 2, R = 190, P = k => [c + R * Math.sin(2 * PI * k / n), c - R * Math.cos(2 * PI * k / n)]; let g = `<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#999"/>`;
    for (let k = 0; k < n; k++) { const [x1, y1] = P(k), [x2, y2] = P((m * k) % n); g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="hsl(${k / n * 300},65%,45%)" stroke-width="1.2" opacity=".75"/>`; }
    if (n <= 36) for (let k = 0; k < n; k++) { const [x, y] = P(k), lx = c + (R + 16) * Math.sin(2 * PI * k / n), ly = c - (R + 16) * Math.cos(2 * PI * k / n); g += `<circle cx="${x}" cy="${y}" r="3" fill="#111"/><text x="${lx}" y="${ly + 4}" font-size="12" text-anchor="middle">${k}</text>`; }
    const r = ((a % n) + n) % n, [xa, ya] = P(r); g += `<circle cx="${xa}" cy="${ya}" r="8" fill="${C.r}"/><text x="${c}" y="${c + 6}" font-size="18" text-anchor="middle" font-weight="700" fill="${C.r}">${a} mod ${n} = ${r}</text>`;
    const E = egcd(Math.abs(a), n), iv = inv(a, n);
    return { html: `<svg viewBox="0 0 ${S} ${S}" class="zl-svg">${g}</svg>`, eq: `${a} ≡ ${r} (mod ${n})`, info: [["a mod n", r], ["(a + b) mod n", ((a + b) % n + n) % n], ["(a · b) mod n", (((a * b) % n) + n) % n], ["gcd(a, n)", E.g], ["a⁻¹ mod n", iv === null ? "none (gcd ≠ 1)" : `${iv}, since ${a}·${iv} = ${a * iv} ≡ 1`]],
      steps: `<b>Euclidean algorithm for gcd(${Math.abs(a)}, ${n})</b><ol>${E.st.slice(0, 12).map(([x, q, y, rr]) => `<li>${x} = ${q}·${y} + ${rr}</li>`).join("")}</ol><p>Last nonzero remainder: <b>${E.g}</b>.</p>` }; } });

/* 6. Recurrence relations */
ZL.add("dm_rec", { lab: "Recurrences", title: "Recurrence Relations", aka: "aₙ = p·aₙ₋₁ + q·aₙ₋₂ + d",
  forms: "characteristic equation: r² = p r + q", intro: "Type the coefficients and the first two terms. The graph shows the first terms; the lab solves the characteristic equation and writes the closed form when d = 0.",
  rules: ["Distinct roots r₁, r₂: aₙ = α r₁ⁿ + β r₂ⁿ.", "Repeated root r: aₙ = (α + βn) rⁿ.", "Find α, β from a₀ and a₁.", "Largest |root| decides the growth: |r| &gt; 1 grows, |r| &lt; 1 shrinks, negative roots make the terms alternate."],
  params: [{ k: "p", lab: "p", min: -3, max: 3, step: .5, v: 1 }, { k: "q", lab: "q", min: -3, max: 3, step: .5, v: 1 }, { k: "d", lab: "d (constant)", min: -5, max: 5, step: 1, v: 0 }, { k: "a0", lab: "a₀", min: -10, max: 10, step: 1, v: 0 }, { k: "a1", lab: "a₁", min: -10, max: 10, step: 1, v: 1 }, { k: "N", lab: "terms shown", min: 5, max: 30, step: 1, v: 15 }],
  view: "html",
  presets: [["Fibonacci", { p: 1, q: 1, d: 0, a0: 0, a1: 1 }], ["Tower of Hanoi aₙ = 2aₙ₋₁ + 1", { p: 2, q: 0, d: 1, a0: 0, a1: 1 }], ["aₙ = 5aₙ₋₁ − 6aₙ₋₂", { p: 5, q: -6, d: 0, a0: 1, a1: 4 }], ["repeated root 4aₙ₋₁ − 4aₙ₋₂", { p: 4, q: -4, d: 0, a0: 1, a1: 4 }], ["alternating aₙ = −aₙ₋₁ + 2aₙ₋₂", { p: -1, q: 2, d: 0, a0: 2, a1: 1 }], ["oscillating (complex roots)", { p: 1, q: -1, d: 0, a0: 1, a1: 2 }]],
  draw(pp) { const { p, q, d } = pp, N = Math.round(pp.N), a = [pp.a0, pp.a1]; for (let n = 2; n <= N; n++) a.push(p * a[n - 1] + q * a[n - 2] + d);
    let lo = Math.min(0, ...a), hi = Math.max(1, ...a); if (hi - lo < 1e-9) hi = lo + 1; const P = new Plot({ w: 480, h: 360, x0: -.8, x1: N + .8, y0: lo - (hi - lo) * .08, y1: hi + (hi - lo) * .12 }); let g = "";
    a.forEach((v, n) => g += P.seg(n, 0, n, v, "rgba(15,122,108,.5)", 2) + P.dot(n, v, C.t, 4.5)); a.slice(0, 8).forEach((v, n) => g += P.text(n, v, Math.abs(v) < 1e5 ? dec(v, 1) : ZL.sig(v, 3), "#333", 0, v >= 0 ? -10 : 18, "middle", 11));
    const D = p * p + 4 * q; let cf = "", roots;
    if (D > 1e-9) { const r1 = (p + Math.sqrt(D)) / 2, r2 = (p - Math.sqrt(D)) / 2; roots = `r = ${dec(r1, 4)}, ${dec(r2, 4)}`; if (near(d, 0) && !near(r1, r2)) { const be = (pp.a1 - pp.a0 * r1) / (r2 - r1), al = pp.a0 - be; cf = `aₙ = ${dec(al, 4)}·(${dec(r1, 4)})ⁿ ${be < 0 ? M : "+"} ${dec(Math.abs(be), 4)}·(${dec(r2, 4)})ⁿ`; } }
    else if (Math.abs(D) <= 1e-9) { const r = p / 2; roots = `r = ${dec(r, 4)} (repeated)`; if (near(d, 0) && !near(r, 0)) { const al = pp.a0, be = pp.a1 / r - al; cf = `aₙ = (${dec(al, 4)} ${be < 0 ? M : "+"} ${dec(Math.abs(be), 4)}n)·(${dec(r, 4)})ⁿ`; } }
    else { roots = `r = ${dec(p / 2, 3)} ± ${dec(Math.sqrt(-D) / 2, 3)}i (complex: |r| = ${dec(Math.sqrt(-q), 3)}, the terms oscillate)`; }
    if (!near(d, 0)) cf = near(1 - p - q, 0) ? "d ≠ 0 and 1 is a root: try a particular solution A·n" : `particular solution A = d/(1 − p − q) = ${dec(d / (1 - p - q), 4)}; add it to the homogeneous solution`;
    return { html: P.wrap(g, { xl: "n", yl: "aₙ" }), eq: `aₙ = ${dec(p, 2)}aₙ₋₁ ${q < 0 ? M : "+"} ${dec(Math.abs(q), 2)}aₙ₋₂${near(d, 0) ? "" : (d < 0 ? ` ${M} ` : " + ") + dec(Math.abs(d), 2)}`,
      info: [["First terms", a.slice(0, 10).map(v => Math.abs(v) < 1e6 ? dec(v, 2) : ZL.sig(v, 3)).join(", ")], ["Characteristic equation", `r² ${p < 0 ? "+" : M} ${dec(Math.abs(p), 2)}r ${q < 0 ? "+" : M} ${dec(Math.abs(q), 2)} = 0`], ["Roots", roots], ["Closed form", cf || "—"], [`a${N}`, Math.abs(a[N]) < 1e9 ? dec(a[N], 3) : ZL.sig(a[N], 4)]] }; } });

/* 7. Graphs: editor with Euler paths, coloring, BFS and spanning tree */
const GP = { "K4": [[[-3, -3], [3, -3], [3, 3], [-3, 3]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]]], "K3,3": [[[-4, 3], [0, 3], [4, 3], [-4, -3], [0, -3], [4, -3]], [[0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5]]],
  "house (Euler path)": [[[-3, -4], [3, -4], [3, 1], [-3, 1], [0, 5]], [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 2], [0, 2], [1, 3]]], "cycle C6": [[...Array(6)].map((_, i) => [4.5 * Math.cos(i * PI / 3), 4.5 * Math.sin(i * PI / 3)]), [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]],
  "tree": [[[0, 5], [-4, 1], [4, 1], [-6, -3], [-2, -3], [2, -3], [6, -3]], [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]], "Petersen": [[...Array(5)].map((_, i) => [6 * Math.sin(i * 2 * PI / 5), 6 * Math.cos(i * 2 * PI / 5)]).concat([...Array(5)].map((_, i) => [3 * Math.sin(i * 2 * PI / 5), 3 * Math.cos(i * 2 * PI / 5)])), [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5]]] };
ZL.add("dm_graph", { lab: "Graphs & trees", title: "Graph Explorer", aka: "vertices, edges, Euler paths, coloring, spanning trees",
  intro: "Click empty space to add a vertex. Click one vertex and then another to add (or remove) the edge between them. Drag vertices to rearrange. Turn on the extras to see an Euler path, a coloring, a breadth-first search, or a minimum spanning tree (edge weight = length).",
  rules: ["Sum of all degrees = 2 × (number of edges) (handshake lemma).", "Euler circuit: connected and every degree even. Euler path: exactly 0 or 2 odd vertices.", "A tree with n vertices has n − 1 edges and no cycles.", "Kruskal's algorithm: add the shortest edge that does not make a cycle, until all vertices are connected."],
  params: [{ k: "ex", lab: "show", opts: ["degrees", "Euler path", "coloring", "BFS from selected", "spanning tree"], v: "degrees" }],
  presets: Object.keys(GP).map(k => [k, { _g: k }]),
  init(p, st) { const g = GP["house (Euler path)"]; p.V = g[0].map(v => v.slice()); p.E = g[1].map(e => e.slice()); p.sel = -1; },
  onPreset(p) { if (p._g) { const g = GP[p._g]; p.V = g[0].map(v => v.slice()); p.E = g[1].map(e => e.slice()); p.sel = -1; delete p._g; } },
  W: 8, snapTo: .5, ownHandles: true,
  handles: p => [],
  drag(p, id, x, y) { p.V[+id] = [x, y]; },
  release(p, id, moved) { if (moved) return false; id = +id; if (p.sel < 0) { p.sel = id; return true; } if (p.sel === id) { p.sel = -1; return true; } const k = p.E.findIndex(([a, b]) => (a === p.sel && b === id) || (a === id && b === p.sel)); if (k >= 0) p.E.splice(k, 1); else p.E.push([p.sel, id]); p.sel = id; return true; },
  click(p, x, y) { if (p.V.length < 26) { p.V.push([Math.round(x * 2) / 2, Math.round(y * 2) / 2]); } return true; },
  button(a, p, st) { if (a === "clear") { p.V = []; p.E = []; p.sel = -1; st.draw(); } if (a === "delv" && p.sel >= 0) { const s = p.sel; p.E = p.E.filter(e => !e.includes(s)).map(e => e.map(v => v > s ? v - 1 : v)); p.V.splice(s, 1); p.sel = -1; st.draw(); } },
  draw(p, V) { const n = p.V.length, deg = Array(n).fill(0), adj = [...Array(n)].map(() => []); p.E.forEach(([a, b]) => { deg[a]++; deg[b]++; adj[a].push(b); adj[b].push(a); });
    const L = ([a, b]) => Math.hypot(p.V[a][0] - p.V[b][0], p.V[a][1] - p.V[b][1]);
    const comp = Array(n).fill(-1); let nc = 0; for (let i = 0; i < n; i++) if (comp[i] < 0) { const q = [i]; comp[i] = nc; while (q.length) { const u = q.shift(); adj[u].forEach(w => { if (comp[w] < 0) { comp[w] = nc; q.push(w); } }); } nc++; }
    const withE = [...new Set(p.E.flat())], conn = withE.every(v => comp[v] === comp[withE[0]]), odd = deg.map((d, i) => d % 2 ? i : -1).filter(i => i >= 0);
    let g = "", hl = new Set(), colors = null, order = [], euler = null, mst = [], wt = 0;
    if (p.ex === "Euler path" && p.E.length && conn && (odd.length === 0 || odd.length === 2)) { const used = new Set(), A = [...Array(n)].map(() => []); p.E.forEach(([a, b], k) => { A[a].push([b, k]); A[b].push([a, k]); }); const stck = [odd.length ? odd[0] : p.E[0][0]], path = []; while (stck.length) { const u = stck[stck.length - 1], nx = A[u].find(([, k]) => !used.has(k)); if (nx) { used.add(nx[1]); stck.push(nx[0]); } else path.push(stck.pop()); } euler = path.reverse(); }
    if (p.ex === "coloring") { const ord = [...Array(n).keys()].sort((a, b) => deg[b] - deg[a]); colors = Array(n).fill(-1); ord.forEach(v => { const usedc = new Set(adj[v].map(w => colors[w])); let c = 0; while (usedc.has(c)) c++; colors[v] = c; }); }
    if (p.ex === "BFS from selected" && n) { const s = p.sel >= 0 ? p.sel : 0, seen = new Set([s]), q = [s]; while (q.length) { const u = q.shift(); order.push(u); adj[u].slice().sort((a, b) => a - b).forEach(w => { if (!seen.has(w)) { seen.add(w); q.push(w); hl.add(u + "-" + w); hl.add(w + "-" + u); } }); } }
    if (p.ex === "spanning tree") { const par = [...Array(n).keys()], f = x => par[x] === x ? x : (par[x] = f(par[x])); p.E.map((e, k) => [L(e), k]).sort((a, b) => a[0] - b[0]).forEach(([w, k]) => { const [a, b] = p.E[k]; if (f(a) !== f(b)) { par[f(a)] = f(b); mst.push(k); wt += w; } }); }
    p.E.forEach(([a, b], k) => { const on = mst.includes(k) || hl.has(a + "-" + b); g += V.seg(...p.V[a], ...p.V[b], on ? C.r : "#444", on ? 4 : 2.2); if (p.ex === "spanning tree") g += V.text((p.V[a][0] + p.V[b][0]) / 2, (p.V[a][1] + p.V[b][1]) / 2, dec(L([a, b]), 1), "#777", 0, 4, "middle", 11); });
    if (euler) { for (let i = 1; i < euler.length; i++) { const [x1, y1] = p.V[euler[i - 1]], [x2, y2] = p.V[euler[i]]; g += V.text(x1 + (x2 - x1) * .5, y1 + (y2 - y1) * .5, i, C.r, 0, -4, "middle", 13); } }
    const pal = ["#e76f51", "#2a9d8f", "#e9c46a", "#457b9d", "#a05195", "#8ab17d", "#f4a261", "#264653"];
    p.V.forEach((v, i) => { g += `<circle cx="${V.X(v[0]).toFixed(1)}" cy="${V.Y(v[1]).toFixed(1)}" r="15" fill="${colors ? pal[colors[i] % 8] : i === p.sel ? "#fde2e7" : "#fff"}" stroke="${i === p.sel ? C.r : "#111"}" stroke-width="2.5" data-h="${i}" style="cursor:grab"/>` + V.text(v[0], v[1], p.ex === "degrees" ? deg[i] : p.ex === "BFS from selected" && order.includes(i) ? order.indexOf(i) + 1 : String.fromCharCode(65 + i), "#111", 0, 5, "middle", 13); });
    const lab = i => String.fromCharCode(65 + i);
    const extra = `<div class="zl-ctl"><button type="button" class="zl-pill sm" data-a="delv">Delete selected vertex</button><button type="button" class="zl-pill sm" data-a="clear">Clear all</button></div>`;
    return { g, extra, eq: `${n} vertices, ${p.E.length} edges`, info: [["Degrees", n ? p.V.map((_, i) => `${lab(i)}:${deg[i]}`).join(" ") : "—"], ["Sum of degrees", `${deg.reduce((a, b) => a + b, 0)} = 2 × ${p.E.length}`], ["Connected pieces", nc], ["Odd-degree vertices", odd.length ? odd.map(lab).join(", ") : "none"],
      ["Euler", !p.E.length ? "no edges" : !conn ? "not connected: no Euler path" : odd.length === 0 ? "Euler <b>circuit</b> exists" : odd.length === 2 ? `Euler <b>path</b> from ${lab(odd[0])} to ${lab(odd[1])}` : "no Euler path (more than 2 odd vertices)"],
      euler ? ["Euler route", euler.map(lab).join(" → ")] : null, colors ? ["Colors used (greedy)", Math.max(...colors) + 1] : null, order.length ? ["BFS order", order.map(lab).join(", ")] : null, p.ex === "spanning tree" ? ["Minimum spanning tree", `${mst.length} edges, total length ${dec(wt, 2)}${mst.length === n - 1 ? "" : " (graph not connected: a spanning forest)"}`] : null, ["Tree?", nc === 1 && p.E.length === n - 1 ? "yes: connected with n − 1 edges" : "no"]] }; } });

ZL.COURSE["discrete-math"] = { all: ["dm_truth", "dm_ind", "dm_venn", "dm_count", "dm_mod", "dm_rec", "dm_graph"],
  units: { u1: ["dm_truth"], u2: ["dm_ind", "dm_truth"], u3: ["dm_venn"], u4: ["dm_count"], u5: ["dm_mod"], u6: ["dm_rec", "dm_ind"], u7: ["dm_graph"] } };
})();
