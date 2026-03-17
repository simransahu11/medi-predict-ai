const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  medicalHistory: [{ condition: String, diagnosedDate: String, notes: String }],
  allergies: [{ allergen: String, reaction: String, severity: String }],
  diagnoses: [{ disease: String, doctor: String, date: String, notes: String }],
  reports: [{
    name: String,
    fileUrl: String,
    fileType: String,
    uploadedAt: { type: Date, default: Date.now },
    notes: String
  }],
  prescriptions: [{
    doctorName: String,
    date: String,
    medicines: [{ name: String, dosage: String, duration: String }],
    fileUrl: String
  }],
  bloodGroup: String,
  height: Number,
  weight: Number,
  emergencyContact: { name: String, phone: String, relation: String }
}, { timestamps: true });

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
