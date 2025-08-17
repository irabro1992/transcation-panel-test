-- Database Migration Script for PostgreSQL on Render
-- This script converts the MySQL schema to PostgreSQL

-- 1. Create Database (Render will handle this)
-- CREATE DATABASE transaction_db;

-- 2. Main user table (converted from MySQL to PostgreSQL)
CREATE TABLE IF NOT EXISTS signUp (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    balance DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Admin users table (for backend)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255), -- Legacy support
    password_hash VARCHAR(255), -- New secure field
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Table for withdrawal transactions
CREATE TABLE IF NOT EXISTS withdrawals (
    withdraw_id SERIAL PRIMARY KEY,
    id INTEGER,
    amount DECIMAL(10,2),
    method VARCHAR(100),
    account VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id) REFERENCES signUp(id)
);

-- 5. Table for deposit transactions
CREATE TABLE IF NOT EXISTS deposit (
    deposit_id SERIAL PRIMARY KEY,
    id INTEGER,
    amount DECIMAL(10,2),
    method VARCHAR(100),
    account VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id) REFERENCES signUp(id)
);

-- 6. Actions from user (order system)
CREATE TABLE IF NOT EXISTS start_actions (
    order_id SERIAL PRIMARY KEY,
    id INTEGER NOT NULL,
    isLucky BOOLEAN DEFAULT FALSE,
    action_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id) REFERENCES signUp(id)
);

-- 7. User settings for lucky orders
CREATE TABLE IF NOT EXISTS user_settings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    lucky_frequency INTEGER DEFAULT 5,
    lucky_daily_limit INTEGER DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES signUp(id)
);

-- 8. Sessions table (for express-session)
CREATE TABLE IF NOT EXISTS sessions (
    session_id VARCHAR(128) UNIQUE NOT NULL,
    expires BIGINT NOT NULL,
    data TEXT,
    PRIMARY KEY (session_id)
);

-- 9. Insert sample data
-- Sample user (password is 'password123' hashed with bcrypt)
INSERT INTO signUp (username, phone_number, email, password_hash, balance)
VALUES (
    'john_doe',
    '0812345678',
    'john@example.com',
    '$2b$12$R8Ez0ZiK1T0mI9qE3NwHjOv6GzLgMdQfb2bJhr0vB1Y8Zfg8Dm6fW',
    1000.00
) ON CONFLICT (email) DO NOTHING;

-- Sample admin user (password is 'admin123' hashed with bcrypt)
INSERT INTO users (username, password_hash)
VALUES (
    'admin',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj7eMzKiON8G'
) ON CONFLICT (username) DO NOTHING;

-- Sample user settings
INSERT INTO user_settings (user_id, lucky_frequency, lucky_daily_limit)
VALUES (1, 5, 10) ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_signUp_email ON signUp(email);
CREATE INDEX IF NOT EXISTS idx_signUp_username ON signUp(username);
CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON withdrawals(id);
CREATE INDEX IF NOT EXISTS idx_deposit_user_id ON deposit(id);
CREATE INDEX IF NOT EXISTS idx_start_actions_user_id ON start_actions(id);
CREATE INDEX IF NOT EXISTS idx_start_actions_date ON start_actions(action_time);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires);
