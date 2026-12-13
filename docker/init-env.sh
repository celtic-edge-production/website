#!/bin/sh
# Crée .env.production (racine du dépôt) à partir de docker/production.env.example, en
# remplaçant chaque __GENERATE__ par un secret aléatoire distinct. Ne réécrit jamais un fichier
# existant.
#
#   sh docker/init-env.sh
set -e
cd "$(dirname "$0")/.."

TARGET=.env.production
if [ -e "$TARGET" ]; then
  echo "$TARGET existe déjà : rien n'est modifié (supprimez-le pour le régénérer)." >&2
  exit 1
fi

secret() {
  # 32 octets aléatoires en hexadécimal (sans caractère à échapper)
  od -An -N32 -tx1 /dev/urandom | tr -d ' \n'
}

umask 077
while IFS= read -r line || [ -n "$line" ]; do
  while case "$line" in *__GENERATE__*) true ;; *) false ;; esac; do
    before=${line%%__GENERATE__*}
    after=${line#*__GENERATE__}
    line="$before$(secret)$after"
  done
  printf '%s\n' "$line"
done < docker/production.env.example > "$TARGET"

echo "✔ $TARGET créé (droits 600). Renseignez les domaines et Mailjet, puis suivez documentation/docker.md."
