const { Client } = require('@elastic/elasticsearch');
require('dotenv').config();

const client = new Client({
    node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
});

const checkConnection = async () => {
    try {
        await client.ping();
        console.log('Elasticsearch connected');
        return true;
    } catch (error) {
        console.warn('Elasticsearch not available, falling back to console logging.');
        return false;
    }
};

module.exports = { client, checkConnection };
