@echo off
REM Fox AI - Node.js Setup for Windows
title Fox AI Node.js Setup

echo 🦊 Fox AI - Node.js Setup
echo ========================

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found!
    echo 📦 Please install Node.js from: https://nodejs.org
    echo Then run this script again.
    pause
    exit /b 1
)

echo ✅ Node.js version:
node --version
echo ✅ NPM version:
npm --version

REM Install dependencies
echo 📦 Installing dependencies...
cd web-node
call npm install

echo.
echo 🚀 Starting Fox AI Node.js Server...
echo 🌐 Server will be available at: http://localhost:4444
echo.

call npm start

pause
