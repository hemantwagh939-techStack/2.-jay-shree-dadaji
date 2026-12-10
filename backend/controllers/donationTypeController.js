
const mongoose = require('mongoose');
const DonationType = require('../models/DonationType');
const Donation = require('../models/Donation');

// @desc    Create donation type
// @route   POST /api/donation-types
exports.createDonationType = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Donation type name must contain at least 2 characters'
      });
    }

    const existingType = await DonationType.findOne({
      name: name.trim()
    });

    if (existingType) {
      return res.status(409).json({
        success: false,
        message: 'This donation type already exists'
      });
    }

    const donationType = await DonationType.create({
      name: name.trim(),
      description: description || '',
      active: true
    });

    return res.status(201).json({
      success: true,
      message: 'Donation type created successfully',
      donationType
    });

  } catch (error) {
    console.error('Create Donation Type Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create donation type'
    });
  }
};


// @desc    Get all donation types
// @route   GET /api/donation-types
exports.getAllDonationTypes = async (req, res) => {
  try {
    const donationTypes = await DonationType.find()
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: donationTypes.length,
      donationTypes
    });

  } catch (error) {
    console.error('Get Donation Types Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch donation types'
    });
  }
};


// @desc    Update donation type
// @route   PUT /api/donation-types/:id
exports.updateDonationType = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, active } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation type ID'
      });
    }

    if (name !== undefined && name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Donation type name must contain at least 2 characters'
      });
    }

    const donationType = await DonationType.findById(id);

    if (!donationType) {
      return res.status(404).json({
        success: false,
        message: 'Donation type not found'
      });
    }

    if (name !== undefined) {
      const duplicate = await DonationType.findOne({
        name: name.trim(),
        _id: { $ne: id }
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: 'This donation type name already exists'
        });
      }

      donationType.name = name.trim();
    }

    if (description !== undefined) {
      donationType.description = description;
    }

    if (active !== undefined) {
      donationType.active = active;
    }

    await donationType.save();

    return res.status(200).json({
      success: true,
      message: 'Donation type updated successfully',
      donationType
    });

  } catch (error) {
    console.error('Update Donation Type Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update donation type'
    });
  }
};


// @desc    Delete donation type
// @route   DELETE /api/donation-types/:id
exports.deleteDonationType = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation type ID'
      });
    }

    const donationType = await DonationType.findById(id);

    if (!donationType) {
      return res.status(404).json({
        success: false,
        message: 'Donation type not found'
      });
    }

    // Prevent deletion if this type has donation history
    const isUsed = await Donation.exists({
      donationType: id
    });

    if (isUsed) {
      return res.status(400).json({
        success: false,
        message: 'This donation type is already used. Deactivate it instead.'
      });
    }

    await DonationType.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Donation type deleted successfully'
    });

  } catch (error) {
    console.error('Delete Donation Type Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete donation type'
    });
  }
};
