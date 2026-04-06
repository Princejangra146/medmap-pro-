const express = require('express');
const Emergency = require('../models/Emergency');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { 
  emergencyValidation, 
  handleValidationErrors 
} = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/emergency/request
// @desc    Create emergency request
// @access  Private
router.post('/request', auth, emergencyValidation, handleValidationErrors, async (req, res) => {
  try {
    const {
      location,
      emergencyType = 'medical',
      patientInfo,
      medicalRequirements,
      additionalInfo
    } = req.body;

    // Create emergency request
    const emergency = new Emergency({
      userId: req.user._id,
      location,
      emergencyType,
      patientInfo,
      medicalRequirements,
      additionalInfo
    });

    await emergency.save();

    // Simulate emergency services response (in real app, this would integrate with actual emergency services)
    const mockEmergencyResponse = {
      ambulanceId: `AMB-${Date.now()}`,
      driverName: 'John Martinez',
      driverPhone: '+1 (555) 0123',
      eta: new Date(Date.now() + 8 * 60 * 1000), // 8 minutes from now
      hospitalDestination: {
        name: 'New York Presbyterian',
        address: '525 E 68th St, New York, NY 10065',
        distance: 1.2
      }
    };

    // Update emergency with response
    emergency.emergencyResponse = mockEmergencyResponse;
    emergency.status = 'dispatched';
    emergency.dispatchedAt = new Date();
    await emergency.save();

    res.status(201).json({
      message: 'Emergency request created successfully',
      emergency: {
        id: emergency._id,
        status: emergency.status,
        location: emergency.location,
        emergencyResponse: emergency.emergencyResponse,
        createdAt: emergency.createdAt
      }
    });
  } catch (error) {
    console.error('Create emergency error:', error);
    res.status(500).json({ error: 'Server error while creating emergency request' });
  }
});

// @route   GET /api/emergency/active
// @desc    Get user's active emergency requests
// @access  Private
router.get('/active', auth, async (req, res) => {
  try {
    const activeEmergencies = await Emergency.find({
      userId: req.user._id,
      status: { $in: ['pending', 'dispatched', 'en_route'] }
    }).sort({ createdAt: -1 });

    res.json({ emergencies: activeEmergencies });
  } catch (error) {
    console.error('Get active emergencies error:', error);
    res.status(500).json({ error: 'Server error while fetching active emergencies' });
  }
});

// @route   GET /api/emergency/:id
// @desc    Get specific emergency request
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate('userId', 'firstName lastName phone bloodType');

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency request not found' });
    }

    res.json({ emergency });
  } catch (error) {
    console.error('Get emergency error:', error);
    res.status(500).json({ error: 'Server error while fetching emergency' });
  }
});

// @route   PUT /api/emergency/:id/status
// @desc    Update emergency status
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'dispatched', 'en_route', 'arrived', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const emergency = await Emergency.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency request not found' });
    }

    await emergency.updateStatus(status);

    res.json({
      message: 'Emergency status updated successfully',
      emergency: {
        id: emergency._id,
        status: emergency.status,
        updatedAt: emergency.updatedAt
      }
    });
  } catch (error) {
    console.error('Update emergency status error:', error);
    res.status(500).json({ error: 'Server error while updating emergency status' });
  }
});

// @route   DELETE /api/emergency/:id
// @desc    Cancel emergency request
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const emergency = await Emergency.findOne({
      _id: req.params.id,
      userId: req.user._id,
      status: { $in: ['pending', 'dispatched', 'en_route'] }
    });

    if (!emergency) {
      return res.status(404).json({ error: 'Emergency request not found or cannot be cancelled' });
    }

    await emergency.updateStatus('cancelled');

    res.json({ message: 'Emergency request cancelled successfully' });
  } catch (error) {
    console.error('Cancel emergency error:', error);
    res.status(500).json({ error: 'Server error while cancelling emergency' });
  }
});

// @route   GET /api/emergency/history
// @desc    Get user's emergency history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const emergencies = await Emergency.find({
      userId: req.user._id,
      status: { $in: ['completed', 'cancelled'] }
    })
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .populate('userId', 'firstName lastName');

    const total = await Emergency.countDocuments({
      userId: req.user._id,
      status: { $in: ['completed', 'cancelled'] }
    });

    res.json({
      emergencies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get emergency history error:', error);
    res.status(500).json({ error: 'Server error while fetching emergency history' });
  }
});

// @route   GET /api/emergency/nearby
// @desc    Get nearby emergency requests (for emergency services)
// @access  Private
router.get('/nearby', auth, async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 10000 } = req.query;

    if (!longitude || !latitude) {
      return res.status(400).json({ error: 'Longitude and latitude are required' });
    }

    const coordinates = [parseFloat(longitude), parseFloat(latitude)];
    const nearbyEmergencies = await Emergency.findNearby(coordinates, parseInt(maxDistance));

    res.json({ emergencies: nearbyEmergencies });
  } catch (error) {
    console.error('Get nearby emergencies error:', error);
    res.status(500).json({ error: 'Server error while fetching nearby emergencies' });
  }
});

module.exports = router;
