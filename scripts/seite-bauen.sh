#!/bin/sh
# Stellt im Ordner _seite/ alles zusammen, was auf den Webserver gehört.
# Nur diese Dateien werden hochgeladen; Schlüssel, Skripte und stand.json bleiben auf GitHub.
set -eu
cd "$(dirname "$0")/.."
rm -rf _seite
mkdir -p _seite/data
cp index.html styles.css .htaccess _seite/
cp -R js vendor fonts icons _seite/
for f in data/bibliothek.json data/aussortiert.json; do
  if [ -f "$f" ]; then cp "$f" _seite/data/; fi
done
echo "Seite zusammengestellt: $(find _seite -type f | wc -l | tr -d ' ') Dateien, $(du -sk _seite | cut -f1) KB"
