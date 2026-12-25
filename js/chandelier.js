// A chandelier drawn only with points of light. It lights up, tier by tier,
// as the page reaches the night section.
(function () {
  const box = document.getElementById("chandelier");
  if (!box || !window.Dust || !Dust.sprites) return;
  const canvas = box.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { glow, glint } = Dust.sprites;

  let W = 0, H = 0, pts = [], lit = 0, litFrom = 0, visible = false, running = false, started = false;

  // deterministic "random" so the chandelier is identical on every visit
  let seedN = 7;
  const rand = () => { seedN = (seedN * 16807) % 2147483647; return (seedN - 1) / 2147483646; };

  function build() {
    pts = []; seedN = 7;
    const cx = W / 2;
    const add = (x, y, r, a, kind, depth) => pts.push({
      x, y, r, a: a * (depth === undefined ? 1 : depth), kind: kind || 0,
      ph: rand() * 6.28, sp: 0.6 + rand() * 1.8, at: (y / H) * 0.78 + rand() * 0.12,
    });
    const quad = (p0, c, p1, t) => {
      const u = 1 - t;
      return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
    };

    // chain from the ceiling, fading upward
    for (let i = 0; i < 16; i++) add(cx, H * (0.005 + i * 0.0098), 1.0, 0.25 + i * 0.045, 0);

    const crownY = H * 0.175, crownRx = W * 0.105, crownRy = H * 0.02;
    const mainY = H * 0.5, mainRx = W * 0.41, mainRy = H * 0.062;
    const midY = H * 0.665, midRx = W * 0.235, midRy = H * 0.04;
    const tip = [cx, H * 0.885];

    // crown ring
    for (let i = 0; i < 20; i++) {
      const th = (i / 20) * Math.PI * 2;
      add(cx + Math.cos(th) * crownRx, crownY + Math.sin(th) * crownRy, 1.25, 0.85, 0, 0.6 + 0.4 * (Math.sin(th) + 1) / 2);
    }

    const ARMS = 12;
    const ends = [];
    for (let k = 0; k < ARMS; k++) {
      const th = (k / ARMS) * Math.PI * 2 + Math.PI / ARMS;
      const depth = 0.5 + 0.5 * (Math.sin(th) + 1) / 2;         // arms toward the viewer are brighter
      const p0 = [cx + Math.cos(th) * crownRx, crownY + Math.sin(th) * crownRy];
      const p1 = [cx + Math.cos(th) * mainRx, mainY + Math.sin(th) * mainRy];
      // a tent of strands: nearly straight, with the slight sag of a hanging chain
      const c = [cx + Math.cos(th) * mainRx * 0.46, crownY + (mainY - crownY) * 0.66 + Math.sin(th) * mainRy * 0.5];
      ends.push({ p: p1, th, depth });

      // crystal strand: crown to arm tip
      for (let j = 1; j < 18; j++) {
        const [x, y] = quad(p0, c, p1, j / 18);
        add(x, y, 1.05 + rand() * 0.5, 0.75, rand() < 0.08 ? 1 : 0, depth);
      }
      // candle: flame, glow, and a pendant beneath
      add(p1[0], p1[1] - H * 0.034, 2.6, 1, 2, depth);
      add(p1[0], p1[1], 1.6, 0.9, 0, depth);
      for (let j = 1; j <= 5; j++) add(p1[0], p1[1] + j * H * 0.017, 1.15 - j * 0.07, 0.8, j === 5 ? 1 : 0, depth);

      // basket: arm tip sweeping in to the finial
      const p2 = [cx + Math.cos(th) * midRx, midY + Math.sin(th) * midRy];
      for (let j = 1; j < 9; j++) {
        const [x, y] = quad(p1, [cx + Math.cos(th) * mainRx * 0.86, mainY + H * 0.1], p2, j / 9);
        add(x, y, 1.0 + rand() * 0.4, 0.62, 0, depth);
      }
      for (let j = 0; j < 12; j++) {
        const [x, y] = quad(p2, [cx + Math.cos(th) * midRx * 0.8, tip[1] - H * 0.05], tip, j / 12);
        add(x, y, 1.0 + rand() * 0.4, 0.6, rand() < 0.06 ? 1 : 0, depth);
      }
    }

    // swags of crystal between neighbouring candles, in two rows
    for (let k = 0; k < ARMS; k++) {
      const a = ends[k], b = ends[(k + 1) % ARMS];
      const depth = (a.depth + b.depth) / 2;
      for (const [dip, n, alpha] of [[H * 0.062, 11, 0.8], [H * 0.118, 15, 0.62]]) {
        for (let j = 1; j < n; j++) {
          const tt = j / n;
          add(a.p[0] + (b.p[0] - a.p[0]) * tt, a.p[1] + (b.p[1] - a.p[1]) * tt + dip * 4 * tt * (1 - tt),
            1.0 + rand() * 0.45, alpha, rand() < 0.07 ? 1 : 0, depth);
        }
      }
    }

    // inner ring and the finial
    for (let i = 0; i < 26; i++) {
      const th = (i / 26) * Math.PI * 2;
      add(cx + Math.cos(th) * midRx, midY + Math.sin(th) * midRy, 1.15, 0.8, 0, 0.55 + 0.45 * (Math.sin(th) + 1) / 2);
    }
    for (let j = 0; j < 5; j++) add(cx, tip[1] + j * H * 0.016, 1.5 - j * 0.12, 0.95, 0);
    add(cx, tip[1] + H * 0.09, 3.2, 1, 1);
  }

  function resize() {
    const r = box.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    if (reduce || !running) draw(performance.now());
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const level = reduce ? 1 : lit;
    const scale = W / 380;
    for (const p of pts) {
      const on = Math.min(1, Math.max(0, (level * 1.15 - p.at) / 0.12));
      if (on <= 0) continue;
      const tw = reduce ? 0.85 : 0.62 + 0.38 * Math.sin(t * 0.0021 * p.sp + p.ph);
      if (p.kind === 2) {                                   // candle flame
        const flick = reduce ? 1 : 0.86 + 0.14 * Math.sin(t * 0.006 * p.sp + p.ph);
        ctx.globalAlpha = on * 0.42 * p.a * flick;
        const halo = 74 * scale * p.a;
        ctx.drawImage(glow, p.x - halo / 2, p.y - halo / 2, halo, halo);
        ctx.globalAlpha = on * p.a * flick;
        const core = 19 * scale;
        ctx.drawImage(glow, p.x - core / 2, p.y - core / 2, core, core);
        const g = 34 * scale * flick;
        ctx.drawImage(glint, p.x - g / 2, p.y - g / 2, g, g);
      } else if (p.kind === 1) {                            // faceted crystal catching the light
        ctx.globalAlpha = on * p.a * tw;
        const s = p.r * 15 * scale * (0.7 + 0.5 * tw);
        ctx.drawImage(glint, p.x - s / 2, p.y - s / 2, s, s);
      } else {
        ctx.globalAlpha = on * p.a * tw;
        const s = p.r * 5.4 * scale;
        ctx.drawImage(glow, p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function frame(t) {
    if (!visible || reduce || document.hidden) { running = false; return; }
    if (lit < 1) lit = Math.min(1, (t - litFrom) / 2800);
    draw(t);
    requestAnimationFrame(frame);
  }
  function run() {
    if (running || reduce) return;
    running = true;
    requestAnimationFrame(frame);
  }

  new IntersectionObserver((entries) => {
    for (const e of entries) {
      visible = e.isIntersecting;
      if (visible && !started && e.intersectionRatio > 0.3) {
        started = true; litFrom = performance.now(); box.classList.add("lit");
      }
      if (visible && started) run();
    }
  }, { threshold: [0, 0.3, 0.6] }).observe(box);

  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && started) run(); });
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("load", resize);
  resize();
})();
