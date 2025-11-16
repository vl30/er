# 📦 Installation Guide - Cafe Acumalaka

## Prerequisites

Sebelum memulai, pastikan Anda memiliki:

- ✅ **XAMPP** (atau web server lain seperti WAMP, MAMP)
- ✅ **Web Browser Modern** (Chrome, Firefox, Safari, Edge)
- ✅ **Text Editor** (VS Code, Sublime Text, atau lainnya)

## 🚀 Quick Start

### 1. Download & Extract

```bash
# Clone repository atau download ZIP
git clone [repository-url] cafe

# Atau extract ZIP file ke folder htdocs
```

### 2. Setup XAMPP

1. **Buka XAMPP Control Panel**
2. **Start Apache** server
3. Pastikan Apache berjalan di port 80 (default)

### 3. Access Website

Buka browser dan akses:
```
http://localhost/cafe/
```

## 📁 Struktur Folder

Pastikan struktur folder seperti ini:

```
c:/xampp1/htdocs/cafe/
├── index.html
├── menu.html
├── pesan.html
├── lacak-pesanan.html
├── kasir.html
├── README.md
├── INSTALLATION.md
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   ├── animations.css
│   │   ├── kasir.css
│   │   ├── menu.css
│   │   ├── order.css
│   │   └── tracking.css
│   ├── js/
│   │   ├── main.js
│   │   ├── kasir.js
│   │   ├── menu.js
│   │   ├── order.js
│   │   └── tracking.js
│   ├── img/
│   │   ├── logo.svg
│   │   ├── favicon.svg
│   │   ├── founder.jpg (optional)
│   │   └── products/ (folder untuk gambar produk)
│   └── video/
│       └── coffee-pour.mp4 (optional)
```

## 🎨 Setup Assets (Optional)

### Gambar Produk

Jika Anda ingin menambahkan gambar produk asli:

1. Buat folder `assets/img/products/`
2. Tambahkan gambar dengan format: `[category]-[id].jpg`
   - Contoh: `signature-1.jpg`, `coffee-3.jpg`, `food-14.jpg`
3. Ukuran rekomendasi: 300x250px

### Video Hero

Untuk video background di hero section:

1. Download atau buat video espresso extraction
2. Simpan di `assets/video/coffee-pour.mp4`
3. Format: MP4, durasi 10-30 detik
4. Ukuran rekomendasi: 1920x1080px, < 5MB

## 🔧 Configuration

### 1. Ubah Nama Cafe (Optional)

Edit file `index.html`, `menu.html`, dll:
```html
<!-- Cari dan ganti -->
<span class="brand-text">Cafe Acumalaka</span>
<!-- Dengan nama cafe Anda -->
<span class="brand-text">Nama Cafe Anda</span>
```

### 2. Ubah Warna Brand

Edit `assets/css/style.css`:
```css
:root {
    --primary-color: #8B4513;    /* Warna utama */
    --secondary-color: #D2691E;  /* Warna sekunder */
    --accent-color: #F5F5DC;     /* Warna aksen */
}
```

### 3. Ubah Logo

Replace file:
- `assets/img/logo.svg` - Logo utama
- `assets/img/favicon.svg` - Favicon browser

## 🧪 Testing

### Test Checklist

- [ ] Landing page terbuka dengan benar
- [ ] Menu page menampilkan produk
- [ ] Order page bisa memilih meja
- [ ] Tracking page bisa mencari order
- [ ] Kasir dashboard berfungsi
- [ ] Cart system bekerja
- [ ] LocalStorage menyimpan data

### Browser Testing

Test di berbagai browser:
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

## 📱 Mobile Testing

### Menggunakan XAMPP di Mobile

1. **Cek IP Address komputer:**
   ```bash
   # Windows
   ipconfig
   
   # Mac/Linux
   ifconfig
   ```

2. **Akses dari mobile:**
   ```
   http://[IP-ADDRESS]/cafe/
   # Contoh: http://192.168.1.100/cafe/
   ```

3. **Pastikan firewall mengizinkan koneksi**

## 🐛 Troubleshooting

### Apache tidak bisa start

**Problem:** Port 80 sudah digunakan

**Solution:**
1. Buka XAMPP Config → Apache → httpd.conf
2. Ubah `Listen 80` menjadi `Listen 8080`
3. Restart Apache
4. Akses: `http://localhost:8080/cafe/`

### Gambar tidak muncul

**Problem:** Path gambar salah

**Solution:**
1. Periksa struktur folder `assets/img/`
2. Pastikan nama file sesuai
3. Gunakan placeholder jika gambar belum ada

### JavaScript tidak berfungsi

**Problem:** File JS tidak ter-load

**Solution:**
1. Buka Browser Console (F12)
2. Cek error di tab Console
3. Pastikan path file JS benar
4. Clear browser cache (Ctrl+Shift+Delete)

### LocalStorage tidak menyimpan

**Problem:** Browser blocking localStorage

**Solution:**
1. Pastikan menggunakan `http://` bukan `file://`
2. Enable cookies di browser
3. Gunakan Incognito/Private mode untuk test

## 🔐 Security Notes

### Untuk Production

Jika deploy ke production server:

1. **Ganti semua localhost URL**
2. **Enable HTTPS**
3. **Minify CSS & JS**
4. **Optimize images**
5. **Setup proper .htaccess**
6. **Enable CORS jika perlu**

### .htaccess Example

```apache
# Enable Gzip Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>

# Browser Caching
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
</IfModule>

# Security Headers
<IfModule mod_headers.c>
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "SAMEORIGIN"
    Header set X-XSS-Protection "1; mode=block"
</IfModule>
```

## 📊 Performance Optimization

### Optimize Images

```bash
# Menggunakan ImageMagick
convert input.jpg -quality 85 -resize 300x250 output.jpg

# Atau gunakan online tools:
# - TinyPNG.com
# - Squoosh.app
```

### Minify CSS & JS

```bash
# Menggunakan online tools:
# - cssminifier.com
# - javascript-minifier.com

# Atau menggunakan build tools
npm install -g clean-css-cli uglify-js
cleancss -o style.min.css style.css
uglifyjs main.js -o main.min.js
```

## 🆘 Support

Jika mengalami masalah:

1. **Check Console** - Buka Developer Tools (F12)
2. **Check Network** - Tab Network di DevTools
3. **Clear Cache** - Ctrl+Shift+Delete
4. **Restart Server** - Restart Apache di XAMPP

## 📚 Additional Resources

- [Bootstrap Documentation](https://getbootstrap.com/docs/5.3/)
- [Font Awesome Icons](https://fontawesome.com/icons)
- [XAMPP Documentation](https://www.apachefriends.org/docs/)
- [MDN Web Docs](https://developer.mozilla.org/)

## ✅ Post-Installation Checklist

- [ ] Website accessible via localhost
- [ ] All pages load correctly
- [ ] Navigation works
- [ ] Cart system functional
- [ ] Order system working
- [ ] Tracking system operational
- [ ] Kasir dashboard accessible
- [ ] Mobile responsive
- [ ] No console errors
- [ ] LocalStorage working

---

**Selamat! Website Cafe Acumalaka siap digunakan! ☕**

*Created with ❤️ by Naufal Dzakwan*
