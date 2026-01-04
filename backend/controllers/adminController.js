/**
 * Admin Controller
 * Handles admin-only operations
 */

const pool = require("../config/database");

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, email, name, role, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      data: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};

// Get all shipments (admin only - all users)
exports.getAllShipments = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, u.email as user_email, u.name as user_name
       FROM shipments s
       LEFT JOIN users u ON s.user_id = u.id
       ORDER BY s.created_at DESC`
    );

    res.json({
      success: true,
      data: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error("Get all shipments error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch shipments",
      error: error.message,
    });
  }
};

// Get dashboard statistics (admin only)
exports.getStatistics = async (req, res) => {
  try {
    const usersResult = await pool.query("SELECT COUNT(*) as count FROM users");
    const totalUsers = parseInt(usersResult.rows[0].count);

    const shipmentsResult = await pool.query(
      "SELECT COUNT(*) as count FROM shipments"
    );
    const totalShipments = parseInt(shipmentsResult.rows[0].count);

    const statusResult = await pool.query(
      `SELECT status, COUNT(*) as count 
       FROM shipments 
       GROUP BY status`
    );

    const carriersResult = await pool.query(
      `SELECT carrier, COUNT(*) as count
       FROM shipments
       GROUP BY carrier
       ORDER BY count DESC
       LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        totalUsers,
        totalShipments,
        byStatus: statusResult.rows,
        topCarriers: carriersResult.rows,
      },
    });
  } catch (error) {
    console.error("Get statistics error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch statistics",
      error: error.message,
    });
  }
};

// Delete user (admin only)
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete your own account",
      });
    }

    await pool.query("DELETE FROM shipments WHERE user_id = $1", [id]);

    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING id, email, name",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      message: "User deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete user",
      error: error.message,
    });
  }
};

module.exports = exports;
