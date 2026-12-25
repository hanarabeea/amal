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
  const hero = $("#hero"), soundBtn = $("#sound");
  const duskEl = $("#dusk"), nightEl = $("#night");

  let state = "sealed";
  let soundOn = true;

  I18N.init();

  /* ───────────── Opening: seal, film, arrival ───────────── */

  function sealPoint() {
    const r = $(".seal-ring").getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  // Place the film inside the part of the screen the guest can actually see. On a phone the
  // browser's bars cover part of the full-height scene, so the visible height is what counts.
  const scene = $("#scene");
  let visible = window.innerHeight;      // measured while sealed, when the bars are showing
  let sinkExtra = 0, stageH = 0, seenWidth = window.innerWidth;
  function placeStage() {
    // re-measure while sealed, or when the screen is turned
    if (state === "sealed" || window.innerWidth !== seenWidth) { visible = window.innerHeight; seenWidth = window.innerWidth; }
    stageH = stage.offsetHeight;
    const room = visible - stageH;                       // > 0: bands above and below; < 0: film is taller
    const lo = Math.min(0, room), hi = Math.max(0, room);
    const sealedY = clamp(Math.round(visible * 0.49 - stageH * 0.531), lo, hi);   // seal just above mid-screen
    stage.style.setProperty("--y-sealed", sealedY + "px");
    stage.style.setProperty("--y-film", Math.round(room / 2) + "px");            // centred while it plays
    stage.style.setProperty("--y-open", room + "px");                            // then resting on the bottom edge
    sinkExtra = Math.max(0, scene.clientHeight - visible);                        // what the bars will reveal
  }

  // sealed -> opening (tapped, film on its way) -> playing (film is on screen) -> open (the page)
  function open() {
    if (state !== "sealed") return;
    if (langBox && langBox.classList.contains("open")) { toggleLangMenu(false); return; }   // that tap only closed the menu
    let p = null;
    try { p = sealPoint(); } catch (e) { /* decoration only */ }
    state = "opening"; body.dataset.state = "opening";

    song.muted = !soundOn;
    if (reduce) dropEffects();                   // no film will play, so no film sounds either
    playSong();                                  // first thing in the tap, so phones allow it

    try { if (p) Dust.burst(p.x, p.y, 34, { speed: 210, life: 1.8, gravity: 60 }); } catch (e) { /* decoration only */ }

    if (reduce) { arrive(true); return; }

    film.muted = true;                           // its sounds live in the soundtrack
    const started = film.play();
    if (started && started.catch) started.catch(() => { if (state === "opening") arrive(true); });
    // The envelope stays as it is until the film is really moving. Only a long silence gives up on it.
    setTimeout(() => { if (state === "opening") arrive(true); }, 25000);
  }

  function filmRolling() {
    if (state !== "opening" || film.currentTime <= 0) return;
    state = "playing"; body.dataset.state = "playing";
    requestAnimationFrame(watch);
  }
  film.addEventListener("playing", () => requestAnimationFrame(filmRolling));
  film.addEventListener("timeupdate", filmRolling);

  function watch() {
    if (state !== "playing") return;
    if (film.ended || film.currentTime >= cfg.filmEnd) { arrive(false); return; }
    requestAnimationFrame(watch);
  }

  function arrive(skipped) {
    if (state === "open") return;
    state = "open"; body.dataset.state = "open";
    html.classList.remove("locked");
    if (skipped) {
      try { film.pause(); } catch (e) { /* not started */ }
      dropEffects();                             // film skipped: music only
    }
    measure(); update();

    const delay = skipped ? 600 : 250;
    setTimeout(() => {
      hero.classList.add("in");
      sparkleLine($(".hero__l1 span"), 1500);
      setTimeout(() => sparkleLine($(".hero__l2 span"), 1400), 1250);
    }, delay);
    loadWishes();
  }

  function sparkleLine(el, ms) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const rtl = html.dir === "rtl";
    const y = r.top + r.height * 0.55;
    Dust.trail(rtl ? r.right : r.left, y, rtl ? r.left : r.right, y, ms);
  }

  const filmFailed = () => { if (state === "opening" || state === "playing") arrive(true); };
  film.addEventListener("error", filmFailed);
  const src = $("source", film);
  if (src) src.addEventListener("error", filmFailed);
  film.addEventListener("ended", () => { film.style.visibility = "hidden"; });   // the still plate has taken over

  $("#open").addEventListener("click", open);
  $("#skip").addEventListener("click", () => arrive(true));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && (state === "opening" || state === "playing")) arrive(true); });

  /* ───────────── Music ───────────── */

  // One audio file carries all the sound, because phones (iPhone above all) refuse to play
  // a film's sound and a song at the same moment: starting one silences the other.
  //   0 .. HALF     the song with the film's sound effects mixed in
  //   HALF .. end   the song alone; this half repeats for as long as the page is open
  const HALF = 52.8;
  let effectsDone = false;

  function seekSong(to) {
    try { song.currentTime = to; } catch (e) { /* not loaded yet */ }
    if (song.readyState < 1) {
      song.addEventListener("loadedmetadata", () => { try { song.currentTime = to; } catch (e) { /* ignore */ } }, { once: true });
    }
  }
  // Jump to the same moment in the half without the film's sounds.
  function dropEffects() {
    if (effectsDone) return;
    effectsDone = true;
    const at = song.currentTime || 0;
    if (at < HALF) seekSong(at + HALF);
  }
  song.addEventListener("ended", () => {
    effectsDone = true;
    seekSong(HALF);
    if (state !== "sealed" && !document.hidden) song.play().catch(() => {});
  });

  // Phones load no audio ahead of time, so the song used to come in late. Fetch it while the
  // envelope is still sealed and play it from memory at the tap. (Only the song: the film is
  // streamed, because fetching it twice at once is what made it start too late.)
  const SOUNDTRACK = song.getAttribute("src");
  let songFetch = null;
  if (window.fetch && window.URL && window.AbortController && SOUNDTRACK) {
    songFetch = new AbortController();
    fetch(SOUNDTRACK, { signal: songFetch.signal })
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("soundtrack " + r.status))))
      .then((buf) => {
        songFetch = null;
        if (state === "sealed") song.src = URL.createObjectURL(new Blob([buf], { type: "audio/mpeg" }));
      })
      .catch(() => { songFetch = null; });
  }
  function useSongFile() {                          // fall back to the plain file
    if (!song.src.startsWith("blob:")) return;
    const at = song.currentTime || 0;
    song.src = SOUNDTRACK;
    if (at) seekSong(at);
    if (state !== "sealed") song.play().catch(() => {});
  }
  song.addEventListener("error", useSongFile);

  function playSong() {
    if (songFetch) { songFetch.abort(); songFetch = null; }   // not ready in time: stream it, once
    const p = song.play();
    if (p && p.catch) {
      p.catch(() => {                               // refused: begin on the guest's next touch instead
        document.addEventListener("pointerdown", () => { if (song.paused) song.play().catch(() => {}); }, { once: true });
      });
    }
    // if the in-memory copy has not moved after a moment, use the file
    setTimeout(() => { if (!song.paused && song.currentTime < 0.05) useSongFile(); }, 1800);
  }

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    song.muted = !soundOn;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    if (soundOn && song.paused && state !== "sealed") playSong();
  });

  document.addEventListener("visibilitychange", () => {
    const filmOn = state === "opening" || state === "playing";
    if (document.hidden) {
      song.pause();
      if (filmOn) film.pause();
    } else if (state !== "sealed") {
      song.play().catch(() => {});
      if (filmOn) film.play().catch(() => {});
    }
  });

  /* ───────────── The sky: day, dusk, night, tied to scroll ───────────── */

  const m = { vh: window.innerHeight, count: 0, dress: 0 };
  function measure() {
    placeStage();
    m.vh = window.innerHeight;
    m.count = $("#countdown").offsetTop;
    m.dress = $("#dress").offsetTop;
  }

  let ticking = false, lastCue = 1;
  function update() {
    ticking = false;
    const y = window.scrollY, vh = m.vh;

    // the swipe cue and its shade fade as soon as the guest starts moving
    const cueV = clamp(1 - y / (vh * 0.28));
    if (cueV !== lastCue) {
      if (y > 2) hero.classList.add("moved");
      hero.style.setProperty("--cue", cueV.toFixed(3));
      lastCue = cueV;
    }
    const k = clamp(y / (vh * 1.15));
    const sink = k * k * (3 - 2 * k);
    // follow the browser bars as they slide away (so no gap opens under the roses), then drift lower
    const bars = clamp(window.innerHeight - visible, 0, sinkExtra);        // how far the bars have really gone
    const down = Math.max(Math.min(y, sinkExtra), bars) + sink * 0.12 * stageH;
    stage.style.transform = "translate3d(-50%," + down.toFixed(1) + "px,0)";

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
  if (window.visualViewport) window.visualViewport.addEventListener("resize", requestUpdate, { passive: true });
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

  /* ───────────── Language menu ───────────── */

  const FLAGS = {
    en: '<svg class="flag" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#1f3a7a"/><path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="7"/></svg>',
    ar: '<span class="flag flag--ar" aria-hidden="true">ع</span>',
    sq: '<svg class="flag" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#d81e24"/><path fill="#161212" d="M30 9l-2.500-2.500L24 8l2.500 2.500L25 13l-8-3 3 4.500-7-.5 5 4.500-4.500 2L21 22l-3 4 6.500-1L26 30l4 4 4-4 1.500-5 6.500 1-3-4 7.500-1.500-4.500-2 5-4.500-7 .5 3-4.500-8 3-1.500-2.500L36 8l-3.500-1.500z"/></svg>',
  };
  const langBox = $("#lang"), langBtn = $("#lang-btn");

  function toggleLangMenu(force) {
    if (!langBox || !langBtn) return;
    const openNow = langBox.classList.toggle("open", force);
    langBtn.setAttribute("aria-expanded", String(openNow));
  }
  function paintLang() {
    if (!langBox) return;
    $("#lang-flag").innerHTML = FLAGS[I18N.lang];
    $("#lang-code").textContent = I18N.lang.toUpperCase();
  }
  if (langBox && langBtn) {
    $$(".lang__menu button").forEach((b) => {
      b.innerHTML = FLAGS[b.dataset.lang] + "<span>" + b.dataset.lang.toUpperCase() + "</span>";
      b.addEventListener("click", () => toggleLangMenu(false));
    });
    langBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleLangMenu(); });
    document.addEventListener("click", (e) => { if (!langBox.contains(e.target)) toggleLangMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggleLangMenu(false); });
    paintLang();
  }

  document.addEventListener("langchange", () => {
    paintLang();
    renderThanks();
    requestAnimationFrame(remeasure);
  });

  /* ───────────── Start ───────────── */

  soundBtn.setAttribute("aria-pressed", String(soundOn));
  measure(); update();

  // ?open skips the envelope (handy when sharing a direct link to the details).
  if (params.has("open")) {
    soundOn = false; song.muted = true;
    soundBtn.setAttribute("aria-pressed", "false");
    arrive(true);
  }
})();
