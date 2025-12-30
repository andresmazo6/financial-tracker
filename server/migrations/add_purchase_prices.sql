-- Add purchase_prices column to investment_history table
ALTER TABLE investment_history 
ADD COLUMN IF NOT EXISTS purchase_prices JSONB DEFAULT '{}';

-- Verify the column was added
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'investment_history'
ORDER BY ordinal_position;
