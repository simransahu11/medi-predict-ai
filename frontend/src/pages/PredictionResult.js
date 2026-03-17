import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { predictionAPI } from '../services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';

const PredictionResult = () => {
  const { id } = useParams();
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrediction();
  }, [id]);

  const fetchPrediction = async () => {
    try {
      const response = await predictionAPI.getById(id);
      setPrediction(response.data);
      
      // Text-to-speech for result
      if (response.data.isEmergency) {
        speak('Emergency alert! Please seek immediate medical attention.');
      } else {
        speak(`Your prediction is ${response.data.predictedDisease} with ${Math.round(response.data.confidence * 100)} percent confidence.`);
      }
    } catch (error) {
      console.error('Error fetching prediction:', error);
    } finally {
      setLoading(false);
    }
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8">Loading...</div>;
  if (!prediction) return <div className="container mx-auto px-4 py-8">Prediction not found</div>;

  const chartData = [
    { name: 'Confidence', value: prediction.confidence * 100 },
    { name: 'Uncertainty', value: (1 - prediction.confidence) * 100 }
  ];

  const COLORS = ['#3B82F6', '#E5E7EB'];

  const getRiskColor = (score) => {
    if (score >= 70) return 'bg-red-100 text-red-700';
    if (score >= 40) return 'bg-yellow-100 text-yellow-700';
    return 'bg-green-100 text-green-700';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {prediction.isEmergency && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 animate-pulse">
            <p className="font-bold text-xl">⚠️ EMERGENCY ALERT</p>
            <p>Your symptoms indicate a potential emergency. Please seek immediate medical attention or call emergency services!</p>
          </div>
        )}

        <h1 className="text-4xl font-bold text-blue-600 mb-8">Prediction Result</h1>

        <div className="bg-white p-8 rounded-lg shadow-lg mb-6">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              {prediction.predictedDisease}
            </h2>
            <p className="text-xl text-gray-600">
              Confidence: {(prediction.confidence * 100).toFixed(1)}%
            </p>
            {prediction.riskScore !== undefined && (
              <div className={`inline-block mt-4 px-6 py-2 rounded-full font-bold ${getRiskColor(prediction.riskScore)}`}>
                Risk Score: {prediction.riskScore}/100
              </div>
            )}
          </div>

          <div className="flex justify-center mb-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-3">Your Symptoms:</h3>
            <div className="flex flex-wrap gap-2">
              {prediction.symptoms.map((symptom, index) => (
                <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                  {symptom.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-3">Recommended Precautions:</h3>
            <ul className="space-y-2">
              {prediction.precautions.map((precaution, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-gray-700">{precaution}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <p className="text-yellow-800">
              <strong>Disclaimer:</strong> This is an AI-based prediction and should not replace 
              professional medical advice. Please consult a healthcare provider for proper diagnosis.
            </p>
          </div>

          <div className="flex gap-4">
            <Link to="/symptom-checker" className="flex-1 bg-blue-600 text-white py-3 rounded-lg text-center hover:bg-blue-700">
              New Check
            </Link>
            <Link to="/doctors" className="flex-1 bg-green-600 text-white py-3 rounded-lg text-center hover:bg-green-700">
              Find Doctor
            </Link>
            <Link to="/history" className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg text-center hover:bg-gray-300">
              View History
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionResult;
