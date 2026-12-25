(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const cfg = window.INVITE_CONFIG;
  const html = document.documentElement, body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const t = (k, v) => I18N.t(k, v);
  const params = new URLSearchParams(location.search);

  const film = $("#film"), song = $("#song"), stage = $("#stage");
  const hero = $("#hero"), bar = $("#bar"), soundBtn = $("#sound");
  const duskEl = $("#dusk"), nightEl = $("#night");

  let state = "sealed";
  let soundOn = true;

  I18N.init();

  /* ───────────── Opening: seal, film, arrival ───────────── */

  function sealPoint() {
    const r = stage.getBoundingClientRect();
    return { x: r.left + r.width * 0.517, y: r.top + r.height * 0.531 };
  }

  function open() {
    if (state !== "sealed") return;
    state = "playing"; body.dataset.state = "playing";
    song.muted = film.muted = !soundOn;
    try { song.volume = 0.9; } catch (e) { /* iOS keeps volume fixed */ }
    song.play().catch(() => {});

    const p = sealPoint();
    Dust.burst(p.x, p.y, 34, { speed: 210, life: 1.8, gravity: 60 });

    if (reduce) { arrive(true); return; }

    const started = film.play();
    if (started && started.catch) {
      started.catch(() => {
        film.muted = true;                      // some browsers only allow silent playback
        film.play().catch(() => arrive(true));
      });
    }
    requestAnimationFrame(watch);
    // If the film cannot start (very slow connection), carry on without it.
    setTimeout(() => { if (state === "playing" && film.currentTime < 0.2) arrive(true); }, 9000);
  }

  function watch() {
    if (state !== "playing") return;
    if (film.ended || film.currentTime >= cfg.filmEnd) { arrive(false); return; }
    requestAnimationFrame(watch);
  }

  function arrive(skipped) {
    if (state === "open") return;
    state = "open"; body.dataset.state = "open";
    html.classList.remove("locked");
    if (skipped) { try { film.pause(); } catch (e) { /* not started */ } }
    measure(); update();

    const delay = skipped ? 600 : 250;
    setTimeout(() => {
      hero.classList.add("in");
      sparkleLine($(".hero__l1 span"), 1500);
      setTimeout(() => sparkleLine($(".hero__l2 span"), 1400), 1250);
    }, delay);
    setTimeout(() => bar.classList.add("show"), delay + 2300);
    loadWishes();
  }

  function sparkleLine(el, ms) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const rtl = html.dir === "rtl";
    const y = r.top + r.height * 0.55;
    Dust.trail(rtl ? r.right : r.left, y, rtl ? r.left : r.right, y, ms);
  }

  const filmFailed = () => { if (state === "playing") arrive(true); };
  film.addEventListener("error", filmFailed);
  const src = $("source", film);
  if (src) src.addEventListener("error", filmFailed);
  film.addEventListener("ended", () => { film.style.visibility = "hidden"; });   // the still plate has taken over

  $("#open").addEventListener("click", open);
  $("#skip").addEventListener("click", () => arrive(true));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state === "playing") arrive(true); });

  /* ───────────── Music ───────────── */

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    song.muted = film.muted = !soundOn;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    if (soundOn && song.paused && state !== "sealed") song.play().catch(() => {});
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      song.pause();
      if (state === "playing") film.pause();
    } else if (state !== "sealed") {
      if (soundOn) song.play().catch(() => {});
      if (state === "playing") film.play().catch(() => {});
    }
  });

  /* ───────────── The sky: day, dusk, night, tied to scroll ───────────── */

  const m = { vh: window.innerHeight, count: 0, dress: 0 };
  function measure() {
    m.vh = window.innerHeight;
    m.count = $("#countdown").offsetTop;
    m.dress = $("#dress").offsetTop;
  }

  let ticking = false, lastY = 0, lastCue = 1;
  function update() {
    ticking = false;
    const y = window.scrollY, vh = m.vh;

    // the bar steps aside while reading down, and returns on the way up
    if (y > vh * 0.5 && y > lastY + 4) bar.classList.add("away");
    else if (y < lastY - 4 || y <= vh * 0.5) bar.classList.remove("away");
    lastY = y;
    // the swipe cue and its shade fade as soon as the guest starts moving
    const cueV = clamp(1 - y / (vh * 0.28));
    if (cueV !== lastCue) {
      if (y > 2) hero.classList.add("moved");
      hero.style.setProperty("--cue", cueV.toFixed(3));
      lastCue = cueV;
    }
    const k = clamp(y / (vh * 1.15));
    const sink = k * k * (3 - 2 * k);
    stage.style.transform = "translate3d(-50%," + (sink * 12).toFixed(2) + "%,0)";

    const dusk = clamp((y - (m.count - vh * 1.3)) / (vh * 0.85));
    const night = clamp((y - (m.dress - vh * 1.05)) / (vh * 0.95));
    duskEl.style.opacity = dusk.toFixed(3);
    nightEl.style.opacity = (night * 0.965).toFixed(3);
    Dust.setNight(night);
  }
  const requestUpdate = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  const remeasure = () => { measure(); requestUpdate(); };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", remeasure, { passive: true });
  window.addEventListener("load", remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);

  /* ───────────── Reveal on scroll ───────────── */

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  $(".hero__cue").addEventListener("click", (e) => {
    e.preventDefault();
    $("#invitation").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });

  /* ───────────── Countdown ───────────── */

  const target = new Date(cfg.weddingDate).getTime();
  const units = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
  const shownUnit = {};
  let timer = 0;

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      $("#count").hidden = true; $("#count-title").hidden = true; $("#count-done").hidden = false;
      clearInterval(timer);
      return;
    }
    const sec = Math.floor(diff / 1000);
    const vals = {
      d: Math.floor(sec / 86400),
      h: Math.floor((sec % 86400) / 3600),
      m: Math.floor((sec % 3600) / 60),
      s: sec % 60,
    };
    for (const k in vals) {
      const text = k === "d" ? String(vals[k]) : String(vals[k]).padStart(2, "0");
      if (shownUnit[k] === text) continue;
      const el = units[k];
      el.textContent = text;
      if (shownUnit[k] !== undefined && !reduce) {
        el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
      }
      shownUnit[k] = text;
    }
  }
  tick();
  timer = setInterval(tick, 1000);

  /* ───────────── Reply card ───────────── */

  const rsvpForm = $("#rsvp-form"), thanks = $("#rsvp-thanks");
  const rsvpHead = [$("#rsvp .label"), $("#rsvp-title"), $("#rsvp .orn")];
  const guestsField = $("#guests-field"), guestsInput = $("#r-guests"), nameInput = $("#r-name");
  const RSVP_KEY = "ga.rsvp";
  let reply = null;
  try { reply = JSON.parse(localStorage.getItem(RSVP_KEY)); } catch (e) { /* none */ }

  function mark(input, err, bad) {
    if (bad) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    err.hidden = !bad;
  }
  const guestCount = () => clamp(parseInt(guestsInput.value, 10) || 1, 1, cfg.maxGuests || 10);

  guestsInput.max = String(cfg.maxGuests || 10);
  guestsInput.addEventListener("blur", () => { guestsInput.value = guestCount(); });
  $$(".stepper__b").forEach((b) => b.addEventListener("click", () => {
    guestsInput.value = clamp(guestCount() + Number(b.dataset.step), 1, cfg.maxGuests || 10);
  }));
  rsvpForm.addEventListener("change", (e) => {
    if (e.target.name !== "attending") return;
    guestsField.hidden = e.target.value !== "yes";
    $("#r-att-err").hidden = true;
  });
  nameInput.addEventListener("blur", () => { if (nameInput.value.trim()) mark(nameInput, $("#r-name-err"), false); });

  rsvpForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(rsvpForm);
    const name = String(fd.get("name") || "").trim();
    const attending = fd.get("attending");
    mark(nameInput, $("#r-name-err"), !name);
    $("#r-att-err").hidden = Boolean(attending);
    if (!name) { nameInput.focus(); return; }
    if (!attending) { rsvpForm.elements.attending[0].focus(); return; }

    const data = {
      name, attending,
      guests: attending === "yes" ? guestCount() : 0,
      note: String(fd.get("note") || "").trim(),
    };
    const btn = $('button[type="submit"]', rsvpForm), label = $("span", btn);
    btn.disabled = true; label.textContent = t("rsvp.sending");
    $("#rsvp-err").hidden = true;
    try {
      if (!fd.get("website")) await Store.rsvp(data);     // filled honeypot: pretend, send nothing
      reply = { name, attending, guests: data.guests };
      try { localStorage.setItem(RSVP_KEY, JSON.stringify(reply)); } catch (err) { /* ignore */ }
      showThanks(true);
    } catch (err) {
      $("#rsvp-err").hidden = false;
    } finally {
      btn.disabled = false; label.textContent = t("rsvp.send");
    }
  });

  function renderThanks() {
    if (!reply) return;
    const yes = reply.attending === "yes";
    $("#rsvp-thanks-title").textContent = t(yes ? "rsvp.thanks.yes.title" : "rsvp.thanks.no.title");
    $("#rsvp-thanks-body").textContent = t(yes ? "rsvp.thanks.yes" : "rsvp.thanks.no", { name: reply.name });
  }

  function showThanks(animate) {
    renderThanks();
    rsvpForm.hidden = true;
    rsvpHead.forEach((el) => { el.hidden = true; });
    thanks.hidden = false;
    if (!animate) return;
    thanks.classList.remove("in"); void thanks.offsetWidth; thanks.classList.add("in");
    const seal = $(".thanks__seal");
    seal.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    setTimeout(() => {
      const r = seal.getBoundingClientRect();
      Dust.burst(r.left + r.width / 2, r.top + r.height / 2, 44, { speed: 200, life: 1.9, gravity: 70 });
    }, 420);
  }

  $("#rsvp-change").addEventListener("click", () => {
    thanks.hidden = true;
    rsvpForm.hidden = false;
    rsvpHead.forEach((el) => { el.hidden = false; });
    if (reply) {
      nameInput.value = reply.name;
      const radio = $('input[name="attending"][value="' + reply.attending + '"]', rsvpForm);
      if (radio) { radio.checked = true; guestsField.hidden = reply.attending !== "yes"; }
      if (reply.guests) guestsInput.value = reply.guests;
    }
    nameInput.focus();
  });

  if (reply && reply.name) showThanks(false);

  /* ───────────── Guest book ───────────── */

  const wishForm = $("#wish-form"), wishList = $("#wish-list");
  const wishEmpty = $("#wish-empty"), wishMore = $("#wish-more"), wishOk = $("#wish-ok");
  const PAGE = 6;
  let wishes = [], shown = 0, wishesLoaded = false;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const validDrawing = (d) => typeof d === "string" && d.length <= 45000 && /^(?:[ML]\d{1,4} \d{1,4})+$/.test(d);

  // A drawn wish, cropped to what was actually drawn.
  function drawingEl(d, name) {
    const nums = d.match(/\d+/g).map(Number);
    let x0 = 1000, y0 = 750, x1 = 0, y1 = 0;
    for (let i = 0; i < nums.length; i += 2) {
      x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]);
      y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]);
    }
    const margin = 26;
    const vw = Math.max(140, x1 - x0 + margin * 2), vh = Math.max(90, y1 - y0 + margin * 2);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", [(x0 + x1) / 2 - vw / 2, (y0 + y1) / 2 - vh / 2, vw, vh].map(Math.round).join(" "));
    svg.setAttribute("class", "wish-draw");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", t("wish.draw.alt", { name }));
    svg.style.width = Math.max(36, Math.min(100, vw / 10)) + "%";    // same scale as it was drawn
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
    return svg;
  }

  function wishEl(w, fresh) {
    const li = document.createElement("li");
    const name = String(w.name || "").slice(0, 80);
    if (validDrawing(w.drawing)) li.appendChild(drawingEl(w.drawing, name));
    if (w.message) {
      const q = document.createElement("blockquote");
      q.textContent = String(w.message).slice(0, 600);
      q.dir = "auto";
      li.appendChild(q);
    }
    const c = document.createElement("cite");
    c.textContent = name;
    c.dir = "auto";
    li.appendChild(c);
    if (fresh) li.className = "new";
    return li;
  }
  function showMoreWishes() {
    const next = wishes.slice(shown, shown + PAGE);
    next.forEach((w) => wishList.appendChild(wishEl(w)));
    shown += next.length;
    wishMore.hidden = shown >= wishes.length;
  }
  async function loadWishes() {
    if (wishesLoaded) return;
    wishesLoaded = true;
    try {
      wishes = (await Store.wishes()).filter((w) => w && (w.message || validDrawing(w.drawing))).slice(0, 300);
    } catch (e) {
      wishes = [];
    }
    wishList.textContent = ""; shown = 0;
    showMoreWishes();
    wishEmpty.hidden = wishes.length > 0;
  }
  wishMore.addEventListener("click", showMoreWishes);

  // write or draw
  let wishMode = "write";
  const writeField = $("#wish-write"), drawField = $("#wish-draw"), drawErr = $("#w-draw-err");
  $$(".modes__b").forEach((b) => b.addEventListener("click", () => {
    wishMode = b.dataset.mode;
    $$(".modes__b").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    writeField.hidden = wishMode !== "write";
    drawField.hidden = wishMode !== "draw";
    drawErr.hidden = true;
    if (wishMode === "draw" && window.Pad) Pad.fit();
  }));
  if (window.Pad) {
    $("#pad-undo").addEventListener("click", () => Pad.undo());
    $("#pad-clear").addEventListener("click", () => Pad.clear());
    $("#pad").addEventListener("padchange", () => { drawErr.hidden = true; });
  }

  wishForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(wishForm);
    const nameEl = $("#w-name"), msgEl = $("#w-msg");
    const name = String(fd.get("name") || "").trim();
    const drawing = wishMode === "draw" && window.Pad ? Pad.toPath() : "";
    const message = wishMode === "write" ? String(fd.get("message") || "").trim() : "";
    mark(nameEl, $("#w-name-err"), !name);
    if (wishMode === "write") mark(msgEl, $("#w-msg-err"), !message);
    else drawErr.hidden = Boolean(drawing);
    if (!name) { nameEl.focus(); return; }
    if (wishMode === "write" && !message) { msgEl.focus(); return; }
    if (wishMode === "draw" && !drawing) return;

    const entry = drawing ? { name, message: "", drawing } : { name, message };
    const btn = $('button[type="submit"]', wishForm), label = $("span", btn);
    btn.disabled = true; label.textContent = t("wish.sending");
    $("#wish-err").hidden = true; wishOk.hidden = true;
    try {
      if (!fd.get("website")) await Store.wish(entry);
      wishes.unshift(entry);
      wishList.prepend(wishEl(entry, true));
      shown += 1;
      wishEmpty.hidden = true;
      wishForm.reset();
      if (window.Pad) Pad.clear();
      wishOk.hidden = false;
      const r = btn.getBoundingClientRect();
      Dust.burst(r.left + r.width / 2, r.top, 22, { speed: 150, spread: Math.PI, life: 1.5 });
      setTimeout(() => { wishOk.hidden = true; }, 7000);
    } catch (err) {
      $("#wish-err").hidden = false;
    } finally {
      btn.disabled = false; label.textContent = t("wish.send");
    }
  });
  ["w-name", "w-msg"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("blur", () => { if (el.value.trim()) mark(el, document.getElementById(id + "-err"), false); });
  });

  /* ───────────── Language ───────────── */

  document.addEventListener("langchange", () => {
    renderThanks();
    requestAnimationFrame(remeasure);
  });

  /* ───────────── Start ───────────── */

  soundBtn.setAttribute("aria-pressed", String(soundOn));
  measure(); update();

  // ?open skips the envelope (handy when sharing a direct link to the details).
  if (params.has("open")) {
    soundOn = false; song.muted = film.muted = true;
    soundBtn.setAttribute("aria-pressed", "false");
    arrive(true);
  }
})();
