@echo off
REM Fox AI Remote Client for Windows
title Fox AI Remote Client

echo 🦊 Fox AI - Remote Client
echo ========================

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found! Please install Python first.
    pause
    exit /b 1
)

REM Check if requests module is available
python -c "import requests" >nul 2>&1
if errorlevel 1 (
    echo 📦 Installing requests module...
    pip install requests
)

REM Run Fox Remote Client
echo 🚀 Starting Fox AI Remote Client...
echo.

if "%1"=="" (
    python fox_remote.py
) else (
    python fox_remote.py %1
)

pause
