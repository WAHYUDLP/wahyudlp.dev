#!/usr/bin/env bash
set -euo pipefail

# Skrip redeploy cepat di VPS Ubuntu
# Jalankan dari root repo: bash deploy/deploy.sh

APP_DIR="${APP_DIR:-/var/www/portfolio-baru}"
PHP_FPM_SERVICE="${PHP_FPM_SERVICE:-php8.3-fpm}"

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

echo "==> Building React frontend..."
cd "$APP_DIR/frontend"
npm ci
npm run build

echo "==> Fixing storage permissions & reloading services..."
sudo chown -R www-data:www-data "$APP_DIR/backend/storage" "$APP_DIR/backend/bootstrap/cache"
sudo chmod -R 775 "$APP_DIR/backend/storage" "$APP_DIR/backend/bootstrap/cache"
sudo systemctl reload "$PHP_FPM_SERVICE"
sudo systemctl reload nginx

echo "==> Deploy selesai!"
