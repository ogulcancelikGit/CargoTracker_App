const express = require('express');
const { body } = require('express-validator');
const shipmentController = require('../controllers/shipmentController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

const addShipmentValidation = [
  body('tracking_number').trim().notEmpty().withMessage('Tracking number required').isLength({ min: 5, max: 100 }).withMessage('Invalid tracking number length'),
  body('carrier').optional().trim().isIn(['usps', 'fedex', 'ups', 'dhl', 'ontrac', 'lasership']).withMessage('Invalid carrier'),
  body('description').optional().trim().isLength({ max: 255 }).withMessage('Description too long')
];

router.get('/', shipmentController.getAllShipments);
router.get('/:id', shipmentController.getShipmentById);
router.post('/', addShipmentValidation, shipmentController.addShipment);
router.put('/:id/refresh', shipmentController.refreshShipment);
router.delete('/:id', shipmentController.deleteShipment);

module.exports = router;
