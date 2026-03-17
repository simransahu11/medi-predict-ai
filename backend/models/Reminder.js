const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:         { type: String, enum: ['medicine', 'checkup', 'emergency'], default: 'medicine' },
  medicineName: { type: String },
  dosage:       { type: String },
  time:         { type: String, enum: ['morning', 'afternoon', 'evening', 'custom'], default: 'morning' },
  customTime:   { type: String },          // HH:MM for custom time
  frequency:    { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' },
  startDate:    { type: Date, default: Date.now },
  notes:        { type: String },
  active:       { type: Boolean, default: true },
  lastTriggered:{ type: Date },
  takenLog:     [{ takenAt: Date, status: { type: String, enum: ['taken', 'skipped'], default: 'taken' } }]
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);
