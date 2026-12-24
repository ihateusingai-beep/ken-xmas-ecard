#!/usr/bin/env bash
# GitHub Pages serves branch `gh-pages` (not main). Build + push dist there.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
npm run build

# Fail fast if built HTML points at a missing asset (blank-screen class of bug)
JS_REF=$(rg -o 'assets/index-[A-Za-z0-9_-]+\.js' dist/index.html | head -1 || true)
if [[ -z "${JS_REF}" || ! -f "dist/${JS_REF}" ]]; then
  echo "ERROR: dist/index.html JS ref missing or file absent: ${JS_REF:-none}" >&2
  exit 1
fi

WT="$(mktemp -d /tmp/ken-xmas-gh-pages.XXXXXX)"
cleanup() { git worktree remove -f "$WT" 2>/dev/null || rm -rf "$WT"; }
trap cleanup EXIT
git fetch origin gh-pages
git worktree add -f "$WT" origin/gh-pages
rsync -a --delete --exclude .git dist/ "$WT"/
touch "$WT/.nojekyll"
# Always stage index.html explicitly (hash swap must never be skipped)
git -C "$WT" add -A
git -C "$WT" add -f index.html

LIVE_JS=$(rg -o 'assets/index-[A-Za-z0-9_-]+\.js' "$WT/index.html" | head -1 || true)
if [[ -z "${LIVE_JS}" || ! -f "$WT/${LIVE_JS}" ]]; then
  echo "ERROR: worktree index.html broken ref: ${LIVE_JS:-none}" >&2
  exit 1
fi
echo "OK deploy bundle: ${LIVE_JS}"

MSG="deploy: $(git rev-parse --short HEAD) $(git log -1 --pretty=%s)"
if git -C "$WT" diff --cached --quiet; then
  echo "gh-pages already up to date"
  exit 0
fi
git -C "$WT" commit -m "$MSG"
git -C "$WT" push origin HEAD:gh-pages
echo "Pushed → https://ihateusingai-beep.github.io/ken-xmas-ecard/ (${LIVE_JS})"
