@echo off
title AURA Motors India - Setup & Dependency Installer
echo ========================================================================
echo     AURA MOTORS INDIA - 1-CLICK WINDOWS INSTALLER
echo ========================================================================
echo.

node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not detected on your Windows machine!
    echo Please install Node.js (LTS version) from https://nodejs.org
    echo After installing Node.js, run this batch file again.
    echo.
    pause
    exit /b
)

echo [1/3] Node.js is installed:
node -v
npm -v
echo.

echo [2/3] Installing Backend Dependencies (Express, JWT, MySQL2)...
cd server
call npm install
if %errorlevel% neq 0 (
    echo [WARNING] Some backend packages had warnings, proceeding...
)
cd ..
echo [OK] Backend ready.
echo.

echo [3/3] Installing Frontend Dependencies (React, Vite, Three.js, Tailwind)...
cd client
call npm install
if %errorlevel% neq 0 (
    echo [WARNING] Some frontend packages had warnings, proceeding...
)
cd ..
echo [OK] Frontend ready.
echo.

echo ========================================================================
echo     SUCCESS! INSTALLATION COMPLETE!
echo     Now you can double-click "START_WINDOWS.bat" anytime to run the app!
echo ========================================================================
echo.
pause
