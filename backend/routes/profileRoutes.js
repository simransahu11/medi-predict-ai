const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const UserProfile = require('../models/UserProfile');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

router.get('/', protect, async (req, res) => {
  try {
    let profile = await UserProfile.findOne({ userId: req.user._id }).populate('userId', 'name email');
    if (!profile) {
      profile = await UserProfile.create({ userId: req.user._id });
      profile = await UserProfile.findOne({ userId: req.user._id }).populate('userId', 'name email');
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/', protect, async (req, res) => {
  try {
    let profile = await UserProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = await UserProfile.create({ userId: req.user._id, ...req.body });
    } else {
      profile = await UserProfile.findOneAndUpdate(
        { userId: req.user._id },
        req.body,
        { new: true }
      );
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/upload-document', protect, upload.single('document'), async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    profile.documents.push({
      name: req.body.name || req.file.originalname,
      type: req.file.mimetype,
      url: `/uploads/${req.file.filename}`
    });

    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/document/:docId', protect, async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.user._id });
    profile.documents = profile.documents.filter(doc => doc._id.toString() !== req.params.docId);
    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
