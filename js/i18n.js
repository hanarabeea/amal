// English, Arabic and Albanian. Every visible string lives here.
(function () {
  const STRINGS = {
    en: {
      "meta.title": "Gjuliano & Amal · 14.08.2027",
      "ui.lang": "Language",
      "ui.sound": "Music on or off",
      "gate.hint": "Tap the seal to open",
      "gate.aria": "Open the invitation",
      "film.skip": "Skip",
      "hero.l1": "You are invited!",
      "hero.l2": "We are getting married in Kosovo.",
      "hero.cue": "Swipe down",
      "inv.pre": "Together with their families",
      "inv.n1": "Gjuliano",
      "inv.amp": "&",
      "inv.n2": "Amal",
      "inv.post": "request the honour of your presence at their wedding celebration",
      "inv.day": "Saturday",
      "inv.time": "at 18:00",
      "inv.place": "Hotel Freskia",
      "inv.city": "Skenderaj, Kosovo",
      "count.title": "Until we celebrate",
      "count.d": "Days",
      "count.h": "Hours",
      "count.m": "Minutes",
      "count.s": "Seconds",
      "count.done": "Today we celebrate",
      "venue.label": "The venue",
      "venue.p1": "Hotel Freskia will be the setting for our celebration.",
      "venue.p2": "We recommend arriving a little early to settle in and enjoy the surroundings before the celebration begins.",
      "venue.gift": "It is our pleasure to host you: your stay at the hotel is our gift to you.",
      "venue.alt": "Hotel Freskia at dusk, with its fountain courtyard and white roses",
      "venue.cta": "Get directions",
      "dress.title": "Dress Code",
      "dress.line": "Your best outfit, your best moves, your best excuse to celebrate.",
      "dress.alt": "Guests in black tuxedos and satin evening gowns",
      "rsvp.label": "Kindly reply",
      "rsvp.title": "Will you join us?",
      "rsvp.name": "Full name",
      "rsvp.attend": "Your answer",
      "rsvp.yes": "Joyfully accepts",
      "rsvp.no": "Regretfully declines",
      "rsvp.guests": "Number of guests, including you",
      "rsvp.less": "One guest fewer",
      "rsvp.more": "One guest more",
      "rsvp.note": "A note for the couple (optional)",
      "rsvp.send": "Send reply",
      "rsvp.sending": "Sending",
      "rsvp.err.name": "Please tell us your name.",
      "rsvp.err.attend": "Please choose an answer.",
      "rsvp.err.net": "We could not send your reply. Please check your connection and try again.",
      "rsvp.thanks.yes.title": "See you there",
      "rsvp.thanks.no.title": "You will be missed",
      "rsvp.thanks.yes": "Thank you, {name}. Your reply has reached us.",
      "rsvp.thanks.no": "Thank you for letting us know, {name}.",
      "rsvp.change": "Change my reply",
      "wish.label": "Guest book",
      "wish.title": "Leave a wish",
      "wish.intro": "A few words, or a drawing, for Gjuliano and Amal.",
      "wish.name": "Your name",
      "wish.msg": "Your message",
      "wish.mode": "How to leave your wish",
      "wish.mode.write": "Write",
      "wish.mode.draw": "Draw",
      "wish.draw.label": "Your drawing",
      "wish.draw.hint": "Draw or write with your finger",
      "wish.draw.undo": "Undo",
      "wish.draw.clear": "Clear",
      "wish.draw.alt": "A drawn wish from {name}",
      "wish.err.draw": "Please draw something first.",
      "wish.send": "Send wish",
      "wish.sending": "Sending",
      "wish.err.name": "Please add your name.",
      "wish.err.msg": "Please write a few words.",
      "wish.err.net": "We could not send your wish. Please try again.",
      "wish.thanks": "Thank you. Your wish has been added.",
      "wish.empty": "Be the first to leave a wish.",
      "wish.more": "Show more wishes",
      "foot.love": "With love",
    },

    ar: {
      "meta.title": "جوليانو وأمل · 14.08.2027",
      "ui.lang": "اللغة",
      "ui.sound": "تشغيل أو إيقاف الموسيقى",
      "gate.hint": "اضغط على الختم لفتح الدعوة",
      "gate.aria": "افتح الدعوة",
      "film.skip": "تخطي",
      "hero.l1": "أنتم مدعوون!",
      "hero.l2": "سنحتفل بزفافنا في كوسوفو.",
      "hero.cue": "اسحب للأسفل",
      "inv.pre": "بمشاركة عائلتيهما الكريمتين",
      "inv.n1": "جوليانو",
      "inv.amp": "و",
      "inv.n2": "أمل",
      "inv.post": "يتشرفان بدعوتكم لحضور حفل زفافهما",
      "inv.day": "يوم السبت",
      "inv.time": "الساعة السادسة مساءً",
      "inv.place": "فندق فريسكيا",
      "inv.city": "سكندراي، كوسوفو",
      "count.title": "حتى يحين اللقاء",
      "count.d": "يوم",
      "count.h": "ساعة",
      "count.m": "دقيقة",
      "count.s": "ثانية",
      "count.done": "اليوم نحتفل",
      "venue.label": "مكان الحفل",
      "venue.p1": "سيحتضن فندق فريسكيا احتفالنا.",
      "venue.p2": "ننصحكم بالحضور قبل الموعد بقليل، لتأخذوا أماكنكم وتستمتعوا بالأجواء قبل بدء الحفل.",
      "venue.gift": "ويسعدنا أن نستضيفكم: إقامتكم في الفندق هديتنا لكم.",
      "venue.alt": "فندق فريسكيا عند الغروب، مع النافورة والورود البيضاء",
      "venue.cta": "عرض الاتجاهات",
      "dress.title": "قواعد اللباس",
      "dress.line": "أجمل إطلالة، أحلى رقصة، وأجمل سبب للاحتفال.",
      "dress.alt": "ضيوف ببدلات سوداء وفساتين سهرة من الساتان",
      "rsvp.label": "تأكيد الحضور",
      "rsvp.title": "هل ستشاركوننا الفرحة؟",
      "rsvp.name": "الاسم الكامل",
      "rsvp.attend": "جوابكم",
      "rsvp.yes": "نعم، بكل سرور",
      "rsvp.no": "أعتذر عن الحضور",
      "rsvp.guests": "عدد الحضور، بمن فيهم أنت",
      "rsvp.less": "ضيف أقل",
      "rsvp.more": "ضيف إضافي",
      "rsvp.note": "كلمة للعروسين (اختياري)",
      "rsvp.send": "إرسال الرد",
      "rsvp.sending": "جارٍ الإرسال",
      "rsvp.err.name": "يرجى كتابة الاسم.",
      "rsvp.err.attend": "يرجى اختيار الرد.",
      "rsvp.err.net": "تعذّر إرسال ردّك. تحقق من الاتصال وحاول مرة أخرى.",
      "rsvp.thanks.yes.title": "بانتظاركم",
      "rsvp.thanks.no.title": "سنفتقدكم",
      "rsvp.thanks.yes": "شكراً {name}، لقد وصلنا ردّك.",
      "rsvp.thanks.no": "شكراً لإعلامنا يا {name}.",
      "rsvp.change": "تعديل الرد",
      "wish.label": "سجل التهاني",
      "wish.title": "اتركوا لنا كلمة",
      "wish.intro": "بضع كلمات أو رسمة لجوليانو وأمل.",
      "wish.name": "الاسم",
      "wish.msg": "رسالتك",
      "wish.mode": "طريقة ترك التهنئة",
      "wish.mode.write": "اكتب",
      "wish.mode.draw": "ارسم",
      "wish.draw.label": "رسمتك",
      "wish.draw.hint": "ارسم أو اكتب بإصبعك",
      "wish.draw.undo": "تراجع",
      "wish.draw.clear": "مسح",
      "wish.draw.alt": "تهنئة مرسومة من {name}",
      "wish.err.draw": "يرجى رسم شيء أولاً.",
      "wish.send": "إرسال التهنئة",
      "wish.sending": "جارٍ الإرسال",
      "wish.err.name": "يرجى كتابة الاسم.",
      "wish.err.msg": "يرجى كتابة بضع كلمات.",
      "wish.err.net": "تعذّر إرسال التهنئة. حاول مرة أخرى.",
      "wish.thanks": "شكراً لك. أُضيفت تهنئتك.",
      "wish.empty": "كونوا أول من يهنئ العروسين.",
      "wish.more": "عرض المزيد من التهاني",
      "foot.love": "مع كل الحب",
    },

    sq: {
      "meta.title": "Gjuliano & Amal · 14.08.2027",
      "ui.lang": "Gjuha",
      "ui.sound": "Ndiz ose fik muzikën",
      "gate.hint": "Prekni vulën për ta hapur",
      "gate.aria": "Hapni ftesën",
      "film.skip": "Kalo",
      "hero.l1": "Jeni të ftuar!",
      "hero.l2": "Po martohemi në Kosovë.",
      "hero.cue": "Rrëshqitni poshtë",
      "inv.pre": "Së bashku me familjet e tyre",
      "inv.n1": "Gjuliano",
      "inv.amp": "&",
      "inv.n2": "Amal",
      "inv.post": "kanë nderin t’ju ftojnë në ceremoninë e dasmës së tyre",
      "inv.day": "E shtunë",
      "inv.time": "në orën 18:00",
      "inv.place": "Hotel Freskia",
      "inv.city": "Skenderaj, Kosovë",
      "count.title": "Deri në ditën e festës",
      "count.d": "Ditë",
      "count.h": "Orë",
      "count.m": "Minuta",
      "count.s": "Sekonda",
      "count.done": "Sot festojmë",
      "venue.label": "Vendi i festës",
      "venue.p1": "Hotel Freskia do të jetë vendi i festës sonë.",
      "venue.p2": "Ju rekomandojmë të mbërrini pak më herët, për t’u rehatuar dhe për të shijuar ambientin para se të fillojë festa.",
      "venue.gift": "Është kënaqësia jonë t’ju mirëpresim: qëndrimi juaj në hotel është dhurata jonë për ju.",
      "venue.alt": "Hotel Freskia në muzg, me shatërvanin dhe trëndafilat e bardhë",
      "venue.cta": "Shiko në hartë",
      "dress.title": "Kodi i veshjes",
      "dress.line": "Veshja më e bukur, vallet më të mira dhe arsyeja më e mirë për të festuar.",
      "dress.alt": "Të ftuar me smokingë të zinj dhe fustane mbrëmjeje prej sateni",
      "rsvp.label": "Konfirmimi",
      "rsvp.title": "A do të vini?",
      "rsvp.name": "Emri dhe mbiemri",
      "rsvp.attend": "Përgjigjja juaj",
      "rsvp.yes": "Po, me kënaqësi",
      "rsvp.no": "Me keqardhje, jo",
      "rsvp.guests": "Numri i të ftuarve, përfshirë ju",
      "rsvp.less": "Një i ftuar më pak",
      "rsvp.more": "Një i ftuar më shumë",
      "rsvp.note": "Një mesazh për çiftin (opsionale)",
      "rsvp.send": "Dërgo përgjigjen",
      "rsvp.sending": "Duke dërguar",
      "rsvp.err.name": "Ju lutemi shkruani emrin tuaj.",
      "rsvp.err.attend": "Ju lutemi zgjidhni një përgjigje.",
      "rsvp.err.net": "Përgjigjja nuk u dërgua. Kontrolloni lidhjen dhe provoni përsëri.",
      "rsvp.thanks.yes.title": "Ju presim",
      "rsvp.thanks.no.title": "Do të na mungoni",
      "rsvp.thanks.yes": "Faleminderit, {name}. Përgjigjja juaj na ka ardhur.",
      "rsvp.thanks.no": "Faleminderit që na njoftuat, {name}.",
      "rsvp.change": "Ndrysho përgjigjen",
      "wish.label": "Libri i urimeve",
      "wish.title": "Na lini një urim",
      "wish.intro": "Disa fjalë ose një vizatim për Gjulianon dhe Amalin.",
      "wish.name": "Emri juaj",
      "wish.msg": "Urimi juaj",
      "wish.mode": "Si ta lini urimin",
      "wish.mode.write": "Shkruaj",
      "wish.mode.draw": "Vizato",
      "wish.draw.label": "Vizatimi juaj",
      "wish.draw.hint": "Vizatoni ose shkruani me gisht",
      "wish.draw.undo": "Zhbëj",
      "wish.draw.clear": "Fshij",
      "wish.draw.alt": "Urim i vizatuar nga {name}",
      "wish.err.draw": "Ju lutemi vizatoni diçka më parë.",
      "wish.send": "Dërgo urimin",
      "wish.sending": "Duke dërguar",
      "wish.err.name": "Ju lutemi shkruani emrin tuaj.",
      "wish.err.msg": "Ju lutemi shkruani disa fjalë.",
      "wish.err.net": "Urimi nuk u dërgua. Provoni përsëri.",
      "wish.thanks": "Faleminderit. Urimi juaj u shtua.",
      "wish.empty": "Bëhuni të parët që i uroni çiftin.",
      "wish.more": "Shfaq më shumë urime",
      "foot.love": "Me dashuri",
    },
  };

  const LANGS = ["en", "ar", "sq"];
  const KEY = "ga.lang";
  let current = "en";

  function detect() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    try {
      const saved = localStorage.getItem(KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* private mode */ }
    for (const l of navigator.languages || [navigator.language || "en"]) {
      const code = String(l).slice(0, 2).toLowerCase();
      if (LANGS.includes(code)) return code;
    }
    return "en";
  }

  function t(key, vars) {
    let s = (STRINGS[current] && STRINGS[current][key]) ?? STRINGS.en[key] ?? key;
    if (vars) for (const k in vars) s = s.replace("{" + k + "}", vars[k]);
    return s;
  }

  function apply() {
    const html = document.documentElement;
    html.lang = current;
    html.dir = current === "ar" ? "rtl" : "ltr";
    document.title = t("meta.title");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":");
        if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
      });
    });
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === current));
    });
  }

  function set(lang, silent) {
    if (!LANGS.includes(lang)) return;
    current = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
    apply();
    if (!silent) document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  window.I18N = {
    t,
    set,
    get lang() { return current; },
    init() {
      current = detect();
      apply();
      document.querySelectorAll("[data-lang]").forEach((b) => {
        b.addEventListener("click", (e) => { e.stopPropagation(); set(b.dataset.lang); });
      });
    },
  };
})();
