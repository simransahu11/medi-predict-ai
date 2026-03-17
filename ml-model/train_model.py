import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
import joblib
import json

# Load dataset
df = pd.read_csv('dataset/disease_data.csv')

# All possible symptoms
all_symptoms = [
    'fever', 'headache', 'fatigue', 'body_ache', 'cough', 'sore_throat',
    'runny_nose', 'sneezing', 'nausea', 'vomiting', 'diarrhea', 'stomach_pain',
    'chest_pain', 'difficulty_breathing', 'dizziness', 'blurred_vision',
    'sensitivity_to_light', 'sensitivity_to_sound', 'mucus_production',
    'chest_discomfort', 'shortness_of_breath', 'wheezing', 'itchy_eyes',
    'watery_eyes', 'congestion', 'itchy_throat', 'itchy_nose', 'nosebleeds',
    'irregular_heartbeat', 'frequent_urination', 'excessive_thirst',
    'excessive_hunger', 'weight_loss', 'slow_healing', 'dehydration',
    'chills', 'high_fever', 'rapid_breathing', 'high_blood_pressure',
    'increased_thirst', 'persistent_cough', 'severe_headache'
]

# Create feature matrix
def create_feature_vector(symptoms_str, all_symptoms):
    symptoms_list = [s.strip() for s in symptoms_str.split(',')]
    return [1 if symptom in symptoms_list else 0 for symptom in all_symptoms]

X = np.array([create_feature_vector(row, all_symptoms) for row in df['symptoms']])
y = df['disease'].values

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train Decision Tree model
model = DecisionTreeClassifier(random_state=42)
print('Training Decision Tree model...')
model.fit(X_train, y_train)

# Evaluate
accuracy = model.score(X_test, y_test)
print(f'Model Accuracy: {accuracy * 100:.2f}%')

# Create disease information database
disease_info = {
    'Flu': {
        'description': 'Viral infection affecting respiratory system',
        'severity': 'Moderate',
        'duration': '7-10 days',
        'contagious': True
    },
    'Common Cold': {
        'description': 'Mild viral infection of nose and throat',
        'severity': 'Low',
        'duration': '5-7 days',
        'contagious': True
    },
    'Migraine': {
        'description': 'Severe headache with sensitivity to light',
        'severity': 'Moderate to High',
        'duration': '4-72 hours',
        'contagious': False
    },
    'Gastroenteritis': {
        'description': 'Inflammation of digestive tract',
        'severity': 'Moderate',
        'duration': '3-7 days',
        'contagious': True
    },
    'Pneumonia': {
        'description': 'Lung infection causing inflammation',
        'severity': 'High',
        'duration': '2-3 weeks',
        'contagious': True
    },
    'Bronchitis': {
        'description': 'Inflammation of bronchial tubes',
        'severity': 'Moderate',
        'duration': '10-14 days',
        'contagious': True
    },
    'Allergy': {
        'description': 'Immune system reaction to allergens',
        'severity': 'Low to Moderate',
        'duration': 'Varies',
        'contagious': False
    },
    'Hypertension': {
        'description': 'High blood pressure condition',
        'severity': 'Moderate to High',
        'duration': 'Chronic',
        'contagious': False
    },
    'Diabetes': {
        'description': 'Blood sugar regulation disorder',
        'severity': 'High',
        'duration': 'Chronic',
        'contagious': False
    },
    'Asthma': {
        'description': 'Chronic respiratory condition',
        'severity': 'Moderate to High',
        'duration': 'Chronic',
        'contagious': False
    }
}

# Save model, symptoms list, and disease info
joblib.dump(model, 'model.pkl')
joblib.dump(all_symptoms, 'symptoms_list.pkl')

with open('disease_info.json', 'w') as f:
    json.dump(disease_info, f, indent=2)

print('\n✅ Model training complete!')
print(f'📊 Model Type: Decision Tree Classifier')
print(f'🎯 Accuracy: {accuracy * 100:.2f}%')
print(f'💊 Total symptoms: {len(all_symptoms)}')
print(f'🏥 Unique diseases: {len(np.unique(y))}')
print('\n✨ Model ready for predictions!')
