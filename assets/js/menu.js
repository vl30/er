/**
 * MENU PAGE - JAVASCRIPT
 * Cafe Acumalaka by Naufal Dzakwan
 */

(function () {
	'use strict';

	// Menu Data (loaded from API)
	let menuData = [];
	let cart = [];
	let currentCategory = 'all';
	let isLoading = false;

	// Initialize
	async function init() {
		loadCart();
		setupEventListeners();
		updateCartUI();

		// Load menu from API
		await loadMenuFromAPI();

		if (typeof AOS !== 'undefined') {
			AOS.init({
				duration: 800,
				once: false,
			});
		}
	}

	// Load Menu from API
	async function loadMenuFromAPI() {
		const menuGrid = document.getElementById('menuGrid');
		if (!menuGrid) return;

		isLoading = true;
		menuGrid.innerHTML = '<div class="col-12 text-center py-5"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div><p class="mt-3">Memuat menu...</p></div>';

		try {
			const response = await fetch('api/products.php');
			const data = await response.json();

			if (data.products && Array.isArray(data.products)) {
				menuData = data.products.map((item) => ({
					id: parseInt(item.id),
					name: item.name,
					price: parseFloat(item.price),
					category: item.category,
					badge: item.badge || null,
					desc: item.description || '',
					temp: item.temp || 'both',
					image: item.image || '/assets/img/products/contoh.jpg',
				}));

				renderMenu();
			} else {
				throw new Error('Invalid response format');
			}
		} catch (error) {
			console.error('Error loading menu:', error);
			menuGrid.innerHTML = `
                <div class="col-12 menu-empty">
                    <i class="fas fa-exclamation-triangle text-warning"></i>
                    <h4>Gagal memuat menu</h4>
                    <p>Silakan refresh halaman atau hubungi admin</p>
                    <button class="btn btn-primary mt-3" onclick="location.reload()">Refresh</button>
                </div>
            `;
		} finally {
			isLoading = false;
		}
	}

	// Load Cart from localStorage
	function loadCart() {
		const savedCart = localStorage.getItem('acumalaka_cart');
		if (savedCart) {
			cart = JSON.parse(savedCart);
		}
	}

	// Save Cart to localStorage
	function saveCart() {
		localStorage.setItem('acumalaka_cart', JSON.stringify(cart));
	}

	// Render Menu
	function renderMenu(category = 'all', searchTerm = '') {
		const menuGrid = document.getElementById('menuGrid');
		if (!menuGrid) return;

		menuGrid.innerHTML = '';

		let filteredMenu = category === 'all' ? menuData : menuData.filter((item) => item.category === category);

		if (searchTerm) {
			filteredMenu = filteredMenu.filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.desc.toLowerCase().includes(searchTerm.toLowerCase()));
		}

		if (filteredMenu.length === 0) {
			menuGrid.innerHTML = `
                <div class="col-12 menu-empty">
                    <i class="fas fa-search"></i>
                    <h4>No items found</h4>
                    <p>Try adjusting your search or filter</p>
                </div>
            `;
			return;
		}

		filteredMenu.forEach((item, index) => {
			const menuItem = createMenuItemCard(item, index);
			menuGrid.appendChild(menuItem);
		});
	}

	// Create Menu Item Card
	function createMenuItemCard(item, index) {
		const col = document.createElement('div');
		col.className = 'col-lg-3 col-md-4 col-sm-6 menu-item';
		col.setAttribute('data-aos', 'fade-up');
		col.setAttribute('data-aos-delay', (index % 4) * 100);

		const badgeHTML = item.badge
			? `
            <div class="product-badges">
                <span class="badge-${item.badge}">
                    <i class="fas fa-${item.badge === 'best-seller' ? 'star' : item.badge === 'new' ? 'sparkles' : 'fire'}"></i>
                    ${item.badge === 'best-seller' ? 'Best Seller' : item.badge === 'new' ? 'New' : 'Hot'}
                </span>
            </div>
        `
			: '';

		const tempHTML = item.temp
			? `
            <div class="product-meta">
                <span class="product-temp">
                    ${item.temp === 'both' ? '<i class="fas fa-fire"></i> Hot <i class="fas fa-snowflake ms-2"></i> Iced' : item.temp === 'hot' ? '<i class="fas fa-fire"></i> Hot Only' : '<i class="fas fa-snowflake"></i> Iced Only'}
                </span>
            </div>
        `
			: '';

		const imageUrl = item.image || '/assets/img/products/contoh.jpg';

		col.innerHTML = `
            <div class="product-card">
                ${badgeHTML}
                <div class="product-image">
                    <img src="${imageUrl}" 
                         alt="${item.name}"
                         onerror="this.src='/assets/img/products/contoh.jpg'">
                    <div class="product-overlay">
                        <button class="btn btn-light btn-sm quick-view" onclick="quickView(${item.id})">
                            <i class="fas fa-eye"></i> Quick View
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <h4 class="product-name">${item.name}</h4>
                    <p class="product-desc">${item.desc}</p>
                    ${tempHTML}
                    <div class="product-footer">
                        <span class="product-price">Rp ${formatNumber(item.price)}</span>
                        <button class="btn btn-primary btn-sm btn-add-cart" onclick="addToCart(${item.id})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

		return col;
	}

	// Add to Cart
	window.addToCart = function (itemId) {
		const item = menuData.find((i) => i.id === itemId);
		if (!item) return;

		const existingItem = cart.find((i) => i.id === itemId);

		if (existingItem) {
			existingItem.quantity++;
		} else {
			cart.push({
				id: item.id,
				name: item.name,
				price: item.price,
				quantity: 1,
				image: item.image || '/assets/img/products/contoh.jpg',
			});
		}

		saveCart();
		updateCartUI();
		showCartSidebar();

		// Button animation
		const button = event.target.closest('.btn-add-cart');
		button.innerHTML = '<i class="fas fa-check"></i>';
		button.classList.add('btn-success');

		setTimeout(() => {
			button.innerHTML = '<i class="fas fa-plus"></i>';
			button.classList.remove('btn-success');
		}, 1000);

		showNotification('Item added to cart!', 'success');
	};

	// Quick View
	window.quickView = function (itemId) {
		const item = menuData.find((i) => i.id === itemId);
		if (!item) return;

		const imageUrl = item.image || '/assets/img/products/contoh.jpg';

		Swal.fire({
			title: item.name,
			html: `
                <div class="text-start">
                    <img src="${imageUrl}" 
                         class="img-fluid rounded mb-3"
                         onerror="this.src='/assets/img/products/contoh.jpg'">
                    <p class="lead">${item.desc}</p>
                    <h4 class="text-primary">Rp ${formatNumber(item.price)}</h4>
                    ${item.temp ? `<p class="text-muted">Available: ${item.temp === 'both' ? 'Hot & Iced' : item.temp === 'hot' ? 'Hot Only' : 'Iced Only'}</p>` : ''}
                </div>
            `,
			showCancelButton: true,
			confirmButtonText: '<i class="fas fa-shopping-cart me-2"></i>Add to Cart',
			cancelButtonText: 'Close',
			confirmButtonColor: '#8B4513',
		}).then((result) => {
			if (result.isConfirmed) {
				addToCart(itemId);
			}
		});
	};

	// Update Cart UI
	function updateCartUI() {
		const cartCount = document.getElementById('cartCount');
		const floatingCartCount = document.getElementById('floatingCartCount');
		const cartBody = document.getElementById('cartBody');
		const cartTotal = document.getElementById('cartTotal');

		const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
		const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

		if (cartCount) cartCount.textContent = totalItems;
		if (floatingCartCount) floatingCartCount.textContent = totalItems;

		if (cartBody) {
			if (cart.length === 0) {
				cartBody.innerHTML = `
                    <div class="empty-cart">
                        <i class="fas fa-shopping-cart"></i>
                        <p>Your cart is empty</p>
                        <small>Add some delicious items!</small>
                    </div>
                `;
			} else {
				cartBody.innerHTML = cart
					.map(
						(item) => `
                    <div class="cart-item">
                        <img src="${item.image || '/assets/img/products/contoh.jpg'}" alt="${item.name}" class="cart-item-image"
                             onerror="this.src='/assets/img/products/contoh.jpg'">
                        <div class="cart-item-info">
                            <h6>${item.name}</h6>
                            <div class="cart-item-price">Rp ${formatNumber(item.price * item.quantity)}</div>
                        </div>
                        <div class="cart-item-actions">
                            <div class="qty-control">
                                <button onclick="decreaseQuantity(${item.id})">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <span>${item.quantity}</span>
                                <button onclick="increaseQuantity(${item.id})">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `
					)
					.join('');
			}
		}

		if (cartTotal) {
			cartTotal.textContent = `Rp ${formatNumber(totalPrice)}`;
		}
	}

	// Increase Quantity
	window.increaseQuantity = function (itemId) {
		const item = cart.find((i) => i.id === itemId);
		if (item) {
			item.quantity++;
			saveCart();
			updateCartUI();
		}
	};

	// Decrease Quantity
	window.decreaseQuantity = function (itemId) {
		const item = cart.find((i) => i.id === itemId);
		if (item) {
			if (item.quantity > 1) {
				item.quantity--;
			} else {
				cart = cart.filter((i) => i.id !== itemId);
			}
			saveCart();
			updateCartUI();
		}
	};

	// Show Cart Sidebar
	function showCartSidebar() {
		const sidebar = document.getElementById('cartSidebar');
		const overlay = document.getElementById('cartOverlay');

		if (sidebar) sidebar.classList.add('active');
		if (overlay) overlay.classList.add('active');
	}

	// Hide Cart Sidebar
	function hideCartSidebar() {
		const sidebar = document.getElementById('cartSidebar');
		const overlay = document.getElementById('cartOverlay');

		if (sidebar) sidebar.classList.remove('active');
		if (overlay) overlay.classList.remove('active');
	}

	// Setup Event Listeners
	function setupEventListeners() {
		// Category filters
		document.querySelectorAll('.filter-btn').forEach((btn) => {
			btn.addEventListener('click', function () {
				document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
				this.classList.add('active');
				currentCategory = this.dataset.category;
				renderMenu(currentCategory);
			});
		});

		// Search
		const searchInput = document.getElementById('searchMenu');
		if (searchInput) {
			searchInput.addEventListener('input', function () {
				renderMenu(currentCategory, this.value);
			});
		}

		// Cart buttons
		const cartBtn = document.getElementById('cartBtn');
		const floatingCart = document.getElementById('floatingCart');
		const closeCart = document.getElementById('closeCart');
		const cartOverlay = document.getElementById('cartOverlay');

		if (cartBtn) cartBtn.addEventListener('click', showCartSidebar);
		if (floatingCart) floatingCart.addEventListener('click', showCartSidebar);
		if (closeCart) closeCart.addEventListener('click', hideCartSidebar);
		if (cartOverlay) cartOverlay.addEventListener('click', hideCartSidebar);
	}

	// Utility Functions
	function formatNumber(num) {
		return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
	}

	function showNotification(message, type = 'info') {
		const Toast = Swal.mixin({
			toast: true,
			position: 'top-end',
			showConfirmButton: false,
			timer: 2000,
			timerProgressBar: true,
		});

		Toast.fire({
			icon: type,
			title: message,
		});
	}

	// Initialize on DOM ready
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}

	console.log('✅ Menu page initialized');
	console.log(`📦 ${menuData.length} items loaded`);
})();
