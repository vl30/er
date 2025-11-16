-- Cafe Acumalaka Database Schema
-- Created by: Naufal Dzakwan

CREATE DATABASE IF NOT EXISTS cafe_acumalaka CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cafe_acumalaka;

-- Users Table (Admin, Kasir, Barista)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'kasir', 'barista') NOT NULL,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Baristas Table (Extended info for baristas)
CREATE TABLE IF NOT EXISTS baristas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    is_online TINYINT(1) DEFAULT 1,
    is_on_break TINYINT(1) DEFAULT 0,
    current_orders_count INT DEFAULT 0,
    total_orders_completed INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 5.00,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_online (is_online, is_on_break)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Products/Menu Table
CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category ENUM('signature', 'manual-brew', 'sweet', 'food', 'coffee', 'non-coffee') NOT NULL,
    image VARCHAR(255) DEFAULT '/assets/img/products/contoh.jpg',
    badge ENUM('best-seller', 'new', 'hot') NULL,
    temp ENUM('hot', 'iced', 'both') DEFAULT 'both',
    is_available TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_available (is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    table_number VARCHAR(20),
    subtotal DECIMAL(10,2) NOT NULL,
    tax DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'qris', 'debit') DEFAULT 'cash',
    amount_paid DECIMAL(10,2),
    change_amount DECIMAL(10,2),
    status ENUM('pending', 'assigned', 'preparing', 'ready', 'served', 'cancelled', 'rejected') DEFAULT 'pending',
    special_instructions TEXT,
    barista_id INT NULL,
    source ENUM('online', 'kasir') DEFAULT 'online',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (barista_id) REFERENCES baristas(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_barista (barista_id),
    INDEX idx_order_id (order_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    customization JSON,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Order Assignment History (Track barista rejections)
CREATE TABLE IF NOT EXISTS order_assignments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    barista_id INT NOT NULL,
    status ENUM('assigned', 'rejected', 'accepted', 'completed') NOT NULL,
    rejected_reason TEXT,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (barista_id) REFERENCES baristas(id) ON DELETE CASCADE,
    INDEX idx_order (order_id),
    INDEX idx_barista (barista_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS order_timeline (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    stage ENUM('received', 'grinding', 'brewing', 'quality', 'ready') NOT NULL,
    status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
    updated_by INT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_order_stage (order_id, stage),
    INDEX idx_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert Default Admin
INSERT INTO users (username, password, name, role) VALUES 
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin');

-- Insert Default Baristas
INSERT INTO users (username, password, name, role) VALUES 
('barista1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ahmad Rizki', 'barista'),
('barista2', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Siti Nurhaliza', 'barista'),
('barista3', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Budi Santoso', 'barista');

-- Insert Baristas Info
INSERT INTO baristas (user_id, is_online, is_on_break) 
SELECT id, 1, 0 FROM users WHERE role = 'barista';

-- Insert Default Products
INSERT INTO products (name, description, price, category, badge, temp, image) VALUES
('Acumalaka Signature', 'Espresso blend dengan notes chocolate & caramel', 35000, 'signature', 'best-seller', 'both', '/assets/img/products/contoh.jpg'),
('Cold Brew Acumalaka', 'Smooth & refreshing cold brew 12 hours', 32000, 'signature', 'new', 'iced', '/assets/img/products/contoh.jpg'),
('Cappuccino Premium', 'Perfect balance espresso & microfoam', 30000, 'signature', NULL, 'both', '/assets/img/products/contoh.jpg'),
('Caramel Latte', 'Creamy latte dengan caramel sauce', 33000, 'signature', 'hot', 'both', '/assets/img/products/contoh.jpg'),
('V60 Pour Over', 'Clean & bright single origin', 28000, 'manual-brew', NULL, 'hot', '/assets/img/products/contoh.jpg'),
('French Press', 'Full-bodied & rich flavor', 26000, 'manual-brew', NULL, 'hot', '/assets/img/products/contoh.jpg'),
('Aeropress', 'Smooth & versatile brew', 27000, 'manual-brew', NULL, 'hot', '/assets/img/products/contoh.jpg'),
('Chemex', 'Elegant & clean extraction', 29000, 'manual-brew', NULL, 'hot', '/assets/img/products/contoh.jpg'),
('Matcha Latte Premium', 'Japanese matcha dengan oat milk', 38000, 'sweet', 'hot', 'both', '/assets/img/products/contoh.jpg'),
('Chocolate Delight', 'Rich Belgian chocolate blend', 35000, 'sweet', NULL, 'both', '/assets/img/products/contoh.jpg'),
('Vanilla Latte', 'Smooth vanilla dengan espresso', 32000, 'sweet', NULL, 'both', '/assets/img/products/contoh.jpg'),
('Caffe Mocha', 'Espresso, chocolate & steamed milk', 34000, 'sweet', NULL, 'both', '/assets/img/products/contoh.jpg'),
('Affogato', 'Espresso shot over vanilla ice cream', 36000, 'sweet', NULL, 'iced', '/assets/img/products/contoh.jpg'),
('Butter Croissant', 'Flaky & buttery French pastry', 25000, 'food', NULL, NULL, '/assets/img/products/contoh.jpg'),
('Club Sandwich', 'Classic triple-decker sandwich', 45000, 'food', NULL, NULL, '/assets/img/products/contoh.jpg'),
('Chocolate Cake', 'Rich & moist chocolate cake', 35000, 'food', NULL, NULL, '/assets/img/products/contoh.jpg'),
('Cheese Cake', 'Creamy New York style cheesecake', 38000, 'food', NULL, NULL, '/assets/img/products/contoh.jpg'),
('Pasta Carbonara', 'Creamy pasta with bacon', 48000, 'food', NULL, NULL, '/assets/img/products/contoh.jpg');

-- Note: Default password for all users is 'password'

