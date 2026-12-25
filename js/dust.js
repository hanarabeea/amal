// Gold dust and four-point glints, like the sparkle in the film.
// Two layers: ambient motes and night stars behind the page (#dust),
// and short bursts of sparkle in front of it (#sparks).
(function () {
  const back = document.getElementById("dust");
  const front = document.getElementById("sparks");
  if (!back || !front) { window.Dust = { burst() {}, setNight() {}, trail() {} }; return; }
  const bctx = back.getContext("2d");
  const fctx = front.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);

  let bw = 0, bh = 0, fw = 0, fh = 0, night = 0;
  let ambientOn = false, sparksOn = false, lastA = 0, lastS = 0;
  const ambient = [];
  const sparks = [];

  function sprite(size, draw) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d"), size);
    return c;
  }
  const glow = sprite(64, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, "rgba(255,252,240,1)");
    r.addColorStop(0.22, "rgba(255,240,205,.75)");
    r.addColorStop(0.55, "rgba(240,214,160,.18)");
    r.addColorStop(1, "rgba(240,214,160,0)");
    g.fillStyle = r; g.fillRect(0, 0, s, s);
  });
  const glint = sprite(96, (g, s) => {
    const c = s / 2;
    g.translate(c, c);
    for (let i = 0; i < 2; i++) {
      const grad = g.createLinearGradient(-c, 0, c, 0);
      grad.addColorStop(0, "rgba(255,246,220,0)");
      grad.addColorStop(0.5, "rgba(255,252,240,1)");
      grad.addColorStop(1, "rgba(255,246,220,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-c, 0); g.quadraticCurveTo(0, -2.6, c, 0); g.quadraticCurveTo(0, 2.6, -c, 0);
      g.fill();
      g.rotate(Math.PI / 2);
    }
    const r = g.createRadialGradient(0, 0, 0, 0, 0, c * 0.34);
    r.addColorStop(0, "rgba(255,252,240,.95)");
    r.addColorStop(1, "rgba(255,240,205,0)");
    g.fillStyle = r; g.beginPath(); g.arc(0, 0, c * 0.34, 0, 6.3); g.fill();
  });

  function fit(canvas, ctx) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, rect.width), h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [w, h];
  }

  function seed() {
    ambient.length = 0;
    const count = Math.round(Math.min(104, Math.max(56, (bw * bh) / 8500)));
    for (let i = 0; i < count; i++) {
      const day = i < count * 0.3;                       // a few motes are always in the air
      ambient.push({
        x: Math.random() * bw,
        y: day ? Math.random() * bh : Math.pow(Math.random(), 1.5) * bh,   // stars gather near the ceiling
        r: day ? rnd(1.4, 3.4) : rnd(1, 3),
        vy: day ? -rnd(3, 10) : -rnd(0.3, 1.8),
        sway: rnd(4, 14), ph: rnd(0, 6.28), sp: rnd(0.5, 1.7),
        star: Math.random() < (day ? 0.22 : 0.32),
        from: day ? 0 : rnd(0.05, 0.85),                 // night level at which this star appears
      });
    }
  }

  function resize() {
    [bw, bh] = fit(back, bctx);
    [fw, fh] = fit(front, fctx);
    seed();
    if (reduce) drawAmbient(0, 0);
  }

  function drawAmbient(t, dt) {
    bctx.clearRect(0, 0, bw, bh);
    bctx.globalCompositeOperation = "lighter";
    for (const p of ambient) {
      const vis = p.from === 0 ? 1 : Math.min(1, Math.max(0, (night - p.from) / 0.15));
      if (vis <= 0) continue;
      p.y += p.vy * dt;
      if (p.y < -12) { p.y = bh + 12; p.x = Math.random() * bw; }
      const x = p.x + Math.sin(t * 0.00035 * p.sp + p.ph) * p.sway;
      const tw = 0.5 + 0.5 * Math.sin(t * 0.0016 * p.sp + p.ph * 3);
      bctx.globalAlpha = vis * (0.2 + 0.8 * tw) * (p.from === 0 ? 0.75 : 0.95);
      if (p.star) {
        const s = p.r * (7 + 5 * tw);
        bctx.drawImage(glint, x - s / 2, p.y - s / 2, s, s);
      } else {
        const s = p.r * 5;
        bctx.drawImage(glow, x - s / 2, p.y - s / 2, s, s);
      }
    }
    bctx.globalAlpha = 1;
    bctx.globalCompositeOperation = "source-over";
  }

  function drawSparks(t, dt) {
    fctx.clearRect(0, 0, fw, fh);
    fctx.globalCompositeOperation = "lighter";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.vy += p.g * dt;
      p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 0.9 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = p.life / p.max;
      fctx.globalAlpha = Math.min(1, k * 1.6) * (0.55 + 0.45 * Math.sin(t * 0.02 + p.ph));
      const s = p.r * (p.star ? 11 : 5) * (0.6 + 0.4 * k);
      fctx.drawImage(p.star ? glint : glow, p.x - s / 2, p.y - s / 2, s, s);
    }
    fctx.globalAlpha = 1;
    fctx.globalCompositeOperation = "source-over";
  }

  function ambientFrame(t) {
    if (!ambientOn) return;
    const dt = Math.min(0.05, (t - lastA) / 1000 || 0.016);
    lastA = t;
    drawAmbient(t, dt);
    requestAnimationFrame(ambientFrame);
  }
  function sparkFrame(t) {
    const dt = Math.min(0.05, (t - lastS) / 1000 || 0.016);
    lastS = t;
    drawSparks(t, dt);
    if (sparks.length) requestAnimationFrame(sparkFrame);
    else sparksOn = false;
  }
  function startAmbient() {
    if (ambientOn || reduce || document.hidden) return;
    ambientOn = true; lastA = performance.now();
    requestAnimationFrame(ambientFrame);
  }
  function startSparks() {
    if (sparksOn) return;
    sparksOn = true; lastS = performance.now();
    requestAnimationFrame(sparkFrame);
  }

  function burst(x, y, count, opts) {
    if (reduce) return;
    const o = Object.assign({ speed: 150, spread: Math.PI * 2, angle: -Math.PI / 2, gravity: 46, life: 1.6, size: 1 }, opts);
    for (let i = 0; i < count; i++) {
      const a = o.angle + (Math.random() - 0.5) * o.spread;
      const v = o.speed * (0.25 + Math.random() * 0.9);
      const life = o.life * rnd(0.55, 1.15);
      sparks.push({
        x: x + rnd(-4, 4), y: y + rnd(-4, 4),
        vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.gravity,
        r: rnd(1, 2.8) * o.size, life, max: life, ph: rnd(0, 6.28),
        star: Math.random() < 0.38,
      });
    }
    if (sparks.length > 420) sparks.splice(0, sparks.length - 420);
    startSparks();
  }

  // A drifting line of sparkle between two points: the film's glitter wipe.
  function trail(x0, y0, x1, y1, ms) {
    if (reduce) return;
    const t0 = performance.now();
    (function step(now) {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - k, 2.2);
      burst(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e + rnd(-10, 10), 2, { speed: 46, gravity: 16, life: 1.3, size: 0.85 });
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) ambientOn = false; else startAmbient();
  });
  resize();
  startAmbient();

  window.Dust = {
    burst, trail,
    sprites: { glow, glint },
    setNight(n) { night = n; if (reduce) drawAmbient(0, 0); },
  };
})();
