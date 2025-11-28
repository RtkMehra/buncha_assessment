const { run } = require('./consumers/logConsumer');
const { checkConnection } = require('./config/elasticsearch');

const start = async () => {
    await checkConnection();
    await run();
    console.log('Logging Service started');
};

start();
