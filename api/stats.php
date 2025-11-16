<?php
/**
 * Statistics API
 * GET /api/stats.php - Get dashboard statistics
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

if ($method !== 'GET') {
    sendError('Method not allowed', 405);
}

$today = date('Y-m-d');
$stats = [];

// Today's Revenue
$stmt = $db->prepare("
    SELECT COALESCE(SUM(total), 0) as revenue
    FROM orders
    WHERE DATE(created_at) = ? AND status != 'cancelled'
");
$stmt->execute([$today]);
$stats['today_revenue'] = floatval($stmt->fetch()['revenue']);

// Today's Orders
$stmt = $db->prepare("
    SELECT COUNT(*) as count
    FROM orders
    WHERE DATE(created_at) = ? AND status != 'cancelled'
");
$stmt->execute([$today]);
$stats['today_orders'] = intval($stmt->fetch()['count']);

// Total Customers (unique)
$stmt = $db->query("
    SELECT COUNT(DISTINCT customer_name) as count
    FROM orders
    WHERE status != 'cancelled'
");
$stats['total_customers'] = intval($stmt->fetch()['count']);

// Products Sold Today
$stmt = $db->prepare("
    SELECT COALESCE(SUM(oi.quantity), 0) as count
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    WHERE DATE(o.created_at) = ? AND o.status != 'cancelled'
");
$stmt->execute([$today]);
$stats['products_sold'] = intval($stmt->fetch()['count']);

// Active Orders
$stmt = $db->query("
    SELECT COUNT(*) as count
    FROM orders
    WHERE status IN ('pending', 'assigned', 'preparing', 'ready')
");
$stats['active_orders'] = intval($stmt->fetch()['count']);

// Online Baristas
$stmt = $db->query("
    SELECT COUNT(*) as count
    FROM baristas
    WHERE is_online = 1 AND is_on_break = 0
");
$stats['online_baristas'] = intval($stmt->fetch()['count']);

sendResponse($stats);

