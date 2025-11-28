const routingService = require('../services/routingService');
const { taskSchema } = require('../utils/validator');

class TaskController {
    async sendTask(req, res) {
        try {
            // Validate
            const { error, value } = taskSchema.validate(req.body);
            if (error) {
                return res.status(400).json({ error: error.details[0].message });
            }

            // Process
            const result = await routingService.processTask(value);

            return res.status(202).json(result);
        } catch (err) {
            if (err.message === 'Duplicate task detected') {
                return res.status(409).json({ error: err.message });
            }
            console.error('Error in sendTask:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }
}

module.exports = new TaskController();
