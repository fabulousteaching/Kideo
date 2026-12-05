// Baut die Videolino-Bibliothek aus den Videos der Kinderkanäle in bibliothek/kanaele.json.
// Läuft jede Nacht als GitHub Action, geht aber auch auf dem eigenen Rechner: npm run bibliothek
//
// 1. Kanäle finden und ihre neuesten Videos holen (YouTube Data API, kostenloses Kontingent)
// 2. Regeln anwenden: einbettbar, 1 bis 60 Minuten, keine Shorts, keine Sperrwörter
// 3. Alle bekannten Videos prüfen, ob sie noch online sind
// 4. Neue Videos von einer KI prüfen lassen (Gratis-Kontingent, Standard: Groq), wenn möglich mit Untertiteln
// 5. data/bibliothek.json (für die Seite) und data/aussortiert.json (für Erwachsene) schreiben
//
// Der Stand (welche Videos schon bekannt und geprüft sind) liegt in bibliothek/stand.json.

import path from "node:path";
import { readFile, writeFile, mkdir, rename, appendFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { youtube, YouTubeFehler } from "./youtube.mjs";
import { ki, KiAus, KiKontingent, PROMPT_VERSION, STANDARD_URL, STANDARD_MODELL } from "./ki.mjs";
import { getTranscript, excerpt, TranscriptBlocked } from "./untertitel.mjs";
import { ladeKatalog, norm, isoSekunden, titelAufraeumen, textAufraeumen, suchwoerter, einzeilig } from "./text.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try { process.loadEnvFile(path.join(WURZEL, ".env")); } catch (err) { if (err.code !== "ENOENT") throw err; }
const env = k => String(process.env[k] || "").trim();

const DATEI = {
  kanaele: path.join(WURZEL, "bibliothek", "kanaele.json"),
  stand: path.join(WURZEL, "bibliothek", "stand.json"),
  bibliothek: path.join(WURZEL, "data", "bibliothek.json"),
  aussortiert: path.join(WURZEL, "data", "aussortiert.json"),
  katalog: path.join(WURZEL, "js", "catalog.js")
};
const KI_MAX = Number(env("KI_MAX_PRO_LAUF")) || 400;
const KI_GRUPPE = Math.max(1, Math.min(10, Number(env("KI_VIDEOS_PRO_ANFRAGE")) || 6));
// Die GitHub-Aufgabe darf höchstens 60 Minuten laufen; die KI-Prüfung hört vorher auf
const KI_MINUTEN = Number(env("KI_MINUTEN")) || 40;
const START = Date.now();
const MIN_SEK = 60, MAX_SEK = 60 * 60;
const SUCHE_WIEDERHOLEN_TAGE = 7;

/* ---------- Ausgabe im Protokoll und in der Zusammenfassung der GitHub Action ---------- */
const IN_GITHUB = !!process.env.GITHUB_ACTIONS;
const zusammenfassung = [];
const log = (...t) => console.log(...t);
const warnung = t => { console.log(IN_GITHUB ? `::warning::${t}` : `Achtung: ${t}`); zusammenfassung.push(`> ⚠️ ${t}`); };
const fehler = t => { console.log(IN_GITHUB ? `::error::${t}` : `Fehler: ${t}`); zusammenfassung.push(`> ❌ ${t}`); };

/* ---------- Stand laden und speichern ---------- */
async function ladeJson(datei, ersatz) {
  try { return JSON.parse(await readFile(datei, "utf8")); }
  catch (err) { if (err.code === "ENOENT") return ersatz; throw new Error(`${path.relative(WURZEL, datei)} ist kein gültiges JSON: ${err.message}`); }
}
async function schreibe(datei, text) {
  await mkdir(path.dirname(datei), { recursive: true });
  await writeFile(datei + ".neu", text);
  await rename(datei + ".neu", datei);
}
// Ein Video pro Zeile, damit Änderungen in Git gut lesbar bleiben
const zeilenweise = obj => "{\n" + Object.entries(obj).map(([k, v]) => JSON.stringify(k) + ":" + JSON.stringify(v)).join(",\n") + "\n}";
async function speichereStand(stand) {
  await schreibe(DATEI.stand,
    `{\n"version": 1,\n"hinweis": "Wird von scripts/bibliothek.mjs geschrieben. Nicht von Hand ändern.",\n"kanaele": ${JSON.stringify(stand.kanaele, null, 1)},\n"videos": ${zeilenweise(stand.videos)}\n}\n`);
}

/* ---------- Regeln ohne KI ---------- */
function regelGrund(it, sek, sperre) {
  const sn = it.snippet || {}, st = it.status || {};
  const titel = sn.title || "", text = sn.description || "";
  if (st.embeddable === false) return "darf nicht eingebettet werden";
  if (st.privacyStatus && st.privacyStatus !== "public") return "nicht öffentlich";
  if (sn.liveBroadcastContent && sn.liveBroadcastContent !== "none") return "Livestream";
  if (sek < MIN_SEK) return "kürzer als 1 Minute";
  if (sek > MAX_SEK) return "länger als 60 Minuten";
  if (/#shorts?\b/i.test(titel + " " + text)) return "Short";
  if (sperre.test(titel) || sperre.test(text.slice(0, 300))) return "Sperrwort in Titel oder Beschreibung";
  return "";
}
// Videos in einer Sprache, die nicht zum Kanal passt (z. B. ein gleichnamiger Kanal aus einem anderen Land),
// kommen nicht in die Bibliothek. Deutsch und Englisch gehen immer.
function spracheRegeln(stand, cfg) {
  const sprache = new Map(cfg.kanaele.map(c => [c.name, c.sprache || "de"]));
  for (const v of Object.values(stand.videos)) {
    if (v.regel || !v.l || !sprache.has(v.k)) continue;
    if (![sprache.get(v.k), "de", "en"].includes(v.l)) v.regel = `andere Sprache (${v.l})`;
  }
}
function eintragAus(it, kanal, sperre) {
  const sn = it.snippet || {}, st = it.statistics || {};
  const sek = isoSekunden(it.contentDetails && it.contentDetails.duration);
  const e = {
    k: kanal.name,
    t: einzeilig(sn.title, 200),
    d: String(sn.description || "").slice(0, 800),
    s: sek,
    l: String(sn.defaultAudioLanguage || sn.defaultLanguage || kanal.sprache || "de").slice(0, 2).toLowerCase(),
    v: Number(st.viewCount) || 0,
    p: String(sn.publishedAt || "").slice(0, 10)
  };
  const grund = regelGrund(it, sek, sperre);
  if (grund) e.regel = grund;
  return e;
}

/* ---------- Hauptablauf ---------- */
async function main() {
  const start = Date.now();
  const heute = new Date().toISOString();
  const { katalog, stopp, sperre } = await ladeKatalog(DATEI.katalog);
  const katalogIds = new Set(katalog.map(v => v.id));
  const cfg = await ladeJson(DATEI.kanaele, null);
  if (!cfg || !Array.isArray(cfg.kanaele)) throw new Error("bibliothek/kanaele.json fehlt oder hat keine Liste „kanaele“.");
  const stand = await ladeJson(DATEI.stand, { kanaele: {}, videos: {} });
  stand.kanaele ||= {};
  stand.videos ||= {};
  const zahl = { neu: 0, weg: 0, kiGeprueft: 0, kiAussortiert: 0, tonOk: 0, tonFehlt: 0, tonGesperrt: 0 };
  let ytEinheiten = 0, kiAnfragen = 0, kiModell = "";
  let problem = false;

  const ytKey = env("YOUTUBE_API_KEY");
  if (!ytKey) {
    fehler("Das Secret YOUTUBE_API_KEY fehlt. Ohne YouTube-Schlüssel kann Videolino die Bibliothek nicht aktualisieren.");
    problem = true;
  } else {
    const yt = youtube(ytKey, env("YOUTUBE_API_BASE") || undefined);
    try {
      const kanaele = await kanaeleFinden(yt, cfg, stand, heute);
      await neueVideosHolen(yt, kanaele, stand, katalogIds, sperre, zahl);
      await nochOnline(yt, stand, sperre, zahl);
    } catch (err) {
      if (!(err instanceof YouTubeFehler)) throw err;
      if (/Tageskontingent/.test(err.message)) warnung(err.message);
      else { fehler(err.message); problem = true; }
    }
    ytEinheiten = yt.einheiten;
    spracheRegeln(stand, cfg);
    await speichereStand(stand);

    const schluessel = env("KI_API_KEY") || env("GROQ_API_KEY");
    if (!schluessel) {
      warnung("Das Secret KI_API_KEY fehlt. Neue Videos kommen ohne KI-Prüfung in die Bibliothek (nur aus geprüften Kinderkanälen, Titel und Text aus YouTube, aufgeräumt).");
    } else {
      const k = ki({ url: env("KI_API_URL") || STANDARD_URL, schluessel, modell: env("KI_MODELL") || STANDARD_MODELL, pauseMs: Number(env("KI_PAUSE_MS") || 2500), log });
      problem = (await kiPruefung(k, stand, cfg, zahl)) || problem;
      kiAnfragen = k.anfragen;
      kiModell = k.modell;
      await speichereStand(stand);
    }
  }

  const aus = await ausgabenSchreiben(stand, cfg, katalogIds, stopp, heute);

  const zeilen = [
    ["Videos in der Bibliothek", aus.videos],
    ["davon von der KI geprüft", `${aus.kiGeprueft} (mit Untertiteln: ${aus.tonGeprueft})`],
    ["Neue Videos heute", zahl.neu],
    ["Nicht mehr online", zahl.weg],
    ["Heute von der KI geprüft", `${zahl.kiGeprueft}, davon aussortiert: ${zahl.kiAussortiert}`],
    ["Untertitel", `gefunden ${zahl.tonOk}, keine ${zahl.tonFehlt}, von YouTube gesperrt ${zahl.tonGesperrt}`],
    ["YouTube-Kontingent verbraucht", `${ytEinheiten} von 10.000 Einheiten`],
    ["KI-Anfragen", `${kiAnfragen}${kiModell ? ` (Modell: ${kiModell})` : ""}`],
    ["Dauer", `${Math.round((Date.now() - start) / 1000)} Sekunden`]
  ];
  log("\n" + zeilen.map(([a, b]) => `${a}: ${b}`).join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) {
    const md = ["## Videolino-Bibliothek", "", "| | |", "|---|---|", ...zeilen.map(([a, b]) => `| ${a} | ${b} |`), "", ...zusammenfassung, ""].join("\n");
    await appendFile(process.env.GITHUB_STEP_SUMMARY, md);
  }
  if (problem) process.exitCode = 1;
}

/* ---------- 1. Kanäle ---------- */
async function kanaeleFinden(yt, cfg, stand, heute) {
  const out = [];
  for (const k of cfg.kanaele) {
    const name = String(k.name || "").trim();
    if (!name) continue;
    let info = stand.kanaele[name];
    if (k.id && (!info || info.id !== k.id)) info = { id: k.id };
    if (!info || !info.id) {
      if (info && info.nichtGefunden && Date.now() - Date.parse(info.nichtGefunden) < SUCHE_WIEDERHOLEN_TAGE * 864e5) {
        log(`Kanal „${name}“: wurde zuletzt nicht gefunden, nächster Suchversuch in ein paar Tagen.`);
        continue;
      }
      const kandidaten = await yt.kanalSuchen(name);
      const gleich = kandidaten.filter(c => norm(c.titel) === norm(name));
      if (!gleich.length) {
        stand.kanaele[name] = { nichtGefunden: heute, kandidaten: kandidaten.map(c => `${c.titel} (${c.id})`) };
        warnung(`Kanal „${name}“ nicht eindeutig gefunden. Ähnliche Kanäle: ${kandidaten.map(c => `${c.titel} (${c.id})`).join(", ") || "keine"}. Bitte die richtige ID in bibliothek/kanaele.json bei „id“ eintragen.`);
        continue;
      }
      const details = (await yt.kanaele(gleich.map(c => c.id))).sort((a, b) => b.abos - a.abos);
      if (!details.length) continue;
      info = { id: details[0].id, titel: details[0].titel, uploads: details[0].uploads, abos: details[0].abos, gefunden: heute.slice(0, 10) };
      log(`Kanal „${name}“ gefunden: ${info.titel}, https://www.youtube.com/channel/${info.id} (${info.abos} Abonnenten). Bitte einmal prüfen, ob es der richtige ist.`);
    }
    if (!info.uploads) {
      const d = await yt.kanaele([info.id]);
      if (!d.length) { warnung(`Die Kanal-ID ${info.id} für „${name}“ gibt es nicht.`); continue; }
      Object.assign(info, { titel: d[0].titel, uploads: d[0].uploads, abos: d[0].abos });
    }
    stand.kanaele[name] = info;
    out.push({ name, sprache: k.sprache || "de", max: Number(k.maxVideos || cfg.maxVideosProKanal) || 250, ...info });
  }
  return out;
}

/* ---------- 2. Neue Videos ---------- */
async function neueVideosHolen(yt, kanaele, stand, katalogIds, sperre, zahl) {
  for (const k of kanaele) {
    const vorher = Object.values(stand.videos).filter(v => v.k === k.name).length;
    const frischeIds = [];
    let seite = "", gesehen = 0;
    do {
      const { ids, weiter } = await yt.uploads(k.uploads, seite);
      const frisch = ids.filter(id => !stand.videos[id] && !katalogIds.has(id) && !frischeIds.includes(id));
      frischeIds.push(...frisch);
      gesehen += ids.length;
      seite = weiter;
      if (!seite || gesehen >= k.max) { stand.kanaele[k.name].komplett = true; break; }
      // Nichts Neues auf dieser Seite und der Kanal wurde früher schon ganz eingelesen: fertig
      if (!frisch.length && vorher && stand.kanaele[k.name].komplett) break;
    } while (seite);
    if (!frischeIds.length) continue;
    const details = await yt.videos(frischeIds);
    const gefunden = new Set();
    for (const it of details) {
      gefunden.add(it.id);
      stand.videos[it.id] = eintragAus(it, k, sperre);
      if (!stand.videos[it.id].regel) zahl.neu++;
    }
    for (const id of frischeIds) if (!gefunden.has(id)) stand.videos[id] = { k: k.name, regel: "nicht verfügbar" };
    log(`Kanal „${k.name}“: ${frischeIds.length} neue Videos, davon ${frischeIds.filter(id => stand.videos[id] && !stand.videos[id].regel).length} passend.`);
  }
}

/* ---------- 3. Sind die bekannten Videos noch online? ---------- */
async function nochOnline(yt, stand, sperre, zahl) {
  // Auch früher verschwundene Videos nochmal fragen: manche sind nur kurz offline
  const ids = Object.entries(stand.videos).filter(([, v]) => !v.regel).map(([id]) => id);
  if (!ids.length) return;
  const details = await yt.videos(ids);
  const da = new Map(details.map(it => [it.id, it]));
  const fehlen = ids.filter(id => !da.has(id) && !stand.videos[id].weg);
  const aktiv = ids.filter(id => !stand.videos[id].weg).length;
  // Fehlt plötzlich ein großer Teil, ist eher YouTube gestört als alles gelöscht
  if (aktiv > 20 && fehlen.length > aktiv * 0.3) {
    warnung(`YouTube hat ${fehlen.length} von ${aktiv} bekannten Videos nicht gemeldet. Das sieht nach einer Störung aus, die Bibliothek bleibt deshalb unverändert.`);
    return;
  }
  const heute = new Date().toISOString().slice(0, 10);
  for (const id of ids) {
    const v = stand.videos[id];
    const it = da.get(id);
    if (!it) { if (!v.weg) { v.weg = heute; zahl.weg++; } continue; }
    delete v.weg;
    // Aufrufzahlen nur bei größeren Änderungen anpassen, damit sich stand.json nicht jede Nacht überall ändert
    const aufrufe = Number(it.statistics && it.statistics.viewCount) || 0;
    if (aufrufe && (!v.v || Math.abs(aufrufe - v.v) > v.v * 0.25)) v.v = aufrufe;
    const grund = regelGrund(it, v.s, sperre);
    if (grund) { v.regel = grund; zahl.weg++; }
  }
}

/* ---------- 4. KI-Prüfung ---------- */
async function kiPruefung(k, stand, cfg, zahl) {
  const kanalNamen = new Set(cfg.kanaele.map(c => c.name));
  const offen = Object.entries(stand.videos)
    .filter(([, v]) => !v.regel && !v.weg && kanalNamen.has(v.k) && (!v.ki || v.ki.pv !== PROMPT_VERSION) && (v.kiFehler || 0) < 3)
    .sort((a, b) => (b[1].v || 0) - (a[1].v || 0))
    .slice(0, KI_MAX);
  if (!offen.length) { log("Die KI hat alle Videos schon geprüft."); return false; }
  log(`Die KI prüft heute bis zu ${offen.length} Videos (${KI_GRUPPE} pro Anfrage).`);

  let tonAn = env("KIDEO_UNTERTITEL") !== "aus";
  let gesperrtInFolge = 0;
  for (let i = 0; i < offen.length; i += KI_GRUPPE) {
    if (Date.now() - START > KI_MINUTEN * 60000) { log(`Die KI-Prüfung hat für heute ${KI_MINUTEN} Minuten gedauert. Morgen geht es weiter.`); break; }
    const liste = [];
    for (const [id, v] of offen.slice(i, i + KI_GRUPPE)) {
      let ton = "";
      if (tonAn) {
        try {
          const tr = await getTranscript(id);
          if (tr) { ton = excerpt(tr.text, 2000).text; zahl.tonOk++; } else zahl.tonFehlt++;
          gesperrtInFolge = 0;
        } catch (err) {
          if (!(err instanceof TranscriptBlocked)) throw err;
          zahl.tonGesperrt++;
          if (++gesperrtInFolge >= 3) {
            tonAn = false;
            warnung("YouTube gibt hier keine Untertitel heraus (das passiert bei Rechenzentren wie denen von GitHub oft). Die KI liest heute nur Titel und Beschreibung. Mit Untertiteln geht es, wenn das Skript auf einem Rechner zu Hause oder in der Schule läuft: npm run bibliothek");
          }
        }
      }
      liste.push({ id, kanal: v.k, sprache: v.l, sekunden: v.s, titel: v.t, beschreibung: v.d, ton });
    }
    let erg;
    try {
      erg = await k.pruefe(liste);
    } catch (err) {
      if (err instanceof KiKontingent) { log(err.message + " Morgen geht es weiter."); break; }
      if (err instanceof KiAus) { fehler(err.message); return true; }
      throw err;
    }
    for (const x of liste) {
      const v = stand.videos[x.id];
      const e = erg.get(x.id);
      if (!e) { v.kiFehler = (v.kiFehler || 0) + 1; continue; }
      delete v.kiFehler;
      v.ki = { pv: PROMPT_VERSION, am: new Date().toISOString().slice(0, 10), ok: e.ok, grund: e.grund, bedenken: e.bedenken, titel: e.titel, text: e.text, alter: e.alter, woerter: e.woerter, ton: !!x.ton };
      zahl.kiGeprueft++;
      if (!e.ok) zahl.kiAussortiert++;
    }
    if ((i / KI_GRUPPE) % 10 === 9) await speichereStand(stand);
  }
  return false;
}

/* ---------- 5. Dateien für die Seite ---------- */
async function ausgabenSchreiben(stand, cfg, katalogIds, stopp, heute) {
  const kanalCfg = new Map(cfg.kanaele.map(c => [c.name, c]));
  const kanalNr = new Map();
  const kanaele = [];
  const videos = [];
  let kiGeprueft = 0, tonGeprueft = 0;
  const liste = Object.entries(stand.videos)
    .filter(([id, v]) => !v.regel && !v.weg && !(v.ki && !v.ki.ok) && kanalCfg.has(v.k) && !katalogIds.has(id))
    .sort((a, b) => (b[1].v || 0) - (a[1].v || 0));
  for (const [id, v] of liste) {
    const c = kanalCfg.get(v.k);
    const ki = v.ki || null;
    const fremd = v.l !== "de";
    const grund = Array.isArray(c.alter) && c.alter.length === 2 ? c.alter.map(Number) : [6, 12];
    const alter = ki ? ki.alter : fremd ? [Math.max(8, grund[0]), Math.max(8, grund[1])] : grund;
    const titel = (ki && ki.titel) || titelAufraeumen(v.t) || v.t;
    const text = (ki && ki.text) || textAufraeumen(v.d, v.k);
    const woerter = suchwoerter([ki ? ki.woerter : "", titelAufraeumen(v.t), ki ? "" : textAufraeumen(v.d, "")], stopp, 20);
    if (!kanalNr.has(v.k)) { kanalNr.set(v.k, kanaele.length); kanaele.push([v.k, (stand.kanaele[v.k] || {}).id || "", 0]); }
    const nr = kanalNr.get(v.k);
    kanaele[nr][2]++;
    const geprueft = ki ? (ki.ton ? 3 : 1) : 0;
    if (ki) kiGeprueft++;
    if (ki && ki.ton) tonGeprueft++;
    videos.push([id, titel, text, alter[0], alter[1], v.l, nr, v.s, woerter, geprueft]);
  }
  const aussortiert = Object.entries(stand.videos)
    .filter(([, v]) => v.ki && !v.ki.ok && !v.weg)
    .sort((a, b) => String(b[1].ki.am).localeCompare(String(a[1].ki.am)))
    .slice(0, 300)
    .map(([id, v]) => ({ id, titel: v.t, kanal: v.k, grund: v.ki.grund, bedenken: v.ki.bedenken, am: v.ki.am }));
  const zahlen = { videos: videos.length, kiGeprueft, tonGeprueft, aussortiert: Object.values(stand.videos).filter(v => v.ki && !v.ki.ok && !v.weg).length };
  await schreibe(DATEI.bibliothek,
    `{"version":1,"stand":${JSON.stringify(heute)},"zahlen":${JSON.stringify(zahlen)},` +
    `"felder":["id","titel","text","abAlter","bisAlter","sprache","kanal","sekunden","suchwoerter","geprueft"],` +
    `"kanaele":${JSON.stringify(kanaele)},\n"videos":[\n${videos.map(x => JSON.stringify(x)).join(",\n")}\n]}\n`);
  await schreibe(DATEI.aussortiert, JSON.stringify({ stand: heute, videos: aussortiert }, null, 1) + "\n");
  return zahlen;
}

main().catch(err => {
  fehler(err && err.stack || String(err));
  process.exitCode = 1;
});
