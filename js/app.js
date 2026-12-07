{
  "use strict";

  /* ---------- Grundlagen ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const SYN = window.KIDEO_SYNONYMS || {};
  const EN = window.KIDEO_EN || {};
  const STOP = new Set(window.KIDEO_STOP || []);
  const AGES = { "4-6": [4, 6], "7-9": [7, 9], "10-12": [10, 12] };
  const LANG = { en: "Englisch", fr: "Französisch", es: "Spanisch", it: "Italienisch", nl: "Niederländisch", pt: "Portugiesisch", pl: "Polnisch", tr: "Türkisch" };
  const CHIP = ["#3d6fb6", "#f4c15d", "#ef6f5a", "#4f9e84", "#8b7cc8", "#4fb3c4", "#f29e6b", "#a7c46a"];
  const PAGE = 24, SHELF_ROW = 16, SHELF_PAGE = 48;

  const store = {
    get(k, d) { try { const v = localStorage.getItem("kideo." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("kideo." + k, JSON.stringify(v)); } catch { /* privat-Modus */ } },
    del(k) { try { localStorage.removeItem("kideo." + k); } catch { /* egal */ } }
  };
  // Reste einer früheren Videolino-Version, die Schlüssel im Browser gespeichert hat
  for (const k of ["ytKey", "aiKey", "aiCache", "strict", "speechOnly"]) store.del(k);

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  const isHttp = /^https?:$/.test(location.protocol);
  const langName = l => LANG[l] || "einer anderen Sprache";
  const secs = d => String(d || "0").split(":").map(Number).reduce((a, n) => a * 60 + (n || 0), 0);
  const fmt = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
  const thumb = v => `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg`;
  const isForeign = v => v.lang && v.lang !== "de";

  /* ---------- Videos: Startsammlung und Bibliothek ---------- */
  // Jedes Video bekommt seine Suchwörter mit Gewicht: Titel zählt am meisten, der Kanalname am wenigsten.
  function prepare(v) {
    const w = new Map();
    const add = (s, wt) => { for (const x of norm(s).split(" ")) if (x.length > 1 && !STOP.has(x) && !(w.get(x) >= wt)) w.set(x, wt); };
    add(v.ch, 1); add(v.text, 2); add(v.tags, 3.5); add(v.title, 4);
    v.words = [...w.keys()];
    v.weights = [...w.values()];
    return v;
  }
  // ki: 0 = noch nicht geprüft, 1 = von der KI geprüft, 2 = von Hand ausgesucht, 3 = KI hat auch den gesprochenen Text geprüft
  const CAT = (window.KIDEO_CATALOG || []).map(v => prepare({ ...v, sec: secs(v.dur), ki: 2, src: "cat", rank: 0 }));
  let LIB = [];
  let ALL = CAT;
  let byId = new Map(CAT.map(v => [v.id, v]));
  let libInfo = null;

  const state = {
    age: AGES[store.get("age", "7-9")] ? store.get("age", "7-9") : "7-9",
    foreign: store.get("foreign", false),
    maxlen: Number(store.get("maxlen", 30)) || 30,
    kiOnly: store.get("kiOnly", true),
    tonOnly: store.get("tonOnly", false),
    query: "",
    pool: [],
    list: [],
    shown: [],
    limit: PAGE,
    lib: isHttp ? "laedt" : "aus",
    adultOk: false,
    view: "suche",
    shelf: "",
    shelfLimit: SHELF_PAGE,
    libSort: store.get("libSort", "thema") === "kanal" ? "kanal" : "thema"
  };

  function loadLibrary() {
    if (!isHttp) return Promise.resolve();
    return fetch("data/bibliothek.json", { cache: "no-cache" })
      .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(j => {
        const f = Object.fromEntries((j.felder || []).map((n, i) => [n, i]));
        if (j.version !== 1 || !Array.isArray(j.videos) || f.id == null) throw new Error("unbekanntes Format");
        const kanaele = Array.isArray(j.kanaele) ? j.kanaele : [];
        // Der Kanal steht als Nummer in der Kanal-Liste (spart Platz)
        const kanal = n => (typeof n === "number" ? String((kanaele[n] || [])[0] || "") : String(n || ""));
        const list = [];
        j.videos.forEach((r, i) => {
          const id = String(r[f.id] || "");
          if (!/^[\w-]{11}$/.test(id) || byId.has(id)) return;
          const sec = Number(r[f.sekunden]) || 0;
          const a = [Number(r[f.abAlter]) || 6, Number(r[f.bisAlter]) || 12].sort((x, y) => x - y);
          list.push(prepare({
            id, title: String(r[f.titel] || ""), text: String(r[f.text] || ""), age: a,
            lang: String(r[f.sprache] || "de"), ch: kanal(r[f.kanal]), sec, dur: fmt(sec),
            tags: String(r[f.suchwoerter] || ""), ki: Number(r[f.geprueft]) || 0, src: "lib", rank: i + 1
          }));
        });
        LIB = list;
        ALL = CAT.concat(LIB);
        byId = new Map(ALL.map(v => [v.id, v]));
        libInfo = { stand: j.stand, zahlen: j.zahlen || {}, kanaele };
        state.lib = "da";
      })
      .catch(() => { state.lib = "fehlt"; });
  }

  /* ---------- Elemente ---------- */
  const el = {
    form: $("#search-form"), q: $("#q"), topics: $("#topics"), grid: $("#grid"), empty: $("#empty"), more: $("#more"),
    resTitle: $("#res-title"), resNote: $("#res-note"), loading: $("#loading"), loadingText: $("#loading-text"), notice: $("#notice"),
    foreign: $("#foreign"),
    plLayer: $("#player-layer"), plWin: $("#player-win"), plTitle: $("#pl-title"), plText: $("#pl-text"), plMeta: $("#pl-meta"),
    plLang: $("#pl-lang"), plQr: $("#pl-qr"), plSize: $("#pl-size"), plHome: $("#pl-home"), screen: $(".screen"),
    endcard: $("#endcard"), endList: $("#end-list"), endAgain: $("#end-again"),
    qrLayer: $("#qr-layer"), qrBig: $("#qr-big"), qrTitle: $("#qr-title"),
    adLayer: $("#adult-layer"), gate: $("#gate"), gateQ: $("#gate-q"), gateA: $("#gate-answer"), gateErr: $("#gate-err"),
    settings: $("#settings"), kiOnly: $("#ki-only"), tonOnly: $("#ton-only"), maxlen: $("#maxlen"), saved: $("#saved"),
    libBox: $("#lib-box"), ausBox: $("#aus-box"), ausList: $("#aus-list"), ausNote: $("#aus-note"),
    heroTitle: $("#hero-title"), libLead: $("#lib-lead"), shelfNav: $("#shelf-nav"), shelves: $("#shelves"), main: $("#main")
  };
  const HERO_TITLE = el.heroTitle.textContent;

  /* ---------- QR-Codes ---------- */
  const qrCache = new Map();
  function qrSvg(text) {
    if (qrCache.has(text)) return qrCache.get(text);
    let svg = "";
    try {
      const q = window.qrcode(0, "M");
      q.addData(text);
      q.make();
      svg = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
    } catch { svg = ""; }
    qrCache.set(text, svg);
    return svg;
  }
  function watchUrl(v) {
    if (isHttp) {
      const u = new URL(location.pathname, location.origin);
      u.searchParams.set("v", v.id);
      // Die Startsammlung kennt jedes Videolino; bei Bibliotheks-Videos reisen Titel und Sprache im Code mit
      if (v.src !== "cat") {
        u.searchParams.set("t", String(v.title || "").slice(0, 70));
        if (isForeign(v)) u.searchParams.set("l", v.lang);
      }
      return u.href;
    }
    return `https://www.youtube-nocookie.com/embed/${v.id}?rel=0&hl=de&cc_lang_pref=de&cc_load_policy=1`;
  }

  /* ---------- Suche ---------- */
  // Jedes Suchwort wird zu einer Gruppe: das Wort selbst, Wörter mit gleicher Bedeutung und die englische Übersetzung.
  function queryGroups(q) {
    const out = [];
    for (const t of norm(q).split(" ")) {
      if (t.length < 2 || STOP.has(t)) continue;
      const g = new Set([t]);
      if (SYN[t]) for (const s of norm(SYN[t]).split(" ")) g.add(s);
      for (const x of [...g]) if (EN[x]) for (const e of norm(EN[x]).split(" ")) if (!STOP.has(e)) g.add(e);
      out.push([...g].filter(x => x.length > 1));
    }
    return out;
  }
  function groupScore(v, g) {
    let best = 0;
    const W = v.words, X = v.weights;
    for (let i = 0; i < W.length; i++) {
      const h = W[i];
      for (const t of g) {
        let s;
        if (h === t) s = 1;
        else if (t.length >= 3 && h.startsWith(t)) s = 0.75;
        else if (h.length >= 4 && t.startsWith(h)) s = 0.5;
        else if (t.length >= 5 && h.includes(t)) s = 0.4;
        else continue;
        if (s * X[i] > best) best = s * X[i];
      }
    }
    return best;
  }
  function search(q) {
    const groups = queryGroups(q);
    if (!groups.length) return [];
    const N = ALL.length;
    // Seltene Wörter zählen mehr als Wörter, die in vielen Videos vorkommen
    const cols = groups.map(g => {
      const s = new Float32Array(N);
      let df = 0;
      for (let i = 0; i < N; i++) { s[i] = groupScore(ALL[i], g); if (s[i]) df++; }
      return { s, idf: Math.log(1 + N / (1 + df)) };
    });
    const hits = [];
    let most = 0;
    for (let i = 0; i < N; i++) {
      let n = 0, score = 0;
      for (const c of cols) if (c.s[i]) { n++; score += c.s[i] * c.idf; }
      if (!n) continue;
      const v = ALL[i];
      score += (v.src === "cat" ? 2 : 0) + (v.ki ? 0.5 : 0) - v.rank / Math.max(1, LIB.length);
      hits.push({ v, n, score });
      if (n > most) most = n;
    }
    // Bei mehreren Suchwörtern zuerst Videos, die (fast) alle enthalten
    const need = groups.length < 2 ? 1 : Math.max(1, most - (groups.length >= 3 ? 1 : 0));
    return hits.filter(h => h.n >= need).sort((a, b) => b.n - a.n || b.score - a.score).map(h => h.v);
  }
  function seeded() {
    const d = new Date();
    let seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    return () => (seed = seed * 16807 % 2147483647) / 2147483647;
  }
  function shuffle(list, rnd) {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }
  // Startseite: jeden Tag eine andere Mischung aus der Startsammlung (ein Video pro Thema) und der Bibliothek
  function dailyPicks() {
    const rnd = seeded();
    const seen = new Set();
    const cat = shuffle(CAT.slice(), rnd).filter(v => { const k = v.tags.split(" ")[0]; if (seen.has(k)) return false; seen.add(k); return true; });
    let lib = LIB.filter(v => v.ki);
    if (lib.length < 60) lib = LIB.slice();
    lib = shuffle(lib, rnd).slice(0, 400);
    const out = [];
    for (let i = 0, j = 0; i < cat.length || j < lib.length; i++) {
      if (i < cat.length) out.push(cat[i]);
      for (let k = 0; k < 2 && j < lib.length; k++) out.push(lib[j++]);
    }
    return out;
  }

  /* ---------- Filter nach Alter, Sprache, Länge, Prüfung ---------- */
  function visible(list) {
    const [a0, a1] = AGES[state.age];
    const foreignOk = state.foreign && state.age !== "4-6";
    return list.filter(v => {
      if (v.age[0] > a1 || v.age[1] < a0) return false;
      if (isForeign(v) && !foreignOk) return false;
      if (v.sec > state.maxlen * 60) return false;
      if (state.kiOnly && !v.ki) return false;
      if (state.tonOnly && v.ki < 2) return false;
      return true;
    });
  }

  /* ---------- Darstellung ---------- */
  const checkPill = v => (v.ki === 3 ? '<span class="pill ok">Ton geprüft</span>' : v.ki ? '<span class="pill ok">Geprüft</span>' : "");
  function cardHTML(v, i) {
    const flag = isForeign(v) ? `<span class="flag">Auf ${esc(langName(v.lang))}, mit deutschen Untertiteln</span>` : "";
    return `<article class="card">
      <button class="thumb" type="button" data-play="${i}" aria-label="Video abspielen: ${esc(v.title)}">
        <img src="${esc(thumb(v))}" alt="" loading="lazy">
        <span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="#fff"/></svg></span>
        <span class="dur">${esc(v.dur)}</span>${flag}
      </button>
      <div class="body">
        <div>
          <h3><button type="button" data-play="${i}">${esc(v.title)}</button></h3>
          <p class="txt">${esc(v.text)}</p>
          <p class="meta"><span class="pill">${v.age[0]} bis ${v.age[1]} Jahre</span>${checkPill(v)}<span>${esc(v.ch)}</span></p>
        </div>
        <button class="qr" type="button" data-qr="${i}" aria-label="QR-Code für das iPad groß zeigen"><span class="code">${qrSvg(watchUrl(v))}</span>Aufs iPad holen</button>
      </div>
    </article>`;
  }
  function topicsHTML(active) {
    return (window.KIDEO_TOPICS || []).map(([label, term], i) =>
      `<button type="button" class="topic" style="--c:${CHIP[i % CHIP.length]}" data-topic="${esc(term)}" data-label="${esc(label)}" aria-pressed="${norm(active) === norm(term) || norm(active) === norm(label)}">${esc(label)}</button>`).join("");
  }
  function render(more) {
    if (state.view === "bib") renderShelves();
    else renderSearch(more);
  }
  function renderSearch(more) {
    const list = visible(state.pool);
    const from = more ? state.shown.length : 0;
    state.list = list;
    state.shown = list.slice(0, state.limit);
    if (more) el.grid.insertAdjacentHTML("beforeend", state.shown.slice(from).map((v, k) => cardHTML(v, from + k)).join(""));
    else el.grid.innerHTML = state.shown.map(cardHTML).join("");
    const rest = list.length - state.shown.length;
    el.more.hidden = rest <= 0;
    el.more.textContent = `Mehr Videos zeigen (noch ${rest})`;
    el.topics.innerHTML = topicsHTML(state.query);

    const q = state.query;
    el.resTitle.textContent = !q ? "Heute für dich ausgesucht" : list.length === 1 ? `1 Video zu „${q}“` : `${list.length} Videos zu „${q}“`;
    const notes = [];
    if (state.lib === "da") {
      if (state.tonOnly) notes.push(`Aus ${ALL.filter(v => v.ki >= 2).length} Videos, bei denen auch der Ton geprüft ist`);
      else if (state.kiOnly) notes.push(`Aus ${ALL.filter(v => v.ki).length} geprüften Videos von Kinderkanälen`);
      else notes.push(`Aus ${ALL.length} Videos von Kinderkanälen`);
    } else if (state.lib === "laedt") notes.push("Aus der Videolino-Startsammlung. Die große Bibliothek lädt noch");
    else notes.push("Aus der Videolino-Startsammlung");
    if (state.foreign && state.age === "4-6") notes.push("Videos in anderen Sprachen gibt es ab 7, weil man die Untertitel lesen muss");
    el.resNote.textContent = notes.join(". ") + ".";

    const waiting = state.lib === "laedt" && !!q;
    el.loading.hidden = !waiting;
    el.loadingText.textContent = "Ich hole noch mehr Videos …";
    el.empty.hidden = list.length > 0 || waiting;
    if (!list.length && !waiting) {
      const hidden = state.pool.length > 0;
      el.empty.innerHTML = `<p>${q ? `Zu „${esc(q)}“ habe ich noch kein passendes Video gefunden.` : "Hier ist gerade nichts."}${hidden ? " Für dein Alter ist leider keins dabei." : ""}</p>
        <p>Probier doch eins von diesen Themen:</p><div class="topics">${topicsHTML("")}</div>`;
    }
  }
  const FILE_NOTE = "<strong>Für Erwachsene:</strong> Videolino ist gerade als Datei geöffnet. YouTube spielt Videos nur ab, wenn Videolino über eine Internetadresse läuft: online auf dem Webhosting oder auf dem eigenen Rechner mit <code>npm run vorschau</code>. Wie das geht, steht in der Anleitung (README.md).";
  if (!isHttp) { el.notice.hidden = false; el.notice.innerHTML = `<p>${FILE_NOTE}</p>`; }

  function runSearch(raw) {
    const q = String(raw || "").trim().slice(0, 80);
    state.query = q;
    el.q.value = q;
    if (isHttp) {
      const u = new URL(location.href);
      u.search = q ? "?q=" + encodeURIComponent(q) : "";
      history.replaceState(null, "", u);
    }
    refresh();
  }
  function refresh() {
    state.pool = state.query ? search(state.query) : dailyPicks();
    state.limit = PAGE;
    render();
  }
  el.more.addEventListener("click", () => {
    const from = state.shown.length;
    state.limit += PAGE;
    render(true);
    const first = $$(".card", el.grid)[from];
    if (first) $("h3 button", first).focus();
  });

  /* ---------- Bibliothek: alle Videos in Regalen ---------- */
  // Jedes Video kommt in das Regal, zu dem die meisten Stichwörter passen (siehe KIDEO_SHELVES in catalog.js).
  const SHELVES = (window.KIDEO_SHELVES || []).map(([id, name, color, keys, kanal]) => ({ id, name, color, kanal: kanal || {}, keys: String(keys || "") }));
  const MORE_SHELF = { id: "mehr", name: "Noch mehr entdecken", color: "#9aa3b5" };
  const shelfKeys = (() => {
    const exact = new Map(), start = new Map(), inside = [];
    SHELVES.forEach((sh, si) => {
      for (let k of sh.keys.split(/\s+/)) {
        if (!k) continue;
        let min = 2;                                   // zählt auch in der Beschreibung
        if (k.endsWith("!")) { k = k.slice(0, -1); min = 3.5; }  // nur im Titel und in den Suchwörtern
        if (k.startsWith("*")) inside.push([k.slice(1), si, k, min]);
        else if (k.endsWith("*")) {
          const st = k.slice(0, -1), b = st.slice(0, 3);
          if (!start.has(b)) start.set(b, []);
          start.get(b).push([st, si, k, min]);
        } else {
          if (!exact.has(k)) exact.set(k, []);
          exact.get(k).push([k, si, k, min]);
        }
      }
    });
    return { exact, start, inside };
  })();
  function shelfOf(v) {
    if (v.shelf) return v.shelf;
    const score = SHELVES.map(sh => Number(sh.kanal[v.ch]) || 0);
    const seen = new Map();
    for (let i = 0; i < v.words.length; i++) {
      const h = v.words[i], wt = v.weights[i];
      if (wt < 2) continue;                            // Wörter, die nur im Kanalnamen stehen, zählen nicht
      const hits = (shelfKeys.exact.get(h) || []).slice();
      for (const k of shelfKeys.start.get(h.slice(0, 3)) || []) if (h.startsWith(k[0])) hits.push(k);
      for (const k of shelfKeys.inside) if (h.length > k[0].length && h.includes(k[0])) hits.push(k);
      for (const [, si, key, min] of hits) {
        if (wt < min) continue;
        const id = si + key, old = seen.get(id) || 0;
        if (wt > old) { score[si] += wt - old; seen.set(id, wt); }
      }
    }
    let best = -1, top = 0;
    score.forEach((x, i) => { if (x > top) { top = x; best = i; } });
    return (v.shelf = top >= 2 ? SHELVES[best].id : MORE_SHELF.id);
  }
  const channelName = v => String(v.ch || "").replace(/\s*\([^)]*\)\s*$/, "") || "Videolino-Auswahl";
  const slug = s => norm(s).replace(/[\s-]+/g, "-") || "ohne";
  function shelfGroups(mode) {
    const list = visible(ALL).sort((a, b) => a.rank - b.rank);   // von Hand ausgesuchte zuerst, dann die meistgesehenen
    const groups = new Map();
    if (mode === "kanal") {
      for (const v of list) {
        const name = channelName(v), id = "kanal-" + slug(name);
        if (!groups.has(id)) groups.set(id, { id, name, videos: [] });
        groups.get(id).videos.push(v);
      }
      const out = [...groups.values()].sort((a, b) => b.videos.length - a.videos.length || a.name.localeCompare(b.name, "de"));
      out.forEach((g, i) => { g.color = CHIP[i % CHIP.length]; });
      return out;
    }
    for (const sh of SHELVES.concat(MORE_SHELF)) groups.set(sh.id, { id: sh.id, name: sh.name, color: sh.color, videos: [] });
    for (const v of list) groups.get(shelfOf(v)).videos.push(v);
    // Fast leere Regale wandern zu „Noch mehr entdecken“
    const more = groups.get(MORE_SHELF.id);
    for (const g of groups.values()) if (g !== more && g.videos.length < 3) { more.videos.push(...g.videos); g.videos = []; }
    more.videos.sort((a, b) => a.rank - b.rank);
    return [...groups.values()].filter(g => g.videos.length);
  }
  function miniHTML(v) {
    const lang = isForeign(v) ? `<span class="mini-lang">${esc(langName(v.lang))}</span>` : "";
    return `<button type="button" class="mini" data-vid="${esc(v.id)}">
      <span class="mini-thumb"><img src="${esc(thumb(v))}" alt="" loading="lazy"><span class="dur">${esc(v.dur)}</span>${lang}</span>
      <span class="mini-title">${esc(v.title)}</span>
      <span class="mini-meta">${esc(channelName(v))}</span>
    </button>`;
  }
  const countText = n => (n === 1 ? "1 Video" : `${n} Videos`);
  function renderShelves() {
    const mode = state.shelf ? (state.shelf.startsWith("kanal-") ? "kanal" : "thema") : state.libSort;
    for (const b of $$(".sort button")) b.setAttribute("aria-checked", String(b.dataset.sort === mode));
    if (state.lib === "laedt") {
      el.libLead.textContent = "Ich hole die Videos …";
      el.shelfNav.innerHTML = "";
      el.shelves.innerHTML = `<div class="loading"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span>Die Bibliothek lädt …</span></div>`;
      return;
    }
    const groups = shelfGroups(mode);
    const total = groups.reduce((n, g) => n + g.videos.length, 0);
    const where = mode === "kanal" ? `von ${groups.length} Kanälen` : `in ${groups.length} Regalen`;
    el.libLead.textContent = total ? `${countText(total)} ${where}. Wisch durch ein Regal oder tippe auf „Alle ansehen“.` : "";
    el.shelfNav.innerHTML = groups.map(g =>
      `<a class="topic" href="#bibliothek/${esc(g.id)}" style="--c:${esc(g.color)}"${g.id === state.shelf ? ' aria-current="page"' : ""}>${esc(g.name)}<span class="n">${g.videos.length}</span></a>`).join("");
    if (!total) {
      el.shelves.innerHTML = `<div class="empty"><p>Für dein Alter ist hier gerade nichts.${state.foreign ? "" : " Vielleicht mit Videos in anderen Sprachen?"}</p></div>`;
      return;
    }
    if (state.shelf) {
      const g = groups.find(x => x.id === state.shelf);
      if (!g) {
        el.shelves.innerHTML = `<div class="shelf-top"><a class="ghost back" href="#bibliothek">← Alle Regale</a></div>
          <div class="empty"><p>In diesem Regal ist für dein Alter gerade nichts.</p></div>`;
        return;
      }
      const shown = g.videos.slice(0, state.shelfLimit), rest = g.videos.length - shown.length;
      el.shelves.innerHTML = `<div class="shelf-top" style="--c:${esc(g.color)}">
          <a class="ghost back" href="#bibliothek">← Alle Regale</a>
          <h2 id="shelf-title" tabindex="-1"><span class="shelf-tag">${esc(g.name)}</span></h2>
          <span class="shelf-count">${countText(g.videos.length)}</span>
        </div>
        <div class="mini-grid">${shown.map(miniHTML).join("")}</div>
        ${rest > 0 ? `<div class="more-row"><button type="button" class="ghost more" id="shelf-more">Mehr Videos zeigen (noch ${rest})</button></div>` : ""}`;
      return;
    }
    el.shelves.innerHTML = groups.map(g => {
      const row = g.videos.slice(0, SHELF_ROW).map(miniHTML).join("");
      const all = g.videos.length > SHELF_ROW ? `<a class="mini mini-all" href="#bibliothek/${esc(g.id)}">Alle ${g.videos.length} ansehen</a>` : "";
      return `<section class="shelf" id="regal-${esc(g.id)}" style="--c:${esc(g.color)}" aria-labelledby="regal-${esc(g.id)}-h">
        <div class="shelf-head">
          <h2 id="regal-${esc(g.id)}-h"><a class="shelf-tag" href="#bibliothek/${esc(g.id)}">${esc(g.name)}</a></h2>
          <a class="shelf-all" href="#bibliothek/${esc(g.id)}">${g.videos.length === 1 ? "Ansehen" : `Alle ${g.videos.length} ansehen`}<span class="sr"> im Regal ${esc(g.name)}</span> →</a>
        </div>
        <div class="shelf-row">${row}${all}</div>
        <div class="shelf-board" aria-hidden="true"></div>
      </section>`;
    }).join("");
  }
  // Ansicht aus der Adresse: #bibliothek, #bibliothek/<Regal> oder die Suche
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    const m = /^bibliothek(?:\/([\w-]+))?$/.exec(h);
    const before = state.shelf;
    state.view = m ? "bib" : "suche";
    state.shelf = m && m[1] ? m[1] : "";
    state.shelfLimit = SHELF_PAGE;
    document.body.classList.toggle("lib", state.view === "bib");
    if (state.view === "bib") { $("#tab-suche").removeAttribute("aria-current"); $("#tab-bib").setAttribute("aria-current", "page"); }
    else { $("#tab-bib").removeAttribute("aria-current"); $("#tab-suche").setAttribute("aria-current", "page"); }
    el.heroTitle.textContent = state.view === "bib" ? "Die Videolino-Bibliothek" : HERO_TITLE;
    document.title = state.view === "bib" ? "Bibliothek – Videolino" : "Videolino";
    render();
    if (state.view !== "bib") return;
    if (state.shelf) {
      window.scrollTo({ top: Math.max(0, el.main.offsetTop - 8) });
      const t = $("#shelf-title");
      if (t) t.focus({ preventScroll: true });
    } else if (before) {
      const sec = document.getElementById("regal-" + before);
      if (sec) { sec.scrollIntoView({ block: "start" }); const a = $(".shelf-tag", sec); if (a) a.focus({ preventScroll: true }); }
    }
  }
  window.addEventListener("hashchange", route);
  el.shelves.addEventListener("click", e => {
    const b = e.target.closest("[data-vid]");
    if (b) { const v = byId.get(b.dataset.vid); if (v) openPlayer(v); return; }
    if (e.target.closest("#shelf-more")) {
      const from = state.shelfLimit;
      state.shelfLimit += SHELF_PAGE;
      renderShelves();
      const first = $$(".mini", el.shelves)[from];
      if (first) first.focus();
    }
  });
  $(".sort").addEventListener("click", e => {
    const b = e.target.closest("[data-sort]");
    if (!b) return;
    state.libSort = b.dataset.sort;
    store.set("libSort", state.libSort);
    if (state.shelf) location.hash = "#bibliothek";
    else renderShelves();
  });

  /* ---------- Fenster öffnen und schließen ---------- */
  let lastFocus = null;
  function openLayer(layer) {
    lastFocus = document.activeElement;
    layer.hidden = false;
    document.body.style.overflow = "hidden";
    const f = $(".close", layer) || $("button", layer);
    if (f) setTimeout(() => f.focus(), 30);
  }
  function closeLayer(layer) {
    if (layer.hidden) return;
    if (layer === el.plLayer) {
      if (document.body.classList.contains("watch")) { location.href = isHttp ? location.pathname : "./"; return; }
      stopPlayer();
    }
    layer.hidden = true;
    if (![el.plLayer, el.qrLayer, el.adLayer].some(l => !l.hidden)) document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  const topLayer = () => [el.adLayer, el.qrLayer, el.plLayer].find(l => !l.hidden);
  document.addEventListener("keydown", e => {
    const layer = topLayer();
    if (!layer) return;
    if (e.key === "Escape") { e.preventDefault(); closeLayer(layer); return; }
    if (e.key === "Tab") {
      const f = $$("button:not([hidden]),a[href]:not([hidden]),input:not([type=hidden]),select,summary,iframe,[tabindex]:not([tabindex='-1'])", layer)
        .filter(x => x.offsetParent !== null || x.tagName === "IFRAME");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  for (const layer of [el.plLayer, el.qrLayer, el.adLayer]) {
    layer.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeLayer(layer); });
  }

  /* ---------- Video-Player ---------- */
  let ytApi = null, player = null, current = null, captionsDone = false;
  function loadYT() {
    if (ytApi) return ytApi;
    ytApi = new Promise((res, rej) => {
      if (window.YT && window.YT.Player) { res(); return; }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (typeof prev === "function") prev(); res(); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = () => { ytApi = null; rej(new Error("yt")); };
      document.head.appendChild(s);
      setTimeout(() => { if (!(window.YT && window.YT.Player)) { ytApi = null; rej(new Error("timeout")); } }, 8000);
    });
    return ytApi;
  }
  function playerVars(v) {
    const pv = { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, hl: "de", cc_lang_pref: "de", cc_load_policy: 1 };
    if (isHttp) pv.origin = location.origin;
    return pv;
  }
  function germanCaptions() {
    if (!player || captionsDone || !current || typeof player.getOption !== "function") return;
    try {
      const list = player.getOption("captions", "tracklist") || [];
      if (!list.length) return;
      // Deutsche Untertitel bei jedem Video: lieber von Hand geschriebene als automatisch erkannte,
      // sonst die Untertitel in der Sprache des Videos, von YouTube übersetzt
      const de = t => String(t.languageCode || "").toLowerCase().startsWith("de");
      const track = list.find(t => de(t) && t.kind !== "asr") || list.find(de);
      if (track) player.setOption("captions", "track", { languageCode: track.languageCode });
      else {
        const src = list.find(t => String(t.languageCode || "").startsWith(current.lang) && t.kind !== "asr") || list.find(t => t.kind !== "asr") || list[0];
        player.setOption("captions", "track", { languageCode: src.languageCode, translationLanguage: { languageCode: "de", languageName: "Deutsch" } });
      }
      captionsDone = true;
    } catch { /* YouTube lässt das bei manchen Videos nicht zu */ }
  }
  function stopPlayer() {
    try { if (player && player.destroy) player.destroy(); } catch { /* schon weg */ }
    player = null;
    current = null;
    for (const n of Array.from(el.screen.children)) if (n !== el.endcard) n.remove();
    const d = document.createElement("div");
    d.id = "pl-host";
    el.screen.prepend(d);
  }
  // Drei Videos zum gleichen Thema für den Schluss
  function related(v) {
    const mine = new Set(v.words ? v.words.filter((w, i) => v.weights[i] >= 3.5) : norm(v.title).split(" "));
    const fit = visible(ALL).filter(c => c.id !== v.id);
    const near = [];
    for (const c of fit) {
      let n = 0;
      for (let i = 0; i < c.words.length; i++) if (c.weights[i] >= 3.5 && mine.has(c.words[i])) n++;
      if (n) near.push({ c, n });
    }
    const out = near.sort((a, b) => b.n - a.n || a.c.rank - b.c.rank).slice(0, 3).map(x => x.c);
    for (const c of fit) { if (out.length >= 3) break; if (!out.includes(c)) out.push(c); }
    return out;
  }
  function showEnd(v) {
    el.endList.innerHTML = related(v).map(r =>
      `<button type="button" class="end-item" data-end="${esc(r.id)}"><img src="${esc(thumb(r))}" alt=""><span>${esc(r.title)}</span></button>`).join("");
    el.endcard.hidden = false;
  }
  function openPlayer(v) {
    stopPlayer();
    current = v;
    captionsDone = false;
    el.endcard.hidden = true;
    el.plTitle.textContent = v.title;
    el.plText.textContent = v.text || "";
    el.plMeta.innerHTML = [v.age ? `<span class="pill">${v.age[0]} bis ${v.age[1]} Jahre</span>` : "", checkPill(v), v.ch ? `<span>${esc(v.ch)}</span>` : "", v.dur ? `<span>${esc(v.dur)} Minuten</span>` : ""].join("");
    if (isForeign(v)) {
      el.plLang.hidden = false;
      el.plLang.textContent = `Dieses Video ist auf ${langName(v.lang)}. Videolino schaltet deutsche Untertitel ein, wenn YouTube sie anbietet (auch automatisch übersetzt). Falls nicht: Zahnrad im Video, dann Untertitel, dann „Automatisch übersetzen“ und „Deutsch“. Manche Videos haben dort unter „Audiotrack“ sogar eine deutsche KI-Stimme.`;
    } else el.plLang.hidden = true;
    el.plQr.innerHTML = `<div class="code">${qrSvg(watchUrl(v))}</div><figcaption>Aufs iPad holen</figcaption>`;
    if (el.plLayer.hidden) openLayer(el.plLayer);
    loadYT().then(() => {
      if (current !== v) return;
      player = new window.YT.Player("pl-host", {
        host: "https://www.youtube-nocookie.com",
        videoId: v.id, width: "100%", height: "100%",
        playerVars: playerVars(v),
        events: {
          onReady: e => { try { e.target.loadModule("captions"); } catch { /* egal */ } },
          onApiChange: () => germanCaptions(),
          onStateChange: e => {
            if (e.data === 1) setTimeout(germanCaptions, 600);
            if (e.data === 0) showEnd(v);
          }
        }
      });
    }).catch(() => {
      if (current !== v) return;
      const p = new URLSearchParams(playerVars(v));
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?${p}`;
      f.title = v.title;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      const host = document.getElementById("pl-host");
      if (host) host.replaceWith(f);
    });
  }
  el.plSize.addEventListener("click", () => {
    const big = el.plWin.classList.toggle("big");
    el.plSize.textContent = big ? "Kleiner" : "Größer";
    el.plSize.setAttribute("aria-pressed", String(big));
  });
  el.endAgain.addEventListener("click", () => {
    el.endcard.hidden = true;
    try { player.seekTo(0, true); player.playVideo(); } catch { if (current) openPlayer(current); }
  });
  el.endList.addEventListener("click", e => {
    const b = e.target.closest("[data-end]");
    const v = b && byId.get(b.dataset.end);
    if (v) openPlayer(v);
  });

  function openQr(v) {
    el.qrBig.innerHTML = qrSvg(watchUrl(v));
    el.qrTitle.textContent = v.title;
    openLayer(el.qrLayer);
  }

  /* ---------- Bereich für Erwachsene ---------- */
  let gateAnswer = 0;
  function newGate() {
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
    gateAnswer = a * b;
    el.gateQ.textContent = `Was ist ${a} × ${b}?`;
    el.gateA.value = "";
  }
  const datum = iso => { const d = new Date(iso); return isNaN(d) ? "unbekannt" : d.toLocaleString("de-CH", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " Uhr"; };
  function renderLibBox() {
    if (state.lib === "laedt") { el.libBox.innerHTML = "<p>Die Video-Bibliothek lädt noch …</p>"; return; }
    if (state.lib !== "da") {
      el.libBox.innerHTML = `<p><strong>Die Video-Bibliothek ist noch nicht da.</strong> Sie entsteht bei der ersten nächtlichen Aufgabe auf GitHub (siehe Anleitung im Repository). Bis dahin zeigt Videolino die ${CAT.length} Videos der Startsammlung.</p>`;
      return;
    }
    const ki = LIB.filter(v => v.ki).length, ton = LIB.filter(v => v.ki === 3).length;
    const alt = Math.floor((Date.now() - new Date(libInfo.stand)) / 86400000);
    const kanaele = libInfo.kanaele.map(k => Array.isArray(k) ? k : [])
      .filter(([, id]) => /^UC[\w-]{22}$/.test(String(id || "")))
      .map(([name, id, n]) => `<li><a href="https://www.youtube.com/channel/${esc(id)}" target="_blank" rel="noopener">${esc(name)}</a>: ${Number(n) || 0} Videos</li>`).join("");
    el.libBox.innerHTML = `<p><strong>Video-Bibliothek:</strong> ${LIB.length} Videos von ${libInfo.kanaele.length} Kinderkanälen, dazu ${CAT.length} von Hand ausgesuchte Videos.</p>
      <p>Von der KI geprüft: ${ki} (davon auch der gesprochene Text: ${ton}). Von der KI aussortiert: ${Number(libInfo.zahlen.aussortiert) || 0}.</p>
      <p>Stand: ${esc(datum(libInfo.stand))}</p>
      ${alt >= 3 ? `<p class="warn">Die Bibliothek ist seit ${alt} Tagen nicht erneuert worden. Bitte auf GitHub unter „Actions“ nachsehen, ob die nächtliche Aufgabe einen Fehler meldet.</p>` : ""}
      ${kanaele ? `<details><summary>Kanäle</summary><ul>${kanaele}</ul></details>` : ""}`;
  }
  let ausGeladen = false;
  el.ausBox.addEventListener("toggle", () => {
    if (!el.ausBox.open || ausGeladen) return;
    ausGeladen = true;
    el.ausNote.textContent = "Lädt …";
    fetch("data/aussortiert.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(j => {
      const list = Array.isArray(j.videos) ? j.videos : [];
      el.ausNote.textContent = list.length ? "Die neuesten zuerst. Diese Videos zeigt Videolino nicht." : "Bisher hat die KI nichts aussortiert.";
      el.ausList.innerHTML = list.map(v => `<li><strong>${esc(v.titel)}</strong> <span class="help">(${esc(v.kanal)})</span><br>${esc(v.grund)}${Array.isArray(v.bedenken) && v.bedenken.length ? ` <span class="help">[${esc(v.bedenken.join(", "))}]</span>` : ""}</li>`).join("");
    }).catch(() => { ausGeladen = false; el.ausNote.textContent = "Die Liste gibt es erst nach der ersten nächtlichen Prüfung."; });
  });
  function fillSettings() {
    el.kiOnly.checked = state.kiOnly;
    el.tonOnly.checked = state.tonOnly;
    el.maxlen.value = String(state.maxlen);
    el.saved.hidden = true;
    renderLibBox();
  }
  function showSettings() {
    el.gate.hidden = true;
    el.settings.hidden = false;
    fillSettings();
  }
  $("#adult-open").addEventListener("click", () => {
    el.gateErr.hidden = true;
    if (state.adultOk) showSettings();
    else { el.gate.hidden = false; el.settings.hidden = true; newGate(); }
    openLayer(el.adLayer);
    setTimeout(() => (state.adultOk ? el.kiOnly : el.gateA).focus(), 40);
  });
  el.gate.addEventListener("submit", e => {
    e.preventDefault();
    if (Number(el.gateA.value.trim()) === gateAnswer) {
      state.adultOk = true;
      showSettings();
      el.kiOnly.focus();
    } else {
      el.gateErr.hidden = false;
      newGate();
      el.gateA.focus();
    }
  });
  let savedTimer = 0;
  for (const input of [el.kiOnly, el.tonOnly, el.maxlen]) {
    input.addEventListener("change", () => {
      state.kiOnly = el.kiOnly.checked;
      state.tonOnly = el.tonOnly.checked;
      state.maxlen = Number(el.maxlen.value) || 30;
      store.set("kiOnly", state.kiOnly);
      store.set("tonOnly", state.tonOnly);
      store.set("maxlen", state.maxlen);
      el.saved.hidden = false;
      clearTimeout(savedTimer);
      savedTimer = setTimeout(() => { el.saved.hidden = true; }, 2500);
      state.limit = PAGE;
      render();
    });
  }

  /* ---------- Bedienung ---------- */
  function setAge(a) {
    state.age = a;
    store.set("age", a);
    for (const b of $$(".age button")) b.setAttribute("aria-checked", String(b.dataset.age === a));
  }
  $(".age").addEventListener("click", e => {
    const b = e.target.closest("[data-age]");
    if (!b) return;
    setAge(b.dataset.age);
    state.limit = PAGE;
    render();
  });
  $(".age").addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const keys = Object.keys(AGES);
    const i = keys.indexOf(state.age) + (e.key === "ArrowRight" ? 1 : -1);
    const next = keys[(i + keys.length) % keys.length];
    setAge(next);
    state.limit = PAGE;
    render();
    $(`#age-${next}`).focus();
  });
  el.foreign.addEventListener("change", () => {
    state.foreign = el.foreign.checked;
    store.set("foreign", state.foreign);
    state.limit = PAGE;
    render();
  });
  el.form.addEventListener("submit", e => {
    e.preventDefault();
    el.q.blur();
    runSearch(el.q.value);
  });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-topic]");
    if (t) { runSearch(t.dataset.label); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const p = e.target.closest("[data-play]");
    if (p && el.grid.contains(p)) { const v = state.shown[Number(p.dataset.play)]; if (v) openPlayer(v); return; }
    const q = e.target.closest("[data-qr]");
    if (q && el.grid.contains(q)) { const v = state.shown[Number(q.dataset.qr)]; if (v) openQr(v); }
  });

  /* ---------- Start ---------- */
  setAge(state.age);
  el.foreign.checked = !!state.foreign;
  const params = new URLSearchParams(location.search);
  const vid = params.get("v");
  if (vid && /^[\w-]{11}$/.test(vid)) {
    // Geöffnet über einen QR-Code: nur dieses eine Video, ohne die ganze Bibliothek zu laden
    document.body.classList.add("watch");
    el.plHome.hidden = false;
    el.plHome.href = isHttp ? location.pathname : "./";
    const lang = /^[a-z]{2}$/.test(params.get("l") || "") ? params.get("l") : "de";
    openPlayer(byId.get(vid) || { id: vid, title: (params.get("t") || "Dein Video").slice(0, 90), text: "", ch: "", dur: "", lang, age: null, ki: 0 });
  } else {
    route();
    const q = params.get("q") || "";
    let started = false;
    const go = () => { if (!started) { started = true; runSearch(q); } };
    if (q || state.lib === "aus") go();
    else {
      // Die Startseite wartet kurz auf die Bibliothek, damit die Karten nicht gleich wieder wechseln
      el.loading.hidden = false;
      el.loadingText.textContent = "Ich hole die Videos …";
      setTimeout(go, 2500);
    }
    loadLibrary().then(() => {
      if (!started) { go(); return; }
      if (state.lib === "da" && el.plLayer.hidden && el.qrLayer.hidden) refresh();
      else render();
      if (!el.adLayer.hidden && !el.settings.hidden) renderLibBox();
    });
  }
}
