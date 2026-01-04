/**
 * Health Routes
 * System health monitoring endpoints
 */

const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');
const authMiddleware = require('../middleware/auth');
const { checkAdmin } = require('../middleware/adminAuth');

// Public health check (basic)
router.get('/status', healthController.getBasicHealth);

// Admin only - detailed health
router.get('/detailed', authMiddleware, checkAdmin, healthController.getDetailedHealth);

// Admin only - statistics
router.get('/statistics', authMiddleware, checkAdmin, healthController.getStatistics);

module.exports = router;
