
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
    createDonation,
    getAllDonations,
    getDonationById,
    updateDonation,
    cancelDonation,
    clearCheque,
    bounceCheque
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

// Cheque payment management
router.patch('/:id/clear-cheque', clearCheque);
router.patch('/:id/bounce-cheque', bounceCheque);

// Get single donation
router.get('/:id', getDonationById);

module.exports = router;
