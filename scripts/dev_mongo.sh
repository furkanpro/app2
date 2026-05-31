#!/usr/bin/env bash
# Quick way to spin up just MongoDB locally via Docker (no full compose).
set -e
if ! command -v docker >/dev/null 2>&1; then
  echo "Docker not installed. Either install MongoDB Community or Docker."
  exit 1
fi
docker rm -f finasist-mongo >/dev/null 2>&1 || true
docker run -d --name finasist-mongo -p 27017:27017 -v finasist_mongo_data:/data/db mongo:7
echo "MongoDB running on mongodb://localhost:27017 (volume: finasist_mongo_data)"
