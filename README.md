# ☕ Cafe Acumalaka - Modern Coffee Experience

**Created by: Naufal Dzakwan**

## 🎯 Project Overview

Cafe Acumalaka adalah website cafe modern dengan sistem pemesanan online yang lengkap, dirancang dengan brand identity yang kuat dan user experience yang exceptional.

## ✨ Features

### 🏠 Landing Page (index.html)
- Hero section dengan video background
- Animasi particles coffee beans
- Live cafe status (customer count, special menu, clock)
- About section dengan founder highlight
- Featured menu showcase
- Statistics counter animation
- Responsive design untuk semua device

### 📱 Menu Page (menu.html)
- Product cards dengan hover effects
- Category filtering (Signature, Manual Brew, Sweet, Food)
- Search functionality
- Add to cart dengan animasi
- Product badges (Best Seller, New, Hot)
- Responsive grid layout

### 🛒 Order Page (pesan.html)
- **Step 1:** Interactive table selection dengan status real-time
- **Step 2:** Menu selection dengan kategori
- **Step 3:** Customization (temperature, sugar level, milk type, ice level)
- **Step 4:** Order confirmation dengan special instructions
- Multi-step progress indicator
- Sticky order summary sidebar
- Session duration selection (Quick Coffee / Work Session)

### 📍 Tracking Page (lacak-pesanan.html)
- Real-time order tracking
- Production timeline dengan 5 stages:
  - Order Received
  - Bean Grinding
  - Brewing
  - Quality Check
  - Ready to Serve
- Live progress bar dengan animasi
- Countdown timer untuk estimated ready time
- Barista information
- Order details dengan customization

### 💼 Kasir Dashboard (kasir.html)
- Professional POS interface
- Quick order templates
- Real-time statistics (orders, revenue)
- Menu grid dengan category filters
- Order customization modal
- Active orders management
- Keyboard shortcuts (Ctrl+K untuk search)
- Print receipt functionality
- Table management
- Bulk operations support

## 🎨 Design System

### Color Palette
```css
--primary-color: #8B4513 (Saddle Brown)
--secondary-color: #D2691E (Chocolate)
--accent-color: #F5F5DC (Beige)
--dark-gray: #2F2F2F
--pure-white: #FFFFFF
--success-color: #228B22 (Forest Green)
```

### Typography
- **Headings:** 'Playfair Display' - Elegant serif
- **Body:** 'Inter' - Clean sans-serif

## 🛠️ Tech Stack

### Frontend Framework
- **Bootstrap 5.3.0** - Responsive layout & components
- **Font Awesome 6.4.0** - Icons
- **Google Fonts** - Typography

### JavaScript Libraries
- **jQuery 3.7.0** - DOM manipulation
- **Particles.js** - Coffee beans animation
- **AOS (Animate On Scroll)** - Scroll animations
- **GSAP** - Advanced animations
- **SweetAlert2** - Beautiful alerts
- **Chart.js** - Analytics (kasir dashboard)

### CSS Features
- CSS Variables untuk theming
- Flexbox & Grid layouts
- Custom animations & transitions
- Responsive breakpoints
- Print styles untuk receipt

## 📁 Project Structure

```
cafe/
├── index.html              # Landing page
├── menu.html               # Menu catalog
├── pesan.html             # Order page
├── lacak-pesanan.html     # Order tracking
├── kasir.html             # Cashier dashboard
├── assets/
│   ├── css/
│   │   ├── style.css      # Main styles
│   │   ├── kasir.css      # Kasir styles
│   │   ├── order.css      # Order page styles
│   │   └── tracking.css   # Tracking styles
│   ├── js/
│   │   ├── main.js        # Main JavaScript
│   │   ├── kasir.js       # Kasir functionality
│   │   ├── order.js       # Order logic
│   │   └── tracking.js    # Tracking logic
│   ├── img/
│   │   ├── logo.svg       # Cafe logo
│   │   ├── favicon.svg    # Favicon
│   │   └── products/      # Product images
│   └── video/
│       └── coffee-pour.mp4 # Hero video
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Web server (Apache/Nginx) atau XAMPP
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone atau download project ke folder htdocs**
   ```bash
   cd c:/xampp1/htdocs/
   git clone [repository-url] cafe
   ```

2. **Start XAMPP Apache server**

3. **Buka browser dan akses**
   ```
   http://localhost/cafe/
   ```

### Development

Untuk development, Anda bisa langsung edit file HTML, CSS, dan JavaScript. Browser akan auto-reload saat file disimpan.

## 🎯 Key Features Explained

### 1. Real-time Order Management
- Orders disimpan di localStorage
- Status updates otomatis
- Live progress tracking

### 2. Customization System
- Temperature (Hot/Iced)
- Sugar level (0%, 25%, 50%, 75%, 100%)
- Milk type (Dairy, Oat, Almond, Soy)
- Ice level (No Ice, Less, Normal, Extra)
- Quantity selector

### 3. Kasir Dashboard
- Quick order processing
- Template orders untuk popular combinations
- Real-time active orders display
- Today's statistics tracking
- Print receipt functionality

### 4. Responsive Design
- Mobile-first approach
- Tablet optimization
- Desktop enhancement
- Touch-friendly interfaces

## 🎨 Customization

### Mengubah Warna Brand
Edit file `assets/css/style.css`:
```css
:root {
    --primary-color: #YourColor;
    --secondary-color: #YourColor;
}
```

### Menambah Menu Items
Edit array `menuData` di `assets/js/kasir.js` atau `assets/js/order.js`:
```javascript
const menuData = [
    { id: 1, name: 'Item Name', price: 35000, category: 'coffee', icon: '☕' }
];
```

### Mengubah Logo
Replace file `assets/img/logo.svg` dengan logo Anda sendiri.

## 📱 Browser Support

- ✅ Chrome (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Edge (Latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🔧 Backend Integration (Future)

Project ini siap untuk integrasi dengan PHP backend. Struktur data sudah dirancang untuk mudah dihubungkan dengan database:

### Endpoints yang dibutuhkan:
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id` - Update order status
- `GET /api/menu` - Get menu items
- `GET /api/tables` - Get table availability
- `GET /api/stats` - Get daily statistics

## 📊 Performance

- Lighthouse Score Target: 90+
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3.5s
- Optimized images & assets
- Lazy loading implemented
- Minified CSS & JS (production)

## 🎓 Learning Resources

Project ini menggunakan best practices:
- Semantic HTML5
- BEM CSS methodology
- ES6+ JavaScript
- Mobile-first responsive design
- Accessibility (ARIA labels)
- SEO optimization

## 👨‍💻 Developer

**Naufal Dzakwan**
- Founder & Developer of Cafe Acumalaka
- Modern Coffee Experience

## 📄 License

This project is created for Cafe Acumalaka.
All rights reserved © 2024 Naufal Dzakwan

## 🙏 Credits

- Bootstrap Team
- Font Awesome
- Google Fonts
- Particles.js
- AOS Library
- GSAP Animation
- SweetAlert2

---

**Made with ❤️ and ☕ by Naufal Dzakwan**

*"Perjalanan kopi terbaik dari biji ke cangkir"*
