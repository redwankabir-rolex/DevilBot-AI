# Lab of ROLEX - Makefile
# Usage: make <command>

.PHONY: install dev build preview clean run-kali

install:
	npm install

dev:
	npm run dev

build:
	npm run build

preview:
	npm run preview

clean:
	rm -rf node_modules dist .vite

run-kali:
	chmod +x scripts/install-kali.sh
	sudo ./scripts/install-kali.sh

serve:
	python3 -m http.server 8080 --directory dist

all: install build
