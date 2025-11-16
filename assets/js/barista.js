/**
 * BARISTA DASHBOARD JAVASCRIPT
 * Cafe Acumalaka - Barista Panel
 */

(function () {
	'use strict';

	let currentBaristaId = null;
	let currentBarista = null;
	let myOrders = [];
	let availableOrders = [];
	let refreshInterval = null;

	// Initialize
	async function init() {
		// For demo, use barista ID 1 (you can implement login later)
		currentBaristaId = 1;

		await loadBaristaInfo();
		await loadOrders();
		setupEventListeners();

		// Auto refresh every 5 seconds
		refreshInterval = setInterval(loadOrders, 5000);
	}

	// Load Barista Info
	async function loadBaristaInfo() {
		try {
			const response = await fetch(`api/baristas.php?id=${currentBaristaId}`);
			const barista = await response.json();

			currentBarista = barista;

			document.getElementById('baristaName').textContent = barista.name;
			document.getElementById('baristaNameCard').textContent = barista.name;

			updateBaristaStatus(barista.is_online, barista.is_on_break);
			document.getElementById('completedOrdersCount').textContent = barista.total_orders_completed || 0;
		} catch (error) {
			console.error('Error loading barista info:', error);
		}
	}

	// Update Barista Status UI
	function updateBaristaStatus(isOnline, isOnBreak) {
		const statusBadge = document.getElementById('baristaStatus');
		const statusText = document.getElementById('baristaStatusText');
		const breakBtn = document.getElementById('toggleBreakBtn');

		if (isOnBreak) {
			statusBadge.className = 'status-badge status-break';
			statusBadge.textContent = 'Istirahat';
			statusText.textContent = 'Istirahat';
			breakBtn.innerHTML = '<i class="fas fa-coffee me-2"></i>Selesai Istirahat';
			breakBtn.className = 'btn btn-warning';
		} else if (isOnline) {
			statusBadge.className = 'status-badge status-online';
			statusBadge.textContent = 'Online';
			statusText.textContent = 'Online';
			breakBtn.innerHTML = '<i class="fas fa-coffee me-2"></i>Istirahat';
			breakBtn.className = 'btn btn-outline-primary';
		} else {
			statusBadge.className = 'status-badge status-offline';
			statusBadge.textContent = 'Offline';
			statusText.textContent = 'Offline';
			breakBtn.innerHTML = '<i class="fas fa-coffee me-2"></i>Istirahat';
			breakBtn.className = 'btn btn-outline-secondary';
			breakBtn.disabled = true;
		}
	}

	// Load Orders
	async function loadOrders() {
		try {
			// Load my orders (assigned to this barista)
			const myResponse = await fetch(`api/orders.php?barista_id=${currentBaristaId}&status=assigned,preparing,ready`);
			const myData = await myResponse.json();
			myOrders = myData.orders || [];

			// Load available orders (pending, not assigned)
			const availableResponse = await fetch('api/orders.php?status=pending');
			const availableData = await availableResponse.json();
			availableOrders = availableData.orders || [];

			displayMyOrders();
			displayAvailableOrders();
			updateStats();
		} catch (error) {
			console.error('Error loading orders:', error);
		}
	}

	// Display My Orders
	function displayMyOrders() {
		const container = document.getElementById('myOrdersContainer');

		if (myOrders.length === 0) {
			container.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-inbox fa-3x mb-3"></i>
                    <p>Belum ada pesanan yang ditugaskan</p>
                </div>
            `;
			return;
		}

		container.innerHTML = myOrders
			.map((order) => {
				const statusClass =
					{
						assigned: 'assigned',
						preparing: 'preparing',
						ready: 'ready',
					}[order.status] || '';

				const orderId = order.order_id || order.id;
				const customerName = order.customer_name || order.customerName;
				const tableNum = order.table_number || order.table;

				return `
                <div class="order-card-barista ${statusClass}" data-order-id="${orderId}">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <div>
                            <h6 class="mb-1">${orderId}</h6>
                            <small class="text-muted">${customerName} • Table ${tableNum || 'N/A'}</small>
                        </div>
                        <span class="badge bg-${getStatusColor(order.status)}">${order.status}</span>
                    </div>
                    <div class="mb-2">
                        <strong>Items:</strong>
                        <ul class="mb-0">
                            ${order.items.map((item) => `<li>${item.quantity}x ${item.product_name || item.name}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <strong>Total: Rp ${formatNumber(parseFloat(order.total) || 0)}</strong>
                        <button class="btn btn-sm btn-primary" onclick="viewOrderDetail('${orderId}')">
                            <i class="fas fa-eye me-2"></i>Detail
                        </button>
                    </div>
                </div>
            `;
			})
			.join('');
	}

	// Display Available Orders
	function displayAvailableOrders() {
		const container = document.getElementById('availableOrdersContainer');

		if (availableOrders.length === 0) {
			container.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-coffee fa-3x mb-3"></i>
                    <p>Belum ada pesanan tersedia</p>
                </div>
            `;
			return;
		}

		container.innerHTML = availableOrders
			.map((order) => {
				const orderId = order.order_id || order.id;
				const customerName = order.customer_name || order.customerName;
				const tableNum = order.table_number || order.table;

				return `
                <div class="order-card-barista" data-order-id="${orderId}">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <div>
                            <h6 class="mb-1">${orderId}</h6>
                            <small class="text-muted">${customerName} • Table ${tableNum || 'N/A'}</small>
                        </div>
                        <span class="badge bg-secondary">Pending</span>
                    </div>
                    <div class="mb-2">
                        <strong>Items:</strong>
                        <ul class="mb-0">
                            ${order.items.map((item) => `<li>${item.quantity}x ${item.product_name || item.name}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <strong>Total: Rp ${formatNumber(parseFloat(order.total) || 0)}</strong>
                        <button class="btn btn-sm btn-info" onclick="viewOrderDetail('${orderId}')">
                            <i class="fas fa-eye me-2"></i>Lihat Detail
                        </button>
                    </div>
                </div>
            `;
			})
			.join('');
	}

	// View Order Detail
	window.viewOrderDetail = async function (orderId) {
		try {
			const response = await fetch(`api/orders.php?id=${orderId}`);
			if (!response.ok) throw new Error('Order not found');

			const order = await response.json();

			document.getElementById('modalOrderId').textContent = order.order_id || orderId;
			document.getElementById('modalCustomerName').textContent = order.customer_name || order.customerName || 'Guest';
			document.getElementById('modalTable').textContent = order.table_number || order.table || 'N/A';

			const statusBadge = document.getElementById('modalStatus');
			statusBadge.textContent = order.status;
			statusBadge.className = `badge bg-${getStatusColor(order.status)}`;

			const itemsContainer = document.getElementById('modalItems');
			itemsContainer.innerHTML = order.items
				.map((item) => {
					let custom = '';
					if (item.customization) {
						try {
							const c = typeof item.customization === 'string' ? JSON.parse(item.customization) : item.customization;
							custom = ` (${c.temperature || ''}, ${c.sugarLevel || ''}% sugar)`;
						} catch (e) {
							custom = '';
						}
					}
					const itemName = item.product_name || item.name;
					const itemSubtotal = parseFloat(item.subtotal) || parseFloat(item.price) * parseInt(item.quantity);
					return `<div>${item.quantity}x ${itemName}${custom} - Rp ${formatNumber(itemSubtotal)}</div>`;
				})
				.join('');

			window.currentModalOrder = order;

			const isMyOrder = order.barista_id == currentBaristaId;
			document.querySelectorAll('.timeline-btn').forEach((btn) => {
				btn.disabled = !isMyOrder;
			});

			document.getElementById('rejectOrderBtn').style.display = isMyOrder ? 'block' : 'none';

			const modal = new bootstrap.Modal(document.getElementById('orderDetailModal'));
			modal.show();

			setTimeout(() => {
				setupTimelineButtons();
			}, 300);
		} catch (error) {
			console.error('Error loading order detail:', error);
			Swal.fire({
				icon: 'error',
				title: 'Error',
				text: 'Gagal memuat detail pesanan',
			});
		}
	};

	function setupTimelineButtons() {
		document.querySelectorAll('.timeline-btn').forEach((btn) => {
			const newBtn = btn.cloneNode(true);
			btn.parentNode.replaceChild(newBtn, btn);

			newBtn.addEventListener('click', async function () {
				const stage = this.dataset.stage;
				const orderId = window.currentModalOrder?.order_id;

				if (!orderId) return;

				try {
					const response = await fetch('api/baristas.php?action=update_timeline', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({
							order_id: orderId,
							stage: stage,
							barista_id: currentBaristaId,
						}),
					});

					const result = await response.json();

					if (response.ok) {
						const stages = ['received', 'grinding', 'brewing', 'quality', 'ready'];
						const currentIndex = stages.indexOf(stage);

						for (let i = 0; i <= currentIndex; i++) {
							const stageBtn = document.querySelector(`.timeline-btn[data-stage="${stages[i]}"]`);
							if (stageBtn) {
								stageBtn.classList.remove('btn-outline-primary');
								stageBtn.classList.add('btn-success');
								stageBtn.disabled = true;
							}
						}

						setupTimelineButtons();

						Swal.fire({
							icon: 'success',
							title: 'Berhasil',
							text: `Stage ${stage} telah diupdate`,
							timer: 1500,
						});

						setTimeout(loadOrders, 1000);
					} else {
						throw new Error(result.error || 'Failed to update timeline');
					}
				} catch (error) {
					Swal.fire({
						icon: 'error',
						title: 'Error',
						text: 'Gagal mengupdate timeline: ' + error.message,
					});
				}
			});
		});
	}

	// Reject Order
	document.getElementById('rejectOrderBtn').addEventListener('click', async function () {
		const orderId = window.currentModalOrder?.order_id;

		if (!orderId) return;

		const { value: reason } = await Swal.fire({
			title: 'Tolak Pesanan?',
			input: 'textarea',
			inputLabel: 'Alasan penolakan (opsional)',
			inputPlaceholder: 'Masukkan alasan...',
			showCancelButton: true,
			confirmButtonText: 'Ya, Tolak',
			cancelButtonText: 'Batal',
			confirmButtonColor: '#dc3545',
		});

		if (reason !== undefined) {
			try {
				const response = await fetch('api/baristas.php?action=reject', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						order_id: orderId,
						barista_id: currentBaristaId,
						reason: reason || 'Barista menolak pesanan',
					}),
				});

				const result = await response.json();

				if (response.ok) {
					Swal.fire({
						icon: 'success',
						title: 'Pesanan Ditolak',
						text: result.order_cancelled ? 'Pesanan dibatalkan karena semua barista menolak' : 'Pesanan telah ditolak dan akan dialihkan ke barista lain',
						timer: 2000,
					});

					bootstrap.Modal.getInstance(document.getElementById('orderDetailModal')).hide();
					loadOrders();
				} else {
					throw new Error(result.error || 'Failed to reject order');
				}
			} catch (error) {
				Swal.fire({
					icon: 'error',
					title: 'Error',
					text: 'Gagal menolak pesanan: ' + error.message,
				});
			}
		}
	});

	// Toggle Break
	document.getElementById('toggleBreakBtn').addEventListener('click', async function () {
		if (!currentBarista) return;

		const newBreakStatus = currentBarista.is_on_break ? 0 : 1;
		const action = newBreakStatus ? 'mulai istirahat' : 'selesai istirahat';

		const { isConfirmed } = await Swal.fire({
			title: newBreakStatus ? 'Mulai Istirahat?' : 'Selesai Istirahat?',
			text: newBreakStatus ? 'Pesanan Anda akan dialihkan ke barista lain' : 'Anda akan kembali online dan dapat menerima pesanan',
			icon: 'question',
			showCancelButton: true,
			confirmButtonText: 'Ya',
			cancelButtonText: 'Batal',
		});

		if (isConfirmed) {
			try {
				const response = await fetch('api/baristas.php', {
					method: 'PUT',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						barista_id: currentBaristaId,
						is_on_break: newBreakStatus,
					}),
				});

				const result = await response.json();

				if (response.ok) {
					currentBarista.is_on_break = newBreakStatus;
					updateBaristaStatus(currentBarista.is_online, newBreakStatus);

					Swal.fire({
						icon: 'success',
						title: 'Berhasil',
						text: `Anda telah ${action}`,
						timer: 1500,
					});

					loadOrders();
				} else {
					throw new Error(result.error || 'Failed to update status');
				}
			} catch (error) {
				Swal.fire({
					icon: 'error',
					title: 'Error',
					text: 'Gagal mengupdate status: ' + error.message,
				});
			}
		}
	});

	function setupEventListeners() {
		setupTimelineButtons();
	}

	// Update Stats
	function updateStats() {
		document.getElementById('activeOrdersCount').textContent = myOrders.length;
	}

	// Utility Functions
	function formatNumber(num) {
		return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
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

	// Initialize on load
	document.addEventListener('DOMContentLoaded', init);

	console.log('✅ Barista dashboard initialized');
})();
