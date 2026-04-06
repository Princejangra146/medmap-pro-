const express = require('express');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { 
  profileUpdateValidation, 
  handleValidationErrors 
} = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    res.json({
      user: req.user.getProfile()
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error while fetching profile' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, profileUpdateValidation, handleValidationErrors, async (req, res) => {
  try {
    const updateData = req.body;
    
    // Remove sensitive fields that shouldn't be updated via this route
    delete updateData.email;
    delete updateData.password;
    delete updateData.isActive;
    delete updateData.isVerified;
    
    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser.getProfile()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error while updating profile' });
  }
});

// @route   PUT /api/users/complete-profile
// @desc    Complete user profile with all details
// @access  Private
router.put('/complete-profile', auth, async (req, res) => {
  try {
    const {
      phone,
      dateOfBirth,
      bloodType,
      allergies,
      medications,
      emergencyContact,
      emergencyPhone,
      medicalConditions,
      insuranceProvider,
      policyNumber,
      address,
      city,
      state,
      zipCode
    } = req.body;

    const updateData = {
      phone,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      bloodType,
      allergies,
      medications,
      emergencyContact,
      emergencyPhone,
      medicalConditions,
      insuranceProvider,
      policyNumber,
      address,
      city,
      state,
      zipCode
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => 
      updateData[key] === undefined && delete updateData[key]
    );

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile completed successfully',
      user: updatedUser.getProfile()
    });
  } catch (error) {
    console.error('Complete profile error:', error);
    res.status(500).json({ error: 'Server error while completing profile' });
  }
});

// @route   PUT /api/users/location
// @desc    Update user location
// @access  Private
router.put('/location', auth, async (req, res) => {
  try {
    const { coordinates } = req.body;

    if (!coordinates || !Array.isArray(coordinates) || coordinates.length !== 2) {
      return res.status(400).json({ error: 'Valid coordinates array [longitude, latitude] is required' });
    }

    const [longitude, latitude] = coordinates;

    if (longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        location: {
          type: 'Point',
          coordinates: [longitude, latitude]
        }
      },
      { new: true }
    ).select('-password');

    res.json({
      message: 'Location updated successfully',
      location: updatedUser.location
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Server error while updating location' });
  }
});

// @route   DELETE /api/users/account
// @desc    Deactivate user account
// @access  Private
router.delete('/account', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isActive: false });
    
    res.json({ message: 'Account deactivated successfully' });
  } catch (error) {
    console.error('Deactivate account error:', error);
    res.status(500).json({ error: 'Server error while deactivating account' });
  }
});

// @route   GET /api/users/emergency-info
// @desc    Get user emergency information
// @access  Private
router.get('/emergency-info', auth, async (req, res) => {
  try {
    const emergencyInfo = {
      fullName: req.user.fullName,
      bloodType: req.user.bloodType,
      allergies: req.user.allergies,
      medications: req.user.medications,
      medicalConditions: req.user.medicalConditions,
      emergencyContact: req.user.emergencyContact,
      emergencyPhone: req.user.emergencyPhone,
      location: req.user.location
    };

    res.json({ emergencyInfo });
  } catch (error) {
    console.error('Get emergency info error:', error);
    res.status(500).json({ error: 'Server error while fetching emergency info' });
  }
});

module.exports = router;
