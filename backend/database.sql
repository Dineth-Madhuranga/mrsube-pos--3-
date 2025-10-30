-- Create database for Mr.Sube Fashion
CREATE DATABASE IF NOT EXISTS mrsube_fashion;
USE mrsube_fashion;

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  subcategory VARCHAR(100) NOT NULL,
  size VARCHAR(50) NOT NULL,
  color VARCHAR(50) NOT NULL,
  actual_price DECIMAL(10,2) NOT NULL,
  selling_price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  supplier VARCHAR(255) NOT NULL,
  description TEXT,
  image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Subcategories table
CREATE TABLE IF NOT EXISTS subcategories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(50),
  address TEXT,
  loyalty_points INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  customer_id INT,
  subtotal DECIMAL(10,2) NOT NULL,
  discount_type VARCHAR(20) DEFAULT NULL,
  discount_value DECIMAL(10,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  tax DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  actual_price DECIMAL(10,2) NOT NULL,
  selling_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  last_login TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Purchases table
CREATE TABLE IF NOT EXISTS purchases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  purchase_number VARCHAR(50) NOT NULL UNIQUE,
  supplier VARCHAR(255) NOT NULL,
  total_items INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Purchase items table
CREATE TABLE IF NOT EXISTS purchase_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  purchase_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO settings (setting_key, setting_value) VALUES
('store_name', 'Mr.Sube Fashion'),
('address', '123 Fashion Street, Colombo 5, Sri Lanka'),
('phone', '+94 11 123 4567'),
('email', 'info@mrsubefashion.com'),
('tax_rate', '7'),
('currency', 'LKR');

-- Insert default admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@mrsube.com', '$2a$10$eCjLMXY1VrXcf/T.UGFyTOuTVPKGf.VJ3z3cqZKmNCD9LMSGYpZVe', 'admin');

-- Insert sample categories
INSERT INTO categories (name) VALUES
('Men'),
('Women'),
('Kids'),
('Accessories');

-- Insert sample subcategories
INSERT INTO subcategories (name, category_id) VALUES
('T-Shirts', 1),
('Shirts', 1),
('Pants', 1),
('Dresses', 2),
('Tops', 2),
('Skirts', 2),
('T-Shirts', 3),
('Pants', 3),
('Belts', 4),
('Hats', 4);

-- Insert sample products
INSERT INTO products (sku, name, category, subcategory, size, color, actual_price, selling_price, quantity, supplier, description) VALUES
('MS-001', 'Men\'s Classic T-Shirt', 'Men', 'T-Shirts', 'M', 'Black', 1500.00, 2500.00, 45, 'Fashion Wholesale Inc.', 'Classic cotton t-shirt for men'),
('MS-002', 'Women\'s Summer Dress', 'Women', 'Dresses', 'S', 'Blue', 3500.00, 5999.00, 20, 'Style Creators Ltd.', 'Light summer dress for women'),
('MS-003', 'Kids Denim Jeans', 'Kids', 'Pants', '6', 'Blue', 2000.00, 3499.00, 15, 'Junior Apparel Co.', 'Durable denim jeans for kids'),
('MS-004', 'Leather Belt', 'Accessories', 'Belts', 'One Size', 'Brown', 1200.00, 2499.00, 30, 'Accessory World', 'Genuine leather belt'),
('MS-005', 'Women\'s Slim Jeans', 'Women', 'Pants', 'M', 'Black', 2800.00, 4999.00, 5, 'Style Creators Ltd.', 'Slim fit jeans for women'),
('MS-006', 'Men\'s Formal Shirt', 'Men', 'Shirts', 'L', 'White', 2500.00, 4599.00, 25, 'Fashion Wholesale Inc.', 'Formal cotton shirt for men');

-- Insert sample customers
INSERT INTO customers (name, email, phone, address, loyalty_points) VALUES
('John Doe', 'john.doe@example.com', '+94 77 123 4567', '123 Main St, Colombo 5', 250),
('Jane Smith', 'jane.smith@example.com', '+94 76 987 6543', '456 Oak Ave, Kandy', 120),
('Robert Johnson', 'robert.johnson@example.com', '+94 71 456 7890', '789 Pine Rd, Galle', 350);
