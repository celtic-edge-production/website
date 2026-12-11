#!/bin/sh
# Point d'entrée des conteneurs de développement.
#
# Le dépôt est monté dans /app. Les dossiers qui ne doivent pas venir de l'hôte (node_modules
# Linux, .next, base SQLite, médias) sont des volumes Docker, créés vides et appartenant à root :
# on les rend à l'utilisateur qui exécute le code, puis on abandonne les droits root.
set -e

# Linux : adopter l'UID/GID du propriétaire du dépôt monté, pour que les fichiers créés
# (types générés, dist…) restent modifiables depuis l'hôte. Docker Desktop (Windows, macOS)
# présente le dossier comme appartenant à root : on garde alors l'utilisateur node (1000).
HOST_UID=$(stat -c %u /app)
HOST_GID=$(stat -c %g /app)
if [ "$HOST_UID" != "0" ] && [ "$HOST_UID" != "$(id -u node)" ]; then
  groupmod -o -g "$HOST_GID" node
  usermod -o -u "$HOST_UID" node
fi

# Récursif seulement si le propriétaire change (volume neuf, ou UID de l'hôte différent) :
# pas de coût aux démarrages suivants.
for dir in /app/node_modules /app/frontend/node_modules /app/backend/node_modules \
  /app/frontend/.next /app/backend/.tmp /app/backend/public/uploads /pnpm/store /shared; do
  [ -d "$dir" ] || continue
  if [ -n "$(find "$dir" -maxdepth 2 ! -user "$(id -u node)" -print -quit)" ]; then
    chown -R "$(id -u node):$(id -g node)" "$dir"
  fi
done

exec setpriv --reuid=node --regid=node --init-groups env HOME=/home/node "$@"
