/**
 * Admin Routes
 * Protected routes requiring admin role
 */

const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");
const { checkAdmin } = require("../middleware/adminAuth");
const adminController = require("../controllers/adminController");

// All routes require authentication AND admin role
router.use(authMiddleware);
router.use(checkAdmin);

// GET /api/admin/users - Get all users
router.get("/users", adminController.getAllUsers);

// GET /api/admin/shipments - Get all shipments
router.get("/shipments", adminController.getAllShipments);

// GET /api/admin/statistics - Get dashboard statistics
router.get("/statistics", adminController.getStatistics);

// DELETE /api/admin/users/:id - Delete a user
router.delete("/users/:id", adminController.deleteUser);

module.exports = router;
