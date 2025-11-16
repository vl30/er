/**
 * ORDER PAGE - JAVASCRIPT
 * Cafe Acumalaka by Naufal Dzakwan
 */

(function() {
    'use strict';

    let currentStep = 1;
    let orderData = {
        table: null,
        tableName: '',
        duration: 'quick',
        items: [],
        customizations: {},
        customerName: '',
        specialInstructions: ''
    };

    let menuItems = [];

    async function init() {
        setupTableSelection();
        setupStepNavigation();
        await loadMenuItemsFromAPI();
        loadMenuItems();
        updateOrderSummary();
    }

    // Load Menu Items from API
    async function loadMenuItemsFromAPI() {
        try {
            const response = await fetch('api/products.php');
            const data = await response.json();
            
            if (data.products && Array.isArray(data.products)) {
                menuItems = data.products.map(item => ({
                    id: parseInt(item.id),
                    name: item.name,
                    price: parseFloat(item.price),
                    category: item.category,
                    image: item.image || '/assets/img/products/contoh.jpg'
                }));
            }
        } catch (error) {
            console.error('Error loading menu:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Gagal memuat menu. Silakan refresh halaman.'
            });
        }
    }

    // Table Selection
    function setupTableSelection() {
        document.querySelectorAll('[data-table]').forEach(tableCard => {
            const tableNum = tableCard.dataset.table;
            const card = tableCard.querySelector('.table-card');
            
            if (!card.classList.contains('occupied')) {
                card.addEventListener('click', function() {
                    // Remove previous selection
                    document.querySelectorAll('.table-card').forEach(c => c.classList.remove('selected'));
                    
                    // Select this table
                    this.classList.add('selected');
                    orderData.table = tableNum;
                    orderData.tableName = this.querySelector('h5').textContent;
                    
                    updateSelectedTableInfo();
                    updateNextButton();
                });
            }
        });

        // Duration selection
        document.querySelectorAll('input[name="duration"]').forEach(radio => {
            radio.addEventListener('change', function() {
                orderData.duration = this.value;
            });
        });
    }

    // Step Navigation
    function setupStepNavigation() {
        document.getElementById('nextStepBtn').addEventListener('click', nextStep);
        document.getElementById('prevStepBtn').addEventListener('click', prevStep);
    }

    function nextStep() {
        if (currentStep === 1 && !orderData.table) {
            Swal.fire({
                icon: 'warning',
                title: 'Select a Table',
                text: 'Please select a table before continuing'
            });
            return;
        }

        if (currentStep === 2 && orderData.items.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Add Items',
                text: 'Please add at least one item to your order'
            });
            return;
        }

        if (currentStep === 4) {
            submitOrder();
            return;
        }

        currentStep++;
        updateStepUI();
    }

    function prevStep() {
        if (currentStep > 1) {
            currentStep--;
            updateStepUI();
        }
    }

    function updateStepUI() {
        // Update step indicators
        document.querySelectorAll('.step').forEach((step, index) => {
            step.classList.remove('active', 'completed');
            if (index + 1 < currentStep) {
                step.classList.add('completed');
            } else if (index + 1 === currentStep) {
                step.classList.add('active');
            }
        });

        // Update step content
        document.querySelectorAll('.order-step-content').forEach((content, index) => {
            content.classList.remove('active');
            if (index + 1 === currentStep) {
                content.classList.add('active');
            }
        });

        // Update buttons
        const nextBtn = document.getElementById('nextStepBtn');
        const prevBtn = document.getElementById('prevStepBtn');
        
        prevBtn.style.display = currentStep > 1 ? 'block' : 'none';
        
        if (currentStep === 4) {
            nextBtn.innerHTML = '<i class="fas fa-check-circle me-2"></i>Place Order';
            nextBtn.className = 'btn btn-success w-100';
        } else {
            nextBtn.innerHTML = '<i class="fas fa-arrow-right me-2"></i>Next Step';
            nextBtn.className = 'btn btn-primary w-100';
        }

        updateNextButton();
    }

    function updateNextButton() {
        const nextBtn = document.getElementById('nextStepBtn');
        let enabled = false;

        switch(currentStep) {
            case 1:
                enabled = orderData.table !== null;
                break;
            case 2:
                enabled = orderData.items.length > 0;
                break;
            case 3:
                enabled = true;
                break;
            case 4:
                const customerName = document.getElementById('customerName').value;
                enabled = customerName.trim() !== '';
                break;
        }

        nextBtn.disabled = !enabled;
    }

    // Display Menu Items
    function loadMenuItems() {
        const container = document.getElementById('menuItems');
        if (!container) return;
        
        container.innerHTML = '';

        if (menuItems.length === 0) {
            container.innerHTML = '<div class="col-12 text-center py-5"><div class="spinner-border" role="status"></div><p class="mt-3">Memuat menu...</p></div>';
            return;
        }

        menuItems.forEach(item => {
            const itemCard = document.createElement('div');
            itemCard.className = 'col-md-4 col-sm-6 mb-3';
            itemCard.innerHTML = `
                <div class="card menu-item-order h-100">
                    <div class="card-body text-center">
                        <img src="${item.image}" alt="${item.name}" class="img-fluid mb-3" style="max-height: 150px; object-fit: cover; border-radius: 8px;" onerror="this.src='/assets/img/products/contoh.jpg'">
                        <h5 class="card-title">${item.name}</h5>
                        <p class="text-primary fw-bold">Rp ${formatNumber(item.price)}</p>
                        <button class="btn btn-primary btn-sm" onclick="addItemToOrder(${item.id})">
                            <i class="fas fa-plus me-2"></i>Add
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(itemCard);
        });
    }

    // Add Item to Order
    window.addItemToOrder = function(itemId) {
        const item = menuItems.find(i => i.id === itemId);
        if (!item) return;

        const existingItem = orderData.items.find(i => i.id === itemId);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            orderData.items.push({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: 1
            });
        }

        updateOrderSummary();
        updateNextButton();
        
        Swal.fire({
            icon: 'success',
            title: 'Added!',
            text: `${item.name} added to order`,
            timer: 1500,
            showConfirmButton: false
        });
    };

    // Remove Item from Order
    window.removeItemFromOrder = function(itemId) {
        orderData.items = orderData.items.filter(i => i.id !== itemId);
        updateOrderSummary();
        updateNextButton();
    };

    // Update Order Summary
    function updateOrderSummary() {
        const container = document.getElementById('orderItems');
        
        if (orderData.items.length === 0) {
            container.innerHTML = `
                <div class="empty-order">
                    <i class="fas fa-shopping-cart"></i>
                    <p>No items added</p>
                </div>
            `;
        } else {
            container.innerHTML = '';
            orderData.items.forEach(item => {
                const itemEl = document.createElement('div');
                itemEl.className = 'order-item mb-2 p-2 bg-light rounded';
                itemEl.innerHTML = `
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <strong>${item.name}</strong>
                            <small class="d-block text-muted">x${item.quantity}</small>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <span class="fw-bold">Rp ${formatNumber(item.price * item.quantity)}</span>
                            <button class="btn btn-sm btn-danger" onclick="removeItemFromOrder(${item.id})">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `;
                container.appendChild(itemEl);
            });
        }

        // Calculate totals
        const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = Math.round(subtotal * 0.1);
        const total = subtotal + tax;

        document.getElementById('subtotal').textContent = `Rp ${formatNumber(subtotal)}`;
        document.getElementById('tax').textContent = `Rp ${formatNumber(tax)}`;
        document.getElementById('total').textContent = `Rp ${formatNumber(total)}`;
    }

    // Update Selected Table Info
    function updateSelectedTableInfo() {
        const container = document.getElementById('selectedTableInfo');
        if (orderData.table) {
            container.innerHTML = `
                <div class="d-flex align-items-center gap-2">
                    <i class="fas fa-chair text-success"></i>
                    <div>
                        <strong>${orderData.tableName}</strong>
                        <small class="d-block text-muted">${orderData.duration === 'quick' ? 'Quick Coffee (30 min)' : 'Work Session (2 hours)'}</small>
                    </div>
                </div>
            `;
        }
    }

    // Submit Order
    async function submitOrder() {
        const customerName = document.getElementById('customerName').value;
        const specialInstructions = document.getElementById('specialInstructions').value;

        if (!customerName.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'Customer Name Required',
                text: 'Please enter your name'
            });
            return;
        }

        orderData.customerName = customerName;
        orderData.specialInstructions = specialInstructions;
        
        // Calculate final totals
        const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = Math.round(subtotal * 0.1);
        const total = subtotal + tax;

        // Prepare order items for API
        const orderItems = orderData.items.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            customization: item.customization || null
        }));

        try {
            const placeOrder = async () => {
                const response = await fetch('api/orders.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        customer_name: customerName,
                        table_number: orderData.table,
                        items: orderItems,
                        special_instructions: specialInstructions,
                        source: 'online'
                    })
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to place order');
                }

                const result = await response.json();
                const orderId = result.order_id || (result.order && result.order.order_id);
                const baristaName = result.order && result.order.barista_name ? result.order.barista_name : 'Will be assigned';
                
                if (!orderId) {
                    throw new Error('Order ID not received');
                }
                return { result, orderId, baristaName };
            };
            
            const { result, orderId, baristaName } = await placeOrder();
            
            if (!orderId) {
                throw new Error('Order ID not received');
            }
            
            Swal.fire({
                icon: 'success',
                title: 'Order Placed!',
                html: `
                    <p class="mb-3">Your order has been successfully placed</p>
                    <div class="alert alert-info">
                        <strong>Order ID:</strong> ${orderId}
                    </div>
                    <p>Barista: ${baristaName}</p>
                    <p>Please save this ID to track your order</p>
                `,
                confirmButtonText: 'Track My Order',
                showCancelButton: true,
                cancelButtonText: 'Back to Home'
            }).then((swalResult) => {
                if (swalResult.isConfirmed) {
                    window.location.href = `lacak-pesanan.html?id=${orderId}`;
                } else {
                    window.location.href = 'index.html';
                }
            });
        } catch (error) {
            console.error('Error placing order:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Gagal memproses pesanan: ' + error.message
            });
        }
    }


    // Utility Functions
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    // Event listener for customer name input
    document.addEventListener('DOMContentLoaded', function() {
        init();
        
        const customerNameInput = document.getElementById('customerName');
        if (customerNameInput) {
            customerNameInput.addEventListener('input', updateNextButton);
        }
    });

    console.log('✅ Order page initialized');

})();
