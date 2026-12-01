@echo off
title AURA Motors India - Launcher
echo ========================================================================
echo     AURA MOTORS INDIA - 3D CAR RENTAL WEB APPLICATION
echo ========================================================================
echo.

node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found. Please install Node.js from https://nodejs.org
    pause
    exit /b
)

if not exist "server\node_modules" (
    echo [NOTICE] Dependencies not found. Running installer first...
    call INSTALL_WINDOWS.bat
)

echo [1/2] Starting Microservices Cluster (Gateway: 5000, Services: 5001-5006)...
start "AURA Microservices Cluster (Ports 5000-5006)" cmd /k "cd server && node orchestrator.js"

echo Waiting 2 seconds for backend initialization...
timeout /t 2 /nobreak >nul

echo [2/2] Starting Vite Frontend Server on http://localhost:5173...
start "AURA Frontend (Port 5173)" cmd /k "cd client && npm run dev"

echo Waiting 3 seconds for Vite dev server...
timeout /t 3 /nobreak >nul

echo.
echo Opening AURA Motors India in your default browser...
start http://localhost:5173

echo.
echo ========================================================================
echo   Application is now running!
echo   - Frontend: http://localhost:5173
echo   - Backend API: http://localhost:5000
echo.
echo   Keep both terminal windows open while using the application.
echo   Close those windows whenever you want to stop the app.
echo ========================================================================
echo.
pause
