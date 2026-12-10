/* Trig & Polar Lab: angles, unit circle, six trig lines, circle → waves */
"use strict";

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
