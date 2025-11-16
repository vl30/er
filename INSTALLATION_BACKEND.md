# Instalasi Backend - Cafe Acumalaka

## Persyaratan

- XAMPP (PHP 7.4+ dan MySQL)
- Browser modern

## Langkah Instalasi

### 1. Setup Database

1. Buka phpMyAdmin: `http://localhost/phpmyadmin`
2. Import file `database/schema.sql`
   - Klik tab "Import"
   - Pilih file `database/schema.sql`
   - Klik "Go"

Atau jalankan via command line:

```bash
mysql -u root -p < database/schema.sql
```

### 2. Konfigurasi Database

Edit file `api/config.php` jika perlu (default sudah sesuai untuk XAMPP):

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');  // Kosong untuk XAMPP default
define('DB_NAME', 'cafe_acumalaka');
```

### 3. Test API

Buka browser dan akses:

- `http://localhost/cafe/api/products.php` - Harus menampilkan JSON products
- `http://localhost/cafe/api/stats.php` - Harus menampilkan JSON stats

### 4. Default Login

**Admin:**

- Username: `admin`
- Password: `password`

**Barista:**

- Username: `barista1`, `barista2`, `barista3`
- Password: `password`

### 5. Akses Halaman

- Home: `http://localhost/cafe/index.html`
- Menu: `http://localhost/cafe/menu.html`
- Order: `http://localhost/cafe/pesan.html`
- Tracking: `http://localhost/cafe/lacak-pesanan.html`
- Kasir: `http://localhost/cafe/kasir.html`
- Admin: `http://localhost/cafe/admin.html`
- Barista: `http://localhost/cafe/barista.html`

## Troubleshooting

### API tidak berfungsi

1. Pastikan Apache dan MySQL berjalan di XAMPP
2. Cek error di browser console (F12)
3. Pastikan file `api/config.php` benar

### Database error

1. Pastikan database `cafe_acumalaka` sudah dibuat
2. Pastikan semua tabel sudah diimport
3. Cek kredensial database di `api/config.php`

### CORS Error

- File `api/config.php` sudah include CORS headers
- Pastikan mengakses via `http://localhost` bukan `file://`

## Catatan

- Semua gambar produk default menggunakan `/assets/img/products/contoh.jpg`
- Pastikan file gambar ada di folder tersebut
- Password default menggunakan bcrypt hash dari "password"
