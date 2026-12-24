#!/usr/bin/env bash
# GitHub Pages serves branch `gh-pages` (not main). Build + push dist there.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
npm run build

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

# Wipe tracked/untracked content then copy fresh dist (avoid stale index.html)
find "$WT" -mindepth 1 -maxdepth 1 ! -name '.git' -exec rm -rf {} +
cp -R dist/. "$WT"/
touch "$WT/.nojekyll"

LIVE_JS=$(rg -o 'assets/index-[A-Za-z0-9_-]+\.js' "$WT/index.html" | head -1 || true)
if [[ -z "${LIVE_JS}" || ! -f "$WT/${LIVE_JS}" ]]; then
  echo "ERROR: worktree index.html broken ref: ${LIVE_JS:-none}" >&2
  ls -la "$WT/assets" | head -20 >&2
  exit 1
fi
echo "OK deploy bundle: ${LIVE_JS}"

MSG="deploy: $(git rev-parse --short HEAD) $(git log -1 --pretty=%s)"
git -C "$WT" add -A
# ensure removals staged
git -C "$WT" add -u
if git -C "$WT" diff --cached --quiet; then
  echo "gh-pages already up to date"
  exit 0
fi
git -C "$WT" commit -m "$MSG"
git -C "$WT" push origin HEAD:gh-pages
echo "Pushed → https://ihateusingai-beep.github.io/ken-xmas-ecard/ (${LIVE_JS})"
