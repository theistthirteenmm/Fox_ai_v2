#!/usr/bin/env python3
"""
🦊 Fox AI Assistant - Main Launcher
دستیار هوش مصنوعی Fox - راه‌انداز اصلی
"""
import sys
import os
import argparse

# Add project root to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def start_web():
    """Start Node.js web interface"""
    import subprocess
    import os
    
    print("🦊 Starting Fox AI Node.js Web Interface...")
    print("📍 Server: http://localhost:4444")
    print("⚡ Node.js + WebSocket")
    print("⏹️  Press Ctrl+C to stop")
    print("-" * 40)
    
    # Change to web-node directory
    web_node_path = os.path.join(os.path.dirname(__file__), 'web-node')
    
    try:
        # Start Node.js server
        subprocess.run(['node', 'server.js'], cwd=web_node_path)
    except FileNotFoundError:
        print("❌ Node.js not found! Please install Node.js first.")
        print("📦 Run: ./start-node.sh")
    except KeyboardInterrupt:
        print("\n👋 Server stopped!")

def start_cli():
    """Start CLI interface"""
    from cli.main import main as cli_main
    cli_main()

def show_status():
    """Show Fox AI status"""
    import requests
    try:
        response = requests.get("http://localhost:4444/api/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print("🟢 Fox AI is running!")
            print(f"Backend: {'✅' if data.get('backend_available') else '❌'}")
            print(f"Web Interface: {data.get('web_interface', 'unknown')}")
            print(f"Server: Node.js + WebSocket")
            if 'stats' in data:
                stats = data['stats']
                print(f"Messages: {stats.get('totalMessages', 0)}")
                print(f"Active Users: {stats.get('activeUsers', 0)}")
        else:
            print("🔴 Fox AI is not responding")
    except:
        print("🔴 Fox AI is not running")
        print("💡 Start with: python fox.py web")

def main():
    parser = argparse.ArgumentParser(description="🦊 Fox AI Assistant")
    parser.add_argument("command", choices=["web", "cli", "status"], 
                       help="Command to run")
    
    args = parser.parse_args()
    
    if args.command == "web":
        start_web()
    elif args.command == "cli":
        start_cli()
    elif args.command == "status":
        show_status()

if __name__ == "__main__":
    main()
