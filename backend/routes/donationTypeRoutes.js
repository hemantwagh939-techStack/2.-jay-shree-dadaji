
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
  createDonationType,
  getAllDonationTypes,
  updateDonationType,
  deleteDonationType
} = require('../controllers/donationTypeController');

// Protect all donation type routes
router.use(protectAdmin);

// Create donation type
router.post('/', createDonationType);

// Get all donation types
router.get('/', getAllDonationTypes);

// Update donation type
router.put('/:id', updateDonationType);

// Delete donation type
router.delete('/:id', deleteDonationType);

module.exports = router;
