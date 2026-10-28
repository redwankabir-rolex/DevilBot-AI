#!/bin/bash
# Lab of ROLEX - Quick Run Script
# Usage: ./run.sh

echo "😈 Lab of ROLEX - Starting..."
cd "$(dirname "$0")/.."

source "scripts/ensure-dependencies.sh"

echo "[*] Starting development server..."
npm run dev -- --host 0.0.0.0 --port 5173
