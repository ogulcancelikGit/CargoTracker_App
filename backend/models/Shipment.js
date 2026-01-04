const db = require('../config/database');

class Shipment {
  static async create({ userId, trackingNumber, carrier, description }) {
    const query = 'INSERT INTO shipments (user_id, tracking_number, carrier, description, status) VALUES ($1, $2, $3, $4, $5) RETURNING *';
    const result = await db.query(query, [userId, trackingNumber, carrier, description || null, 'pending']);
    return result.rows[0];
  }
  static async findByUserId(userId) {
    const result = await db.query('SELECT * FROM shipments WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return result.rows;
  }
  static async findById(shipmentId, userId) {
    const result = await db.query('SELECT * FROM shipments WHERE id = $1 AND user_id = $2', [shipmentId, userId]);
    return result.rows[0] || null;
  }
  static async update(shipmentId, updates) {
    const { status, estimatedDelivery, origin, destination, description } = updates;
    const query = 'UPDATE shipments SET status = COALESCE($1, status), estimated_delivery = COALESCE($2, estimated_delivery), origin = COALESCE($3, origin), destination = COALESCE($4, destination), description = COALESCE($5, description), last_updated = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *';
    const result = await db.query(query, [status, estimatedDelivery, origin, destination, description, shipmentId]);
    return result.rows[0];
  }
  static async delete(shipmentId, userId) {
    const result = await db.query('DELETE FROM shipments WHERE id = $1 AND user_id = $2', [shipmentId, userId]);
    return result.rowCount > 0;
  }
}
module.exports = Shipment;
