#!/usr/bin/env python3
"""
Fox AI - Remote CLI Client
کلاینت CLI برای اتصال از راه دور
"""
import sys
import os

# اضافه کردن مسیر فعلی به sys.path
current_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, current_dir)

from fox_cli import FoxCLI

def main():
    print("🦊 Fox AI - Remote Client")
    print("=" * 40)
    
    # دریافت IP سرور
    if len(sys.argv) > 1:
        server_ip = sys.argv[1]
    else:
        server_ip = input("🌐 IP سرور Fox را وارد کنید (مثال: 192.168.1.100): ").strip()
        if not server_ip:
            server_ip = "localhost"
    
    # ساخت کلاینت
    cli = FoxCLI(server_ip)
    print(f"🔗 در حال اتصال به: {cli.server_url}")
    
    # بررسی اتصال
    if cli.check_server():
        print("✅ اتصال برقرار شد!")
        cli.run()
    else:
        print("❌ اتصال برقرار نشد!")
        print("💡 مطمئن شوید که:")
        print("  - سرور Fox روشن است")
        print("  - IP درست وارد کرده‌اید")
        print("  - فایروال مشکلی ندارد")
        print("  - پورت 4444 باز است")

if __name__ == "__main__":
    main()
