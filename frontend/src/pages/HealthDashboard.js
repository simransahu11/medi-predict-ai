import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const HealthDashboard = () => {
  const [predictions, setPredictions] = useState([]);
  const [stats, setStats] = useState({
    totalPredictions: 0,
    avgRiskScore: 0,
    recentTests: 0,
    medicineOrders: 0
  });

  useEffect(() => {
    fetchHealthData();
  }, []);

  const fetchHealthData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/predictions/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPredictions(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const calculateStats = (data) => {
    const total = data.length;
    const avgRisk = data.reduce((sum, p) => sum + (p.riskScore || 0), 0) / total || 0;
    setStats({
      totalPredictions: total,
      avgRiskScore: avgRisk.toFixed(1),
      recentTests: data.filter(p => new Date(p.createdAt) > new Date(Date.now() - 30*24*60*60*1000)).length,
      medicineOrders: 0
    });
  };

  const predictionTrends = predictions.slice(-7).map((p, idx) => ({
    name: `Day ${idx + 1}`,
    confidence: (p.confidence * 100).toFixed(0),
    risk: p.riskScore || 50
  }));

  const diseaseDistribution = predictions.reduce((acc, p) => {
    acc[p.predictedDisease] = (acc[p.predictedDisease] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.entries(diseaseDistribution).map(([name, value]) => ({ name, value }));
  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl md:text-5xl font-bold text-center mb-8 gradient-text animate-fadeIn">
          📊 Personal Health Dashboard
        </h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <div className="modern-card p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Predictions</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalPredictions}</p>
              </div>
              <div className="text-5xl">🔍</div>
            </div>
          </div>

          <div className="modern-card p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Avg Risk Score</p>
                <p className="text-3xl font-bold text-orange-600">{stats.avgRiskScore}%</p>
              </div>
              <div className="text-5xl">⚠️</div>
            </div>
          </div>

          <div className="modern-card p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Recent Tests</p>
                <p className="text-3xl font-bold text-green-600">{stats.recentTests}</p>
              </div>
              <div className="text-5xl">🔬</div>
            </div>
          </div>

          <div className="modern-card p-6 card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Medicine Orders</p>
                <p className="text-3xl font-bold text-purple-600">{stats.medicineOrders}</p>
              </div>
              <div className="text-5xl">💊</div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Prediction Trends */}
          <div className="modern-card p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">📈 Prediction Trends</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={predictionTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="confidence" stroke="#0ea5e9" strokeWidth={2} />
                <Line type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Disease Distribution */}
          <div className="modern-card p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">🩺 Disease Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="modern-card p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">🕐 Recent Activity</h2>
          <div className="space-y-3">
            {predictions.slice(0, 5).map((pred, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">🏥</div>
                  <div>
                    <p className="font-semibold text-gray-800">{pred.predictedDisease}</p>
                    <p className="text-sm text-gray-600">{new Date(pred.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Confidence</p>
                  <p className="font-bold text-blue-600">{(pred.confidence * 100).toFixed(0)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthDashboard;
