# MediPredict AI - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Request Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "age": 30,
  "gender": "male"
}
```

Response:
```json
{
  "_id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "age": 30,
  "gender": "male",
  "token": "jwt_token"
}
```

### Login User
**POST** `/auth/login`

Request Body:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "_id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "token": "jwt_token"
}
```

### Get Profile
**GET** `/auth/profile`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "_id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "age": 30,
  "gender": "male",
  "role": "user"
}
```

## Prediction Endpoints

### Predict Disease
**POST** `/predictions/predict`

Headers:
```
Authorization: Bearer <token>
```

Request Body:
```json
{
  "symptoms": ["fever", "headache", "cough", "fatigue"]
}
```

Response:
```json
{
  "_id": "prediction_id",
  "predictedDisease": "Flu",
  "confidence": 0.87,
  "precautions": [
    "Rest and stay hydrated",
    "Take antiviral medications if prescribed",
    "Avoid contact with others"
  ],
  "symptoms": ["fever", "headache", "cough", "fatigue"],
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

### Get Prediction History
**GET** `/predictions/history`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
[
  {
    "_id": "prediction_id",
    "userId": "user_id",
    "symptoms": ["fever", "headache"],
    "predictedDisease": "Flu",
    "confidence": 0.87,
    "precautions": ["Rest and stay hydrated"],
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

### Get Prediction by ID
**GET** `/predictions/:id`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "_id": "prediction_id",
  "userId": "user_id",
  "symptoms": ["fever", "headache"],
  "predictedDisease": "Flu",
  "confidence": 0.87,
  "precautions": ["Rest and stay hydrated"],
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

### Get Statistics (Admin Only)
**GET** `/predictions/stats`

Headers:
```
Authorization: Bearer <admin_token>
```

Response:
```json
{
  "totalPredictions": 150,
  "diseaseStats": [
    { "_id": "Flu", "count": 45 },
    { "_id": "Common Cold", "count": 30 }
  ]
}
```

## ML API Endpoints

### Predict Disease (ML Service)
**POST** `http://localhost:5001/predict`

Request Body:
```json
{
  "symptoms": ["fever", "headache", "cough"]
}
```

Response:
```json
{
  "predictedDisease": "Flu",
  "confidence": 0.87
}
```

### Get Available Symptoms
**GET** `http://localhost:5001/symptoms`

Response:
```json
{
  "symptoms": ["fever", "headache", "cough", "fatigue", ...]
}
```

## Error Responses

### 400 Bad Request
```json
{
  "message": "Please provide symptoms"
}
```

### 401 Unauthorized
```json
{
  "message": "Not authorized, no token"
}
```

### 404 Not Found
```json
{
  "message": "Prediction not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Prediction service unavailable"
}
```

## Available Symptoms

- fever
- headache
- fatigue
- body_ache
- cough
- sore_throat
- runny_nose
- sneezing
- nausea
- vomiting
- diarrhea
- stomach_pain
- chest_pain
- difficulty_breathing
- dizziness
- blurred_vision
- sensitivity_to_light
- mucus_production
- shortness_of_breath
- wheezing
- itchy_eyes
- watery_eyes
- congestion
- itchy_throat
- frequent_urination
- excessive_thirst
- weight_loss
- chills
- rapid_breathing

## Supported Diseases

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
