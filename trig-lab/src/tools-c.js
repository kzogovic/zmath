/* Trig & Polar Lab: polar points, polar grapher, complex numbers, identity checker */
"use strict";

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
