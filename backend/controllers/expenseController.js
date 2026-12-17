
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const ExpenseCategory = require('../models/ExpenseCategory');

// @desc    Create expense
// @route   POST /api/expenses
exports.createExpense = async (req, res) => {
  try {
    const {
      expenseTitle,
      expenseCategory,
      amount,
      paymentMode,
      expenseDate,
      paidTo,
      description,
      receiptNumber,
      note
    } = req.body;

    // Validate required fields
    if (
      !expenseTitle ||
      !expenseCategory ||
      amount === undefined ||
      !paymentMode ||
      !expenseDate ||
      !paidTo
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required expense fields'
      });
    }

    // Validate amount
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Expense amount must be greater than zero'
      });
    }

    // Validate category ID
    if (!mongoose.isValidObjectId(expenseCategory)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense category ID'
      });
    }

    // Check category exists and is active
    const category = await ExpenseCategory.findOne({
      _id: expenseCategory,
      active: true
    });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Expense category not found or inactive'
      });
    }

    // Validate date
    const parsedDate = new Date(expenseDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense date'
      });
    }

    const expense = await Expense.create({
      expenseTitle,
      expenseCategory,
      amount: Number(amount),
      paymentMode,
      expenseDate: parsedDate,
      paidTo,
      description: description || '',
      receiptNumber: receiptNumber || '',
      note: note || '',
      createdBy: req.admin.id
    });

    const populatedExpense = await Expense.findById(expense._id)
      .populate('expenseCategory', 'name');

    return res.status(201).json({
      success: true,
      message: 'Expense created successfully',
      expense: populatedExpense
    });

  } catch (error) {
    console.error('Create Expense Error:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create expense'
    });
  }
};


// @desc    Get all expenses
// @route   GET /api/expenses
exports.getAllExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate('expenseCategory', 'name')
      .populate('createdBy', 'name')
      .sort({ expenseDate: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: expenses.length,
      expenses
    });

  } catch (error) {
    console.error('Get Expenses Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch expenses'
    });
  }
};


// @desc    Get expense by ID
// @route   GET /api/expenses/:id
exports.getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID'
      });
    }

    const expense = await Expense.findById(id)
      .populate('expenseCategory', 'name');

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    return res.status(200).json({
      success: true,
      expense
    });

  } catch (error) {
    console.error('Get Expense Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch expense'
    });
  }
};


// @desc    Update expense
// @route   PUT /api/expenses/:id
exports.updateExpense = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID'
      });
    }

    const expense = await Expense.findById(id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    const {
      expenseTitle,
      expenseCategory,
      amount,
      paymentMode,
      expenseDate,
      paidTo,
      description,
      receiptNumber,
      note
    } = req.body;

    // Validate category if provided
    if (expenseCategory !== undefined) {
      if (!mongoose.isValidObjectId(expenseCategory)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid expense category ID'
        });
      }

      const category = await ExpenseCategory.findOne({
        _id: expenseCategory,
        active: true
      });

      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Expense category not found or inactive'
        });
      }

      expense.expenseCategory = expenseCategory;
    }

    // Validate amount if provided
    if (amount !== undefined) {
      if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Expense amount must be greater than zero'
        });
      }

      expense.amount = Number(amount);
    }

    // Validate date if provided
    if (expenseDate !== undefined) {
      const parsedDate = new Date(expenseDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid expense date'
        });
      }

      expense.expenseDate = parsedDate;
    }

    if (expenseTitle !== undefined) expense.expenseTitle = expenseTitle;
    if (paymentMode !== undefined) expense.paymentMode = paymentMode;
    if (paidTo !== undefined) expense.paidTo = paidTo;
    if (description !== undefined) expense.description = description;
    if (receiptNumber !== undefined) expense.receiptNumber = receiptNumber;
    if (note !== undefined) expense.note = note;

    await expense.save();

    const updatedExpense = await Expense.findById(id)
      .populate('expenseCategory', 'name');

    return res.status(200).json({
      success: true,
      message: 'Expense updated successfully',
      expense: updatedExpense
    });

  } catch (error) {
    console.error('Update Expense Error:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update expense'
    });
  }
};


// @desc    Delete expense
// @route   DELETE /api/expenses/:id
exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID'
      });
    }

    const expense = await Expense.findById(id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    await Expense.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Expense deleted successfully'
    });

  } catch (error) {
    console.error('Delete Expense Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete expense'
    });
  }
};
