const { Client } = require('pg');

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres', // Connect to default DB to create new one
    password: 'ritik@1234',
    port: 5432,
});

async function createDb() {
    try {
        await client.connect();
        // Check if db exists
        const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'communication_db'");
        if (res.rowCount === 0) {
            await client.query('CREATE DATABASE communication_db');
            console.log('Database communication_db created');
        } else {
            console.log('Database communication_db already exists');
        }
    } catch (err) {
        console.error('Error creating DB:', err);
    } finally {
        await client.end();
    }
}

createDb();
