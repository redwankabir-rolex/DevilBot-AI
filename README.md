# 😈 Lab of ROLEX — AI Coding Assistant

> **Lab of ROLEX** is a privacy-first AI coding assistant specialized in Kali Linux, security tools, and multi-language programming with real-time screen monitoring.

![Kali Linux](https://img.shields.io/badge/Kali-Linux-557C94?logo=kalilinux)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)
![License](https://img.shields.io/b(license-MIT-green)

---

## 🚀 Quick Start

### On Kali Linux
```bash
git clone https://github.com/redwankabir-rolex/DevilBot-AI.git
cd DevilBot-AI
chmod +x scripts/*.sh
sudo ./scripts/install-kali.sh
rolex  # Launch!
```

### On Any System
```bash
git clone https://github.com/redwankabir-rolex/DevilBot-AI.git
cd DevilBot-AI
npm install
npm run dev     # Development
npm run build   # Production build
```

If `node_modules` was copied from another operating system, remove it before
installing dependencies. Native packages such as Vite's bundler are
platform-specific:

```bash
rm -rf node_modules
npm ci
```

The provided `scripts/run.sh` and `scripts/build.sh` scripts detect stale
dependencies automatically and reinstall them for the current Linux
platform.

### Open in Browser
```
http://localhost:5173          # Dev server
http://localhost:4173          # Preview
http://127.0.0.1:8080/dist/   # Kali setup
```

---

## 🎯 Features

| Feature | Description |
|---------|-------------|
| 🐉 **Kali Linux** | 27+ tools with usage examples |
| 👁️ **Screen Monitor** | Real-time context-aware assistance |
| 📢 **Pop-up Notifications** | Toast feedback from screen detection |
| 🤖 **AI Models** | OpenRouter, Groq, Together AI + offline |
| 🐛 **Debug Engine** | 15+ error patterns with auto-fix |
| 💻 **20+ Languages** | Syntax highlighting & error detection |
| 🔒 **Privacy First** | All data local, no telemetry |
| 😈 **Devil Icon** | Draggable, animated, always on screen |

---

## 📁 Project Structure

```
lab-of-rolex/
├── src/
│   ├── App.tsx                    # Main app with "Lab of ROLEX" branding
│   ├── main.tsx                   # Entry point
│   ├── index.css                  # Custom theme & animations
│   ├── types.ts                   # TypeScript definitions
│   ├── components/
│   │   ├── DevilIcon.tsx          # Floating devil icon
│   │   ├── ChatPanel.tsx          # Chat interface
│   │   ├── MessageBubble.tsx      # Markdown message renderer
│   │   ├── CodeBlock.tsx          # Syntax highlighting
│   │   ├── ScreenMonitor.tsx      # Screen analysis
│   │   ├── NotificationToast.tsx  # Toast notifications
│   │   ├── Settings.tsx           # AI provider settings
│   │   └── SplashScreen.tsx     8  # "Lab of ROLEX" splash
│   ├── services/
│   │   └── ai.ts                  # AI integration
│   ├── data/
│   │   └── knowledge.ts           # Kali knowledge base
│   └── utils/
│       ├── cn.ts                   # Class utility
│       └── storage.ts             # Storage utility
├── scripts/
│   ├── install-kali.sh            # Kali Linux installer
│   ├── run.sh                     # Quick run
│   └── build.sh                   # Production build
├── docs/                          # Documentation
├── dist/                          # Production output
├── index.html                     # Entry HTML
├── package.json                   # Dependencies
├── tsconfig.json                  # TypeScript config
├── vite.config.ts                 # Vite config
├── Makefile                       # Build automation
└── README.md                      # This file
```

---

## 🔧 AI Provider Setup

### Built-in (No API Key)
Works offline with built-in Kali knowledge.

### OpenRouter (Free)
1. Get key at https://openrouter.ai/keys
2. Enter in Settings → API Key
3. Select model (Gemma 2 9B recommended)

### Groq (Free, Fastest)
1. Get key at https://console.groq.com/keys
2. Enter in Settings → API Key

### Together AI (Free)
1. Get key at https://api.together.xyz/settings/keys
2. Enter in Settings → API Key

---

## 🐉 Kali Tools Included

**Recon:** nmap, masscan, gobuster, nikto, whatweb, dnsrecon, theHarvester
**Exploitation:** sqlmap, metasploit, searchsploit, crackmapexec
**Password:** hydra, john, hashcat, hashid
**Wireless:** aircrack-ng, wifite
**Sniffing:** wireshark, tcpdump, bettercap
**Post-Exploit:** msfvenom
**Forensics:** volatility, binwalk
**Reverse Eng:** ghidra, radare2
**Stress:** slowloris

---

)## 🔒 Privacy

- ✅ All data stored locally in browser
- ✅ API keys never leave your device
- ✅ Screen content analyzed locally only
- ✅ No tracking, no telemetry
- ✅ One-click data deletion

---

## 📄 License

MIT License — Lab of ROLEX

---

The Kali installer and application do not use GitHub authentication. A GitHub
account is only needed if the repository itself is private; this public
repository can be cloned anonymously.

**Made by ROLEX** 🔥
