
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

    // Accepted payment methods
    paymentMode: {
      type: String,
      required: [true, 'Payment mode is required'],
      enum: ['रोख', 'चेक', 'ऑनलाइन']
    },

    transactionId: {
      type: String,
      trim: true,
      default: ''
    },

    // Cheque information
    chequeDetails: {
      chequeNumber: {
        type: String,
        trim: true,
        default: ''
      },

      bankName: {
        type: String,
        trim: true,
        default: ''
      },

      branchName: {
        type: String,
        trim: true,
        default: ''
      },

      chequeDate: {
        type: Date,
        default: null
      },

      accountHolderName: {
        type: String,
        trim: true,
        default: ''
      }
    },

    // Payment tracking
    paymentStatus: {
      type: String,
      enum: ['Received', 'Pending', 'Cleared', 'Bounced', 'Failed'],
      default: 'Received'
    },

    clearedAt: {
      type: Date,
      default: null
    },

    bouncedAt: {
      type: Date,
      default: null
    },

    bounceReason: {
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
