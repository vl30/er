<?php
/**
 * Orders API
 * GET /api/orders.php - Get all orders
 * GET /api/orders.php?id=ORDER_ID - Get single order
 * POST /api/orders.php - Create new order
 * PUT /api/orders.php - Update order status
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single order by order_id
            $orderId = $_GET['id'];
            $stmt = $db->prepare("
                SELECT o.*, b.user_id, u.name as barista_name
                FROM orders o
                LEFT JOIN baristas b ON o.barista_id = b.id
                LEFT JOIN users u ON b.user_id = u.id
                WHERE o.order_id = ?
            ");
            $stmt->execute([$orderId]);
            $order = $stmt->fetch();
            
            if (!$order) {
                sendError('Order not found', 404);
            }
            
            // Get order items
            $stmt = $db->prepare("SELECT * FROM order_items WHERE order_id = ?");
            $stmt->execute([$order['id']]);
            $order['items'] = $stmt->fetchAll();
            
            // Parse customization JSON
            foreach ($order['items'] as &$item) {
                if ($item['customization']) {
                    $item['customization'] = json_decode($item['customization'], true);
                }
            }
            
            sendResponse($order);
        } else {
            $status = $_GET['status'] ?? null;
            $baristaId = $_GET['barista_id'] ?? null;
            $limit = intval($_GET['limit'] ?? 50);
            
            $sql = "
                SELECT o.*, b.user_id, u.name as barista_name
                FROM orders o
                LEFT JOIN baristas b ON o.barista_id = b.id
                LEFT JOIN users u ON b.user_id = u.id
                WHERE 1=1
            ";
            $params = [];
            
            if ($status) {
                if (strpos($status, ',') !== false) {
                    $statuses = explode(',', $status);
                    $placeholders = implode(',', array_fill(0, count($statuses), '?'));
                    $sql .= " AND o.status IN ($placeholders)";
                    $params = array_merge($params, $statuses);
                } else {
                    $sql .= " AND o.status = ?";
                    $params[] = $status;
                }
            }
            if ($baristaId) {
                $sql .= " AND o.barista_id = ?";
                $params[] = $baristaId;
            }
            
            $sql .= " ORDER BY o.created_at DESC LIMIT ?";
            $params[] = $limit;
            
            $stmt = $db->prepare($sql);
            $stmt->execute($params);
            $orders = $stmt->fetchAll();
            
            // Get items for each order
            foreach ($orders as &$order) {
                $stmt = $db->prepare("SELECT * FROM order_items WHERE order_id = ?");
                $stmt->execute([$order['id']]);
                $items = $stmt->fetchAll();
                
                foreach ($items as &$item) {
                    if ($item['customization']) {
                        $item['customization'] = json_decode($item['customization'], true);
                    }
                }
                unset($item);
                
                $order['items'] = $items;
            }
            unset($order);
            
            sendResponse(['orders' => $orders]);
        }
        break;
        
    case 'POST':
        // Create new order
        $data = getRequestData();
        validateRequired($data, ['customer_name', 'items']);
        
        try {
            $db->beginTransaction();
            
            // Generate order ID
            $date = date('Ymd');
            $stmt = $db->query("SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = CURDATE()");
            $count = $stmt->fetch()['count'] + 1;
            $orderId = 'ACM-' . $date . '-' . str_pad($count, 3, '0', STR_PAD_LEFT);
            
            // Calculate totals
            $subtotal = 0;
            foreach ($data['items'] as $item) {
                $subtotal += floatval($item['price']) * intval($item['quantity']);
            }
            $tax = round($subtotal * 0.1);
            $total = $subtotal + $tax;
            
            // Insert order
            $stmt = $db->prepare("
                INSERT INTO orders (order_id, customer_name, table_number, subtotal, tax, total, 
                                  payment_method, amount_paid, change_amount, status, special_instructions, source)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
            ");
            
            $tableNumber = $data['table'] ?? $data['table_number'] ?? null;
            $paymentMethod = $data['payment_method'] ?? 'cash';
            $amountPaid = $data['amount_paid'] ?? $total;
            $changeAmount = $data['change'] ?? ($amountPaid - $total);
            $specialInstructions = $data['special_instructions'] ?? '';
            $source = $data['source'] ?? 'online';
            
            $stmt->execute([
                $orderId, $data['customer_name'], $tableNumber, $subtotal, $tax, $total,
                $paymentMethod, $amountPaid, $changeAmount, $specialInstructions, $source
            ]);
            
            $orderDbId = $db->lastInsertId();
            
            $stmt = $db->prepare("
                INSERT INTO order_items (order_id, product_id, product_name, price, quantity, customization, subtotal)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            
            foreach ($data['items'] as $item) {
                $customization = isset($item['customization']) ? json_encode($item['customization']) : null;
                $itemSubtotal = floatval($item['price']) * intval($item['quantity']);
                
                $stmt->execute([
                    $orderDbId,
                    $item['id'] ?? $item['product_id'] ?? 0,
                    $item['name'],
                    floatval($item['price']),
                    intval($item['quantity']),
                    $customization,
                    $itemSubtotal
                ]);
            }
            
            // Create initial timeline
            $stmt = $db->prepare("INSERT INTO order_timeline (order_id, stage, status) VALUES (?, 'received', 'completed')");
            $stmt->execute([$orderDbId]);
            
            // Auto-assign to available barista
            assignOrderToBarista($db, $orderDbId);
            
            $db->commit();
            
            // Get created order
            $stmt = $db->prepare("
                SELECT o.*, b.user_id, u.name as barista_name
                FROM orders o
                LEFT JOIN baristas b ON o.barista_id = b.id
                LEFT JOIN users u ON b.user_id = u.id
                WHERE o.id = ?
            ");
            $stmt->execute([$orderDbId]);
            $order = $stmt->fetch();
            
            $stmt = $db->prepare("SELECT * FROM order_items WHERE order_id = ?");
            $stmt->execute([$orderDbId]);
            $order['items'] = $stmt->fetchAll();
            
            sendResponse(['order' => $order, 'order_id' => $orderId], 201);
            
        } catch (Exception $e) {
            $db->rollBack();
            sendError('Failed to create order: ' . $e->getMessage(), 500);
        }
        break;
        
    case 'PUT':
        // Update order status
        $data = getRequestData();
        validateRequired($data, ['order_id']);
        
        $orderId = $data['order_id'];
        $updates = [];
        $params = [];
        
        if (isset($data['status'])) {
            $updates[] = "status = ?";
            $params[] = $data['status'];
        }
        if (isset($data['barista_id'])) {
            $updates[] = "barista_id = ?";
            $params[] = $data['barista_id'];
        }
        
        if (empty($updates)) {
            sendError('No fields to update', 400);
        }
        
        // Get order database ID
        $stmt = $db->prepare("SELECT id FROM orders WHERE order_id = ?");
        $stmt->execute([$orderId]);
        $order = $stmt->fetch();
        
        if (!$order) {
            sendError('Order not found', 404);
        }
        
        $params[] = $order['id'];
        $sql = "UPDATE orders SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        
        sendResponse(['message' => 'Order updated']);
        break;
        
    default:
        sendError('Method not allowed', 405);
}

// Helper function to assign order to available barista
function assignOrderToBarista($db, $orderId) {
    // Find available barista (online and not on break)
    $stmt = $db->query("
        SELECT b.id, b.user_id, b.current_orders_count
        FROM baristas b
        JOIN users u ON b.user_id = u.id
        WHERE b.is_online = 1 AND b.is_on_break = 0 AND u.is_active = 1
        ORDER BY b.current_orders_count ASC
        LIMIT 1
    ");
    $barista = $stmt->fetch();
    
    if ($barista) {
        // Assign order
        $stmt = $db->prepare("UPDATE orders SET barista_id = ?, status = 'assigned' WHERE id = ?");
        $stmt->execute([$barista['id'], $orderId]);
        
        // Update barista order count
        $stmt = $db->prepare("UPDATE baristas SET current_orders_count = current_orders_count + 1 WHERE id = ?");
        $stmt->execute([$barista['id']]);
        
        // Record assignment
        $stmt = $db->prepare("INSERT INTO order_assignments (order_id, barista_id, status) VALUES (?, ?, 'assigned')");
        $stmt->execute([$orderId, $barista['id']]);
        
        return $barista['id'];
    } else {
        // No available barista - order stays pending
        return null;
    }
}

