#!/bin/bash
# ============================================================
# Lab of ROLEX - Kali Linux Installation Script
# ============================================================
# Run: chmod +x install-kali.sh && sudo ./install-kali.sh
# ============================================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
GOLD='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${RED}"
echo "  ╔═══════════════════════════════════════╗"
echo "  ║       😈  Lab of ROLEX  😈            ║"
echo "  ║    AI Coding Assistant for Kali       ║"
echo "  ╚═══════════════════════════════════════╝"
echo -e "${NC}"

echo -e "${GREEN}[+] Checking Kali Linux environment...${NC}"
if ! grep -qi "kali" /etc/os-release 2>/dev/null; then
    echo -e "${GOLD}[!] Warning: This script is designed for Kali Linux.${NC}"
    echo -e "${GOLD}[!] Continuing anyway...${NC}"
fi

echo -e "${GREEN}[+] Installing Node.js and npm...${NC}"
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
    sudo apt-get install -y nodejs
fi
echo -e "  Node: $(node --version)"
echo -e "  npm: $(npm --version)"

echo -e "${GREEN}[+] Installing project dependencies...${NC}"
source "scripts/ensure-dependencies.sh"

echo -e "${GREEN}[+] Building project...${NC}"
npm run build

echo -e "${GREEN}[+] Creating desktop shortcut...${NC}"
DESKTOP_FILE="/usr/share/applications/lab-of-rolex.desktop"
sudo tee "$DESKTOP_FILE" > /dev/null << 'EOF'
[Desktop Entry]
Name=Lab of ROLEX
Comment=AI Coding Assistant for Kali Linux
Exec=xdg-open /opt/lab-of-rolex/dist/index.html
Icon=utilities-terminal
Type=Application
Categories=Development;Security;
Terminal=false
EOF
sudo chmod +x "$DESKTOP_FILE"

echo -e "${GREEN}[+] Installing to /opt/lab-of-rolex/...${NC}"
sudo rm -rf /opt/lab-of-rolex
sudo mkdir -p /opt/lab-of-rolex
sudo cp -r . /opt/lab-of-rolex/

echo -e "${GREEN}[+] Setting up local web server...${NC}"
sudo apt-get install -y python3 2>/dev/null || true

echo -e "${GREEN}[+] Creating launcher script...${NC}"
sudo tee /usr/local/bin/rolex > /dev/null << 'LAUNCH'
#!/bin/bash
echo "😈 Starting Lab of ROLEX..."
cd /opt/lab-of-rolex
python3 -m http.server 8080 --bind 127.0.0.1 &
SERVER_PID=$!
sleep 1
xdg-open http://127.0.0.1:8080/dist/index.html 2>/dev/null || \
    firefox http://127.0.0.1:8080/dist/index.html 2>/dev/null &
echo "Lab of ROLEX running at http://127.0.0.1:8080/dist/index.html"
echo "Press Ctrl+C to stop"
wait $SERVER_PID
LAUNCH
sudo chmod +x /usr/local/bin/rolex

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
echo -e "  ${GOLD}http://127.0.0.1:8080/dist/index.html${NC}"
echo ""
echo -e "${RED}😈 Lab of ROLEX is ready!${NC}"
echo -e "${GOLD}═════════════════════════════════════════${NC}"
