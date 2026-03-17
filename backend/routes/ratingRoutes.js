const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Rating = require('../models/Rating');

router.post('/', protect, async (req, res) => {
  try {
    const { targetId, targetType, rating, review } = req.body;
    const existing = await Rating.findOne({ userId: req.user._id, targetId });
    if (existing) {
      const updated = await Rating.findByIdAndUpdate(existing._id, { rating, review }, { new: true });
      return res.json(updated);
    }
    const newRating = await Rating.create({ userId: req.user._id, targetId, targetType, rating, review });
    res.json(newRating);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:targetId', async (req, res) => {
  try {
    const ratings = await Rating.find({ targetId: req.params.targetId }).populate('userId', 'name');
    const avg = ratings.length ? (ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(1) : 0;
    res.json({ ratings, average: avg, count: ratings.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
