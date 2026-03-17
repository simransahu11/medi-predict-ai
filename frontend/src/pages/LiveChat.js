import React, { useState, useEffect, useContext, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const SOCKET_URL = 'http://localhost:5000';
const API = 'http://localhost:5000/api';

const LiveChat = () => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typing, setTyping] = useState('');
  const [connected, setConnected] = useState(false);
  const messagesEndRef = useRef();
  const typingTimer = useRef();
  const token = localStorage.getItem('token');

  const roomId = selectedDoctor
    ? [user._id, selectedDoctor._id].sort().join('_')
    : null;

  useEffect(() => {
    const s = io(SOCKET_URL, { transports: ['websocket'] });
    setSocket(s);
    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));
    s.on('online_users', (users) => setOnlineUsers(users));
    s.on('receive_message', (msg) => setMessages(prev => [...prev, msg]));
    s.on('chat_history', (history) => setMessages(history));
    s.on('user_typing', (name) => { setTyping(`${name} is typing...`); });
    s.on('user_stop_typing', () => setTyping(''));
    s.emit('user_online', user._id);
    return () => s.disconnect();
  }, [user._id]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (user?.role === 'user') fetchDoctors();
    else if (user?.role === 'doctor') fetchPatients();
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (socket && roomId && selectedDoctor) {
      socket.emit('join_room', {
        roomId,
        userId: user._id,
        doctorId: user.role === 'doctor' ? user._id : selectedDoctor._id,
        patientId: user.role === 'user' ? user._id : selectedDoctor._id
      });
    }
  }, [roomId, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchDoctors = async () => {
    try {
      const res = await axios.get(`${API}/doctors/all`, { headers: { Authorization: `Bearer ${token}` } });
      setDoctors(res.data.filter(d => !d.isDemo));
    } catch {}
  };

  const fetchPatients = async () => {
    try {
      const res = await axios.get(`${API}/doctors/my-appointments`, { headers: { Authorization: `Bearer ${token}` } });
      const unique = [];
      const seen = new Set();
      res.data.forEach(apt => {
        if (!seen.has(apt.userId)) {
          seen.add(apt.userId);
          unique.push({ _id: apt.userId, name: apt.patientName || 'Patient', role: 'user' });
        }
      });
      setDoctors(unique);
    } catch {}
  };

  const sendMessage = () => {
    if (!input.trim() || !socket || !roomId) return;
    socket.emit('send_message', { roomId, senderId: user._id, senderName: user.name, senderRole: user.role, message: input.trim() });
    socket.emit('stop_typing', { roomId });
    setInput('');
  };

  const handleTyping = (val) => {
    setInput(val);
    if (!socket || !roomId) return;
    socket.emit('typing', { roomId, senderName: user.name });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit('stop_typing', { roomId }), 1500);
  };

  const isOnline = (id) => onlineUsers.includes(id?.toString());

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="modern-card p-4 mb-4 flex items-center gap-3 animate-fadeIn">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl shadow-xl">💬</div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Live Chat</h1>
            <p className="text-gray-500 text-sm flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
              {connected ? 'Connected' : 'Connecting...'}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 h-[600px]">
          {/* Contacts */}
          <div className="modern-card overflow-hidden flex flex-col">
            <div className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
              <p className="font-bold">{user?.role === 'doctor' ? '👤 My Patients' : '👨⚕️ Doctors'}</p>
              <p className="text-xs text-white/70">{doctors.length} contacts</p>
            </div>
            <div className="flex-1 overflow-y-auto">
              {doctors.length === 0 ? (
                <div className="p-6 text-center text-gray-400">
                  <div className="text-4xl mb-2">👥</div>
                  <p className="text-sm">{user?.role === 'doctor' ? 'No patients yet' : 'No doctors available for chat'}</p>
                  <p className="text-xs mt-1">Book an appointment first</p>
                </div>
              ) : (
                doctors.map(d => (
                  <button key={d._id} onClick={() => setSelectedDoctor(d)}
                    className={`w-full p-4 flex items-center gap-3 hover:bg-blue-50 transition-all border-b border-gray-50 text-left ${selectedDoctor?._id === d._id ? 'bg-blue-50' : ''}`}>
                    <div className="relative flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-white font-bold">
                        {d.name?.charAt(0).toUpperCase()}
                      </div>
                      <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${isOnline(d._id) ? 'bg-green-500' : 'bg-gray-300'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{d.name}</p>
                      <p className="text-xs text-gray-400">{isOnline(d._id) ? '🟢 Online' : '⚫ Offline'}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2 modern-card overflow-hidden flex flex-col">
            {!selectedDoctor ? (
              <div className="flex-1 flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <div className="text-6xl mb-4">💬</div>
                  <p className="text-xl font-semibold">Select a contact to start chatting</p>
                  <p className="text-sm mt-2">Real-time messaging with doctors and patients</p>
                </div>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold">
                      {selectedDoctor.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${isOnline(selectedDoctor._id) ? 'bg-green-400' : 'bg-gray-300'}`} />
                  </div>
                  <div>
                    <p className="font-bold">{selectedDoctor.name}</p>
                    <p className="text-xs text-white/70">{isOnline(selectedDoctor._id) ? '🟢 Online' : '⚫ Offline'}</p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-blue-50/30 to-white">
                  {messages.length === 0 && (
                    <div className="text-center text-gray-400 py-8">
                      <div className="text-4xl mb-2">👋</div>
                      <p className="text-sm">Start the conversation!</p>
                    </div>
                  )}
                  {messages.map((msg, i) => {
                    const isMine = msg.senderId?.toString() === user._id?.toString();
                    return (
                      <div key={msg._id || i} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow-sm ${isMine ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-br-sm' : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100'}`}>
                          {!isMine && <p className="text-xs font-bold text-blue-600 mb-1">{msg.senderName}</p>}
                          <p className="text-sm">{msg.message}</p>
                          <p className={`text-xs mt-1 ${isMine ? 'text-white/70' : 'text-gray-400'}`}>
                            {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  {typing && <p className="text-xs text-gray-400 italic px-2">{typing}</p>}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-100 flex gap-3">
                  <input
                    value={input}
                    onChange={e => handleTyping(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm"
                  />
                  <button onClick={sendMessage} disabled={!input.trim()}
                    className="px-5 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg disabled:opacity-50">
                    Send 📤
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveChat;
