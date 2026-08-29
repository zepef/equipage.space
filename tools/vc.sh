#!/usr/bin/env bash
# Vercel CLI avec le jeton local et l'équipe du projet : tools/vc.sh <args>
# ex. tools/vc.sh deploy --prod
exec vercel --token "$(cat "$HOME/.config/vercel/zepef.token")" --scope ai-team-2024 "$@"
