#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../frontend"

if [ ! -f .env ]; then
  echo "frontend/.env not found. Copy frontend/.env.example -> frontend/.env first."
  exit 1
fi

if ! command -v yarn >/dev/null 2>&1; then
  echo "yarn not found. Install: npm install -g yarn"
  exit 1
fi

yarn install
exec yarn start
