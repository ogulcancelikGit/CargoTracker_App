const { validationResult } = require('express-validator');
const Shipment = require('../models/Shipment');
const TrackingHistory = require('../models/TrackingHistory');
const carrierAPI = require('../services/carrierAPI');

exports.getAllShipments = async (req, res) => {
  try {
    const shipments = await Shipment.findByUserId(req.userId);
    res.json({ success: true, data: shipments });
  } catch (error) {
    console.error('Get shipments error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch shipments', error: error.message });
  }
};

exports.getShipmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const shipment = await Shipment.findById(id, req.userId);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    const trackingHistory = await TrackingHistory.getHistory(id);
    res.json({ success: true, data: { ...shipment, tracking_history: trackingHistory } });
  } catch (error) {
    console.error('Get shipment error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch shipment', error: error.message });
  }
};

exports.addShipment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { tracking_number, carrier, description } = req.body;
    let detectedCarrier = carrier || carrierAPI.detectCarrier(tracking_number);
    const shipment = await Shipment.create({
      userId: req.userId,
      trackingNumber: tracking_number,
      carrier: detectedCarrier,
      description
    });
    try {
      const trackingData = await carrierAPI.getTrackingInfo(tracking_number, detectedCarrier);
      if (trackingData) {
        await Shipment.update(shipment.id, {
          status: trackingData.status,
          estimatedDelivery: trackingData.estimated_delivery,
          origin: trackingData.origin,
          destination: trackingData.destination
        });
        if (trackingData.checkpoints && trackingData.checkpoints.length > 0) {
          const checkpoints = trackingData.checkpoints.map(cp => ({
            shipmentId: shipment.id,
            status: cp.status,
            location: cp.location,
            description: cp.message,
            timestamp: cp.checkpoint_time
          }));
          await TrackingHistory.batchInsert(checkpoints);
        }
      }
    } catch (apiError) {
      console.error('API tracking error:', apiError);
    }
    const updatedShipment = await Shipment.findById(shipment.id, req.userId);
    res.status(201).json({ success: true, message: 'Shipment added successfully', data: updatedShipment });
  } catch (error) {
    console.error('Add shipment error:', error);
    res.status(500).json({ success: false, message: 'Failed to add shipment', error: error.message });
  }
};

exports.refreshShipment = async (req, res) => {
  try {
    const { id } = req.params;
    const shipment = await Shipment.findById(id, req.userId);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    const trackingData = await carrierAPI.getTrackingInfo(shipment.tracking_number, shipment.carrier);
    if (!trackingData) {
      return res.status(404).json({ success: false, message: 'Tracking information not available' });
    }
    await Shipment.update(id, {
      status: trackingData.status,
      estimatedDelivery: trackingData.estimated_delivery,
      origin: trackingData.origin,
      destination: trackingData.destination
    });
    await TrackingHistory.clearHistory(id);
    if (trackingData.checkpoints && trackingData.checkpoints.length > 0) {
      const checkpoints = trackingData.checkpoints.map(cp => ({
        shipmentId: id,
        status: cp.status,
        location: cp.location,
        description: cp.message,
        timestamp: cp.checkpoint_time
      }));
      await TrackingHistory.batchInsert(checkpoints);
    }
    const updatedShipment = await Shipment.findById(id, req.userId);
    const trackingHistory = await TrackingHistory.getHistory(id);
    res.json({ success: true, message: 'Tracking information updated', data: { ...updatedShipment, tracking_history: trackingHistory } });
  } catch (error) {
    console.error('Refresh shipment error:', error);
    res.status(500).json({ success: false, message: 'Failed to refresh tracking data', error: error.message });
  }
};

exports.deleteShipment = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Shipment.delete(id, req.userId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    res.json({ success: true, message: 'Shipment deleted successfully' });
  } catch (error) {
    console.error('Delete shipment error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete shipment', error: error.message });
  }
};
