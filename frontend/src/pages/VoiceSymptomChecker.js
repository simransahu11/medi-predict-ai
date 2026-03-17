import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { predictionAPI } from '../services/api';

const VoiceSymptomChecker = () => {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognition, setRecognition] = useState(null);
  const navigate = useNavigate();

  const availableSymptoms = [
    'fever', 'headache', 'fatigue', 'body ache', 'cough', 'sore throat',
    'runny nose', 'sneezing', 'nausea', 'vomiting', 'diarrhea', 'stomach pain',
    'chest pain', 'difficulty breathing', 'dizziness', 'blurred vision',
    'sensitivity to light', 'mucus production', 'shortness of breath', 'wheezing',
    'itchy eyes', 'watery eyes', 'congestion', 'itchy throat', 'frequent urination',
    'excessive thirst', 'weight loss', 'chills', 'rapid breathing', 'high fever',
    'severe headache', 'joint pain', 'muscle pain', 'weakness', 'loss of appetite'
  ];

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      recognitionInstance.maxAlternatives = 3;

      recognitionInstance.onstart = () => {
        setIsListening(true);
        setError('');
        setTranscript('');
      };

      recognitionInstance.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        const currentTranscript = (finalTranscript || interimTranscript).toLowerCase();
        setTranscript(currentTranscript);

        if (finalTranscript) {
          detectSymptoms(currentTranscript);
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          setError('No speech detected. Please try again.');
        } else if (event.error === 'not-allowed') {
          setError('Microphone access denied. Please allow microphone access.');
        } else {
          setError(`Error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    } else {
      setError('Voice recognition not supported. Please use Chrome, Edge, or Safari.');
    }

    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, []);

  const detectSymptoms = (text) => {
    const detectedSymptoms = [];
    
    availableSymptoms.forEach(symptom => {
      const symptomWords = symptom.split(' ');
      const allWordsPresent = symptomWords.every(word => 
        text.includes(word.toLowerCase())
      );
      
      if (allWordsPresent && !selectedSymptoms.includes(symptom)) {
        detectedSymptoms.push(symptom);
      }
    });

    if (detectedSymptoms.length > 0) {
      setSelectedSymptoms(prev => [...new Set([...prev, ...detectedSymptoms])]);
      speak(`Added ${detectedSymptoms.join(', ')}`);
    }
  };

  const startVoiceRecognition = () => {
    if (recognition) {
      try {
        recognition.start();
        speak('Listening for symptoms. Please speak clearly.');
      } catch (err) {
        console.error('Recognition start error:', err);
        setError('Could not start voice recognition. Please try again.');
      }
    }
  };

  const stopVoiceRecognition = () => {
    if (recognition) {
      recognition.stop();
      setIsListening(false);
    }
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleSymptom = (symptom) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedSymptoms.length === 0) {
      setError('Please select at least one symptom');
      speak('Please select at least one symptom');
      return;
    }

    setError('');
    setLoading(true);
    speak('Analyzing your symptoms');

    try {
      const symptomsFormatted = selectedSymptoms.map(s => s.replace(/ /g, '_'));
      const response = await predictionAPI.predict(symptomsFormatted);
      navigate(`/prediction/${response.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Prediction failed');
      speak('Prediction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="text-3xl md:text-5xl font-bold text-center mb-4 gradient-text animate-fadeIn">
          🎤 Voice Symptom Checker
        </h1>
        <p className="text-center text-gray-600 mb-8">Speak your symptoms or select manually</p>

        {error && (
          <div className="modern-card p-4 mb-6 bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 animate-fadeIn">
            <p className="text-red-700 font-semibold">⚠️ {error}</p>
          </div>
        )}

        {/* Voice Input Section */}
        <div className="modern-card p-8 mb-6 text-center">
          <div className="mb-6">
            <div className={`inline-block p-8 rounded-full mb-4 ${
              isListening ? 'bg-gradient-to-r from-red-400 to-pink-500 animate-pulse' : 'bg-gradient-to-r from-blue-400 to-cyan-500'
            }`}>
              <span className="text-6xl">🎤</span>
            </div>
            
            <div className="flex gap-4 justify-center mb-4">
              {!isListening ? (
                <button
                  onClick={startVoiceRecognition}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-8 py-4 rounded-xl text-lg font-bold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg"
                >
                  🎤 Start Voice Input
                </button>
              ) : (
                <button
                  onClick={stopVoiceRecognition}
                  className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-8 py-4 rounded-xl text-lg font-bold hover:from-red-600 hover:to-pink-600 transition-all shadow-lg animate-pulse"
                >
                  ⏹️ Stop Listening
                </button>
              )}
            </div>

            {isListening && (
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-lg">
                <p className="text-blue-700 font-semibold mb-2">🎙️ Listening...</p>
                <p className="text-gray-600 text-sm">Say symptoms like: "I have fever and headache"</p>
              </div>
            )}

            {transcript && (
              <div className="mt-4 bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg">
                <p className="text-gray-700">
                  <strong>You said:</strong> "{transcript}"
                </p>
              </div>
            )}
          </div>

          <div className="text-sm text-gray-500">
            <p>💡 Tips: Speak clearly and mention symptoms one by one</p>
            <p>Example: "fever", "headache", "body ache", "cough"</p>
          </div>
        </div>

        {/* Selected Symptoms */}
        <div className="modern-card p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">
            ✅ Selected Symptoms ({selectedSymptoms.length})
          </h2>
          
          {selectedSymptoms.length > 0 ? (
            <div className="flex flex-wrap gap-3 mb-4">
              {selectedSymptoms.map((symptom) => (
                <div
                  key={symptom}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2"
                >
                  {symptom}
                  <button
                    onClick={() => toggleSymptom(symptom)}
                    className="text-white hover:text-red-200 font-bold"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No symptoms selected yet</p>
          )}
        </div>

        {/* Available Symptoms */}
        <div className="modern-card p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">📋 Available Symptoms</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {availableSymptoms.map((symptom) => (
              <button
                key={symptom}
                type="button"
                onClick={() => toggleSymptom(symptom)}
                className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                  selectedSymptoms.includes(symptom)
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-blue-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                }`}
              >
                {symptom}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Form */}
        <form onSubmit={handleSubmit}>
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading || selectedSymptoms.length === 0}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl font-bold text-lg hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
            >
              {loading ? '⏳ Analyzing...' : '🔍 Get Prediction'}
            </button>
            
            <button
              type="button"
              onClick={() => {
                setSelectedSymptoms([]);
                setTranscript('');
              }}
              className="px-8 py-4 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded-xl font-bold hover:from-gray-500 hover:to-gray-600 transition-all"
            >
              🗑️ Clear All
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VoiceSymptomChecker;
