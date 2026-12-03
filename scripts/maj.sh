#!/usr/bin/env bash
# Mise à jour de Kahootique en une seule commande :   npm run maj
# - récupère la dernière version sur GitHub (même si package-lock.json a été modifié sur le VPS)
# - installe les dépendances seulement si elles ont changé
# - attend qu'aucune partie ne soit en cours (30 min max), puis redémarre avec pm2
# Le .env et le dossier data/ (quiz, sauvegardes) ne sont jamais touchés.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT=$(grep -E '^PORT=' .env 2>/dev/null | cut -d= -f2 | tr -d '\r ' || true); PORT=${PORT:-3020}
BRANCH=$(git rev-parse --abbrev-ref HEAD)
OLD=$(git rev-parse HEAD)
echo "🔎 Recherche des nouveautés…"
git fetch --quiet origin "$BRANCH"
RUNNING=$(curl -s --max-time 3 "http://127.0.0.1:$PORT/api/health" | grep -o '"commit":"[0-9a-f]*"' | cut -d'"' -f4 || true)
if [ "$(git rev-list --count "HEAD..origin/$BRANCH")" = "0" ] && [ "${1:-}" != "--force" ]; then
  if [ -z "$RUNNING" ] || [ "$RUNNING" = "$(git rev-parse HEAD)" ]; then echo "✅ Déjà à jour ($(git log -1 --format='%h %s'))"; exit 0; fi
  echo "♻️ Code à jour mais le site tourne encore sur l'ancienne version : redémarrage."
fi
git log --format='  • %s' "HEAD..origin/$BRANCH" | head -15
git reset --hard --quiet "origin/$BRANCH"
if ! git diff --quiet "$OLD" HEAD -- package.json package-lock.json; then
  echo "📦 Installation des dépendances…"; npm install --omit=dev --no-audit --no-fund
fi
for i in $(seq 1 180); do
  BUSY=$(curl -s --max-time 3 "http://127.0.0.1:$PORT/api/health" | grep -o '"busy":true' || true)
  [ -z "$BUSY" ] && break
  [ "$i" = 1 ] && echo "⏳ Une partie est en cours : j'attends qu'elle se termine (Ctrl+C pour annuler)…"
  sleep 10
done
if command -v pm2 >/dev/null && pm2 describe kahootique >/dev/null 2>&1; then pm2 restart kahootique --update-env >/dev/null && echo "🚀 Redémarré."
else echo "ℹ️ pm2 ne connaît pas « kahootique » : redémarre le serveur à la main."; fi
echo "✅ À jour : $(git log -1 --format='%h %s')"
