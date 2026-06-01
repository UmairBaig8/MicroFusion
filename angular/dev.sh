#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BASE="$SCRIPT_DIR"

pkill -f "node server.js" 2>/dev/null || true
lsof -ti:4000 -ti:4101 -ti:4102 | xargs kill -9 2>/dev/null || true
sleep 1

echo "=== Building shared-lib ==="
cd "$BASE/shared-lib" && npm run build 2>&1 | tail -1

echo "=== Building mfe-dashboard ==="
cd "$BASE/mfe-dashboard" && npm run build -- --configuration=development 2>&1 | grep -E "complete|error|ERROR"

echo "=== Building mfe-settings ==="
cd "$BASE/mfe-settings" && npm run build -- --configuration=development 2>&1 | grep -E "complete|error|ERROR"

echo "=== Building shell ==="
cd "$BASE/shell" && npm run build -- --configuration=development 2>&1 | grep -E "complete|error|ERROR"

echo "=== Starting servers ==="
node "$BASE/server.js" "$BASE/shell/dist/shell/browser" 4000 &
node "$BASE/server.js" "$BASE/mfe-dashboard/dist/mfe-dashboard/browser" 4101 &
node "$BASE/server.js" "$BASE/mfe-settings/dist/mfe-settings/browser" 4102 &
sleep 2

echo ""
echo "Shell:  http://localhost:4000"
echo "Dash:   http://localhost:4101"
echo "Set:    http://localhost:4102"
echo ""
echo "Stop all: pkill -f 'node server.js'"
