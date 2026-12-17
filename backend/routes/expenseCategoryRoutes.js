
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
  createExpenseCategory,
  getAllExpenseCategories,
  updateExpenseCategory,
  deleteExpenseCategory
} = require('../controllers/expenseCategoryController');

// Protect all expense category routes
router.use(protectAdmin);

// Create expense category
router.post('/', createExpenseCategory);

// Get all expense categories
router.get('/', getAllExpenseCategories);

// Update expense category
router.put('/:id', updateExpenseCategory);

// Delete expense category
router.delete('/:id', deleteExpenseCategory);

module.exports = router;
