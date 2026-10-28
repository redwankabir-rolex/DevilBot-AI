#!/bin/bash

set -e

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$project_root"

platform="$(uname -s)-$(uname -m)"
platform_file="node_modules/.devilbot-platform"

if [ ! -x "node_modules/.bin/vite" ] || [ ! -f "$platform_file" ] || [ "$(cat "$platform_file")" != "$platform" ]; then
    if [ -d "node_modules" ]; then
        echo "[*] Replacing dependencies built for a different platform..."
        rm -rf node_modules
    else
        echo "[*] Installing dependencies..."
    fi

    npm ci
    printf '%s\n' "$platform" > "$platform_file"
fi
