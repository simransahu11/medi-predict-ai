const express = require('express');
const {
  getDoctorRecommendations,
  getDemoAndRealDoctors,
  bookAppointment,
  getAppointments,
} = require('../controllers/doctorController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Merged demo + real doctors list (supports ?specialty=&maxFee=&search=)
router.get('/all', protect, getDemoAndRealDoctors);

router.get('/recommendations', protect, getDoctorRecommendations);
router.post('/appointments', protect, bookAppointment);
router.get('/appointments', protect, getAppointments);

// Doctor's own appointments
router.get('/my-appointments', protect, async (req, res) => {
  try {
    const Appointment = require('../models/Appointment');
    const User = require('../models/User');
    const appointments = await Appointment.find({ doctorId: req.user._id.toString() }).sort({ date: -1 });
    const enriched = await Promise.all(appointments.map(async (apt) => {
      const patient = await User.findById(apt.userId).select('name email');
      return { ...apt.toObject(), patientName: patient?.name, patientEmail: patient?.email };
    }));
    res.json(enriched);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/appointments/:id', protect, async (req, res) => {
  try {
    const Appointment = require('../models/Appointment');
    const apt = await Appointment.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(apt);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Doctor sends Google Meet / video link to patient
router.post('/appointments/:id/meet-link', protect, async (req, res) => {
  try {
    const Appointment = require('../models/Appointment');
    const User        = require('../models/User');
    const Notification = require('../models/Notification');

    const { meetLink } = req.body;
    const apt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { meetLink },
      { new: true }
    );
    if (!apt) return res.status(404).json({ message: 'Appointment not found' });

    // Notify patient
    await Notification.create({
      userId: apt.userId,
      title: '🎞️ Video Consultation Link',
      message: `Dr. ${req.user.name} has shared a video call link for your appointment on ${new Date(apt.date).toLocaleDateString('en-IN')} at ${apt.time}. Link: ${meetLink}`,
      type: 'appointment',
      link: meetLink
    });

    // Email patient
    try {
      const patient = await User.findById(apt.userId);
      const { sendMeetLink } = require('../services/emailService');
      await sendMeetLink(patient.email, {
        patientName: patient.name,
        doctorName:  req.user.name,
        date: new Date(apt.date).toLocaleDateString('en-IN'),
        time: apt.time,
        meetLink
      });
    } catch (e) { console.warn('Meet link email failed:', e.message); }

    res.json({ message: 'Meet link sent to patient!', apt });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/availability', protect, async (req, res) => {
  try {
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { available: req.body.available });
    res.json({ message: 'Availability updated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
