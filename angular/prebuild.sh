#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BASE="$SCRIPT_DIR"

echo "=== 1/4: shared-lib ==="
cd "$BASE/shared-lib" && npm run build 2>&1 | tail -1

echo "=== 2/4: mfe-dashboard ==="
cd "$BASE/mfe-dashboard" && npm run build -- --configuration=production 2>&1 | tail -1

echo "=== 3/4: mfe-settings ==="
cd "$BASE/mfe-settings" && npm run build -- --configuration=production 2>&1 | tail -1

echo "=== 4/5: angular shell UI ==="
cd "$BASE/shell" && npm run build -- --configuration=production 2>&1 | tail -1

echo "=== 5/5: Spring Boot JAR ==="
cd "$BASE/shell/api" && mvn package -DskipTests -q 2>&1 | tail -1

echo ""
echo "Pre-built artifacts ready. Now: docker compose up -d --build angular-shell angular-dashboard angular-settings"
