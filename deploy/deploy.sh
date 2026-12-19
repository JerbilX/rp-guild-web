#!/usr/bin/env bash
# Ref: docs/adr/0002-hosting-debian-caddy-y-cloudflare-tunnel.md
set -euo pipefail

BRANCH="${DEPLOY_BRANCH:-dev}"
DOCROOT="${DEPLOY_DOCROOT:-/var/www/rp-guild-web}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

if ! command -v git >/dev/null 2>&1; then
  echo "Error: git no está instalado." >&2
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "Error: npm no está instalado." >&2
  exit 1
fi

if ! command -v rsync >/dev/null 2>&1; then
  echo "Error: rsync no está instalado (sudo apt install rsync)." >&2
  exit 1
fi

cd "${REPO_ROOT}"

echo "==> Actualizando repositorio (${BRANCH})..."
git fetch --prune origin
git checkout "${BRANCH}"
git pull --ff-only origin "${BRANCH}"

echo "==> Instalando dependencias reproducibles..."
npm ci

echo "==> Compilando sitio estático..."
npm run build

if [[ ! -d "${REPO_ROOT}/dist" ]]; then
  echo "Error: el build no generó ${REPO_ROOT}/dist." >&2
  exit 1
fi

echo "==> Sincronizando dist/ -> ${DOCROOT}..."
mkdir -p "${DOCROOT}"
rsync -a --delete "${REPO_ROOT}/dist/" "${DOCROOT}/"

echo "==> Deploy completado correctamente en ${DOCROOT}."
