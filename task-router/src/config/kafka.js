const { Kafka } = require('kafkajs');
const config = require('./config');

const kafka = new Kafka({
    clientId: config.kafka.clientId,
    brokers: config.kafka.brokers,
});

const producer = kafka.producer();

const connectKafka = async () => {
    try {
        await producer.connect();
        console.log('Kafka Producer connected');
    } catch (error) {
        console.error('Error connecting to Kafka:', error);
        process.exit(1);
    }
};

module.exports = { producer, connectKafka };
