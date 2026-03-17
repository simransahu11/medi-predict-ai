const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const Order        = require('../models/Order');
const Notification = require('../models/Notification');
const User         = require('../models/User');
const { sendOrderStatusEmail } = require('../services/emailService');

// Place order
router.post('/orders', protect, async (req, res) => {
  try {
    const { items, totalAmount, address, phone, customerName } = req.body;

    const order = await Order.create({
      userId:       req.user._id,
      customerName: customerName || req.user.name,
      items,
      totalAmount,
      address,
      phone,
      status: 'pending'
    });

    // Notification
    await Notification.create({
      userId:  req.user._id,
      title:   '📦 Order Placed',
      message: `Your order of ${items?.length || 0} item(s) worth ₹${totalAmount} has been placed successfully.`,
      type:    'order'
    });

    // Email — non-blocking
    try {
      await sendOrderStatusEmail(req.user.email, {
        customerName: customerName || req.user.name,
        orderId:      order._id.toString().slice(-8).toUpperCase(),
        items,
        totalAmount,
        status:       'pending'
      });
    } catch (e) { console.warn('Order placed email failed:', e.message); }

    res.status(201).json({ message: 'Order placed successfully!', order });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get user's own orders
router.get('/orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Pharmacy dashboard — orders assigned to this pharmacy
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ pharmacyId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update order status (pharmacy side) + notify + email patient
router.put('/orders/:id', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const statusTitles = {
      processing: '⚙️ Order Processing',
      shipped:    '🚚 Order Shipped',
      delivered:  '✅ Order Delivered',
      cancelled:  '❌ Order Cancelled'
    };
    const statusMessages = {
      processing: `Your order is being processed and will be shipped soon.`,
      shipped:    `Your order has been shipped! Expected delivery in 2-3 business days.`,
      delivered:  `Your order has been delivered successfully. Thank you!`,
      cancelled:  `Your order has been cancelled. Contact support for refund queries.`
    };

    if (statusTitles[status]) {
      // Notify patient
      await Notification.create({
        userId:  order.userId,
        title:   statusTitles[status],
        message: statusMessages[status],
        type:    'order'
      });

      // Email patient
      try {
        const patient = await User.findById(order.userId).select('email name');
        if (patient?.email) {
          await sendOrderStatusEmail(patient.email, {
            customerName: order.customerName || patient.name,
            orderId:      order._id.toString().slice(-8).toUpperCase(),
            items:        order.items,
            totalAmount:  order.totalAmount,
            status
          });
        }
      } catch (e) { console.warn('Order status email failed:', e.message); }
    }

    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get medicines list
router.get('/medicines', protect, async (req, res) => {
  try {
    res.json([]); // medicines come from frontend static list
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
