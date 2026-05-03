@echo off
setlocal EnableDelayedExpansion
title SentinelAI - Weapon Detection System (Fixed)
color 0A

set "ROOT=%~dp0"
set "PYTHON_CMD=python"
set "ML_CHECK_OK="
set "PYTHON_CANDIDATE="

for %%P in ("%ROOT%.venv312\Scripts\python.exe" "%ROOT%.venv\Scripts\python.exe" "%ROOT%.venv_gpu\Scripts\python.exe" "%ROOT%venv\Scripts\python.exe" "python") do (
    set "PYTHON_CANDIDATE=%%~P"
    call :check_python_runtime
    if defined ML_CHECK_OK (
        set "PYTHON_CMD=!PYTHON_CANDIDATE!"
        goto :python_selected
    )
)

if exist "%ROOT%.venv312\Scripts\python.exe" set "PYTHON_CMD=%ROOT%.venv312\Scripts\python.exe"
if not exist "%PYTHON_CMD%" if exist "%ROOT%.venv\Scripts\python.exe" set "PYTHON_CMD=%ROOT%.venv\Scripts\python.exe"
if not exist "%PYTHON_CMD%" if exist "%ROOT%.venv_gpu\Scripts\python.exe" set "PYTHON_CMD=%ROOT%.venv_gpu\Scripts\python.exe"
if not exist "%PYTHON_CMD%" if exist "%ROOT%venv\Scripts\python.exe" set "PYTHON_CMD=%ROOT%venv\Scripts\python.exe"

:python_selected

echo ==========================================
echo   SentinelAI Weapon Detection System
echo   (Fixed Turbopack Version)
echo ==========================================
echo.
echo Using backend Python: %PYTHON_CMD%
if not defined ML_CHECK_OK (
    echo [WARNING] The selected Python environment cannot import torch/ultralytics.
    echo [WARNING] Image detection requests will fail until the backend environment is repaired.
    echo [WARNING] Expected symptom: Detection failed ^(500^) with a torch_python.dll or dependency error.
    echo [WARNING] Checked environments: .venv312, .venv, .venv_gpu, venv, and python on PATH.
    echo.
)
echo.
echo [1/4] Starting Flask on port 5000...
start "Flask Backend" /D "%ROOT%" "%PYTHON_CMD%" app.py --port 5000
timeout /t 5 /nobreak > nul

echo [2/4] Starting Admin panel on port 3001...
start "Admin Panel" /D "%ROOT%ui mockup+dummydata\admin" cmd /k "set TURBOPACK=false && .\node_modules\.bin\next.cmd dev --hostname 0.0.0.0 --webpack -p 3001"

echo [3/4] Starting Police panel on port 3002...
start "Police Panel" /D "%ROOT%ui mockup+dummydata\police" cmd /k "set TURBOPACK=false && .\node_modules\.bin\next.cmd dev --hostname 0.0.0.0 --webpack -p 3002"

echo [4/4] Starting User panel on port 3003...
start "User Panel" /D "%ROOT%ui mockup+dummydata\user" cmd /k "set TURBOPACK=false && .\node_modules\.bin\next.cmd dev --hostname 0.0.0.0 --webpack -p 3003"

timeout /t 10 /nobreak > nul
echo.
echo ==========================================
echo All services started successfully!
echo.
echo Access URLs:
echo - Main App: http://localhost:5000
echo - Admin:    http://localhost:3001
echo - Police:   http://localhost:3002
echo - User:     http://localhost:3003
echo ==========================================
pause

:check_python_runtime
if not exist "%PYTHON_CANDIDATE%" if /I not "%PYTHON_CANDIDATE%"=="python" exit /b 0
"%PYTHON_CANDIDATE%" -c "import torch; from ultralytics import YOLO" >nul 2>&1
if "%ERRORLEVEL%"=="0" set "ML_CHECK_OK=1"
exit /b 0
