const axios = require('axios');

const API_URL = 'http://localhost:3000/api/send';

const testFlow = async () => {
    console.log('Testing system after Elasticsearch restart...\n');

    const tests = [
        { channel: 'email', recipient: 'test1@example.com', body: 'Test email after ES restart' },
        { channel: 'sms', recipient: '+1234567890', body: 'Test SMS after ES restart' },
        { channel: 'whatsapp', recipient: '+0987654321', body: 'Test WhatsApp after ES restart' }
    ];

    for (const test of tests) {
        try {
            const res = await axios.post(API_URL, {
                ...test,
                metadata: { test: 'post-restart' }
            });
            console.log(`✅ [${test.channel.toUpperCase()}] Success - Status: ${res.status}, TraceId: ${res.data.traceId}`);
        } catch (err) {
            console.error(`❌ [${test.channel.toUpperCase()}] Failed:`, err.response ? err.response.data : err.message);
        }

        // Small delay between requests
        await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('\n✅ All tests completed! Check terminals for message processing.');
};

testFlow();
