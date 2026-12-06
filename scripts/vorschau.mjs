// Zeigt Videolino auf dem eigenen Rechner: npm run vorschau
// Danach im Browser http://localhost:8080 öffnen. iPads im gleichen WLAN nehmen die angezeigte Netzwerk-Adresse.

import http from "node:http";
import os from "node:os";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT) || 8080;
// Nur was auch auf den Webserver kommt, nie .env oder Skripte
const erlaubt = /^\/(index\.html|styles\.css|js\/[\w.-]+\.js|vendor\/[\w.-]+\.js|fonts\/[\w.-]+\.woff2|icons\/[\w.-]+\.(png|svg)|data\/(bibliothek|aussortiert)\.json)$/;
const typen = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml" };

http.createServer(async (req, res) => {
  let pfad = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (pfad === "/") pfad = "/index.html";
  if (!erlaubt.test(pfad)) { res.writeHead(404).end("Nicht gefunden"); return; }
  try {
    const daten = await readFile(path.join(wurzel, pfad));
    res.writeHead(200, { "content-type": typen[path.extname(pfad)] || "application/octet-stream", "cache-control": "no-cache" }).end(daten);
  } catch {
    res.writeHead(404).end("Nicht gefunden");
  }
}).listen(port, () => {
  console.log(`Videolino läuft: http://localhost:${port}`);
  for (const liste of Object.values(os.networkInterfaces())) {
    for (const a of liste || []) if (a.family === "IPv4" && !a.internal) console.log(`Für iPads im gleichen WLAN: http://${a.address}:${port}`);
  }
  console.log("Beenden mit Ctrl+C.");
});
