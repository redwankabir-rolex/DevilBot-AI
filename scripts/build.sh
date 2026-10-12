#!/bin/bash
# Lab of ROLEX - Build for Production
# Usage: ./build.sh

echo "😈 Lab of ROLEX - Building..."
cd "$(dirname "$0")/.."

if [ ! -d "node_modules" ]; then
    echo "[*] Installing dependencies..."
    npm install
fi

echo "[*] Building production bundle..."
npm run build

echo ""
echo "[+] Build complete!"
echo "[+] Output: dist/index.html"
echo "[+] Size: $(du -h dist/index.html | cut -f1)"
echo "[+] To preview: npm run preview"
echo "[+] To serve: python3 -m http.server 8080 -d dist"
