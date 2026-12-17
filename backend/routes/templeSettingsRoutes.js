
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
    getTempleSettings,
    updateTempleSettings
} = require('../controllers/templeSettingsController');

// Protect all temple settings routes
router.use(protectAdmin);

// Get temple settings
router.get('/', getTempleSettings);

// Update temple settings
router.put('/', updateTempleSettings);

module.exports = router;
