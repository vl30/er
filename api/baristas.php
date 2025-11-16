<?php
/**
 * Baristas API
 * GET /api/baristas.php - Get all baristas
 * GET /api/baristas.php?id=1 - Get single barista
 * PUT /api/baristas.php - Update barista status (online/break)
 * POST /api/baristas.php?action=reject - Reject order
 * POST /api/baristas.php?action=update_timeline - Update order timeline
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single barista
            $stmt = $db->prepare("
                SELECT b.*, u.name, u.username
                FROM baristas b
                JOIN users u ON b.user_id = u.id
                WHERE b.id = ?
            ");
            $stmt->execute([$_GET['id']]);
            $barista = $stmt->fetch();
            
            if (!$barista) {
                sendError('Barista not found', 404);
            }
            
            sendResponse($barista);
        } else {
            // Get all baristas
            $onlineOnly = isset($_GET['online_only']) && $_GET['online_only'] == '1';
            
            $sql = "
                SELECT b.*, u.name, u.username
                FROM baristas b
                JOIN users u ON b.user_id = u.id
                WHERE u.is_active = 1
            ";
            
            if ($onlineOnly) {
                $sql .= " AND b.is_online = 1 AND b.is_on_break = 0";
            }
            
            $sql .= " ORDER BY u.name";
            
            $stmt = $db->query($sql);
            $baristas = $stmt->fetchAll();
            
            sendResponse(['baristas' => $baristas]);
        }
        break;
        
    case 'POST':
        $action = $_GET['action'] ?? '';
        $data = getRequestData();
        
        if ($action === 'reject') {
            // Reject order
            validateRequired($data, ['order_id', 'barista_id', 'reason']);
            
            $orderId = $data['order_id'];
            $baristaId = $data['barista_id'];
            $reason = $data['reason'] ?? 'Barista rejected order';
            
            try {
                $db->beginTransaction();
                
                // Get order database ID
                $stmt = $db->prepare("SELECT id FROM orders WHERE order_id = ?");
                $stmt->execute([$orderId]);
                $order = $stmt->fetch();
                
                if (!$order) {
                    sendError('Order not found', 404);
                }
                
                // Record rejection
                $stmt = $db->prepare("
                    INSERT INTO order_assignments (order_id, barista_id, status, rejected_reason)
                    VALUES (?, ?, 'rejected', ?)
                ");
                $stmt->execute([$order['id'], $baristaId, $reason]);
                
                // Remove assignment
                $stmt = $db->prepare("UPDATE orders SET barista_id = NULL, status = 'pending' WHERE id = ?");
                $stmt->execute([$order['id']]);
                
                // Decrease barista order count
                $stmt = $db->prepare("UPDATE baristas SET current_orders_count = GREATEST(0, current_orders_count - 1) WHERE id = ?");
                $stmt->execute([$baristaId]);
                
                $stmt = $db->query("
                    SELECT b.id FROM baristas b
                    JOIN users u ON b.user_id = u.id
                    WHERE b.is_online = 1 AND b.is_on_break = 0 AND u.is_active = 1
                    ORDER BY b.current_orders_count ASC LIMIT 1
                ");
                $newBarista = $stmt->fetch();
                $newBaristaId = null;
                if ($newBarista) {
                    $stmt = $db->prepare("UPDATE orders SET barista_id = ?, status = 'assigned' WHERE id = ?");
                    $stmt->execute([$newBarista['id'], $order['id']]);
                    $stmt = $db->prepare("UPDATE baristas SET current_orders_count = current_orders_count + 1 WHERE id = ?");
                    $stmt->execute([$newBarista['id']]);
                    $stmt = $db->prepare("INSERT INTO order_assignments (order_id, barista_id, status) VALUES (?, ?, 'assigned')");
                    $stmt->execute([$order['id'], $newBarista['id']]);
                    $newBaristaId = $newBarista['id'];
                }
                
                if (!$newBaristaId) {
                    // Check if all baristas rejected
                    $stmt = $db->prepare("
                        SELECT COUNT(DISTINCT barista_id) as rejection_count
                        FROM order_assignments
                        WHERE order_id = ? AND status = 'rejected'
                    ");
                    $stmt->execute([$order['id']]);
                    $rejection = $stmt->fetch();
                    
                    // Get total online baristas
                    $stmt = $db->query("
                        SELECT COUNT(*) as total FROM baristas 
                        WHERE is_online = 1 AND is_on_break = 0
                    ");
                    $total = $stmt->fetch()['total'];
                    
                    // If all baristas rejected, cancel order
                    if ($rejection['rejection_count'] >= $total && $total > 0) {
                        $stmt = $db->prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?");
                        $stmt->execute([$order['id']]);
                        $db->commit();
                        sendResponse(['message' => 'Order cancelled - all baristas rejected', 'order_cancelled' => true]);
                    }
                }
                
                $db->commit();
                sendResponse(['message' => 'Order rejected and reassigned', 'new_barista_id' => $newBaristaId]);
                
            } catch (Exception $e) {
                $db->rollBack();
                sendError('Failed to reject order: ' . $e->getMessage(), 500);
            }
            
        } elseif ($action === 'update_timeline') {
            // Update order timeline stage
            validateRequired($data, ['order_id', 'stage', 'barista_id']);
            
            $orderId = $data['order_id'];
            $stage = $data['stage'];
            $baristaId = $data['barista_id'];
            
            // Get order database ID
            $stmt = $db->prepare("SELECT id FROM orders WHERE order_id = ?");
            $stmt->execute([$orderId]);
            $order = $stmt->fetch();
            
            if (!$order) {
                sendError('Order not found', 404);
            }
            
            // Get barista user_id
            $stmt = $db->prepare("SELECT user_id FROM baristas WHERE id = ?");
            $stmt->execute([$baristaId]);
            $barista = $stmt->fetch();
            
            if (!$barista) {
                sendError('Barista not found', 404);
            }
            
            $stmt = $db->prepare("
                INSERT INTO order_timeline (order_id, stage, status, updated_by)
                VALUES (?, ?, 'completed', ?)
                ON DUPLICATE KEY UPDATE status = 'completed', updated_by = ?, updated_at = NOW()
            ");
            $stmt->execute([$order['id'], $stage, $barista['user_id'], $barista['user_id']]);
            
            // If stage is 'ready', update order status
            if ($stage === 'ready') {
                $stmt = $db->prepare("UPDATE orders SET status = 'ready' WHERE id = ?");
                $stmt->execute([$order['id']]);
            } elseif ($stage === 'brewing') {
                $stmt = $db->prepare("UPDATE orders SET status = 'preparing' WHERE id = ?");
                $stmt->execute([$order['id']]);
            }
            
            sendResponse(['message' => 'Timeline updated']);
            
        } else {
            sendError('Invalid action', 400);
        }
        break;
        
    case 'PUT':
        // Update barista status (online/break)
        $data = getRequestData();
        validateRequired($data, ['barista_id']);
        
        $baristaId = $data['barista_id'];
        $updates = [];
        $params = [];
        
        if (isset($data['is_online'])) {
            $updates[] = "is_online = ?";
            $params[] = intval($data['is_online']);
        }
        if (isset($data['is_on_break'])) {
            $updates[] = "is_on_break = ?";
            $params[] = intval($data['is_on_break']);
            
            // If going on break, unassign all pending orders
            if (intval($data['is_on_break']) == 1) {
                $stmt = $db->prepare("
                    SELECT id FROM orders 
                    WHERE barista_id = ? AND status IN ('pending', 'assigned', 'preparing')
                ");
                $stmt->execute([$baristaId]);
                $orders = $stmt->fetchAll();
                
                foreach ($orders as $order) {
                    // Unassign
                    $stmt = $db->prepare("UPDATE orders SET barista_id = NULL, status = 'pending' WHERE id = ?");
                    $stmt->execute([$order['id']]);
                    
                    $stmt = $db->query("
                        SELECT b.id FROM baristas b
                        JOIN users u ON b.user_id = u.id
                        WHERE b.is_online = 1 AND b.is_on_break = 0 AND u.is_active = 1
                        ORDER BY b.current_orders_count ASC LIMIT 1
                    ");
                    $newBarista = $stmt->fetch();
                    if ($newBarista) {
                        $stmt = $db->prepare("UPDATE orders SET barista_id = ?, status = 'assigned' WHERE id = ?");
                        $stmt->execute([$newBarista['id'], $order['id']]);
                        $stmt = $db->prepare("UPDATE baristas SET current_orders_count = current_orders_count + 1 WHERE id = ?");
                        $stmt->execute([$newBarista['id']]);
                    }
                }
                
                // Reset order count
                $updates[] = "current_orders_count = 0";
            }
        }
        
        if (empty($updates)) {
            sendError('No fields to update', 400);
        }
        
        $params[] = $baristaId;
        $sql = "UPDATE baristas SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        
        sendResponse(['message' => 'Barista status updated']);
        break;
        
    default:
        sendError('Method not allowed', 405);
}

