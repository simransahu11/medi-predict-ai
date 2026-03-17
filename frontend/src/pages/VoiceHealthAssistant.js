import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const VoiceHealthAssistant = () => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [history, setHistory] = useState([]);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setSupported(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';

    recognition.onresult = (e) => {
      const text = Array.from(e.results).map(r => r[0].transcript).join('');
      setTranscript(text);
      if (e.results[e.results.length - 1].isFinal) {
        processVoiceInput(text);
      }
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
  }, []);

  const startListening = () => {
    if (!recognitionRef.current) return;
    setTranscript('');
    setResponse(null);
    setListening(true);
    recognitionRef.current.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const processVoiceInput = async (text) => {
    const lower = text.toLowerCase();

    // Extract symptoms from speech
    const commonSymptoms = ['fever', 'headache', 'cough', 'cold', 'pain', 'nausea', 'vomiting',
      'dizziness', 'fatigue', 'weakness', 'chest pain', 'breathlessness', 'rash', 'itching'];
    const detectedSymptoms = commonSymptoms.filter(s => lower.includes(s));

    let result = null;
    let responseText = '';

    if (detectedSymptoms.length > 0) {
      try {
        const res = await axios.post('http://localhost:5001/predict', { symptoms: detectedSymptoms });
        result = res.data;
        responseText = `Based on your symptoms of ${detectedSymptoms.join(', ')}, you may have ${result.predicted_disease} with ${(result.confidence * 100).toFixed(0)}% confidence. ${result.description || ''} Please consult a doctor for proper diagnosis.`;
      } catch {
        responseText = `I detected symptoms: ${detectedSymptoms.join(', ')}. Please consult a doctor for proper diagnosis.`;
      }
    } else if (lower.includes('hello') || lower.includes('hi')) {
      responseText = 'Hello! I am your AI health assistant. Tell me your symptoms and I will help you.';
    } else if (lower.includes('help')) {
      responseText = 'I can help you check symptoms, get health advice, and find doctors. Just tell me how you are feeling.';
    } else if (lower.includes('appointment')) {
      responseText = 'To book an appointment, go to the Doctors section and select your preferred doctor.';
    } else {
      responseText = `I heard: "${text}". Please describe your symptoms clearly, for example: I have fever and headache.`;
    }

    const entry = { text, responseText, result, time: new Date().toLocaleTimeString() };
    setHistory(prev => [entry, ...prev.slice(0, 4)]);
    setResponse(entry);
    speak(responseText);
  };

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  if (!supported) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="modern-card p-8 text-center max-w-md">
        <div className="text-6xl mb-4">😔</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Not Supported</h2>
        <p className="text-gray-500">Voice recognition is not supported in your browser. Please use Chrome or Edge.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8 animate-fadeIn">
          <div className="text-6xl mb-3">🎙️</div>
          <h1 className="text-4xl font-bold gradient-text">Voice Health Assistant</h1>
          <p className="text-gray-500 mt-2">Speak your symptoms and get instant AI health analysis</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Voice Input */}
          <div className="modern-card p-8 text-center">
            {/* Mic Button */}
            <div className="relative inline-block mb-6">
              {listening && (
                <>
                  <div className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-30 scale-150"></div>
                  <div className="absolute inset-0 rounded-full bg-red-300 animate-ping opacity-20 scale-125" style={{ animationDelay: '0.3s' }}></div>
                </>
              )}
              <button
                onClick={listening ? stopListening : startListening}
                className={`relative w-32 h-32 rounded-full text-6xl shadow-2xl transition-all duration-300 ${
                  listening
                    ? 'bg-gradient-to-br from-red-500 to-rose-600 scale-110'
                    : 'bg-gradient-to-br from-blue-500 to-cyan-500 hover:scale-105'
                }`}>
                {listening ? '⏹️' : '🎤'}
              </button>
            </div>

            <p className={`text-lg font-bold mb-2 ${listening ? 'text-red-500' : 'text-gray-700'}`}>
              {listening ? '🔴 Listening... Speak now' : 'Tap to speak'}
            </p>

            {transcript && (
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 mb-4 animate-fadeIn">
                <p className="text-sm text-blue-600 font-semibold mb-1">You said:</p>
                <p className="text-gray-800 italic">"{transcript}"</p>
              </div>
            )}

            {speaking && (
              <div className="flex items-center justify-center gap-2 mb-4">
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(i => (
                    <div key={i} className="w-1 bg-green-500 rounded-full animate-bounce"
                      style={{ height: `${Math.random() * 20 + 10}px`, animationDelay: `${i * 0.1}s` }}></div>
                  ))}
                </div>
                <span className="text-green-600 text-sm font-semibold">Speaking...</span>
                <button onClick={stopSpeaking} className="text-xs text-red-500 hover:text-red-700">Stop</button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 mt-4">
              {['I have fever and headache', 'I feel chest pain', 'I have cough and cold', 'I feel dizzy'].map(s => (
                <button key={s} onClick={() => { setTranscript(s); processVoiceInput(s); }}
                  className="p-2 bg-gray-100 hover:bg-blue-100 rounded-lg text-xs text-gray-700 hover:text-blue-700 transition-all text-left">
                  💬 "{s}"
                </button>
              ))}
            </div>
          </div>

          {/* Response */}
          <div className="modern-card p-6">
            <h3 className="font-bold text-gray-800 mb-4">🤖 AI Response</h3>
            {!response ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-5xl mb-3">💬</div>
                <p>Speak to get health analysis</p>
              </div>
            ) : (
              <div className="animate-fadeIn space-y-4">
                <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                  <p className="text-sm text-blue-600 font-semibold mb-1">🤖 Assistant:</p>
                  <p className="text-gray-800 text-sm">{response.responseText}</p>
                </div>

                {response.result && (
                  <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-green-700">🏥 {response.result.predicted_disease}</span>
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                        {(response.result.confidence * 100).toFixed(0)}% confidence
                      </span>
                    </div>
                    {response.result.precautions?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-green-600 mb-1">Precautions:</p>
                        {response.result.precautions.slice(0, 3).map((p, i) => (
                          <p key={i} className="text-xs text-green-700">• {p}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <button onClick={() => speak(response.responseText)}
                  className="w-full py-2 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-xl font-semibold text-sm hover:from-purple-600 hover:to-violet-600 transition-all">
                  🔊 Repeat Response
                </button>
              </div>
            )}

            {/* History */}
            {history.length > 1 && (
              <div className="mt-4">
                <p className="text-xs font-bold text-gray-500 mb-2">Recent Queries:</p>
                <div className="space-y-2">
                  {history.slice(1).map((h, i) => (
                    <div key={i} className="p-2 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600">"{h.text}"</p>
                      <p className="text-xs text-gray-400">{h.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceHealthAssistant;
