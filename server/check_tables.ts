import { pool } from './db.ts';

async function checkTables() {
    try {
        console.log('Connecting to', process.env.DB_NAME);
        const res = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log('Found tables:', res.rows.map(r => r.table_name));
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

checkTables();
