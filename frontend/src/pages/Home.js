import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="container mx-auto px-4 py-8 md:py-16 animate-fadeIn">
      <div className="text-center max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-6xl font-bold gradient-text mb-6 animate-scaleIn">
          Welcome to MediPredict AI
        </h1>
        <p className="text-lg md:text-xl text-gray-700 mb-4 md:mb-8 animate-slideInLeft">
          Advanced Healthcare Disease Prediction System powered by Machine Learning
        </p>
        <p className="text-base md:text-lg text-gray-600 mb-8 md:mb-12 px-4 animate-slideInRight">
          Get instant disease predictions based on your symptoms. Our AI-powered system 
          analyzes your symptoms and provides accurate health insights.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 md:mb-16 px-4 animate-scaleIn">
          <Link to="/register" className="btn-primary text-white px-6 md:px-8 py-3 md:py-4 rounded-xl text-base md:text-lg font-semibold shadow-lg">
            🚀 Get Started
          </Link>
          <Link to="/login" className="glass-effect border-2 border-green-500 text-green-700 px-6 md:px-8 py-3 md:py-4 rounded-xl text-base md:text-lg font-semibold hover:bg-green-50 transition-all">
            🔐 Login
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mt-12 md:mt-16 px-4">
          <div className="glass-effect p-6 md:p-8 rounded-2xl shadow-xl card-hover border-l-4 border-green-500 animate-fadeIn">
            <div className="text-5xl mb-4 animate-float">🔍</div>
            <h3 className="text-lg md:text-xl font-bold mb-3 gradient-text">Symptom Analysis</h3>
            <p className="text-gray-600 text-sm md:text-base">Advanced AI analyzes your symptoms for accurate predictions</p>
          </div>
          
          <div className="glass-effect p-6 md:p-8 rounded-2xl shadow-xl card-hover border-l-4 border-cyan-500 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
            <div className="text-5xl mb-4 animate-float" style={{ animationDelay: '0.5s' }}>📊</div>
            <h3 className="text-lg md:text-xl font-bold mb-3 gradient-text">Prediction History</h3>
            <p className="text-gray-600 text-sm md:text-base">Track your health predictions over time</p>
          </div>
          
          <div className="glass-effect p-6 md:p-8 rounded-2xl shadow-xl card-hover border-l-4 border-emerald-500 animate-fadeIn" style={{ animationDelay: '0.4s' }}>
            <div className="text-5xl mb-4 animate-float" style={{ animationDelay: '1s' }}>💊</div>
            <h3 className="text-lg md:text-xl font-bold mb-3 gradient-text">Health Precautions</h3>
            <p className="text-gray-600 text-sm md:text-base">Get personalized health recommendations</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
