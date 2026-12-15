.PHONY: help install dev build start lint clean package cpanel

APP_NAME := netzenbd-full-source
ZIP_FILE := $(APP_NAME).zip
PROD_ZIP := netzenbd-production.zip
PROD_TAR := netzenbd-production.tar.gz

help:
	@echo "Net Zen Bd - Full Source & Production Archive Targets"
	@echo "  make install   - Install all npm dependencies"
	@echo "  make dev       - Start development server on port 3000"
	@echo "  make build     - Build dist/ and update $(PROD_ZIP) & $(PROD_TAR)"
	@echo "  make start     - Run production Express + static server on port 3000"
	@echo "  make lint      - Run TypeScript type check"
	@echo "  make clean     - Remove dist/ and generated archives"
	@echo "  make package   - Build and create $(ZIP_FILE) full source archive"

install:
	npm install

dev:
	npm run dev

build:
	npm run build

start:
	NODE_ENV=production npm run start

lint:
	npm run lint

clean:
	npm run clean
	rm -f $(ZIP_FILE) $(PROD_ZIP) $(PROD_TAR)

package: build
	zip -r $(ZIP_FILE) . \
		-x "node_modules/*" \
		-x ".git/*" \
		-x ".env" \
		-x ".env.local" \
		-x ".env.*.local" \
		-x "$(ZIP_FILE)"
	@echo "Created $(ZIP_FILE)"

cpanel: build
	@echo "Updated $(PROD_ZIP) and $(PROD_TAR) for cPanel public_html/"
