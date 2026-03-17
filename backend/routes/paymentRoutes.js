const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');

router.post('/initiate', protect, async (req, res) => {
  try {
    const { type, amount, method, referenceId, details } = req.body;
    const payment = await Payment.create({
      userId: req.user._id, type, amount, method, referenceId, details,
      status: method === 'cod' ? 'success' : 'pending'
    });

    // Simulate payment success for UPI/card
    if (method !== 'cod') {
      await Payment.findByIdAndUpdate(payment._id, { status: 'success' });
    }

    await Notification.create({
      userId: req.user._id,
      title: '💳 Payment Successful',
      message: `₹${amount} paid via ${method.toUpperCase()} for ${type}`,
      type: 'payment'
    });

    res.json({ ...payment.toObject(), status: 'success', transactionId: `TXN${Date.now()}` });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/history', protect, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
