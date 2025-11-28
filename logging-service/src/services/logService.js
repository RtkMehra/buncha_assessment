const { client } = require('../config/elasticsearch');

class LogService {
    async indexLog(logData) {
        try {
            await client.index({
                index: 'app-logs',
                body: logData,
            });
            console.log(`Log indexed: ${logData.traceId} - ${logData.status}`);
        } catch (error) {
            // Fallback to console if ES indexing fails
            console.log(`[FALLBACK LOG] ${JSON.stringify(logData)}`);
        }
    }
}

module.exports = new LogService();
