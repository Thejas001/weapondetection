@echo off
title SentinelAI - Weapon Detection System
color 0A
echo ==========================================
echo   SentinelAI Weapon Detection System
echo ==========================================
echo.
echo [1/4] Starting Flask on port 5000...
start "Flask Backend" cmd /k "cd /d "%~dp0" && venv\Scripts\activate && python app.py"
timeout /t 5 /nobreak > nul
echo [2/4] Starting Admin panel on port 3001...
start "Admin Panel" cmd /k "cd /d "%~dp0ui mockup+dummydata\admin" && npm run dev"
timeout /t 2 /nobreak > nul
echo [3/4] Starting Police panel on port 3002...
start "Police Panel" cmd /k "cd /d "%~dp0ui mockup+dummydata\police" && npm run dev"
timeout /t 2 /nobreak > nul
echo [4/4] Starting User panel on port 3003...
start "User Panel" cmd /k "cd /d "%~dp0ui mockup+dummydata\user" && npm run dev"
timeout /t 20 /nobreak > nul
echo.
echo Opening browser...
start http://localhost:5000
echo.
echo ==========================================
echo All services running!
echo   Home:   http://localhost:5000
echo   Admin:  http://localhost:3001
echo   Police: http://localhost:3002
echo   User:   http://localhost:3003
echo ==========================================
pause
