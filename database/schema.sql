-- =====================================================
-- Organic Fertilizer Ordering System - Database Schema
-- Database: organic_fertilizer_db
-- =====================================================

-- Create database
CREATE DATABASE IF NOT EXISTS organic_fertilizer_db;
USE organic_fertilizer_db;

-- =====================================================
-- TABLE: users
-- Stores farmer and admin accounts
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,          -- bcrypt hashed
    phone VARCHAR(15) DEFAULT NULL,
    address TEXT DEFAULT NULL,
    role ENUM('farmer', 'admin') DEFAULT 'farmer',
    is_blocked TINYINT(1) NOT NULL DEFAULT 0, -- 0=active, 1=blocked
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: fertilizers
-- Stores all organic fertilizer products
-- =====================================================
CREATE TABLE IF NOT EXISTS fertilizers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INT DEFAULT 0,
    image_url VARCHAR(255) DEFAULT NULL,
    category VARCHAR(100) DEFAULT NULL,
    crop_suitability VARCHAR(255) DEFAULT NULL,  -- comma-separated crop names
    benefits TEXT,
    usage_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    FULLTEXT idx_search (name, description, crop_suitability)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: orders
-- Stores order header information
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    shipping_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: order_items
-- Stores individual items within each order
-- =====================================================
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    fertilizer_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10,2) NOT NULL,           -- price snapshot at time of order
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (fertilizer_id) REFERENCES fertilizers(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- SAMPLE DATA: Users
-- Passwords are bcrypt hashes of the plaintext shown in comments
-- =====================================================
INSERT INTO users (name, email, password, phone, address, role) VALUES
-- Admin: password = 'admin123'
('Admin User', 'admin@organicfarm.com', '$2b$10$uO7Ep9QA8sPIACLH4gvy8ucDyeIPCUCf/Rj6hZQSkG/Ops/E0sVGe', '9876543210', 'Admin Office, Green Valley', 'admin'),
-- Farmer 1: password = 'farmer123'
('Rajesh Kumar', 'rajesh@example.com', '$2b$10$BcOcfLDk8.rHEw8jA9aUxuLVWjNFwGbWf4YawUiSr5gY2xD9KeG1O', '9876543211', 'Village Rampur, District Varanasi, UP', 'farmer'),
-- Farmer 2: password = 'farmer123'
('Sunita Devi', 'sunita@example.com', '$2b$10$BcOcfLDk8.rHEw8jA9aUxuLVWjNFwGbWf4YawUiSr5gY2xD9KeG1O', '9876543212', 'Village Kheda, District Indore, MP', 'farmer');

-- =====================================================
-- SAMPLE DATA: Fertilizers (12 products)
-- =====================================================
INSERT INTO fertilizers (name, description, price, stock, image_url, category, crop_suitability, benefits, usage_instructions) VALUES
(
    'Vermicompost Premium',
    'High-quality vermicompost made from earthworm castings. Rich in essential nutrients and beneficial microorganisms that improve soil health naturally.',
    450.00, 200,
    '/images/vermicompost.jpg',
    'Compost',
    'rice, wheat, vegetables, fruits, flowers',
    'Improves soil structure and water retention. Enhances root growth. Provides slow-release nutrients. Increases microbial activity in soil.',
    'Apply 2-3 kg per square meter. Mix thoroughly with topsoil before planting. Can also be used as top dressing during growing season.'
),
(
    'Neem Cake Fertilizer',
    'Organic neem cake made from cold-pressed neem seeds. Acts as both fertilizer and natural pesticide, protecting crops from harmful insects.',
    380.00, 150,
    '/images/neem-cake.jpg',
    'Oil Cake',
    'rice, cotton, sugarcane, vegetables, fruits',
    'Natural pest repellent. Rich in NPK nutrients. Improves soil fertility. Controls soil-borne nematodes and pests.',
    'Apply 200-500 grams per plant. Spread around the base of plants and mix with soil. Apply every 3-4 weeks during growing season.'
),
(
    'Bone Meal Organic',
    'Finely ground bone meal rich in phosphorus and calcium. Excellent for root development and flowering in all types of crops.',
    520.00, 100,
    '/images/bone-meal.jpg',
    'Animal-Based',
    'wheat, maize, flowers, fruits, tomatoes',
    'High phosphorus content for strong roots. Provides calcium for cell wall strength. Promotes flowering and fruiting. Long-lasting nutrient release.',
    'Apply 100-200 grams per square meter. Mix into soil before planting. Best applied at time of transplanting or sowing.'
),
(
    'Seaweed Extract Liquid',
    'Concentrated liquid seaweed extract harvested from ocean kelp. Contains natural growth hormones, trace minerals, and amino acids.',
    650.00, 80,
    '/images/seaweed.jpg',
    'Bio-Stimulant',
    'vegetables, fruits, flowers, rice, wheat',
    'Contains natural cytokinins and auxins. Improves stress tolerance. Enhances nutrient uptake. Promotes seed germination.',
    'Dilute 5ml per liter of water. Apply as foliar spray every 15 days. Can also be used for seed treatment before sowing.'
),
(
    'Cow Dung Compost',
    'Well-decomposed cow dung compost processed for 90 days. A time-tested organic fertilizer used by Indian farmers for generations.',
    280.00, 300,
    '/images/cow-dung.jpg',
    'Compost',
    'rice, wheat, maize, sugarcane, vegetables, fruits',
    'Improves soil organic matter. Enhances water-holding capacity. Provides macro and micro nutrients. Very economical option.',
    'Apply 5-10 kg per square meter. Mix with soil during land preparation. Ideal as base fertilizer before sowing.'
),
(
    'Fish Emulsion Fertilizer',
    'Liquid organic fertilizer made from processed fish waste. High nitrogen content ideal for leafy growth in vegetables and crops.',
    580.00, 60,
    '/images/fish-emulsion.jpg',
    'Animal-Based',
    'vegetables, leafy greens, rice, maize, cotton',
    'High nitrogen for leaf growth. Quick nutrient absorption. Improves soil microbial life. Contains trace elements.',
    'Dilute 10ml per liter of water. Apply directly to soil around plants. Use every 2 weeks during vegetative growth stage.'
),
(
    'Rock Phosphate Natural',
    'Finely ground natural rock phosphate. Slow-release phosphorus source that becomes available to plants over time.',
    350.00, 120,
    '/images/rock-phosphate.jpg',
    'Mineral',
    'wheat, maize, pulses, oilseeds, fruits',
    'Long-lasting phosphorus supply. Does not burn plants. Improves root development. Suitable for acidic soils.',
    'Apply 200-400 grams per square meter. Mix into soil during land preparation. Best results in slightly acidic soil.'
),
(
    'Humic Acid Granules',
    'Concentrated humic acid derived from leonardite. Improves nutrient availability and soil structure for all crop types.',
    720.00, 90,
    '/images/humic-acid.jpg',
    'Bio-Stimulant',
    'rice, wheat, vegetables, fruits, flowers, cotton',
    'Chelates nutrients for better absorption. Improves soil CEC. Stimulates root growth. Enhances seed germination rate.',
    'Apply 5-10 kg per acre. Can be mixed with other fertilizers. Apply through drip irrigation dissolved in water.'
),
(
    'Mustard Oil Cake',
    'Organic mustard oil cake rich in nitrogen and sulfur. Traditional Indian fertilizer excellent for oilseed and cereal crops.',
    320.00, 180,
    '/images/mustard-cake.jpg',
    'Oil Cake',
    'wheat, mustard, potato, vegetables, rice',
    'High nitrogen content. Contains natural sulfur. Improves soil fertility. Acts as mild pest deterrent.',
    'Apply 100-300 grams per plant. Mix with soil near root zone. Apply 2-3 weeks before expected rain or irrigation.'
),
(
    'Panchagavya Organic',
    'Traditional five-product preparation from cow: milk, curd, ghee, urine, and dung. Powerful bio-stimulant for all crops.',
    480.00, 70,
    '/images/panchagavya.jpg',
    'Bio-Stimulant',
    'rice, vegetables, fruits, flowers, spices',
    'Boosts plant immunity. Enhances flowering and fruiting. Contains beneficial microorganisms. Improves crop quality.',
    'Dilute 30ml per liter of water. Use as foliar spray in morning hours. Apply every 15 days during crop growth.'
),
(
    'Green Manure Seeds Mix',
    'Mixture of dhaincha, sunhemp, and cowpea seeds for green manuring. Grow and plough back to enrich soil naturally.',
    180.00, 250,
    '/images/green-manure.jpg',
    'Green Manure',
    'rice, wheat, sugarcane, vegetables',
    'Fixes atmospheric nitrogen in soil. Adds organic matter. Suppresses weeds. Improves soil structure naturally.',
    'Sow seeds 6-8 weeks before main crop. Irrigate if needed. Plough into soil when plants are 50% flowering.'
),
(
    'Bio-NPK Consortium',
    'Liquid consortium of nitrogen-fixing, phosphorus-solubilizing, and potash-mobilizing bacteria. Complete bio-fertilizer solution.',
    550.00, 110,
    '/images/bio-npk.jpg',
    'Biofertilizer',
    'rice, wheat, maize, pulses, vegetables, fruits',
    'Provides all three major nutrients biologically. Reduces chemical fertilizer dependency. Environment-friendly. Improves soil health.',
    'Apply 1 liter per acre. Mix with 50 kg of well-decomposed FYM and broadcast. Apply near root zone for best results.'
);

-- =====================================================
-- SAMPLE DATA: Orders
-- =====================================================
INSERT INTO orders (user_id, total_amount, status, shipping_address) VALUES
(2, 1280.00, 'delivered', 'Village Rampur, District Varanasi, UP'),
(2, 650.00, 'shipped', 'Village Rampur, District Varanasi, UP'),
(3, 960.00, 'confirmed', 'Village Kheda, District Indore, MP'),
(3, 380.00, 'pending', 'Village Kheda, District Indore, MP');

-- =====================================================
-- SAMPLE DATA: Order Items
-- =====================================================
INSERT INTO order_items (order_id, fertilizer_id, quantity, price) VALUES
-- Order 1: Rajesh bought Vermicompost + Neem Cake
(1, 1, 2, 450.00),
(1, 2, 1, 380.00),
-- Order 2: Rajesh bought Seaweed Extract
(2, 4, 1, 650.00),
-- Order 3: Sunita bought Bone Meal + Vermicompost
(3, 3, 1, 520.00),
(3, 1, 1, 450.00),
-- Order 4: Sunita bought Neem Cake
(4, 2, 1, 380.00);
