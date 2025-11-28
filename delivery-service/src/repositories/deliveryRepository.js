const { pool } = require('../config/postgres');

class DeliveryRepository {
    async saveStatus(traceId, recipient, channel, status) {
        const query = `
      INSERT INTO delivery_status (trace_id, recipient, channel, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
        const values = [traceId, recipient, channel, status];
        try {
            const res = await pool.query(query, values);
            return res.rows[0];
        } catch (err) {
            console.error('Error saving status:', err);
            throw err;
        }
    }
}

module.exports = new DeliveryRepository();
