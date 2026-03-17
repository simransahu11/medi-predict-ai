@echo off
echo ========================================
echo MediPredict AI - Starting Services
echo ========================================
echo.

echo Starting Backend Server...
start cmd /k "cd backend && npm run dev"
timeout /t 3

echo Starting ML API...
start cmd /k "cd ml-model && python predict_api.py"
timeout /t 3

echo Starting Frontend...
start cmd /k "cd frontend && npm start"

echo.
echo ========================================
echo All Services Started!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo ML API: http://localhost:5001
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause
