const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/auth');
const HealthRecord = require('../models/HealthRecord');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Get or create health record
router.get('/', protect, async (req, res) => {
  try {
    let record = await HealthRecord.findOne({ userId: req.user._id });
    if (!record) record = await HealthRecord.create({ userId: req.user._id });
    res.json(record);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update basic info
router.put('/', protect, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
      { userId: req.user._id },
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.json(record);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Add medical history entry
router.post('/history', protect, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
      { userId: req.user._id },
      { $push: { medicalHistory: req.body } },
      { new: true, upsert: true }
    );
    res.json(record);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Add allergy
router.post('/allergy', protect, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
      { userId: req.user._id },
      { $push: { allergies: req.body } },
      { new: true, upsert: true }
    );
    res.json(record);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Add diagnosis
router.post('/diagnosis', protect, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
      { userId: req.user._id },
      { $push: { diagnoses: req.body } },
      { new: true, upsert: true }
    );
    res.json(record);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Upload lab report
router.post('/upload-report', protect, upload.single('report'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const fileUrl = `/uploads/${req.file.filename}`;
    const record = await HealthRecord.findOneAndUpdate(
      { userId: req.user._id },
      { $push: { reports: { name: req.body.name || req.file.originalname, fileUrl, fileType: req.file.mimetype, notes: req.body.notes } } },
      { new: true, upsert: true }
    );
    res.json({ message: 'Report uploaded', fileUrl, record });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete a report
router.delete('/report/:reportId', protect, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
      { userId: req.user._id },
      { $pull: { reports: { _id: req.params.reportId } } },
      { new: true }
    );
    res.json(record);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete medical history entry
router.delete('/history/:id', protect, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
      { userId: req.user._id },
      { $pull: { medicalHistory: { _id: req.params.id } } },
      { new: true }
    );
    res.json(record);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete allergy
router.delete('/allergy/:id', protect, async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndUpdate(
      { userId: req.user._id },
      { $pull: { allergies: { _id: req.params.id } } },
      { new: true }
    );
    res.json(record);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
