#!/usr/bin/env bash
# Start backend locally with hot reload (uses backend/.env)
set -e
cd "$(dirname "$0")/../backend"

if [ ! -f .env ]; then
  echo "backend/.env not found. Copy backend/.env.example -> backend/.env first."
  exit 1
fi

if [ ! -d ".venv" ]; then
  echo "Creating virtualenv..."
  python3 -m venv .venv
fi

source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

exec uvicorn server:app --host 0.0.0.0 --port 8001 --reload
