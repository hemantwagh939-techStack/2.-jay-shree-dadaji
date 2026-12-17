
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
    getReportSummary,
    getDailyReport,
    getMonthlyReport,
     getYearlyReport,
     getDonationTypeReport
} = require('../controllers/reportController');

// Protect all report routes
router.use(protectAdmin);

// Get report summary
router.get('/summary', getReportSummary);
// Get daily report
router.get('/daily', getDailyReport);
// Get monthly report
router.get('/monthly', getMonthlyReport);
// Get yearly report
router.get('/yearly', getYearlyReport);
//Get Donationtype Report
router.get('/donation-types', getDonationTypeReport);

module.exports = router;
