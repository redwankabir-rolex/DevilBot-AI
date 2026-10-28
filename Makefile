# Lab of ROLEX - Makefile
# Usage: make <command>

.PHONY: install dev build preview clean run-kali

install:
	./scripts/ensure-dependencies.sh

dev:
	./scripts/run.sh

build:
	./scripts/build.sh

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
