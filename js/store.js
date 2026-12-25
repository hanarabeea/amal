// Where replies and wishes go.
// With an endpoint in config.js they are sent to the couple's Google Sheet.
// Without one they are kept on this device only, so the page can be previewed.
(function () {
  const cfg = window.INVITE_CONFIG || {};
  const endpoint = (cfg.endpoint || "").trim();
  const LS = { rsvps: "ga.demo.rsvps", wishes: "ga.demo.wishes" };

  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function post(payload) {
    // text/plain keeps this a "simple" request, which Apps Script needs (no CORS preflight).
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || "Request failed");
    return json;
  }

  if (!endpoint) {
    console.info("[invitation] No endpoint set in js/config.js: replies and wishes are stored on this device only.");
  }

  window.Store = {
    live: Boolean(endpoint),

    async rsvp(data) {
      const entry = { ...data, lang: window.I18N ? I18N.lang : "", ts: new Date().toISOString() };
      if (endpoint) return post({ type: "rsvp", ...entry });
      const all = read(LS.rsvps); all.push(entry); write(LS.rsvps, all);
      await wait(600);
    },

    async wish(data) {
      const entry = { ...data, lang: window.I18N ? I18N.lang : "", ts: new Date().toISOString() };
      if (endpoint) return post({ type: "wish", ...entry });
      const all = read(LS.wishes); all.push(entry); write(LS.wishes, all);
      await wait(600);
    },

    // Newest first.
    async wishes() {
      if (endpoint) {
        const res = await fetch(endpoint + (endpoint.includes("?") ? "&" : "?") + "action=wishes", { redirect: "follow" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json = await res.json();
        return Array.isArray(json.wishes) ? json.wishes : [];
      }
      return read(LS.wishes).slice().reverse();
    },
  };
})();
