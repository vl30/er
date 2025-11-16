/**
 * TRACKING PAGE - JAVASCRIPT
 * Cafe Acumalaka by Naufal Dzakwan
 */

(function() {
    'use strict';

    let currentOrder = null;
    let progressInterval = null;

    function init() {
        setupEventListeners();
        checkUrlParams();
    }

    // Check URL parameters for order ID
    function checkUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = urlParams.get('id');
        
        if (orderId) {
            document.getElementById('orderIdInput').value = orderId;
            trackOrder(orderId);
        }
    }

    // Setup Event Listeners
    function setupEventListeners() {
        document.getElementById('trackOrderBtn').addEventListener('click', function() {
            const orderId = document.getElementById('orderIdInput').value.trim();
            if (orderId) {
                trackOrder(orderId);
            } else {
                Swal.fire({
                    icon: 'warning',
                    title: 'Order ID Required',
                    text: 'Please enter your order ID'
                });
            }
        });

        // Allow Enter key to track
        document.getElementById('orderIdInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                document.getElementById('trackOrderBtn').click();
            }
        });
    }

    // Track Order
    async function trackOrder(orderId) {
        try {
            const response = await fetch(`api/orders.php?id=${orderId}`);
            
            if (!response.ok) {
                throw new Error('Order not found');
            }
            
            const order = await response.json();

            currentOrder = order;
            displayOrderTracking(order);
            
            document.getElementById('trackingResult').style.display = 'block';
            document.getElementById('noOrderFound').style.display = 'none';

            // Start progress simulation based on actual status
            startProgressSimulation();
        } catch (error) {
            console.error('Error tracking order:', error);
            document.getElementById('trackingResult').style.display = 'none';
            document.getElementById('noOrderFound').style.display = 'block';
        }
    }

    // Display Order Tracking
    function displayOrderTracking(order) {
        const orderId = order.order_id || order.id || order.orderId;
        const customerName = order.customer_name || order.customerName || order.customer || 'Guest';
        const tableNum = order.table_number || order.table;
        const orderDate = order.created_at || order.timestamp || order.date || new Date().toISOString();
        
        document.getElementById('displayOrderId').textContent = orderId;
        document.getElementById('customerName').textContent = customerName;
        document.getElementById('tableNumber').textContent = tableNum === 'takeaway' ? 'Take Away' : `Table ${tableNum || 'N/A'}`;
        document.getElementById('orderTime').textContent = new Date(orderDate).toLocaleString('id-ID');

        // Order Status Badge
        const statusBadge = document.getElementById('orderStatusBadge');
        switch(order.status) {
            case 'preparing':
                statusBadge.className = 'order-status-badge preparing';
                statusBadge.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Preparing';
                break;
            case 'ready':
                statusBadge.className = 'order-status-badge ready';
                statusBadge.innerHTML = '<i class="fas fa-check-circle me-2"></i>Ready';
                break;
            default:
                statusBadge.className = 'order-status-badge processing';
                statusBadge.innerHTML = '<i class="fas fa-clock me-2"></i>Processing';
        }

        const orderTime = new Date(order.created_at || order.timestamp || order.date);
        const estimatedMinutes = 8;
        const readyTime = new Date(orderTime.getTime() + estimatedMinutes * 60000);
        startCountdown(readyTime);

        // Barista Info
        document.getElementById('baristaName').textContent = order.barista_name || order.barista || 'Will be assigned';

        const itemsList = document.getElementById('orderItemsList');
        itemsList.innerHTML = '';
        
        order.items.forEach(item => {
            const row = document.createElement('tr');
            let customization = 'Standard';
            
            if (item.customization) {
                if (typeof item.customization === 'string') {
                    try {
                        const custom = JSON.parse(item.customization);
                        customization = `${custom.temperature || ''}, ${custom.sugarLevel || ''}% sugar`;
                    } catch (e) {
                        customization = item.customization;
                    }
                } else {
                    customization = `${item.customization.temperature || ''}, ${item.customization.sugarLevel || ''}% sugar`;
                }
            }
            
            const itemName = item.product_name || item.name;
            const itemPrice = parseFloat(item.price) || 0;
            const itemQty = parseInt(item.quantity) || 1;
            
            row.innerHTML = `
                <td>${itemName}</td>
                <td><small class="text-muted">${customization}</small></td>
                <td>${itemQty}</td>
                <td class="text-end">Rp ${formatNumber(itemPrice * itemQty)}</td>
            `;
            itemsList.appendChild(row);
        });

        document.getElementById('orderTotal').textContent = `Rp ${formatNumber(parseFloat(order.total) || 0)}`;

        // Update timeline based on status
        updateTimeline(order.status);
    }

    // Update Timeline
    function updateTimeline(status) {
        const stages = ['received', 'grinding', 'brewing', 'quality', 'ready'];
        let currentStageIndex = 0;

        switch(status) {
            case 'received':
                currentStageIndex = 0;
                break;
            case 'preparing':
                currentStageIndex = 2;
                break;
            case 'ready':
                currentStageIndex = 4;
                break;
        }

        document.querySelectorAll('.timeline-item').forEach((item, index) => {
            item.classList.remove('completed', 'active');
            
            if (index < currentStageIndex) {
                item.classList.add('completed');
                item.querySelector('.time-stamp').textContent = 'Completed';
            } else if (index === currentStageIndex) {
                item.classList.add('active');
                item.querySelector('.time-stamp').textContent = 'In progress...';
            } else {
                item.querySelector('.time-stamp').textContent = 'Pending';
            }
        });

        // Update progress bar
        const progress = ((currentStageIndex + 1) / stages.length) * 100;
        document.getElementById('brewProgress').style.width = `${progress}%`;
    }

    // Start Progress Simulation
    function startProgressSimulation() {
        if (progressInterval) {
            clearInterval(progressInterval);
        }

        let progress = 40;
        const progressBar = document.getElementById('brewProgress');

        progressInterval = setInterval(() => {
            if (progress < 100) {
                progress += Math.random() * 5;
                if (progress > 100) progress = 100;
                
                progressBar.style.width = `${progress}%`;

                // Update timeline stages
                if (progress > 60 && progress < 80) {
                    updateTimelineStage('brewing');
                } else if (progress >= 80 && progress < 95) {
                    updateTimelineStage('quality');
                } else if (progress >= 95) {
                    updateTimelineStage('ready');
                    clearInterval(progressInterval);
                    
                    // Show notification
                    Swal.fire({
                        icon: 'success',
                        title: 'Order Ready!',
                        text: 'Your order is ready for pickup',
                        timer: 3000
                    });
                }
            }
        }, 2000);
    }

    // Update Timeline Stage
    function updateTimelineStage(stage) {
        const stageElement = document.querySelector(`.timeline-item[data-stage="${stage}"]`);
        if (stageElement && !stageElement.classList.contains('active')) {
            // Mark previous as completed
            document.querySelectorAll('.timeline-item.active').forEach(item => {
                item.classList.remove('active');
                item.classList.add('completed');
                item.querySelector('.time-stamp').textContent = 'Completed';
            });

            // Mark current as active
            stageElement.classList.add('active');
            stageElement.querySelector('.time-stamp').textContent = 'In progress...';
        }
    }

    // Countdown Timer
    function startCountdown(targetTime) {
        function updateCountdown() {
            const now = new Date();
            const diff = targetTime - now;

            if (diff <= 0) {
                document.getElementById('estimatedTime').textContent = '00:00';
                return;
            }

            const minutes = Math.floor(diff / 60000);
            const seconds = Math.floor((diff % 60000) / 1000);
            
            document.getElementById('estimatedTime').textContent = 
                `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }

        updateCountdown();
        setInterval(updateCountdown, 1000);
    }

    // Utility Functions
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    // Initialize on load
    document.addEventListener('DOMContentLoaded', init);

    console.log('✅ Tracking page initialized');

})();
