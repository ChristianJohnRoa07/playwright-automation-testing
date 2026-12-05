#!/bin/bash
set -e

# Ensure dev user owns node_modules volume directory if mounted as root
if [ -d "$APP_HOME/node_modules" ]; then
  # If node_modules is owned by root, fix permissions if running with permission rights
  # or ensure ownership is granted
  sudo chown -R dev:devgroup "$APP_HOME/node_modules" 2>/dev/null || true
fi

# Check if Playwright browser binaries exist in the mounted volume
if [ -z "$(ls -A /ms-playwright 2>/dev/null)" ]; then
  echo "--> Playwright browsers not found in volume. Installing..."
  NODE_TLS_REJECT_UNAUTHORIZED=0 npx playwright install
else
  echo "--> Playwright browsers already installed in /ms-playwright. Skipping download."
fi

# Check if node_modules exist in the mounted volume
if [ ! -d "$APP_HOME/node_modules" ] || [ -z "$(ls -A $APP_HOME/node_modules 2>/dev/null)" ]; then
  echo "--> node_modules empty. Running npm install..."
  npm install
else
  echo "--> node_modules present. Skipping npm install."
fi

# Execute CMD
exec "$@"