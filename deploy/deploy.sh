#!/usr/bin/env bash
set -euo pipefail

# Skrip redeploy cepat di VPS (Caddy + PHP-FPM pool user wahyudev + SQLite)
# Jalankan dari root repo: bash deploy/deploy.sh

APP_DIR="${APP_DIR:-/var/www/wahyuputri.dev/app}"

echo "==> Pulling latest changes..."
cd "$APP_DIR"
git pull origin main

echo "==> Updating Laravel backend..."
cd "$APP_DIR/backend"
composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan storage:link || true
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "==> Building React frontend & syncing to backend/public..."
cd "$APP_DIR/frontend"
npm ci
npm run build

# Bersihkan aset Vite lama lalu salin hasil build ke backend/public (tanpa menyentuh index.php, .htaccess, storage)
rm -rf "$APP_DIR/backend/public/assets" "$APP_DIR/backend/public/projects" "$APP_DIR/backend/public/index.html"
cp -a "$APP_DIR/frontend/dist/." "$APP_DIR/backend/public/"

echo "==> Deploy selesai!"
