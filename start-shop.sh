#!/bin/sh
# Starts the database and API, and lets a USB-connected phone or emulator reach it. Admin: http://localhost:4000/admin
set -e
cd "$(dirname "$0")"
[ -f .env ] || { echo "Copy .env.example to .env and fill in the passwords first."; exit 1; }
docker compose up -d --wait
cd services/api
[ -d node_modules ] || npm ci
npm run build
npm run db
ADB="${ANDROID_HOME:-$HOME/Android/Sdk}/platform-tools/adb"
for device in $("$ADB" devices 2>/dev/null | awk '$2=="device"{print $1}'); do "$ADB" -s "$device" reverse tcp:4000 tcp:4000 >/dev/null; done
exec npm start
