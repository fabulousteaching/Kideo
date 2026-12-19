# Videolino

Videolino ist eine Video-Suche für Kinder von 4 bis 12 Jahren. Kinder suchen ein Thema, zum Beispiel „Vulkan“, und bekommen Erklärvideos von Kinderkanälen wie Die Maus, SRF Kids, Woozle Goozle oder planet schule. Die Videos sind passend zum Alter und haben kindgerechte Titel und Texte. Mit dem QR-Code auf jeder Karte holen sich Kinder ein Video aufs Schul-iPad.

Videolino kostet nichts außer dem Webhosting, das schon da ist.

## So funktioniert es

```
jede Nacht auf GitHub (kostenlos)                         tagsüber auf den iPads
┌──────────────────────────────────────────┐              ┌───────────────────────────┐
│ 1. neue Videos der Kinderkanäle holen    │              │ Videolino lädt die Bibliothek │
│    (YouTube Data API, kostenlos)         │   Upload     │ einmal (rund 300 KB) und  │
│ 2. Regeln: nur einbettbar, 1 bis 60 Min, │ ───────────► │ sucht dann auf dem iPad,  │
│    keine Shorts, keine Werbe-Wörter      │  Infomaniak  │ ohne weitere Anfragen     │
│ 3. eine KI prüft jedes Video und schreibt│              └───────────────────────────┘
│    kindgerechte Titel und Texte (Groq,   │
│    Gratis-Kontingent)                    │
└──────────────────────────────────────────┘
```

Die Webseite selbst ist rein statisch: keine Datenbank, kein Server-Programm, keine Schlüssel im Browser. Die Suchanfragen der Kinder bleiben auf dem iPad. Die Videos laufen über `youtube-nocookie.com`.

## Einrichten (einmalig, rund 30 Minuten)

### 1. YouTube-Schlüssel (kostenlos)

1. Auf [console.cloud.google.com](https://console.cloud.google.com) mit einem Google-Konto anmelden und ein neues Projekt anlegen, z. B. „Videolino“.
2. Unter „APIs und Dienste“ → „Bibliothek“ die **YouTube Data API v3** suchen und **aktivieren**.
3. Unter „APIs und Dienste“ → „Anmeldedaten“ → „Anmeldedaten erstellen“ → **API-Schlüssel**.
4. Den Schlüssel bearbeiten: bei „API-Einschränkungen“ nur die **YouTube Data API v3** erlauben. Bei „Anwendungseinschränkungen“ **keine** Website eintragen, denn der Schlüssel wird auf GitHub benutzt, nicht im Browser.

Das kostenlose Tageskontingent (10.000 Einheiten) reicht gut: Der erste Lauf braucht rund 2.000 Einheiten, danach meist unter 200 pro Nacht.

### 2. KI-Schlüssel (kostenlos)

1. Auf [console.groq.com](https://console.groq.com) ein Konto anlegen. Eine Kreditkarte ist nicht nötig.
2. Unter „API Keys“ → „Create API Key“ einen Schlüssel erstellen und kopieren.

Videolino nimmt dort das Modell `openai/gpt-oss-120b`. Das Gratis-Kontingent reicht für einige hundert Videos pro Nacht. Ist es aufgebraucht, macht Videolino in der nächsten Nacht weiter.

### 3. Infomaniak vorbereiten

1. Im Infomaniak Manager beim Webhosting eine eigene Website oder Subdomain für Videolino anlegen, z. B. `videolino.deine-schule.ch`, und das kostenlose SSL-Zertifikat einschalten.
   Merke dir den **Ordner** der Website, z. B. `sites/videolino.deine-schule.ch`.
2. Beim Webhosting unter „FTP / SSH“ ein Konto anlegen (wenn möglich nur für den Videolino-Ordner). Notiere **Server** (z. B. `xxxx.ftp.infomaniak.com`), **Benutzername** und **Passwort**.

> **Wichtig:** Nimm einen eigenen Ordner nur für Videolino. Videolino löscht nie etwas auf dem Server, überschreibt aber Dateien mit gleichem Namen, etwa `index.html`.

Videolino versucht zuerst SFTP (Port 22, nur für Konten mit SSH) und danach verschlüsseltes FTP (FTPES, Port 21). Ein reines FTP-Konto, das nur den Videolino-Ordner sieht, funktioniert also auch.

### 4. Schlüssel bei GitHub eintragen

Im Repository auf GitHub: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Diese sechs Secrets anlegen:

| Name | Inhalt |
|---|---|
| `YOUTUBE_API_KEY` | der Schlüssel aus Schritt 1 |
| `KI_API_KEY` | der Groq-Schlüssel aus Schritt 2 |
| `INFOMANIAK_HOST` | der FTP-Server, z. B. `xxxx.ftp.infomaniak.com` |
| `INFOMANIAK_USER` | der FTP-Benutzername |
| `INFOMANIAK_PASSWORD` | das FTP-Passwort |
| `INFOMANIAK_PFAD` | der Ordner der Website, z. B. `sites/videolino.deine-schule.ch` (sieht das FTP-Konto nur diesen Ordner: `.`) |

Secrets sind verschlüsselt. Niemand sieht sie später im Repository, auch nicht in den Protokollen.

### 5. Starten

1. Unter **Actions** → **Videolino** → **Run workflow** den ersten Lauf starten.
2. Nach einigen Minuten den Lauf öffnen. Unten steht eine Zusammenfassung: wie viele Videos geholt, geprüft und aussortiert wurden. Gelbe Warnungen zeigen zum Beispiel einen Kanal, den Videolino nicht eindeutig gefunden hat (siehe unten).
3. Die Website aufrufen, z. B. `https://videolino.deine-schule.ch`.

Danach läuft alles von selbst: jede Nacht um 3:17 Uhr (Winterzeit; im Sommer 4:17 Uhr, manchmal startet GitHub etwas später). Ändert jemand etwas an der Seite im Branch `main`, lädt Videolino sie sofort neu hoch.

Speichert die Aufgabe die Bibliothek nicht (Fehler 403 beim Schritt „Neue Bibliothek im Repository speichern“): **Settings** → **Actions** → **General** → „Workflow permissions“ → **Read and write permissions**.

## Was die Kinder sehen

- Am Anfang nur die 58 von Hand ausgesuchten Videos der Startsammlung, nach dem ersten Lauf die ganze Bibliothek.
- Die KI prüft jede Nacht bis zu 400 Videos, die beliebtesten zuerst. Bei rund 2.000 Videos ist nach etwa einer Woche alles geprüft.
- Kinder sehen nur Videos, die die KI schon geprüft hat, dazu die Startsammlung. So wächst die Auswahl jede Nacht.
- Was die KI für ungeeignet hält, verschwindet aus der Bibliothek.
- Oben gibt es zwei Ansichten: **Suchen** und **Bibliothek**. Die Bibliothek zeigt alle Videos, die für das gewählte Alter passen, auf Regalen nach Themen (Tiere, Weltall, Mein Körper …) oder nach Kanälen. Jedes Regal ist eine Reihe zum Wischen, „Alle ansehen“ zeigt das ganze Regal. Direkt aufrufen: `…/#bibliothek`.
- Jedes Video startet mit deutschen Untertiteln, wenn YouTube welche hat (von Hand geschrieben, automatisch erkannt oder bei Videos in anderen Sprachen automatisch übersetzt). Wer sie nicht möchte, tippt im Video auf „CC“ bzw. das Untertitel-Symbol.

Im Bereich **Für Erwachsene** (oben rechts, mit einer Rechenaufgabe geschützt):

- Stand der Bibliothek, Zahl der geprüften Videos und die Liste der Kanäle
- **Nur Videos zeigen, die schon geprüft sind** (Standard): ohne Häkchen kommen auch noch nicht geprüfte Videos der Kinderkanäle dazu
- **Längstes Video**: z. B. nur bis 10 Minuten
- **Von der KI aussortiert**: welche Videos die KI aussortiert hat und warum

Diese Einstellungen gelten für den Browser, in dem sie gemacht werden (also pro iPad).

## Kanäle ändern

Die Kanäle stehen in [`bibliothek/kanaele.json`](bibliothek/kanaele.json). Auf GitHub die Datei öffnen, auf den Stift klicken, ändern und speichern („Commit changes“). In der nächsten Nacht holt Videolino die Videos.

```json
{ "name": "Die Maus", "sprache": "de", "alter": [4, 10] }
```

- `name`: so wie der Kanal auf YouTube heißt
- `sprache`: `de`, `en` … Videos in anderen Sprachen zeigt Videolino ab 7 Jahren mit deutschen Untertiteln, und erst, wenn jemand auf der Seite den Schalter „Auch Videos in anderen Sprachen“ einschaltet
- `alter`: für welches Alter die Videos passen, solange die KI sie noch nicht geprüft hat
- `id` (optional): die Kanal-ID, beginnt mit `UC`. Nötig, wenn Videolino den Kanal nicht eindeutig findet. Die Warnung im Protokoll nennt ähnliche Kanäle mit ihrer ID.

Beim ersten Lauf nennt das Protokoll jeden gefundenen Kanal mit Link. Bitte einmal anklicken und prüfen: Es gibt Kanäle mit gleichem Namen, aber ganz anderem Inhalt. Videos in einer Sprache, die nicht zum Kanal passt, sortiert Videolino selbst aus (Deutsch und Englisch gehen immer).
- `maxVideos` (optional): so viele der neuesten Videos (sonst 250)

Wird ein Kanal aus der Liste entfernt, verschwinden seine Videos beim nächsten Lauf aus der Bibliothek.

### Neue Kanäle finden

Unter **Actions** → **Kanäle suchen** → **Run workflow** sucht Videolino auf YouTube nach weiteren deutschsprachigen Kinderkanälen. Es ändert nichts, sondern schreibt einen Bericht: pro Kanal Land, Abonnenten, Anzahl Videos, Beschreibung und die neuesten Titel, dazu die Kanal-ID. Eigene Suchbegriffe kann man beim Starten eintragen. Passende Kanäle trägt man dann mit ihrer `id` in `kanaele.json` ein. Eine Suche kostet 100 Einheiten des YouTube-Tageskontingents pro Suchbegriff (die Standardliste etwa 1700 von 10.000).

### Regale der Bibliothek ändern

Welches Video in welches Regal kommt, entscheiden Stichwörter in `js/catalog.js` (`KIDEO_SHELVES`). Jedes Video landet in dem Regal, zu dem die meisten Stichwörter aus Titel, Suchwörtern und Beschreibung passen. Was nirgends passt, steht unter „Noch mehr entdecken“. Die Stichwörter stehen ohne Umlaute (ä = ae). `wort*` passt auf den Wortanfang, `*wort` irgendwo im Wort (für Wörter wie „Schnappschildkröte“), `wort!` zählt nur im Titel und in den Suchwörtern. Einzelne Kanäle können ein Regal bevorzugen, z. B. `{ "logo!": 3 }` bei „Nachrichten und Politik“.

## Optionale Einstellungen

Unter **Settings** → **Secrets and variables** → **Actions** → Reiter **Variables**:

| Name | Wirkung |
|---|---|
| `KI_MAX_PRO_LAUF` | so viele Videos prüft die KI höchstens pro Nacht (Standard 400) |
| `KI_MODELL` | anderes Modell, z. B. `llama-3.3-70b-versatile` |
| `KI_API_URL` | anderer Anbieter mit OpenAI-kompatibler Schnittstelle (Standard `https://api.groq.com/openai/v1`) |

## Untertitel: KI prüft auch, was gesagt wird

Die KI prüft am besten, wenn sie auch den gesprochenen Text kennt. Dafür holt Videolino die Untertitel bei YouTube. Von Rechenzentren wie denen von GitHub gibt YouTube sie aber meist nicht heraus. Dann liest die KI nur Titel und Beschreibung, und im Protokoll steht eine Warnung.

Wer möchte, kann die Prüfung ab und zu auf einem Rechner zu Hause oder in der Schule laufen lassen. Dort klappt es mit den Untertiteln meistens:

1. [Node.js](https://nodejs.org) (Version 20.12 oder neuer) und Git installieren, das Repository klonen.
2. `.env.example` zu `.env` kopieren und die beiden Schlüssel eintragen. Die Datei `.env` niemals hochladen (sie ist in `.gitignore` eingetragen).
3. Im Ordner des Repositorys:

```bash
npm ci
```

```bash
npm run bibliothek
```

4. Danach die geänderten Dateien `bibliothek/stand.json` und `data/` zu GitHub hochladen: `git add`, `git commit`, `git pull --rebase`, `git push`.

Videos, bei denen die KI auch den Ton geprüft hat, tragen den Hinweis „Ton geprüft“.

## Auf dem eigenen Rechner ansehen

```bash
npm run vorschau
```

Dann `http://localhost:8080` öffnen. Die angezeigte Netzwerk-Adresse funktioniert auch auf iPads im gleichen WLAN.

## Wenn etwas nicht klappt

Die Meldungen stehen unter **Actions** → letzter Lauf → Zusammenfassung oder im Protokoll der Schritte.

| Meldung | Was tun |
|---|---|
| „Der YouTube-Schlüssel (YOUTUBE_API_KEY) stimmt nicht“ | Secret prüfen (keine Leerzeichen) |
| „… YouTube Data API v3 noch nicht eingeschaltet“ | Schritt 1.2 |
| „… auf bestimmte Webseiten oder Adressen beschränkt“ | Schritt 1.4: Anwendungseinschränkung entfernen |
| „Das YouTube-Tageskontingent ist aufgebraucht“ | nichts, in der nächsten Nacht geht es weiter |
| „Der KI-Schlüssel wurde abgelehnt“ | Secret `KI_API_KEY` prüfen |
| „Das Gratis-Kontingent der KI ist für jetzt aufgebraucht“ | nichts, Videolino macht in der nächsten Nacht weiter |
| „Kanal … nicht eindeutig gefunden“ | in `bibliothek/kanaele.json` die `id` eintragen |
| „Infomaniak ist noch nicht eingerichtet“ | Schritt 4: die vier `INFOMANIAK_…`-Secrets |
| „Das Hochladen zu Infomaniak hat nicht geklappt“ mit „Login failed“ oder „password“ | Benutzername (meist mit Kürzel wie `xyzb_…`) und Passwort prüfen; im Zweifel bei Infomaniak ein neues FTP-Passwort setzen und bei GitHub neu eintragen |
| „Das Hochladen zu Infomaniak hat nicht geklappt“ mit „max-retries exceeded“ | Infomaniak war nicht erreichbar. Videolino versucht es nach 2 und nach 4 Minuten nochmal. Klappt es auch dann nicht: später im Lauf **Re-run failed jobs** klicken, oder einfach bis zur nächsten Nacht warten |
| „YouTube hat … Videos nicht gemeldet“ | nichts: bei einer Störung lässt Videolino die Bibliothek unverändert |

Zeigt die Website im Bereich für Erwachsene „seit … Tagen nicht erneuert“, unter **Actions** nachsehen. GitHub pausiert nächtliche Aufgaben, wenn ein Repository lange ruht. Dann dort **Enable workflow** klicken.

## Grenzen

- Die KI sieht keine Bilder, nur Titel, Beschreibung und, wenn vorhanden, den gesprochenen Text. Sie kann sich irren. Alle Videos kommen aber von Kinderkanälen, die selbst für Kinder produzieren.
- Die Gratis-Angebote von Google und Groq können sich ändern. Videolino läuft dann mit der Bibliothek weiter, die schon da ist.
- Vorschaubilder und Videos kommen von YouTube. YouTube sieht also, welche Vorschaubilder ein iPad lädt und welches Video es abspielt, aber nicht das Suchwort.

## Dateien

| Datei | Wofür |
|---|---|
| `index.html`, `styles.css`, `js/app.js` | die Webseite |
| `js/catalog.js` | Startsammlung (58 Videos), Themen-Knöpfe, Suchwörter, Sperrwörter, Regale der Bibliothek |
| `bibliothek/kanaele.json` | die Kinderkanäle (zum Ändern) |
| `bibliothek/stand.json` | Gedächtnis der nächtlichen Aufgabe (nicht von Hand ändern) |
| `data/bibliothek.json` | die fertige Bibliothek für die Webseite |
| `data/aussortiert.json` | was die KI aussortiert hat |
| `scripts/bibliothek.mjs` | die nächtliche Aufgabe (mit `youtube.mjs`, `ki.mjs`, `untertitel.mjs`, `text.mjs`) |
| `scripts/seite-bauen.sh` | stellt die Dateien für den Webserver zusammen |
| `scripts/vorschau.mjs` | Vorschau auf dem eigenen Rechner |
| `.github/workflows/videolino.yml` | Zeitplan und Ablauf auf GitHub |
| `.htaccess` | Einstellungen für den Webserver (Komprimierung, Zwischenspeicher) |
