// The drawing pad in the guest book: guests write or draw a wish with a finger, mouse or pen.
// A drawing is kept as strokes on a 1000 x 750 grid, so it stays sharp at any size and is tiny to store.
(function () {
  const canvas = document.getElementById("pad");
  if (!canvas) { window.Pad = null; return; }
  const wrap = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const VW = 1000, VH = 750;
  const MIN_STEP = 5;            // grid units between stored points
  const MAX_CHARS = 40000;       // keeps a drawing inside one spreadsheet cell
  const INK = "#f6e7c1";

  let strokes = [], current = null, w = 0, h = 0, chars = 0;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  function fit() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;                       // hidden: nothing to size yet
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  function pen() {
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = INK; ctx.fillStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = "rgba(255, 226, 170, .55)"; ctx.shadowBlur = 6;
  }

  function drawStroke(pts) {
    if (!pts.length) return;
    const sx = w / VW, sy = h / VH;
    pen();
    ctx.beginPath();
    if (pts.length === 1) {
      ctx.arc(pts[0][0] * sx, pts[0][1] * sy, 1.4, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.moveTo(pts[0][0] * sx, pts[0][1] * sy);
    for (let i = 1; i < pts.length - 1; i++) {    // curve through midpoints for a smooth line
      const mx = ((pts[i][0] + pts[i + 1][0]) / 2) * sx, my = ((pts[i][1] + pts[i + 1][1]) / 2) * sy;
      ctx.quadraticCurveTo(pts[i][0] * sx, pts[i][1] * sy, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0] * sx, last[1] * sy);
    ctx.stroke();
  }

  function redraw() {
    ctx.clearRect(0, 0, w, h);
    strokes.forEach(drawStroke);
    wrap.classList.toggle("inked", strokes.length > 0);
  }

  function point(e) {
    const r = canvas.getBoundingClientRect();
    return [Math.round(clamp01((e.clientX - r.left) / r.width) * VW), Math.round(clamp01((e.clientY - r.top) / r.height) * VH)];
  }

  function extend(e) {
    const p = point(e), l = current[current.length - 1];
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) < MIN_STEP) return;
    if (chars >= MAX_CHARS) { current = null; return; }
    current.push(p); chars += 9;
    pen();
    ctx.beginPath();
    ctx.moveTo((l[0] * w) / VW, (l[1] * h) / VH);
    ctx.lineTo((p[0] * w) / VW, (p[1] * h) / VH);
    ctx.stroke();
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    if (!w) fit();
    if (chars >= MAX_CHARS) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not supported */ }
    current = [point(e)];
    strokes.push(current); chars += 18;
    redraw();
    canvas.dispatchEvent(new CustomEvent("padchange", { bubbles: true }));
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!current) return;
    e.preventDefault();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (events && events.length) { for (const ev of events) { if (current) extend(ev); } } else extend(e);
  });
  const finish = () => { if (!current) return; current = null; redraw(); };
  canvas.addEventListener("pointerup", finish);
  canvas.addEventListener("pointercancel", finish);
  canvas.addEventListener("lostpointercapture", finish);

  window.addEventListener("resize", fit, { passive: true });

  const recount = () => { chars = strokes.reduce((n, s) => n + 9 + s.length * 9, 0); };

  window.Pad = {
    fit,
    isEmpty() { return strokes.length === 0; },
    undo() { strokes.pop(); recount(); redraw(); },
    clear() { strokes = []; current = null; chars = 0; redraw(); },
    // "M120 300L126 304..." : one sub-path per stroke, whole numbers only
    toPath() {
      return strokes.map((s) => {
        const pts = s.length === 1 ? [s[0], s[0]] : s;     // a tap becomes a dot
        return "M" + pts[0][0] + " " + pts[0][1] + pts.slice(1).map((p) => "L" + p[0] + " " + p[1]).join("");
      }).join("");
    },
  };

  // Shared with the guest book list: accept only the format above.
  window.Pad.valid = (d) => typeof d === "string" && d.length <= 45000 && /^(?:[ML]\d{1,4} \d{1,4})+$/.test(d);
})();
