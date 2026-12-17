
const crypto = require('crypto');
const mongoose = require('mongoose');
const Razorpay = require('razorpay');

const Devotee = require('../models/Devotee');
const DonationType = require('../models/DonationType');
const PaymentOrder = require('../models/PaymentOrder');
const Donation = require('../models/Donation');
const Counter = require('../models/Counter');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// --------------------------------------------------
// 1. Create Razorpay Order
// --------------------------------------------------

const createPaymentOrder = async (req, res) => {
    try {
        const {
            devotee,
            donationType,
            amount,
            donationDate,
            note
        } = req.body;

        if (!devotee || !donationType || !amount || !donationDate) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        if (
            !mongoose.isValidObjectId(devotee) ||
            !mongoose.isValidObjectId(donationType)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid devotee or donation type ID'
            });
        }

        const donationAmount = Number(amount);

        if (
            !Number.isSafeInteger(donationAmount) ||
            donationAmount < 1 ||
            !Number.isSafeInteger(donationAmount * 100)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid donation amount in rupees'
            });
        }

        const parsedDate = new Date(donationDate);

        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid donation date'
            });
        }

        const existingDevotee = await Devotee.findById(devotee);

        if (!existingDevotee) {
            return res.status(404).json({
                success: false,
                message: 'Devotee not found'
            });
        }

        const existingDonationType = await DonationType.findOne({
            _id: donationType,
            active: true
        });

        if (!existingDonationType) {
            return res.status(404).json({
                success: false,
                message: 'Active donation type not found'
            });
        }

        const razorpayOrder = await razorpay.orders.create({
            amount: donationAmount * 100,
            currency: 'INR',
            receipt: `don_${Date.now()}`,
            notes: {
                devoteeId: String(devotee),
                donationTypeId: String(donationType)
            }
        });

        const paymentOrder = await PaymentOrder.create({
            razorpayOrderId: razorpayOrder.id,
            devotee,
            donationType,
            amount: donationAmount,
            currency: 'INR',
            donationDate: parsedDate,
            note: typeof note === 'string' ? note.trim() : '',
            createdBy: req.admin.id
        });

        return res.status(201).json({
            success: true,
            message: 'Payment order created successfully',
            key: process.env.RAZORPAY_KEY_ID,
            order: {
                id: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency
            },
            paymentOrderId: paymentOrder._id
        });

    } catch (error) {
        console.error('Create payment order error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to create payment order'
        });
    }
};


// --------------------------------------------------
// 2. Verify Razorpay Payment and Create Donation
// --------------------------------------------------

const verifyPayment = async (req, res) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    } = req.body;

    try {
        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: 'Payment verification details are missing'
            });
        }

        // Verify signature format
        if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature'
            });
        }

        // Generate expected signature on the backend
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        const receivedBuffer = Buffer.from(razorpay_signature, 'hex');
        const expectedBuffer = Buffer.from(expectedSignature, 'hex');

        if (
            receivedBuffer.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Payment signature verification failed'
            });
        }

        // Fetch payment directly from Razorpay
        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        // Confirm the payment belongs to this order
        if (razorpayPayment.order_id !== razorpay_order_id) {
            return res.status(400).json({
                success: false,
                message: 'Payment does not belong to this order'
            });
        }

        // Confirm payment is captured
        if (razorpayPayment.status !== 'captured') {
            return res.status(409).json({
                success: false,
                message: 'Payment is not captured yet. Please try again later.',
                paymentStatus: razorpayPayment.status
            });
        }

        // Start database transaction
        const session = await mongoose.startSession();

        let donationId = null;
        let alreadyProcessed = false;

        try {
            await session.withTransaction(async () => {
                donationId = null;
                alreadyProcessed = false;

                const paymentOrder = await PaymentOrder.findOne({
                    razorpayOrderId: razorpay_order_id
                }).session(session);

                if (!paymentOrder) {
                    throw new Error('PAYMENT_ORDER_NOT_FOUND');
                }

                // Confirm payment amount and currency
                if (
                    razorpayPayment.amount !== paymentOrder.amount * 100 ||
                    razorpayPayment.currency !== paymentOrder.currency
                ) {
                    throw new Error('PAYMENT_AMOUNT_MISMATCH');
                }

                // Prevent duplicate donation creation
                if (paymentOrder.status === 'Paid') {
                    if (
                        String(paymentOrder.razorpayPaymentId) ===
                        String(razorpay_payment_id) &&
                        paymentOrder.donation
                    ) {
                        donationId = paymentOrder.donation;
                        alreadyProcessed = true;
                        return;
                    }

                    throw new Error('PAYMENT_ALREADY_PROCESSED');
                }

                if (paymentOrder.status !== 'Pending') {
                    throw new Error('PAYMENT_ORDER_NOT_PENDING');
                }

                // Prevent reusing the same payment for another order
                const duplicatePayment = await PaymentOrder.findOne({
                    razorpayPaymentId: razorpay_payment_id
                }).session(session);

                if (duplicatePayment) {
                    throw new Error('PAYMENT_ID_ALREADY_USED');
                }

                // Generate receipt number using existing Counter
                const year = paymentOrder.donationDate.getFullYear();

                const counter = await Counter.findOneAndUpdate(
                    { year },
                    {
                        $inc: { sequence: 1 }
                    },
                    {
                        returnDocument: 'after',
                        upsert: true,
                        setDefaultsOnInsert: true,
                        session
                    }
                );

                const receiptNo = `DDJ/${year}/${String(
                    counter.sequence
                ).padStart(4, '0')}`;

                // Create donation
                const [donation] = await Donation.create(
                    [{
                        receiptNo,
                        devotee: paymentOrder.devotee,
                        donationType: paymentOrder.donationType,
                        amount: paymentOrder.amount,
                        paymentMode: 'ऑनलाइन',
                        transactionId: razorpay_payment_id,
                        donationDate: paymentOrder.donationDate,
                        note: paymentOrder.note,
                        createdBy: paymentOrder.createdBy
                    }],
                    { session }
                );

                // Mark payment order as Paid
                const updatedOrder = await PaymentOrder.findOneAndUpdate(
                    {
                        _id: paymentOrder._id,
                        status: 'Pending'
                    },
                    {
                        $set: {
                            status: 'Paid',
                            razorpayPaymentId: razorpay_payment_id,
                            donation: donation._id
                        }
                    },
                    {
                        returnDocument: 'after',
                        session
                    }
                );

                if (!updatedOrder) {
                    throw new Error('PAYMENT_ORDER_UPDATE_FAILED');
                }

                donationId = donation._id;
            });

        } finally {
            await session.endSession();
        }

        // Return saved donation
        const savedDonation = await Donation.findById(donationId)
            .populate('devotee')
            .populate('donationType');

        return res.status(200).json({
            success: true,
            message: alreadyProcessed
                ? 'Payment was already verified successfully'
                : 'Payment verified and donation created successfully',
            donation: savedDonation
        });

    } catch (error) {
        console.error('Payment verification error:', error);

        const errorResponses = {
            PAYMENT_ORDER_NOT_FOUND: [404, 'Payment order not found'],
            PAYMENT_AMOUNT_MISMATCH: [400, 'Payment amount or currency mismatch'],
            PAYMENT_ALREADY_PROCESSED: [409, 'Payment order has already been processed'],
            PAYMENT_ORDER_NOT_PENDING: [409, 'Payment order is not pending'],
            PAYMENT_ID_ALREADY_USED: [409, 'This payment has already been used'],
            PAYMENT_ORDER_UPDATE_FAILED: [409, 'Unable to update payment order']
        };

        if (errorResponses[error.message]) {
            const [status, message] = errorResponses[error.message];

            return res.status(status).json({
                success: false,
                message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to verify payment'
        });
    }
};


module.exports = {
    createPaymentOrder,
    verifyPayment
};
