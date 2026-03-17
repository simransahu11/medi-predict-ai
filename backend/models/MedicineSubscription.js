const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  medicineName: { type: String, required: true },
  dosage: String,
  frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'every_15_days', 'every_30_days'], default: 'monthly' },
  quantity: { type: Number, default: 1 },
  price: Number,
  nextDelivery: Date,
  status: { type: String, enum: ['active', 'paused', 'cancelled'], default: 'active' },
  notes: String
}, { timestamps: true });

module.exports = mongoose.model('MedicineSubscription', subscriptionSchema);
