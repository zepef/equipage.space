#!/usr/bin/env bash
# Captures QA (Chromium headless) + rendu de og.png.
# Usage : tools/shots.sh <dossier de sortie> [base url]   (défaut http://localhost:4321)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:?dossier de sortie}
BASE=${2:-http://localhost:4321}
CH=${CHROME:-$(ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux*/chrome 2>/dev/null | tail -1)}
[ -x "$CH" ] || { echo "Chromium introuvable (CHROME=...)"; exit 1; }
mkdir -p "$OUT"

shot() { # nom largeur,hauteur url
  "$CH" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
    --window-size="$2" --screenshot="$OUT/$1.png" "$3" >/dev/null 2>&1
  echo "$1 → $OUT/$1.png"
}

shot home-desktop 1440,1400 "$BASE/"
shot home-mobile 390,1900 "$BASE/"
shot equipage-desktop 1440,1200 "$BASE/equipage"
shot projet-mobile 390,1600 "$BASE/projet"
shot bord-mobile 390,1600 "$BASE/bord"
shot journal-en-desktop 1440,1100 "$BASE/en/journal"
shot colophon-en-mobile 390,900 "$BASE/en/colophon"
shot textes-desktop 1440,1000 "$BASE/textes"
shot textes-en-mobile 390,1200 "$BASE/en/textes"

"$CH" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --window-size=1200,630 --screenshot=src/static/og.png tools/og.html >/dev/null 2>&1
echo "og.png → src/static/og.png"
