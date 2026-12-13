#!/bin/sh
# Met la production à jour avec la dernière version de main, puis attend que le site soit en ligne.
# Lancé par GitHub Actions (.github/workflows/deploy.yml) via une clé SSH à commande forcée, ou à
# la main sur le VPS :
#
#   sh docker/deploy.sh
#
# Ne touche ni à .env.production (ignoré par Git) ni aux données (volumes Docker).

# Tout le script est une fonction appelée sur la dernière ligne : le shell la lit en entier avant
# de l'exécuter, ce qui permet à « git reset » de remplacer ce fichier pendant qu'il tourne.
main() {
  set -eu
  cd "$(dirname "$0")/.."

  if [ ! -f .env.production ]; then
    echo "[deploy] .env.production introuvable : faire d'abord le premier déploiement (documentation/docker.md)." >&2
    exit 1
  fi

  echo "[deploy] Récupération de main"
  git fetch --prune origin main
  # Les modifications locales de fichiers suivis sont écrasées : la production suit main, rien d'autre
  git reset --hard origin/main
  echo "[deploy] Version : $(git log -1 --format='%h %s')"

  # --wait : rend la main quand les services sont en bonne santé (le site se construit d'abord,
  # 1 à 3 min) ; échoue si l'un d'eux ne démarre pas, ce qui fait échouer le workflow
  docker compose -f compose.prod.yaml --env-file .env.production \
    up -d --build --remove-orphans --wait --wait-timeout 900

  docker image prune -f >/dev/null
  echo "[deploy] Terminé"
}

main "$@"; exit $?
