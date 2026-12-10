
const express = require('express');
const router = express.Router();

const {
  loginAdmin,
  getCurrentAdmin,
  logoutAdmin
} = require('../controllers/authController');

const protectAdmin = require('../middleware/authMiddleware');

// Public login
router.post('/login', loginAdmin);

// Protected session verification
router.get('/me', protectAdmin, getCurrentAdmin);

// Logout
router.post('/logout', logoutAdmin);

module.exports = router;
