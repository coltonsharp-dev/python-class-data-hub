@echo off
title ALA Data Tables Lab
echo ===============================
echo   GOOG vs NFLX — Data Tables
echo ===============================
echo.

REM Force working directory to this folder
cd /d "%~dp0"

echo Checking Python...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed or not on PATH.
    pause
    exit /b
)

echo.
echo [1/2] Running Python computation...
python python\Table_Compute.py
if errorlevel 1 (
    echo ERROR: Python script failed.
    pause
    exit /b
)

echo.
echo [2/2] Starting local web server...
echo Open your browser to:
echo http://localhost:8000/site/index.html
echo.
echo Close this window to stop the server.
echo.

python -m http.server 8000

pause
