-- Add status column to products table
ALTER TABLE products ADD COLUMN status ENUM('active', 'inactive') NOT NULL DEFAULT 'active';

-- Update any existing products to be active by default
UPDATE products SET status = 'active';
