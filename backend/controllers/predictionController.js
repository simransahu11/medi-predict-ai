const axios = require('axios');
const Prediction = require('../models/Prediction');

const diseasePrecautions = {
  'Flu': ['Rest and stay hydrated', 'Take antiviral medications if prescribed', 'Avoid contact with others', 'Get plenty of sleep'],
  'Common Cold': ['Rest and drink fluids', 'Use over-the-counter cold medications', 'Gargle with salt water', 'Use a humidifier'],
  'Migraine': ['Rest in a quiet, dark room', 'Apply cold compress', 'Stay hydrated', 'Avoid triggers like stress and certain foods'],
  'Gastroenteritis': ['Stay hydrated with oral rehydration solutions', 'Eat bland foods', 'Avoid dairy and fatty foods', 'Rest adequately'],
  'Pneumonia': ['Seek immediate medical attention', 'Take prescribed antibiotics', 'Rest and stay hydrated', 'Use a humidifier'],
  'Bronchitis': ['Rest and drink plenty of fluids', 'Use a humidifier', 'Avoid smoke and pollutants', 'Take prescribed medications'],
  'Allergy': ['Avoid allergens', 'Take antihistamines', 'Use nasal sprays if needed', 'Keep windows closed during high pollen days'],
  'Hypertension': ['Monitor blood pressure regularly', 'Reduce salt intake', 'Exercise regularly', 'Take prescribed medications'],
  'Diabetes': ['Monitor blood sugar levels', 'Follow a balanced diet', 'Exercise regularly', 'Take medications as prescribed'],
  'Asthma': ['Use prescribed inhalers', 'Avoid triggers', 'Monitor symptoms', 'Keep rescue inhaler handy']
};

const calculateRiskScore = (symptoms, confidence) => {
  const emergencySymptoms = ['chest_pain', 'difficulty_breathing', 'severe_headache', 'high_fever'];
  const hasEmergency = symptoms.some(s => emergencySymptoms.includes(s));
  
  let riskScore = confidence * 100;
  if (hasEmergency) riskScore = Math.min(riskScore + 20, 100);
  if (symptoms.length > 5) riskScore = Math.min(riskScore + 10, 100);
  
  return Math.round(riskScore);
};

const checkEmergency = (symptoms) => {
  const emergencySymptoms = ['chest_pain', 'difficulty_breathing', 'severe_bleeding', 'unconscious'];
  return symptoms.some(s => emergencySymptoms.includes(s));
};

exports.predictDisease = async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || symptoms.length === 0) {
      return res.status(400).json({ message: 'Please provide symptoms' });
    }

    const mlResponse = await axios.post(process.env.ML_API_URL || 'http://localhost:5001/predict', { symptoms });
    
    const predictedDisease = mlResponse.data.predicted_disease || mlResponse.data.predictedDisease;
    const confidence = mlResponse.data.confidence || 0.5;
    
    const precautions = diseasePrecautions[predictedDisease] || ['Consult a healthcare professional'];
    const riskScore = calculateRiskScore(symptoms, confidence);
    const isEmergency = checkEmergency(symptoms);

    const prediction = await Prediction.create({
      userId: req.user._id,
      symptoms,
      predictedDisease,
      confidence,
      precautions,
      riskScore,
      isEmergency
    });

    res.json({
      _id: prediction._id,
      predictedDisease,
      confidence,
      precautions,
      symptoms,
      riskScore,
      isEmergency,
      createdAt: prediction.createdAt
    });
  } catch (error) {
    console.error('Prediction error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ message: 'ML prediction service is not running. Please start the Flask API on port 5001.' });
    }
    res.status(500).json({ message: 'Prediction service unavailable', error: error.message });
  }
};

exports.getPredictionHistory = async (req, res) => {
  try {
    const predictions = await Prediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.json(predictions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPredictionById = async (req, res) => {
  try {
    const prediction = await Prediction.findById(req.params.id);
    
    if (!prediction) {
      return res.status(404).json({ message: 'Prediction not found' });
    }

    if (prediction.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(prediction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllPredictions = async (req, res) => {
  try {
    const predictions = await Prediction.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(predictions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStatistics = async (req, res) => {
  try {
    const totalPredictions = await Prediction.countDocuments();
    const diseaseStats = await Prediction.aggregate([
      { $group: { _id: '$predictedDisease', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      totalPredictions,
      diseaseStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
