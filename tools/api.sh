#!/usr/bin/env bash
# Appel REST Vercel authentifié (équipe ai-team-2024) : tools/api.sh <chemin api> [options curl]
# ex. tools/api.sh /v9/projects/equipage-space/domains
set -euo pipefail
PATH_=${1:?chemin API, ex. /v9/projects/equipage-space}
shift
SEP='?'; [[ "$PATH_" == *\?* ]] && SEP='&'
exec curl -sS -H "Authorization: Bearer $(cat "$HOME/.config/vercel/zepef.token")" \
  -H "Content-Type: application/json" "https://api.vercel.com${PATH_}${SEP}slug=ai-team-2024" "$@"
