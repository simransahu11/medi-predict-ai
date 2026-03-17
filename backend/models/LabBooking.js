const mongoose = require('mongoose');

const labBookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  labId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  testName: { type: String, required: true },
  patientName: String,
  date: String,
  time: String,
  phone: String,
  email: String,
  address: String,
  collectionType: { type: String, enum: ['Home', 'Lab Visit'], default: 'Lab Visit' },
  status: { type: String, enum: ['booked', 'sample_collected', 'completed', 'cancelled'], default: 'booked' }
}, { timestamps: true });

module.exports = mongoose.model('LabBooking', labBookingSchema);
