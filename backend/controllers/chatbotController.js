const axios = require('axios');

const healthKnowledge = {
  'fever': 'Fever indicates infection. Stay hydrated, rest, and monitor temperature.',
  'headache': 'Headaches can be from stress, dehydration, or illness. Rest in a dark room.',
  'cough': 'Persistent cough needs attention. Stay hydrated and avoid irritants.',
  'chest_pain': 'Chest pain is serious. Seek immediate medical attention.',
  'difficulty_breathing': 'Breathing difficulty is an emergency. Call emergency services immediately.'
};

exports.chatWithBot = async (req, res) => {
  try {
    const { message } = req.body;
    const lowerMessage = message.toLowerCase();

    let response = "I'm here to help with health questions. Ask about symptoms or diseases.";

    // Check for emergency keywords
    if (lowerMessage.includes('emergency') || lowerMessage.includes('severe') || 
        lowerMessage.includes('chest pain') || lowerMessage.includes('can\'t breathe')) {
      response = "⚠️ EMERGENCY: Please call emergency services immediately or visit the nearest hospital!";
    }
    // Check for symptom queries
    else if (lowerMessage.includes('symptom')) {
      response = "I can help you check symptoms. Go to the Symptom Checker to select your symptoms and get a prediction.";
    }
    // Check for doctor queries
    else if (lowerMessage.includes('doctor') || lowerMessage.includes('appointment')) {
      response = "You can find nearby doctors in the Doctor Recommendation section. Would you like me to help you find one?";
    }
    // Check for specific symptoms
    else {
      for (const [symptom, info] of Object.entries(healthKnowledge)) {
        if (lowerMessage.includes(symptom.replace('_', ' '))) {
          response = info;
          break;
        }
      }
    }

    res.json({
      message: response,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getHealthTips = async (req, res) => {
  try {
    const tips = [
      { category: 'Hydration', tip: 'Drink 8 glasses of water daily', icon: '💧' },
      { category: 'Exercise', tip: 'Exercise 30 minutes daily', icon: '🏃' },
      { category: 'Diet', tip: 'Eat fruits and vegetables', icon: '🥗' },
      { category: 'Sleep', tip: 'Get 7-8 hours of sleep', icon: '😴' },
      { category: 'Stress', tip: 'Practice meditation daily', icon: '🧘' }
    ];
    res.json(tips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
