# ⚡ Quick Start Guide - Cafe Acumalaka

## 🚀 Get Started in 3 Minutes!

### Step 1: Setup XAMPP (30 seconds)

1. Open **XAMPP Control Panel**
2. Click **Start** on Apache
3. Wait for green indicator

### Step 2: Access Website (10 seconds)

Open browser and go to:
```
http://localhost/cafe/
```

### Step 3: Explore! (2 minutes)

✅ **You're ready!** Start exploring the website.

---

## 📱 Quick Tour

### 🏠 Landing Page
- Lihat hero section dengan animasi
- Scroll untuk melihat about & featured menu
- Klik "Explore Menu" atau "Order Now"

### 📖 Menu Page
- Browse 18+ menu items
- Filter by category
- Search menu
- Add items to cart
- View cart sidebar

### 🛒 Order Page
1. **Select Table** - Pilih meja yang tersedia
2. **Choose Items** - Tambah menu ke order
3. **Customize** - Atur temperature, sugar, milk, ice
4. **Confirm** - Input nama dan place order
5. **Get Order ID** - Simpan untuk tracking

### 📍 Track Order
- Input Order ID (contoh: ACM-20241026-001)
- Lihat real-time progress
- 5 stages: Received → Grinding → Brewing → Quality → Ready

### 💼 Kasir Dashboard
- View live statistics
- Create new orders
- Manage active orders
- Mark orders as ready/served
- Print receipts

---

## 🎯 Quick Actions

### Test Order Flow

```
1. Go to: http://localhost/cafe/pesan.html
2. Select: Table 1
3. Add: Acumalaka Signature (x2)
4. Customize: Hot, 100% sugar, Dairy milk
5. Name: "Test Customer"
6. Click: Place Order
7. Copy: Order ID
8. Go to: http://localhost/cafe/lacak-pesanan.html
9. Paste: Order ID
10. Track: Your order!
```

### Test Kasir

```
1. Go to: http://localhost/cafe/kasir.html
2. Select: Table 2
3. Name: "Walk-in Customer"
4. Click: Menu items to add
5. Customize: In modal
6. Click: Process Order
7. View: Active orders
8. Click: Mark as Ready
9. Click: Served
```

---

## 💡 Pro Tips

### Keyboard Shortcuts
- `Ctrl + K` - Focus search (in kasir)
- `Esc` - Close modals/sidebars

### LocalStorage Data
- Cart items saved automatically
- Orders persist in browser
- Clear: Browser DevTools → Application → LocalStorage

### Mobile Testing
1. Find your IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Access: `http://[YOUR-IP]/cafe/`
3. Example: `http://192.168.1.100/cafe/`

---

## 🐛 Quick Fixes

### Apache Won't Start?
```
1. Open XAMPP
2. Click Config → Apache → httpd.conf
3. Change: Listen 80 → Listen 8080
4. Restart Apache
5. Access: http://localhost:8080/cafe/
```

### Images Not Loading?
```
Images use placeholders by default.
To add real images:
1. Create: assets/img/products/
2. Add: [category]-[id].jpg
3. Example: signature-1.jpg
```

### Cart Not Working?
```
1. Open DevTools (F12)
2. Check Console for errors
3. Clear cache (Ctrl+Shift+Delete)
4. Reload page (Ctrl+R)
```

---

## 📚 Next Steps

### Customize Your Cafe

1. **Change Name**
   - Edit: All HTML files
   - Find: "Cafe Acumalaka"
   - Replace: "Your Cafe Name"

2. **Change Colors**
   - Edit: `assets/css/style.css`
   - Modify: `:root` variables
   ```css
   --primary-color: #YourColor;
   --secondary-color: #YourColor;
   ```

3. **Add Logo**
   - Replace: `assets/img/logo.svg`
   - Replace: `assets/img/favicon.svg`

4. **Add Products**
   - Edit: `assets/js/menu.js`
   - Modify: `menuData` array

### Add Backend (PHP)

See: `API_DOCUMENTATION.md` for complete guide

Basic steps:
1. Create database
2. Import schema
3. Create API endpoints
4. Update JavaScript to use API
5. Test integration

---

## 🆘 Need Help?

### Check Documentation
- 📖 **README.md** - Full documentation
- 🔧 **INSTALLATION.md** - Detailed setup
- 🔌 **API_DOCUMENTATION.md** - Backend guide
- 📝 **CHANGELOG.md** - Version history

### Common Issues

**Q: Website shows 404**
A: Check folder location: `c:/xampp1/htdocs/cafe/`

**Q: Styles not loading**
A: Check path: `assets/css/style.css` exists

**Q: JavaScript errors**
A: Open Console (F12), check error messages

**Q: LocalStorage full**
A: Clear old data in DevTools → Application

---

## ✅ Checklist

Before going live:

- [ ] Test all pages
- [ ] Test on mobile
- [ ] Add real images
- [ ] Add real video
- [ ] Customize colors
- [ ] Update cafe name
- [ ] Update contact info
- [ ] Test order flow
- [ ] Test tracking
- [ ] Test kasir dashboard
- [ ] Clear test data
- [ ] Backup files

---

## 🎉 You're All Set!

**Cafe Acumalaka is ready to serve! ☕**

Enjoy your modern coffee experience website!

---

**Questions?** Check the full documentation in README.md

**Created by:** Naufal Dzakwan
**Version:** 1.0.0
**Date:** October 26, 2024
