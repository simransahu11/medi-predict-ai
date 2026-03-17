const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const MedicineInventory = require('../models/MedicineInventory');

// Add medicine to inventory
router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'pharmacy') return res.status(403).json({ message: 'Pharmacy only' });
    const item = await MedicineInventory.create({ ...req.body, pharmacyId: req.user._id });
    res.status(201).json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get pharmacy inventory
router.get('/', protect, async (req, res) => {
  try {
    const items = await MedicineInventory.find({ pharmacyId: req.user._id }).sort({ medicineName: 1 });
    const lowStock = items.filter(i => i.quantity <= i.lowStockThreshold);
    res.json({ items, lowStockCount: lowStock.length, lowStock });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update stock quantity
router.put('/:id', protect, async (req, res) => {
  try {
    const item = await MedicineInventory.findOneAndUpdate(
      { _id: req.params.id, pharmacyId: req.user._id },
      req.body, { new: true }
    );
    res.json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete medicine
router.delete('/:id', protect, async (req, res) => {
  try {
    await MedicineInventory.findOneAndDelete({ _id: req.params.id, pharmacyId: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
