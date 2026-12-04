// Hilfsfunktionen für Texte: aufräumen, kürzen, Suchwörter bilden.

import { readFile } from "node:fs/promises";
import vm from "node:vm";

/** Lädt js/catalog.js (das auch die Seite benutzt) und gibt dessen Listen zurück. */
export async function ladeKatalog(datei) {
  const ctx = { window: {} };
  vm.runInNewContext(await readFile(datei, "utf8"), ctx);
  const w = ctx.window;
  return {
    katalog: w.KIDEO_CATALOG || [],
    stopp: new Set(w.KIDEO_STOP || []),
    sperre: w.KIDEO_BLOCK || /$^/
  };
}

export const norm = s => String(s || "").toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

export const isoSekunden = d => {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || "") || [];
  return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0);
};

/** Entfernt Emojis, Hashtags, Kanalnamen-Anhängsel und Großbuchstaben-Wörter aus einem YouTube-Titel. */
export function titelAufraeumen(t) {
  let s = String(t || "").replace(/#[\p{L}\d_]+/gu, "").replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "");
  s = s.split(/\s+[|│]\s+|\s+l\s+(?=[A-ZÄÖÜ]{2})/)[0];
  const teile = s.split(/\s+[-–]\s+/);
  if (teile.length > 1 && teile[0].length >= 12) s = teile[0];
  if ((s.match(/\b[A-ZÄÖÜ]{3,}\b/g) || []).length >= 2) s = s.replace(/\b([A-ZÄÖÜ])([A-ZÄÖÜß]{2,})\b/g, (m, a, b) => a + b.toLowerCase());
  s = s.replace(/([!?])\1+/g, "$1").replace(/\s+/g, " ").trim();
  return s.length > 80 ? s.slice(0, 78).replace(/\s\S*$/, "") + " …" : s;
}

/** Nimmt die ersten sinnvollen Sätze einer Beschreibung, ohne Links, Werbung und Aufrufe zum Abonnieren. */
export function textAufraeumen(d, kanal) {
  const muell = /https?:|www\.|abonn|subscribe|instagram|facebook|tiktok|patreon|merch|newsletter|►|▶|→|---|___|#\w|@\w|©|kanal|channel|like|rabatt|gutschein|kaufen|bestell|shop|sponsor|gesponsert|werbung|anzeige|amazon|affiliate|promo|discount/i;
  const saetze = String(d || "").split(/\n+/)
    .flatMap(z => z.trim().match(/[^.!?]+[.!?]*/g) || [])
    .map(x => x.trim()).filter(x => x.length > 2 && !muell.test(x));
  if (!saetze.length) return `Ein Erklärvideo von ${kanal}.`;
  let out = "";
  for (const s of saetze) { if ((out + " " + s).length > 170 && out) break; out += " " + s; }
  out = out.trim();
  return out.length > 180 ? out.slice(0, 176).replace(/\s\S*$/, "") + " …" : out;
}

/** Bildet Suchwörter (normalisiert, ohne Füllwörter, ohne Doppelte). */
export function suchwoerter(teile, stopp, max = 16) {
  const out = [];
  for (const teil of teile) {
    for (const w of norm(teil).split(" ")) {
      if (w.length < 3 || stopp.has(w) || /^\d+$/.test(w) || out.includes(w)) continue;
      out.push(w);
      if (out.length >= max) return out.join(" ");
    }
  }
  return out.join(" ");
}

export const einzeilig = (s, max) => {
  const t = String(s || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 2).replace(/\s\S*$/, "") + " …" : t;
};
