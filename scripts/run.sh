#!/bin/bash
# Lab of ROLEX - Quick Run Script
# Usage: ./run.sh

echo "😈 Lab of ROLEX - Starting..."
cd "$(dirname "$0")/.."

if [ ! -d "node_modules" ]; then
    echo "[*] Installing dependencies..."
    npm install
fi

echo "[*] Starting development server..."
npx vite --host 0.0.0.0 --port 5173
