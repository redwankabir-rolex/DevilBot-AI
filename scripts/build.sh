#!/bin/bash
set -e
# Lab of ROLEX - Build for Production
# Usage: ./build.sh

echo "😈 Lab of ROLEX - Building..."
cd "$(dirname "$0")/.."

source "scripts/ensure-dependencies.sh"

echo "[*] Building production bundle..."
npm run build

echo ""
echo "[+] Build complete!"
echo "[+] Output: dist/index.html"
echo "[+] Size: $(du -h dist/index.html | cut -f1)"
echo "[+] To preview: npm run preview"
echo "[+] To serve: python3 -m http.server 8080 -d dist"
