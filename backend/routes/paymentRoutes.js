
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
    createPaymentOrder,
    verifyPayment
} = require('../controllers/paymentController');

router.use(protectAdmin);

router.post('/create-order', createPaymentOrder);

router.post('/verify', verifyPayment);

module.exports = router;
