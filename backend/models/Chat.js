const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  roomId: { type: String, required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: String,
  senderRole: String,
  message: { type: String, required: true },
  read: { type: Boolean, default: false }
}, { timestamps: true });

const chatRoomSchema = new mongoose.Schema({
  roomId: { type: String, unique: true, required: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastMessage: String,
  lastMessageAt: Date
}, { timestamps: true });

exports.Message = mongoose.model('Message', messageSchema);
exports.ChatRoom = mongoose.model('ChatRoom', chatRoomSchema);
