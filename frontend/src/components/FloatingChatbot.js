import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const FloatingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [messages, setMessages] = useState([
    { text: "Hi! I'm your health assistant. How can I help you?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [notifications] = useState([
    { id: 1, text: 'Your prediction result is ready', time: '2 min ago', unread: true },
    { id: 2, text: 'New health tip available', time: '1 hour ago', unread: true },
    { id: 3, text: 'Appointment reminder for tomorrow', time: '3 hours ago', unread: false }
  ]);
  const [tasks] = useState([
    { id: 1, text: 'Complete your profile', completed: false },
    { id: 2, text: 'Add emergency contact', completed: false },
    { id: 3, text: 'Update health information', completed: false },
    { id: 4, text: 'Book your first appointment', completed: false }
  ]);
  const messagesEndRef = useRef(null);

  const helpQuestions = [
    'What are common symptoms of flu?',
    'How to use voice symptom checker?',
    'How to book an appointment?',
    'What is risk score?',
    'How accurate is the prediction?',
    'Can I see my prediction history?',
    'How to find nearby doctors?',
    'What precautions for fever?',
    'How to update my profile?',
    'Is my data secure?'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async (text) => {
    const userMessage = { text, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/chatbot/chat', 
        { message: text },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      
      setTimeout(() => {
        setMessages(prev => [...prev, { text: response.data.message, sender: 'bot' }]);
        setLoading(false);
      }, 500);
    } catch (error) {
      setMessages(prev => [...prev, { text: 'Sorry, I encountered an error.', sender: 'bot' }]);
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
  };

  const handleQuestionClick = (question) => {
    setActiveTab('home');
    sendMessage(question);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-full shadow-2xl hover:shadow-green-500/50 transition-all duration-300 z-50 animate-bounce hover:animate-none"
        style={{ width: '60px', height: '60px' }}
      >
        {isOpen ? '✕' : '💬'}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col" style={{ height: '500px' }}>
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center animate-pulse">
              <span className="text-2xl">🤖</span>
            </div>
            <div>
              <h3 className="font-bold">Health Assistant</h3>
              <p className="text-xs text-green-100">Online</p>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            {activeTab === 'home' && (
              <div className="h-full overflow-y-auto p-4 bg-gradient-to-b from-green-50 to-white">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex mb-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-4 py-2 rounded-2xl shadow-md ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white rounded-br-none'
                        : 'bg-white text-gray-800 border border-green-200 rounded-bl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start mb-3">
                    <div className="bg-white px-4 py-2 rounded-2xl border border-green-200 shadow-md">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}

            {activeTab === 'messages' && (
              <div className="h-full overflow-y-auto p-4 bg-white">
                <h3 className="font-bold text-lg mb-4 text-green-700">Notifications</h3>
                {notifications.map(notif => (
                  <div key={notif.id} className={`p-3 mb-2 rounded-lg border ${notif.unread ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-start gap-2">
                      {notif.unread && <span className="w-2 h-2 bg-green-500 rounded-full mt-2"></span>}
                      <div className="flex-1">
                        <p className="text-sm text-gray-800">{notif.text}</p>
                        <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'help' && (
              <div className="h-full overflow-y-auto p-4 bg-white">
                <h3 className="font-bold text-lg mb-4 text-green-700">Frequently Asked Questions</h3>
                {helpQuestions.map((question, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuestionClick(question)}
                    className="w-full text-left p-3 mb-2 rounded-lg bg-green-50 hover:bg-green-100 border border-green-200 transition-colors"
                  >
                    <p className="text-sm text-gray-800">❓ {question}</p>
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'tasks' && (
              <div className="h-full overflow-y-auto p-4 bg-white">
                <h3 className="font-bold text-lg mb-4 text-green-700">Your Tasks</h3>
                {tasks.map(task => (
                  <div key={task.id} className="p-3 mb-2 rounded-lg bg-green-50 border border-green-200">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        readOnly
                        className="w-5 h-5 text-green-600"
                      />
                      <p className={`text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                        {task.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {activeTab === 'home' && (
            <form onSubmit={handleSubmit} className="p-3 border-t border-green-100 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 border border-green-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 bg-green-50 text-sm"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white p-2 rounded-full hover:shadow-lg transition-all disabled:opacity-50"
                >
                  ➤
                </button>
              </div>
            </form>
          )}

          <div className="flex border-t border-green-100 bg-white">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex-1 py-3 text-center transition-colors ${activeTab === 'home' ? 'bg-green-500 text-white' : 'text-gray-600 hover:bg-green-50'}`}
            >
              <div className="text-xl">💬</div>
              <div className="text-xs">Home</div>
            </button>
            <button
              onClick={() => setActiveTab('messages')}
              className={`flex-1 py-3 text-center transition-colors relative ${activeTab === 'messages' ? 'bg-green-500 text-white' : 'text-gray-600 hover:bg-green-50'}`}
            >
              <div className="text-xl">🔔</div>
              <div className="text-xs">Messages</div>
              <span className="absolute top-2 right-6 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button
              onClick={() => setActiveTab('help')}
              className={`flex-1 py-3 text-center transition-colors ${activeTab === 'help' ? 'bg-green-500 text-white' : 'text-gray-600 hover:bg-green-50'}`}
            >
              <div className="text-xl">❓</div>
              <div className="text-xs">Help</div>
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`flex-1 py-3 text-center transition-colors ${activeTab === 'tasks' ? 'bg-green-500 text-white' : 'text-gray-600 hover:bg-green-50'}`}
            >
              <div className="text-xl">✓</div>
              <div className="text-xs">Tasks</div>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingChatbot;
