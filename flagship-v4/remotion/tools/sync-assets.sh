#!/usr/bin/env bash
# Fills public/ (not committed): flagship-v3's own sync, then this film's badge. Read-only on every source.
set -euo pipefail
cd "$(dirname "$0")/.."
bash ../../flagship-v3/remotion/tools/sync-assets.sh
mkdir -p public; cp -r ../../flagship-v3/remotion/public/. public/
mkdir -p public/ach; cp ../assets/achievements/*.webp public/ach/
echo synced
