
const mongoose = require('mongoose');

const paymentOrderSchema = new mongoose.Schema(
    {
        razorpayOrderId: {
            type: String,
            required: true,
            unique: true
        },

        razorpayPaymentId: {
            type: String,
            default: undefined
        },

        devotee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Devotee',
            required: true
        },

        donationType: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'DonationType',
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        currency: {
            type: String,
            default: 'INR'
        },

        donationDate: {
            type: Date,
            required: true
        },

        note: {
            type: String,
            default: ''
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Admin',
            required: true
        },

        status: {
            type: String,
            enum: ['Pending', 'Paid', 'Failed'],
            default: 'Pending'
        },

        donation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Donation',
            default: null
        }
    },
    {
        timestamps: true
    }
);

paymentOrderSchema.index(
    { razorpayPaymentId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            razorpayPaymentId: { $type: 'string' }
        }
    }
);

const PaymentOrder = mongoose.model('PaymentOrder', paymentOrderSchema);

module.exports = PaymentOrder;
