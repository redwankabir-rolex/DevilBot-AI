#!/bin/bash

set -euo pipefail

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$project_root"

platform="$(uname -s)-$(uname -m)"
lock_hash="$(sha256sum package-lock.json | awk '{print $1}')"
state_file="node_modules/.devilbot-dependencies"
current_state="${platform}|${lock_hash}"

needs_install=false
if [ ! -x "node_modules/.bin/vite" ]; then
    needs_install=true
elif [ ! -f "$state_file" ] || [ "$(cat "$state_file")" != "$current_state" ]; then
    needs_install=true
fi

if [ "$needs_install" = true ]; then
    if [ -d "node_modules" ]; then
        echo "[*] Replacing missing, incompatible, or stale dependencies..."
        rm -rf node_modules
    else
        echo "[*] Installing dependencies..."
    fi

    npm ci
    printf '%s\n' "$current_state" > "$state_file"
fi
