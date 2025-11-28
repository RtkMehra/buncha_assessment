const axios = require('axios');

const API_URL = 'http://localhost:3000/api/send';

const testDuplicate = async () => {
    console.log('Testing Duplicate Message Handling...');

    const payload = {
        channel: 'email',
        recipient: 'duplicate@example.com',
        body: 'This is a duplicate test message',
        metadata: { test: 'duplicate' }
    };

    try {
        // Send first message
        console.log('\n--- Sending first message ---');
        const res1 = await axios.post(API_URL, payload);
        console.log(`First Request: Status ${res1.status}, TraceId: ${res1.data.traceId}`);

        // Wait a bit
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Send duplicate message (same body and recipient)
        console.log('\n--- Sending duplicate message ---');
        const res2 = await axios.post(API_URL, payload);
        console.log(`Second Request: Status ${res2.status}, TraceId: ${res2.data.traceId}`);

    } catch (err) {
        console.error('Error:', err.response ? err.response.data : err.message);
    }

    console.log('\nDuplicate Test Completed.');
};

testDuplicate();
