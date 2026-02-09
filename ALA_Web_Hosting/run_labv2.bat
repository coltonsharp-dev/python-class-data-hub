@echo off
setlocal enabledelayedexpansion
title ALA Web Hosting - Run Lab

REM =========================
REM CONFIG (match your repo)
REM =========================
set "ROOT=%~dp0"
set "PY_SCRIPT=%ROOT%python\Table_Compute.py"
set "SITE_DIR=%ROOT%site"
set "PORT=8000"

REM Canonical output path the WEBSITE should read:
set "CANON_JSON=%SITE_DIR%\output_goog_nflx_week05\results.json"

REM Fallbacks (in case compute writes elsewhere):
set "FALLBACK1=%ROOT%output\results.json"
set "FALLBACK2=%SITE_DIR%\results.json"

echo ================================
echo ALA Web Hosting - Student Runner
echo ================================
echo Folder: %ROOT%
echo.

REM =========================
REM 1) Python check
REM =========================
python --version >nul 2>&1
if errorlevel 1 (
  echo ❌ Python not found.
  echo Fix: Install Python 3.11+ and check "Add Python to PATH".
  echo.
  pause
  exit /b 1
)

REM =========================
REM 2) Run compute
REM =========================
if not exist "%PY_SCRIPT%" (
  echo ❌ Missing compute script:
  echo %PY_SCRIPT%
  echo.
  pause
  exit /b 1
)

echo ▶ Running compute script...
pushd "%ROOT%"
python "%PY_SCRIPT%"
set "EC=%errorlevel%"
popd

if not "%EC%"=="0" (
  echo.
  echo ❌ Compute failed (errorlevel %EC%).
  echo Open python\Table_Compute.py and check file paths.
  echo.
  pause
  exit /b 1
)

REM =========================
REM 3) Verify output exists
REM =========================
echo.
echo ▶ Checking for site output JSON...
if exist "%CANON_JSON%" (
  echo ✅ Found:
  echo %CANON_JSON%
) else (
  echo ⚠ Not found at canonical site path:
  echo %CANON_JSON%
  echo.
  echo ▶ Attempting auto-repair (copy from fallback locations)...

  if exist "%FALLBACK1%" (
    if not exist "%SITE_DIR%\output_goog_nflx_week05" (
      mkdir "%SITE_DIR%\output_goog_nflx_week05" >nul 2>&1
    )
    copy /y "%FALLBACK1%" "%CANON_JSON%" >nul
    echo ✅ Copied from:
    echo %FALLBACK1%
  ) else if exist "%FALLBACK2%" (
    if not exist "%SITE_DIR%\output_goog_nflx_week05" (
      mkdir "%SITE_DIR%\output_goog_nflx_week05" >nul 2>&1
    )
    copy /y "%FALLBACK2%" "%CANON_JSON%" >nul
    echo ✅ Copied from:
    echo %FALLBACK2%
  ) else (
    echo ❌ No fallback JSON found.
    echo This means compute did not write results.json anywhere we expected.
    echo.
    echo Expected one of these:
    echo - %CANON_JSON%
    echo - %FALLBACK1%
    echo - %FALLBACK2%
    echo.
    pause
    exit /b 1
  )
)

REM =========================
REM 4) Quick empty-file guard
REM =========================
for %%A in ("%CANON_JSON%") do set "SIZE=%%~zA"
if "%SIZE%"=="0" (
  echo.
  echo ❌ results.json is EMPTY (0 bytes).
  echo Fix: your compute script ran but wrote no data.
  echo Check GOOG.csv / NFLX.csv filenames + paths in Table_Compute.py
  echo.
  pause
  exit /b 1
)

REM =========================
REM 5) Start server
REM =========================
echo.
echo ▶ Starting web server...
echo ✅ Open this in Chrome:
echo http://localhost:%PORT%/
echo.
echo Keep this window OPEN while you work.
echo.

pushd "%SITE_DIR%"
python -m http.server %PORT%
popd

pause
endlocal
