#!/usr/bin/env bash
# Smoke test HTTP des URL du site. Usage : tools/smoke.sh [base url]  (défaut https://equipage.space)
BASE=${1:-https://equipage.space}
fail=0
check() { # url code_attendu [redirection_attendue]
  local out; out=$(curl -s -o /dev/null -w "%{http_code} %{redirect_url}" "$BASE$1")
  local code=${out%% *} loc=${out#* }
  if [ "$code" = "$2" ] && { [ -z "${3:-}" ] || [[ "$loc" == *"$3"* ]]; }; then
    echo "ok   $code $1 ${loc:+→ $loc}"
  else
    echo "FAIL $code $1 ${loc:+→ $loc} (attendu $2 ${3:-})"; fail=1
  fi
}
for p in / /equipage /projet /bord /journal /textes /colophon /en /en/equipage /en/projet /en/bord /en/journal /en/textes /en/colophon \
         /og.png /sitemap.xml /robots.txt /favicon.svg /style.css /site.js /img/quai.svg /fonts/fraunces-latin.woff2; do
  check "$p" 200
done
check "/?lang=en" 307 /en
check "/journal?lang=en" 307 /en/journal
check "/en?lang=fr" 307
check "/en/projet?lang=fr" 307 /projet
check "/equipage/" 308 /equipage
check "/nope" 404
exit $fail
