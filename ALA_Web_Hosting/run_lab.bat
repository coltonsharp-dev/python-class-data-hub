@echo off
setlocal
title ALA Data Tables Lab

echo ===============================
echo   GOOG vs NFLX — Data Tables
echo ===============================
echo.

REM Always run from this folder (ALA_Web_Hosting root)
cd /d "%~dp0"

echo Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not on PATH.
    echo Fix: Install Python 3.11+ and check "Add Python to PATH".
    pause
    exit /b 1
)

echo.
echo [1/2] Running Python computation...
python python\Table_Compute.py
if errorlevel 1 (
    echo ERROR: Python script failed.
    pause
    exit /b 1
)

echo.
echo [2/2] Starting local web server...
echo Open your browser to:
echo http://localhost:8000
echo.
echo Keep this window OPEN while you work.
echo Close this window to stop the server.
echo.

REM Start server from /site so paths are clean
cd /d "%~dp0site"
start "" "http://localhost:8000"
python -m http.server 8000

pause
endlocal
