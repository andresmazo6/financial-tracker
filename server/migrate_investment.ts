import { pool } from './db.ts';

async function migrate() {
    try {
        console.log('🚀 Starting migration: adding total_investment to assets...');
        await pool.query(`
            ALTER TABLE assets 
            ADD COLUMN IF NOT EXISTS total_investment DECIMAL(20, 2) DEFAULT 0;
        `);
        console.log('✅ Column total_investment added successfully.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Migration failed:', err);
        process.exit(1);
    }
}

migrate();
