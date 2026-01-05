@echo off
REM Fox AI CLI for Windows
title Fox AI Assistant

echo 🦊 Fox AI - Windows CLI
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

REM Run Fox CLI
echo 🚀 Starting Fox AI CLI...
echo.
python fox_cli.py

pause
