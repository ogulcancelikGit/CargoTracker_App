const db = require('../config/database');

class TrackingHistory {
  static async addCheckpoint({ shipmentId, status, location, description, timestamp }) {
    const query = 'INSERT INTO tracking_history (shipment_id, status, location, description, timestamp) VALUES ($1, $2, $3, $4, $5) RETURNING *';
    const result = await db.query(query, [shipmentId, status, location || null, description || null, timestamp]);
    return result.rows[0];
  }
  static async getHistory(shipmentId) {
    const result = await db.query('SELECT * FROM tracking_history WHERE shipment_id = $1 ORDER BY timestamp DESC', [shipmentId]);
    return result.rows;
  }
  static async clearHistory(shipmentId) {
    const result = await db.query('DELETE FROM tracking_history WHERE shipment_id = $1', [shipmentId]);
    return result.rowCount >= 0;
  }
  static async batchInsert(checkpoints) {
    if (!checkpoints || checkpoints.length === 0) return [];
    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      const values = [];
      const placeholders = [];
      checkpoints.forEach((cp, index) => {
        const offset = index * 5;
        placeholders.push(`($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5})`);
        values.push(cp.shipmentId, cp.status, cp.location, cp.description, cp.timestamp);
      });
      const query = `INSERT INTO tracking_history (shipment_id, status, location, description, timestamp) VALUES ${placeholders.join(', ')} RETURNING *`;
      const result = await client.query(query, values);
      await client.query('COMMIT');
      return result.rows;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
module.exports = TrackingHistory;
