-- ============================================================
-- SWIGGY-CLONE: Complete MySQL Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS food_delivery_db;
USE food_delivery_db;

-- ---------------------------------------------------------------
-- USERS
-- ---------------------------------------------------------------
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(15),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('CUSTOMER','RESTAURANT_OWNER','DELIVERY_PARTNER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    is_active BOOLEAN DEFAULT TRUE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    profile_image VARCHAR(500),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------
-- OTP
-- ---------------------------------------------------------------
CREATE TABLE otp (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    purpose ENUM('SIGNUP','LOGIN','PASSWORD_RESET') NOT NULL DEFAULT 'SIGNUP',
    is_used BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_otp_email (email),
    INDEX idx_otp_expires (expires_at)
);

-- ---------------------------------------------------------------
-- RESTAURANTS
-- ---------------------------------------------------------------
CREATE TABLE restaurants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    cuisine_type VARCHAR(100),
    address TEXT NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    phone VARCHAR(15),
    email VARCHAR(150),
    logo_url VARCHAR(500),
    banner_url VARCHAR(500),
    opening_time TIME,
    closing_time TIME,
    avg_delivery_time INT DEFAULT 30 COMMENT 'minutes',
    min_order_amount DECIMAL(10,2) DEFAULT 0.00,
    delivery_fee DECIMAL(10,2) DEFAULT 0.00,
    is_pure_veg BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    is_open BOOLEAN DEFAULT TRUE,
    avg_rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_restaurant_city (city),
    INDEX idx_restaurant_rating (avg_rating DESC),
    INDEX idx_restaurant_active (is_active)
);

-- ---------------------------------------------------------------
-- MENU CATEGORIES
-- ---------------------------------------------------------------
CREATE TABLE menu_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    restaurant_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    display_order INT DEFAULT 0,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------
-- MENU ITEMS
-- ---------------------------------------------------------------
CREATE TABLE menu_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    restaurant_id BIGINT NOT NULL,
    category_id BIGINT,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    discounted_price DECIMAL(10,2),
    image_url VARCHAR(500),
    is_veg BOOLEAN NOT NULL DEFAULT TRUE,
    is_available BOOLEAN DEFAULT TRUE,
    is_bestseller BOOLEAN DEFAULT FALSE,
    spice_level ENUM('MILD','MEDIUM','HOT','EXTRA_HOT') DEFAULT 'MEDIUM',
    prep_time INT DEFAULT 15 COMMENT 'minutes',
    calories INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES menu_categories(id) ON DELETE SET NULL,
    INDEX idx_menu_veg (is_veg),
    INDEX idx_menu_price (price),
    INDEX idx_menu_available (is_available)
);

-- ---------------------------------------------------------------
-- ORDERS
-- ---------------------------------------------------------------
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(20) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    restaurant_id BIGINT NOT NULL,
    status ENUM('CREATED','PAYMENT_PENDING','PAID','ACCEPTED','PREPARING','OUT_FOR_DELIVERY','DELIVERED','CANCELLED','REFUNDED') NOT NULL DEFAULT 'CREATED',
    delivery_address TEXT NOT NULL,
    delivery_latitude DECIMAL(10,7),
    delivery_longitude DECIMAL(10,7),
    subtotal DECIMAL(10,2) NOT NULL,
    delivery_fee DECIMAL(10,2) DEFAULT 0.00,
    discount DECIMAL(10,2) DEFAULT 0.00,
    taxes DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL,
    special_instructions TEXT,
    estimated_delivery_time INT COMMENT 'minutes',
    actual_delivery_time TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
    INDEX idx_order_customer (customer_id),
    INDEX idx_order_restaurant (restaurant_id),
    INDEX idx_order_status (status),
    INDEX idx_order_created (created_at)
);

-- ---------------------------------------------------------------
-- ORDER ITEMS
-- ---------------------------------------------------------------
CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    menu_item_id BIGINT NOT NULL,
    item_name VARCHAR(200) NOT NULL COMMENT 'snapshot at order time',
    item_price DECIMAL(10,2) NOT NULL COMMENT 'snapshot at order time',
    quantity INT NOT NULL DEFAULT 1,
    customization TEXT,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- ---------------------------------------------------------------
-- PAYMENTS
-- ---------------------------------------------------------------
CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE,
    razorpay_order_id VARCHAR(100) UNIQUE,
    razorpay_payment_id VARCHAR(100) UNIQUE,
    razorpay_signature VARCHAR(500),
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'INR',
    status ENUM('PENDING','SUCCESS','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(50),
    failure_reason TEXT,
    refund_id VARCHAR(100),
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- ---------------------------------------------------------------
-- DELIVERY
-- ---------------------------------------------------------------
CREATE TABLE deliveries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE,
    partner_id BIGINT,
    status ENUM('UNASSIGNED','ASSIGNED','PICKED_UP','IN_TRANSIT','DELIVERED','FAILED') DEFAULT 'UNASSIGNED',
    current_latitude DECIMAL(10,7),
    current_longitude DECIMAL(10,7),
    pickup_time TIMESTAMP NULL,
    delivery_time TIMESTAMP NULL,
    distance_km DECIMAL(8,2),
    partner_rating DECIMAL(3,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (partner_id) REFERENCES users(id)
);

-- ---------------------------------------------------------------
-- REVIEWS
-- ---------------------------------------------------------------
CREATE TABLE reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    restaurant_id BIGINT NOT NULL,
    order_id BIGINT,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    food_rating TINYINT CHECK (food_rating BETWEEN 1 AND 5),
    delivery_rating TINYINT CHECK (delivery_rating BETWEEN 1 AND 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    UNIQUE KEY unique_review (customer_id, order_id),
    INDEX idx_review_restaurant (restaurant_id)
);

-- ---------------------------------------------------------------
-- CART (persisted cart)
-- ---------------------------------------------------------------
CREATE TABLE cart_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    menu_item_id BIGINT NOT NULL,
    restaurant_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_item (customer_id, menu_item_id)
);

-- ---------------------------------------------------------------
-- SAMPLE DATA
-- ---------------------------------------------------------------
INSERT INTO users (name, email, phone, password_hash, role, is_active, is_email_verified) VALUES
('Admin User', 'admin@fooddelivery.com', '9999999999', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', TRUE, TRUE),
('Restaurant Owner', 'owner@pizzahut.com', '9888888888', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'RESTAURANT_OWNER', TRUE, TRUE),
('John Customer', 'john@example.com', '9777777777', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'CUSTOMER', TRUE, TRUE),
('Delivery Partner', 'rider@fooddelivery.com', '9666666666', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'DELIVERY_PARTNER', TRUE, TRUE);

-- Password for all sample users: password123

INSERT INTO restaurants (owner_id, name, description, cuisine_type, address, city, avg_delivery_time, min_order_amount, delivery_fee, is_pure_veg, avg_rating, total_reviews) VALUES
(2, 'Spice Garden', 'Authentic Indian cuisines with fresh ingredients', 'Indian', '123 MG Road, Bangalore', 'Bangalore', 25, 150.00, 30.00, FALSE, 4.5, 120),
(2, 'Pizza Palace', 'Best pizzas in town with fresh dough', 'Italian', '45 Brigade Road, Bangalore', 'Bangalore', 30, 200.00, 40.00, FALSE, 4.2, 89),
(2, 'Green Bites', 'Pure vegetarian healthy meals', 'Healthy', '78 Koramangala, Bangalore', 'Bangalore', 20, 100.00, 20.00, TRUE, 4.7, 203),
(2, 'Burger Junction', 'Gourmet burgers and fries', 'American', '12 Indiranagar, Bangalore', 'Bangalore', 20, 150.00, 25.00, FALSE, 4.0, 67),
(2, 'Sushi World', 'Fresh sushi and Japanese cuisine', 'Japanese', '56 Jayanagar, Bangalore', 'Bangalore', 40, 300.00, 50.00, FALSE, 4.8, 145);

INSERT INTO menu_categories (restaurant_id, name, display_order) VALUES
(1, 'Starters', 1),(1, 'Main Course', 2),(1, 'Breads', 3),(1, 'Desserts', 4),
(2, 'Pizza', 1),(2, 'Pasta', 2),(2, 'Sides', 3),
(3, 'Salads', 1),(3, 'Bowls', 2),(3, 'Juices', 3);

INSERT INTO menu_items (restaurant_id, category_id, name, description, price, is_veg, is_bestseller, spice_level) VALUES
(1, 1, 'Paneer Tikka', 'Grilled cottage cheese with spices', 220.00, TRUE, TRUE, 'MEDIUM'),
(1, 1, 'Chicken Tandoori', 'Clay oven roasted chicken', 280.00, FALSE, TRUE, 'HOT'),
(1, 2, 'Butter Chicken', 'Rich tomato-cream curry', 320.00, FALSE, TRUE, 'MILD'),
(1, 2, 'Dal Makhani', 'Slow-cooked black lentils', 180.00, TRUE, FALSE, 'MILD'),
(1, 2, 'Palak Paneer', 'Cottage cheese in spinach gravy', 240.00, TRUE, FALSE, 'MEDIUM'),
(1, 3, 'Naan', 'Soft leavened bread', 40.00, TRUE, FALSE, 'MILD'),
(1, 3, 'Paratha', 'Flaky whole wheat bread', 50.00, TRUE, FALSE, 'MILD'),
(2, 5, 'Margherita Pizza', 'Classic tomato and mozzarella', 299.00, TRUE, TRUE, 'MILD'),
(2, 5, 'Pepperoni Pizza', 'Loaded with pepperoni', 399.00, FALSE, TRUE, 'MEDIUM'),
(2, 5, 'BBQ Chicken Pizza', 'Smoky BBQ chicken', 379.00, FALSE, FALSE, 'MEDIUM'),
(2, 6, 'Pasta Arrabbiata', 'Spicy tomato pasta', 249.00, TRUE, FALSE, 'HOT'),
(3, 8, 'Caesar Salad', 'Fresh romaine with caesar dressing', 199.00, TRUE, TRUE, 'MILD'),
(3, 9, 'Buddha Bowl', 'Quinoa, veggies, hummus bowl', 299.00, TRUE, TRUE, 'MILD'),
(3, 9, 'Protein Bowl', 'Chickpea, tofu, brown rice', 279.00, TRUE, FALSE, 'MILD'),
(4, NULL, 'Classic Burger', 'Beef patty with lettuce tomato', 199.00, FALSE, TRUE, 'MILD'),
(4, NULL, 'Veg Burger', 'Crispy veg patty burger', 159.00, TRUE, FALSE, 'MILD'),
(4, NULL, 'Chicken Wings', '8 pcs spicy chicken wings', 249.00, FALSE, TRUE, 'HOT'),
(5, NULL, 'Salmon Nigiri', 'Fresh salmon over rice (6 pcs)', 499.00, FALSE, TRUE, 'MILD'),
(5, NULL, 'California Roll', 'Crab, avocado, cucumber (8 pcs)', 399.00, FALSE, TRUE, 'MILD'),
(5, NULL, 'Veggie Roll', 'Cucumber, avocado, carrot (8 pcs)', 299.00, TRUE, FALSE, 'MILD');

-- ---------------------------------------------------------------
-- TRIGGERS: Auto-update restaurant avg_rating
-- ---------------------------------------------------------------
DELIMITER //
CREATE TRIGGER update_restaurant_rating_insert
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    UPDATE restaurants
    SET avg_rating = (SELECT AVG(rating) FROM reviews WHERE restaurant_id = NEW.restaurant_id),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE restaurant_id = NEW.restaurant_id)
    WHERE id = NEW.restaurant_id;
END//

CREATE TRIGGER update_restaurant_rating_update
AFTER UPDATE ON reviews
FOR EACH ROW
BEGIN
    UPDATE restaurants
    SET avg_rating = (SELECT AVG(rating) FROM reviews WHERE restaurant_id = NEW.restaurant_id)
    WHERE id = NEW.restaurant_id;
END//
DELIMITER ;

-- ---------------------------------------------------------------
-- USEFUL VIEWS
-- ---------------------------------------------------------------
CREATE VIEW v_restaurant_summary AS
SELECT r.id, r.name, r.cuisine_type, r.city, r.avg_rating, r.total_reviews,
       r.avg_delivery_time, r.min_order_amount, r.delivery_fee, r.is_pure_veg,
       r.is_open, r.logo_url,
       COUNT(DISTINCT m.id) AS menu_item_count
FROM restaurants r
LEFT JOIN menu_items m ON m.restaurant_id = r.id AND m.is_available = TRUE
WHERE r.is_active = TRUE
GROUP BY r.id;

CREATE VIEW v_order_summary AS
SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at,
       u.name AS customer_name, u.email AS customer_email,
       r.name AS restaurant_name,
       p.status AS payment_status, p.razorpay_payment_id
FROM orders o
JOIN users u ON u.id = o.customer_id
JOIN restaurants r ON r.id = o.restaurant_id
LEFT JOIN payments p ON p.order_id = o.id;
