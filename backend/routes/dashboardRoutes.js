
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
    getDashboardStats,
    getMonthlyDonationStats,
    getDonationCategoryStats
} = require('../controllers/dashboardController');

// Protect all dashboard routes
router.use(protectAdmin);

// Get Dashboard Statistics
router.get('/stats', getDashboardStats);
// Get Monthly Donation Statistics
router.get('/monthly-stats', getMonthlyDonationStats);

router.get('/category-stats', getDonationCategoryStats);

module.exports = router;
