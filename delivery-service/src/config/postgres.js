const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.POSTGRES_USER || 'postgres',
    host: process.env.POSTGRES_HOST || 'localhost',
    database: process.env.POSTGRES_DB || 'communication_db',
    password: process.env.POSTGRES_PASSWORD || 'ritik@1234',
    port: process.env.POSTGRES_PORT || 5432,
});

const initDB = async () => {
    const client = await pool.connect();
    try {
        await client.query(`
      CREATE TABLE IF NOT EXISTS delivery_status(
          id SERIAL PRIMARY KEY,
          trace_id VARCHAR(255) NOT NULL,
          recipient VARCHAR(255) NOT NULL,
          channel VARCHAR(50) NOT NULL,
          status VARCHAR(50) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
`);
        console.log('Postgres Table initialized');
    } catch (err) {
        console.error('Error initializing DB:', err);
    } finally {
        client.release();
    }
};

module.exports = { pool, initDB };
