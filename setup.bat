@echo off
REM Car Auction Application - Quick Setup Script for Windows
REM This script automatically installs all dependencies and prepares the application

echo.
echo ========================================
echo   Car Auction Web Application Setup
echo ========================================
echo.

REM Check if Node.js is installed
echo Checking for Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js is installed!
echo.

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not installed!
    pause
    exit /b 1
)

echo npm is installed!
echo.

REM Install root dependencies
echo Installing root dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install root dependencies
    pause
    exit /b 1
)

echo ✓ Root dependencies installed
echo.

REM Install backend dependencies
echo Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)

echo ✓ Backend dependencies installed
cd ..
echo.

REM Install frontend dependencies
echo Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)

echo ✓ Frontend dependencies installed
cd ..
echo.

echo ========================================
echo   ✓ Setup Complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Start Backend (Terminal 1):
echo    npm run start:backend
echo.
echo 2. Start Frontend (Terminal 2):
echo    npm run start:frontend
echo.
echo 3. Open browser to:
echo    http://localhost:3000
echo.
echo 4. Create admin account:
echo    make-admin.bat your_username
echo.
echo For more information, see:
echo    - QUICKSTART.md for quick setup
echo    - GETTING-STARTED.md for detailed guide
echo    - README.md for complete documentation
echo.

pause
