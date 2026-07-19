#!/usr/bin/env bash
set -euo pipefail

if ! command -v node &> /dev/null; then
  echo "ERROR: Node.js is not installed."
  echo "Install Node.js (v18 or later) from https://nodejs.org/ then press Enter to continue."
  read -r
  if ! command -v node &> /dev/null; then
    echo "Node.js still not detected. Exiting."
    exit 1
  fi
fi

NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "ERROR: Node.js v18+ required (detected v$(node -v | sed 's/v//'))."
  echo "Install a newer version from https://nodejs.org/ then press Enter to continue."
  read -r
  NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
  if [ "$NODE_VERSION" -lt 18 ]; then
    echo "Node.js v18+ still not detected. Exiting."
    exit 1
  fi
fi

if ! command -v pm2 &> /dev/null; then
  echo "=== Installing PM2 ==="
  npm install -g pm2
fi

echo "=== Installing dependencies ==="
npm install

echo "=== Generating Prisma client ==="
npx prisma generate

echo "=== Pushing schema to database ==="
npx prisma db push

echo ""
echo "=== Setup complete ==="
echo ""
echo "To run in development (hot-reload):"
echo "  npx next dev"
echo ""
echo "To run in production:"
echo "  npm run build && pm2 restart my-assistant-app"
