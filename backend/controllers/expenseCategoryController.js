
const mongoose = require('mongoose');
const ExpenseCategory = require('../models/ExpenseCategory');
const Expense = require('../models/Expense');

// @desc    Create expense category
// @route   POST /api/expense-categories
exports.createExpenseCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Expense category name must contain at least 2 characters'
      });
    }

    const existingCategory = await ExpenseCategory.findOne({
      name: name.trim()
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: 'This expense category already exists'
      });
    }

    const expenseCategory = await ExpenseCategory.create({
      name: name.trim(),
      description: description || '',
      active: true
    });

    return res.status(201).json({
      success: true,
      message: 'Expense category created successfully',
      expenseCategory
    });

  } catch (error) {
    console.error('Create Expense Category Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create expense category'
    });
  }
};


// @desc    Get all expense categories
// @route   GET /api/expense-categories
exports.getAllExpenseCategories = async (req, res) => {
  try {
    const expenseCategories = await ExpenseCategory.find()
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: expenseCategories.length,
      expenseCategories
    });

  } catch (error) {
    console.error('Get Expense Categories Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch expense categories'
    });
  }
};


// @desc    Update expense category
// @route   PUT /api/expense-categories/:id
exports.updateExpenseCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, active } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense category ID'
      });
    }

    if (
      name !== undefined &&
      (typeof name !== 'string' || name.trim().length < 2)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Expense category name must contain at least 2 characters'
      });
    }

    const expenseCategory = await ExpenseCategory.findById(id);

    if (!expenseCategory) {
      return res.status(404).json({
        success: false,
        message: 'Expense category not found'
      });
    }

    if (name !== undefined) {
      const duplicate = await ExpenseCategory.findOne({
        name: name.trim(),
        _id: { $ne: id }
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: 'This expense category name already exists'
        });
      }

      expenseCategory.name = name.trim();
    }

    if (description !== undefined) {
      expenseCategory.description = description;
    }

    if (active !== undefined) {
      expenseCategory.active = active;
    }

    await expenseCategory.save();

    return res.status(200).json({
      success: true,
      message: 'Expense category updated successfully',
      expenseCategory
    });

  } catch (error) {
    console.error('Update Expense Category Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update expense category'
    });
  }
};


// @desc    Delete expense category
// @route   DELETE /api/expense-categories/:id
exports.deleteExpenseCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense category ID'
      });
    }

    const expenseCategory = await ExpenseCategory.findById(id);

    if (!expenseCategory) {
      return res.status(404).json({
        success: false,
        message: 'Expense category not found'
      });
    }

    // Prevent deletion if this category has expense history
    const isUsed = await Expense.exists({
      expenseCategory: id
    });

    if (isUsed) {
      return res.status(400).json({
        success: false,
        message: 'This expense category is already used. Deactivate it instead.'
      });
    }

    await ExpenseCategory.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Expense category deleted successfully'
    });

  } catch (error) {
    console.error('Delete Expense Category Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete expense category'
    });
  }
};
