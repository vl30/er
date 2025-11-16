<?php
/**
 * Products API
 * GET /api/products.php - Get all products
 * GET /api/products.php?id=1 - Get single product
 */

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single product
            $stmt = $db->prepare("SELECT * FROM products WHERE id = ? AND is_available = 1");
            $stmt->execute([$_GET['id']]);
            $product = $stmt->fetch();
            
            if (!$product) {
                sendError('Product not found', 404);
            }
            
            sendResponse($product);
        } else {
            // Get all products
            $category = $_GET['category'] ?? null;
            
            if ($category) {
                $stmt = $db->prepare("SELECT * FROM products WHERE category = ? AND is_available = 1 ORDER BY name");
                $stmt->execute([$category]);
            } else {
                $stmt = $db->query("SELECT * FROM products WHERE is_available = 1 ORDER BY category, name");
            }
            
            $products = $stmt->fetchAll();
            
            foreach ($products as &$product) {
                if (empty($product['image']) || substr($product['image'], 0, 1) !== '/') {
                    $product['image'] = '/assets/img/products/contoh.jpg';
                }
            }
            unset($product);
            
            sendResponse(['products' => $products]);
        }
        break;
        
    case 'POST':
        // Create product (admin only)
        $data = getRequestData();
        validateRequired($data, ['name', 'price', 'category']);
        
        $name = $data['name'];
        $description = $data['description'] ?? '';
        $price = floatval($data['price']);
        $category = $data['category'];
        $image = $data['image'] ?? '/assets/img/products/contoh.jpg';
        $badge = $data['badge'] ?? null;
        $temp = $data['temp'] ?? 'both';
        
        $stmt = $db->prepare("
            INSERT INTO products (name, description, price, category, image, badge, temp) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$name, $description, $price, $category, $image, $badge, $temp]);
        
        $productId = $db->lastInsertId();
        sendResponse(['id' => $productId, 'message' => 'Product created'], 201);
        break;
        
    case 'PUT':
        // Update product (admin only)
        $data = getRequestData();
        validateRequired($data, ['id']);
        
        $id = $data['id'];
        $updates = [];
        $params = [];
        
        if (isset($data['name'])) {
            $updates[] = "name = ?";
            $params[] = $data['name'];
        }
        if (isset($data['description'])) {
            $updates[] = "description = ?";
            $params[] = $data['description'];
        }
        if (isset($data['price'])) {
            $updates[] = "price = ?";
            $params[] = floatval($data['price']);
        }
        if (isset($data['category'])) {
            $updates[] = "category = ?";
            $params[] = $data['category'];
        }
        if (isset($data['image'])) {
            $updates[] = "image = ?";
            $params[] = $data['image'];
        }
        if (isset($data['badge'])) {
            $updates[] = "badge = ?";
            $params[] = $data['badge'];
        }
        if (isset($data['temp'])) {
            $updates[] = "temp = ?";
            $params[] = $data['temp'];
        }
        if (isset($data['is_available'])) {
            $updates[] = "is_available = ?";
            $params[] = intval($data['is_available']);
        }
        
        if (empty($updates)) {
            sendError('No fields to update', 400);
        }
        
        $params[] = $id;
        $sql = "UPDATE products SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        
        sendResponse(['message' => 'Product updated']);
        break;
        
    case 'DELETE':
        // Delete product (admin only)
        $id = $_GET['id'] ?? null;
        if (!$id) {
            sendError('Product ID required', 400);
        }
        
        $stmt = $db->prepare("UPDATE products SET is_available = 0 WHERE id = ?");
        $stmt->execute([$id]);
        
        sendResponse(['message' => 'Product deleted']);
        break;
        
    default:
        sendError('Method not allowed', 405);
}

