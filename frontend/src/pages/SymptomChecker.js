import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { predictionAPI } from '../services/api';

const SymptomChecker = () => {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const availableSymptoms = [
    'fever', 'headache', 'fatigue', 'body_ache', 'cough', 'sore_throat',
    'runny_nose', 'sneezing', 'nausea', 'vomiting', 'diarrhea', 'stomach_pain',
    'chest_pain', 'difficulty_breathing', 'dizziness', 'blurred_vision',
    'sensitivity_to_light', 'mucus_production', 'shortness_of_breath', 'wheezing',
    'itchy_eyes', 'watery_eyes', 'congestion', 'itchy_throat', 'frequent_urination',
    'excessive_thirst', 'weight_loss', 'chills', 'rapid_breathing'
  ];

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
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await predictionAPI.predict(selectedSymptoms);
      navigate(`/prediction/${response.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Prediction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-600 mb-2">Symptom Checker</h1>
        <p className="text-gray-600 mb-8">Select the symptoms you're experiencing</p>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
            <h2 className="text-xl font-bold mb-4">
              Selected Symptoms ({selectedSymptoms.length})
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {availableSymptoms.map((symptom) => (
                <button
                  key={symptom}
                  type="button"
                  onClick={() => toggleSymptom(symptom)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedSymptoms.includes(symptom)
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
                  }`}
                >
                  {symptom.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading || selectedSymptoms.length === 0}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Analyzing...' : 'Get Prediction'}
            </button>
            
            <button
              type="button"
              onClick={() => setSelectedSymptoms([])}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Clear All
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SymptomChecker;
