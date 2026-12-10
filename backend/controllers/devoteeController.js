
const Devotee = require('../models/Devotee');

// @desc    Add a new devotee
// @route   POST /api/devotees
const createDevotee = async (req, res) => {
  try {
    const { fullName, mobile, email, address, photo, gender,
      city,
      taluka,
      district,
      state,
      type,
      membership } = req.body;

    // Validate required fields
    if (!fullName || !mobile) {
      return res.status(400).json({
        success: false,
        message: 'Full name and mobile number are required'
      });
    }

    // Check duplicate mobile number
    const existingDevotee = await Devotee.findOne({
      mobile: mobile.trim()
    });

    if (existingDevotee) {
      return res.status(409).json({
        success: false,
        message: 'This mobile number is already registered'
      });
    }

    const devotee = await Devotee.create({
      fullName,
      mobile,
      email,
      address,
      photo,
      gender,
      city,
      taluka,
      district,
      state,
      type,
      membership
    });

    return res.status(201).json({
      success: true,
      message: 'Devotee added successfully',
      devotee
    });

  } catch (error) {
    console.error('Create devotee error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to add devotee'
    });
  }
};


// @desc    Get all devotees
// @route   GET /api/devotees
const getAllDevotees = async (req, res) => {
  try {
    const devotees = await Devotee.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: devotees.length,
      devotees
    });

  } catch (error) {
    console.error('Get devotees error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch devotees'
    });
  }
};


// @desc    Get single devotee
// @route   GET /api/devotees/:id
const getDevoteeById = async (req, res) => {
  try {
    const devotee = await Devotee.findById(req.params.id);

    if (!devotee) {
      return res.status(404).json({
        success: false,
        message: 'Devotee not found'
      });
    }

    return res.status(200).json({
      success: true,
      devotee
    });

  } catch (error) {
    console.error('Get devotee error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid devotee ID'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch devotee'
    });
  }
};



// @desc    Update devotee
// @route   PUT /api/devotees/:id
const updateDevotee = async (req, res) => {
  try {
    const {
      fullName,
      mobile,
      email,
      address,
      photo,
      gender,
      city,
      taluka,
      district,
      state,
      type,
      membership
    } = req.body;

    const devotee = await Devotee.findById(req.params.id);

    if (!devotee) {
      return res.status(404).json({
        success: false,
        message: 'Devotee not found'
      });
    }

    // Check duplicate mobile number
    if (mobile && mobile.trim() !== devotee.mobile) {
      const existingDevotee = await Devotee.findOne({
        mobile: mobile.trim(),
        _id: { $ne: devotee._id }
      });

      if (existingDevotee) {
        return res.status(409).json({
          success: false,
          message: 'This mobile number is already registered'
        });
      }
    }

    // Update basic fields
    if (fullName !== undefined) devotee.fullName = fullName;
    if (mobile !== undefined) devotee.mobile = mobile.trim();
    if (email !== undefined) devotee.email = email;
    if (address !== undefined) devotee.address = address;
    if (photo !== undefined) devotee.photo = photo;

    // Update additional fields
    if (gender !== undefined) devotee.gender = gender;
    if (city !== undefined) devotee.city = city;
    if (taluka !== undefined) devotee.taluka = taluka;
    if (district !== undefined) devotee.district = district;
    if (state !== undefined) devotee.state = state;
    if (type !== undefined) devotee.type = type;
    if (membership !== undefined) devotee.membership = membership;

    await devotee.save();

    return res.status(200).json({
      success: true,
      message: 'Devotee updated successfully',
      devotee
    });

  } catch (error) {
    console.error('Update devotee error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid devotee ID'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to update devotee'
    });
  }
};



// @desc    Delete devotee
// @route   DELETE /api/devotees/:id
const deleteDevotee = async (req, res) => {
  try {
    const devotee = await Devotee.findById(req.params.id);

    if (!devotee) {
      return res.status(404).json({
        success: false,
        message: 'Devotee not found'
      });
    }

    await devotee.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Devotee deleted successfully'
    });

  } catch (error) {
    console.error('Delete devotee error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid devotee ID'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to delete devotee'
    });
  }
};


module.exports = {
  createDevotee,
  getAllDevotees,
  getDevoteeById,
  updateDevotee,
  deleteDevotee
};
