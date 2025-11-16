/**
 * ADMIN DASHBOARD JAVASCRIPT
 * Cafe Acumalaka - Admin Panel
 */

(function () {
	'use strict';

	// ===================================
	// SIDEBAR NAVIGATION
	// ===================================
	const sidebarToggle = document.getElementById('sidebarToggle');
	const sidebar = document.getElementById('sidebarMenu');
	const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');

	if (sidebarToggle) {
		sidebarToggle.addEventListener('click', function () {
			sidebar.classList.toggle('show');
		});
	}

	// Page Navigation
	navLinks.forEach((link) => {
		link.addEventListener('click', function (e) {
			e.preventDefault();

			// Update active state
			document.querySelectorAll('.sidebar-nav .nav-item').forEach((item) => {
				item.classList.remove('active');
			});
			this.parentElement.classList.add('active');

			// Show corresponding page
			const page = this.dataset.page;
			document.querySelectorAll('.page-content').forEach((content) => {
				content.classList.remove('active');
			});
			document.getElementById(page + 'Page').classList.add('active');

			// Close sidebar on mobile
			if (window.innerWidth < 992) {
				sidebar.classList.remove('show');
			}
		});
	});

	async function loadDashboardData() {
		try {
			const [statsResponse, ordersResponse] = await Promise.all([fetch('api/stats.php'), fetch('api/orders.php?limit=100')]);

			const stats = await statsResponse.json();
			const ordersData = await ordersResponse.json();
			const allOrders = ordersData.orders || [];

			document.getElementById('todayRevenue').textContent = formatCurrency(stats.today_revenue || 0);
			document.getElementById('todayOrders').textContent = stats.today_orders || 0;
			document.getElementById('totalCustomers').textContent = stats.total_customers || 0;
			document.getElementById('productsSold').textContent = stats.products_sold || 0;

			loadRecentOrders(allOrders);
			initSalesChart(allOrders);
			initTopProductsChart(allOrders);
		} catch (error) {
			console.error('Error loading dashboard data:', error);
		}
	}

	// ===================================
	// RECENT ORDERS TABLE
	// ===================================
	function loadRecentOrders(orders) {
		const tbody = document.getElementById('recentOrdersTable');
		const recentOrders = orders.slice(-10).reverse();

		if (recentOrders.length === 0) {
			tbody.innerHTML = '<tr><td colspan="6" class="text-center">No orders yet</td></tr>';
			return;
		}

		tbody.innerHTML = recentOrders
			.map((order) => {
				const status = order.status || 'pending';
				const badgeClass =
					{
						served: 'badge-completed',
						pending: 'badge-pending',
						preparing: 'badge-processing',
						assigned: 'badge-processing',
						ready: 'badge-success',
						cancelled: 'badge-cancelled',
					}[status] || 'badge-pending';

				const time = new Date(order.created_at || order.timestamp || order.date).toLocaleTimeString('id-ID', {
					hour: '2-digit',
					minute: '2-digit',
				});

				const items = order.items ? order.items.length : 0;
				const orderId = order.order_id || order.orderId || order.id;
				const customerName = order.customer_name || order.customerName || order.customer || 'Guest';

				return `
                <tr>
                    <td><strong>${orderId}</strong></td>
                    <td>${customerName}</td>
                    <td>${items} items</td>
                    <td><strong>${formatCurrency(order.total)}</strong></td>
                    <td><span class="badge ${badgeClass}">${status}</span></td>
                    <td>${time}</td>
                </tr>
            `;
			})
			.join('');
	}

	// ===================================
	// SALES CHART (Chart.js)
	// ===================================
	let salesChart;
	function initSalesChart(orders) {
		const ctx = document.getElementById('salesChart');
		if (!ctx) return;

		const last7Days = [];
		const salesData = [];

		for (let i = 6; i >= 0; i--) {
			const date = new Date();
			date.setDate(date.getDate() - i);
			last7Days.push(date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }));

			const dayOrders = orders.filter((order) => {
				const orderDate = new Date(order.created_at || order.timestamp || order.date).toDateString();
				return orderDate === date.toDateString() && order.status !== 'cancelled';
			});

			const daySales = dayOrders.reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0);
			salesData.push(daySales);
		}

		if (salesChart) {
			salesChart.destroy();
		}

		salesChart = new Chart(ctx, {
			type: 'line',
			data: {
				labels: last7Days,
				datasets: [
					{
						label: 'Revenue (Rp)',
						data: salesData,
						borderColor: '#8B4513',
						backgroundColor: 'rgba(139, 69, 19, 0.1)',
						tension: 0.4,
						fill: true,
						pointRadius: 5,
						pointHoverRadius: 7,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: true,
				plugins: {
					legend: {
						display: false,
					},
					tooltip: {
						callbacks: {
							label: function (context) {
								return 'Revenue: ' + formatCurrency(context.parsed.y);
							},
						},
					},
				},
				scales: {
					y: {
						beginAtZero: true,
						ticks: {
							callback: function (value) {
								return 'Rp ' + value / 1000 + 'k';
							},
						},
					},
				},
			},
		});

		// Period buttons
		document.querySelectorAll('[data-period]').forEach((btn) => {
			btn.addEventListener('click', function () {
				document.querySelectorAll('[data-period]').forEach((b) => b.classList.remove('active'));
				this.classList.add('active');
				// TODO: Update chart based on period
			});
		});
	}

	// ===================================
	// TOP PRODUCTS CHART (Chart.js)
	// ===================================
	function initTopProductsChart(orders) {
		const ctx = document.getElementById('topProductsChart');
		if (!ctx) return;

		// Count products
		const productCount = {};
		orders.forEach((order) => {
			if (order.items) {
				order.items.forEach((item) => {
					const name = item.product_name || item.name;
					const qty = item.quantity || 1;
					productCount[name] = (productCount[name] || 0) + qty;
				});
			}
		});

		// Get top 5
		const sorted = Object.entries(productCount)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 5);

		const labels = sorted.map(([name]) => name);
		const data = sorted.map(([, count]) => count);

		new Chart(ctx, {
			type: 'doughnut',
			data: {
				labels: labels,
				datasets: [
					{
						data: data,
						backgroundColor: ['#8B4513', '#D2691E', '#F5F5DC', '#A0522D', '#CD853F'],
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: true,
				plugins: {
					legend: {
						position: 'bottom',
					},
				},
			},
		});
	}

	// ===================================
	// REPORTS PAGE
	// ===================================
	async function loadReports() {
		try {
			const response = await fetch('api/orders.php?limit=500');
			const data = await response.json();
			const allOrders = data.orders || [];
			displayReportTable(allOrders);
		} catch (error) {
			console.error('Error loading reports:', error);
		}
	}

	function displayReportTable(orders) {
		const tbody = document.getElementById('reportTableBody');
		const totalEl = document.getElementById('reportTotal');

		if (orders.length === 0) {
			tbody.innerHTML = '<tr><td colspan="7" class="text-center">No transactions found</td></tr>';
			totalEl.textContent = 'Rp 0';
			return;
		}

		let total = 0;
		tbody.innerHTML = orders
			.map((order) => {
				total += parseFloat(order.total) || 0;

				const date = new Date(order.created_at || order.timestamp || order.date).toLocaleDateString('id-ID');
				const status = order.status || 'pending';
				const badgeClass =
					{
						served: 'badge-completed',
						pending: 'badge-pending',
						cancelled: 'badge-cancelled',
						ready: 'badge-success',
						preparing: 'badge-warning',
					}[status] || 'badge-pending';

				const items = order.items ? order.items.map((i) => i.product_name || i.name).join(', ') : '-';
				const payment = order.payment_method || order.paymentMethod || 'Cash';
				const orderId = order.order_id || order.orderId || order.id;
				const customerName = order.customer_name || order.customerName || order.customer || 'Guest';

				return `
                <tr>
                    <td>${date}</td>
                    <td><strong>${orderId}</strong></td>
                    <td>${customerName}</td>
                    <td>${items}</td>
                    <td>${payment}</td>
                    <td><strong>${formatCurrency(order.total)}</strong></td>
                    <td><span class="badge ${badgeClass}">${status}</span></td>
                </tr>
            `;
			})
			.join('');

		totalEl.textContent = formatCurrency(total);
	}

	// Filter Reports
	document.getElementById('applyFilter')?.addEventListener('click', async function () {
		const startDate = document.getElementById('startDate').value;
		const endDate = document.getElementById('endDate').value;
		const status = document.getElementById('statusFilter').value;

		try {
			let url = 'api/orders.php?limit=500';
			if (status) url += `&status=${status}`;

			const response = await fetch(url);
			const data = await response.json();
			let allOrders = data.orders || [];

			if (startDate) {
				allOrders = allOrders.filter((order) => {
					const orderDate = new Date(order.created_at || order.timestamp || order.date);
					return orderDate >= new Date(startDate);
				});
			}

			if (endDate) {
				allOrders = allOrders.filter((order) => {
					const orderDate = new Date(order.created_at || order.timestamp || order.date);
					return orderDate <= new Date(endDate + 'T23:59:59');
				});
			}

			displayReportTable(allOrders);

			Swal.fire({
				icon: 'success',
				title: 'Filter Applied',
				text: `Found ${allOrders.length} transactions`,
				timer: 1500,
				showConfirmButton: false,
			});
		} catch (error) {
			console.error('Error applying filter:', error);
		}
	});

	// ===================================
	// EXPORT FUNCTIONS
	// ===================================
	document.getElementById('exportExcel')?.addEventListener('click', function () {
		Swal.fire({
			icon: 'info',
			title: 'Export Excel',
			text: 'Excel export feature coming soon!',
			confirmButtonColor: '#8B4513',
		});
	});

	document.getElementById('exportPDF')?.addEventListener('click', function () {
		Swal.fire({
			icon: 'info',
			title: 'Export PDF',
			text: 'PDF export feature coming soon!',
			confirmButtonColor: '#8B4513',
		});
	});

	document.getElementById('printReport')?.addEventListener('click', function () {
		window.print();
	});

	// ===================================
	// UTILITY FUNCTIONS
	// ===================================
	function formatCurrency(amount) {
		return 'Rp ' + amount.toLocaleString('id-ID');
	}

	// ===================================
	// ORDERS MANAGEMENT
	// ===================================
	async function loadOrdersManagement() {
		const status = document.getElementById('orderStatusFilter')?.value || '';
		const url = status ? `api/orders.php?status=${status}` : 'api/orders.php?limit=100';

		try {
			const response = await fetch(url);
			const data = await response.json();
			const orders = data.orders || [];

			const tbody = document.getElementById('ordersTableBody');

			if (orders.length === 0) {
				tbody.innerHTML = '<tr><td colspan="9" class="text-center">No orders found</td></tr>';
				return;
			}

			tbody.innerHTML = orders
				.map((order) => {
					const items = order.items ? order.items.length : 0;
					const statusBadge =
						{
							pending: 'badge-secondary',
							assigned: 'badge-info',
							preparing: 'badge-warning',
							ready: 'badge-success',
							served: 'badge-primary',
							cancelled: 'badge-danger',
						}[order.status] || 'badge-secondary';

					const date = new Date(order.created_at).toLocaleString('id-ID');

					return `
                    <tr>
                        <td><strong>${order.order_id}</strong></td>
                        <td>${order.customer_name}</td>
                        <td>${order.table_number || 'N/A'}</td>
                        <td>${items} items</td>
                        <td><strong>${formatCurrency(order.total)}</strong></td>
                        <td>${order.barista_name || '-'}</td>
                        <td><span class="badge ${statusBadge}">${order.status}</span></td>
                        <td>${date}</td>
                        <td>
                            <button class="btn btn-sm btn-info" onclick="viewOrderAdmin('${order.order_id}')">
                                <i class="fas fa-eye"></i>
                            </button>
                        </td>
                    </tr>
                `;
				})
				.join('');
		} catch (error) {
			console.error('Error loading orders:', error);
			document.getElementById('ordersTableBody').innerHTML = '<tr><td colspan="9" class="text-center text-danger">Error loading orders</td></tr>';
		}
	}

	window.viewOrderAdmin = async function (orderId) {
		try {
			const response = await fetch(`api/orders.php?id=${orderId}`);
			const order = await response.json();

			const itemsHtml = order.items
				.map((item) => {
					let customText = '';
					if (item.customization) {
						try {
							const custom = typeof item.customization === 'string' ? JSON.parse(item.customization) : item.customization;
							customText = custom ? ` (${custom.temperature || ''}, ${custom.sugarLevel || ''}% sugar)` : '';
						} catch (e) {
							customText = '';
						}
					}
					const itemName = item.product_name || item.name;
					const itemSubtotal = parseFloat(item.subtotal) || parseFloat(item.price) * parseInt(item.quantity);
					return `<li>${item.quantity}x ${itemName}${customText} - Rp ${formatCurrency(itemSubtotal)}</li>`;
				})
				.join('');

			Swal.fire({
				title: `Order ${order.order_id}`,
				html: `
                    <div class="text-start">
                        <p><strong>Customer:</strong> ${order.customer_name || order.customerName || 'Guest'}</p>
                        <p><strong>Table:</strong> ${order.table_number || order.table || 'N/A'}</p>
                        <p><strong>Status:</strong> <span class="badge bg-${getStatusColor(order.status)}">${order.status}</span></p>
                        <p><strong>Barista:</strong> ${order.barista_name || order.barista || 'Not assigned'}</p>
                        <p><strong>Items:</strong></p>
                        <ul>${itemsHtml}</ul>
                        <p><strong>Total:</strong> ${formatCurrency(parseFloat(order.total) || 0)}</p>
                        <p><strong>Payment:</strong> ${order.payment_method || order.paymentMethod || 'Cash'}</p>
                        <p><strong>Date:</strong> ${new Date(order.created_at || order.timestamp || order.date).toLocaleString('id-ID')}</p>
                    </div>
                `,
				width: '600px',
			});
		} catch (error) {
			Swal.fire({
				icon: 'error',
				title: 'Error',
				text: 'Failed to load order details',
			});
		}
	};

	// ===================================
	// PRODUCTS MANAGEMENT
	// ===================================
	async function loadProductsManagement() {
		try {
			const response = await fetch('api/products.php');
			const data = await response.json();
			const products = data.products || [];

			const tbody = document.getElementById('productsTableBody');

			if (products.length === 0) {
				tbody.innerHTML = '<tr><td colspan="7" class="text-center">No products found</td></tr>';
				return;
			}

			tbody.innerHTML = products
				.map((product) => {
					return `
                    <tr>
                        <td>${product.id}</td>
                        <td><img src="${product.image || '/assets/img/products/contoh.jpg'}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
                        <td><strong>${product.name}</strong></td>
                        <td><span class="badge bg-secondary">${product.category}</span></td>
                        <td>${formatCurrency(product.price)}</td>
                        <td><span class="badge bg-${product.is_available ? 'success' : 'danger'}">${product.is_available ? 'Available' : 'Unavailable'}</span></td>
                        <td>
                            <button class="btn btn-sm btn-primary" onclick="editProduct(${product.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `;
				})
				.join('');
		} catch (error) {
			console.error('Error loading products:', error);
			document.getElementById('productsTableBody').innerHTML = '<tr><td colspan="7" class="text-center text-danger">Error loading products</td></tr>';
		}
	}

	window.openProductModal = function (productId = null) {
		const modal = document.getElementById('productModal');
		const form = document.getElementById('productForm');
		const title = document.getElementById('productModalTitle');

		form.reset();
		document.getElementById('productId').value = '';
		document.getElementById('productImage').value = '/assets/img/products/contoh.jpg';

		if (productId) {
			title.textContent = 'Edit Product';
			// Load product data
			fetch(`api/products.php?id=${productId}`)
				.then((res) => res.json())
				.then((product) => {
					document.getElementById('productId').value = product.id;
					document.getElementById('productName').value = product.name;
					document.getElementById('productDescription').value = product.description || '';
					document.getElementById('productCategory').value = product.category;
					document.getElementById('productPrice').value = product.price;
					document.getElementById('productImage').value = product.image || '/assets/img/products/contoh.jpg';
					document.getElementById('productBadge').value = product.badge || '';
					document.getElementById('productTemp').value = product.temp || 'both';
				});
		} else {
			title.textContent = 'Add Product';
		}
	};

	window.editProduct = function (productId) {
		openProductModal(productId);
		const modal = new bootstrap.Modal(document.getElementById('productModal'));
		modal.show();
	};

	window.saveProduct = async function () {
		const form = document.getElementById('productForm');
		if (!form.checkValidity()) {
			form.reportValidity();
			return;
		}

		const productId = document.getElementById('productId').value;
		const data = {
			name: document.getElementById('productName').value,
			description: document.getElementById('productDescription').value,
			category: document.getElementById('productCategory').value,
			price: parseFloat(document.getElementById('productPrice').value),
			image: document.getElementById('productImage').value || '/assets/img/products/contoh.jpg',
			badge: document.getElementById('productBadge').value || null,
			temp: document.getElementById('productTemp').value,
		};

		try {
			const url = productId ? 'api/products.php' : 'api/products.php';
			const method = productId ? 'PUT' : 'POST';

			if (productId) {
				data.id = parseInt(productId);
			}

			const response = await fetch(url, {
				method: method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(data),
			});

			const result = await response.json();

			if (response.ok) {
				Swal.fire({
					icon: 'success',
					title: 'Success',
					text: productId ? 'Product updated' : 'Product created',
					timer: 1500,
				});

				bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
				loadProductsManagement();
			} else {
				throw new Error(result.error || 'Failed to save product');
			}
		} catch (error) {
			Swal.fire({
				icon: 'error',
				title: 'Error',
				text: error.message,
			});
		}
	};

	window.deleteProduct = async function (productId) {
		const { isConfirmed } = await Swal.fire({
			title: 'Delete Product?',
			text: 'This will mark the product as unavailable',
			icon: 'warning',
			showCancelButton: true,
			confirmButtonText: 'Yes, delete it',
		});

		if (isConfirmed) {
			try {
				const response = await fetch(`api/products.php?id=${productId}`, {
					method: 'DELETE',
				});

				const result = await response.json();

				if (response.ok) {
					Swal.fire({
						icon: 'success',
						title: 'Deleted',
						text: 'Product has been deleted',
						timer: 1500,
					});
					loadProductsManagement();
				} else {
					throw new Error(result.error || 'Failed to delete product');
				}
			} catch (error) {
				Swal.fire({
					icon: 'error',
					title: 'Error',
					text: error.message,
				});
			}
		}
	};

	// ===================================
	// BARISTAS MANAGEMENT
	// ===================================
	async function loadBaristasManagement() {
		try {
			const response = await fetch('api/baristas.php');
			const data = await response.json();
			const baristas = data.baristas || [];

			const tbody = document.getElementById('baristasTableBody');

			if (baristas.length === 0) {
				tbody.innerHTML = '<tr><td colspan="6" class="text-center">No baristas found</td></tr>';
				return;
			}

			tbody.innerHTML = baristas
				.map((barista) => {
					return `
                    <tr>
                        <td><strong>${barista.name}</strong></td>
                        <td><span class="badge bg-${barista.is_online ? 'success' : 'secondary'}">${barista.is_online ? 'Online' : 'Offline'}</span></td>
                        <td>${barista.is_online ? 'Yes' : 'No'}</td>
                        <td>${barista.is_on_break ? '<span class="badge bg-warning">Yes</span>' : 'No'}</td>
                        <td>${barista.current_orders_count || 0}</td>
                        <td>${barista.total_orders_completed || 0}</td>
                    </tr>
                `;
				})
				.join('');
		} catch (error) {
			console.error('Error loading baristas:', error);
		}
	}

	function getStatusColor(status) {
		const colors = {
			pending: 'secondary',
			assigned: 'info',
			preparing: 'warning',
			ready: 'success',
			served: 'primary',
			cancelled: 'danger',
		};
		return colors[status] || 'secondary';
	}

	// ===================================
	// PAGE NAVIGATION HANDLERS
	// ===================================
	// Update existing nav links to load data when switching pages
	navLinks.forEach((link) => {
		const originalHandler = link.onclick;
		link.addEventListener('click', function (e) {
			// Call original handler first (if exists)
			if (originalHandler) originalHandler.call(this, e);

			const page = this.dataset.page;

			// Load data when switching to specific pages
			setTimeout(() => {
				if (page === 'orders') {
					loadOrdersManagement();
					// Remove old listener and add new one
					const filter = document.getElementById('orderStatusFilter');
					if (filter) {
						filter.replaceWith(filter.cloneNode(true));
						document.getElementById('orderStatusFilter').addEventListener('change', loadOrdersManagement);
					}
				} else if (page === 'products') {
					loadProductsManagement();
				} else if (page === 'settings') {
					loadBaristasManagement();
				}
			}, 100);
		});
	});

	// ===================================
	// INITIALIZE
	// ===================================
	window.addEventListener('load', function () {
		loadDashboardData();
		loadReports();

		// Set default dates for filter
		const today = new Date();
		const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

		if (document.getElementById('startDate')) {
			document.getElementById('startDate').valueAsDate = lastWeek;
		}
		if (document.getElementById('endDate')) {
			document.getElementById('endDate').valueAsDate = today;
		}
	});

	console.log('✅ Admin dashboard initialized');
})();
