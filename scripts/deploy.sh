#!/usr/bin/env bash
# Build and publish dist/ to the gh-pages branch (GitHub Pages, no CNAME, with .nojekyll).
# Adds a normal commit on top of gh-pages history (no force push).
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT=$PWD
npm run build
touch dist/.nojekyll
rm -f dist/CNAME
SHA=$(git rev-parse --short HEAD)
WT=$(mktemp -d)
git fetch -q origin gh-pages 2>/dev/null || true
if git rev-parse -q --verify origin/gh-pages >/dev/null; then
  git worktree add -q -B gh-pages "$WT" origin/gh-pages
else
  git worktree add -q --orphan -b gh-pages "$WT" 2>/dev/null || { git worktree add -q --detach "$WT"; git -C "$WT" checkout -q --orphan gh-pages; }
fi
git -C "$WT" rm -rqf . 2>/dev/null || true
find "$WT" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r dist/. "$WT"
git -C "$WT" add -A
git -C "$WT" commit -qm "deploy: $SHA" || echo "nothing changed"
git -C "$WT" push -q origin gh-pages
git worktree remove --force "$WT"
echo "Deployed $SHA to gh-pages"
