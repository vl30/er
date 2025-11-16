# 🔌 API Documentation - Cafe Acumalaka

## Overview

Dokumentasi ini menjelaskan struktur API yang dibutuhkan untuk integrasi backend PHP native dengan frontend Cafe Acumalaka.

## Base URL

```
http://localhost/cafe/api/
```

## Authentication

Untuk kasir dashboard, gunakan session-based authentication:

```php
session_start();
if (!isset($_SESSION['kasir_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}
```

## Data Structures

### Order Object

```json
{
    "id": "ACM-20241026-001",
    "table": "1",
    "customerName": "John Doe",
    "items": [
        {
            "id": 1,
            "menuId": 1,
            "name": "Acumalaka Signature",
            "price": 35000,
            "quantity": 2,
            "customization": {
                "temperature": "hot",
                "sugarLevel": "100",
                "milkType": "dairy",
                "iceLevel": "normal"
            }
        }
    ],
    "subtotal": 70000,
    "tax": 7000,
    "total": 77000,
    "status": "preparing",
    "timestamp": "2024-10-26T08:30:00Z",
    "barista": "Ahmad Rizki",
    "specialInstructions": "Extra hot please"
}
```

### Menu Item Object

```json
{
    "id": 1,
    "name": "Acumalaka Signature",
    "description": "Espresso blend dengan notes chocolate & caramel",
    "price": 35000,
    "category": "signature",
    "available": true,
    "image": "signature-1.jpg",
    "temperature_options": ["hot", "iced"],
    "customizable": true
}
```

## Endpoints

### 1. Menu Management

#### GET /api/menu.php

Mendapatkan semua menu items.

**Query Parameters:**
- `category` (optional) - Filter by category: signature, manual-brew, sweet, food
- `available` (optional) - Filter by availability: true/false

**Response:**
```json
{
    "success": true,
    "data": [
        {
            "id": 1,
            "name": "Acumalaka Signature",
            "price": 35000,
            "category": "signature",
            "available": true
        }
    ]
}
```

**Example PHP:**
```php
<?php
header('Content-Type: application/json');
require_once 'db.php';

$category = $_GET['category'] ?? null;
$available = $_GET['available'] ?? null;

$sql = "SELECT * FROM menu WHERE 1=1";
if ($category) {
    $sql .= " AND category = ?";
}
if ($available !== null) {
    $sql .= " AND available = ?";
}

$stmt = $pdo->prepare($sql);
// Execute and fetch...

echo json_encode([
    'success' => true,
    'data' => $results
]);
?>
```

#### GET /api/menu.php?id={id}

Mendapatkan detail menu item.

**Response:**
```json
{
    "success": true,
    "data": {
        "id": 1,
        "name": "Acumalaka Signature",
        "description": "Espresso blend dengan notes chocolate & caramel",
        "price": 35000,
        "category": "signature",
        "available": true,
        "image": "signature-1.jpg"
    }
}
```

### 2. Order Management

#### POST /api/orders.php

Membuat order baru.

**Request Body:**
```json
{
    "table": "1",
    "customerName": "John Doe",
    "items": [
        {
            "menuId": 1,
            "quantity": 2,
            "customization": {
                "temperature": "hot",
                "sugarLevel": "100",
                "milkType": "dairy",
                "iceLevel": "normal"
            }
        }
    ],
    "specialInstructions": "Extra hot please"
}
```

**Response:**
```json
{
    "success": true,
    "message": "Order created successfully",
    "data": {
        "orderId": "ACM-20241026-001",
        "total": 77000,
        "estimatedTime": 8
    }
}
```

**Example PHP:**
```php
<?php
header('Content-Type: application/json');
require_once 'db.php';

$input = json_decode(file_get_contents('php://input'), true);

// Validate input
if (!isset($input['table']) || !isset($input['customerName']) || empty($input['items'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid input']);
    exit;
}

// Generate order ID
$orderId = 'ACM-' . date('Ymd') . '-' . str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);

// Calculate totals
$subtotal = 0;
foreach ($input['items'] as $item) {
    $menuItem = getMenuItem($item['menuId']);
    $subtotal += $menuItem['price'] * $item['quantity'];
}
$tax = $subtotal * 0.1;
$total = $subtotal + $tax;

// Insert order
$sql = "INSERT INTO orders (id, table_number, customer_name, subtotal, tax, total, status, created_at) 
        VALUES (?, ?, ?, ?, ?, ?, 'preparing', NOW())";
$stmt = $pdo->prepare($sql);
$stmt->execute([$orderId, $input['table'], $input['customerName'], $subtotal, $tax, $total]);

// Insert order items
foreach ($input['items'] as $item) {
    $sql = "INSERT INTO order_items (order_id, menu_id, quantity, customization) 
            VALUES (?, ?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $orderId, 
        $item['menuId'], 
        $item['quantity'], 
        json_encode($item['customization'])
    ]);
}

echo json_encode([
    'success' => true,
    'message' => 'Order created successfully',
    'data' => [
        'orderId' => $orderId,
        'total' => $total,
        'estimatedTime' => 8
    ]
]);
?>
```

#### GET /api/orders.php?id={orderId}

Mendapatkan detail order.

**Response:**
```json
{
    "success": true,
    "data": {
        "id": "ACM-20241026-001",
        "table": "1",
        "customerName": "John Doe",
        "items": [...],
        "subtotal": 70000,
        "tax": 7000,
        "total": 77000,
        "status": "preparing",
        "timestamp": "2024-10-26T08:30:00Z",
        "barista": "Ahmad Rizki"
    }
}
```

#### PUT /api/orders.php?id={orderId}

Update status order.

**Request Body:**
```json
{
    "status": "ready",
    "barista": "Ahmad Rizki"
}
```

**Response:**
```json
{
    "success": true,
    "message": "Order status updated"
}
```

#### GET /api/orders.php?status={status}

Mendapatkan orders berdasarkan status.

**Query Parameters:**
- `status` - preparing, ready, completed
- `date` (optional) - Format: YYYY-MM-DD

**Response:**
```json
{
    "success": true,
    "data": [...]
}
```

### 3. Table Management

#### GET /api/tables.php

Mendapatkan status semua meja.

**Response:**
```json
{
    "success": true,
    "data": [
        {
            "number": "1",
            "name": "Window View",
            "status": "available",
            "currentOrder": null
        },
        {
            "number": "2",
            "name": "Cozy Corner",
            "status": "occupied",
            "currentOrder": "ACM-20241026-001"
        }
    ]
}
```

#### PUT /api/tables.php?number={number}

Update status meja.

**Request Body:**
```json
{
    "status": "occupied",
    "orderId": "ACM-20241026-001"
}
```

### 4. Statistics

#### GET /api/stats.php

Mendapatkan statistik harian.

**Query Parameters:**
- `date` (optional) - Format: YYYY-MM-DD (default: today)

**Response:**
```json
{
    "success": true,
    "data": {
        "date": "2024-10-26",
        "totalOrders": 45,
        "totalRevenue": 2500000,
        "averageOrderValue": 55555,
        "popularItems": [
            {
                "name": "Acumalaka Signature",
                "count": 23
            }
        ],
        "hourlyOrders": [
            {"hour": "08:00", "count": 5},
            {"hour": "09:00", "count": 8}
        ]
    }
}
```

## Database Schema

### Table: menu

```sql
CREATE TABLE menu (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price INT NOT NULL,
    category ENUM('signature', 'manual-brew', 'sweet', 'food') NOT NULL,
    image VARCHAR(255),
    available BOOLEAN DEFAULT TRUE,
    temperature_options JSON,
    customizable BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: orders

```sql
CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY,
    table_number VARCHAR(10) NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    subtotal INT NOT NULL,
    tax INT NOT NULL,
    total INT NOT NULL,
    status ENUM('preparing', 'ready', 'completed', 'cancelled') DEFAULT 'preparing',
    barista VARCHAR(100),
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Table: order_items

```sql
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id VARCHAR(50) NOT NULL,
    menu_id INT NOT NULL,
    quantity INT NOT NULL,
    customization JSON,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (menu_id) REFERENCES menu(id)
);
```

### Table: tables

```sql
CREATE TABLE tables (
    number VARCHAR(10) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    status ENUM('available', 'occupied', 'reserved') DEFAULT 'available',
    current_order VARCHAR(50),
    FOREIGN KEY (current_order) REFERENCES orders(id)
);
```

### Table: kasir_users

```sql
CREATE TABLE kasir_users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role ENUM('kasir', 'admin') DEFAULT 'kasir',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Error Handling

Semua endpoint harus mengembalikan error dalam format:

```json
{
    "success": false,
    "error": "Error message",
    "code": "ERROR_CODE"
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

## CORS Configuration

Untuk development, tambahkan di setiap endpoint:

```php
<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');
?>
```

## Real-time Updates (Optional)

Untuk real-time updates, bisa menggunakan:

1. **Long Polling** - Simple, compatible
2. **Server-Sent Events (SSE)** - One-way communication
3. **WebSockets** - Full duplex communication

### Example SSE Endpoint

```php
<?php
// api/updates.php
header('Content-Type: text/event-stream');
header('Cache-Control: no-cache');
header('Connection: keep-alive');

while (true) {
    // Get latest orders
    $orders = getActiveOrders();
    
    echo "data: " . json_encode($orders) . "\n\n";
    
    ob_flush();
    flush();
    
    sleep(5); // Update every 5 seconds
}
?>
```

## Testing

### Using cURL

```bash
# Create order
curl -X POST http://localhost/cafe/api/orders.php \
  -H "Content-Type: application/json" \
  -d '{
    "table": "1",
    "customerName": "Test User",
    "items": [{"menuId": 1, "quantity": 1}]
  }'

# Get order
curl http://localhost/cafe/api/orders.php?id=ACM-20241026-001

# Update status
curl -X PUT http://localhost/cafe/api/orders.php?id=ACM-20241026-001 \
  -H "Content-Type: application/json" \
  -d '{"status": "ready"}'
```

## Security Best Practices

1. **Input Validation** - Validate semua input
2. **SQL Injection Prevention** - Gunakan prepared statements
3. **XSS Prevention** - Escape output
4. **CSRF Protection** - Implement CSRF tokens
5. **Rate Limiting** - Limit API calls
6. **Authentication** - Secure kasir endpoints
7. **HTTPS** - Use SSL in production

---

**Ready untuk integrasi backend! 🚀**

*Cafe Acumalaka by Naufal Dzakwan*
