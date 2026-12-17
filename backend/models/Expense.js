
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    expenseTitle: {
      type: String,
      required: [true, 'Expense title is required'],
      trim: true,
      minlength: [2, 'Expense title must contain at least 2 characters'],
      maxlength: [150, 'Expense title cannot exceed 150 characters']
    },

    expenseCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExpenseCategory',
      required: [true, 'Please select an expense category']
    },

    amount: {
      type: Number,
      required: [true, 'Expense amount is required'],
      min: [1, 'Expense amount must be greater than zero']
    },

    paymentMode: {
      type: String,
      required: [true, 'Please select a payment method'],
      enum: ['रोख', 'UPI', 'बँक हस्तांतरण', 'चेक']
    },

    expenseDate: {
      type: Date,
      required: [true, 'Expense date is required']
    },

    paidTo: {
      type: String,
      required: [true, 'Please enter the recipient name'],
      trim: true,
      maxlength: [150, 'Recipient name cannot exceed 150 characters']
    },

    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Description cannot exceed 500 characters']
    },

    receiptNumber: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Receipt number cannot exceed 100 characters']
    },

    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Note cannot exceed 500 characters']
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Indexes for common filters
expenseSchema.index({ expenseDate: -1 });
expenseSchema.index({ expenseCategory: 1 });
expenseSchema.index({ paymentMode: 1 });

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;
