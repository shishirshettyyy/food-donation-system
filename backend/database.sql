-- Food Donation Management System - Database Setup
-- Run this script in MySQL to create the database and tables

CREATE DATABASE IF NOT EXISTS food_donation_management;
USE food_donation_management;

-- User Table (with authentication)
CREATE TABLE IF NOT EXISTS User (
    uid INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    gender VARCHAR(20),
    user_type ENUM('donor', 'recipient') DEFAULT 'donor',
    role ENUM('admin', 'user') DEFAULT 'user',
    phone VARCHAR(15),
    address VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Head Table
CREATE TABLE IF NOT EXISTS Head (
    head_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    aid VARCHAR(50),
    location VARCHAR(200) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Addresses Table
CREATE TABLE IF NOT EXISTS Addresses (
    address_id INT PRIMARY KEY AUTO_INCREMENT,
    head_id INT NOT NULL,
    delivery_name VARCHAR(100),
    city VARCHAR(50) NOT NULL,
    street_address VARCHAR(200) NOT NULL,
    postal_code VARCHAR(10),
    phone VARCHAR(15),
    email VARCHAR(100),
    address_type ENUM('pickup', 'delivery', 'storage') DEFAULT 'delivery',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (head_id) REFERENCES Head(head_id) ON DELETE CASCADE
);

-- Food Table
CREATE TABLE IF NOT EXISTS Food (
    food_id INT PRIMARY KEY AUTO_INCREMENT,
    uid INT NOT NULL,
    food_name VARCHAR(150) NOT NULL,
    category VARCHAR(50),
    quantity INT NOT NULL,
    address VARCHAR(200),
    expiry_date DATE,
    donation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('available', 'delivered', 'expired') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uid) REFERENCES User(uid) ON DELETE CASCADE
);

-- Delivery Table
CREATE TABLE IF NOT EXISTS Delivery (
    delivery_id INT PRIMARY KEY AUTO_INCREMENT,
    head_id INT NOT NULL,
    food_id INT NOT NULL,
    delivery_name VARCHAR(100),
    city VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    pickup VARCHAR(50) DEFAULT 'no',
    delivery_date TIMESTAMP,
    delivery_status ENUM('pending', 'in_transit', 'delivered', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (head_id) REFERENCES Head(head_id) ON DELETE CASCADE,
    FOREIGN KEY (food_id) REFERENCES Food(food_id) ON DELETE CASCADE
);

-- Review Table
CREATE TABLE IF NOT EXISTS Review (
    review_id INT PRIMARY KEY AUTO_INCREMENT,
    head_id INT NOT NULL,
    address_id INT NOT NULL,
    uid INT,
    reviewer_name VARCHAR(100),
    review_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    review_description TEXT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    review_type ENUM('delivery', 'food_quality', 'service') DEFAULT 'service',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (head_id) REFERENCES Head(head_id) ON DELETE CASCADE,
    FOREIGN KEY (address_id) REFERENCES Addresses(address_id) ON DELETE CASCADE,
    FOREIGN KEY (uid) REFERENCES User(uid) ON DELETE SET NULL
);

-- Review-Addresses Junction Table
CREATE TABLE IF NOT EXISTS Review_Addresses (
    review_address_id INT PRIMARY KEY AUTO_INCREMENT,
    review_id INT NOT NULL,
    address_id INT NOT NULL,
    FOREIGN KEY (review_id) REFERENCES Review(review_id) ON DELETE CASCADE,
    FOREIGN KEY (address_id) REFERENCES Addresses(address_id) ON DELETE CASCADE,
    UNIQUE KEY unique_review_address (review_id, address_id)
);

-- Performance Indexes
CREATE INDEX idx_user_email ON User(email);
CREATE INDEX idx_user_type ON User(user_type);
CREATE INDEX idx_user_role ON User(role);
CREATE INDEX idx_head_email ON Head(email);
CREATE INDEX idx_food_uid ON Food(uid);
CREATE INDEX idx_food_status ON Food(status);
CREATE INDEX idx_food_donation_date ON Food(donation_date);
CREATE INDEX idx_delivery_head_id ON Delivery(head_id);
CREATE INDEX idx_delivery_food_id ON Delivery(food_id);
CREATE INDEX idx_delivery_status ON Delivery(delivery_status);
CREATE INDEX idx_addresses_head_id ON Addresses(head_id);
CREATE INDEX idx_review_head_id ON Review(head_id);
CREATE INDEX idx_review_address_id ON Review(address_id);
CREATE INDEX idx_review_time ON Review(review_time);

-- Default Admin User (password: admin123)
-- bcrypt hash for 'admin123'
INSERT INTO User (name, email, password, gender, user_type, role) VALUES
('System Admin', 'admin@foodshare.com', '$2a$10$qXEfDJ.I1rMzLjpzKZ5cQOVFgkzGMzlVHGhzSKJAQh7xKzYWJ6Pq2', 'male', 'donor', 'admin');

-- Sample Users (password: password123 for all)
INSERT INTO User (name, email, password, gender, user_type, role) VALUES
('Rajesh Kumar', 'rajesh@email.com', '$2a$10$qXEfDJ.I1rMzLjpzKZ5cQOVFgkzGMzlVHGhzSKJAQh7xKzYWJ6Pq2', 'male', 'donor', 'user'),
('Priya Sharma', 'priya@email.com', '$2a$10$qXEfDJ.I1rMzLjpzKZ5cQOVFgkzGMzlVHGhzSKJAQh7xKzYWJ6Pq2', 'female', 'donor', 'user'),
('Amit Patel', 'amit@email.com', '$2a$10$qXEfDJ.I1rMzLjpzKZ5cQOVFgkzGMzlVHGhzSKJAQh7xKzYWJ6Pq2', 'male', 'recipient', 'user'),
('Meera Singh', 'meera@email.com', '$2a$10$qXEfDJ.I1rMzLjpzKZ5cQOVFgkzGMzlVHGhzSKJAQh7xKzYWJ6Pq2', 'female', 'recipient', 'user'),
('Deepak Verma', 'deepak@email.com', '$2a$10$qXEfDJ.I1rMzLjpzKZ5cQOVFgkzGMzlVHGhzSKJAQh7xKzYWJ6Pq2', 'male', 'donor', 'user');

-- Insert Heads
INSERT INTO Head (name, aid, location, email, phone) VALUES
('Donation Center North', 'AID001', 'North District', 'north@donation.com', '9876543210'),
('Donation Center South', 'AID002', 'South District', 'south@donation.com', '9876543211'),
('Donation Center Central', 'AID003', 'Central Area', 'central@donation.com', '9876543212');

-- Insert Food Items
INSERT INTO Food (uid, food_name, category, quantity, address, expiry_date, status) VALUES
(2, 'Rice Bags', 'grains', 50, '123 Main St', '2026-05-19', 'available'),
(3, 'Cooked Meals', 'prepared', 20, '456 Park Ave', '2026-04-20', 'available'),
(4, 'Fresh Vegetables', 'produce', 30, '789 Green Rd', '2026-04-25', 'available'),
(5, 'Fruits', 'produce', 25, '321 Fruit Lane', '2026-04-28', 'available'),
(6, 'Milk Packets', 'dairy', 40, '654 Dairy St', '2026-04-21', 'available');

-- Insert Addresses
INSERT INTO Addresses (head_id, delivery_name, city, street_address, postal_code, phone, email, address_type) VALUES
(1, 'North Distribution Center', 'Mumbai', '123 North Street', '400001', '9876543210', 'north@donation.com', 'delivery'),
(1, 'North Pickup Point', 'Mumbai', '124 North Avenue', '400002', '9876543220', 'pickup@north.com', 'pickup'),
(2, 'South Distribution Center', 'Bangalore', '456 South Street', '560001', '9876543211', 'south@donation.com', 'delivery'),
(3, 'Central Storage', 'Delhi', '789 Central Road', '110001', '9876543212', 'storage@central.com', 'storage');

-- Insert Deliveries
INSERT INTO Delivery (head_id, food_id, delivery_name, city, email, pickup, delivery_status) VALUES
(1, 1, 'Quick Delivery Service', 'Mumbai', 'delivery@service.com', 'yes', 'pending'),
(2, 2, 'Express Delivery', 'Bangalore', 'express@service.com', 'no', 'in_transit'),
(1, 3, 'Same Day Delivery', 'Mumbai', 'sameday@service.com', 'yes', 'pending'),
(3, 4, 'Regional Delivery', 'Delhi', 'regional@service.com', 'no', 'delivered'),
(2, 5, 'Fast Delivery', 'Bangalore', 'fast@service.com', 'yes', 'pending');

-- Insert Reviews
INSERT INTO Review (head_id, address_id, uid, reviewer_name, review_description, rating, review_type) VALUES
(1, 1, 2, 'Rajesh Kumar', 'Excellent service and timely delivery', 5, 'delivery'),
(1, 2, 3, 'Priya Sharma', 'Food quality was very good', 4, 'food_quality'),
(2, 3, 4, 'Amit Patel', 'Good coordination and management', 4, 'service'),
(3, 4, 5, 'Meera Singh', 'Could improve packaging', 3, 'delivery'),
(2, 3, 6, 'Deepak Verma', 'Items were fresh and well-organized', 5, 'food_quality');
