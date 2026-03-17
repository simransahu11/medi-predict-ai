const UserProfile = require('../models/UserProfile');

exports.getProfile = async (req, res) => {
  try {
    let profile = await UserProfile.findOne({ userId: req.user._id }).populate('userId', 'name email');
    
    if (!profile) {
      profile = await UserProfile.create({ userId: req.user._id });
      profile = await UserProfile.findOne({ userId: req.user._id }).populate('userId', 'name email');
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const profile = await UserProfile.findOneAndUpdate(
      { userId: req.user._id },
      req.body,
      { new: true, upsert: true }
    );
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.uploadDocument = async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.user._id });
    
    profile.documents.push({
      name: req.body.name,
      type: req.file.mimetype,
      url: `/uploads/${req.file.filename}`
    });
    
    await profile.save();
    res.json({ message: 'Document uploaded', profile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.user._id });
    profile.documents = profile.documents.filter(doc => doc._id.toString() !== req.params.docId);
    await profile.save();
    res.json({ message: 'Document deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
