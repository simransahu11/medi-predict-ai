const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => res.json({ message: 'MediPredict AI API is running' }));

// Existing routes
app.use('/api/auth',          require('./routes/authRoutes'));
app.use('/api/predictions',   require('./routes/predictionRoutes'));
app.use('/api/chatbot',       require('./routes/chatbotRoutes'));
app.use('/api/doctors',       require('./routes/doctorRoutes'));
app.use('/api/reminders',     require('./routes/reminderRoutes'));
app.use('/api/profile',       require('./routes/profileRoutes'));
app.use('/api/lab',           require('./routes/labRoutes'));
app.use('/api/pharmacy',      require('./routes/pharmacyRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/payments',      require('./routes/paymentRoutes'));
app.use('/api/ratings',       require('./routes/ratingRoutes'));

// New routes
app.use('/api/health-records',    require('./routes/healthRecordRoutes'));
app.use('/api/timeline',          require('./routes/timelineRoutes'));
app.use('/api/prescriptions',     require('./routes/prescriptionRoutes'));
app.use('/api/subscriptions',     require('./routes/subscriptionRoutes'));
app.use('/api/inventory',         require('./routes/inventoryRoutes'));
app.use('/api/search',            require('./routes/searchRoutes'));
app.use('/api/blog',              require('./routes/blogRoutes'));

// ── Socket.IO Live Chat ──────────────────────────────────────────────────────
const { Message, ChatRoom } = require('./models/Chat');
const onlineUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  // User comes online
  socket.on('user_online', (userId) => {
    onlineUsers.set(userId, socket.id);
    io.emit('online_users', Array.from(onlineUsers.keys()));
  });

  // Join a chat room
  socket.on('join_room', async ({ roomId, userId, doctorId, patientId }) => {
    socket.join(roomId);
    // Ensure room exists
    await ChatRoom.findOneAndUpdate(
      { roomId },
      { roomId, patientId, doctorId },
      { upsert: true, new: true }
    );
    // Send history
    const history = await Message.find({ roomId }).sort({ createdAt: 1 }).limit(50);
    socket.emit('chat_history', history);
  });

  // Send message
  socket.on('send_message', async ({ roomId, senderId, senderName, senderRole, message }) => {
    const msg = await Message.create({ roomId, senderId, senderName, senderRole, message });
    await ChatRoom.findOneAndUpdate({ roomId }, { lastMessage: message, lastMessageAt: new Date() });
    io.to(roomId).emit('receive_message', msg);
  });

  // Typing indicator
  socket.on('typing', ({ roomId, senderName }) => {
    socket.to(roomId).emit('user_typing', senderName);
  });

  socket.on('stop_typing', ({ roomId }) => {
    socket.to(roomId).emit('user_stop_typing');
  });

  socket.on('disconnect', () => {
    for (const [uid, sid] of onlineUsers.entries()) {
      if (sid === socket.id) { onlineUsers.delete(uid); break; }
    }
    io.emit('online_users', Array.from(onlineUsers.keys()));
  });
});

// Chat REST endpoints
app.get('/api/chat/rooms', async (req, res) => {
  try {
    const { userId } = req.query;
    const rooms = await ChatRoom.find({
      $or: [{ patientId: userId }, { doctorId: userId }]
    }).sort({ lastMessageAt: -1 });
    res.json(rooms);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/chat/messages/:roomId', async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId }).sort({ createdAt: 1 }).limit(100);
    res.json(messages);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
