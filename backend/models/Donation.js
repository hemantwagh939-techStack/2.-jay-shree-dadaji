
const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    receiptNo: {
      type: String,
      required: true,
      unique: true
    },

    devotee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Devotee',
      required: [true, 'Please select a devotee']
    },

    donationType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DonationType',
      required: [true, 'Please select a donation type']
    },

    amount: {
      type: Number,
      required: [true, 'Donation amount is required'],
      min: [1, 'Donation amount must be greater than zero']
    },

    paymentMode: {
      type: String,
      required: [true, 'Payment mode is required'],
      enum: ['रोख', 'UPI', 'चेक', 'बँक हस्तांतरण']
    },

    transactionId: {
      type: String,
      trim: true,
      default: ''
    },

    donationDate: {
      type: Date,
      required: [true, 'Donation date is required']
    },

    note: {
      type: String,
      trim: true,
      default: ''
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin'
    },

    // Donation cancellation details
    status: {
      type: String,
      enum: ['Active', 'Cancelled'],
      default: 'Active'
    },

    cancellationReason: {
      type: String,
      trim: true,
      default: ''
    },

    cancelledAt: {
      type: Date,
      default: null
    },

    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Donation = mongoose.model('Donation', donationSchema);

module.exports = Donation;
