// Sucht auf YouTube nach weiteren Kinderkanälen und schreibt einen Bericht zum Prüfen.
// Ändert nichts an der Bibliothek. Starten: Actions → „Kanäle suchen“ → Run workflow.
// Kosten im YouTube-Tageskontingent (10.000): 100 pro Suchbegriff, dazu etwa 1 pro gefundenem Kanal.
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { youtube } from "./youtube.mjs";

const STANDARD = [
  "Wissen für Kinder", "Erklärvideos für Kinder", "Sachgeschichten", "Kindernachrichten",
  "Experimente für Kinder", "Tiere für Kinder erklärt", "Wissenssendung Kinder", "Sachunterricht Grundschule",
  "KiKA", "ZDFtivi", "Löwenzahn", "Willi wills wissen", "logo! Nachrichten für Kinder", "PUR+ Wissensmagazin",
  "ORF Kids", "SRF school"
];
const LAENDER = ["DE", "AT", "CH", "LI", "LU"];
const MIN_ABOS = Number(process.env.MIN_ABOS) || 3000;

const schluessel = (process.env.YOUTUBE_API_KEY || "").trim();
if (!schluessel) { console.log("::error::Es fehlt das Secret YOUTUBE_API_KEY."); process.exit(1); }
const eigene = String(process.env.SUCHBEGRIFFE || "").split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
const begriffe = eigene.length ? eigene : STANDARD;
const yt = youtube(schluessel, process.env.YOUTUBE_BASIS || undefined); // YOUTUBE_BASIS nur für Tests

// Kanäle, die schon dabei sind, nicht noch einmal vorschlagen
const cfg = JSON.parse(await readFile("bibliothek/kanaele.json", "utf8"));
const stand = JSON.parse(await readFile("bibliothek/stand.json", "utf8").catch(() => "{}"));
const schonDa = new Set([...cfg.kanaele.map(k => k.id), ...Object.values(stand.kanaele || {}).map(k => k && k.id)].filter(Boolean));

const treffer = new Map(); // Kanal-ID → Suchbegriffe, mit denen er gefunden wurde
for (const q of begriffe) {
  try {
    for (const id of await yt.kanaeleZuSuchbegriff(q)) {
      if (!treffer.has(id)) treffer.set(id, []);
      treffer.get(id).push(q);
    }
  } catch (err) {
    console.log(`::warning::Suche nach „${q}“: ${err.message}`);
    if (/Tageskontingent/.test(err.message)) break;
  }
}

const alle = await yt.kanalInfos([...treffer.keys()]);
const passend = alle
  .filter(k => !schonDa.has(k.id))
  .filter(k => k.abos >= MIN_ABOS && k.videos >= 20)
  .filter(k => !k.land || LAENDER.includes(k.land))
  .sort((a, b) => b.abos - a.abos);

const zahl = n => n.toLocaleString("de-CH");
const md = [`## Kanalsuche: ${passend.length} Vorschläge`, "",
  `Suchbegriffe: ${begriffe.map(b => `„${b}“`).join(", ")}`,
  `Gezeigt werden Kanäle aus DE/AT/CH (oder ohne Land) mit mindestens ${zahl(MIN_ABOS)} Abonnenten und 20 Videos, die noch nicht in Videolino sind. ${alle.length - passend.length} weitere Treffer passten nicht.`, ""];
for (const k of passend) {
  let titel = [];
  try { if (k.uploads) titel = await yt.neuesteTitel(k.uploads); } catch { /* Kanal ohne öffentliche Videos */ }
  md.push(`### ${k.titel}${k.handle ? ` (${k.handle})` : ""}`,
    `- ID: \`${k.id}\` · https://www.youtube.com/channel/${k.id}`,
    `- Land: ${k.land || "?"} · Sprache: ${k.sprache || "?"} · Abonnenten: ${zahl(k.abos)} · Videos: ${zahl(k.videos)} · als Kinderkanal markiert: ${k.fuerKinder ? "ja" : "nein"}`,
    `- Gefunden mit: ${treffer.get(k.id).map(b => `„${b}“`).join(", ")}`,
    `- Beschreibung: ${k.beschreibung.slice(0, 260) || "–"}${k.beschreibung.length > 260 ? " …" : ""}`,
    `- Neueste Videos: ${titel.map(t => `„${t}“`).join(" · ") || "–"}`, "");
}
md.push(`YouTube-Einheiten verbraucht: ${yt.einheiten}`);
const text = md.join("\n");
console.log(text);
await writeFile("kanalsuche.md", text + "\n");
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, text + "\n");
