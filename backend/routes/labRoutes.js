const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const LabBooking   = require('../models/LabBooking');
const Notification = require('../models/Notification');
const User         = require('../models/User');
const { sendLabBookingEmails } = require('../services/emailService');

// Book a lab test
router.post('/book', protect, async (req, res) => {
  try {
    const { testName, patientName, date, time, phone, address,
            sampleCollectionType, price } = req.body;

    const booking = await LabBooking.create({
      userId:         req.user._id,
      testName,
      patientName:    patientName || req.user.name,
      date,
      time:           time || '',
      phone,
      address,
      collectionType: sampleCollectionType === 'home' ? 'Home' : 'Lab Visit',
      status:         'booked'
    });

    // Notification
    await Notification.create({
      userId:  req.user._id,
      title:   '🔬 Lab Test Booked',
      message: `Your ${testName} has been booked for ${date}. We will contact you to confirm the time.`,
      type:    'lab'
    });

    // Emails — non-blocking
    try {
      await sendLabBookingEmails(req.user.email, null, {
        patientName: patientName || req.user.name,
        testName, date,
        time:           time || 'To be confirmed',
        collectionType: sampleCollectionType === 'home' ? 'Home Collection' : 'Lab Visit',
        address,
        phone
      });
    } catch (e) { console.warn('Lab booking email failed:', e.message); }

    res.status(201).json({ message: 'Lab test booked successfully!', booking });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get user's own bookings
router.get('/my-tests', protect, async (req, res) => {
  try {
    const bookings = await LabBooking.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Lab dashboard — bookings assigned to this lab
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const bookings = await LabBooking.find({ labId: req.user._id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update booking status (lab side) + notify + email patient
router.put('/bookings/:id', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await LabBooking.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const statusMessages = {
      sample_collected: 'Sample collected successfully. Results will be ready soon.',
      completed:        'Your lab test report is ready! Please check with the lab.',
      cancelled:        'Your lab test booking has been cancelled.'
    };

    const statusTitles = {
      sample_collected: '🧪 Sample Collected',
      completed:        '✅ Lab Report Ready',
      cancelled:        '❌ Lab Test Cancelled'
    };

    if (statusMessages[status]) {
      // Notify patient
      await Notification.create({
        userId:  booking.userId,
        title:   statusTitles[status],
        message: statusMessages[status],
        type:    'lab'
      });

      // Email patient
      try {
        const patient = await User.findById(booking.userId).select('email name');
        if (patient?.email) {
          const { sendLabBookingEmails } = require('../services/emailService');
          // Reuse patient email with updated status message
          const nodemailer = require('nodemailer');
          const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
          });
          await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: patient.email,
            subject: `${statusTitles[status]} - MediPredict AI`,
            html: `<div style="font-family:Arial,sans-serif;padding:20px;">
              <h2 style="color:#7c3aed;">${statusTitles[status]}</h2>
              <p>Dear <strong>${patient.name}</strong>,</p>
              <p>${statusMessages[status]}</p>
              <div style="background:#f5f3ff;padding:15px;border-radius:8px;margin:15px 0;">
                <p><strong>🧪 Test:</strong> ${booking.testName}</p>
                <p><strong>📅 Date:</strong> ${booking.date}</p>
              </div>
            </div>`
          });
        }
      } catch (e) { console.warn('Lab status email failed:', e.message); }
    }

    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get all lab tests (public list)
router.get('/labs', async (req, res) => {
  try {
    const { city } = req.query;
    const query = { role: 'lab' };
    if (city) query.labCity = new RegExp(city, 'i');
    const labs = await User.find(query, 'labName labAddress labCity phone rating');
    res.json(labs.map(l => ({
      _id: l._id, name: l.labName, address: l.labAddress,
      city: l.labCity, phone: l.phone, rating: l.rating || 4.5
    })));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
