@echo off
echo ========================================
echo MediPredict AI - Installation Script
echo ========================================
echo.

echo [1/4] Installing Backend Dependencies...
cd backend
call npm install
cd ..
echo Backend dependencies installed!
echo.

echo [2/4] Installing Frontend Dependencies...
cd frontend
call npm install
call npm install -D tailwindcss postcss autoprefixer
cd ..
echo Frontend dependencies installed!
echo.

echo [3/4] Installing ML Model Dependencies...
cd ml-model
pip install -r requirements.txt
cd ..
echo ML dependencies installed!
echo.

echo [4/4] Training ML Model...
cd ml-model
python train_model.py
cd ..
echo.

echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next Steps:
echo 1. Start MongoDB: mongod
echo 2. Start Backend: cd backend ^&^& npm run dev
echo 3. Start ML API: cd ml-model ^&^& python predict_api.py
echo 4. Start Frontend: cd frontend ^&^& npm start
echo.
pause
