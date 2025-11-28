const { producer } = require('../config/kafka');
const redis = require('../config/redis');
const config = require('../config/config');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

class RoutingService {
    async processTask(task) {
        const { channel, body, recipient, metadata } = task;

        // 1. Deduplication
        const hash = crypto.createHash('md5').update(JSON.stringify({ channel, body, recipient })).digest('hex');
        const exists = await redis.get(`task:${hash}`);
        if (exists) {
            throw new Error('Duplicate task detected');
        }
        // Set with TTL of 5 minutes
        await redis.set(`task:${hash}`, '1', 'EX', 300);

        // 2. Generate Trace ID
        const traceId = uuidv4();
        const spanId = uuidv4();

        // 3. Log Ingestion (Async)
        const logPayload = {
            traceId,
            spanId,
            service: 'task-router',
            status: 'received',
            timestamp: new Date().toISOString(),
            details: { channel, recipient },
        };
        await producer.send({
            topic: config.topics.logging,
            messages: [{ value: JSON.stringify(logPayload) }],
        });

        // 4. Route to Channel Topic
        const topic = `${channel}_topic`;
        const messagePayload = {
            traceId,
            parentSpanId: spanId,
            channel,
            body,
            recipient,
            metadata,
        };

        await producer.send({
            topic,
            messages: [{ key: recipient, value: JSON.stringify(messagePayload) }],
        });

        return { traceId, status: 'queued' };
    }
}

module.exports = new RoutingService();
