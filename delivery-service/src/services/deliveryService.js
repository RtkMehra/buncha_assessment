const deliveryRepository = require('../repositories/deliveryRepository');

class DeliveryService {
    async send(message) {
        const { traceId, channel, recipient, body } = message;

        console.log(`[${channel.toUpperCase()}] Sending to ${recipient}: ${body}`);

        // Simulate delay
        await new Promise((resolve) => setTimeout(resolve, Math.random() * 1000));

        // Simulate failure (10% chance)
        if (Math.random() < 0.1) {
            throw new Error('Delivery failed simulation');
        }

        // Save success
        await deliveryRepository.saveStatus(traceId, recipient, channel, 'SENT');
        return 'SENT';
    }
}

module.exports = new DeliveryService();
