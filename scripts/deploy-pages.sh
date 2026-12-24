#!/usr/bin/env bash
# GitHub Pages serves branch `gh-pages` (not main). Build + push dist there.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
npm run build
WT="$(mktemp -d /tmp/ken-xmas-gh-pages.XXXXXX)"
cleanup() { git worktree remove -f "$WT" 2>/dev/null || rm -rf "$WT"; }
trap cleanup EXIT
git fetch origin gh-pages
git worktree add -f "$WT" origin/gh-pages
rsync -a --delete --exclude .git dist/ "$WT"/
touch "$WT/.nojekyll"
MSG="deploy: $(git rev-parse --short HEAD) $(git log -1 --pretty=%s)"
git -C "$WT" add -A
if git -C "$WT" diff --cached --quiet; then
  echo "gh-pages already up to date"
  exit 0
fi
git -C "$WT" commit -m "$MSG"
git -C "$WT" push origin HEAD:gh-pages
echo "Pushed → https://ihateusingai-beep.github.io/ken-xmas-ecard/"
