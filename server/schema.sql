-- Create tables for financial tracker

-- Assets table
CREATE TABLE IF NOT EXISTS assets (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    symbol VARCHAR(20) NOT NULL,
    name VARCHAR(100) NOT NULL,
    quantity DECIMAL(20, 8) DEFAULT 0,
    avg_price DECIMAL(20, 8) DEFAULT 0,
    current_price DECIMAL(20, 8) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(category, symbol)
);

-- Investment history table
CREATE TABLE IF NOT EXISTS investment_history (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    total_usd DECIMAL(20, 2) NOT NULL,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_assets_category ON assets(category);
CREATE INDEX IF NOT EXISTS idx_history_category ON investment_history(category);
CREATE INDEX IF NOT EXISTS idx_history_date ON investment_history(date DESC);

-- Display created tables
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
