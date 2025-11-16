<?php
/**
 * Login API Endpoint
 * Handles user authentication for admin, kasir, and barista
 */

require_once '../config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('HTTP/1.1 405 Method Not Allowed');
    sendError('Method not allowed. Use POST.');
    exit();
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

// Validate input
if (empty($input['username']) || empty($input['password']) || empty($input['role'])) {
    sendError('Username, password, and role are required.');
    exit();
}

$username = trim($input['username']);
$password = $input['password'];
$role = $input['role'];

try {
    $db = getDB();
    
    // Prepare SQL query based on role
    $query = "SELECT u.*, b.id as barista_id FROM users u ";
    
    if ($role === 'barista') {
        $query .= "LEFT JOIN baristas b ON u.id = b.user_id ";
    }
    
    $query .= "WHERE u.username = :username AND u.role = :role AND u.is_active = 1 LIMIT 1";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':username', $username, PDO::PARAM_STR);
    $stmt->bindParam(':role', $role, PDO::PARAM_STR);
    $stmt->execute();
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Verify user exists and password is correct
    if ($user && password_verify($password, $user['password'])) {
        // Remove sensitive data before sending response
        unset($user['password']);
        unset($user['reset_token']);
        
        // Generate JWT token (you'll need to implement this)
        $token = generateJWT([
            'id' => $user['id'],
            'username' => $user['username'],
            'role' => $user['role'],
            'barista_id' => $user['barista_id'] ?? null
        ]);
        
        // Update last login
        $updateStmt = $db->prepare("UPDATE users SET last_login = NOW() WHERE id = :id");
        $updateStmt->bindParam(':id', $user['id'], PDO::PARAM_INT);
        $updateStmt->execute();
        
        // If barista, update barista status
        if ($role === 'barista' && isset($user['barista_id'])) {
            $updateBarista = $db->prepare("UPDATE baristas SET is_online = 1 WHERE id = :id");
            $updateBarista->bindParam(':id', $user['barista_id'], PDO::PARAM_INT);
            $updateBarista->execute();
        }
        
        // Send success response
        sendResponse([
            'user' => $user,
            'token' => $token,
            'message' => 'Login successful'
        ]);
        
    } else {
        // Invalid credentials
        sendError('Invalid username or password.', 401);
    }
    
} catch (PDOException $e) {
    error_log("Login error: " . $e->getMessage());
    sendError('Database error occurred. Please try again later.');
}

/**
 * Generate JWT token
 * Note: You should implement a proper JWT library
 */
function generateJWT($payload) {
    // In a production environment, use a proper JWT library like firebase/php-jwt
    // This is a simplified version for demonstration
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode($payload);
    
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    
    // Use a secure secret key from your config
    $secret = 'your-secret-key'; // Replace with a strong secret key from config
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    
    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}
?>
