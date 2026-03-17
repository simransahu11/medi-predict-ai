const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['appointment', 'medicine', 'lab'], required: true },
  referenceId: { type: String },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['upi', 'card', 'cod'], required: true },
  status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  details: { type: Object }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
