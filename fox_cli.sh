#!/bin/bash

# Fox AI CLI for Linux/Mac
echo "🦊 Fox AI - Linux/Mac CLI"
echo "=========================="

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 not found! Please install Python3 first."
    exit 1
fi

# Check if requests module is available
python3 -c "import requests" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "📦 Installing requests module..."
    pip3 install requests
fi

# Run Fox CLI
echo "🚀 Starting Fox AI CLI..."
echo ""
python3 fox_cli.py
