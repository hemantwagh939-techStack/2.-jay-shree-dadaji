
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
  createExpense,
  getAllExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense
} = require('../controllers/expenseController');

// Protect all expense routes
router.use(protectAdmin);

// Create expense
router.post('/', createExpense);

// Get all expenses
router.get('/', getAllExpenses);

// Get expense by ID
router.get('/:id', getExpenseById);

// Update expense
router.put('/:id', updateExpense);

// Delete expense
router.delete('/:id', deleteExpense);

module.exports = router;
