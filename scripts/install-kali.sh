#!/bin/bash
# ============================================================
# Lab of ROLEX - Kali Linux Installation Script
# ============================================================
# Run: chmod +x scripts/install-kali.sh && ./scripts/install-kali.sh
# ============================================================

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
GOLD='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m'

if [ "$(id -u)" -eq 0 ]; then
    echo -e "${RED}[!] Do not run this script with sudo or as root.${NC}"
    echo -e "${GOLD}[!] Run it as your normal user: ./scripts/install-kali.sh${NC}"
    exit 1
fi

echo -e "${RED}"
echo "  ╔═══════════════════════════════════════╗"
echo "  ║       😈  Lab of ROLEX  😈            ║"
echo "  ║    AI Coding Assistant for Kali       ║"
echo "  ╚═══════════════════════════════════════╝"
echo -e "${NC}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

echo -e "${GREEN}[+] Checking Kali Linux environment...${NC}"
if ! grep -qi "kali" /etc/os-release 2>/dev/null; then
    echo -e "${GOLD}[!] Warning: This script is designed for Kali Linux.${NC}"
    echo -e "${GOLD}[!] Continuing anyway...${NC}"
fi

echo -e "${GREEN}[+] Ensuring Node.js and npm are available...${NC}"
node_supported=false
if command -v node >/dev/null 2>&1; then
    node_version="$(node --version)"
    node_major="${node_version#v}"
    node_major="${node_major%%.*}"
    node_minor="$(node -p 'process.versions.node.split(".")[1]' 2>/dev/null || echo 0)"

    if [ "$node_major" -ge 24 ] || \
       { [ "$node_major" -eq 22 ] && [ "$node_minor" -ge 12 ]; } || \
       { [ "$node_major" -eq 20 ] && [ "$node_minor" -ge 19 ]; }; then
        node_supported=true
    fi
fi

if [ "$node_supported" != true ]; then
    echo -e "${GOLD}[!] Installing a compatible Node.js 20.x release...${NC}"
    sudo apt-get update
    sudo apt-get install -y curl ca-certificates
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
    sudo apt-get install -y nodejs
fi

echo -e "  Node: $(node --version)"
echo -e "  npm: $(npm --version)"

echo -e "${GREEN}[+] Installing project dependencies...${NC}"
source "$SCRIPT_DIR/ensure-dependencies.sh"

echo -e "${GREEN}[+] Building project...${NC}"
npm run build

if [ ! -f "$PROJECT_ROOT/dist/index.html" ]; then
    echo -e "${RED}[!] Build completed but dist/index.html is missing.${NC}"
    exit 1
fi

echo -e "${GREEN}[+] Installing to /opt/lab-of-rolex/...${NC}"
sudo rm -rf /opt/lab-of-rolex
sudo mkdir -p /opt/lab-of-rolex
sudo cp -a "$PROJECT_ROOT/dist/." /opt/lab-of-rolex/

echo -e "${GREEN}[+] Setting up local web server...${NC}"
if ! command -v python3 >/dev/null 2>&1; then
    sudo apt-get update
    sudo apt-get install -y python3
fi
if ! python3 --version >/dev/null 2>&1; then
    echo -e "${RED}[!] Python 3 is not usable after installation.${NC}"
    exit 1
fi

echo -e "${GREEN}[+] Creating launcher script...${NC}"
sudo tee /usr/local/bin/rolex >/dev/null <<'LAUNCH'
#!/bin/bash
set -euo pipefail

PORT=8080
URL="http://127.0.0.1:${PORT}/index.html"

echo "😈 Starting Lab of ROLEX..."

if command -v curl >/dev/null 2>&1 && curl -fsS --max-time 1 "${URL}" >/dev/null 2>&1; then
    echo "Lab of ROLEX is already running at ${URL}"
    if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "${URL}" >/dev/null 2>&1 &
    elif command -v firefox >/dev/null 2>&1; then
        firefox "${URL}" >/dev/null 2>&1 &
    fi
    exit 0
fi

cd /opt/lab-of-rolex
python3 -m http.server "$PORT" --bind 127.0.0.1 >/tmp/lab-of-rolex.log 2>&1 &
SERVER_PID=$!

cleanup() {
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

sleep 1
if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    echo "[!] Failed to start the local server. See /tmp/lab-of-rolex.log" >&2
    exit 1
fi

if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "${URL}" >/dev/null 2>&1 &
elif command -v firefox >/dev/null 2>&1; then
    firefox "${URL}" >/dev/null 2>&1 &
else
    echo "[!] No supported browser launcher found." >&2
fi

echo "Lab of ROLEX running at ${URL}"
echo "Press Ctrl+C to stop"
wait "$SERVER_PID"
LAUNCH
sudo chmod 0755 /usr/local/bin/rolex

echo -e "${GREEN}[+] Creating desktop shortcut...${NC}"
DESKTOP_FILE="/usr/share/applications/lab-of-rolex.desktop"
sudo tee "$DESKTOP_FILE" >/dev/null <<'EOF'
[Desktop Entry]
Name=Lab of ROLEX
Comment=AI Coding Assistant for Kali Linux
Exec=/usr/local/bin/rolex
Icon=utilities-terminal
Type=Application
Categories=Development;Security;
Terminal=true
EOF
sudo chmod 0755 "$DESKTOP_FILE"

echo ""
echo -e "${GOLD}═════════════════════════════════════════${NC}"
echo -e "${GREEN}[+] Installation Complete!${NC}"
echo ""
echo -e "${BLUE}To launch Lab of ROLEX:${NC}"
echo -e "  ${GOLD}rolex${NC}           (start server & open browser)"
echo -e "  ${GOLD}npm run dev${NC}     (development mode with hot reload)"
echo -e "  ${GOLD}npm run preview${NC}  (preview production build)"
echo ""
echo -e "${BLUE}Open in browser:${NC}"
echo -e "  ${GOLD}http://127.0.0.1:8080/index.html${NC}"
echo ""
echo -e "${RED}😈 Lab of ROLEX is ready!${NC}"
echo -e "${GOLD}═════════════════════════════════════════${NC}"
