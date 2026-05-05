#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

required_major=22
required_minor=11
node_version="$(node -v 2>/dev/null || echo 'v0.0.0')"
node_version="${node_version#v}"
major="${node_version%%.*}"
rest="${node_version#*.}"
minor="${rest%%.*}"

if [[ "$major" -lt "$required_major" ]] || { [[ "$major" -eq "$required_major" ]] && [[ "$minor" -lt "$required_minor" ]]; }; then
	echo "✗ Node ${required_major}.${required_minor}+ required (found v${node_version})." >&2
	echo "  Install via nvm:  nvm install $(cat .nvmrc) && nvm use" >&2
	exit 1
fi

if [[ ! -f .env ]]; then
	cp .env.example .env
	echo "✓ Created .env from .env.example — fill in SHOPIFY_STORE_DOMAIN and SHOPIFY_ACCESS_TOKEN before running."
else
	echo "• .env already present, skipping copy."
fi

echo "→ Installing dependencies..."
npm install

echo "→ Running typecheck..."
npm run typecheck

cat <<EOF

✓ Bootstrap complete.

Next:
  1. Edit .env with your Shopify credentials.
  2. npm run dev
  3. Open http://localhost:3000/docs

EOF
