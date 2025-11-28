const { run } = require('./consumers/deliveryConsumer');
const { initDB } = require('./config/postgres');

const start = async () => {
    await initDB();
    await run();
    console.log('Delivery Service started');
};

start();
