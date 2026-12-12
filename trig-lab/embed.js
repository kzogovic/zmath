/* Puts the Trig & Polar Lab tools inside a book unit as the "Interactive graphs" node.
   Needs lab.js (window.TLAB) and lab.css. The book's zbook.js asks window.ZLAB:
   has(unitId) → show the node?  html(unitId) → node body.  bind(root) → start the tools. */
(function () {
  "use strict";
  const path = location.pathname;
  const BOOK = /\/trigonometry\//.test(path) ? "trig" : /\/ap-precalculus\//.test(path) ? "pc" : "";
  const MAP = {
    pc: { u3: ["polar", "unit", "angles", "waves", "transform", "ppoint", "inverse", "solve", "identity", "six"] },
    trig: {
      u1: ["angles", "unit"], u2: ["triangle", "six", "unit"], u3: ["unit", "angles", "six", "waves"], u4: ["transform", "waves", "unit"],
      u5: ["inverse", "unit"], u6: ["identity", "six"], u7: ["solve", "unit", "inverse"], u8: ["triangle"],
      u10: ["polar", "ppoint", "unit"], u11: ["complex", "ppoint"]
    }
  };
  const LBL = { angles: "Angles", unit: "Unit circle", six: "Six trig lines", waves: "Circle → waves", transform: "Transformations", inverse: "Inverse trig", solve: "Solve equations", triangle: "Triangle solver", ppoint: "Polar points", polar: "Polar graphs", complex: "Complex polar form", identity: "Identity checker" };
  /* Conic Sections Lab tools (../conics-lab/lab.js) shown in these units */
  const CMAP = { pc: { u4: "circle,parabola,ellipse,hyperbola,general,ecc,cone,system,all", u3: "ecc,cone,all" }, trig: { u10: "ecc,cone,all", review: "all,circle,parabola,ellipse,hyperbola,ecc,system" } };
  const cl = id => window.CLAB && (CMAP[BOOK] || {})[id];
  const ALL = ["angles", "unit", "six", "waves", "transform", "inverse", "solve", "triangle", "ppoint", "polar", "complex", "identity"];
  /* Trigonometry: every unit gets all 12 tools, the ones for that unit first. Precalculus: only Unit 3. */
  const list = id => { if (BOOK === "trig") { const first = MAP.trig[id] || []; return first.concat(ALL.filter(t => !first.includes(t))); } return (MAP[BOOK] || {})[id] || []; };
  const css = `.zp .tlab .fig{top:64px}.tl-tabs{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 6px}
.tl-tabs button{font:600 16.5px 'EB Garamond',Georgia,serif;border:1.5px solid #0f7a6c;color:#0f7a6c;background:#fff;border-radius:999px;padding:5px 14px;cursor:pointer}
.tl-tabs button.on{background:#0f7a6c;color:#fff}.tl-more{font-size:15.5px;margin:2px 0 8px;color:#555;font-style:italic}.tl-more a{color:#0f7a6c;font-weight:600}
.tlab .tl-main>h2{font-size:24px;margin:8px 0 2px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  window.ZLAB = {
    has: id => !!((window.TLAB && list(id).length) || cl(id)),
    html: id => (window.TLAB && list(id).length ? tl(id) : "") + (cl(id) ? `<h3 class="cl-h" style="margin:18px 0 6px;font-size:22px;color:#6b3fa0">Conic sections: type the numbers, watch the shape</h3>` + CLAB.html(cl(id)) : "")
  };
  const tl = id => `<div class="tlab" data-tlab="${id}"><div class="tl-tabs">${list(id).map((t, i) => `<button type="button" data-tl="${t}"${i ? "" : ' class="on"'}>${LBL[t]}</button>`).join("")}</div>
<p class="tl-more">Drag the points, move the sliders and type your own values: the graph, the angle and every value update as you go. All 12 tools are also on one page: <a href="../trig-lab/" target="_blank" rel="noopener">Trig &amp; Polar Lab ↗</a></p><div class="tl-main"></div></div>`;
  Object.assign(window.ZLAB, {
    bind(root) {
      if (window.CLAB) CLAB.scan();
      if (!window.TLAB) return;
      TLAB.stop();
      root.querySelectorAll("[data-tlab]").forEach(box => {
        if (box.dataset.tlReady) return; box.dataset.tlReady = 1;
        const main = box.querySelector(".tl-main");
        const show = t => { box.querySelectorAll("[data-tl]").forEach(b => b.classList.toggle("on", b.dataset.tl === t)); TLAB.mount(t, main); };
        box.querySelectorAll("[data-tl]").forEach(b => b.onclick = () => show(b.dataset.tl));
        show(list(box.dataset.tlab)[0]);
      });
    }
  });
})();
