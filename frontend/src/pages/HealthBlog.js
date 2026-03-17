import React, { useState } from 'react';

const healthArticles = [
  {
    id: 1,
    title: 'How to Prevent Dengue',
    category: 'Prevention',
    icon: '🦟',
    image: '🏥',
    excerpt: 'Learn effective ways to protect yourself from dengue fever during monsoon season.',
    content: `Dengue is a mosquito-borne viral infection. Here are key prevention tips:
    
    • Eliminate standing water where mosquitoes breed
    • Use mosquito repellents and nets
    • Wear long-sleeved clothing
    • Keep windows and doors closed during peak mosquito hours
    • Use mosquito coils or vaporizers
    • Maintain cleanliness in and around your home
    
    Early symptoms include high fever, severe headache, pain behind eyes, and joint pain. Seek medical attention immediately if you experience these symptoms.`,
    readTime: '5 min'
  },
  {
    id: 2,
    title: 'Understanding Diabetes Symptoms',
    category: 'Awareness',
    icon: '🩺',
    image: '💉',
    excerpt: 'Recognize early warning signs of diabetes and take preventive measures.',
    content: `Diabetes is a chronic condition affecting blood sugar levels. Common symptoms:
    
    • Increased thirst and frequent urination
    • Extreme hunger
    • Unexplained weight loss
    • Fatigue and weakness
    • Blurred vision
    • Slow-healing wounds
    • Frequent infections
    
    Risk factors include obesity, sedentary lifestyle, family history, and age. Regular checkups and healthy lifestyle can help prevent or manage diabetes effectively.`,
    readTime: '6 min'
  },
  {
    id: 3,
    title: 'Healthy Lifestyle Tips',
    category: 'Wellness',
    icon: '💪',
    image: '🥗',
    excerpt: 'Simple daily habits that can transform your health and wellbeing.',
    content: `Adopt these habits for a healthier life:
    
    • Exercise regularly (30 minutes daily)
    • Eat a balanced diet rich in fruits and vegetables
    • Stay hydrated (8-10 glasses of water daily)
    • Get 7-8 hours of quality sleep
    • Manage stress through meditation or yoga
    • Avoid smoking and limit alcohol
    • Regular health checkups
    • Maintain healthy weight
    
    Small consistent changes lead to significant long-term health benefits.`,
    readTime: '4 min'
  },
  {
    id: 4,
    title: 'Managing High Blood Pressure',
    category: 'Management',
    icon: '❤️',
    image: '🩺',
    excerpt: 'Effective strategies to control hypertension naturally.',
    content: `High blood pressure management tips:
    
    • Reduce sodium intake
    • Exercise regularly
    • Maintain healthy weight
    • Limit alcohol consumption
    • Quit smoking
    • Manage stress
    • Monitor blood pressure regularly
    • Take prescribed medications
    • Eat potassium-rich foods
    
    Lifestyle modifications combined with medical treatment can effectively control blood pressure.`,
    readTime: '5 min'
  },
  {
    id: 5,
    title: 'Boosting Your Immune System',
    category: 'Prevention',
    icon: '🛡️',
    image: '💊',
    excerpt: 'Natural ways to strengthen your body\'s defense mechanism.',
    content: `Strengthen immunity naturally:
    
    • Eat vitamin C rich foods (citrus fruits, berries)
    • Get adequate sleep
    • Exercise regularly
    • Stay hydrated
    • Manage stress levels
    • Maintain gut health with probiotics
    • Get vaccinated
    • Practice good hygiene
    • Avoid smoking
    
    A strong immune system is your best defense against infections and diseases.`,
    readTime: '4 min'
  },
  {
    id: 6,
    title: 'Mental Health Matters',
    category: 'Wellness',
    icon: '🧠',
    image: '🌈',
    excerpt: 'Understanding and maintaining good mental health.',
    content: `Mental health is as important as physical health:
    
    • Practice mindfulness and meditation
    • Stay connected with loved ones
    • Exercise regularly
    • Get professional help when needed
    • Maintain work-life balance
    • Practice gratitude
    • Limit social media
    • Pursue hobbies
    • Get adequate sleep
    
    Don't hesitate to seek professional help if you're struggling with mental health issues.`,
    readTime: '6 min'
  }
];

const HealthBlog = () => {
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Prevention', 'Awareness', 'Wellness', 'Management'];

  const filteredArticles = selectedCategory === 'All' 
    ? healthArticles 
    : healthArticles.filter(a => a.category === selectedCategory);

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl md:text-5xl font-bold text-center mb-4 gradient-text animate-fadeIn">
          📚 Health Knowledge Center
        </h1>
        <p className="text-center text-gray-600 mb-8">Learn about health, wellness, and disease prevention</p>

        {/* Category Filter */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2 scrollbar-hide justify-center flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {!selectedArticle ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map(article => (
              <div key={article.id} className="modern-card p-6 card-hover cursor-pointer" onClick={() => setSelectedArticle(article)}>
                <div className="text-6xl text-center mb-4">{article.image}</div>
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full mb-3">
                  {article.category}
                </span>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{article.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{article.excerpt}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>📖 {article.readTime} read</span>
                  <span className="text-blue-600 font-semibold">Read More →</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <button
              onClick={() => setSelectedArticle(null)}
              className="mb-6 text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2"
            >
              ← Back to Articles
            </button>
            <div className="modern-card p-8">
              <div className="text-8xl text-center mb-6">{selectedArticle.image}</div>
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full mb-4">
                {selectedArticle.category}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">{selectedArticle.title}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                <span>📖 {selectedArticle.readTime} read</span>
                <span>•</span>
                <span>📅 {new Date().toLocaleDateString()}</span>
              </div>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-line leading-relaxed text-lg">
                  {selectedArticle.content}
                </p>
              </div>
              <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl">
                <p className="text-sm text-gray-600">
                  <strong>Disclaimer:</strong> This article is for informational purposes only and should not replace professional medical advice. Always consult with a healthcare provider for medical concerns.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthBlog;
