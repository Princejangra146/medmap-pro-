const express = require('express');
const axios = require('axios');
const { auth, optionalAuth } = require('../middleware/auth');
const { locationValidation, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/location/geocode
// @desc    Geocode address to coordinates using Google Maps API
// @access  Private
router.post('/geocode', auth, async (req, res) => {
  try {
    const { address } = req.body;

    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Google Maps API key not configured' });
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    );

    if (response.data.status !== 'OK') {
      return res.status(400).json({ 
        error: 'Geocoding failed', 
        details: response.data.status 
      });
    }

    const result = response.data.results[0];
    const location = result.geometry.location;

    res.json({
      coordinates: [location.lng, location.lat],
      formattedAddress: result.formatted_address,
      placeId: result.place_id,
      addressComponents: result.address_components
    });
  } catch (error) {
    console.error('Geocoding error:', error);
    res.status(500).json({ error: 'Server error during geocoding' });
  }
});

// @route   POST /api/location/reverse-geocode
// @desc    Reverse geocode coordinates to address using Google Maps API
// @access  Private
router.post('/reverse-geocode', auth, locationValidation, handleValidationErrors, async (req, res) => {
  try {
    const { coordinates } = req.body;
    const [longitude, latitude] = coordinates;

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Google Maps API key not configured' });
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
    );

    if (response.data.status !== 'OK') {
      return res.status(400).json({ 
        error: 'Reverse geocoding failed', 
        details: response.data.status 
      });
    }

    const result = response.data.results[0];

    res.json({
      address: result.formatted_address,
      placeId: result.place_id,
      addressComponents: result.address_components
    });
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    res.status(500).json({ error: 'Server error during reverse geocoding' });
  }
});

// @route   GET /api/location/nearby-hospitals
// @desc    Find nearby hospitals using Google Places API
// @access  Private
router.get('/nearby-hospitals', auth, async (req, res) => {
  try {
    const { latitude, longitude, radius = 5000 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Google Maps API key not configured' });
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=${radius}&type=hospital&key=${apiKey}`
    );

    if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
      return res.status(400).json({ 
        error: 'Places API request failed', 
        details: response.data.status 
      });
    }

    const hospitals = response.data.results.map(place => ({
      id: place.place_id,
      name: place.name,
      address: place.vicinity,
      location: {
        latitude: place.geometry.location.lat,
        longitude: place.geometry.location.lng
      },
      rating: place.rating,
      openNow: place.opening_hours?.open_now,
      photos: place.photos?.slice(0, 3).map(photo => ({
        reference: photo.photo_reference,
        width: photo.width,
        height: photo.height
      }))
    }));

    res.json({ hospitals });
  } catch (error) {
    console.error('Nearby hospitals error:', error);
    res.status(500).json({ error: 'Server error while finding nearby hospitals' });
  }
});

// @route   GET /api/location/route
// @desc    Get route between two points using Google Directions API
// @access  Private
router.get('/route', auth, async (req, res) => {
  try {
    const { origin, destination, mode = 'driving' } = req.query;

    if (!origin || !destination) {
      return res.status(400).json({ error: 'Origin and destination are required' });
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Google Maps API key not configured' });
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=${mode}&key=${apiKey}`
    );

    if (response.data.status !== 'OK') {
      return res.status(400).json({ 
        error: 'Directions request failed', 
        details: response.data.status 
      });
    }

    const route = response.data.routes[0];
    const leg = route.legs[0];

    res.json({
      distance: leg.distance,
      duration: leg.duration,
      startAddress: leg.start_address,
      endAddress: leg.end_address,
      steps: leg.steps.map(step => ({
        instruction: step.html_instructions,
        distance: step.distance,
        duration: step.duration,
        polyline: step.polyline.points
      })),
      polyline: route.overview_polyline.points
    });
  } catch (error) {
    console.error('Route error:', error);
    res.status(500).json({ error: 'Server error while getting route' });
  }
});

// @route   POST /api/location/current
// @desc    Get current location from browser geolocation
// @access  Private
router.post('/current', auth, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    // Validate coordinates
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }

    // Get address from coordinates
    let address = null;
    try {
      const apiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (apiKey) {
        const response = await axios.get(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
        );

        if (response.data.status === 'OK') {
          address = response.data.results[0].formatted_address;
        }
      }
    } catch (geocodeError) {
      console.warn('Geocoding failed for current location:', geocodeError.message);
    }

    res.json({
      coordinates: [longitude, latitude],
      address,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Current location error:', error);
    res.status(500).json({ error: 'Server error while processing current location' });
  }
});

// @route   GET /api/location/validate-address
// @desc    Validate and format address using Google Maps API
// @access  Private
router.get('/validate-address', auth, async (req, res) => {
  try {
    const { address } = req.query;

    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Google Maps API key not configured' });
    }

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    );

    if (response.data.status === 'ZERO_RESULTS') {
      return res.json({ 
        valid: false, 
        message: 'Address not found' 
      });
    }

    if (response.data.status !== 'OK') {
      return res.status(400).json({ 
        error: 'Address validation failed', 
        details: response.data.status 
      });
    }

    const result = response.data.results[0];
    const location = result.geometry.location;

    res.json({
      valid: true,
      formattedAddress: result.formatted_address,
      coordinates: [location.lng, location.lat],
      placeId: result.place_id,
      addressComponents: result.address_components
    });
  } catch (error) {
    console.error('Address validation error:', error);
    res.status(500).json({ error: 'Server error during address validation' });
  }
});

module.exports = router;
