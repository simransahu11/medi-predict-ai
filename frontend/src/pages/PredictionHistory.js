import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { predictionAPI } from '../services/api';

const PredictionHistory = () => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await predictionAPI.getHistory();
      setPredictions(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-600 mb-8">Prediction History</h1>

        {predictions.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <p className="text-gray-600 mb-4">No predictions yet</p>
            <Link to="/symptom-checker" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
              Start Symptom Check
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="px-6 py-3 text-left">Date</th>
                  <th className="px-6 py-3 text-left">Symptoms</th>
                  <th className="px-6 py-3 text-left">Predicted Disease</th>
                  <th className="px-6 py-3 text-left">Confidence</th>
                  <th className="px-6 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {predictions.map((prediction) => (
                  <tr key={prediction._id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4">
                      {new Date(prediction.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {prediction.symptoms.slice(0, 3).map((symptom, idx) => (
                          <span key={idx} className="text-sm bg-gray-100 px-2 py-1 rounded">
                            {symptom.replace(/_/g, ' ')}
                          </span>
                        ))}
                        {prediction.symptoms.length > 3 && (
                          <span className="text-sm text-gray-500">+{prediction.symptoms.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold">{prediction.predictedDisease}</td>
                    <td className="px-6 py-4">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                        {(prediction.confidence * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/prediction/${prediction._id}`}
                        className="text-blue-600 hover:underline"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PredictionHistory;
