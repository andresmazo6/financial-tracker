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

async function addColumn() {
    try {
        console.log('Adding purchase_prices column...');

        await pool.query(`
            ALTER TABLE investment_history 
            ADD COLUMN IF NOT EXISTS purchase_prices JSONB DEFAULT '{}'
        `);

        console.log('✅ Column added successfully');

        const result = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'investment_history'
            ORDER BY ordinal_position
        `);

        console.log('\n📋 Columns in investment_history:');
        result.rows.forEach(row => {
            console.log(`  - ${row.column_name} (${row.data_type})`);
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await pool.end();
    }
}

addColumn();
