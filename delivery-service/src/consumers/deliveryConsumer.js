const { Kafka } = require('kafkajs');
const deliveryService = require('../services/deliveryService');
const deliveryRepository = require('../repositories/deliveryRepository');
require('dotenv').config();

const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID,
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
});

const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID });
const producer = kafka.producer();

const topics = [
    process.env.EMAIL_TOPIC || 'email_topic',
    process.env.SMS_TOPIC || 'sms_topic',
    process.env.WHATSAPP_TOPIC || 'whatsapp_topic',
];

const run = async () => {
    await consumer.connect();
    await producer.connect();
    await consumer.subscribe({ topics });

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            const payload = JSON.parse(message.value.toString());
            const { traceId, recipient, channel } = payload;

            try {
                await deliveryService.send(payload);

                // Log Success
                await producer.send({
                    topic: process.env.LOGGING_TOPIC || 'logging_topic',
                    messages: [{
                        value: JSON.stringify({
                            traceId,
                            service: 'delivery-service',
                            status: 'success',
                            timestamp: new Date().toISOString(),
                            details: { channel, recipient }
                        })
                    }],
                });

            } catch (error) {
                console.error(`Error processing message for ${recipient}:`, error.message);

                // Save Failure
                await deliveryRepository.saveStatus(traceId, recipient, channel, 'FAILED');

                // Log Failure
                await producer.send({
                    topic: process.env.LOGGING_TOPIC || 'logging_topic',
                    messages: [{
                        value: JSON.stringify({
                            traceId,
                            service: 'delivery-service',
                            status: 'failed',
                            timestamp: new Date().toISOString(),
                            details: { error: error.message }
                        })
                    }],
                });

                // Retry Logic (Produce to Retry Topic)
                await producer.send({
                    topic: process.env.RETRY_TOPIC || 'retry_topic',
                    messages: [{ value: message.value }],
                });
            }
        },
    });
};

module.exports = { run };
