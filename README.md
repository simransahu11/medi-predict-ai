# MediPredict AI - Healthcare Disease Prediction System

A complete MERN stack application with Machine Learning for predicting diseases based on user symptoms.

## 🚀 Tech Stack

- **Frontend**: React.js, TailwindCSS, Axios, React Router, Recharts
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Authentication**: JWT, bcrypt
- **ML Model**: Python, Flask, scikit-learn, Random Forest

## ✨ Features

- User Authentication (Register/Login with JWT)
- Symptom Checker with 40+ symptoms
- AI-powered Disease Prediction
- Prediction History
- Confidence Score Visualization
- Health Precautions & Tips
- Responsive UI Design
- Protected Routes

## 📁 Project Structure

```
MediPredict-AI/
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── config/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── App.js
│   └── public/
├── ml-model/
│   ├── dataset/
│   ├── train_model.py
│   ├── predict_api.py
│   └── requirements.txt
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites

- Node.js (v14+)
- MongoDB (local or Atlas)
- Python (3.8+)
- npm or yarn

### 1. Clone Repository

```bash
cd "MediPredict AI"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file (already created):
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/medipredict
JWT_SECRET=your_jwt_secret_key_change_in_production
ML_API_URL=http://localhost:5001/predict
NODE_ENV=development
```

Start MongoDB:
```bash
mongod
```

Run backend:
```bash
npm run dev
```

Backend runs on: http://localhost:5000

### 3. ML Model Setup

```bash
cd ml-model
pip install -r requirements.txt
```

Train the model:
```bash
python train_model.py
```

Start Flask API:
```bash
python predict_api.py
```

ML API runs on: http://localhost:5001

### 4. Frontend Setup

```bash
cd frontend
npm install
npm install -D tailwindcss postcss autoprefixer
```

Run frontend:
```bash
npm start
```

Frontend runs on: http://localhost:3000

## 🎯 Usage

1. **Register**: Create a new account
2. **Login**: Sign in with credentials
3. **Dashboard**: View health tips and recent predictions
4. **Symptom Checker**: Select symptoms and get predictions
5. **View Results**: See predicted disease with confidence score
6. **History**: Track all previous predictions

## 📊 Database Schema

### Users Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  age: Number,
  gender: String,
  role: String (user/admin),
  createdAt: Date
}
```

### Predictions Collection
```javascript
{
  userId: ObjectId,
  symptoms: [String],
  predictedDisease: String,
  confidence: Number,
  precautions: [String],
  createdAt: Date
}
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Predictions
- `POST /api/predictions/predict` - Predict disease (protected)
- `GET /api/predictions/history` - Get user history (protected)
- `GET /api/predictions/:id` - Get prediction by ID (protected)
- `GET /api/predictions/stats` - Get statistics (admin)
- `GET /api/predictions/all` - Get all predictions (admin)

### ML API
- `POST /predict` - Predict disease from symptoms
- `GET /symptoms` - Get all available symptoms

## 🧪 Supported Diseases

- Flu
- Common Cold
- Migraine
- Gastroenteritis
- Pneumonia
- Bronchitis
- Allergy
- Hypertension
- Diabetes
- Asthma

## 🎨 UI Pages

1. **Home** - Landing page with features
2. **Login** - User authentication
3. **Register** - New user signup
4. **Dashboard** - User overview with health tips
5. **Symptom Checker** - Select symptoms interface
6. **Prediction Result** - Display prediction with chart
7. **History** - View all past predictions

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected API routes
- Input validation
- CORS enabled

## 📈 Future Enhancements

- AI Health Chatbot
- Doctor Recommendation System
- Medical Report Upload
- Appointment Booking
- Email Health Reports
- Multi-language Support
- Mobile App

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check MONGODB_URI in .env

**ML API Not Responding:**
- Train model first: `python train_model.py`
- Check Flask is running on port 5001

**Frontend Not Loading:**
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall

## 📝 License

MIT License

## 👨‍💻 Developer

Built with ❤️ for healthcare innovation

---

**Disclaimer**: This is an AI-based prediction system for educational purposes. Always consult healthcare professionals for medical advice.
