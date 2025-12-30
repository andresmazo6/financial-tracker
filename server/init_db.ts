import { Client } from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const config = {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432'),
};

const DB_NAME = process.env.DB_NAME || 'financial_tracker';

async function initDB() {
    console.log('🔌 Connecting to Postgres to check/create database...');
    // Connect to default 'postgres' db to create the new one
    const client = new Client({ ...config, database: 'postgres' });

    try {
        await client.connect();

        const res = await client.query(`SELECT datname FROM pg_database WHERE datname = $1`, [DB_NAME]);
        if (res.rowCount === 0) {
            console.log(`✨ Database '${DB_NAME}' does not exist. Creating...`);
            await client.query(`CREATE DATABASE "${DB_NAME}"`);
            console.log(`✅ Database '${DB_NAME}' created successfully.`);
        } else {
            console.log(`ℹ️ Database '${DB_NAME}' already exists.`);
        }
    } catch (err) {
        console.error('❌ Error checking/creating database:', err);
        // It might fail if 'postgres' db is mostly locked or user differs, but usually works
    } finally {
        await client.end();
    }

    // Now connect to the target DB and create tables
    console.log(`🚀 Connecting to '${DB_NAME}' to apply schema...`);
    const targetClient = new Client({ ...config, database: DB_NAME });

    try {
        await targetClient.connect();
        // Since we are running with ts-node in ESM mode, use relative path from CWD or direct read
        const schema = fs.readFileSync('server/schema.sql', 'utf8');

        await targetClient.query(schema);
        console.log('✅ Schema applied successfully. Tables created.');

        // Optional: Seed some initial data if empty?
        // const check = await targetClient.query('SELECT count(*) FROM assets');
        // if (parseInt(check.rows[0].count) === 0) { ... }

    } catch (err) {
        console.error('❌ Error applying schema:', err);
    } finally {
        await targetClient.end();
    }
}

initDB();
