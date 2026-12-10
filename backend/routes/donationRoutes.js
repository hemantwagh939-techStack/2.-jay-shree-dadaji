
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
    createDonation,
    getAllDonations,
    getDonationById,
    updateDonation,
    cancelDonation
} = require('../controllers/donationController');

// Protect all donation routes
router.use(protectAdmin);

// Create donation
router.post('/', createDonation);

// Get all donations
router.get('/', getAllDonations);

// Update donation
router.put('/:id', updateDonation);

// Cancel donation
router.patch('/:id/cancel', cancelDonation);

// Get single donation
router.get('/:id', getDonationById);

module.exports = router;
