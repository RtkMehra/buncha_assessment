const { Kafka } = require('kafkajs');
const logService = require('../services/logService');
require('dotenv').config();

const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID,
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
});

const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID });

const run = async () => {
    await consumer.connect();
    await consumer.subscribe({ topic: process.env.LOGGING_TOPIC || 'logging_topic' });

    await consumer.run({
        eachMessage: async ({ message }) => {
            const payload = JSON.parse(message.value.toString());
            await logService.indexLog(payload);
        },
    });
};

module.exports = { run };
