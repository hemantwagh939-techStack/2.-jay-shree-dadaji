
const mongoose = require('mongoose');

const Donation = require('../models/Donation');
const Counter = require('../models/Counter');
const Devotee = require('../models/Devotee');
const DonationType = require('../models/DonationType');

// @desc    Create a new donation
// @route   POST /api/donations
// @access  Admin
exports.createDonation = async (req, res) => {
    try {
        const {
            devotee,
            donationType,
            amount,
            paymentMode,
            transactionId,
            donationDate,
            note
        } = req.body;

        // Basic validation
        if (!devotee || !donationType || !amount || !paymentMode || !donationDate) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required donation details'
            });
        }

        if (!mongoose.isValidObjectId(devotee) ||
            !mongoose.isValidObjectId(donationType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid devotee or donation type'
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Donation amount must be greater than zero'
            });
        }

        const validPaymentModes = [
            'रोख',
            'UPI',
            'चेक',
            'बँक हस्तांतरण'
        ];

        if (!validPaymentModes.includes(paymentMode)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment mode'
            });
        }

        const parsedDate = new Date(donationDate);

        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid donation date'
            });
        }

        // Check devotee
        const devoteeExists = await Devotee.findById(devotee);

        if (!devoteeExists) {
            return res.status(404).json({
                success: false,
                message: 'Selected devotee not found'
            });
        }

        // Check active donation type
        const donationTypeExists = await DonationType.findOne({
            _id: donationType,
            active: true
        });

        if (!donationTypeExists) {
            return res.status(404).json({
                success: false,
                message: 'Selected donation type is not available'
            });
        }

        // Generate yearly receipt number atomically
        const year = parsedDate.getFullYear();

        const counter = await Counter.findOneAndUpdate(
            { year },
            { $inc: { sequence: 1 } },
            {
                returnDocument: 'after',
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        const receiptNo =
            `DDJ/${year}/${String(counter.sequence).padStart(4, '0')}`;

        // Save donation
        const donation = await Donation.create({
            receiptNo,
            devotee,
            donationType,
            amount: Number(amount),
            paymentMode,
            transactionId: transactionId || '',
            donationDate: parsedDate,
            note: note || '',
            createdBy: req.admin.id
        });

        const populatedDonation = await Donation.findById(donation._id)
            .populate('devotee', 'fullName mobile')
            .populate('donationType', 'name description');

        return res.status(201).json({
            success: true,
            message: 'Donation created successfully',
            donation: populatedDonation
        });

    } catch (error) {
        console.error('Create Donation Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to create donation',
            error: error.message
        });
    }
};


// @desc    Get all donations
// @route   GET /api/donations
// @access  Admin
exports.getAllDonations = async (req, res) => {
    try {
        const donations = await Donation.find()
            .populate('devotee', 'fullName mobile')
            .populate('donationType', 'name description')
            .sort({ donationDate: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: donations.length,
            donations
        });

    } catch (error) {
        console.error('Get Donations Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch donations'
        });
    }
};


// @desc    Get single donation
// @route   GET /api/donations/:id
// @access  Admin
exports.getDonationById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid donation ID'
            });
        }

        const donation = await Donation.findById(req.params.id)
            .populate('devotee', 'fullName mobile')
            .populate('donationType', 'name description');

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: 'Donation not found'
            });
        }

        return res.status(200).json({
            success: true,
            donation
        });

    } catch (error) {
        console.error('Get Donation Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch donation'
        });
    }
};


// @desc    Update an existing donation
// @route   PUT /api/donations/:id
// @access  Admin
exports.updateDonation = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            devotee,
            donationType,
            amount,
            paymentMode,
            transactionId,
            donationDate,
            note
        } = req.body;

        // Validate donation ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid donation ID'
            });
        }

        // Validate required fields
        if (!devotee || !donationType || !amount || !paymentMode || !donationDate) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required donation details'
            });
        }

        // Validate ObjectIds
        if (
            !mongoose.isValidObjectId(devotee) ||
            !mongoose.isValidObjectId(donationType)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid devotee or donation type'
            });
        }

        // Validate amount
        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Donation amount must be greater than zero'
            });
        }

        // Validate payment mode
        const validPaymentModes = [
            'रोख',
            'UPI',
            'चेक',
            'बँक हस्तांतरण'
        ];

        if (!validPaymentModes.includes(paymentMode)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment mode'
            });
        }

        // Validate donation date
        const parsedDate = new Date(donationDate);

        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid donation date'
            });
        }

        // Check whether donation exists
        const existingDonation = await Donation.findById(id);

        if (!existingDonation) {
            return res.status(404).json({
                success: false,
                message: 'Donation not found'
            });
        }

        // Prevent editing a cancelled donation
        if (existingDonation.status === 'Cancelled') {
            return res.status(409).json({
                success: false,
                message: 'Cancelled donations cannot be edited'
            });
        }

        // Check devotee
        const devoteeExists = await Devotee.findById(devotee);

        if (!devoteeExists) {
            return res.status(404).json({
                success: false,
                message: 'Selected devotee not found'
            });
        }

        // Check active donation type
        const donationTypeExists = await DonationType.findOne({
            _id: donationType,
            active: true
        });

        if (!donationTypeExists) {
            return res.status(404).json({
                success: false,
                message: 'Selected donation type is not available'
            });
        }

        // Update donation without changing receipt number
        const updatedDonation = await Donation.findByIdAndUpdate(
            id,
            {
                devotee,
                donationType,
                amount: Number(amount),
                paymentMode,
                transactionId: transactionId || '',
                donationDate: parsedDate,
                note: note || ''
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        )
            .populate('devotee', 'fullName mobile')
            .populate('donationType', 'name description');

        return res.status(200).json({
            success: true,
            message: 'Donation updated successfully',
            donation: updatedDonation
        });

    } catch (error) {
        console.error('Update Donation Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to update donation',
            error: error.message
        });
    }
};

// @desc    Cancel a donation (soft cancellation)
// @route   PATCH /api/donations/:id/cancel
// @access  Admin
exports.cancelDonation = async (req, res) => {
    try {
        const { id } = req.params;
        const reason = req.body.reason?.trim();

        // Validate donation ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid donation ID'
            });
        }

        // Cancellation reason is required
        if (!reason) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a cancellation reason'
            });
        }

        // Find donation
        const donation = await Donation.findById(id);

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: 'Donation not found'
            });
        }

        // Prevent cancelling an already cancelled donation
        if (donation.status === 'Cancelled') {
            return res.status(409).json({
                success: false,
                message: 'This donation is already cancelled'
            });
        }

        // Update cancellation details
        donation.status = 'Cancelled';
        donation.cancellationReason = reason;
        donation.cancelledAt = new Date();
        donation.cancelledBy = req.admin.id;

        await donation.save();

        // Return populated donation
        const cancelledDonation = await Donation.findById(id)
            .populate('devotee', 'fullName mobile')
            .populate('donationType', 'name description')
            .populate('cancelledBy', 'name');

        return res.status(200).json({
            success: true,
            message: 'Donation cancelled successfully',
            donation: cancelledDonation
        });

    } catch (error) {
        console.error('Cancel Donation Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to cancel donation',
            error: error.message
        });
    }
};
