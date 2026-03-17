# Testing Guide - MediPredict AI

## Manual Testing Checklist

### 1. Backend API Testing

#### Test MongoDB Connection
```bash
cd backend
npm run dev
```
Expected: "MongoDB Connected Successfully"

#### Test Auth Endpoints

**Register User (POST /api/auth/register)**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"test123\",\"age\":25,\"gender\":\"male\"}"
```
Expected: User object with token

**Login User (POST /api/auth/login)**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"test123\"}"
```
Expected: User object with token

**Get Profile (GET /api/auth/profile)**
```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```
Expected: User profile data

### 2. ML API Testing

#### Test ML Service
```bash
cd ml-model
python predict_api.py
```
Expected: "Model loaded successfully!"

#### Test Prediction Endpoint
```bash
curl -X POST http://localhost:5001/predict \
  -H "Content-Type: application/json" \
  -d "{\"symptoms\":[\"fever\",\"headache\",\"cough\"]}"
```
Expected: {"predictedDisease": "Flu", "confidence": 0.XX}

#### Test Symptoms List
```bash
curl http://localhost:5001/symptoms
```
Expected: List of all available symptoms

### 3. Frontend Testing

#### Test Pages Navigation
1. Open http://localhost:3000
2. Click "Sign Up" → Should show registration form
3. Click "Login" → Should show login form
4. Fill and submit registration → Should redirect to dashboard
5. Check navbar shows user name and logout button

#### Test Authentication Flow
1. **Register New User**
   - Fill all fields
   - Submit form
   - Should redirect to dashboard
   - Token should be in localStorage

2. **Login Existing User**
   - Enter email and password
   - Submit form
   - Should redirect to dashboard
   - Should show welcome message

3. **Logout**
   - Click logout button
   - Should redirect to home
   - Token should be removed from localStorage

#### Test Symptom Checker
1. Navigate to "Symptom Checker"
2. Select multiple symptoms (e.g., fever, headache, cough)
3. Click "Get Prediction"
4. Should show loading state
5. Should redirect to prediction result page

#### Test Prediction Result
1. After prediction, check:
   - Disease name is displayed
   - Confidence percentage is shown
   - Pie chart is rendered
   - Symptoms list is displayed
   - Precautions are listed
   - Disclaimer is shown

#### Test Prediction History
1. Navigate to "History"
2. Should show table with all predictions
3. Check columns: Date, Symptoms, Disease, Confidence
4. Click "View Details" on any row
5. Should navigate to that prediction's detail page

#### Test Dashboard
1. Navigate to "Dashboard"
2. Check welcome message with user name
3. Verify health tips are displayed
4. Check recent predictions section
5. Click "Start Checking" button → Should go to symptom checker

### 4. Integration Testing

#### Complete User Journey
1. **New User Registration**
   - Register with: name, email, password, age, gender
   - Verify redirect to dashboard
   - Check token in localStorage

2. **First Prediction**
   - Go to Symptom Checker
   - Select: fever, headache, fatigue, cough
   - Submit and wait for prediction
   - Verify result shows disease and confidence
   - Check precautions are displayed

3. **View History**
   - Navigate to History page
   - Verify the prediction appears in table
   - Click "View Details"
   - Verify all information is correct

4. **Second Prediction**
   - Go back to Symptom Checker
   - Select different symptoms: nausea, vomiting, stomach_pain
   - Submit prediction
   - Verify new result

5. **Dashboard Check**
   - Go to Dashboard
   - Verify recent predictions show both predictions
   - Check health tips are displayed

6. **Logout and Login**
   - Logout
   - Login again with same credentials
   - Verify history is preserved
   - Check dashboard shows correct data

### 5. Error Handling Testing

#### Test Invalid Login
- Email: wrong@example.com
- Password: wrongpass
- Expected: "Invalid credentials" error message

#### Test Duplicate Registration
- Register with existing email
- Expected: "User already exists" error

#### Test Empty Symptom Submission
- Go to Symptom Checker
- Click "Get Prediction" without selecting symptoms
- Expected: "Please select at least one symptom" error

#### Test Unauthorized Access
- Logout
- Try to access /dashboard directly
- Expected: Redirect to /login

#### Test ML API Down
- Stop ML API (Ctrl+C in ml-model terminal)
- Try to make a prediction
- Expected: "Prediction service unavailable" error

### 6. UI/UX Testing

#### Responsive Design
1. Open DevTools (F12)
2. Toggle device toolbar
3. Test on different screen sizes:
   - Mobile (375px)
   - Tablet (768px)
   - Desktop (1024px+)
4. Verify all elements are properly sized and aligned

#### Button States
- Hover effects work
- Disabled states show correctly
- Loading states display during API calls

#### Form Validation
- Required fields show error if empty
- Email validation works
- Password minimum length enforced

### 7. Performance Testing

#### Load Time
- Home page should load < 2 seconds
- Dashboard should load < 3 seconds
- Prediction should complete < 5 seconds

#### API Response Time
- Auth endpoints: < 500ms
- Prediction endpoint: < 2 seconds
- History endpoint: < 1 second

### 8. Security Testing

#### Password Security
- Check passwords are hashed in database (not plain text)
- Verify bcrypt is used

#### JWT Token
- Token expires after 30 days
- Invalid token returns 401 error
- No token returns 401 error

#### Protected Routes
- Cannot access /dashboard without login
- Cannot access /symptom-checker without login
- Cannot access /history without login

### 9. Database Testing

#### Check MongoDB Collections
```javascript
// In MongoDB shell or Compass
use medipredict

// Check users
db.users.find()

// Check predictions
db.predictions.find()

// Count documents
db.users.countDocuments()
db.predictions.countDocuments()
```

#### Verify Data Integrity
- User passwords are hashed
- Predictions have userId reference
- Timestamps are correct
- All required fields are present

### 10. ML Model Testing

#### Test Different Symptom Combinations

**Test Case 1: Flu Symptoms**
- Symptoms: fever, headache, cough, fatigue
- Expected: Flu (high confidence)

**Test Case 2: Cold Symptoms**
- Symptoms: runny_nose, sneezing, sore_throat
- Expected: Common Cold (high confidence)

**Test Case 3: Migraine Symptoms**
- Symptoms: severe_headache, nausea, sensitivity_to_light
- Expected: Migraine (high confidence)

**Test Case 4: Mixed Symptoms**
- Symptoms: fever, stomach_pain
- Expected: Any disease (lower confidence)

## Automated Testing (Future Enhancement)

### Backend Tests (Jest + Supertest)
```javascript
// Example test structure
describe('Auth API', () => {
  test('POST /api/auth/register - should register user', async () => {
    // Test implementation
  });
  
  test('POST /api/auth/login - should login user', async () => {
    // Test implementation
  });
});
```

### Frontend Tests (React Testing Library)
```javascript
// Example test structure
describe('Login Component', () => {
  test('renders login form', () => {
    // Test implementation
  });
  
  test('submits form with valid data', () => {
    // Test implementation
  });
});
```

### ML Model Tests (pytest)
```python
# Example test structure
def test_model_prediction():
    symptoms = ['fever', 'headache', 'cough']
    result = predict(symptoms)
    assert 'predictedDisease' in result
    assert 'confidence' in result
```

## Test Results Documentation

### Create Test Report
Document your test results:

```
Test Date: [Date]
Tester: [Name]

Backend API: ✅ Pass / ❌ Fail
ML API: ✅ Pass / ❌ Fail
Frontend: ✅ Pass / ❌ Fail
Integration: ✅ Pass / ❌ Fail
Security: ✅ Pass / ❌ Fail

Issues Found:
1. [Issue description]
2. [Issue description]

Notes:
[Additional notes]
```

## Common Issues and Solutions

### Issue: ML API returns 500 error
**Solution**: Ensure model is trained (`python train_model.py`)

### Issue: Frontend can't connect to backend
**Solution**: Check CORS is enabled and backend is running

### Issue: Token expired error
**Solution**: Login again to get new token

### Issue: Prediction history empty
**Solution**: Make at least one prediction first

### Issue: MongoDB connection failed
**Solution**: Ensure MongoDB is running (`mongod`)

---

**Testing Status**: Ready for comprehensive testing
**Recommended Testing Time**: 2-3 hours for complete manual testing

Happy Testing! 🧪
