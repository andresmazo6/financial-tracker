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

async function testDatabase() {
    try {
        console.log('Testing database connection...');

        // Test connection
        const testQuery = await pool.query('SELECT NOW()');
        console.log('✅ Database connected:', testQuery.rows[0]);

        // Check tables
        const tables = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log('\n📋 Tables in database:');
        tables.rows.forEach(row => console.log('  -', row.table_name));

        // Check assets
        const assets = await pool.query('SELECT * FROM assets WHERE category = $1', ['CRYPTO']);
        console.log('\n💰 CRYPTO Assets:', assets.rows.length, 'records');
        console.log(assets.rows);

        // Check history
        const history = await pool.query('SELECT * FROM investment_history WHERE category = $1 ORDER BY created_at DESC LIMIT 10', ['CRYPTO']);
        console.log('\n📊 CRYPTO History:', history.rows.length, 'records');
        console.log(history.rows);

    } catch (error) {
        console.error('❌ Database error:', error);
    } finally {
        await pool.end();
    }
}

testDatabase();
