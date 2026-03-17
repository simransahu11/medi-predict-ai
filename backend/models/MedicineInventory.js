const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  pharmacyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  medicineName: { type: String, required: true },
  genericName: String,
  category: String,
  quantity: { type: Number, default: 0 },
  unit: { type: String, default: 'strips' },
  price: Number,
  mrp: Number,
  expiryDate: Date,
  manufacturer: String,
  lowStockThreshold: { type: Number, default: 10 },
  reorderLevel: { type: Number, default: 20 }
}, { timestamps: true });

module.exports = mongoose.model('MedicineInventory', inventorySchema);
