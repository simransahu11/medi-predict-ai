const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Reminder = require('../models/Reminder');

// GET all active reminders
router.get('/', protect, async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user.id, active: true }).sort({ createdAt: -1 });
    res.json(reminders);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET reminder history (taken/skipped logs)
router.get('/history', protect, async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user.id })
      .select('medicineName dosage type takenLog createdAt')
      .sort({ createdAt: -1 });
    res.json(reminders);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST create reminder
router.post('/', protect, async (req, res) => {
  try {
    const reminder = await Reminder.create({ userId: req.user.id, ...req.body });
    res.status(201).json(reminder);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT edit reminder
router.put('/:id', protect, async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );
    if (!reminder) return res.status(404).json({ message: 'Not found' });
    res.json(reminder);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST log taken/skipped
router.post('/:id/log', protect, async (req, res) => {
  try {
    const { status } = req.body; // 'taken' | 'skipped'
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      {
        $push: { takenLog: { takenAt: new Date(), status } },
        lastTriggered: new Date()
      },
      { new: true }
    );
    res.json(reminder);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE (soft delete)
router.delete('/:id', protect, async (req, res) => {
  try {
    await Reminder.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { active: false });
    res.json({ message: 'Reminder deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
