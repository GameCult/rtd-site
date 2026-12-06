#!/usr/bin/env bash
set -euo pipefail

REF="${1:-main}"
QUARTZ_REPO="https://eureka.gamecult.org/forge/GameCult/GameCult-Quartz.git"
SITE_REPO="https://eureka.gamecult.org/forge/GameCult/rtd-site.git"
DEPLOY_ROOT="/srv/rtd-site"
RELEASES_DIR="${DEPLOY_ROOT}/releases"
CURRENT_LINK="${DEPLOY_ROOT}/current"

mkdir -p "${HOME}/eureka-verify/work" "${RELEASES_DIR}"
WORK="$(mktemp -d "${HOME}/eureka-verify/work/rtd-site-deploy.XXXXXX")"
trap 'rm -rf "${WORK}"' EXIT

git clone --depth 1 --branch main "${QUARTZ_REPO}" "${WORK}/GameCult-Quartz"
git clone --depth 1 --branch "${REF}" "${SITE_REPO}" "${WORK}/rtd-site"

SHA="$(git -C "${WORK}/rtd-site" rev-parse --short=8 HEAD)"
RELEASE_DIR="${RELEASES_DIR}/$(date -u +%Y%m%d-%H%M%S)-${SHA}"

(cd "${WORK}/GameCult-Quartz" && npm ci --silent)
node "${WORK}/GameCult-Quartz/scripts/build-site.mjs" build \
  --siteRoot "${WORK}/rtd-site" \
  --contentDir content \
  --overlayDir site \
  --outputDir "${WORK}/public"

test -s "${WORK}/public/index.html"
test -s "${WORK}/public/index.css"

mv "${WORK}/public" "${RELEASE_DIR}"

ln -sfn "${RELEASE_DIR}" "${CURRENT_LINK}"
ACTIVE_TARGET="$(readlink -f "${CURRENT_LINK}")"

mapfile -t OLD_RELEASES < <(ls -1dt "${RELEASES_DIR}"/*/ 2>/dev/null | sed 's:/*$::' | tail -n +6)
for dir in "${OLD_RELEASES[@]}"; do
  if [[ -n "${dir}" && "${dir}" != "${ACTIVE_TARGET}" ]]; then
    rm -rf "${dir}"
  fi
done

echo "Deployed ${REF} (${SHA}) -> ${RELEASE_DIR}"
