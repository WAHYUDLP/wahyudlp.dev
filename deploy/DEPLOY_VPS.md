# Panduan Deploy ke VPS Ubuntu (Nginx + PHP-FPM + MariaDB/MySQL)

Panduan ini menyiapkan website portofolio full-stack (`backend/` Laravel + `frontend/` React) langsung di **VPS Ubuntu 22.04 / 24.04 LTS** menggunakan **Nginx + PHP-FPM** tanpa Docker (ringan dan stabil bahkan untuk VPS 1–2 GB RAM).

---

## 1. Persiapan Server & Paket Dasar

Login ke VPS via SSH, lalu install paket yang dibutuhkan:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl unzip nginx mariadb-server certbot python3-certbot-nginx ufw

# Install PHP 8.3 (atau 8.4) + ekstensi Laravel & MySQL/PostgreSQL
sudo add-apt-repository ppa:ondrej/php -y
sudo apt update
sudo apt install -y php8.3-fpm php8.3-cli php8.3-mysql php8.3-pgsql php8.3-mbstring \
  php8.3-xml php8.3-curl php8.3-zip php8.3-gd php8.3-bcmath php8.3-fileinfo

# Install Composer
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer

# Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

---

## 2. Firewall (UFW)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

---

## 3. Setup Database MariaDB / MySQL di VPS

```bash
sudo mysql_secure_installation
sudo mysql -u root -p
```

Di dalam shell MySQL, buat database dan user khusus aplikasi:

```sql
CREATE DATABASE portfolio_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'portfolio_user'@'127.0.0.1' IDENTIFIED BY 'GANTI_PASSWORD_KUAT_ANDA';
GRANT ALL PRIVILEGES ON portfolio_prod.* TO 'portfolio_user'@'127.0.0.1';
FLUSH PRIVILEGES;
EXIT;
```

> **Catatan (Opsional PostgreSQL / Supabase):** Jika ingin memakai PostgreSQL, cukup isi `DB_CONNECTION=pgsql` beserta kredensial host/port/password pada `backend/.env` tanpa perlu menyalakan MariaDB.

---

## 4. Clone Repository & Konfigurasi Backend Laravel

```bash
sudo mkdir -p /var/www/portfolio-baru
sudo chown -R $USER:$USER /var/www/portfolio-baru
git clone https://github.com/WAHYUDLP/portfolio-baru.git /var/www/portfolio-baru

cd /var/www/portfolio-baru/backend
cp .env.example .env
nano .env
```

Pastikan pengaturan produksi di `backend/.env`:
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://domainkamu.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=portfolio_prod
DB_USERNAME=portfolio_user
DB_PASSWORD=GANTI_PASSWORD_KUAT_ANDA

FRONTEND_URL=https://domainkamu.com
CORS_ALLOWED_ORIGINS=https://domainkamu.com,https://www.domainkamu.com
SANCTUM_STATEFUL_DOMAINS=domainkamu.com,www.domainkamu.com
MAX_VIDEO_UPLOAD_KB=102400

ADMIN_EMAIL=admin@domainkamu.com
ADMIN_PASSWORD=GANTI_PASSWORD_ADMIN_KUAT
```

Install dependensi, generate key, migrasi, seeder, dan link storage:

```bash
composer install --no-dev --optimize-autoloader
php artisan key:generate
php artisan storage:link
php artisan migrate --force --seed
php artisan config:cache
php artisan route:cache
php artisan view:cache

sudo chown -R www-data:www-data storage bootstrap/cache
sudo chmod -R 775 storage bootstrap/cache
```

---

## 5. Build Frontend React

```bash
cd /var/www/portfolio-baru/frontend
cp .env.example .env
# Di produksi same-origin Nginx, biarkan VITE_API_BASE_URL kosong
npm ci
npm run build
```

---

## 6. Konfigurasi PHP-FPM & Nginx

1. **Naikkan batas upload PHP-FPM (untuk upload video demo)**:
   ```bash
   sudo cp /var/www/portfolio-baru/deploy/php-fpm-uploads.ini /etc/php/8.3/fpm/conf.d/99-portfolio-uploads.ini
   sudo systemctl reload php8.3-fpm
   ```

2. **Pasang konfigurasi Nginx**:
   ```bash
   sudo cp /var/www/portfolio-baru/deploy/nginx.conf.example /etc/nginx/sites-available/portfolio
   sudo nano /etc/nginx/sites-available/portfolio
   # Ganti domainkamu.com & versi php8.3-fpm.sock jika berbeda

   sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
   sudo rm -f /etc/nginx/sites-enabled/default
   sudo nginx -t
   sudo systemctl reload nginx
   ```

3. **Pasang SSL Gratis (HTTPS Let's Encrypt)**:
   ```bash
   sudo certbot --nginx -d domainkamu.com -d www.domainkamu.com
   ```

---

## 7. Update / Redeploy Selanjutnya

Setelah ada perubahan kode baru di GitHub, cukup jalankan:

```bash
cd /var/www/portfolio-baru
bash deploy/deploy.sh
```
