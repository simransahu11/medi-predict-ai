const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Prescription = require('../models/Prescription');
const Notification = require('../models/Notification');
const User = require('../models/User');

// Doctor creates prescription
router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'doctor') return res.status(403).json({ message: 'Only doctors can create prescriptions' });
    const { patientId, appointmentId, diagnosis, medicines, notes } = req.body;
    const rx = await Prescription.create({
      doctorId: req.user._id,
      patientId,
      appointmentId,
      diagnosis,
      medicines,
      notes
    });
    await Notification.create({
      userId: patientId,
      title: '📋 New Prescription',
      message: `Dr. ${req.user.name} has created a prescription for you. Diagnosis: ${diagnosis}`,
      type: 'appointment',
      link: '/health-records'
    });
    res.status(201).json(rx);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Patient views their prescriptions
router.get('/my', protect, async (req, res) => {
  try {
    const rxs = await Prescription.find({ patientId: req.user._id })
      .populate('doctorId', 'name specialty hospital')
      .sort({ createdAt: -1 });
    res.json(rxs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Doctor views prescriptions they wrote
router.get('/doctor', protect, async (req, res) => {
  try {
    if (req.user.role !== 'doctor') return res.status(403).json({ message: 'Forbidden' });
    const rxs = await Prescription.find({ doctorId: req.user._id })
      .populate('patientId', 'name email age')
      .sort({ createdAt: -1 });
    res.json(rxs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get single prescription
router.get('/:id', protect, async (req, res) => {
  try {
    const rx = await Prescription.findById(req.params.id)
      .populate('doctorId', 'name specialty hospital')
      .populate('patientId', 'name email age gender');
    if (!rx) return res.status(404).json({ message: 'Not found' });
    res.json(rx);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get prescriptions for a specific appointment
router.get('/appointment/:appointmentId', protect, async (req, res) => {
  try {
    const rxs = await Prescription.find({ appointmentId: req.params.appointmentId })
      .populate('doctorId', 'name specialty');
    res.json(rxs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
