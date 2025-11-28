const Joi = require('joi');

const taskSchema = Joi.object({
    channel: Joi.string().valid('email', 'sms', 'whatsapp').required(),
    body: Joi.string().min(1).required(),
    recipient: Joi.string().required(),
    metadata: Joi.object().optional(),
});

module.exports = { taskSchema };
