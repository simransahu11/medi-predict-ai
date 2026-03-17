# Quick Start Guide - MediPredict AI

## Prerequisites Checklist
- [ ] Node.js installed (v14+)
- [ ] MongoDB installed and running
- [ ] Python installed (3.8+)
- [ ] npm or yarn installed

## Quick Installation (Windows)

### Option 1: Automated Installation
```bash
install.bat
```

### Option 2: Manual Installation

**Step 1: Backend**
```bash
cd backend
npm install
```

**Step 2: Frontend**
```bash
cd frontend
npm install
npm install -D tailwindcss postcss autoprefixer
```

**Step 3: ML Model**
```bash
cd ml-model
pip install -r requirements.txt
python train_model.py
```

## Running the Application

### Option 1: Automated Start
```bash
start.bat
```

### Option 2: Manual Start (3 separate terminals)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - ML API:**
```bash
cd ml-model
python predict_api.py
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm start
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **ML API**: http://localhost:5001

## First Time Setup

1. Open http://localhost:3000
2. Click "Sign Up" to create an account
3. Fill in your details and register
4. Login with your credentials
5. Start using the Symptom Checker!

## Test Credentials (After Registration)

Create your own account or use:
- Email: test@example.com
- Password: test123

## Common Issues

### MongoDB Not Running
```bash
# Start MongoDB
mongod
```

### Port Already in Use
- Backend (5000): Change PORT in backend/.env
- ML API (5001): Change port in predict_api.py
- Frontend (3000): It will prompt to use another port

### ML Model Not Found
```bash
cd ml-model
python train_model.py
```

## Project Structure Overview

```
MediPredict-AI/
├── backend/          # Express.js API
├── frontend/         # React.js UI
├── ml-model/         # Python ML Model
├── README.md         # Full documentation
├── install.bat       # Installation script
└── start.bat         # Startup script
```

## Features to Try

1. **Symptom Checker**: Select symptoms and get predictions
2. **Dashboard**: View health tips and recent predictions
3. **History**: Track all your predictions
4. **Prediction Details**: View confidence scores and precautions

## Need Help?

Check the full README.md for detailed documentation and troubleshooting.

---

**Happy Predicting! 🏥**
