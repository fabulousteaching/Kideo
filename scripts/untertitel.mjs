// Holt den gesprochenen Text (Untertitel) eines YouTube-Videos.
// YouTube bietet dafür keine offizielle Schnittstelle für fremde Videos an. Videolino nutzt deshalb
// die Bibliothek youtubei.js, die dieselben Abfragen stellt wie die YouTube-Webseite.
// Das kann jederzeit aufhören zu funktionieren und wird von Cloud-Servern oft blockiert.

import { readFile } from "node:fs/promises";
import { Innertube, Log } from "youtubei.js";

// youtubei.js meldet sonst jede unbekannte YouTube-Seitenstruktur ausführlich im Protokoll
Log.setLevel(Log.Level.NONE);

const MEMORY = new Map();          // videoId -> { at, result }
const FAIL_TTL = 10 * 60 * 1000;   // fehlgeschlagene Abfragen nach 10 Minuten neu versuchen
const OK_TTL = 24 * 60 * 60 * 1000;
let session = null;
let fixtures = null;               // nur für Tests: KIDEO_UNTERTITEL_TESTDATEN=datei.json

/** YouTube hat die Abfrage abgelehnt (z. B. "Bist du ein Bot?"), nicht: das Video hat keine Untertitel. */
export class TranscriptBlocked extends Error {}

async function loadFixtures() {
  if (fixtures || !process.env.KIDEO_UNTERTITEL_TESTDATEN) return fixtures;
  fixtures = JSON.parse(await readFile(process.env.KIDEO_UNTERTITEL_TESTDATEN, "utf8"));
  return fixtures;
}

function youtube() {
  if (!session) {
    session = Innertube.create({ lang: "de", location: "DE", retrieve_player: false })
      .catch(err => { session = null; throw err; });
  }
  return session;
}

const tidy = text => String(text || "")
  .replace(/\[(Musik|Music|Applaus|Applause|Lachen|Laughter)\]/gi, " ")
  .replace(/\s+/g, " ")
  .trim();

async function fromTranscriptPanel(info) {
  const tr = await info.getTranscript();
  const segments = tr?.transcript?.content?.body?.initial_segments || [];
  const text = tidy(segments.map(s => (s && s.snippet ? s.snippet.toString() : "")).join(" "));
  return text ? { text, lang: String(tr.selectedLanguage || ""), source: "transcript" } : null;
}

async function fromCaptionTrack(info) {
  const tracks = info?.captions?.caption_tracks || [];
  const pick = tracks.find(t => !t.kind) || tracks[0];
  if (!pick || !pick.base_url) return null;
  const r = await fetch(pick.base_url + "&fmt=json3");
  if (!r.ok) return null;
  const data = await r.json().catch(() => null);
  const text = tidy((data?.events || []).flatMap(e => (e.segs || []).map(s => s.utf8 || "")).join(""));
  return text ? { text, lang: pick.language_code || "", source: "captions" } : null;
}

function remember(videoId, entry) {
  MEMORY.set(videoId, { at: Date.now(), ...entry });
  if (MEMORY.size > 400) MEMORY.delete(MEMORY.keys().next().value);
}

/**
 * Gibt { text, lang, source } zurück oder null, wenn das Video keine Untertitel hat.
 * Wirft TranscriptBlocked, wenn YouTube die Abfrage ablehnt.
 */
export async function getTranscript(videoId) {
  const fx = await loadFixtures();
  if (fx) {
    const f = fx[videoId];
    if (f && f.blocked) throw new TranscriptBlocked("Testfall: gesperrt");
    return f ? { text: tidy(f.text), lang: f.lang || "", source: "fixture" } : null;
  }

  const hit = MEMORY.get(videoId);
  if (hit && Date.now() - hit.at < (hit.result ? OK_TTL : FAIL_TTL)) {
    if (hit.blocked) throw new TranscriptBlocked(hit.blocked);
    return hit.result;
  }

  let info;
  try {
    const yt = await youtube();
    info = await yt.getInfo(videoId);
  } catch (err) {
    const msg = String(err && err.message || err).slice(0, 160);
    remember(videoId, { result: null, blocked: msg });
    throw new TranscriptBlocked(msg);
  }
  const ps = info.playability_status;
  if (ps && ps.status && ps.status !== "OK") {
    const msg = `${ps.status}${ps.reason ? ": " + ps.reason : ""}`.slice(0, 160);
    remember(videoId, { result: null, blocked: msg });
    throw new TranscriptBlocked(msg);
  }
  let result = null;
  try { result = await fromTranscriptPanel(info); } catch { result = null; }
  if (!result) { try { result = await fromCaptionTrack(info); } catch { result = null; } }
  remember(videoId, { result });
  return result;
}

/** Kürzt sehr lange Texte: Anfang, Mitte und Ende bleiben erhalten. */
export function excerpt(text, max = 40000) {
  if (text.length <= max) return { text, partial: false };
  const head = Math.floor(max * 0.5), mid = Math.floor(max * 0.25), tail = max - head - mid;
  const m = Math.floor(text.length / 2 - mid / 2);
  return {
    text: text.slice(0, head) + " [… gekürzt …] " + text.slice(m, m + mid) + " [… gekürzt …] " + text.slice(-tail),
    partial: true
  };
}
