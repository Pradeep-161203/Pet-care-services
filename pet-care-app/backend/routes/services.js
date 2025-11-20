const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { isAdmin } = require('../middleware/auth');

// Get all active services (public)
router.get('/', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true });
    res.json({ success: true, services });
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all services (admin only)
router.get('/all', isAdmin, async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json({ success: true, services });
  } catch (error) {
    console.error('Error fetching all services:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create new service (admin only)
router.post('/', isAdmin, async (req, res) => {
  try {
    const { name, description, category, features, priceText, durationText, imageUrl } = req.body;
    
    if (!name || !description) {
      return res.status(400).json({ success: false, message: 'Name and description are required' });
    }

    const newService = new Service({
      name,
      description,
      category,
      features: features || [],
      priceText,
      durationText,
      imageUrl,
      createdBy: req.admin._id,
      isActive: true
    });

    const savedService = await newService.save();
    res.status(201).json({ success: true, service: savedService });
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update service (admin only)
router.put('/:id', isAdmin, async (req, res) => {
  try {
    const { name, description, category, features, priceText, durationText, imageUrl, isActive } = req.body;
    
    const updateFields = {};
    if (name) updateFields.name = name;
    if (description) updateFields.description = description;
    if (category) updateFields.category = category;
    if (features) updateFields.features = features;
    if (priceText) updateFields.priceText = priceText;
    if (durationText) updateFields.durationText = durationText;
    if (imageUrl) updateFields.imageUrl = imageUrl;
    if (typeof isActive !== 'undefined') updateFields.isActive = isActive;
    
    updateFields.updatedAt = Date.now();

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    if (!updatedService) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    res.json({ success: true, service: updatedService });
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete service (admin only)
router.delete('/:id', isAdmin, async (req, res) => {
  try {
    const deletedService = await Service.findByIdAndDelete(req.params.id);
    
    if (!deletedService) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
