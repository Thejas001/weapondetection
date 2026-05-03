@echo off
setlocal

cd /d "%~dp0"

echo ==========================================
echo SentinelAI Dependency Installer
echo ==========================================
echo.

set "PYTHON_EXE="
if exist ".venv\Scripts\python.exe" set "PYTHON_EXE=.venv\Scripts\python.exe"
if not defined PYTHON_EXE if exist "venv\Scripts\python.exe" set "PYTHON_EXE=venv\Scripts\python.exe"
if not defined PYTHON_EXE set "PYTHON_EXE=python"

echo [1/4] Installing Python dependencies...
%PYTHON_EXE% -m pip install --upgrade pip
if errorlevel 1 goto :python_error

%PYTHON_EXE% -m pip install -r requirements.txt
if errorlevel 1 goto :python_error

echo.
echo [2/4] Installing Admin frontend dependencies...
cd /d "%~dp0ui mockup+dummydata\admin"
call npm install
if errorlevel 1 goto :npm_error

echo.
echo [3/4] Installing Police frontend dependencies...
cd /d "%~dp0ui mockup+dummydata\police"
call npm install
if errorlevel 1 goto :npm_error

echo.
echo [4/4] Installing User frontend dependencies...
cd /d "%~dp0ui mockup+dummydata\user"
call npm install
if errorlevel 1 goto :npm_error

cd /d "%~dp0"
echo.
echo All dependencies installed successfully.
echo Frontend dev mode uses webpack by default to avoid Turbopack errors on Windows.
echo Run .\start.bat to launch the full project.
exit /b 0

:python_error
cd /d "%~dp0"
echo.
echo Python dependency installation failed.
echo If needed, create a clean environment with:
echo   python -m venv .venv
echo   .\.venv\Scripts\activate
echo   python -m pip install -r requirements.txt
exit /b 1

:npm_error
cd /d "%~dp0"
echo.
echo Node dependency installation failed.
echo Check that Node.js and npm are installed, then rerun this script.
exit /b 1
