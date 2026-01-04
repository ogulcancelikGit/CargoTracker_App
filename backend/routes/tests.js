/**
 * Test Routes
 * Automated testing endpoints
 */

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { checkAdmin } = require('../middleware/adminAuth');
const testController = require('../controllers/testController');

// Admin only - all test routes
router.use(authMiddleware);
router.use(checkAdmin);

// POST /api/tests/run - Run all tests
router.post('/run', testController.runAllTests);

// GET /api/tests/coverage - Get test coverage
router.get('/coverage', testController.getCoverage);

// GET /api/tests/available - Get available test files
router.get('/available', testController.getAvailableTests);

module.exports = router;
