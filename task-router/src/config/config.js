require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    clientId: process.env.KAFKA_CLIENT_ID || 'task-router',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  },
  topics: {
    logging: process.env.LOGGING_TOPIC || 'logging_topic',
    routing: process.env.TASK_ROUTING_TOPIC || 'task_routing',
  }
};
