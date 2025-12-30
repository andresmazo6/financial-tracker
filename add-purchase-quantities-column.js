import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME
});

async function migrate() {
    try {
        console.log('Adding purchase_quantities column to investment_history...');
        await pool.query('ALTER TABLE investment_history ADD COLUMN IF NOT EXISTS purchase_quantities JSONB DEFAULT \'{}\';');
        console.log('✅ Column added successfully.');
    } catch (err) {
        console.error('❌ Migration failed:', err);
    } finally {
        await pool.end();
    }
}

migrate();
