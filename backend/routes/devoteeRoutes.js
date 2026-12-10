
const express = require('express');
const router = express.Router();

const {
  createDevotee,
  getAllDevotees,
  getDevoteeById,
  updateDevotee,
  deleteDevotee
} = require('../controllers/devoteeController');

const protectAdmin = require('../middleware/authMiddleware');

// Protect all devotee routes
router.use(protectAdmin);

// Add new devotee
router.post('/', createDevotee);

// Get all devotees
router.get('/', getAllDevotees);

// Get single devotee
router.get('/:id', getDevoteeById);

// Update devotee
router.put('/:id', updateDevotee);

// Delete devotee
router.delete('/:id', deleteDevotee);

module.exports = router;
