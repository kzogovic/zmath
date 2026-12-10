/* Trig & Polar Lab: transformations, inverse trig, trig equations, triangle solver */
"use strict";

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
