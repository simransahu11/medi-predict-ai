const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const MedicineSubscription = require('../models/MedicineSubscription');

router.post('/', protect, async (req, res) => {
  try {
    const { medicineName, dosage, frequency, quantity, price, notes } = req.body;
    const nextDelivery = new Date();
    const days = { daily: 1, weekly: 7, every_15_days: 15, monthly: 30, every_30_days: 30 };
    nextDelivery.setDate(nextDelivery.getDate() + (days[frequency] || 30));
    const sub = await MedicineSubscription.create({
      userId: req.user._id, medicineName, dosage, frequency, quantity, price, notes, nextDelivery
    });
    res.status(201).json(sub);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/', protect, async (req, res) => {
  try {
    const subs = await MedicineSubscription.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(subs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const sub = await MedicineSubscription.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body, { new: true }
    );
    res.json(sub);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await MedicineSubscription.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Subscription cancelled' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
