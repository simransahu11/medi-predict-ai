const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Prediction = require('../models/Prediction');
const Appointment = require('../models/Appointment');
const Order = require('../models/Order');
const LabBooking = require('../models/LabBooking');
const Reminder = require('../models/Reminder');

router.get('/', protect, async (req, res) => {
  try {
    const uid = req.user._id;
    const [predictions, appointments, orders, labBookings, reminders] = await Promise.all([
      Prediction.find({ userId: uid }).sort({ createdAt: -1 }).limit(20),
      Appointment.find({ userId: uid }).sort({ createdAt: -1 }).limit(20),
      Order.find({ userId: uid }).sort({ createdAt: -1 }).limit(20),
      LabBooking.find({ userId: uid }).sort({ createdAt: -1 }).limit(20),
      Reminder.find({ userId: uid }).sort({ createdAt: -1 }).limit(10)
    ]);

    const events = [
      ...predictions.map(p => ({
        id: p._id, type: 'prediction', icon: '🔍',
        title: `Disease Prediction: ${p.predictedDisease}`,
        description: `Symptoms: ${(p.symptoms || []).slice(0, 3).join(', ')}`,
        date: p.createdAt, color: 'blue',
        confidence: p.confidence
      })),
      ...appointments.map(a => ({
        id: a._id, type: 'appointment', icon: '👨‍⚕️',
        title: `Appointment with ${a.doctorName || 'Doctor'}`,
        description: `${a.specialty || ''} • ${a.status}`,
        date: a.createdAt, color: 'green',
        status: a.status
      })),
      ...orders.map(o => ({
        id: o._id, type: 'order', icon: '💊',
        title: `Medicine Order`,
        description: `${o.items?.length || 0} items • ₹${o.totalAmount} • ${o.status}`,
        date: o.createdAt, color: 'purple',
        status: o.status
      })),
      ...labBookings.map(l => ({
        id: l._id, type: 'lab', icon: '🧪',
        title: `Lab Test: ${l.testName}`,
        description: `${l.collectionType || 'Lab Visit'} • ${l.status}`,
        date: l.createdAt, color: 'orange',
        status: l.status
      })),
      ...reminders.map(r => ({
        id: r._id, type: 'reminder', icon: '⏰',
        title: `Reminder Set: ${r.medicineName || r.type}`,
        description: `${r.type} reminder • ${r.frequency || 'daily'}`,
        date: r.createdAt, color: 'cyan'
      }))
    ];

    events.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(events);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
