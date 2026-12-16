/* Shared helpers for the book-style calculus simulations in calc-lab/extra/.
   ZB.plot(svg, opts) draws axes and returns {X, Y, add(svgString)}.
   Embed mode (?embed=1): hides the page chrome and reports its height to the unit page. */
(function () {
  "use strict";
  const emb = /[?&]embed=1/.test(location.search);
  if (emb) document.documentElement.classList.add("emb");
  function fmt(v, d) { if (!isFinite(v)) return "—"; const r = Math.abs(v) < 1e-12 ? 0 : v; return (d == null ? +r.toFixed(3) : r.toFixed(d)).toString().replace("-", "−"); }
  function nice(span) { const p = Math.pow(10, Math.floor(Math.log10(span / 6))), m = span / 6 / p; return p * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10); }
  function plot(svg, o) {
    const W = o.W || 640, H = o.H || 360, L = 44, R = 14, T = 14, B = 30;
    const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => T + (o.y1 - v) / (o.y1 - o.y0) * (H - T - B);
    const XV = px => o.x0 + (px - L) / (W - L - R) * (o.x1 - o.x0);
    let g = "";
    const sx = o.dx || nice(o.x1 - o.x0), sy = o.dy || nice(o.y1 - o.y0);
    for (let v = Math.ceil(o.x0 / sx) * sx; v <= o.x1 + 1e-9; v += sx) g += `<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${H - B}" stroke="#ece6d8"/><text x="${X(v)}" y="${H - B + 18}" font-size="13" text-anchor="middle" fill="#6b6252">${fmt(+v.toFixed(6))}</text>`;
    for (let v = Math.ceil(o.y0 / sy) * sy; v <= o.y1 + 1e-9; v += sy) g += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="#ece6d8"/><text x="${L - 6}" y="${Y(v) + 4}" font-size="13" text-anchor="end" fill="#6b6252">${fmt(+v.toFixed(6))}</text>`;
    if (o.y0 <= 0 && o.y1 >= 0) g += `<line x1="${L}" y1="${Y(0)}" x2="${W - R}" y2="${Y(0)}" stroke="#111" stroke-width="1.2"/>`;
    if (o.x0 <= 0 && o.x1 >= 0) g += `<line x1="${X(0)}" y1="${T}" x2="${X(0)}" y2="${H - B}" stroke="#111" stroke-width="1.2"/>`;
    if (o.xlab) g += `<text x="${W - R}" y="${H - 4}" font-size="13" text-anchor="end" fill="#6b6252" font-style="italic">${o.xlab}</text>`;
    if (o.title) g += `<text x="${L + 4}" y="${T + 14}" font-size="15" font-style="italic" fill="#111">${o.title}</text>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const api = { X, Y, XV, W, H, L, R, T, B, add: s => { g += s; }, done: () => { svg.innerHTML = g; },
      curve(f, col, w, dash, a, b) { a = a == null ? o.x0 : a; b = b == null ? o.x1 : b; const n = 500; let d = "", pen = false;
        for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x);
          if (!isFinite(y) || y > o.y1 + 4 * (o.y1 - o.y0) || y < o.y0 - 4 * (o.y1 - o.y0)) { pen = false; continue; }
          d += (pen ? "L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1); pen = true; }
        g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w || 2.4}"${dash ? ` stroke-dasharray="${dash}"` : ""} clip-path="url(#clip)"/>`; },
      dot(x, y, col, r, open) { g += `<circle cx="${X(x)}" cy="${Y(y)}" r="${r || 4.5}" fill="${open ? "#fffdf8" : col}" stroke="${col}" stroke-width="2"/>`; },
      seg(x1, y1, x2, y2, col, w, dash) { g += `<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="${col}" stroke-width="${w || 1.6}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`; },
      text(x, y, s, col, anchor, size) { g += `<text x="${X(x)}" y="${Y(y)}" font-size="${size || 15}" fill="${col || "#111"}" text-anchor="${anchor || "start"}">${s}</text>`; }
    };
    g = `<defs><clipPath id="clip"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></clipPath></defs>` + g;
    return api;
  }
  function svgX(svg, ev) { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return (ev.clientX - r.left) / r.width * vb.width; }
  function post() { if (!emb) return; let last = 0; const send = () => { const h = document.documentElement.scrollHeight; if (Math.abs(h - last) > 2) { last = h; parent.postMessage({ zlabH: h }, "*"); } };
    new ResizeObserver(send).observe(document.body); addEventListener("load", send); setTimeout(send, 300); }
  window.ZB = { plot, fmt, svgX, emb };
  if (document.body) post(); else document.addEventListener("DOMContentLoaded", post);
})();
