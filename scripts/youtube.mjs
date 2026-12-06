// Abfragen an die offizielle YouTube Data API v3.
// Kosten im kostenlosen Tageskontingent (10.000 Einheiten): Kanal suchen 100, alles andere 1 pro Abfrage.

export class YouTubeFehler extends Error {}

export function youtube(schluessel, basis = "https://www.googleapis.com/youtube/v3") {
  let einheiten = 0;
  async function hole(pfad, params, kosten = 1) {
    const url = `${basis}/${pfad}?${new URLSearchParams({ ...params, key: schluessel })}`;
    let r, j;
    for (let versuch = 0; ; versuch++) {
      try {
        r = await fetch(url, { signal: AbortSignal.timeout(30000) });
        j = await r.json().catch(() => ({}));
      } catch (err) {
        if (versuch < 2) { await pause(2000 * (versuch + 1)); continue; }
        throw new YouTubeFehler("YouTube ist nicht erreichbar: " + (err.message || err));
      }
      if (r.status >= 500 && versuch < 2) { await pause(2000 * (versuch + 1)); continue; }
      break;
    }
    einheiten += kosten;
    if (!r.ok) {
      const e = j.error || {};
      const grund = (e.errors && e.errors[0] && e.errors[0].reason) || "";
      const text = e.message || `HTTP ${r.status}`;
      if (grund === "quotaExceeded" || grund === "dailyLimitExceeded") throw new YouTubeFehler("Das YouTube-Tageskontingent ist aufgebraucht. Morgen geht es weiter.");
      if (/API key not valid|keyInvalid/i.test(text + grund)) throw new YouTubeFehler("Der YouTube-Schlüssel (YOUTUBE_API_KEY) stimmt nicht.");
      if (grund === "accessNotConfigured" || /has not been used|is disabled/i.test(text)) throw new YouTubeFehler("Im Google-Projekt ist die „YouTube Data API v3“ noch nicht eingeschaltet.");
      if (/referer|referrer|ip address/i.test(text)) throw new YouTubeFehler("Der YouTube-Schlüssel ist auf bestimmte Webseiten oder Adressen beschränkt. Für die nächtliche Aufgabe braucht es einen Schlüssel ohne diese Beschränkung (nur auf die YouTube Data API beschränkt).");
      throw new YouTubeFehler(`YouTube-Fehler: ${text}`);
    }
    return j;
  }

  return {
    get einheiten() { return einheiten; },

    /** Sucht einen Kanal nach Namen. Gibt Kandidaten mit Titel und ID zurück. */
    async kanalSuchen(name) {
      const j = await hole("search", { part: "snippet", type: "channel", q: name, maxResults: "5" }, 100);
      return (j.items || []).map(it => ({ id: it.id && it.id.channelId, titel: it.snippet && it.snippet.channelTitle || it.snippet && it.snippet.title || "" })).filter(k => k.id);
    },

    /** Details zu Kanälen: Titel, Abonnenten, Upload-Liste. */
    async kanaele(ids) {
      const out = [];
      for (let i = 0; i < ids.length; i += 50) {
        const j = await hole("channels", { part: "snippet,contentDetails,statistics", id: ids.slice(i, i + 50).join(","), maxResults: "50" });
        for (const it of j.items || []) {
          out.push({
            id: it.id,
            titel: it.snippet && it.snippet.title || "",
            abos: Number(it.statistics && it.statistics.subscriberCount) || 0,
            uploads: it.contentDetails && it.contentDetails.relatedPlaylists && it.contentDetails.relatedPlaylists.uploads || ""
          });
        }
      }
      return out;
    },

    /** Kanalsuche: Kanal-IDs zu einem Suchbegriff, bevorzugt deutschsprachig. */
    async kanaeleZuSuchbegriff(q, max = 25) {
      const j = await hole("search", { part: "snippet", type: "channel", q, maxResults: String(max), regionCode: "DE", relevanceLanguage: "de" }, 100);
      return (j.items || []).map(it => it.id && it.id.channelId).filter(Boolean);
    },

    /** Kanalsuche: ausführliche Angaben zu Kanälen (Land, Sprache, Beschreibung, Kinderkanal). */
    async kanalInfos(ids) {
      const out = [];
      for (let i = 0; i < ids.length; i += 50) {
        const j = await hole("channels", { part: "snippet,contentDetails,statistics,status", id: ids.slice(i, i + 50).join(","), maxResults: "50" });
        for (const it of j.items || []) {
          const sn = it.snippet || {}, st = it.statistics || {};
          out.push({
            id: it.id, titel: sn.title || "", handle: sn.customUrl || "", land: sn.country || "", sprache: sn.defaultLanguage || "",
            beschreibung: String(sn.description || "").replace(/\s+/g, " ").trim(),
            abos: Number(st.subscriberCount) || 0, videos: Number(st.videoCount) || 0,
            fuerKinder: !!(it.status && it.status.madeForKids),
            uploads: it.contentDetails && it.contentDetails.relatedPlaylists && it.contentDetails.relatedPlaylists.uploads || ""
          });
        }
      }
      return out;
    },

    /** Kanalsuche: Titel der neuesten Videos einer Upload-Liste. */
    async neuesteTitel(playlist, n = 6) {
      const j = await hole("playlistItems", { part: "snippet", playlistId: playlist, maxResults: String(n) });
      return (j.items || []).map(it => it.snippet && it.snippet.title || "").filter(Boolean);
    },

    /** Eine Seite der Upload-Liste eines Kanals (neueste zuerst). */
    async uploads(playlist, seite = "") {
      const params = { part: "contentDetails", playlistId: playlist, maxResults: "50" };
      if (seite) params.pageToken = seite;
      const j = await hole("playlistItems", params);
      return { ids: (j.items || []).map(it => it.contentDetails && it.contentDetails.videoId).filter(Boolean), weiter: j.nextPageToken || "" };
    },

    /** Details zu bis zu 50 Videos pro Abfrage. Fehlende Videos (gelöscht, privat) kommen nicht zurück. */
    async videos(ids) {
      const out = [];
      for (let i = 0; i < ids.length; i += 50) {
        const j = await hole("videos", { part: "snippet,contentDetails,status,statistics", id: ids.slice(i, i + 50).join(","), maxResults: "50" });
        out.push(...(j.items || []));
      }
      return out;
    }
  };
}

export const pause = ms => new Promise(r => setTimeout(r, ms));
