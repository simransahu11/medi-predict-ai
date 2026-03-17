const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  age: {
    type: Number,
    min: 0
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', ''],
    required: false
  },
  role: {
    type: String,
    enum: ['user', 'doctor', 'lab', 'pharmacy', 'admin'],
    default: 'user'
  },
  // Doctor specific
  specialty: String,
  experience: Number,
  fee: Number,
  hospital: String,
  available: { type: Boolean, default: true },
  // Lab specific
  labName: String,
  labAddress: String,
  labCity: String,
  // Pharmacy specific
  pharmacyName: String,
  pharmacyAddress: String,
  pharmacyCity: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
