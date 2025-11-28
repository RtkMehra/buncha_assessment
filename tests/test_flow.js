const axios = require('axios');

const API_URL = 'http://localhost:3000/api/send';

const sendTask = async (channel, i) => {
    try {
        const payload = {
            channel,
            recipient: `user${i}@example.com`,
            body: `Message ${i} for ${channel}`,
            metadata: { index: i }
        };
        const res = await axios.post(API_URL, payload);
        console.log(`[${channel.toUpperCase()}] Request ${i}: ${res.status} - Trace: ${res.data.traceId}`);
    } catch (err) {
        console.error(`[${channel.toUpperCase()}] Request ${i} Failed:`, err.response ? err.response.data : err.message);
    }
};

const run = async () => {
    console.log('Starting Load Test...');

    const promises = [];
    for (let i = 0; i < 10; i++) {
        promises.push(sendTask('email', i));
        promises.push(sendTask('sms', i));
        promises.push(sendTask('whatsapp', i));
    }

    await Promise.all(promises);
    console.log('Load Test Completed.');
};

run();
