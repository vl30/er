/**
 * KASIR DASHBOARD - JAVASCRIPT
 * Cafe Acumalaka by Naufal Dzakwan
 */

(function() {
    'use strict';

    // State Management
    let currentOrder = {
        items: [],
        table: '',
        customerName: '',
        subtotal: 0,
        tax: 0,
        total: 0,
        paymentMethod: 'cash',
        amountPaid: 0,
        change: 0
    };

    let activeOrders = [];
    let todayStats = {
        orders: 0,
        revenue: 0
    };

    let menuData = [];

    async function init() {
        await loadMenuFromAPI();
        setupEventListeners();
        updateClock();
        loadTodayStats();
        loadActiveOrders();
        
        setInterval(updateClock, 1000);
        setInterval(loadActiveOrders, 10000);
    }

    async function loadMenuFromAPI() {
        try {
            const response = await fetch('api/products.php');
            const data = await response.json();
            
            if (data.products && Array.isArray(data.products)) {
                menuData = data.products.map(item => ({
                    id: parseInt(item.id),
                    name: item.name,
                    price: parseFloat(item.price),
                    category: item.category,
                    icon: getCategoryIcon(item.category)
                }));
            }
        } catch (error) {
            console.error('Error loading menu:', error);
        }
    }

    function getCategoryIcon(category) {
        const icons = {
            'signature': 'fa-star',
            'coffee': 'fa-coffee',
            'non-coffee': 'fa-glass-water',
            'food': 'fa-utensils',
            'sweet': 'fa-candy-cane',
            'manual-brew': 'fa-mug-hot'
        };
        return icons[category] || 'fa-coffee';
    }

    function loadMenu(category = 'all') {
        const menuGrid = document.getElementById('menuGridKasir');
        if (!menuGrid) return;
        
        menuGrid.innerHTML = '';

        const filteredMenu = category === 'all' 
            ? menuData 
            : menuData.filter(item => item.category === category);

        filteredMenu.forEach(item => {
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item-kasir';
            menuItem.innerHTML = `
                <div class="menu-item-icon"><i class="fas ${item.icon}"></i></div>
                <div class="menu-item-name">${item.name}</div>
                <div class="menu-item-price">Rp ${formatNumber(item.price)}</div>
            `;
            menuItem.addEventListener('click', () => showCustomizeModal(item));
            menuGrid.appendChild(menuItem);
        });
    }

    // Show Customize Modal
    let currentItem = null;
    function showCustomizeModal(item) {
        currentItem = item;
        const modal = new bootstrap.Modal(document.getElementById('customizeModal'));
        
        // Reset form
        document.getElementById('itemQuantity').value = 1;
        document.querySelector('input[name="temperature"][value="hot"]').checked = true;
        document.getElementById('sugarLevel').value = '100';
        document.getElementById('milkType').value = 'dairy';
        document.getElementById('iceLevel').value = 'normal';
        
        modal.show();
    }

    // Add to Order
    function addToOrder() {
        if (!currentItem) return;

        const quantity = parseInt(document.getElementById('itemQuantity').value);
        const temperature = document.querySelector('input[name="temperature"]:checked').value;
        const sugarLevel = document.getElementById('sugarLevel').value;
        const milkType = document.getElementById('milkType').value;
        const iceLevel = document.getElementById('iceLevel').value;

        // Calculate price with extras
        let itemPrice = currentItem.price;
        if (milkType === 'oat' || milkType === 'almond') itemPrice += 5000;
        if (milkType === 'soy') itemPrice += 3000;

        const orderItem = {
            id: Date.now(),
            menuId: currentItem.id,
            name: currentItem.name,
            price: itemPrice,
            quantity: quantity,
            customization: {
                temperature,
                sugarLevel,
                milkType,
                iceLevel
            }
        };

        currentOrder.items.push(orderItem);
        updateOrderUI();
        
        // Close modal
        bootstrap.Modal.getInstance(document.getElementById('customizeModal')).hide();
        
        showNotification('Item added to order!', 'success');
    }

    // Update Order UI
    function updateOrderUI() {
        const orderItemsContainer = document.getElementById('orderItemsKasir');
        
        if (currentOrder.items.length === 0) {
            orderItemsContainer.innerHTML = `
                <div class="empty-cart-kasir">
                    <i class="fas fa-shopping-cart"></i>
                    <p>No items added</p>
                    <small>Click menu items to add</small>
                </div>
            `;
        } else {
            orderItemsContainer.innerHTML = '';
            currentOrder.items.forEach(item => {
                const itemEl = document.createElement('div');
                itemEl.className = 'order-item-kasir';
                
                const customText = `${item.customization.temperature} • ${item.customization.sugarLevel}% sugar`;
                
                itemEl.innerHTML = `
                    <div class="order-item-info">
                        <h6>${item.name}</h6>
                        <small>${customText}</small>
                        <div class="mt-1"><strong>Rp ${formatNumber(item.price * item.quantity)}</strong></div>
                    </div>
                    <div class="order-item-actions">
                        <span class="qty-badge">x${item.quantity}</span>
                        <button class="btn-remove-item" onclick="removeOrderItem(${item.id})">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
                orderItemsContainer.appendChild(itemEl);
            });
        }

        // Calculate totals
        currentOrder.subtotal = currentOrder.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        currentOrder.tax = Math.round(currentOrder.subtotal * 0.1);
        currentOrder.total = currentOrder.subtotal + currentOrder.tax;

        document.getElementById('subtotalKasir').textContent = `Rp ${formatNumber(currentOrder.subtotal)}`;
        document.getElementById('taxKasir').textContent = `Rp ${formatNumber(currentOrder.tax)}`;
        document.getElementById('totalKasir').textContent = `Rp ${formatNumber(currentOrder.total)}`;

        // Enable/disable process button
        const processBtn = document.getElementById('processOrderBtn');
        const table = document.getElementById('tableSelect').value;
        const customerName = document.getElementById('customerNameKasir').value;
        
        processBtn.disabled = !(currentOrder.items.length > 0 && table && customerName);
    }

    // Remove Order Item
    window.removeOrderItem = function(itemId) {
        currentOrder.items = currentOrder.items.filter(item => item.id !== itemId);
        updateOrderUI();
    };

    // Process Order
    async function processOrder() {
        const table = document.getElementById('tableSelect').value;
        const customerName = document.getElementById('customerNameKasir').value;

        if (!table || !customerName || currentOrder.items.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Incomplete Order',
                text: 'Please fill in all required fields and add items'
            });
            return;
        }
        
        // Validate payment for cash
        if (currentOrder.paymentMethod === 'cash') {
            if (currentOrder.amountPaid < currentOrder.total) {
                Swal.fire({
                    icon: 'error',
                    title: 'Insufficient Payment',
                    text: `Amount paid (Rp ${formatNumber(currentOrder.amountPaid)}) is less than total (Rp ${formatNumber(currentOrder.total)})`
                });
                return;
            }
        }

        const orderItems = currentOrder.items.map(item => ({
            id: item.menuId || item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            customization: item.customization || null
        }));

        try {
            const processOrder = async () => {
                const response = await fetch('api/orders.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        customer_name: customerName,
                        table_number: table,
                        items: orderItems,
                        payment_method: currentOrder.paymentMethod || 'cash',
                        amount_paid: currentOrder.amountPaid || currentOrder.total,
                        change: currentOrder.change || 0,
                        source: 'kasir'
                    })
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to process order');
                }

                const result = await response.json();
                const orderId = result.order_id || (result.order && result.order.order_id);
                
                if (!orderId) {
                    throw new Error('Order ID not received');
                }
                return { result, orderId };
            };
            
            const { result, orderId } = await processOrder();

            const order = {
                id: orderId,
                orderId: orderId,
                table: table,
                customerName: customerName,
                items: currentOrder.items,
                subtotal: currentOrder.subtotal,
                tax: currentOrder.tax,
                total: currentOrder.total,
                paymentMethod: currentOrder.paymentMethod || 'cash',
                amountPaid: currentOrder.amountPaid || currentOrder.total,
                change: currentOrder.change || 0
            };

            todayStats.orders++;
            todayStats.revenue += order.total;
            saveTodayStats();
            updateStatsUI();

            let paymentInfo = `<p><strong>Payment:</strong> ${order.paymentMethod.toUpperCase()}</p>`;
            if (order.paymentMethod === 'cash') {
                paymentInfo += `
                    <p><strong>Amount Paid:</strong> Rp ${formatNumber(order.amountPaid)}</p>
                    <p><strong>Change:</strong> Rp ${formatNumber(order.change)}</p>
                `;
            }
            
            Swal.fire({
                icon: 'success',
                title: 'Order Processed!',
                html: `
                    <p><strong>Order ID:</strong> ${orderId}</p>
                    <p><strong>Table:</strong> ${table}</p>
                    <p><strong>Total:</strong> Rp ${formatNumber(order.total)}</p>
                    ${paymentInfo}
                `,
                showCancelButton: true,
                confirmButtonText: 'Print Receipt',
                cancelButtonText: 'New Order'
            }).then((swalResult) => {
                if (swalResult.isConfirmed) {
                    printReceipt(order);
                }
            });

            clearOrder();
            loadActiveOrders();
        } catch (error) {
            console.error('Error processing order:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Gagal memproses pesanan: ' + error.message
            });
        }
    }

    // Clear Order
    function clearOrder() {
        currentOrder = {
            items: [],
            table: '',
            customerName: '',
            subtotal: 0,
            tax: 0,
            total: 0,
            paymentMethod: 'cash',
            amountPaid: 0,
            change: 0
        };
        
        document.getElementById('tableSelect').value = '';
        document.getElementById('customerNameKasir').value = '';
        document.getElementById('amountPaid').value = '';
        document.getElementById('changeDisplay').style.display = 'none';
        
        // Reset payment method to cash
        document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('active'));
        document.querySelector('.payment-option[data-method="cash"]').classList.add('active');
        document.getElementById('cashPaymentDetails').style.display = 'block';
        
        updateOrderUI();
    }

    async function loadActiveOrders() {
        try {
            const response = await fetch('api/orders.php?status=pending,assigned,preparing,ready&limit=50');
            const data = await response.json();
            activeOrders = data.orders || [];
            displayActiveOrders();
        } catch (error) {
            console.error('Error loading active orders:', error);
            displayActiveOrders();
        }
    }


    // Display Active Orders
    function displayActiveOrders() {
        const container = document.getElementById('activeOrdersGrid');
        
        if (activeOrders.length === 0) {
            container.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-inbox fa-3x mb-3"></i>
                    <p>No active orders</p>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        activeOrders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = 'active-order-card';
            
            const statusClass = order.status === 'ready' ? 'ready' : 'preparing';
            
            const orderId = order.order_id || order.id;
            const customerName = order.customer_name || order.customerName;
            const tableNum = order.table_number || order.table;
            const baristaName = order.barista_name || order.barista || 'Not assigned';
            
            orderCard.innerHTML = `
                <div class="active-order-header">
                    <span class="order-id">${orderId}</span>
                    <span class="order-status-badge ${statusClass}">
                        ${order.status === 'ready' ? '✓ Ready' : '⏳ Preparing'}
                    </span>
                </div>
                <div class="order-meta">
                    <p><i class="fas fa-user me-2"></i>${customerName}</p>
                    <p><i class="fas fa-chair me-2"></i>Table ${tableNum}</p>
                    <p><i class="fas fa-user-tie me-2"></i>${baristaName}</p>
                </div>
                <div class="active-order-items">
                    <ul>
                        ${order.items.map(item => `<li>${item.quantity}x ${item.product_name || item.name}</li>`).join('')}
                    </ul>
                </div>
                <div class="active-order-footer">
                    <span class="order-total-amount">Rp ${formatNumber(order.total)}</span>
                    <div>
                        ${order.status === 'preparing' || order.status === 'assigned' ? 
                            `<button class="btn btn-sm btn-success" onclick="markAsReady('${orderId}')">
                                <i class="fas fa-check"></i> Ready
                            </button>` :
                            `<button class="btn btn-sm btn-primary" onclick="markAsServed('${orderId}')">
                                <i class="fas fa-utensils"></i> Served
                            </button>`
                        }
                    </div>
                </div>
            `;
            
            container.appendChild(orderCard);
        });
    }

    window.markAsReady = async function(orderId) {
        try {
            const response = await fetch('api/orders.php', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    order_id: orderId,
                    status: 'ready'
                })
            });
            
            if (response.ok) {
                showNotification('Order marked as ready!', 'success');
                loadActiveOrders();
            }
        } catch (error) {
            console.error('Error updating order:', error);
        }
    };

    window.markAsServed = async function(orderId) {
        try {
            const response = await fetch('api/orders.php', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    order_id: orderId,
                    status: 'served'
                })
            });
            
            if (response.ok) {
                showNotification('Order completed!', 'success');
                loadActiveOrders();
            }
        } catch (error) {
            console.error('Error updating order:', error);
        }
    };

    // Update Clock
    function updateClock() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        document.getElementById('liveClock').textContent = `${hours}:${minutes}:${seconds}`;
    }

    // Load Today Stats
    function loadTodayStats() {
        const saved = localStorage.getItem('acumalaka_today_stats');
        if (saved) {
            const stats = JSON.parse(saved);
            const today = new Date().toDateString();
            if (stats.date === today) {
                todayStats = stats;
            } else {
                // Reset for new day
                todayStats = { orders: 0, revenue: 0, date: today };
                saveTodayStats();
            }
        } else {
            todayStats.date = new Date().toDateString();
            saveTodayStats();
        }
        updateStatsUI();
    }

    // Save Today Stats
    function saveTodayStats() {
        localStorage.setItem('acumalaka_today_stats', JSON.stringify(todayStats));
    }

    // Update Stats UI
    function updateStatsUI() {
        document.getElementById('todayOrders').textContent = todayStats.orders;
        document.getElementById('todayRevenue').textContent = `Rp ${formatNumber(todayStats.revenue)}`;
    }

    // Print Receipt
    function printReceipt(order) {
        const printWindow = window.open('', '', 'width=350,height=700');
        const now = new Date();
        const printDate = now.toLocaleDateString('id-ID', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        const printTime = now.toLocaleTimeString('id-ID');
        
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Receipt - ${order.id}</title>
                <style>
                    @page {
                        size: 80mm auto;
                        margin: 0;
                    }
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    body { 
                        font-family: 'Courier New', monospace; 
                        padding: 15px;
                        width: 80mm;
                        font-size: 12px;
                        line-height: 1.4;
                    }
                    .header {
                        text-align: center;
                        margin-bottom: 15px;
                        border-bottom: 2px solid #000;
                        padding-bottom: 10px;
                    }
                    .header h1 { 
                        font-size: 20px; 
                        font-weight: bold;
                        margin-bottom: 5px;
                    }
                    .header p { 
                        font-size: 11px;
                        margin: 2px 0;
                    }
                    .line { 
                        border-top: 1px dashed #000; 
                        margin: 10px 0; 
                    }
                    .line-solid { 
                        border-top: 2px solid #000; 
                        margin: 10px 0; 
                    }
                    .info { margin: 10px 0; }
                    .info p { 
                        margin: 3px 0;
                        font-size: 11px;
                    }
                    .items { margin: 10px 0; }
                    .item-row {
                        display: flex;
                        justify-content: space-between;
                        margin: 5px 0;
                    }
                    .item-name {
                        flex: 1;
                        padding-right: 10px;
                    }
                    .item-qty {
                        width: 30px;
                        text-align: center;
                    }
                    .item-price {
                        width: 80px;
                        text-align: right;
                    }
                    .customization {
                        font-size: 10px;
                        color: #666;
                        margin-left: 10px;
                        font-style: italic;
                    }
                    .totals { margin: 10px 0; }
                    .total-row {
                        display: flex;
                        justify-content: space-between;
                        margin: 5px 0;
                    }
                    .total-row.grand {
                        font-weight: bold;
                        font-size: 14px;
                        margin-top: 8px;
                        padding-top: 8px;
                        border-top: 2px solid #000;
                    }
                    .footer {
                        text-align: center;
                        margin-top: 15px;
                        padding-top: 10px;
                        border-top: 2px solid #000;
                        font-size: 11px;
                    }
                    .footer p {
                        margin: 3px 0;
                    }
                    .barcode {
                        text-align: center;
                        font-size: 10px;
                        margin: 10px 0;
                        letter-spacing: 2px;
                    }
                    @media print {
                        body { padding: 10px; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>CAFE ACUMALAKA</h1>
                    <p>Modern Coffee Experience</p>
                    <p>by Naufal Dzakwan</p>
                    <p style="margin-top: 5px;">Jl. Coffee Street No. 123</p>
                    <p>Telp: (021) 1234-5678</p>
                </div>

                <div class="info">
                    <p><strong>Order ID:</strong> ${order.orderId || order.id}</p>
                    <p><strong>Table:</strong> ${order.table === 'takeaway' ? 'Take Away' : 'Table ' + (order.table || 'N/A')}</p>
                    <p><strong>Customer:</strong> ${order.customerName || order.customer_name || 'Guest'}</p>
                    <p><strong>Kasir:</strong> Naufal Dzakwan</p>
                    <p><strong>Date:</strong> ${printDate}</p>
                    <p><strong>Time:</strong> ${printTime}</p>
                </div>

                <div class="line-solid"></div>

                <div class="items">
                    <div class="item-row" style="font-weight: bold;">
                        <span class="item-name">Item</span>
                        <span class="item-qty">Qty</span>
                        <span class="item-price">Price</span>
                    </div>
                    <div class="line"></div>
                    ${order.items.map(item => {
                        let customText = '';
                        if (item.customization) {
                            try {
                                const c = typeof item.customization === 'string' ? JSON.parse(item.customization) : item.customization;
                                customText = `<div class="customization">${c.temperature || ''}, ${c.sugarLevel || ''}% sugar, ${c.milkType || ''} milk</div>`;
                            } catch (e) {
                                customText = '';
                            }
                        }
                        const itemName = item.product_name || item.name;
                        const itemPrice = parseFloat(item.price) || 0;
                        const itemQty = parseInt(item.quantity) || 1;
                        return `
                        <div>
                            <div class="item-row">
                                <span class="item-name">${itemName}</span>
                                <span class="item-qty">${itemQty}x</span>
                                <span class="item-price">Rp ${formatNumber(itemPrice * itemQty)}</span>
                            </div>
                            ${customText}
                        </div>
                        `;
                    }).join('')}
                </div>

                <div class="line-solid"></div>

                <div class="totals">
                    <div class="total-row">
                        <span>Subtotal</span>
                        <span>Rp ${formatNumber(parseFloat(order.subtotal) || 0)}</span>
                    </div>
                    <div class="total-row">
                        <span>Tax (10%)</span>
                        <span>Rp ${formatNumber(parseFloat(order.tax) || 0)}</span>
                    </div>
                    <div class="total-row grand">
                        <span>TOTAL</span>
                        <span>Rp ${formatNumber(parseFloat(order.total) || 0)}</span>
                    </div>
                </div>

                <div class="line-solid"></div>

                <div class="barcode">
                    <p>||||| ${order.orderId || order.id} |||||</p>
                </div>

                <div class="footer">
                    <p><strong>Thank you for your order!</strong></p>
                    <p>Enjoy your coffee experience</p>
                    <p style="margin-top: 8px;">Follow us:</p>
                    <p>@cafeacumalaka</p>
                    <p style="margin-top: 8px; font-size: 10px;">Powered by Cafe Acumalaka POS</p>
                </div>

                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                            setTimeout(function() {
                                window.close();
                            }, 100);
                        }, 250);
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Category filters
        document.querySelectorAll('.btn-category').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.btn-category').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                loadMenu(this.dataset.category);
            });
        });

        // Quantity controls
        document.getElementById('decreaseQty').addEventListener('click', () => {
            const input = document.getElementById('itemQuantity');
            if (input.value > 1) input.value = parseInt(input.value) - 1;
        });

        document.getElementById('increaseQty').addEventListener('click', () => {
            const input = document.getElementById('itemQuantity');
            if (input.value < 99) input.value = parseInt(input.value) + 1;
        });

        // Add to order button
        document.getElementById('addToOrderBtn').addEventListener('click', addToOrder);

        // Process order button
        document.getElementById('processOrderBtn').addEventListener('click', () => {
            processOrder().catch(error => {
                console.error('Error processing order:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error.message || 'Failed to process order'
                });
            });
        });

        // Clear order button
        document.getElementById('clearOrderBtn').addEventListener('click', () => {
            Swal.fire({
                title: 'Clear Order?',
                text: 'This will remove all items from current order',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Yes, clear it'
            }).then((result) => {
                if (result.isConfirmed) {
                    clearOrder();
                }
            });
        });

        // Table and customer name change
        document.getElementById('tableSelect').addEventListener('change', updateOrderUI);
        document.getElementById('customerNameKasir').addEventListener('input', updateOrderUI);

        // Payment method selection
        document.querySelectorAll('.payment-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                
                const method = this.dataset.method;
                currentOrder.paymentMethod = method;
                
                // Show/hide cash payment details
                const cashDetails = document.getElementById('cashPaymentDetails');
                if (method === 'cash') {
                    cashDetails.style.display = 'block';
                } else {
                    cashDetails.style.display = 'none';
                    currentOrder.amountPaid = currentOrder.total;
                    currentOrder.change = 0;
                }
            });
        });
        
        // Amount paid input
        const amountPaidInput = document.getElementById('amountPaid');
        if (amountPaidInput) {
            amountPaidInput.addEventListener('input', function() {
                const paid = parseInt(this.value) || 0;
                const total = currentOrder.total;
                
                currentOrder.amountPaid = paid;
                
                if (paid >= total) {
                    const change = paid - total;
                    currentOrder.change = change;
                    
                    document.getElementById('changeDisplay').style.display = 'block';
                    document.getElementById('changeAmount').textContent = `Rp ${formatNumber(change)}`;
                } else {
                    document.getElementById('changeDisplay').style.display = 'none';
                    currentOrder.change = 0;
                }
            });
        }

        // Search menu
        document.getElementById('menuSearchKasir').addEventListener('input', function(e) {
            const search = e.target.value.toLowerCase();
            document.querySelectorAll('.menu-item-kasir').forEach(item => {
                const name = item.querySelector('.menu-item-name').textContent.toLowerCase();
                item.style.display = name.includes(search) ? 'block' : 'none';
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'k') {
                e.preventDefault();
                document.getElementById('menuSearchKasir').focus();
            }
        });
    }

    // Utility Functions
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function showNotification(message, type = 'info') {
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });

        Toast.fire({
            icon: type,
            title: message
        });
    }

    // Initialize on load
    document.addEventListener('DOMContentLoaded', init);

    console.log('✅ Kasir Dashboard initialized');
    console.log('💻 Cafe Acumalaka by Naufal Dzakwan');

})();
